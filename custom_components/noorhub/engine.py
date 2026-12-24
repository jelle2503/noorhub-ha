"""Pure, timezone-aware scheduling and input validation, also tested offline."""
from datetime import date, datetime, timedelta
from urllib.parse import urlparse
from .ramadan import METHODS, validate_anchor
from .voice import managed_name
from .const import DEFAULTS, VISUAL_OPTIONS, PRAYERS, WALL_MODULES, THEME_DEFAULT, THEME_PRESETS, LANGUAGES, CURRENCIES, MODULES, ADHAN_CATALOG, KAHF_TRACKS, LOCAL_ADHAN
import copy
import re
import random

NIGHT = "start of the last third"
ALLOWED = {*PRAYERS, "shuruq", "jumua", "jumua 2", "jumua 3", NIGHT, "eid al-fitr", "eid al-adha"}
ACTIVE_TV = {"on", "playing", "paused", "idle", "buffering"}


def timestamp(value):
    if not isinstance(value, str):
        return None
    try:
        result = datetime.fromisoformat(value.replace("Z", "+00:00"))
        return result if result.tzinfo is not None else None
    except (ValueError, OverflowError):
        return None


def parse_events(rows):
    result = {}
    for row in rows:
        if not isinstance(row, dict):
            continue
        name = str(row.get("summary", "")).strip().lower()
        start, end = timestamp(row.get("start")), timestamp(row.get("end"))
        if name not in ALLOWED or start is None:
            continue
        iqama = end if name in PRAYERS and end and timedelta(0) < end-start <= timedelta(hours=4) else None
        key = (name, start.timestamp())
        if key in result and result[key]["iqama"] and not iqama: continue
        result[key] = {"name":name, "start":start.isoformat(), "iqama":iqama.isoformat() if iqama else None}
    return sorted(result.values(), key=lambda event: timestamp(event["start"]).timestamp())


def events_today(events, now):
    return [e for e in events if timestamp(e["start"]).astimezone(now.tzinfo).date() == now.date()]


def next_event(events, now, names=PRAYERS):
    return next((e for e in events if e["name"] in names and timestamp(e["start"]) >= now), None)


def focus_active(events, now, minutes):
    return any(e["name"] in PRAYERS and timestamp(e["start"]) <= now < (timestamp(e["iqama"]) or timestamp(e["start"]))+timedelta(minutes=minutes) for e in events)


def scene_for(settings, prayer):
    if prayer not in PRAYERS:
        return ""
    if settings.get("scene_mode", "shared") == "per_prayer":
        return settings.get("prayer_scenes", {}).get(prayer, "")
    return settings.get("scene", "")


def program_time(program, reference, relative, zone, *, night=False, daily=False):
    """Use the Fajr date for the selected weekday and keep the original prayer boundaries."""
    if not program:
        return relative
    fajr = reference.astimezone(zone)
    if not program["enabled"] or (not daily and fajr.weekday() not in program["days"]):
        return None
    if program["relative"]:
        return relative
    h, m = map(int, program["time"].split(":"))
    fixed = fajr.replace(hour=h, minute=m, second=0, microsecond=0, fold=0)
    if fixed >= fajr:
        if not night:
            return None
        fixed -= timedelta(days=1)
    if datetime.fromtimestamp(fixed.timestamp(), zone).hour != h:
        return None
    return fixed


def validate_program(value):
    from .verse_schedule import RECITERS, valid_verse
    if not isinstance(value, dict):
        raise ValueError("Ongeldige wekker")
    if not value:
        return {}
    if (set(value) != {"time","days","relative","enabled","verse","reciter","rise","peak","ramp","seconds","volume"}
            or any(type(value[k]) is not bool for k in ("enabled","relative","rise"))
            or not isinstance(value["time"], str) or not re.fullmatch(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]",value["time"])
            or not isinstance(value["days"],list) or not 1<=len(value["days"])<=7
            or any(type(n) is not int or not 0<=n<=6 for n in value["days"])
            or not isinstance(value["reciter"],str) or value["reciter"] not in RECITERS
            or not isinstance(value["verse"],str) or not valid_verse(value["verse"])):
        raise ValueError("Controleer tijd, weekdagen en recitatie")
    for key, low, high in (("volume",1,100),("peak",1,100),("seconds",5,3600),("ramp",1,3600)):
        if type(value[key]) is not int or not low<=value[key]<=high:
            raise ValueError("Controleer het volume en de speelduur")
    if value["rise"] and (value["volume"]>=value["peak"] or value["ramp"]>value["seconds"]):
        raise ValueError("Controleer het eindvolume en de opbouwtijd")
    return {**value, "days":sorted(set(value["days"]))}


