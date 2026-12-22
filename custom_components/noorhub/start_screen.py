"""Manage the current HA user’s start panel. The wall is a separate device."""
from __future__ import annotations

from typing import Any

PANEL = "noorhub"
# Keep the old override and the new one in a single HA user-data write.
PREVIOUS = "noorhub_previous_panel"


class StartScreenError(Exception):
    """The account or its preferences changed while the selection was open."""


def preferences(store) -> dict[str, Any]:
    value = store.data.get("core")
    if value is None:
        return {}
    if not isinstance(value, dict) or not isinstance(value.get("default_panel"), (str, type(None))):
        raise StartScreenError
    return value


async def update_panel(store, enable: bool) -> None:
    had_core = "core" in store.data
    original = store.data.get("core")
    old = preferences(store)
    if (old.get("default_panel") == PANEL) == enable:
        return
    new = old.copy()
    if enable:
        new[PREVIOUS] = old.get("default_panel")
        new["default_panel"] = PANEL
    else:
        previous = new.pop(PREVIOUS, None)
        if isinstance(previous, str) and previous and previous != PANEL:
            new["default_panel"] = previous
        else:
            new.pop("default_panel", None)
    try:
        await store.async_set_item("core", new)
    except Exception:
        # HA updates its in-memory dictionary before awaiting the disk write.
        # Avoid reverting a concurrent update or treating a failed write as saved.
        if store.data.get("core") is new:
            if had_core:
                store.data["core"] = original
            else:
                store.data.pop("core", None)
        raise


async def restore_display(hass, user_id: str) -> None:
    """Remove only our own override when the owner unpairs a display."""
    from homeassistant.components.frontend.storage import async_user_store

    user = await hass.auth.async_get_user(user_id)
    if not user or user.is_admin or user.system_generated:
        return
    store = await async_user_store(hass, user_id)
    if PREVIOUS in preferences(store):
        await update_panel(store, False)


async def start_screen(hass, runtime, connection, msg, *, allowed):
    from homeassistant.components.frontend.storage import async_user_store

    actor = connection.user
    action = msg.get("action", "status")
    async with runtime.lock:
        if not actor.is_admin or not allowed(runtime, connection):
            raise PermissionError
        if action not in ("status", "set", "restore") or (action != "status" and msg.get("user_id") != actor.id):
            raise StartScreenError
        store = await async_user_store(hass, actor.id)
        if not allowed(runtime, connection) or not runtime.running or runtime.closed:
            raise PermissionError
        if action != "status":
            await update_panel(store, action == "set")
        return {"accounts": [{"id": actor.id, "name": actor.name, "tablet": False, "available": True,
                               "enabled": preferences(store).get("default_panel") == PANEL}]}
