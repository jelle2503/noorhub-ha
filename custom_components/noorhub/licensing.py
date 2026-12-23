"""Offline entitlement verification. No payment credentials or signing key on client.

Signed, installation-bound, time-limited Ed25519 tokens. This is not tamper-proof DRM:
owners of a local HA installation can modify its software and clock.
"""
import base64
import copy
import json
import time
import uuid
from datetime import datetime, timezone
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
from .const import DEFAULTS, INCLUDED_LAYOUTS, VISUAL_OPTIONS, PLANS, FREE_THEMES, STANDARD_PALETTES, THEME_FIELDS

ISSUER = "noorhub"
MAX_LIFETIME = 366 * 86400
FLAGS = {1:("adhan_enabled",),2:("suhoor_enabled",),5:("tv_manual","tv_prayer"),10:("tahajjud_enabled",),11:("scene_enabled",),15:("fast_alarm_enabled",),14:("kahf_enabled",)}


def encode(data):
    return base64.urlsafe_b64encode(data).decode("ascii").rstrip("=")


def decode(data):
    if not isinstance(data,str) or not data or any(c not in "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_" for c in data):
        raise ValueError("Ongeldige licentiecode")
    raw=base64.b64decode(data+"="*(-len(data)%4),altchars=b"-_",validate=True)
    if encode(raw)!=data: raise ValueError("Ongeldige licentiecode")
    return raw


def new_installation_id():
    return str(uuid.uuid4())


def valid_installation_id(value):
    try: return str(uuid.UUID(value)) == value
    except (ValueError,TypeError,AttributeError): return False


def verify_token(token, public_key, installation_id, now=None):
    """Verify signature and claims; permit inspection of expired signed claims."""
    if not isinstance(token,str) or len(token)>4096 or token.count(".")!=1:
        raise ValueError("Ongeldige licentiecode")
    if not public_key: raise ValueError("Geen publieke licentiesleutel ingesteld")
    try:
        body,signature=token.split(".")
        key=serialization.load_pem_public_key(public_key)
        if not isinstance(key,Ed25519PublicKey): raise ValueError("Verkeerd sleuteltype")
        key.verify(decode(signature),body.encode("ascii"))
        claims=json.loads(decode(body))
        if not isinstance(claims,dict): raise ValueError("Ongeldige claims")
        if claims.get("v")!=1 or claims.get("iss")!=ISSUER or claims.get("plan") not in ("plus","family"):
            raise ValueError("Ongeldige licentieclaims")
        if not valid_installation_id(installation_id) or claims.get("installation_id")!=installation_id:
            raise ValueError("Licentie hoort bij een andere installatie")
        iat,exp=claims.get("iat"),claims.get("exp")
        now=time.time() if now is None else now
        if type(iat) is not int or type(exp) is not int or not 0<exp-iat<=MAX_LIFETIME or iat>now+60:
            raise ValueError("Ongeldige licentieperiode")
        return claims
    except Exception as exc:
        # Never log or reflect the submitted bearer token.
        raise ValueError("Licentie ongeldig, niet voor deze installatie of niet ondertekend door de licentie-uitgever") from exc


def entitlement(claims=None, now=None, invalid=False):
    now=time.time() if now is None else now
    if claims and claims["iat"]<=now+60 and now<claims["exp"]:
        plan,status=claims["plan"],"active"
    else:
        plan,status="basic",("expired" if claims and now>=claims["exp"] else "invalid" if invalid or claims else "basic")
    return {"plan":plan,"status":status,"expires_at":datetime.fromtimestamp(claims["exp"],timezone.utc).isoformat() if claims else None,
            "allowed_modules":list(PLANS[plan]["modules"]), "allowed_themes":list(PLANS[plan]["themes"])}


def has_previous_access(data):
    """Only migrate persisted installations. A fresh setup writes an explicit False."""
    return (valid_installation_id(data.get("installation_id"))
            and isinstance(data.get("settings"), dict)
            and data.get("previous_access", True) is True)


def profile_access(info, user, selected, previous=False):
    """Keep billing state separate from the rights of the active local profile."""
    from .const import FORMERLY_FREE
    plan = info["plan"]
    personal = plan == "family" or (plan == "plus" and user == selected)
    level = plan if personal else "basic"
    modules = set(PLANS[level]["modules"])
    if previous:
        modules.update(FORMERLY_FREE)
    return {**info, "plan": level, "installation_plan": plan, "previous_access": previous,
            "allowed_modules": sorted(modules), "allowed_themes": list(PLANS[level]["themes"]),
            "advanced_audio": previous or personal, "house_audio": previous or plan != "basic",
            "personal_alarm": personal}


