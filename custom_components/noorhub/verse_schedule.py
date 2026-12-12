"""Weekly Quran Studio recitations use one EveryAyah recording per verse."""
import re

from .profiles import valid_verse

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
    if not isinstance(identity, dict) or not re.fullmatch(r"[a-f0-9]{32}", str(identity.get("id", ""))):
        raise ValueError("Ongeldige versplanning")
    index = next((i for i, row in enumerate(rules) if row["id"] == identity["id"]), len(rules))
    current = rules[index] if index < len(rules) else None
    if before != current:
        raise ValueError("De planning is gewijzigd. Open de regel opnieuw.")
    result = list(rules)
    if after is None:
        result.pop(index)
        return result
    if set(after) != {"id", "enabled", "days", "time", "verse", "reciter", "speaker"}:
        raise ValueError("Vul alle velden van de versplanning in.")
    days = after["days"]
    if (type(after["enabled"]) is not bool or not isinstance(days, list) or not days or
            any(type(day) is not int or not 0 <= day < 7 for day in days) or
            not isinstance(after["time"], str) or not re.fullmatch(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]", after["time"]) or
            not valid_verse(after["verse"]) or not isinstance(after["reciter"], str) or after["reciter"] not in RECITERS):
        raise ValueError("Kies weekdagen, tijd, vers en reciteur.")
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


def due_rules(rules, now, ledger):
    for row in rules:
        if row["enabled"] and now.weekday() in row["days"] and now.strftime("%H:%M") == row["time"]:
            # The repeated hour when daylight saving ends has one local occurrence.
            key = f"verse:{row['id']}:{now.date()}:{row['time']}"
            if key not in ledger:
                yield key, row


def recording(row):
    chapter, ayah = map(int, row["verse"].split(":"))
    return f"https://everyayah.com/data/{row['reciter']}/{chapter:03}{ayah:03}.mp3"
