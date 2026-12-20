"""Read local Manager status asynchronously via the runtime executor; no network calls."""
import json
import platform
import shutil
import time
from pathlib import Path
from .const import VERSION

STATUS_MAX_AGE = 7 * 3600

def collect_system(config_dir):
    root = Path(config_dir)
    arch = {"aarch64": "aarch64", "x86_64": "amd64"}.get(platform.machine(), platform.machine())
    result = {"hardware": {"arch": arch, "machine": "unknown", "free_storage_mb": None},
              "status": "marketplace", "installed_version": VERSION,
              "latest_version": None, "channel": None}
    try:
        result["hardware"]["free_storage_mb"] = shutil.disk_usage(root).free // (1024 * 1024)
    except (OSError, ValueError, TypeError, AttributeError):
        result["status"] = "marketplace"
        result["latest_version"] = None
    return result

RELEASE_NOTES = {'en': ['**TV screen time** — Enter your PIN and switch on the TV within two minutes. During viewing, a missing TV status for less than 15 seconds no longer ends the session. The timer keeps running.', '**Control Center** — Administrators can check Recent actions to see why viewing stopped. Family Focus and daily limits still apply.', '**Prayer times** — Sunrise is recognised in Islamic Prayer Times. The last third of the night uses the latest Maghrib time.', '**Plus and Family** — When a trial is available, choose the trial or start directly at the regular rate. Confirm the price again after switching. You can recheck a closed payment under review.', '**Upgrading from 0.8.7 or earlier** — Check custom dashboards and automations that use the ten retired sensors or the old NoorHub Core update entity. These were removed in 0.8.9.'], 'nl': ['**TV-schermtijd** — Zet de tv binnen twee minuten na het invoeren van de code aan. Valt de status van de tv tijdens het kijken korter dan 15 seconden weg, dan blijft de sessie actief en loopt de teller door.', '**Control Center** — Bij Laatste acties ziet de beheerder waarom het kijken stopte. Family Focus en de daglimiet blijven gelden.', '**Gebedstijden** — NoorHub herkent zonsopkomst in Islamic Prayer Times. Het laatste derde van de nacht gebruikt de meest recente Maghrib-tijd.', '**Plus en Family** — Als de proefmaand beschikbaar is, kun je ook direct tegen het gewone tarief starten. Bevestig na een wissel opnieuw de prijs. Je kunt de status van een afgesloten betaling in controle opnieuw opvragen.', '**Overstappen vanaf 0.8.7 of ouder** — Controleer eigen dashboards en automatiseringen die de tien oude sensoren of de update-entiteit NoorHub Core gebruiken. Deze zijn in 0.8.9 verwijderd.']}

# Included in system.py by build.py. The Marketplace owns discovery and installation.
import re

MARKETPLACE_REPOSITORY = "1494386174"
MARKETPLACE_URL = "https://github.com/jelle2503/noorhub-ha/releases/tag/"


def _version_key(value):
    """NoorHub publishes X.Y.Z and X.Y.ZbN. A final release follows its betas."""
    match = re.fullmatch(r"(\d{1,8})\.(\d{1,8})\.(\d{1,8})(?:b([1-9]\d{0,7}))?", value or "", re.ASCII) if isinstance(value, str) else None
    if not match:
        return None
    major, minor, patch, beta = match.groups()
    return int(major), int(minor), int(patch), beta is None, int(beta or 0)


class MarketplaceUpdates:
    def __init__(self, hass, data):
        self.hass = hass
        self.busy = False
        self.restart_requested = False
        self.staged = None
        # The integration store survives a package replacement. A clean install
        # has no prior version to announce. Keep the per-profile read receipts.
        updated = bool(data) if data.get("marketplace_release") != VERSION else bool(data.get("marketplace_upgraded"))
        self.news = {"version": VERSION, "updated": updated, "notes": RELEASE_NOTES,
                     "channel": "beta" if "b" in VERSION else "stable"}

    def status(self):
        from homeassistant.helpers import entity_registry as registry
        reg = registry.async_get(self.hass)
        entity_id = reg.async_get_entity_id("update", "marketplace", MARKETPLACE_REPOSITORY)
        state = self.hass.states.get(entity_id) if entity_id else None
        result = {"running_version": VERSION, "status": "marketplace"}
        if state is None or state.state not in ("on", "off"):
            return result
        attrs = state.attributes
        installed, latest = attrs.get("installed_version"), attrs.get("latest_version")
        current_key, installed_key, latest_key = map(_version_key, (VERSION, installed, latest))
        if not current_key or not installed_key or not latest_key or attrs.get("release_url") != MARKETPLACE_URL + latest:
            return result
        result.update(marketplace=True, update_entity=entity_id, installed_version=installed,
                      latest_version=latest, channel="beta" if "b" in latest else "stable",
                      pending=False, status="up_to_date")
        # A completed install can precede the registry's first state update.
        if self.staged or installed_key > current_key:
            staged = self.staged or installed
            result.update(status="pending_operator_test", pending=True, installed_version=staged,
                          channel="beta" if "b" in staged else "stable")
        elif attrs.get("in_progress") or self.busy:
            result["status"] = "installing"
        elif (state.state == "on" and installed == VERSION and latest_key > current_key
              and attrs.get("skipped_version") != latest and (attrs.get("supported_features", 0) & 3) == 3):
            result["status"] = "available"
        return result

    async def operate(self, action, value, context):
        from homeassistant.exceptions import HomeAssistantError
        state = self.status()
        if action == "status":
            return state
        restart = action == "restart"
        target = state.get("installed_version" if restart else "latest_version")
        expected = "pending_operator_test" if restart else "available"
        if (context is None or not context.user_id or action not in ("install", "restart")
                or state["status"] != expected or self.busy or self.restart_requested
                or value != {"channel": state["channel"], "version": target}):
            raise ValueError("Controleer opnieuw op updates.")
        self.busy = True
        try:
            if restart:
                await self.hass.services.async_call("homeassistant", "restart", {}, blocking=True, context=context)
                self.restart_requested = True
            else:
                await self.hass.services.async_call(
                    "update", "install", {"entity_id": state["update_entity"], "version": target},
                    blocking=True, context=context)
                self.staged = target
        except HomeAssistantError as exc:
            raise ValueError("Controleer de NoorHub-update in Home Assistant.") from exc
        finally:
            self.busy = False
        return self.status()
