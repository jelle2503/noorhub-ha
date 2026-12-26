"""Only the integration's own validated commands, never the HA websocket dispatcher."""
import inspect
import sys
from contextlib import suppress

from .connect import DeviceUser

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
        self.user = DeviceUser(id=self.account if self.member=="self" else "device-"+channel.key,
                               binding=(self.account,self.member), is_admin=self.member=="self",
                               is_owner=False, is_active=True, name="NoorHub", system_generated=False)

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
        self.send_message({"type":"ready", "profile":self.member,"manager":self.user.is_admin,
                           "remote": self.channel.remote})

    def send_message(self, message):
        self.channel.reply(message)

    def describe(self,entity):
        state=self.hass.states.get(entity)
        if not state:
            return {"state":"unavailable","attributes":{}}
        keys=("supported_features","volume_level","is_volume_muted","media_duration","friendly_name","restored")
        attrs={k:state.attributes[k] for k in keys if k in state.attributes}
        url=state.attributes.get("media_content_id","")
        if isinstance(url,str) and url.startswith("https://media.assabile.com/") and "?" not in url:
            attrs["media_content_id"]=url
        return {"entity_id":entity,"state":state.state,"attributes":attrs}

    def send_result(self, ref, result=None):
        data=result.get("snapshot",result) if isinstance(result,dict) else None
        if isinstance(data,dict) and "catalog" in data and "household" in data:
            self.visible={"sun.sun"}|{row["id"] for row in data["catalog"].get("speakers", [])}
            if self.channel.remote:
                safe={**data,"household":dict(data["household"]),"settings":dict(data["settings"])}
                safe["household"].pop("device_saver",None)
                for key in ("wall_layout","wall_display","wall_share"):
                    safe["settings"].pop(key,None)
                result={**result,"snapshot":safe} if "snapshot" in result else safe
            self.states={entity:self.describe(entity) for entity in self.visible}
            self.send_message({"type":"states","replace":True,"states":self.states})
        self.send_message({"id":ref,"type":"result","success":True,"result":result})

    def send_error(self, ref, code, message):
        self.send_message({"id":ref,"type":"result","success":False,"error":{"code":code,"message":message}})

    def close(self):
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
        if (msg.get("type")!="noorhub/"+kind or
            kind not in PUBLIC and not (kind in MANAGER and self.user.is_admin) and not (kind=="recitation_sample" and not channel.remote)
            or msg.get("profile", self.member) != self.member
            or kind=="change" and msg.get("action") in ("select_profile","profile_recovery","profile_edit")
            or channel.remote and kind=="change" and (
                msg.get("action")=="family_saver" and (not isinstance(msg.get("value"),dict)
                    or msg["value"].get("mode")=="wall")
                or msg.get("action")=="configure" and isinstance(msg.get("value"),dict) and
                    any(key.startswith("wall_") for key in msg["value"]))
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