def validate_night_plan(plan):
    """Local prayer starts, ISO weekdays (Monday = 0), elapsed minutes for each step."""
    if plan == {}:
        return {}
    if not isinstance(plan, dict) or set(plan) != {"weekday", "weekend", "days", "prep", "prayer", "dua"}:
        raise ValueError("Ongeldige nachtindeling")
    days = plan["days"]
    if (not isinstance(days, list) or not 1 <= len(days) <= 7
            or any(type(day) is not int or not 0 <= day <= 6 for day in days)
            or len(set(days)) != len(days)):
        raise ValueError("Kies minimaal één weekdag.")
    for key in ("weekday", "weekend"):
        if not isinstance(plan[key], str) or not re.fullmatch(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]", plan[key]):
            raise ValueError("Kies een geldige tijd")
    for key, low, high in (("prep", 0, 30), ("prayer", 5, 75), ("dua", 0, 30)):
        n = plan[key]
        if type(n) is not int or not low <= n <= high or n % 5:
            raise ValueError("Ongeldige nachtindeling")
    return {**plan, "days":sorted(days)}


def tahajjud_window(events, night, offset, program=None, zone=None, plan=None):
    """Match the official last-third event, its following Fajr and the requested alarm."""
    if type(offset) is not int or not 0 <= offset <= 120 or night.get("name") != NIGHT:
        return None
    start = timestamp(night.get("start"))
    if start is None:
        return None
    fajrs = (timestamp(e["start"]) for e in events if e["name"] == "fajr")
    fajr = min((f for f in fajrs if f and 0 < (f - start).total_seconds() <= 43200), default=None)
    if fajr and plan:
        # A saved plan replaces only the timing, never the sound or speaker.
        zone = zone or fajr.tzinfo
        day = fajr.astimezone(zone).weekday()
        clock = plan["weekend" if day >= 5 else "weekday"]
        prayer = program_time({"days":plan["days"], "time":clock, "enabled":True, "relative":False},
                              fajr, start, zone, night=True)
        if prayer is None or prayer.strftime("%H:%M") != clock:
            return None
        # Use elapsed time across clock changes, not naive wall-clock subtraction.
        wake = datetime.fromtimestamp(prayer.timestamp() - 60 * plan["prep"], zone)
        end = datetime.fromtimestamp(prayer.timestamp() + 60 * (plan["prayer"] + plan["dua"]), zone)
        if wake.timestamp() < start.timestamp() or end.timestamp() > fajr.timestamp():
            return None
        return {"start":start, "wake":wake, "prayer":prayer, "end":end, "fajr":fajr}
    wake = start + timedelta(minutes=offset)
    if fajr and program:
        wake = program_time(program, fajr, wake, zone or fajr.tzinfo, night=True)
    if fajr is None or not wake or wake < start or wake >= fajr:
        return None
    return {"start": start, "wake": wake, "fajr": fajr}


def tahajjud_at(events, night, offset):
    window = tahajjud_window(events, night, offset)
    return window["wake"] if window else None


def next_tahajjud_window(events, now, offset, program=None, plan=None):
    windows = (tahajjud_window(events, e, offset, program, now.tzinfo, plan) for e in events if e["name"] == NIGHT)
    return min((w for w in windows if w and w["wake"].timestamp() >= now.timestamp()),
               key=lambda w: w["wake"].timestamp(), default=None)


def next_tahajjud_wake(events, now, offset):
    window = next_tahajjud_window(events, now, offset)
    return window["wake"] if window else None


