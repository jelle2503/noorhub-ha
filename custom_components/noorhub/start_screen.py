"""Manage the current HA user’s start panel."""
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


async def place_first(store, enable: bool) -> None:
    """HA sorts explicit panelOrder before the default. Keep other items in place."""
    sidebar = store.data.get("sidebar", {})
    if not isinstance(sidebar, dict):
        return
    order = sidebar.get("panelOrder", [])
    if not isinstance(order, list):
        return
    key = "noorhub_previous_position"
    hidden_key = "noorhub_hidden_position"
    hidden = sidebar.get("hiddenPanels", [])
    data = sidebar.copy()
    others = [item for item in order if item != PANEL]
    if enable:
        if not order or order[0] != PANEL:
            data.setdefault(key, order.index(PANEL) if PANEL in order else (-1 if "panelOrder" in sidebar else -2))
            data["panelOrder"] = [PANEL, *others]
        if isinstance(hidden, list) and PANEL in hidden:
            data.setdefault(hidden_key, hidden.index(PANEL))
            data["hiddenPanels"] = [item for item in hidden if item != PANEL]
    else:
        index = data.pop(key, None)
        if order and order[0] == PANEL and type(index) is int:
            if index >= 0:
                others.insert(index, PANEL)
            if index == -2 and not others:
                data.pop("panelOrder")
            else:
                data["panelOrder"] = others
        index = data.pop(hidden_key, None)
        if type(index) is int and isinstance(hidden, list) and PANEL not in hidden:
            data["hiddenPanels"] = hidden.copy()
            data["hiddenPanels"].insert(index, PANEL)
    if data == sidebar:
        return
    try:
        await store.async_set_item("sidebar", data)
    except Exception:
        if store.data.get("sidebar") is data:
            store.data["sidebar"] = sidebar
        raise


async def installation_panel(hass, entry, *, remove=False):
    """Apply once after registration, preserving an explicit later change or opt-out."""
    if not entry.data.get("start_requested") and not (remove and entry.data.get("start_user")):
        return
    from homeassistant.components.frontend.storage import async_user_store

    uid = entry.data.get("start_user")
    users = await hass.auth.async_get_users()
    actor = next((u for u in users if (u.id == uid if uid else u.is_owner)
                  and u.is_active and u.is_admin and not u.system_generated), None)
    if not actor:
        return
    store = await async_user_store(hass, actor.id)
    if remove:
        if PREVIOUS in preferences(store):
            await update_panel(store, False)
        await place_first(store, False)
        return
    await update_panel(store, True)
    await place_first(store, True)
    hass.config_entries.async_update_entry(entry, data={
        **entry.data, "start_user": actor.id, "start_requested": False
    })


async def retire_wall_access(hass, entry_id):
    """Discard obsolete credentials. Retry a legacy start panel restore on next load."""
    import logging
    from homeassistant.helpers.storage import Store

    store = Store(hass, 1, f"noorhub.wall.{entry_id}")
    data = await store.async_load()
    if data is None:
        return
    if isinstance(data, dict) and isinstance(data.get("user_id"), str):
        try:
            await restore_display(hass, data["user_id"])
        except Exception:
            logging.getLogger(__name__).warning("Oude startpagina kon niet worden hersteld")
            return
    await store.async_remove()


async def restore_display(hass, user_id: str) -> None:
    """Remove only our own override for a former display login."""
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
            await place_first(store, action == "set")
        return {"accounts": [{"id": actor.id, "name": actor.name, "available": True,
                               "enabled": preferences(store).get("default_panel") == PANEL}]}
