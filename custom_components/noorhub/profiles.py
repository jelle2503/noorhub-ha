"""Local, account-owned progress and migration from the shared pilot register."""
from datetime import date, timedelta
import re

from .const import PRAYERS, RECITATION_NUMBERS
from .kids_course import update as update_kids
from .learning import LEARNING_GATES, apply, normalize, retained_salah


# Previous speaker endpoint only. Keep its narrow allowlist independent of Hifz.
HIFZ_RECITERS = ("Alafasy_128kbps", "Husary_128kbps")

# Assabile verse editions. Preserve the two original profile IDs.
HIFZ_VOICES = {
    HIFZ_RECITERS[0]: "Mishary Rashid Alafasy",
    HIFZ_RECITERS[1]: "Mahmoud Khalil Al-Hussary",
    "assabile-2": "Mahmoud Khalil Al-Hussary · 2",
    "assabile-3": "Mahmoud Khalil Al-Hussary · Mujawwad",
    "assabile-4": "Mahmoud Khalil Al-Hussary · Mu’allim",
    "assabile-5": "Ali Jaber",
    "assabile-6": "Nasser Al-Qatami",
    "assabile-7": "Yasser Al-Dosari",
    "assabile-8": "Muhammad Jibreel",
    "assabile-9": "Abu Bakr Al-Shatri",
    "assabile-10": "Ahmed Al-Ajmi",
    "assabile-12": "Abdullah ibn Ali Basfar",
    "assabile-13": "Mustafa Ismail",
    "assabile-14": "Abdul Basit Abdul Samad · 1",
    "assabile-15": "Abdul Basit Abdul Samad · 2",
    "assabile-16": "Fares Abbad",
    "assabile-17": "Muhammad Ayyub",
    "assabile-18": "Hani Ar-Rifai",
    "assabile-19": "Abdullah Awad Al-Juhany",
    "assabile-20": "Abdulmohsen Al-Qasim",
    "assabile-21": "Mohamed Tablawi",
    "assabile-22": "Khalifa Al-Tunaiji",
}

# Verse counts in the bundled QuranEnc edition, indexed by chapter minus one.
VERSE_COUNTS = (
    7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98,
    135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88,
    75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29,
    22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31,
    50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8,
    19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
)

TAFSIR_CHOICES = ("auto", "ibn-en", "maarif-en", "tazkirul-en", "ibn-ar", "ibn-ur",
                  "mukhtasar-fr", "mukhtasar-es", "mukhtasar-tr", "mukhtasar-id")


def valid_verse(ref):
    if not isinstance(ref, str) or not re.fullmatch(r"[1-9][0-9]{0,2}:[1-9][0-9]{0,2}", ref):
        return False
    chapter, verse = map(int, ref.split(":"))
    return chapter <= len(VERSE_COUNTS) and verse <= VERSE_COUNTS[chapter - 1]


def hifz_ref(passage):
    return f"{passage['chapter']}:{passage['start']}-{passage['end']}"


def assess_hifz(progress, value, today):
    passage = progress.get("hifz_range")
    if (not passage or passage.get("step") != "check" or passage["cursor"] != passage["end"]
            or not isinstance(value, dict) or set(value) != {"ref", "result"}
            or value["ref"] != hifz_ref(passage) or value["result"] not in ("again", "remembered")):
        raise ValueError("Controleer eerst de gekozen passage")
    reviews = progress["hifz_reviews"] = dict(progress.get("hifz_reviews", {}))
    ref = value["ref"]
    previous = reviews.get(ref, {})
    stage = previous.get("stage", 0)
    if value["result"] == "again":
        stage = 0
    elif stage == 0 or previous["day"] != today.isoformat():
        stage = min(3, stage + 1)
    reviews[ref] = {"day": today.isoformat(), "stage": stage,
                    "due": (today + timedelta(days=(0, 1, 3, 7)[stage])).isoformat()}
    progress["hifz_range"] = {**passage, "step": "done", "cursor": passage["start"], "iteration": 1}
    progress["hifz_done"] = min(10000, progress["hifz_done"] + 1)


DEFAULT_AYAH_RECITER = "Alafasy_128kbps"


def valid_ayah_reciter(value):
    # The verse scheduler also imports valid_verse from this module.
    from .verse_schedule import RECITERS
    return isinstance(value, str) and value in RECITERS


def new_progress():
    return {"dhikr": 0, "dhikr_goal": 33, "salah": {}, "hifz_goal": "",
            "hifz_done": 0, "fasting": {}, "salah_periods": [], "period_exceptions": {}, "beginner": False, "phonetic": False, "ayah_favorites": [],
            "tafsir_source": "auto", "ayah_reciter": DEFAULT_AYAH_RECITER}


