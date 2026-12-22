"""One recurring verse alarm per family member, using Quran Studio's verse catalogue."""
from datetime import timedelta
import re
from urllib.parse import urlsplit
from homeassistant.helpers.network import get_url
from .const import VERSION
from time import monotonic

from homeassistant.helpers.event import async_track_time_interval
from . import household, profile_access as access, verse_schedule
from .multiroom import online, plan_audio


def valid_sound(sound):
    if not isinstance(sound, str) or not sound or len(sound) > 2048:
        return False
    if sound == "own" or re.fullmatch(r"alarm:(?:0[1-9]|10)", sound):
        return True
    if any(c.isspace() or ord(c) < 32 or c == chr(92) for c in sound):
        return False
    try:
        parts = urlsplit(sound)
        return bool(parts.scheme == "https" and parts.hostname and parts.username is None
                    and parts.password is None and parts.port != 0 and not parts.fragment)
    except ValueError:
        return False


def source(rt, row, user):
    sound = row.get("sound")
    if sound is None:
        return verse_schedule.recording(row), "audio/mpeg"
    if not valid_sound(sound):
        raise ValueError("Ongeldige audiobron")
    if sound == "own":
        saved = rt.wake_recordings.get("verse_alarm:" + user, {})
        if not saved.get("url"):
            raise ValueError("Sla eerst een eigen wekgeluid op")
        return saved["url"], "audio/wav"
    if sound.startswith("alarm:"):
        base = get_url(rt.hass, prefer_external=False).rstrip("/")
        return f"{base}/noorhub-ui-{VERSION}/alarms/{sound[6:]}.mp3", "audio/mpeg"
    return sound, "audio/wav" if urlsplit(sound).path.lower().endswith(".wav") else "audio/mpeg"


def validate(value):
    keys = {"enabled", "time", "days", "verse", "reciter", "seconds", "volume", "rise", "peak", "ramp"}
    if isinstance(value, dict) and "end_verse" in value:
        keys.add("end_verse")
    if isinstance(value, dict) and "sound" in value:
        if not valid_sound(value["sound"]):
            raise ValueError("Kies een wekgeluid of een geldige HTTPS-audio-URL")
        keys.add("sound")
    if (not isinstance(value, dict) or set(value) != keys or
            type(value["enabled"]) is not bool or type(value["rise"]) is not bool or
            not isinstance(value["time"], str) or not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", value["time"]) or
            not isinstance(value["days"], list) or not 1 <= len(value["days"]) <= 7 or
            any(type(n) is not int or not 0 <= n <= 6 for n in value["days"]) or
            not isinstance(value["reciter"], str) or value["reciter"] not in verse_schedule.RECITERS or
            not isinstance(value["verse"], str) or not verse_schedule.valid_verse(value["verse"])):
        raise ValueError("Kies weekdagen, tijd, vers en reciteur.")
    if "end_verse" in value:
        chapter, first = value["verse"].split(":")
        last = value["end_verse"]
        if ("sound" in value or type(last) is not int or last < int(first)
                or not verse_schedule.valid_verse(f"{chapter}:{last}")):
            raise ValueError("Kies weekdagen, tijd, vers en reciteur.")
    for key, low, high in (("volume", 1, 100), ("peak", 1, 100), ("seconds", 5, 3600), ("ramp", 1, 3600)):
        if type(value[key]) is not int or not low <= value[key] <= high:
            raise ValueError("Controleer het volume en de speelduur")
    if value["rise"] and (value["volume"] >= value["peak"] or value["ramp"] > value["seconds"]):
        raise ValueError("Kies een hoger eindvolume en een opbouwtijd binnen de speelduur")
    return {**value, "days": sorted(set(value["days"]))}


def volume(row, elapsed):
    if not row["rise"]:
        return row["volume"]
    part = min(1, max(0, elapsed / row["ramp"]))
    return round(row["volume"] + (row["peak"] - row["volume"]) * part)


async def save(rt, account, member, value):
    async with rt.lock:
        row = validate(value)
        user = household.identity(account, member, rt.families)
        if not rt.active(27, user):
            raise ValueError("Module is uitgeschakeld")
        if row.get("sound") == "own":
            source(rt, row, user)
        if row["enabled"] and not access.wake_target(rt, user):
            raise ValueError(access.ASSIGN)
        family = rt.families.get(account, {})
        preferences = family.get("preferences", {})
        mine = {**preferences.get(member, {}), "verse_alarm": row}
        families = {**rt.families, account: {**family, "preferences": {**preferences, member: mine}}}
        await rt.save(families=families)
        rt.families = families
        # Switching one profile's alarm off must not silence another profile.
        await stop(rt, user=user)


async def start_due(rt, now, reserved):
    for user in rt.profile_users():
        if user and rt.active(27, user) and user not in getattr(rt, "verse_wakes", {}):
            await start_one(rt, now, reserved, user)


