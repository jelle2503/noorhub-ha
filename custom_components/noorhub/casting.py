"""Private, installation-local TV sessions. No receiver URLs, recordings or stored pairing codes."""
import asyncio
import secrets
from hashlib import sha256
from time import monotonic

from .live_tv import CHANNELS, live_video

PLAY_MEDIA = 512
STOP = 4096
MAX_SDP = 32768


def television_rows(rt):
    """Match the TV menu. Cast receivers without a TV device class are common."""
    menu = rt.settings.get("tv_menu")
    rows = []
    for state in rt.hass.states.async_all("media_player"):
        attrs = state.attributes
        if menu is not None and state.entity_id not in menu:
            continue
        if attrs.get("restored") or attrs.get("device_class") in ("speaker", "receiver"):
            continue
        if not int(attrs.get("supported_features") or 0) & PLAY_MEDIA:
            continue
        if state.entity_id not in rt.settings.get("tvs", ()) and attrs.get("device_class") != "tv":
            # Cast receivers may lack both TURN_OFF and device_class.
            from homeassistant.helpers import entity_registry
            entry = entity_registry.async_get(rt.hass).async_get(state.entity_id)
            if not entry or entry.platform != "cast" or entry.disabled_by or entry.original_device_class == "speaker":
                continue
        rows.append({"id": state.entity_id, "name": state.name,
                     "ready": state.state not in ("unknown", "unavailable")})
    return rows


class CastSession:
    """One local display per installation. Bind both ends to their authenticated sockets."""
    def __init__(self):
        self.live = {}
        self.lock = asyncio.Lock()
        self.timer = None
        self.clear()

    def clear(self):
        if self.timer:
            self.timer.cancel()
        self.timer = self.receiver = self.sender = self.pin = None
        self.offer = self.answer = self.mode = None
        self.expires = self.misses = 0

    def expire(self, seconds):
        self.expires = monotonic() + seconds
        if self.timer:
            self.timer.cancel()
        self.timer = asyncio.get_running_loop().call_later(seconds, self.clear)

    def signal(self, who, receiver, action, msg):
        if monotonic() >= self.expires:
            self.clear()
        if action == "listen" and receiver:
            if self.receiver and self.receiver is not who:
                raise ValueError
            self.clear()
            self.receiver = who
            self.pin = f"{secrets.randbelow(100000000):08}"
            self.expire(180)
            return {"pin": self.pin}
        if action == "connect" and not receiver:
            code = msg.get("pin", "")
            if not self.pin or not code.isascii() or not secrets.compare_digest(code, self.pin):
                self.misses += 1
                if self.pin and self.misses >= 5:
                    self.clear()
                raise ValueError
            mode = msg.get("mode")
            description = msg.get("sdp", "")
            if mode not in ("screen", "board") or (mode == "screen" and not valid_sdp(description)):
                raise ValueError
            self.sender, self.mode, self.offer, self.pin = who, mode, description, None
            self.seen = {True: monotonic(), False: monotonic()}
            self.expire(40)
            return {"mode": mode}
        if who is not (self.receiver if receiver else self.sender):
            raise ValueError
        if action == "end":
            self.clear()
            return {}
        if action == "answer" and receiver and self.mode == "screen" and self.offer and not self.answer:
            if not valid_sdp(msg.get("sdp", "")):
                raise ValueError
            self.answer = msg["sdp"]
            self.offer = None
            return {}
        if action != "poll":
            raise ValueError
        if not self.sender:
            return {"mode": "waiting"}
        if monotonic() - self.seen[not receiver] > 35:
            self.clear()
            raise ValueError
        self.seen[receiver] = monotonic()
        self.expire(40)
        result = {"mode": self.mode}
        if receiver and self.offer:
            result["sdp"] = self.offer
        if not receiver and self.answer:
            result["sdp"], self.answer = self.answer, None
        return result

    def current(self, rt, user):
        session = self.live.get(user)
        if not session:
            return None
        entity, channel, url, expiry = session
        state = rt.hass.states.get(entity)
        if not state or state.state in ("idle", "off", "unknown", "unavailable") or monotonic() >= expiry or sha256(str(state.attributes.get("media_content_id")).encode()).digest() != url:
            return None
        return {"entity": entity, "channel": channel, "can_stop": bool(int(state.attributes.get("supported_features") or 0) & STOP)}

    async def playback(self, rt, user, action, msg, client, permitted):
        async with self.lock:
            if not permitted():
                raise ValueError
            if action == "list":
                rows = television_rows(rt)
                if rt.focus():
                    for row in rows:
                        if row["id"] in rt.settings.get("tvs", ()):
                            row["ready"] = False
                return {"devices": rows, "active": self.current(rt, user)}
            entity = msg.get("entity")
            services = rt.hass.services
            if action == "stop":
                active = self.current(rt, user)
                if not active or entity != active["entity"] or not active["can_stop"]:
                    raise ValueError
                await services.async_call("media_player", "media_stop", {"entity_id": entity}, blocking=True)
                self.live.pop(user, None)
                return {}
            channel = msg.get("channel")
            def available():
                return (permitted() and any(row["id"] == entity and row["ready"] for row in television_rows(rt))
                        and not (rt.focus() and entity in rt.settings.get("tvs", ())))
            if action != "play" or channel not in CHANNELS or not available():
                raise ValueError
            stream = await live_video(client, channel)
            if not available():
                raise ValueError
            await services.async_call("media_player", "play_media", {
                "entity_id": entity, "media_content_type": "application/vnd.apple.mpegurl",
                "media_content_id": stream,
            }, blocking=True)
            self.live[user] = (entity, channel, sha256(stream.encode()).digest(), monotonic() + 43200)
            return {"sent": True}


def valid_sdp(sdp):
    return 0 < len(sdp) <= MAX_SDP and sdp.startswith("v=0") and "\nm=video " in sdp and "\nm=application " not in sdp
