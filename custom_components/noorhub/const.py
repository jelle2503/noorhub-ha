"""Module catalog. Preview modules cannot be enabled."""
import json
from pathlib import Path

DOMAIN = "noorhub"
VERSION = "1.0.3b1"
PRAYERS = ("fajr", "dhuhr", "asr", "maghrib", "isha")
# Public Assabile catalogue snapshot. The upstream player exposes no per-track Fajr labels.
LOCAL_ADHAN = {
    "fajr": {"name": "Ezzedine Amarna · Fajr", "url": "/noorhub-static/adhan/ezzedine-amarna-fajr.mp3"},
    "adhan": {"name": "Ezzedine Amarna · Overige gebeden", "url": "/noorhub-static/adhan/ezzedine-amarna.mp3"},
}
ADHAN_SOURCE = "https://www.assabile.com/adhan-call-prayer"
with (Path(__file__).parent / "frontend/assabile-adhan.json").open(encoding="utf-8") as source:
    ADHAN_CATALOG = [
        {"id": ident, "name": name, "location": location, "duration": duration,
         "url": url, "provider": "Assabile", "source": ADHAN_SOURCE}
        for ident, name, location, duration, url in json.load(source)
    ]
with (Path(__file__).parent / "frontend/quran-recordings.json").open(encoding="utf-8") as source:
    QURAN_RECORDINGS = json.load(source)
def recitation_catalog():
    """Index the player's original chapter IDs and paths, plus Friday recordings."""
    player = Path(__file__).parent / "frontend/cards/assabile-koran-card-v6.js"
    with player.open(encoding="utf-8") as source:
        for line in source:
            if line.startswith("const CATALOG = "):
                catalogue = json.loads(line.removeprefix("const CATALOG = ").strip().removesuffix(";"))
                break
        else:
            raise ValueError("Quran player catalog is missing")
    tracks = {r["path"]:{t[0] for t in r["tracks"] if t[4]} for r in catalogue}
    recordings = {}
    chapters = {}
    for reciter in catalogue:
        if reciter.get("sections"):
            continue
        ident = reciter["path"]
        chapters[ident] = {t[0]: t[4] for t in reciter["tracks"] if t[4]}
        for number, name, arabic, seconds, path in reciter["tracks"]:
            if number != 18 or not path:
                continue
            url = "https://media.assabile.com" + path if path.startswith("/") else path
            recordings[ident] = {"id":ident, "reciter":reciter["name"], "surah":number,
                                 "title":name, "arabic":arabic, "seconds":seconds, "url":url,
                                 "source":"https://www.assabile.com" + ident, "provider":"Quran Studio"}
    for row in QURAN_RECORDINGS:
        tracks[row["id"]] = {row["surah"]}
        if (row["surah"], row["first_ayah"], row["last_ayah"]) == (18, 1, 110):
            recordings[row["id"]] = row
            chapters[row["id"]] = {18: row["url"]}
    return tracks, recordings, chapters


RECITATION_NUMBERS, KAHF_TRACKS, CHAPTER_TRACKS = recitation_catalog()


