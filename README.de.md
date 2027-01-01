# NoorHub · Deutsch

## Neu in 1.0.11

- **Über Abonnement bezahlen** — Jedes Familienmitglied kann in Home Assistant das Abonnement öffnen. Prüfe Betrag und Verlängerung auf der NoorHub-Zahlungsseite. Mollie wickelt die Zahlung ab.
- **Auf einem anderen Gerät bezahlen** — Scanne den QR-Code auf der Zahlungskarte mit dem Handy. Der Zahlungslink gilt 15 Minuten.
- **Mein NoorHub** — Bei aktivem Mollie-Abo kann der Eigentümer unter Abonnement ein bestehendes Noormarket-Konto verknüpfen. Der Code gilt zehn Minuten. Dort sind Geräte, Zahlungen und Verlängerung einsehbar.
- **Konto trennen** — Der Eigentümer kann unter Abonnement die Kontoverknüpfung aufheben. Die automatische Verlängerung bleibt unverändert.
- **Gemeinsamer Familienbildschirm** — Auf einem vorbereiteten Heimset erkennst du den gemeinsamen Bildschirm unter Willkommen und Einstellungen. Beim Verlassen wird die Verwaltung wieder gesperrt.
- **Mehrere persönliche Geräte** — Kopple in der Verwaltung Handy und Tablet mit demselben Profil. Nach dem Festlegen deiner PIN stehen Privat und deine TV-Zeit auf jedem bestätigten Gerät bereit. Die Verwaltung erfordert eine eigene Freigabe.
- **Nach einem Neustart** — Beim Neustart des Mini-Computers wartet die Home Assistant-App auf NoorHub und dein Profil. Das Dashboard kehrt automatisch zurück.
- **Wall Display nach einem Update** — Das Tablet kann den Bildschirmschoner desselben Profils wiederherstellen. Bei Wiedergabe, offener Vorschau oder ungespeicherten Eingaben wartet NoorHub.
- **Modulnutzung** — Bei aktivierter Freigabe zählen standardmäßig alle Profile, auch auf bestehenden Installationen. Jedes Modul zählt pro Installation und Tag einmal, ohne Namen oder Profilcodes. Deaktivierte Freigaben bleiben aus.
- **Alle Nutzer berücksichtigen** — Unter Name und Datenschutz oder im Assistenten kann der Eigentümer nur die eigene Nutzung zählen lassen. Ungesendete gemeinsame Berichte entfallen. Frühere Summen bleiben erhalten.
- **Mobile Test-App koppeln** — Dieses Update unterstützt die separate NoorHub-Test-App für Android und iOS. Nutze zu Hause die Willkommenskarte zur ersten Aktivierung oder einen QR-Code oder Link für ein weiteres Gerät. Die App wird separat bereitgestellt.
- **Gerät trennen** — Trenne dein eigenes Handy in der Test-App unter Einstellungen → Persönlich. Das feste Familientablet und das letzte Wiederherstellungsgerät bleiben geschützt.
- **Geräterolle ändern** — Wechselt die Verwaltung zwischen gemeinsamer und persönlicher Nutzung, öffnet die Test-App beim Verbinden ein neues Dashboard. Private Fenster schließen sich. Die Kopplung bleibt erhalten.
- **App-Sperre** — Aktiviere unter Persönlich in der Test-App deine Gerätesperre. Entsperre nach jedem App-Wechsel erneut. Das gewährt keinen Verwaltungszugriff.
- **Familientablet am Strom** — Unter Persönlich in der Test-App kannst du den lokalen Familienbildschirm beim Laden eingeschaltet lassen. Im Akkubetrieb gelten die üblichen Einstellungen.
- **Neu verbinden** — Kurze Ausfälle zu Hause überbrückt die Test-App automatisch. Bei längeren Ausfällen siehst du den nächsten Versuch und kannst ihn selbst starten. Der lokale Familienbildschirm zeigt die Uhr weiter an.
- **Gebetserinnerung** — Wähle in der Test-App unter Persönlich → Benachrichtigungen fünf oder zehn Minuten Vorlauf. Die Erinnerung ist anfangs aus und funktioniert nur bei geöffneter App mit aktuellen Gebetszeiten.
- **Abonnement in der Test-App** — Die Karte Abonnement zeigt Paket und Module. Nur der berechtigte Eigentümer kann die Verlängerung stoppen. Zahlungen und Rabattcodes bleiben außerhalb der Test-App.

