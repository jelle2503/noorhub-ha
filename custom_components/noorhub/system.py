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

RELEASE_NOTES = {'en': ['**Installation** — Back up Home Assistant and restart it after updating. On older installations, check dashboards and automations for references to retired sensors or the former NoorHub Core update entity.', '**Wall Display 2.0** — Choose one of five layouts and move or resize widgets. Hijaz Sands, Madinah Serenity, Makkah Gold and Ramadan Nights each have day and night scenes. Set the prayer arc and dynamic sky independently.', '**Profiles** — Choose from 39 statuses or share your activity automatically. Sharing is optional. Use your setup code to set one personal PIN for private features and TV time. Movie night requires the administrator PIN.', '**Audio and prayer** — See who is listening where, test a speaker and adjust its volume. Each full 15 minutes of listening earns a quarter point. Prayer Journey shows the current time and Friday prayer on Fridays.', '**Family quiz with 2,500 questions in nine languages** — Choose a language on each device. NoorHub Kids includes 155 lessons and ten final assessments. Translations and lesson content await independent review.'], 'nl': ['**Installatie** — Maak een back-up van Home Assistant en herstart na de update. Controleer bij oudere installaties of je dashboards of automatiseringen nog naar vervallen sensoren of de oude NoorHub Core-update verwijzen.', '**Wall Display 2.0** — Kies een van vijf indelingen en versleep of vergroot de widgets. Hijaz Sands, Madinah Serenity, Makkah Gold en Ramadan Nights hebben elk een dag- en nachtbeeld. De gebedsboog en de dynamische hemel zijn afzonderlijk instelbaar.', '**Profielen** — Kies uit 39 statussen of deel je activiteit automatisch. Delen is optioneel. Gebruik je startcode om één persoonlijke pincode in te stellen voor Privé en tv-schermtijd. Filmavond vraagt de beheercode.', '**Geluid en gebed** — Bekijk wie waar luistert, test een speaker en wijzig het volume per apparaat. Een volledig kwartier luisteren levert een kwart punt op. Prayer Journey toont de actuele tijd en op vrijdag het Jumu’ah-gebed.', '**Gezinsquiz met 2.500 vragen in negen talen** — Kies per apparaat een taal. NoorHub Kids biedt 155 lessen en tien eindproeven. De vertalingen en de lesinhoud wachten nog op onafhankelijke beoordeling.']}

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
