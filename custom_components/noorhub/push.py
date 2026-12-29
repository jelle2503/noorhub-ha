"""Opt-in browser notifications, scoped to one live Connect pairing."""
import asyncio
from datetime import timedelta
import logging
import re
import random
import time

from homeassistant.util import dt as dt_util

from . import profile_access, web_push
from .connect import shared_device
from .push_events import DEFAULTS, GROUPS, NAMES, allowed, destination, identity, preferences, scheduled, silent, tag
from .push_text import LANGS, labels

_LOGGER = logging.getLogger(__name__)


class Push:
    def __init__(self, manager):
        self.manager = manager
        self.rt = manager.rt
        self.key = web_push.server_key(manager.push_secret)
        self.task = None
        self.limits = {}
        self.work = {}
        self.links = {}
        self.connections = {}
        self.changed = asyncio.Event()
        self.signals = {}
        self.retries = {}

    def start(self):
        self.task = asyncio.create_task(self.run(), name="NoorHub Web Push")

    def close(self):
        for task in [self.task, *self.links.values(), *self.work.values()]:
            if task:
                task.cancel()

    def check(self, api):
        ch = api.channel
        mgr = self.manager
        if (ch.closed or mgr.sessions.get(id(ch)) is not ch or ch.api is not api
                or not mgr.valid(ch.key, ch.remote) or not api.principal.is_active
                or not api.principal.is_admin or not self.rt.running):
            raise PermissionError
        device = mgr.devices[ch.key]
        if (api.account, api.member) != (device["account"], device["profile"]):
            raise PermissionError
        return device

    async def store(self, key, row):
        # Called under the same manager lock as grants, invitations and revocation.
        mgr = self.manager
        current = dict(mgr.devices[key])
        if row:
            current["push"] = row
            mgr.push_secret = web_push.private(self.key)
        else:
            current.pop("push", None)
        updated = {**mgr.devices, key:current}
        await mgr.save_devices(updated)
        mgr.devices = updated
        if not row:
            self.retries.pop(key,None)

    def channel_status(self, device, choices):
        if not device.get("push"):
            return {}
        key = next((k for k,d in self.manager.devices.items() if d is device),None)
        if not key:
            return {}
        topics = choices.intersection(device["push"]["prefs"]["topics"])
        return {source[0]:self.connections.get(source,"waiting") for source in self.sources(key,device,topics)}

    def status(self, device, lang, now):
        shared = shared_device(device)
        row = device.get("push", {})
        choices = allowed(self.rt,device)
        cfg = row.get("prefs", {**DEFAULTS, "topics":sorted(choices & {"pre","jumua","request","new_speaker","release"})})
        groups = {name:[k for k in group if k in choices] for name,group in GROUPS.items()}
        screen = self.rt.screen_time
        pending, ask = [], False
        if not shared and "tv" in choices:
            ask = screen.extra_status(device["profile"],now) == "ask"
            if "request" in choices:
                family = self.rt.families[device["account"]]
                pending = [{"id":k, "name":family.get("members",{}).get(k,family.get("name","NoorHub"))}
                           for k in screen.data["people"] if screen.extra_status(k,now) == "waiting"]
        return dict(active=bool(row), shared=shared, groups=groups, names=NAMES, ask=ask, pending=pending,
                    streams=self.channel_status(device,choices), labels=labels(lang), applicationKey=web_push.encode(web_push.point(self.key)),
                    prefs={**cfg, "topics":[k for k in cfg["topics"] if k in choices],"language":lang},
                    paused=row.get("pause",0)>now.timestamp(),
                    mosque=bool(self.rt.masjid_profiles.get(identity(self.rt,device),{}).get("home")))

    async def request(self, api, msg):
        rt, mgr = self.rt, self.manager
        op, key = msg["op"], api.channel.key
        lang = msg.get("language","nl")
        if lang not in LANGS:
            raise ValueError
        device = self.check(api)
        now = dt_util.now()
        if op == "status":
            return self.status(device,lang,now)
        if op == "streams":
            return self.channel_status(device,allowed(rt,device))
        if op == "test":
            if self.limits.get(key,0) > time.monotonic() or not device.get("push"):
                raise PermissionError
            self.limits[key] = time.monotonic()+30
            if not await self.send(key,device["push"],[("test","test","",int(now.timestamp())+120,False)]):
                raise ValueError
            return {"sent":True}
        async with rt.lock:
            self.check(api)
            shared = shared_device(device)
            family = rt.families[api.account]
            if op in ("approve","decline") or shared and op not in ("reconcile","disable"):
                # No grants, admin session or changed trust state as a side effect.
                await profile_access.verify_pin(rt, family.get("pin") if shared else
                    profile_access.admin_pin(family,api.member) or family.get("family_managers",{}).get(api.member),
                    msg.get("pin"))
            async with mgr.lock:
                device = self.check(api)
                if shared_device(device) != shared:
                    raise PermissionError
                now = dt_util.now()
                row = device.get("push")
                choices = allowed(rt, device)
                if op in ("ask","approve","decline"):
                    if shared or ("tv" if op=="ask" else "request") not in choices:
                        raise PermissionError
                    member = api.member if op=="ask" else msg.get("member")
                    if not isinstance(member,str):
                        raise ValueError
                    await rt.screen_time.extra(member, now, approve=op=="approve", decline=op=="decline")
                elif op == "disable":
                    if row:
                        await self.store(key,None)
                elif op == "reconcile":
                    if row and (not msg.get("target") or row["target"] != web_push.subscription(msg["target"])):
                        await self.store(key,None)
                    elif row and row["prefs"]["language"] != lang:
                        await self.store(key,{**row,"prefs":{**row["prefs"],"language":lang}})
                    return {"active":bool(mgr.devices[key].get("push"))}
                elif op == "save":
                    cfg = preferences(msg["prefs"],choices,shared)
                    target = web_push.subscription(msg["target"])
                    if any(k != key and d.get("push",{}).get("target",{}).get("endpoint")==target["endpoint"]
                           for k,d in mgr.devices.items() if mgr.valid(k)):
                        raise ValueError
                    if msg.get("applicationKey") != web_push.encode(web_push.point(self.key)):
                        raise ValueError
                    if not self.current(key,device.get("push")):
                        raise PermissionError
                    row = {**(row or {}),"prefs":cfg,"target":target,"since":int(now.timestamp())}
                    await self.store(key,row)
                elif op == "pause" and row:
                    hours = msg["hours"]
                    if hours == "tomorrow":
                        until = (now+timedelta(days=1)).replace(hour=0,minute=0,second=0,microsecond=0).timestamp()
                    elif type(hours) is int and hours in (0,1,8):
                        until = now.timestamp()+hours*3600 if hours else 0
                    else:
                        raise ValueError
                    await self.store(key,{**row,"pause":int(until)})
                else:
                    raise ValueError
                self.changed.set()
                return self.status(mgr.devices[key],lang,now)

    def current(self,key,row):
        return self.manager.valid(key) and self.manager.devices[key].get("push") is row

    async def send(self,key,row,events,attempt=0):
        if not self.current(key,row):
            return False
        d = self.manager.devices[key]
        owner = await self.rt.hass.auth.async_get_user(d["account"])
        if not owner or not owner.is_active or not owner.is_admin or not self.current(key,row):
            return False
        now = dt_util.now()
        cfg = row["prefs"]
        topics = allowed(self.rt,d).intersection(cfg["topics"])
        active = [event for event in events if event[3] > now.timestamp() and
                  (event[0]=="test" or event[0] in topics and not silent(cfg,now,row.get("pause",0),event[4]))]
        if not active:
            return False
        k, token, body, expires, _ = active[0]
        hidden = shared_device(d) or cfg["hide"]
        tr = labels(cfg["language"])
        if len(active)>1:
            body = " · ".join(dict.fromkeys(tr[e[0]] for e in active))
            title = tr["study"]
        else:
            title = tr[k]
        if k=="tv":
            title=title.replace("5",body.split(" ")[0]).replace("٥",body.split(" ")[0]).replace("۵",body.split(" ")[0])
            body=""
        data = {"target":destination(k),"device":tag(key),"id":token,"expires":expires,
                "title":"NoorHub" if hidden else title,"body":tr["generic"] if hidden else body or "NoorHub",
                "lang":cfg["language"],"badge":k in ("news","reply","release")}
        try:
            code = await web_push.deliver(self.key,row["target"],data,token,
                max(1,expires-int(now.timestamp())), k in ("pre","start","iqama","iftar","tahajjud","live","quiz","tv","request","test"))
        except Exception:
            # Browser endpoints and request bodies must never appear in diagnostics.
            code = 503
        if k not in ("test","quiz","live","lecture") and (code==429 or 500<=code<=599) and attempt<2:
            later = now.timestamp()+(60 if code==429 or attempt else 20)
            if later < expires:
                # A retry cannot outlive the subscription, settings or event that created it.
                queue = self.retries.setdefault(key,[])
                if len(queue)<32:
                    queue.append((row["target"],cfg,later,active,attempt+1))
        if code in (404,410):
            async with self.manager.lock:
                if self.current(key,row):
                    await self.store(key,None)
        return 200 <= code < 300

    async def tick(self,key,now):
        if not self.manager.valid(key):
            return
        d = self.manager.devices[key]
        row = d.get("push")
        if not row:
            return
        cfg = row["prefs"]
        topics = allowed(self.rt,d).intersection(cfg["topics"])
        if not topics:
            self.retries.pop(key,None)
            return
        events, state = scheduled(self.rt,d,now,topics)
        for source in self.sources(key,d,topics):
            for topic, code, expiry, audience in self.signals.get(source,[]):
                if topic=="lecture" and "lecture" not in topics:
                    topic = "live"
                if topic not in topics or expiry <= now.timestamp() or row["since"] > expiry-180:
                    continue
                if audience in ("admin","beta","stable") and "release" not in allowed(self.rt,d):
                    continue
                if audience in ("beta","stable") and audience != self.rt.release_system().get("channel","stable"):
                    continue
                events.append((topic,tag((topic,code)),"",expiry,False))
        seen = dict(row.get("seen",{}))
        digest, out = [], []
        for e in events:
            if e[1] in seen:
                continue
            seen[e[1]] = int(now.timestamp())
            if not silent(cfg,now,row.get("pause",0),e[4]):
                if cfg["digest"] and e[0] in GROUPS["study"]:
                    digest.append(e)
                else:
                    out.append([e])
        if digest:
            out.append(digest)
        if seen != row.get("seen",{}) or state != row.get("state",{}):
            async with self.manager.lock:
                if not self.current(key,row):
                    return
                # Reserve before delivery so a restart or reconnect cannot replay a reminder.
                row = {**row,"seen":dict(list(seen.items())[-192:]),"state":state}
                await self.store(key,row)
        for target,cfg_at_send,later,group,attempt in self.retries.pop(key,[]):
            if target != row["target"] or cfg_at_send != cfg or now.timestamp() >= group[0][3]:
                continue
            if group[0][0] == "request" and not any(e[1] == group[0][1] for e in events):
                continue  # Another administrator may have already handled this request.
            if now.timestamp()>=later:
                await self.send(key,row,group,attempt)
            else:
                self.retries.setdefault(key,[]).append((target,cfg_at_send,later,group,attempt))
        for group in out:
            await self.send(key,row,group)

    async def handle(self,key):
        try:
            await self.tick(key,dt_util.now())
        except Exception as exc:
            _LOGGER.warning("NoorHub Web Push: %s",type(exc).__name__)

    def sources(self,key,d,topics):
        if topics.intersection(("reply","news")):
            yield ("inbox",d["account"] if d["profile"]=="self" else "device-"+key)
        if topics.intersection(GROUPS["mosque"]):
            station = self.rt.masjid_profiles.get(identity(self.rt,d),{}).get("home")
            if station and re.fullmatch("pilot|[a-f0-9]{16}",station):
                yield ("mosque",station)

    async def signal(self,source,event):
        if not isinstance(event,dict) or not re.fullmatch(r"[a-f0-9-]{36}",str(event.get("id",""))):
            return
        kind = event.get("kind")
        audience = event.get("audience","all")
        if source[0]=="inbox":
            if kind not in ("news","reply") or audience not in ("all","admin","beta","stable"):
                return
        elif kind not in GROUPS["mosque"]:
            return
        else:
            # One directory read per change, never poll or request a stream.
            mc = self.rt.masjid
            mc.until = 0
            await mc.refresh()
            station = next((s for s in mc.stations if s["id"]==source[1]),None)
            if not station or mc.error:
                return
            if kind=="live":
                if not station["live"]:
                    return
                if station.get("kind") in ("Les","Lezing"):
                    kind = "lecture"
        window = self.signals.setdefault(source,[])
        window.append((kind,event["id"],int(dt_util.now().timestamp())+180,audience))
        del window[:-24]
        self.changed.set()

    def station_changes(self, previous, current):
        """Use observations already made by an open card or auto speaker during outages."""
        for source in self.links:
            if source[0]!="mosque" or self.connections.get(source)=="online":
                continue
            old = next((s for s in previous if s["id"]==source[1]),None)
            new = next((s for s in current if s["id"]==source[1]),None)
            if not old or not new:
                continue
            kinds=[]
            if old.get("live") is False and new.get("live") is True:
                kinds.append("lecture" if new.get("kind") in ("Les","Lezing") else "live")
            if new.get("notice") and new["notice"]!=old.get("notice"):
                kinds.append("notice")
            help_text=(new.get("community") or {}).get("help")
            if help_text and help_text!=(old.get("community") or {}).get("help"):
                kinds.append("help")
            for kind in kinds:
                stamp=int(dt_util.now().timestamp())
                window=self.signals.setdefault(source,[])
                window.append((kind,tag((source,kind,stamp)),stamp+180,"all"))
                del window[:-24]
                self.changed.set()

    async def watch(self,source):
        import aiohttp
        from .feedback import ENDPOINT
        from .masjid import ROOT
        delay = 15
        while not self.manager.closed:
            try:
                headers = {}
                if source[0]=="inbox":
                    url = ENDPOINT.replace("https://","wss://")
                    token = await self.rt.feedback.account_token(source[1])
                    headers["Authorization"] = "Bearer "+token
                else:
                    url = ROOT.replace("https://","wss://")+"/watch/"+source[1]
                async with aiohttp.ClientSession(cookie_jar=aiohttp.DummyCookieJar(),
                        timeout=aiohttp.ClientTimeout(total=None,sock_connect=15)) as session:
                    async with session.ws_connect(url,headers=headers,max_msg_size=1024) as ws:
                        self.connections[source] = "online"
                        opened = time.monotonic()
                        async for message in ws:
                            if message.type==aiohttp.WSMsgType.TEXT:
                                await self.signal(source,message.json())
                        if time.monotonic()-opened>300:
                            delay = 15
            except Exception:
                # A deployment may temporarily lack the channel. Never log tokens.
                pass
            self.connections[source] = "offline"
            await asyncio.sleep(delay+random.uniform(0,5))
            delay = min(delay*2,900)

    def sync_sources(self):
        required = set()
        for key,d in self.manager.devices.items():
            if d.get("push") and self.manager.valid(key):
                topics = allowed(self.rt,d).intersection(d["push"]["prefs"]["topics"])
                required.update(self.sources(key,d,topics))
        for source in set(self.links)-required:
            self.links.pop(source).cancel()
            self.connections.pop(source,None)
            self.signals.pop(source,None)
        for source in required-set(self.links):
            self.connections[source] = "waiting"
            self.links[source] = asyncio.create_task(self.watch(source))

    async def run(self):
        while not self.manager.closed:
            try:
                self.sync_sources()
            except Exception as exc:
                _LOGGER.warning("NoorHub signals: %s",type(exc).__name__)
            self.work = {k:t for k,t in self.work.items() if not t.done()}
            self.limits = {k:v for k,v in self.limits.items() if v>time.monotonic()}
            for key in list(self.retries):
                if not self.manager.valid(key) or not self.manager.devices[key].get("push"):
                    self.retries.pop(key,None)
            for key,d in list(self.manager.devices.items()):
                if d.get("push") and self.manager.valid(key) and key not in self.work:
                    self.work[key] = asyncio.create_task(self.handle(key))
            try:
                await asyncio.wait_for(self.changed.wait(),timeout=20)
            except TimeoutError:
                pass
            self.changed.clear()
