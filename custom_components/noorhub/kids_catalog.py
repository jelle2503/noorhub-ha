"""Validate and embed the local Dutch Kids edition in a standalone demo."""
import json
from pathlib import Path

COMPONENT = Path(__file__).resolve().parent
ROOT = COMPONENT.parents[1]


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
    return "\n".join(["window.NOORHUB_KIDS_REVIEW="+json.dumps(review)+";",(COMPONENT/"frontend/arabic-reading.js").read_text(encoding="utf-8"),
        (COMPONENT/"frontend/kids.js").read_text(encoding="utf-8").replace("import './arabic-reading.js';", ""),
        (COMPONENT/"frontend/kids-demo.js").read_text(encoding="utf-8"),
        "window.noorhubKidsDemo=makeKidsDemoService("+json.dumps(catalog)+");"])
