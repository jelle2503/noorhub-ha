"""Resolve the two NoorHub Live channels on demand. Never persist playback URLs."""
import asyncio
from urllib.parse import urlsplit

CHANNELS = {"quran": 7, "sunna": 6}
HEADERS = {"User-Agent": "NoorHub Live/1.0 (+https://noorhubhome.com)", "Accept": "application/json"}


def player_url(channel):
    return f"https://aloula.faulio.com/api/v1.1/channels/{CHANNELS[channel]}/player"


def playback_url(channel, data):
    streams = data.get("streams") if isinstance(data, dict) else None
    hls = streams.get("hls") if isinstance(streams, dict) else None
    if not isinstance(hls, str) or len(hls) > 8192:
        raise ValueError("Missing video")
    url = urlsplit(hls)
    if (url.scheme != "https" or url.netloc != "live.kwikmotion.com"
            or url.path != f"/ksa{channel}live/ksa{channel}.smil/playlist_dvr.m3u8"
            or not url.query or url.fragment):
        raise ValueError("Unexpected video source")
    return hls


async def live_video(session, channel):
    async with asyncio.timeout(10):
        async with session.get(player_url(channel), headers=HEADERS, allow_redirects=False) as response:
            if response.status != 200:
                raise ValueError("Broadcast unavailable")
            return playback_url(channel, await response.json())
