"""Validate and embed the local Dutch Kids edition in a standalone demo."""
import json
import re
from pathlib import Path

COMPONENT = Path(__file__).resolve().parent
ROOT = COMPONENT.parents[1]


def validate_quiz(rows):
    if not isinstance(rows, list) or not rows:
        raise ValueError("Geen quizvragen.")
    ids, prompts = set(), set()

    def strings(values):
        return isinstance(values, list) and all(isinstance(s, str) and s.strip() for s in values)

    for q in rows:
        if not isinstance(q, dict) or not strings([q.get(k) for k in (
                "id", "prompt", "hint", "why", "topic", "kind", "ref")]):
            raise ValueError("Onvolledige quizvraag.")
        key, kind, answer = q["id"], q["kind"], q.get("answer")
        prompt = q["prompt"].casefold().strip()
        others, aliases = q.get("others", []), q.get("accept", [])
        valid = (key not in ids and re.fullmatch(r"[a-z0-9-]+", key) and prompt not in prompts
                 and q["topic"] in ("stories", "faith", "worship", "sunnah", "arabic", "companions", "sierah", "history")
                 and type(q.get("level")) is int and q["level"] in (1, 2, 3)
                 and ("evidence" not in q or strings([q["evidence"]]))
                 and kind in ("choice", "many", "truth", "word", "talk")
                 and strings(others) and strings(aliases)
                 and (kind == "word" or not aliases)
                 and re.fullmatch(r"B[1-9]\d*" if q["topic"] in ("sunnah", "history", "sierah") else
                                  r"H[1-9]\d*" if q["topic"] == "companions" else
                                  r"[1-9]\d{0,2}:[1-9]\d{0,2}(?:-[1-9]\d{0,2})?", q["ref"]))
        correct = answer if kind == "many" else [answer]
        distractor_counts = (2, 3) if kind == "choice" else (2,) if kind == "many" else (0,)
        if (not valid or not strings(correct)
                or q["topic"] == "companions" and not re.fullmatch(
                    r"Sahih (?:Muslim|al-Bukhari) [1-9]\d*", q.get("cite", ""))
                or key.startswith("pad-") and (kind != "choice" or len(others) != 3) or len(correct) != (2 if kind == "many" else 1)
                or len(others) not in distractor_counts
                or len({s.strip().casefold() for s in correct + others}) != len(correct + others)
                or kind == "truth" and answer not in ("Klopt", "Klopt niet")):
            raise ValueError(f"Ongeldige quizvraag: {key}")
        ids.add(key)
        prompts.add(prompt)
    return rows


def load_quiz():
    path = COMPONENT / "gezinsquiz.nl.json"
    return validate_quiz(json.loads(path.read_text(encoding="utf-8")))


def profiles_script():
    code = (COMPONENT / "frontend/profiles.js").read_text(encoding="utf-8")
    return "const ProfileUI=(()=>{" + code.replace("export class ProfileUI", "class ProfileUI") + "\nreturn ProfileUI;})();"


def quiz_script():
    data = json.dumps(load_quiz(), ensure_ascii=False).replace("<", "\\u003c")
    return "\n".join([(COMPONENT / "frontend/family-quiz.js").read_text(encoding="utf-8").replace(
                            "import {ProfileUI} from './profiles.js';", ""),
                      "window.noorhubFamilyQuiz=" + data + ";"])


def kids_script(review=False):
    catalog = json.loads((COMPONENT / "kids.nl.json").read_text(encoding="utf-8"))
    if review:
        catalog += json.loads((ROOT / "docs/review/kids.nl.json").read_text(encoding="utf-8"))
    ids=set()
    for lesson in catalog:
        if lesson["id"] in ids or not lesson["questions"] or not lesson["source"]["label"]:
            raise ValueError(f"Ongeldige les: {lesson['id']}")
        ids.add(lesson["id"])
        questions=lesson["questions"]
        if len({q["id"] for q in questions})!=len(questions):
            raise ValueError(f"Dubbele vraag: {lesson['id']}")
        for q in questions:
            if not (0 <= q["answer"] < len(q["options"]) and q["hint"] and q["why"]):
                raise ValueError(f"Ongeldige vraag: {q['id']}")
    return "\n".join([quiz_script(), "window.NOORHUB_KIDS_REVIEW="+json.dumps(review)+";",(COMPONENT/"frontend/arabic-reading.js").read_text(encoding="utf-8"),
        (COMPONENT/"frontend/kids.js").read_text(encoding="utf-8").replace("import './arabic-reading.js';", "").replace("import './family-quiz.js';", ""),
        (COMPONENT/"frontend/kids-demo.js").read_text(encoding="utf-8"),
        (COMPONENT/"frontend/quiz-board-demo.js").read_text(encoding="utf-8"),
        "window.noorhubKidsDemo=makeKidsDemoService("+json.dumps(catalog)+");"])