# id, name, category, implementation, description
MODULES = [
 (1,"Prayer Journey","Gebed","basis","Mawaqit, adhan, iqama en volgend gebed"),
 (2,"Ramadan Command Center","Gebed","basis","Suhoor, iftar en een instelbare suhoorwekker"),
 (26,"Live Quran Radio","Koran","basis","Drie livezenders met de huidige en volgende recitaties van Assabile"),
 (3,"Quran Studio","Koran","basis","Bestaande recitatiekaart, reciteurs en speakers"),
 (29,"Quran Journey","Koran","basis","Een persoonlijk leesplan voor Ramadan of het hele jaar"),
 (32,"Sierah","Kennis","basis","De biografie van de profeet Mohammed ﷺ in 33 lessen"),
 (4,"Dagelijkse Hadith","Kennis","basis","Hadithkaart met uitleg en bron"),
 (28,"TV-schermtijd","Huis & gezin","basis","Een persoonlijke tv-code en een dagelijks kijktegoed per gezinslid"),
 (5,"Family Focus","Huis & gezin","basis","TV handmatig of tijdens gebed blokkeren"),
 (6,"Islamitische kalender","Gebed","basis","Hijri en Gregoriaans met dagdetails en lokale maandstart"),
 (7,"Tasbih & Dhikr","Kennis","basis","Lokale teller met doel en reset"),
 (31,"Adhkar","Kennis","basis","Adhkar per moment en thema met persoonlijke voortgang"),
 (9,"Dua Library","Kennis","basis","Smeekbeden met bron en eigen favorieten"),
 (10,"Tahajjud Planner","Gebed","basis","Laatste derde van de nacht en optionele wekker"),
 (11,"Prayer Atmosphere","Huis & gezin","basis","Een geselecteerde lichtscene bij adhan"),
 (12,"Hifz Academy","Koran","basis","Luister, reciteer uit het hoofd en plan je volgende herhaling"),
 (30,"Gezinsquiz","Huis & gezin","basis","Speel alleen of samen met je gezin"),
 (13,"NoorHub Kids","Huis & gezin","basis","Arabisch leren met uitspraak en voortgang per profiel"),
 (14,"Jumu'ah Experience","Gebed","basis","Vrijdagtijd en link naar Koranrecitatie"),
 (15,"Sunnah Fasting Planner","Gebed","basis","Vastenindicaties voor witte dagen, maandag, donderdag, Arafah en Ashura"),
 (16,"Zakat Center","Huis & gezin","basis","Indicatieve 2,5%-berekening met eigen nisab"),
 (17,"Wall Display","Huis & gezin","basis","Rustige tabletweergave binnen NoorHub"),
 (19,"Ayah of the Day","Koran","basis","Bestaande Koranverskaart met audio"),
 (27,"Koranwekker","Koran","basis","Word wakker met een reeks verzen en optionele volumeopbouw"),
 (20,"Control Center","Systeem","basis","Configuratie, modules en systeemstatus"),
 (22,"Kennispaden","Kennis","basis","Sunnah en gedrag met bronvermeldingen"),
 (24,"Hadith-bibliotheek","Kennis","basis","Zoeken op onderwerp, bronnen en favorieten"),
 (25,"Gezinscompetitie","Huis & gezin","basis","Vrijwillige registratie en een lokaal scorebord"),
 (23,"Sadaqah","Kennis","basis","Doneren via IHH Nederland"),
]
# First option is available to every profile, even without a license.
# Preserve the two existing illustrations until the reader chooses Basic.
# The Ramadan module remains restricted to Plus/Family, including its quiet view.
VISUAL_DEFAULTS = {"ramadan_layout": "lanterns", "daily_hadith_layout": "lake"}
INCLUDED_LAYOUTS = frozenset()
VISUAL_OPTIONS = {
    **{key: ("classic", value) for key, value in VISUAL_DEFAULTS.items()},
    "module_banner": ("classic", "line", "light", "detail", "arabic", "gold"),
    "calendar_layout": ("classic", "city", "wheel"),
    "prayer_layout": ("classic", "sky"),
    "tahajjud_layout": ("classic", "sanctuary"),
    "jumua_layout": ("classic", "olive"),
    "fasting_layout": ("classic", "oasis"),
    "quran_layout": ("classic", "window", "route"),
    "journey_layout": ("classic", "fan"),
    "hifz_layout": ("classic", "madrassa"),
    "ayah_layout": ("classic", "manuscript"),
    "hadith_layout": ("classic", "gates", "desk", "atlas", "shelf", "garden"),
    "radio_layout": ("classic", "windows"),
}
THEME_FIELDS = ("primary", "accent", "light_bg", "light_card", "dark_bg", "dark_card")
STANDARD_PALETTES = {
    "emerald": ("#18483b", "#bf9c56", "#f5f6f1", "#ffffff", "#101c18", "#192c25"),
    "ocean": ("#235982", "#58a9bc", "#eef4f8", "#ffffff", "#0c1928", "#182c40"),
    "sand": ("#805c35", "#b58549", "#f8f1e5", "#fffdf7", "#241e18", "#352b22"),
    "rose": ("#86435e", "#c17a8e", "#faf0f3", "#fffbfc", "#271922", "#382530"),
    "slate": ("#42536a", "#91a3b8", "#f0f3f7", "#ffffff", "#151a23", "#232a36"),
    "lavender": ("#66529b", "#ae94db", "#f5f1fb", "#fffcff", "#1e192c", "#2e2540"),
}
FREE_THEMES = tuple(STANDARD_PALETTES)
PREMIUM_THEMES = ("ramadan", "makkah", "madinah", "hijaz")
THEME_PRESETS = FREE_THEMES + ("custom",) + PREMIUM_THEMES
THEME_DEFAULT = {"preset":"emerald", "mode":"light", **dict(zip(THEME_FIELDS, STANDARD_PALETTES["emerald"]))}
LANGUAGES = ("auto", "nl", "en", "ar", "fr", "de", "tr", "es", "id", "ur")
CURRENCIES = ("EUR", "USD", "GBP", "CAD", "AUD", "CHF", "SEK", "NOK", "DKK", "TRY", "SAR", "AED", "QAR", "KWD", "MAD", "DZD", "EGP", "IDR", "MYR", "PKR", "INR", "BDT", "ZAR")
with (Path(__file__).parent / "frontend/wall-catalog.json").open(encoding="utf-8") as source:
    _wall_catalog = json.load(source)
    WALL_MODULES = {kind: block["module"] for kind, block in _wall_catalog["blocks"].items()}
    WALL_PANORAMA = {"layout": "panorama", "theme": "inherit", "mode": "inherit",
                     "widgets": _wall_catalog["panorama"]}
