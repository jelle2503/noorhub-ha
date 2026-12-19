"""Read-only module blocks for one explicitly paired HA account."""
from datetime import timedelta
import logging

from homeassistant.components import websocket_api
from homeassistant.core import callback
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util
try:
    import probatio as vol
except ImportError:
    import voluptuous as vol

from .const import DOMAIN, PRAYERS, WALL_MODULES
from .engine import events_today, next_event, next_tahajjud_window, timestamp, NIGHT
from .learning import DUAS
from .verse_schedule import reference
from .start_screen import StartScreenError, restore_display, start_screen


def eligible(user):
    return bool(user and user.is_active and not user.is_admin and not user.system_generated)


class WallAccess:
    def __init__(self, hass, entry_id):
        self.store = Store(hass, 1, f"noorhub.wall.{entry_id}")
        self.user_id = None

    async def load(self):
        data = await self.store.async_load()
        if isinstance(data, dict) and isinstance(data.get("user_id"), str):
            self.user_id = data["user_id"]

    async def select(self, user_id):
        await self.store.async_save({"user_id": user_id})
        self.user_id = user_id


def get_runtime(hass, connection, msg):
    runtime = hass.data.get(DOMAIN, {}).get("runtime")
    if not runtime or not runtime.running:
        connection.send_error(msg["id"], "not_ready", "NoorHub unavailable")
        return None
    return runtime


@websocket_api.websocket_command({"type": "noorhub/wall", vol.Optional("layout_version"): vol.In([1])})
@callback
def ws_wall(hass, connection, msg):
    runtime = get_runtime(hass, connection, msg)
    if runtime is None:
        return
    user = connection.user
    if not (runtime.active(17) and eligible(user) and runtime.wall.user_id == user.id):
        connection.send_error(msg["id"], "unauthorized", "Display unavailable")
        return
    now = dt_util.now()
    settings = runtime.effective_settings()
    layout = [block for block in settings["wall_layout"] if runtime.active(WALL_MODULES[block["kind"]])]
    if any(WALL_MODULES[block["kind"]] == 2 for block in layout):
        _, in_ramadan = runtime.calendar_policy(now, None)
        if not (in_ramadan(now.date()) or in_ramadan(now.date() + timedelta(days=7))):
            layout = [block for block in layout if WALL_MODULES[block["kind"]] != 2]
    kinds = {block["kind"] for block in layout}
    events = runtime.events if runtime.fresh() else []
    values = {}
    if "prayers" in kinds:
        values["prayers"] = [{"name": event["name"], "start": event["start"]}
                             for event in events_today(events, now) if event["name"] in PRAYERS]
    if "layout_version" not in msg:
        connection.send_result(msg["id"], {"timezone":hass.config.time_zone, "date":now.date().isoformat(),
                                           "prayers":values.get("prayers", [])})
        return
    if kinds & {"next", "countdown"}:
        item = next_event(events, now)
        for kind in kinds & {"next", "countdown"}:
            values[kind] = {"name":item["name"], "start":item["start"]} if item else None
    if "sunrise" in kinds:
        values["sunrise"] = next((e["start"] for e in events_today(events, now) if e["name"]=="shuruq"), None)
    if "iqama" in kinds:
        candidates = [e for e in events if settings["iqama_visible"] and e["name"] in PRAYERS
                      and e.get("iqama") and timestamp(e["iqama"]) >= now]
        e = min(candidates, key=lambda x: timestamp(x["iqama"]), default=None)
        values["iqama"] = {"name": e["name"], "start": e["iqama"]} if e else None
    if kinds & {"iftar_countdown", "suhoor_wake"}:
        _, ramadan_on = runtime.calendar_policy(now, None)
        if "iftar_countdown" in kinds:
            values["iftar_countdown"] = {"season": ramadan_on(now.date()),
                "start": next((e["start"] for e in events if e["name"]=="maghrib" and timestamp(e["start"])>=now
                               and ramadan_on(timestamp(e["start"]).astimezone(now.tzinfo).date())), None)}
        if "suhoor_wake" in kinds:
            wake = runtime.suhoor_wake(now, ramadan_on)
            values["suhoor_wake"] = wake.isoformat() if wake else None
    if "tahajjud_wake" in kinds:
        window = next_tahajjud_window(events, now, settings["tahajjud_offset"], settings.get("tahajjud_program"),
                                      settings.get("tahajjud_plan")) if settings["tahajjud_enabled"] else None
        values["tahajjud_wake"] = window["wake"].isoformat() if window else None
    if "kahf" in kinds:
        values["kahf"] = runtime.friday.describe(now)["next"].get("play")
    if "focus" in kinds:
        values["focus"] = bool(runtime.focus(now))
    if "verse_plan" in kinds:
        values["verse_plan"] = sorted(({"verse": reference(row), "time": row["time"]} for row in settings["verse_schedule"]
                                      if row["enabled"] and now.weekday() in row["days"]), key=lambda row: row["time"])
    profile=getattr(runtime,"house_profile",None) or user.id
    if "journey" in kinds:
        from .journey import shared
        values["journey"] = shared(runtime.profiles.get(profile, {}).get("journey"), "wall")
    for kind in kinds & {"ayah", "hadith", "dhikr"}:
        values[kind] = {"phonetic": bool(runtime.profiles.get(profile, {}).get("phonetic"))}
    if "ramadan" in kinds:
        values["ramadan"] = {name:(next_event(events, now, [name]) or {}).get("start") for name in ("fajr", "maghrib")}
    if "night" in kinds:
        values["night"] = (next_event(events, now, [NIGHT]) or {}).get("start")
    if "friday" in kinds:
        values["friday"] = settings["jumua_time"] or (next_event(events, now, ["jumua"]) or {}).get("start")
    if "hijri" in kinds:
        _, observation = runtime.hijri_source(now, runtime.catalog())
        dated, _ = runtime.calendar_policy(now, observation)
        values["hijri"], _ = dated(now.date())
    if "dua" in kinds:
        dua = DUAS[now.date().toordinal() % len(DUAS)]
        values["dua"] = {key:dua[key] for key in ("arabic", "source")}
        if runtime.profiles.get(profile, {}).get("phonetic"):
            values["dua"]["transliteration"] = dua["transliteration"]
    screen=getattr(runtime,"screen_time",None)
    connection.send_result(msg["id"], {"timezone":hass.config.time_zone, "date":now.date().isoformat(),
        "screen_time":screen.view(now) if screen and screen.enabled else None,
        "language":settings["language"], "theme":settings["theme"], "layout":layout, "values":values})


