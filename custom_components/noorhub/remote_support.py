"""One local grant for co-browsing NoorHub and HA. The operator never receives an HA login."""
import asyncio
from collections import deque
import re
import secrets
from time import monotonic, time

from .const import VERSION

DURATION = 1800
FRAME = re.compile("[a-f0-9]{32}")


class RemoteSupport:
    def __init__(self, runtime):
        self.rt = runtime
        self.expires = self.wall_end = 0
        self.mode = "off"
        self.timer = self.idle = self.owner = self.ticket = self.key = None
        self.watch = False
        self.starting = False
        self.events = deque(maxlen=32)
        self.sync_lock = asyncio.Lock()
        self.last_check = 0
        self.frames = {}
        self.token = None
        self.sequence = 0
        self.offer = self.declined = None
        self.revision = 0

    def log(self, event):
        self.events.appendleft([int(time()), event])

    def left(self):
        return max(0, min(self.expires - monotonic(), self.wall_end - time()))

    def valid(self, connection):
        if self.owner and (self.left() <= 0 or self.rt.closed):
            self.stop("expired")
        return self.owner is connection and self.mode != "off"

    def status(self, connection):
        mine = self.valid(connection)
        return {"mode": self.mode if mine else "busy" if self.owner else "off",
                "watching": self.watch if mine else False, "seconds": int(self.left()),
                "ticket": self.ticket if mine else None, "events": list(self.events),
                "offer": self.offer if mine and self.mode == "status" else None}

    def heartbeat(self):
        if self.idle:
            self.idle.cancel()
        self.idle = asyncio.get_running_loop().call_later(12, self.stop, "stopped")

    async def start(self, connection, permitted):
        if self.owner or self.starting:
            raise PermissionError
        self.starting = True
        try:
            token = await self.rt.feedback.account_token(connection.user.id)
            if not permitted():
                raise PermissionError
            result = await self.rt.feedback.request(connection.user, "create", {
                "category": "bug", "module": "NoorHub Support", "nonce": secrets.token_hex(16),
                "title": "Hulp op afstand",
                "body": "Ik vraag hulp bij NoorHub en Home Assistant. Open live hulp voor de technische status. "
                        "Vraag daar mijn toestemming voor meekijken en bedienen van beide apps. Maximaal 30 minuten.",
            })
            if not permitted() or not re.fullmatch("NH-[A-F0-9]{12}", result.get("id", "")):
                raise PermissionError
            self.owner, self.ticket, self.token = connection, result["id"], token
            self.key = secrets.token_hex(16)
            self.offer = self.declined = None
            self.revision += 1
            self.expires, self.wall_end = monotonic() + DURATION, time() + DURATION
            self.timer = asyncio.get_running_loop().call_later(DURATION, self.stop, "expired")
            self.mode = "status"
            self.last_check = 0
            self.events.clear()
            self.log("status")
            self.heartbeat()
            connection.subscriptions[-id(self)] = lambda: self.stop("stopped", disconnected=True) if self.owner is connection else None
        finally:
            self.starting = False

    def stop(self, reason, *, disconnected=False):
        if not self.owner:
            return
        if not disconnected:
            self.owner.subscriptions.pop(-id(self), None)
        if self.timer:
            self.timer.cancel()
        if self.idle:
            self.idle.cancel()
        self.sequence += 1
        token, payload = self.token, {"op":"remote_sync", "mode":"end", "id":self.ticket,
                                     "key":self.key, "seq":self.sequence}
        self.owner = self.key = self.token = self.ticket = None
        self.offer = self.declined = None
        self.revision += 1
        self.expires = self.wall_end = 0
        self.mode, self.watch = "off", False
        self.frames.clear()
        self.log(reason)
        self.rt.hass.async_create_task(self._erase(token, payload), "noorhub support end")

    async def _erase(self, token, payload):
        try:
            await self.rt.feedback.send(token, payload, timeout=4)
        except (ValueError, TimeoutError, OSError):
            pass  # The relay also drops the last frame on a missed heartbeat.

    def reset_grant(self, reason):
        self.revision += 1
        self.frames.clear()
        self.mode = "status"
        self.declined, self.offer = self.offer, None
        self.log(reason)

    def consent(self, connection, action, offer):
        if not self.valid(connection):
            raise PermissionError
        if action == "support_revoke" and self.mode == "control":
            self.reset_grant("revoked")
            return
        if (self.mode != "status" or not self.watch or not self.offer or offer != self.offer
                or action not in ("support_allow_both", "support_decline")):
            raise PermissionError
        if action == "support_decline":
            self.reset_grant("declined")
            return
        self.revision += 1
        self.frames.clear()
        self.mode = "control"
        self.log("both")

    def report(self):
        from homeassistant.const import __version__ as ha_version
        availability = []
        for entity in self.rt.settings.get("speakers", []):
            state = self.rt.hass.states.get(entity)
            availability.append(bool(state and state.state not in ("unknown","unavailable")))
        test = "geslaagd" if self.rt.remote.tested else "niet bevestigd"
        prayer = "actueel" if self.rt.fresh() else "controle nodig"
        return (f"NoorHub {VERSION} · Home Assistant {ha_version}\n"
                f"Tailscale · {self.rt.remote.state} · verbindingstest {test}\n"
                f"Gebedstijden · {prayer} · speakers beschikbaar {sum(availability)}/{len(availability)}")

    async def sync(self, connection, msg, permitted):
        frame = msg.get("frame", "")
        if not self.valid(connection) or not FRAME.fullmatch(frame):
            raise PermissionError
        key, mode, revision = self.key, self.mode, self.revision
        async with self.sync_lock:
            if not permitted() or not self.valid(connection) or key != self.key or revision != self.revision:
                return None
            if monotonic() - self.last_check > 10:
                self.last_check = monotonic()
                if not self.rt.remote.lock.locked():
                    try:
                        async with asyncio.timeout(2):
                            await self.rt.remote.inspect()
                    except Exception:
                        self.rt.remote.state = "unknown"
            if not permitted() or not self.valid(connection) or key != self.key or revision != self.revision:
                return None
            self.heartbeat()
            self.sequence += 1
            payload = {"op":"remote_sync", "id":self.ticket, "key":key, "mode":mode, "seq":self.sequence, "protocol":2,
                       "frame":frame, "report":self.report()}
            if self.declined:
                payload["decline"] = self.declined
            if mode == "control":
                if not self.watch or not self.offer:
                    raise PermissionError
                focus = msg.get("focus", "")
                editable = msg.get("editable") is True and bool(FRAME.fullmatch(focus))
                payload.update(offer=self.offer, editable=editable, focus=focus if editable else None)
                image = msg.get("image", "")
                if not image.startswith("data:image/jpeg;base64,/9j/") or len(image) > 120000:
                    raise ValueError("image")
                payload["image"] = image
            now = monotonic()
            self.frames = {k:v for k,v in self.frames.items() if now - v < 5}
            if mode == "control":
                self.frames[frame] = now
            reply = await self.rt.feedback.send(self.token, payload, timeout=4)
            if not permitted() or not self.valid(connection) or key != self.key or revision != self.revision:
                return None
            if reply.get("ended"):
                self.stop("expired")
                return None
            watching = reply.get("watching") is True and not reply.get("reset")
            if self.watch != watching:
                self.log("watching" if watching else "left")
            self.watch = watching
            self.declined = None
            offer = reply.get("offer")
            if not watching or not isinstance(offer, str) or not FRAME.fullmatch(offer):
                offer = None
            if mode == "control" and offer != self.offer:
                self.reset_grant("revoked")
                return None
            if mode == "status" and self.offer != offer:
                self.offer = offer
                if offer:
                    self.log("requested")
            command = reply.get("input")
            if self.mode == "control" and self.watch and isinstance(command, dict):
                sent = self.frames.pop(command.get("frame"), None)
                if sent is not None and monotonic()-sent < 5:
                    self.log("edit" if "text" in command else "scroll" if command.get("scroll") else "click")
                    return command
        return None


async def dispatch(rt, connection, msg, access):
    def permitted():
        user = connection.user
        return bool(rt and rt.running and not rt.closed and user.is_admin and user.is_active
                    and not user.system_generated and access.allowed(rt, connection)
                    and access.current(rt, connection) == "self")

    action = msg["action"]
    if not permitted():
        if rt and rt.remote_support.owner is connection:
            rt.remote_support.stop("stopped")
        raise PermissionError
    support = rt.remote_support
    if action == "family_ticket":
        return await rt.family_access.ticket(connection, access, permitted)
    if not action.startswith("support_"):
        view = await rt.remote.inspect(action, connection, permitted)
        if not permitted():
            raise PermissionError
        return view
    command = None
    if action == "support_start":
        await support.start(connection, permitted)
    elif action == "support_stop":
        support.stop("stopped")
    elif action == "support_sync":
        command = await support.sync(connection, msg, permitted)
    else:
        support.consent(connection, action, msg.get("offer"))
    if not permitted():
        if support.owner is connection:
            support.stop("stopped")
        raise PermissionError
    return {**support.status(connection), "input":command}
