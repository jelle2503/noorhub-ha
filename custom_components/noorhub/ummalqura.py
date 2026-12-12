"""Umm al-Qura month starts from ICU, shared with the dashboard (supports 1900–2099)."""
from bisect import bisect_right
from datetime import date
import json
from pathlib import Path

EPOCH=date(1970,1,1)


def load_table():
    return json.loads((Path(__file__).parent/"frontend"/"ummalqura.json").read_text(encoding="utf-8"))


def convert(day,table):
    ordinal=(day-EPOCH).days
    starts=table["starts"]
    index=bisect_right(starts,ordinal)-1
    if not 0<=index<len(starts)-1: return None
    year,month=divmod(table["month"]-1+index,12)
    return {"year":table["year"]+year,"month":month+1,"day":ordinal-starts[index]+1}