def pause_profile_jobs(families, installation, anchor, previous=False):
    """Suspend disallowed jobs per member without copying progress to a new assignee."""
    changes = {}
    home = (anchor or "").partition("/")[0]
    for account, family in families.items():
        member = family.get("plus_member")
        if member != "self" and member not in family.get("members", {}):
            member = (anchor or "").partition("/")[2] or "self"
        selected = home if member == "self" else home + "/" + member
        for key in ["self", *family.get("members", {})]:
            user = account if key == "self" else account + "/" + key
            rights = profile_access(installation, user, selected, previous)
            allowed = rights["allowed_modules"]
            prefs = family.get("preferences", {}).get(key, {})
            setup = family.get("setups", {}).get(key, {})
            disarm = [name for module, name in ((2, "suhoor_enabled"), (15, "fast_alarm_enabled"),
                      (10, "tahajjud_enabled")) if setup.get(name) and
                      (module not in allowed or module == 10 and not rights["personal_alarm"])]
            verse = 27 not in allowed and prefs.get("verse_alarm", {}).get("enabled")
            planned = 15 not in allowed and prefs.get("alarm", {}).get("fast_alarm_dates")
            weekly = not rights["advanced_audio"] and any(r.get("enabled") for r in setup.get("verse_schedule", []))
            if not (disarm or verse or planned or weekly):
                continue
            if account not in changes:
                changes[account] = copy.deepcopy(family)
            updated = changes[account]
            for name in disarm:
                updated["setups"][key][name] = False
            if weekly:
                for rule in updated["setups"][key]["verse_schedule"]:
                    rule["enabled"] = False
            if verse:
                updated["preferences"][key]["verse_alarm"]["enabled"] = False
            if planned:
                values = updated["preferences"][key]
                values["paused_alarm_dates"] = values["alarm"].pop("fast_alarm_dates")
    return {**families, **changes} if changes else families


def advanced_levels(config):
    return {k: v for k, v in config.items() if (k == "volumes" or k.endswith("_volumes")) and v}


def check_extra_settings(patch, before, info):
    if not isinstance(patch, dict):
        raise ValueError("Ongeldige instellingen")
    if not info["house_audio"]:
        routes = patch.get("multiroom")
        if patch.get("kahf_enabled") or (isinstance(routes, dict) and
                advanced_levels(routes) and advanced_levels(routes) != advanced_levels(before.get("multiroom", {}))):
            raise ValueError("Voor deze functie is Plus of Family nodig")
    if not info["personal_alarm"] and patch.get("tahajjud_enabled"):
        raise ValueError("Voor deze module is een hoger NoorHub-abonnement vereist")


def required_plan(module_id):
    return next(plan for plan,info in PLANS.items() if module_id in info["modules"])


def restrict_settings(settings, allowed, allowed_themes=FREE_THEMES, *, paid_visuals=False):
    """Remove unavailable modules and disarm their jobs, preserving data and mappings."""
    result=copy.deepcopy(settings)
    if not paid_visuals:
        result["card_motion"] = "off"
    # Public snapshots (including the wall) only expose the current plan's colors.
    for key, choices in VISUAL_OPTIONS.items():
        result.setdefault(key, DEFAULTS[key])
        if result.get(key) not in choices or (not paid_visuals and key not in INCLUDED_LAYOUTS):
            result[key] = "classic"
    display = result.get("wall_display")
    if display and display.get("theme") not in (*allowed_themes, "inherit"):
        display["theme"] = "inherit"
    theme = result["theme"]
    if theme["preset"] not in allowed_themes:
        theme["preset"] = "emerald"
    if theme["preset"] in STANDARD_PALETTES:
        theme.update(zip(THEME_FIELDS, STANDARD_PALETTES[theme["preset"]]))
    result["modules"]=sorted(set(result["modules"]) & set(allowed) | {20})
    for rule in result.get("verse_schedule",[]):
        menu=result.get("speaker_menu")
        if 3 not in result["modules"] or (menu is not None and rule.get("speaker") not in menu):
            rule["enabled"]=False
    for module,keys in FLAGS.items():
        if module not in result["modules"]:
            for key in keys: result[key]=False
    return result


def validate_entitlement_patch(patch, allowed, allowed_themes=FREE_THEMES, *, paid_visuals=False):
    if not isinstance(patch,dict): raise ValueError("Ongeldige instellingen")
    # Changing a layout or losing Plus must never retime a saved alarm.
    # Removing a schedule and switching off its alarm remains available to everyone.
    if not paid_visuals and ("card_motion" in patch or patch.get("tahajjud_plan")):
        raise ValueError("Voor deze weergave is Plus of Family vereist")
    if not paid_visuals and any(patch[key] != "classic" for key in (VISUAL_OPTIONS.keys() & patch.keys()) - INCLUDED_LAYOUTS):
        raise ValueError("Voor deze weergave is Plus of Family vereist")
    display = patch.get("wall_display")
    if isinstance(display, dict) and display and display.get("theme") not in (*allowed_themes, "inherit"):
        raise ValueError("Dit thema vereist Plus of Family")
    if {"wall_layout", "wall_display", "wall_share"}.intersection(patch) and 17 not in allowed:
        raise ValueError("Wall Display is niet beschikbaar")
    if "theme" in patch:
        theme=patch["theme"]
        if not isinstance(theme,dict) or theme.get("preset") not in allowed_themes:
            raise ValueError("Voor eigen kleuren en Signature-thema’s is Plus of Family vereist")
        if "custom" not in allowed_themes:
            expected = STANDARD_PALETTES[theme["preset"]]
            if any(not isinstance(theme.get(field), str) or theme[field].lower() != color
                   for field, color in zip(THEME_FIELDS, expected)):
                raise ValueError("Voor eigen kleuren en Signature-thema’s is Plus of Family vereist")
    if "modules" in patch:
        ids=patch["modules"]
        if not isinstance(ids,list) or any(type(i) is not int for i in ids): raise ValueError("Ongeldige modules")
        if any(i not in allowed for i in ids): raise ValueError("Voor deze module is een hoger NoorHub-abonnement vereist")
    for module,keys in FLAGS.items():
        if module not in allowed and any(patch.get(key) is True for key in keys):
            raise ValueError("Voor deze functie is een hoger NoorHub-abonnement vereist")
