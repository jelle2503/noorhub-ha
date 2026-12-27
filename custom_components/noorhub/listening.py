"""Short-lived household listening state. No history, arbitrary playback URLs or HA user IDs."""
from copy import deepcopy
from functools import lru_cache
import math
import re
import time

from . import household
from .const import CHAPTER_TRACKS
from .friday import speaker_group
from .multiroom import group_members, online, visible_targets
from .quran_transport import ACTIVE
from .radio import STATIONS

BUSY = "Speaker is bezet"
PROTECTED = "De adhan is beschermd"
STALE = "Deze stream is niet meer beschikbaar"
ROUTES = {"quran", "radio", "hifz", "dua", "verse_schedule", "masjid"}
COMMANDS = {"pause": ("media_pause", 1), "resume": ("media_play", 16384), "stop": ("media_stop", 4096)}
LOCAL = {"quran", "radio", "hifz", "dua", "adhkar", "journey", "ayah", "kids", "live", "masjid"}


def coverage(rt, entity, catalog=None):
    """Some Cast groups have members only in the registry."""
    members = speaker_group(rt.hass.states, entity)[0]
    if catalog is None:
        catalog = rt.catalog()["speakers"]
    for row in catalog:
        if row["id"] == entity:
            members.update(row.get("group") or ())
            break
    return members


def guard(rt, targets, *, user=None, replace=None, volume=False):
    """Called under the playback lock, before any service call, including group volume."""
    catalog = rt.catalog()["speakers"]
    members = set().union(*(coverage(rt, t, catalog) for t in targets))
    own = set()
    paused = getattr(rt, "adhan_pause", None)
    if paused and any(item.members & members for item in paused.items.values()):
        raise ValueError(PROTECTED)
    for target, slot in getattr(rt, "temporary_audio", {}).items():
        if "adhan_guard" in slot and (slot["adhan_guard"].get("members", set()) | coverage(rt, target, catalog)) & members:
            raise ValueError(PROTECTED)
    for route, sessions in rt.audio_sessions.items():
        for entity, (_, _, owner) in sessions.items():
            covered = coverage(rt, entity, catalog)
            if not covered & members:
                continue
            request = request_for(rt, route, entity)
            if request is not None:
                current = request.group_state(rt.hass.states.get(entity), rt.hass.states)
                if not current and (request.ended or time.monotonic() - request.started > 30):
                    continue
            if (entity in targets and user is not None and owner == user and
                    (route == replace or replace == "masjid" and route == "radio" or volume and route in ROUTES)):
                own.update(covered)
                continue
            raise ValueError(BUSY)
    if any(coverage(rt, t, catalog) & members for t in rt.friday.session or {}):
        raise ValueError(BUSY)
    if replace != "masjid" and any((s := rt.hass.states.get(t)) and s.state in ACTIVE for t in members - own):
        raise ValueError(BUSY)


def request_for(rt, route, entity):
    if route == "quran":
        return getattr(rt, "quran_requests", {}).get(entity)
    slot = getattr(rt, "temporary_audio", {}).get(entity, {})
    return slot.get("request") if slot.get("route") == route else None


def volume_targets(rt, entity):
    state = rt.hass.states.get(entity)
    if not online(state):
        return []
    if (state.attributes.get("supported_features") or 0) & 4:
        return [entity]
    return [t for t in sorted(speaker_group(rt.hass.states, entity)[0] - {entity})
            if online(s := rt.hass.states.get(t)) and (s.attributes.get("supported_features") or 0) & 4]


def level_ok(level):
    return type(level) in (int, float) and 0 <= level <= 1 and math.isfinite(level)


async def set_level(rt, entity, level, user):
    if not isinstance(entity, str) or entity not in rt.verse_speakers() or not level_ok(level):
        raise ValueError(STALE)
    guard(rt, [entity], user=user, volume=True)
    ids = volume_targets(rt, entity)
    if not ids:
        raise ValueError("Speaker niet beschikbaar")
    await rt.hass.services.async_call("media_player", "volume_set",
        {"entity_id": ids, "volume_level": level}, blocking=True)


def profile(family, member):
    if member == household.BASE:
        return family.get("name", "Mijn profiel")
    return family.get("members", {}).get(member)


@lru_cache(maxsize=128)
def chapter_for(url):
    # Reuse the studio catalogue. Assabile filenames are not always chapter numbers.
    path = url.removeprefix("https://media.assabile.com")
    for tracks in CHAPTER_TRACKS.values():
        for number, item in tracks.items():
            if item == path or item == url:
                return number
    return None


