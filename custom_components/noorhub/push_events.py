"""Local event selection. No network, profile names or free text in payloads."""
from datetime import datetime, time, timedelta
from hashlib import sha256
import re

from . import goals, household, profile_access
from .const import PRAYERS
from .engine import next_tahajjud_window, timestamp
from .push_text import LANGS

GROUPS = {
    "prayers": "pre start iqama jumua tahajjud fast white iftar".split(),
    "mosque": "live lecture change activity help notice".split(),
    "study": "goal journey learn names adhkar hifz".split(),
    "family": "quiz challenge completed tv request grant".split(),
    "inbox": "reply news release device away new_speaker speaker stale license".split(),
}
MODULES = dict(pre=1, start=1, iqama=1, jumua=14, tahajjud=10, fast=15, white=15, iftar=2,
               goal=35, journey=29, learn=22, names=33, adhkar=31, hifz=12, quiz=30,
               challenge=25, completed=25, tv=28, request=28, grant=28,
               **dict.fromkeys(GROUPS["mosque"], 34))
ADMIN = set("release device away new_speaker speaker stale license request".split())
GENERAL = {"pre", "start", "iqama", "jumua", *GROUPS["mosque"]}
CLOCK = re.compile(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]")
DEFAULTS = dict(quiet=False, begin="22:30", end="06:30", exception=False, hide=True,
                daily="19:00", digest=True, leads=dict.fromkeys(PRAYERS, 10))
NAMES = dict(fajr="Fajr", dhuhr="Dhuhr", asr="Asr", maghrib="Maghrib", isha="Isha")


def identity(rt, device):
    return household.identity(device["account"], device["profile"], rt.families)


def allowed(rt, device):
    from .connect import shared_device
    user = identity(rt, device)
    shared = shared_device(device)
    admin = profile_access.system_notices(rt,device["account"],device["profile"])
    manager = rt.families[device["account"]].get("family_managers", {}).get(device["profile"])
    plan = rt.profile_license(user)["plan"]
    def permit(k):
        if shared and k not in GENERAL:
            return False
        if k in ADMIN and not admin and not (k == "request" and manager):
            return False
        if k in ("challenge", "completed") and plan != "family" or k == "goal" and plan == "basic":
            return False
        if k in ("tv", "request", "grant") and not (rt.screen_time.enabled and rt.screen_time.data["account"] == device["account"]):
            return False
        return k not in MODULES or rt.active(MODULES[k], user)
    return {k for group in GROUPS.values() for k in group if permit(k)}


def preferences(data, choices, shared):
    if not isinstance(data, dict) or set(data) != {*DEFAULTS, "topics", "language"}:
        raise ValueError
    topics = data["topics"]
    if (not isinstance(topics, list) or not topics or len(topics) > len(choices)
            or not set(topics) <= choices or data["language"] not in LANGS):
        raise ValueError
    for key in ("quiet", "exception", "hide", "digest"):
        if type(data[key]) is not bool:
            raise ValueError
    for key in ("begin", "end", "daily"):
        if not CLOCK.fullmatch(data[key]):
            raise ValueError
    leads = data["leads"]
    if (data["begin"] == data["end"] or not isinstance(leads, dict) or set(leads) != set(PRAYERS)
            or any(type(v) is not int or v not in (0, 5, 10, 15, 30) for v in leads.values())):
        raise ValueError
    return {**data, "topics": sorted(set(topics)), "hide": shared or data["hide"]}


def silent(p, now, pause, fajr=False):
    if now.timestamp() < pause:
        return True
    if not p["quiet"] or fajr and p["exception"]:
        return False
    a, b, t = p["begin"], p["end"], now.strftime("%H:%M")
    return a <= t < b if a < b else t >= a or t < b


def tag(raw):
    return sha256(str(raw).encode()).hexdigest()[:26]


def destination(topic):
    if topic in ("test", "request", "grant"):
        return "push"
    return str(MODULES.get(topic, "inbox" if topic in ("news", "release", "reply") else "settings"))


