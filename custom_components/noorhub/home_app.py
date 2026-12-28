"""Only the local NoorHub app. No HA login, generic proxy or external relay on this port."""
import asyncio
import base64
import hashlib
import ipaddress
import json
import re
import secrets
import socket
import ssl
import tempfile
import time
from contextlib import suppress
from pathlib import Path

from aiohttp import web
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.x509.oid import NameOID

from .connect_http import AppInventory, LocalApp, inventory, local, KEY_HASS, HOME_LISTENER

PORT = 18443
ENDPOINT = "https://provision.noorhubhome.com/v1"
NETWORKS = tuple(map(ipaddress.ip_network, ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")))
TICKET = re.compile(r"[a-f0-9]{32}\.[a-f0-9]{64}")
DAY = 86400


def address_ok(value):
    try:
        addr = ipaddress.IPv4Address(value)
        return any(addr in net for net in NETWORKS)
    except ValueError:
        return False


def read_ticket(config):
    path = Path(config) / "noorhub-lan.json"
    if not path.exists():
        return None
    if path.is_symlink() or path.stat().st_size > 512:
        raise ValueError
    doc = json.loads(path.read_text(encoding="utf-8"))
    ticket = doc["ticket"]
    if not TICKET.fullmatch(ticket):
        raise ValueError
    return ticket


def new_request(host):
    key = ec.generate_private_key(ec.SECP256R1())
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, host)])
    req = (x509.CertificateSigningRequestBuilder().subject_name(name)
           .add_extension(x509.SubjectAlternativeName([x509.DNSName(host)]), False)
           .sign(key, hashes.SHA256()))
    return {
        "key": key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8,
                                 serialization.NoEncryption()).decode("ascii"),
        "csr": base64.urlsafe_b64encode(req.public_bytes(serialization.Encoding.DER)).decode().rstrip("="),
    }


def tls_context(host, pair, trust=None):
    """Check the complete chain and key before touching a running server."""
    chain = pair["chain"].encode("ascii")
    leaf = x509.load_pem_x509_certificates(chain)[0]
    if list(leaf.extensions.get_extension_for_class(x509.SubjectAlternativeName).value) != [x509.DNSName(host)]:
        raise ValueError("name")
    server = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    server.minimum_version = ssl.TLSVersion.TLSv1_2
    with tempfile.TemporaryDirectory() as folder:
        cert, key = Path(folder) / "cert.pem", Path(folder) / "key.pem"
        cert.write_bytes(chain)
        key.write_bytes(pair["key"].encode("ascii"))
        server.load_cert_chain(cert, key)
    # Isolated test roots can only be passed by a local test, never by the service.
    verify = ssl.create_default_context(cadata=trust)
    ci, co, si, so = (ssl.MemoryBIO() for _ in range(4))
    client = verify.wrap_bio(ci, co, server_hostname=host)
    peer = server.wrap_bio(si, so, server_side=True)
    for _ in range(16):
        for conn, out, incoming in ((client, co, si), (peer, so, ci)):
            with suppress(ssl.SSLWantReadError):
                conn.do_handshake()
            if out.pending:
                incoming.write(out.read())
        if client.version() and peer.version():
            break
    if client.getpeercert(binary_form=True) != leaf.public_bytes(serialization.Encoding.DER):
        raise ValueError("handshake")
    start = int(leaf.not_valid_before_utc.timestamp())
    end = int(leaf.not_valid_after_utc.timestamp())
    return server, end, end - (end-start)//3


