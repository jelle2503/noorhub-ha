"""Household controls and individual access from authenticated HA sessions."""
import asyncio
import copy
import hashlib
import hmac
import re
import secrets
from datetime import datetime, timezone
from time import monotonic

from . import household
from .const import MODULES, VISUAL_OPTIONS
from .learning import LEARNING_GATES
from .multiroom import visible_targets

LOCKED = "Alleen een beheerder kan dit aanpassen"
ASSIGN = "Laat een beheerder eerst een persoonlijke speaker toewijzen"
HOME_MODULES = {1, 2, 3, 10, 13, 14, 15, 25, 28}
# Competition and screen-time policy are household-wide.
SWITCHABLE = {row[0] for row in MODULES} - household.SHARED_MODULES
WAKE = {"suhoor", "tahajjud", "fast_alarm"}
PREFERENCES = {*VISUAL_OPTIONS, "tahajjud_plan", "language", "currency", "theme", "header_mode", "card_motion", "card_colors", "qibla_design", "wall_layout", "wall_display", "wall_share", "modules"}
ALARMS = {"suhoor_program", "tahajjud_program", "suhoor_enabled", "suhoor_minutes", "suhoor_url", "suhoor_volume",
          "tahajjud_enabled", "tahajjud_offset", "tahajjud_url", "tahajjud_volume"}
PERSONAL = set(LEARNING_GATES) | set("""
    family_learning family_score family_dhikr family_overview family_module family_status private_pin module_usage profile_activity sierah_mark sierah_bookmark
    guide_position adhkar_step set_source_mark refresh adhan_stop kahf_stop fast_wake_stop
    audio_control audio_presence audio_progress audio_level radio_play masjid
    dua_play dua_pause dua_resume dua_stop claim_news verse_schedule
    suhoor_stop tahajjud_stop quran_pause quran_resume quran_stop beginner phonetic
    zakat_reminder recitation_library ayah_library ayah_reciter tafsir_source ayah_favorite fast_plan deed_settings
    dhikr_goal salah salah_period prayer_state journey mushaf kids_lesson hifz_stop hifz_clear_position hifz_forget hifz_range hifz_review hifz_goal hifz_done
    fasting ramadan_day erase_profile dhikr dua_daily_mode
""".split())


def locked_modules(family, member):
    allowed = family.get("module_permissions", {}).get(member)
    if allowed is None:
        return HOME_MODULES
    return {row[0] for row in MODULES} - (SWITCHABLE & set(allowed))


def role(family, member):
    return member == "self" or member in family.get("admins", [])


def system_notices(rt, account, member):
    """The installation's administrators only. Never infer this from the HA login alone."""
    anchor = getattr(rt, "house_profile", None) or getattr(rt, "primary_account", None) or ""
    family = rt.families.get(account, {})
    return bool((not anchor or anchor.partition("/")[0] == account)
                and (member == "self" or member in family.get("members", {}) and role(family, member)))


def may_read_system_notices(rt, connection):
    if connection.user.is_admin:
        return system_notices(rt, connection.user.id, current(rt, connection))
    bound = linked_profile(rt, connection.user)
    return bool(bound and system_notices(rt, *bound))


def paired(rt, user_id):
    """Reserve each HA login for at most one profile, including inactive links."""
    return any(user_id in family.get("ha_users", {}).values() for family in rt.families.values())


def eligible_login(rt, user):
    return (user and user.is_active and not user.is_admin and not user.system_generated and not user.is_owner
            and not any(p.get("user") == user.id for p in rt.kids.profiles.values()))


def _account_name(user):
    name = " ".join((user.name or "").split())
    return name[:household.MAX_NAME].rstrip() or "Home Assistant"


def _sync_family(rt, account, owner_name, directory, known_ids):
    """Match by HA ID only. A matching local name never confers access."""
    family = dict(rt.families.get(account, {}))
    # Scores, learning history and alarm settings can be large. Do not copy them
    # on every directory refresh or modify them when reconciling identities.
    for key in ("members", "ha_users", "ha_names", "family_managers"):
        if key in family:
            family[key] = dict(family[key])
    members = family.get("members", {})
    links = family.get("ha_users", {})
    tracked = family.get("ha_names", {})
    for member, uid in list(links.items()):
        if uid not in known_ids:
            # A removed login leaves a local profile. Keep suspended logins reserved.
            del links[member]
            family.get("family_managers", {}).pop(member, None)
            tracked.pop(member, None)

    names = {household.BASE: family.get("name", "Mijn profiel"), **members}
    used = {name.casefold() for name in names.values()}
    for member, current_name in names.items():
        if member == household.BASE:
            desired = owner_name
            if "name" in family and member not in tracked:
                continue
        else:
            desired = directory.get(links.get(member))
            if member not in tracked:
                continue
        if not desired or desired == current_name or desired.casefold() in used - {current_name.casefold()}:
            continue
        used.discard(current_name.casefold())
        used.add(desired.casefold())
        if member == household.BASE:
            family["name"] = desired
        else:
            members[member] = desired
        family.setdefault("ha_names", {})[member] = desired

    if not family.get("pin"):
        return family
    excluded = set(family.get("ha_excluded", []))
    local_names = {name.casefold() for key, name in members.items() if key not in links}
    for uid, name in directory.items():
        if uid in excluded or paired(rt, uid) or name.casefold() in local_names:
            continue
        if len(family.get("members", {})) >= household.MAX_PROFILES - 1:
            break
        # Two separate logins may have identical display names. Keep both distinct.
        label = name
        index = 1
        while label.casefold() in used:
            index += 1
            suffix = f" ({index})"
            label = name[:household.MAX_NAME - len(suffix)].rstrip() + suffix
        member = household.add_member(family, label)
        used.add(label.casefold())
        family.setdefault("ha_users", {})[member] = uid
        family.setdefault("ha_names", {})[member] = label
    if len(family.get("members", {})) != len(rt.families.get(account, {}).get("members", {})):
        family["setups"] = dict(family.get("setups", {}))
        household.initialise(family, rt.settings)
    return family


