"""Build addressable copies of installed lesson editions for reading and bookmarks."""
import json


def load_editions(root):
    def optional(path, default):
        return json.loads(path.read_text(encoding="utf-8")) if path.is_file() else default

    def common_guide(kind):
        # A draft collection must never implicitly choose a variant for a reader.
        editions = optional(root / f"{kind}.nl.json", {})
        return {"general": editions["general"]} if "general" in editions else {}

    entries = optional(root / "frontend" / "dua-sources.json", {}).get("entries", [])
    return {"adhkar": [entry for entry in entries if entry.get("adhkar")],
            "wudu": common_guide("wudu"),
            "salah": common_guide("salah")}


def index_passages(data):
    rows = {}
    def bind(row, ref):
        if ref in rows and rows[ref] != row:
            raise ValueError(f"Dubbel passage-ID: {ref}")
        row["ref"] = ref
        rows[ref] = row

    def ritual(steps, prefix):
        for index, step in enumerate(steps, 1):
            ident = step.get("id") or f"step-{index}"
            bind(step, f"{prefix}/{ident}")

    for school, guide in data.get("wudu", {}).items():
        ritual(guide["steps"], f"wudu/{school}")
    for school, guide in data.get("salah", {}).items():
        prayers = dict(guide["prayers"])
        if guide.get("witr"):
            prayers["Witr"] = guide["witr"]
        for prayer, route in prayers.items():
            ritual(route["steps"], f"salah/{school}/{prayer.lower()}")

    def adhkar_steps(steps, prefix):
        for index, step in enumerate(steps, 1):
            if step["type"] == "repeat":
                adhkar_steps(step["steps"], f"{prefix}/repeat-{index}")
            elif step["type"] == "recitation":
                for slot, item in enumerate(step["items"], 1):
                    dua = item["dua"]
                    bind(dua, f"{prefix}/{dua['id']}" if dua.get("id") else f"{prefix}/recitation-{index}/{slot}")
            else:
                bind(step, f"{prefix}/{step.get('id') or 'step-'+str(index)}")

    for entry in data.get("adhkar", []):
        for idx, variation in enumerate(entry["variations"], 1):
            adhkar_steps(variation["steps"], f"adhkar/{entry['id']}/{variation.get('id') or idx}")

    return rows
