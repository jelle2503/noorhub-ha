"""Local source-attributed pilot learning content and bounded progress.

The three dua texts are carried forward from the original pilot panel.
Rights/translation/phonetic/audio reviews are NOT implied by this register.
"""
from datetime import date, timedelta
import copy
import re
from .hadith_ids import HADITH_IDS

DUAS = (
    {"id":"dua-eating","title":"Voor het eten","arabic":"بِسْمِ اللَّهِ","transliteration":"Bismillāh","nl":"In de naam van Allah.","source":"Sahih al-Bukhari 5376","topics":["eten","dagelijks"],"keywords":["eten","maaltijd","food","eating"]},
    {"id":"dua-waking","title":"Bij het opstaan","arabic":"الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ","transliteration":"Al-ḥamdu lillāhi alladhī aḥyānā baʿda mā amātanā wa-ilayhi an-nushūr","nl":"Alle lof aan Allah die ons weer tot leven bracht nadat Hij ons liet sterven; tot Hem is de opstanding.","source":"Sahih al-Bukhari 6312","topics":["ochtend","dagelijks"],"keywords":["ochtend","slapen","wakker","morning","wake"]},
    {"id":"dua-knowledge","title":"Kennis","arabic":"رَبِّ زِدْنِي عِلْمًا","transliteration":"Rabbi zidnī ʿilmā","nl":"Mijn Heer, vermeerder mijn kennis.","source":"Koran 20:114","topics":["kennis","leren"],"keywords":["kennis","leren","studie","knowledge","study"]},
)
DUA_IDS = {d["id"] for d in DUAS}
STUDY_PATHS = {"sunnah": ["58120","3706"], "conduct": ["4965","4564","6460"]}
STUDY_IDS = frozenset(ref for refs in STUDY_PATHS.values() for ref in refs)
RETENTION_DAYS = 90
# Locale-independent catalogue. Reading marks stay separate.
PRACTICE_IDS = frozenset(f"{chapter:02d}-{n}" for chapter in range(1, 25) for n in range(1, 6))
NAME_VIEWS = ("gate", "rose", "stars", "gallery", "study")
LEARNING_GATES = {"names_view":33,"names_favorites":33,"names_learned":33,"knowledge_step":22,"giving_day":23,"knowledge_read":22,"hadith_read":24,"dua_favorite":9,"dua_learned":9,"dhikr_history_enabled":7,"dhikr_history_clear":7,"hadith_favorite":4,"dua_daily_unlearned":9}

def valid_day(value):
    if not isinstance(value,str): return False
    try: return date.fromisoformat(value).isoformat()==value
    except ValueError: return False

def bounded_history(raw, today):
    if not isinstance(raw,dict): return {}
    cutoff=(today-timedelta(days=RETENTION_DAYS-1)).isoformat()
    end=today.isoformat()
    return {k:v for k,v in raw.items() if valid_day(k) and cutoff<=k<=end and type(v) is int and 0<v<=100000}

def retained_salah(history, today):
    """Keep registrations from today and the previous 29 local calendar days."""
    if not isinstance(history, dict):
        return {}
    first = (today - timedelta(days=29)).isoformat()
    last = today.isoformat()
    return {day: prayers for day, prayers in history.items()
            if valid_day(day) and first <= day <= last and isinstance(prayers, list) and prayers}


def retained_giving(days, today):
    start = (today - timedelta(days=6)).isoformat()
    return sorted({d for d in days if valid_day(d) and start <= d <= today.isoformat()}) if isinstance(days, list) else []