def mosque_name(rt, station):
    # Resolve only the public directory ID. Never accept names or URLs from a client.
    return next((s["name"][:150] for s in getattr(getattr(rt, "masjid", None), "stations", ())
                 if s.get("id") == station and isinstance(s.get("name"), str)), None)


def title_info(route, url, slot):
    # Only public programme fields or numeric references. Never forward HA media metadata.
    if route == "radio" and (radio := slot.get("radio")):
        return {"station": radio["key"], "title": radio["title"][:150]}
    if route == "dua" and "dua" in slot:
        return {"entry": slot["dua"][0]}
    if route in {"quran", "hifz", "verse_schedule"}:
        if route != "hifz" and (chapter := chapter_for(url)):
            return {"chapter": chapter}
        match = re.search(r"/(\d{3})(\d{3})?\.mp3$", url)
        if match and 1 <= int(match[1]) <= 114:
            return {"chapter": int(match[1]), "verse": int(match[2] or 0)}
    return {}


# A foreground activity is a short lease on the HA connection, never a score
# or an entry in the persisted family. Audio already has its own lifecycle.
ACTIVITY_SECONDS = 90


def _share_activity(family, member):
    if not family.get("status_auto", {}).get(member):
        return False
    manual = family.get("statuses", {}).get(member)
    if not manual:
        return True
    from homeassistant.util import dt as dt_util
    return manual["day"] != dt_util.now().date().isoformat()


def note_activity(rt, connection, account, member, code):
    if code not in ("quran", "dhikr", "adhkar", "hifz", ""):
        raise ValueError("Ongeldige status")
    key = id(connection)
    family = rt.families.get(account, {})
    if key not in getattr(rt, "listening_clients", {}) or not _share_activity(family, member):
        return
    actor = household.identity(account, member, rt.families)
    previous = rt.profile_activity.get(key)
    if code:
        rt.profile_activity[key] = (actor, code, time.monotonic())
    elif previous and previous[:2] == (actor, "quran"):
        rt.profile_activity.pop(key, None)


def forget_activity(rt, actor):
    for key, (user, _, _) in list(getattr(rt, "profile_activity", {}).items()):
        if user == actor:
            rt.profile_activity.pop(key, None)


def overview(rt, account, member, admin, connection):
    """Reuse the playback subscription. Only publish an opted-in status code."""
    radio = set()
    items = rows(rt, account, member, admin, connection, radio=radio)
    family = rt.families.get(account, {})
    now = time.monotonic()
    latest = {}
    for key, (user, code, stamp) in list(getattr(rt, "profile_activity", {}).items()):
        if now - stamp >= ACTIVITY_SECONDS or key not in rt.listening_clients:
            rt.profile_activity.pop(key, None)
            continue
        who = household.selected_member(account, user)
        if who and (who not in latest or stamp > latest[who][0]):
            latest[who] = (stamp, code)
    active = {who: "radio" for who in radio}
    active.update({who: row[1] for who, row in latest.items()})
    restricted = not connection.user.is_admin and not (family.get("competition") and rt.active(25))
    result = {who: code for who, code in active.items()
              if (not restricted or who == member) and profile(family, who) and _share_activity(family, who)}
    return items, result


def quiet(rt, entity, state, matched):
    pause = getattr(rt, "adhan_pause", None)
    if pause and entity in pause.items:
        return True
    def silent(s):
        return s.attributes.get("is_volume_muted") or s.attributes.get("volume_level") == 0
    if silent(state):
        return True
    members = [s for child in group_members(state) if child != entity
               and online(s := rt.hass.states.get(child))]
    if members:
        playing = [s for s in members if s.state == "playing"]
        return all(silent(s) for s in (playing or members))
    return bool(matched and silent(matched))


