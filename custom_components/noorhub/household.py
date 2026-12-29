"""Local household profiles, voluntary scores and personal alarm preferences."""
from copy import deepcopy
from datetime import date, timedelta
from uuid import uuid4

from .const import DEFAULTS, VISUAL_OPTIONS, WALL_PANORAMA

ACTIVITIES = {"fajr": 1, "dhuhr": 1, "asr": 1, "maghrib": 1, "isha": 1,
              "ramadan": 2, "tahajjud": 10, "kahf": 14, "khutbah": 14, "fast": 15}
BASE = "self"
PRAYERS = tuple(name for name, module in ACTIVITIES.items() if module == 1)
ACTIVITIES.update(read=25, listen=25, live=25, radio=25, hadith=25, hifz=25,
                  dhikr=25, dua=25, sierah=25, sadaqah=25, lesson=25, wudu_lesson=25, salah_lesson=25, other=25)

# Milestones are linked to a base activity and cannot be submitted as checkboxes.
MILESTONES = {"dhikr_goal": "dhikr", "adhkar_done": "dhikr", "hifz_recall": "hifz",
              "reading_goal": "read"}
MEDIA_EVENTS = {"listen", "radio", "live"}

ALARM_DEFAULTS = {"fast_alarm_program": {}, "fast_alarm_dates": [], "fast_alarm_speakers": [], "fast_alarm_url": "alarm:03",
                  "fast_alarm_minutes": 45, "fast_alarm_volume": 25, "fast_alarm_volumes": {}}

# These belong to the installation. Keep one list of devices, one wizard and
# one set of locally recorded audio files even when the dashboard changes.
SHARED_MODULES = {25, 28}
SHARED_SETTINGS = {"wizard_done", "name", "speaker_menu", "tv_menu", "sadaqah_projects", "kahf_track"}
AVATAR_COUNT = 40
MAX_PROFILES = 16
MAX_NAME = 45


def personal_key(key):
    return key in VISUAL_OPTIONS or key in {"modules", "theme", "header_mode", "wall_layout", "wall_display", "wall_share", "card_motion", "card_colors", "qibla_design", "language", "currency",
                   "verse_schedule"} or key.startswith(("suhoor_", "tahajjud_", "fast_alarm_"))


def personal_setup(settings, saved):
    # Old snapshots included a copy of every house setting. Never restore that copy.
    result = {**settings, **{k: v for k, v in saved.items() if personal_key(k)}}
    result["wall_share"] = saved.get("wall_share", False)
    result["wall_display"] = saved.get("wall_display", WALL_PANORAMA)
    result["wall_layout"] = saved.get("wall_layout", DEFAULTS["wall_layout"])
    # An older profile may have no preference yet. Do not copy the owner's choices.
    for key in VISUAL_OPTIONS:
        result[key] = saved.get(key, DEFAULTS[key])
    result["qibla_design"] = saved.get("qibla_design", DEFAULTS["qibla_design"])
    result["card_colors"] = saved.get("card_colors", DEFAULTS["card_colors"])
    result["header_mode"] = saved.get("header_mode", DEFAULTS["header_mode"])
    result["card_motion"] = saved.get("card_motion", DEFAULTS["card_motion"])
    result["verse_schedule"] = saved.get("verse_schedule", [])
    result["tahajjud_plan"] = saved.get("tahajjud_plan", {})
    for kind in ("suhoor", "tahajjud", "fast_alarm"):
        result[kind+"_enabled"] = saved.get(kind+"_enabled", False)
        result[kind+"_speakers"] = saved.get(kind+"_speakers", [])
        result[kind+"_url"] = saved.get(kind+"_url", "alarm:01")
    result["fast_alarm_dates"] = saved.get("fast_alarm_dates", [])
    result["fast_alarm_speaker"] = saved.get("fast_alarm_speaker", "")
    shared = SHARED_MODULES
    result["modules"] = sorted(set(result["modules"]) - shared | set(settings["modules"]) & shared)
    return result


def setup(settings):
    return {k: deepcopy(v) for k, v in settings.items() if k not in SHARED_SETTINGS}


