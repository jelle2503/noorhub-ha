"""Local configuration, MAWAQIT calendar adapter and HA actions."""
import asyncio
import copy
import json
import logging
import time
from datetime import timedelta
from pathlib import Path
from homeassistant.core import Context, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_time_interval, async_track_state_change_event
from homeassistant.helpers.storage import Store
from homeassistant.helpers.network import get_url
from homeassistant.util import dt as dt_util
from . import voice, household, verse_schedule, profile_access as access, verse_alarm, dua_audio
from .profiles import VERSE_COUNTS, HIFZ_RECITERS, HIFZ_VOICES, DEFAULT_AYAH_RECITER, valid_verse
from .ummalqura import load_table, convert
from .quran_transport import ACTIVE, Playback
from .screen_time import ScreenTime
from .prayer_sources import IPT, SENSOR_NAMES, ipt_events
from .atmosphere import Atmosphere, owned, supports_transition
from .friday import FridayPlayer, speaker_group
from .const import QURAN_RECORDINGS, KAHF_TRACKS, WALL_MODULES
from .engine import validate_wall_layout
from . import learning_passages
from .learning import DUAS
from .adhkar import routes, advance, PERIODS
from .multiroom import (online, ROUTE_MODULES, adhan_entities, change_adhan_speaker, group_members,
                        module_speaker_patch, plan_audio, remap_speaker, route_selection, valid_recitation, visible_targets)
from .system import collect_system
from .profiles import changed_progress, has_progress, new_progress, profile_data, retained_periods
from .learning import view as learning_view, retained_salah
from .const import DEFAULTS, MODULES, PRAYERS, SUHOOR, TAHAJJUD, PLANS, VERSION, LANGUAGES, CURRENCIES, ADHAN_CATALOG
from .engine import parse_events, events_today, next_event, focus_active, alarm_jobs, already_scheduled, validate_settings, validate_theme, ACTIVE_TV, migrate_device_settings, scene_for, next_tahajjud_window, choose_adhan, validate_adhan_favorites, validate_adhan_source, catalog_adhan, toggle_catalog_favorite, select_adhan_for_event, prune_adhan_choices, next_suhoor_wake
from .ramadan import METHODS, local_date, parse_mosque_date, validate_anchor

from .licensing import (new_installation_id, valid_installation_id, verify_token, entitlement, restrict_settings, validate_entitlement_patch, required_plan)

_LOGGER = logging.getLogger(__name__)


