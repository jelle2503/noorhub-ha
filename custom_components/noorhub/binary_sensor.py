"""Status entities; the TV itself is handled by state changes, not polling."""
from datetime import timedelta
from homeassistant.components.binary_sensor import BinarySensorEntity
from .const import DOMAIN
SCAN_INTERVAL=timedelta(seconds=30)

async def async_setup_entry(hass,entry,async_add_entities):
    r=hass.data[DOMAIN]["runtime"]
    async_add_entities([Status(r,entry.entry_id,"ramadan","Ramadan actief"),Status(r,entry.entry_id,"focus","TV gebedsrust actief")],True)

class Status(BinarySensorEntity):
    def __init__(self,runtime,entry_id,key,name):
        self.runtime=runtime; self.key=key
        self._attr_name="NoorHub "+name
        self._attr_unique_id=f"{entry_id}_{key}"
    @property
    def available(self):
        return self.runtime.active(2 if self.key=="ramadan" else 5)
    @property
    def is_on(self):
        return self.runtime.ramadan() if self.key=="ramadan" else self.runtime.focus()