def normalize(personal, today):
    p=copy.deepcopy(personal)
    p["salah"] = retained_salah(p.get("salah"), today)
    for k in ("dua_favorites","dua_learned"):
        values=p.get(k,[])
        p[k]=sorted({x for x in values if isinstance(x,str) and x in DUA_IDS}) if isinstance(values,list) else []
    for key in ("names_favorites", "names_learned"):
        if key in p:
            items = p[key] if isinstance(p[key], list) else []
            p[key] = sorted({n for n in items if type(n) is int and 1 <= n <= 99})
    if p.get("names_view") not in NAME_VIEWS:
        p.pop("names_view", None)
    raw = p.get("knowledge_steps")
    steps = {}
    if isinstance(raw, dict):
        for key, row in raw.items():
            if (key in PRACTICE_IDS and isinstance(row, dict)
                    and type(row.get("step")) is int and 1 <= row["step"] <= 5
                    and valid_day(row.get("day"))):
                steps[key] = {"step": row["step"], "day": row["day"]}
    p["knowledge_steps"] = steps
    if not isinstance(p.get("knowledge_last"), str) or p["knowledge_last"] not in steps:
        p.pop("knowledge_last", None)
    # A flower only means someone chose to mark a day. No category, amount,
    # recipient, payment state, answers or automatic family points.
    p["giving_days"] = retained_giving(p.get("giving_days"), today)
    read = p.get("knowledge_read", [])
    p["knowledge_read"] = list(dict.fromkeys(x for x in read if isinstance(x,str) and x in STUDY_IDS)) if isinstance(read,list) else []
    raw = p.get("hadith_read", [])
    p["hadith_read"] = list(dict.fromkeys(x for x in raw if isinstance(x, str) and x in HADITH_IDS)) if isinstance(raw, list) else []
    raw=p.get("hadith_favorites",[])
    p["hadith_favorites"]=list(dict.fromkeys(x for x in raw if isinstance(x,str) and re.fullmatch(r"[1-9][0-9]{0,8}",x)))[:500] if isinstance(raw,list) else []
    p["dua_daily_unlearned"]=p.get("dua_daily_unlearned") is True
    pin=p.get("dua_daily_pin")
    if not isinstance(pin,dict) or pin.get("day")!=today.isoformat() or pin.get("mode") is not p["dua_daily_unlearned"] or not isinstance(pin.get("id"),str) or pin.get("id") not in DUA_IDS:
        p["dua_daily_pin"]={"day":today.isoformat(),"mode":p["dua_daily_unlearned"],"id":daily_dua(today,p)}
    p["dhikr_history_enabled"]=p.get("dhikr_history_enabled") is True
    p["dhikr_history"]=bounded_history(p.get("dhikr_history"),today)
    return p

def daily_dua(today,personal=None):
    personal=personal or {}
    options=[d for d in DUAS if not personal.get("dua_daily_unlearned") or d["id"] not in personal.get("dua_learned",[])] or list(DUAS)
    return options[(today-date(1970,1,1)).days % len(options)]["id"]

def view(personal,today):
    p=normalize(personal,today)
    return {"study_paths":copy.deepcopy(STUDY_PATHS),"duas":copy.deepcopy(DUAS),"dua_daily":p["dua_daily_pin"]["id"],"day":today.isoformat(),
            "dua_all_learned":len(p["dua_learned"])==len(DUAS),
            "content_languages":["ar","nl"],"review":"pilot_unreviewed","retention_days":RETENTION_DAYS}

