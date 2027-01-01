"""Device pairing and revocation. No HA password or HA access token leaves the home."""
import asyncio
import base64
import hashlib
import hmac
import json
import re
import secrets
import time
from contextlib import suppress
from types import SimpleNamespace

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

RELAY = "wss://noorhubhome.com/api/connect/"
REGISTERED_RELAY = "wss://connect.noorhubhome.com/v1/"
MAX_FRAME = 5 * 1024 * 1024
TTL = 120
# Older integrations treat until=0 as expired on downgrade. Never interpret a
# missing or expired timestamp as a grant without the explicit new flag.
PERSISTENT = {"persistent": True, "until": 0}
HEX = re.compile("[0-9a-f]{32}")


def shared_device(device):
    # Pre-installed household tablets are shared, including older registrations.
    return bool(device.get("shared") or (device.get("factory") and not device.get("byod")))


def trust_personal_pairing(device, family):
    """Only newly approved personal devices. Never grandfather an old opt-out."""
    from .profile_access import profile_pin
    record = profile_pin(family, device["profile"])
    if shared_device(device) or device.get("factory"):
        return
    if isinstance(record, dict) and record.get("salt"):
        device["trust_personal"] = record["salt"]
    elif not record and device["profile"] != "self":
        # The start code must still be exchanged for a PIN on this same device.
        device["awaiting_personal_pin"] = True


def encode(value):
    return base64.b64encode(value).decode("ascii")


class DeviceUser(SimpleNamespace):
    """App-scoped actor. Never registered with HA or used for generic HA commands."""


