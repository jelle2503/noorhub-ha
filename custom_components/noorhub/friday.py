"""Friday household scheduling and media ownership. Call under the runtime lock."""
from datetime import datetime, time, timedelta, timezone
from urllib.parse import unquote

from .const import KAHF_TRACKS
from .multiroom import plan_audio, visible_targets

PLAYING = {"playing", "buffering", "paused"}


def friday_slot(day, hhmm, zone):
    """First occurrence of a repeated local time. Skip a time lost to a clock change."""
    if day.weekday() != 4:
        return None
    local = datetime.combine(day, time.fromisoformat(hhmm), zone)
    roundtrip = local.astimezone(timezone.utc).astimezone(zone)
    return local if local.replace(tzinfo=None) == roundtrip.replace(tzinfo=None) else None


def next_friday(now, hhmm, ledger):
    day = now.date() + timedelta(days=(4 - now.weekday()) % 7)
    for offset in (0, 7, 14):
        date = day + timedelta(days=offset)
        slot = friday_slot(date, hhmm, now.tzinfo)
        if slot and slot.timestamp() >= now.timestamp() and f"kahf:play:{date}" not in ledger:
            return slot
    return None


def speaker_group(states, entity):
    """Expand nested HA groups, including coordinators that list themselves."""
    pending = [entity]
    covered = {entity}
    coordinator = False
    while pending:
        parent = pending.pop()
        state = states.get(parent)
        if state is None:
            continue
        for field in ("group_members", "entity_id"):
            members = state.attributes.get(field)
            if not isinstance(members, (list, tuple)):
                continue
            if parent == entity and members and members[0] == entity:
                coordinator = True
            for member in members:
                if isinstance(member, str) and member.startswith("media_player.") and member not in covered:
                    covered.add(member)
                    pending.append(member)
    return covered, coordinator