def apply(personal, action, value, today, allowed_modules):
    """Return a new state, or reject before changing stored data."""
    p=normalize(personal,today)
    day=today.isoformat()
    if action=="dhikr":
        if 7 not in allowed_modules or type(value) is not int or value not in (-1,0,1):
            raise ValueError("Ongeldige of uitgeschakelde actie")
        before=p["dhikr"]
        p["dhikr"]=0 if value==0 else max(0,min(100000,before+value))
        if p["dhikr_history_enabled"] and value:
            delta=p["dhikr"]-before
            count=max(0,min(100000,p["dhikr_history"].get(day,0)+delta))
            if count: p["dhikr_history"][day]=count
            else: p["dhikr_history"].pop(day,None)
        return p
    if LEARNING_GATES.get(action) not in allowed_modules and not (action=="hadith_favorite" and (24 in allowed_modules or (22 in allowed_modules and isinstance(value,str) and value in STUDY_IDS))):
        raise ValueError("Ongeldige of uitgeschakelde actie")
    if action in ("dua_favorite","dua_learned"):
        if not isinstance(value,str) or value not in DUA_IDS: raise ValueError("Onbekende dua")
        key="dua_favorites" if action=="dua_favorite" else "dua_learned"
        items=set(p[key])
        if value in items: items.remove(value)
        else: items.add(value)
        p[key]=sorted(items)
    elif action == "names_view":
        if value not in NAME_VIEWS:
            raise ValueError("Onbekende namenweergave")
        p[action] = value
    elif action in ("names_learned", "names_favorites"):
        if type(value) is not int or not 1 <= value <= 99:
            raise ValueError("Ongeldig naamnummer")
        p[action] = sorted(set(p.get(action, [])) ^ {value})
    elif action == "giving_day":
        if type(value) is not bool:
            raise ValueError("Ongeldige dagmarkering")
        days = set(p["giving_days"])
        if value:
            days.add(day)
        else:
            days.discard(day)
        p["giving_days"] = sorted(days)
    elif action == "knowledge_step":
        if (not isinstance(value, dict) or set(value) != {"id", "step"}
                or not isinstance(value["id"], str) or value["id"] not in PRACTICE_IDS
                or type(value["step"]) is not int or not 1 <= value["step"] <= 5):
            raise ValueError("Onbekende lesstap")
        key, step = value["id"], value["step"]
        old = p["knowledge_steps"].get(key, {"step": 0})
        if step <= old["step"]:
            return p
        if (step != old["step"] + 1
                or (step == 4 and day <= old["day"])
                or (step == 5 and (today - date.fromisoformat(old["day"])).days < 7)):
            raise ValueError("De volgende stap is nog niet beschikbaar")
        # Both reviews are measured from the exercise. Existing step-4
        # records use their original completion date as the anchor.
        p["knowledge_steps"][key] = {"step": step, "day": old["day"] if step == 4 else day}
        p["knowledge_last"] = key
    elif action=="knowledge_read":
        if not isinstance(value,dict) or not isinstance(value.get("id"),str) or value["id"] not in STUDY_IDS or type(value.get("read")) is not bool:
            raise ValueError("Onbekende les")
        p["knowledge_read"] = [ref for ref in p["knowledge_read"] if ref != value["id"]]
        if value["read"]: p["knowledge_read"].append(value["id"])
    elif action == "hadith_read":
        if (not isinstance(value, dict) or not isinstance(value.get("id"), str)
                or value["id"] not in HADITH_IDS or type(value.get("read")) is not bool):
            raise ValueError("Onbekende hadith")
        p["hadith_read"] = [ref for ref in p["hadith_read"] if ref != value["id"]]
        if value["read"]:
            p["hadith_read"].append(value["id"])
    elif action=="hadith_favorite":
        if not isinstance(value,str) or (value not in HADITH_IDS and value not in p["hadith_favorites"]): raise ValueError("Onbekende hadith")
        items=p["hadith_favorites"]
        if value in items: items.remove(value)
        elif len(items)>=500: raise ValueError("Maximaal 500 hadithfavorieten")
        else: items.append(value)
    elif action=="dua_daily_unlearned":
        if type(value) is not bool: raise ValueError("Ongeldige instelling")
        p["dua_daily_unlearned"]=value
        if p["dua_daily_pin"]["mode"] is not value:
            p["dua_daily_pin"]={"day":day,"mode":value,"id":daily_dua(today,p)}
    elif action=="dhikr_history_enabled":
        if type(value) is not bool: raise ValueError("Ongeldige instelling")
        p["dhikr_history_enabled"]=value
    elif action=="dhikr_history_clear":
        if value is not True: raise ValueError("Bevestiging nodig")
        p["dhikr_history"]={}
    else: raise ValueError("Onbekende actie")
    return p
