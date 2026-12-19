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

RELEASE_NOTES = {'en': ['**Before updating** — Check custom dashboards and automations that use the old NoorHub sensors. This update removes those ten sensors and the old NoorHub Core update entity. Built-in schedules keep working.', '**Adhan and Fajr** — Automatic calls to prayer pause active NoorHub players and supported speakers and groups allowed in Settings, including audio started by other apps. After five minutes NoorHub tries to resume the same source. If the speaker replaces its queue, recovery depends on the media information it provides.', '**Quran Journey and Quran Studio** — Preview the reading time planner and the listening layout with an open mushaf. Plus and Family can save a layout per eligible profile, keep the classic view and return to bookmarked listening positions.', '**Hifz Academy and Ayah of the Day** — Explore the madrassa and verse chain or open the illuminated manuscript with word-by-word reading. The classic layouts remain available.', '**Personal dashboards** — Administrators can link a Home Assistant user to their own NoorHub profile. Reading controls fit smaller phone screens.', '**Plans and profiles** — Basic includes 15 modules. Plus adds eight, including both planners and their alarms, for one selected profile. Family includes all 29 modules for all profiles and an optional shared weekly points goal. Existing installations retain the six previously free modules. The public package excludes the quiz question bank and the additional Dua and Adhkar content pack.', '**Sunnah Fasting Planner** — Choose Date palm oasis for a shared agenda of Mondays, Thursdays, white days and individual dates within each profile. On a planned fasting day the hourglass counts down to Fajr, then iftar. Set an optional personal alarm for each date.', '**Jumu’ah Experience** — Tap either time on the Olive trail to see the date for Al-Kahf or Friday prayer. When they fall on different Fridays, each time shows its own date. Basic includes Classic and a preview. Plus and Family can save the layout per profile in the card settings or under **Appearance → Module layouts**.', '**Adhan speaker groups** — Recognized groups have an expandable list of speakers. Set individual volumes for Fajr and the other prayers, or clear a value to use the displayed default. The group test sound uses the same levels.', '**Hadith Library** — With Plus or Family, choose Seven gates, The study hall, Star atlas, The bookcase or Waterside garden. Explore 2,328 hadith by category and mark what you have read. Your layout, reading list and favorites stay with your profile. Basic retains Classic and previews of all five designs.', '**Daily Hadith and Hadith Library** — The daily card shows a lakeside sunset in your theme, with gentle reflections that respect reduced motion. Switch between the full HadeethEnc explanation, benefits and Arabic source. The star saves the hadith to your library. Search also covers the benefits. The 842 Dutch entries include the parallel Arabic commentary, grading and benefits, source categories and verified book references.', '**Appearance → Module layouts** — Find all twelve Plus layouts for Prayer Journey, the Islamic calendar, Tahajjud Planner, Sunnah Fasting Planner, Jumu’ah Experience, the Hadith Library and Live Quran Radio in one place. On Basic, tap the eye for a silent preview. Both planners require Plus or Family, including their classic views. Plus and Family automatically show a collapsible preview of the selected layout, including Classic, here and in the card settings. Appearance also shows your current theme and module header. Layout changes are saved immediately for your profile.', '**Appearance** — Basic keeps the classic module headers. Preview five illustrated styles in Appearance. With Plus or Family, save Line art, Light and shadow, Close-up, Arabic names or Goldwork for all modules in your profile.', '**Live Quran Radio** — All three stations remain available in the classic player. Plus and Family add illustrated station windows with waveforms in the card settings. Both players advance to the next surah during delayed screen updates and retry a temporarily unavailable programme guide.', '**Household profiles** — Choose a different profile on each device. Alarms and weekly recitation schedules continue for every profile, even with the dashboard closed. Changing a profile’s speaker while several Quran alarms are ringing stops only that profile’s alarm. Prayer times and adhan are shared.', '**Islamic calendar** — The classic month grid is the default. With Plus or Family, choose Moon over the city or Moon wheel in the card settings. Switching views keeps the selected date.', '**Voluntary fasting** — Tap the bell beside a date to schedule a day in Sunnah Fasting Planner with a reminder. Tap again to undo it. Previously planned days stay in your planner. When Maghrib is available, the reminder starts the evening before. Your alarm stays unchanged.', '**Overview** — Use the gear to show or hide the next prayer banner with its clock and date, plus each of the three status tiles, independently for each profile.', '**Worship** — The classic prayer table and next prayer banner are the default. The sun arc from the previous beta is now an option for Plus and Family in Prayer Journey settings.', '**Prayer Journey** — With Sun arc, the illustrated sky fills the top row and replaces the separate banner. Drag the sun or moon or tap one of the five prayers to preview that moment. The card returns to live time after ten seconds.', '**Inbox** — Open the envelope to see the NoorHub update offered by Marketplace. The first three changes are visible immediately. Open the full list for the rest.', '**Updates** — Administrators can install the offered version in NoorHub. Restart Home Assistant separately when a short interruption is convenient.', '**Settings** — Choose stable or early updates and check for a new version. Switching back to stable keeps your installed version.', '**Beginner mode** — The switch and extra hints are temporarily hidden in all profiles. Phonetic text remains available separately.', "**What's new** — After an update, each profile sees the changes once. Reopen them in Settings.", '**GitHub** — Open NoorHub on GitHub from Settings to give the project a star. The link is available to every profile in all nine languages.'], 'nl': ['**Vóór de update** — Controleer eigen automatiseringen en dashboards. De tien oude NoorHub-sensoren en de update-entiteit NoorHub Core verdwijnen. De ingebouwde wekkers en planningen blijven werken.', '**Adhan en Fajr** — De automatische adhan pauzeert actieve NoorHub-spelers en herkenbare audio op toegestane speakers en groepen, ook uit andere apps. Na vijf minuten probeert NoorHub dezelfde bron te hervatten. Herstel hangt af van de speler.', '**Quran Journey en Quran Studio** — Probeer de tijdwaaier en het luistervenster met open mushaf. Met Plus en Family kies je per beschikbaar profiel je weergave en bewaar je luisterplekken. Klassiek blijft beschikbaar.', '**Hifz Academy en Ayah of the Day** — Verken de madrassa met de verzenketting of open het verlichte manuscript om woord voor woord te lezen. Ook hier kun je de klassieke kaart blijven gebruiken.', '**Persoonlijke dashboards** — De beheerder kan een Home Assistant-gebruiker aan een eigen profiel koppelen. De leesbediening past beter op kleine telefoons.', '**Abonnementen en profielen** — Nieuwe installaties krijgen 15 modules met Basic, 23 met Plus voor één gekozen profiel en 29 met Family voor alle profielen. Family biedt een gezamenlijk weekdoel. Eerdere installaties behouden zes voorheen gratis modules. De openbare versie bevat geen quizvragenbank of extra Dua- en Adhkar-pakket.', '**Sunnah Fasting Planner** — Met Dadeloase plan je maandagen, donderdagen, witte dagen en losse datums. De zandloper telt op vastendagen af naar Fajr en daarna naar iftar. Kies per dag een wekker.', '**Jumu’ah Experience** — Tik op de tijden van de Olijfroute om de datums voor Al-Kahf en het vrijdaggebed te zien. Basic biedt een voorbeeld. Plus en Family kunnen de weergave per profiel bewaren.', '**Speakergroepen bij de adhan** — Klap een groep uit om de afzonderlijke speakers te zien. Met de juiste rechten stel je per kamer het volume in.', '**Hadith-bibliotheek** — Bekijk de nieuwe indelingen en bewaar met Plus of Family per profiel een favoriet. Klassiek blijft beschikbaar.', '**Dagelijkse Hadith en Hadithbibliotheek** — De dagkaart toont een zonsondergang in je themakleuren. Bekijk ook de bronvermeldingen en categorieën.', '**Uiterlijk → Moduleweergaven** — Vergelijk de nieuwe kaarten, bekijk de voorbeelden en kies per module voor Klassiek als je meer rust wilt.', '**Uiterlijk** — Basic houdt de klassieke koppen. Bekijk vijf geïllustreerde stijlen en kies met Plus of Family je favoriet en het tempo van de animaties.', '**Live Quran Radio** — De drie zenders blijven beschikbaar in de klassieke speler. Plus en Family kunnen ook voor een andere weergave kiezen.', '**Gezinsprofielen** — Kies op elke telefoon, tablet of computer een eigen profiel. Wekkers en weekplanningen van alle profielen blijven werken, ook wanneer NoorHub gesloten is. Wijzig je de wekspeaker terwijl meerdere Koranwekkers afgaan, dan stopt alleen de wekker van dat profiel. De gebedsbron en de adhan blijven gezamenlijk.', '**Islamitische kalender** — Kies tussen Maan boven de stad en het Maanwiel. Bij het wisselen van weergave blijft de datum geselecteerd.', '**Vrijwillig vasten** — Tik op het belletje naast de datum om een vastendag met herinnering in je Sunnah Fasting Planner te zetten. Tik opnieuw om die keuze ongedaan te maken. Een eerder handmatig geplande dag blijft staan. De kalender herinnert je vanaf de voorafgaande Maghrib en op de dag zelf. De wekker blijft een aparte keuze.', '**Overzicht** — Kies via het tandwiel per profiel of je de balk met het volgende gebed, de klok en de datum wilt zien. Zet de tegels voor ingeschakelde modules, audio-uitgangen en TV-gebedsrust afzonderlijk aan of uit.', '**Aanbidding** — Prayer Journey staat met de zonneboog over de volle breedte bovenaan. De losse balk met het volgende gebed is hier vervallen.', '**Prayer Journey** — Sleep de zon of maan langs de boog om de hemel op een ander tijdstip te bekijken. Tik op een van de vijf gebeden om naar dat moment te springen. Na tien seconden keert de kaart terug naar de actuele tijd.', '**Berichten** — Open de envelop voor de NoorHub-update die Marketplace aanbiedt. De eerste drie wijzigingen staan direct in beeld. Open de volledige lijst voor de rest.', '**Updates** — Als beheerder kun je de aangeboden versie in NoorHub installeren. Kies daarna zelf wanneer je Home Assistant kort wilt herstarten.', '**Instellingen** — Kies stabiele of vroege updates en controleer of er een nieuwe versie is. Terugschakelen naar stabiel houdt de geïnstalleerde versie intact.', '**Beginnersmodus** — De schakelaar en extra uitleg zijn voorlopig verborgen bij alle profielen. Fonetische weergave blijft apart instelbaar.', '**Wat is er nieuw?** — Na een update ziet ieder profiel de wijzigingen één keer. Je kunt ze teruglezen bij Instellingen.', '**GitHub** — Open NoorHub op GitHub via Instellingen om het project een ster te geven. De link is beschikbaar voor elk profiel in alle negen talen.']}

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
