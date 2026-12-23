"""Age-based, local learning profiles for the Kids panel."""
import asyncio
import copy
import json
import logging
from pathlib import Path
from uuid import UUID

from homeassistant.helpers.storage import Store

from .kids_catalog import load_edition, load_quiz

BANDS = ("4-6", "7-9", "10-12", "13-16")
TOPICS = ("letters", "samen", "sierah", "koran", "dua")


def quiz_topic(q):
    return "samen" if q["topic"] in ("sunnah", "companions", "history", "sierah") else "koran"


def load_lessons():
    directory = Path(__file__).parent
    lessons = json.loads((directory / "kids.nl.json").read_text(encoding="utf-8"))
    approved = directory / "kids.approved.nl.json"
    if approved.is_file():
        lessons.extend(json.loads(approved.read_text(encoding="utf-8")))
    return lessons


def available(lessons, profile):
    return [lesson for lesson in lessons if lesson["band"] == profile["band"]
            and lesson["topic"] in profile["topics"]]


def advance(profile, lesson, action, value):
    """Update a working copy. A stale request cannot skip a question."""
    ident = lesson["id"]
    if action == "open":
        profile["current"] = ident
        return
    if profile["current"] != ident:
        raise ValueError("Open eerst deze les.")
    entry = profile["progress"].setdefault(ident, {"answered": [], "completed": False})
    if action == "practice":
        entry["answered"] = []
        entry["started"] = True
        return
    if action == "start":
        entry["started"] = True
        return
    if action != "answer" or not entry.get("started"):
        raise ValueError("Begin eerst met de vragen.")
    question = next((q for q in lesson["questions"] if q["id"] not in entry["answered"]), None)
    if not question or question["id"] != value.get("question"):
        raise ValueError("Deze vraag is niet meer aan de beurt.")
    if type(value.get("choice")) is not int or value["choice"] != question["answer"]:
        raise ValueError("Lees de tip en probeer het nog eens.")
    entry["answered"].append(question["id"])
    if all(q["id"] in entry["answered"] for q in lesson["questions"]):
        entry["completed"] = True


class KidsLibrary:
    def __init__(self, hass, entry_id):
        self.hass = hass
        self.store = Store(hass, 1, f"noorhub_kids.{entry_id}")
        self.lock = asyncio.Lock()
        self.profiles = {}
        self.lessons = []
        self._editions = {}
        self._edition_lock = asyncio.Lock()
        self.quiz = []

    async def load(self, *, include_lessons=False):
        # Only the standalone lesson review uses the archived learning material.
        self.lessons = await self.hass.async_add_executor_job(load_lessons) if include_lessons else []
        try:
            self.quiz = await self.hass.async_add_executor_job(load_quiz)
        except (ValueError, OSError):
            self.quiz = []
            logging.getLogger(__name__).exception("Gezinsquiz niet geladen.")
        self.profiles = await self.store.async_load() or {}

    async def edition(self, language):
        if language == "nl":
            return None
        if not isinstance(language, str):
            raise ValueError("Onbekende quiztaal.")
        async with self._edition_lock:
            if language not in self._editions:
                edition = await self.hass.async_add_executor_job(load_edition, language, self.quiz)
                self._editions[language] = edition
        return self._editions[language]

    def quiz_for(self, user):
        if user.is_admin:
            return self.quiz
        child = next((p for p in self.profiles.values() if p["user"] == user.id), None)
        return self.profile_questions(child) if child else []

    def profile_questions(self, profile):
        return [q for q in self.quiz if quiz_topic(q) in profile["topics"]]

    async def request(self, user, action, value):
        admin = user.is_admin
        if not isinstance(value, dict):
            raise ValueError("Ongeldige aanvraag.")
        if action == "quiz":
            return {"quiz": self.quiz_for(user)}
        if action == "home":
            if admin:
                users = await self.hass.auth.async_get_users()
                return {"admin": True, "profiles": list(self.profiles.values()),
                        "users": [{"id": u.id, "name": u.name or "Gebruiker"} for u in users
                                  if u.is_active and not u.is_admin and not u.system_generated],
                        "quiz": self.quiz,
                        "topics": sorted({l["topic"] for l in self.lessons} | {quiz_topic(q) for q in self.quiz})}
            child = next((p for p in self.profiles.values() if p["user"] == user.id), None)
            return self.view(child) if child else {"unlinked": True}
        async with self.lock:
            key = value.get("id")
            if not isinstance(key, str):
                raise ValueError("Ongeldig profiel.")
            previous = self.profiles.get(key)
            if action != "create" and (not previous or (not admin and previous["user"] != user.id)):
                raise ValueError("Geen toegang tot dit profiel.")
            if action == "view":
                return self.view(previous)
            if previous and value.get("revision") != previous["revision"]:
                raise ValueError("Dit profiel is intussen gewijzigd. Open het opnieuw.")
            updated = dict(self.profiles)
            if action in ("create", "edit", "delete"):
                if not admin:
                    raise ValueError("Alleen een beheerder kan profielen wijzigen.")
                if action == "delete":
                    del updated[key]
                else:
                    if action == "create" and (previous or len(updated) >= 64 or str(UUID(key)) != key):
                        raise ValueError("Dit profiel kan niet worden toegevoegd.")
                    name, band, topics = value.get("name"), value.get("band"), value.get("topics")
                    if not isinstance(name, str) or not 1 <= len(name.strip()) <= 36 or band not in BANDS:
                        raise ValueError("Kies een roepnaam en leeftijdsgroep.")
                    if not isinstance(topics, list) or not topics or any(t not in TOPICS for t in topics):
                        raise ValueError("Kies minstens één onderwerp.")
                    account = value.get("user", "")
                    if account:
                        linked = await self.hass.auth.async_get_user(account)
                        if not linked or not linked.is_active or linked.is_admin or linked.system_generated:
                            raise ValueError("Kies een actief account zonder beheerrechten.")
                        if any(p["user"] == account and p["id"] != key for p in updated.values()):
                            raise ValueError("Dit account is al aan een kinderprofiel gekoppeld.")
                    profile = copy.deepcopy(previous) if previous else {"id": key, "revision": 0, "progress": {}, "current": ""}
                    profile.update(name=name.strip(), band=band, topics=list(dict.fromkeys(topics)), speech=value.get("speech") is True, user=account)
                    profile["revision"] += 1
                    updated[key] = profile
            else:
                profile = copy.deepcopy(previous)
                lesson = next((l for l in available(self.lessons, profile) if l["id"] == value.get("lesson")), None)
                if lesson is None:
                    raise ValueError("Deze les is niet beschikbaar voor dit profiel.")
                advance(profile, lesson, action, value)
                profile["revision"] += 1
                updated[key] = profile
            await self.store.async_save(updated)
            self.profiles = updated
            return {"saved": True} if action in ("create","edit","delete") else self.view(profile)

    def view(self, profile):
        return {"profile": profile, "lessons": available(self.lessons, profile),
                "quiz": self.profile_questions(profile)}