def rows(rt, account, member, admin, connection=None, *, radio=None):
    family = rt.families.get(account, {})
    avatars = household.avatars(family)
    result = []
    for route, sessions in rt.audio_sessions.items():
        if route not in ROUTES:
            continue
        for entity, (url, token, owner) in sessions.items():
            key = household.selected_member(account, owner)
            name = profile(family, key)
            if not name or not visible_targets(rt.settings, [entity]):
                continue
            state = rt.hass.states.get(entity)
            request = request_for(rt, route, entity)
            if not request or not online(state):
                continue
            matched = request.group_state(state, rt.hass.states)
            slot = getattr(rt, "temporary_audio", {}).get(entity, {})
            if not matched and (request.ended or slot.get("confirmed") or time.monotonic() - request.started > 30):
                continue
            own = key == member
            row = dict(name=name, avatar=avatars.get(key, 0), speaker=entity, route=route, own=own,
                       state=matched.state if matched else "starting", **title_info(route, url, slot))
            pause = getattr(rt, "adhan_pause", None)
            if route == "masjid":
                if title := mosque_name(rt, url.rpartition("/")[0].rpartition("/")[2]):
                    row["title"] = title
            if quiet(rt, entity, state, matched):
                row["quiet"] = True
            if (own or admin) and not (pause and entity in pause.items):
                row["token"] = str(token)
                row["features"] = (state.attributes.get("supported_features") or 0) if matched else 0
                if own and route == "radio" and matched and "radio" in slot:
                    info = slot["radio"]
                    row["start"] = info["start"]
                    row["direct"] = info.get("direct", False)
                    for attr in ("media_position", "media_position_updated_at"):
                        if attr in matched.attributes:
                            row[attr] = matched.attributes[attr]
                levels = [rt.hass.states.get(t).attributes.get("volume_level") for t in volume_targets(rt, entity)]
                if matched and levels and all(level_ok(v) for v in levels):
                    row["volume"] = round(sum(levels) / len(levels), 3)
            if radio is not None and route in ("radio", "masjid") and row["state"] == "playing" and not row.get("quiet"):
                radio.add(key)
            result.append(row)
    for client, (actor, local) in getattr(rt, "local_listening", {}).items():
        key = household.selected_member(account, actor)
        name = profile(family, key)
        if radio is not None and name and any(item["route"] in ("radio", "masjid") and item["state"] == "playing" for item in local):
            radio.add(key)
        if name and client != id(connection):
            for item in local:
                row = {**item, "name": name, "avatar": avatars.get(key, 0), "own": key == member}
                if item["route"] == "masjid":
                    if title := mosque_name(rt, row.pop("station")):
                        row["title"] = title
                result.append(row)
    return result


def presence(rt, connection, user, value):
    """Only share bounded, recognised playback descriptors for this open browser."""
    if id(connection) not in getattr(rt, "listening_clients", {}) or not isinstance(value, list) or len(value) > 10:
        raise ValueError(STALE)
    for item in value:
        if (not isinstance(item, dict) or set(item) - {"route", "state", "chapter", "station"}
                or not isinstance(item.get("route"), str) or item["route"] not in LOCAL
                or item.get("state") not in ("playing", "paused")
                or type(item.get("chapter", 1)) is not int or not 1 <= item.get("chapter", 1) <= 114
                or not isinstance(item.get("station", "all"), str)):
            raise ValueError(STALE)
        if item["route"] == "masjid":
            if (set(item) != {"route", "state", "station"} or not rt.active(34, user)
                    or not re.fullmatch(r"pilot|[a-f0-9]{16}", item["station"])):
                raise ValueError(STALE)
        elif item.get("station", "all") not in STATIONS:
            raise ValueError(STALE)
    if value:
        rt.local_listening[id(connection)] = (user, value)
    else:
        rt.local_listening.pop(id(connection), None)


async def control(rt, account, member, admin, value):
    """A token belongs to one generation of a stream, never to the speaker forever."""
    if not isinstance(value, dict) or not isinstance(value.get("op"), str):
        raise ValueError(STALE)
    extra = {"volume": {"level"}, "seek": {"seconds"}}.get(value["op"], set())
    if set(value) != {"speaker", "op", "token"} | extra:
        raise ValueError(STALE)
    op, entity = value["op"], value["speaker"]
    if not isinstance(entity, str) or entity not in rt.verse_speakers():
        raise ValueError(STALE)
    for route in ROUTES:
        row = rt.audio_sessions.get(route, {}).get(entity)
        if not row or str(row[1]) != value["token"]:
            continue
        owner = household.selected_member(account, row[2])
        if not profile(rt.families.get(account, {}), owner) or not (owner == member or admin):
            raise ValueError(STALE)
        state = rt.hass.states.get(entity)
        request = request_for(rt, route, entity)
        matched = request and request.group_state(state, rt.hass.states)
        if not matched:
            raise ValueError(STALE)
        if op == "volume":
            return await set_level(rt, entity, value["level"], row[2])
        guard(rt, [entity], user=row[2], replace=route)
        if op == "seek":
            seconds = value["seconds"]
            if (route != "quran" or not (state.attributes.get("supported_features") or 0) & 2
                    or type(seconds) not in (int, float) or not 0 <= seconds <= 86400):
                raise ValueError(STALE)
            await rt.hass.services.async_call("media_player", "media_seek",
                {"entity_id": entity, "seek_position": seconds}, blocking=True)
            return
        if (not isinstance(op, str) or op not in COMMANDS or
                (op != "stop" and (op == "resume") != (matched.state == "paused"))):
            raise ValueError(STALE)
        service, flag = COMMANDS[op]
        if not (state.attributes.get("supported_features") or 0) & flag:
            raise ValueError("Deze speaker ondersteunt deze bediening niet.")
        await rt.hass.services.async_call("media_player", service, {"entity_id": [entity]}, blocking=True)
        if op == "stop":
            if route == "quran":
                rt.audio_sessions[route].pop(entity, None)
                rt.quran_requests.pop(entity, None)
            else:
                await rt.finish_audio(entity)
        if op == "resume" and route == "radio":
            rt.temporary_audio[entity]["radio"]["seek"] = True
        return
    raise ValueError(STALE)

