# NoorHub for Home Assistant

![NoorHub](custom_components/noorhub/brand/icon.png)

Bring prayer times, a prayer countdown, the Hijri calendar and optional audio to a shared home display. Choose your mosque or prayer source and the speakers to use. Audio starts disabled. Basic is free. See [plans and activation](#plans-and-activation) and [network connections](#network-connections) before installing.

## Installation

Requires Home Assistant 2026.11 or newer and an administrator account. Create a backup first. If you already run a previous private build of NoorHub, finish any pending update or rollback first. Do not install two copies under the same domain. Migration was tested only in an isolated environment. Keep your existing installation until you have verified a restore on a separate instance. Do not mix the private updater with Marketplace updates.

[![Open NoorHub in Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=jelle2503&repository=noorhub-ha&category=integration)

1. Open the link, confirm the repository if prompted, install NoorHub and restart Home Assistant when prompted.
2. [Add the NoorHub integration](https://my.home-assistant.io/redirect/config_flow_start/?domain=noorhub) or go to Settings → Devices & services → Add integration → NoorHub.
3. Open NoorHub in the sidebar. Set your language and prayer source, check the times against your mosque, then select optional speakers. Test at low volume before enabling scheduled audio.

No YAML, separate Manager app or additional updater is required. Use Home Assistant for updates and backups. If NoorHub is missing, verify installation, restart Home Assistant and refresh the browser. To uninstall, remove the integration entry, remove the package in Marketplace and restart.

**Optional beta updates.** Stable is the default. For an installed Marketplace copy, open **Settings → Devices & services → Marketplace → NoorHub**, enable the disabled **Pre-release** entity and turn on its switch. Updates appear in **Settings → Updates**. Back up before installing. Turning the switch off stops future beta offers and does not roll back an installed version.

## Installatie in het Nederlands

Maak eerst een back-up. Open de knop hierboven, bevestig de bron en installeer NoorHub. Herstart Home Assistant als daarom wordt gevraagd. Ga naar **Instellingen → Apparaten & diensten → Integratie toevoegen → NoorHub**. Open daarna **NoorHub** in de zijbalk en kies je taal, moskee en eventueel je speakers. Controleer de tijden en test het geluid op laag volume. Je hebt geen aparte Manager nodig. Gebruik Home Assistant voor updates. Installeer deze versie nog niet over een bestaande privé-installatie. De overstap is alleen in een testomgeving gecontroleerd. Test eerst het terugzetten van je back-up op een aparte installatie. Gebruik de privé-updater en Marketplace niet naast elkaar.

**Optioneel bètakanaal.** Standaard ontvang je stabiele versies. Open bij een Marketplace-installatie **Instellingen → Apparaten en diensten → Marketplace → NoorHub**. Schakel eerst de uitgeschakelde entiteit **Pre-release** in en zet daarna de schakelaar aan. Nieuwe versies verschijnen onder **Instellingen → Updates**. Maak voor installatie een back-up. Uitschakelen stopt nieuwe bèta-aanbiedingen. De geïnstalleerde versie blijft staan.

## Plans and activation

**Basic is free.** Prayer times, the prayer countdown, the standard adhan and Quran playback work without a licence. One optional licence covers one installation. Each row lists what that plan adds. The names match the Dutch module list.

| Plan | Modules added | Appearance |
| --- | --- | --- |
| **Basic** | Prayer Journey, Live Quran Radio, Quran Studio, Quran Journey, Dagelijkse Hadith, TV-schermtijd, Islamitische kalender, Tasbih & Dhikr, Adhkar¹, Dua Library, Jumu'ah Experience, Zakat Center, Wall Display, Ayah of the Day, Koranwekker, Control Center, Kennispaden, Hadith-bibliotheek, Gezinscompetitie, Sadaqah, Sierah | Six standard themes |
| **Plus** | All of Basic plus Ramadan Command Center, Tahajjud Planner, Hifz Academy, Sunnah Fasting Planner | Custom colours and three Signature themes |
| **Family** | All of Plus plus Family Focus, Prayer Atmosphere, Gezinsquiz², NoorHub Kids | Same as Plus |

¹ The public package omits the additional Dua and Adhkar source pack. The base Dua Library remains available. Guided Adhkar sessions and recordings that need that pack are unavailable.

² Family includes the quiz module permission. The pilot question bank is excluded, so you cannot play the quiz in this build. A paid code does not add either content pack.

**Getting a plan.** Basic works without a store account. [Noormarket](https://shop.noorhubhome.com/) lists the optional plans. If a product says “Coming soon”, the price is for information and you cannot order it yet. Never post an installation ID, licence code or order details in a public issue.

1. With store access, choose Plus ([monthly](https://shop.noorhubhome.com/products/noorhub-plus) or [annual](https://shop.noorhubhome.com/products/noorhub-plus-jaar)) or Family ([monthly](https://shop.noorhubhome.com/products/noorhub-family) or [annual](https://shop.noorhubhome.com/products/noorhub-family-jaar)). Check the price and term in the store. NoorHub does not take payments in Home Assistant.
2. As an administrator, open **NoorHub → Subscription** and copy your **Installation ID**. Sign in to the [Noormarket licence portal](https://shop.noorhubhome.com/apps/noorhub) with the account used for the order. Enter the ID and confirm the installation.
3. Paste the signed code into **Activate license** and enable the desired modules under **Modules**. Verification uses the public key bundled with the integration and works offline. The code only works for the linked installation. Private pilot codes are not valid here.
4. When a code expires, Basic stays available. Retrieve a new code for a renewed term and re-enable any paid automation you still want. Removing a code locally does not cancel a store contract.

### Abonnement in het Nederlands

**Basic is gratis.** De tabel hierboven noemt alle modules per pakket. Plus bevat ook Basic. Family bevat ook Plus. De aanvullende Dua- en Adhkar-bronnen en de vragenbank voor de Gezinsquiz ontbreken in deze openbare versie. Een licentie voegt die inhoud niet toe.

Voor Basic heb je geen winkelaccount nodig. [Noormarket](https://shop.noorhubhome.com/) toont de pakketten en prijzen. Bij “Binnenkort beschikbaar” kun je nog niet bestellen. Zodra de verkoop opent, kies je via de links hierboven Plus of Family per maand of per jaar. Open als beheerder **NoorHub → Abonnement** en kopieer je **Installatie-ID**. Meld je met je bestelaccount aan bij het [licentieportaal](https://shop.noorhubhome.com/apps/noorhub), koppel die installatie en plak de ondertekende code bij **Licentie activeren**. Zet daarna de gewenste modules aan onder **Modules**.

NoorHub controleert de code lokaal. Bij afloop blijft Basic werken. Haal na verlenging een nieuwe code op en schakel de gewenste betaalde functies opnieuw in. Een licentie lokaal verwijderen beëindigt je abonnement in de winkel niet. Deel je code en installatie-ID nooit in een openbaar issue.

## Licensing and sources

NoorHub source code is available under [MPL-2.0](LICENSE). Third-party texts, translations, audio and other resources retain their own terms. See the [transliteration credits and CC BY-SA 4.0 notice](custom_components/noorhub/frontend/ayah/ROMANISATION.md).

## Network connections

Settings, the licence check and the bundled reading collections run in Home Assistant. The panel, Home Assistant and selected media devices can make the connections below. An external host can see the requesting IP address and the requested resource. A speaker or TV may fetch the media itself, and streams can redirect to a delivery network.

| Feature | When a connection is made | Hosts |
| --- | --- | --- |
| Inbox, feedback and usage statistics | The inbox checks for new replies and announcements automatically. Sending a report shares the entered content, module and version. If enabled, statistics use separate identifiers for installation activity and optional daily module counts. | `noorhubhome.com` |
| Sierah | The 33 lessons and questions are stored locally in nine languages. The translations are drafts pending review. Following a reference or biography link opens the selected external site. | `data.quranacademy.com`, `eweb.furman.edu`, `www.hadithcollection.app`, `sunnah.com`, `hadeethenc.com`, `hadithe.de`, `hadith.one`, `quran.com`, `quranenc.com`, `islamhouse.com`, `d1.islamhouse.com`, `islamansiklopedisi.org.tr` |
| Daily Hadith, Hadith Library and study paths | This release reads the Dutch corpus and eight other language packs locally. Opening a source link visits HadeethEnc. In **0.8.0** the daily card also requested a translation automatically for languages other than Dutch. | `hadeethenc.com` |
| Quran Studio, Hifz, Friday recitation and Live Quran Radio | Showing a reciter can load a portrait. Opening radio can request station information. Playing a recording loads the selected audio. | `www.assabile.com`, `media.assabile.com`, `cdn.mp3quran.net`, `upload.wikimedia.org` |
| Verse playback, Quran Journey, verse schedules and alarms | Playing or scheduling individual verses can request reciter and verse files. | `everyayah.com` |
| Adhan | Preview, speaker test or scheduled playback of the default or selected recording. Custom audio uses the address you provide. | `cdn.aladhan.com`, `archive.org`, `media.assabile.com` |
| Tafsir | Expanding the commentary requests the chosen edition and verse. Source links open the corresponding provider. | `api.quran.com`, `quranenc.com`, `quran.com` |
| NoorHub Live | Starting Makkah or Madinah Live requests the current stream address and video segments. | `aloula.faulio.com`, `live.kwikmotion.com` |
| Additional Dua audio | Only with the separate source pack, when playing a supported recording. | `audio.opendua.org` |
| Subscription, donations, setup and support | Following a store, activation, charity, setup or support link leaves the dashboard. The licence portal receives the ID you choose to enter there. | `shop.noorhubhome.com`, `ihhnl.org`, `my.home-assistant.io`, `github.com` |

Other reading references, credits and custom donation links open their own sites when selected. Prayer times come from the Home Assistant entities you configure. Those integrations, connected devices and HACS have their own network behaviour.

**Externe verbindingen.** De tabel vermeldt per functie de gebruikte diensten. De inbox controleert automatisch op nieuwe berichten. Een portret of radio-overzicht kan al bij het openen laden. De hadithteksten in alle negen talen staan in deze versie lokaal. De gekozen media en tafsir worden online opgehaald. Gebruiksstatistieken zijn apart instelbaar. Voor de controle van de licentiecode is geen internet nodig.

## Support

Review the [alarm credits](custom_components/noorhub/frontend/alarms/CREDITS.md) and [translation sources](custom_components/noorhub/frontend/ayah/editions.json).

[Report a problem](https://github.com/jelle2503/noorhub-ha/issues) with your Home Assistant and NoorHub versions. Remove tokens, names, private addresses and household details from logs before sharing.
