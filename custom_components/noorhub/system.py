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

RELEASE_NOTES = {'en': ['**Before updating** — Back up Home Assistant and check the migration note below. Restart Home Assistant after installation. Review the devices assigned to each profile.', '**Since 0.8.7** — Basic includes 245 duas, 85 adhkar and eight guided sessions. Check the inbox for updates. The prayer clock recognises sunrise from Islamic Prayer Times. Check speaker groups and media playback around the adhan. Family includes TV time controls.', '**Family quiz** — Two to six players can answer together on separate devices. Choose **Ieder op eigen apparaat** at home or **Open quizlobby** to invite other Family households. In the online lobby the host approves each player. Everyone sees a temporary name.', '**Online rounds** — Choose 20, 30 or 50 questions. The answer appears once everyone has responded or the host closes the question. Rejoin with the same profile within 60 seconds after a disconnect. The trial allows 100 starts per UTC day across all households. Local play has no daily cap.', '**De Kennisreis** — Explore 2,500 Dutch cards across eight topics and three levels. Review the source after each answer. Independent content review is pending.', '**Profiles and wall display** — After setting the admin PIN, active Home Assistant users get a profile automatically. Review existing matches before linking. Pair the shared wall display once using its new address. The owner can reset a forgotten PIN after signing in again.', '**Daily use** — Choose a profile icon, reset the family competition separately, and keep your place when returning from card settings. Theme colours now extend to the moon wheel and personal goals. The dashboard and media players try to reconnect after a brief interruption.', '**Upgrading from 0.8.7 or earlier** — Check custom dashboards and automations that use the ten retired sensors or the old NoorHub Core update entity. These were removed in 0.8.9.'], 'nl': ['**Voor de update** — Maak een back-up van Home Assistant en lees de overstapinstructie hieronder. Herstart Home Assistant na installatie. Controleer de toegewezen apparaten per profiel.', '**Sinds 0.8.7** — Basic bevat 245 dua’s, 85 adhkar en acht begeleide sessies. In Berichten zie je beschikbare updates. De gebedsklok herkent de zonsopkomst van Islamic Prayer Times. Controleer speakergroepen en het pauzeren van media rond de adhan. Met Family kun je tv-schermtijd beheren.', '**Gezinsquiz** — Twee tot zes spelers beantwoorden tegelijk dezelfde vraag. Kies thuis **Ieder op eigen apparaat** of speel via **Open quizlobby** met andere Family-gezinnen. De spelleider laat elke deelnemer toe. Iedereen ziet een tijdelijke spelnaam.', '**Online rondes** — Kies 20, 30 of 50 vragen. De uitslag verschijnt zodra iedereen heeft geantwoord of de spelleider de vraag sluit. Bij verbindingsverlies kun je binnen 60 seconden terugkeren met hetzelfde profiel. De proef laat voor alle gezinnen samen 100 starts per UTC-dag toe. Thuis speel je onbeperkt.', '**De Kennisreis** — Ontdek 2.500 Nederlandstalige kaarten verdeeld over acht onderwerpen en drie niveaus. Bekijk na elk antwoord de bron. Een onafhankelijke inhoudelijke beoordeling volgt nog.', '**Profielen en wanddisplay** — Na het instellen van de beheercode krijgen actieve Home Assistant-gebruikers automatisch een profiel. Bevestig bestaande overeenkomsten voor je ze koppelt. Koppel het gedeelde wanddisplay eenmalig via het nieuwe adres. De eigenaar kan een vergeten beheercode na opnieuw inloggen herstellen.', '**Dagelijks gebruik** — Kies een profielicoon, zet de gezinscompetitie apart op nul en keer na kaartinstellingen terug op dezelfde plek. Het maanwiel en persoonlijke doelen nemen de themakleuren over. Het dashboard en de spelers proberen na een korte onderbreking opnieuw te verbinden.', '**Overstappen vanaf 0.8.7 of ouder** — Controleer eigen dashboards en automatiseringen die de tien oude sensoren of de update-entiteit NoorHub Core gebruiken. Deze zijn in 0.8.9 verwijderd.']}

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