async def sync_accounts(rt):
    """Read the HA directory under the same lock as profile creation and unlinking."""
    async with rt.lock:
        if rt.closed:
            return
        users = await rt.hass.auth.async_get_users()
        if rt.closed:
            return
        if not rt.house_profile:
            rt.primary_account = next((user.id for user in users if user.is_owner), None)
        directory = {u.id: _account_name(u) for u in users if eligible_login(rt, u)}
        previous = getattr(rt, "ha_directory", None)
        rt.ha_directory = directory
        account = (rt.house_profile or getattr(rt, "primary_account", None) or "").partition("/")[0]
        admin = next((u for u in users if u.id == account and u.is_active and u.is_admin
                      and not u.system_generated), None)
        if not admin:
            return
        original = rt.families.get(account, {})
        family = _sync_family(rt, account, _account_name(admin), directory, {u.id for u in users})
        if family != original:
            families = {**rt.families, account: family}
            old_anchor = rt.house_profile
            if not old_anchor and family.get("members"):
                rt.house_profile = account
            try:
                await rt.save(families=families)
            except BaseException:
                rt.house_profile = old_anchor
                raise
            rt.families = families
        if rt.running and not rt.closed and (previous != directory or family != original):
            rt.hass.bus.async_fire("noorhub_family_changed")


def linked_profile(rt, user):
    """Recheck the stored binding on every request. Never accept an account from the client."""
    if hasattr(user,"binding"):
        from .connect import DeviceUser
        if isinstance(user, DeviceUser) and not user.is_admin:
            account, member = user.binding
            if (rt.connect.valid(user.id.removeprefix("device-"))
                    and member in rt.families.get(account,{}).get("members",{})):
                return account, member
            return None
    if user.is_admin or not paired(rt, user.id) or not eligible_login(rt, user):
        return None
    directory = getattr(rt, "ha_directory", None)
    if directory is not None and user.id not in directory:
        return None
    matches = [(account, member) for account, family in rt.families.items()
               for member, uid in family.get("ha_users", {}).items() if uid == user.id]
    if len(matches) != 1:
        return None
    account, member = matches[0]
    family = rt.families[account]
    if not family.get("pin") or member not in family.get("members", {}) or role(family, member):
        return None
    return account, member


def account_for(rt, connection, member):
    if connection.user.is_admin:
        return connection.user.id
    bound = linked_profile(rt, connection.user)
    if not bound or bound[1] != member:
        raise ValueError(LOCKED)
    return bound[0]


async def account_choices(rt, connection):
    if not allowed(rt, connection):
        raise ValueError(LOCKED)
    users = await rt.hass.auth.async_get_users()
    if not allowed(rt, connection):
        raise ValueError(LOCKED)
    family = rt.families.get(connection.user.id, {})
    if not family.get("pin"):
        raise ValueError(LOCKED)
    own = set(family.get("ha_users", {}).values())
    return {user.id: _account_name(user) for user in users
            if eligible_login(rt, user) and (user.id in own or not paired(rt, user.id))}


def session(rt, connection, preferred=None):
    """Keep the choice and temporary PIN grant on this HA websocket only."""
    sessions = rt.profile_sessions
    key = id(connection)
    if key not in sessions:
        sessions[key] = {"connection": connection, "member": "self", "grant": None, "bound": False}
        subscriptions = getattr(connection, "subscriptions", None)
        if subscriptions is not None:
            def cleanup():
                sessions.pop(key, None)
            subscriptions[-id(rt)] = cleanup
    state = sessions[key]
    # HA may ask for the list of views before the panel restores the device's choice.
    if preferred is not None and not state["bound"]:
        family = rt.families.get(connection.user.id, {})
        state["member"] = preferred if family.get("pin") and preferred in family.get("members", {}) else "self"
        state["bound"] = True
    return sessions[key]


def current(rt, connection):
    return session(rt, connection)["member"]


def select(rt, connection, member, *, editing=False):
    state = session(rt, connection)
    state.pop("private", None)
    if state["member"] != member:
        getattr(rt, "local_listening", {}).pop(id(connection), None)
        getattr(rt, "profile_activity", {}).pop(id(connection), None)
    if not editing:
        state["grant"] = None
    state.update(member=member, bound=True)


def first_manager(rt, connection):
    """Offer initial setup only to the first interactive HA administrator."""
    user = connection.user
    if (not user.is_admin or getattr(user, "system_generated", False)
            or not getattr(user, "is_active", True) or rt.families.get(user.id, {}).get("pin")):
        return False
    anchor = (getattr(rt, "house_profile", None) or "").partition("/")[0]
    if not anchor:
        # Preserve older installations that already have a PIN but no other profiles.
        anchor = next((uid for uid, f in rt.families.items() if f.get("pin")), None)
    return (anchor or getattr(rt, "setup_account", None) or user.id) == user.id


ADMIN_IDLE_SECONDS = 600


def family_grant(rt, connection):
    """Linked logins may manage a subset of profile settings, never the HA installation."""
    bound = linked_profile(rt, connection.user)
    if not bound:
        return None
    account, member = bound
    record = rt.families[account].get("family_managers", {}).get(member)
    state = session(rt, connection)
    grant = state.get("delegated")
    if (record and grant and grant[:3] == (account, member, record["salt"])
            and grant[3] > monotonic() and state["member"] == member):
        return account
    return None


def managed_targets(family):
    return [key for key in family.get("members", {})
            if not role(family, key) and key not in family.get("family_managers", {})]


def renew_admin(rt, connection, member):
    """Only explicit interaction on the already unlocked socket can extend its grant."""
    if member == current(rt, connection) and family_grant(rt, connection):
        state = session(rt, connection)
        state["delegated"] = (*state["delegated"][:3], monotonic() + ADMIN_IDLE_SECONDS)
        return
    if member != current(rt, connection) or not allowed(rt, connection):
        raise ValueError(LOCKED)
    state = session(rt, connection)
    state["grant"] = (state["grant"][0], monotonic() + ADMIN_IDLE_SECONDS)


def allowed(rt, connection):
    if not getattr(connection.user, "is_admin", False):
        return False
    account = connection.user.id
    family = rt.families.get(account, {})
    state = session(rt, connection)
    if getattr(rt, "house_profile", None) and not household.selected_member(account, rt.house_profile):
        return False
    if not family.get("pin"):
        return False
    grant = state["grant"]
    return bool(grant and role(family, grant[0]) and grant[1] > monotonic())


def assignment(rt, user=None):
    """None preserves single-owner installations. Empty means no permitted output."""
    user = user or getattr(rt, "house_profile", None)
    if not user:
        return None
    account, _, member = user.partition("/")
    family = getattr(rt, "families", {}).get(account, {})
    return family.get("wake_speakers", {}).get(member or "self", "" if member else None)