def migrate_device_settings(settings, stored):
    """Preserve old single-device settings. Invalid new data disarms automation."""
    old_tv = settings.get("tv")
    tvs = settings.get("tvs") if "tvs" in stored else ([old_tv] if old_tv else [])
    if not isinstance(tvs,list) or len(tvs)>20 or any(not isinstance(x,str) or not re.fullmatch(r"media_player\.[a-z0-9_]+",x) for x in tvs):
        tvs=[]; settings["tv_manual"]=settings["tv_prayer"]=False
    settings["tvs"]=list(dict.fromkeys(tvs))
    settings["tv"]=settings["tvs"][0] if settings["tvs"] else ""
    scenes=settings.get("prayer_scenes")
    if settings.get("scene_mode") not in ("shared","per_prayer") or not isinstance(scenes,dict) or any(k not in PRAYERS or not isinstance(v,str) or (v and not re.fullmatch(r"scene\.[a-z0-9_]+",v)) for k,v in scenes.items()):
        settings["scene_mode"]="shared"; settings["prayer_scenes"]={}; settings["scene_enabled"]=False
    offset=settings.get("tahajjud_offset")
    if type(offset) is not int or not 0<=offset<=120:
        settings["tahajjud_offset"]=0; settings["tahajjud_enabled"]=False
    for kind in ("fajr", "adhan"):
        fallback, favorites = kind + "_url", kind + "_favorites"
        if str(settings.get(fallback, "")).startswith("media-source://mawaqit/"):
            settings[fallback] = ""
        if isinstance(settings.get(favorites), list):
            settings[favorites] = [
                entry for entry in settings[favorites]
                if not isinstance(entry, dict)
                or not str(entry.get("url", "")).startswith("media-source://mawaqit/")
            ]
    return settings


def alarm_jobs(events, now, settings, ramadan, fasting_day=None):
    """Return nearby due jobs only. Never replay old events. Date-based dedup keys."""
    enabled = set(settings["modules"])
    jobs = []
    for e in events:
        name, start = e["name"], timestamp(e["start"])
        day = start.astimezone(now.tzinfo).date().isoformat()
        candidates = []
        night_window = None
        if name in PRAYERS:
            if 1 in enabled and settings["adhan_enabled"]:
                candidates.append(("adhan", start, 0))
            if 11 in enabled and settings["scene_enabled"] and scene_for(settings,name):
                candidates.append(("scene", start, 3))
            if (name == "fajr" and 2 in enabled and settings["suhoor_enabled"]
                    and (ramadan(start.astimezone(now.tzinfo).date()) if callable(ramadan) else ramadan)):
                # Ramadan is scheduled by the local Fajr date, including old programs with a weekday subset.
                wake = program_time(settings.get("suhoor_program"), start,
                                    suhoor_at(events,start,settings["suhoor_minutes"],now.tzinfo), now.tzinfo, daily=True)
                if wake:
                    candidates.append(("suhoor",wake,1))
        if (name == "fajr" and 15 in enabled and settings["fast_alarm_enabled"] and fasting_day
                and fasting_day(start.astimezone(now.tzinfo).date())):
            wake = program_time(settings.get("fast_alarm_program"), start, suhoor_at(events,start,settings["fast_alarm_minutes"],now.tzinfo), now.tzinfo)
            if wake:
                candidates.append(("fast_wake",wake,3))
        if name == NIGHT and 10 in enabled and settings["tahajjud_enabled"]:
            night_window=tahajjud_window(events,e,settings.get("tahajjud_offset",0),settings.get("tahajjud_program"),now.tzinfo,settings.get("tahajjud_plan"))
            if night_window: candidates.append(("tahajjud",night_window["wake"],2))
        for kind, at, priority in candidates:
            if 0 <= now.timestamp()-at.timestamp() <= 20:
                job={"key":f"{kind}:{name}:{day}","at":at.timestamp(),"kind":kind,"name":name,"priority":priority}
                if night_window:
                    fajr=night_window["fajr"].astimezone(now.tzinfo)
                    job.update(key=f"tahajjud:fajr:{fajr.date()}", night_end=fajr.timestamp())
                jobs.append(job)
    return sorted(jobs,key=lambda item:item["priority"])


