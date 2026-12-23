"""Validate and embed the local quiz and Kids editions in a standalone demo."""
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



QUIZ_LANGUAGES = ("en", "ar", "de", "fr", "es", "tr", "id", "ur")


def load_edition(language, rows):
    """Overlay only text. Keep IDs, evidence, scores and answer slots canonical."""
    if language not in QUIZ_LANGUAGES:
        raise ValueError("Onbekende quiztaal.")
    data = json.loads((COMPONENT / f"gezinsquiz.{language}.json").read_bytes())
    cards, labels = data["cards"], data["ui"]
    if (data["locale"] != language or cards.keys() != {q["id"] for q in rows}
            or not all(isinstance(s, str) and s.strip() for s in labels.values())):
        raise ValueError("Onvolledige quizvertaling.")
    truth = [labels["Klopt"], labels["Klopt niet"]]
    translated = {}
    seen = set()
    for original in rows:
        key, kind = original["id"], original["kind"]
        fields = cards[key]
        required = {"prompt", "hint", "why", "answer"}
        if "others" in original:
            required.add("others")
        if kind == "word":
            required.add("accept")
        row = {**original, **fields}
        if (fields.keys() != required or not isinstance(row.get("others", []), list)
                or len(row.get("others", [])) != len(original.get("others", []))
                or not isinstance(row.get("accept", []), list)
                or (kind == "many" and (not isinstance(row["answer"], list) or len(row["answer"]) != 2))
                or (kind == "truth" and row["answer"] != truth[int(original["answer"] == "Klopt niet")])):
            raise ValueError(f"Ongeldige antwoordindeling: {language}/{key}")
        answers = row["answer"] if kind == "many" else [row["answer"]]
        choices = answers + row.get("others", [])
        strings = [row["prompt"], row["hint"], row["why"], *choices, *row.get("accept", [])]
        if (not all(isinstance(x, str) and x.strip() for x in strings)
                or len({x.strip().casefold() for x in choices}) != len(choices)
                or row["prompt"].strip().casefold() in seen):
            raise ValueError(f"Ongeldige kaart: {language}/{key}")
        seen.add(row["prompt"].strip().casefold())
        translated[key] = row
    return {"by_id": translated, "ui": labels, "locale": language}


def profiles_script():
    code = (COMPONENT / "frontend/profiles.js").read_text(encoding="utf-8")
    return "const ProfileUI=(()=>{" + code.replace("export class ProfileUI", "class ProfileUI") + "\nreturn ProfileUI;})();"


def quiz_script():
    import base64
    import gzip

    rows = load_quiz()
    # The standalone demo has no HA connection. Inflate just the chosen language.
    packs = {}
    for language in QUIZ_LANGUAGES:
        load_edition(language, rows)
        payload = (COMPONENT / f"gezinsquiz.{language}.json").read_bytes()
        packs[language] = base64.b64encode(gzip.compress(payload, mtime=0)).decode("ascii")
    data = json.dumps(rows, ensure_ascii=False).replace("<", "\\u003c")
    return "\n".join([(COMPONENT / "frontend/family-quiz.js").read_text(encoding="utf-8").replace(
                            "import {ProfileUI} from './profiles.js';", ""),
                      "window.noorhubFamilyQuiz=" + data + ";",
                      "window.noorhubQuizPacks=" + json.dumps(packs) + ";"])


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