def make_app(hass, authority, files):
    @web.middleware
    async def guard(request, handler):
        peer = request.transport.get_extra_info("peername") if request.transport else None
        forwarded = any(k.lower().startswith(("forwarded", "x-forwarded-", "x-real-ip", "cf-", "via"))
                        for k in request.headers)
        if (request.host != authority or forwarded or not local(request) or not address_ok(request.remote)
                or not peer or request.remote != peer[0]):
            raise web.HTTPForbidden
        return await handler(request)

    async def asset(request):
        file = request.match_info["file"]
        if file not in files:
            raise web.HTTPNotFound
        path = Path(__file__).parent / "frontend" / file
        # Some launchers request the manifest outside the service worker.
        color = request.query.get("bar", "")
        if file == "app.webmanifest" and re.fullmatch(r"[a-fA-F0-9]{6}", color):
            manifest = json.loads(await asyncio.to_thread(path.read_text, encoding="utf-8"))
            manifest["theme_color"] = "#" + color
            return web.json_response(manifest, content_type="application/manifest+json",
                                     headers={"Cache-Control":"no-store", "X-Content-Type-Options":"nosniff"})
        response = web.FileResponse(path)
        response.headers.update({"Cache-Control": "no-cache", "Referrer-Policy": "no-referrer",
                                 "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY"})
        if file.endswith((".js", ".mjs")):
            response.content_type = "text/javascript"
        if file.endswith(".webmanifest"):
            response.content_type = "application/manifest+json"
        return response

    async def approve(request):
        # Only the workbench, via the guarded HTTPS listener. Never an HA or relay route.
        if ("Origin" in request.headers or request.content_type!="application/json" or
                request.headers.get("Sec-Fetch-Site") or request.query_string):
            raise web.HTTPForbidden
        rt=hass.data.get("noorhub",{}).get("runtime")
        if not rt or not rt.running or rt.closed:
            raise web.HTTPServiceUnavailable
        try:
            body=await request.json()
            if (not isinstance(body,dict) or set(body)!={"proof","code"}
                    or not re.fullmatch("[a-f0-9]{64}",body["proof"])
                    or not re.fullmatch("[0-9]{8}",body["code"])):
                raise PermissionError
            device=await rt.connect.factory_pair(body["proof"],body["code"])
        except (ValueError,TypeError,PermissionError,TimeoutError):
            raise web.HTTPForbidden from None
        return web.json_response({"paired":device},headers={"Cache-Control":"no-store"})

    app = web.Application(middlewares=[guard], client_max_size=8192)
    app[KEY_HASS] = hass
    app[HOME_LISTENER] = True
    app.router.add_get("/noorhub-static/{file:.*}", asset)
    app.router.add_get(AppInventory.url, AppInventory().get)
    app.router.add_get(LocalApp.url, LocalApp().get)
    if getattr(hass,"data",{}).get("noorhub_factory",{}).get("workshop"):
        app.router.add_post("/api/noorhub/app/workshop",approve)
    return app


async def lan_ip(hass):
    from homeassistant.components.network import async_get_source_ip
    ip = str(await async_get_source_ip(hass, target_ip="1.1.1.1"))
    return ip if address_ok(ip) else None


async def exchange(hass, ticket, payload):
    from homeassistant.helpers.aiohttp_client import async_get_clientsession
    async with asyncio.timeout(35):
        async with async_get_clientsession(hass).post(
            ENDPOINT, json=payload, headers={"Authorization": "Bearer " + ticket}, allow_redirects=False
        ) as r:
            if r.status not in (200, 202):
                raise ValueError("provision")
            return json.loads(await limited(r))


async def enroll_installation(hass, proof, token):
    """Only HA redeems a browser check. No HA or billing credentials leave the installation."""
    from homeassistant.helpers.aiohttp_client import async_get_clientsession
    async with asyncio.timeout(15):
        async with async_get_clientsession(hass).post(
            ENDPOINT+"/enroll",json={"token":token},headers={"Authorization":"Bearer "+proof},
            allow_redirects=False
        ) as response:
            if response.status==429:
                raise RegistrationLimit
            if response.status!=200:
                raise ValueError("unavailable")
            return json.loads(await limited(response))["ticket"]


class RegistrationLimit(Exception):
    """Retry later, keeping the existing installation untouched."""


async def limited(response):
    body = bytearray()
    async for chunk in response.content.iter_chunked(4096):
        body.extend(chunk)
        if len(body) > 32000:
            raise ValueError("response")
    return bytes(body)


