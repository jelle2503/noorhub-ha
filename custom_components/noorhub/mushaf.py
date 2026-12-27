"""Private Mushaf reading state. Only the authenticated profile may write its own entries."""
import re

# Assabile print folios include any front matter. Interactive page ranges
# use Quranpedia /v2/surahs?mushaf=... in the respective numbering system.
PAGES = {
    "hafs": 604,
    "tajwid": 604,
    "warsh": 604,
    "qalun": 604,
    "maarifa": 604,
    "qatar": 604,
    "oman": 604,
    "koweit": 661,
    "diyanet": 605,
    "mohammadi": 638,
    "shamarly": 522,
    "indopak-15": 611,
    "indopak-16": 549
}
INTERACTIVE = {"hafs", "tajwid", "warsh", "qalun"}
HAFS = (
    (1, 1, 7), (2, 49, 286), (50, 76, 200), (77, 106, 176), (106, 127, 120),
    (128, 150, 165), (151, 176, 206), (177, 186, 75), (187, 207, 129), (208, 221, 109),
    (221, 235, 123), (235, 248, 111), (249, 255, 43), (255, 261, 52), (262, 267, 99),
    (267, 281, 128), (282, 293, 111), (293, 304, 110), (305, 312, 98), (312, 321, 135),
    (322, 331, 112), (332, 341, 78), (342, 349, 118), (350, 359, 64), (359, 366, 77),
    (367, 376, 227), (377, 385, 93), (385, 396, 88), (396, 404, 69), (404, 410, 60),
    (411, 414, 34), (415, 417, 30), (418, 427, 73), (428, 434, 54), (434, 440, 45),
    (440, 445, 83), (446, 452, 182), (453, 458, 88), (458, 467, 75), (467, 476, 85),
    (477, 482, 54), (483, 489, 53), (489, 495, 89), (496, 498, 59), (499, 502, 37),
    (502, 506, 35), (507, 510, 38), (511, 515, 29), (515, 517, 18), (518, 520, 45),
    (520, 523, 60), (523, 525, 49), (526, 528, 62), (528, 531, 55), (531, 534, 78),
    (534, 537, 96), (537, 541, 29), (542, 545, 22), (545, 548, 24), (549, 551, 13),
    (551, 552, 14), (553, 554, 11), (554, 555, 11), (556, 557, 18), (558, 559, 12),
    (560, 561, 12), (562, 564, 30), (564, 566, 52), (566, 568, 52), (568, 570, 44),
    (570, 571, 28), (572, 573, 28), (574, 575, 20), (575, 577, 56), (577, 578, 40),
    (578, 580, 31), (580, 581, 50), (582, 583, 40), (583, 584, 46), (585, 586, 42),
    (586, 586, 29), (587, 587, 19), (587, 589, 36), (589, 590, 25), (590, 590, 22),
    (591, 591, 17), (591, 592, 19), (592, 593, 26), (593, 594, 30), (594, 595, 20),
    (595, 595, 15), (595, 596, 21), (596, 596, 11), (596, 597, 8), (597, 597, 8),
    (597, 598, 19), (598, 598, 5), (598, 599, 8), (599, 599, 8), (599, 600, 11),
    (600, 600, 11), (600, 600, 8), (601, 601, 3), (601, 601, 9), (601, 601, 5),
    (602, 602, 4), (602, 602, 7), (602, 602, 3), (603, 603, 6), (603, 603, 3),
    (603, 603, 5), (604, 604, 4), (604, 604, 5), (604, 604, 6),
)
MADANI = (
    (1, 1, 7), (2, 49, 285), (50, 76, 200), (77, 106, 175), (106, 127, 122),
    (128, 150, 167), (151, 176, 206), (177, 186, 76), (187, 207, 130), (208, 221, 109),
    (221, 235, 121), (235, 248, 111), (249, 255, 44), (255, 261, 54), (262, 267, 99),
    (267, 281, 128), (282, 293, 110), (293, 304, 105), (305, 312, 99), (312, 321, 134),
    (322, 331, 111), (332, 341, 76), (342, 349, 119), (350, 359, 62), (359, 366, 77),
    (367, 376, 226), (377, 385, 95), (385, 396, 88), (396, 404, 69), (404, 410, 59),
    (411, 414, 33), (415, 417, 30), (418, 427, 73), (428, 434, 54), (434, 440, 46),
    (440, 445, 82), (446, 452, 182), (453, 458, 86), (458, 467, 72), (467, 476, 84),
    (477, 482, 53), (483, 489, 50), (489, 495, 89), (496, 498, 56), (499, 502, 36),
    (502, 506, 34), (507, 510, 39), (511, 515, 29), (515, 517, 18), (518, 520, 45),
    (520, 523, 60), (523, 525, 47), (526, 528, 61), (528, 531, 55), (531, 534, 77),
    (534, 537, 99), (537, 541, 28), (542, 545, 21), (545, 548, 24), (549, 551, 13),
    (551, 552, 14), (553, 554, 11), (554, 555, 11), (556, 557, 18), (558, 559, 12),
    (560, 561, 12), (562, 564, 31), (564, 566, 52), (566, 568, 52), (568, 570, 44),
    (570, 571, 30), (572, 573, 28), (574, 575, 18), (575, 577, 55), (577, 578, 39),
    (578, 580, 31), (580, 581, 50), (582, 583, 40), (583, 584, 45), (585, 586, 42),
    (586, 586, 29), (587, 587, 19), (587, 589, 36), (589, 590, 25), (590, 590, 22),
    (591, 591, 17), (591, 592, 19), (592, 593, 26), (593, 594, 32), (594, 595, 20),
    (595, 595, 15), (595, 596, 21), (596, 596, 11), (596, 597, 8), (597, 597, 8),
    (597, 598, 20), (598, 598, 5), (598, 599, 8), (599, 599, 9), (599, 600, 11),
    (600, 600, 10), (600, 600, 8), (601, 601, 3), (601, 601, 9), (601, 601, 5),
    (602, 602, 5), (602, 602, 6), (602, 602, 3), (603, 603, 6), (603, 603, 3),
    (603, 603, 5), (604, 604, 4), (604, 604, 5), (604, 604, 6),
)

