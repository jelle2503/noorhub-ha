"""NoorHub Home Assistant integration: one local entry point with account-specific views."""
import logging
from pathlib import Path
from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import callback
try:
    import probatio as vol
except ImportError:
    import voluptuous as vol
from homeassistant.helpers import config_validation as cv
from .const import DOMAIN, VERSION
from .runtime import Runtime
from .sensor import remove_legacy_entities
from .casting import CastSession
from .live_tv import CHANNELS, live_video
from . import profile_access as access, listening
from .kids import KidsLibrary

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

def _personal_inbox_allowed(runtime, user):
    """Only personal accounts can have a mailbox."""
    return user.is_admin or not any(p.get("user") == user.id for p in runtime.kids.profiles.values())


@websocket_api.websocket_command({"type": "noorhub/release_watch"})
@callback
def ws_release_watch(hass, connection, msg):
    """Signal a change only. Each profile reads its own permitted view afterwards."""
    rt = hass.data.get(DOMAIN, {}).get("runtime")
    if not rt or not rt.running or not _personal_inbox_allowed(rt, connection.user):
        connection.send_error(msg["id"], "unauthorized", "Geen toegang tot berichten.")
        return

    @callback
    def changed(_event):
        runtime = hass.data.get(DOMAIN, {}).get("runtime")
        if (runtime and runtime.running and _personal_inbox_allowed(runtime, connection.user)
                and access.may_read_system_notices(runtime, connection)):
            connection.send_message(websocket_api.event_message(msg["id"], {}))

    connection.subscriptions[msg["id"]] = hass.bus.async_listen("noorhub_release_changed", changed)
    connection.send_result(msg["id"], None)


@websocket_api.websocket_command({"type": "noorhub/release_info"})
@callback
def ws_release_info(hass, connection, msg):
    """Only administrators get release and installation notices in the inbox."""
    rt = hass.data.get(DOMAIN, {}).get("runtime")
    if not rt or not rt.running or not _personal_inbox_allowed(rt, connection.user):
        connection.send_error(msg["id"], "unauthorized", "Geen toegang tot berichten.")
        return
    if not access.may_read_system_notices(rt, connection):
        connection.send_result(msg["id"], {"version":VERSION})
        return
    connection.send_result(msg["id"], {
        "version": VERSION, "release_notice": access.release_notice(rt.release_system()),
        "installed_news": getattr(rt.updates, "news", None),
    })


@websocket_api.websocket_command({"type":"noorhub/feedback",vol.Required("action"):str,vol.Optional("data",default={}):dict})
@websocket_api.async_response
async def ws_feedback(hass,connection,msg):
    runtime=hass.data.get(DOMAIN,{}).get("runtime")
    if runtime is None:
        connection.send_error(msg["id"],"unavailable","unavailable")
        return
    if not runtime.running or not _personal_inbox_allowed(runtime, connection.user):
        connection.send_error(msg["id"], "unauthorized", "Geen toegang tot berichten.")
        return
    try:
        result=await runtime.feedback.request(connection.user,msg["action"],msg["data"])
        connection.send_result(msg["id"],result)
    except ValueError as exc:
        connection.send_error(msg["id"],"feedback_error",str(exc))

@websocket_api.websocket_command({
    "type": "noorhub/remote",
    vol.Optional("code"): str,
    vol.Optional("member"): str,
    vol.Optional("device"): str,
    vol.Optional("away"): bool,
    vol.Optional("shared"): bool,
    vol.Optional("pin"): vol.All(str,vol.Length(min=4,max=12)),
    vol.Optional("verification"): vol.All(str,vol.Length(min=1,max=2048)),
    vol.Required("action"): vol.In(("status", "approve", "remove", "set_away", "set_shared", "lan_pause", "lan_resume", "lan_check", "lan_begin", "lan_activate",
                                    "invite", "confirm_invite", "cancel_invite",
                                    "support_start", "support_stop", "support_decline",
                                    "support_allow_both", "support_revoke", "support_sync")),
    vol.Optional("offer"): str,
    vol.Optional("editable"): bool,
    vol.Optional("focus"): str,
    vol.Optional("image"): str,
    vol.Optional("frame"): str,
})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_remote(hass, connection, msg):
    from .remote_support import dispatch

    rt = hass.data.get(DOMAIN, {}).get("runtime")
    try:
        result = await dispatch(rt, connection, msg, access)
    except PermissionError:
        connection.send_error(msg["id"], "unauthorized", "NoorHub")
    except Exception:
        # Supervisor errors can include logs and login links. Keep them out of the UI.
        connection.send_error(msg["id"], "unavailable", "NoorHub")
    else:
        connection.send_result(msg["id"], result)


@websocket_api.websocket_command({"type":"noorhub/usage",vol.Optional("enabled"):bool,
                                  vol.Optional("modules"):bool,vol.Optional("all_profiles"):bool,vol.Optional("hit"):int})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_usage(hass,connection,msg):
    runtime=hass.data.get(DOMAIN,{}).get("runtime")
    owner = bool(runtime and not runtime.closed and connection.user.is_owner
                 and access.current(runtime,connection) == "self" and access.allowed(runtime,connection))
    if (runtime is None or runtime.closed or any(k in msg for k in ("enabled","modules","all_profiles","hit")) and not owner
            or "hit" in msg and (type(msg["hit"]) is not int or "enabled" in msg or "modules" in msg or "all_profiles" in msg)):
        connection.send_error(msg["id"],"access","Geen toegang")
        return
    try:
        if "enabled" in msg and not getattr(runtime,"usage_chosen",False):
            async with runtime.lock:
                runtime.usage_chosen=True
                try:
                    await runtime.save()
                except Exception:
                    runtime.usage_chosen=False
                    connection.send_error(msg["id"],"save_failed","Opslaan mislukt")
                    return
        if "hit" not in msg:
            # Only the local installation supplies this ID. Never accept one from the browser.
            await runtime.usage.update(msg.get("enabled"), modules=msg.get("modules"), all_profiles=msg.get("all_profiles"),
                                       installation_id=runtime.installation_id)
        sent=True
    except ValueError:
        sent=False
    if owner and runtime.usage.modules_enabled and access.allowed(runtime,connection) and access.current(runtime,connection) == "self":
        await runtime.usage.record_modules(runtime.effective_settings(connection.user.id)["modules"], msg.get("hit"))
    result={"enabled":runtime.usage.enabled,"sent":sent,"modules":runtime.usage.modules_enabled,"all_profiles":runtime.usage.all_profiles}
    if owner:
        result["all_profiles_choice"]=runtime.usage.all_profiles_choice
    if owner and runtime.usage.enabled:
        result["usage_ack"]=int(runtime.usage.data.get("last",0))
    connection.send_result(msg["id"],result)


