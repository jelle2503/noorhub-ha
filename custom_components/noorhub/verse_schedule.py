"""Weekly Quran Studio recitations. Only resolve recordings from trusted catalogues."""
import re

from .const import CHAPTER_TRACKS
from .profiles import VERSE_COUNTS, valid_verse

# Complete Arabic verse editions from https://everyayah.com/recitations_ayat.html
RECITERS = {
    "Abdul_Basit_Mujawwad_128kbps": "Abdul Basit Mujawwad",
    "Abdul_Basit_Murattal_192kbps": "Abdul Basit Murattal",
    "Abdullah_Basfar_192kbps": "Abdullah Basfar",
    "Abdullah_Matroud_128kbps": "Abdullah Matroud",
    "ahmed_ibn_ali_al_ajamy_128kbps": "Ahmed Ibn Ali Al Ajamy",
    "Ahmed_Neana_128kbps": "Ahmed Neana",
    "Akram_AlAlaqimy_128kbps": "Akram Al Alaqimy",
    "Hudhaify_128kbps": "Ali Al-Hudhaify",
    "Ali_Hajjaj_AlSuesy_128kbps": "Ali Hajjaj AlSuesy",
    "Ali_Jaber_64kbps": "Ali Jaber",
    "Ayman_Sowaid_64kbps": "Ayman Sowaid",
    "aziz_alili_128kbps": "Aziz Alili",
    "Fares_Abbad_64kbps": "Fares Abbad",
    "Hani_Rifai_192kbps": "Hani Rifai",
    "Husary_Muallim_128kbps": "Husary (Muallim)",
    "Husary_128kbps_Mujawwad": "Husary Mujawwad",
    "Ibrahim_Akhdar_32kbps": "Ibrahim Akhdar",
    "khalefa_al_tunaiji_64kbps": "Khalefa Al-Tunaiji",
    "MaherAlMuaiqly128kbps": "Maher Al Muaiqly",
    "mahmoud_ali_al_banna_32kbps": "Mahmoud Ali Al-Banna",
    "Husary_128kbps": "Mahmoud Khalil Al-Husary",
    "Minshawy_Mujawwad_192kbps": "Minshawy Mujawwad",
    "Minshawy_Murattal_128kbps": "Minshawy Murattal",
    "Alafasy_128kbps": "Mishary Rashid Alafasy",
    "Mohammad_al_Tablaway_128kbps": "Mohammad al Tablaway",
    "Muhammad_AbdulKareem_128kbps": "Muhammad AbdulKareem",
    "Muhammad_Ayyoub_128kbps": "Muhammad Ayyoub",
    "Muhammad_Jibreel_128kbps": "Muhammad Jibreel",
    "Muhsin_Al_Qasim_192kbps": "Muhsin Al Qasim",
    "Nabil_Rifa3i_48kbps": "Nabil Al-Rifai",
    "Nasser_Alqatami_128kbps": "Nasser Alqatami",
    "Ghamadi_40kbps": "Saad Al-Ghamdi",
    "Sahl_Yassin_128kbps": "Sahl Yassin",
    "Salaah_AbdulRahman_Bukhatir_128kbps": "Salaah AbdulRahman Bukhatir",
    "Salah_Al_Budair_128kbps": "Salah Al Budair",
    "Yaser_Salamah_128kbps": "Yaser Salamah"
}


def edit_rule(rules, change, allowed):
    if not isinstance(change, dict) or set(change) != {"before", "after"}:
        raise ValueError("Ongeldige versplanning")
    before, after = change["before"], change["after"]
    identity = after if after is not None else before
    if not isinstance(identity, dict) or not isinstance(identity.get("id"), str) or not re.fullmatch(r"[a-f0-9]{32}", identity["id"]):
        raise ValueError("Ongeldige versplanning")
    index = next((i for i, row in enumerate(rules) if row["id"] == identity["id"]), len(rules))
    current = rules[index] if index < len(rules) else None
    if before != current:
        raise ValueError("De planning is gewijzigd. Open de regel opnieuw.")
    result = list(rules)
    if after is None:
        result.pop(index)
        return result
    fields = {"id", "enabled", "days", "time", "verse", "reciter", "speaker"}
    if set(after) not in (fields, fields | {"end_verse"}, fields | {"mode"}):
        raise ValueError("Vul alle velden van de versplanning in.")
    days = after["days"]
    if (type(after["enabled"]) is not bool or not isinstance(days, list) or not days or
            any(type(day) is not int or not 0 <= day < 7 for day in days) or
            not isinstance(after["time"], str) or not re.fullmatch(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]", after["time"]) or
            not valid_verse(after["verse"]) or not isinstance(after["reciter"], str)):
        raise ValueError("Kies weekdagen, tijd, vers en reciteur.")
    chapter, start = map(int, after["verse"].split(":"))
    if "mode" in after:
        if (after["mode"] != "chapter" or start != 1 or
                chapter not in CHAPTER_TRACKS.get(after["reciter"], {})):
            raise ValueError("Kies een beschikbare opname van de hele soera.")
    else:
        last = after.get("end_verse", start)
        if (after["reciter"] not in RECITERS or type(last) is not int or
                not start <= last <= VERSE_COUNTS[chapter - 1]):
            raise ValueError("Kies een geldig versbereik en een reciteur.")
    if not isinstance(after["speaker"], str) or (after["speaker"] not in allowed and
            not (current and not after["enabled"] and after["speaker"] == current["speaker"])):
        raise ValueError("Kies een speaker uit de algemene instellingen.")
    row = {**after, "days": sorted(set(days))}
    if row["enabled"] and any(other["id"] != row["id"] and other["enabled"] and
            other["time"] == row["time"] and other["speaker"] == row["speaker"] and
            set(other["days"]).intersection(row["days"]) for other in rules):
        raise ValueError("Op deze speaker staat al een vers gepland op dit tijdstip.")
    if index == len(rules) and len(rules) >= 128:
        raise ValueError("Er zijn maximaal 128 regels mogelijk.")
    result[index:index+1] = [row]
    return result


def due_rules(rules, now, ledger, owner=None):
    for row in rules:
        if row["enabled"] and now.weekday() in row["days"] and now.strftime("%H:%M") == row["time"]:
            # The repeated hour when daylight saving ends has one local occurrence.
            old_key = f"verse:{row['id']}:{now.date()}:{row['time']}"
            key = f"{old_key}:{owner}" if owner else old_key
            if old_key not in ledger and key not in ledger:
                yield key, row


def reference(row):
    """Compact public reference without speaker or household details."""
    chapter, start = map(int, row["verse"].split(":"))
    last = VERSE_COUNTS[chapter - 1] if row.get("mode") == "chapter" else row.get("end_verse", start)
    return row["verse"] if last == start else f"{row['verse']}–{last}"


def recording(row):
    chapter, ayah = map(int, row["verse"].split(":"))
    if row.get("mode") == "chapter":
        path = CHAPTER_TRACKS[row["reciter"]][chapter]
        return "https://media.assabile.com" + path if path.startswith("/") else path
    return f"https://everyayah.com/data/{row['reciter']}/{chapter:03}{ayah:03}.mp3"
