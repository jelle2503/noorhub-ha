"""Owner-initiated Mollie checkout and background renewal, with legacy store pairing."""
import asyncio
import hashlib
import re
import secrets
import time
from urllib.parse import urlsplit

from .licensing import ISSUER, entitlement, verify_token

SERVICE = "https://api.noorhubhome.com/license/sync"
PRICES = {"plus": {"month": 499, "year": 4990}, "family": {"month": 899, "year": 8990}}
STATES = {"idle", "pending", "waiting", "active", "inactive", "expired", "conflict"}


async def fetch_period(hass, link, installation, action="sync", details=None):
    from aiohttp import ClientError
    from homeassistant.helpers.aiohttp_client import async_get_clientsession

    try:
        billing = link.get("provider") == "mollie"
        endpoint = SERVICE.rsplit("/license/", 1)[0] + "/billing/" + action if billing else SERVICE
        async with asyncio.timeout(25 if billing else 10):
            async with async_get_clientsession(hass).post(
                endpoint,
                headers={"Authorization": "Bearer " + link["secret"]},
                json={"installation": installation, **((details or {}) if billing else {"created": link["created"]})},
                allow_redirects=False,
            ) as response:
                if billing and action == "prepare" and response.status in (400, 404, 409, 429):
                    return {"state": "unavailable"}
                if response.status == 200:
                    result = await response.json()
                    if isinstance(result, dict) and isinstance(result.get("state"), str) and result["state"] in STATES:
                        return result
    except (TimeoutError, ClientError, ValueError):
        pass
    return None