def retained_periods(raw, today):
    first = (today - timedelta(days=29)).isoformat()
    return sorted([{"start": max(r["start"], first), "end": r["end"]} for r in raw
                   if isinstance(r, dict) and isinstance(r.get("start"), str) and isinstance(r.get("end"), str)
                   and r["start"] <= r["end"] and r["end"] >= first], key=lambda r:r["start"]) if isinstance(raw, list) else []


def within_period(periods, day):
    return any(r["start"] <= day <= r["end"] for r in periods)


def update_period(p, value, today):
    if not isinstance(value, dict) or set(value) != {"previous", "period"}:
        raise ValueError("Ongeldige vrijstellingsperiode")
    periods = [r.copy() for r in p.get("salah_periods", [])]
    previous, row = value["previous"], value["period"]
    if previous is not None:
        if previous not in periods:
            raise ValueError("Periode is gewijzigd. Open de tracker opnieuw.")
        periods.remove(previous)
    if row is not None:
        if not isinstance(row, dict) or set(row) != {"start","end"} or not all(isinstance(v,str) for v in row.values()):
            raise ValueError("Ongeldige periode")
        start, end = date.fromisoformat(row["start"]), date.fromisoformat(row["end"])
        if (row["start"] != start.isoformat() or row["end"] != end.isoformat() or start > end
                or start < today - timedelta(days=29) or end > today + timedelta(days=30)):
            raise ValueError("Controleer de begin- en einddatum")
        if any(row["start"] <= r["end"] and row["end"] >= r["start"] for r in periods):
            raise ValueError("Perioden overlappen")
        periods.append(row.copy())
    p["salah_periods"] = sorted(periods,key=lambda r:r["start"])
    p["period_exceptions"] = {day:values for day,values in p.get("period_exceptions",{}).items() if within_period(periods,day)}


def profile_data(raw, today):
    p = new_progress()
    if isinstance(raw, dict):
        p.update(raw)
    p = normalize(p, today)
    # Fold the former single assessment into the same register as new sessions.
    legacy = p.pop("hifz_review", None)
    if isinstance(legacy, dict) and {"ref", "day", "stage", "due"} <= legacy.keys():
        reviews = p["hifz_reviews"] = dict(p.get("hifz_reviews", {}))
        reviews.setdefault(legacy["ref"], {key: legacy[key] for key in ("day", "stage", "due")})
    p.pop("hifz_remember", None)
    if p.get("tafsir_source") not in TAFSIR_CHOICES:
        p["tafsir_source"] = "auto"
    if not valid_ayah_reciter(p.get("ayah_reciter")):
        p["ayah_reciter"] = DEFAULT_AYAH_RECITER
    saved = p.get("ayah_favorites")
    p["ayah_favorites"] = list(dict.fromkeys(ref for ref in saved if valid_verse(ref))) if isinstance(saved, list) else []
    if "planned_fasts" in p:
        p["planned_fasts"] = sorted({day for day in p["planned_fasts"] if isinstance(day, str)
                                     and today.isoformat() <= day <= (today + timedelta(days=365)).isoformat()})
    if "fast_reminders" in p:
        reminders = p["fast_reminders"]
        p["fast_reminders"] = [day for day in p.get("planned_fasts", [])
                               if isinstance(reminders, list) and day in reminders]
    if "calendar_fasts" in p:
        linked = p["calendar_fasts"]
        p["calendar_fasts"] = [day for day in p.get("fast_reminders", [])
                               if isinstance(linked, list) and day in linked]
    if isinstance(p.get("good_deeds"), dict):
        register = p["good_deeds"]
        p["good_deeds"] = {**register, "days": {k:v for k,v in register.get("days", {}).items()
                           if (today-timedelta(days=365)).isoformat() <= k <= today.isoformat()
                           and type(v) is int and 0 < v <= 999}}
    if "salah_periods" in p:
        p["salah_periods"] = retained_periods(p["salah_periods"], today)
    if "period_exceptions" in p:
        p["period_exceptions"] = retained_salah(p["period_exceptions"], today)
    p["exempt"] = retained_salah(p.get("exempt"), today)
    return p


def has_progress(raw, today):
    p = profile_data(raw, today)
    baseline = profile_data({}, today)
    return any(p.get(key) != baseline.get(key) for key in p
               if key not in {"dua_daily_pin", "beginner", "phonetic", "tafsir_source", "ayah_reciter"})