def address(key):
    """Edition, edition:page, or edition:page:surah:ayah."""
    if not isinstance(key, str) or len(key) > 40:
        raise ValueError("Mushaf")
    edition, *parts = key.split(":")
    if (edition not in PAGES or len(parts) not in (0, 1, 3)
            or any(not re.fullmatch(r"[1-9][0-9]{0,2}", part) for part in parts)):
        raise ValueError("Mushaf")
    if parts and int(parts[0]) > PAGES[edition]:
        raise ValueError("Mushaf")
    if len(parts) == 3:
        page, chapter, verse = map(int, parts)
        if edition not in INTERACTIVE or chapter > 114:
            raise ValueError("Mushaf")
        limits = MADANI if edition in ("qalun", "warsh") else HAFS
        first, last, count = limits[chapter - 1]
        if not first <= page <= last or verse > count:
            raise ValueError("Mushaf")
    return edition


def update(progress, value):
    """Apply one operation, never accept a browser-supplied profile or a complete notebook."""
    if not isinstance(value, dict):
        raise ValueError("Mushaf")
    state = progress.get("mushaf", {})
    rev = value.get("rev")
    if type(rev) is not int or rev != state.get("rev", 0):
        raise ValueError("Mushaf")
    action, key = value.get("op"), value.get("key")
    edition = address(key)
    props = {"op", "key", "rev"}
    if action == "position" and set(value) == props and ":" in key:
        if state.get("last") == edition and state.get("positions", {}).get(edition) == key:
            return
        state = {**state, "last": edition, "positions": {**state.get("positions", {}), edition: key}}
    elif action == "voice" and set(value) == props | {"value"} and key in ("hafs", "tajwid"):
        # Two catalogues use the same IDs for different recordings.
        from .profiles import HIFZ_VOICES
        from .verse_schedule import RECITERS

        voice = value["value"]
        if not isinstance(voice, str):
            raise ValueError("Mushaf")
        source, _, reciter = voice.partition(":")
        if reciter not in {"assabile": HIFZ_VOICES, "everyayah": RECITERS}.get(source, {}):
            raise ValueError("Mushaf")
        state = {**state, "voice": voice}
    elif action in ("star", "note") and set(value) == props | {"value"}:
        saved = dict(state.get("saved", {}))
        entry = dict(saved.get(key, {}))
        item = value["value"]
        if action == "star":
            if type(item) is not bool:
                raise ValueError("Mushaf")
        else:
            if not isinstance(item, str) or len(item) > 2000 or "\x00" in item:
                raise ValueError("Mushaf")
            item = item.strip()
            item.encode("utf-8")
        if item:
            entry[action] = item
        else:
            entry.pop(action, None)
        if entry:
            saved[key] = entry
        else:
            saved.pop(key, None)
        if len(saved) > 1000 or sum(len(row.get("note", "")) for row in saved.values()) > 120000:
            raise ValueError("Mushaf")
        state = {**state, "saved": saved}
    else:
        raise ValueError("Mushaf")
    progress["mushaf"] = {**state, "rev": rev + 1}