## Installation

Erstelle als Administrator zuerst ein Backup. Installiere NoorHub über den Marketplace, starte Home Assistant neu und füge NoorHub unter Geräte & Dienste hinzu. Prüfe die Gebetszeiten und teste den Ton bei niedriger Lautstärke.

### Wie aktualisiere ich NoorHub?

Verfügbare Updates erscheinen in deinem persönlichen Posteingang. Erstelle zuerst ein Backup. Entsperre als Administrator die Verwaltung in NoorHub und installiere das Update über Nachrichten oder Einstellungen. Bestätige den Neustart von Home Assistant separat.

## Abos

Basic ist kostenlos. Plus und Family gelten für alle Profile im Haushalt.

### Basic · 17 kostenlose Module

- Gebetszeiten und gemeinsamer Adhan
- Quran Studio und Live Quran Radio
- 245 Duas und 85 Adhkar in acht Einheiten
- Masjid Connect
- Mushaf

### Plus · 25 Module für alle Profile

- Alle Basic-Funktionen und acht weitere Module
- Tahajjud und Sunnah Fasting Planner
- Eigene Farben und Signature-Themen
- Übe mit 120 Lektionen in neun Sprachen. Lies die Quelle, wende sie an und wiederhole nach einem und sieben Tagen.

### Family · 29 Module für alle Profile

- Plus und 4 weitere Familienmodule
- Alle sehen Timer und Filmabend.
- Familienquiz mit 2.500 Fragen in neun Sprachen

### Nur in NoorHub

Öffne in Home Assistant über ein beliebiges Profil NoorHub → Abonnement. Wähle Plus oder Family mit Monats- oder Jahreszahlung. Prüfe Preis und automatische Verlängerung und zahle über Mollie. Nur der Home Assistant-Inhaber kann bei entsperrter Verwaltung kündigen. Teste Plus oder Family nach der Bestätigung 30 Tage lang. Per iDEAL kostet die Prüfung 0,01 €. Prüfe Betrag, ersten Einzug und Verlängerung. Öffnet sich die Zahlung nicht in der App, kopiere den Link in deinen Browser. Scanne den QR-Code auf der Zahlungskarte mit dem Handy. Der Zahlungslink gilt 15 Minuten. Zahlungen und Rabattcodes bleiben außerhalb der Test-App.

Nach der Zahlungsbestätigung aktiviert NoorHub deine Lizenz automatisch, auch bei Verlängerungen. Du brauchst keinen Code.