def individual(settings, speakers, entity):
    if not entity or entity not in visible_targets(settings, [s["id"] for s in speakers]):
        return False
    row = next(s for s in speakers if s["id"] == entity)
    return (not set(row.get("group") or []) - {entity} and row.get("platform") != "group"
            and not row.get("is_group") and entity.startswith("media_player."))


def wake_target(rt, user=None):
    target = assignment(rt, user)
    return target if target is None or individual(rt.settings, rt.catalog()["speakers"], target) else ""


def configure_wake(settings, family, member, speaker):
    """Project a single assignment onto all three existing alarm engines."""
    if speaker is None:
        return
    ids = [speaker] if speaker else []
    for kind in ("suhoor", "tahajjud", "fast_alarm"):
        settings[kind + "_speakers"] = list(ids)
        if not speaker:
            settings[kind + "_enabled"] = False
        settings["multiroom"].pop(kind + "_volumes", None)
    settings["fast_alarm_speaker"] = speaker
    settings["fast_alarm_volumes"] = {}
    alarm = family.setdefault("preferences", {}).setdefault(member, {}).setdefault("alarm", {})
    alarm.update(fast_alarm_speakers=ids, fast_alarm_volumes={})
    if not speaker:
        if "verse_alarm" in family["preferences"][member]:
            family["preferences"][member]["verse_alarm"]["enabled"] = False
    if not speaker and alarm.get("fast_alarm_dates"):
        prefs = family["preferences"][member]
        prefs["paused_alarm_dates"] = alarm.pop("fast_alarm_dates")


def release_notice(system):
    """Expose version information without the hardware, feed URL or update journal."""
    status = system.get("status")
    pending = status == "pending_operator_test"
    if (status not in ("available", "pending_operator_test")
            or bool(system.get("pending")) != pending
            or system.get("channel") not in ("stable", "beta")):
        return {}
    version = "installed_version" if pending else "latest_version"
    notice = {"status": status, "channel": system["channel"], "pending": pending,
              version: system.get(version), "marketplace": bool(system.get("marketplace"))}
    if not pending:
        if notice["marketplace"]:
            notice["update_entity"] = system.get("update_entity")
        elif isinstance(system.get("release_notes"), dict):
            notice["release_notes"] = system["release_notes"]
    return notice


def device_saver(rt, account, member, family, device, settings):
    """Return one assigned design, never the owner's snapshot or private widgets."""
    if not isinstance(device, str) or len(device) != 32:
        return None
    saved = family.get("device_savers", {}).get(device)
    if not saved:
        return None
    choice = dict(saved)
    target = choice["profile"]
    if target and target != "self" and target not in family.get("members", {}):
        choice["profile"] = ""
    elif target and target != member and 17 in settings["modules"]:
        design = rt.effective_settings(household.identity(account, target, rt.families))
        choice["design"] = {key: design[key] for key in ("wall_display", "wall_layout", "theme")}
    return choice


def checkout_profile(rt, account, member):
    """Only profiles within the configured household may start an installation purchase."""
    root = getattr(rt, "house_profile", None) or getattr(rt, "primary_account", None) or ""
    family = rt.families.get(account, {})
    return bool(root.partition("/")[0] == account and family.get("pin")
                and (member == "self" or member in family.get("members", {})))


