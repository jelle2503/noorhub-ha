"""Resolve Home Assistant rooms and existing groups, then plan individual volumes."""
from dataclasses import dataclass
import re
from uuid import UUID


def group_members(state):
    attrs=state.attributes
    raw=attrs.get("group_members") or attrs.get("entity_id") or []
    return [v for v in raw if isinstance(v,str) and v.startswith("media_player.")] if isinstance(raw,(list,tuple)) else []


def resolve_cast_groups(speakers, registry, config_entries):
    """Match Cast's in-memory multizone memberships to HA entities in the same entry.

    No discovery, external requests or guesses from names. Never export UUIDs.
    Explicit HA group membership remains authoritative.
    """
    lookup, groups = {}, {}
    for row in speakers:
        if row.get("platform") != "cast":
            continue
        entry = registry.async_get(row["id"])
        try:
            uid = UUID(str(entry.unique_id))
            config = entry.config_entry_id
        except (ValueError, AttributeError):
            continue
        if config:
            lookup[config, uid] = row
    for (config, uid), row in lookup.items():
        entry = config_entries.async_get_entry(config)
        manager = getattr(getattr(entry, "runtime_data", None), "multizone_manager", None)
        memberships = getattr(manager, "get_multizone_memberships", None)
        if not callable(memberships):
            continue
        try:
            for parent in list(memberships(uid) or ()):
                key = (config, UUID(str(parent)))
                if key in lookup and key[1] != uid:
                    groups.setdefault(key, set()).add(row["id"])
        except (AttributeError, LookupError, TypeError, ValueError, RuntimeError):
            # Cast can be unloading or refreshing its zones.
            continue
    for key, ids in groups.items():
        group = lookup[key]
        group["is_group"] = True
        if not group.get("group"):
            group["group"] = sorted(ids)


def speaker_tree(entity, children, path=frozenset()):
    """Return all covered players and the leaf speakers that can receive levels."""
    group = children(entity)
    if not group or entity in group or entity in path:
        # Some linked players report the same list, including themselves.
        return {entity, *group}, set(group or [entity])
    coverage, leaves = {entity}, set()
    for child in group:
        sub, rooms = speaker_tree(child, children, path | {entity})
        coverage.update(sub)
        leaves.update(rooms)
    return coverage, leaves


def group_level_key(group, member):
    # A slash cannot occur in an HA entity ID. This is a level, never a target.
    return f"{group}/{member}"


def group_rooms(speakers, group):
    rows = {row["id"]: row for row in speakers}
    target = rows.get(group, {})
    if not any(child != group for child in target.get("group", [])):
        return set()

    def members(entity):
        row = rows.get(entity, {})
        children = row.get("group", [])
        return [v for v in children if not (v == entity and row.get("is_group"))]
    rooms = speaker_tree(group, members)[1] & rows.keys()
    return {room for room in rooms if not rows[room].get("is_group")}


def valid_group_level(key, speakers):
    group, _, member = key.partition("/")
    return bool(member and member in group_rooms(speakers, group))


def online(state):
    return state is not None and state.state not in ("unknown","unavailable")


ROUTE_MODULES = {"adhan":1, "quran":3, "suhoor":2, "kahf":14, "tahajjud":10, "fast_alarm":15}
LEVEL_KEYS = tuple(route+"_volumes" for route in ROUTE_MODULES if route!="fast_alarm")


def remap_speaker(settings, families, old, new):
    """Apply one HA registry event to copies of all persisted audio choices."""
    def remap_list(store, key):
        selected = store.get(key)
        if selected and old in selected:
            updated = [new if item == old else item for item in selected]
            store[key] = list(dict.fromkeys(item for item in updated if item))
            return True
        return False

    def remap_levels(levels):
        for key in list(levels or {}):
            parts = key.split("/")
            if old not in parts:
                continue
            volume = levels.pop(key)
            if new:
                levels["/".join(new if part == old else part for part in parts)] = volume

    remap_list(settings, "tv_menu")
    if remap_list(settings, "tvs"):
        settings["tv"]=next(iter(settings["tvs"]),"")
        if not settings["tvs"]:
            settings["tv_manual"]=settings["tv_prayer"]=False
    remap_list(settings, "speaker_menu")
    aliases = settings.get("speaker_aliases", {})
    if old in aliases:
        label = aliases.pop(old)
        if new:
            aliases.setdefault(new, label)
    remap_list(settings, "speakers")
    routes = settings["multiroom"]
    for route in ROUTE_MODULES:
        store, key = (routes, route) if route in ("adhan", "quran") else (settings, route + "_speakers")
        if remap_list(store, key) and not store[key] and route + "_enabled" in settings:
            settings[route + "_enabled"] = False
    for key in ("volumes", *LEVEL_KEYS):
        remap_levels(routes.get(key))
    remap_levels(settings.get("fast_alarm_volumes"))
    for route in ("kahf", "fast_alarm"):
        key = route + "_speaker"
        if settings.get(key) == old:
            settings[key] = new or next(iter(settings[route + "_speakers"]), "")
            if not settings[key]:
                settings[route + "_enabled"] = False

    for rule in settings["verse_schedule"]:
        if rule["speaker"] == old:
            rule["speaker"] = new or ""
            if not new:
                rule["enabled"] = False
    for family in families.values():
        assignments = family.get("wake_speakers", {})
        for member, entity in assignments.items():
            if entity == old:
                assignments[member] = new or ""
        for saved in family.get("setups", {}).values():
            remap_speaker(saved, {}, old, new)
        for prefs in family.get("preferences", {}).values():
            alarm = prefs.get("alarm", {})
            remap_list(alarm, "fast_alarm_speakers")
            remap_levels(alarm.get("fast_alarm_volumes"))