def already_scheduled(job, ledger):
    if job["key"] in ledger:
        return True
    if "night_end" in job:
        # Through 0.7.11 the key used the civil date of the start of the last third.
        end = job["night_end"]
        return any(key.startswith(f"tahajjud:{NIGHT}:") and end-43200 <= fired < end
                   for key, fired in ledger.items())
    return False


def suhoor_at(events, fajr, minutes, zone):
    # Subtract elapsed minutes across clock changes, regardless of timestamp offsets.
    wake = datetime.fromtimestamp(fajr.timestamp() - minutes * 60, zone)
    if wake.date() < fajr.astimezone(zone).date():
        # An offset crossing midnight must still fall in the night before this Fajr.
        has_sunset = any(
            (sunset := timestamp(event["start"])).astimezone(zone).date() == wake.date()
            and sunset.timestamp() <= wake.timestamp()
            for event in events if event["name"] == "maghrib"
        )
        if not has_sunset:
            return None
    return wake


def next_suhoor_wake(events, now, settings, ramadan, *, daily=True):
    for event in events:
        if event["name"] != "fajr":
            continue
        fajr = timestamp(event["start"])
        wake = program_time(settings.get("suhoor_program"), fajr,
                            suhoor_at(events,fajr,settings["suhoor_minutes"],now.tzinfo), now.tzinfo, daily=daily)
        if wake and wake.timestamp() >= now.timestamp() and ramadan(fajr.astimezone(now.tzinfo).date()):
            return wake
    return None


def valid_media(value):
    if not value:
        return True
    p = urlparse(value)
    return ((p.scheme in ("http","https") and bool(p.netloc) and not p.username and not p.password) or
            (p.scheme == "media-source" and p.netloc in ("mawaqit", "media_source") and bool(p.path)))


def catalog_adhan(ident):
    if not isinstance(ident,str):
        raise ValueError("Onbekende adhan")
    row=next((x for x in ADHAN_CATALOG if x["id"]==ident),None)
    if row is None:
        raise ValueError("Onbekende adhan")
    return row


def seed_adhan(settings):
    """Populate only untouched, empty lists once. Preserve custom URLs and explicit silence."""
    for kind, row in LOCAL_ADHAN.items():
        key = kind + "_favorites"
        fallback = kind + "_url"
        if settings.get(key) == [] and settings.get(fallback) == DEFAULTS[fallback]:
            settings[key] = [row.copy()]


def validate_adhan_source(kind,url):
    """Validate media for the prayer list explicitly chosen by the household admin."""
    if kind in LOCAL_ADHAN and url == LOCAL_ADHAN[kind]["url"]:
        return url
    if kind not in ("fajr","adhan") or not isinstance(url,str) or len(url)>1000 or not valid_media(url) or any(c.isspace() for c in url):
        raise ValueError("Ongeldige audiobron")
    if url.startswith("media-source://mawaqit/"):
        raise ValueError("Kies een Assabile-opname of eigen audiobron")
    return url


def validate_adhan_favorites(value,kind=None):
    """Two independent lists of explicitly configured user media sources."""
    if not isinstance(value,list) or len(value)>30:
        raise ValueError("Maximaal 30 favorieten per lijst")
    result=[]
    for item in value:
        if not isinstance(item,dict) or set(item)!={"name","url"}:
            raise ValueError("Ongeldige adhanfavoriet")
        name,url=item["name"],item["url"]
        if not isinstance(name,str) or not 1<=len(name.strip())<=80 or any(ord(c)<32 for c in name):
            raise ValueError("Geef de adhan een naam van maximaal 80 tekens")
        if not isinstance(url,str) or not 1<=len(url)<=1000 or (not valid_media(url) and not any(x["url"] == url for x in LOCAL_ADHAN.values())) or any(c.isspace() for c in url):
            raise ValueError("Ongeldige audio-URL of media-ID")
        if kind is not None: validate_adhan_source(kind,url)
        if any(x["url"]==url for x in result):
            raise ValueError("Deze adhan staat al in deze lijst")
        result.append({"name":name.strip(),"url":url})
    return result


