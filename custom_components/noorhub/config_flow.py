"""One instance, no YAML. Hardware and modules configured in the NoorHub panel."""
from homeassistant import config_entries
try:
    import probatio as vol
except ImportError:
    import voluptuous as vol

class NoorHubConfigFlow(config_entries.ConfigFlow, domain="noorhub"):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        if self._async_current_entries():
            return self.async_abort(reason="already_configured")
        if user_input is not None:
            # Only fresh user installations request an initial dashboard preference.
            return self.async_create_entry(title="NoorHub", data={
                "start_requested": True, "start_user": self.context.get("user_id")
            })
        return self.async_show_form(step_id="user", data_schema=vol.Schema({}))