def snapshot(rt, connection, member, *, saver_device=None):
    account = account_for(rt, connection, member)
    linked = not connection.user.is_admin
    family = rt.families.get(account, {})
    user = household.identity(account, member, rt.families)
    admin = allowed(rt, connection) and member == current(rt, connection)
    result = rt.family_snapshot(account, member, connection.user.is_owner and admin)
    from . import listening
    result["listening"], activities = listening.overview(rt, account, member, admin, connection)
    if activities:
        result["household"]["automatic_statuses"] = activities
    kids = getattr(rt, "kids", None)
    if kids and getattr(kids, "quiz", None) and rt.active(30,user) and (linked or kids.quiz_for(connection.user)):
        result["has_family_quiz"] = True
        if result["household"]["competition"] and rt.active(25):
            result["household"]["quiz_board"] = rt.quiz_board(account)
    info = result["household"]
    info["system_notices"] = system_notices(rt, account, member)
    if not info["system_notices"]:
        result.pop("installed_news", None)
        result.pop("release_notice", None)
    if not linked and saver_device:
        info["device_saver"] = device_saver(rt, account, member, family, saver_device, result["settings"])
    if 29 in result["settings"]["modules"] and result.get("license",{}).get("plan") == "family":
        from homeassistant.util import dt as dt_util
        from .journey import shared
        today = dt_util.now().date()
        info["journeys"] = {}
        for profile in info["members"]:
            actor = household.identity(account, profile, rt.families)
            row = shared(rt.profiles.get(actor, {}).get("journey"), "share", today)
            if row:
                info["journeys"][profile] = row
    speaker = assignment(rt, user)
    info.update(admin=admin, can_unlock=not linked and (member == "self" or bool(admin_pin(family, member))), pin_set=bool(family.get("pin")),
                wake_speaker=speaker, home_modules=sorted(locked_modules(family, member)))
    if not info["pin_set"] and not linked:
        info["can_unlock"] = info["initial_pin_required"] = member == "self" and first_manager(rt, connection)
    if recovery := recovery_state(rt, connection, member):
        info["pin_recovery"] = recovery
    if getattr(rt, "screen_time", None):
        from homeassistant.util import dt as dt_util
        devices = rt.screen_time.devices(result["catalog"]["tvs"])
        result["screen_time"] = rt.screen_time.view(dt_util.now(), account, member, admin, devices)
        if linked:
            screen = result["screen_time"]
            # Only the TV card gets these labels. Keep the personal profile directory private.
            for key, balance in screen.get("balances", {}).items():
                if key in info["members"]:
                    balance.update(name=info["members"][key], avatar=info["avatars"].get(key, 0))
            screen["own_control"] = (account == rt.screen_time.data["account"] and
                                     (not screen["unlocked"] or rt.screen_time.member == member))
    if admin:
        from .const import LOCAL_ADHAN
        from .multiroom import reviewable_speakers
        result["local_adhan"] = LOCAL_ADHAN
        if info["system_notices"] and not getattr(getattr(connection, "channel", None), "remote", False):
            info["speaker_setup"] = reviewable_speakers(
                result["settings"], result["catalog"].get("speakers", []), getattr(rt, "speaker_reviewed", []))
            info["speaker_deferred"] = [s for s in info["speaker_setup"] if s in getattr(rt,"speaker_deferred",())]
        if getattr(rt, "hardware", None):
            result["hardware_monitor"] = rt.hardware.view()
        info["family_managers"] = list(family.get("family_managers", {}))
        info["mosque_profiles"] = list(family.get("mosque_profiles", {}))
        if getattr(rt, "license_sync", None) and rt.license_sync.available:
            sync = rt.license_sync.view()
            if connection.user.is_owner and member == "self":
                result["license"]["automatic"] = sync
                result["license"]["billing_owner"] = True
            elif sync and sync.get("provider") != "mollie":
                result["license"]["automatic"] = sync
        if result.get("license", {}).get("plan") == "family":
            from homeassistant.util import dt as dt_util
            from .goals import alarm_overview
            info["alarm_overview"] = alarm_overview(rt,account,dt_util.now(),result["catalog"])
        info.update(pin_states={key: ("ready" if key in family.get("private_pins", {}) else
                                     "pending" if key in family.get("start_pins", {}) else "missing")
                                for key in info["members"] if key != "self"},
                    women=dict(family.get("women", {})),
                    admins=["self", *family.get("admins", [])],
                    pin_admins=[key for key in ("self", *family.get("admins", [])) if admin_pin(family, key)],
                    wake_speakers=family.get("wake_speakers", {}),
                    ha_users=dict(family.get("ha_users", {})),
                    module_permissions=family.get("module_permissions", {}),
                    switchable_modules=sorted(SWITCHABLE), default_switches=sorted(SWITCHABLE - HOME_MODULES))
        directory = getattr(rt, "ha_directory", None)
        anchor = (getattr(rt, "house_profile", None) or getattr(rt, "primary_account", None) or "").partition("/")[0]
        if directory is not None and account == anchor:
            info["ha_pending"] = [name for uid, name in directory.items()
                                  if not paired(rt, uid) and uid not in family.get("ha_excluded", [])]
            info["ha_inactive"] = [key for key, uid in info["ha_users"].items() if uid not in directory]
    else:
        if info["system_notices"]:
            result["release_notice"] = release_notice(result.get("system", {}))
        result.update(log=[], system={}, tv_results={}, adhan_entities=[], adhan_catalog=[])
        result["catalog"] = {**result["catalog"], "tvs": [], "calendars": []}
        settings = result["settings"] = dict(result["settings"])
        settings.update(adhan_favorites=[], fajr_favorites=[], adhan_url="", fajr_url="",
                        tvs=[], tv="", kahf_speakers=[], kahf_speaker="")
        if linked:
            info["linked"] = True
            info["can_unlock"] = member in family.get("family_managers", {})
            if family_grant(rt, connection) == account:
                # Only expose names and editable fields. Keep statuses and scores private.
                targets = managed_targets(family)
                info.update(family_admin=True,
                            managed_profiles={key: family["members"][key] for key in targets},
                            wake_speakers={key: family.get("wake_speakers", {}).get(key, "") for key in targets},
                            module_permissions={k:v for k,v in family.get("module_permissions", {}).items() if k in targets},
                            switchable_modules=sorted(SWITCHABLE), default_switches=sorted(SWITCHABLE - HOME_MODULES))
            if not info["competition"]:
                info["members"] = {member: info["members"][member]}
                info["avatars"] = {member: info["avatars"][member]}
                info["statuses"] = {k:v for k,v in info.get("statuses", {}).items() if k == member}
                if member in info.get("shared_drops", ()):
                    info["shared_drops"] = [member]
                else:
                    info.pop("shared_drops", None)
            result["license"] = {k:v for k,v in result["license"].items()
                                 if k not in ("installation_id", "automatic", "billing_owner")}
            # Share the configured listening choices, never the full HA inventory.
            speakers = result["catalog"].get("speakers", [])
            visible = set(visible_targets(settings, [s["id"] for s in speakers]))
            result["catalog"] = {"speakers": [s for s in speakers if s["id"] in visible],
                                 "tvs": [], "sensors": [], "calendars": [], "tts": []}
            # The dashboard needs the type of prayer source for iqama, not its HA identifier.
            source = settings.get("calendar") or ""
            settings.update(calendar=("ipt:shared" if source.startswith("ipt:") else "shared") if source else "",
                            hijri_month="", hijri_day="", hijri_year="", tv_menu=[],
                            speakers=[], multiroom={}, tts="", speaker_menu=sorted(visible),
                            speaker_aliases={k:v for k,v in settings.get("speaker_aliases",{}).items() if k in visible})
            result.update(error="")
    if checkout_profile(rt, account, member) and getattr(rt, "license_sync", None) and rt.license_sync.available:
        license_view = result["license"]
        license_view["billing_profile"] = member
        # Never pass another profile's checkout, installation ID or legacy challenge to a linked login.
        if not rt.license_sync.link or rt.license_sync.link.get("provider") == "mollie" or not admin:
            license_view["automatic"] = rt.license_sync.checkout_view(user, license_view.get("billing_owner") is True)
    return result


def digest(pin, salt):
    return hashlib.pbkdf2_hmac("sha256", pin.encode(), bytes.fromhex(salt), 600_000).hex()


def admin_pin(family, member):
    """Only active, explicitly assigned managers can authorise a protected action."""
    if member == "self":
        return family.get("pin")
    if member in family.get("members", {}) and role(family, member):
        return family.get("admin_pins", {}).get(member)
    return None


def profile_pin(family, member):
    """The first manager uses the original credential, never a copy or a role grant."""
    if member == "self" and family.get("pin"):
        return family["pin"]
    return family.get("private_pins", {}).get(member)


def check_pin_format(code):
    if not isinstance(code, str) or not re.fullmatch(r"[0-9]{4,12}", code):
        raise ValueError("Gebruik 4 tot 12 cijfers")


async def matches_pin(stored, code):
    if not stored:
        return False
    candidate = await asyncio.to_thread(digest, code, stored["salt"])
    return hmac.compare_digest(stored["hash"], candidate)