class HomeApp:
    def __init__(self, hass, store):
        self.hass = hass
        self.store = store
        self.task = self.runner = self.active = self.bound = self.ticket = None
        self.phase = "off"
        self.ready = False
        self.end = self.renew = self.next_sync = 0
        self.state = {}
        self.wake = asyncio.Event()
        self.pending_registration = None

    def begin_registration(self,connection):
        if self.phase!="off" or self.ticket:
            raise PermissionError
        proof=secrets.token_hex(32)
        self.pending_registration=(connection,time.monotonic()+300,proof)
        def forget():
            if self.pending_registration and self.pending_registration[2]==proof:
                self.pending_registration=None
        asyncio.get_running_loop().call_later(300,forget)
        return base64.urlsafe_b64encode(hashlib.sha256(proof.encode("ascii")).digest()).decode("ascii").rstrip("=")

    async def register(self,connection,token,permitted):
        request=self.pending_registration
        if (self.ticket or self.phase!="off" or not request or request[0] is not connection
                or request[1]<=time.monotonic() or not isinstance(token,str) or not 1<=len(token)<=2048
                or not permitted()):
            raise PermissionError
        self.pending_registration=None
        try:
            ticket=await enroll_installation(self.hass,request[2],token)
        except RegistrationLimit:
            return False
        if (not isinstance(ticket,str) or not TICKET.fullmatch(ticket) or self.ticket or self.phase!="off"
                or await self.hass.async_add_executor_job(read_ticket,self.hass.config.config_dir)
                or not permitted()):
            raise PermissionError
        host="nh-"+ticket[:32]+".lan.noorhubhome.com"
        # A private HA Store, never a public static file or browser setting.
        state={"host":host,"registration":ticket}
        await self.store.async_save(state)
        if not permitted():
            await self.store.async_save(self.state)
            raise PermissionError
        self.state,self.ticket,self.host=state,ticket,host
        self.launch()
        return True

    def status(self):
        view = {"state": self.phase}
        if self.ready and self.runner and self.end > time.time():
            view["url"] = f"https://{self.host}:{PORT}/noorhub-static/app.html"
        return view

    async def start(self):
        try:
            self.ticket = await self.hass.async_add_executor_job(read_ticket, self.hass.config.config_dir)
            data = await self.store.async_load() or {}
            if "registration" in data:
                stored=data["registration"]
                if (not TICKET.fullmatch(stored) or self.ticket and self.ticket!=stored
                        or data.get("host")!="nh-"+stored[:32]+".lan.noorhubhome.com"):
                    raise ValueError("registration")
                self.ticket=stored
            if not self.ticket:
                if data:
                    self.phase="configuration"
                return
            self.host = "nh-" + self.ticket[:32] + ".lan.noorhubhome.com"
            self.state = data if data.get("host") == self.host else {"host": self.host}
            self.next_sync = min(float(self.state.get("synced", 0)), time.time()) + 7 * DAY
            if self.state.get("paused") and not self.state.get("release"):
                self.phase = "paused"
                return
            self.launch()
        except Exception:
            # Optional provisioning must never prevent Home Assistant from starting.
            self.ticket = None
            self.phase = "configuration"

    def launch(self):
        self.phase = "release_pending" if self.state.get("release") else "preparing"
        self.wake.clear()
        if not self.task or self.task.done():
            self.task = asyncio.create_task(self.run(), name="NoorHub LAN")

    async def stop_listener(self):
        self.ready = False
        if self.runner:
            await self.runner.cleanup()
            self.runner = None
        self.bound = None

    async def close(self):
        self.pending_registration=None
        if self.task:
            self.task.cancel()
            with suppress(asyncio.CancelledError):
                await self.task
            self.task = None
        await self.stop_listener()

    async def control(self, action):
        if not self.ticket:
            raise ValueError
        if action == "lan_pause":
            await self.close()
            self.active = None
            self.state = {**self.registration_state(), "paused": True, "release": True}
            await self.store.async_save(self.state)
            self.launch()
        elif action == "lan_resume" and self.state.get("paused"):
            await self.close()
            self.state = self.registration_state()
            await self.store.async_save(self.state)
            self.active = None
            self.next_sync = 0
            self.launch()
        elif action == "lan_check":
            self.wake.set()

    def registration_state(self):
        return {k:self.state[k] for k in ("registration","host") if k in self.state} | {"host":self.host}

    async def run(self):
        failures = 0
        while True:
            try:
                if self.state.get("paused"):
                    result = await exchange(self.hass, self.ticket, {"action": "release"})
                    if result.get("released") is not True:
                        raise ValueError("release")
                    paused = {**self.registration_state(), "paused": True}
                    await self.store.async_save(paused)
                    self.state = paused
                    self.phase = "paused"
                    return
                delay = await self.tick()
                failures = 0
            except Exception:
                # A response, local path or exception may contain a private credential.
                failures += 1
                delay = min(3600, 30 * 2**min(7, failures-1))
                if self.state.get("paused"):
                    self.phase = "release_pending"
                else:
                    self.phase = "renewal" if self.ready and self.end > time.time() else "unavailable"
            with suppress(TimeoutError):
                await asyncio.wait_for(self.wake.wait(), timeout=delay)
            self.wake.clear()

    def choose(self, sock, server_name, context):
        if server_name != self.host or time.time() >= self.end:
            return ssl.ALERT_DESCRIPTION_UNRECOGNIZED_NAME
        sock.context = self.active
        return None

    async def listen(self, ip):
        if not self.active or time.time() >= self.end or self.bound == ip:
            return
        files = await self.hass.async_add_executor_job(inventory)
        app = make_app(self.hass, f"{self.host}:{PORT}", frozenset(files))
        runner = web.AppRunner(app, access_log=None, shutdown_timeout=2)
        await runner.setup()
        try:
            dispatch = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
            dispatch.sni_callback = self.choose
            await web.TCPSite(runner, ip, PORT, ssl_context=dispatch).start()
        except BaseException:
            await runner.cleanup()
            raise
        self.runner, self.bound = runner, ip

    async def tick(self):
        now = time.time()
        ip = await lan_ip(self.hass)
        if self.bound and (ip != self.bound or now >= self.end):
            await self.stop_listener()
        if not ip:
            self.phase = "network"
            return 60
        if not self.active and self.state.get("current"):
            try:
                self.active, self.end, self.renew = await self.hass.async_add_executor_job(
                    tls_context, self.host, self.state["current"])
            except (ValueError, KeyError, IndexError, TypeError, ssl.SSLError, x509.ExtensionNotFound):
                self.state.pop("current", None)
        await self.listen(ip)
        need = not self.active or now >= self.renew
        if need or self.state.get("ip") != ip or now >= self.next_sync:
            packet = {"action": "sync", "ip": ip}
            if need:
                if not self.state.get("pending"):
                    self.state["pending"] = await self.hass.async_add_executor_job(new_request, self.host)
                    await self.store.async_save(self.state)
                packet["csr"] = self.state["pending"]["csr"]
            response = await exchange(self.hass, self.ticket, packet)
            if "retry" in response:
                self.phase = "renewal" if self.ready and self.end > now else "preparing"
                return min(21600, max(5, int(response["retry"])))
            if response.get("host") != self.host:
                raise ValueError("hostname")
            updated = {**self.state, "ip": ip, "synced": now}
            if need:
                pair = {"key": self.state["pending"]["key"], "chain": response["chain"]}
                tested = await self.hass.async_add_executor_job(tls_context, self.host, pair)
                updated["current"] = pair
                updated.pop("pending", None)
            await self.store.async_save(updated)
            self.state = updated
            if need:
                self.active, self.end, self.renew = tested
            self.next_sync = now + 7 * DAY
            await self.listen(ip)
        if not self.ready:
            self.phase = "dns"
            try:
                async with asyncio.timeout(6):
                    records = await asyncio.get_running_loop().getaddrinfo(
                        self.host, PORT, family=socket.AF_INET, type=socket.SOCK_STREAM)
                if {row[4][0] for row in records} != {ip}:
                    return 60
            except (OSError, TimeoutError):
                return 60
            self.ready = True
        self.phase = "ready"
        return 90
