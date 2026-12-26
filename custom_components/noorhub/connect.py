"""Device pairing and revocation. No HA password or HA access token leaves the home."""
import asyncio
import base64
import hashlib
import json
import re
import secrets
import time
from contextlib import suppress
from types import SimpleNamespace

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

RELAY = "wss://noorhubhome.com/api/connect/"
MAX_FRAME = 5 * 1024 * 1024
TTL = 120
DEVICE_LIFETIME = 90 * 86400
HEX = re.compile("[0-9a-f]{32}")


def encode(value):
    return base64.b64encode(value).decode("ascii")


class DeviceUser(SimpleNamespace):
    """App-scoped actor. Never registered with HA or used for generic HA commands."""


class Connect:
    def __init__(self, rt, store):
        self.rt, self.store = rt, store
        self.pending, self.devices, self.sessions = {}, {}, {}
        self.lock = asyncio.Lock()
        self.token = None
        self.task = None
        self.online = False
        self.closed = False
        self.failures = []
        self.expiry = self.unlisten = None

    async def start(self):
        data = await self.store.async_load() or {}
        self.token = data.get("route") or secrets.token_hex(32)
        self.devices = data.get("devices", {})
        from homeassistant.core import callback

        @callback
        def changed(event):
            self.refresh()
        self.unlisten = self.rt.hass.bus.async_listen("noorhub_family_changed", changed)
        self.refresh()

    @property
    def room(self):
        return hashlib.sha256(self.token.encode()).hexdigest()

    def valid(self, key, remote=False):
        d = self.devices.get(key)
        if self.closed or not d or remote and not d["away"] or d["until"] <= time.time():
            return False
        family = self.rt.families.get(d["account"], {})
        return bool(family.get("pin") and (d["profile"] == "self" or d["profile"] in family.get("members", {})))

    def request(self):
        now = time.monotonic()
        self.pending = {k:v for k,v in self.pending.items() if v[0] > now and not v[1].done()}
        if len(self.pending) >= 12 or self.closed:
            raise PermissionError
        code = f"{secrets.randbelow(100_000_000):08}"
        while code in self.pending:
            code = f"{secrets.randbelow(100_000_000):08}"
        future = asyncio.get_running_loop().create_future()
        self.pending[code] = (now + TTL, future)
        return code, future

    async def manage(self, msg, connection, permitted):
        async with self.lock:
            if not permitted() or isinstance(connection.user, DeviceUser):
                raise PermissionError
            account = connection.user.id
            action = msg["action"]
            updated = self.devices.copy()
            if action == "approve":
                now = time.monotonic()
                self.failures = [t for t in self.failures if now-t < 60]
                if len(self.failures) >= 5:
                    raise PermissionError
                code, profile = msg["code"], msg["member"]
                if not re.fullmatch(r"[0-9]{8}", code) or code not in self.pending:
                    self.failures.append(now)
                    raise PermissionError
                until, future = self.pending.pop(code)
                if future.done() or until <= now or len(updated) >= 64:
                    raise PermissionError
                family = self.rt.families[account]
                if profile != "self" and profile not in family.get("members", {}):
                    raise PermissionError
                key = secrets.token_hex(16)
                device = {"account": account, "profile": profile, "secret": encode(secrets.token_bytes(32)),
                          "away": msg.get("away") is True, "until": int(time.time()) + DEVICE_LIFETIME}
                updated[key] = device
                await self.store.async_save({"route": self.token, "devices": updated})
                if future.done() or time.monotonic() >= until or not permitted() or self.closed:
                    await self.store.async_save({"route": self.token, "devices": self.devices})
                    raise PermissionError
                self.devices = updated
                future.set_result({"device": key, "secret": device["secret"], "profile": profile,
                                   "relay": RELAY + self.room if device["away"] else None})
                self.refresh()
            elif action == "remove":
                key = msg["device"]
                if updated.get(key, {}).get("account") != account:
                    raise PermissionError
                del updated[key]
                await self.store.async_save({"route": self.token, "devices": updated})
                self.devices = updated
                self.refresh()
            elif action != "status":
                raise ValueError
            if not permitted():
                raise PermissionError
            return {"online": self.online, "room": self.room, "devices": [
                {"id":k,"profile":v["profile"],"away":v["away"],"until":v["until"],"valid":self.valid(k)}
                for k,v in self.devices.items() if v["account"]==account]}

    def refresh(self):
        if self.expiry:
            self.expiry.cancel()
            self.expiry = None
        now = time.time()
        expiry = min((value["until"] for value in self.devices.values() if value["until"]>now), default=None)
        if expiry and not self.closed:
            self.expiry = asyncio.get_running_loop().call_later(expiry-now, self.refresh)
        for sid, client in list(self.sessions.items()):
            if not self.valid(client.key, client.remote):
                client.close()
        if not any(self.valid(k, True) for k in self.devices):
            self.online = False
            if self.task:
                # Give active sessions a turn to send revocation before shutting down the home socket.
                asyncio.get_running_loop().call_soon(self.task.cancel)
                self.task = None
        elif not self.task or self.task.done():
            self.task = asyncio.create_task(self.relay(), name="NoorHub Connect")

    def close(self):
        self.closed = True
        if self.unlisten:
            self.unlisten()
            self.unlisten = None
        for _, future in self.pending.values():
            future.cancel()
        self.pending.clear()
        self.refresh()

    async def relay(self):
        """One outbound socket per opted-in home. No application-level polling."""
        from homeassistant.helpers.aiohttp_client import async_get_clientsession
        delay = 2
        while not self.closed:
            clients = {}
            try:
                http = async_get_clientsession(self.rt.hass)
                async with http.ws_connect(RELAY + self.room, headers={"Authorization":"Bearer "+self.token},
                                           max_msg_size=MAX_FRAME, heartbeat=60) as socket:
                    if self.closed or asyncio.current_task() is not self.task:
                        return
                    self.online = True
                    connected = time.monotonic()
                    async for frame in socket:
                        if not isinstance(frame.data, str):
                            continue
                        sid, sep, payload = frame.data.partition(":")
                        if not sep or not HEX.fullmatch(sid):
                            continue
                        if payload == "+" and len(clients) < 32 and sid not in clients:
                            async def send(body, ident=sid):
                                await socket.send_str(ident+":"+body)
                            client = clients[sid] = Channel(self, send, True)
                            await client.start()
                        elif sid in clients:
                            if payload == "-":
                                clients.pop(sid).close(False)
                            else:
                                clients[sid].receive(payload)
                    if time.monotonic()-connected > 60:
                        delay = 2
            except (OSError, TimeoutError, ValueError):
                pass
            except Exception:
                # A failed upgrade or transport outage must not affect local use.
                pass
            finally:
                if asyncio.current_task() is self.task:
                    self.online = False
                for client in clients.values():
                    client.close(False)
            await asyncio.sleep(delay + secrets.randbelow(5))
            delay = min(300, delay * 2)


