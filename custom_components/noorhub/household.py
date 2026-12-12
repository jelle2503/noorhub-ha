"""Local household profiles, voluntary scores and personal alarm preferences."""
from datetime import date, timedelta
from uuid import uuid4

ACTIVITIES = {"fajr": 1, "dhuhr": 1, "asr": 1, "maghrib": 1, "isha": 1,
              "ramadan": 2, "tahajjud": 10, "kahf": 14, "khutbah": 14, "fast": 15}
BASE = "self"
PRAYERS = tuple(name for name, module in ACTIVITIES.items() if module == 1)

ALARM_DEFAULTS = {"fast_alarm_dates": [], "fast_alarm_speakers": [], "fast_alarm_url": "alarm:03",
                  "fast_alarm_minutes": 45, "fast_alarm_volume": 25, "fast_alarm_volumes": {}}

def identity(account, member, families):
    if member == BASE:
        return account
    if member not in families.get(account, {}).get("members", {}):
        raise ValueError("Onbekend gezinsprofiel")
    return account + "/" + member

def prayer_marks(value):
    """Old entries recorded a completed prayer and a count of extra rakaat."""
    if type(value) is int:
        return {"fard": True, "sunnah": value > 0}
    return {kind: bool((value or {}).get(kind)) for kind in ("fard", "sunnah")}


def points(days):
    total = 0
    for stamp, events in days.items():
        for value in events.values():
            total += sum(prayer_marks(value).values()) if isinstance(value, dict) else 1 + value
        # Keep the scores of past days that use only the original count-based entries.
        if any(isinstance(events.get(name), dict) for name in PRAYERS):
            marks = [prayer_marks(events.get(name)) for name in PRAYERS]
            if all(any(row.values()) for row in marks): total += 2
            if all(row["fard"] for row in marks): total += 3
        if "ramadan" in events:
            previous = (date.fromisoformat(stamp) - timedelta(days=1)).isoformat()
            total += int("ramadan" in days.get(previous, {}))
    return total

def visible(family, member, competition_available=True):
    names = {BASE: family.get("name", "Mijn profiel"), **family.get("members", {})}
    enabled = competition_available and len(names) > 1 and family.get("competition", False)
    personal = family.get("preferences", {}).get(member, {})
    return {"members": names, "active": member, "competition": enabled, "preferences": personal,
            "own_scores": family.get("scores", {}).get(member, {}),
            "today_scores": family.get("scores", {}).get(member, {}) if enabled else {},
            "board": sorted(({"name": name, "points": points(family.get("scores", {}).get(key, {}))}
                             for key, name in names.items()), key=lambda row: -row["points"]) if enabled else []}

def update(family, member, action, value, today, active):
    if action=="family_name" and isinstance(value,dict):
        if set(value)!={"member","name"} or not isinstance(value["member"],str) or value["member"] not in {BASE,*family.get("members",{})}:
            raise ValueError("Onbekend gezinsprofiel")
        member,value=value["member"],value["name"]
    if action in ("family_add","family_name"):
        if not isinstance(value,str) or not 1 <= len(value.strip()) <= 45:
            raise ValueError("Vul een naam van maximaal 45 tekens in")
        value=value.strip()
        members=family.setdefault("members",{})
        if value.casefold() in {n.casefold() for k,n in visible(family,member)["members"].items()
                                if action=="family_add" or k!=member}:
            raise ValueError("Deze naam is al in gebruik")
        if action=="family_add":
            if len(members)>=15: raise ValueError("Maximaal 16 profielen")
            members[uuid4().hex]=value
        elif member==BASE: family["name"]=value
        else: members[member]=value
    elif action=="family_competition":
        if type(value) is not bool or (value and (not family.get("members") or not active(25))):
            raise ValueError("Activeer de module en maak minstens twee profielen")
        family["competition"]=value
    elif action=="family_score":
        if not active(25) or not family.get("competition") or not family.get("members") or not isinstance(value,dict):
            raise ValueError("Gezinscompetitie is uitgeschakeld")
        event=value.get("event")
        if event not in ACTIVITIES or not active(ACTIVITIES[event]) or type(value.get("enabled")) is not bool:
            raise ValueError("Onbekende activiteit")
        if event in ("kahf","khutbah") and today.weekday()!=4: raise ValueError("Alleen op vrijdag")
        stamp=today.isoformat()
        if value.get("day",stamp)!=stamp: raise ValueError("Vernieuw de kaart voor de nieuwe dag.")
        enabled=value["enabled"]
        kind=value.get("kind")
        units=value.get("units",0)
        if type(units) is not int or not 0<=units<=100 or (event not in PRAYERS and units):
            raise ValueError("Ongeldige registratie")
        if kind is not None and (event not in PRAYERS or kind not in ("fard","sunnah") or "units" in value):
            raise ValueError("Kies Fard of Sunnah.")
        scores=family.setdefault("scores",{}).setdefault(member,{})
        events=scores.setdefault(stamp,{})
        if event in PRAYERS:
            if kind is None:  # Previous dashboard versions sent one button and a rakaat count.
                marks={"fard":enabled,"sunnah":enabled and units>0}
            else:
                marks=prayer_marks(events.get(event))
                marks[kind]=enabled
            if any(marks.values()): events[event]=marks
            else: events.pop(event,None)
        elif enabled: events[event]=0
        else: events.pop(event,None)
        if not events: scores.pop(stamp,None)
    elif action=="family_dhikr":
        if not active(7) or value not in ("tasbih","tahmid","takbir","tahlil"):
            raise ValueError("Onbekende dhikr")
        family.setdefault("preferences",{}).setdefault(member,{})["dhikr"]=value
    else: raise ValueError("Onbekende gezinsactie")