DEFAULTS = {
 "suhoor_program":{}, "tahajjud_program":{}, "fast_alarm_program":{},
 "tahajjud_plan":{},
 "wall_display": {}, "wall_share": False,
 "wall_layout":[{"kind":"clock","width":1,"height":1},{"kind":"next","width":2,"height":1},{"kind":"prayers","width":3,"height":1}],
 "sadaqah_projects": ["water","food","education","relief"],
 "language": "auto", "currency": "EUR",
 "theme": THEME_DEFAULT.copy(), "header_mode": "inherit", "card_motion": "calm", "card_colors": "theme", **dict.fromkeys(VISUAL_OPTIONS, "classic"), **VISUAL_DEFAULTS,
 "name":"NoorHub", "calendar":"", "hijri_month":"", "hijri_day":"", "hijri_year":"",
 "calendar_method":"islamic-umalqura", "calendar_anchor":None,
 "verse_schedule":[], "multiroom":{}, "speaker_aliases":{}, "speaker_menu":None, "tv_menu":None, "fast_alarm_volumes":{}, "speakers":[], "tv":"", "tvs":[], "scene":"", "scene_mode":"shared", "prayer_scenes":{}, "tts":"", "audio_volume":35,
 "iqama_visible":False, "jumua_time":"",
 "suhoor_speakers":[], "tahajjud_speakers":[], "fast_alarm_speakers":[], "tahajjud_volume":35,
 "adhan_enabled":False, "adhan_favorites":[], "fajr_favorites":[], "adhan_url":"https://cdn.aladhan.com/audio/adhans/a1.mp3",
 "fajr_url":"https://archive.org/download/adhan.recordings.from.doha.qatar/Adhan_Doha_Qatar_01_Fajr_Adhan.mp3", "suhoor_enabled":False, "suhoor_minutes":60, "suhoor_volume":40,
 "suhoor_url":"alarm:01", "tahajjud_enabled":False, "tahajjud_url":"alarm:02", "tahajjud_offset":0,
 "tv_manual":False, "tv_prayer":False, "prayer_minutes":5,
 "fast_alarm_enabled":False, "fast_alarm_dates":[], "fast_alarm_speaker":"", "fast_alarm_minutes":45,
 "fast_alarm_volume":25, "fast_alarm_url":"alarm:03",
 "kahf_enabled":False, "kahf_time":"10:00", "kahf_track":"/mishary-rashid-alafasy", "kahf_speaker":"", "kahf_speakers":[], "kahf_volume":30,
 "scene_transition":0, "scene_restore_minutes":0, "scene_enabled":False, "modules":[1,3,4,6,19,20,24,26], "wizard_done":False,
}
SUHOOR = "يَا أَهْلَ الْبَيْتِ، قُومُوا لِلسُّحُورِ، فَإِنَّ فِي السُّحُورِ بَرَكَةً."
TAHAJJUD = "حَانَ وَقْتُ قِيَامِ اللَّيْلِ."

# Installation-wide catalogue. Personal access is projected in licensing.py.
# Both planners (10 and 15) are preview-only on Basic, including their classic views.
BASIC_MODULES = (1, 3, 4, 6, 7, 9, 14, 16, 17, 19, 20, 23, 24, 26, 31)
PLUS_MODULES = (2, 10, 12, 15, 22, 27, 29, 32)
FAMILY_MODULES = (5, 11, 13, 25, 28, 30)
FORMERLY_FREE = (22, 25, 27, 28, 29, 32)
PLANS = {
    "basic": {"themes": list(FREE_THEMES), "name": "Basic", "monthly_eur": "0,00", "modules": list(BASIC_MODULES)},
    "plus": {"themes": list(THEME_PRESETS), "name": "Plus", "monthly_eur": "4,99", "modules": sorted(BASIC_MODULES + PLUS_MODULES)},
    "family": {"themes": list(THEME_PRESETS), "name": "Family", "monthly_eur": "8,99", "modules": [m[0] for m in MODULES]},
}