[Abos](https://noorhubhome.com/de/#licenties)

## Alle Module

### Basic – enthalten

- **Prayer Journey** — Gebetszeiten, Iqama, Countdown und Adhan. Eigene Favoriten für Fajr und die übrigen Gebete.
- **Masjid Connect** — Entdecke Moscheen, prüfe das Tagesprogramm und höre live zu. Wähle je Profil eine Moschee und aktiviere Hinweise und automatische Wiedergabe über das Zahnrad. Unter Meine Moschee für automatisches Abspielen und Lautsprecher einstellen. Leer lassen behält die Lautstärke.
- **Live-Koranradio** — Höre drei Live-Sender und sieh aktuelle sowie kommende Rezitationen.
- **Mushaf** — Im Koran-Bereich bieten alle Tarife 13 Ausgaben. Blättern oder direkt zur Sure springen. Wähle im Regal neun Assabile-Ausgaben mit ganzen Seiten und Originalrahmen.
- **Quran Studio** — Quran Studio spielt die nächste Sure desselben Rezitators ab.
- **99 Namen Allahs** — Ab Basic nach Name, Klang oder Sinn suchen. Vers je Name. Fünf Ansichten über ⚙. Favoriten und Lernkarten.
- **Daily Hadith** — Lies den täglichen Hadith mit Erläuterung und Quellenangabe.
- **Islamischer Kalender** — Hidschra-Datum aus MAWAQIT und Kalenderhinweise; künftige Daten können je nach Quelle und Region abweichen.
- **Tasbih & Dhikr** — Lokaler Zähler mit eigenem Ziel und optionalem Verlauf.
- **Adhkar** — Wähle aus 85 Adhkar in acht geführten Einheiten. Für die Aufnahmen brauchst du Internet.
- **Dua Library** — Durchsuche 245 Duas, prüfe die Quellen und speichere deine Favoriten.
- **Jumu'ah Experience** — Sieh dir die Zeit für das Freitagsgebet an und öffne Al-Kahf. Mit Plus oder Family kannst du die Rezitation automatisch abspielen lassen.
- **Zakat Center** — Zakatjahr schnell oder schrittweise prüfen. Gold- und Silbernisab vergleichen oder eingeben. Beträge verbergen. Beim Verlassen werden sie gelöscht.
- **Wall Display** — Wähle aus 11 Layouts und bis zu 67 Widgets je Profil. Steuere Live im Bildschirmschoner. Tippe für die Schließtaste. Nächstes Gebet zeigt in Widget und Galerie Stunden und Minuten, unter einer Stunde nur Minuten.
- **Ayah of the Day** — Koranvers-Karte mit Übersetzung und Rezitation.
- **Hadith-Bibliothek** — Suche nach Themen, prüfe die Quellen und speichere deine Favoriten.
- **Sadaqah** — Im Garten allein oder gemeinsam Gutes wählen. Tagesblume ohne Betrag.

### Zusätzlich mit Plus

- **Ramadan Command Center** — Übersicht über Suhur und Iftar mit einstellbarem optionalem Weckruf.
- **Quran Journey** — Erstelle einen Leseplan für Ramadan oder jede andere Zeit im Jahr.
- **Sira** — Das Leben des Propheten Muhammad ﷺ in 33 Lektionen.
- **Tahajjud Planner** — Weckzeit im letzten Nachtdrittel auch nach 120 Minuten. Der Wecker klingelt nur vor Fajr.
- **Hifz Academy** — Höre zu, rezitiere auswendig und plane deine nächste Wiederholung.
- **Sunnah Fasting Planner** — Plane freiwillige Fastentage und stelle einen Wecker für Suhur.
- **Koranwecker** — Lass dich von ausgewählten Versen wecken, auf Wunsch mit langsam steigender Lautstärke.
- **Lernpfade** — Übe mit 120 Lektionen in neun Sprachen. Lies die Quelle, wende sie an und wiederhole nach einem und sieben Tagen.

### Zusätzlich mit Family

- **Fernsehzeit** — Lege für jedes Familienmitglied einen eigenen Code und eine tägliche Fernsehzeit auf einem kompatiblen Fernseher fest.
- **Familienquiz** — Familienquiz mit 2.500 Fragen in neun Sprachen.
- **NoorHub Kids** — NoorHub Kids umfasst 155 Lektionen und zehn Abschlussprüfungen. Die unabhängige Prüfung der Übersetzungen und Lerninhalte steht noch aus.
- **Familienwettbewerb** — Entscheide selbst über deine Teilnahme und sieh die Punkte auf einer lokalen Rangliste.

[Anleitung, Verbindungen und Lizenzen](https://github.com/jelle2503/noorhub-ha#network-connections) · [NoorHub](https://noorhubhome.com/de/)
