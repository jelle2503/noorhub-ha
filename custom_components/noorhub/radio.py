"""On-demand public Assabile programme. Audio stays between player and source."""
import asyncio
import json
import re
import time

STATIONS = ("all", "warsh", "mujawwad")
SOURCE = "https://www.assabile.com/radio/direct/"
AUDIO = re.compile(r"https://media\.assabile\.com/assabile/recitations_[0-9]+/mp3/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+\.mp3")


def programme(station, payload):
    """Retain only bounded, ordered track metadata and permitted media URLs."""
    if station not in STATIONS or not isinstance(payload, dict) or payload.get("station") != station:
        raise ValueError("Invalid station")
    now = payload.get("maintenant")
    rows = payload.get("pistes")
    if type(now) is not int or not isinstance(rows, list) or not 1 <= len(rows) <= 24:
        raise ValueError("Invalid radio programme")
    tracks = []
    for row in rows:
        if not isinstance(row, dict) or not isinstance(row.get("piste"), dict):
            raise ValueError("Invalid radio track")
        start, end = row.get("debut"), row.get("fin")
        if type(start) is not int or type(end) is not int or not 0 < end-start <= 86400000:
            raise ValueError("Invalid radio duration")
        if tracks and start != tracks[-1]["end"]:
            raise ValueError("Invalid radio order")
        item = row["piste"]
        url, title, voice = (item.get(k) for k in ("src", "title", "subtitle"))
        if not all(isinstance(s, str) and 0 < len(s) <= 400 for s in (url, title, voice)) or not AUDIO.fullmatch(url):
            raise ValueError("Invalid recording")
        tracks.append({"start": start, "end": end, "url": url, "title": title, "voice": voice.split(",")[0]})
    if not tracks[0]["start"] <= now < tracks[-1]["end"]:
        raise ValueError("Programme out of date")
    return {"now": now, "tracks": tracks}


class RadioGuide:
    """One cache per installation. Do not fetch anything during setup or regular HA polling."""

    def __init__(self):
        self._locks = {key: asyncio.Lock() for key in STATIONS}
        self._cache = {}
        self._retry = {}
        self._loading = set()

    def cached(self, key):
        if key in self._cache:
            data, saved = self._cache[key]
            now = data["now"] + int((time.monotonic() - saved) * 1000)
            if now < data["tracks"][-1]["end"]:
                return {**data, "now": now}
        return None

    def prefetch(self, hass, key):
        if key in self._loading or time.monotonic() < self._retry.get(key, 0):
            return
        self._loading.add(key)

        async def refresh():
            try:
                from homeassistant.helpers.aiohttp_client import async_get_clientsession
                await self.station(async_get_clientsession(hass), key)
            except Exception:
                # The last valid guide remains usable until its actual expiry.
                pass
            finally:
                self._retry[key] = time.monotonic() + 10
                self._loading.discard(key)

        hass.async_create_task(refresh())

    async def station(self, session, key):
        if key not in STATIONS:
            raise ValueError("Unknown station")
        async with self._locks[key]:
            cached = self._cache.get(key)
            if cached:
                data, saved = cached
                age = int((time.monotonic() - saved) * 1000)
                if age < 60000 and data["now"] + age < data["tracks"][-1]["end"]:
                    return {**data, "now": data["now"] + age}
            async with asyncio.timeout(9):
                async with session.get(SOURCE + key, allow_redirects=False, headers={
                    "Accept": "application/json", "User-Agent": "NoorHub (+https://noorhubhome.com)"
                }) as response:
                    if response.status != 200 or response.content_type != "application/json":
                        raise ValueError("Unavailable radio station")
                    raw = bytearray()
                    async for chunk in response.content.iter_chunked(8192):
                        raw.extend(chunk)
                        if len(raw) > 65536:
                            raise ValueError("Radio programme too large")
            data = programme(key, json.loads(raw))
            self._cache[key] = (data, time.monotonic())
            return data
