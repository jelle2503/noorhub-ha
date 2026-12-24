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

RELEASE_NOTES = {'en': ['**Updates** — Make a backup and restart Home Assistant after installation. With early updates enabled, NoorHub checks every 30 minutes even when the dashboard is closed. New versions appear in the inbox. An administrator confirms installation and restart separately.', '**Wall Display 2.0** — Your existing layout opens as widgets. Choose from 14 additional widgets or use the display as a screensaver. Audio keeps playing. Tap to return.', '**Appearance** — Choose light or dark module headers for each profile, follow the theme or switch automatically or with the sun. Preview colours and the new backgrounds in Appearance.', '**Setup and profiles** — The wizard remembers your place while you connect the required MAWAQIT calendar. Set a default profile on your device for a personal daily overview. The primary administrator can use the admin PIN for private features and personal TV time.', '**Listening** — Quran Studio continues with the next surah by the same reciter. Live Quran Radio and NoorHub Live keep playing as you navigate. Name speakers by room and control the radio from your profile.', '**Adhan** — Includes two recordings by Ezzedine Amarna, one for Fajr and one for the other prayers. Your own playlists are preserved.', '**Family** — Everyone can see remaining TV time and movie night. Only the viewer’s time counts down. A designated family manager can manage alarm speakers and module access. Payments stay with the owner.', '**Subscriptions** — Open Subscription in NoorHub after setup. A valid 50% voucher applies only to the first year of an annual Plus or Family subscription and cannot be combined with the trial month.'], 'nl': ['**Updates** — Maak een back-up en herstart Home Assistant na installatie. Met Vroege updates aan controleert NoorHub elke 30 minuten op nieuwe versies, ook als het scherm gesloten is. Berichten toont de update. De beheerder bevestigt installatie en herstart apart.', '**Wall Display 2.0** — Je bestaande indeling verschijnt als widgets. Kies uit 14 extra widgets of gebruik het wanddisplay als schermbeveiliging. De audio loopt door. Tik om terug te keren.', '**Uiterlijk** — Kies per profiel lichte of donkere modulekoppen, volg het thema of laat de weergave automatisch of met de zon wisselen. Bekijk de kleuren en de nieuwe achtergrondbeelden onder Uiterlijk.', '**Installatie en profielen** — De wizard onthoudt waar je de verplichte MAWAQIT-koppeling instelt. Kies een vast profiel op je eigen apparaat voor een persoonlijk dagoverzicht. De hoofdbeheerder gebruikt de beheercode ook voor Privé en eigen tv-tijd.', '**Luisteren** — Quran Studio speelt de volgende soera van dezelfde reciteur af. Live Quran Radio en NoorHub Live spelen door als je van pagina wisselt. Geef speakers een herkenbare kamernaam en bedien de radio via je profiel.', '**Adhan** — NoorHub bevat twee opnamen van Ezzedine Amarna, één voor Fajr en één voor de overige gebeden. Je eigen afspeellijsten blijven behouden.', '**Gezin** — Iedereen ziet de resterende tv-tijd en Filmavond. Alleen de tijd van de kijker loopt terug. Een aangewezen gezinsbeheerder kan wekspeakers en modulerechten beheren. Betalingen blijven bij de eigenaar.', '**Abonnementen** — Open Abonnement in NoorHub na de installatie. Een geldige kortingscode van 50% geldt alleen voor het eerste jaar van Plus of Family bij jaarbetaling en is niet te combineren met de proefmaand.']}

# Included in system.py by build.py. The Marketplace owns discovery and installation.
import asyncio
from datetime import timedelta
import logging
import re

MARKETPLACE_REPOSITORY = "1494386174"
MARKETPLACE_NAME = "jelle2503/noorhub-ha"
MARKETPLACE_URL = f"https://github.com/{MARKETPLACE_NAME}/releases/tag/"
_LOGGER = logging.getLogger(__name__)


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
        self._refresh_task = None
        self._closed = False
        # The integration store survives a package replacement. A clean install
        # has no prior version to announce. Keep the per-profile read receipts.
        updated = bool(data) if data.get("marketplace_release") != VERSION else bool(data.get("marketplace_upgraded"))
        self.news = {"version": VERSION, "updated": updated, "notes": RELEASE_NOTES,
                     "channel": "beta" if "b" in VERSION else "stable"}

    def start_beta_checks(self):
        """One timer per installation, independent of dashboard and profile sessions."""
        from homeassistant.helpers.event import async_track_time_interval

        unsubscribe = async_track_time_interval(self.hass, self._check_beta, timedelta(minutes=30))

        def stop():
            self._closed = True
            unsubscribe()
            if self._refresh_task is not None:
                self._refresh_task.cancel()

        return stop

    async def _check_beta(self, _now):
        """Refresh only this repository, using the Marketplace's live opt-in and client."""
        if self._closed or self._refresh_task or self.busy or self.staged or self.restart_requested:
            return
        self._refresh_task = asyncio.current_task()
        try:
            # Resolve the current entry each time, including after a Marketplace reload.
            entries = self.hass.config_entries.async_loaded_entries("marketplace")
            if not entries:
                return
            marketplace = entries[0].runtime_data
            repo = marketplace.repositories.get_by_id(MARKETPLACE_REPOSITORY)
            if (not repo or repo.data.full_name != MARKETPLACE_NAME or not repo.data.installed
                    or repo.data.show_beta is not True or marketplace.system.disabled):
                return
            before = self.status()
            if before["status"] in ("installing", "pending_operator_test"):
                return
            # Same refresh as marketplace/repository/refresh. This also updates HA's
            # entity and preserves its rules for skipped versions and pre-releases.
            async with asyncio.timeout(60):
                await repo.update_repository(ignore_issues=True, force=True)
                if self._closed or repo.data.show_beta is not True:
                    return
                if self.status() != before:
                    self.hass.bus.async_fire("noorhub_release_changed")
                await marketplace.data.async_write()
        except Exception as exc:
            # An offline or incompatible Marketplace must not break NoorHub startup,
            # expose connection details or cause a tight retry loop.
            _LOGGER.warning("NoorHub beta update check failed (%s), retrying at the next interval",
                            type(exc).__name__)
        finally:
            self._refresh_task = None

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