class Runtime:
    def __init__(self,hass,entry):
        from .radio import RadioGuide
        self.radio = RadioGuide()
        self.hass=hass
        self.store=Store(hass,1,f"noorhub.{entry.entry_id}")
        self.screen_time=ScreenTime(self,entry.entry_id)
        self.settings=copy.deepcopy(DEFAULTS)
        self.sierah_lessons=[]
        self.sierah_bookmarks={}
        self.sierah_marks={}
        self.audio_sessions={}
        self.temporary_audio={}
        self.quran_requests={}
        self.suhoor_voice={}
        self.families={}
        self.house_profile=None
        self.profile_lock=asyncio.Lock()
        self.profile_grant=None
        self.verse_wake=None
        self.wake_recordings={}
        self.ledger={}
        self.friday = FridayPlayer(self)
        self.atmosphere = Atmosphere(self)
        self.adhan_choices={}
        self.personal = new_progress()  # Unclaimed records from the shared pilot.
        self.profiles = {}
        self.events=[]
        self.updated=None
        self.error="Nog geen MAWAQIT-kalender geselecteerd"
        self.log=[]
        self.lock=asyncio.Lock()
        self.refresh_lock=asyncio.Lock()
        self._prayer_revision=0
        self._prayer_entities=()
        self._prayer_timer=None
        self._prayer_cancel=None
        self._prayers_since=0
        self.updates=None
        self.news_seen={}
        self.cancel=[]
        self.tv_cancel=None
        self.tv_pending = set()
        self.tv_results = {}
        self.was_focus=False
        self.closed=False
        self.running=False
        self.installation_id=new_installation_id()
        self.license_token=""
        self.license_claims=None
        self.license_invalid=False
        self.public_key=None
        self.dua_pack = False
        self.guide_positions = {}
        self.editions = {}
        self.reading_rows = {}
        self.sessions = {}
        self.session_routes = {}
        self.source_ids = {}
        self.dua_recordings = {}
        self.source_marks = {}
        self.system={}

    async def start(self):
        data=await self.store.async_load() or {}
        # An earlier installation that finished setup with sharing off stays off.
        self.usage_chosen=bool(data.get("usage_chosen") or data.get("settings",{}).get("wizard_done"))
        self.ummalqura=await self.hass.async_add_executor_job(load_table)
        self.editions = await self.hass.async_add_executor_job(learning_passages.load_editions, Path(__file__).parent)
        self.reading_rows = learning_passages.index_passages(self.editions)
        self.guide_positions = data.get("guide_positions", {})
        # Both readers localize this shared index by lesson and passage ID.
        def read_sierah():
            path=Path(__file__).with_name("sierah.nl.json")
            return json.loads(path.read_text(encoding="utf-8")) if path.is_file() else []
        self.sierah_lessons=await self.hass.async_add_executor_job(read_sierah)
        self.suhoor_voice=data.get("suhoor_voice") or {}
        self.families=data.get("families",{})
        selected=data.get("house_profile")
        if isinstance(selected,str):
            account,_,member=selected.partition("/")
            if account in self.families and (not member or member in self.families[account].get("members",{})):
                self.house_profile=selected
        self.wake_recordings=data.get("wake_recordings",{})
        try:
            await self.hass.async_add_executor_job(voice.clean_unused,self.hass.config.media_dirs,self.suhoor_voice,list(self.wake_recordings.values()))
        except (OSError,ValueError):
            _LOGGER.warning("Ongebruikte suhoor-opnamen konden niet worden opgeruimd")
        if isinstance(data.get("sierah_marks"),dict):
            self.sierah_marks=data["sierah_marks"]
        if isinstance(data.get("sierah_bookmarks"),dict):
            self.sierah_bookmarks=data["sierah_bookmarks"]
        self.settings.update({k:v for k,v in data.get("settings",{}).items() if k in DEFAULTS})
        if not data.get("separate_sierah"):
            # The former reader was part of the knowledge page, without its own switch.
            household.enable_sierah(self.settings, self.families)
        if not data.get("separate_adhkar"):
            # Preserve the previously enabled reader once, including inactive profiles.
            setups = [setup for family in self.families.values() for setup in family.get("setups", {}).values()]
            for setup in [self.settings, *setups]:
                modules = setup.get("modules", [])
                if 7 in modules and 31 not in modules:
                    setup["modules"] = sorted([*modules, 31])
        if not data.get("separate_quiz"):
            # Existing Kids installations already had the quiz. Keep their choice once.
            setups = [setup for family in self.families.values() for setup in family.get("setups", {}).values()]
            for setup in [self.settings, *setups]:
                modules = setup.get("modules", [])
                if 13 in modules and 30 not in modules:
                    setup["modules"] = sorted([*modules, 30])
        try:
            self.settings["wall_layout"] = validate_wall_layout(self.settings["wall_layout"])
        except ValueError:
            self.settings["wall_layout"] = copy.deepcopy(DEFAULTS["wall_layout"])
        migrate_device_settings(self.settings,data.get("settings",{}))
        if "speaker_menu" not in data.get("settings",{}):
            for route in ("suhoor","tahajjud"):
                if not self.settings[route+"_speakers"]:
                    self.settings[route+"_speakers"]=list(self.settings["speakers"])
        if "kahf_speakers" not in data.get("settings",{}) and self.settings["kahf_speaker"]:
            self.settings["kahf_speakers"] = [self.settings["kahf_speaker"]]
        if self.settings["calendar_method"] not in METHODS:
            self.settings["calendar_method"]=DEFAULTS["calendar_method"]
        try:
            anchor=validate_anchor(self.settings["calendar_anchor"])
            self.settings["calendar_anchor"]=anchor if anchor and anchor["method"]==self.settings["calendar_method"] else None
        except ValueError:
            self.settings["calendar_anchor"]=None
        for kind in ("adhan","fajr"):
            key=kind+"_favorites"
            try: self.settings[key]=validate_adhan_favorites(self.settings[key])
            except ValueError:
                self.settings[key]=[]; self.settings["adhan_enabled"]=False
            try:
                validate_adhan_favorites(self.settings[key],kind)
                validate_adhan_source(kind,self.settings[kind+"_url"])
            except ValueError:
                # Preserve old explicit choices for correction; never play a known wrong variant.
                self.settings["adhan_enabled"]=False
                self.record("Controleer de Fajr-/overige audiobronnen; automatische adhan is uitgeschakeld.")
        # Upgrades from v0.3 use the new default; damaged old settings recover safely.
        try: self.settings["theme"]=validate_theme(self.settings["theme"])
        except ValueError: self.settings["theme"]=copy.deepcopy(DEFAULTS["theme"])
        if self.settings["language"] not in LANGUAGES: self.settings["language"]="auto"
        if self.settings["currency"] not in CURRENCIES: self.settings["currency"]="EUR"
        self.atmosphere.pending = data.get("scene_claims") or {}
        self.friday.load_session(data.get("kahf_session"))
        self.ledger=data.get("ledger",{})
        self.adhan_choices=prune_adhan_choices(data.get("adhan_choices",{}),dt_util.now().timestamp())
        schema = data.get("profile_schema", 0)
        if type(schema) is not int or schema not in (0, 1):
            raise ValueError("Onbekend profielopslagformaat")
        today = dt_util.now().date()
        self.personal = profile_data(data.get("personal"), today)
        profiles = data.get("profiles", {})
        if not isinstance(profiles, dict):
            raise ValueError("Ongeldige profielopslag")
        self.profiles = {uid: profile_data(row, today) for uid, row in profiles.items()
                         if isinstance(uid, str) and isinstance(row, dict)}
        if valid_installation_id(data.get("installation_id")):
            self.installation_id=data["installation_id"]
        def read_public_key():
            path=Path(__file__).parent / "license_public_key.pem"
            return path.read_bytes() if path.is_file() else None
        pack = Path(__file__).parent / "frontend" / "dua-sources.json"
        def read_source_ids():
            try:
                with pack.open(encoding="utf-8") as source:
                    entries = json.load(source)["entries"]
                    return {row["id"]: row["adhkar"] for row in entries}, routes(entries), dua_audio.index(entries)
            except FileNotFoundError:
                return {}, {}, {}
            except (OSError, ValueError, KeyError, TypeError):
                _LOGGER.warning("Kan het Dua-bronnenpakket niet lezen", exc_info=True)
                return {}, {}, {}
        self.news_seen = data.get("news_seen", {})
        self.sessions = data.get("adhkar_sessions", {})
        self.source_ids, self.session_routes, self.dua_recordings = await self.hass.async_add_executor_job(read_source_ids)
        self.dua_pack = bool(self.source_ids)
        self.source_marks = data.get("source_marks", {})
        self.public_key=await self.hass.async_add_executor_job(read_public_key)
        token=data.get("license_token","")
        if token:
            try:
                self.license_claims=verify_token(token,self.public_key,self.installation_id)
                self.license_token=token
            except ValueError:
                self.license_invalid=True
        self.settings=self.settings_for_storage()
        # Seed existing profiles before the first edit, including installations
        # upgraded from the former shared dashboard.
        for family in self.families.values():
            household.initialise(family,self.settings)
        if not data.get("personal_schedules"):
            household.separate_schedules(self.families, self.house_profile, self.settings)
        self.system=await self.hass.async_add_executor_job(collect_system,self.hass.config.config_dir)
        self.cancel.append(async_track_time_interval(self.hass,self.refresh_system,timedelta(seconds=60)))

        self.cancel.append(self.hass.bus.async_listen("entity_registry_updated", self.speaker_registry_changed))
        await self.save()
        self.watch_tv()
        self.cancel.append(async_track_time_interval(self.hass,self.refresh,timedelta(minutes=15)))
        self.cancel.append(async_track_time_interval(self.hass,self.retry_prayers,timedelta(minutes=1)))
        if getattr(self,"usage",None):
            self.cancel.append(async_track_time_interval(self.hass,self.usage.retry_forget,timedelta(minutes=5)))
            self.cancel.append(async_track_time_interval(self.hass,self.usage.flush_modules,timedelta(minutes=30)))
        self.cancel.append(async_track_time_interval(self.hass,self.tick,timedelta(seconds=10)))
        self.cancel.append(async_track_time_interval(self.hass,self.wake_tick,timedelta(seconds=1)))
        # Do not fire alarms from before the integration started.
        self.started=dt_util.now()
        await self.screen_time.start()
        self.running=True
        self.hass.async_create_background_task(self.refresh(),"noorhub initial calendar")

    async def speaker_registry_changed(self, event):
        change = event.data
        removed = change.get("action") == "remove"
        replacement = change.get("entity_id", "")
        old = replacement if removed else change.get("old_entity_id") or ""
        if not old.startswith("media_player.") or not replacement.startswith("media_player."):
            return
        if not removed and (change.get("action") != "update" or old == replacement):
            return
        async with self.lock:
            if self.closed:
                return
            # A registry removal is permanent. A temporary outage only affects the live list.
            settings = copy.deepcopy(self.settings)
            families = copy.deepcopy(self.families)
            if getattr(self,"screen_time",None):
                await self.screen_time.rename(old,None if removed else replacement)
            remap_speaker(settings, families, old, None if removed else replacement)
            if settings == self.settings and families == self.families:
                return
            await self.save(settings=settings, families=families)
            previous_tvs=self.settings.get("tvs",[])
            self.settings, self.families = settings, families
            if previous_tvs!=settings.get("tvs",[]):
                self.watch_tv()
                self.was_focus=False
                self.tv_results={k:v for k,v in self.tv_results.items() if k in settings["tvs"]}

    async def close(self):
        self.closed=True
        self.running=False
        self._watch_prayers([])
        if getattr(self,"_prayer_timer",None): self._prayer_timer.cancel()
        for cancel in self.cancel: cancel()
        if self.tv_cancel: self.tv_cancel()
        async with self.lock:
            for entity,session in list(self.temporary_audio.items()):
                if "wake" in session:
                    try:
                        await self.advance_wake(entity,session,3600)
                    except Exception:
                        self.record("De wekker kon niet worden gestopt")
            await self.screen_time.close()
            await verse_alarm.stop(self)
            await self.save()

    async def set_source_mark(self, user_id, value):
        if not isinstance(value, dict):
            raise ValueError("Ongeldige markering")
        ident, field, enabled = value.get("id"), value.get("field"), value.get("enabled")
        if (not user_id or not isinstance(ident, str) or ident not in self.source_ids
                or field not in ("favorites", "learned") or type(enabled) is not bool):
            raise ValueError("Ongeldige markering")
        async with self.lock:
            if not self.active(31 if self.source_ids[ident] else 9):
                raise ValueError("Module is uitgeschakeld")
            profile = self.source_marks.get(user_id, {})
            ids = set(profile.get(field, []))
            if (ident in ids) == enabled:
                return
            if enabled:
                ids.add(ident)
            else:
                ids.discard(ident)
            updated = {**self.source_marks, user_id: {**profile, field: sorted(ids)}}
            await self.save(source_marks=updated)
            self.source_marks = updated

    def reader_state(self, user_id):
        return {**self.snapshot(), "source_marks": self.source_marks.get(user_id, {}),
                "adhkar_routes": self.session_routes, "adhkar_sessions": self.sessions.get(user_id, {})}

    async def session_action(self, user_id, value):
        period = value.get("period") if isinstance(value, dict) else None
        async with self.lock:
            if not user_id or not self.active(31) or period not in PERIODS:
                raise ValueError("Sessie niet beschikbaar")
            profile = self.sessions.get(user_id, {})
            updated = advance(self.session_routes.get(period), profile.get(period), value)
            sessions = {**self.sessions, user_id: {**profile, period: updated}}
            await self.save(sessions=sessions)
            self.sessions = sessions

    async def set_sierah_bookmark(self,user_id,passage_id):
        async with self.lock:
            if not self.active(32):
                raise ValueError("Module uitgeschakeld")
            if not any(passage["id"]==passage_id for lesson in self.sierah_lessons for passage in lesson["passages"]):
                raise ValueError("Onbekende passage")
            updated={**self.sierah_bookmarks,user_id:passage_id}
            await self.save(sierah_bookmarks=updated)
            self.sierah_bookmarks=updated

    async def set_sierah_mark(self,user_id,value):
        if not isinstance(value,dict) or value.get("kind") not in ("favorites","read") or type(value.get("enabled")) is not bool:
            raise ValueError("Ongeldige lesmarkering")
        lesson_id=value.get("id")
        if not any(lesson.get("id",lesson["passages"][0]["id"])==lesson_id for lesson in self.sierah_lessons):
            raise ValueError("Onbekende les")
        async with self.lock:
            if not self.active(32):
                raise ValueError("Module uitgeschakeld")
            marks=self.sierah_marks.get(user_id,{})
            kind=value["kind"]
            selected=set(marks.get(kind,[]))
            if value["enabled"]:
                selected.add(lesson_id)
            else:
                selected.discard(lesson_id)
            updated={**self.sierah_marks,user_id:{**marks,kind:sorted(selected)}}
            await self.save(sierah_marks=updated)
            self.sierah_marks=updated

    async def save_guide_position(self,user,value):
        if not isinstance(value,dict) or not isinstance(value.get("ref"),str) or type(value.get("done")) is not bool:
            raise ValueError("Onbekende lesstap")
        ref=value["ref"]
        kind=ref.partition("/")[0]
        if kind not in ("wudu","salah") or ref not in self.reading_rows:
            raise ValueError("Onbekende lesstap")
        async with self.lock:
            updated={**self.guide_positions,user:{**self.guide_positions.get(user,{}),kind:{"ref":ref,"done":value["done"]}}}
            await self.save(guide_positions=updated)
            self.guide_positions=updated

    def public_reading(self,user_id):
        duas=copy.deepcopy(DUAS) if self.active(9) else []
        modules={"wudu","salah"}
        if self.active(31):
            modules.add("adhkar")
        passages=[]
        for ref,row in self.reading_rows.items():
            kind=ref.split("/",1)[0]
            if kind not in modules:
                continue
            fields={key:row[key] for key in ("title", "text", "arabic", "translation", "transliteration", "source") if isinstance(row.get(key),str) and row[key]}
            if fields:
                passages.append({"ref":ref,"label":ref+" · "+(row.get("title") or row.get("translation") or row.get("text") or "")[:55],**fields})
        return {"lessons":self.sierah_lessons if self.active(32) else [],"duas":duas,"passages":passages,"bookmark":self.sierah_bookmarks.get(user_id),
                "phonetic":self.profiles.get(user_id, {}).get("phonetic") is True}

    def reader_snapshot(self,user_id):
        return {**self.reader_state(user_id),"wuduLessons":self.editions.get("wudu"),"salahLessons":self.editions.get("salah"),
                "guide_positions":self.guide_positions.get(user_id,{}),"sierah_lessons":self.sierah_lessons if self.active(32) else [],"sierah_marks":self.sierah_marks.get(user_id,{}),
                "sierah_bookmark":self.sierah_bookmarks.get(user_id)}

    def profile_snapshot(self, user_id, *, owner=False):
        today = dt_util.now().date()
        progress = profile_data(self.profiles.get(user_id), today)
        return {**self.reader_snapshot(user_id),
                "personal": progress, "learning": learning_view(progress, today),
                "legacy_available": owner and has_progress(self.personal, today)
                                    and not has_progress(progress, today)}

    async def save(self, *, settings=None, families=None, wake_recordings=None, guide_positions=None, personal=None, sierah_bookmarks=None, sierah_marks=None, source_marks=None, sessions=None, profiles=None, news_seen=None):
        saved_families=self.families if families is None else families
        effective=self.settings if settings is None else settings
        selected=getattr(self,"house_profile",None)
        suspended=household.pause_alarms(saved_families,effective["modules"],selected)
        await self.store.async_save({
            "news_seen":self.news_seen if news_seen is None else news_seen,
            "families":suspended, "house_profile":selected, "separate_quiz":True, "separate_adhkar":True, "separate_sierah":True,
            "personal_schedules":True,
            "usage_chosen":getattr(self,"usage_chosen",False),
            "wake_recordings":self.wake_recordings if wake_recordings is None else wake_recordings,
            "suhoor_voice":self.suhoor_voice,
            "guide_positions":self.guide_positions if guide_positions is None else guide_positions,"scene_claims":self.atmosphere.pending,"kahf_session":self.friday.session,"sierah_marks":self.sierah_marks if sierah_marks is None else sierah_marks,"profile_schema":1,"profiles":self.profiles if profiles is None else profiles,"adhkar_sessions":self.sessions if sessions is None else sessions,"source_marks":self.source_marks if source_marks is None else source_marks,"sierah_bookmarks":self.sierah_bookmarks if sierah_bookmarks is None else sierah_bookmarks,"settings":self.settings if settings is None else settings,"ledger":self.ledger,"adhan_choices":self.adhan_choices,"personal":self.personal if personal is None else personal,"installation_id":self.installation_id,"license_token":self.license_token})
        if suspended is not saved_families:
            saved_families.update(suspended)
        if personal is not None:
            self.personal = personal
        if profiles is not None:
            self.profiles = profiles

    def license_info(self):
        return {**entitlement(self.license_claims,invalid=self.license_invalid),
                "installation_id":self.installation_id,"issuer_ready":bool(self.public_key),
                "plans":PLANS,"required_plan":{str(m[0]):required_plan(m[0]) for m in MODULES}}

    def effective_settings(self):
        info=self.license_info()
        return restrict_settings(self.settings,info["allowed_modules"],info["allowed_themes"])

    def settings_for_storage(self):
        """Disarm unavailable modules without overwriting a paid palette on expiry."""
        result = self.effective_settings()
        result["theme"] = self.settings["theme"].copy()
        return result

    def active(self,module):
        if module==28 and getattr(self,"screen_time",None) and self.screen_time.enabled:
            return True
        return module in self.settings["modules"] and module in self.license_info()["allowed_modules"]

    async def change_license(self,token):
        async with self.lock:
            old=(self.license_token,self.license_claims,self.license_invalid,self.settings)
            if token is not None:
                claims=verify_token(token,self.public_key,self.installation_id)
                if entitlement(claims)["status"]!="active": raise ValueError("Licentie is verlopen")
            else: claims=None
            # Reconcile the old plan first; renewal never silently re-arms expired jobs.
            self.settings=self.settings_for_storage()
            self.license_token=token or ""
            self.license_claims=claims
            self.license_invalid=False
            self.settings=self.settings_for_storage()
            try: await self.save()
            except Exception:
                self.license_token,self.license_claims,self.license_invalid,self.settings=old
                raise
            await self.enforce_focus()
            self.record("Abonnement: "+self.license_info()["plan"])

    def record(self,text):
        self.log.insert(0,{"at":dt_util.now().isoformat(),"text":str(text)[:300]})
        self.log=self.log[:15]

    def catalog(self):
        from homeassistant.helpers import area_registry, device_registry
        areas=area_registry.async_get(self.hass)
        devices=device_registry.async_get(self.hass)
        registry=er.async_get(self.hass)
        result={key:[] for key in ("calendars","sensors","speakers","tvs","scenes","tts")}
        prayer_sources={}
        for s in self.hass.states.async_all():
            domain=s.entity_id.split(".",1)[0]
            entry=registry.async_get(s.entity_id)
            platform=entry.platform if entry else ""
            obj={"id":s.entity_id,"name":s.name,"state":s.state,"platform":platform,"device":entry.device_id if entry else None}
            if platform==IPT and domain in ("sensor","calendar") and entry.config_entry_id:
                ident=entry.config_entry_id
                if ident not in prayer_sources:
                    cfg=self.hass.config_entries.async_get_entry(ident)
                    prayer_sources[ident]={"id":"ipt:"+ident,"name":cfg.title if cfg else "Islamic Prayer Times",
                                           "platform":IPT,"device":None,"sensors":{},"entity":None}
                source=prayer_sources[ident]
                if domain=="calendar": source["entity"]=s.entity_id
                elif entry.translation_key in (*SENSOR_NAMES,"next_prayer","next_prayer_starts"):
                    source["sensors"][entry.translation_key]=s.entity_id
            if domain=="calendar" and platform=="mawaqit": result["calendars"].append(obj)
            if domain=="sensor" and platform=="mawaqit":
                obj["key"]=entry.translation_key or ""
                if obj["key"].startswith("hijri_"): result["sensors"].append(obj)
            if domain=="media_player":
                attrs=s.attributes; features=int(attrs.get("supported_features",0) or 0)
                speaker_class=attrs.get("device_class") or getattr(entry,"device_class",None) or getattr(entry,"original_device_class",None)
                if s.state in ("unknown","unavailable"):
                    features |= int(getattr(entry,"supported_features",0) or 0)
                if (features & 512 or speaker_class=="speaker") and not (attrs.get("restored") or getattr(entry,"disabled_by",None)):
                    device=devices.async_get(entry.device_id) if entry and entry.device_id else None
                    area_id=(entry.area_id if entry else None) or (device.area_id if device else None)
                    area=areas.async_get_area(area_id) if area_id else None
                    result["speakers"].append({**obj,"volume":attrs.get("volume_level"),"volume_supported":bool(features & 4),
                                               "group":group_members(s),"is_group":bool(platform=="group" or attrs.get("is_group") or attrs.get("player_type") in ("group","universal_group")),
                                               "area":area_id,"area_name":area.name if area else ""})
                if features & 256 and not (attrs.get("restored") or getattr(entry,"disabled_by",None)):
                    result["tvs"].append({**obj,"is_tv":speaker_class=="tv" and not attrs.get("restored") and not getattr(entry,"disabled_by",None)})
            if domain=="scene": result["scenes"].append({**obj,"transition":supports_transition(s,self.hass.states)})
            if domain=="tts": result["tts"].append(obj)
        result["calendars"].extend(prayer_sources.values())
        for group in result.values(): group.sort(key=lambda x:x["name"].lower())
        return result

    def hijri_source(self,now,catalog):
        cal=next((x for x in catalog["calendars"] if x["id"]==self.settings["calendar"]),None)
        vals={}
        current=bool(cal and cal["device"] and self.fresh())
        for part in ("month","day","year"):
            key="hijri_"+part
            selected=self.settings[key]
            matches=[s["id"] for s in catalog["sensors"] if cal and cal["device"] and s["device"]==cal["device"] and s["key"]==key]
            if not selected and len(matches)==1:
                selected=matches[0]
            state=self.hass.states.get(selected) if selected else None
            vals[part]=state.state if state and state.state not in ("unknown","unavailable") else None
            seen=getattr(state,"last_reported",None) or getattr(state,"last_updated",None)
            current=current and selected in matches and seen is not None and seen<=now and seen.astimezone(now.tzinfo).date()==now.date()
        return vals, parse_mosque_date(vals) if current else None

    def hijri(self):
        return convert(dt_util.now().date(),self.ummalqura) or {}

    def calendar_policy(self,now,observation):
        def dated(day):
            return convert(day,self.ummalqura),"ummalqura"

        def eligible(day):
            date,_=dated(day)
            return bool(date and date["month"]==9)

        return dated, eligible

    def ramadan(self):
        now=dt_util.now()
        _, eligible=self.calendar_policy(now,None)
        return eligible(now.date())

    def fasting_day(self, day, dated, dates=None):
        if day.isoformat() not in (self.settings["fast_alarm_dates"] if dates is None else dates):
            return False
        lunar, _ = dated(day)
        return bool(lunar and lunar["month"] != 9)

    def suhoor_wake(self,now,eligible):
        if self.fresh() and self.active(2) and self.settings["suhoor_enabled"]:
            return next_suhoor_wake(self.events,now,self.settings,eligible)

    def fasting_wake(self, now, dated, alarm, dates=None):
        config = {"suhoor_minutes": alarm["fast_alarm_minutes"], "suhoor_program": alarm.get("fast_alarm_program")}
        return next_suhoor_wake(self.events, now, config, lambda day: self.fasting_day(day, dated, dates), daily=False)

    def fresh(self):
        return bool(self.updated and self.events and
                    0 <= dt_util.now().timestamp() - self.updated.timestamp() < 35 * 60)

    def focus(self,now=None):
        s=self.settings
        return self.active(5) and (s["tv_manual"] or (s["tv_prayer"] and self.fresh() and focus_active(self.events,now or dt_util.now(),s["prayer_minutes"])))

    def _clear_prayers(self, message):
        self.events=[]
        self.updated=None
        self.error=message

    def _watch_prayers(self, entities):
        ids=tuple(sorted(set(filter(None,entities))))
        if ids==getattr(self,"_prayer_entities",()): return
        if getattr(self,"_prayer_cancel",None): self._prayer_cancel()
        self._prayer_entities=ids
        self._prayer_cancel=async_track_state_change_event(self.hass,ids,self._prayer_changed) if ids else None

    @callback
    def _prayer_changed(self, event):
        if self.closed or event.data["entity_id"] not in self._prayer_entities: return
        state=event.data.get("new_state")
        old=event.data.get("old_state")
        if state and old and state.state==old.state and state.attributes==old.attributes: return
        # Reject in-flight service results from before this state change.
        self._prayer_revision=getattr(self,"_prayer_revision",0)+1
        if not state or state.state in ("unknown","unavailable") or state.attributes.get("restored"):
            self._clear_prayers("De gebedsbron is niet beschikbaar.")
        if getattr(self,"_prayer_timer",None) is None:
            self._prayer_timer=asyncio.get_running_loop().call_later(0.5,self._reload_prayers)

    @callback
    def _reload_prayers(self):
        self._prayer_timer=None
        if not self.closed:
            self.hass.async_create_background_task(self.refresh(),"noorhub prayer source update")

    async def retry_prayers(self,*_):
        if self.settings["calendar"] and not self.closed and not self.fresh() and not self.refresh_lock.locked():
            await self.refresh()

    async def refresh(self,*_):
        async with self.refresh_lock:
            cal=self.settings["calendar"]
            if self.closed: return
            revision=getattr(self,"_prayer_revision",0)
            if not cal:
                self._watch_prayers([])
                self._clear_prayers("Kies een bron voor gebedstijden in Instellingen.")
                return
            now=dt_util.now()
            ipt=cal.startswith("ipt:")
            label="Islamic Prayer Times" if ipt else "MAWAQIT"
            source=next((x for x in self.catalog()["calendars"] if x["id"]==cal),{}) if ipt else {}
            entity=source.get("entity") if ipt else cal
            sensors=source.get("sensors",{})
            self._watch_prayers([entity,*sensors.values()])
            start=(now-timedelta(days=1)).replace(hour=0,minute=0,second=0,microsecond=0)
            end=start+timedelta(days=5 if ipt else 4)
            def valid(state):
                return (state is not None and state.state not in ("unknown","unavailable")
                        and not getattr(state,"attributes",{}).get("restored"))
            def changed():
                return (self.closed or cal!=self.settings["calendar"] or
                        revision!=getattr(self,"_prayer_revision",0))
            try:
                windows=[]
                if entity:
                    state=self.hass.states.get(entity)
                    if valid(state) or (ipt and state is None):
                        try:
                            async with asyncio.timeout(15):
                                response=await self.hass.services.async_call("calendar","get_events",
                                    {"entity_id":entity,"start_date_time":start.isoformat(),"end_date_time":end.isoformat()},
                                    blocking=True,return_response=True)
                            rows=(response or {}).get(entity,{}).get("events")
                            if isinstance(rows,list): windows=[row for row in rows if isinstance(row,dict)]
                        except Exception:
                            if not ipt: raise
                            _LOGGER.debug("IPT calendar unavailable, reading timestamp sensors")
                    elif not ipt:
                        raise ValueError("Kalender niet beschikbaar")
                if changed(): return
                if ipt:
                    values={key:state.state for key,ident in sensors.items()
                            if valid(state:=self.hass.states.get(ident))}
                    events=ipt_events(now,values,windows,self.events)
                    if not any(row["name"] in PRAYERS for row in events):
                        raise ValueError("Geen actuele gebedstijden ontvangen")
                else:
                    events=parse_events(windows)
                    if not next_event(events,dt_util.now()):
                        raise ValueError("Geen komende gebedstijden ontvangen")
                # An outage or a source switch must never replay a past call.
                if not self.events or not self.fresh(): self._prayers_since=dt_util.now().timestamp()
                self.events=events
                self.updated=now
                self.error=""
            except Exception:
                if changed(): return
                self._clear_prayers(f"{label} · Geen actuele gebedstijden ontvangen.")
                _LOGGER.debug("NoorHub calendar refresh failed",exc_info=True)
            await self.enforce_focus()

    def watch_tv(self):
        if self.tv_cancel: self.tv_cancel(); self.tv_cancel=None
        tvs=self.settings["tvs"]
        if not tvs: return
        @callback
        def changed(event):
            old,new=event.data.get("old_state"),event.data.get("new_state")
            if new and new.entity_id in self.settings["tvs"] and new.state in ACTIVE_TV and (not old or old.state!=new.state) and self.focus():
                self.hass.async_create_task(self.tv_off(new.entity_id))
        self.tv_cancel=async_track_state_change_event(self.hass,tvs,changed)

    async def tv_off(self,target=None):
        for tv in ([target] if target else list(self.settings["tvs"])):
            if self.closed or not self.focus(): return
            if tv not in self.settings["tvs"] or tv in self.tv_pending:
                continue
            state = self.hass.states.get(tv)
            if not state or state.state in ("unknown", "unavailable"):
                self.tv_results[tv] = "unavailable"
                continue
            if state.state not in ACTIVE_TV:
                continue
            if not int(state.attributes.get("supported_features", 0) or 0) & 256:
                if self.tv_results.get(tv)!="unsupported": self.record(f"TV niet ondersteund: {tv}")
                self.tv_results[tv] = "unsupported"
                continue
            self.tv_pending.add(tv)
            try:
                await self.hass.services.async_call("media_player", "turn_off", {"entity_id":tv}, blocking=True)
                result = "sent"
            except Exception as exc:
                result = "failed"
                self.record(f"TV {tv} niet uitgeschakeld: {type(exc).__name__}")
            finally:
                self.tv_pending.discard(tv)
            if tv in self.settings["tvs"]:
                self.tv_results[tv] = result

    async def activate_scene(self,prayer):
        if self.closed or not self.active(11): raise ValueError("Module is uitgeschakeld")
        if prayer not in PRAYERS: raise ValueError("Onbekend gebed")
        scene=scene_for(self.settings,prayer)
        state=self.hass.states.get(scene) if scene else None
        if not state or state.state=="unavailable": raise ValueError("Geen bereikbare scène ingesteld")
        if self.settings["scene_restore_minutes"] or self.settings["scene_transition"]:
            await self.atmosphere.activate(state, dt_util.now(), Context)
        else:
            await self.hass.services.async_call("scene","turn_on",{"entity_id":scene},blocking=True)
        self.record(f"Scène {prayer}: opdracht verzonden")

    async def enforce_focus(self,*,periodic=False):
        active=self.focus()
        if active and (periodic or not self.was_focus): await self.tv_off()
        self.was_focus=active
        if getattr(self,"screen_time",None):
            await self.screen_time.tick(dt_util.now())

    async def configure(self,patch,*,kahf_target=None,adhan_speaker=None,module_speaker=None,menu_change=None,activate=None,actor=None):
        async with self.lock:
            old=self.settings
            previous=getattr(self,"house_profile",None)
            if actor and previous and actor!=previous:
                raise ValueError("Kies eerst je profiel in de zijbalk")
            if menu_change is not None:
                key,change=menu_change
                rows=self.catalog()["tvs" if key=="tv_menu" else "speakers"]
                current=old.get(key)
                selected=[r["id"] for r in rows] if current is None else current
                from .multiroom import speaker_change
                if not isinstance(change,dict) or "enabled" not in change: raise ValueError("Ongeldige speakerkeuze")
                patch={key:speaker_change(selected,{},change,{r["id"] for r in rows})}
            if module_speaker is not None:
                route,change=module_speaker
                if route not in ROUTE_MODULES or not self.active(ROUTE_MODULES[route]) or route=="fast_alarm":
                    raise ValueError("Module is niet actief of abonnement verlopen")
                patch=module_speaker_patch(self.catalog()["speakers"],old,route,change)
            if adhan_speaker is not None:
                if not self.active(1): raise ValueError("Module is niet actief of abonnement verlopen")
                patch={"multiroom":change_adhan_speaker(self.catalog()["speakers"],old,adhan_speaker)}
            if kahf_target is not None:
                if not self.active(14) or not isinstance(kahf_target,dict) or set(kahf_target)!={"id","enabled"} or type(kahf_target["enabled"]) is not bool or not isinstance(kahf_target["id"],str):
                    raise ValueError("Ongeldige speakerkeuze")
                selected=list(old["kahf_speakers"])
                target=kahf_target["id"]
                if kahf_target["enabled"] and target not in selected: selected.append(target)
                if not kahf_target["enabled"] and target in selected: selected.remove(target)
                patch={"kahf_speakers":selected}
            info=self.license_info()
            allowed=info["allowed_modules"]
            validate_entitlement_patch(patch,allowed,info["allowed_themes"])
            if "fast_alarm_dates" in patch:
                raise ValueError("Gebruik de wekdatumkiezer")
            base=self.settings_for_storage()
            if activate:
                account,member=activate
                selected=household.identity(account,member,self.families)
                if selected==previous:
                    return
                families,base=household.switch(self.families,previous,account,member,old)
                access.configure_wake(base, families[account], member, access.assignment(self, selected))
            settings=validate_settings(base,patch,self.catalog())
            screen=getattr(self,"screen_time",None)
            if screen and screen.enabled and "tv_menu" in patch and settings["tv_menu"] is not None and screen.data["entity"] not in settings["tv_menu"]:
                raise ValueError("Schakel eerst de schermtijd voor deze televisie uit")
            anchor=settings["calendar_anchor"]
            if "calendar_anchor" in patch and anchor and anchor["zone"]!=self.hass.config.time_zone:
                raise ValueError("De lokale maandstart hoort bij een andere tijdzone")
            try:
                self.settings=settings
                self.settings=self.settings_for_storage()
                disabling = not activate and 27 in old["modules"] and not self.active(27) and previous
                menu_changed = "speaker_menu" in patch and self.settings["speaker_menu"] is not None
                if not activate and (disabling or menu_changed):
                    families=copy.deepcopy(self.families)
                if menu_changed:
                    for family in families.values():
                        for setup in family.get("setups", {}).values():
                            for rule in setup.get("verse_schedule", []):
                                if rule["speaker"] not in self.settings["speaker_menu"]:
                                    rule["enabled"] = False
                if disabling:
                    who,_,key=previous.partition("/")
                    prefs=families.get(who,{}).get("preferences",{}).get(key or "self",{})
                    if "verse_alarm" in prefs:
                        prefs["verse_alarm"]["enabled"]=False
                if activate or disabling or menu_changed:
                    if activate:
                        self.house_profile=selected
                    await self.save(families=families)
                    self.families=families
                else:
                    await self.save()
            except BaseException:
                self.house_profile=previous
                self.settings=old
                raise
            if activate:
                self.profile_grant=None
                # Do not leave an old profile's wake-up audio running in another room.
                for route in ("suhoor", "tahajjud", "fast_wake"):
                    if self.audio_sessions.get(route):
                        try:
                            await self.stop_audio(route,previous)
                        except Exception:
                            self.record("De vorige wekker kon niet worden gestopt")
            if activate or not self.active(27):
                try:
                    await verse_alarm.stop(self)
                except Exception:
                    self.record("De Koranwekker kon niet worden gestopt")
            if old["calendar"]!=self.settings["calendar"]:
                self._prayer_revision=getattr(self,"_prayer_revision",0)+1
                self._watch_prayers([])
                self._clear_prayers("Kalender wordt geladen")
            if activate or (25 in old["modules"]) != self.active(25):
                self.hass.bus.async_fire("noorhub_family_changed")
            if self.atmosphere.pending and (not self.active(11) or not self.settings["scene_restore_minutes"]):
                await self.atmosphere.restore(dt_util.now(), cancel=True)
            if self.friday.session and (not self.active(14) or
                    (old["kahf_enabled"] and not self.settings["kahf_enabled"]) or
                    visible_targets(old,old["kahf_speakers"]) != visible_targets(self.settings,self.settings["kahf_speakers"])):
                await self.friday.finish(stop=True, message="Al-Kahf gestopt")
            if activate or old["tvs"]!=self.settings["tvs"]:
                self.tv_results = {tv: result for tv, result in self.tv_results.items() if tv in self.settings["tvs"]}
                self.watch_tv(); self.was_focus=False
            await self.enforce_focus()
        if old["calendar"]!=self.settings["calendar"]: await self.refresh()

    async def claim_news(self, user, version):
        # Serialize first views across devices without granting any update rights.
        async with self.lock:
            news = getattr(self.updates, "news", None)
            if (not news or not news.get("updated") or version != VERSION or news["version"] != VERSION
                    or self.news_seen.get(user) == version):
                return False
            seen = {**self.news_seen, user: version}
            await self.save(news_seen=seen)
            self.news_seen = seen
            return True

    def family_snapshot(self, account, member, owner=False):
        user=household.identity(account,member,self.families)
        result=self.profile_snapshot(user,owner=owner and member==household.BASE)
        usage=getattr(self,"usage",None)
        result["usage_enabled"]=bool(usage and usage.enabled)
        result["usage_modules"]=bool(usage and getattr(usage,"modules_enabled",False) and owner and member=="self")
        result["usage_owner"]=bool(owner and member=="self")
        result["usage_chosen"]=bool(getattr(self,"usage_chosen",False) or usage and usage.data)
        result["usage_pending"]=bool(usage and usage.data.get("forget"))
        result["verse_ringing"]=bool(getattr(self,"verse_wake",None) and self.verse_wake["user"]==user)
        result["ringing"]=[key for key in ("suhoor","tahajjud","adhan","fast_wake")
                           if any(row[2] in (None,user) for row in self.audio_sessions.get(key,{}).values())]
        result["fast_playing"] = any(row[2] in (None, user) for row in self.audio_sessions.get("fast_wake", {}).values())
        result["dua_audio"] = dua_audio.shared_texts(self.dua_recordings) if self.dua_recordings else None
        result["dua_playback"] = dua_audio.current(self, user)
        news = getattr(self.updates, "news", None)
        if news and news["version"] == VERSION:
            result["installed_news"] = {**news, "unread": news["updated"] and self.news_seen.get(user) != VERSION}
        result["hifz_playing"] = any(row[2] == user for row in self.audio_sessions.get("hifz", {}).values())
        family=self.families.get(account,{})
        active=getattr(self,"house_profile",None)
        if active and active!=user:
            saved=family.get("setups",{}).get(member,{})
            info=result["license"]
            result["settings"]=restrict_settings({**self.settings,"verse_schedule":[],**household.setup(saved)},info["allowed_modules"],info["allowed_themes"])
        result["sierah_lessons"] = self.sierah_lessons if 32 in result["settings"]["modules"] else []
        result["household"]=household.visible(family,member,25 in result["settings"]["modules"])
        if result["household"]["competition"]:
            today = dt_util.now().date()
            result["household"].update(household.competition_summary(family, today, member))
            # The full set of original registrations is already present in own_scores.
            stamp = today.isoformat()
            scores = result["household"]["own_scores"]
            result["household"]["today_scores"] = {stamp: scores[stamp]} if stamp in scores else {}
        result["household"]["house_active"]=not active or user==active
        # Mirror tick_at's profile selection. A household may also have an older shared wake-up.
        alarm = family.get("preferences", {}).get(member, {}).get("alarm", {})
        dates = alarm.get("fast_alarm_dates")
        if active and active != user:
            result["fast_wake"] = None
        elif (active or member == household.BASE) and dates and alarm.get("fast_alarm_speakers") and self.active(15) and self.fresh():
            now = dt_util.now()
            dated, _ = self.calendar_policy(now, None)
            wake = self.fasting_wake(now, dated, {**household.ALARM_DEFAULTS, **alarm}, dates)
            if wake and (not result["fast_wake"] or wake.timestamp() < dt_util.parse_datetime(result["fast_wake"]).timestamp()):
                result["fast_wake"] = wake.isoformat()
        result["suhoor_voice"]=self.suhoor_voice if member=="self" else self.wake_recordings.get("suhoor:"+user,{})
        result["alarm_recordings"]={"tahajjud":self.wake_recordings.get("tahajjud" if member=="self" else "tahajjud:"+user,{}),
                                    "fast_alarm":self.wake_recordings.get(user,{}),
                                    "verse_alarm":self.wake_recordings.get("verse_alarm:"+user,{})}
        return result

    def quiz_board(self, account):
        return household.quiz_board(self.families.get(account, {}), self.active(25), dt_util.now().date())

    async def record_quiz(self, user, value):
        async with self.lock:
            questions = self.kids.quiz_for(user) if self.active(30) and self.active(25) else []
            if not questions:
                raise ValueError("Gezinsquiz of gezinscompetitie is niet beschikbaar.")
            family = copy.deepcopy(self.families.get(user.id, {}))
            available = sum(q["kind"] != "talk" for q in questions)
            if household.record_quiz(family, value, dt_util.now().date(), available=available):
                families = {**self.families, user.id: family}
                await self.save(families=families)
                self.families = families
                self.hass.bus.async_fire("noorhub_family_changed")
            return {"quiz_board": self.quiz_board(user.id)}

    async def family_change(self, account, member, action, value):
        async with self.lock:
            household.identity(account,member,self.families)
            family=copy.deepcopy(self.families.get(account,{}))
            settings=self.settings
            if action=="family_competition" and value is True and not self.active(25):
                if 25 not in self.license_info()["allowed_modules"]: raise ValueError("Module niet beschikbaar")
                settings={**settings,"modules":sorted(set(settings["modules"])|{25})}
            if action in ("family_alarm","family_alarm_speaker"):
                if action=="family_alarm_speaker":
                    alarm=family.get("preferences",{}).get(member,{}).get("alarm",{})
                    value=module_speaker_patch(self.catalog()["speakers"],self.settings,"fast_alarm",value,alarm)
                if not self.active(15) or not isinstance(value,dict) or not value or set(value)-{
                    "fast_alarm_program","fast_alarm_speakers","fast_alarm_minutes","fast_alarm_volume","fast_alarm_volumes","fast_alarm_url","fast_alarm_dates"}:
                    raise ValueError("Ongeldige persoonlijke wekker")
                prefs=family.setdefault("preferences",{}).setdefault(member,{})
                before={**self.settings,**household.ALARM_DEFAULTS,**prefs.get("alarm",{}),"fast_alarm_enabled":False}
                validated=validate_settings(before,value,self.catalog())
                if "fast_alarm_dates" in value and any(d<dt_util.now().date().isoformat() for d in value["fast_alarm_dates"]):
                    raise ValueError("Kies vandaag of een volgende datum")
                if validated["fast_alarm_dates"] and not validated["fast_alarm_speakers"]:
                    raise ValueError("Kies eerst een speaker of speakergroep voor deze wekker")
                if "fast_alarm_dates" in value: prefs.pop("paused_alarm_dates",None)
                alarm=prefs.setdefault("alarm",{})
                alarm.update({k:validated[k] for k in value})
            else:
                household.update(family,member,action,value,dt_util.now().date(),lambda n: self.active(n) or (n==25 and settings is not self.settings))
            if action=="family_add":
                household.initialise(family,settings)
            families={**self.families,account:family}
            await self.save(families=families,settings=settings)
            self.families,self.settings=families,settings
            if action in ("family_add","family_name","family_competition","family_score","family_avatar","family_overview"):
                self.hass.bus.async_fire("noorhub_family_changed")

    async def edit_alarm_voice(self, account, member, value):
        if not isinstance(value,dict): raise ValueError("Ongeldige opname")
        kind,op=value.get("kind"),value.get("op")
        if kind not in ("suhoor","tahajjud","fast_alarm","verse_alarm") or not self.active({"suhoor":2,"tahajjud":10,"fast_alarm":15,"verse_alarm":27}[kind]):
            raise ValueError("Wekkermodule is uitgeschakeld")
        async with self.lock:
            user=household.identity(account,member,self.families)
            slot="verse_alarm:"+user if kind=="verse_alarm" else user if kind=="fast_alarm" else kind if member=="self" else kind+":"+user
            current=self.wake_recordings.get(slot,{})
            dirs=self.hass.config.media_dirs
            if op=="read":
                return await self.hass.async_add_executor_job(voice.read_recording,dirs,current)
            if op=="save":
                saved=await self.hass.async_add_executor_job(voice.store_recording,dirs,value.get("audio"),"wake")
            elif op=="delete": saved={}
            else: raise ValueError("Ongeldige opnameactie")
            recordings=dict(self.wake_recordings)
            if saved: recordings[slot]=saved
            else: recordings.pop(slot,None)
            families=copy.deepcopy(self.families)
            old=self.settings
            if kind=="verse_alarm":
                row=families.get(account,{}).get("preferences",{}).get(member,{}).get("verse_alarm")
                if not saved and row and row.get("sound")=="own":
                    row.pop("sound")
                    row["enabled"]=False
            elif kind!="fast_alarm":
                self.settings={**old}
                target=self.settings
            else:
                target=families.setdefault(account,{}).setdefault("preferences",{}).setdefault(member,{}).setdefault("alarm",{})
            if kind!="verse_alarm":
                key=kind+"_url"
                if saved: target[key]=saved["url"]
                elif current and current["url"]==target.get(key): target[key]="alarm:01"
            try: await self.save(families=families,wake_recordings=recordings)
            except Exception:
                self.settings=old
                raise
            self.families,self.wake_recordings=families,recordings
            if kind=="verse_alarm" and self.verse_wake and self.verse_wake["user"]==user and self.verse_wake["row"].get("sound")=="own":
                await verse_alarm.stop(self)
            if current and current not in recordings.values():
                await self.hass.async_add_executor_job(voice.remove_recording,dirs,current)

    async def edit_suhoor_voice(self,action,value):
        async with self.lock:
            if action != "suhoor_voice_delete" and not self.active(2):
                raise ValueError("Ramadanmodule is uitgeschakeld")
            dirs = self.hass.config.media_dirs
            previous = self.suhoor_voice
            if action=="suhoor_voice_read":
                return await self.hass.async_add_executor_job(voice.read_recording,dirs,previous)
            if action=="suhoor_voice_save":
                saved = await self.hass.async_add_executor_job(voice.store_recording,dirs,value)
            elif action=="suhoor_voice_delete" and value is True:
                saved = {}
            else:
                raise ValueError("Ongeldige opnameactie")
            before = self.settings
            self.settings = dict(before)
            self.suhoor_voice = saved
            if saved:
                self.settings["suhoor_url"] = saved["url"]
            elif previous and before["suhoor_url"]==previous["url"]:
                self.settings.update(suhoor_url="", suhoor_enabled=False)
            try:
                await self.save()
            except Exception:
                self.settings, self.suhoor_voice = before, previous
                if saved and saved!=previous:
                    await self.hass.async_add_executor_job(voice.remove_recording,dirs,saved)
                raise
            if previous and saved!=previous:
                await self.hass.async_add_executor_job(voice.remove_recording,dirs,previous)

    async def set_fast_alarm_day(self, value):
        from datetime import date
        if not isinstance(value,dict) or set(value)!={"day","enabled"} or type(value["enabled"]) is not bool or not isinstance(value["day"],str):
            raise ValueError("Ongeldige wekdatum")
        async with self.lock:
            if not self.active(15):
                raise ValueError("Module is uitgeschakeld")
            today = dt_util.now().date()
            day = date.fromisoformat(value["day"])
            if day.isoformat()!=value["day"] or not 0 <= (day-today).days <= 365:
                raise ValueError("Ongeldige wekdatum")
            days = {d for d in self.settings["fast_alarm_dates"] if d>=today.isoformat()}
            if value["enabled"]:
                days.add(value["day"])
            else:
                days.discard(value["day"])
            old = self.settings
            self.settings = {**old, "fast_alarm_dates":sorted(days), "fast_alarm_enabled":old["fast_alarm_enabled"] and bool(days)}
            try:
                await self.save()
            except Exception:
                self.settings=old
                raise

    async def adhan_catalog_toggle(self,ident):
        async with self.lock:
            if not self.active(1): raise ValueError("Module is uitgeschakeld")
            old=self.settings
            self.settings=validate_settings(self.settings_for_storage(),toggle_catalog_favorite(self.settings,ident),self.catalog())
            try: await self.save()
            except Exception:
                self.settings=old
                raise

    def audio_plan(self,route=None,*,test_speaker=None,alarm=None):
        s=self.settings
        if route in access.WAKE:
            target=access.wake_target(self)
            if route == "tahajjud" or target is not None:
                if not target or (test_speaker is not None and test_speaker!=target):
                    raise ValueError(access.ASSIGN)
                source=alarm if alarm is not None else s
                return plan_audio(self.hass.states,[target],{},source.get(route+"_volume",25))
        config=s.get("multiroom",{})
        catalog=self.catalog()["speakers"] if test_speaker is not None or any(
            key.startswith("area:") for key in [*config.get(route,[]),*config.get("volumes",{}),*config.get(str(route)+"_volumes",{})]) else []
        ids=route_selection(s,route,catalog,alarm) if route else s["speakers"]
        if test_speaker is not None:
            if test_speaker not in visible_targets(s,[row["id"] for row in catalog]):
                raise ValueError("Onbekende kamer of speaker")
            ids=[test_speaker]
        source=alarm if alarm is not None else s
        levels=config.get("volumes",{}) if route in ("adhan","quran") else {}
        overrides=source.get("fast_alarm_volumes",{}) if route=="fast_alarm" else config.get(str(route)+"_volumes",{})
        default=source.get(str(route)+"_volume",25 if route=="fast_alarm" else s["audio_volume"])
        if route in ("adhan","quran") and test_speaker is None:
            ids=config.get(route,[])
        return plan_audio(self.hass.states,ids,{**levels,**overrides},default,catalog,s.get("speaker_menu"))

    def speaker_targets(self, selected=None):
        ids = self.settings["speakers"] if selected is None else selected
        return plan_audio(self.hass.states, ids, {}, self.settings["audio_volume"]).targets

    def quran_transport(self):
        rows={}
        for entity in self.audio_sessions.get("quran",{}):
            request=self.quran_requests.get(entity)
            state=self.hass.states.get(entity)
            playing=request.group_state(state,self.hass.states) if request else None
            if playing is not None: rows[entity]=playing
        return rows

    def quran_state(self):
        rows=self.quran_transport()
        if not rows: return {"state":"idle","attributes":{"supported_features":0}}
        state=next((s for s in rows.values() if s.state=="playing"),next(iter(rows.values())))
        first=next(iter(rows))
        features=1|4096|16384
        for entity in rows:
            features &= int(self.hass.states.get(entity).attributes.get("supported_features",0) or 0)
        attrs={k:state.attributes[k] for k in ("media_duration","media_position","media_position_updated_at") if k in state.attributes}
        attrs.update(media_content_id=self.quran_requests[first].url,supported_features=features)
        return {"state":state.state,"attributes":attrs,"players":list(rows)}

    async def quran_control(self,action,entity=None):
        service,flag={"quran_pause":("media_pause",1),"quran_resume":("media_play",16384),"quran_stop":("media_stop",4096)}[action]
        rows=self.quran_transport()
        if entity is not None: rows={entity:rows[entity]} if isinstance(entity,str) and entity in rows else {}
        if any(not (int(self.hass.states.get(target).attributes.get("supported_features",0) or 0)&flag) for target in rows):
            raise ValueError("Deze speaker ondersteunt deze bediening niet.")
        ids=[entity for entity,s in rows.items() if action=="quran_stop" or (s.state=="paused")== (action=="quran_resume")]
        if not ids:
            if action=="quran_stop": return
            raise ValueError("Geen actieve recitatie op de gekozen speakers.")
        await self.hass.services.async_call("media_player",service,{"entity_id":ids},blocking=True)
        if action=="quran_stop":
            for entity in ids: self.audio_sessions.get("quran",{}).pop(entity,None)

    async def restore_levels(self, levels):
        """Leave changes made on the speaker or by another app intact."""
        for entity,(before,applied) in levels.items():
            state=self.hass.states.get(entity)
            current=state.attributes.get("volume_level") if online(state) else None
            if type(current) not in (int,float) or abs(current-applied)>.005: continue
            try:
                await self.hass.services.async_call("media_player","volume_set",
                    {"entity_id":entity,"volume_level":before},blocking=True)
            except Exception:
                self.record("Herstellen van het speakervolume is niet gelukt.")

    async def finish_audio(self, target, *, restore=True):
        session=getattr(self,"temporary_audio",{}).pop(target,None)
        if session is None: return
        self.audio_sessions.get(session["route"],{}).pop(target,None)
        if restore: await self.restore_levels(session["levels"])

    async def advance_wake(self, entity, session, elapsed):
        """Repeat only playback still owned by this alarm. Respect manual changes."""
        program=session["wake"]
        if session["route"] == "tahajjud" and access.wake_target(self) != entity:
            # Never repeat a recitation on a previous profile's device.
            elapsed = program["seconds"]
        state=self.hass.states.get(entity)
        owned_now=session["request"].group_state(state,self.hass.states) if online(state) else None
        if elapsed>=program["seconds"] or self.closed:
            if owned_now is not None:
                await self.hass.services.async_call("media_player","media_stop",{"entity_id":entity},blocking=True)
            await self.finish_audio(entity,restore=owned_now is not None or (online(state) and state.state=="idle"))
            return
        if not online(state):
            await self.finish_audio(entity,restore=False)
            return
        if state.state=="idle" and session["confirmed"]:
            context=Context()
            url,mime,user=session["wake_source"]
            request=Playback(url,state,context.id,self.hass.states)
            await self.hass.services.async_call("media_player","play_media",
                {"entity_id":[entity],"media_content_id":url,"media_content_type":mime},blocking=True,context=context)
            session.update(request=request,confirmed=request.group_state(self.hass.states.get(entity),self.hass.states) is not None)
            self.audio_sessions[session["route"]][entity]=(url,context.id,user)
            return
        if owned_now is None:
            if session["confirmed"] or time.monotonic()-session["request"].started>20:
                await self.finish_audio(entity,restore=state.state=="idle")
            return
        session["confirmed"]=True
        if not program["rise"] or state.state!="playing":
            return
        for target,(original,applied) in list(session["levels"].items()):
            current=self.hass.states.get(target)
            actual=current.attributes.get("volume_level") if online(current) else None
            if type(actual) not in (int,float) or abs(actual-applied)>.015:
                session["levels"].pop(target,None)
                continue
            start=session["wake_levels"][target]
            if not start or start>=program["peak"]:
                continue
            level=verse_alarm.volume({**program,"volume":start},elapsed)/100
            if abs(level-applied)<.005:
                continue
            await self.hass.services.async_call("media_player","volume_set",{"entity_id":target,"volume_level":level},blocking=True)
            session["levels"][target]=(original,level)

    async def wake_tick(self, _now):
        if self.lock.locked() or self.closed:
            return
        async with self.lock:
            for entity,session in list(self.temporary_audio.items()):
                if "schedule" in session:
                    try:
                        await self.advance_scheduled_verse(entity, session)
                    except Exception:
                        self.record("Quran Studio · versbereik onderbroken. Controleer de speaker.")
                        await self.finish_audio(entity, restore=False)
                    continue
                if "wake" not in session:
                    continue
                try:
                    await self.advance_wake(entity,session,time.monotonic()-session["wake_start"])
                except Exception:
                    self.record("Wekker onderbroken. Controleer de speaker.")
                    await self.finish_audio(entity,restore=False)

    async def reap_audio(self):
        for target,session in list(getattr(self,"temporary_audio",{}).items()):
            if "wake" in session or "schedule" in session:
                continue
            if session.get("route")=="verse_alarm" and getattr(self,"verse_wake",None):
                continue
            state=self.hass.states.get(target)
            request=session["request"]
            if request.group_state(state,self.hass.states) is not None:
                session["confirmed"]=True
                continue
            # Slow players can take several seconds to start. Do not raise the
            # volume under an unrelated stream or a still playing group member.
            members=speaker_group(self.hass.states,target)[0]
            busy=any((item:=self.hass.states.get(entity)) and item.state in ACTIVE for entity in members)
            if session["confirmed"] or time.monotonic()-request.started>30:
                await self.finish_audio(target,restore=not busy and online(state))

    async def play_audio(self, plan, url, media_type, route, user):
        states=self.hass.states
        groups={target:speaker_group(states,target)[0] for target in plan.targets}
        # A silent standalone target must not interrupt existing media. In a
        # mixed group keep the individual 0% level and start the coordinator once.
        targets=[]
        for target,members in groups.items():
            levels=[value for entity,value in plan.volumes.items() if entity in members]
            if not levels or any(levels): targets.append(target)
        if not targets:
            self.record("Geen geluid afgespeeld · volume staat op 0%")
            return
        context=Context()
        requests={target:Playback(url,states.get(target),context.id,states) for target in targets}
        temporary=getattr(self,"temporary_audio",{})
        self.temporary_audio=temporary
        restore={}
        selected=set().union(*(groups[t] for t in targets))
        for entity,level in plan.volumes.items():
            if entity not in selected: continue
            state=states.get(entity)
            before=state.attributes.get("volume_level") if online(state) else None
            if type(before) in (float,int) and 0<=before<=1:
                for old in temporary.values():
                    prior=old["levels"].get(entity)
                    if prior and abs(prior[1]-before)<.005: before=prior[0]
                restore[entity]=(before,level/100)
        changed={}
        try:
            for entity,level in plan.volumes.items():
                if entity not in selected: continue
                await self.hass.services.async_call("media_player","volume_set",
                    {"entity_id":entity,"volume_level":level/100},blocking=True)
                if entity in restore: changed[entity]=restore[entity]
            await self.hass.services.async_call("media_player","play_media",
                {"entity_id":targets,"media_content_id":url,"media_content_type":media_type},
                blocking=True,context=context)
        except Exception:
            # Partial group failures may already have started one of the outputs.
            await self.restore_levels({k:v for k,v in changed.items()
                if (state:=states.get(k)) and state.state not in ACTIVE})
            raise
        for key,players in self.audio_sessions.items():
            for old in list(players):
                if self.friday.overlap([old],targets):
                    players.pop(old,None)
                    temporary.pop(old,None)
        if route=="quran": self.quran_requests=requests
        for target in targets:
            self.audio_sessions.setdefault(route,{})[target]=(url,context.id,user)
            if route!="quran":
                temporary[target]={"route":route,"request":requests[target],
                    "confirmed":bool(requests[target].group_state(states.get(target),states)),
                    "levels":{k:v for k,v in restore.items() if k in groups[target]}}
        self.record(f"{route}: afspeelopdracht verzonden naar {len(targets)} uitvoer(en)")

    async def stop_audio(self,route, user=None):
        session = self.audio_sessions.get(route, {})
        targets = []
        eligible = {target: row for target, row in session.items() if row[2] is None or row[2] == user}
        for entity, (url, context_id, _) in eligible.items():
            state = self.hass.states.get(entity)
            temporary=getattr(self,"temporary_audio",{}).get(entity)
            if temporary and temporary["request"].group_state(state,self.hass.states) is not None:
                targets.append(entity)
                continue
            if not state or state.state not in ("playing", "paused", "buffering"):
                continue
            current = state.attributes.get("media_content_id")
            if current == url or (not current and owned(state, context_id)):
                targets.append(entity)
        if targets:
            await self.hass.services.async_call("media_player", "media_stop", {"entity_id":targets}, blocking=True)
        for entity in eligible:
            if entity in targets: await self.finish_audio(entity)
            if entity not in getattr(self,"temporary_audio",{}): session.pop(entity,None)
        await self.reap_audio()

    async def output(self,kind,preview_index=None,*,catalog_id=None,selected_url=None,alarm=None, user=None,test_speaker=None,test_route="adhan",quran_speaker=None):
        if self.closed: raise ValueError("NoorHub is gestopt")
        required={"adhan":1,"fajr":1,"adhan_catalog":1,"quran":3,"fast_wake":15,"suhoor":2,"tahajjud":10}.get(kind)
        if required is not None and not self.active(required): raise ValueError("Module is niet actief of abonnement verlopen")
        if kind not in ("test","adhan","fajr","adhan_catalog","quran","fast_wake","suhoor","tahajjud"): raise ValueError("Onbekende audioactie")
        s=self.effective_settings()
        if test_speaker is not None and (kind!="test" or test_route not in ROUTE_MODULES or not self.active(ROUTE_MODULES[test_route]) or not isinstance(test_speaker,str)):
            raise ValueError("Ongeldige speakerkeuze")
        if kind=="quran":
            if not valid_recitation(selected_url) and selected_url not in {r["url"] for r in QURAN_RECORDINGS}: raise ValueError("Onbekende recitatiebron")
            url=selected_url
        elif catalog_id is not None:
            if kind != "adhan_catalog": raise ValueError("Onbekend adhantype")
            url=catalog_adhan(catalog_id)["url"]
        elif kind == "adhan_catalog":
            raise ValueError("Onbekende adhan")
        elif preview_index is not None:
            if kind not in ("adhan","fajr") or type(preview_index) is not int or not 0<=preview_index<len(s[kind+"_favorites"]):
                raise ValueError("Onbekende adhanfavoriet")
            url=s[kind+"_favorites"][preview_index]["url"]
        elif kind in ("adhan","fajr"):
            url=selected_url if selected_url is not None else choose_adhan(s,kind)
        else:
            url=(alarm or {}).get("fast_alarm_url") or {"fast_wake":s["fast_alarm_url"],"suhoor":s["suhoor_url"],"tahajjud":s["tahajjud_url"]}.get(kind,"")
        if kind in ("adhan","fajr"):
            validate_adhan_source(kind,url)
            if not url: raise ValueError("Geen bron voor dit adhantype ingesteld")
        route="adhan" if kind in ("adhan","fajr","adhan_catalog") else "quran" if kind=="quran" else None
        if kind in ("suhoor","tahajjud","fast_wake"):
            key="fast_alarm" if kind=="fast_wake" else kind
            plan=self.audio_plan(key,alarm=alarm)
            if not url: url="alarm:01"
            if url.startswith("alarm:"):
                url=get_url(self.hass,prefer_external=False).rstrip("/")+f"/noorhub-ui-{VERSION}/alarms/{url[6:]}.mp3"
        elif quran_speaker is not None:
            if quran_speaker not in self.verse_speakers(): raise ValueError("Onbekende speaker")
            plan=plan_audio(self.hass.states,[quran_speaker],{},s["audio_volume"])
            plan.volumes.clear()
        else:
            plan=self.audio_plan(test_route,test_speaker=test_speaker,alarm=alarm) if test_speaker is not None else self.audio_plan(route)
        targets=plan.targets
        if not targets: raise ValueError("Geen bereikbare speakers gekozen")
        if kind=="test":
            url=get_url(self.hass,prefer_external=False).rstrip("/")+"/noorhub-static/test.wav"
        if kind in ("adhan", "fajr", "suhoor", "tahajjud","fast_wake") and self.friday.session:
            shared = [target for target in self.friday.session if self.friday.overlap([target],targets)]
            if shared:
                await self.friday.finish(stop=True, message="Adhan of wekroep heeft voorrang", targets=shared)
        media_type="audio/wav" if kind=="test" or url.endswith(".wav") or voice.managed_name(url) else "audio/mpeg"
        await self.play_audio(plan,url,media_type,test_route if kind=="test" else route or kind,user)
        if kind in ("suhoor","tahajjud","fast_wake"):
            program=(alarm or s).get(key+"_program")
            if program:
                for target in targets:
                    session=self.temporary_audio.get(target)
                    if session and session["route"]==kind:
                        session.update(wake=program,wake_start=time.monotonic(),wake_source=(url,media_type,user),
                                       wake_levels={k:round(v[1]*100) for k,v in session["levels"].items()})

    def verse_speakers(self):
        return visible_targets(self.settings,[row["id"] for row in self.catalog()["speakers"]])

    async def play_hifz_verse(self, value, user):
        """One explicit verse. Never infer completion or repeat on a remote player."""
        if self.closed or not self.active(12):
            raise ValueError("Module is uitgeschakeld")
        if (not isinstance(value, dict) or set(value) != {"speaker", "verse", "reciter"}
                or value["reciter"] not in HIFZ_RECITERS or not valid_verse(value["verse"])):
            raise ValueError("Ongeldig vers of reciteur")
        await self.play_single_recording(value["speaker"], verse_schedule.recording(value), "hifz", user)

    async def play_single_recording(self, entity, url, route, user):
        """One verified recording, retaining volume and respecting group ownership."""
        states = self.hass.states
        if not isinstance(entity, str) or entity not in self.verse_speakers() or not online(states.get(entity)):
            raise ValueError("Speaker niet beschikbaar")
        plan = plan_audio(states, [entity], {}, self.settings["audio_volume"])
        plan.volumes.clear()
        if not plan.targets:
            raise ValueError("Speaker niet beschikbaar")
        await self.reap_audio()
        # A prayer, alarm, other profile or manual stream keeps priority, including
        # on a group member or while a previous command is still starting.
        reserved = [*getattr(self, "temporary_audio", {}), *(self.friday.session or {})]
        members = set().union(*(speaker_group(states, target)[0] for target in plan.targets))
        if (self.friday.overlap(plan.targets, reserved)
                or any((item := states.get(member)) and item.state in ACTIVE for member in members)
                or (route != "verse_schedule" and
                    any(row[2] == user for row in self.audio_sessions.get(route, {}).values()))):
            raise ValueError("Speaker is bezet")
        await self.play_audio(plan, url, "audio/mpeg", route, user)
        return plan.targets[0]

    def weekly_schedules(self):
        """The active setup lives in settings. Its saved copy may be out of date."""
        selected = getattr(self, "house_profile", None)
        if self.active(3):
            yield selected, self.settings.get("verse_schedule", [])
        if not selected or 3 not in self.license_info()["allowed_modules"]:
            return
        for account, family in self.families.items():
            for member, setup in family.get("setups", {}).items():
                if member != household.BASE and member not in family.get("members", {}):
                    continue
                owner = household.identity(account, member, self.families)
                if owner != selected and 3 in setup.get("modules", []):
                    yield owner, setup.get("verse_schedule", [])

    async def edit_verse_schedule(self, change, user=None):
        async with self.lock:
            if not self.active(3): raise ValueError("Quran Studio is uitgeschakeld.")
            selected = getattr(self, "house_profile", None)
            if selected and user != selected:
                raise ValueError("Kies eerst je profiel in de zijbalk")
            rules = verse_schedule.edit_rule(self.settings["verse_schedule"], change, self.verse_speakers())
            after = change["after"]
            if after and after["enabled"]:
                for owner, others in self.weekly_schedules():
                    for other in others:
                        if owner == selected and other["id"] == after["id"]:
                            continue
                        if (other["enabled"] and other["time"] == after["time"]
                                and set(other["days"]).intersection(after["days"])
                                and self.friday.overlap([after["speaker"]], [other["speaker"]])):
                            raise ValueError("Deze speaker is al ingepland op dit tijdstip.")
            settings = {**self.settings, "verse_schedule": rules}
            families = self.families
            if user and not selected:
                # Bind the first edit on a single-owner installation to its HA account.
                families = {**families, user: families.get(user, {})}
                self.house_profile = user
            try:
                await self.save(settings=settings, families=families)
            except BaseException:
                self.house_profile = selected
                raise
            self.settings, self.families = settings, families

    async def send_scheduled_recording(self, owner, row, current):
        """Use the selected coordinator once, without changing its volume."""
        entity = row["speaker"]
        chapter = row["verse"].split(":")[0]
        url = verse_schedule.recording({**row, "verse": f"{chapter}:{current}"})
        await self.play_single_recording(entity, url, "verse_schedule", owner)
        if current < row.get("end_verse", current):
            session = self.temporary_audio[entity]
            session["schedule"] = (owner, row, current + 1)
            state = session["request"].group_state(self.hass.states.get(entity), self.hass.states)
            session["playing"] = state is not None and state.state == "playing"

    async def advance_scheduled_verse(self, entity, session):
        """Continue only after our own verse played and the speaker returned to idle."""
        owner, row, following = session["schedule"]
        states = self.hass.states
        state = states.get(entity)
        if (self.closed or not any(user == owner and row in rows for user, rows in self.weekly_schedules())
                or not online(state) or self.friday.overlap([entity], self.friday.session or {})):
            await self.finish_audio(entity, restore=False)
            return
        request = session["request"]
        active = request.group_state(state, states)
        if active is not None:
            session["confirmed"] = True
            if active.state != "buffering":
                session["playing"] = active.state == "playing"
            return
        if not session["confirmed"] and not request.ended and time.monotonic() - request.started < 30:
            return
        await self.finish_audio(entity, restore=False)
        if (not session["playing"] or state.state != "idle" or
                getattr(getattr(state, "context", None), "user_id", None)):
            return
        for member in speaker_group(states, entity)[0]:
            other = states.get(member)
            if not online(other):
                return
        await self.send_scheduled_recording(owner, row, following)

    async def play_scheduled_verses(self, now, reserved):
        await verse_alarm.start_due(self,now,reserved)
        busy=[*reserved,*(self.friday.session or {})]
        if getattr(self,"verse_wake",None):
            busy.append(self.verse_wake["entity"])
        due = ((owner, key, row) for owner, rules in self.weekly_schedules()
               for key, row in verse_schedule.due_rules(rules, now, self.ledger, owner))
        for owner, key, row in due:
            self.ledger={k:v for k,v in self.ledger.items() if v>now.timestamp()-7*86400}
            self.ledger[key]=now.timestamp()
            try: await self.save()
            except Exception:
                self.ledger.pop(key,None)
                raise
            entity=row["speaker"]
            try:
                if self.friday.overlap([entity],busy):
                    raise ValueError("een andere geplande recitatie of gebedsoproep heeft voorrang")
                await self.send_scheduled_recording(owner, row, int(row["verse"].split(":")[1]))
                busy.append(entity)
                self.record(f"Quran Studio {verse_schedule.reference(row)} verzonden naar {entity}")
            except Exception as exc:
                self.record(f"Quran Studio {row['verse']} overgeslagen: {exc}")

    async def tick(self,*_):
        await self.tick_at(dt_util.now())

    async def tick_at(self, now):
        if self.closed or self.lock.locked(): return
        async with self.lock:
            effective=self.settings_for_storage()
            if effective!=self.settings:
                self.settings=effective
                await self.save()
            await self.reap_audio()
            await self.enforce_focus(periodic=True)
            await self.atmosphere.restore(now, cancel=not self.active(11))
            if not self.fresh():
                await self.friday.tick(now, [])
                await self.play_scheduled_verses(now, [])
                return
            if now.timestamp()-self.started.timestamp()<20:
                # The Friday clock has its own startup boundary. Preserve priority in this window.
                reserved = self.audio_plan("adhan").targets if self.settings["adhan_enabled"] and any(
                    e["name"] in PRAYERS and abs(now.timestamp()-dt_util.parse_datetime(e["start"]).timestamp()) < 60 for e in self.events) else []
                await self.friday.tick(now, reserved)
                await self.play_scheduled_verses(now, reserved)
                return
            settings=self.effective_settings()
            dated, eligible=self.calendar_policy(now,None)
            jobs=alarm_jobs(self.events,now,settings,eligible,lambda day:self.fasting_day(day,dated))
            if self.active(15):
                for account,family in getattr(self,"families",{}).items():
                    for member,prefs in family.get("preferences",{}).items():
                        selected=getattr(self,"house_profile",None)
                        if (selected and household.selected_member(account,selected)!=member) or (not selected and member!="self"):
                            continue
                        alarm=prefs.get("alarm",{})
                        dates=alarm.get("fast_alarm_dates",[])
                        if not dates or not alarm.get("fast_alarm_speakers"): continue
                        config={**settings,**household.ALARM_DEFAULTS,**alarm,"modules":[15],"fast_alarm_enabled":True}
                        for job in alarm_jobs(self.events,now,config,False,lambda day:self.fasting_day(day,dated,dates)):
                            jobs.append({**job,"key":job["key"]+":"+account+":"+member,"alarm":config,
                                         "user":household.identity(account,member,self.families)})
            if not self.settings.get("multiroom",{}).get("adhan"):
                jobs=[job for job in jobs if job["kind"]!="adhan"]
            since=getattr(self,"_prayers_since",0)
            jobs=[job for job in jobs if job["at"]>=since]
            jobs.sort(key=lambda job:job["priority"])
            personal_targets=set()
            claimed_priority=min((job["priority"] for job in jobs if job["kind"]!="scene" and already_scheduled(job,self.ledger)),default=100)
            for job in jobs:
                if already_scheduled(job,self.ledger): continue
                if self.closed: break
                self.ledger={k:v for k,v in self.ledger.items() if v>now.timestamp()-7*86400}
                self.ledger[job["key"]]=now.timestamp()
                # Persist selection AND execution ledger before sending any command.
                # On failure, do not automatically replay the event.
                selected_url=None
                selection_error=None
                kind="fajr" if job["kind"]=="adhan" and job["name"]=="fajr" else job["kind"]
                if job["kind"]=="adhan" and job["priority"] < claimed_priority:
                    try:
                        selected_url,self.adhan_choices=select_adhan_for_event(self.effective_settings(),kind,job["key"],self.adhan_choices,now.timestamp())
                    except ValueError as exc:
                        selection_error=exc
                await self.save()
                try:
                    if selection_error: raise selection_error
                    if job["kind"]=="scene":
                        if self.settings["scene_enabled"]: await self.activate_scene(job["name"])
                    elif "alarm" in job and claimed_priority>=job["priority"]:
                        config=job["alarm"]
                        targets=[t for t in config["fast_alarm_speakers"] if not self.friday.overlap([t],personal_targets)]
                        if targets:
                            await self.output("fast_wake",alarm={**config,"fast_alarm_speakers":targets},user=job["user"])
                            personal_targets.update(targets)
                    elif job["priority"] < claimed_priority:
                        claimed_priority=job["priority"]
                        await self.output(kind,selected_url=selected_url)
                    else: self.record(f"{job['kind']} overgeslagen wegens gelijktijdige audioprioriteit")
                except Exception as exc: self.record(f"{job['kind']} mislukt: {exc}")

            reserved = self.audio_plan("adhan").targets if any(j["kind"]=="adhan" for j in jobs) else []
            for job in jobs:
                kind=job["kind"]
                if kind in ("tahajjud","suhoor"):
                    reserved.extend(visible_targets(settings,settings[kind+"_speakers"]))
                elif kind=="fast_wake" and "alarm" not in job:
                    reserved.extend(settings["fast_alarm_speakers"] or [settings["fast_alarm_speaker"]])
            await self.friday.tick(now, [*reserved,*personal_targets])
            await self.play_scheduled_verses(now, [*reserved,*personal_targets])

    async def personal_action(self, user_id, action, value, *, owner=False):
        if not user_id:
            raise ValueError("Een eigen account is vereist")
        async with self.lock:
            day = dt_util.now().date()
            current = self.profiles.get(user_id, {})
            if action == "erase_profile":
                if value is not True:
                    raise ValueError("Bevestiging nodig")
                maps = {"guide_positions":self.guide_positions,"profiles": self.profiles,
                        "source_marks": self.source_marks, "sessions": self.sessions, "news_seen": self.news_seen,
                        "sierah_bookmarks": self.sierah_bookmarks, "sierah_marks": self.sierah_marks}
                cleared = {name: {uid: row for uid, row in rows.items() if uid != user_id}
                           for name, rows in maps.items()}
                account,_,member=user_id.partition("/")
                member=member or household.BASE
                families=copy.deepcopy(getattr(self,"families",{}))
                family=families.get(account,{})
                family.get("scores",{}).pop(member,None)
                family.get("automatic_scores",{}).pop(member,None)
                family.get("quiz_totals",{}).pop(member,None)
                family.get("quiz_days",{}).pop(member,None)
                for bucket in family.get("quiz_periods", {}).values():
                    bucket.get("totals", {}).pop(member, None)
                family.get("preferences",{}).pop(member,None)
                family.get("avatars",{}).pop(member,None)
                family.get("setups",{}).pop(member,None)
                if getattr(self,"house_profile",None) in (None,user_id):
                    cleared.setdefault("settings",copy.deepcopy(self.settings))["verse_schedule"]=[]
                recordings=dict(getattr(self,"wake_recordings",{}))
                old_voices=[recordings.pop(key,None) for key in (user_id,"suhoor:"+user_id,"tahajjud:"+user_id,"verse_alarm:"+user_id)]
                for kind in ("suhoor", "tahajjud"):
                    if member!="self" and getattr(self,"house_profile",None)==user_id:
                        cleared.setdefault("settings",copy.deepcopy(self.settings)).update({kind+"_url":"alarm:01",kind+"_enabled":False})
                await self.save(**cleared,families=families,wake_recordings=recordings)
                self.families,self.wake_recordings=families,recordings
                for old_voice in old_voices:
                    if old_voice and old_voice not in recordings.values():
                        await self.hass.async_add_executor_job(voice.remove_recording,self.hass.config.media_dirs,old_voice)
                for name, rows in cleared.items():
                    setattr(self, name, rows)
                return
            if action == "claim_legacy":
                if not owner or value is not True or not has_progress(self.personal, day) or has_progress(current, day):
                    raise ValueError("Overname niet beschikbaar")
                progress = profile_data(self.personal, day)
                progress.update({key: current.get(key, False) for key in ("beginner", "phonetic")})
                progress["tafsir_source"] = current.get("tafsir_source", "auto")
                progress["ayah_reciter"] = current.get("ayah_reciter", DEFAULT_AYAH_RECITER)
                await self.save(personal=new_progress(), profiles={**self.profiles, user_id: progress})
                return
            progress = changed_progress(current, action, value, day, self.effective_settings()["modules"])
            if action=="dhikr" and value==1 and progress["dhikr"]>=progress["dhikr_goal"]:
                account,_,member=user_id.partition("/")
                member=member or household.BASE
                families=copy.deepcopy(getattr(self,"families",{}))
                prefs=families.setdefault(account,{}).setdefault("preferences",{}).setdefault(member,{})
                order=("tasbih","tahmid","takbir","tahlil")
                prefs["dhikr"]=order[(order.index(prefs.get("dhikr","tasbih"))+1)%len(order)]
                progress["dhikr"]=0
                await self.save(profiles={**self.profiles,user_id:progress},families=families)
                self.families=families
                return
            await self.save(profiles={**self.profiles, user_id: progress})

    async def update_action(self, action, value=None):
        if action != "status":
            raise ValueError("Use Home Assistant Marketplace to update NoorHub.")
        return {"running_version": VERSION, "status": "marketplace"}

    async def refresh_system(self,*_):
        if not self.closed:
            async with self.lock:
                today = dt_util.now().date()
                remaining = [day for day in self.settings["fast_alarm_dates"] if day >= today.isoformat()]
                if remaining != self.settings["fast_alarm_dates"]:
                    old = self.settings
                    self.settings={**old,"fast_alarm_dates":remaining,"fast_alarm_enabled":old["fast_alarm_enabled"] and bool(remaining)}
                    try: await self.save()
                    except Exception:
                        self.settings=old
                        raise
                legacy = retained_salah(self.personal.get("salah"), today)
                profiles = self.profiles.copy()
                for user, data in self.profiles.items():
                    retained = {k: retained_salah(data.get(k), today) for k in ("salah", "exempt")}
                    if "salah_periods" in data:
                        retained["salah_periods"] = retained_periods(data["salah_periods"], today)
                    if "period_exceptions" in data:
                        retained["period_exceptions"] = retained_salah(data["period_exceptions"], today)
                    if any(data.get(k, {}) != v for k, v in retained.items()):
                        profiles[user] = {**data, **retained}
                if legacy != self.personal.get("salah") or profiles != self.profiles:
                    await self.save(personal={**self.personal, "salah": legacy}, profiles=profiles)
            self.system=await self.hass.async_add_executor_job(collect_system,self.hass.config.config_dir)

    def snapshot(self):
        now=dt_util.now()
        catalog=self.catalog()
        dated, eligible=self.calendar_policy(now,None)
        local_hijri, local_source=dated(now.date())
        suhoor=self.suhoor_wake(now,eligible)
        # The settings preview also shows the proposed time for a disabled alarm.
        proposal = self.settings.get("tahajjud_program")
        window = next_tahajjud_window(self.events, now, self.settings["tahajjud_offset"],
                                        {**proposal, "enabled": True} if proposal else None) if self.fresh() else None
        night = {key: at.astimezone(now.tzinfo).isoformat() for key, at in window.items()} if window else None
        fast_wake = None
        if self.fresh() and self.active(15) and self.settings["fast_alarm_enabled"]:
            fast_wake = self.fasting_wake(now, dated, self.settings)
        return {"adhan_entities":adhan_entities(catalog["speakers"],self.settings),"tv_results":dict(self.tv_results), "wall_modules":WALL_MODULES, "suhoor_voice":self.suhoor_voice, "quran_state":self.quran_state(),"quran_players":list(self.audio_sessions.get("quran",[])),"kahf_recordings":list(KAHF_TRACKS.values()), "fast_playing":False,"fast_wake":fast_wake.isoformat() if fast_wake else None, "scene_result":self.atmosphere.status,"friday":self.friday.describe(now),"verse_reciters":verse_schedule.RECITERS,"hifz_reciters":HIFZ_VOICES,"verse_counts":VERSE_COUNTS,"quran_recordings":QURAN_RECORDINGS,"dua_pack":self.dua_pack,"tahajjud_window":night,"tahajjud_wake":night["wake"] if night else None,"settings":self.effective_settings(),"license":self.license_info(),"catalog":catalog,"adhan_catalog":copy.deepcopy(ADHAN_CATALOG),"modules":MODULES,"events":self.events if self.fresh() else [],"hijri":local_hijri or {},
                "local_hijri":{"date":now.date().isoformat(),"value":local_hijri,"source":local_source},
                "ramadan":eligible(now.date()),"suhoor_wake":suhoor.isoformat() if suhoor else None,
                "focus":self.focus(now),"fresh":self.fresh(),"error":self.error,"updated":self.updated.isoformat() if self.updated else None,"now":now.isoformat(),"timezone":self.hass.config.time_zone,"log":list(self.log),"version":VERSION,"system":copy.deepcopy(self.system)}
