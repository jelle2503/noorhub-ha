"""Restore only readable lights whose last HA change still belongs to the scene."""
from copy import deepcopy

COLOR_FIELDS = {"color_temp":"color_temp_kelvin", "rgb":"rgb_color", "rgbw":"rgbw_color",
                "rgbww":"rgbww_color", "hs":"hs_color", "xy":"xy_color"}


def members(scene):
    values = scene.attributes.get("entity_id", [])
    return list(dict.fromkeys(v for v in values if isinstance(v,str))) if isinstance(values,(list,tuple)) else []


def supports_transition(scene, states):
    targets = members(scene)
    return bool(targets) and all(t.startswith("light.") and (light := states.get(t))
                                 and light.state in ("on","off") and light.attributes.get("supported_features",0) & 32
                                 for t in targets)


def light_snapshot(light):
    if not light or light.state not in ("on", "off"):
        return None
    if light.state == "off":
        return {"action":"turn_off", "values":{}}
    attrs = light.attributes
    mode = attrs.get("color_mode")
    if mode not in {*COLOR_FIELDS, "brightness", "white", "onoff"}:
        return None
    values = {}
    if mode != "onoff":
        brightness = attrs.get("brightness")
        if type(brightness) is not int:
            return None
        values["white" if mode == "white" else "brightness"] = brightness
    field = COLOR_FIELDS.get(mode)
    if field:
        if attrs.get(field) is None:
            return None
        values[field] = deepcopy(attrs[field])
    if attrs.get("effect") in (attrs.get("effect_list") or []):
        values["effect"] = attrs["effect"]
    return {"action":"turn_on", "values":values}


def owned(state, context_id):
    context = getattr(state,"context",None)
    return bool(context and context_id and context_id in (context.id, context.parent_id))


class Atmosphere:
    def __init__(self, runtime):
        self.rt = runtime
        self.pending = {}
        self.status = ""

    async def activate(self, scene, now, new_context):
        rt = self.rt
        targets = members(scene)
        duration = rt.settings["scene_restore_minutes"]
        transition = rt.settings["scene_transition"] if supports_transition(scene,rt.hass.states) else 0
        data = {"entity_id":scene.entity_id}
        if transition:
            data["transition"] = transition
        if not duration:
            await rt.hass.services.async_call("scene", "turn_on", data, blocking=True)
            return
        context = new_context()
        previous = self.pending.copy()
        changed = 0
        for target in targets:
            if not target.startswith("light."):
                continue
            light = rt.hass.states.get(target)
            original = light_snapshot(light)
            if original is None:
                continue
            active = previous.get(target)
            if active and owned(light,active["context"]):
                original = active["original"]
            self.pending[target] = {"original":original, "context":context.id, "due":now.timestamp()+60*duration}
            changed += 1
        if changed:
            try:
                await rt.save()
            except Exception:
                self.pending = previous
                raise
        # A failing integration can already have changed a subset of the lights.
        # Keep the per-light claims even when the scene service raises.
        self.status = f"{changed}/{len(targets)}"
        await rt.hass.services.async_call("scene","turn_on",data,blocking=True,context=context)

    async def restore(self, now, *, cancel=False):
        stamp = now.timestamp()
        due = [target for target, row in self.pending.items() if cancel or stamp >= row.get("retry_at", row["due"])]
        if not due:
            return
        restored = 0
        failed = 0
        retrying = 0
        for target in due:
            row = self.pending[target]
            state = self.rt.hass.states.get(target)
            expired_retry = "retry_at" in row and stamp > row["due"] + 120
            if not cancel and not expired_retry and owned(state,row["context"]) and state.state in ("on","off"):
                original = row["original"]
                try:
                    await self.rt.hass.services.async_call("light",original["action"],
                        {"entity_id":target,**original["values"]},blocking=True)
                    restored += 1
                except Exception:
                    if "retry_at" not in row and stamp + 15 <= row["due"] + 120:
                        row["retry_at"] = stamp + 15
                        retrying += 1
                        continue
                    failed += 1
            self.pending.pop(target)
        self.status = f"{restored}/{len(due)}"
        self.rt.record(f"Lichtherstel: {restored} hersteld, {failed} mislukt, {len(due)-restored-failed-retrying} overgeslagen, {retrying} opnieuw gepland")
        await self.rt.save()