def scheduled(rt, device, now, topics):
    """Return candidate events until expiry and a snapshot for edge-triggered items."""
    row = device["push"]
    p, before = row["prefs"], row.get("state", {})
    user, member, account = identity(rt, device), device["profile"], device["account"]
    family = rt.families[account]
    day, stamp = now.date(), int(now.timestamp())
    zone = now.tzinfo
    dated, ramadan = rt.calendar_policy(now, None)
    lunar = dated(day)[0]
    state, events = {}, []
    daily = datetime.combine(day, time.fromisoformat(p["daily"]), zone)
    def emit(k, token, body="", at=None, ttl=3600, fajr=False):
        if k not in topics:
            return
        start = int(at.timestamp()) if at else stamp
        if start <= stamp < start+ttl and (not at or start >= row["since"] - 20):
            events.append((k, tag((k, token)), body, start+ttl, fajr))
    def edge(key, value, topic, body="", test=None):
        state[key] = value
        if key in before and before[key] != value and (test is None or test(before[key], value)):
            emit(topic, (key, value, stamp//60), body, ttl=300 if topic in ("live","lecture") else 3600)
    if topics.intersection(GROUPS["prayers"]) and rt.fresh():
        config = rt.effective_settings(user)
        friday = config.get("jumua_time")
        for event in rt.events:
            name, when = event["name"], timestamp(event["start"])
            if not when:
                continue
            when = when.astimezone(zone)
            if name == "jumua" and not friday:
                emit("jumua", when.isoformat(), when.strftime("%H:%M"), when-timedelta(minutes=30), 1800)
            if name == "maghrib" and "iftar" in topics and ramadan(when.date()) and not p["leads"][name]:
                emit("iftar",(name,when.date()),when.strftime("%H:%M"),when,180)
            if name not in NAMES or not p["leads"][name]:
                continue
            detail = NAMES[name]+" · "+when.strftime("%H:%M")
            token = (name, when.date())
            lead = p["leads"][name]
            advance = datetime.fromtimestamp(when.timestamp()-lead*60, zone)
            emit("pre", token, detail, advance, lead*60, name == "fajr")
            if name == "maghrib" and ramadan(when.date()) and "iftar" in topics:
                emit("iftar", token, detail, when, 180)
            else:
                emit("start", token, detail, when, 180, name == "fajr")
            iqama = timestamp(event.get("iqama"))
            if iqama:
                emit("iqama", token, NAMES[name]+" · "+iqama.astimezone(zone).strftime("%H:%M"), iqama, 120, name == "fajr")
        if friday and day.weekday()==4 and CLOCK.fullmatch(friday):
            at = datetime.combine(day,time.fromisoformat(friday),zone)
            emit("jumua", day, friday, at-timedelta(minutes=30), 1800)
        if "tahajjud" in topics:
            program = config.get("tahajjud_program")
            window = next_tahajjud_window(rt.events,now-timedelta(minutes=2),config["tahajjud_offset"],
                        {**program,"enabled":True} if program else None,config.get("tahajjud_plan"))
            if window:
                wake=window["wake"].astimezone(zone)
                emit("tahajjud",wake.isoformat(),wake.strftime("%H:%M"),wake,120)
    tomorrow = day+timedelta(days=1)
    moon = dated(tomorrow)[0]
    if moon and moon["month"] != 9 and (moon["month"],moon["day"]) not in ((10,1),(12,10),(12,11),(12,12),(12,13)):
        if moon["day"] in (13,14,15) and "white" in topics:
            emit("white",day,at=daily)
        elif tomorrow.weekday() in (0,3):
            emit("fast",day,at=daily)
    profile = rt.profiles.get(user,{})
    if "goal" in topics:
        for goal in goals.view(family.get("learning_goals",{}).get(member,{}),member,day,lunar,False)["items"]:
            if (goal["active"] and goal["valid"] and not goal["todayDone"] and goal["total"] < goal["target"]
                    and goal["template"] in ("verses","surah","juz","ramadan")):
                when = datetime.combine(day,time.fromisoformat(goal["reminder"]),zone) if goal["reminder"] and not p["digest"] else daily
                emit("goal",day,at=when)
    journey = profile.get("journey") or {}
    if "journey" in topics and journey and journey.get("readDay") != day.isoformat() and journey.get("start","") <= day.isoformat():
        from .journey import size
        if sum(b-a for a,b in journey["done"]) < size(journey):
            emit("journey",day,at=daily)
    if any(v["due"] <= day.isoformat() for v in profile.get("hifz_reviews",{}).values()):
        emit("hifz",day,at=daily)
    for topic in ("learn","names","adhkar"):
        emit(topic,day,at=daily)
    room = rt.live_quizzes.get(account)
    if room and room.phase == "lobby" and member not in room.players:
        emit("quiz",room.id,ttl=90)
    if topics.intersection(("challenge","completed")):
        current = goals.view(family.get("challenges",{}),member,day,lunar,True)
        active = {r["id"]:r["total"]>=r["target"] for r in current["items"] if r["active"] and r["valid"]}
        state["challenges"] = active
        previous = before.get("challenges",active)
        for k,done in active.items():
            if k not in previous:
                emit("challenge",k)
            elif done and not previous[k]:
                emit("completed",(k,day))
    screen = rt.screen_time
    if screen.enabled and screen.data["account"] == account:
        from .screen_time import quota_day
        key = quota_day(now).isoformat()
        if screen.member == member and screen.since is not None and not screen.movie_until:
            left = int(screen.remaining(member,now))
            if 0 < left <= 300:
                emit("tv",key,str((left+59)//60)+" min",ttl=left)
        for who in screen.data["people"]:
            status = screen.extra_status(who,now)
            if status == "waiting":
                emit("request",(who,key),ttl=600)
            elif who == member and status == "granted":
                emit("grant",key,ttl=600)
    notice = profile_access.release_notice(rt.release_system()) if "release" in topics else {}
    if notice.get("latest_version"):
        emit("release",(notice["channel"],notice["latest_version"]),notice["channel"]+" · "+notice["latest_version"],ttl=86400)
    if "away" in topics or "device" in topics:
        peers = {tag(k):bool(d["away"]) for k,d in rt.connect.devices.items() if d["account"]==account}
        state["devices"] = peers
        old = before.get("devices",peers)
        for k,away in peers.items():
            if k not in old:
                emit("device",k)
            elif away != old[k]:
                emit("away",(k,away,stamp//60))
    if "new_speaker" in topics:
        from .multiroom import reviewable_speakers
        rows = rt.discovery_inventory()
        known = set(before.get("known_speakers", ()))
        pending = reviewable_speakers(rt.settings,rows,
            [*getattr(rt,"speaker_reviewed",()), *getattr(rt,"speaker_deferred",())])
        new = {tag(s) for s in pending} - known
        if new and "known_speakers" in before:
            emit("new_speaker",sorted(new),ttl=900)
        # A first snapshot is a baseline. Brief outages and regrouping never "add" a speaker.
        # A newly registered but still unavailable speaker is eligible when it first comes online.
        state["known_speakers"] = sorted(known | new if "known_speakers" in before
                                          else {tag(s["id"]) for s in rows})
    if "speaker" in topics:
        missing = [tag(s) for s in rt.settings.get("speakers",[]) if not (v:=rt.hass.states.get(s)) or v.state in ("unknown","unavailable")]
        since = before.get("missing_since",{})
        state["missing_since"] = {s:since.get(s,stamp) for s in missing}
        for s, start in state["missing_since"].items():
            if stamp-start >= 120:
                emit("speaker",(s,datetime.fromtimestamp(start, zone).date()),ttl=600)
    if "stale" in topics and not rt.fresh() and (now-rt.started).total_seconds() > 2100:
        emit("stale",day)
    if "license" in topics:
        end = timestamp(rt.license_info().get("expires_at"))
        if end and 0 < (end-now).total_seconds() <= 7*86400:
            emit("license",end.date(),end.astimezone(zone).date().isoformat())
    return events,state