class Channel:
    """Local and relayed frames use the same per-device authenticated channel."""

    def __init__(self, manager, send, remote):
        self.manager, self.send, self.remote = manager, send, remote
        self.challenge = secrets.token_hex(24)
        self.key = self.api = self.cipher = None
        self.input_seq = self.output_seq = 0
        self.closed = False
        self.queue = asyncio.Queue(64)
        self.tasks = set()

    def spawn(self, coro):
        task = asyncio.create_task(coro)
        self.tasks.add(task)
        task.add_done_callback(self.tasks.discard)
        return task

    async def start(self):
        self.timeout = asyncio.get_running_loop().call_later(12, self.close)
        await self.send(self.challenge)
        self.spawn(self.consume())

    def close(self, notify=True):
        if self.closed:
            return
        self.closed = True
        self.timeout.cancel()
        self.manager.sessions.pop(id(self), None)
        if self.api:
            self.api.close()
        for task in list(self.tasks):
            if task is not asyncio.current_task():
                task.cancel()
        if notify:
            revoked = self.key is not None and not self.manager.closed and not self.manager.valid(self.key, self.remote)
            self.spawn(self.finish(revoked))

    async def finish(self, revoked):
        with suppress(Exception):
            await self.send("-" if revoked else "!")

    def receive(self, data):
        if self.closed:
            return
        if not isinstance(data,str) or len(data)>MAX_FRAME or self.queue.full():
            self.close()
            return
        self.queue.put_nowait(data)

    async def consume(self):
        try:
            while not self.closed:
                raw = await self.queue.get()
                key, frame = raw.split(":",1)
                if not HEX.fullmatch(key) or self.key and self.key!=key:
                    raise PermissionError
                if not self.manager.valid(key, self.remote):
                    self.key=key
                    raise PermissionError
                device = self.manager.devices[key]
                cipher = self.cipher or AESGCM(base64.b64decode(device["secret"]))
                binary = base64.b64decode(frame, validate=True)
                aad = f"{self.challenge}:phone:{self.input_seq}".encode()
                message = json.loads(cipher.decrypt(binary[:12], binary[12:], aad))
                self.input_seq += 1
                if not self.api:
                    if message != {"hello":1}:
                        raise ValueError
                    from .connect_api import AppConnection
                    self.key, self.cipher = key, cipher
                    self.api = AppConnection(self,device)
                    self.manager.sessions[id(self)] = self
                    self.timeout.cancel()
                    self.timeout = asyncio.get_running_loop().call_later(
                        max(0,device["until"]-time.time()),self.close)
                    await self.api.open()
                else:
                    await self.api.handle(message)
        except Exception:
            self.close()

    def reply(self, obj):
        if self.closed or not self.manager.valid(self.key, self.remote):
            self.close()
            return
        if len(self.tasks)>64:
            self.close()
            return
        from homeassistant.helpers.json import json_bytes
        payload = json_bytes(obj)
        nonce = secrets.token_bytes(12)
        aad = f"{self.challenge}:home:{self.output_seq}".encode()
        frame = encode(nonce+self.cipher.encrypt(nonce,payload,aad))
        self.output_seq += 1
        self.spawn(self.transmit(frame))

    async def transmit(self, frame):
        try:
            await self.send(frame)
        except Exception:
            self.close()
