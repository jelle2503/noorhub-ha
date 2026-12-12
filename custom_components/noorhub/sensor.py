"""Read-only HA entities for the next prayer and Ramadan timers."""
from datetime import timedelta
from homeassistant.components.sensor import SensorEntity, SensorDeviceClass
from homeassistant.util import dt as dt_util
from .const import DOMAIN
from .engine import next_event, timestamp

SCAN_INTERVAL=timedelta(seconds=30)

async def async_setup_entry(hass,entry,async_add_entities):
    runtime=hass.data[DOMAIN]["runtime"]
    async_add_entities([NoorSensor(runtime,entry.entry_id,*spec) for spec in [
        ("next_prayer","Volgend gebed",None),
        ("next_prayer_at","Volgend gebed tijd",SensorDeviceClass.TIMESTAMP),
        ("suhoor_end","Suhoor einde",SensorDeviceClass.TIMESTAMP),
        ("suhoor_alarm_at","Suhoor wektijd",SensorDeviceClass.TIMESTAMP),
        ("suhoor_remaining","Suhoor resterend",None),
        ("iftar_at","Iftar tijd",SensorDeviceClass.TIMESTAMP),
        ("last_third","Laatste derde nacht",SensorDeviceClass.TIMESTAMP),
        ("calendar_status","Kalenderstatus",None),
    ]],True)

class NoorSensor(SensorEntity):
    _attr_has_entity_name=False
    def __init__(self,runtime,entry_id,key,name,device_class):
        self.runtime=runtime; self.key=key
        self._attr_name="NoorHub "+name
        self._attr_unique_id=f"{entry_id}_{key}"
        self._attr_device_class=device_class
        self._attr_icon="mdi:clock-outline" if device_class else "mdi:mosque"
        if key=="suhoor_remaining": self._attr_native_unit_of_measurement="min"
    @property
    def available(self):
        if self.key=="calendar_status": return True
        if self.key.startswith("suhoor") or self.key=="iftar_at":
            return self.runtime.fresh() and self.runtime.active(2)
        if self.key=="last_third": return self.runtime.fresh() and self.runtime.active(10)
        return self.runtime.fresh() and self.runtime.active(1)
    @property
    def native_value(self):
        r=self.runtime; now=dt_util.now()
        if self.key=="calendar_status": return "available" if r.fresh() else "unavailable"
        if not self.available: return None
        if self.key.startswith("next_prayer"):
            event=next_event(r.events,now)
            if not event: return None
            return event["name"] if self.key=="next_prayer" else timestamp(event["start"])
        if self.key=="suhoor_alarm_at":
            _, observation=r.hijri_source(now,r.catalog())
            _, eligible=r.calendar_policy(now,observation)
            return r.suhoor_wake(now,eligible)
        name="fajr" if self.key.startswith("suhoor") else "maghrib" if self.key=="iftar_at" else "start of the last third"
        event=next_event(r.events,now,(name,))
        if not event: return None
        at=timestamp(event["start"])
        if self.key=="suhoor_remaining": return max(0,int((at-now).total_seconds()//60))
        return at