def initialise(family, settings, *, migrate_wall=False):
    """Provide existing members an independent starting point, without touching scores."""
    saved = family.setdefault("setups", {})
    for key in [BASE, *family.get("members", {})]:
        if key not in saved:
            saved[key] = setup(settings)
            saved[key]["wall_display"] = deepcopy(WALL_PANORAMA)
            saved[key]["wall_layout"] = deepcopy(DEFAULTS["wall_layout"])
            saved[key]["wall_share"] = False
            saved[key]["card_motion"] = DEFAULTS["card_motion"]
            if key != BASE:
                saved[key]["qibla_design"] = DEFAULTS["qibla_design"]
                saved[key]["card_colors"] = DEFAULTS["card_colors"]
                saved[key]["header_mode"] = DEFAULTS["header_mode"]
            saved[key]["verse_schedule"] = []
            if key != BASE:
                for kind, sound in (("suhoor","alarm:01"),("tahajjud","alarm:02"),("fast_alarm","alarm:03")):
                    saved[key].update({kind+"_enabled": False, kind+"_speakers": [], kind+"_url": sound})
                saved[key].update(fast_alarm_dates=[], fast_alarm_speaker="", tahajjud_plan={})
        if migrate_wall:
            # Old snapshots could hold stale widget copies. Use the actual shared
            # design (including an empty design with a legacy grid) exactly once.
            profile = saved[key]
            # Custom module lists previously could not include Wall Display.
            permissions = family.get("module_permissions", {})
            if key in permissions:
                permissions[key] = sorted(set(permissions[key]) | {17})
            for field in ("wall_display", "wall_layout"):
                profile[field] = deepcopy(settings[field])
            modules = set(profile.get("modules", settings["modules"]))
            profile["modules"] = sorted((modules - {17}) | (set(settings["modules"]) & {17}))


def selected_member(account, selected):
    if not selected:
        return None
    owner, _, member = selected.partition("/")
    return (member or BASE) if account == owner else None


def separate_schedules(families, selected, settings):
    """Earlier versions seeded new profiles with copies of existing schedule IDs."""
    for account, family in families.items():
        active = selected_member(account, selected)
        setups = family.get("setups", {})
        seen = []
        for member in [BASE, *family.get("members", {})]:
            current = settings if active == member else setups.get(member, {})
            rules = current.get("verse_schedule", [])
            if rules:
                # Only collapse identical copies. Keep an independently edited rule.
                current["verse_schedule"] = [row for row in rules if row not in seen]
                seen.extend(current["verse_schedule"])


def enable_sierah(settings, families):
    """Add the new reader once to existing module lists, including inactive profiles."""
    setups = [setup for family in families.values() for setup in family.get("setups", {}).values()]
    for setup in [settings, *setups]:
        if "modules" in setup and 32 not in setup["modules"]:
            setup["modules"] = sorted([*setup["modules"], 32])


def avatars(family):
    keys = [BASE, *family.get("members", {})]
    result = {}
    for key in keys:
        choice = family.get("avatars", {}).get(key)
        if type(choice) is int and 0 <= choice < AVATAR_COUNT and choice not in result.values():
            result[key] = choice
    for key in keys:
        if key not in result:
            result[key] = next(n for n in range(AVATAR_COUNT) if n not in result.values())
    return result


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


# Public statuses are deliberately independent of the private competition option.
STATUSES = frozenset("""praying quran hifz dhikr dua dua_request fasting masjid jumua adhkar lesson iftar umrah hajj vacation
    attention grateful happy celebrate quiet resting help hug
    available together tea dinner helping cooking walk game
    busy work study school away reading listening sleep""".split())


def accrue_daily(family, today, passed):
    """Apply elapsed prayer slots once. Completed days work after an offline interval."""
    for member, start in list(family.get("relief", {}).items()):
        first = date.fromisoformat(start)
        count = (today - first).days
        if not family.get("competition") or not family.get("women", {}).get(member):
            family["relief"].pop(member)
            family.get("drop_shares", {}).pop(member, None)
            continue
        for offset in range(min(count + 1, 7)):
            slots = len(PRAYERS) if offset < count else passed
            if slots:
                stamp = (first + timedelta(days=offset)).isoformat()
                days = family.setdefault("scores", {}).setdefault(member, {})
                row = days.setdefault(stamp, {})
                row["daily_credit"] = max(slots, row.get("daily_credit", 0))
        if count >= 7:
            family["relief"].pop(member)
            family.get("drop_shares", {}).pop(member, None)