def toggle_catalog_favorite(settings, value):
    if not isinstance(value, dict) or set(value) != {"id", "kind"} or value["kind"] not in ("fajr", "adhan"):
        raise ValueError("Ongeldige adhanfavoriet")
    row = catalog_adhan(value["id"])
    kind = value["kind"]
    key = kind + "_favorites"
    items = settings.get(key, [])
    if any(entry["url"] == row["url"] for entry in items):
        return {key: [entry for entry in items if entry["url"] != row["url"]]}
    other_kind = "adhan" if kind == "fajr" else "fajr"
    other_key = other_kind + "_favorites"
    patch = {key: validate_adhan_favorites([*items, {"name": row["name"], "url": row["url"]}], kind)}
    other = settings.get(other_key, [])
    if any(entry["url"] == row["url"] for entry in other):
        patch[other_key] = [entry for entry in other if entry["url"] != row["url"]]
    return patch


def choose_adhan(settings, kind, chooser=random.choice, previous=None):
    if kind not in ("adhan","fajr"):
        raise ValueError("Onbekend adhantype")
    favorites=validate_adhan_favorites(settings.get(kind+"_favorites",[]),kind)
    if not favorites:
        return validate_adhan_source(kind,settings.get(kind+"_url",""))
    candidates=[x for x in favorites if x["url"]!=previous] or favorites
    return chooser(candidates)["url"]


def prune_adhan_choices(raw,now):
    if not isinstance(raw,dict): return {}
    result={}
    for key,value in raw.items():
        if not isinstance(key,str) or not re.fullmatch(r"adhan:(fajr|dhuhr|asr|maghrib|isha):\d{4}-\d{2}-\d{2}",key): continue
        if not isinstance(value,dict) or set(value)!={"url","at"}: continue
        at=value["at"]
        if type(at) not in (int,float) or not now-7*86400<=at<=now: continue
        kind="fajr" if key.split(":")[1]=="fajr" else "adhan"
        try:
            url=validate_adhan_source(kind,value["url"])
            if url: result[key]={"url":url,"at":at}
        except ValueError: continue
    return dict(sorted(result.items(),key=lambda x:x[1]["at"])[-40:])


def select_adhan_for_event(settings,kind,key,history,now,chooser=random.choice):
    """Pure event selection. Persist returned history BEFORE sending HA commands.
    One choice for all targets, avoid the most recent track of the same kind.
    The separate existing execution ledger prevents repeated playback/retries.
    """
    history=prune_adhan_choices(history,now)
    expected="fajr" if key.startswith("adhan:fajr:") else "adhan"
    if kind!=expected or not re.fullmatch(r"adhan:(fajr|dhuhr|asr|maghrib|isha):\d{4}-\d{2}-\d{2}",key):
        raise ValueError("Ongeldig adhanmoment")
    if key in history: return history[key]["url"],history
    previous=max((v for k,v in history.items() if ("fajr" if k.split(":")[1]=="fajr" else "adhan")==kind),key=lambda v:v["at"],default={})
    url=choose_adhan(settings,kind,chooser,previous.get("url"))
    if not url: raise ValueError("Geen bron voor dit adhantype ingesteld")
    history[key]={"url":url,"at":now}
    return url,prune_adhan_choices(history,now)


def validate_theme(value):
    """Strict, full theme object; only known enums and six-digit hex colors."""
    if not isinstance(value, dict) or set(value) != set(THEME_DEFAULT):
        raise ValueError("Ongeldig themapalet")
    if value["preset"] not in THEME_PRESETS or value["mode"] not in ("light", "dark", "auto", "sun"):
        raise ValueError("Onbekend thema of weergavemodus")
    for key in set(THEME_DEFAULT) - {"preset", "mode"}:
        if not isinstance(value[key], str) or not re.fullmatch(r"#[0-9a-fA-F]{6}", value[key]):
            raise ValueError(f"Ongeldige themakleur: {key}")
    return {k: v.lower() if k not in ("preset", "mode") else v for k,v in value.items()}


WIDGET_MODULES = {
    **WALL_MODULES, "brand": 17, "status": 1, "profiles": 17, "mode": 17,
    "live_makkah": 17, "live_madinah": 17, "radio": 26, "studio": 3,
    "fast_wake": 15, "verse_wake": 27, "calendar": 6, "leaderboard": 25, "arch": 1,
    "analog": 17, "makkah_time": 17, "week_strip": 17, "year_progress": 17,
    "daylight": 1, "fast_span": 1, "prayer_span": 1, "iqama_left": 1, "sunrise_left": 1,
    "kahf_left": 14, "night_left": 10, "letters_three": 13, "dhikr_three": 7, "verse_next": 3,
}


