"""Opt-in study plans. Store dates on the HA clock and never publish personal logs."""
from datetime import date, datetime, time, timedelta
import re
from uuid import uuid4

from . import household
from .engine import next_tahajjud_window
from .learning import STUDY_PATHS
from .multiroom import route_selection

TEMPLATES = frozenset("""
    verses surah path dua juz ramadan quiz familytime listen repeat arabic
    names reflection biography charity dhikr study gratitude teach custom
""".split())
UNITS = frozenset("verses surahs paths duas juz questions evenings minutes repeats words names pages lessons deeds days sessions custom".split())
LINKS = {"verses": "verses", "path": "paths", "dua": "duas", "repeat": "repeats"}
CYCLES = ("day", "week", "month", "once", "ramadan", "range")
INVALID = "Ongeldige instellingen"
MAX_TARGET = 999999


def _text(v, length):
    if (not isinstance(v, str) or len(v) > length or
            any(ord(c) < 32 or 0x202a <= ord(c) <= 0x202e or 0x2066 <= ord(c) <= 0x2069 for c in v)):
        raise ValueError(INVALID)
    return v.strip()


def _number(v, minimum=0, maximum=MAX_TARGET):
    if type(v) is not int or not minimum <= v <= maximum:
        raise ValueError(INVALID)
    return v


