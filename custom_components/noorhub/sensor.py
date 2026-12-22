"""Former sensor identifiers for the upgrade from NoorHub 0.8.8 and earlier."""

from .binary_sensor import RETIRED_BINARY_SENSORS
from .const import DOMAIN

RETIRED_SENSORS = (
    "next_prayer",
    "next_prayer_at",
    "suhoor_end",
    "suhoor_alarm_at",
    "suhoor_remaining",
    "iftar_at",
    "last_third",
    "calendar_status",
)


def remove_legacy_entities(hass, entry_id):
    """Retire only this entry's former read-only entities, including renamed ones."""
    from homeassistant.helpers import entity_registry as er

    registry = er.async_get(hass)
    retired = {
        "sensor": RETIRED_SENSORS,
        "binary_sensor": RETIRED_BINARY_SENSORS,
        "update": ("core_update",),
    }
    for domain, keys in retired.items():
        for key in keys:
            entity_id = registry.async_get_entity_id(domain, DOMAIN, f"{entry_id}_{key}")
            if entity_id is None:
                continue
            entity = registry.async_get(entity_id)
            if entity is not None and entity.config_entry_id == entry_id:
                registry.async_remove(entity_id)
