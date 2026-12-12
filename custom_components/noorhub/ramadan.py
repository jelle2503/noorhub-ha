"""Local Hijri source policy for calendar display and Fajr-based suhoor scheduling."""
from datetime import date, timedelta

METHODS = ("islamic-umalqura", "islamic-civil")
MONTHS = (
    "muharram", "safar", "rabi_al_awwal", "rabi_al_thani", "jumada_al_ula",
    "jumada_al_akhirah", "rajab", "shaban", "ramadan", "shawwal",
    "dhu_al_qidah", "dhu_al_hijjah",
)


def civil_start(year, month):
    """Tabular Islamic civil month start, on the proleptic Gregorian calendar."""
    days = (year - 1) * 354 + (3 + 11 * year) // 30 + (59 * (month - 1) + 1) // 2
    return date(622, 7, 19) + timedelta(days=days)


def validate_anchor(value):
    if value is None:
        return None
    fields = {"date", "offset", "source", "region", "method", "zone", "year", "month"}
    try:
        if not isinstance(value, dict) or set(value) != fields:
            raise ValueError
        year, month, offset = value["year"], value["month"], value["offset"]
        if type(year) is not int or not 1 <= year <= 1600:
            raise ValueError
        if type(month) is not int or not 1 <= month <= 12:
            raise ValueError
        if type(offset) is not int or abs(offset) > 2 or value["method"] not in METHODS:
            raise ValueError
        day = date.fromisoformat(value["date"])
        baseline = civil_start(year, month)
        if day.isoformat() != value["date"] or not 1900 <= day.year <= 2099:
            raise ValueError
        tolerance = 0 if value["method"] == "islamic-civil" else 3
        if abs((day - baseline).days - offset) > tolerance:
            raise ValueError
        for key, limit in (("source", 120), ("region", 80), ("zone", 80)):
            if not isinstance(value[key], str) or not 1 <= len(value[key].strip()) <= limit:
                raise ValueError
        return {**value, "source":value["source"].strip(), "region":value["region"].strip()}
    except (TypeError, ValueError, OverflowError) as err:
        raise ValueError("Ongeldige lokale maandstart") from err


def parse_mosque_date(values):
    try:
        day, year = int(values["day"]), int(values["year"])
        month = str(values["month"]).strip().lower()
        aliases = {"ramadhan":9, "رمضان":9, "jumada_al_akhira":6, "dhu_al_qadah":11}
        number = int(month) if month.isdecimal() else (
            MONTHS.index(month) + 1 if month in MONTHS else aliases.get(month, 0)
        )
        if 1 <= day <= 30 and 1 <= number <= 12 and 1 <= year <= 1600:
            return {"day":day, "month":number, "year":year}
    except (KeyError, TypeError, ValueError):
        pass
    return None


def local_date(day, settings, zone, observation_day, observation):
    """Prefer a dated announcement; use the mosque sensor only on its observed day."""
    anchor = settings["calendar_anchor"]
    if anchor and anchor["zone"] == zone and anchor["method"] == settings["calendar_method"]:
        delta = (day - date.fromisoformat(anchor["date"])).days
        month, year = anchor["month"], anchor["year"]
        if 0 <= delta < 29:
            return {"day":delta + 1, "month":month, "year":year}, "announcement"
        # A previous mosque value may contradict a newer local announcement.
        if -2 <= delta < 0 and month == 9:
            return None, "outside_announced_ramadan"
        if delta == 29 and month == 9:
            if day == observation_day and observation in (
                {"day":30, "month":9, "year":year}, {"day":1, "month":10, "year":year}
            ):
                return observation, "mawaqit"
            return None, "unconfirmed"
        if 30 <= delta <= 32 and month == 9 and observation and observation["month"] == 9:
            return None, "outside_announced_ramadan"
    if day == observation_day and observation:
        return observation, "mawaqit"
    return None, "unconfirmed"
