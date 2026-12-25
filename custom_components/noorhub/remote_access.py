"""Opt-in Tailscale lifecycle and proof of a real incoming private connection."""
import asyncio
from ipaddress import ip_address, ip_network
import re
import secrets
from time import monotonic, time

SLUG = "a0d7b954_tailscale"
NETWORK = ip_network("100.64.0.0/10")
LOGIN = re.compile(r"https://login\.tailscale\.com/a/[A-Za-z0-9_-]{8,160}")
PAIR_WINDOW = 120
# Never advertise LANs, proxy public traffic, alter HA DNS or share files.
OPTIONS = {
    "accept_dns": False, "accept_routes": False, "advertise_connector": False,
    "advertise_exit_node": False, "advertise_routes": [], "advertise_tags": [],
    "login_server": "https://controlplane.tailscale.com", "log_upload": False,
    "share_homeassistant": "disabled", "services": [], "userspace_networking": False,
    "taildrop": False,
}


def safe_config(config):
    return (all(config.get(k) == v for k, v in OPTIONS.items())
            and not config.get("exit_node") and not any((config.get("taildrive") or {}).values()))


def local_address():
    """Only take the address from the actual TUN device. Never infer it from logs."""
    import ifaddr
    for adapter in ifaddr.get_adapters():
        if adapter.nice_name == "tailscale0" or adapter.name == "tailscale0":
            for item in adapter.ips:
                if item.is_IPv4 and ip_address(item.ip) in NETWORK:
                    return item.ip
    return None


async def login_url(addons):
    """Only accept the CLI's explicit login prompt in this container's latest run."""
    from aiohasupervisor.models.host import LogsOptions
    async with asyncio.timeout(5):
        stream = await addons.addon_logs(SLUG, LogsOptions(lines=250, no_colors=True), latest=True)
        prompted, url = False, None
        try:
            async for row in stream:
                row = row.strip()
                if not row:
                    continue
                if prompted and LOGIN.fullmatch(row):
                    url = row
                if "Tailscale is running" in row or row == "Success.":
                    url = None
                prompted = row.endswith("To authenticate, visit:")
        finally:
            await stream.aclose()
        return url


class RemoteAccess:
    def __init__(self, runtime, store):
        self.rt, self.store = runtime, store
        self.lock = asyncio.Lock()
        self.pair_until = 0
        self.pair_owner = None
        self.probe = None
        self.tested = None
        self.managed = False
        self.loaded = False
        self.address = None
        self.state = "unknown"

    async def _owned(self, owned):
        if self.managed != owned:
            await self.store.async_save({"managed": owned})
            self.managed = owned

    def close(self):
        self.pair_until = 0
        self.pair_owner = self.probe = self.tested = self.address = None

    def check_probe(self, code, peer, local):
        """Check both ends of the socket. Ignore Host, forwarding headers and browser assertions."""
        if not self.probe or self.rt.closed or not self.rt.running:
            return False
        challenge, expected, expiry = self.probe
        if expiry <= monotonic() or local != expected or self.address != expected:
            return False
        try:
            if ip_address(peer) not in NETWORK or peer == local:
                return False
        except ValueError:
            return False
        if not code.isascii() or not secrets.compare_digest(challenge, code):
            return False
        self.probe = None
        self.tested = int(time())
        return True

    async def inspect(self, action="status", actor=None, permitted=lambda: False):
        """Read-only by default. Existing operator-managed installations are never claimed."""
        hass = self.rt.hass
        if "hassio" not in hass.config.components:
            self.state = "unsupported"
            return {"state": self.state}
        from homeassistant.components.hassio import get_supervisor_client
        from aiohasupervisor.models.addons import AddonsOptions, AddonBoot
        client = get_supervisor_client(hass)
        addons = client.addons

        def authorize():
            if not permitted() or self.rt.closed:
                raise PermissionError

        async with self.lock:
            if not self.loaded:
                self.managed = (await self.store.async_load() or {}).get("managed") is True
                self.loaded = True
            installed = any(item.slug == SLUG for item in await addons.list())
            if not installed:
                self.close()
                await self._owned(False)
                if action == "enable":
                    authorize()
                    await client.store.install_addon(SLUG)
                    # Mark ownership only when we installed the app ourselves.
                    await self._owned(True)
                    installed = True
                    defaults = (await addons.addon_info(SLUG)).options
                    await addons.set_addon_options(SLUG, AddonsOptions(
                        boot=AddonBoot.MANUAL, config={**defaults, **OPTIONS}))
            if not installed:
                self.state = "off"
                return {"state": self.state}
            info = await addons.addon_info(SLUG)
            if not self.managed or not safe_config(info.options):
                self.close()
                self.state = "external"
                return {"state": self.state}
            running = info.state.value in ("startup", "started")
            if action == "disable":
                authorize()
                await addons.set_addon_options(SLUG, AddonsOptions(boot=AddonBoot.MANUAL))
                if running:
                    await addons.stop_addon(SLUG)
                self.close()
                info = await addons.addon_info(SLUG)
                running = info.state.value in ("startup", "started")
                if running or info.boot != AddonBoot.MANUAL or info.state.value == "unknown":
                    raise RuntimeError("stop")
            elif action == "enable":
                authorize()
                if not running:
                    await addons.start_addon(SLUG)
                    info = await addons.addon_info(SLUG)
                    running = info.state.value in ("startup", "started")
                if running:
                    authorize()
                    await addons.set_addon_options(SLUG, AddonsOptions(boot=AddonBoot.AUTO))
            if not running:
                self.close()
                self.state = "off" if info.state.value not in ("error", "unknown") else "failed"
                return {"state": self.state}
            address = await hass.async_add_executor_job(local_address)
            if self.address != address:
                self.probe = self.tested = None
            self.address = address
            if not address:
                self.state = "pending"
                if action in ("enable", "pair"):
                    authorize()
                    self.pair_owner, self.pair_until = actor, monotonic() + PAIR_WINDOW
                view = {"state": self.state}
                if self.pair_until <= monotonic():
                    self.pair_owner = None
                if actor and actor is self.pair_owner and self.pair_until > monotonic():
                    try:
                        url = await login_url(addons)
                    except Exception:
                        # The app's own ingress is also available on older Supervisors.
                        url = None
                    if url and self.pair_until > monotonic():
                        view.update(login=url, expires=int(self.pair_until - monotonic()))
                return view
            self.pair_owner, self.pair_until = None, 0
            self.state = "connected"
            if action == "test":
                authorize()
                self.probe = (secrets.token_urlsafe(24), address, monotonic() + PAIR_WINDOW)
                self.tested = None
            scheme = "https" if hass.config.api.use_ssl else "http"
            base = f"{scheme}://{address}:{hass.config.api.port}"
            view = {"state": self.state, "url": base + "/noorhub", "tested": self.tested,
                    "tls": scheme == "https"}
            if self.probe and self.probe[2] > monotonic():
                view.update(probe=base + "/api/noorhub/remote_probe/" + self.probe[0],
                            expires=int(self.probe[2] - monotonic()))
            return view
