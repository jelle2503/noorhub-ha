"""Validate personal reading plans, using the same Hafs numbering as the local reader."""
from datetime import date
import re
from .profiles import VERSE_COUNTS, valid_verse
from .verse_schedule import RECITERS
from .ummalqura import convert, load_table

FIELDS = set("rev start days ramadan goal chapters perChapter from to layout times reciter remind share wall done mark mode anchor base readDay seen".split())
CLOCK = r"(?:[01]\d|2[0-3]):[0-5]\d"


def offset(ref):
    chapter, verse = map(int, ref.split(":"))
    return sum(VERSE_COUNTS[:chapter-1]) + verse - 1


def size(q):
    total = sum(VERSE_COUNTS)
    middle = offset("18:75")
    if q["goal"] == "chapters":
        return sum(VERSE_COUNTS[c-1] for c in q["chapters"])
    if q["goal"] == "range":
        return offset(q["to"]) - offset(q["from"]) + 1
    return {"full":total, "double":total * 2, "half":middle, "second":total-middle}[q["goal"]]


def indices(rows, total):
    if not isinstance(rows, list) or len(rows) > total:
        raise ValueError("Ongeldige voortgang.")
    result = set()
    end = -1
    for row in rows:
        if (not isinstance(row, list) or len(row) != 2 or not all(type(v) is int for v in row)
                or not end < row[0] < row[1] <= total):
            raise ValueError("Controleer het leesbereik.")
        end = row[1]
        result.update(range(*row))
    return result


def shared(q, flag, today=None):
    if not q or not q.get(flag):
        return None
    count = sum(b-a for a,b in q["done"])
    percent = count * 100 // size(q)
    if flag == "share":
        return {"percent":percent, "readToday":bool(today and q["readDay"] == today.isoformat())}
    return {"percent":percent, "start":q["start"], "days":q["days"]}


def valid_day(value):
    return isinstance(value, str) and date.fromisoformat(value).isoformat() == value


def update(progress, value, today):
    previous = progress.get("journey", {})
    if not isinstance(value, dict) or set(value) != {"rev","plan"} or type(value["rev"]) is not int:
        raise ValueError("Ongeldig leesplan.")
    if previous.get("rev",0) != value["rev"]:
        raise ValueError("Het leesplan is intussen gewijzigd. Vernieuw de pagina.")
    q = value["plan"]
    if q is None:
        progress.pop("journey", None)
        return
    if (not isinstance(q, dict) or set(q) != FIELDS
            or any(type(q[k]) is not bool for k in ("ramadan","perChapter","remind","share","wall"))
            or any(type(q[k]) is not int for k in ("rev","days","anchor","mark"))
            or q["rev"] != value["rev"]+1 or not 1 <= q["days"] <= (30 if q["ramadan"] else 365)
            or not valid_day(q["start"]) or not "1900-01-01" <= q["start"] <= "2199-12-31"
            or q["goal"] not in ("full","half","second","double","range","chapters")
            or q["mode"] not in ("keep","extra","spread")
            or q["layout"] not in ("single","prayers","fajr","iftar","custom")
            or not isinstance(q["reciter"],str) or q["reciter"] not in RECITERS
            or not all(isinstance(q[k],str) and valid_verse(q[k]) for k in ("from","to"))):
        raise ValueError("Controleer de instellingen van je leesplan.")
    if q["ramadan"]:
        h = convert(date.fromisoformat(q["start"]),load_table())
        if not h or (h["month"], h["day"]) != (9,1):
            raise ValueError("Ramadan begint op 1 Ramadan volgens Umm al-Qura.")
    chapters, moments = q["chapters"], q["times"]
    if (not isinstance(chapters,list) or len(chapters)>114
            or any(type(c) is not int or not 1<=c<=114 for c in chapters)
            or sorted(set(chapters)) != chapters or bool(chapters) != (q["goal"]=="chapters")
            or q["perChapter"] and len(chapters) != q["days"]):
        raise ValueError("Ongeldige soerakeuze.")
    valid_lengths = {"single":(1,), "custom":range(1,9)}.get(q["layout"],(0,))
    if (not isinstance(moments,list) or len(moments) not in valid_lengths
            or any(not isinstance(t,str) or not re.fullmatch(CLOCK,t) for t in moments)
            or sorted(set(moments)) != moments):
        raise ValueError("Ongeldige tijden.")
    total = size(q)
    if (not 0 <= q["mark"] < total or q["days"] > total or not 0 <= q["anchor"] < q["days"]
            or q["mode"] != "spread" and (q["anchor"] or q["base"])):
        raise ValueError("Ongeldige leesplanning.")
    done = indices(q["done"], total)
    if (not indices(q["base"],total) <= done
            or done and q["start"] > today.isoformat()
            or q["readDay"] != "" and (not valid_day(q["readDay"]) or q["readDay"] > today.isoformat())
            or q["seen"] != "" and (not isinstance(q["seen"],str)
                 or not re.fullmatch(r"\d{4}-\d{2}-\d{2}@"+CLOCK,q["seen"]))):
        raise ValueError("Ongeldige voortgang.")
    progress["journey"] = q
