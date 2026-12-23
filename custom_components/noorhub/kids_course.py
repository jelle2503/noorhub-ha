"""Bounded lesson state for the currently selected household member."""
from datetime import date, timedelta
import json
from pathlib import Path
from random import shuffle

_CATALOG = Path(__file__).with_name("frontend") / "kids-course.json"
SIZES = {row["id"]: len(row["items"]) for row in json.loads(
    _CATALOG.read_text(encoding="utf-8"))["lessons"]}


def _rounds(n, count):
    order = []
    for _ in range(count):
        part = list(range(n))
        shuffle(part)
        if order and order[-1] == part[0]:
            part.reverse()
        order.extend(part)
    return order


def update(personal, value, today):
    """Never accept scores, dates or answer keys supplied by a client."""
    invalid = "Open de les opnieuw."
    if not isinstance(value, dict) or type(value.get("rev")) is not int:
        raise ValueError(invalid)
    course = personal.get("kids_course", {})
    key = value.get("lesson")
    if isinstance(key, str) and (key in PATH or key in EXAMS):
        return _study(personal, value, today)
    op = value.get("op")
    if (not isinstance(key, str) or key not in SIZES or value["rev"] != course.get("rev", 0)
            or set(value) != {"rev", "lesson", "op"} | ({"index"} if op == "answer" else set())):
        raise ValueError(invalid)

    n = SIZES[key]
    records = course.get("lessons", {})
    row = dict(records.get(key, {}))
    if op != "open" and key != course.get("current", "names1"):
        raise ValueError(invalid)
    if op == "restart":
        if not row.get("done") or row.get("review"):
            raise ValueError(invalid)
        # Keep the last result visible until the new session is complete.
        row = {"previous": row["hits"]}
    if "step" not in row:
        row.update(step=0, hits=[0] * n, order=_rounds(n, 3))
    step = row["step"]
    question = step - n - 1
    review = row.get("review", False)
    complete = bool(row.get("done")) and not review
    if op in ("open", "restart"):
        pass
    elif op == "review" and complete:
        checks = row.get("checks", [])
        if (len(checks) >= 2 or today <= date.fromisoformat(checks[-1]["day"] if checks else row["done"])
                or today < date.fromisoformat(row["done"]) + timedelta(days=7 if checks else 1)):
            raise ValueError(invalid)
        row.update(step=n + 1, order=_rounds(n, 1), review=True, recall=[0] * n)
    elif complete:
        raise ValueError(invalid)
    elif op == "next":
        if question >= 0 and not row.get("solved"):
            raise ValueError(invalid)
        row["step"] += 1
        row.pop("solved", None)
        row.pop("help", None)
        if question + 1 == len(row["order"]):
            if review:
                row["checks"] = row.get("checks", []) + [
                    {"day": today.isoformat(), "hits": row.pop("recall")}]
                row.pop("review")
            else:
                row["done"] = today.isoformat()
                row.pop("previous", None)
    elif op in ("hint", "answer") and 0 <= question < len(row["order"]) and not row.get("solved"):
        target = row["order"][question]
        index = value.get("index")
        if op == "answer" and (type(index) is not int or not 0 <= index < n):
            raise ValueError(invalid)
        if op == "hint" or index != target:
            row["help"] = True
        else:
            row["solved"] = True
            if (review or question >= n) and not row.get("help"):
                field = "recall" if review else "hits"
                scores = row[field] = list(row[field])
                scores[target] += 1
    else:
        raise ValueError(invalid)
    personal["kids_course"] = {"current": key, "rev": value["rev"] + 1,
                               "lessons": {**records, key: row}}


# The pilot used 44 different exercises. Keep those records separate, including
# their revision, so stale cards cannot claim credit on the extended curriculum.
def _paths():
    data = json.loads(_CATALOG.with_name("kids-lessons.json").read_bytes())
    sizes = {f"k{l['id']:03}": (l['level'], len(l['examples']) or (1 if l['level'] == 9 else 0))
             for l in data["lessons"]}
    return sizes, data["puzzles"]


PATH, PUZZLES = _paths()
EXAMS = {f"level{i}" for i in range(1, 11)}