class LicenseSync:
    """Never expose the polling credential to the dashboard or Shopify."""

    def __init__(self, runtime):
        self.rt = runtime
        self.link = None
        self.busy = False
        self.offline = False
        self.due = 0

    @property
    def available(self):
        return ISSUER == "noorhub" and bool(self.rt.public_key)

    def restore(self, link):
        if (self.available and isinstance(link, dict) and type(link.get("created")) is int
                and isinstance(link.get("secret"), str) and re.fullmatch("[0-9a-f]{64}", link["secret"])
                and isinstance(link.get("state"), str) and link["state"] in STATES):
            self.link = link

    def view(self):
        if not self.available:
            return None
        if not self.link:
            return {"state": "off"}
        link = self.link
        info = {"state": link["state"], "offline": self.offline}
        if link.get("provider") == "mollie":
            return {**info, **{k: link[k] for k in ("provider", "tier", "term", "renewing", "cancelled", "review", "closed",
                                                      "trial", "trialEnd", "trialUsed", "paymentFailed", "half", "lifetime") if k in link}}
        if link["state"] == "pending" and time.time() <= link["created"] + 1800:
            message = f"noorhub-v1|{link['created']}|{self.rt.installation_id}|{link['secret']}"
            info["challenge"] = str(link["created"]) + "-" + hashlib.sha256(message.encode()).hexdigest()
        return info

    async def configure(self, enabled):
        async with self.rt.lock:
            if not self.available or self.rt.closed:
                raise ValueError("Noormarket is niet beschikbaar")
            if (self.link or {}).get("provider") == "mollie":
                raise ValueError("Beheer het abonnement in NoorHub")
            old = self.link
            self.link = ({"secret": secrets.token_hex(32), "created": int(time.time()), "state": "pending"}
                         if enabled else None)
            try:
                await self.rt.save()
            except Exception:
                self.link = old
                raise
            self.offline = False
            self.due = 0

    async def billing(self, value):
        """Persist the private credential before creating a checkout. Only return the URL on demand."""
        rt = self.rt
        if not isinstance(value, dict) or self.busy or not self.available or rt.closed:
            raise ValueError("Betalingen zijn nu niet beschikbaar")
        action = value.get("op")
        if action not in ("prepare", "cancel"):
            raise ValueError("Onbekende betaalactie")
        details = {}
        if action == "prepare":
            tier, term = value.get("tier"), value.get("term")
            lifetime = tier == "family" and term == "life"
            if not lifetime and (tier not in ("plus", "family") or term not in ("month", "year")):
                raise ValueError("Onbekend abonnement")
            trial = str(value.get("consent", "")).startswith("trial-v1:")
            half = term == "year" and str(value.get("consent", "")).startswith("half-v1:")
            if lifetime:
                consent = "early-life-v1:family"
            elif half:
                cents = PRICES[tier][term]
                consent = f"half-v1:{tier}:year:{cents//2}:{cents}"
            else:
                consent = (f"trial-v1:{tier}:{term}:1:" if trial else f"renew-v1:{tier}:{term}:") + str(PRICES[tier][term])
            if value.get("consent") != consent:
                raise ValueError("Bevestig eerst de prijs en verlenging")
            details = dict(tier=tier, term=term, consent=consent)
            voucher = value.get("voucher")
            if voucher is not None:
                if not (half or lifetime) or not isinstance(voucher,str) or not re.fullmatch(r"NH-[A-Z0-9-]{18,42}", voucher):
                    raise ValueError("Controleer de actiecode")
                details["voucher"] = voucher
            if (lifetime or half) and not voucher and not (half and (self.link or {}).get("half") and self.link["state"] == "waiting"):
                raise ValueError("Vul je actiecode in")
            contact = value.get("contact")
            if contact is not None:
                if (not isinstance(contact, dict) or not isinstance(contact.get("email"), str)
                        or len(contact["email"]) > 254 or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", contact["email"])
                        or contact.get("language") not in ("nl", "en", "ar", "fr", "de", "tr", "es", "id", "ur")
                        or type(contact.get("comeBack")) is not bool):
                    raise ValueError("Controleer het e-mailadres")
                # Pass to the licence service once. Never expose the contact to other profiles or store it on the HP.
                details["contact"] = {key: contact[key] for key in ("email", "language", "comeBack")}
        self.busy = True
        try:
            async with rt.lock:
                old = self.link
                if rt.closed or (old and old.get("provider") != "mollie") or (not old and action == "cancel"):
                    raise ValueError("Controleer je bestaande abonnement")
                if action == "cancel" and old.get("lifetime"):
                    raise ValueError("Er is geen incasso")
                if action == "prepare":
                    if trial and (old or {}).get("trialUsed"):
                        raise ValueError("Proefmaand al gebruikt")
                    if trial and not contact and not (old and old.get("trial") and old.get("state") == "waiting"):
                        raise ValueError("Controleer het e-mailadres")
                    if entitlement(rt.license_claims)["status"] == "active":
                        raise ValueError("Er is al een actief abonnement")
                    if old and not old.get("closed") and old["state"] != "idle" and (
                            old["tier"] != tier or old["term"] != term or bool(old.get("trial")) != trial or bool(old.get("half")) != half):
                        raise ValueError("Rond de bestaande betaling af")
                    self.link = dict(secret=old["secret"] if old else secrets.token_hex(32),
                                     created=int(time.time()), state="waiting", provider="mollie",
                                     tier=tier, term=term, trial=trial, half=half, lifetime=lifetime, trialUsed=bool((old or {}).get("trialUsed")))
                    try:
                        await rt.save()
                    except Exception:
                        self.link = old
                        raise
                link = self.link
            result = await fetch_period(rt.hass, link, rt.installation_id, action, details)
            async with rt.lock:
                if result and result.get("state") == "unavailable" and not rt.closed and self.link is link:
                    self.link = old
                    try:
                        await rt.save()
                    except Exception:
                        self.link = link
                        raise
                    raise ValueError("Controleer of de licentieverkoop beschikbaar is")
                if not result or rt.closed or self.link is not link:
                    self._retry()
                    raise ValueError("Geen bevestiging ontvangen. Controleer de status in NoorHub.")
                await self._apply(link, result)
                self.offline = False
                self.due = 0
            url = result.get("url")
            if url is not None:
                if (action != "prepare" or result["state"] != "waiting" or not isinstance(url, str)
                        or lifetime or bool(result.get("half")) != half or bool(result.get("trial")) != trial):
                    raise ValueError("Geen geldige betaallink")
                parsed = urlsplit(url)
                if parsed.scheme != "https" or parsed.netloc not in ("www.mollie.com", "checkout.mollie.com", "mollie.com"):
                    raise ValueError("Geen geldige betaallink")
            return url
        finally:
            self.busy = False

    async def refresh(self, *_, manual=False):
        link = self.link
        rt = self.rt
        if not link or self.busy or rt.closed or not self.available or link["state"] in ("expired", "conflict"):
            return
        if not manual and link.get("closed"):
            return
        if not manual and time.monotonic() < self.due:
            return
        self.busy = True
        try:
            result = await fetch_period(rt.hass, link, rt.installation_id)
            async with rt.lock:
                # A removal, new pairing or manual code wins over an in-flight reply.
                if rt.closed or self.link is not link:
                    return
                if not result:
                    self._retry()
                    return
                try:
                    await self._apply(link, result)
                except (ValueError, TypeError, KeyError, OSError):
                    self._retry()
                    return
                self.offline = False
                if not self.link:
                    return
                expires = (rt.license_claims or {}).get("exp", 0)
                state = self.link["state"]
                if state == "active":
                    delay = 30 if expires - time.time() < 600 else min(300 if link.get("provider") == "mollie" else 3600, expires - time.time() - 540)
                elif state == "pending" or (state == "waiting" and time.time()-link["created"] < 3600):
                    delay = 30
                elif state == "inactive" and 0 <= time.time()-self.link.get("inactive_since", 0) <= 1800:
                    delay = 30
                else:
                    delay = 300 if state == "waiting" else 3600
                self.due = time.monotonic() + delay - 1
        finally:
            self.busy = False

    def _retry(self):
        self.offline = True
        self.due = time.monotonic() + 59

    async def _apply(self, link, result):
        rt = self.rt
        state = result["state"]
        new = {**link, "state": state}
        mollie = link.get("provider") == "mollie"
        if mollie:
            if state == "idle" and link["state"] == "active":
                raise ValueError("Betaling niet gevonden")
            if state not in ("active", "waiting", "inactive", "idle"):
                raise ValueError("Ongeldige betaalstatus")
            if state in ("active", "waiting") and (result.get("tier") != link["tier"] or result.get("term") != link["term"]):
                raise ValueError("Verkeerd abonnement")
            if state == "idle":
                self.link = None
                try:
                    await rt.save()
                except Exception:
                    self.link = link
                    raise
                return
            if state in ("active", "waiting") and (
                bool(result.get("half")) != bool(link.get("half")) or
                bool(result.get("lifetime")) != bool(link.get("lifetime")) or
                (link.get("lifetime") and (state != "active" or result.get("renewing") or result.get("url")))
            ):
                raise ValueError("Controleer de actiecode en betaalstatus")
            if state == "waiting" and bool(result.get("trial")) != bool(link.get("trial")):
                raise ValueError("Controleer de proefperiode")
            new["trialUsed"] = link.get("trialUsed") is True or result.get("trialUsed") is True
            new.pop("trialEnd", None)
            if result.get("trial") and result.get("trialEnd"):
                from datetime import date
                new["trialEnd"] = date.fromisoformat(str(result["trialEnd"])).isoformat()
            for key in ("renewing", "cancelled", "review", "closed", "trial", "paymentFailed"):
                new[key] = result.get(key) is True
        if state == "active":
            token = result["token"]
            claims = verify_token(token, rt.public_key, rt.installation_id)
            reference = r"early:[a-f0-9-]{36}" if link.get("lifetime") else r"mollie:tr_[a-zA-Z0-9]+"
            if mollie and (claims["plan"] != link["tier"] or not re.fullmatch(reference, str(claims.get("order_id")))):
                raise ValueError("Verkeerde betaalreferentie")
            if entitlement(claims)["status"] != "active":
                raise ValueError("Licentie is verlopen")
            current = rt.license_claims or {}
            if any(current.get(k) != claims.get(k) for k in ("exp", "plan", "order_id")):
                await rt.apply_license_locked(token, new)
                return
        elif state == "inactive" and link["state"] == "active":
            new["inactive_since"] = int(time.time())
            await rt.apply_license_locked(None, new)
            return
        if new != link:
            self.link = new
            try:
                await rt.save()
            except Exception:
                self.link = link
                raise
