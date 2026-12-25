"""Per-profile Tailscale device shares. Never invite someone to the entire tailnet."""
import asyncio
import re
import secrets
from time import monotonic

API = "https://api.tailscale.com/api/v2"
INVITE = re.compile(r"https://(?:login|console)\.tailscale\.com/admin/invite/[a-zA-Z0-9._~-]{6,512}")
KEY = re.compile(r"tskey-api-[A-Za-z0-9_-]{12,256}")
LOGIN = re.compile(r"[^@\s<>]{1,120}@[^@\s<>]{1,130}")
IDENTIFIER = re.compile(r"[A-Za-z0-9_-]{1,100}")


class ShareError(Exception):
    def __init__(self, code="unavailable"):
        self.code = code
        super().__init__(code)


def identifier(value):
    if type(value) not in (str, int) or not IDENTIFIER.fullmatch(str(value)):
        raise ShareError()
    return str(value)


class Tailscale:
    """Short-lived client, fixed origin, no redirects and no retry of writes."""
    def __init__(self, hass, key):
        if not isinstance(key, str) or not KEY.fullmatch(key):
            raise ShareError("keyError")
        self.hass = hass
        self.key = key

    async def request(self, method, path, body=None):
        from aiohttp import ClientTimeout
        from homeassistant.helpers.aiohttp_client import async_get_clientsession

        async with async_get_clientsession(self.hass).request(
            method, API + path, json=body, allow_redirects=False, timeout=ClientTimeout(total=10),
            headers={"Authorization": "Bearer " + self.key, "Accept": "application/json"},
        ) as response:
            if response.status in (401, 403):
                raise ShareError("keyError")
            if response.status not in (200, 201, 204) or (method == "GET" and response.status != 200):
                raise ShareError()
            if method == "DELETE" or response.status == 204:
                return None
            return await response.json()

    async def machine(self, address):
        data = await self.request("GET", "/tailnet/-/devices")
        matches = [d for d in data["devices"] if address in d.get("addresses", [])
                   and not d.get("isExternal") and d.get("authorized") is True]
        if len(matches) != 1:
            raise ShareError("machineError")
        device = matches[0]
        return identifier(device["id"]), str(device.get("name") or device.get("hostname") or address)

    async def invites(self, device):
        data = await self.request("GET", f"/device/{identifier(device)}/device-invites")
        if data is None:  # Tailscale also returns JSON null for an empty list.
            return {}
        if not isinstance(data, list):
            raise ShareError()
        result = {}
        for item in data:
            invite = identifier(item["id"])
            if invite in result or identifier(item["deviceId"]) != device:
                raise ShareError()
            result[invite] = item
        return result

    async def create(self, device):
        result = await self.request("POST", f"/device/{identifier(device)}/device-invites",
                                    [{"multiUse": False, "allowExitNode": False}])
        if not isinstance(result, list) or len(result) != 1:
            raise ShareError()
        return result[0]

    async def delete(self, invite):
        await self.request("DELETE", "/device-invites/" + identifier(invite))