async def start_one(rt, now, reserved, user):
    account, _, member = user.partition("/")
    prefs = rt.families.get(account, {}).get("preferences", {}).get(member or "self", {})
    row = prefs.get("verse_alarm")
    if not row or not row["enabled"] or now.weekday() not in row["days"] or now.strftime("%H:%M") != row["time"]:
        return
    key = f"verse-alarm:{user}:{now.date()}:{row['time']}"
    if key in rt.ledger:
        return
    rt.ledger = {k:v for k,v in rt.ledger.items() if v > now.timestamp()-7*86400}
    rt.ledger[key] = now.timestamp()
    try:
        await rt.save()
    except Exception:
        rt.ledger.pop(key, None)
        raise
    entity = access.wake_target(rt, user)
    state = rt.hass.states.get(entity) if entity else None
    if not online(state) or rt.friday.overlap([entity], [*reserved, *(rt.friday.session or {}), *(c["entity"] for c in getattr(rt, "verse_wakes", {}).values())]):
        rt.record("Koranwekker overgeslagen · speaker niet beschikbaar")
        return
    if not (int(state.attributes.get("supported_features", 0)) & 4 and
            int(state.attributes.get("supported_features", 0)) & 4096):
        rt.record("Koranwekker vereist volumeregeling en stoppen")
        return
    try:
        clock = {"user": user, "entity": entity, "row": row, "start": monotonic(), "last": row["volume"]}
        await play(rt, clock, 0)
        async def watch(_now):
            if rt.lock.locked() or rt.verse_wakes.get(user) is not clock:
                return
            async with rt.lock:
                try:
                    await advance(rt, monotonic() - clock["start"], user)
                except Exception:
                    rt.record("Koranwekker afgebroken · controleer de speaker")
                    await stop(rt, user=user)
        clock["cancel"] = async_track_time_interval(rt.hass, watch, timedelta(seconds=1))
        rt.verse_wakes[user] = clock
        rt.hass.bus.async_fire("noorhub_family_changed")
    except Exception as exc:
        rt.record(f"Koranwekker mislukt: {exc}")


async def play(rt, clock, elapsed):
    entity, row = clock["entity"], clock["row"]
    level = volume(row, elapsed)
    plan = plan_audio(rt.hass.states, [entity], {}, level)
    if plan.targets != [entity]:
        raise ValueError(access.ASSIGN)
    # Keep a cursor only for the ringing session. The saved start and the
    # duration/volume clock stay fixed across all verses and repetitions.
    if "end_verse" in row:
        chapter, start = row["verse"].split(":")
        current = clock.get("next_verse", int(start))
        row = {**row, "verse": f"{chapter}:{current}"}
    url, mime = source(rt, row, clock["user"])
    await rt.play_audio(plan, url, mime, "verse_alarm", clock["user"])
    clock["last"] = level
    clock["sent"] = elapsed
    if "end_verse" in row:
        clock["next_verse"] = current + 1 if current < row["end_verse"] else int(start)


async def stop(rt, *, user=None, control=True):
    clocks = getattr(rt, "verse_wakes", {})
    if user is None:
        for owner in list(clocks):
            await stop(rt, user=owner, control=control)
        return
    clock = clocks.pop(user, None)
    if not clock:
        return
    clock["cancel"]()
    entity = clock["entity"]
    rt.hass.bus.async_fire("noorhub_family_changed")
    session = rt.temporary_audio.get(entity)
    if not session or session["route"] != "verse_alarm":
        return
    try:
        if control and access.wake_target(rt, clock["user"]) == entity:
            await rt.stop_audio("verse_alarm", clock["user"])
    finally:
        if rt.temporary_audio.get(entity) is session:
            await rt.finish_audio(entity, restore=control and access.wake_target(rt, clock["user"]) == entity)


async def advance(rt, elapsed, user):
    clock = rt.verse_wakes[user]
    entity, row = clock["entity"], clock["row"]
    state = rt.hass.states.get(entity)
    session = rt.temporary_audio.get(entity)
    if (not online(state) or not session or session["route"] != "verse_alarm" or
            access.wake_target(rt, clock["user"]) != entity):
        return await stop(rt, user=user, control=False)
    if not rt.active(27, user) or elapsed >= row["seconds"]:
        return await stop(rt, user=user)
    if state.state == "idle" and session["confirmed"]:
        current = state.attributes.get("volume_level")
        if current is not None and abs(current-clock["last"]/100) > .015:
            # Do not restart at a higher level after the listener turned it down.
            return await stop(rt, user=user, control=False)
        await play(rt, clock, elapsed)
        return
    if state.state == "playing" and session["request"].group_state(state, rt.hass.states) is not None:
        session["confirmed"] = True
        level = volume(row, elapsed)
        if level != clock["last"]:
            current = state.attributes.get("volume_level")
            if current is None or abs(current - clock["last"]/100) > .015:
                # A manual volume change wins over all subsequent ramp steps.
                clock["row"] = {**row, "rise":False, "volume":clock["last"]}
                if current is not None:
                    clock["last"] = clock["row"]["volume"] = round(current*100)
                    if clock["last"] == 0:
                        await stop(rt, user=user)
                return
            await rt.hass.services.async_call("media_player", "volume_set",
                {"entity_id":entity, "volume_level":level/100}, blocking=True)
            clock["last"] = level
            if entity in session["levels"]:
                session["levels"][entity] = (session["levels"][entity][0], level/100)
    elif session["confirmed"] or elapsed - clock["sent"] >= 20:
        await stop(rt, user=user, control=False)
