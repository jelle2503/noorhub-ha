"""Manage the HA start panel, scoped to one authenticated user or paired display."""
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


async def start_screen(hass, runtime, connection, msg, *, allowed, eligible):
    from homeassistant.components.frontend.storage import async_user_store

    actor = connection.user
    action = msg.get("action", "status")
    target = msg.get("user_id")
    async with runtime.lock:
        if not actor.is_admin or not allowed(runtime, connection):
            raise PermissionError
        choices = []
        paired = runtime.wall.user_id if actor.is_owner else None
        if paired:
            user = await hass.auth.async_get_user(paired)
            if eligible(user) and not any(p["user"] == paired for p in runtime.kids.profiles.values()):
                choices.append((user, True))
        choices.append((actor, False))
        if action not in ("status", "set", "restore"):
            raise StartScreenError
        if action != "status" and target not in {user.id for user, _ in choices}:
            raise StartScreenError

        stores = {user.id: await async_user_store(hass, user.id) for user, _ in choices}
        for store in stores.values():
            preferences(store)
        if action != "status":
            if not allowed(runtime, connection) or not runtime.running or runtime.closed:
                raise PermissionError
            if target == paired and action == "set" and not runtime.active(17):
                raise StartScreenError
            await update_panel(stores[target], action == "set")

        return {"accounts": [
            {"id": user.id, "name": user.name, "tablet": tablet,
             "available": not tablet or runtime.active(17),
             "enabled": preferences(stores[user.id]).get("default_panel") == PANEL}
            for user, tablet in choices
        ]}