def reviewable_speakers(settings, rows, reviewed):
    """Offer individual playback endpoints only, never a group's members as a single speaker."""
    known = set(reviewed) | set(settings.get("speaker_aliases", {}))
    return [row["id"] for row in rows
            if row["id"] not in known and row["id"].startswith("media_player.")
            and row.get("state") not in (None, "unknown", "unavailable")
            and not row.get("is_group") and not row.get("is_tv")
            and row.get("platform") != "group"
            and not set(row.get("group") or ()) - {row["id"]}]


def visible_targets(settings, ids):
    menu=settings.get("speaker_menu")
    return [entity for entity in ids if menu is None or entity in menu]


def expand_entities(ids, speakers):
    entities=[]
    for token in ids:
        if token.startswith("area:"):
            entities.extend(row["id"] for row in speakers if row.get("area")==token[5:])
        else:
            entities.append(token)
    return list(dict.fromkeys(entities))


def route_selection(settings, route, speakers, personal=None):
    config=settings.get("multiroom",{})
    if route in ("adhan","quran"):
        raw=config.get(route,[])
    elif route=="fast_alarm":
        source=personal if personal is not None else settings
        raw=source.get("fast_alarm_speakers") or ([source["fast_alarm_speaker"]] if source.get("fast_alarm_speaker") else [])
    else:
        raw=settings[route+"_speakers"]
    return expand_entities(raw,speakers)


def speaker_change(selected, levels, change, allowed):
    if not isinstance(change,dict) or set(change) not in ({"id","enabled"},{"id","volume"}):
        raise ValueError("Ongeldige speakerkeuze")
    entity=change["id"]
    if not isinstance(entity,str) or entity not in allowed and not (change.get("enabled") is False and entity in selected):
        raise ValueError("Onbekende kamer of speaker")
    if "enabled" in change:
        if type(change["enabled"]) is not bool: raise ValueError("Ongeldige speakerkeuze")
        return list(dict.fromkeys([*selected,entity])) if change["enabled"] else [i for i in selected if i!=entity]
    result=dict(levels)
    volume=change["volume"]
    if volume is None: result.pop(entity,None)
    elif type(volume) is int and 0<=volume<=100: result[entity]=volume
    else: raise ValueError("Kamervolume moet tussen 0 en 100 liggen")
    return result


def validate_routes(value, current, speakers):
    known={s["id"] for s in speakers} | {"area:"+s["area"] for s in speakers if s.get("area")}
    for route in ("adhan","quran"):
        known.update(current.get(route,[]))
    known.update(current.get("volumes",{}))
    for key in LEVEL_KEYS: known.update(k for k in current.get(key,{}) if "/" not in k)
    if not isinstance(value,dict) or set(value)-{"adhan","quran","volumes",*LEVEL_KEYS}:
        raise ValueError("Ongeldige kamerinstellingen")
    result={}
    for route in ("adhan","quran"):
        if route not in value:
            continue
        ids=value[route]
        if not isinstance(ids,list) or len(ids)>100 or any(not isinstance(i,str) or i not in known for i in ids):
            raise ValueError("Onbekende kamer of speaker")
        result[route]=list(dict.fromkeys(ids))
    for key in ("volumes",*LEVEL_KEYS):
        if key!="volumes" and key not in value: continue
        levels=value.get(key,{})
        if not isinstance(levels,dict) or any(
            not isinstance(k,str) or (k not in known and not (
                key in LEVEL_KEYS and "/" in k and (k in current.get(key,{}) or valid_group_level(k,speakers))))
            or key=="adhan_volumes" and not k.startswith("media_player.")
            or type(v) is not int or not 0<=v<=100 for k,v in levels.items()
        ):
            raise ValueError("Kamervolume moet tussen 0 en 100 liggen")
        result[key]=dict(levels)
    return result


@dataclass
class AudioPlan:
    targets: list
    volumes: dict
    coverage: dict


def adhan_entities(speakers, settings):
    """Expand historical area routes when presenting individual entity checkboxes."""
    return visible_targets(settings,route_selection(settings,"adhan",speakers))