def status_view(family, member, today):
    statuses = {key: item["id"] for key, item in family.get("statuses", {}).items()
                if item["day"] == today.isoformat() and item["id"] in STATUSES
                and (key == BASE or key in family.get("members", {}))}
    info = {"statuses": statuses}
    if family.get("status_auto", {}).get(member):
        info["status_auto"] = True
    # Public data contains only consenting profile IDs, never the start or end date.
    drops = [key for key, start in family.get("drop_shares", {}).items()
             if family.get("competition") and family.get("women", {}).get(key)
             and (key == BASE or key in family.get("members", {}))
             and family.get("relief", {}).get(key) == start
             and 0 <= (today - date.fromisoformat(start)).days < 7]
    if drops:
        info["shared_drops"] = drops
    if family.get("mosque_profiles", {}).get(member):
        info["mosque_bonus"] = True
    if family.get("women", {}).get(member):
        info["woman"] = True
        start = family.get("relief", {}).get(member)
        if start:
            day = (today - date.fromisoformat(start)).days + 1
            if 1 <= day <= 7:
                info["relief_day"] = day
    return info


def discreet_totals(summary, active):
    """Expose the same combined category for everyone else's daily points."""
    for member, periods in summary["standings"].items():
        for row in periods.values():
            if member == active and "daily_credit" not in row:
                continue
            total = sum(row.pop(key, 0) for key in ("fard", "sunnah", "prayer_bonus", "mosque_bonus", "daily_credit"))
            if total:
                row["day_points"] = total
    for row in summary.get("score_history", {}).values():
        if "daily_credit" in row:
            row["day_points"] = sum(row.pop(k, 0) for k in ("fard", "sunnah", "prayer_bonus", "mosque_bonus", "daily_credit"))
    for members in summary["family_activity"].values():
        for row in members.values():
            row["activities"] = ["day_points" if key == "prayer" else key for key in row["activities"]]
    return summary