class FamilyAccess:
    """Store only the bindings needed to find and revoke our own shares after restart."""
    def __init__(self, rt, store):
        self.rt = rt
        self.store = store
        self.lock = asyncio.Lock()

    async def ticket(self, connection, access, permitted):
        """One short-lived HTTP request, tied to the unlocked admin websocket."""
        if self.rt.remote_support.owner or not permitted():
            raise PermissionError
        records = await self.store.async_load() or {}
        if not permitted() or self.rt.remote_support.owner:
            raise PermissionError
        state = access.session(self.rt, connection)
        if not state.get("grant") or state["grant"][0] != "self":
            raise PermissionError
        code = secrets.token_urlsafe(24)
        state["family_ticket"] = (code, monotonic() + 20, permitted, access)
        account = connection.user.id
        return {"ticket": code, "tracked": {
            member: row["name"] for key, row in records.items()
            for owner, _, member in [key.partition("/")] if owner == account
        }}

    def consume(self, account, code):
        if not isinstance(code, str) or not code.isascii():
            raise PermissionError
        for state in self.rt.profile_sessions.values():
            ticket = state.get("family_ticket")
            if (ticket and state["connection"].user.id == account
                    and secrets.compare_digest(ticket[0], code)):
                del state["family_ticket"]
                if monotonic() >= ticket[1]:
                    raise PermissionError
                return state, ticket[2], ticket[3]
        raise PermissionError

    async def execute(self, account, payload):
        if not isinstance(payload, dict):
            raise PermissionError
        state, permitted, access = self.consume(account, payload.get("ticket"))
        rt = self.rt
        action, member = payload.get("action"), payload.get("member")
        if action not in ("check", "invite", "show", "revoke") or not isinstance(member, str):
            raise PermissionError
        if member == "self" or not IDENTIFIER.fullmatch(member):
            raise PermissionError
        client = Tailscale(rt.hass, payload.get("key"))
        ref = account + "/" + member

        def authorize():
            if (rt.profile_sessions.get(id(state["connection"])) is not state
                    or not permitted() or not state.get("grant") or state["grant"][0] != "self"
                    or rt.remote_support.owner):
                raise PermissionError

        async def linked(uid):
            if not uid:
                return False
            user = await rt.hass.auth.async_get_user(uid)
            return bool(user and access.linked_profile(rt, user) == (account, member))

        async with self.lock:
            authorize()
            records = await self.store.async_load() or {}
            record = records.get(ref)
            family = rt.families.get(account, {})
            uid = family.get("ha_users", {}).get(member)
            if action != "check" and payload.get("revision") != (record["invite"] if record else ""):
                raise ShareError("changed")
            if record:
                # The original ID remains revocable when the app is off, the HA login
                # is suspended, the TUN address changes or the profile disappears.
                device, invite = record["device"], record["invite"]
                items = await client.invites(device)
                authorize()
                if invite not in items:
                    await self._forget(records, ref)
                    result = {"state": "gone"}
                elif action == "revoke":
                    await self._revoke(client, device, invite, authorize)
                    await self._forget(records, ref)
                    result = {"state": "revoked"}
                elif action in ("check", "show"):
                    item = items[invite]
                    ok = uid == record["uid"] and await linked(uid)
                    actual = (item.get("acceptedBy") or {}).get("loginName") or ""
                    accepted = item.get("accepted") is True
                    safe = (ok and not item.get("multiUse") and not item.get("allowExitNode")
                            and (not accepted or actual.casefold() == record["login"].casefold()))
                    result = {"state": ("accepted" if accepted else "waiting") if safe else "review",
                              "revision": invite, "host": record["host"], "login": record["login"],
                              "actual": actual, "sameDevice": False}
                    if safe and rt.remote.state == "connected" and rt.remote.address == record["address"]:
                        try:
                            current, _ = await client.machine(rt.remote.address)
                        except (ShareError, OSError, TimeoutError):
                            # The share must still be revocable if device discovery fails.
                            current = None
                        result["sameDevice"] = current == device
                    if not await linked(record["uid"]):
                        result.update(state="review", sameDevice=False)
                    if action == "show" and result["sameDevice"] and result["state"] == "waiting":
                        result["url"] = self._link(item)
                else:
                    raise ShareError("changed")
            elif action in ("check", "invite"):
                if not await linked(uid):
                    raise ShareError("accountError")
                status = await rt.remote.inspect()
                if status.get("state") != "connected":
                    raise ShareError("machineError")
                address = rt.remote.address
                device, host = await client.machine(address)
                result = {"state": "ready", "host": host, "address": address, "revision": "",
                          "device": device, "uid": uid, "port": rt.hass.config.api.port}
                if action == "invite":
                    login = payload.get("login")
                    if (payload.get("confirmed") is not True or not isinstance(login, str)
                            or not LOGIN.fullmatch(login) or payload.get("device") != device
                            or payload.get("uid") != uid or payload.get("port") != result["port"]):
                        raise ShareError("changed")
                    items = await client.invites(device)
                    if any((row.get("acceptedBy") or {}).get("loginName", "").casefold() == login.casefold()
                           for row in items.values()) or any(
                            row["device"] == device and row["login"].casefold() == login.casefold()
                            for row in records.values()):
                        raise ShareError("duplicate")
                    async with rt.remote.lock:
                        if rt.remote.address != address or not await linked(uid):
                            raise ShareError("changed")
                        authorize()
                        item = await client.create(device)
                        invite = identifier(item["id"])
                        if invite in items or identifier(item["deviceId"]) != device:
                            raise ShareError()
                        try:
                            url = self._link(item)
                            if item.get("accepted") or not await linked(uid):
                                raise ShareError("changed")
                            authorize()
                            row = {"device": device, "invite": invite, "uid": uid, "login": login,
                                   "name": family["members"][member], "host": host, "address": address}
                            await self.store.async_save({**records, ref: row})
                        except Exception:
                            # No link has been disclosed. Remove the new invite if it
                            # cannot be safely bound to this profile.
                            await client.delete(invite)
                            raise
                        result = {"state": "waiting", "host": host, "login": login,
                                  "revision": invite, "sameDevice": True, "url": url}
            else:
                raise ShareError("changed")
            authorize()
            return result

    @staticmethod
    def _link(item):
        url = item.get("inviteUrl") or ""
        if item.get("multiUse") or item.get("allowExitNode") or not INVITE.fullmatch(url):
            raise ShareError()
        return url

    async def _forget(self, records, ref):
        await self.store.async_save({key: value for key, value in records.items() if key != ref})

    @staticmethod
    async def _revoke(client, device, invite, authorize):
        authorize()
        await client.delete(invite)
        # Keep the binding on failure. Only the server's new list can confirm it.
        if invite in await client.invites(device):
            raise ShareError("unconfirmed")