# Keep only recent monotonic seconds in memory. All sources for one profile
# share these seconds, including two open dashboards and overlapping groups.
class ListeningClock:
    def __init__(self):
        self.windows = {}
        self.previous = {}

    def reset(self, account):
        for key in list(self.windows):
            if household.selected_member(account, key[0]):
                del self.windows[key]
        for user in list(self.previous):
            if household.selected_member(account, user):
                del self.previous[user]

    @staticmethod
    def eligible(rt, user):
        account, _, member = user.partition("/")
        family = rt.families.get(account, {})
        if (family.get("competition") and family.get("members")
                and (not member or member in family["members"]) and rt.active(25, user)):
            return family

    def add(self, user, day, round_id, now, seconds):
        window = self.windows.setdefault((user, day, round_id), dict(seen=set(), pending=0))
        seen = window["seen"]
        seen.intersection_update(range(now - 15, now + 1))
        window["pending"] += len(seconds - seen)
        seen.update(seconds)
        window["last"] = now

    def local(self, rt, user, value, today):
        family = self.eligible(rt, user)
        if (not family or not isinstance(value, dict) or set(value) != {"day", "round", "ages"}
                or value["day"] != today or type(value["round"]) is not int
                or value["round"] != family.get("competition_round", 0)
                or not isinstance(value["ages"], list) or not 1 <= len(value["ages"]) <= 15
                or any(type(a) is not int or not 0 <= a < 15 for a in value["ages"])):
            raise ValueError(STALE)
        now = int(time.monotonic())
        self.add(user, today, value["round"], now, {now - a for a in value["ages"]})

    def speakers(self, rt):
        for route, module in (("masjid", 34), ("radio", 26), ("quran", 3)):
            for entity, (_, _, owner) in rt.audio_sessions.get(route, {}).items():
                if not owner or not visible_targets(rt.settings, [entity]):
                    continue
                state = rt.hass.states.get(entity)
                request = request_for(rt, route, entity)
                if not request or not online(state):
                    continue
                matched = request.group_state(state, rt.hass.states)
                if not matched or matched.state != "playing" or quiet(rt, entity, state, matched):
                    continue
                family = self.eligible(rt, owner)
                if family and rt.active(module, owner):
                    yield owner, family.get("competition_round", 0)

    async def tick(self, rt, today):
        # Called under the runtime lock. Do not extrapolate across a suspended
        # system, a changed profile, midnight or a competition reset.
        now = int(time.monotonic())
        current = {}
        for user, round_id in self.speakers(rt):
            prior = self.previous.get(user)
            current[user] = (today, round_id, now)
            if prior and prior[:2] == (today, round_id) and 0 < now - prior[2] <= 3:
                self.add(user, today, round_id, now, set(range(prior[2] + 1, now + 1)))
        self.previous = current
        due, written = {}, []
        for key, w in list(self.windows.items()):
            user, day, round_id = key
            idle = day != today or now - w["last"] > 15
            if not w["pending"]:
                if idle:
                    del self.windows[key]
                continue
            account, _, member = user.partition("/")
            # A prior pause may have saved a partial minute. Flush at the next
            # whole minute so the quarter point appears at 15:00, even on resume.
            if w["pending"] < 60 and not idle:
                scores = rt.families.get(account, {}).get("scores", {}).get(member or household.BASE, {})
                if scores.get(day, {}).get("media_seconds", 0) % 60 + w["pending"] < 60:
                    continue
            family = self.eligible(rt, user)
            if not family or round_id != family.get("competition_round", 0):
                del self.windows[key]
                continue
            if account not in due:
                due[account] = deepcopy(family)
            scores = due[account].setdefault("scores", {}).setdefault(member or household.BASE, {})
            row = scores.setdefault(day, {})
            written.append(w)
            # Keep the legacy fixed points on old days, as in household.update.
            if not household.MEDIA_EVENTS.intersection(row):
                row["media_seconds"] = min(25 * 3600, row.get("media_seconds", 0) + w["pending"])
        if due:
            families = {**rt.families, **due}
            await rt.save(families=families)
            rt.families = families
            for w in written:
                w["pending"] = 0
            rt.hass.bus.async_fire("noorhub_family_changed")


