"""Local, account-owned progress and migration from the shared pilot register."""
from datetime import date, timedelta
import re

from .const import PRAYERS, RECITATION_NUMBERS
from .learning import LEARNING_GATES, apply, normalize, retained_salah


# Verse counts in the bundled QuranEnc edition, indexed by chapter minus one.
VERSE_COUNTS = (
    7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98,
    135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88,
    75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29,
    22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31,
    50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8,
    19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
)

def valid_verse(ref):
    if not isinstance(ref, str) or not re.fullmatch(r"[1-9][0-9]{0,2}:[1-9][0-9]{0,2}", ref):
        return False
    chapter, verse = map(int, ref.split(":"))
    return chapter <= len(VERSE_COUNTS) and verse <= VERSE_COUNTS[chapter - 1]


def new_progress():
    return {"dhikr": 0, "dhikr_goal": 33, "salah": {}, "hifz_goal": "",
            "hifz_done": 0, "fasting": {}, "salah_periods": [], "period_exceptions": {}, "beginner": False, "phonetic": False, "ayah_favorites": []}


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
    saved = p.get("ayah_favorites")
    p["ayah_favorites"] = list(dict.fromkeys(ref for ref in saved if valid_verse(ref))) if isinstance(saved, list) else []
    if "planned_fasts" in p:
        p["planned_fasts"] = sorted({day for day in p["planned_fasts"] if isinstance(day, str)
                                     and today.isoformat() <= day <= (today + timedelta(days=365)).isoformat()})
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
               if key not in {"dua_daily_pin", "beginner", "phonetic"})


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


def update_recitation_library(previous, value):
    if not isinstance(value, dict) or set(value) != {"revision","open","lists"}:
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
        if not isinstance(tracks,list) or len(tracks)>150:
            raise ValueError("Te veel recitaties")
        for ref in tracks:
            if not isinstance(ref,str) or len(ref)>200:
                raise ValueError("Onbekende recitatie")
            reciter,_,number = ref.rpartition("#")
            if ref not in known_saved and (not re.fullmatch(r"[1-9][0-9]{0,2}",number) or int(number) not in RECITATION_NUMBERS.get(reciter, ())):
                raise ValueError("Onbekende recitatie")
        if len(set(tracks))!=len(tracks) or cursor not in (tracks or [""]) or type(seconds) is not int or not 0<=seconds<=86400 or (not tracks and seconds):
            raise ValueError("Ongeldige luisterplek")
        total += len(tracks)
    if total>1000 or value["open"] not in [row["name"] for row in lists]:
        raise ValueError("Ongeldige afspeellijst")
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
    elif action == "ayah_favorite" and (3 in modules or 19 in modules) and isinstance(value, dict):
        if set(value) != {"id", "enabled"} or not valid_verse(value["id"]) or type(value["enabled"]) is not bool:
            raise ValueError("Onbekend vers")
        favorites = p["ayah_favorites"]
        if value["enabled"] and value["id"] not in favorites:
            favorites.append(value["id"])
        elif not value["enabled"] and value["id"] in favorites:
            favorites.remove(value["id"])
    elif action == "fast_plan" and 15 in modules and isinstance(value, dict):
        if set(value) != {"day", "enabled"} or type(value["enabled"]) is not bool or not isinstance(value["day"], str):
            raise ValueError("Ongeldige plandatum")
        day = date.fromisoformat(value["day"])
        if day.isoformat() != value["day"] or not 0 <= (day-today).days <= 365:
            raise ValueError("Ongeldige plandatum")
        planned = set(p.get("planned_fasts", []))
        if value["enabled"]:
            planned.add(value["day"])
        else:
            planned.discard(value["day"])
        p["planned_fasts"] = sorted(planned)
    elif action == "deed_settings" and value == {"erase":True}:
        p.pop("good_deeds",None)
    elif action == "dhikr_goal" and 7 in modules and type(value) is int and 1 <= value <= 1000:
        p["dhikr_goal"] = value
    elif action == "salah" and 8 in modules and value in PRAYERS:
        day = today.isoformat()
        state = "unrecorded" if value in p["salah"].get(day, []) else "prayed"
        set_prayer_state(p, day, value, state)
    elif action == "salah_period" and 8 in modules:
        update_period(p, value, today)
    elif action == "prayer_state" and 8 in modules and isinstance(value, dict):
        if set(value) != {"day", "prayer", "state"} or not isinstance(value["day"], str):
            raise ValueError("Ongeldige registratie")
        day = date.fromisoformat(value["day"])
        if (day.isoformat() != value["day"] or not 0 <= (today-day).days < 30
                or value["prayer"] not in PRAYERS or value["state"] not in ("prayed", "unrecorded", "exempt")):
            raise ValueError("Ongeldige registratie")
        set_prayer_state(p, value["day"], value["prayer"], value["state"])
    elif action == "hifz_range" and 12 in modules and isinstance(value, dict):
        fields = {"chapter", "start", "end", "cursor", "repeats", "pause"}
        if not fields <= value.keys() <= fields | {"mode", "iteration"} or any(type(value[key]) is not int for key in fields):
            raise ValueError("Ongeldig versbereik")
        chapter, first, last = value["chapter"], value["start"], value["end"]
        if (not 1 <= chapter <= 114 or not 1 <= first <= value["cursor"] <= last <= VERSE_COUNTS[chapter-1]
                or not 1 <= value["repeats"] <= 20 or not 0 <= value["pause"] <= 30):
            raise ValueError("Ongeldig versbereik")
        iteration = value.get("iteration", 1)
        if value.get("mode", "verse") not in ("verse", "range") or type(iteration) is not int or not 1 <= iteration <= value["repeats"]:
            raise ValueError("Ongeldige herhaling")
        p["hifz_range"] = value.copy()
    elif action=="hifz_review" and 12 in modules and value in ("again","remembered"):
        r=p.get("hifz_range") or {"chapter":1,"start":1,"end":1}
        ref=f"{r['chapter']}:{r['start']}-{r['end']}"
        previous=p.get("hifz_review",{})
        stage=previous.get("stage",0) if previous.get("ref")==ref else 0
        if value=="again": stage=0
        elif previous.get("day")!=today.isoformat() or previous.get("ref")!=ref: stage=min(3,stage+1)
        p["hifz_review"]={"ref":ref,"day":today.isoformat(),"stage":stage,
                          "due":(today+timedelta(days=(0,1,3,7)[stage])).isoformat()}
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