async def check_distinct_pin(rt, account, family, code, *, tv=False, personal=None):
    """A number must identify one viewer and can never double as a manager PIN."""
    check_pin_format(code)
    for member in ("self", *family.get("admins", [])):
        stored = admin_pin(family, member)
        if await matches_pin(stored, code):
            raise ValueError("Kies een andere code voor elke beheerder en voor de tv")
    for stored in (*family.get("start_pins", {}).values(), *family.get("family_managers", {}).values()):
        if await matches_pin(stored, code):
            raise ValueError("Kies een andere code voor elke beheerder en voor de tv")
    for key, stored in family.get("private_pins", {}).items():
        if key != personal and await matches_pin(stored, code):
            raise ValueError("Kies een andere code voor elke beheerder en voor de tv")
    if not tv:
        await check_tv_collision(rt, account, code, personal=personal)


async def check_tv_collision(rt, account, code, *, personal=None):
    screen = getattr(rt, "screen_time", None)
    if len(code) <= 8 and screen and screen.data.get("account") == account and screen.data.get("salt"):
        hashed = await asyncio.to_thread(digest, code, screen.data["salt"])
        enrolled = rt.families.get(account, {}).get("private_pins", {})
        if any(key != personal and key not in enrolled and hmac.compare_digest(row.get("hash") or "", hashed)
               for key, row in screen.data["people"].items()):
            raise ValueError("Kies een andere code voor elke beheerder en voor de tv")


async def verify_pin(rt, stored, code):
    """Check under rt.lock, sharing the attempt limit without granting a session."""
    if not stored:
        raise ValueError(LOCKED)
    check_pin_format(code)
    if getattr(rt, "pin_retry", 0) > monotonic():
        raise ValueError("Wacht even voor je opnieuw probeert")
    check = await asyncio.to_thread(digest, code, stored["salt"])
    if not hmac.compare_digest(stored["hash"], check):
        rt.pin_failures = min(9, getattr(rt, "pin_failures", 0) + 1)
        rt.pin_retry = monotonic() + min(300, 2 ** rt.pin_failures)
        raise ValueError("Onjuiste beheercode")
    rt.pin_failures = rt.pin_retry = 0


def recovery_state(rt, connection, member):
    """Only a new, interactive owner login may replace the existing household PIN."""
    user = connection.user
    pin = rt.families.get(user.id, {}).get("pin")
    if (member != "self" or not pin or not user.is_owner or not user.is_admin
            or not getattr(user, "is_active", False) or getattr(user, "system_generated", False)
            or current(rt, connection) != "self" or not rt.running or rt.closed
            or (rt.house_profile and not household.selected_member(user.id, rt.house_profile))):
        return None
    # HA keeps this server-side. Ignore client dates, role flags and token IDs.
    token_id = getattr(connection, "refresh_token_id", None)
    token = user.refresh_tokens.get(token_id)
    if not token or token.user is not user or token.token_type != "normal":
        return None
    request = getattr(rt, "pin_recovery", None)
    if (not request or request["account"] != user.id or request["salt"] != pin["salt"]
            or monotonic() >= request["expires"]):
        return "start"
    # Renewing the access token or reconnecting a WebSocket reuses the same
    # refresh token. Neither that nor a trusted-network login proves identity.
    credential = token.credential
    if (token_id not in request["existing"] and credential and credential.auth_provider_type == "homeassistant"
            and any(c.id == credential.id for c in user.credentials)
            and request["started"] < token.created_at <= datetime.now(timezone.utc)):
        return "ready"
    return "waiting"


async def recover_pin(rt, connection, member, value):
    """Keep the original PIN in force until the replacement has been saved."""
    async with rt.lock:
        state = recovery_state(rt, connection, member)
        if not state or not isinstance(value, dict):
            raise ValueError(LOCKED)
        account = connection.user.id
        family = rt.families[account]
        if value == {"op": "begin"} and state == "start":
            rt.pin_recovery = {"account": account, "salt": family["pin"]["salt"],
                               "existing": frozenset(connection.user.refresh_tokens),
                               "started": datetime.now(timezone.utc), "expires": monotonic() + 600}
            return
        if value == {"op": "cancel"} and state in ("waiting", "ready"):
            rt.pin_recovery = None
            return
        if state != "ready" or set(value) != {"op", "code"} or value["op"] != "replace":
            raise ValueError("Herstel niet beschikbaar. Start opnieuw via Beheercode vergeten.")
        code = value["code"]
        await check_distinct_pin(rt, account, family, code)
        salt = secrets.token_hex(16)
        hashed = await asyncio.to_thread(digest, code, salt)
        if recovery_state(rt, connection, member) != "ready":
            raise ValueError(LOCKED)
        families = {**rt.families, account: {**family, "pin": {"hash": hashed, "salt": salt}}}
        await rt.save(families=families)
        rt.families = families
        rt.pin_recovery = None
        revoke_private(rt, account)
        rt.pin_failures = rt.pin_retry = 0
        for state in rt.profile_sessions.values():
            if state["connection"].user.id == account:
                state["grant"] = None
        rt.hass.bus.async_fire("noorhub_family_changed")


PRIVATE_LOCKED = "Open Privé opnieuw met je persoonlijke pincode"
PRIVATE_SECONDS = 120


def revoke_private(rt, account, member=None):
    """Invalidate grants after a PIN, account, eligibility or competition change."""
    for state in getattr(rt, "profile_sessions", {}).values():
        if grant := state.get("private"):
            owner, key = grant["scope"][:2]
            if owner == account and (member is None or member == key):
                state.pop("private", None)


def private_token(rt, connection, member, token, *, setup=False, settings=False):
    """Short-lived capability bound to one profile and one live HA connection."""
    account = account_for(rt, connection, member)
    family = rt.families.get(account, {})
    grant = session(rt, connection).get("private")
    stored = (family.get("start_pins", {}).get(member) if setup and member != "self"
              else None if setup else profile_pin(family, member))
    if (not grant or not stored or not isinstance(token, str) or not token.isascii()
            or not hmac.compare_digest(token, grant["token"]) or grant["until"] <= monotonic()
            or (account, member, stored.get("salt"), setup, settings) != grant["scope"]
            or not settings and not (family.get("competition") and family.get("women", {}).get(member) and rt.active(25))
            or (connection.user.is_admin and current(rt, connection) != member)):
        raise ValueError(PRIVATE_LOCKED)
    return grant