@websocket_api.websocket_command({
    "type": "noorhub/start_screen",
    vol.Optional("action"): vol.In(["status", "set", "restore"]),
    vol.Optional("user_id"): str,
})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_start_screen(hass, connection, msg):
    """Change only the current owner’s or administrator’s personal start panel."""
    from .start_screen import StartScreenError, start_screen

    runtime = hass.data.get(DOMAIN, {}).get("runtime")
    if not runtime or not runtime.running:
        connection.send_error(msg["id"], "not_ready", "NoorHub unavailable")
        return
    try:
        result = await start_screen(hass, runtime, connection, msg, allowed=access.allowed)
    except PermissionError:
        connection.send_error(msg["id"], "unauthorized", "Administrator access required")
    except StartScreenError:
        connection.send_error(msg["id"], "account_changed", "Check the selected account")
    except Exception:
        connection.send_error(msg["id"], "unavailable", "Home Assistant start panel unavailable")
    else:
        connection.send_result(msg["id"], result)


@websocket_api.websocket_command({
    "type": "noorhub/cast",
    vol.Required("action"): vol.In(("list", "play", "stop", "listen", "connect", "answer", "poll", "end")),
    vol.Optional("channel"): vol.In(tuple(CHANNELS)),
    vol.Optional("entity"): str,
    vol.Optional("mode"): vol.In(("board", "screen")),
    vol.Optional("pin"): str,
    vol.Optional("sdp"): str,
})
@websocket_api.async_response
async def ws_cast(hass, connection, msg):
    from aiohttp import ClientError
    from homeassistant.exceptions import HomeAssistantError
    from homeassistant.helpers.aiohttp_client import async_get_clientsession
    rt = hass.data.get(DOMAIN, {}).get("runtime")
    user, action = connection.user, msg["action"]

    def manager():
        return bool(rt and rt.running and not rt.closed and access.allowed(rt, connection)
                    and access.role(rt.families.get(user.id, {}), access.current(rt, connection)))

    if not manager():
        connection.send_error(msg["id"], "unauthorized", "Geen toegang")
        return
    try:
        if action in ("list", "play", "stop"):
            result = await rt.cast.playback(rt, user.id, action, msg, async_get_clientsession(hass), manager)
        else:
            if action != "end" and not rt.active(17):
                raise ValueError
            receiver = action == "listen" or connection is rt.cast.receiver
            result = rt.cast.signal(connection, receiver, action, msg)
        connection.send_result(msg["id"], result)
    except (TimeoutError, ClientError, OSError, ValueError, HomeAssistantError):
        connection.send_error(msg["id"], "cast_unavailable", "Cast unavailable")


@websocket_api.websocket_command({"type": "noorhub/live_video", vol.Required("channel"): vol.In(tuple(CHANNELS))})
@websocket_api.async_response
async def ws_live_video(hass, connection, msg):
    from aiohttp import ClientError
    from homeassistant.helpers.aiohttp_client import async_get_clientsession

    rt = hass.data.get(DOMAIN, {}).get("runtime")
    if rt is None:
        connection.send_error(msg["id"], "not_ready", "NoorHub is nog niet gestart")
        return
    if not connection.user.is_admin and not access.linked_profile(rt, connection.user):
        connection.send_error(msg["id"], "unauthorized", "Geen toegang")
        return
    try:
        stream = await live_video(async_get_clientsession(hass), msg["channel"])
    except (TimeoutError, ClientError, OSError, ValueError):
        connection.send_error(msg["id"], "unavailable", "Uitzending niet beschikbaar")
        return
    connection.send_result(msg["id"], {"url": stream})


def _listening_actor(rt, connection):
    from .household import identity
    if connection.user.is_admin:
        return identity(connection.user.id, access.current(rt, connection), rt.families)
    if bound := access.linked_profile(rt, connection.user):
        return identity(*bound, rt.families)
    raise ValueError("Geen toegang")


@websocket_api.websocket_command({"type":"noorhub/radio", vol.Required("station"):vol.In(("all","warsh","mujawwad"))})
@websocket_api.async_response
async def ws_radio(hass,connection,msg):
    from aiohttp import ClientError
    from homeassistant.helpers.aiohttp_client import async_get_clientsession
    runtime = hass.data.get(DOMAIN,{}).get("runtime")
    try:
        actor = _listening_actor(runtime, connection) if runtime else None
    except ValueError:
        connection.send_error(msg["id"], "unauthorized", "Geen toegang")
        return
    if runtime is None or not runtime.active(26, actor):
        connection.send_error(msg["id"], "not_ready", "Live Quran Radio is uitgeschakeld")
        return
    try:
        guide = await runtime.radio.station(async_get_clientsession(hass),msg["station"])
    except (TimeoutError, ClientError, OSError, ValueError):
        connection.send_error(msg["id"], "unavailable", "Assabile is tijdelijk niet bereikbaar")
        return
    connection.send_result(msg["id"], guide)


