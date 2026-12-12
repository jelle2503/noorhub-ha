"""NoorHub Home Assistant integration: one local entry point with account-specific views."""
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
from .wall import WallAccess, ws_wall, ws_wall_access
from .kids import KidsLibrary

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

def _personal_inbox_allowed(runtime, user):
    """Only personal accounts. A paired tablet or Kids account is never a mailbox."""
    return user.is_admin or (
        runtime.wall.user_id != user.id
        and not any(p.get("user") == user.id for p in runtime.kids.profiles.values())
    )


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

@websocket_api.websocket_command({"type":"noorhub/usage",vol.Optional("enabled"):bool})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_usage(hass,connection,msg):
    runtime=hass.data.get(DOMAIN,{}).get("runtime")
    if runtime is None or runtime.closed or "enabled" in msg and not connection.user.is_owner:
        connection.send_error(msg["id"],"access","Geen toegang")
        return
    try:
        await runtime.usage.update(msg.get("enabled"))
        sent=True
    except ValueError:
        sent=False
    connection.send_result(msg["id"],{"enabled":runtime.usage.enabled,"sent":sent})


@websocket_api.websocket_command({"type":"noorhub/quran_state"})
@websocket_api.require_admin
@callback
def ws_quran_state(hass,connection,msg):
    runtime=hass.data.get(DOMAIN,{}).get("runtime")
    if runtime is None:
        connection.send_error(msg["id"],"not_ready","NoorHub is nog niet gestart"); return
    connection.send_result(msg["id"],runtime.quran_state())


@websocket_api.websocket_command({"type":"noorhub/updates",vol.Optional("action",default="status"):str,vol.Optional("value"):object})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_updates(hass,connection,msg):
    runtime=hass.data.get(DOMAIN,{}).get("runtime")
    if runtime is None:
        connection.send_error(msg["id"],"not_ready","NoorHub is nog niet gestart"); return
    try:
        state=await runtime.update_action(msg["action"],msg.get("value"))
        connection.send_result(msg["id"],state)
    except (ValueError,OSError) as exc:
        connection.send_error(msg["id"],"update_failed",str(exc))


@websocket_api.websocket_command({"type": "noorhub/get",vol.Optional("profile",default="self"):str})
@websocket_api.require_admin
@callback
def ws_get(hass,connection,msg):
    runtime=hass.data.get(DOMAIN,{}).get("runtime")
    if runtime is None:
        connection.send_error(msg["id"],"not_ready","NoorHub is nog niet gestart")
    else:
        try: connection.send_result(msg["id"],runtime.family_snapshot(connection.user.id,msg.get("profile","self"),connection.user.is_owner))
        except ValueError as exc: connection.send_error(msg["id"],"invalid_profile",str(exc))