def trusted_device(rt, connection, member, scope, code, purpose):
    if not getattr(connection,"channel",None):
        return False
    from .connect_api import AppConnection
    if (not isinstance(connection, AppConnection) or connection.rt is not rt or connection.member != member
            or connection.channel.manager is not rt.connect):
        return False
    if code == {"device": True}:
        return connection.trusted(scope)
    if isinstance(code, dict) and set(code) == {"passkey"}:
        from .device_unlock import verify
        return verify(connection, scope, purpose, code["passkey"])
    return False


async def private_pin(rt, connection, member, value):
    """Do not put private details in the dashboard, even for an administrator."""
    from homeassistant.util import dt as dt_util
    async with rt.lock:
        check(rt, connection, member, "private_pin", value)
        account = account_for(rt, connection, member)
        family = rt.families.get(account, {})
        state = session(rt, connection)
        if not isinstance(value, dict):
            raise ValueError(PRIVATE_LOCKED)
        op, token = value.get("op"), value.get("token")
        if op == "close":
            if state.get("private", {}).get("token") == token:
                state.pop("private", None)
            return {}
        record = profile_pin(family, member)
        if member == "self" and op not in ("open", "view"):
            raise ValueError(PRIVATE_LOCKED)
        settings = value.get("settings") is True
        if not record and not family.get("pin"):
            raise ValueError("Stel eerst een beheercode in")
        if not settings and not (family.get("competition") and family.get("women", {}).get(member) and rt.active(25)):
            raise ValueError(PRIVATE_LOCKED)
        start = family.get("start_pins", {}).get(member)
        if not record and not start:
            raise ValueError("Vraag de beheerder om een startcode")
        if settings and op == "later" and not record:
            if not family.get("pin_deferred", {}).get(member):
                deferred = {**family.get("pin_deferred", {}), member: True}
                families = {**rt.families, account: {**family, "pin_deferred": deferred}}
                await rt.save(families=families)
                rt.families = families
            return {}
        code = value.get("code")
        if op == "open" and not settings and trusted_device(rt,connection,member,"personal",code,"private"):
            pass  # The resulting token is invalid for PIN changes and deletion.
        elif member == "self" and op == "open":
            # Use the same attempt limit as management, without unlocking management.
            await verify_pin(rt, family.get("pin"), code)
        elif (op == "start" and not record and start) or (op == "open" and record):
            check_pin_format(code)
            retries = rt.private_retries
            key = (account, member)
            failures, retry = retries.get(key, (0, 0))
            if retry > monotonic():
                raise ValueError("Wacht even voor je opnieuw probeert")
            if not await matches_pin(record or start, code):
                failures = min(failures + 1, 9)
                retries[key] = (failures, monotonic() + min(300, 2 ** failures))
                raise ValueError("Onjuiste startcode" if op == "start" else "Onjuiste persoonlijke pincode")
            retries.pop(key, None)
        elif (op == "setup" and not record) or (op == "change" and record):
            grant = private_token(rt, connection, member, token, setup=op == "setup", settings=settings)
            if grant.get("via_device"):
                raise ValueError(PRIVATE_LOCKED)
            check_pin_format(code)
            key = (account, member)
            failures, retry = rt.private_retries.get(key, (0, 0))
            if retry > monotonic():
                raise ValueError("Wacht even voor je opnieuw probeert")
            try:
                await check_distinct_pin(rt, account, family, code, personal=member)
            except ValueError:
                failures = min(failures + 1, 9)
                rt.private_retries[key] = (failures, monotonic() + min(300, 2 ** failures))
                raise ValueError("Kies een andere persoonlijke pincode") from None
            salt = secrets.token_hex(16)
            record = {"salt": salt, "hash": await asyncio.to_thread(digest, code, salt)}
            check(rt, connection, member, "private_pin", value)
            private_token(rt, connection, member, token, setup=op == "setup", settings=settings)
            pins = {**family.get("private_pins", {}), member: record}
            # Store the new PIN and consume the start code in the same write.
            starts = dict(family.get("start_pins", {}))
            starts.pop(member, None)
            deferred = dict(family.get("pin_deferred", {}))
            deferred.pop(member, None)
            families = {**rt.families, account: {**family, "private_pins": pins,
                                                          "start_pins": starts, "pin_deferred": deferred}}
            await rt.save(families=families)
            rt.families = families
            rt.private_retries.pop((account, member), None)
            revoke_private(rt, account, member)
            rt.hass.bus.async_fire("noorhub_family_changed")
            if op == "setup" and getattr(connection,"channel",None):
                from .connect_api import AppConnection
                if (isinstance(connection, AppConnection) and connection.rt is rt
                        and connection.member == member and connection.channel.manager is rt.connect):
                    # The PIN has already been saved. A failed preference save must
                    # leave PIN access intact and must not trigger another setup.
                    try:
                        await connection.initial_personal_pin(record)
                    except (OSError, PermissionError):
                        pass
        elif op == "view" and not settings:
            private_token(rt, connection, member, token)
        else:
            raise ValueError(PRIVATE_LOCKED)
        check(rt, connection, member, "private_pin", value)
        if op != "view":
            token = secrets.token_urlsafe(24)
            state["private"] = {"scope": (account, member, (record or start)["salt"], op == "start", settings),
                                "token": token, "until": monotonic() + PRIVATE_SECONDS,
                                "via_device": op == "open" and isinstance(code, dict)}
        if op == "start" or settings:
            return {"token": token}
        details = household.status_view(family, member, dt_util.now().date())
        return {"token": token, "relief_day": details.get("relief_day", 0),
                "sharing": member in details.get("shared_drops", [])}


