"""Opt-in dashboard use, independent from licences and support accounts."""
import asyncio
import secrets
import time

from homeassistant.helpers.storage import Store


class Usage:
    def __init__(self, hass, entry, relay):
        self.store = Store(hass, 1, f"noorhub.usage.{entry.entry_id}")
        self.created = getattr(entry, "created_at", None)
        self.relay = relay
        self.lock = asyncio.Lock()
        self.data = {}
        self.retry_after = 0

    @property
    def enabled(self):
        return bool(self.data.get("key") and not self.data.get("forget"))

    async def load(self):
        self.data = await self.store.async_load() or {}

    async def update(self, enabled=None):
        """One successful activity signal per 24 hours, only after an explicit opt-in."""
        async with self.lock:
            if enabled is False and self.enabled:
                # Stop activity immediately, even when the network is down.
                self.data["forget"] = True
                await self.store.async_save(self.data)
                self.retry_after = 0
            if self.data.get("forget"):
                if time.time() < self.retry_after and enabled is None:
                    return
                self.retry_after = time.time() + 900
                await self.relay.send(self.data["key"], {"op":"usage","event":"forget"}, timeout=5)
                await self.store.async_remove()
                self.data = {}
            if enabled is True and not self.enabled:
                self.data = {"key":secrets.token_hex(32)}
                await self.store.async_save(self.data)
                self.retry_after = 0
            now = time.time()
            if not self.enabled or now < max(self.retry_after,self.data.get("last",0)+86400):
                return
            self.retry_after = now + 900
            await self.relay.send(self.data["key"], {"op":"usage","event":"active"}, timeout=5)
            self.data["last"] = now
            await self.store.async_save(self.data)

    async def remove(self):
        """Home Assistant calls this for explicit removal, not for restart or reload."""
        async with self.lock:
            await self.load()
            if not self.data.get("key"):
                return
            event = {"op":"usage","event":"forget"}
            if self.enabled:
                event.update(event="removed",early=bool(self.created and 0 <= time.time()-self.created.timestamp() < 86400))
            try:
                await self.relay.send(self.data["key"],event,timeout=4)
            except ValueError:
                pass  # Removal must also work offline.
            await self.store.async_remove()
