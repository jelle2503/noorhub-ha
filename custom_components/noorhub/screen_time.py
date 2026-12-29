"""One household TV, local daily quotas, and short-lived permission to start watching."""
import asyncio
from datetime import datetime, time, timedelta
import hmac
import re
import secrets
from time import monotonic

from homeassistant.core import callback
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from . import profile_access
from .engine import ACTIVE_TV

INVALID = "Geen toegang met deze code"
MISSING = "Kies een beschikbare televisie in Home Assistant"


RESET_HOUR = 6
SIGNAL_GRACE_SECONDS = 15
MOVIE_MINUTES = (60, 120, 180, 0)  # 0 = until the next reset


def quota_day(now):
    """Use the date on which the current local viewing day began."""
    return now.date() - timedelta(days=int(now.hour < RESET_HOUR))


def reset_at(now, day=None):
    """Local 06:00, even on a 23- or 25-hour day."""
    return datetime.combine((day or quota_day(now)) + timedelta(days=1), time(RESET_HOUR), now.tzinfo)


class ScreenTime:
    """Keep the TV lock independent of the dashboard selected on other screens."""

    def __init__(self, runtime, entry_id):
        self.rt = runtime
        self.store = Store(runtime.hass, 1, f"noorhub.screen_time.{entry_id}")
        self.data = {"reset_hour": RESET_HOUR, "enabled": False, "entity": "", "account": "", "people": {}}
        self.member = self.since = self.until = self.day = None
        self.signal_deadline = None
        self.movie_until = None
        self.unwatch = self.timer = None
        self.failures = self.retry = 0
        self.problem = False

    @property
    def enabled(self):
        return self.data["enabled"] and 28 in self.rt.license_info()["allowed_modules"]

    async def rename(self, old, new):
        if self.data["entity"] != old:
            return
        self.charge(dt_util.now())
        self.lock()
        data = {**self.data, "entity":new or "", "enabled":bool(new and self.data["enabled"])}
        await self.store.async_save(data)
        self.data = data
        self.watch()
        self.notify()

    def devices(self, rows=None):
        menu = self.rt.settings.get("tv_menu")
        return [r for r in (self.rt.catalog()["tvs"] if rows is None else rows) if r.get("is_tv") and (menu is None or r["id"] in menu)]

    def state(self):
        return self.rt.hass.states.get(self.data["entity"]) if self.data["entity"] else None

    def blocked(self):
        return self.data["entity"] in self.rt.settings.get("tvs", ()) and self.rt.focus()

    async def start(self):
        saved = await self.store.async_load()
        if isinstance(saved, dict) and {"enabled", "entity", "account", "people"} <= saved.keys():
            self.data = saved
            if saved.get("reset_hour") != RESET_HOUR:
                # The old midnight counter may already include viewing after midnight.
                now = dt_util.now()
                for person in saved["people"].values():
                    if person.get("day") == now.date().isoformat():
                        person["day"] = quota_day(now).isoformat()
                saved["reset_hour"] = RESET_HOUR
                await self.store.async_save(saved)
        self.watch()
        # A previous unlock is never restored, including after a crash.
        await self.tick(dt_util.now())

    def watch(self):
        if self.unwatch:
            self.unwatch()
            self.unwatch = None
        if not self.data["enabled"] or not self.data["entity"]:
            return

        @callback
        def changed(event):
            old, new = event.data.get("old_state"), event.data.get("new_state")
            if old and new and old.state == new.state:
                return
            # A transition can already be stale when the runtime lock becomes available.
            # Only an explicit lock command or shutdown may force a newer session to end.
            self.rt.hass.async_create_task(self.check())
        self.unwatch = async_track_state_change_event(self.rt.hass, [self.data["entity"]], changed)

    async def check(self):
        async with self.rt.lock:
            if not self.rt.closed:
                await self.tick(dt_util.now())

    def lock(self):
        self.movie_until = None
        self.signal_deadline = None
        self.member = self.since = self.until = self.day = None
        if self.timer:
            self.timer.cancel()
            self.timer = None

    async def close(self):
        if self.unwatch:
            self.unwatch()
            self.unwatch = None
        if self.member or self.movie_until:
            await self.tick(dt_util.now(), force=True)
        self.lock()

    @staticmethod
    def allowance(person, day):
        extra = person.get("extra", 0) if person.get("extra_day") == day.isoformat() else 0
        return (person.get("minutes", 0) + extra) * 60

    def extra_status(self, member, now):
        """Only for the current household and viewing day."""
        family = self.rt.families.get(self.data["account"], {})
        person = self.data["people"].get(member)
        if (not self.enabled or not person or not person["minutes"]
                or member != "self" and member not in family.get("members", {})):
            return None
        if person.get("extra_day") != quota_day(now).isoformat():
            return "ask"
        if person.get("extra_declined"):
            return "denied"
        return "granted" if person.get("extra") else "waiting"

    async def request_extra(self, connection, member, code):
        """A personal pairing identifies its own profile. Shared screens require its PIN."""
        from .connect import shared_device
        from .household import identity
        async with self.rt.lock:
            account = profile_access.account_for(self.rt, connection, member)
            if (self.rt.closed or account != self.data["account"]
                    or not self.rt.active(28, identity(account, member, self.rt.families))):
                raise ValueError(INVALID)
            channel = getattr(connection, "channel", None)
            if channel:
                device = channel.manager.push.check(connection)
                if account != device["account"] or member != device["profile"]:
                    raise ValueError(INVALID)
            if not channel or shared_device(device):
                if not isinstance(code, str) or not re.fullmatch(r"[0-9]{4,12}", code):
                    raise ValueError(INVALID)
                if self.retry > monotonic():
                    raise ValueError("Wacht even voor je opnieuw probeert")
                if not await self.viewer(code, (account, member)):
                    self.failures = min(9, self.failures + 1)
                    self.retry = monotonic() + min(300, 2**self.failures)
                    raise ValueError(INVALID)
                self.failures = self.retry = 0
                if channel:
                    channel.manager.push.check(connection)
            await self.extra(member, dt_util.now())

    async def extra(self, requester, now, approve=False, *, decline=False):
        """One request per viewing day. Caller verifies profile and admin PIN under rt.lock."""
        expected = "waiting" if approve or decline else "ask"
        if approve and decline or self.extra_status(requester, now) != expected:
            raise ValueError
        person = self.data["people"][requester]
        updated = {**person, "extra_day":quota_day(now).isoformat(),
                   "extra":15 if approve else 0, "extra_declined":decline}
        data = {**self.data, "people":{**self.data["people"], requester:updated}}
        await self.store.async_save(data)
        self.data = data
        push = getattr(getattr(self.rt, "connect", None), "push", None)
        if push:
            push.changed.set()
        self.notify()

    def charge(self, now):
        if self.since is None or self.member is None:
            return False
        person = self.data["people"][self.member]
        end = min(now.timestamp(), reset_at(now, self.day).timestamp())
        if self.signal_deadline is not None:
            end = min(end, self.signal_deadline)
        elapsed = max(0, end - self.since)
        if elapsed:
            person["used"] = min(self.allowance(person, self.day), person["used"] + elapsed)
            self.since = end
        return bool(elapsed)

    def remaining(self, member, now):
        person = self.data["people"].get(member, {})
        used = person.get("used", 0) if person.get("day") == quota_day(now).isoformat() else 0
        if self.member == member and self.since is not None and self.day == quota_day(now):
            used += max(0, now.timestamp() - self.since)
        return max(0, self.allowance(person, quota_day(now)) - used)

    def view(self, now, account=None, member=None, admin=False, devices=None):
        # An unscoped view gets no profile directory, limits, PINs or entity IDs.
        state = self.state()
        movie = bool(self.movie_until and now.timestamp() < self.movie_until)
        active = self.enabled and (self.member is not None or movie) and self.day == quota_day(now)
        watching = active and self.since is not None
        data = {"enabled":self.enabled, "unlocked":active, "watching":watching,
                "available":bool(state and state.state not in ("unknown","unavailable")),
                "blocked":self.enabled and self.blocked(), "problem":self.problem}
        data["movie"] = active and movie
        if active:
            data["seconds"] = round(self.movie_until - now.timestamp() if movie else self.remaining(self.member, now))
        if account is None:
            return data
        data["reset_at"] = reset_at(now).isoformat()
        candidates = self.devices() if devices is None else devices
        data["visible"] = bool(candidates) or (self.enabled and admin)
        if account == self.data["account"]:
            data["mine"] = round(self.remaining(member, now))
            status = self.extra_status(member, now)
            if status:
                data["extra_status"] = status
            approver = self.data.get("movie_admin", "self")
            family = self.rt.families.get(account, {})
            data["movie_ready"] = bool(profile_access.admin_pin(family, approver))
            if admin:
                data["movie_admin"] = approver
            elif self.enabled:
                # All members of this household see the same rings, never code status or devices.
                data["balances"] = {
                    key: {"minutes": row["minutes"], "remaining": round(self.remaining(key, now)),
                          "counting": bool(watching and not movie and self.member == key)}
                    for key, row in self.data["people"].items()
                    if row["minutes"] and (key == "self" or key in family.get("members", {}))
                }
        if admin:
            enrolled = self.rt.families.get(account, {}).get("private_pins", {})
            data["personal"] = [k for k in enrolled if k == "self" or k in self.rt.families[account].get("members", {})]
            data["can_movie"] = account == self.data["account"]
            data["devices"] = [{"id":r["id"], "name":r["name"]} for r in candidates]
            data["entity"] = self.data["entity"]
            data["limits"] = {key:{"minutes":row["minutes"], "has_code":bool(profile_access.profile_pin(family, key) or row.get("hash")),
                                   "remaining":round(self.remaining(key, now)),
                                   "counting":bool(watching and not movie and self.member == key)}
                              for key,row in self.data["people"].items()} if account == self.data["account"] else {}
        return data

    async def configure(self, connection, value):
        async with self.rt.lock:
            account = connection.user.id
            if not profile_access.allowed(self.rt, connection) or (self.data["account"] not in ("",account) and not connection.user.is_owner):
                raise ValueError(profile_access.LOCKED)
            if (not isinstance(value, dict) or set(value) - {"movie_admin"} != {"entity","enabled","limits"}
                    or type(value["enabled"]) is not bool or not isinstance(value["entity"],str)
                    or not isinstance(value["limits"],dict)):
                raise ValueError("Ongeldige schermtijd")
            tv = value["entity"]
            if value["enabled"] and (tv not in {r["id"] for r in self.devices()}
                                    or 28 not in self.rt.license_info()["allowed_modules"]):
                raise ValueError(MISSING)
            if not value["enabled"] and tv != self.data["entity"] and tv not in {r["id"] for r in self.devices()}:
                tv = ""
            family = self.rt.families.get(account,{})
            current = self.data.get("movie_admin", "self") if account == self.data["account"] else "self"
            approver = value.get("movie_admin", current)
            if not isinstance(approver, str) or (approver != "self" and not profile_access.admin_pin(family, approver)):
                raise ValueError("Kies een beheerder met een eigen pincode")
            members = {"self", *family.get("members",{})}
            if set(value["limits"]) != members:
                raise ValueError("Controleer de gezinsprofielen")
            now=dt_util.now()
            self.charge(now)
            salt = self.data.get("salt") or secrets.token_hex(16)
            people = {}
            codes = set()
            for key, entry in value["limits"].items():
                if not isinstance(entry,dict) or set(entry) not in ({"minutes"}, {"minutes","code"}):
                    raise ValueError("Ongeldige schermtijd")
                minutes, code = entry["minutes"], entry.get("code", "")
                if type(minutes) is not int or not 0 <= minutes <= 1440 or not isinstance(code,str):
                    raise ValueError("Kies 0 tot 1440 minuten per dag")
                old = self.data["people"].get(key,{}) if account == self.data["account"] else {}
                # Old clients may still send a separate TV code for unenrolled profiles.
                # A personal PIN always wins and is managed only by the profile itself.
                enrolled = key in family.get("private_pins", {})
                hashed = None if enrolled else old.get("hash")
                if code and enrolled:
                    raise ValueError("Wijzig je persoonlijke pincode bij Instellingen")
                if code:
                    if not re.fullmatch(r"[0-9]{4,8}",code):
                        raise ValueError("Gebruik 4 tot 8 cijfers voor de tv-code")
                    await profile_access.check_distinct_pin(self.rt, account, family, code, tv=True)
                    hashed = await asyncio.to_thread(profile_access.digest,code,salt)
                if hashed and hashed in codes:
                    raise ValueError("Geef ieder gezinslid met kijktijd een eigen tv-code")
                if hashed:
                    codes.add(hashed)
                people[key] = {**old, "minutes":minutes, "hash":hashed}
            if not profile_access.allowed(self.rt, connection):
                raise ValueError(profile_access.LOCKED)
            data = {"reset_hour":RESET_HOUR, "movie_admin":approver, "enabled":value["enabled"], "account":account, "entity":tv, "people":people, "salt":salt}
            await self.store.async_save(data)
            self.data = data
            self.lock()
            self.problem = False
            self.watch()
            await self.tick(dt_util.now())
            self.notify()

    def notify(self):
        self.rt.hass.bus.async_fire("noorhub_family_changed")

    def require_tv(self):
        if self.blocked():
            raise ValueError("Family Focus is actief")
        state = self.state()
        if (not state or state.state in ("unknown","unavailable")
                or self.data["entity"] not in {r["id"] for r in self.devices()}):
            raise ValueError(MISSING)

    async def movie(self, connection, value, *, member="self"):
        """Grant one movie, never a manager session, even on an already unlocked panel."""
        async with self.rt.lock:
            account = profile_access.account_for(self.rt, connection, member)
            if (account != self.data["account"] or not isinstance(value, dict)
                    or set(value) != {"minutes", "pin"}):
                raise ValueError(profile_access.LOCKED)
            if not self.enabled or self.rt.closed:
                raise ValueError("Schermtijd is niet ingeschakeld")
            minutes = value["minutes"]
            if type(minutes) is not int or minutes not in MOVIE_MINUTES:
                raise ValueError("Ongeldige schermtijd")
            family = self.rt.families.get(account, {})
            stored = profile_access.admin_pin(family, self.data.get("movie_admin", "self"))
            if not stored:
                raise ValueError("Kies een beheerder met een eigen pincode")
            await profile_access.verify_pin(self.rt, stored, value["pin"])
            # Existing installations may have reused an owner PIN as a TV code.
            await profile_access.check_tv_collision(self.rt, account, value["pin"])
            self.require_tv()
            now = dt_util.now()
            if self.movie_until and self.movie_until > now.timestamp():
                raise ValueError("Er loopt al een kijksessie")
            if self.charge(now):
                await self.store.async_save(self.data)
            self.lock()
            self.day = quota_day(now)
            self.movie_until = reset_at(now).timestamp()
            if minutes:
                self.movie_until = min(self.movie_until, now.timestamp() + minutes * 60)
            await self.tick(now)
            self.notify()

    async def retire_code(self, account, member):
        """Do not bring an old TV-only code back when profile data is cleared."""
        row = self.data["people"].get(member, {})
        if account == self.data["account"] and row.get("hash"):
            data = {**self.data, "people": {**self.data["people"], member: {**row, "hash": None}}}
            await self.store.async_save(data)
            self.data = data

    async def viewer(self, code, linked):
        """Resolve the TV viewer without opening a profile or granting private access."""
        family = self.rt.families.get(self.data["account"], {})
        enrolled = family.get("private_pins", {})
        legacy = None
        found = None
        for key, row in self.data["people"].items():
            if linked and key != linked[1]:
                continue
            if key != "self" and key not in family.get("members", {}):
                continue
            # Use exactly the credential checked by Privé, without opening a session.
            stored = profile_access.profile_pin(family, key)
            matched = await profile_access.matches_pin(stored, code)
            if not matched and key not in enrolled and row.get("hash") and len(code) <= 8:
                # A pre-upgrade TV-only code can never be used to open Privé.
                if legacy is None:
                    legacy = await asyncio.to_thread(profile_access.digest, code, self.data["salt"])
                matched = hmac.compare_digest(row["hash"], legacy)
            if matched:
                if found is not None:
                    return None  # Never charge an ambiguous pre-upgrade PIN.
                found = key
        return found

    async def command(self, action, code=None, *, linked=None, connection=None):
        async with self.rt.lock:
            if not self.enabled or self.rt.closed:
                raise ValueError("Schermtijd is niet ingeschakeld")
            now = dt_util.now()
            if linked and (linked[0] != self.data["account"] or
                           action == "lock" and self.member != linked[1]):
                raise ValueError(INVALID)
            if action == "lock":
                await self.tick(now, force=True)
                return self.view(now)
            # Trust never allows choosing another person's viewing allowance.
            viewer = None
            if isinstance(code, dict) and connection is not None:
                key = getattr(connection, "member", None)
                if (key in self.data["people"] and (not linked or linked[1] == key)
                        and profile_access.trusted_device(self.rt, connection, key, "personal", code, "screen")
                        and connection.account == self.data["account"]):
                    viewer = key
            if action != "unlock" or (not viewer and (not isinstance(code, str) or not re.fullmatch(r"[0-9]{4,12}",code))):
                raise ValueError(INVALID)
            if self.retry > monotonic():
                raise ValueError("Wacht even voor je opnieuw probeert")
            if self.member or self.movie_until:
                raise ValueError("Er loopt al een kijksessie")
            self.require_tv()
            member = viewer or await self.viewer(code, linked)
            if not member:
                self.failures = min(9,self.failures+1)
                self.retry = monotonic()+min(300,2**self.failures)
                raise ValueError(INVALID)
            self.failures = self.retry = 0
            now = dt_util.now()
            if self.remaining(member,now) <= 0:
                raise ValueError("De schermtijd voor vandaag is op")
            person = self.data["people"][member]
            day = quota_day(now)
            if person.get("day") != day.isoformat():
                person.update(day=day.isoformat(),used=0)
            self.member, self.day, self.until = member, day, now.timestamp()+120
            await self.tick(now)
            self.notify()
            return self.view(now)

    async def tick(self, now, force=False):
        if not self.enabled:
            return
        entity = self.data["entity"]
        state = self.state()
        on = bool(state and state.state in ACTIVE_TV)
        missing = not state or state.state in ("unknown", "unavailable")
        stamp = now.timestamp()
        previous = (self.member, self.movie_until, self.since is not None, self.problem)
        changed = self.charge(now)
        if self.member or self.movie_until:
            left = self.movie_until - stamp if self.movie_until else self.remaining(self.member, now)
            # A valid PIN gets the original two minutes to start, including TV boot.
            # While watching, one bounded signal gap counts as viewing time. Never
            # renew the deadline on repeated missing states or a late reconnect.
            if self.member and self.since is not None and missing and self.signal_deadline is None:
                self.signal_deadline = stamp + SIGNAL_GRACE_SECONDS
            reason = None
            if force:
                reason = "Kijken beëindigd"
            elif self.day != quota_day(now):
                reason = "Nieuwe kijkdag om 06.00 uur"
            elif self.blocked():
                reason = "Family Focus is actief"
            elif left <= 0:
                reason = "Filmavond afgelopen" if self.movie_until else "Daglimiet bereikt"
            elif self.member and self.since is None and stamp >= self.until:
                reason = "Tv niet binnen twee minuten gestart"
            elif self.signal_deadline is not None and stamp >= self.signal_deadline:
                reason = f"Geen tv-status gedurende {SIGNAL_GRACE_SECONDS} seconden"
            elif self.movie_until and missing:
                reason = "Tv niet bereikbaar tijdens Filmavond"
            elif self.since is not None and not on and not missing:
                reason = "Tv meldde uit of stand-by"
            if reason:
                # The existing local admin log needs no profile, PIN or viewing details.
                self.rt.record(f"TV-schermtijd · {reason}")
                self.lock()
            else:
                if on:
                    self.signal_deadline = None
                    if self.since is None:
                        self.since = stamp
                delay = left if self.since is not None or self.movie_until else self.until - stamp
                delay = min(delay, reset_at(now).timestamp() - stamp)
                if self.signal_deadline is not None:
                    delay = min(delay, self.signal_deadline - stamp)
                if self.timer:
                    self.timer.cancel()
                self.timer = asyncio.get_running_loop().call_later(max(.05,delay), lambda: self.rt.hass.async_create_task(self.check()))
        self.problem = False
        if not self.member and not self.movie_until and on and entity not in self.rt.tv_pending:
            if entity not in {r["id"] for r in self.devices()} or not int(state.attributes.get("supported_features",0) or 0)&256:
                self.problem = True
            else:
                self.rt.tv_pending.add(entity)
                try:
                    await self.rt.hass.services.async_call("media_player","turn_off",{"entity_id":entity},blocking=True)
                except Exception:
                    self.problem = True
                finally:
                    self.rt.tv_pending.discard(entity)
        if changed:
            await self.store.async_save(self.data)
        if previous != (self.member,self.movie_until,self.since is not None,self.problem):
            self.notify()
