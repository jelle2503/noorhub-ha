"""LAN-only enrolment, static app inventory and local WebSocket."""
import asyncio
import ipaddress
from pathlib import Path

from aiohttp import web
from homeassistant.components.http import HomeAssistantView, KEY_HASS

from .connect import Channel, MAX_FRAME, TTL
from .const import DOMAIN, VERSION


def local(request):
    if any(key in request.headers for key in ("CF-Connecting-IP","CF-Ray","CF-Visitor")):
        return False
    try:
        addr=ipaddress.ip_address(request.remote)
        addr=getattr(addr,"ipv4_mapped",None) or addr
        return (addr.is_private and not addr.is_unspecified and not addr.is_multicast
                and (request.secure or addr.is_loopback))
    except (ValueError,TypeError):
        return False


def inventory():
    root=Path(__file__).parent / "frontend"
    return sorted(str(p.relative_to(root).as_posix()) for p in root.rglob("*")
                  if p.is_file() and p.suffix.lower() in {
                      ".js",".html",".json",".webmanifest",".png",".jpg",".webp",".svg",".bin",
                      ".ttf",".mjs",".woff",".woff2",".css",".wav",".mp3"} and not p.is_symlink())


class AppInventory(HomeAssistantView):
    url="/api/noorhub/app/inventory"
    name="api:noorhub:app:inventory"
    requires_auth=False

    async def get(self, request):
        if not local(request):
            raise web.HTTPForbidden
        items=await request.app[KEY_HASS].async_add_executor_job(inventory)
        return web.json_response({"version":VERSION, "files":items}, headers={"Cache-Control":"no-store"})


class LocalApp(HomeAssistantView):
    url="/api/noorhub/app/socket"
    name="api:noorhub:app:socket"
    requires_auth=False

    async def get(self, request):
        if not local(request) or request.headers.get("Origin") != f"{request.scheme}://{request.host}":
            raise web.HTTPForbidden
        rt=request.app[KEY_HASS].data[DOMAIN].get("runtime")
        if not rt or rt.closed or not rt.running:
            raise web.HTTPServiceUnavailable
        socket=web.WebSocketResponse(max_msg_size=MAX_FRAME, heartbeat=60)
        await socket.prepare(request)
        channel=None
        try:
            opening=await socket.receive_str(timeout=10)
            if opening=="pair_set":
                home=getattr(rt,"home_app",None)
                if (not request.secure or not home or request.host!=getattr(home,"host","")+":18443"):
                    raise PermissionError
                code,(future,ack,committed)=rt.connect.factory_request()
                try:
                    async with asyncio.timeout(TTL):
                        await socket.send_json({"code":code,"ttl":TTL,"workshop":True})
                        await socket.send_json(await future)
                        if await socket.receive_str(timeout=12)!="stored":
                            raise PermissionError
                        ack.set()
                        await committed.wait()
                        await socket.send_json({"saved":True})
                finally:
                    rt.connect.pending.pop(code,None)
                    rt.connect.factory_requests.pop(code,None)
            elif opening=="pair":
                code, future=rt.connect.request()
                try:
                    await socket.send_json({"code":code,"ttl":TTL})
                    async with asyncio.timeout(TTL):
                        grant=await future
                    await socket.send_json(grant)
                finally:
                    rt.connect.pending.pop(code,None)
            else:
                async def send(frame):
                    if frame=="-":
                        await socket.close(code=4003)
                    elif frame=="~":
                        await socket.close(code=4004)
                    elif frame=="!":
                        await socket.close(code=1012)
                    else:
                        await socket.send_str(frame)
                channel=Channel(rt.connect,send,False)
                await channel.start()
                async for message in socket:
                    channel.receive(message.data)
        except (TimeoutError,PermissionError,ConnectionError,TypeError):
            await socket.close(code=1012)
        finally:
            if channel:
                channel.close(False)
        return socket
