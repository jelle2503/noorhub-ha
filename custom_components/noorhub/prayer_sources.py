"""Adapt Home Assistant Islamic Prayer Times entities to NoorHub's event model."""
from datetime import timedelta, timezone
from .engine import NIGHT, PRAYERS, timestamp

IPT = "islamic_prayer_times"
SENSOR_NAMES = {**{name:name for name in PRAYERS}, "sunrise":"shuruq"}


def ipt_events(now, sensors, windows=(), previous=()):
    today=now.date()
    events={}
    def add(name,value):
        stamp=timestamp(value)
        if stamp is None or name not in {*PRAYERS,"shuruq"}: return
        day=stamp.astimezone(now.tzinfo).date()
        if today-timedelta(days=1)<=day<=today+timedelta(days=3):
            start=stamp.astimezone(timezone.utc)
            events[name,day]={"name":name,"start":start.isoformat(),"iqama":None}
    for row in windows:
        if isinstance(row,dict):
            summary=str(row.get("summary","")).strip().lower()
            add(SENSOR_NAMES.get(summary,summary),row.get("start"))
    for key,name in SENSOR_NAMES.items():
        stamp=timestamp(sensors.get(key))
        if stamp and stamp.astimezone(now.tzinfo).date()==today:
            add(name,sensors[key])
    if sensors.get("next_prayer") in PRAYERS:
        add(sensors["next_prayer"],sensors.get("next_prayer_starts"))
    if not any(day>=today and name in PRAYERS for name,day in events): return []
    yesterday=today-timedelta(days=1)
    if ("maghrib",yesterday) not in events:
        for row in previous:
            if not isinstance(row,dict) or row.get("name")!="maghrib": continue
            stamp=timestamp(row.get("start"))
            if stamp and stamp.astimezone(now.tzinfo).date()==yesterday:
                add("maghrib",row["start"])
                break
    for (name,day),row in list(events.items()):
        fajr=events.get(("fajr",day+timedelta(days=1)))
        if name=="maghrib" and fajr:
            sunset=timestamp(row["start"]); duration=timestamp(fajr["start"])-sunset
            if timedelta()<duration<timedelta(days=1):
                events[NIGHT,day]={"name":NIGHT,"start":(sunset+duration*2/3).isoformat(),"iqama":None}
    return sorted(events.values(),key=lambda row:row["start"])