class Connect:
    def __init__(self, rt, store):
        self.rt, self.store = rt, store
        self.pending, self.devices, self.sessions = {}, {}, {}
        self.push = self.push_secret = None
        self.factory_used = False
        self.factory_requests = {}
        self.lock = asyncio.Lock()
        self.token = self.installation = None
        self.task = None
        self.registration_lost = False
        self.online = False
        self.closed = False
        self.failures = []
        self.activation_failures = []
        self.invitations = {}
        self.unlisten = None

    async def start(self):
        data = await self.store.async_load() or {}
        self.push_secret = data.get("push_key")
        self.devices = data.get("devices", {})
        self.token = data.get("route") or secrets.token_hex(32)
        self.factory_used = data.get("factory_used",False) is True
        # Preserve the pairing identity and its existing local/away permissions.
        # A previously expired or invalid pairing must not come back on upgrade.
        if any("persistent" not in d for d in self.devices.values()):
            now = time.time()
            updated = self.devices.copy()
            for key, d in self.devices.items():
                if "persistent" in d:
                    continue
                until = d.get("until")
                if type(until) in (int, float) and until > now and self._profile_active(d):
                    updated[key] = {**d, **PERSISTENT}
                else:
                    updated[key] = {**d, "persistent": False, "until": 0}
            await self.store.async_save({**data, "devices": updated})
            self.devices = updated
        # Check pilot access after migration so expired pairings never block registration.
        self.use_registration(data.get("installation"))
        self.registration_lost = data.get("installation") if not self.installation else None
        from homeassistant.core import callback

        @callback
        def changed(event):
            self.refresh()
        self.unlisten = self.rt.hass.bus.async_listen("noorhub_family_changed", changed)
        self.refresh()

    def use_registration(self,previous):
        ticket=getattr(getattr(self.rt,"home_app",None),"ticket",None)
        if ticket and re.fullmatch(r"[a-f0-9]{32}\.[a-f0-9]{64}",ticket):
            uid,proof=ticket.split(".")
            if previous==uid or (not previous and not any(d.get("away") and self.valid(k) for k,d in self.devices.items())):
                self.installation=uid
                self.token=hmac.new(bytes.fromhex(proof),b"noorhub-connect-v1",hashlib.sha256).hexdigest()

    @property
    def room(self):
        return hashlib.sha256(self.token.encode()).hexdigest()

    @property
    def endpoint(self):
        return (REGISTERED_RELAY if self.installation else RELAY) + self.room

    def remote_url(self, key):
        return self.endpoint if self.valid(key, True) else None

    def valid(self, key, remote=False):
        d = self.devices.get(key)
        if self.closed or not d or d.get("persistent") is not True:
            return False
        if remote and (not d["away"] or (d.get("factory") and not d.get("byod")) or self.registration_lost):
            return False
        return self._profile_active(d)

    def _profile_active(self, d):
        family = self.rt.families.get(d["account"], {})
        if (d.get("factory") is True and not d["away"] and d["profile"]=="self"
                and not family.get("pin") and self.factory_used):
            return self._fresh(d["account"])
        return bool(family.get("pin") and (d["profile"] == "self" or d["profile"] in family.get("members", {})))

    def _fresh(self, account):
        return (not getattr(self.rt,"house_profile",None)
                and getattr(self.rt,"setup_account",None) in (None,account)
                and not self.rt.settings.get("wizard_done",False)
                and not any(f.get("pin") or f.get("members") for f in self.rt.families.values()))

    def _factory_order(self, *, byod=False):
        order = self.rt.hass.data.get("noorhub_factory",{}).get("workshop_order") or {}
        home = getattr(self.rt,"home_app",None)
        if (self.closed or self.factory_used or self.devices or order.get("phase")!="prepared"
                or (byod and (not order.get("activation") or order.get("proof")))
                or (not byod and (not order.get("proof") or order.get("activation") or order["expires"]<=time.time()))
                or not self._fresh(order["owner"]) or not home or not home.ticket
                or order["id"]!=home.ticket[:32]):
            raise PermissionError
        return order

    def awaiting_activation(self):
        try:
            self._factory_order(byod=True)
            return True
        except PermissionError:
            return False

    async def activate_home(self, value, confirm):
        """Claim a new PC locally. No workshop timer on a card that ships by post."""
        async with self.lock:
            order=self._factory_order(byod=True)
            now=time.monotonic()
            self.activation_failures=[t for t in self.activation_failures if now-t<60]
            if len(self.activation_failures)>=5:
                raise PermissionError
            if (not isinstance(value,str) or not re.fullmatch("[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{12}",value)
                    or not hmac.compare_digest(order["activation"], hashlib.sha256(
                        ("noorhub-byod-v1:"+order["id"]+":"+value).encode("ascii")).hexdigest())):
                self.activation_failures.append(now)
                raise PermissionError
            owner=await self.rt.hass.auth.async_get_owner()
            if (not owner or owner.id!=order["owner"] or not owner.is_owner
                    or not owner.is_active or owner.system_generated):
                raise PermissionError
            key=secrets.token_hex(16)
            device={"account":owner.id,"profile":"self","secret":encode(secrets.token_bytes(32)),
                    "away":False,"factory":True,"byod":True,**PERSISTENT}
            async with asyncio.timeout(12):
                await confirm({"device":key,"secret":device["secret"],"profile":"self","relay":None,"activation":True})
            async with self.rt.lock:
                if (self._factory_order(byod=True) is not order or not owner.is_active or not owner.is_owner
                        or self.rt.closed or not self.rt.running):
                    raise PermissionError
                devices={key:device}
                # The device and the consumed flag are committed in the same HA store write.
                await self.save_devices(devices,factory_used=True)
                self.devices,self.factory_used=devices,True
                self.refresh()

    def factory_request(self):
        self._factory_order()
        code, future = self.request()
        # A workshop code must never be selectable in ordinary profile management.
        self.factory_requests[code] = (future,asyncio.Event(),asyncio.Event())
        return code, self.factory_requests[code]

    async def factory_pair(self, proof, code):
        """One local tablet, no HA session or relay. Commit only after IndexedDB confirms."""
        async with self.lock:
            order = self._factory_order()
            if (not hmac.compare_digest(order["proof"],hashlib.sha256(proof.encode("ascii")).hexdigest())
                    or code not in self.factory_requests or code not in self.pending):
                raise PermissionError
            owner = await self.rt.hass.auth.async_get_owner()
            grant, ack, committed = self.factory_requests.get(code,(None,None,None))
            until, pending = self.pending.get(code,(0,None))
            if (not owner or owner.id != order["owner"] or not owner.is_active or not owner.is_owner
                    or owner.system_generated or not grant or grant is not pending or grant.done()
                    or time.monotonic() >= until):
                raise PermissionError
            key = secrets.token_hex(16)
            device = {"account":owner.id,"profile":"self","secret":encode(secrets.token_bytes(32)),
                      "away":False,"factory":True,"shared":True,**PERSISTENT}
            grant.set_result({"device":key,"secret":device["secret"],"profile":"self","relay":None,"workshop":True})
            async with asyncio.timeout(min(12,until-time.monotonic())):
                await ack.wait()
            async with self.rt.lock:
                if (self._factory_order() is not order or time.monotonic()>=until
                        or self.factory_requests.get(code, (None,))[0] is not grant):
                    raise PermissionError
                devices = {key:device}
                await self.save_devices(devices, factory_used=True)
                self.devices, self.factory_used = devices, True
                self.refresh()
                committed.set()
                return key[-6:]

    async def save_devices(self, devices, *, factory_used=False):
        data = {"devices":devices}
        if self.push_secret:
            data["push_key"] = self.push_secret
        if self.installation or self.registration_lost:
            data["installation"] = self.installation or self.registration_lost
        else:
            data["route"] = self.token
        if self.factory_used or factory_used:
            data["factory_used"] = True
        await self.store.async_save(data)

    def request(self):
        now = time.monotonic()
        self.pending = {k:v for k,v in self.pending.items() if v[0] > now and not v[1].done()}
        if len(self.pending) >= 12 or self.closed:
            raise PermissionError
        code = f"{secrets.randbelow(100_000_000):08}"
        while code in self.pending or code in self.factory_requests:
            code = f"{secrets.randbelow(100_000_000):08}"
        future = asyncio.get_running_loop().create_future()
        self.pending[code] = (now + TTL, future)
        return code, future

    async def manage(self, msg, connection, permitted):
        if isinstance(connection.user, DeviceUser):
            raise PermissionError
        return await self._manage(msg, connection, permitted)

    async def pair_from_app(self, msg, connection):
        """Pair only. Do not expose factory controls, device records or remote support."""
        from . import profile_access as access
        from .connect_api import AppConnection
        if (not isinstance(connection, AppConnection) or connection.channel.manager is not self
                or not isinstance(msg, dict) or not connection.can_pair()):
            raise PermissionError

        def status():
            home = getattr(self.rt, "home_app", None)
            return {"lan": home.status() if home else {"state":"off"},
                    "registered": bool(self.installation), "trusted": connection.trusted("admin")}

        if msg == {"action":"status"}:
            return status()
        if (msg.get("action") != "approve" or set(msg)-{"pin","shared","away"} != {"action","member","code"}
                or not isinstance(msg["member"], str) or not 1 <= len(msg["member"]) <= 128
                or not isinstance(msg["code"], str) or not re.fullmatch(r"[0-9]{8}", msg["code"])
                or any(type(msg.get(k,False)) is not bool for k in ("shared","away"))
                or "pin" in msg and not isinstance(msg["pin"], str)):
            raise PermissionError
        away = msg.get("away", False)
        use_trust = "pin" not in msg
        async with self.rt.lock:
            if not connection.can_pair():
                raise PermissionError
            record = self.rt.families[connection.account]["pin"]

            def permitted():
                return (connection.can_pair() and self.rt.families[connection.account].get("pin") == record
                        and (not away or bool(self.installation))
                        and (not use_trust or not away and connection.trusted("admin")))

            if not permitted():
                raise PermissionError
            if not use_trust:
                await access.verify_pin(self.rt,record,msg["pin"])
        # Do not hold the runtime lock during storage. Recheck under the device lock and after saving.
        await self._manage({k:v for k,v in msg.items() if k!="pin"}, connection, permitted)
        return {**status(), "paired": True}

    async def household_phone(self, msg, connection):
        """Only the local first device can manage other devices, with fresh approval."""
        from . import profile_access as access
        from .connect_api import AppConnection
        if not isinstance(connection, AppConnection):
            raise PermissionError
        ch = connection.channel
        verified = None
        def permitted():
            return ((verified is None or self.rt.families.get(connection.account,{}).get("pin") == verified)
                    and ch.manager is self and self.sessions.get(id(ch)) is ch and not ch.remote
                    and self.valid(ch.key) and self.devices[ch.key].get("factory") is True
                    and connection.principal.is_owner and connection.principal.is_active
                    and connection.account==connection.principal.id and connection.member=="self"
                    and access.current(self.rt,connection)=="self" and access.allowed(self.rt,connection))
        fields = {"status":{"action"}, "approve":{"action","pin","member","code"},
                  "remove":{"action","pin","device"}, "set_away":{"action","pin","device","away"}}
        if not permitted() or not isinstance(msg,dict) or not isinstance(msg.get("action"),str):
            raise PermissionError
        action = msg["action"]
        fields["set_shared"] = {"action","pin","device","shared"}
        if action == "approve":
            fields["approve"].update({"away","shared"}.intersection(msg))
        if (set(msg)!=fields.get(action) or
                any(type(v) is not bool if k in ("away","shared") else not isinstance(v,str) or len(v)>128 for k,v in msg.items())
                or msg.get("away") and not self.installation):
            raise PermissionError
        if action!="status":
            async with self.rt.lock:
                if not permitted():
                    raise PermissionError
                verified = self.rt.families[connection.account]["pin"]
                await access.verify_pin(self.rt,verified,msg["pin"])
                if action in ("remove","set_away","set_shared"):
                    target=self.devices.get(msg["device"],{})
                    if target.get("factory") and not (target.get("byod") and msg["device"]==ch.key
                                                      and action in ("set_away","set_shared")):
                        raise PermissionError
        result = await self._manage({k:v for k,v in msg.items() if k!="pin"},connection,permitted)
        if action=="set_shared" and msg["device"]==ch.key:
            # The first BYOD tablet may change its own mode with a fresh owner PIN.
            # Lock it in place so the reply can still reach the administrator.
            connection.unlock_request = None
            access.select(self.rt, connection, connection.member)
        return {"online": result["online"], "registered": bool(self.installation),
                "devices":[{**d,"current":d["id"]==ch.key} for d in result["devices"]
                           if d["id"]!=ch.key or self.devices.get(ch.key,{}).get("byod")]}

    async def _manage(self, msg, connection, permitted):
        async with self.lock:
            if not permitted():
                raise PermissionError
            account = connection.user.id
            action = msg["action"]
            updated = self.devices.copy()
            if "shared" in msg and (type(msg["shared"]) is not bool or action not in ("approve","set_shared")):
                raise PermissionError
            if action == "approve":
                now = time.monotonic()
                self.failures = [t for t in self.failures if now-t < 60]
                if len(self.failures) >= 5:
                    raise PermissionError
                code, profile = msg["code"], msg["member"]
                if not re.fullmatch(r"[0-9]{8}", code) or code not in self.pending or code in self.factory_requests:
                    self.failures.append(now)
                    raise PermissionError
                family = self.rt.families[account]
                if profile != "self" and profile not in family.get("members", {}):
                    raise PermissionError
                until, future = self.pending.pop(code)
                if future.done() or until <= now or len(updated) >= 64:
                    raise PermissionError
                key = secrets.token_hex(16)
                device = {"account": account, "profile": profile, "secret": encode(secrets.token_bytes(32)),
                          "away": msg.get("away") is True, "shared": msg.get("shared", False), **PERSISTENT}
                trust_personal_pairing(device, family)
                updated[key] = device
                await self.save_devices(updated)
                if future.done() or time.monotonic() >= until or not permitted() or self.closed:
                    await self.save_devices(self.devices)
                    raise PermissionError
                self.devices = updated
                future.set_result({"device": key, "secret": device["secret"], "profile": profile,
                                   "relay": self.remote_url(key)})
                self.refresh()
            elif action == "set_shared":
                key = msg.get("device")
                item = updated.get(key, {})
                if (item.get("account") != account or (item.get("factory") and not item.get("byod")) or not self.valid(key)
                        or type(msg.get("shared")) is not bool):
                    raise PermissionError
                if shared_device(item) != msg["shared"]:
                    # Changing mode invalidates every grant, including sessions in other tabs.
                    updated[key] = {k:v for k,v in item.items() if not k.startswith(("trust_", "passkey_"))
                                    and k not in ("awaiting_personal_pin", "push")}
                    updated[key]["shared"] = msg["shared"]
                    await self.save_devices(updated)
                    if not permitted() or self.closed:
                        await self.save_devices(self.devices)
                        raise PermissionError
                    self.devices = updated
                    for client in list(self.sessions.values()):
                        if client.key == key and client is not getattr(connection,"channel",None):
                            client.close()
            elif action == "set_away":
                key = msg["device"]
                item = updated.get(key, {})
                if (item.get("account") != account or (item.get("factory") and not item.get("byod")) or not self.valid(key)
                        or type(msg.get("away")) is not bool or self.registration_lost):
                    raise PermissionError
                updated[key] = {**item,"away":msg["away"]}
                await self.save_devices(updated)
                if self.closed or not permitted():
                    await self.save_devices(self.devices)
                    raise PermissionError
                self.devices = updated
                self.refresh()
                for client in list(self.sessions.values()):
                    if client.key == key and not client.remote:
                        client.reply({"type":"access","relay":self.remote_url(key)})
            elif action == "remove":
                key = msg["device"]
                if updated.get(key, {}).get("account") != account:
                    raise PermissionError
                del updated[key]
                await self.save_devices(updated)
                self.devices = updated
                self.refresh()
            elif action in ("lan_begin","lan_activate"):
                if (isinstance(connection.user,DeviceUser) or not connection.user.is_admin
                        or self.installation or self.registration_lost or self.closed):
                    raise PermissionError
                home=self.rt.home_app
                if action=="lan_begin":
                    return {"challenge":home.begin_registration(connection)}
                if not await home.register(connection,msg.get("verification"),lambda:not self.closed and permitted()):
                    return {"limited":True}
                self.use_registration(None)
            elif action in ("lan_check", "lan_pause", "lan_resume"):
                await self.rt.home_app.control(action)
            elif action != "status":
                raise ValueError
            if not permitted():
                raise PermissionError
            home = getattr(self.rt, "home_app", None)
            return {"lan":home.status() if home else {"state":"off"},
                    "online": self.online, "room": self.room, "registered":bool(self.installation), "devices": [
                {"id":k,"profile":v["profile"],"away":v["away"],"until":None,"valid":self.valid(k),"shared":shared_device(v),**({"factory":True} if v.get("factory") and not v.get("byod") else {})}
                for k,v in self.devices.items() if v["account"]==account]}

    def discard_invite(self, key):
        invite=self.invitations.pop(key,None)
        if invite:
            invite["timer"].cancel()
            if "pending" in invite:
                invite["pending"].cancel()
            self.refresh()

    async def invitation(self, connection, request, permitted):
        """One invitation per account. The link can only request a code, never open a session."""
        from . import profile_access as access
        if not isinstance(request,dict) or not permitted() or not self.installation or self.closed:
            raise PermissionError
        account=connection.user.id
        action=request.get("action")
        member=request.get("member")
        if not isinstance(member,str) or not member or len(member)>128:
            raise PermissionError
        async with self.rt.lock:
            async with self.lock:
                family=self.rt.families.get(account,{})
                if (not permitted() or not family.get("pin") or self.closed or not self.installation
                        or member!="self" and member not in family.get("members",{})):
                    raise PermissionError
                if action=="invite" and set(request)=={"action","member"}:
                    for key,row in list(self.invitations.items()):
                        if row["account"]==account:
                            self.discard_invite(key)
                    if len(self.devices)>=64 or len(self.invitations)>=4:
                        raise PermissionError
                    key,secret=secrets.token_hex(16),secrets.token_bytes(32)
                    seconds=300
                    row={"account":account,"member":member,"secret":secret,"owner":connection,
                         "expires":time.monotonic()+seconds,"pin":family["pin"],
                         "timer":asyncio.get_running_loop().call_later(seconds,self.discard_invite,key)}
                    self.invitations[key]=row
                    self.refresh()
                    fragment="/".join((self.installation,self.room,key,secret.hex()))
                    return {"id":key,"link":"https://connect.noorhubhome.com/noorhub-static/app.html#join/"+fragment,
                            "ttl":seconds}
                key=request.get("device")
                if not isinstance(key,str):
                    raise PermissionError
                row=self.invitations.get(key)
                if (not row or row["owner"] is not connection or row["member"]!=member
                        or row["account"]!=account or row["pin"]!=family["pin"] or time.monotonic()>=row["expires"]):
                    raise PermissionError
                if action=="cancel_invite":
                    self.discard_invite(key)
                    return {}
                if (action!="confirm_invite" or set(request)-{"shared"}!={"action","member","device","code","pin"}
                        or type(request.get("shared",False)) is not bool
                        or "pending" not in row or not isinstance(request["code"],str)
                        or not re.fullmatch("[0-9]{8}",request["code"]) or len(self.devices)>=64):
                    raise PermissionError
                if not hmac.compare_digest(request["code"],row["code"]):
                    row["tries"]+=1
                    if row["tries"]>=5:
                        self.discard_invite(key)
                    raise PermissionError
                # Creating another permanent login always requires a fresh owner PIN.
                await access.verify_pin(self.rt,family["pin"],request["pin"])
                def valid():
                    return (permitted() and not self.closed and self.invitations.get(key) is row
                            and not row["pending"].done() and not row["channel"].closed
                            and time.monotonic()<row["expires"] and self.installation)
                if not valid():
                    raise PermissionError
                new=secrets.token_hex(16)
                device={"account":account,"profile":member,"secret":encode(secrets.token_bytes(32)),
                        "away":True,"web":True,"shared":request.get("shared",False),**PERSISTENT}
                trust_personal_pairing(device, family)
                updated={**self.devices,new:device}
                await self.save_devices(updated)
                if not valid():
                    await self.save_devices(self.devices)
                    raise PermissionError
                self.devices=updated
                row["pending"].set_result({"device":new,"profile":member,"secret":device["secret"]})
                self.discard_invite(key)
                return {"paired":True,"id":new[-6:]}

    def refresh(self):
        for sid, client in list(self.sessions.items()):
            if not self.valid(client.key, client.remote):
                client.close()
        if not self.invitations and not any(self.valid(k, True) for k in self.devices):
            self.online = False
            if self.task:
                # Give active sessions a turn to send revocation before shutting down the home socket.
                asyncio.get_running_loop().call_soon(self.task.cancel)
                self.task = None
        elif not self.task or self.task.done():
            self.task = asyncio.create_task(self.relay(), name="NoorHub Connect")

    def close(self):
        self.closed = True
        if self.push:
            self.push.close()
        if self.unlisten:
            self.unlisten()
            self.unlisten = None
        for _, future in self.pending.values():
            future.cancel()
        self.pending.clear()
        for key in list(self.invitations):
            self.discard_invite(key)
        self.refresh()

    async def relay(self):
        """One outbound socket per opted-in home. No application-level polling."""
        from homeassistant.helpers.aiohttp_client import async_get_clientsession
        delay = 2
        while not self.closed:
            clients = {}
            try:
                http = async_get_clientsession(self.rt.hass)
                headers = {"Authorization":"Bearer "+self.token}
                if self.installation:
                    headers["X-NoorHub-Installation"] = self.installation
                async with http.ws_connect(self.endpoint, headers=headers,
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
            # A home-only device retains its local key when away access ends.
            if revoked and self.remote and self.manager.valid(self.key):
                await self.send("~")
            else:
                await self.send("-" if revoked else "!")

    def receive(self, data):
        if self.closed:
            return
        if not isinstance(data,str) or len(data)>MAX_FRAME or self.queue.full():
            self.close()
            return
        self.queue.put_nowait(data)

    async def join(self,key,frame):
        row=self.manager.invitations[key]
        if "pending" in row or self.manager.closed or time.monotonic()>=row["expires"]:
            raise PermissionError
        cipher=AESGCM(row["secret"])
        binary=base64.b64decode(frame,validate=True)
        if cipher.decrypt(binary[:12],binary[12:],f"{self.challenge}:join:0".encode())!=b"pair":
            raise PermissionError
        self.timeout.cancel()
        future=asyncio.get_running_loop().create_future()
        code=f"{secrets.randbelow(100_000_000):08}"
        row.update(channel=self,pending=future,code=code,tries=0)
        async def send(value,index):
            iv=secrets.token_bytes(12)
            aad=f"{self.challenge}:invite:{index}".encode()
            await self.send(encode(iv+cipher.encrypt(iv,json.dumps(value).encode(),aad)))
        try:
            await send({"code":code,"ttl":int(row["expires"]-time.monotonic())},0)
            await send(await future,1)
        finally:
            self.manager.discard_invite(key)
            self.close()

    async def consume(self):
        try:
            while not self.closed:
                raw = await self.queue.get()
                key, frame = raw.split(":",1)
                if not HEX.fullmatch(key) or self.key and self.key!=key:
                    raise PermissionError
                if self.remote and not self.api and key in self.manager.invitations:
                    await self.join(key,frame)
                    return
                if not self.manager.valid(key, self.remote):
                    self.key=key
                    raise PermissionError
                device = self.manager.devices[key]
                if getattr(self,"web_only",False) and not device.get("web"):
                    raise PermissionError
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
