"""OpenDua audio from the versioned Hisn catalogue, scoped to one family member."""

from hashlib import sha256
import json
import time
import unicodedata

# Digest of the source IDs, module flags and complete variation trees, including
# the Arabic, ordered steps, recording IDs and versioned URLs. See tools/check_opendua_audio.py.
SOURCE_SHA256 = "b995405e06c41a05e176f85226de6710fe0acf2159ac3fd9aeddcfda51916775"
AUDIO_BASE = "https://audio.opendua.org/hisn/v0.0.3/"


# Separate editorial sources can share a recording only for the same complete
# Arabic text. Select the appropriate context explicitly (e.g. morning/evening).
SAME_TEXT = {
    "dua-eating": "178-1", "dua-waking": "001", "masnun-78": "077-1",
    "masnun-80": "078-1", "masnun-81": "078-2", "masnun-82": "089-1",
    "masnun-84": "090-1", "masnun-85": "090-2", "masnun-86": "096",
    "masnun-89": "086", "masnun-90": "083", "masnun-91": "088",
    "masnun-94": "240", "masnun-97": "076", "masnun-98": "091",
    "masnun-101": "085", "masnun-102": "084", "masnun-103": "092",
    "masnun-104": "097", "masnun-106": "080-1", "masnun-107": "081-1",
    "masnun-108": "095", "masnun-109": "080-2", "masnun-1001": "081-2",
    "bukhari-6405": "091", "muslim-2695": "257",
}


def letters(text):
    return "".join(c for c in unicodedata.normalize("NFKC", text) if c.isalpha() and c != "ـ")


def recorded_steps(steps):
    for step in steps:
        if step["type"] == "repeat":
            yield from recorded_steps(step["steps"])
        elif step["type"] == "recitation":
            for rec in step.get("recordings", ()):
                yield step, rec


def index(entries):
    """Fail closed for changed, partial or unofficial packs. Keep text readable."""
    rows = [[r["id"], r["adhkar"], r["variations"]] for r in entries if r.get("source") == "OpenDua"]
    raw = json.dumps(rows, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode()
    if sha256(raw).hexdigest() != SOURCE_SHA256:
        return {}
    from .learning import DUAS
    result, audio = {}, {}
    for entry, adhkar, variants in rows:
        for variant in variants:
            for step, rec in recorded_steps(variant["steps"]):
                result[entry, rec["id"]] = (31 if adhkar else 9, rec["url"])
                if len(step["items"]) == 1:
                    audio[rec["url"]] = (rec["id"], letters(step["items"][0]["dua"]["arabic"]))
    for row in [*entries, *DUAS]:
        number = SAME_TEXT.get(row["id"])
        if not number:
            continue
        url = f"{AUDIO_BASE}OD-{number}.mp3"
        ident, original = audio[url]
        text = row.get("arabic")
        if not text:
            steps = [s for v in row["variations"] for s in v["steps"] if s["type"] == "recitation"]
            if len(steps) != 1 or len(steps[0]["items"]) != 1:
                continue
            text = steps[0]["items"][0]["dua"]["arabic"]
        if letters(text) == original:
            result[row["id"], ident] = (31 if row.get("adhkar") else 9, url)
    return result


def shared_texts(recordings):
    return {entry: ident for entry, ident in recordings if entry in SAME_TEXT}


async def play(rt, value, user):
    if (not isinstance(value, dict) or set(value) != {"entry", "recording", "speaker"}
            or not all(isinstance(v, str) for v in value.values())):
        raise ValueError("Ongeldige opname")
    record = rt.dua_recordings.get((value["entry"], value["recording"]))
    if not record or not record[1].startswith(AUDIO_BASE):
        raise ValueError("Ongeldige opname")
    if rt.closed or not rt.active(record[0],user):
        raise ValueError("Module is uitgeschakeld")
    entity = value["speaker"]
    target = await rt.play_single_recording(entity, record[1], "dua", user)
    rt.temporary_audio[target]["dua"] = (value["entry"], value["recording"], entity)


def current(rt, user):
    """Only the initiating profile can see or control the current request."""
    for target, (_, token, owner) in rt.audio_sessions.get("dua", {}).items():
        session = rt.temporary_audio.get(target)
        if owner != user or not session or session.get("route") != "dua" or "dua" not in session:
            continue
        entry, recording, speaker = session["dua"]
        state = rt.hass.states.get(target)
        request = session["request"]
        matched = request.group_state(state, rt.hass.states)
        if matched is None:
            if session["confirmed"] or request.ended or time.monotonic() - request.started > 30:
                continue
        else:
            session["confirmed"] = True
        attrs = matched.attributes if matched else {}
        return {"entry": entry, "recording": recording, "speaker": speaker, "target": target, "token": token,
                "state": matched.state if matched else "starting",
                "features": int(state.attributes.get("supported_features") or 0) if state else 0,
                **{k: attrs[k] for k in ("media_duration", "media_position", "media_position_updated_at") if k in attrs}}
    return None


async def control(rt, action, token, user):
    item = current(rt, user)
    if not item or item["token"] != token or item["state"] == "starting":
        raise ValueError("Geen actieve recitatie op de gekozen speakers.")
    if action == "dua_stop":
        await rt.stop_audio("dua", user=user)
        return
    if item["speaker"] not in rt.verse_speakers() or not rt.active(rt.dua_recordings[item["entry"], item["recording"]][0],user):
        raise ValueError("Speaker niet beschikbaar")
    service, flag, expected = {"dua_pause": ("media_pause", 1, "playing"),
                               "dua_resume": ("media_play", 16384, "paused")}[action]
    if item["state"] != expected or not item["features"] & flag:
        raise ValueError("Deze speaker ondersteunt deze bediening niet.")
    await rt.hass.services.async_call("media_player", service, {"entity_id": item["target"]}, blocking=True)
