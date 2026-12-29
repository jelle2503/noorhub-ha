"""One ephemeral, synchronous quiz per household, shared by its authenticated profiles."""
import asyncio
from copy import deepcopy
import random
import re
from time import monotonic
import unicodedata
from uuid import uuid4

from . import household, profile_access

MAX_PLAYERS = 6
MIN_QUESTIONS = 10
MAX_QUESTIONS = 50
MAX_IDLE = 30 * 60


def _text(value):
    text = unicodedata.normalize("NFKD", value.lower())
    text = "".join(str(unicodedata.decimal(c)) if c.isdecimal() else c for c in text
                   if not unicodedata.category(c).startswith("M") and c != "ـ")
    words = re.sub(r"[\W_]+", " ", text).strip()
    return re.sub("^(de|het|een) ", "", words)


def _answers(row):
    return row["answer"] if row["kind"] == "many" else [row["answer"]]


def _local(row, edition):
    return edition["by_id"][row["id"]] if edition else row


def _correct(row, options, submitted, edition=None):
    if row["kind"] == "word":
        if not isinstance(submitted, str) or len(submitted) > 160 or not _text(submitted):
            raise ValueError("Vul je antwoord in.")
        row = _local(row, edition)
        return _text(submitted) in {_text(x) for x in [row["answer"], *row.get("accept", [])]}
    if (not isinstance(submitted, list) or len(submitted) != len(_answers(row))
            or any(type(i) is not int or not 0 <= i < len(options) for i in submitted)
            or len(set(submitted)) != len(submitted)):
        raise ValueError("Controleer je keuze.")
    return {options[i] for i in submitted} == set(_answers(row))


def _draw(pool, length, previous):
    """Shuffle unseen items by theme, then revisit the oldest items first."""
    rank = {key: i for i, key in enumerate(previous)}
    unseen, used = {}, []
    for row in pool:
        if row["id"] in rank:
            used.append(row)
        else:
            unseen.setdefault(row["topic"], []).append(row)
    for group in unseen.values():
        random.shuffle(group)
    deck = []
    while len(deck) < length:
        active = [group for group in unseen.values() if group]
        if not active:
            break
        random.shuffle(active)
        for group in active[:length-len(deck)]:
            deck.append(group.pop())
    used.sort(key=lambda row: rank[row["id"]])
    return deck + used[:length-len(deck)]


