"""Projection for the shared screen. Never pass profile IDs, preferences or score details."""
from . import household
from .engine import WIDGET_MODULES, next_tahajjud_window


def visible_display(settings, active):
    display = settings.get("wall_display") or {}
    if not display:
        return {}
    widgets = [w for w in display["widgets"] if active(WIDGET_MODULES[w["kind"]])]
    return {**display, "widgets": widgets}


def public_people(runtime, now, kinds, events):
    anchor = getattr(runtime, "house_profile", None) or getattr(runtime, "primary_account", None) or ""
    account, _, selected = anchor.partition("/")
    family = getattr(runtime, "families", {}).get(account, {})
    if not account or not kinds.intersection({"profiles", "leaderboard", "fast_wake", "verse_wake", "tahajjud_wake"}):
        return []
    scores = {}
    if "leaderboard" in kinds and family.get("competition") and runtime.active(25):
        scores = household.competition_summary(family, now.date(), None)["standings"]
    names = {household.BASE: family.get("name", "NoorHub"), **family.get("members", {})}
    people = []
    for key, name in names.items():
        actor = household.identity(account, key, runtime.families)
        settings = runtime.effective_settings(actor)
        if settings.get("wall_share") is not True:
            continue
        row = {"name": name}
        if key in scores:
            row["points"] = {period: sum(parts.values()) for period, parts in scores[key].items()}
        if "profiles" in kinds or key == (selected or household.BASE):
            prefs = family.get("preferences", {}).get(key, {})
            if "verse_wake" in kinds and 27 in settings["modules"]:
                alarm = prefs.get("verse_alarm") or {}
                if alarm.get("enabled"):
                    row["verse_wake"] = {"time": alarm["time"], "days": alarm["days"]}
            if "tahajjud_wake" in kinds and 10 in settings["modules"] and settings.get("tahajjud_enabled"):
                window = next_tahajjud_window(events, now, settings["tahajjud_offset"],
                                              settings.get("tahajjud_program"), settings.get("tahajjud_plan"))
                if window:
                    row["tahajjud_wake"] = window["wake"].isoformat()
            if "fast_wake" in kinds and events and 15 in settings["modules"]:
                dated, _ = runtime.calendar_policy(now, None)
                alarm = prefs.get("alarm") or {}
                wakes = []
                if settings.get("fast_alarm_enabled"):
                    wakes.append(runtime.fasting_wake(now, dated, settings, settings["fast_alarm_dates"]))
                if alarm.get("fast_alarm_speakers") and alarm.get("fast_alarm_dates"):
                    wakes.append(runtime.fasting_wake(now, dated, {**settings, **alarm}, alarm["fast_alarm_dates"]))
                wake = min((value for value in wakes if value), default=None)
                if wake:
                    row["fast_wake"] = wake.isoformat()
        if "profiles" in kinds or "points" in row or len(row) > 1:
            if key == (selected or household.BASE):
                people.insert(0, row)
            else:
                people.append(row)
    return people