@websocket_api.websocket_command({"type": "noorhub/recitation_sample",
                                 vol.Required("source"): str, vol.Required("number"): int,
                                 vol.Required("at"): vol.Any(int, float)})
@websocket_api.async_response
async def ws_recitation_sample(hass, connection, msg):
    """Resolve a public track from the active guide or Studio catalogue, never a client URL."""
    from aiohttp import ClientError
    from homeassistant.helpers.aiohttp_client import async_get_clientsession
    from .const import CHAPTER_TRACKS
    from .radio import STATIONS
    rt = hass.data.get(DOMAIN, {}).get("runtime")
    if not rt:
        connection.send_result(msg["id"], None)
        return
    key, number = msg["source"], msg["number"]
    try:
        actor = _listening_actor(rt, connection)
        if not rt.active(26 if key in STATIONS else 3, actor):
            raise ValueError
        if key in STATIONS:
            track, _ = listening.current_track(rt, key)
            if track["start"] != number:
                raise ValueError
            url = track["url"]
        else:
            path = CHAPTER_TRACKS.get(key, {}).get(number)
            if not path:
                raise ValueError
            url = "https://media.assabile.com" + path if path.startswith("/") else path
        result = await rt.radio.sample(async_get_clientsession(hass), url, msg["at"])
    except (TimeoutError, ClientError, OSError, ValueError):
        result = None
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command({"type":"noorhub/dua_state"})
@callback
def ws_dua_state(hass,connection,msg):
    from . import dua_audio
    from .household import identity
    rt=hass.data.get(DOMAIN,{}).get("runtime")
    if rt is None:
        connection.send_error(msg["id"],"not_ready","NoorHub is nog niet gestart")
        return
    if connection.user.is_admin:
        user=identity(connection.user.id,access.current(rt,connection),rt.families)
    else:
        bound = access.linked_profile(rt, connection.user)
        if not bound:
            connection.send_error(msg["id"], "unauthorized", "Geen toegang")
            return
        user = identity(*bound, rt.families)
    connection.send_result(msg["id"],dua_audio.current(rt,user))


@websocket_api.websocket_command({"type":"noorhub/quran_state"})
@callback
def ws_quran_state(hass,connection,msg):
    runtime=hass.data.get(DOMAIN,{}).get("runtime")
    if runtime is None:
        connection.send_error(msg["id"],"not_ready","NoorHub is nog niet gestart"); return
    if not connection.user.is_admin:
        bound = access.linked_profile(runtime, connection.user)
        if not bound:
            connection.send_error(msg["id"], "unauthorized", "Geen toegang")
            return
        connection.send_result(msg["id"], runtime.quran_state("/".join(bound)))
        return
    from .household import identity
    try:
        user = identity(connection.user.id, access.current(runtime, connection), runtime.families)
        connection.send_result(msg["id"], runtime.quran_state(user))
    except ValueError:
        connection.send_error(msg["id"], "invalid_profile", "Geen toegang")


@websocket_api.websocket_command({"type":"noorhub/updates",vol.Optional("action",default="status"):str,vol.Optional("value"):object})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_updates(hass,connection,msg):
    runtime=hass.data.get(DOMAIN,{}).get("runtime")
    if runtime is None:
        connection.send_error(msg["id"],"not_ready","NoorHub is nog niet gestart"); return
    try:
        if not access.allowed(runtime,connection): raise ValueError(access.LOCKED)
        state=await runtime.update_action(msg["action"],msg.get("value"),connection.context(msg))
        connection.send_result(msg["id"],state)
    except (ValueError,OSError) as exc:
        connection.send_error(msg["id"],"update_failed",str(exc))