def module_speaker_patch(speakers, settings, route, change, personal=None):
    if route not in ROUTE_MODULES: raise ValueError("Ongeldige speakerkeuze")
    selected=route_selection(settings,route,speakers,personal)
    config=dict(settings.get("multiroom",{}))
    levels_key=route+"_volumes"
    stored=(personal if route=="fast_alarm" and personal is not None else settings) if route=="fast_alarm" else config
    allowed=visible_targets(settings,[row["id"] for row in speakers])
    if isinstance(change, dict) and "group" in change:
        group, member = change["group"], change.get("id")
        if (set(change) != {"group", "id", "volume"} or not isinstance(group, str)
                or not isinstance(member, str) or group not in allowed
                or member not in group_rooms(speakers, group)):
            raise ValueError("Onbekende kamer of speaker")
        row = next(r for r in speakers if r["id"] == member)
        if change["volume"] is not None and row.get("volume_supported") is False:
            raise ValueError(f"{member} ondersteunt geen instelbaar volume")
        key = group_level_key(group, member)
        # A group-only member may be adjusted here but is never enabled individually.
        allowed = [key]
        change = {"id": key, "volume": change["volume"]}
    value=speaker_change(selected,stored.get(levels_key,{}),change,allowed)
    if "volume" in change:
        if route=="fast_alarm": return {levels_key:value}
        config[levels_key]=value
    elif route in ("adhan","quran"):
        config[route]=value
    else:
        return {route+"_speakers":value}
    return {"multiroom":config}


def change_adhan_speaker(speakers,settings,change):
    return module_speaker_patch(speakers,settings,"adhan",change)["multiroom"]


def plan_audio(states, selected, levels, default, speakers=(), allowed=None):
    areas={s["id"]:"area:"+s["area"] for s in speakers if s.get("area")}
    direct={s for s in selected if not s.startswith("area:")}
    ids=[]
    for token in selected:
        if token.startswith("area:"):
            ids.extend(s for s,area in areas.items() if area==token and (allowed is None or s in allowed))
        elif allowed is None or token in allowed:
            ids.append(token)

    virtual={s["id"] for s in speakers if s.get("is_group")}
    cast={s["id"]:s["group"] for s in speakers if s.get("platform")=="cast" and s.get("group")}
    def members(entity):
        state=states.get(entity)
        if not state:
            return []
        attrs=state.attributes
        children=group_members(state) or cast.get(entity, [])
        if (entity in virtual or attrs.get("is_group") or attrs.get("mass_player_type")=="group"
                or attrs.get("player_type") in ("group","universal_group")):
            return [child for child in children if child!=entity]
        return children

    def tree(entity):
        return speaker_tree(entity, members)

    selected_ids=set(ids)
    explicit_groups=[tree(entity)[0] for entity in direct if online(states.get(entity))]
    rows=[]
    for entity in dict.fromkeys(ids):
        if not online(states.get(entity)):
            continue
        coverage,rooms=tree(entity)
        if entity not in direct and len(coverage)>1 and not (rooms<=selected_ids or any(coverage<=group for group in explicit_groups)):
            raise ValueError("Deze kamer is gekoppeld aan andere kamers. Kies de volledige speakergroep of ontkoppel deze in Home Assistant.")
        rows.append((entity,coverage,rooms))
    rows.sort(key=lambda r:(-len(r[1]),members(r[0])[:1]!=[r[0]]))
    targets,volumes,claimed,groups=[],{},set(),{}
    for entity,coverage,rooms in rows:
        if coverage<=claimed:
            continue
        if coverage & claimed:
            raise ValueError("Kies speakergroepen zonder gedeelde leden.")
        claimed.update(coverage)
        targets.append(entity)
        groups[entity]=coverage
        group_level=levels.get(entity,levels.get(areas.get(entity),default))
        can_set_group_volume=int(states.get(entity).attributes.get("supported_features",0) or 0)&4
        scoped = {room: levels[group_level_key(entity, room)] for room in rooms
                  if len(coverage)>1 and group_level_key(entity, room) in levels}
        separate=bool(scoped) or not can_set_group_volume or any(room in levels or areas.get(room) in levels for room in rooms)
        for room in sorted(rooms if separate else {entity}):
            state=states.get(room)
            if not online(state):
                continue
            if int(state.attributes.get("supported_features",0) or 0)&4:
                volumes[room]=scoped.get(room,levels.get(room,levels.get(areas.get(room),group_level)))
            # A fixed-volume room remains fixed in a mixed group. Do not ignore
            # an explicit level for it or a request for silence.
            elif (room in scoped or room in levels or areas.get(room) in levels
                  or (entity in levels and (not scoped or group_level == 0))):
                raise ValueError(f"{room} ondersteunt geen instelbaar volume")
    return AudioPlan(targets,volumes,groups)


def valid_recitation(url):
    return isinstance(url,str) and len(url)<1800 and bool(re.fullmatch(
        r"https://(?:media\.assabile\.com/assabile|cdn\.mp3quran\.net/audio)/[A-Za-z0-9_/.-]+\.mp3",url)) and ".." not in url and "%" not in url
