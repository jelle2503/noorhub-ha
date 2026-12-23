"""Interrupt playing HA audio for the automatic adhan. Never persist media URLs."""
import asyncio
from dataclasses import dataclass
from datetime import datetime
import math
import time
from urllib.parse import urlsplit

from homeassistant.core import Context
from homeassistant.util import dt as dt_util

from .multiroom import group_members, online, speaker_tree, visible_targets
from .quran_transport import ACTIVE, Playback

PAUSE, SEEK, PLAY_MEDIA, PLAY, ANNOUNCE = 1, 2, 512, 16384, 1048576
DELAY = 300
VIDEO = {"movie", "tvshow", "episode", "video", "channel", "game", "image"}
ALARMS = {"adhan", "suhoor", "tahajjud", "fast_wake", "verse_alarm"}


def _features(state):
    flags = state.attributes.get("supported_features")
    return int(flags) if isinstance(flags, int) else 0


def _identity(state):
    attrs = state.attributes
    return tuple(attrs.get(k) or "" for k in (
        "media_content_id", "media_title", "media_artist", "active_queue", "app_id"
    ))


def _audio(state):
    attrs = state.attributes
    kind = str(attrs.get("media_content_type") or "").lower()
    return (attrs.get("device_class") not in ("tv", "projector")
            and kind not in VIDEO and not kind.startswith(("video/", "image/")))


def _position(attrs):
    """Only seek within finite recordings, never on a radio/live stream."""
    pos, length = attrs.get("media_position"), attrs.get("media_duration")
    if not all(type(v) in (float, int) and math.isfinite(v) for v in (pos, length)):
        return None
    updated = attrs.get("media_position_updated_at")
    if isinstance(updated, datetime) and updated.tzinfo:
        pos += max(0, (dt_util.now() - updated).total_seconds())
    return pos if 0 < pos < length else None


def _replayable(url):
    # A provider queue, app token, relay or arbitrary command is not a recording.
    if not isinstance(url, str):
        return False
    try:
        parts = urlsplit(url)
        return bool(parts.scheme in ("https", "http") and parts.hostname and not parts.username
                    and not parts.password and not parts.query and not parts.fragment
                    and not set(parts.path.split("/")) & {"flow", "queue", "ugp", "streams"})
    except ValueError:
        return False


def _outputs(rt):
    """Include resolved Cast membership even when HA omits group_members."""
    catalog = rt.catalog()
    speakers = {row["id"]: row for row in catalog["speakers"]}
    tvs = {row["id"] for row in catalog.get("tvs", ()) if row.get("is_tv")}
    tvs.update(e for e, row in speakers.items() if row.get("is_tv"))
    states = rt.hass.states

    def children(entity):
        row = speakers.get(entity, {})
        state = states.get(entity)
        members = (group_members(state) if state else []) or row.get("group", [])
        return [m for m in members if m != entity] if row.get("is_group") else members

    for entity in visible_targets(rt.settings, speakers):
        state = states.get(entity)
        if not online(state):
            continue
        members = speaker_tree(entity, children)[0]
        if members & tvs or any((s := states.get(m)) and not _audio(s) for m in members):
            continue
        yield entity, members, speakers[entity]


@dataclass
class Interrupted:
    entity: str
    members: set
    witness: str
    identity: tuple
    url: str
    kind: str
    position: float | None
    announce: bool
    session: tuple | None = None
    temporary: dict | None = None
    previous: Playback | None = None
    friday: dict | None = None
    request: Playback | None = None
    confirmed: bool = False
    paused: bool = False
    ended: bool = False
    seek: Playback | None = None

    def same(self, state):
        current = _identity(state)
        return any(current) and all(not a or a == b for a, b in zip(self.identity, current))