def daily_breakdown(days, stamp):
    events = days[stamp]
    result = {}
    for key, value in events.items():
        if key == "daily_credit":
            continue
        if key == "media_seconds":
            result[key] = (value // 900) / 4
        elif key in PRAYERS:
            if isinstance(value, dict):
                if value.get("fard") and value.get("mosque"):
                    result["mosque_bonus"] = result.get("mosque_bonus", 0) + 2
                for kind, checked in prayer_marks(value).items():
                    if checked:
                        result[kind] = result.get(kind, 0) + 1
            else:
                result["fard"] = result.get("fard", 0) + 1
                result["sunnah"] = result.get("sunnah", 0) + value
        else:
            result[key] = 1 + value
    if any(isinstance(events.get(name), dict) for name in PRAYERS):
        marks = [prayer_marks(events.get(name)) for name in PRAYERS]
        if all(any(row.values()) for row in marks):
            result["prayer_bonus"] = 2 + 3 * all(row["fard"] for row in marks)
    if cover := events.get("daily_credit"):
        # Never change a real prayer mark. Add only the missing part of the five
        # Fard points and the normal full-day bonus, not a second daily bonus.
        marks = [prayer_marks(events.get(name)) for name in PRAYERS]
        missing = sum(not row["fard"] for row in marks[:cover])
        bonus = 5 if all(row["fard"] for row in marks[cover:]) else 0
        extra = missing + max(0, bonus - result.get("prayer_bonus", 0))
        if extra:
            result["daily_credit"] = extra
    day = date.fromisoformat(stamp)
    if "fast" in events and day.weekday() in (0, 3):
        result["fast_bonus"] = 2
    if "ramadan" in events and "ramadan" in days.get((day - timedelta(days=1)).isoformat(), {}):
        result["ramadan_bonus"] = 1
    if {"read", "hifz"} <= events.keys():
        result["quran_mix"] = 2
    if {"hadith", "sierah", "lesson"} <= events.keys():
        result["study_mix"] = 2
    if "read" in events:
        # Look back across month and week boundaries. Award only on the current day.
        streak = 1
        while streak < 7 and "read" in days.get((day - timedelta(days=streak)).isoformat(), {}):
            streak += 1
        if streak >= 3:
            result["reading_streak"] = 3 if streak == 7 else 1
    return result


def points(days):
    return sum(sum(daily_breakdown(days, stamp).values()) for stamp in days)


def standings(family, today):
    """Only share aggregate points, never another profile's registration history."""
    return competition_summary(family, today, None)["standings"]


# Only these broad categories can appear in the family activity feed. Prayer
# choices, registration sources, answers, and other personal details stay private.
HIGHLIGHTS = ("read", "hifz", "dhikr", "hadith", "dua", "lesson", "quiz", "sierah",
              "media_seconds", "listen", "radio", "live", "wudu_lesson", "salah_lesson")


def competition_summary(family, today, active):
    """Reuse the exact ranking calculation for the active profile's point history."""
    starts = {"day": today.isoformat(), **quiz_periods(today), "all": ""}
    quiz = quiz_board(family, True, today)
    result, history = {}, {}
    recent = {}
    cutoff = (today - timedelta(days=6)).isoformat()
    summary = {"standings": result, "score_history": history, "family_activity": recent}
    if not quiz:
        return summary
    participants = [BASE, *family["members"]]
    readers = {}
    for member in participants:
        for stamp, events in family.get("scores", {}).get(member, {}).items():
            if "read" in events:
                readers[stamp] = readers.get(stamp, 0) + 1
    for member in participants:
        days = family.get("scores", {}).get(member, {})
        buckets = result[member] = {period: {} for period in starts}
        details = history if member == active else {}
        for stamp in days:
            if stamp > starts["day"]:
                continue
            values = daily_breakdown(days, stamp)
            if "read" in values and readers.get(stamp, 0) >= 2:
                values["family_read"] = 2
            if member == active or stamp >= cutoff:
                awarded = {key: amount for key, amount in values.items() if amount}
                if awarded:
                    details[stamp] = awarded
            for period, start in starts.items():
                if stamp >= start:
                    for key, amount in values.items():
                        row = buckets[period]
                        row[key] = row.get(key, 0) + amount
        # After a reset only dated quiz points from the new competition count.
        # The independent quiz leaderboard retains its full totals and wins.
        dated = dict(family.get("quiz_days", {}).get(member, {}))
        if family.get("competition_round"):
            for period, start in starts.items():
                buckets[period]["quiz"] = sum(n for stamp, n in dated.items() if start <= stamp <= starts["day"])
        else:
            for period, row in buckets.items():
                row["quiz"] = quiz[period].get(member, {}).get("points", 0)
            # Never infer dates from undated weekly, monthly or lifetime totals.
            latest = family.get("quiz_periods", {}).get("day", {})
            if latest.get("start"):
                dated[latest["start"]] = latest.get("totals", {}).get(member, {}).get("points", 0)
        for stamp, amount in dated.items():
            if amount and stamp <= starts["day"] and (member == active or stamp >= cutoff):
                details.setdefault(stamp, {})["quiz"] = amount

        for stamp, awards in details.items():
            if stamp >= cutoff:
                picks = [key for key in HIGHLIGHTS if key in awards]
                if {"fard", "sunnah", "tahajjud", "daily_credit"} & awards.keys():
                    picks.append("prayer")
                if {"fast", "ramadan"} & awards.keys():
                    picks.append("fasting")
                recent.setdefault(stamp, {})[member] = {"points": sum(awards.values()), "activities": picks[:2]}
    return summary


def quiz_periods(today):
    return {"week": (today - timedelta(days=today.weekday())).isoformat(),
            "month": today.replace(day=1).isoformat()}


def quiz_board(family, enabled, today):
    """Expose the current two periods and lifetime totals to this household."""
    members = family.get("members", {})
    if not enabled or not family.get("competition") or not members:
        return None

    def visible_rows(totals):
        return {key: dict(row) for key, row in totals.items() if key == BASE or key in members}

    # Scores stored before period tracking lack dates and belong to 'all' only.
    starts = quiz_periods(today)
    board = {"all": visible_rows(family.get("quiz_totals", {})), "starts": starts}
    for period, start in {"day": today.isoformat(), **starts}.items():
        bucket = family.get("quiz_periods", {}).get(period, {})
        board[period] = visible_rows(bucket.get("totals", {})) if bucket.get("start") == start else {}
    return board


def record_quiz(family, value, today, *, available):
    """Apply one completed, equally divided round to the caller's private family copy."""
    if not family.get("competition") or not family.get("members"):
        raise ValueError("Registratie voor de gezinscompetitie staat uit.")
    if not isinstance(value, dict) or set(value) != {"round", "players", "awards"}:
        raise ValueError("Ongeldige quizronde.")
    token, players, awards = value["round"], value["players"], value["awards"]
    if not isinstance(token, str) or len(token) != 32 or any(c not in "0123456789abcdef" for c in token):
        raise ValueError("Ongeldig rondenummer.")
    if not isinstance(players, list) or not 2 <= len(players) <= 6:
        raise ValueError("Ongeldig aantal spelers.")
    # Guests participate in determining the winner but have no identity in storage.
    ids = [key for key in players if key is not None]
    if (not ids or any(not isinstance(key, str) or key != BASE and key not in family["members"] for key in ids)
            or len(set(ids)) != len(ids)):
        raise ValueError("Controleer de gezinsprofielen.")
    count = len(players)
    if (not isinstance(awards, list) or not count <= len(awards) <= available
            or len(awards) % count
            or any(type(n) is not int or n not in (0, 1, 2) for n in awards)):
        raise ValueError("Ongeldige quizpunten.")
    recent = family.get("quiz_rounds", [])
    if token in recent:
        return False
    scores = [sum(awards[i::count]) for i in range(count)]
    best = max(scores)
    # Roll each period independently. A week may span a month or year boundary.
    buckets = family.setdefault("quiz_periods", {})
    # Keep one number per participating profile when the day bucket rolls over.
    previous = buckets.get("day", {})
    if not family.get("competition_round") and previous.get("start") and previous["start"] != today.isoformat():
        for key, row in previous["totals"].items():
            if row["points"] and (key == BASE or key in family["members"]):
                family.setdefault("quiz_days", {}).setdefault(key, {})[previous["start"]] = row["points"]
    targets = [family.setdefault("quiz_totals", {})]
    for period, start in {"day": today.isoformat(), **quiz_periods(today)}.items():
        if buckets.get(period, {}).get("start") != start:
            buckets[period] = {"start": start, "totals": {}}
        targets.append(buckets[period]["totals"])
    for key, score in zip(players, scores):
        if key is not None:
            if score and family.get("competition_round"):
                days = family.setdefault("quiz_days", {}).setdefault(key, {})
                days[today.isoformat()] = days.get(today.isoformat(), 0) + score
            for totals in targets:
                row = totals.setdefault(key, {"points": 0, "wins": 0, "played": 0})
                row["points"] += score
                row["wins"] += int(best > 0 and score == best)
                row["played"] += 1
    family["quiz_rounds"] = [*recent[-255:], token]
    return True


def visible(family, member, competition_available=True):
    names = {BASE: family.get("name", "Mijn profiel"), **family.get("members", {})}
    enabled = competition_available and len(names) > 1 and family.get("competition", False)
    personal = family.get("preferences", {}).get(member, {})
    return {"members": names, "avatars": avatars(family), "active": member, "competition": enabled, "preferences": personal,
            "competition_round": family.get("competition_round", 0),
            "own_scores": family.get("scores", {}).get(member, {}),
            "automatic_scores": family.get("automatic_scores", {}).get(member, {}) if enabled else {},
            "today_scores": family.get("scores", {}).get(member, {}) if enabled else {},
            "board": sorted(({"name": name, "points": points(family.get("scores", {}).get(key, {}))}
                             for key, name in names.items()), key=lambda row: -row["points"]) if enabled else []}

def add_member(family, name, icon=None):
    """Allocate the same local identity for imported and locally created profiles."""
    members = family.setdefault("members", {})
    if len(members) >= MAX_PROFILES - 1:
        raise ValueError("Maximaal 16 profielen")
    key = uuid4().hex
    if icon is not None:
        family["avatars"] = {**avatars(family), key: icon}
    members[key] = name
    return key


def update(family, member, action, value, today, active):
    if action == "family_module":
        # A dashboard preference, never a request to change house automation.
        if (not isinstance(value, dict) or set(value) != {"id", "visible"}
                or type(value["id"]) is not int or type(value["visible"]) is not bool
                or not active(value["id"])):
            raise ValueError("Module niet beschikbaar")
        prefs = family.setdefault("preferences", {}).setdefault(member, {})
        hidden = set(prefs.get("hidden_modules", []))
        if value["visible"]:
            hidden.discard(value["id"])
        else:
            hidden.add(value["id"])
        prefs["hidden_modules"] = sorted(hidden)
        return
    if action == "family_status":
        if (not isinstance(value, dict) or set(value) != {"day", "id"} or value["day"] != today.isoformat()
                or not isinstance(value["id"], str) or value["id"] not in ("", "auto") and value["id"] not in STATUSES):
            raise ValueError("Ongeldige status")
        statuses = family.setdefault("statuses", {})
        if value["id"] == "auto":
            family.setdefault("status_auto", {})[member] = True
        elif not value["id"]:
            family.get("status_auto", {}).pop(member, None)
        if value["id"] in STATUSES:
            statuses[member] = value.copy()
        else:
            statuses.pop(member, None)
        return
    if action == "family_saver":
        device, mode, minutes, target = (value.get(k) for k in ("device", "mode", "minutes", "profile"))
        if (not isinstance(device, str) or len(device) != 32 or any(ch not in "0123456789abcdef" for ch in device)
                or mode not in ("off", "clock", "wall") or type(minutes) is not int
                or minutes not in (1, 2, 3, 5, 10, 15, 30, 60)
                or not isinstance(target, str) or target not in {"", BASE, *family.get("members", {})}
                or (mode == "wall" and not active(17)) or (mode != "wall" and target)):
            raise ValueError("Ongeldige schermbeveiliging")
        savers = family.setdefault("device_savers", {})
        savers[device] = {"mode": mode, "minutes": minutes, "profile": target}
        return
    if action == "family_mosque":
        if (not isinstance(value, dict) or set(value) != {"member", "enabled"} or type(value["enabled"]) is not bool
                or not isinstance(value["member"], str) or value["member"] not in {BASE, *family.get("members", {})}):
            raise ValueError("Onbekend gezinsprofiel")
        target = value["member"]
        if value["enabled"]:
            if family.get("women", {}).get(target):
                raise ValueError("Kies een mannenprofiel")
            family.setdefault("mosque_profiles", {})[target] = True
        else:
            family.get("mosque_profiles", {}).pop(target, None)
        return
    if action == "family_woman":
        if (not isinstance(value, dict) or set(value) != {"member", "enabled"} or type(value["enabled"]) is not bool
                or not isinstance(value["member"], str) or value["member"] not in {BASE, *family.get("members", {})}):
            raise ValueError("Onbekend gezinsprofiel")
        target = value["member"]
        if value["enabled"]:
            family.setdefault("women", {})[target] = True
            family.get("mosque_profiles", {}).pop(target, None)
        else:
            family.get("women", {}).pop(target, None)
            family.get("relief", {}).pop(target, None)
            family.get("drop_shares", {}).pop(target, None)
        return
    if action == "family_share_drop":
        start = family.get("relief", {}).get(member)
        if (not start or not family.get("competition") or not family.get("women", {}).get(member)
                or not isinstance(value, dict) or set(value) != {"enabled", "day", "period_day", "round"}
                or type(value["enabled"]) is not bool or value["day"] != today.isoformat()
                or type(value["round"]) is not int or value["round"] != family.get("competition_round", 0)
                or type(value["period_day"]) is not int
                or not 1 <= value["period_day"] == (today - date.fromisoformat(start)).days + 1 <= 7):
            raise ValueError("Ongeldige registratie")
        if value["enabled"]:
            family.setdefault("drop_shares", {})[member] = start
        else:
            family.get("drop_shares", {}).pop(member, None)
        return
    if action == "family_relief":
        if (not family.get("women", {}).get(member) or not active(25) or not family.get("competition")
                or not family.get("members") or not isinstance(value, dict) or set(value) != {"day", "enabled", "round"}
                or value["day"] != today.isoformat() or type(value["enabled"]) is not bool
                or type(value["round"]) is not int or value["round"] != family.get("competition_round", 0)):
            raise ValueError("Ongeldige registratie")
        periods = family.setdefault("relief", {})
        if value["enabled"]:
            # A double tap, reconnect or retry must never extend the seven-day window.
            if member not in periods:
                family.get("drop_shares", {}).pop(member, None)
                periods[member] = today.isoformat()
        else:
            periods.pop(member, None)
            family.get("drop_shares", {}).pop(member, None)
        return
    new_icon = None
    if action == "family_add" and isinstance(value, dict):
        if set(value) != {"name", "icon"}:
            raise ValueError("Ongeldige instellingen")
        new_icon, value = value["icon"], value["name"]
        if (type(new_icon) is not int or not 0 <= new_icon < AVATAR_COUNT
                or new_icon in avatars(family).values()):
            raise ValueError("Kies een vrij profielicoon")
    if action=="family_name" and isinstance(value,dict):
        if set(value)!={"member","name"} or not isinstance(value["member"],str) or value["member"] not in {BASE,*family.get("members",{})}:
            raise ValueError("Onbekend gezinsprofiel")
        member,value=value["member"],value["name"]
    if action in ("family_add","family_name"):
        if not isinstance(value,str) or not 1 <= len(value.strip()) <= MAX_NAME:
            raise ValueError("Vul een naam van maximaal 45 tekens in")
        value=value.strip()
        members=family.setdefault("members",{})
        if value.casefold() in {n.casefold() for k,n in visible(family,member)["members"].items()
                                if action=="family_add" or k!=member}:
            raise ValueError("Deze naam is al in gebruik")
        if action=="family_add":
            add_member(family, value, new_icon)
        elif member==BASE: family["name"]=value
        else: members[member]=value
        if action=="family_name" and family.get("ha_names", {}).get(member) != value:
            family.get("ha_names", {}).pop(member, None)
    elif action=="family_competition":
        if type(value) is not bool or (value and (not family.get("members") or not active(25))):
            raise ValueError("Activeer de module en maak minstens twee profielen")
        family["competition"]=value
        if not value:
            family.pop("relief", None)
            family.pop("drop_shares", None)
        if value:
            # Existing profiles keep their own devices and modules, plus the shared board.
            for profile in family.get("setups", {}).values():
                if "modules" in profile and 25 not in profile["modules"]:
                    profile["modules"] = sorted([*profile["modules"], 25])
    elif action == "family_competition_reset":
        if not active(25) or not family.get("competition") or not family.get("members"):
            raise ValueError("Gezinscompetitie is uitgeschakeld")
        if not isinstance(value, dict) or set(value) != {"confirm", "round"} or value["confirm"] is not True:
            raise ValueError("Bevestiging nodig")
        if type(value["round"]) is not int or value["round"] != family.get("competition_round", 0):
            raise ValueError("De gezinscompetitie is opnieuw gestart. Vernieuw het scherm.")
        for key in ("scores", "automatic_scores", "quiz_days", "relief", "drop_shares"):
            family.pop(key, None)
        # Keep quiz_rounds so a retry cannot re-award points after the reset.
        family["competition_round"] = value["round"] + 1
    elif action=="family_score":
        if not active(25) or not family.get("competition") or not family.get("members") or not isinstance(value,dict):
            raise ValueError("Gezinscompetitie is uitgeschakeld")
        if type(value.get("round", 0)) is not int or value.get("round", 0) != family.get("competition_round", 0):
            raise ValueError("De gezinscompetitie is opnieuw gestart. Vernieuw het scherm.")
        event=value.get("event")
        if not isinstance(event, str) or event not in ACTIVITIES or type(value.get("enabled")) is not bool:
            raise ValueError("Onbekende activiteit")
        if event in ("kahf","khutbah") and today.weekday()!=4: raise ValueError("Alleen op vrijdag")
        stamp=today.isoformat()
        if value.get("day",stamp)!=stamp: raise ValueError("Vernieuw de kaart voor de nieuwe dag.")
        enabled=value["enabled"]
        kind=value.get("kind")
        units=value.get("units",0)
        if type(units) is not int or not 0<=units<=100 or (event not in PRAYERS and units):
            raise ValueError("Ongeldige registratie")
        if kind is not None and (event not in PRAYERS or kind not in ("fard","sunnah","mosque") or "units" in value):
            raise ValueError("Kies Fard of Sunnah.")
        if kind == "mosque" and (not family.get("mosque_profiles", {}).get(member)
                                  or family.get("women", {}).get(member) or value.get("automatic")):
            raise ValueError("Geen moskeebonus voor dit profiel")
        milestone = value.get("milestone")
        if milestone is not None and (not isinstance(milestone, str) or not enabled
                                      or MILESTONES.get(milestone) != event):
            raise ValueError("Ongeldige bonus")
        scores=family.setdefault("scores",{}).setdefault(member,{})
        events=scores.setdefault(stamp,{})
        if event in MEDIA_EVENTS:
            seconds = value.get("seconds")
            # Cumulative playback in one local date, including the repeated DST hour.
            if not enabled or type(seconds) is not int or not 1 <= seconds <= 25 * 3600:
                raise ValueError("Ongeldige afspeelduur")
            if not MEDIA_EVENTS.intersection(events):
                events["media_seconds"] = max(events.get("media_seconds", 0), seconds)
            return
        if enabled and event in ("fast", "ramadan"):
            events.pop("fast" if event == "ramadan" else "ramadan", None)
        if event in PRAYERS:
            if kind is None:  # Previous dashboard versions sent one button and a rakaat count.
                marks={"fard":enabled,"sunnah":enabled and units>0}
            else:
                marks=prayer_marks(events.get(event))
                if isinstance(events.get(event), dict) and events[event].get("mosque"):
                    marks["mosque"] = True
                if kind == "mosque" and enabled:
                    marks["fard"] = True
                marks[kind]=enabled
                if not marks["fard"] or not marks.get("mosque"):
                    marks.pop("mosque", None)
            if any(marks.values()): events[event]=marks
            else: events.pop(event,None)
        elif enabled: events[event]=0
        else: events.pop(event,None)
        if milestone:
            events[milestone] = 1  # Stored as 1 + value, i.e. two bonus points.
        if not enabled:
            for bonus, base in MILESTONES.items():
                if base == event:
                    events.pop(bonus, None)
        # Store combinations only on the day of an actual registration. Past rounds stay unchanged.
        for pair, bonus in ((("dua", "dhikr"), "dua_dhikr"), (("wudu_lesson", "salah_lesson"), "practice_pair")):
            if event in pair:
                if all(key in events for key in pair):
                    events[bonus] = 1
                else:
                    events.pop(bonus, None)
        # Keep provenance separate from the point totals. Only the current
        # profile sees it, and only the latest day is needed for the card.
        records = family.setdefault("automatic_scores", {})
        record = records.get(member, {})
        automatic = set(record.get("events", ())) if record.get("day") == stamp else set()
        if event not in PRAYERS and value.get("automatic") is True and enabled:
            automatic.add(event)
        automatic.intersection_update(events)
        if automatic:
            records[member] = {"day": stamp, "events": sorted(automatic)}
        else:
            records.pop(member, None)
        if not events: scores.pop(stamp,None)
    elif action=="family_avatar":
        choices=avatars(family)
        if (not isinstance(value,dict) or set(value)!={"member","icon"}
                or not isinstance(value["member"],str) or value["member"] not in choices
                or type(value["icon"]) is not int or not 0 <= value["icon"] < AVATAR_COUNT
                or any(k!=value["member"] and n==value["icon"] for k,n in choices.items())):
            raise ValueError("Kies een vrij profielicoon")
        family["avatars"]={**choices,value["member"]:value["icon"]}
    elif action=="family_overview":
        # Older panels send just the card order. Keep any existing header choices.
        order = value
        header = None
        if isinstance(value, dict):
            header = value.get("header")
            if (set(value) != {"order", "header"} or not isinstance(header, list)
                    or len(header) > 4 or any(key not in ("hero", "modules", "audio", "focus") for key in header)
                    or len(set(header)) != len(header)):
                raise ValueError("Ongeldige selectie voor Overzicht")
            order = value["order"]
        if (not isinstance(order, list) or len(order) > 32 or
                any(key != "live" and (type(key) is not int or key in (17, 25) or not active(key)) for key in order)
                or len(set(order)) != len(order)):
            raise ValueError("Ongeldige selectie voor Overzicht")
        prefs = family.setdefault("preferences", {}).setdefault(member, {})
        prefs["overview"] = list(order)
        if header is not None:
            prefs["overview_header"] = list(header)
    elif action=="family_dhikr":
        if not active(7) or value not in ("tasbih","tahmid","takbir","tahlil"):
            raise ValueError("Onbekende dhikr")
        family.setdefault("preferences",{}).setdefault(member,{})["dhikr"]=value
    else: raise ValueError("Onbekende gezinsactie")


def pause_alarms(families, modules, selected=None):
    """Keep previous dates for reference, but require a new explicit activation."""
    if 15 in modules:
        return families
    result=families
    for account,family in families.items():
        for member,prefs in family.get("preferences",{}).items():
            if selected and selected_member(account, selected) != member:
                continue
            dates=prefs.get("alarm",{}).get("fast_alarm_dates")
            if not dates: continue
            if result is families: result=dict(families)
            account_copy=result[account]
            preferences=dict(account_copy["preferences"])
            preferences[member]={**prefs,"paused_alarm_dates":list(dates),
                                 "alarm":{**prefs["alarm"],"fast_alarm_dates":[]}}
            result[account]={**account_copy,"preferences":preferences}
    return result
