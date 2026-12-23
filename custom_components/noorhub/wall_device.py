"""One independently revocable display. This is never a Home Assistant login."""
import asyncio
from hashlib import sha256
from ipaddress import ip_address
import json
import logging
import re
import secrets
from time import monotonic

from .const import DOMAIN, VERSION
from .start_screen import restore_display

PATH = "/api/noorhub/wand"
COOKIE = "noorhub_wall_device"
CODE_SECONDS = 300
MAX_BODY = 96 * 1024


class WallAccess:
    def __init__(self, hass, entry_id):
        from homeassistant.helpers.storage import Store
        self.hass = hass
        self.store = Store(hass, 1, f"noorhub.wall.{entry_id}")
        self.lock = asyncio.Lock()
        self.digest = None
        self.cancel()

    def cancel(self):
        self.code = None
        self.deadline = 0
        self.misses = 0

    async def load(self):
        data = await self.store.async_load()
        if not isinstance(data, dict):
            return
        if isinstance(data.get("user_id"), str):
            # Remove only a previous display override written by NoorHub.
            try:
                await restore_display(self.hass, data["user_id"])
            except Exception:
                logging.getLogger(__name__).warning("Oude startpagina kon niet worden hersteld")
            await self.store.async_save({})
            return
        digest = data.get("device")
        if isinstance(digest, str) and re.fullmatch("[0-9a-f]{64}", digest):
            self.digest = digest

    def matches(self, token):
        return bool(self.digest and isinstance(token, str) and len(token) == 43 and token.isascii()
                    and secrets.compare_digest(self.digest, sha256(token.encode()).hexdigest()))

    async def replace(self, digest, cast):
        await self.store.async_save({"device": digest} if digest else {})
        self.digest = digest
        self.cancel()
        if getattr(cast, "receiver", None) is self:
            cast.clear()

    async def manage(self, action, cast):
        """Caller holds the device lock and has checked the owner's current grant."""
        if action == "revoke":
            await self.replace(None, cast)
        elif action == "cancel":
            self.cancel()
        elif action == "code":
            self.cancel()
            self.code = f"{secrets.randbelow(100_000_000):08}"
            self.deadline = monotonic() + CODE_SECONDS
        info = {"paired": bool(self.digest), "pending": monotonic() < self.deadline, "path": PATH}
        if action == "code":
            info.update(code=self.code, seconds=CODE_SECONDS)
        return info

    async def pair(self, code, cast):
        if not self.code or monotonic() >= self.deadline:
            self.cancel()
            raise PermissionError
        if not (isinstance(code, str) and code.isascii() and secrets.compare_digest(self.code, code)):
            self.misses += 1
            if self.misses >= 5:
                self.cancel()
            raise PermissionError
        token = secrets.token_urlsafe(32)
        await self.replace(sha256(token.encode()).hexdigest(), cast)
        return token


async def dispatch(hass, data, token):
    """The device has no generic WS bridge or access to configuration or profiles."""
    rt = hass.data.get(DOMAIN, {}).get("runtime")
    if not rt or not rt.running or rt.closed or not rt.active(17):
        raise ConnectionError
    if not isinstance(data, dict):
        raise ValueError
    device = rt.wall
    async with device.lock:
        if not rt.running or rt.closed or not rt.active(17):
            raise ConnectionError
        if set(data) == {"code"}:
            return {"paired": True}, await device.pair(data["code"], rt.cast)
        if not device.matches(token):
            raise PermissionError
        kind = data.get("type")
        action = data.get("action")
        if kind == "noorhub/wall" and set(data) <= {"type", "layout_version"}:
            from .wall import wall_snapshot
            return wall_snapshot(hass, rt), None
        if kind in ("noorhub/radio", "noorhub/live_video"):
            from .wall_public import visible_display
            display = visible_display(rt.effective_settings(), rt.active)
            shown = {w["kind"] for w in display.get("widgets", [])}
            if kind == "noorhub/radio":
                if (set(data) != {"type", "station"} or "radio" not in shown
                        or data["station"] not in ("all", "warsh", "mujawwad")):
                    raise ValueError
            elif (set(data) != {"type", "channel"} or data["channel"] not in ("quran", "sunna")
                  or ("live_makkah" if data["channel"] == "quran" else "live_madinah") not in shown):
                raise ValueError
        elif kind == "noorhub/tv_time" and action in ("lock", "unlock") and set(data) <= {"type", "action", "code"}:
            return await rt.screen_time.command(action, data.get("code")), None
        if kind == "noorhub/cast" and action in ("listen", "poll", "answer", "end"):
            if set(data) - {"type", "action", "sdp"} or not isinstance(data.get("sdp", ""), str):
                raise ValueError
            return rt.cast.signal(device, True, action, data), None
        if kind not in ("noorhub/radio", "noorhub/live_video"):
            raise ValueError

    # Release the pairing lock during remote I/O. Only fixed public channels are resolvable.
    from aiohttp import ClientError
    from homeassistant.helpers.aiohttp_client import async_get_clientsession
    from .live_tv import live_video
    session = async_get_clientsession(hass)
    try:
        if kind == "noorhub/radio":
            result = await rt.radio.station(session, data["station"])
        else:
            result = {"url": await live_video(session, data["channel"])}
    except (TimeoutError, ClientError, OSError, ValueError) as error:
        raise ConnectionError from error
    if not device.matches(token) or not rt.running or not rt.active(17):
        raise PermissionError
    return result, None


