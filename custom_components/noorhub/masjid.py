"""Public Masjid Connect directory. Audio always comes from our own host."""
import re
import asyncio
import time

ROOT = "https://masjid.noorhubhome.com"
DEFAULT = dict(favorites=[], home="", notify=False, auto=False, speaker="")


class MasjidConnect:
    def __init__(self, runtime):
        self.rt = runtime
        self.lock = asyncio.Lock()
        self.until = 0
        self.stations = []
        self.started = {}
        self.error = False
        self.failures = {}

    async def refresh(self):
        async with self.lock:
            if time.monotonic() < self.until:
                return
            try:
                from homeassistant.helpers.aiohttp_client import async_get_clientsession
                session = async_get_clientsession(self.rt.hass)
                async with session.get(ROOT + "/programma", timeout=7, allow_redirects=False) as response:
                    response.raise_for_status()
                    items = (await response.json())["stations"]
                    self.stations = [s for s in items if re.fullmatch(r"pilot|[a-f0-9]{16}", s["id"])]
                    self.error = False
            except Exception:
                self.error = True
            self.until = time.monotonic() + 10

    async def handle(self, user, value):
        rt = self.rt
        if not rt.active(34, user):
            raise ValueError("Masjid Connect is uitgeschakeld")
        prefs = rt.masjid_profiles.get(user, DEFAULT)
        if value.get("op") == "save":
            p = value.get("settings")
            if (not isinstance(p, dict) or p.keys() != DEFAULT.keys()
                    or not isinstance(p["favorites"], list) or len(p["favorites"]) > 100
                    or any(not isinstance(i, str) or i not in
                           [s["id"] for s in self.stations] + prefs["favorites"] for i in p["favorites"])
                    or len(set(p["favorites"])) != len(p["favorites"])
                    or p["home"] not in ["", *p["favorites"]]
                    or type(p["notify"]) is not bool or type(p["auto"]) is not bool
                    or not isinstance(p["speaker"], str)
                    or p["speaker"] and p["speaker"] not in rt.verse_speakers()
                    or p["auto"] and not p["speaker"]
                    or (p["notify"] or p["auto"]) and not p["home"]):
                raise ValueError("Controleer Mijn Moskee en de speakerkeuze")
            updated = {**rt.masjid_profiles, user: p}
            await rt.save(masjid_profiles=updated)
            rt.masjid_profiles = updated
            self.failures.pop(user, None)
            if p["home"] != prefs["home"]:
                self.started.pop(user, None)
            if p["auto"] and not prefs["auto"] and self.live(p["home"]):
                self.started[user] = p["home"]
            prefs = p
        elif value.get("op") == "stop":
            await rt.stop_audio("masjid", user)
        elif value.get("op") == "play":
            if not self.live(prefs["home"]):
                raise ValueError("Geen live-uitzending")
            await self.play(user, prefs["speaker"])
            self.started[user] = prefs["home"]
        return dict(settings=prefs, stations=self.stations, error=self.error,
                    warning=self.failures.get(user, ""))

    def live(self, station):
        return not self.error and any(s["id"] == station and s["live"] is True for s in self.stations)

    async def play(self, user, entity):
        from . import listening
        from .multiroom import plan_audio
        rt = self.rt
        if entity not in rt.verse_speakers() or not listening.online(rt.hass.states.get(entity)):
            raise ValueError("Speaker niet beschikbaar")
        listening.guard(rt, [entity], user=user, replace="masjid")
        plan = plan_audio(rt.hass.states, [entity], {}, rt.settings["audio_volume"])
        plan.volumes.clear()
        if plan.targets != [entity]:
            raise ValueError("Speaker niet beschikbaar")
        station = rt.masjid_profiles[user]["home"]
        if not self.live(station) or not re.fullmatch(r"pilot|[a-f0-9]{16}", station):
            raise ValueError("Geen live-uitzending")
        await rt.play_audio(plan, ROOT + "/m/" + station + "/live.wav", "audio/wav", "masjid", user)

    async def tick(self, now):
        rt = self.rt
        if not rt.running or not any(p["auto"] for p in rt.masjid_profiles.values()):
            return
        await self.refresh()
        if self.error:
            return
        async with rt.lock:
            states = {s["id"]: s["live"] for s in self.stations}
            for user, station in list(self.started.items()):
                if states.get(station, False) is False:
                    del self.started[user]
                    self.failures.pop(user, None)
            for user, p in rt.masjid_profiles.items():
                account, _, member = user.partition("/")
                if member and member not in rt.families.get(account, {}).get("members", {}):
                    continue
                if (not rt.running or not p["auto"] or not self.live(p["home"])
                        or self.started.get(user) == p["home"] or not rt.active(34, user)):
                    continue
                self.started[user] = p["home"]
                try:
                    await self.play(user, p["speaker"])
                except Exception:
                    self.failures[user] = "Automatisch afspelen mislukt. Controleer de speaker of start handmatig."
