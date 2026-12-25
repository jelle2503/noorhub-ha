"""Forward a signed-in user's support conversation without sending their HA identity."""
import asyncio
import hashlib
import hmac
import secrets

from aiohttp import ClientError, ClientTimeout
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.storage import Store

from .const import VERSION

ENDPOINT = "https://noorhubhome.com/api/feedback"
FIELDS = {
    "list": {"page"}, "get": {"id"}, "create": {"nonce", "category", "module", "title", "body"},
    "reply": {"id", "nonce", "body"}, "unread": set(), "seen": {"id", "count"},
    "notice": {"id"}, "notice_seen": {"id"},
}

class Feedback:
    def __init__(self, hass, entry_id):
        self.hass = hass
        self.store = Store(hass, 1, f"noorhub.feedback.{entry_id}")
        self.lock = asyncio.Lock()
        self.seed = None
        self.loaded = False

    async def account_token(self, user_id, *, create=True):
        async with self.lock:
            if not self.loaded:
                saved = await self.store.async_load()
                self.seed = bytes.fromhex(saved) if saved else None
                self.loaded = True
            if self.seed is None:
                # Don't create a permanent account identity for a passive inbox check.
                if not create:
                    return None
                saved = secrets.token_hex(32)
                await self.store.async_save(saved)
                self.seed = bytes.fromhex(saved)
        return hmac.new(self.seed, user_id.encode(), hashlib.sha256).hexdigest()

    async def request(self, user, op, data):
        if op not in FIELDS or set(data)-FIELDS[op]:
            raise ValueError("invalid")
        token = await self.account_token(user.id, create=op!="unread")
        if token is None:
            token = secrets.token_hex(32)  # Only public announcements can match.
        payload = {**data, "op":op}
        if op=="create":
            payload["version"] = VERSION.partition("b")[0]
        return await self.send(token, payload)

    async def send(self, token, payload, timeout=15):
        headers = {"Authorization":"Bearer "+token}
        if payload.get("op") == "remote_sync":
            headers["X-NoorHub-Live"] = "1"
        try:
            async with async_get_clientsession(self.hass).post(
                ENDPOINT, json=payload, headers=headers,
                timeout=ClientTimeout(total=timeout), allow_redirects=False,
            ) as response:
                if response.status not in (200, 201):
                    raise ValueError({400:"invalid",403:"access",404:"missing",409:"closed",429:"rate"}.get(response.status,"unavailable"))
                return await response.json()
        except (ClientError, TimeoutError) as exc:
            raise ValueError("unavailable") from exc
