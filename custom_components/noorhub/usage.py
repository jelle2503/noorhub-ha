"""Optional dashboard use. Only the activity signal includes the installation ID."""
import asyncio
import secrets
import time
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from homeassistant.helpers.storage import Store

_AMSTERDAM = ZoneInfo("Europe/Amsterdam")


def _day():
    return datetime.now(_AMSTERDAM).date()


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

    @property
    def modules_enabled(self):
        return self.enabled and not self.data.get("modules_off", False)

    @property
    def all_profiles_choice(self):
        # Older installations have no scope preference. Never override an explicit opt-out.
        return self.data.get("all_profiles", True) is True

    @property
    def all_profiles(self):
        return self.modules_enabled and self.all_profiles_choice

    async def record_modules(self, available, hit=None, *, household=False):
        """One local bit per available/used module per day. No content or event times."""
        async with self.lock:
            if household and not self.all_profiles:
                return False
            if not self.modules_enabled or not available or hit is not None and hit not in available:
                return
            today = _day().isoformat()
            days = self.data.setdefault("module_days", {})
            row = days.setdefault(today, {"eligible": [], "hits": [], "key": secrets.token_hex(32)})
            eligible = sorted(set(available).union(row["eligible"]))
            if eligible == row["eligible"] and (hit is None or hit in row["hits"]):
                return
            row["eligible"] = eligible
            if hit is not None and hit not in row["hits"]:
                row["hits"].append(hit)
            await self.store.async_save(self.data)

    async def flush_modules(self, *_):
        """Only completed days, with an independent one-day retry key. Never send live events."""
        async with self.lock:
            if not self.modules_enabled:
                return
            today = _day()
            days = self.data.get("module_days", {})
            for day in sorted(list(days)):
                if day >= today.isoformat():
                    continue
                row = days[day]
                if day >= (today - timedelta(days=3)).isoformat():
                    try:
                        await self.relay.send(row["key"], {
                            "op": "module_day", "day": day,
                            "eligible": row["eligible"], "hits": sorted(row["hits"]),
                        }, timeout=5)
                    except ValueError:
                        continue
                del days[day]
                await self.store.async_save(self.data)

    async def load(self):
        self.data = await self.store.async_load() or {}

    async def retry_forget(self, *_):
        """Retry only an outstanding erasure, even if nobody opens the panel."""
        if not self.data.get("forget"):
            return
        try:
            await self.update(erase_only=True)
        except ValueError:
            # Offline. The persisted request and normal retry delay survive reloads.
            pass

    async def update(self, enabled=None, *, erase_only=False, modules=None, all_profiles=None, installation_id=None):
        """One successful activity signal per 24 hours, only after the sharing setting was saved."""
        async with self.lock:
            if erase_only and not self.data.get("forget"):
                return
            if enabled is False and self.enabled:
                # Stop activity immediately, even when the network is down.
                self.data.pop("module_days", None)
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
                self.data = {"key":secrets.token_hex(32), "modules_off":modules is False}
                if modules is not False and all_profiles is not None:
                    self.data["all_profiles"] = all_profiles
                await self.store.async_save(self.data)
                self.retry_after = 0
            if self.enabled and (modules is not None or all_profiles is not None):
                was_shared = self.all_profiles
                if modules is None:
                    modules = self.modules_enabled
                self.data["modules_off"] = not modules
                if modules and all_profiles is not None:
                    self.data["all_profiles"] = all_profiles
                # Combined daily totals cannot be split back into individual profiles.
                if not modules or (was_shared and not self.all_profiles):
                    self.data.pop("module_days", None)
                await self.store.async_save(self.data)
            now = time.time()
            if not self.enabled or now < max(self.retry_after,self.data.get("last",0)+86400):
                return
            self.retry_after = now + 900
            # The random usage key still owns the record and authorizes erasure.
            # Keep the ID out of removal, opt-out and daily module messages.
            signal = {"op":"usage","event":"active"}
            if installation_id:
                signal["installation_id"] = installation_id
            await self.relay.send(self.data["key"], signal, timeout=5)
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