async def unlock(rt, connection, member, code):
    account = connection.user.id
    async with rt.lock:
        if not connection.user.is_admin:
            account = account_for(rt, connection, member)
            stored = rt.families[account].get("family_managers", {}).get(member)
            if not stored:
                raise ValueError(LOCKED)
            if not trusted_device(rt,connection,member,"admin",code,"admin"):
                await verify_pin(rt, stored, code)
            if linked_profile(rt, connection.user) != (account, member):
                raise ValueError(LOCKED)
            select(rt, connection, member)
            session(rt, connection)["delegated"] = (account, member, stored["salt"], monotonic() + ADMIN_IDLE_SECONDS)
            # verify_pin handles its own attempt limit. Trust cannot reset another PIN's cooldown.
            return
        family = rt.families.get(account, {})
        if not connection.user.is_admin or member != current(rt, connection) or not role(family, member):
            raise ValueError(LOCKED)
        stored = admin_pin(family, member)
        if member != "self" or stored:
            if not trusted_device(rt,connection,member,"admin",code,"admin"):
                await verify_pin(rt, stored, code)
        else:
            if not first_manager(rt, connection):
                raise ValueError(LOCKED)
            await check_distinct_pin(rt, account, family, code)
            salt = secrets.token_hex(16)
            check = await asyncio.to_thread(digest, code, salt)
            families = {**rt.families, account: {**family, "pin": {"hash": check, "salt": salt}}}
            if not first_manager(rt, connection):
                raise ValueError(LOCKED)
            previous = getattr(rt, "house_profile", None)
            rt.house_profile = previous or account
            try:
                await rt.save(families=families)
            except BaseException:
                rt.house_profile = previous
                raise
            rt.families = families
            rt.primary_account = account
            rt.hass.bus.async_fire("noorhub_family_changed")
        if not stored:
            rt.pin_failures = rt.pin_retry = 0
        session(rt, connection).update(grant=(member, monotonic() + ADMIN_IDLE_SECONDS), bound=True)


async def manage(rt, connection, value):
    async with rt.lock:
        delegate = family_grant(rt, connection)
        if not isinstance(value, dict) or set(value) not in (
                {"member", "family_manager"}, {"member", "family_manager", "pin"},
                {"member", "speaker"}, {"member", "admin"}, {"member", "modules"},
                {"member", "ha_user"}, {"member", "admin", "pin"}, {"member", "start_pin"}):
            raise ValueError(LOCKED)
        account, target = delegate or connection.user.id, value["member"]
        if not isinstance(target, str):
            raise ValueError(LOCKED)
        if delegate:
            if (set(value) not in ({"member","speaker"}, {"member","modules"})
                    or target not in managed_targets(rt.families[account])):
                raise ValueError(LOCKED)
        elif not allowed(rt, connection):
            raise ValueError(LOCKED)
        household.identity(account, target, rt.families)
        families = copy.deepcopy(rt.families)
        family = families.setdefault(account, {})
        household.initialise(family, rt.settings)
        settings = copy.deepcopy(rt.settings)
        if "family_manager" in value:
            if (target not in family.get("ha_users", {}) or role(family, target)
                    or type(value["family_manager"]) is not bool or not family.get("pin")):
                raise ValueError(LOCKED)
            records = family.setdefault("family_managers", {})
            if value["family_manager"]:
                code = value.get("pin")
                await check_distinct_pin(rt, account, family, code)
                salt = secrets.token_hex(16)
                records[target] = {"salt": salt, "hash": await asyncio.to_thread(digest, code, salt)}
            elif "pin" in value:
                raise ValueError(LOCKED)
            else:
                records.pop(target, None)
            if not allowed(rt, connection):
                raise ValueError(LOCKED)
        elif "start_pin" in value:
            # A manager can issue or replace an unused start code, never overwrite a private PIN.
            if target == "self" or not family.get("pin") or target in family.get("private_pins", {}):
                raise ValueError(LOCKED)
            code = value["start_pin"]
            await check_distinct_pin(rt, account, family, code)
            salt = secrets.token_hex(16)
            family.setdefault("start_pins", {})[target] = {
                "salt": salt, "hash": await asyncio.to_thread(digest, code, salt)}
            family.get("pin_deferred", {}).pop(target, None)
            if not allowed(rt, connection):
                raise ValueError(LOCKED)
        elif "ha_user" in value:
            uid = value["ha_user"]
            if role(family, target) or not family.get("pin") or not isinstance(uid, str):
                raise ValueError(LOCKED)
            links = family.setdefault("ha_users", {})
            if uid:
                # Require an explicit unpair first. A stale selection must never steal a login.
                if target in links or paired(rt, uid) or uid not in await account_choices(rt, connection):
                    raise ValueError("Dit Home Assistant-account is niet beschikbaar.")
                links[target] = uid
                if uid in family.get("ha_excluded", []):
                    family["ha_excluded"].remove(uid)
            else:
                previous_uid = links.pop(target, None)
                family.get("family_managers", {}).pop(target, None)
                if previous_uid:
                    # Explicit revocation survives all later refreshes and restarts.
                    family["ha_excluded"] = sorted({*family.get("ha_excluded", []), previous_uid})
                    family.get("ha_names", {}).pop(target, None)
        elif "modules" in value:
            modules = value["modules"]
            if (target == "self" or not isinstance(modules, list) or len(modules) > len(SWITCHABLE)
                    or any(type(n) is not int or n not in SWITCHABLE for n in modules)):
                raise ValueError(LOCKED)
            family.setdefault("module_permissions", {})[target] = sorted(set(modules))
        elif "admin" in value:
            if target == "self" or type(value["admin"]) is not bool or not family.get("pin"):
                raise ValueError(LOCKED)
            if value["admin"] and target in family.get("ha_users", {}):
                raise ValueError("Ontkoppel eerst het Home Assistant-account.")
            admins = set(family.get("admins", []))
            pins = family.setdefault("admin_pins", {})
            if value["admin"]:
                code = value.get("pin")
                await check_distinct_pin(rt, account, family, code)
                salt = secrets.token_hex(16)
                pins[target] = {"salt": salt, "hash": await asyncio.to_thread(digest, code, salt)}
                admins.add(target)
            else:
                if "pin" in value:
                    raise ValueError(LOCKED)
                pins.pop(target, None)
                admins.discard(target)
            if not allowed(rt, connection):
                raise ValueError(LOCKED)
            family["admins"] = sorted(admins)
        else:
            speaker = value["speaker"]
            if not isinstance(speaker, str) or (speaker and not individual(settings, rt.catalog()["speakers"], speaker)):
                raise ValueError(ASSIGN)
            family.setdefault("wake_speakers", {})[target] = speaker
            configure_wake(family["setups"][target], family, target, speaker)
            if (getattr(rt, "house_profile", None) or account) == household.identity(account, target, rt.families):
                configure_wake(settings, family, target, speaker)
        previous = getattr(rt, "house_profile", None)
        if previous is None:
            rt.house_profile = account
        try:
            if "speaker" in value and assignment(rt, household.identity(account, target, rt.families)) != speaker:
                from .verse_alarm import stop
                user = household.identity(account, target, rt.families)
                await stop(rt, user=user)
                for route in ("suhoor", "tahajjud", "fast_wake"):
                    if rt.audio_sessions.get(route):
                        await rt.stop_audio(route, user=user)
            await rt.save(families=families, settings=settings)
        except BaseException:
            rt.house_profile = previous
            raise
        rt.settings, rt.families = settings, families
        if "start_pin" in value:
            rt.private_retries.pop((account, target), None)
        if "ha_user" in value or "start_pin" in value:
            revoke_private(rt, account, target)
        if "family_manager" in value or "ha_user" in value:
            for state in rt.profile_sessions.values():
                if state.get("delegated", ())[:2] == (account, target):
                    state.pop("delegated", None)
        if "admin" in value:
            for state in rt.profile_sessions.values():
                if state["connection"].user.id == account and state["grant"] and state["grant"][0] == target:
                    state["grant"] = None
        rt.hass.bus.async_fire("noorhub_family_changed")

