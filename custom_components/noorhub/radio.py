"""Public Assabile guide and optional, bounded audio samples for the level meter."""
import asyncio
import base64
import json
import re
import time

STATIONS = ("all", "warsh", "mujawwad")
SOURCE = "https://www.assabile.com/radio/direct/"
AUDIO = re.compile(r"https://media\.assabile\.com/assabile/recitations_[0-9]+/mp3/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+\.mp3")
WINDOW = 192 * 1024


def id3_size(data):
    if data.startswith(b"ID3") and len(data) >= 10:
        return 10 + sum((n & 127) << shift for n, shift in zip(data[6:10], (21, 14, 7, 0)))
    return 0


def mp3_index(data, size, base=0):
    """Find the MPEG Layer III data, skipping ID3 artwork and Xing metadata."""
    for pos in range(id3_size(data), len(data) - 4):
        if data[pos] != 255 or data[pos+1] & 0xE6 != 0xE2:
            continue
        version = (data[pos+1] >> 3) & 3
        speed, rate = data[pos+2] >> 4, (data[pos+2] >> 2) & 3
        if version == 1 or rate == 3 or speed in (0, 15):
            continue
        rates = ((0,32,40,48,56,64,80,96,112,128,160,192,224,256,320) if version == 3 else
                 (0,8,16,24,32,40,48,56,64,80,96,112,128,144,160))
        bps = rates[speed] * 125
        hz = (44100,48000,32000)[rate] // {3:1, 2:2, 0:4}[version]
        frame_time = (1152 if version == 3 else 576) / hz
        tag = data.find(b"Xing", pos, pos+48)
        if tag >= 0:
            if tag+116 > len(data) or data[tag+7] & 7 != 7:
                raise ValueError("Unindexed VBR")
            seconds = int.from_bytes(data[tag+8:tag+12], "big") * frame_time
            if not seconds:
                raise ValueError("Empty VBR")
            return base + pos, size, seconds, (*data[tag+16:tag+116], 256)
        if b"Info" in data[pos:pos+48]:
            # The metadata frame may use a different bitrate from the audio.
            continue
        return base + pos, size, (size-base-pos)/bps, None
    raise ValueError("No audio header")


def sample_offset(index, at):
    start, size, seconds, toc = index
    if not 0 <= at < seconds:
        raise ValueError("Outside recording")
    fraction = at / seconds
    if toc:
        i = min(99, int(fraction*100))
        fraction = (toc[i] + (toc[i+1]-toc[i])*(fraction*100-i)) / 256
    return start + int((size-start)*fraction)


async def read_window(session, url, start, limit):
    headers = {"Range": f"bytes={start}-{start+limit-1}", "Accept-Encoding": "identity"}
    async with session.get(url, headers=headers, allow_redirects=False) as response:
        match = re.fullmatch(r"bytes (\d+)-(\d+)/(\d+)", response.headers.get("Content-Range", ""))
        if response.status == 206 and match and int(match[1]) == start:
            size = int(match[3])
        elif response.status == 200 and not start:
            size = response.content_length
        else:
            raise ValueError("Audio range unavailable")
        if not size or not start < size <= 512*1024*1024:
            raise ValueError("Invalid recording size")
        data = bytearray()
        async for part in response.content.iter_chunked(8192):
            data.extend(part[:limit-len(data)])
            if len(data) >= limit:
                break
        return data, size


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
        self._indexes = {}
        self._sampling = asyncio.Semaphore(3)

    async def sample(self, session, url, at):
        """Only for server-resolved recordings. Cache indexes, never audio."""
        from .multiroom import valid_recitation
        if not valid_recitation(url) or type(at) not in (int, float) or not 0 <= at <= 86400:
            raise ValueError("Invalid recording")
        async with asyncio.timeout(6), self._sampling:
            index = self._indexes.get(url)
            if not index:
                head, size = await read_window(session, url, 0, 8192)
                base = id3_size(head)
                if base and base + 1024 > len(head) and base < size:
                    head, size = await read_window(session, url, base, 8192)
                    index = mp3_index(head, size, base)
                else:
                    index = mp3_index(head, size)
                if len(self._indexes) >= 24:
                    self._indexes.pop(next(iter(self._indexes)))
                self._indexes[url] = index
            # Include a short pre-roll so the decoder can rebuild the bit reservoir.
            start = max(0, at - .35)
            data, size = await read_window(session, url, sample_offset(index, start), WINDOW)
            if size != index[1]:
                self._indexes.pop(url, None)
                raise ValueError("Recording changed")
            return {"start": start, "audio": base64.b64encode(data).decode("ascii")}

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
