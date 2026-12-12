"""Technical release and calendar information for Home Assistant's diagnostics download."""
from homeassistant.const import __version__ as core_version
from homeassistant.loader import async_get_integration
from .const import DOMAIN, VERSION


async def async_get_config_entry_diagnostics(hass, entry):
    runtime = hass.data.get(DOMAIN, {}).get("runtime")
    mawaqit_loaded = "mawaqit" in hass.config.components
    mawaqit_version = None
    if mawaqit_loaded:
        provider = await async_get_integration(hass, "mawaqit")
        if provider.version is not None:
            mawaqit_version = str(provider.version)

    # Select fields individually. Neither configuration nor household records belong here.
    system = runtime.system if runtime else {}
    hw = system.get("hardware", {})
    arch = hw.get("arch")
    channel = system.get("channel")
    return {
        "noorhub_version": VERSION,
        "ha_core_version": core_version,
        "config_entry_version": entry.version,
        "architecture": arch if arch in ("amd64","aarch64","armv7","i386") else None,
        "channel": channel if channel in ("stable","beta") else None,
        "mawaqit_loaded": mawaqit_loaded,
        "mawaqit_version": mawaqit_version,
        "calendar_configured": bool(runtime and runtime.settings.get("calendar")),
        "calendar_current": bool(runtime and runtime.fresh()),
    }