def local_or_secure(request):
    if request.secure:
        return True
    try:
        addr = ip_address(request.remote)
        return addr.is_loopback or (addr.is_private and not addr.is_unspecified)
    except ValueError:
        return False


def register_wall_device(hass):
    from aiohttp import web
    from homeassistant.components.http import HomeAssistantView

    headers = {"Cache-Control": "no-store", "Referrer-Policy": "no-referrer",
               "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY",
               "Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; "
                                          "img-src 'self' data:; frame-ancestors 'none'; "
                                          "connect-src 'self' https://live.kwikmotion.com; worker-src 'self' blob:; "
                                          "media-src 'self' blob: https://live.kwikmotion.com https://media.assabile.com "
                                          "https://cdn.mp3quran.net; "
                                          "object-src 'none'; base-uri 'none'; form-action 'none'"}

    class WallDeviceView(HomeAssistantView):
        url = PATH
        name = "api:noorhub:wand"
        # Only the empty shell is public. Every operation requires a one-use
        # pairing code or the independent device cookie, never an HA login.
        requires_auth = False

        async def get(self, request):
            html = ('<!doctype html><html lang="nl"><meta charset="utf-8">'
                    '<meta name="viewport" content="width=device-width,initial-scale=1">'
                    '<meta name="referrer" content="no-referrer"><title>NoorHub · Wanddisplay</title>'
                    '<style>body{margin:0;background:#112c27;color:#fff;font:1rem/1.5 system-ui}</style>'
                    '<body><main>NoorHub…</main>'
                    f'<script type="module" src="/noorhub-ui-{VERSION}/wall-device.js"></script></body></html>')
            return web.Response(text=html, content_type="text/html", headers=headers)

        async def post(self, request):
            def reply(status, body):
                return web.json_response(body, status=status, headers=dict(headers))

            if (request.headers.get("X-NoorHub-Wall") != "1" or request.content_type != "application/json"
                    or request.headers.get("Sec-Fetch-Site", "same-origin") != "same-origin"
                    or request.headers.get("Origin") != f"{request.scheme}://{request.host}"
                    or not local_or_secure(request)):
                return reply(403, {"error": "origin"})
            if request.content_length is None or request.content_length > MAX_BODY or request.headers.get("Content-Encoding"):
                return reply(413, {})
            try:
                data = await request.json(loads=json.loads)
                result, new_cookie = await dispatch(hass, data, request.cookies.get(COOKIE))
            except PermissionError:
                return reply(403, {"error": "pair"})
            except (ValueError, RecursionError):
                return reply(400, {"error": "invalid"})
            except OSError:
                return reply(503, {"error": "unavailable"})
            response = reply(200, result)
            token = new_cookie or request.cookies.get(COOKIE)
            if new_cookie or data.get("type") == "noorhub/wall":
                response.set_cookie(COOKIE, token, secure=request.secure, httponly=True,
                                    path=PATH, samesite="Strict", max_age=31536000)
            return response

    hass.http.register_view(WallDeviceView())