@websocket_api.websocket_command({"type": "noorhub/change",vol.Required("action"):str,vol.Optional("profile",default="self"):str,vol.Optional("value"):object})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_change(hass,connection,msg):
    runtime=hass.data.get(DOMAIN,{}).get("runtime")
    if runtime is None:
        connection.send_error(msg["id"],"not_ready","NoorHub is nog niet gestart"); return
    action=msg["action"]; value=msg.get("value")
    try:
        from .household import identity
        member=msg.get("profile","self")
        account=connection.user.id
        user=identity(account,member,runtime.families)
        if action.startswith("family_"): await runtime.family_change(account,member,action,value)
        elif action=="alarm_voice":
            audio=await runtime.edit_alarm_voice(account,member,value)
            if value.get("op")=="read":
                connection.send_result(msg["id"],{"audio":audio}); return
        elif action in ("speaker_menu","tv_menu"):
            if not isinstance(value,dict): raise ValueError("Ongeldige speakerkeuze")
            await runtime.configure({},menu_change=(action,value))
        elif action in ("module_speaker","module_speaker_test"):
            if not isinstance(value,dict) or not isinstance(value.get("route"),str): raise ValueError("Ongeldige speakerkeuze")
            route=value["route"]
            change={k:v for k,v in value.items() if k!="route"}
            if action=="module_speaker_test":
                async with runtime.lock:
                    prefs=runtime.families.get(account,{}).get("preferences",{}).get(member,{})
                    if not isinstance(change.get("id"),str): raise ValueError("Ongeldige speakerkeuze")
                    await runtime.output("test",test_speaker=change["id"],test_route=route,
                                         alarm=prefs.get("alarm",{}) if route=="fast_alarm" else None)
            elif route=="fast_alarm":
                await runtime.family_change(account,member,"family_alarm_speaker",change)
            else: await runtime.configure({},module_speaker=(route,change))
        elif action=="verse_schedule": await runtime.edit_verse_schedule(value)
        elif action=="configure": await runtime.configure(value)
        elif action=="set_madhhab": await runtime.set_madhhab(user, value)
        elif action=="sierah_mark": await runtime.set_sierah_mark(user,value)
        elif action=="sierah_bookmark": await runtime.set_sierah_bookmark(user,value)
        elif action=="guide_position": await runtime.save_guide_position(user,value)
        elif action=="adhkar_step": await runtime.session_action(user,value)
        elif action=="set_source_mark": await runtime.set_source_mark(user,value)
        elif action=="license_apply": await runtime.change_license(value if isinstance(value,str) and value else "invalid")
        elif action=="license_remove": await runtime.change_license(None)
        elif action=="refresh": await runtime.refresh()
        elif action in ("suhoor_voice_save","suhoor_voice_read","suhoor_voice_delete"):
            recording=await runtime.edit_suhoor_voice(action,value)
            if action=="suhoor_voice_read":
                connection.send_result(msg["id"],{"audio":recording})
                return
        elif action == "adhan_speaker": await runtime.configure({},adhan_speaker=value)
        elif action == "adhan_speaker_test":
            if not isinstance(value,str): raise ValueError("Ongeldige speakerkeuze")
            async with runtime.lock: await runtime.output("test",test_speaker=value)
        elif action == "kahf_target": await runtime.configure({},kahf_target=value)
        elif action == "fast_alarm_day": await runtime.set_fast_alarm_day(value)
        elif action in ("fast_wake_stop","suhoor_stop","tahajjud_stop"):
            async with runtime.lock: await runtime.stop_audio(action.removesuffix("_stop"), user=user)
        elif action == "fast_wake":
            async with runtime.lock: await runtime.output(action)
        elif action in ("kahf_play", "kahf_stop"):
            from homeassistant.util import dt as dt_util
            async with runtime.lock:
                if action == "kahf_play":
                    await runtime.friday.play(dt_util.now())
                else:
                    await runtime.friday.finish(stop=True, message="Al-Kahf gestopt")
        elif action=="scene_test":
            async with runtime.lock: await runtime.activate_scene(value)
        elif action=="test":
            async with runtime.lock: await runtime.output("test")
        elif action=="quran_play":
            async with runtime.lock:
                if isinstance(value,dict) and set(value)=={"url","speaker"} and isinstance(value["speaker"],str):
                    await runtime.output("quran",selected_url=value["url"],quran_speaker=value["speaker"])
                else: await runtime.output("quran",selected_url=value)
        elif action in ("quran_pause","quran_resume","quran_stop"):
            async with runtime.lock: await runtime.quran_control(action,value)
        elif action=="adhan_stop":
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
            if not runtime.active(module): raise ValueError("Module is uitgeschakeld")
            async with runtime.lock: await runtime.output(action)
        elif action=="stop":
            async with runtime.lock:
                speakers=[x for x in runtime.settings["speakers"] if hass.states.get(x)]
                if speakers: await hass.services.async_call("media_player","media_stop",{"entity_id":speakers},blocking=True)
        else: await runtime.personal_action(user, action, value, owner=connection.user.is_owner and member=="self")
        connection.send_result(msg["id"],runtime.family_snapshot(account,member,connection.user.is_owner))
    except Exception as exc:
        connection.send_error(msg["id"],"noorhub_error",str(exc)[:300])

@websocket_api.websocket_command({"type":"noorhub/kids",vol.Required("action"):str,vol.Optional("value"):dict})
@websocket_api.async_response
async def ws_kids(hass,connection,msg):
    runtime=hass.data.get(DOMAIN,{}).get("runtime")
    if runtime is None or not runtime.active(13):
        connection.send_error(msg["id"],"unavailable","NoorHub Kids is niet ingeschakeld.")
        return
    user, action, value = connection.user, msg["action"], msg.get("value", {})
    if not user.is_admin and runtime.wall.user_id == user.id:
        connection.send_error(msg["id"], "unauthorized", "Dit account is aan het wanddisplay gekoppeld.")
        return
    try:
        if action in ("create", "edit"):
            async with runtime.lock:
                if value.get("user") and value["user"] == runtime.wall.user_id:
                    raise ValueError("Kies een apart account voor de kindermodus.")
                result = await runtime.kids.request(user, action, value)
        else:
            result = await runtime.kids.request(user, action, value)
        if action == "home":
            result = {**result, "phonetic": runtime.profiles.get(user.id, {}).get("phonetic", False)}
        connection.send_result(msg["id"],result)
    except (ValueError,TypeError) as exc:
        connection.send_error(msg["id"],"invalid_request",str(exc))

@websocket_api.websocket_command({"type":"noorhub/content",vol.Optional("bookmark"):str,vol.Optional("phonetic"):bool})
@websocket_api.async_response
async def ws_content(hass,connection,msg):
    runtime=hass.data.get(DOMAIN,{}).get("runtime")
    if runtime is None:
        connection.send_error(msg["id"],"not_ready","NoorHub is nog niet gestart")
        return
    if not connection.user.is_admin and runtime.wall.user_id == connection.user.id:
        connection.send_error(msg["id"], "unauthorized", "Dit account is aan het wanddisplay gekoppeld.")
        return
    try:
        if "phonetic" in msg:
            await runtime.personal_action(connection.user.id,"phonetic",msg["phonetic"])
        if "bookmark" in msg:
            await runtime.set_sierah_bookmark(connection.user.id,msg["bookmark"])
        connection.send_result(msg["id"],runtime.public_reading(connection.user.id))
    except ValueError as exc:
        connection.send_error(msg["id"],"content_error",str(exc))