def set_prayer_state(p, day, prayer, state):
    fields = [("salah", "prayed"), ("exempt", "exempt")]
    if within_period(p.get("salah_periods", []), day) or day in p.get("period_exceptions", {}):
        p.setdefault("period_exceptions", {})
        fields.append(("period_exceptions", "unrecorded"))
    for key, matching in fields:
        entries = [item for item in p[key].get(day, []) if item != prayer]
        if matching == state:
            entries.append(prayer)
        if entries:
            p[key][day] = entries
        else:
            p[key].pop(day, None)


def update_recitation_library(previous, value, *, verses=False):
    keys = {"revision", "open", "lists"}
    allowed = keys if verses else keys | {"marks"}
    if not isinstance(value, dict) or not keys <= value.keys() <= allowed:
        raise ValueError("Ongeldige afspeellijst")
    if type(value["revision"]) is not int or value["revision"] != previous.get("revision", 0):
        raise ValueError("De afspeellijst is gewijzigd. Open de lijst opnieuw.")
    lists = value["lists"]
    if not isinstance(lists,list) or not 1 <= len(lists) <= 16:
        raise ValueError("Kies maximaal zestien lijsten")
    names = set()
    known_saved = {ref for row in previous.get("lists",[]) for ref in row["tracks"]}
    total = 0
    for index,row in enumerate(lists):
        if not isinstance(row,dict) or set(row) != {"name","tracks","cursor","seconds"}:
            raise ValueError("Ongeldige lijst")
        name,tracks,cursor,seconds = (row[k] for k in ("name","tracks","cursor","seconds"))
        if not isinstance(name,str) or len(name)>60 or name.strip()!=name or (index==0)!=(name=="") or name.casefold() in names:
            raise ValueError("Kies een unieke lijstnaam")
        names.add(name.casefold())
        if not isinstance(tracks,list) or len(tracks)>(6236 if verses and index==0 else 150):
            raise ValueError("Te veel recitaties")
        for ref in tracks:
            if not isinstance(ref,str) or len(ref)>200:
                raise ValueError("Onbekende recitatie")
            if verses:
                if not valid_verse(ref):
                    raise ValueError("Onbekend vers")
                continue
            reciter,_,number = ref.rpartition("#")
            if ref not in known_saved and (not re.fullmatch(r"[1-9][0-9]{0,2}",number) or int(number) not in RECITATION_NUMBERS.get(reciter, ())):
                raise ValueError("Onbekende recitatie")
        if len(set(tracks))!=len(tracks) or cursor not in (tracks or [""]) or type(seconds) is not int or not 0<=seconds<=86400 or (not tracks and seconds):
            raise ValueError("Ongeldige luisterplek")
        if not verses or index:
            total += len(tracks)
    if total>1000 or value["open"] not in [row["name"] for row in lists]:
        raise ValueError("Ongeldige afspeellijst")
    # Keep time bookmarks separate from the single resume position of each playlist.
    # Older clients can still save a playlist without losing existing marks.
    if not verses and ("marks" in value or "marks" in previous):
        marks = value.get("marks", previous.get("marks", []))
        if not isinstance(marks, list) or len(marks) > 100:
            raise ValueError("Ongeldige luisterplek")
        seen = set()
        for mark in marks:
            if not isinstance(mark, list) or len(mark) != 2:
                raise ValueError("Ongeldige luisterplek")
            ref, seconds = mark
            if not isinstance(ref, str) or len(ref) > 200 or type(seconds) is not int or not 0 <= seconds < 86400:
                raise ValueError("Ongeldige luisterplek")
            reciter, _, number = ref.rpartition("#")
            if (not re.fullmatch(r"[1-9][0-9]{0,2}", number) or
                    int(number) not in RECITATION_NUMBERS.get(reciter, ()) or (ref, seconds) in seen):
                raise ValueError("Ongeldige luisterplek")
            seen.add((ref, seconds))
        value = {**value, "marks": marks}
    return {**value,"revision":value["revision"]+1}