def _exam(previous, mark, day):
    # A companion records a practice result. Even two marks never certify a text.
    if mark != "Z":
        return {"mark": mark, "day": day}
    return {"mark": mark, "day": day, "first": previous.get("first", day)}


def _study(personal, value, today):
    invalid = "Open de les opnieuw."
    course = personal.get("kids_path", {})
    key, op = value["lesson"], value.get("op")
    extra = {"index"} if op in ("answer", "identify") else {"mark"} if op in ("assess", "exam") else set()
    if (value["rev"] != course.get("rev", 0) or set(value) != {"rev", "lesson", "op"} | extra
            or ("mark" in extra and value["mark"] not in ("Z", "H", "O"))):
        raise ValueError(invalid)
    updated = {**course, "rev": value["rev"] + 1}
    day = today.isoformat()
    if op == "exam" and key in EXAMS:
        exams = course.get("exams", {})
        updated["exams"] = {**exams, key: _exam(exams.get(key, {}), value["mark"], day)}
        personal["kids_path"] = updated
        return
    if key not in PATH or (op != "open" and key != course.get("current", "k001")):
        raise ValueError(invalid)
    _, n = PATH[key]
    records = course.get("lessons", {})
    row = dict(records.get(key, {}))
    if op == "restart":
        if not row.get("done") or row.get("review"):
            raise ValueError(invalid)
        row = {"previous": {k: row[k] for k in ("hits", "done", "mark", "checks") if k in row}}
    if "step" not in row:
        row.update(step=0, hits=[0] * n, order=_rounds(n, 3) if n > 1 else [])
    # A singleton goes straight from the model to the unseen reading task.
    start = n + int(n > 1)
    q = row["step"] - start
    transfer = q == len(row["order"])
    review = row.get("review", False)
    complete = bool(row.get("done")) and not review
    if op in ("open", "restart"):
        pass
    elif op == "review" and complete:
        checks = row.get("checks", [])
        if (len(checks) >= 2 or today <= date.fromisoformat(checks[-1]["day"] if checks else row["done"])
                or today < date.fromisoformat(row["done"]) + timedelta(days=7 if checks else 1)):
            raise ValueError(invalid)
        row.update(step=start, order=_rounds(n, 1) if n > 1 else [], review=True, recall=[0] * n)
    elif complete:
        raise ValueError(invalid)
    elif op == "next" and not transfer:
        if q >= 0 and not row.get("solved"):
            raise ValueError(invalid)
        row["step"] += 1
        row.pop("solved", None)
        row.pop("help", None)
    elif op in ("hint", "answer") and 0 <= q < len(row["order"]) and not row.get("solved"):
        target = row["order"][q]
        index = value.get("index")
        if op == "answer" and (type(index) is not int or not 0 <= index < n):
            raise ValueError(invalid)
        if op == "hint" or index != target:
            row["help"] = True
        else:
            row["solved"] = True
            if (review or q >= n) and not row.get("help"):
                field = "recall" if review else "hits"
                scores = row[field] = list(row[field])
                scores[target] += 1
    elif transfer and op == "identify" and key in PUZZLES and not row.get("read") and not row.get("found"):
        index = value["index"]
        puzzle = PUZZLES[key]
        if type(index) is not int or not 0 <= index < len(puzzle["options"]):
            raise ValueError(invalid)
        row["found" if index == puzzle["index"] else "miss"] = True
    elif transfer and op in ("read", "prompt") and not row.get("read"):
        if key in PUZZLES and op == "read" and not row.get("found"):
            raise ValueError(invalid)
        row["read"] = "prompt" if row.pop("miss", False) else op
        row.pop("found", None)
    elif transfer and op == "assess" and row.get("read"):
        mark = value["mark"]
        if row.pop("read") == "prompt" and mark == "Z":
            raise ValueError(invalid)
        if review:
            row["checks"] = row.get("checks", []) + [
                {"day": day, "mark": mark, "hits": row.pop("recall")}]
            row.pop("review")
        else:
            row.update(done=day, mark=mark)
            row.pop("previous", None)
        # Discard the answer sequence once the round has finished.
        row["order"] = []
    else:
        raise ValueError(invalid)
    updated.update(current=key, lessons={**records, key: row})
    personal["kids_path"] = updated