@websocket_api.websocket_command({"type": "noorhub/views"})
@callback
def ws_views(hass, connection, msg):
    runtime = hass.data.get(DOMAIN, {}).get("runtime")
    if not runtime or not runtime.running:
        connection.send_error(msg["id"], "not_ready", "NoorHub is nog niet gestart")
        return
    user = connection.user
    if runtime.wall.user_id == user.id and not user.is_admin:
        views = ["tablet"]
    else:
        child = runtime.active(13) and any(p["user"] == user.id for p in runtime.kids.profiles.values())
        views = ["kids", "lezen"] if child else ["lezen"]
    connection.send_result(msg["id"], {"views": views, "inbox": _personal_inbox_allowed(runtime, user)})


async def async_setup(hass,config):
    hass.data.setdefault(DOMAIN,{})
    assets = str(Path(__file__).parent / "frontend")
    await hass.http.async_register_static_paths([
        StaticPathConfig("/noorhub-static", assets, False),
        StaticPathConfig(f"/noorhub-ui-{VERSION}", assets, False),
    ])
    websocket_api.async_register_command(hass,ws_feedback)
    websocket_api.async_register_command(hass,ws_usage)
    websocket_api.async_register_command(hass, ws_views)
    websocket_api.async_register_command(hass,ws_wall)
    websocket_api.async_register_command(hass,ws_wall_access)
    websocket_api.async_register_command(hass,ws_content)
    websocket_api.async_register_command(hass,ws_kids)
    websocket_api.async_register_command(hass,ws_get)
    websocket_api.async_register_command(hass,ws_change)
    websocket_api.async_register_command(hass,ws_updates)
    websocket_api.async_register_command(hass,ws_quran_state)
    return True

async def async_setup_entry(hass,entry):
    pending = Path(hass.config.path(".noorhub-manager", "pending.json"))
    if await hass.async_add_executor_job(pending.exists):
        from homeassistant.exceptions import ConfigEntryError
        raise ConfigEntryError("Restore your pilot backup and finish the pending NoorHub update or rollback before migrating.")
    from .feedback import Feedback
    runtime=Runtime(hass,entry)
    runtime.feedback=Feedback(hass,entry.entry_id)
    from .usage import Usage
    runtime.usage=Usage(hass,entry,runtime.feedback)
    await runtime.usage.load()
    hass.data[DOMAIN]["runtime"]=runtime
    try:
        runtime.kids=KidsLibrary(hass,entry.entry_id)
        await runtime.kids.load()
        runtime.wall = WallAccess(hass, entry.entry_id)
        await runtime.wall.load()
        await runtime.start()
        await hass.config_entries.async_forward_entry_setups(entry,["sensor","binary_sensor"])
        assets = f"/noorhub-ui-{VERSION}"
        await panel_custom.async_register_panel(
            hass, frontend_url_path="noorhub", webcomponent_name=f"noorhub-hub-{VERSION.replace('.', '-')}",
            sidebar_title="NoorHub", sidebar_icon="mdi:mosque", module_url=f"{assets}/hub.js?v={VERSION}")
        # Keep existing tablet and reader bookmarks reachable without sidebar entries.
        registered = ["noorhub"]
        try:
            for path, tag, asset in (
                ("noorhub-wall", "noorhub-wall", "wall.js"),
                ("noorhub-kids", "noorhub-kids", "kids.js"),
                ("noorhub-lezen", "noorhub-content-reader", "content-reader.js"),
            ):
                await panel_custom.async_register_panel(
                    hass, frontend_url_path=path, webcomponent_name=tag, module_url=f"{assets}/{asset}")
                registered.append(path)
        except Exception:
            for path in reversed(registered):
                frontend.async_remove_panel(hass, path)
            raise
    except Exception:
        await runtime.close()
        hass.data[DOMAIN].pop("runtime",None)
        raise
    return True

async def async_unload_entry(hass,entry):
    if not await hass.config_entries.async_unload_platforms(entry,["sensor","binary_sensor"]): return False
    runtime=hass.data[DOMAIN].pop("runtime",None)
    if runtime: await runtime.close()
    frontend.async_remove_panel(hass,"noorhub-wall")
    frontend.async_remove_panel(hass,"noorhub-lezen")
    frontend.async_remove_panel(hass,"noorhub-kids")
    frontend.async_remove_panel(hass,"noorhub")
    return True

async def async_remove_entry(hass,entry):
    from homeassistant.helpers.storage import Store
    from .feedback import Feedback
    from .usage import Usage
    await Usage(hass,entry,Feedback(hass,entry.entry_id)).remove()
    await Store(hass,1,f"noorhub_kids.{entry.entry_id}").async_remove()
    await Store(hass,1,f"noorhub.{entry.entry_id}").async_remove()
    await Store(hass,1,f"noorhub.feedback.{entry.entry_id}").async_remove()
    await WallAccess(hass,entry.entry_id).store.async_remove()