@websocket_api.websocket_command({"type":"noorhub/tv_time",vol.Required("action"):vol.In(("unlock","lock")),vol.Optional("code"):str})
@websocket_api.async_response
async def ws_tv_time(hass,connection,msg):
    runtime=get_runtime(hass,connection,msg)
    if runtime is None:
        return
    user=connection.user
    if not (runtime.active(17) and eligible(user) and runtime.wall.user_id==user.id):
        connection.send_error(msg["id"],"unauthorized","Display unavailable")
        return
    try:
        result=await runtime.screen_time.command(msg["action"],msg.get("code"))
        connection.send_result(msg["id"],result)
    except ValueError as exc:
        connection.send_error(msg["id"],"tv_time",str(exc))


@websocket_api.websocket_command({"type": "noorhub/wall_access", vol.Optional("user_id"): vol.Any(str, None)})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_wall_access(hass, connection, msg):
    if not connection.user.is_owner:
        connection.send_error(msg["id"], "unauthorized", "Owner required")
        return
    runtime = get_runtime(hass, connection, msg)
    if runtime is None:
        return
    from .profile_access import allowed, paired
    if not allowed(runtime, connection):
        connection.send_error(msg["id"], "unauthorized", "Beheer vereist")
        return
    accounts = {user.id: user.name for user in await hass.auth.async_get_users() if eligible(user)}
    if "user_id" in msg:
        selected = msg["user_id"]
        if selected is not None and selected not in accounts:
            connection.send_error(msg["id"], "invalid_user", "Select an active non-admin account")
            return
        async with runtime.lock:
            if selected and (paired(runtime, selected) or any(row["user"] == selected for row in runtime.kids.profiles.values())):
                connection.send_error(msg["id"], "invalid_user", "Choose an account without a child profile")
                return
            previous = runtime.wall.user_id
            await runtime.wall.select(selected)
            if previous and previous != selected:
                # A failed preference cleanup must never prevent revoking access.
                try:
                    await restore_display(hass, previous)
                except Exception:
                    logging.getLogger(__name__).warning("Could not restore former tablet start panel")
    child_accounts = {row["user"] for row in runtime.kids.profiles.values()}
    connection.send_result(msg["id"], {"selected": runtime.wall.user_id,
                           "accounts": {uid: name for uid,name in accounts.items()
                                        if uid not in child_accounts and not paired(runtime, uid)}})


@websocket_api.websocket_command({
    "type": "noorhub/start_screen",
    vol.Optional("action"): vol.In(["status", "set", "restore"]),
    vol.Optional("user_id"): str,
})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_start_screen(hass, connection, msg):
    """Never use the owner's default panel as a fallback for an unpaired tablet."""
    from .profile_access import allowed

    runtime = get_runtime(hass, connection, msg)
    if runtime is None:
        return
    try:
        result = await start_screen(hass, runtime, connection, msg, allowed=allowed, eligible=eligible)
    except PermissionError:
        connection.send_error(msg["id"], "unauthorized", "Administrator access required")
    except StartScreenError:
        connection.send_error(msg["id"], "account_changed", "Check the selected account")
    except Exception:
        connection.send_error(msg["id"], "unavailable", "Home Assistant start panel unavailable")
    else:
        connection.send_result(msg["id"], result)