def validate(data, shared):
    fields = {"template","title","detail","target","unit","label","cycle","start","end",
              "evenings","automatic","reminder"}
    if not isinstance(data, dict) or set(data) != fields:
        raise ValueError(INVALID)
    row = {k: _text(data[k], n) for k,n in (("title",72),("detail",200),("template",20),
           ("unit",16),("label",28),("cycle",12),("start",10),("end",10),("reminder",5))}
    if (row["template"] not in TEMPLATES or row["unit"] not in UNITS or row["cycle"] not in CYCLES
            or row["template"] == "custom" and not row["title"]
            or row["unit"] == "custom" and not row["label"]):
        raise ValueError(INVALID)
    if row["cycle"] == "range":
        try:
            lo, hi = (date.fromisoformat(row[k]) for k in ("start", "end"))
        except ValueError:
            raise ValueError(INVALID) from None
        if lo > hi or (hi-lo).days > 365 or lo.isoformat()!=row["start"] or hi.isoformat()!=row["end"]:
            raise ValueError(INVALID)
    else:
        row.update(start="",end="")
    if row["reminder"] and (shared or not re.fullmatch(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]",row["reminder"])):
        raise ValueError(INVALID)
    row["target"] = _number(data["target"],1)
    row["evenings"] = _number(data["evenings"],0,7)
    if row["cycle"]=="day" or (row["cycle"]=="week" and row["unit"]=="evenings"):
        row["evenings"] = 0
    if row["unit"] in ("days","evenings"):
        max_days = {"day":1,"week":7,"month":31,"ramadan":30,"once":366,
                    "range":(hi-lo).days+1 if row["cycle"]=="range" else 366}
        _number(row["target"],1,max_days[row["cycle"]])
    if type(data["automatic"]) is not bool or data["automatic"] and (
            shared or LINKS.get(row["template"]) != row["unit"]):
        raise ValueError(INVALID)
    row["automatic"] = data["automatic"]
    return row


def window(row, today, lunar):
    cycle = row["cycle"]
    if cycle == "range":
        return row["start"], row["end"]
    if cycle == "ramadan":
        if not lunar or lunar.get("month") != 9:
            return None, None
        return (today-timedelta(days=lunar["day"]-1)).isoformat(), today.isoformat()
    first = {"day": today, "week": today-timedelta(days=today.weekday()),
             "month":today.replace(day=1), "once":date.min}[cycle]
    return first.isoformat(), today.isoformat()


def view(block, member, today, lunar, shared):
    enabled = bool(block.get("enabled"))
    result = {"enabled":enabled, "today":today.isoformat(), "items":[]}
    if not enabled:
        return result
    key = today.isoformat()
    monday = today-timedelta(days=today.weekday())
    for uid, item in block.get("items",{}).items():
        row = item["config"]
        lo, hi = window(row,today,lunar)
        valid = bool(lo and lo <= key <= hi)
        sums = {}
        for day, entries in item.get("log",{}).items():
            if day <= key:
                sums[day] = sum(entries.values())
        unique = row["unit"] in ("days","evenings")
        current = [v for day,v in sums.items() if v and lo and lo<=day<=hi]
        nights = item.get("nights",{}) if row["evenings"] else sums
        week = [bool(nights.get((monday+timedelta(days=i)).isoformat())) for i in range(7)]
        result["items"].append({**row,"id":uid,"revision":item["revision"],"active":item["active"],
            "valid":valid, "hasHistory":bool(sums), "total":len(current) if unique else sum(current),
            "week":week, "todayDone":bool(sums.get(key)),
            "myNight":member in item.get("nights",{}).get(key,{}),
            "mine":item.get("log",{}).get(key,{}).get(member,0), "shared":shared})
    return result


def _bucket(family, member, shared):
    if shared:
        return family.setdefault("challenges",{})
    return family.setdefault("learning_goals",{}).setdefault(member,{})


def update(family, member, shared, command, today, lunar):
    """The caller holds the runtime lock. Mutate the copy to be committed atomically."""
    if not isinstance(command,dict):
        raise ValueError(INVALID)
    op = command.get("op")
    block = _bucket(family,member,shared)
    if op == "enable" and set(command)=={"op","value"} and type(command["value"]) is bool:
        block["enabled"] = command["value"]
        return
    if not block.get("enabled"):
        raise ValueError(INVALID)
    items = block.setdefault("items",{})
    if op == "create" and set(command)=={"op","config"}:
        if len(items)>=32:
            raise ValueError(INVALID)
        items[uuid4().hex] = {"config":validate(command["config"],shared),
                               "revision":1,"active":True,"log":{}}
        return
    uid = _text(command.get("id"),32)
    item = items.get(uid)
    keys = {"op","id","revision"}
    if not item or _number(command.get("revision"),1,2**53-1)!=item["revision"]:
        raise ValueError(INVALID)
    item["revision"] += 1
    if op == "delete" and set(command)==keys:
        del items[uid]
    elif op == "pause" and set(command)==keys:
        item["active"] = not item["active"]
    elif op == "edit" and set(command)==keys|{"config"}:
        row = validate(command["config"],shared)
        if item["log"] and (row["unit"],row["label"],row["template"]) != (
                item["config"]["unit"],item["config"]["label"],item["config"]["template"]):
            raise ValueError(INVALID)
        item["config"] = row
    elif op == "night" and set(command)==keys|{"day","amount"}:
        row=item["config"]
        lo,hi=window(row,today,lunar)
        key=today.isoformat()
        if (not row["evenings"] or not item["active"] or command["day"]!=key
                or not lo or not lo<=key<=hi):
            raise ValueError(INVALID)
        nights = item.setdefault("nights",{})
        if _number(command["amount"],0,1):
            nights.setdefault(key,{})[member]=1
        else:
            nights.get(key,{}).pop(member,None)
        item["nights"]={k:v for k,v in nights.items() if k>=(today-timedelta(days=7)).isoformat() and v}
    elif op == "log" and set(command)==keys|{"day","amount"}:
        row = item["config"]
        lo, hi = window(row,today,lunar)
        key = today.isoformat()
        if (not item["active"] or row["automatic"] or command["day"]!=key
                or not lo or not lo<=key<=hi):
            raise ValueError(INVALID)
        amount = _number(command["amount"],0,1 if row["unit"] in ("days","evenings") else MAX_TARGET)
        entries = item["log"].setdefault(key,{})
        if amount:
            entries[member] = amount
        else:
            entries.pop(member,None)
        if not entries:
            item["log"].pop(key)
    else:
        raise ValueError(INVALID)
    _trim(item,today)


def _trim(item,today):
    # Keep lifetime goals intact. Other periods never require more than a year of dates.
    if item["config"]["cycle"]!="once":
        cutoff = (today-timedelta(days=366)).isoformat()
        item["log"] = {day:values for day,values in item["log"].items() if day>=cutoff}


def erase(family,member):
    family.get("learning_goals",{}).pop(member,None)
    for item in family.get("challenges",{}).get("items",{}).values():
        for entries in item.get("nights",{}).values():
            entries.pop(member,None)
        for key,entries in list(item["log"].items()):
            entries.pop(member,None)
            if not entries:
                del item["log"][key]
        item["revision"] += 1


def automatic(family,member,day,lunar,action,value,before,after):
    """Credit only newly completed work, for opted-in personal goals."""
    block = family.get("learning_goals",{}).get(member,{})
    if not block.get("enabled"):
        return False
    if action=="knowledge_read":
        def count(p):
            return sum(set(refs).issubset(p.get("knowledge_read",[])) for refs in STUDY_PATHS.values())
        kind,delta="path",count(after)-count(before)
    elif action=="dua_learned":
        kind,delta="dua",len(after.get("dua_learned",[]))-len(before.get("dua_learned",[]))
    elif action=="journey":
        def count(p):
            return sum(b-a for a,b in (p.get("journey") or {}).get("done",[]))
        kind,delta="verses",count(after)-count(before)
    elif action=="hifz_review" and isinstance(value,dict) and value.get("result")=="remembered":
        kind,delta="repeat",1
    else:
        return False
    changed = False
    key=day.isoformat()
    for item in block.get("items",{}).values():
        row=item["config"]
        if not (delta and item["active"] and row["automatic"] and row["template"]==kind):
            continue
        lo,hi=window(row,day,lunar)
        if not lo or not lo<=key<=hi:
            continue
        entries=item["log"].setdefault(key,{})
        entries[member]=max(0,min(MAX_TARGET,entries.get(member,0)+delta))
        if not entries[member]:
            item["log"].pop(key)
        _trim(item,day)
        item["revision"]+=1
        changed=True
    return changed


def _next_verse(row,now):
    if not row.get("enabled"):
        return None
    clock=time.fromisoformat(row["time"])
    for n in range(8):
        day=now.date()+timedelta(days=n)
        if day.weekday() not in row["days"]:
            continue
        stamp=datetime.combine(day,clock,tzinfo=now.tzinfo)
        # A non-existent wall-clock time in spring will not ring.
        if stamp.timestamp()>=now.timestamp() and datetime.fromtimestamp(stamp.timestamp(),now.tzinfo)==stamp:
            return stamp
    return None


def alarm_overview(rt,account,now,catalog):
    """Read the actual schedulers. Never include a recording, reciter, verse or private goal."""
    from .profile_access import individual
    family=rt.families.get(account,{})
    devices=catalog.get("speakers",[])
    speakers={s["id"]:s for s in devices}
    fresh=bool(getattr(rt,"events",None)) and rt.fresh()
    dated,eligible=rt.calendar_policy(now,None)
    rows=[]
    def add(kind,at,targets,enabled=True):
        targets=list(dict.fromkeys(targets))
        expanded=set()
        missing=not targets
        for entity in targets:
            device=speakers.get(entity,{})
            missing |= not device or device.get("state") in ("unavailable","unknown")
            expanded.update(device.get("group") or [entity])
        rows.append({"member":member,"kind":kind,"at":at.isoformat() if at else None,
                     "targets":targets,"enabled":enabled,"missing":missing,"conflict":False,
                     "_outputs":expanded})
    for member in [household.BASE,*family.get("members",{})]:
        user=household.identity(account,member,rt.families)
        s=rt.effective_settings(user)
        assignment=family.get("wake_speakers",{}).get(member, None if member==household.BASE else "")
        target=[assignment] if assignment and individual(rt.settings,devices,assignment) else []
        prefs=family.get("preferences",{}).get(member,{})
        verse=prefs.get("verse_alarm")
        if 27 in s["modules"] and verse:
            add("verse",_next_verse(verse,now),target,verse.get("enabled",False))
        if 10 in s["modules"] and s["tahajjud_enabled"]:
            event=next_tahajjud_window(rt.events,now,s["tahajjud_offset"],
                  s.get("tahajjud_program"),s.get("tahajjud_plan")) if fresh else None
            add("tahajjud",event["wake"] if event else None,target)
        if 2 in s["modules"] and s["suhoor_enabled"]:
            add("suhoor",rt.suhoor_wake(now,eligible,user) if fresh else None,
                target if assignment is not None else route_selection(s,"suhoor",devices))
        if 15 in s["modules"]:
            for alarm in (s,prefs.get("alarm",{})):
                if alarm is s and not s["fast_alarm_enabled"]:
                    continue
                dates=[d for d in alarm.get("fast_alarm_dates",[]) if d>=now.date().isoformat()]
                if dates:
                    config={**household.ALARM_DEFAULTS,**alarm}
                    enabled=config.get("fast_alarm_program",{}).get("enabled",True)
                    add("fast",rt.fasting_wake(now,dated,config,dates) if fresh and enabled else None,
                        target if assignment is not None else route_selection(s,"fast_alarm",devices,config),
                        enabled)
    rows.sort(key=lambda r:datetime.fromisoformat(r["at"]).timestamp() if r["at"] else float("inf"))
    for i,row in enumerate(rows):
        if row["at"]:
            for other in rows[:i]:
                if (datetime.fromisoformat(row["at"]).timestamp()==datetime.fromisoformat(other["at"]).timestamp()
                        and row["_outputs"] & other["_outputs"]):
                    row["conflict"]=other["conflict"]=True
    for row in rows:
        del row["_outputs"]
    return rows
