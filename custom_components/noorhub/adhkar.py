"""Interactive sessions for the pinned OpenDua Hisn al-Muslim chapters."""

PRAYERS = ("fajr", "dhuhr", "asr", "maghrib", "isha")
PERIODS = ("morning", "evening", "bedtime", *PRAYERS)


def text_steps(row):
    """Split a recitation into its source items. Keep instruction-only entries readable."""
    variant, = row["variations"]
    texts = []
    for step in variant["steps"]:
        if step["type"] not in ("instruction", "narration", "recitation"):
            raise ValueError(f"Unexpected session step in {row['id']}")
        for item in step.get("items", []):
            dua_id = item["dua"]["id"]
            target = item.get("times", 1)
            if type(target) is not int or target < 1:
                raise ValueError("Invalid repetition count")
            texts.append({"id": f"{row['id']}/{dua_id}", "entry": row["id"],
                          "text": dua_id, "variant": 0, "target": target})
    return texts or [{"id": row["id"], "variant": 0, "target": 0}]



def routes(entries):
    result = {period: [] for period in PERIODS}
    for row in entries:
        if row.get("source") != "OpenDua":
            continue
        number = row["reference"].removeprefix("Hisn al-Muslim ")
        if row["chapter"] == "What to say before sleeping":
            result["bedtime"].extend(text_steps(row))
            continue
        if row["chapter"] == "What to say after completing the prayer":
            steps = text_steps(row)
            for prayer in PRAYERS:
                dawn_or_sunset = prayer in ("fajr", "maghrib")
                if (number == "72" and not dawn_or_sunset) or (number == "73" and prayer != "fajr"):
                    continue
                for step in steps:
                    # Hisn 70 gives the count in the instruction preceding the recitation.
                    target = 3 if number == "70" and dawn_or_sunset else step["target"]
                    result[prayer].append({**step, "target": target})
            continue
        if row["chapter"] != "Words of remembrance for morning and evening":
            continue
        # Hisn 93–95 specify morning, 96 is daily, and 97 specifies evening.
        for period in ("morning", "evening"):
            if number == "96" or (number in {"93", "94", "95"} and period == "evening") or (number == "97" and period == "morning"):
                continue
            for index, variant in enumerate(row["variations"]):
                if variant.get("condition") not in (None, "In the " + period):
                    continue
                items = [item for step in variant["steps"] if step["type"] == "recitation" for item in step["items"]]
                if len(items) != 1 or any(step["type"] == "repeat" for step in variant["steps"]):
                    raise ValueError(f"Unexpected session text structure: {row['id']}")
                target = items[0].get("times", 1)
                if type(target) is not int or target < 1:
                    raise ValueError("Invalid repetition count")
                result[period].append({"id": row["id"], "variant": index, "target": target})
                break
    return result


def advance(route, previous, command):
    if not route or not isinstance(command, dict):
        raise ValueError("Sessie niet beschikbaar")
    state = previous or {"id": route[0]["id"], "count": 0, "revision": 0, "done": False}
    if command.get("revision") != state["revision"]:
        raise ValueError("De sessie is gewijzigd. Open de actuele voortgang.")
    action = command.get("action")
    index = next((i for i, row in enumerate(route) if row["id"] == state["id"]), None)
    if action == "restart" and (state["done"] or index is None):
        return {"id": route[0]["id"], "count": 0, "revision": state["revision"] + 1, "done": False}
    if state["done"] or index is None:
        raise ValueError("Sessie afgerond of tekst gewijzigd")
    target = route[index]["target"]
    count = min(state["count"], target)
    updated = {**state, "revision": state["revision"] + 1}
    if action == "count" and count < target:
        updated["count"] = count + 1
    elif action == "undo" and count > 0:
        updated["count"] = count - 1
    elif action == "next" and count == target:
        if index + 1 == len(route):
            updated["done"] = True
        else:
            updated.update(id=route[index + 1]["id"], count=0)
    else:
        raise ValueError("Ongeldige sessiestap")
    return updated