class SpeakerPause:
    """Short-lived state, driven by Runtime's existing one-second timer and lock."""

    def __init__(self, rt):
        self.rt = rt
        self.items = {}
        self.start = None
        self.delay = DELAY

    async def call(self, action, entity, context=None, **data):
        await self.rt.hass.services.async_call(
            "media_player", action, {"entity_id": entity, **data}, blocking=True, context=context
        )

    def candidates(self, targets, url):
        rt = self.rt
        states = rt.hass.states
        playing = rt.quran_transport()
        rows = list(_outputs(rt))
        rows.sort(key=lambda row: (row[0] not in targets, row[0] not in playing,
                                   -len(row[1]), not row[2].get("is_group"),
                                   group_members(states.get(row[0]))[:1] != [row[0]]))
        claimed = set()
        queues = set()
        devices = set()
        for entity, members, row in rows:
            state = states.get(entity)
            if members & claimed:
                continue
            witness = entity
            queue = state.attributes.get("active_queue")
            if state.state != "playing":
                # Universal Groups can expose the transport on a member only.
                # An idle group alone is no evidence that a room belongs to it.
                if state.state != "idle":
                    continue
                witness = next((m for m in sorted(members) if (s := states.get(m))
                                and s.state == "playing" and (playing.get(entity) is s or
                                (queue and queue == s.attributes.get("active_queue")))), None)
                if not witness:
                    continue
            current = states.get(witness)
            features = _features(state)
            device = row.get("device")
            if (queue and queue in queues) or (device and device in devices):
                continue
            if (features & (PAUSE | PLAY)) != (PAUSE | PLAY):
                continue
            identity = _identity(current)
            if not any(identity[:4]) or identity[0] == url:
                continue
            if any(rt.temporary_audio.get(m, {}).get("route") in ALARMS for m in members):
                continue
            # A group that is only partially covered by the adhan cannot safely
            # be recreated from a single member's stream.
            shared = entity in targets
            media = identity[0]
            session = temporary = previous = None
            if shared and entity in playing:
                session = rt.audio_sessions["quran"][entity]
                previous = rt.quran_requests[entity]
                media = session[0]
            elif shared and (active := rt.temporary_audio.get(entity)):
                if active["request"].group_state(state, states) is not None:
                    temporary = active
                    session = rt.audio_sessions.get(active["route"], {}).get(entity)
                    previous = active["request"]
                    media = previous.url
            friday = (rt.friday.session or {}).get(entity)
            if friday and not rt.friday.owns(current, friday):
                friday = None
            attrs = current.attributes
            claimed.update(members)
            queues.add(queue)
            devices.add(device)
            yield Interrupted(entity, members, witness, identity, media,
                              attrs.get("media_content_type") or "music",
                              _position(attrs) if features & SEEK else None,
                              bool(shared and features & ANNOUNCE), session, temporary, previous, friday)

    async def prepare(self, targets, url):
        async def pause(item):
            try:
                await asyncio.wait_for(self.call("media_pause", item.entity), timeout=2)
            except Exception:
                self.rt.record("Adhan · één speaker kon niet worden gepauzeerd.")
                return
            state = self.rt.hass.states.get(item.witness)
            item.paused = bool(state and state.state == "paused" and item.same(state))
            self.items[item.entity] = item

        try:
            candidates = list(self.candidates(targets, url))
        except Exception:
            self.rt.record("Adhan · beschikbare speakers konden niet worden gecontroleerd.")
            return
        await asyncio.gather(*(pause(item) for item in candidates))

    async def dispatch(self, targets, url, kind, context):
        """Use an announcement where available so the original queue survives."""
        announced = [t for t in targets if t in self.items and self.items[t].announce]
        regular = [t for t in targets if t not in announced]

        async def send(batch):
            media = {"media_content_id": url, "media_content_type": kind}
            if batch is regular:
                await self.call("play_media", batch, context, **media)
                return
            # Some integrations finish the service only after the announcement.
            # Don't hold the scheduler lock or delay other dashboards until then.
            task = self.rt.hass.async_create_task(self.call(
                "play_media", batch, context, **media, announce=True, extra={"use_pre_announce": False}
            ))
            done, _ = await asyncio.wait({task}, timeout=1)
            if done:
                task.result()
            else:
                task.add_done_callback(self._announcement_finished)

        batches = [batch for batch in (regular, announced) if batch]
        if len(batches) == 1:
            await send(batches[0])
            return targets
        results = await asyncio.gather(*(send(batch) for batch in batches), return_exceptions=True)
        accepted = [t for batch, result in zip(batches, results) if result is None for t in batch]
        if not accepted:
            raise results[0]
        if len(accepted) < len(targets):
            self.rt.record("Adhan · één of meer speakers hebben de afspeelopdracht geweigerd.")
        return accepted

    def _announcement_finished(self, task):
        if not task.cancelled() and task.exception() and not self.rt.closed:
            self.rt.record("Adhan · de speaker meldde een fout tijdens de aankondiging.")

    def arm(self, requests, confirmed):
        self.start = time.monotonic()
        for entity, item in self.items.items():
            item.request = requests.get(entity)
            item.confirmed = entity in confirmed

    async def rollback(self):
        """A rejected adhan must not leave the house paused for five minutes."""
        self.start = time.monotonic()
        self.delay = 0
        await self.tick()
        if self.items:
            self.rt.adhan_pause = self

    def original_paused(self, entity):
        item = self.items.get(entity)
        if not item:
            return False
        state = self.rt.hass.states.get(item.witness)
        return bool(state and state.state == "paused" and item.same(state))

    def observe(self, item, elapsed):
        """Return wait/resume/replay/seek/cancel. Never issue play on the adhan."""
        states = self.rt.hass.states
        state, source = states.get(item.entity), states.get(item.witness)
        if not online(state) or not online(source) or state.state in ("off", "standby"):
            return "cancel"
        if item.friday and (self.rt.friday.session or {}).get(item.entity) is not item.friday:
            return "cancel"
        if item.seek:
            if time.monotonic() - item.seek.started > 12:
                return "cancel"
            match = item.seek.group_state(state, states)
            if (match and match.state == "playing" and match.attributes.get("media_content_id") == item.url
                    and _features(state) & SEEK):
                return "seek"
            return "cancel" if state.state == "paused" or item.seek.ended else "wait"
        if elapsed > DELAY + 300:
            return "cancel"
        paused = self.original_paused(item.entity)
        if item.witness != item.entity and state.state in ACTIVE and paused:
            if state.state != "paused" or (state.attributes.get("active_queue")
                                         and state.attributes["active_queue"] != item.identity[3]):
                paused = False
        if item.request and not item.ended and not paused:
            current = item.request.group_state(state, states)
            if current is not None:
                item.confirmed = True
                return "wait"
        if paused:
            for member in item.members - {item.witness, item.entity}:
                other = states.get(member)
                if (other and other.state == "playing" and other.attributes.get("media_content_id")
                        and other.attributes["media_content_id"] != item.identity[0]):
                    return "cancel"
            item.paused = True
            if item.confirmed:
                item.ended = True
            return "resume" if elapsed >= self.delay else "wait"
        # A native announcement can briefly report idle or a temporary relay
        # before the paused app queue becomes visible again. Do not start that
        # relay, nor infer ownership of it from the announcement flag.
        if (item.announce and item.request and not item.ended and elapsed < self.delay
                and not getattr(getattr(state, "context", None), "user_id", None)
                and (state.state == "idle" or (not item.confirmed and not item.same(source)
                     and state.state in ("playing", "buffering") and
                     state.attributes.get("active_queue") == item.identity[3]))):
            return "wait"
        if item.request and item.confirmed and state.state == "idle":
            if getattr(getattr(state, "context", None), "user_id", None):
                return "cancel"
            if any((s := states.get(m)) and s.state in ACTIVE for m in item.members):
                return "cancel"
            current_id = state.attributes.get("media_content_id")
            if current_id and current_id not in (item.request.url, item.identity[0]) and (
                    not item.request.signature or current_id != item.request.signature[0]):
                return "cancel"
            item.ended = True
            if not _replayable(item.url) or not _features(state) & PLAY_MEDIA:
                return "cancel"
            return "replay" if elapsed >= self.delay else "wait"
        # Allow HA to publish an asynchronous pause or an idle-to-adhan transition.
        if not item.confirmed and not item.ended and elapsed < 8 and (
                (not item.paused and item.same(source)) or
                (item.request and state.state in ("idle", "buffering"))):
            return "wait"
        return "cancel"

    async def restore(self, item, action):
        rt = self.rt
        entity = item.entity
        states = rt.hass.states
        state = states.get(entity)
        if action == "seek":
            await self.call("media_seek", entity, seek_position=item.position)
            return
        if item.temporary and "schedule" in item.temporary:
            owner, rule, _ = item.temporary["schedule"]
            if not any(user == owner and rule in rules for user, rules in rt.weekly_schedules()):
                return
        if item.request and rt.temporary_audio.get(entity, {}).get("request") is item.request:
            await rt.finish_audio(entity)
        if self.observe(item, time.monotonic() - self.start) != action:
            return
        if item.temporary and (radio := item.temporary.get("radio")):
            # Radio returns to the current programme, never the saved file position.
            if not item.session or not rt.active(26, item.session[2]):
                return
            item.position = None
            radio["seek"] = True
            if action != "resume":
                from .listening import current_track
                track, now = current_track(rt, radio["key"])
                item.url = track["url"]
                radio.update(title=track["title"], start=track["start"],
                             end=time.monotonic() + (track["end"] - now) / 1000)
        if action == "resume":
            if not _features(state) & PLAY:
                return
            await self.call("media_play", entity)
            request = item.previous or Playback(item.url, state, None, states)
        else:
            context = Context()
            request = Playback(item.url, state, context.id, states)
            await self.call("play_media", entity, context=context,
                            media_content_id=item.url, media_content_type=item.kind)
            # Cast can hide SEEK while idle. Wait for the restored recording.
            if item.position is not None:
                item.seek = request
        if item.friday:
            item.friday.update(confirmed=False, start=dt_util.now().timestamp())
        if item.request and item.session:
            route = item.temporary["route"] if item.temporary else "quran"
            rt.audio_sessions.setdefault(route, {})[entity] = (item.url, request.context, item.session[2])
            if item.temporary:
                rt.temporary_audio[entity] = {**item.temporary, "request": request, "confirmed": False}
            else:
                rt.quran_requests[entity] = request

    async def tick(self):
        if not self.items:
            return
        elapsed = time.monotonic() - self.start
        allowed = None
        for entity, item in list(self.items.items()):
            try:
                if item.temporary and "radio" in item.temporary and elapsed >= self.delay - 20:
                    key = item.temporary["radio"]["key"]
                    if not self.rt.radio.cached(key):
                        self.rt.radio.prefetch(self.rt.hass, key)
                action = self.observe(item, elapsed)
                if self.rt.closed:
                    return
                if action == "wait":
                    continue
                if action != "cancel":
                    if allowed is None:
                        allowed = {e: members for e, members, _ in _outputs(self.rt)}
                    if allowed.get(entity) == item.members:
                        await self.restore(item, action)
                        if action == "replay" and item.seek:
                            continue
            except Exception:
                self.rt.record("Adhan · hervatten op één speaker is niet gelukt.")
            self.items.pop(entity, None)