class FridayPlayer:
    def __init__(self, runtime):
        self.rt = runtime
        self.session = None
        self.status = ""

    def describe(self, now):
        result = {"status": self.status, "session": bool(self.session), "next": {}}
        if self.rt.active(14) and self.rt.effective_settings()["kahf_enabled"]:
            slot = next_friday(now, self.rt.settings["kahf_time"], self.rt.ledger)
            if slot:
                result["next"]["play"] = slot.isoformat()
        return result

    def player(self, target):
        state = self.rt.hass.states.get(target) if target else None
        if not state or state.state in ("unknown", "unavailable") or not state.attributes.get("supported_features", 0) & 512:
            raise ValueError("Speaker niet bereikbaar")
        return state

    def announce(self, message):
        self.status = message
        self.rt.record(message)

    async def media(self, action, target, **values):
        await self.rt.hass.services.async_call("media_player", action, {"entity_id": target, **values}, blocking=True)

    async def restore(self, session, state):
        for entity,levels in session.get("room_volumes",{}).items():
            room=self.rt.hass.states.get(entity)
            current=room.attributes.get("volume_level") if room else None
            if isinstance(current,(int,float)) and abs(current-levels["applied"])<.011:
                await self.media("volume_set",entity,volume_level=levels["previous"])
        old = session["previous"]
        current = state.attributes.get("volume_level") if state else None
        if old is not None and isinstance(current, (int, float)) and abs(current - session["volume"]) < .011:
            await self.media("volume_set", session["target"], volume_level=old)

    def load_session(self, stored):
        self.session = None
        if not isinstance(stored,dict):
            return
        if isinstance(stored.get("target"),str):
            stored = {stored["target"]:stored}  # Earlier single-speaker pilot.
        rows = {target:row for target,row in stored.items() if isinstance(row,dict) and
                row.get("target")==target and isinstance(row.get("url"),str) and
                all(k in row for k in ("previous","volume","start","confirmed"))}
        self.session = rows or None

    @staticmethod
    def owns(state,row):
        current = state.attributes.get("media_content_id") if state else None
        return isinstance(current,str) and unquote(current)==unquote(row["url"])

    async def finish(self, *, stop, message, targets=None):
        if not self.session:
            return
        errors = []
        for target in list(self.session if targets is None else targets):
            row = self.session.get(target)
            if not row:
                continue
            state = self.rt.hass.states.get(target)
            try:
                if state and (self.owns(state,row) or state.state in ("idle","off","standby")):
                    if stop and state.state in PLAYING:
                        await self.media("media_stop",target)
                    await self.restore(row,state)
            except Exception:
                errors.append(target)
            self.session.pop(target)
        self.session = self.session or None
        self.announce(message if not errors else "Luidspreker reageert niet: "+", ".join(errors))
        await self.rt.save()

    async def observe(self, now):
        if not self.session:
            return
        changed = False
        ended, failed = [], []
        for target,row in self.session.items():
            pause = getattr(self.rt, "adhan_pause", None)
            if pause and (item := pause.items.get(target)) and item.friday is row and item.request and not item.seek:
                # The adhan temporarily displaced this recording. Keep the
                # listener's stop action and the original volume restoration.
                continue
            state = self.rt.hass.states.get(target)
            if state and state.state in PLAYING and self.owns(state,row):
                if not row["confirmed"]:
                    row["confirmed"] = True
                    changed = True
            elif row["confirmed"]:
                ended.append(target)
            elif now.timestamp() - row["start"] >= 30:
                failed.append(target)
        if changed:
            self.announce("Al-Kahf speelt")
            await self.rt.save()
        if ended:
            await self.finish(stop=False, message="Al-Kahf beëindigd",targets=ended)
        if failed:
            await self.finish(stop=False, message="Speaker heeft afspelen niet bevestigd: "+", ".join(failed),targets=failed)

    async def play(self, now):
        rt, s = self.rt, self.rt.effective_settings()
        if not rt.active(14) or rt.closed:
            raise ValueError("Module is uitgeschakeld")
        if self.session:
            raise ValueError("Al-Kahf speelt al")
        selected = visible_targets(s,s["kahf_speakers"])
        if not selected:
            raise ValueError("Kies een speaker voor Al-Kahf")
        levels=s["multiroom"].get("kahf_volumes",{})
        catalog=rt.catalog()["speakers"] if any("/" in key for key in levels) else []
        plan=plan_audio(rt.hass.states,selected,levels,s["kahf_volume"],catalog)
        targets = plan.targets
        covered = set().union(*plan.coverage.values())
        if not set(selected) <= covered:
            raise ValueError("Speaker niet bereikbaar: " + ", ".join(sorted(set(selected) - covered)))
        track = KAHF_TRACKS[s["kahf_track"]]
        sessions = {}
        for target in targets:
            state = self.player(target)
            if state.state in PLAYING:
                raise ValueError("Speaker is in gebruik: "+target)
            previous = state.attributes.get("volume_level")
            if not state.attributes.get("supported_features",0) & 4 or not isinstance(previous,(int,float)):
                previous = None
            volume=plan.volumes.get(target,s["kahf_volume"]) / 100
            if target not in plan.volumes: previous=None
            sessions[target] = {"target":target, "url":track["url"], "previous":previous, "volume":volume,
                                "start":now.timestamp(), "confirmed":False}
            rooms={}
            for entity in plan.coverage[target] & plan.volumes.keys():
                if entity==target: continue
                old=rt.hass.states.get(entity).attributes.get("volume_level")
                if isinstance(old,(int,float)): rooms[entity]={"previous":old,"applied":plan.volumes[entity]/100}
            sessions[target]["room_volumes"]=rooms
        self.session = sessions
        try:
            await rt.save()
        except Exception:
            self.session = None
            raise
        try:
            for target in targets:
                if sessions[target]["previous"] is not None:
                    await self.media("volume_set",target,volume_level=sessions[target]["volume"])
                for entity,levels in sessions[target]["room_volumes"].items():
                    await self.media("volume_set",entity,volume_level=levels["applied"])
            await self.media("play_media",targets if len(targets)>1 else targets[0],
                             media_content_id=track["url"],media_content_type="audio/mpeg")
        except Exception:
            await self.finish(stop=True, message="Al-Kahf kon niet starten")
            raise
        self.announce("Al-Kahf aangevraagd")
        await self.observe(now)

    def overlap(self, selected, targets):
        states = self.rt.hass.states
        claimed = set().union(*(speaker_group(states, target)[0] for target in targets))
        return any(speaker_group(states, entity)[0] & claimed for entity in selected)

    async def tick(self, now, priority_targets):
        rt, s = self.rt, self.rt.effective_settings()
        await self.observe(now)
        if not rt.active(14):
            await self.finish(stop=True, message="Vrijdagplanning uitgeschakeld")
            return
        if not s["kahf_enabled"]:
            return
        slot = friday_slot(now.date(), s["kahf_time"], now.tzinfo)
        if not slot or not 0 <= now.timestamp() - slot.timestamp() < 60 or slot.timestamp() < rt.started.timestamp():
            return
        key = f"kahf:play:{now.date()}"
        if key in rt.ledger:
            return
        rt.ledger = {k:v for k,v in rt.ledger.items() if v > now.timestamp() - 8*86400}
        rt.ledger[key] = now.timestamp()
        try:
            await rt.save()
        except Exception:
            rt.ledger.pop(key, None)
            raise
        try:
            if self.overlap(visible_targets(s, s["kahf_speakers"]), priority_targets):
                raise ValueError("Adhan of wekroep heeft voorrang")
            await self.play(now)
        except Exception as exc:
            self.announce("Al-Kahf · " + str(exc)[:160])