class Round:
    def __init__(self, member, request, questions, family, ranked, previous=()):
        topic = request.get("topic")
        length = request.get("length")
        self.level = request.get("level", 0)
        if type(self.level) is not int or self.level not in (0, 1, 2, 3):
            raise ValueError("Kies een geldig niveau.")
        pool = [q for q in questions if q["kind"] != "talk" and topic in ("mix", q["topic"])
                and (not self.level or q["level"] == self.level)]
        if type(length) is not int or not MIN_QUESTIONS <= length <= min(MAX_QUESTIONS, len(pool)):
            raise ValueError("Kies een geldig onderwerp en 10 tot 50 vragen.")
        self.deck = _draw(pool, length, previous)
        slots = (length+4)//5
        talks = [q for q in questions if q["kind"] == "talk"]
        same = [q for q in talks if topic in ("mix", q["topic"])]
        others = [q for q in talks if q not in same]
        self.discussions = (_draw(same, slots, previous) + _draw(others, slots, previous))[:slots]
        # Only the question order carries over when the next round replaces this one.
        keys = [q["id"] for q in self.deck + self.discussions]
        self.history = list(dict.fromkeys([k for k in previous if k not in keys]+keys))[-len(questions):]
        self.topic = topic
        self.id = uuid4().hex
        self.score_id = uuid4().hex
        self.host = member
        self.players = [member]
        self.phase = "lobby"
        self.index = 0
        self.results = []
        self.answers = {}
        self.options = []
        self.version = 0
        self.event = asyncio.Event()
        self.ranked = ranked
        self.competition_round = family.get("competition_round", 0)
        self.last_host = self.changed = monotonic()
        self.expiry = None

    def watch_idle(self, rt, account):
        """Release an abandoned round even when nobody opens the quiz again."""
        if rt.live_quizzes.get(account) is not self:
            return
        remaining = self.changed + MAX_IDLE - monotonic()
        if remaining <= 0 and not rt.lock.locked():
            rt.live_quizzes.pop(account).dispose()
            return
        self.expiry = asyncio.get_running_loop().call_later(
            max(1, remaining), self.watch_idle, rt, account)

    def dispose(self):
        if self.expiry:
            self.expiry.cancel()
            self.expiry = None
        self.event.set()

    def notify(self):
        self.version += 1
        self.changed = monotonic()
        self.event.set()
        self.event = asyncio.Event()

    def ask(self):
        self.phase = "question"
        self.answers = {}
        row = self.deck[self.index]
        if row["kind"] == "word":
            self.options = []
        elif row["kind"] == "truth":
            self.options = ["Klopt", "Klopt niet"]
        else:
            self.options = _answers(row) + row["others"]
            random.shuffle(self.options)

    def reveal(self):
        self.results.extend(self.answers.get(player, 0) for player in self.players)
        self.phase = "reveal"

    def update(self, member, op, data, edition=None):
        if member == self.host:
            self.last_host = monotonic()
        if op == "join" and self.phase == "lobby":
            if member in self.players:
                return
            if len(self.players) >= MAX_PLAYERS:
                raise ValueError("Er doen al zes spelers mee.")
            self.players.append(member)
        elif member not in self.players:
            raise ValueError("Deze ronde is al gestart.")
        elif op == "leave" and self.phase == "lobby" and member != self.host:
            self.players.remove(member)
        elif op == "takeover" and monotonic() - self.last_host > 60:
            self.host = member
            self.last_host = monotonic()
        elif op == "answer" and self.phase == "question":
            if member in self.answers:
                return
            # Keep points only. No submitted words or choices are stored or broadcast.
            right = _correct(self.deck[self.index], self.options, data.get("answer"), edition)
            self.answers[member] = 2 if right else 0
            if len(self.answers) == len(self.players):
                self.reveal()
        elif member != self.host:
            raise ValueError("Alleen de spelleider kan dit doen.")
        elif op == "start" and self.phase == "lobby" and len(self.players) >= 2:
            self.ask()
        elif op == "close" and self.phase == "question" and member in self.answers:
            self.reveal()
        elif op == "next" and self.phase == "reveal" and self.index + 1 < len(self.deck):
            self.index += 1
            self.ask()
        else:
            raise ValueError("Deze stap is niet meer beschikbaar.")
        self.notify()

    def view(self, member, family, edition=None):
        names = {"self": family.get("name", "Hoofdprofiel"), **family.get("members", {})}
        avatars = household.avatars(family)
        joined = member in self.players
        info = dict(id=self.id, version=self.version, phase=self.phase, topic=self.topic, level=self.level,
                    length=len(self.deck), index=self.index, host=self.host == member,
                    leader=names[self.host], joined=joined, count=len(self.players), ranked=self.ranked)
        if not joined:
            return info
        info["takeover"] = member != self.host and monotonic() - self.last_host > 60
        info["players"] = [
            dict(name=names[key], avatar=avatars[key], me=key == member, host=key == self.host,
                 answered=key in self.answers, score=sum(self.results[i::len(self.players)]))
            for i, key in enumerate(self.players)]
        if self.phase in ("question", "reveal"):
            original = self.deck[self.index]
            row = _local(original, edition)
            question = {k: row[k] for k in ("id", "kind", "prompt", "topic", "ref", "level")}
            # Send the same shuffled positions without revealing the correct slot.
            if edition and row["kind"] == "truth":
                question["options"] = [edition["ui"][s] for s in self.options]
            elif edition and self.options:
                slots = _answers(original) + original["others"]
                labels = _answers(row) + row["others"]
                question["options"] = [labels[slots.index(s)] for s in self.options]
            else:
                question["options"] = self.options
            if row.get("cite"):
                question["cite"] = row["cite"]
            info["question"] = question
            if self.phase == "reveal":
                question.update(answer=row["answer"], why=row["why"], evidence=row.get("evidence"))
                info["points"] = self.answers.get(member)
                if (self.index+1) % 5 == 0 or self.index+1 == len(self.deck):
                    previous = max(0, min(self.index-1, self.index//5*5))
                    if self.index//5 < len(self.discussions):
                        info["discussion"] = {k: _local(self.discussions[self.index//5], edition)[k] for k in
                                              ("id", "kind", "prompt", "answer", "ref", "why", "topic")}
                    info["recall"] = {k: _local(self.deck[previous], edition).get(k) for k in
                                      ("id", "kind", "prompt", "answer", "ref", "why", "cite", "level", "evidence")}
        if self.phase == "finished":
            offset = self.players.index(member)
            info["practice"] = [q["id"] for i, q in enumerate(self.deck)
                                if self.results[i*len(self.players)+offset] == 0]
        return info


def _identity(rt, connection, member):
    if not isinstance(member, str) or not rt.running:
        raise PermissionError
    try:
        account = profile_access.account_for(rt, connection, member)
        if connection.user.is_admin and profile_access.current(rt, connection) != member:
            raise PermissionError
        actor = household.identity(account, member, rt.families)
    except ValueError as exc:
        raise PermissionError from exc
    if not rt.active(30, actor) or not rt.kids.quiz:
        raise PermissionError
    return account


async def _finish(rt, account, room, family, today):
    if room.ranked and (not family.get("competition") or not rt.active(25)
                        or room.competition_round != family.get("competition_round", 0)):
        room.ranked = False
    if room.ranked:
        copy = deepcopy(family)
        result = dict(round=room.score_id, players=room.players, awards=room.results)
        if household.record_quiz(copy, result, today, available=len(room.deck)*len(room.players)):
            families = {**rt.families, account: copy}
            await rt.save(families=families)
            rt.families = families
            rt.hass.bus.async_fire("noorhub_family_changed")
    room.phase = "finished"
    room.notify()


async def request(rt, connection, data):
    """Wait for a change without holding a lock. Always recheck access after waking."""
    from homeassistant.util import dt as dt_util

    member, op = data.get("profile"), data.get("op")
    account = _identity(rt, connection, member)
    if op == "online":
        from .quiz_online import authorize
        result = await authorize(rt, account, member)
        if _identity(rt, connection, member) != account:
            raise PermissionError
        return result
    language = data.get("language", "nl")
    edition = await rt.kids.edition(language) if language != "nl" else None
    rooms = rt.live_quizzes
    room = rooms.get(account)
    if (op == "status" and room and data.get("id") == room.id
            and data.get("version") == room.version):
        try:
            await asyncio.wait_for(room.event.wait(), timeout=12)
        except asyncio.TimeoutError:
            pass
    async with rt.profile_lock, rt.lock:
        if _identity(rt, connection, member) != account:
            raise PermissionError
        family = rt.families.get(account, {})
        room = rooms.get(account)
        now = monotonic()
        if room and (now - room.changed >= MAX_IDLE or any(
                p != "self" and p not in family.get("members", {}) for p in room.players)):
            rooms.pop(account).dispose()
            room = None
        if room and room.host == member:
            room.last_host = now
        if op == "create":
            if room and room.phase != "finished":
                raise ValueError("Er is al een ronde. Doe mee met de spelleider.")
            if not family.get("members"):
                raise ValueError("Maak eerst een extra gezinsprofiel aan.")
            if not family.get("pin"):
                raise ValueError("Stel eerst de beheercode voor gezinsprofielen in.")
            ranked = bool(family.get("competition") and rt.active(25))
            new_room = Round(member, data, rt.kids.quiz, family, ranked, room.history if room else ())
            if room:
                room.dispose()
            room = rooms[account] = new_room
            room.watch_idle(rt, account)
            push = getattr(getattr(rt,"connect",None),"push",None)
            if push:
                push.changed.set()
        elif op != "status":
            if (not room or data.get("id") != room.id or type(data.get("index")) is not int
                    or data["index"] != room.index):
                raise ValueError("Deze vraag of ronde is al voorbij.")
            if op == "cancel" and member == room.host:
                rooms.pop(account).dispose()
                return {"phase": "idle"}
            if op == "finish" and room.host == member and room.phase == "reveal" and room.index+1 == len(room.deck):
                await _finish(rt, account, room, family, dt_util.now().date())
            else:
                room.update(member, op, data, edition)
        return room.view(member, family, edition) if room else {"phase": "idle"}
