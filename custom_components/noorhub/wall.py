"""Display data for a paired tablet and owner-only pairing controls."""
from datetime import timedelta

from homeassistant.components import websocket_api
from homeassistant.util import dt as dt_util
try:
    import probatio as vol
except ImportError:
    import voluptuous as vol

from .const import DOMAIN, PRAYERS, WALL_MODULES
from .engine import events_today, next_event, next_tahajjud_window, timestamp, NIGHT
from .learning import DUAS
from .verse_schedule import reference
from .start_screen import StartScreenError, start_screen


def eligible(user):
    return bool(user and user.is_active and not user.is_admin and not user.system_generated)


def get_runtime(hass, connection, msg):
    runtime = hass.data.get(DOMAIN, {}).get("runtime")
    if not runtime or not runtime.running:
        connection.send_error(msg["id"], "not_ready", "NoorHub unavailable")
        return None
    return runtime


def wall_snapshot(hass, runtime):
    """Only materialize display blocks selected for this household."""
    now = dt_util.now()
    settings = runtime.effective_settings()
    from .wall_public import public_people, visible_display
    display = visible_display(settings, runtime.active)
    layout = [block for block in settings["wall_layout"] if runtime.active(WALL_MODULES[block["kind"]])]
    if display:
        layout = [{"kind": w["kind"], "width": 1, "height": 1} for w in display["widgets"]
                  if w["kind"] in WALL_MODULES]
    if any(WALL_MODULES[block["kind"]] == 2 for block in layout):
        _, in_ramadan = runtime.calendar_policy(now, None)
        if not (in_ramadan(now.date()) or in_ramadan(now.date() + timedelta(days=7))):
            layout = [block for block in layout if WALL_MODULES[block["kind"]] != 2]
    kinds = {block["kind"] for block in layout}
    if display:
        display["widgets"] = [w for w in display["widgets"]
                              if w["kind"] not in WALL_MODULES or w["kind"] in kinds]
        kinds.update(w["kind"] for w in display["widgets"])
        for widget, source in {"daylight":"prayers", "fast_span":"prayers", "prayer_span":"prayers",
                               "iqama_left":"iqama", "kahf_left":"kahf", "night_left":"night",
                               "verse_next":"verse_plan", "dhikr_three":"dhikr"}.items():
            if widget in kinds:
                kinds.add(source)
        if runtime.active(1) and kinds.intersection({"next", "prayers", "status", "arch", "countdown"}):
            kinds.update(("prayers", "sunrise", "next"))
        if "status" in kinds:
            kinds.add("iqama")
        if runtime.active(6) and kinds.intersection({"date", "calendar"}):
            kinds.add("hijri")
    events = runtime.events if runtime.fresh() else []
    values = {}
    if "sunrise_left" in kinds:
        values["next_sunrise"] = (next_event(events, now, ["shuruq"]) or {}).get("start")
    if "prayer_span" in kinds:
        prayer_events = [e for e in events if e["name"] in PRAYERS]
        previous = next((e for e in reversed(prayer_events) if timestamp(e["start"]) <= now), None)
        if previous:
            values["previous"] = {"name": previous["name"], "start": previous["start"]}
    if display:
        if display.get("dynamic", "arch" in kinds):
            from .wall_sky import sky_window
            values["sky"] = sky_window(hass.config, now)
        if "status" in kinds:
            values["adhan"] = bool(settings.get("adhan_enabled"))
        values["people"] = public_people(runtime, now, kinds, events)
        if "friday" in kinds:
            values["kahf"] = runtime.friday.describe(now)["next"].get("play")
    if display or settings["theme"].get("mode") == "sun":
        today = {e["name"]: e["start"] for e in events_today(events, now)}
        values["sun"] = [today.get("shuruq"), today.get("maghrib")]
        sun = hass.states.get("sun.sun") if hasattr(hass, "states") else None
        if sun and sun.state in ("above_horizon", "below_horizon"):
            values["sunDark"] = sun.state == "below_horizon"
    if "prayers" in kinds:
        values["prayers"] = [{"name": event["name"], "start": event["start"]}
                             for event in events_today(events, now) if event["name"] in PRAYERS]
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
    if "tahajjud_wake" in kinds and not display:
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
    profile=getattr(runtime,"house_profile",None) or getattr(runtime,"primary_account",None)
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
    return {**({"display": display, "paired": True} if display else {}),
        "timezone":hass.config.time_zone, "date":now.date().isoformat(),
        "screen_time":screen.view(now) if screen and screen.enabled else None,
        "language":settings["language"], "theme":settings["theme"], "layout":layout, "values":values}


@websocket_api.websocket_command({"type": "noorhub/wall_access",
                                 vol.Optional("action"): vol.In(("status", "code", "revoke", "cancel"))})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_wall_access(hass, connection, msg):
    from .profile_access import allowed

    runtime = get_runtime(hass, connection, msg)
    if runtime is None:
        return
    async with runtime.wall.lock:
        if not connection.user.is_owner or not allowed(runtime, connection):
            connection.send_error(msg["id"], "unauthorized", "Beheer vereist")
            return
        action = msg.get("action", "status")
        if "user_id" in msg or (action == "code" and not runtime.active(17)):
            connection.send_error(msg["id"], "unavailable", "Controleer het wanddisplay")
            return
        try:
            result = await runtime.wall.manage(action, runtime.cast)
        except OSError:
            connection.send_error(msg["id"], "storage_error", "Opslaan mislukt")
            return
        connection.send_result(msg["id"], result)


@websocket_api.websocket_command({
    "type": "noorhub/start_screen",
    vol.Optional("action"): vol.In(["status", "set", "restore"]),
    vol.Optional("user_id"): str,
})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_start_screen(hass, connection, msg):
    """Change only the current owner’s or administrator’s personal start panel."""
    from .profile_access import allowed

    runtime = get_runtime(hass, connection, msg)
    if runtime is None:
        return
    try:
        result = await start_screen(hass, runtime, connection, msg, allowed=allowed)
    except PermissionError:
        connection.send_error(msg["id"], "unauthorized", "Administrator access required")
    except StartScreenError:
        connection.send_error(msg["id"], "account_changed", "Check the selected account")
    except Exception:
        connection.send_error(msg["id"], "unavailable", "Home Assistant start panel unavailable")
    else:
        connection.send_result(msg["id"], result)
