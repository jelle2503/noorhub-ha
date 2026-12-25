"""Authenticated share management and a separate single-use network check."""
from ipaddress import ip_address
from aiohttp import web
from homeassistant.components.http import HomeAssistantView, KEY_HASS, KEY_HASS_USER
from .const import DOMAIN
from .remote_access import NETWORK
from .remote_family import ShareError


def protected_transport(request):
    """Require HTTPS, loopback or a direct Tailscale connection for API keys."""
    if request.secure:
        return True
    sock = request.transport
    peer = sock and sock.get_extra_info("peername")
    local = sock and sock.get_extra_info("sockname")
    if not peer or not local:
        return False
    try:
        src, dst = ip_address(peer[0]), ip_address(local[0])
    except ValueError:
        return False
    return (src.is_loopback and dst.is_loopback) or (src in NETWORK and dst in NETWORK)


class FamilyAccessView(HomeAssistantView):
    """Keep the Tailscale API key and invitation out of websocket debug logs."""
    url = "/api/noorhub/family_access"
    name = "api:noorhub:family_access"
    requires_auth = True

    async def post(self, request):
        user = request.get(KEY_HASS_USER)
        rt = request.app[KEY_HASS].data.get(DOMAIN, {}).get("runtime")
        if (not rt or not user or not user.is_admin or not user.is_active or user.system_generated
                or not protected_transport(request)):
            raise web.HTTPForbidden()
        if request.content_type != "application/json" or (request.content_length or 0) > 4096:
            raise web.HTTPBadRequest()
        try:
            payload = await request.json()
            result = await rt.family_access.execute(user.id, payload)
        except PermissionError:
            raise web.HTTPForbidden() from None
        except ShareError as error:
            result = {"error": error.code}
        except Exception:
            # Never include upstream bodies, request details or credentials in an error.
            result = {"error": "unavailable"}
        return web.json_response(result, headers={"Cache-Control": "no-store", "Referrer-Policy": "no-referrer"})


class RemoteProbe(HomeAssistantView):
    url = "/api/noorhub/remote_probe/{code}"
    name = "api:noorhub:remote_probe"
    requires_auth = False

    async def get(self, request, code):
        transport = request.transport
        rt = request.app[KEY_HASS].data.get(DOMAIN, {}).get("runtime")
        if transport and rt and request.method == "GET":
            peer = transport.get_extra_info("peername")
            local = transport.get_extra_info("sockname")
            if peer and local and rt.remote.check_probe(code, peer[0], local[0]):
                raise web.HTTPSeeOther(location="/noorhub", headers={
                    "Cache-Control": "no-store", "Referrer-Policy": "no-referrer"})
        raise web.HTTPNotFound()