def validate_wall_display(value):
    """Empty means use the previously saved v1 grid. Units are thousandths of the viewport."""
    from .const import PREMIUM_THEMES
    if value == {}:
        return {}
    if (not isinstance(value, dict) or set(value) - {"dynamic"} != {"layout", "theme", "mode", "widgets"}
            or type(value.get("dynamic", False)) is not bool
            or value["layout"] not in ("panorama", "focus", "listening", "family", "free")
            or value["theme"] not in ("inherit", *PREMIUM_THEMES)
            or value["mode"] not in ("inherit", "light", "dark", "auto", "sun")):
        raise ValueError("Ongeldige weergave voor het wanddisplay")
    widgets = value["widgets"]
    if not isinstance(widgets, list) or not 1 <= len(widgets) <= len(WIDGET_MODULES):
        raise ValueError("Kies ten minste één widget")
    seen = set()
    for w in widgets:
        if not isinstance(w, dict) or set(w) != {"kind", "x", "y", "w", "h", "look"}:
            raise ValueError("Ongeldige widget")
        kind = w["kind"]
        if not isinstance(kind, str) or kind not in WIDGET_MODULES or kind in seen:
            raise ValueError("Onbekende of dubbele widget")
        if (w["look"] not in ("clear", "glass", "solid", "compact", "wide")
                or any(type(w[k]) is not int or w[k] < 0 for k in ("x", "y", "w", "h"))
                or w["w"] < 45 or w["h"] < 45 or w["x"] + w["w"] > 1000 or w["y"] + w["h"] > 1000):
            raise ValueError("Widget past niet op het scherm")
        seen.add(kind)
    return copy.deepcopy(value)


def validate_wall_layout(value):
    if not isinstance(value, list) or len(value) > len(WALL_MODULES):
        raise ValueError("Ongeldige wandindeling")
    seen = set()
    for block in value:
        if not isinstance(block, dict) or set(block) != {"kind", "width", "height"}:
            raise ValueError("Ongeldige wandbouwsteen")
        kind = block["kind"]
        if not isinstance(kind, str) or kind not in WALL_MODULES or kind in seen:
            raise ValueError("Onbekende of dubbele wandbouwsteen")
        if any(type(block[key]) is not int or not 1 <= block[key] <= 3 for key in ("width", "height")):
            raise ValueError("Kies een afmeting van 1 tot 3")
        seen.add(kind)
    return [dict(block) for block in value]