def publish(rt):
    """The existing wake tick only emits a new list when it actually changes."""
    for update in list(getattr(rt, "listening_clients", {}).values()):
        update()


def current_track(rt, key):
    guide = rt.radio.cached(key)
    if guide:
        for track in guide["tracks"]:
            if track["start"] <= guide["now"] < track["end"]:
                return track, guide["now"]
    raise ValueError("Uitzending niet beschikbaar")


async def start_radio(rt, value, user, *, previous=None):
    if (not isinstance(value, dict) or set(value) != {"speaker", "station"}
            or value["station"] not in STATIONS or not rt.active(26, user) or rt.closed):
        raise ValueError("Live Quran Radio is uitgeschakeld")
    entity, key = value["speaker"], value["station"]
    if not isinstance(entity, str) or entity not in rt.verse_speakers():
        raise ValueError("Speaker niet beschikbaar")
    state = rt.hass.states.get(entity)
    if not online(state):
        raise ValueError("Speaker niet beschikbaar")
    track, now = current_track(rt, key)
    if previous is not None and rt.temporary_audio.get(entity) is not previous:
        return
    guard(rt, [entity], user=user, replace="radio")
    from .multiroom import plan_audio
    plan = plan_audio(rt.hass.states, [entity], {}, rt.settings["audio_volume"])
    plan.volumes.clear()
    if plan.targets != [entity]:
        raise ValueError("Speaker niet beschikbaar")
    await rt.play_audio(plan, track["url"], "audio/mpeg", "radio", user)
    slot = rt.temporary_audio[entity]
    slot["radio"] = {"key": key, "title": track["title"], "start": track["start"], "seek": True,
                     "end": time.monotonic() + (track["end"] - now) / 1000}
    await seek_live(rt, entity, slot, now)


async def seek_live(rt, entity, slot, now):
    radio = slot["radio"]
    state = rt.hass.states.get(entity)
    if radio["seek"] and online(state) and (player := slot["request"].group_state(state, rt.hass.states)) and player.state == "playing":
        radio["seek"] = False
        slot["confirmed"] = True
        # A receiver may only support play_media, or advertise seek and reject
        # it for this stream. Keep playing and rejoin at the next guide boundary.
        if radio.get("direct") or not (state.attributes.get("supported_features") or 0) & 2:
            radio["direct"] = True
            return
        try:
            await rt.hass.services.async_call("media_player", "media_seek",
                {"entity_id": entity, "seek_position": max(0, now - radio["start"]) / 1000}, blocking=True)
        except Exception:
            radio["direct"] = True
            rt.record("Live Quran Radio · deze speaker speelt de opname vanaf het begin")


async def advance_radio(rt, entity, slot):
    """Advance the selected receiver only. No HTTP or wait for metadata inside the audio lock."""
    radio = slot["radio"]
    key = radio["key"]
    user = rt.audio_sessions["radio"][entity][2]
    state = rt.hass.states.get(entity)
    now = time.monotonic()
    if not online(state):
        await rt.finish_audio(entity, restore=False)
        return
    matched = slot["request"].group_state(state, rt.hass.states)
    near_end = now >= radio["end"] - 2
    if matched:
        slot["confirmed"] = True
    elif not (near_end and state.state == "idle" and slot["confirmed"]):
        if slot["confirmed"] or now - slot["request"].started > 30:
            await rt.finish_audio(entity, restore=False)
        return
    if not visible_targets(rt.settings, [entity]):
        await rt.finish_audio(entity, restore=False)
        return
    pause = getattr(rt, "adhan_pause", None)
    if pause and entity in pause.items:
        radio["seek"] = True
        return
    if matched and matched.state == "paused":
        radio["seek"] = True
        return
    guide = rt.radio.cached(key)
    if not guide or guide["tracks"][-1]["end"] - guide["now"] < 30000:
        rt.radio.prefetch(rt.hass, key)
    if not guide:
        if now > radio["end"] + 60:
            await rt.finish_audio(entity, restore=False)
        return
    track, timestamp = current_track(rt, key)
    if track["start"] != radio["start"]:
        if not rt.active(26, user):
            await rt.finish_audio(entity, restore=False)
            return
        await start_radio(rt, {"speaker": entity, "station": key}, user, previous=slot)
    else:
        await seek_live(rt, entity, slot, timestamp)
