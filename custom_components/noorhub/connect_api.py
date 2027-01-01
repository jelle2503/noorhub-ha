"""Only the integration's own validated commands, never the HA websocket dispatcher."""
import inspect
import sys
from contextlib import suppress

from .connect import DeviceUser, shared_device
from . import device_unlock

PUBLIC = frozenset(("views","get","change","kids","quran_state","dua_state","radio","live_video",
                    "content","listening","profile_watch","release_info","release_watch","adhan_pause","feedback"))
MANAGER = frozenset(("usage","profile_accounts","cast","updates"))
WATCH = frozenset(("release_watch","profile_watch","listening","adhan_pause"))


class AppConnection:
    def __init__(self, channel, device):
        self.channel = channel
        self.rt = channel.manager.rt
        self.hass = self.rt.hass
        self.subscriptions = {}
        self.member = device["profile"]
        self.account = device["account"]
        self.last = 0
        self.visible = set()
        self.states = {}
        self.mosque = None
        self.unlock_request = None
        self.factory = device.get("factory") is True and not channel.remote and self.member=="self"
        self.user = DeviceUser(id=self.account if self.member=="self" else "device-"+channel.key,
                               binding=(self.account,self.member), is_admin=self.member=="self",
                               is_owner=False, is_active=True, name="NoorHub", system_generated=False)

    def can_forget(self):
        """Only this personal session. Preserve setup, shared and recovery devices."""
        ch = self.channel
        mgr = ch.manager
        if (ch.closed or mgr.sessions.get(id(ch)) is not ch or ch.api is not self
                or not mgr.valid(ch.key, ch.remote)):
            return False
        device = mgr.devices[ch.key]
        if (device.get("factory") or shared_device(device)
                or (device.get("account"), device.get("profile")) != (self.account, self.member)):
            return False
        return self.member != "self" or any(
            key != ch.key and item.get("account") == self.account
            and item.get("profile") == "self" and mgr.valid(key)
            for key, item in mgr.devices.items()
        )

    async def forget_current_device(self):
        # Never accept a device or account ID from the caller. A successful
        # revocation closes every session of this device with the existing signal.
        ch = self.channel
        mgr = ch.manager
        async with mgr.lock:
            if not self.can_forget():
                raise PermissionError
            updated = mgr.devices.copy()
            del updated[ch.key]
            await mgr.save_devices(updated)
            mgr.devices = updated
            for key, row in list(mgr.invitations.items()):
                owner_channel = getattr(row.get("owner"), "channel", None)
                if getattr(owner_channel, "key", None) == ch.key:
                    mgr.discard_invite(key)
            mgr.refresh()

    def proof(self, scope):
        """Resolve the live binding. A different PIN, profile or role invalidates trust."""
        from .profile_access import profile_pin
        ch=self.channel
        mgr=ch.manager
        if (ch.closed or mgr.sessions.get(id(ch)) is not ch or ch.api is not self
                or not mgr.valid(ch.key,ch.remote)):
            return None
        device=mgr.devices[ch.key]
        if shared_device(device) or (device.get("account"),device.get("profile"))!=(self.account,self.member):
            return None
        family=self.rt.families.get(self.account,{})
        if scope=="personal" or scope=="admin" and self.member=="self":
            return profile_pin(family,self.member)
        if scope=="admin":
            return family.get("family_managers",{}).get(self.member)
        return None

    def trusted(self, scope):
        record=self.proof(scope)
        return bool(isinstance(record,dict) and record.get("salt") and
                    not self.channel.manager.devices[self.channel.key].get("passkey_"+scope) and
                    self.channel.manager.devices[self.channel.key].get("trust_"+scope)==record["salt"])

    def can_pair(self):
        """Only the live local owner session can approve a home pairing."""
        from . import profile_access as access
        ch = self.channel
        mgr = ch.manager
        device = mgr.devices.get(ch.key, {})
        owner = self.principal
        return bool(self.member == "self" and not ch.remote and not ch.closed
                    and self.rt.running and mgr is self.rt.connect and ch.api is self
                    and mgr.sessions.get(id(ch)) is ch and mgr.valid(ch.key)
                    and not device.get("factory") and device.get("profile") == self.member
                    and device.get("account") == self.account == getattr(owner, "id", None)
                    and getattr(owner, "is_owner", False) and owner.is_admin and owner.is_active
                    and access.current(self.rt, self) == "self" and access.allowed(self.rt, self))

    def trust_state(self):
        # A shared pre-provisioned tablet is never silently treated as personal.
        return {scope:self.trusted(scope) for scope in ("personal","admin") if self.proof(scope)}

    async def trust_device(self, msg):
        from . import profile_access as access
        ch=self.channel
        scope=msg.get("scope")
        enabled=msg.get("enabled")
        if (scope not in ("personal","admin") or type(enabled) is not bool
                or set(msg)!={"type","id","scope","enabled","pin"} or not isinstance(msg["pin"],str)):
            raise PermissionError
        async with self.rt.lock:
            record=self.proof(scope)
            if not isinstance(record,dict) or not record.get("salt"):
                raise PermissionError
            if enabled:
                await access.verify_pin(self.rt,record,msg["pin"])
            await self.set_unlock_mode(scope, record, trust=enabled)
            return self.trust_state()

    async def set_unlock_mode(self, scope, record, *, trust=False, credential=None):
        """Called under rt.lock. The owner's two scopes may share a PIN, never a grant."""
        from . import profile_access as access
        ch=self.channel
        mgr=ch.manager
        async with mgr.lock:
            if not record or self.proof(scope)!=record:
                raise PermissionError
            item=dict(mgr.devices[ch.key])
            item.pop("trust_"+scope,None)
            item.pop("passkey_"+scope,None)
            if scope=="personal":
                item.pop("awaiting_personal_pin",None)
            if credential:
                item["passkey_"+scope]=credential
            elif trust:
                item["trust_"+scope]=record["salt"]
            updated={**mgr.devices,ch.key:item}
            await mgr.save_devices(updated)
            if self.proof(scope)!=record:
                await mgr.save_devices(mgr.devices)
                raise PermissionError
            mgr.devices=updated
            for peer in list(mgr.sessions.values()):
                if peer.key==ch.key and peer.api:
                    peer.api.unlock_request=None
                    state=access.session(self.rt,peer.api)
                    if scope=="admin":
                        state.update(grant=None)
                        state.pop("delegated",None)
                    else:
                        state.pop("private",None)

    async def initial_personal_pin(self, record):
        device=self.channel.manager.devices.get(self.channel.key,{})
        if (not device.get("factory") and device.get("awaiting_personal_pin") is True
                and self.proof("personal")==record):
            await self.set_unlock_mode("personal",record,trust=True)

    def context(self, msg):
        from homeassistant.core import Context
        return Context(user_id=self.account if self.user.is_admin else None)

    async def open(self):
        from homeassistant.core import callback

        account=await self.hass.auth.async_get_user(self.account)
        if not account or not account.is_active or not account.is_admin or account.system_generated:
            raise PermissionError
        self.principal = account

        @callback
        def state_changed(event):
            entity=event.data.get("entity_id")
            if entity in self.visible:
                updated=self.describe(entity)
                if self.states.get(entity)!=updated:
                    self.states[entity]=updated
                    self.send_message({"type":"states","states":{entity:updated}})

        self.subscriptions[-1] = self.hass.bus.async_listen("state_changed",state_changed)

        @callback
        def changed(event):
            if not self.channel.manager.valid(self.channel.key,self.channel.remote):
                self.channel.close()
            else:
                self.send_message({"type":"change"})

        self.subscriptions[0] = self.hass.bus.async_listen("noorhub_family_changed",changed)
        if not self.channel.remote:
            self.subscriptions[-2] = self.hass.bus.async_listen("noorhub_speakers_changed",changed)
        current_device = self.channel.manager.devices[self.channel.key]
        self.send_message({"type":"ready", "profile":self.member,"manager":self.user.is_admin,
                           "personal":not current_device.get("factory") and not shared_device(current_device),
                           "shared":shared_device(current_device),
                           **({"factory":True} if self.factory else {}),
                           **({"relay":self.channel.manager.remote_url(self.channel.key)} if not self.channel.remote else {}),
                           "remote": self.channel.remote})

    def send_message(self, message):
        self.channel.reply(message)

    def describe(self,entity):
        state=self.hass.states.get(entity)
        if not state:
            return {"state":"unavailable","attributes":{}}
        if entity.startswith("weather."):
            # Never include the home name, coordinates, forecast or provider metadata.
            keys=("temperature","temperature_unit","apparent_temperature","humidity","wind_speed","wind_speed_unit")
            return {"entity_id":entity,"state":state.state,
                    "attributes":{k:state.attributes[k] for k in keys if k in state.attributes}}
        keys=("supported_features","volume_level","is_volume_muted","media_duration","friendly_name","restored")
        attrs={k:state.attributes[k] for k in keys if k in state.attributes}
        url=state.attributes.get("media_content_id","")
        if isinstance(url,str) and url.startswith("https://media.assabile.com/") and "?" not in url:
            attrs["media_content_id"]=url
        return {"entity_id":entity,"state":state.state,"attributes":attrs}

    def send_result(self, ref, result=None):
        data=result.get("snapshot",result) if isinstance(result,dict) else None
        if isinstance(data,dict) and "catalog" in data and "household" in data:
            if getattr(self.channel,'api',None) is self:
                data={**data,"household":{**data["household"],"device_trust":self.trust_state(),
                      "can_pair":self.can_pair(),
                      "device_passkey":device_unlock.modes(self),
                      "device_push":bool(self.channel.manager.devices.get(self.channel.key,{}).get("push")),
                      "device_shared":shared_device(self.channel.manager.devices.get(self.channel.key,{})),
                      "can_forget_device":self.can_forget(),
                      "can_invite":bool(self.member=="self" and getattr(self.principal,"is_owner",False)
                                        and self.channel.manager.installation)}}
                tv = data.get("screen_time", {})
                if tv.get("enabled") and not data["household"]["device_shared"]:
                    from .push_events import allowed
                    from homeassistant.util import dt as dt_util
                    device = self.channel.manager.devices.get(self.channel.key)
                    if device and "request" in allowed(self.rt,device):
                        now = dt_util.now()
                        pending = sum(self.rt.screen_time.extra_status(k,now) == "waiting"
                                      for k in self.rt.screen_time.data["people"])
                        prefs = device.get("push",{}).get("prefs",{})
                        data["screen_time"] = {**tv, "extra_pending":pending,
                                               "extra_alerts":"request" in prefs.get("topics",())}
                result={**result,"snapshot":data} if "snapshot" in result else data
            self.visible={"sun.sun"}|{row["id"] for row in data["catalog"].get("speakers", [])}
            if not self.channel.remote and hasattr(self.hass.states, "async_entity_ids"):
                self.visible.update(self.hass.states.async_entity_ids("weather"))
            if self.channel.remote:
                safe={**data,"household":dict(data["household"]),"settings":dict(data["settings"])}
                safe["household"].pop("device_saver",None)
                safe["household"].pop("speaker_setup",None)
                safe["household"].pop("speaker_deferred",None)
                # The authenticated snapshot already belongs to this device's bound
                # profile. Only its design may follow it away from home.
                safe["settings"].pop("wall_share",None)
                result={**result,"snapshot":safe} if "snapshot" in result else safe
            self.states={entity:self.describe(entity) for entity in self.visible}
            self.send_message({"type":"states","replace":True,"states":self.states})
        self.send_message({"id":ref,"type":"result","success":True,"result":result})

    def send_error(self, ref, code, message):
        self.send_message({"id":ref,"type":"result","success":False,"error":{"code":code,"message":message}})

    def close(self):
        if self.mosque:
            self.mosque.close()
        for stop in list(self.subscriptions.values()):
            with suppress(Exception):
                stop()
        self.subscriptions.clear()

    async def handle(self, msg):
        from . import profile_access as access
        commands=vars(sys.modules[__package__])
        channel = self.channel
        ref = msg.get("id")
        if type(ref) is not int or ref<=self.last or ref>9007199254740991:
            raise PermissionError
        self.last=ref
        if (not self.principal.is_active or not self.principal.is_admin or
                not channel.manager.valid(channel.key,channel.remote) or not self.rt.running):
            raise PermissionError
        if msg.get("type")=="unsubscribe":
            key = msg.get("subscription")
            if type(key) is int and key>0 and key in self.subscriptions:
                self.subscriptions.pop(key)()
            self.send_result(ref)
            return
        kind = msg.get("type","").removeprefix("noorhub/")
        if (channel.manager.devices[channel.key].get("factory")
                and not self.rt.families.get(self.account,{}).get("pin")
                and not (kind in ("views","get","profile_watch","release_watch","release_info")
                         or kind=="change" and msg.get("action")=="profile_unlock")):
            self.send_error(ref,"unauthorized","Stel eerst de beheerderscode in")
            return
        if msg.get("type")=="noorhub/forget_device":
            try:
                if set(msg)!={"type","id","confirm"} or msg["confirm"] is not True:
                    raise PermissionError
                await self.forget_current_device()
            except PermissionError:
                self.send_error(ref,"unauthorized","NoorHub")
            except (OSError, RuntimeError):
                self.send_error(ref,"storage_unavailable","NoorHub")
            return
        if msg.get("type")=="noorhub/push":
            try:
                result = await channel.manager.push.request(self, msg)
            except (TypeError, KeyError, ValueError, PermissionError, OSError, RuntimeError):
                self.send_error(ref,"push_unavailable","NoorHub")
            else:
                self.send_result(ref, result)
            return
        if msg.get("type")=="noorhub/invitation":
            def permitted():
                return (self.user.is_admin and self.member=="self" and self.principal.is_owner
                        and self.principal.is_active and self.principal.is_admin
                        and channel.manager.valid(channel.key,channel.remote) and not channel.closed
                        and access.current(self.rt,self)=="self" and access.allowed(self.rt,self))
            try:
                result=await channel.manager.invitation(self,msg.get("request"),permitted)
                self.send_result(ref,result)
            except (ValueError,TypeError,KeyError,PermissionError):
                self.send_error(ref,"unauthorized","Controleer je code en het apparaat.")
            return
        if msg.get("type")=="noorhub/device_unlock":
            try:
                self.send_result(ref,await device_unlock.request(self,msg))
            except (PermissionError,ValueError,TypeError,KeyError,OSError,RecursionError):
                self.send_error(ref,"unauthorized","Controleer je code en het apparaat.")
            return
        if msg.get("type")=="noorhub/device_trust":
            try:
                self.send_result(ref,await self.trust_device(msg))
            except (PermissionError,ValueError,TypeError,KeyError):
                self.send_error(ref,"unauthorized","Controleer je code en het apparaat.")
            return
        if msg.get("type")=="noorhub/pair_device":
            try:
                if set(msg)!={"type","id","request"}:
                    raise PermissionError
                result=await channel.manager.pair_from_app(msg["request"],self)
                self.send_result(ref,result)
            except (ValueError,TypeError,KeyError,PermissionError,OSError):
                self.send_error(ref,"unauthorized","Controleer je code en het apparaat.")
            return
        if msg.get("type")=="noorhub/household_phone":
            try:
                if not self.factory or set(msg)!={"type","id","request"}:
                    raise PermissionError
                result=await channel.manager.household_phone(msg["request"],self)
                self.send_result(ref,result)
            except (ValueError,TypeError,KeyError,PermissionError,OSError):
                self.send_error(ref,"unauthorized","Controleer je code en het apparaat.")
            return
        if msg.get("type")=="noorhub/first_mosque":
            def allowed():
                return (self.factory and not channel.remote and self.principal.is_owner
                        and not self.rt.settings.get("wizard_done",True)
                        and channel.manager.valid(channel.key) and access.current(self.rt,self)=="self"
                        and access.allowed(self.rt,self))
            try:
                if set(msg)!={"type","id","request"} or not allowed():
                    raise PermissionError
                if not self.mosque:
                    self.mosque=self.hass.data["noorhub_factory"]["mosque_setup"](self.hass)
                result=await self.mosque.call(msg["request"],allowed)
                if not allowed():
                    raise PermissionError
                self.send_result(ref,result)
            except Exception:
                if self.mosque:
                    self.mosque.close()
                self.send_error(ref,"unavailable","Controleer MAWAQIT en ontgrendel het beheer opnieuw.")
            return
        if (msg.get("type")!="noorhub/"+kind or
            kind not in PUBLIC and not (kind in MANAGER and self.user.is_admin) and not (kind=="recitation_sample" and not channel.remote)
            or msg.get("profile", self.member) != self.member
            or kind=="change" and msg.get("action") in ("select_profile","profile_recovery","profile_edit")
            or channel.remote and kind=="change" and (
                msg.get("action")=="speaker_review"
                or msg.get("action")=="family_saver"
                or msg.get("action")=="configure" and isinstance(msg.get("value"),dict)
                    and any(str(key).startswith("wall_") for key in msg["value"])
                    and (set(msg["value"]) != {"wall_display"} or msg.get("profile") != self.member))
            or kind in WATCH and len(self.subscriptions)>16
            or kind=="cast" and channel.remote and msg.get("mode") in ("board","screen")):
            self.send_error(ref,"unauthorized","Geen toegang")
            return
        if self.user.is_admin and access.current(self.rt,self) != "self":
            raise PermissionError
        handler=commands["ws_"+kind]
        schema=getattr(handler,"_ws_schema",None)
        try:
            if schema is False and set(msg)=={"id","type"}:
                validated=msg
            elif callable(schema):
                validated=schema(msg)
            else:
                raise ValueError("Missing validation")
        except Exception:
            self.send_error(ref,"invalid_format","Ongeldig verzoek")
            return
        # Only enter this list after rechecking the device, profile and administrator scope.
        # Run the existing handler to completion, preserving ordering and the profile lock.
        value=inspect.unwrap(handler)(self.hass,self,validated)
        if inspect.isawaitable(value):
            await value