@websocket_api.websocket_command({"type":"noorhub/profile_accounts"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_profile_accounts(hass, connection, msg):
    rt = hass.data.get(DOMAIN, {}).get("runtime")
    if rt is None or not rt.running:
        connection.send_error(msg["id"], "not_ready", "NoorHub is nog niet gestart")
        return
    try:
        connection.send_result(msg["id"], {"accounts": await access.account_choices(rt, connection)})
    except ValueError:
        connection.send_error(msg["id"], "unauthorized", access.LOCKED)


@websocket_api.websocket_command({"type":"noorhub/adhan_pause"})
@callback
def ws_adhan_pause(hass,connection,msg):
    """Deliver just the time to dashboards, including linked non-admin accounts."""
    def allowed():
        runtime=hass.data.get(DOMAIN,{}).get("runtime")
        return runtime and runtime.running and (
            connection.user.is_admin or access.linked_profile(runtime,connection.user))

    if not allowed():
        connection.send_error(msg["id"],"unauthorized","Geen toegang")
        return

    @callback
    def started(event):
        if allowed():
            connection.send_message(websocket_api.event_message(msg["id"],{
                "started_at":event.data["started_at"],"now":event.time_fired.isoformat()}))

    connection.subscriptions[msg["id"]]=hass.bus.async_listen("noorhub_adhan_started",started)
    connection.send_result(msg["id"],None)

@websocket_api.websocket_command({"type": "noorhub/listening"})
@callback
def ws_listening(hass, connection, msg):
    """Send only changed, household-scoped public playback summaries."""
    rt = hass.data.get(DOMAIN, {}).get("runtime")
    if not rt or not rt.running or (not connection.user.is_admin and not access.linked_profile(rt, connection.user)):
        connection.send_error(msg["id"], "unauthorized", "Geen toegang")
        return
    key = id(connection)
    last = None

    @callback
    def close():
        if rt.listening_clients.get(key) is update:
            rt.listening_clients.pop(key, None)
            rt.local_listening.pop(key, None)
            getattr(rt, "profile_activity", {}).pop(key, None)

    @callback
    def update():
        nonlocal last
        try:
            if rt.closed or hass.data.get(DOMAIN, {}).get("runtime") is not rt:
                close()
                return
            bound = ((connection.user.id, access.current(rt, connection)) if connection.user.is_admin
                     else access.linked_profile(rt, connection.user))
            if not bound:
                connection.send_message(websocket_api.event_message(msg["id"], {"items": [], "activities": {}}))
                close()
                return
            account, member = bound
            items, activities = listening.overview(rt, account, member, access.allowed(rt, connection), connection)
            view = {"profile": member, "items": items, "activities": activities}
            if view != last:
                connection.send_message(websocket_api.event_message(msg["id"], view))
                last = view
        except Exception:
            close()
            logging.getLogger(__name__).debug("Audiovenster afgesloten", exc_info=True)

    rt.listening_clients[key] = update
    connection.subscriptions[msg["id"]] = close
    connection.send_result(msg["id"], None)
    update()


@websocket_api.websocket_command({"type": "noorhub/get",vol.Optional("profile",default="self"):str,
                                  vol.Optional("saver_device"):str})
@callback
def ws_get(hass,connection,msg):
    runtime=hass.data.get(DOMAIN,{}).get("runtime")
    # Companion can reconnect while HA is still loading profiles and panels.
    # Do not signal revocation or publish a version that cannot be opened yet.
    if not _dashboard_ready(runtime):
        connection.send_error(msg["id"],"not_ready","NoorHub is nog niet gestart")
    else:
        member=msg.get("profile","self")
        if connection.user.is_admin:
            member=access.session(runtime,connection,member)["member"]
            if access.first_manager(runtime, connection):
                runtime.setup_account = connection.user.id
        elif not access.linked_profile(runtime, connection.user):
            connection.send_error(msg["id"], "unauthorized", "Geen toegang")
            return
        try: connection.send_result(msg["id"],access.snapshot(runtime,connection,member,saver_device=msg.get("saver_device")))
        except ValueError as exc: connection.send_error(msg["id"],"invalid_profile",str(exc))

@websocket_api.websocket_command({"type": "noorhub/change",vol.Required("action"):str,vol.Optional("profile",default="self"):str,vol.Optional("value"):object,
                                  vol.Optional("saver_device"):str})
@websocket_api.async_response
async def ws_change(hass,connection,msg):
    runtime=hass.data.get(DOMAIN,{}).get("runtime")
    if runtime is None:
        connection.send_error(msg["id"],"not_ready","NoorHub is nog niet gestart"); return
    async with runtime.profile_lock:
        if not connection.user.is_admin and (not runtime.running or not access.linked_profile(runtime, connection.user)):
            connection.send_error(msg["id"], "unauthorized", "Geen toegang")
            return
        await _profile_change(hass,connection,msg,runtime)


async def _profile_change(hass,connection,msg,runtime):
    action=msg["action"]; value=msg.get("value")
    try:
        from .household import identity
        member=msg.get("profile","self")
        account=access.account_for(runtime, connection, member)
        user=identity(account,member,runtime.families)
        access.check(runtime,connection,member,action,value)
        if action == "module_usage":
            if value is not None and type(value) is not int:
                raise ValueError("Ongeldige module")
            usage = runtime.usage
            if usage.all_profiles and not runtime.closed:
                available = runtime.effective_settings(user)["modules"]
                if value is not None and value not in available:
                    raise ValueError("Module niet beschikbaar")
                await usage.record_modules(available, value, household=True)
            connection.send_result(msg["id"], {"modules": usage.all_profiles})
            return
        if action == "masjid":
            if not isinstance(value, dict) or not runtime.active(34, user):
                raise ValueError("Masjid Connect is uitgeschakeld")
            await runtime.masjid.refresh()
            async with runtime.lock:
                access.check(runtime, connection, member, action, value)
                result = await runtime.masjid.handle(user, value)
            connection.send_result(msg["id"], result)
            return
        if action == "admin_activity":
            access.renew_admin(runtime, connection, member)
            connection.send_result(msg["id"], True)
            return
        if action == "private_pin":
            connection.send_result(msg["id"], await access.private_pin(runtime, connection, member, value))
            return
        if action == "erase_profile" and isinstance(value, dict) and access.profile_pin(runtime.families.get(account, {}), member):
            value = True  # The profile credential and confirmation were verified above.
        if action in ("family_share_drop", "family_relief"):
            value = {k:v for k,v in value.items() if k != "token"}
        if action=="billing":
            if isinstance(value, dict) and value.get("op") in ("account", "unlink"):
                result = await runtime.license_sync.account(value, owner=member == "self" and connection.user.is_owner
                                                            and access.allowed(runtime, connection))
                access.check(runtime, connection, member, action, value)
                connection.send_result(msg["id"], result)
                return
            if isinstance(value, dict) and value.get("op") == "methods":
                offers = await runtime.license_sync.payment_options(value.get("tier"), value.get("term"))
                access.check(runtime, connection, member, action, value)
                connection.send_result(msg["id"], offers)
                return
            if isinstance(value, dict) and value.get("op") == "pilot":
                pilot_date = await runtime.license_sync.pilot_offer()
                access.check(runtime, connection, member, action, value)
                connection.send_result(msg["id"], {"pilotDate": pilot_date})
                return
            url = await runtime.license_sync.billing(
                value, buyer=user, owner=member == "self" and connection.user.is_owner and access.allowed(runtime, connection))
            access.check(runtime, connection, member, action, value)
            connection.send_result(msg["id"], {"url": url, "snapshot": access.snapshot(runtime, connection, member, saver_device=msg.get("saver_device"))})
            return
        if action=="claim_news":
            if not access.system_notices(runtime,account,member):
                raise ValueError(access.LOCKED)
            connection.send_result(msg["id"], await runtime.claim_news(user, value))
            return
        if action=="profile_unlock":
            first_pin = not runtime.families.get(account, {}).get("pin")
            await access.unlock(runtime,connection,member,value)
            if first_pin:
                await runtime.sync_accounts()
        elif action=="profile_recovery":
            await access.recover_pin(runtime,connection,member,value)
        elif action=="profile_lock":
            access.session(runtime,connection)["grant"]=None
            access.session(runtime,connection).pop("delegated", None)
        elif action=="profile_manage":
            await access.manage(runtime,connection,value)
        elif action=="profile_edit":
            identity(account,value,runtime.families)
            access.select(runtime,connection,value,editing=True)
            member=value
        elif action=="select_profile":
            access.select(runtime,connection,member)
        elif action == "family_saver":
            if not isinstance(value, dict) or set(value) != {"mode", "minutes", "profile"}:
                raise ValueError("Ongeldige schermbeveiliging")
            await runtime.family_change(account, member, action, {**value, "device": msg.get("saver_device")})
        elif action=="family_challenge":
            await runtime.family_change(account,member,action,value,manage_goals=access.allowed(runtime,connection))
        elif action.startswith("family_"):
            await runtime.family_change(account,member,action,value)
            # Changing a local name may resolve a pending HA name collision.
            if action == "family_name" and getattr(runtime, "ha_directory", None):
                await runtime.sync_accounts()
        elif action=="alarm_voice":
            audio=await runtime.edit_alarm_voice(account,member,value)
            if value.get("op")=="read":
                connection.send_result(msg["id"],{"audio":audio}); return
        elif action == "speaker_review":
            await runtime.review_speakers(value, connection, member)
        elif action == "device_volume_test":
            async with runtime.lock:
                await runtime.test_device_volume(value, user)
            connection.send_result(msg["id"], {})
            return
        elif action in ("speaker_menu","tv_menu"):
            if not isinstance(value,dict): raise ValueError("Ongeldige speakerkeuze")
            await runtime.configure({},actor=user,menu_change=(action,value))
        elif action in ("module_speaker","module_speaker_test"):
            if not isinstance(value,dict) or not isinstance(value.get("route"),str): raise ValueError("Ongeldige speakerkeuze")
            route=value["route"]
            change={k:v for k,v in value.items() if k!="route"}
            if action=="module_speaker_test":
                async with runtime.lock:
                    prefs=runtime.families.get(account,{}).get("preferences",{}).get(member,{})
                    if not isinstance(change.get("id"),str): raise ValueError("Ongeldige speakerkeuze")
                    await runtime.output("test",test_speaker=change["id"],test_route=route,user=user,
                                         alarm=prefs.get("alarm",{}) if route=="fast_alarm" else None)
            elif route=="fast_alarm":
                await runtime.family_change(account,member,"family_alarm_speaker",change)
            else: await runtime.configure({},actor=user,module_speaker=(route,change))
        elif action=="screen_request":
            await runtime.screen_time.request_extra(connection,member,value)
        elif action=="screen_movie":
            await runtime.screen_time.movie(connection,value,member=member)
        elif action=="screen_config":
            await runtime.screen_time.configure(connection,value)
        elif action in ("screen_unlock","screen_lock"):
            await runtime.screen_time.command(action.removeprefix("screen_"),value,connection=connection,
                linked=None if connection.user.is_admin else (account,member))
        elif action=="verse_alarm":
            from .verse_alarm import save
            await save(runtime,account,member,value)
        elif action=="verse_alarm_stop":
            from .verse_alarm import stop
            async with runtime.lock: await stop(runtime,user=user)
        elif action=="verse_schedule": await runtime.edit_verse_schedule(value, user)
        elif action=="configure": await runtime.configure(value,actor=user)
        elif action=="sierah_mark": await runtime.set_sierah_mark(user,value)
        elif action=="sierah_bookmark": await runtime.set_sierah_bookmark(user,value)
        elif action=="guide_position": await runtime.save_guide_position(user,value)
        elif action=="adhkar_step": await runtime.session_action(user,value)
        elif action=="set_source_mark": await runtime.set_source_mark(user,value)
        elif action=="license_connect": await runtime.license_sync.configure(True)
        elif action=="license_disconnect": await runtime.license_sync.configure(False)
        elif action=="license_sync": await runtime.license_sync.refresh(manual=True)
        elif action=="license_apply": await runtime.change_license(value if isinstance(value,str) and value else "invalid")
        elif action=="license_remove": await runtime.change_license(None)
        elif action=="refresh": await runtime.refresh()
        elif action in ("suhoor_voice_save","suhoor_voice_read","suhoor_voice_delete"):
            if member=="self":
                recording=await runtime.edit_suhoor_voice(action,value,user)
            else:
                recording=await runtime.edit_alarm_voice(account,member,{"kind":"suhoor","op":action.split("_")[-1],"audio":value})
            if action=="suhoor_voice_read":
                connection.send_result(msg["id"],{"audio":recording})
                return
        elif action == "adhan_speaker": await runtime.configure({},actor=user,adhan_speaker=value)
        elif action == "adhan_speaker_test":
            if not isinstance(value,str): raise ValueError("Ongeldige speakerkeuze")
            async with runtime.lock: await runtime.output("test",test_speaker=value)
        elif action == "kahf_target": await runtime.configure({},actor=user,kahf_target=value)
        elif action == "fast_alarm_day": await runtime.set_fast_alarm_day(value,user=user)
        elif action in ("fast_wake_stop","suhoor_stop","tahajjud_stop"):
            async with runtime.lock: await runtime.stop_audio(action.removesuffix("_stop"), user=user)
        elif action == "fast_wake":
            async with runtime.lock: await runtime.output(action,user=user)
        elif action in ("kahf_play", "kahf_stop"):
            from homeassistant.util import dt as dt_util
            async with runtime.lock:
                if action == "kahf_play":
                    await runtime.friday.play(dt_util.now())
                else:
                    await runtime.friday.finish(stop=True, message="Al-Kahf gestopt")
        elif action=="test":
            async with runtime.lock: await runtime.output("test")
        elif action in ("dua_play", "dua_pause", "dua_resume", "dua_stop"):
            from . import dua_audio
            async with runtime.lock:
                access.check(runtime,connection,member,action,value)
                if action == "dua_play":
                    await dua_audio.play(runtime, value, user)
                else:
                    await dua_audio.control(runtime, action, value, user)
        elif action == "hifz_play":
            async with runtime.lock:
                await runtime.play_hifz_verse(value, user)
        elif action == "hifz_stop":
            async with runtime.lock:
                await runtime.stop_audio("hifz", user=user)
        elif action == "profile_activity":
            if value not in ("", "quran"):
                raise ValueError("Ongeldige status")
            listening.note_activity(runtime, connection, account, member, value)
            connection.send_result(msg["id"], None)
            return
        elif action == "audio_progress":
            from homeassistant.util import dt as dt_util
            async with runtime.lock:
                access.check(runtime, connection, member, action, value)
                runtime.listening_clock.local(runtime, user, value, dt_util.now().date().isoformat())
            connection.send_result(msg["id"], None)
            return
        elif action == "audio_presence":
            listening.presence(runtime, connection, user, value)
            connection.send_result(msg["id"], None)
            return
        elif action in ("audio_control", "audio_level", "radio_play"):
            async with runtime.lock:
                access.check(runtime, connection, member, action, value)
                if action == "radio_play":
                    await listening.start_radio(runtime, value, user)
                elif action == "audio_level":
                    if not isinstance(value, dict) or set(value) != {"speaker", "level"}:
                        raise ValueError(listening.STALE)
                    await listening.set_level(runtime, value["speaker"], value["level"], user)
                else:
                    await listening.control(runtime, account, member, access.allowed(runtime, connection), value)
            items = listening.rows(runtime, account, member, access.allowed(runtime, connection), connection)
            connection.send_result(msg["id"], {"profile": member, "items": items})
            return
        elif action=="quran_play":
            async with runtime.lock:
                if isinstance(value,dict) and set(value)=={"url","speaker"} and isinstance(value["speaker"],str):
                    await runtime.output("quran",user=user,selected_url=value["url"],quran_speaker=value["speaker"])
                else: await runtime.output("quran",user=user,selected_url=value)
        elif action in ("quran_pause","quran_resume","quran_stop"):
            async with runtime.lock: await runtime.quran_control(action,value,user=user)
        elif action=="adhan_stop":
            if not access.allowed(runtime, connection):
                raise ValueError(access.LOCKED)
            async with runtime.lock: await runtime.stop_audio(action.split("_")[0])
        elif action=="adhan_catalog_toggle":
            await runtime.adhan_catalog_toggle(value)
        elif action=="adhan_catalog_preview":
            async with runtime.lock: await runtime.output("adhan_catalog",catalog_id=value)
        elif action=="adhan_preview":
            if not isinstance(value,dict) or set(value)!={"kind","index"} or type(value["index"]) is not int: raise ValueError("Ongeldige adhanpreview")
            async with runtime.lock: await runtime.output(value["kind"],value["index"])
        elif action in ("adhan","fajr","suhoor","tahajjud"):
            module={"adhan":1,"fajr":1,"suhoor":2,"tahajjud":10}[action]
            if not runtime.active(module,user): raise ValueError("Module is uitgeschakeld")
            async with runtime.lock: await runtime.output(action,user=user if module!=1 else None)
        elif action=="stop":
            async with runtime.lock:
                speakers=[x for x in runtime.settings["speakers"] if hass.states.get(x)]
                if speakers:
                    if any("adhan_guard" in slot and runtime.friday.overlap([entity], speakers)
                           for entity, slot in runtime.temporary_audio.items()):
                        raise ValueError(listening.PROTECTED)
                    await hass.services.async_call("media_player","media_stop",{"entity_id":speakers},blocking=True)
        else: await runtime.personal_action(user, action, value, owner=connection.user.is_owner and member=="self")
        if action == "dhikr" and value == 1:
            listening.note_activity(runtime, connection, account, member, "dhikr")
        elif action == "adhkar_step" and value.get("action") == "count":
            listening.note_activity(runtime, connection, account, member, "adhkar")
        elif action == "hifz_review" or action == "hifz_done" and value > 0:
            listening.note_activity(runtime, connection, account, member, "hifz")
        elif action == "erase_profile" or action == "family_status" and value["id"] != "auto":
            listening.forget_activity(runtime, user)
        connection.send_result(msg["id"],access.snapshot(runtime,connection,member,saver_device=msg.get("saver_device")))
    except Exception as exc:
        message = str(exc)[:300] if connection.user.is_admin or isinstance(exc, ValueError) else "Actie mislukt"
        connection.send_error(msg["id"],"noorhub_error",message)

@websocket_api.websocket_command({"type":"noorhub/kids",vol.Required("action"):str,vol.Optional("value"):dict})
@websocket_api.async_response
async def ws_kids(hass,connection,msg):
    runtime=hass.data.get(DOMAIN,{}).get("runtime")
    user, action, value = connection.user, msg["action"], msg.get("value", {})
    # Keep the existing quiz protocol for dashboards. The child-mode API is retired.
    bound = access.linked_profile(runtime, user) if runtime else None
    if not (user.is_admin or bound) or action not in ("quiz", "quiz_result", "quiz_board", "quiz_live"):
        connection.send_error(msg["id"], "unauthorized", "Geen toegang tot deze functie.")
        return
    if runtime is not None and action == "quiz_live":
        from . import quiz_live
        try:
            result = await quiz_live.request(runtime, connection, value)
        except PermissionError:
            connection.send_error(msg["id"], "unauthorized", "Open de quiz opnieuw met je eigen gezinsprofiel.")
        except ValueError as exc:
            connection.send_error(msg["id"], "invalid_request", str(exc))
        except OSError:
            connection.send_error(msg["id"], "storage_error", "Opslaan mislukt. Probeer het opnieuw.")
        else:
            connection.send_result(msg["id"], result)
        return
    actor = "/".join(bound) if bound else None
    if runtime is not None and user.is_admin:
        from .household import identity
        try:
            actor = identity(user.id, access.current(runtime, connection), runtime.families)
        except ValueError:
            connection.send_error(msg["id"], "unauthorized", "Open de quiz opnieuw met je eigen gezinsprofiel.")
            return
    if runtime is None or not runtime.active(30, actor):
        connection.send_error(msg["id"], "unavailable", "Module uitgeschakeld")
        return
    try:
        # Keep the existing profile and module checks for every language request.
        if action == "quiz" and value.get("language", "nl") != "nl":
            edition = await runtime.kids.edition(value["language"])
            if access.linked_profile(runtime, user) != bound or not runtime.active(30, actor):
                connection.send_error(msg["id"], "unauthorized", "Open de quiz opnieuw.")
                return
            rows = runtime.kids.quiz if bound else runtime.kids.quiz_for(user)
            result = {"quiz": [edition["by_id"][q["id"]] for q in rows],
                      "language": edition["locale"], "ui": edition["ui"],
                      "quiz_board": runtime.quiz_board(bound[0] if bound else user.id) if rows else None}
            connection.send_result(msg["id"], result)
            return
        if bound:
            account, member = bound
            if action == "quiz_result":
                result = await runtime.record_quiz(user, value, linked=bound)
            else:
                result = {"quiz_board": runtime.quiz_board(account)}
                if action == "quiz":
                    result["quiz"] = runtime.kids.quiz
            connection.send_result(msg["id"], result)
            return
        if action == "quiz_board":
            board = runtime.quiz_board(user.id) if runtime.kids.quiz_for(user) else None
            connection.send_result(msg["id"], {"quiz_board": board})
            return
        if action == "quiz_result":
            connection.send_result(msg["id"], await runtime.record_quiz(user, value))
            return
        result = await runtime.kids.request(user, "quiz", value)
        if result.get("quiz"):
            from .household import visible
            family = visible(runtime.families.get(user.id, {}), "self")
            result["quiz_profiles"] = [{"id": key, "name": name, "avatar": family["avatars"][key]}
                                       for key, name in family["members"].items()]
            result["quiz_board"] = runtime.quiz_board(user.id)
        connection.send_result(msg["id"], result)
    except (ValueError,TypeError) as exc:
        connection.send_error(msg["id"],"invalid_request",str(exc))
    except OSError:
        connection.send_error(msg["id"],"storage_error","De gegevens konden niet worden opgeslagen.")

@websocket_api.websocket_command({"type":"noorhub/content",vol.Optional("bookmark"):str,vol.Optional("phonetic"):bool})
@websocket_api.async_response
async def ws_content(hass,connection,msg):
    runtime=hass.data.get(DOMAIN,{}).get("runtime")
    if runtime is None:
        connection.send_error(msg["id"],"not_ready","NoorHub is nog niet gestart")
        return
    try:
        if "phonetic" in msg:
            await runtime.personal_action(connection.user.id,"phonetic",msg["phonetic"])
        if "bookmark" in msg:
            await runtime.set_sierah_bookmark(connection.user.id,msg["bookmark"])
        connection.send_result(msg["id"],runtime.public_reading(connection.user.id))
    except ValueError as exc:
        connection.send_error(msg["id"],"content_error",str(exc))


def _dashboard_ready(runtime):
    return (runtime is not None and runtime.running and not runtime.closed
            and getattr(runtime, "panel_ready", True))


@websocket_api.websocket_command({"type": "noorhub/views"})
@callback
def ws_views(hass, connection, msg):
    runtime = hass.data.get(DOMAIN, {}).get("runtime")
    if not _dashboard_ready(runtime):
        connection.send_error(msg["id"], "not_ready", "NoorHub is nog niet gestart")
        return
    user = connection.user
    if bound := access.linked_profile(runtime, user):
        connection.send_result(msg["id"], {"views": ["home"], "profile": bound[1], "inbox": True, "version": VERSION})
        return
    connection.send_result(msg["id"], {"views": ["lezen"], "inbox": _personal_inbox_allowed(runtime, user), "version": VERSION})


@websocket_api.websocket_command({"type":"noorhub/profile_watch"})
@callback
def ws_profile_watch(hass, connection, msg):
    """Notify only this login, without exposing other users or family activity."""
    previous = object()

    @callback
    def changed(event):
        nonlocal previous
        rt = hass.data.get(DOMAIN, {}).get("runtime")
        if not rt or not rt.running or rt.closed:
            return
        bound = access.linked_profile(rt, connection.user)
        member = bound[1] if bound else None
        if member != previous:
            previous = member
            connection.send_message(websocket_api.event_message(msg["id"], {"profile": member}))

    connection.subscriptions[msg["id"]] = hass.bus.async_listen("noorhub_family_changed", changed)
    connection.send_result(msg["id"], None)
    # Close the race between the initial views response and this subscription.
    changed(None)


async def async_setup(hass,config):
    hass.data.setdefault(DOMAIN,{})
    assets = str(Path(__file__).parent / "frontend")
    await hass.http.async_register_static_paths([
        StaticPathConfig("/noorhub-static", assets, False),
        StaticPathConfig(f"/noorhub-ui-{VERSION}", assets, False),
    ])
    websocket_api.async_register_command(hass,ws_feedback)
    from .connect_http import AppInventory, LocalApp
    hass.http.register_view(AppInventory())
    hass.http.register_view(LocalApp())
    websocket_api.async_register_command(hass, ws_remote)
    websocket_api.async_register_command(hass,ws_usage)
    websocket_api.async_register_command(hass, ws_views)
    websocket_api.async_register_command(hass, ws_profile_watch)
    websocket_api.async_register_command(hass,ws_start_screen)
    websocket_api.async_register_command(hass,ws_content)
    websocket_api.async_register_command(hass,ws_kids)
    websocket_api.async_register_command(hass,ws_get)
    websocket_api.async_register_command(hass,ws_adhan_pause)
    websocket_api.async_register_command(hass,ws_profile_accounts)
    websocket_api.async_register_command(hass,ws_change)
    websocket_api.async_register_command(hass,ws_updates)
    websocket_api.async_register_command(hass,ws_release_info)
    websocket_api.async_register_command(hass,ws_release_watch)
    websocket_api.async_register_command(hass,ws_radio)
    websocket_api.async_register_command(hass,ws_recitation_sample)
    websocket_api.async_register_command(hass,ws_live_video)
    websocket_api.async_register_command(hass,ws_cast)
    websocket_api.async_register_command(hass,ws_quran_state)
    websocket_api.async_register_command(hass,ws_listening)
    websocket_api.async_register_command(hass,ws_dua_state)
    return True

async def async_setup_entry(hass,entry):
    pending = Path(hass.config.path(".noorhub-manager", "pending.json"))
    if await hass.async_add_executor_job(pending.exists):
        from homeassistant.exceptions import ConfigEntryError
        raise ConfigEntryError("Restore your NoorHub backup and finish the pending NoorHub update or rollback before migrating.")
    from .feedback import Feedback
    runtime=Runtime(hass,entry)
    runtime.cast=CastSession()
    runtime.feedback=Feedback(hass,entry.entry_id)
    from homeassistant.helpers.storage import Store
    from .connect import Connect
    from .remote_support import RemoteSupport
    runtime.connect = Connect(runtime, Store(hass, 1, f"noorhub.connect.{entry.entry_id}", private=True))
    from .home_app import HomeApp
    runtime.home_app = HomeApp(hass, Store(hass, 1, f"noorhub.lan.{entry.entry_id}", private=True))
    runtime.remote_support = RemoteSupport(runtime)
    from .usage import Usage
    runtime.usage=Usage(hass,entry,runtime.feedback)
    await runtime.usage.load()
    runtime.panel_ready=False
    hass.data[DOMAIN]["runtime"]=runtime
    try:
        runtime.kids=KidsLibrary(hass,entry.entry_id)
        await runtime.kids.load()
        from .start_screen import retire_wall_access
        await retire_wall_access(hass, entry.entry_id)
        await runtime.start()
        await runtime.home_app.start()
        await runtime.connect.start()
        from .push import Push
        runtime.connect.push = Push(runtime.connect)
        runtime.connect.push.start()
        assets = f"/noorhub-ui-{VERSION}"
        await panel_custom.async_register_panel(
            hass, frontend_url_path="noorhub", webcomponent_name=f"noorhub-hub-{VERSION.replace('.', '-')}",
            sidebar_title="NoorHub", sidebar_icon="mdi:mosque", module_url=f"{assets}/hub.js?v={VERSION}")
        # Keep existing reader bookmarks reachable without a sidebar entry.
        registered = ["noorhub"]
        try:
            await panel_custom.async_register_panel(
                hass, frontend_url_path="noorhub-lezen", webcomponent_name="noorhub-content-reader",
                module_url=f"{assets}/content-reader.js")
            registered.append("noorhub-lezen")
            remove_legacy_entities(hass, entry.entry_id)
            runtime.panel_ready=True
        except Exception:
            for path in reversed(registered):
                frontend.async_remove_panel(hass, path)
            raise
        if getattr(entry, "data", {}).get("start_requested"):
            try:
                from .start_screen import installation_panel
                await installation_panel(hass, entry)
            except Exception:
                logging.getLogger(__name__).warning("NoorHub kon niet als startscherm worden ingesteld", exc_info=True)
    except Exception:
        await runtime.close()
        hass.data[DOMAIN].pop("runtime",None)
        raise
    return True

async def async_unload_entry(hass,entry):
    runtime=hass.data[DOMAIN].pop("runtime",None)
    if runtime:
        runtime.cast.clear()
        await runtime.close()
    frontend.async_remove_panel(hass,"noorhub-lezen")
    frontend.async_remove_panel(hass,"noorhub")
    return True

async def async_remove_entry(hass,entry):
    if getattr(entry, "data", {}).get("start_user"):
        try:
            from .start_screen import installation_panel
            await installation_panel(hass, entry, remove=True)
        except Exception:
            logging.getLogger(__name__).warning("Vorig startscherm kon niet worden hersteld", exc_info=True)
    from homeassistant.helpers.storage import Store
    from .feedback import Feedback
    from .usage import Usage
    await Usage(hass,entry,Feedback(hass,entry.entry_id)).remove()
    await Store(hass,1,f"noorhub_kids.{entry.entry_id}").async_remove()
    await Store(hass,1,f"noorhub.{entry.entry_id}").async_remove()
    await Store(hass,1,f"noorhub.feedback.{entry.entry_id}").async_remove()
    await Store(hass,1,f"noorhub.connect.{entry.entry_id}").async_remove()
    await Store(hass,1,f"noorhub.lan.{entry.entry_id}").async_remove()
    await Store(hass,1,f"noorhub.remote.{entry.entry_id}").async_remove()
    await Store(hass,1,f"noorhub.shares.{entry.entry_id}").async_remove()
    await Store(hass,1,f"noorhub.screen_time.{entry.entry_id}").async_remove()
    await Store(hass,1,f"noorhub.hardware.{entry.entry_id}").async_remove()
    await Store(hass,1,f"noorhub.wall.{entry.entry_id}").async_remove()