def check(rt, connection, member, action, value):
    """Reject writes from stale tabs and check individual fields, including mixed patches."""
    account = account_for(rt, connection, member)
    user = household.identity(account, member, rt.families)
    family = rt.families.get(account, {})
    if not connection.user.is_admin:
        if action in ("profile_unlock","profile_lock") and member in family.get("family_managers", {}):
            return
        if action in ("admin_activity","profile_manage") and family_grant(rt, connection) == account:
            return
        if action in {"select_profile", "profile_unlock", "profile_lock", "adhan_stop", "kahf_stop", "refresh"}:
            raise ValueError(LOCKED)
    if action != "profile_unlock" and first_manager(rt, connection):
        raise ValueError("Stel eerst een beheercode in")
    if action == "select_profile":
        if family.get("members") and not family.get("pin") and member != "self":
            raise ValueError("Stel eerst een beheercode in")
        return
    if connection.user.is_admin and member != current(rt, connection):
        raise ValueError("Kies eerst je profiel in de zijbalk")
    if action == "erase_profile" and profile_pin(family, member):
        if not isinstance(value, dict) or set(value) != {"token", "confirm"} or value["confirm"] is not True:
            raise ValueError(PRIVATE_LOCKED)
        private_token(rt, connection, member, value["token"], settings=True)
        return
    if action in ("family_relief", "family_share_drop"):
        private_token(rt, connection, member, value.get("token") if isinstance(value, dict) else None)
        return
    if action == "profile_recovery":
        if not recovery_state(rt, connection, member):
            raise ValueError(LOCKED)
        return
    if action in ("profile_unlock", "profile_lock") or action in PERSONAL:
        return
    if action=="family_challenge" and isinstance(value,dict) and value.get("op") in ("log","night"):
        return
    if action == "family_add" and not family.get("pin"):
        raise ValueError("Stel eerst een beheercode in")
    admin = allowed(rt, connection)
    target = assignment(rt, user)
    if action == "billing":
        op = value.get("op") if isinstance(value, dict) else None
        if op in ("prepare", "pilot", "methods") and checkout_profile(rt, account, member):
            return
        if op in ("cancel", "account", "unlink") and admin and member == "self" and connection.user.is_owner:
            return
        raise ValueError(LOCKED)
    if action == "configure" and isinstance(value, dict):
        if not admin:
            if value.keys() - PREFERENCES - ALARMS:
                raise ValueError(LOCKED)
            if "modules" in value:
                modules = value["modules"]
                if (not isinstance(modules, list) or any(type(n) is not int for n in modules)
                        or (set(modules) ^ set(rt.effective_settings(user)["modules"])) & locked_modules(family, member)):
                    raise ValueError(LOCKED)
        if "tahajjud_speakers" in value or (target is not None and value.keys() & {"suhoor_speakers","fast_alarm_speakers","fast_alarm_speaker"}):
            raise ValueError(LOCKED)
        if not admin and target is None and value.keys() & ALARMS:
            raise ValueError(ASSIGN)
        if value.get("tahajjud_enabled") and not wake_target(rt, user):
            raise ValueError(ASSIGN)
        if value.get("suhoor_enabled") and wake_target(rt, user) == "":
            raise ValueError(ASSIGN)
        for key in ("suhoor_url", "tahajjud_url"):
            if key in value and str(value[key]).startswith("media-source:") and value[key] != rt.profile_settings(user).get(key):
                kind=key.removesuffix("_url")
                saved=rt.suhoor_voice if kind=="suhoor" and member=="self" else rt.wake_recordings.get(kind if member=="self" else kind+":"+user,{})
                if value[key]!=saved.get("url"):
                    raise ValueError(LOCKED)
        return
    if action in ("family_name", "family_avatar") and isinstance(value, dict) and value.get("member") == member:
        return
    if action in ("quran_play", "hifz_play") and isinstance(value, dict) and value.get("speaker") in rt.verse_speakers():
        return
    if action == "screen_movie" and isinstance(value, dict) and set(value) == {"minutes", "pin"}:
        # This command performs a separate, one-use PIN check inside ScreenTime.movie.
        return
    if action in ("verse_alarm", "verse_alarm_stop", "screen_unlock", "screen_lock", "screen_request"):
        return
    if action in ("alarm_voice", "suhoor_voice_save", "suhoor_voice_delete", "suhoor_voice_read"):
        if admin or target is not None:
            return
    if action == "family_alarm" and isinstance(value, dict):
        if "fast_alarm_url" in value and str(value["fast_alarm_url"]).startswith("media-source:") and value["fast_alarm_url"]!=rt.wake_recordings.get(user,{}).get("url"):
            raise ValueError(LOCKED)
        if admin and target is None:
            return
        if target is None or value.keys() - {"fast_alarm_program","fast_alarm_dates","fast_alarm_url","fast_alarm_minutes","fast_alarm_volume"}:
            raise ValueError(LOCKED)
        if value.get("fast_alarm_dates") and not wake_target(rt, user):
            raise ValueError(ASSIGN)
        return
    if action in ("module_speaker", "module_speaker_test", "family_alarm_speaker"):
        route = "fast_alarm" if action=="family_alarm_speaker" else value.get("route")
        if route in WAKE and (route == "tahajjud" or target is not None or not admin):
            if (action == "module_speaker_test" and target and value.get("id") == wake_target(rt, user)):
                return
            raise ValueError(LOCKED)
    if action in ("suhoor", "tahajjud", "fast_wake"):
        if wake_target(rt, user):
            return
        if target is not None or action == "tahajjud":
            raise ValueError(ASSIGN)
    if not admin:
        raise ValueError(LOCKED)