def validate_settings(current, patch, catalog):
    """Only allow known config keys, allowed discovered entities and bounded values."""
    if not isinstance(patch, dict) or set(patch)-set(DEFAULTS):
        raise ValueError("Onbekende instelling")
    result = copy.deepcopy(current)
    domains = {"calendar":"calendars", "hijri_month":"sensors", "hijri_day":"sensors", "hijri_year":"sensors", "tv":"tvs", "scene":"scenes", "tts":"tts"}
    domains.update(fast_alarm_speaker="speakers", kahf_speaker="speakers")
    for key,value in patch.items():
        default = DEFAULTS[key]
        if key == "verse_schedule":
            raise ValueError("Gebruik de versplanning in Quran Studio.")
        elif key == "tahajjud_plan":
            value = validate_night_plan(value)
        elif key in ("suhoor_program","tahajjud_program","fast_alarm_program"):
            value = validate_program(value)
            if key == "suhoor_program" and value:
                value["days"] = list(range(7))
        elif key == "wall_display":
            value = validate_wall_display(value)
        elif key == "wall_layout":
            value = validate_wall_layout(value)
        elif key in ("jumua_time", "kahf_time"):
            optional = key == "jumua_time"
            if not isinstance(value, str) or not ((optional and value == "") or re.fullmatch(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]", value)):
                raise ValueError("Kies een geldige tijd")
        elif key == "sadaqah_projects":
            if not isinstance(value,list) or any(project not in default for project in value):
                raise ValueError("Onbekend project")
            value = [project for project in default if project in value]
        elif key == "fast_alarm_dates":
            if not isinstance(value,list) or len(value)>366 or not all(isinstance(d,str) and date.fromisoformat(d).isoformat()==d for d in value):
                raise ValueError("Ongeldige wekdatum")
            value = sorted(set(value))
        elif key == "kahf_track":
            if not isinstance(value, str) or value not in KAHF_TRACKS:
                raise ValueError("Onbekende Al-Kahf-opname")
        elif key == "calendar_anchor":
            value = validate_anchor(value)
        elif key == "calendar_method":
            if value not in METHODS: raise ValueError("Ongeldige Hijri-rekenmethode")
        elif key == "header_mode":
            if value not in ("inherit", "light", "dark", "auto", "sun"):
                raise ValueError("Ongeldige weergave")
        elif key == "card_colors":
            if value not in ("theme", "original"):
                raise ValueError("Ongeldige weergave")
        elif key == "card_motion":
            if value not in ("off", "calm", "lively"):
                raise ValueError("Ongeldige weergave")
        elif key in VISUAL_OPTIONS:
            if value not in VISUAL_OPTIONS[key]:
                raise ValueError("Ongeldige weergave")
        elif key == "theme":
            value = validate_theme(value)
        elif key == "language":
            if not isinstance(value,str) or value not in LANGUAGES: raise ValueError("Ongeldige taal")
        elif key == "currency":
            if not isinstance(value,str) or value not in CURRENCIES: raise ValueError("Ongeldige valuta")
        elif isinstance(default,bool):
            if type(value) is not bool: raise ValueError(key)
        elif key in domains:
            if not isinstance(value,str) or (value and value not in {e["id"] for e in catalog[domains[key]]}): raise ValueError(f"Ongeldig apparaat: {key}")
        elif key in ("adhan_favorites","fajr_favorites"):
            value=validate_adhan_favorites(value,key.removesuffix("_favorites"))
        elif key == "tvs":
            known={e["id"] for e in catalog["tvs"]} | set(current.get("tvs",[]))
            if not isinstance(value,list) or len(value)>20 or any(not isinstance(x,str) or x not in known for x in value): raise ValueError("Ongeldige televisies")
            value=list(dict.fromkeys(value))
        elif key == "prayer_scenes":
            known={e["id"] for e in catalog["scenes"]} | set(current.get("prayer_scenes",{}).values())
            if not isinstance(value,dict) or any(k not in PRAYERS or not isinstance(v,str) or (v and v not in known) for k,v in value.items()): raise ValueError("Ongeldige gebedsscènes")
            value={k:v for k,v in value.items() if v}
        elif key == "speaker_aliases":
            known = {row["id"] for row in catalog["speakers"]} | set(current.get(key, {}))
            if not isinstance(value, dict) or len(value) > 200 or any(
                entity not in known or not isinstance(label, str) or not 1 <= len(label.strip()) <= 48
                or not label.isprintable() for entity, label in value.items()
            ):
                raise ValueError("Ongeldige speakernaam")
            value = {entity: label.strip() for entity, label in value.items()}
        elif key in ("speaker_menu","tv_menu"):
            domain="tvs" if key=="tv_menu" else "speakers"
            known={row["id"] for row in catalog[domain]} | set(current.get(key) or [])
            if not isinstance(value,list) or any(not isinstance(i,str) or i not in known for i in value):
                raise ValueError("Ongeldige speakerkeuze")
            value=list(dict.fromkeys(value))
        elif key == "fast_alarm_volumes":
            from .multiroom import valid_group_level
            known={row["id"] for row in catalog["speakers"]} | set(current.get(key,{}))
            if not isinstance(value,dict) or any(not isinstance(i,str)
                    or (i not in known and not valid_group_level(i,catalog["speakers"]))
                    or type(v) is not int or not 0<=v<=100 for i,v in value.items()):
                raise ValueError("Kamervolume moet tussen 0 en 100 liggen")
        elif key == "multiroom":
            from .multiroom import validate_routes
            value=validate_routes(value,current.get(key,{}),catalog["speakers"])
        elif key in ("speakers","kahf_speakers","suhoor_speakers","tahajjud_speakers","fast_alarm_speakers"):
            known = {e["id"] for e in catalog["speakers"]} | set(current.get(key, []))
            if not isinstance(value,list) or len(value)>30 or any(not isinstance(x,str) or x not in known for x in value): raise ValueError("Ongeldige speakers")
            value = list(dict.fromkeys(value))
        elif key == "modules":
            if not isinstance(value,list) or any(type(x) is not int or x not in {m[0] for m in MODULES} for x in value): raise ValueError("Ongeldige modules")
            value = sorted(set(value)|{20})
        elif isinstance(default,int):
            lo,hi = {"suhoor_minutes":(1,180),"fast_alarm_minutes":(1,180),"prayer_minutes":(0,30),"tahajjud_offset":(0,120),"scene_transition":(0,120),"scene_restore_minutes":(0,180)}.get(key,(0,100))
            if type(value) is not int or not lo<=value<=hi: raise ValueError(key)
        elif isinstance(default,str):
            if not isinstance(value,str) or len(value)>1000: raise ValueError(key)
            if key.endswith("_url") and not valid_media(value) and not (key in ("suhoor_url","fast_alarm_url","tahajjud_url") and (managed_name(value) or re.fullmatch(r"alarm:(?:0[1-9]|10)",value))): raise ValueError("Gebruik een geldige audio-URL of MAWAQIT media-ID")
            if key in ("fajr_url","adhan_url"): value=validate_adhan_source(key.removesuffix("_url"),value)
            if key == "scene_mode" and value not in ("shared","per_prayer"): raise ValueError(key)
            if key == "name" and not (1<=len(value.strip())<=60): raise ValueError(key)
        result[key] = value
    if "tahajjud_plan" in patch and not result["tahajjud_plan"]:
        # Do not silently resume an older alarm when removing the weekly schedule.
        result["tahajjud_enabled"] = False
    if result.get("calendar_anchor") and result["calendar_anchor"]["method"] != result["calendar_method"]:
        raise ValueError("De lokale maandstart hoort bij een andere rekenmethode")
    if "tvs" in patch:
        result["tv"]=result["tvs"][0] if result["tvs"] else ""
    elif "tv" in patch:
        result["tvs"]=[result["tv"]] if result["tv"] else []
    if result.get("tv_menu") is not None:
        if "tv_menu" not in patch and ("tvs" in patch or "tv" in patch) and any(tv not in result["tv_menu"] for tv in result["tvs"]):
            raise ValueError("Kies eerst de televisie in de algemene instellingen.")
        result["tvs"]=[tv for tv in result["tvs"] if tv in result["tv_menu"]]
        result["tv"]=next(iter(result["tvs"]),"")
    if not result.get("tvs"):
        result["tv_manual"]=result["tv_prayer"]=False
    if not any(scene_for(result,p) for p in PRAYERS):
        result["scene_enabled"]=False
    # Never leave background actions armed after their module is switched off.
    for module,keys in {1:["adhan_enabled"],2:["suhoor_enabled"],5:["tv_manual","tv_prayer"],10:["tahajjud_enabled"],11:["scene_enabled"],15:["fast_alarm_enabled"],14:["kahf_enabled"]}.items():
        if module not in result["modules"]:
            for key in keys: result[key]=False
    if result["fast_alarm_enabled"] and not (result["fast_alarm_dates"] and result["fast_alarm_speaker"] and (result["tts"] or result["fast_alarm_url"])):
        raise ValueError("Kies een wekdatum, speaker en wekbron")
    if "kahf_speakers" in patch:
        result["kahf_speaker"] = next(iter(result["kahf_speakers"]), "")
        if not result["kahf_speakers"]:
            result["kahf_enabled"] = False
    elif "kahf_speaker" in patch:
        result["kahf_speakers"] = [result["kahf_speaker"]] if result["kahf_speaker"] else []
        if not result["kahf_speakers"]:
            result["kahf_enabled"] = False
    if result["kahf_enabled"] and not result["kahf_speaker"]:
        raise ValueError("Kies een speaker voor Al-Kahf")
    return result