def changed_progress(raw, action, value, today, modules):
    p = profile_data(raw, today)
    if action in LEARNING_GATES or action == "dhikr":
        return apply(p, action, value, today, modules)
    if action in {"beginner", "phonetic"} and type(value) is bool:
        p[action] = value
    elif action == "zakat_reminder" and 16 in modules:
        if value is None:
            p.pop("zakat_reminder", None)
        elif isinstance(value, str) and date.fromisoformat(value).isoformat() == value:
            p["zakat_reminder"] = value
        else:
            raise ValueError("Ongeldige datum")
    elif action == "recitation_library" and 3 in modules:
        p["recitation_library"] = update_recitation_library(p.get("recitation_library",{}), value)
    elif action == "ayah_library" and (19 in modules or 3 in modules):
        library = update_recitation_library(p.get("ayah_library", {}), value, verses=True)
        p["ayah_library"] = library
        p["ayah_favorites"] = library["lists"][0]["tracks"][:]
    elif action == "ayah_reciter" and 19 in modules and valid_ayah_reciter(value):
        p[action] = value
    elif action == "tafsir_source" and 19 in modules and value in TAFSIR_CHOICES:
        p[action] = value
    elif action == "ayah_favorite" and (3 in modules or 19 in modules) and isinstance(value, dict):
        if set(value) != {"id", "enabled"} or not valid_verse(value["id"]) or type(value["enabled"]) is not bool:
            raise ValueError("Onbekend vers")
        favorites = p["ayah_favorites"]
        if value["enabled"] and value["id"] not in favorites:
            favorites.append(value["id"])
        elif not value["enabled"] and value["id"] in favorites:
            favorites.remove(value["id"])
        # Keep older clients in sync without losing the saved position or named lists.
        if library := p.get("ayah_library"):
            first, *named = library["lists"]
            first = {**first, "tracks": favorites[:]}
            if first["cursor"] not in favorites:
                first.update(cursor=favorites[0] if favorites else "", seconds=0)
            p["ayah_library"] = {**library, "revision": library["revision"]+1, "lists": [first, *named]}
    elif action == "fast_plan" and 15 in modules and isinstance(value, dict) and "days" in value:
        # A group selection only adds days. Preserve existing dates and calendar reminders.
        days = value["days"]
        with_reminders = "remind" in value
        if (set(value) not in ({"days", "enabled"}, {"days", "enabled", "remind"})
                or value.get("enabled") is not True or not isinstance(days, list) or not 1 <= len(days) <= 8
                or with_reminders and (value["remind"] is not True or len(days) not in (2, 3))):
            raise ValueError("Ongeldige plandatum")
        for key in days:
            if not isinstance(key, str):
                raise ValueError("Ongeldige plandatum")
            day = date.fromisoformat(key)
            if day.isoformat() != key or not 0 <= (day-today).days <= 365:
                raise ValueError("Ongeldige plandatum")
        planned = set(p.get("planned_fasts", []))
        if with_reminders:
            first = date.fromisoformat(days[0])
            if any(key != (first + timedelta(days=i)).isoformat() for i, key in enumerate(days)):
                raise ValueError("Ongeldige plandatum")
            # A bell only owns dates it added. Removing it must preserve manual plans.
            p["calendar_fasts"] = sorted(set(p.get("calendar_fasts", [])).union(set(days) - planned))
            p["fast_reminders"] = sorted(set(p.get("fast_reminders", [])).union(days))
        p["planned_fasts"] = sorted(planned.union(days))
    elif action == "fast_plan" and 15 in modules and isinstance(value, dict):
        if (set(value) not in ({"day", "enabled"}, {"day", "enabled", "remind"})
                or type(value.get("remind", False)) is not bool or type(value["enabled"]) is not bool
                or not isinstance(value["day"], str) or (value.get("remind") and not value["enabled"])):
            raise ValueError("Ongeldige plandatum")
        day = date.fromisoformat(value["day"])
        if day.isoformat() != value["day"] or not 0 <= (day-today).days <= 365:
            raise ValueError("Ongeldige plandatum")
        planned = set(p.get("planned_fasts", []))
        # A bell may add a new fast, or just a reminder for a day already in the planner.
        linked = set(p.get("calendar_fasts", []))
        if value.get("remind") and value["day"] not in planned:
            linked.add(value["day"])
        if not value.get("remind"):
            linked.discard(value["day"])
        if linked or "calendar_fasts" in p:
            p["calendar_fasts"] = sorted(linked)
        if value["enabled"]:
            planned.add(value["day"])
        else:
            planned.discard(value["day"])
        p["planned_fasts"] = sorted(planned)
        reminders = set(p.get("fast_reminders", [])) & planned
        if value.get("remind"):
            reminders.add(value["day"])
        elif "remind" in value:
            reminders.discard(value["day"])
        if reminders or "fast_reminders" in p:
            p["fast_reminders"] = sorted(reminders)
    elif action == "deed_settings" and value == {"erase":True}:
        p.pop("good_deeds",None)
    elif action == "dhikr_goal" and 7 in modules and type(value) is int and 1 <= value <= 1000:
        p["dhikr_goal"] = value
    elif action == "salah" and (1 in modules or 25 in modules) and value in PRAYERS:
        day = today.isoformat()
        state = "unrecorded" if value in p["salah"].get(day, []) else "prayed"
        set_prayer_state(p, day, value, state)
    elif action == "salah_period" and (1 in modules or 25 in modules):
        update_period(p, value, today)
    elif action == "prayer_state" and (1 in modules or 25 in modules) and isinstance(value, dict):
        if set(value) != {"day", "prayer", "state"} or not isinstance(value["day"], str):
            raise ValueError("Ongeldige registratie")
        day = date.fromisoformat(value["day"])
        if (day.isoformat() != value["day"] or not 0 <= (today-day).days < 30
                or value["prayer"] not in PRAYERS or value["state"] not in ("prayed", "unrecorded", "exempt")):
            raise ValueError("Ongeldige registratie")
        set_prayer_state(p, value["day"], value["prayer"], value["state"])
    elif action == "kids_lesson" and 13 in modules:
        update_kids(p, value, today)
    elif action == "mushaf" and 35 in modules:
        from .mushaf import update as update_mushaf
        update_mushaf(p, value)
    elif action == "journey" and 29 in modules:
        from .journey import update
        update(p, value, today)
    elif action == "hifz_range" and 12 in modules and isinstance(value, dict):
        fields = {"chapter", "start", "end", "cursor", "repeats", "pause"}
        if not fields <= value.keys() <= fields | {"mode", "iteration", "step", "reciter"} or any(type(value[key]) is not int for key in fields):
            raise ValueError("Ongeldig versbereik")
        if not isinstance(value.get("reciter", HIFZ_RECITERS[0]), str) or value.get("reciter", HIFZ_RECITERS[0]) not in HIFZ_VOICES:
            raise ValueError("Onbekende reciteur")
        if value.get("step", "listen") not in ("listen", "read", "recite", "check"):
            raise ValueError("Ongeldige oefenstap")
        chapter, first, last = value["chapter"], value["start"], value["end"]
        if (not 1 <= chapter <= 114 or not 1 <= first <= value["cursor"] <= last <= VERSE_COUNTS[chapter-1]
                or not 1 <= value["repeats"] <= 20 or not 0 <= value["pause"] <= 30):
            raise ValueError("Ongeldig versbereik")
        iteration = value.get("iteration", 1)
        if value.get("mode", "verse") not in ("verse", "range") or type(iteration) is not int or not 1 <= iteration <= value["repeats"]:
            raise ValueError("Ongeldige herhaling")
        p["hifz_range"] = value.copy()
    elif action == "hifz_review" and 12 in modules:
        assess_hifz(p, value, today)
    elif action == "hifz_clear_position" and 12 in modules and isinstance(value, dict):
        # Match the entire saved position so an older tab cannot clear a later step.
        if not value or p.get("hifz_range") != value or value.get("step") == "done":
            raise ValueError("Oefenplek gewijzigd")
        del p["hifz_range"]
    elif action == "hifz_forget" and 12 in modules and isinstance(value, str):
        if value not in p.get("hifz_reviews", {}):
            raise ValueError("Onbekende passage")
        p["hifz_reviews"] = dict(p["hifz_reviews"])
        del p["hifz_reviews"][value]
        if not p["hifz_reviews"]:
            del p["hifz_reviews"]
        if p.get("hifz_range") and hifz_ref(p["hifz_range"]) == value:
            del p["hifz_range"]
    elif action == "hifz_goal" and 12 in modules and isinstance(value, str) and len(value) <= 100:
        p["hifz_goal"] = value
    elif action == "hifz_done" and 12 in modules and type(value) is int and value in (-1, 0, 1):
        p["hifz_done"] = 0 if value == 0 else max(0, min(10000, p["hifz_done"] + value))
    elif (action == "fasting" and 15 in modules) or (action == "ramadan_day" and 2 in modules):
        if action == "ramadan_day":
            if not isinstance(value,dict) or set(value)!={"day","enabled"} or type(value["enabled"]) is not bool or not isinstance(value["day"],str):
                raise ValueError("Ongeldige vastendag")
            day = date.fromisoformat(value["day"])
            if day.isoformat()!=value["day"] or not 0 <= (today-day).days <= 365:
                raise ValueError("Kies een verstreken dag of vandaag")
            enabled = value["enabled"]
        else:
            day = today
            enabled = not p["fasting"].get(day.isoformat(),False)
        if enabled:
            p["fasting"][day.isoformat()] = True
        else:
            p["fasting"].pop(day.isoformat(),None)
        first = (today - timedelta(days=365)).isoformat()
        p["fasting"] = {k:v for k,v in p["fasting"].items() if v and first<=k<=today.isoformat()}
    else:
        raise ValueError("Ongeldige of uitgeschakelde actie")
    return p
