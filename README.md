# NoorHub for Home Assistant

![NoorHub](custom_components/noorhub/brand/icon.png)

Bring prayer times, a prayer countdown, the Hijri calendar and optional audio to a shared home display. Choose your mosque or prayer source and the speakers to use. Audio starts disabled. Basic is free. See [plans and activation](#plans-and-activation) and [network connections](#network-connections) before installing.

## Installation

Requires Home Assistant 2026.11 or newer and an administrator account. Create a backup first. If you already run a previous private build of NoorHub, finish any pending update or rollback first. Do not install two copies under the same domain. Migration was tested only in an isolated environment. Keep your existing installation until you have verified a restore on a separate instance. Do not mix the private updater with Marketplace updates.

[![Open NoorHub in Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=jelle2503&repository=noorhub-ha&category=integration)

1. Open the link, confirm the repository if prompted, install NoorHub and restart Home Assistant when prompted.
2. [Add the NoorHub integration](https://my.home-assistant.io/redirect/config_flow_start/?domain=noorhub) or go to Settings → Devices & services → Add integration → NoorHub.
3. Open NoorHub in the sidebar. Set your language and prayer source, check the times against your mosque, then select optional speakers. Test at low volume before enabling scheduled audio.

No YAML, separate Manager app or additional updater is required. Administrators can use the NoorHub inbox to review changes and install the version offered by Marketplace. Confirm the restart separately. Home Assistant manages packages and backups. If NoorHub is missing, verify installation, restart Home Assistant and refresh the browser. To uninstall, remove the integration entry, remove the package in Marketplace and restart.

**Upgrading to 0.8.9.** Review any custom Home Assistant automations or dashboards using NoorHub sensors before updating. The ten sensors and the legacy NoorHub Core update entity are removed. Built-in schedules, prayer sources and the Marketplace controls remain available.

**Optional beta updates.** Stable is the default. Choose your channel under **NoorHub → Settings → Updates**. On older versions, use Home Assistant. For an installed Marketplace copy, open **Settings → Devices & services → Marketplace → NoorHub**, enable the disabled **Pre-release** entity and turn on its switch. Updates appear in **Settings → Updates**. Back up before installing. Turning the switch off stops future beta offers and does not roll back an installed version.

## Installatie in het Nederlands

Maak eerst een back-up. Open de knop hierboven, bevestig de bron en installeer NoorHub. Herstart Home Assistant als daarom wordt gevraagd. Ga naar **Instellingen → Apparaten & diensten → Integratie toevoegen → NoorHub**. Open daarna **NoorHub** in de zijbalk en kies je taal, moskee en eventueel je speakers. Controleer de tijden en test het geluid op laag volume. Je hebt geen aparte Manager nodig. Als beheerder kun je in Berichten de wijzigingen bekijken en de aangeboden Marketplace-versie installeren. Bevestig de herstart apart. Home Assistant beheert de installatie en back-ups. Installeer deze versie nog niet over een bestaande privé-installatie. De overstap is alleen in een testomgeving gecontroleerd. Test eerst het terugzetten van je back-up op een aparte installatie. Gebruik de privé-updater en Marketplace niet naast elkaar.

**Overstap naar 0.8.9.** Controleer vóór de update of eigen Home Assistant-automatiseringen of dashboards NoorHub-sensoren gebruiken. De tien sensoren en de oude update-entiteit NoorHub Core verdwijnen. De ingebouwde planning, gebedsbronnen en bediening via Marketplace blijven beschikbaar.

**Optioneel bètakanaal.** Standaard ontvang je stabiele versies. Kies je kanaal bij **NoorHub → Instellingen → Updates**. Gebruik op oudere versies de instellingen van Home Assistant. Open bij een Marketplace-installatie **Instellingen → Apparaten en diensten → Marketplace → NoorHub**. Schakel eerst de uitgeschakelde entiteit **Pre-release** in en zet daarna de schakelaar aan. Nieuwe versies verschijnen onder **Instellingen → Updates**. Maak voor installatie een back-up. Uitschakelen stopt nieuwe bèta-aanbiedingen. De geïnstalleerde versie blijft staan.

## Plans and activation

**Basic is free.** Prayer times, the prayer countdown, the standard adhan and Quran playback work without a licence. One optional licence covers one installation. The totals below count module permissions for a new installation. Each plan includes the preceding plan. Monthly and annual terms grant the same permissions.

| Plan | Total | Personal features | Monthly | Annual |
| --- | ---: | --- | ---: | ---: |
| Basic | 15 | Everyday features | Free | Free |
| Plus | 23 | One profile selected by an administrator | €4.99 | €49.90 |
| Family | 29 | All profiles in the household | €8.99 | €89.90 |

Both **Tahajjud Planner** and **Sunnah Fasting Planner** require Plus or Family, including their classic layouts and alarms. Basic can preview the layouts. The standard adhan and speaker groups stay free. Automatic Al-Kahf playback and separate volume levels per speaker are included from Plus.

Existing installations retain their earlier free access to Kennispaden, Gezinscompetitie, Koranwekker, TV-schermtijd, Quran Journey and Sierah, and their existing audio options. The table lists additions using the Dutch module names.

| Plan | Modules added | Appearance |
| --- | --- | --- |
| **Basic** | Prayer Journey, Live Quran Radio, Quran Studio, Dagelijkse Hadith, Islamitische kalender, Tasbih & Dhikr, Adhkar¹, Dua Library, Jumu'ah Experience, Zakat Center, Wall Display, Ayah of the Day, Control Center, Hadith-bibliotheek, Sadaqah | Six standard themes and classic headers and card layouts |
| **Plus** | All of Basic plus Ramadan Command Center, Quran Journey, Sierah, Hifz Academy, Tahajjud Planner, Sunnah Fasting Planner, Koranwekker, Kennispaden | Custom colours, three Signature themes, five additional header styles and optional layouts for the calendar, Prayer Journey, Tahajjud Planner, Sunnah Fasting Planner, Jumu’ah Experience, the Hadith Library and Live Quran Radio |
| **Family** | All of Plus plus TV-schermtijd, Family Focus, Prayer Atmosphere, Gezinsquiz², NoorHub Kids, Gezinscompetitie | Same as Plus |

¹ The public package omits the additional Dua and Adhkar source pack. The base Dua Library remains available. Guided Adhkar sessions and recordings that need that pack are unavailable.

² Family includes the quiz module permission. The pilot question bank is excluded, so you cannot play the quiz in this build. A paid code does not add either content pack.

**Getting a plan.** Basic works without a store account. [Noormarket](https://shop.noorhubhome.com/) lists the optional plans. If a product says “Coming soon”, the price is for information and you cannot order it yet. Never post an installation ID, licence code or order details in a public issue.

If automatic activation is offered, the owner can select a plan in Subscription and pay on the external checkout page. Otherwise use the manual steps below.

1. With store access, choose Plus ([monthly](https://shop.noorhubhome.com/products/noorhub-plus) or [annual](https://shop.noorhubhome.com/products/noorhub-plus-jaar)) or Family ([monthly](https://shop.noorhubhome.com/products/noorhub-family) or [annual](https://shop.noorhubhome.com/products/noorhub-family-jaar)). Check the price and term in the store. NoorHub does not take payments in Home Assistant.
2. As an administrator, open **NoorHub → Subscription** and copy your **Installation ID**. Sign in to the [Noormarket licence portal](https://shop.noorhubhome.com/apps/noorhub) with the account used for the order. Enter the ID and confirm the installation.
3. Paste the signed code into **Activate license** and enable the desired modules under **Modules**. Verification uses the public key bundled with the integration and works offline. The code only works for the linked installation. Private pilot codes are not valid here.
4. When a code expires, Basic stays available. Retrieve a new code for a renewed term and re-enable any paid automation you still want. Removing a code locally does not cancel a store contract.

### Abonnement in het Nederlands

Eén licentie geldt voor één NoorHub-installatie. De aantallen geven aan tot hoeveel modules je toegang krijgt bij een nieuwe installatie.

| Pakket | Modules | Voor wie | Per maand | Per jaar |
| --- | ---: | --- | ---: | ---: |
| Basic | 15 | Dagelijks gebruik | Gratis | Gratis |
| Plus | 23 | Eén profiel dat de beheerder kiest | € 4,99 | € 49,90 |
| Family | 29 | Alle profielen in het huishouden | € 8,99 | € 89,90 |

**Plus** voegt acht modules toe aan Basic. De volledige Tahajjud Planner en Sunnah Fasting Planner vallen hieronder, ook de klassieke weergaven en wekkers. Basic toont hiervan voorbeelden. De gewone adhan en speakergroepen blijven gratis. Automatisch Al-Kahf afspelen en een apart volume per speaker zijn beschikbaar vanaf Plus.

**Family** voegt zes gezinsmodules toe aan Plus. Maand- en jaarlicenties bieden dezelfde toegang. Bestaande installaties behouden de eerder gratis modules Kennispaden, Gezinscompetitie, Koranwekker, TV-schermtijd, Quran Journey en Sierah en hun bestaande audiofuncties.

De aanvullende Dua- en Adhkar-bronnen en de vragenbank voor de Gezinsquiz ontbreken in deze openbare versie. Een licentie voegt die inhoud niet toe.

Voor Basic heb je geen winkelaccount nodig. [Noormarket](https://shop.noorhubhome.com/) toont de pakketten en prijzen. Bij “Binnenkort beschikbaar” kun je nog niet bestellen. Als automatische activatie beschikbaar is, kiest de eigenaar het pakket bij **NoorHub → Abonnement** en betaalt via de externe betaalpagina. Bij handmatige activatie kies je via de links hierboven je pakket en looptijd. Open als beheerder **NoorHub → Abonnement** en kopieer je **Installatie-ID**. Meld je met je bestelaccount aan bij het [licentieportaal](https://shop.noorhubhome.com/apps/noorhub), koppel die installatie en plak de ondertekende code bij **Licentie activeren**. Zet daarna de gewenste modules aan onder **Modules**.

NoorHub controleert de code lokaal. Bij afloop blijft Basic werken. Haal na verlenging een nieuwe code op en schakel de gewenste betaalde functies opnieuw in. Een licentie lokaal verwijderen beëindigt je abonnement in de winkel niet. Deel je code en installatie-ID nooit in een openbaar issue.

## Licensing and sources

NoorHub source code is available under [MPL-2.0](LICENSE). Third-party texts, translations, audio and other resources retain their own terms. See the [transliteration credits and CC BY-SA 4.0 notice](custom_components/noorhub/frontend/ayah/ROMANISATION.md).

<details>
<summary>Deutsch · Basic / Plus / Family</summary>

- **Basic** · 15 kostenlose Module für den Alltag
- **Plus** · 23 Module · Basic und 8 weitere für ein Profil · € 4,99 pro Monat / € 49,90 pro Jahr
- **Family** · 29 Module · Plus für alle Profile und 6 weitere Module · € 8,99 pro Monat / € 89,90 pro Jahr

Tahajjud Planner · Sunnah Fasting Planner

Beide Planer einschließlich der Wecker sind ab Plus verfügbar. Die öffentliche Version enthält weder die Quizfragen noch das zusätzliche Dua- und Adhkar-Paket.

</details>

<details>
<summary>Français · Basic / Plus / Family</summary>

- **Basic** · 15 modules gratuits au quotidien
- **Plus** · 23 modules · Basic et 8 modules de plus pour un profil · € 4,99 par mois / € 49,90 par an
- **Family** · 29 modules · Plus pour tous les profils et 6 modules de plus · € 8,99 par mois / € 89,90 par an

Tahajjud Planner · Sunnah Fasting Planner

Les deux planificateurs et leurs réveils sont inclus dès Plus. La version publique ne contient ni les questions du quiz ni le contenu supplémentaire Dua et Adhkar.

</details>

<details>
<summary>Español · Basic / Plus / Family</summary>

- **Basic** · 15 módulos gratuitos para el día a día
- **Plus** · 23 módulos · Basic y 8 más para un perfil · € 4,99 al mes / € 49,90 al año
- **Family** · 29 módulos · Plus para todos los perfiles y 6 módulos más · € 8,99 al mes / € 89,90 al año

Tahajjud Planner · Sunnah Fasting Planner

Los dos planificadores y sus alarmas están disponibles a partir de Plus. La versión pública no incluye las preguntas del concurso ni el contenido adicional de Dua y Adhkar.

</details>

<details>
<summary>Bahasa Indonesia · Basic / Plus / Family</summary>

- **Basic** · 15 modul gratis untuk sehari-hari
- **Plus** · 23 modul · Basic dan 8 modul tambahan untuk satu profil · € 4,99 per bulan / € 49,90 per tahun
- **Family** · 29 modul · Plus untuk semua profil dan 6 modul tambahan · € 8,99 per bulan / € 89,90 per tahun

Tahajjud Planner · Sunnah Fasting Planner

Kedua perencana beserta alarmnya tersedia mulai paket Plus. Versi publik tidak menyertakan bank soal kuis maupun paket tambahan doa dan zikir.

</details>

<details>
<summary>Türkçe · Basic / Plus / Family</summary>

- **Basic** · Günlük kullanım için 15 ücretsiz modül
- **Plus** · 23 modül · Basic ve bir profil için 8 ek modül · € 4,99 aylık / € 49,90 yıllık
- **Family** · 29 modül · Tüm profillere Plus ve 6 ek modül · € 8,99 aylık / € 89,90 yıllık

Tahajjud Planner · Sunnah Fasting Planner

Her iki planlayıcı ve alarmları Plus ve Family ile kullanılabilir. Herkese açık sürümde yarışma soru bankası ve ek dua ve zikir paketi bulunmaz.

</details>

<details>
<summary>العربية · Basic / Plus / Family</summary>

- **Basic** · 15 وحدة مجانية للاستخدام اليومي
- **Plus** · 23 وحدة · Basic و8 وحدات إضافية لملف واحد · € 4,99 شهريًا / € 49,90 سنوياً
- **Family** · 29 وحدة · Plus لجميع الملفات و6 وحدات إضافية · € 8,99 شهريًا / € 89,90 سنوياً

Tahajjud Planner · Sunnah Fasting Planner

تتوفر أداتا التخطيط ومنبّهاتهما بدءًا من Plus. لا تتضمن النسخة العامة بنك أسئلة المسابقة ولا الحزمة الإضافية للأدعية والأذكار.

</details>

<details>
<summary>اردو · Basic / Plus / Family</summary>

- **Basic** · روزمرہ استعمال کے لیے 15 مفت ماڈیول
- **Plus** · 23 ماڈیول · Basic کے ساتھ ایک پروفائل کے لیے 8 اضافی ماڈیول · € 4,99 فی مہینہ / € 49,90 سالانہ
- **Family** · 29 ماڈیول · تمام پروفائلز کے لیے Plus اور 6 اضافی ماڈیول · € 8,99 فی مہینہ / € 89,90 سالانہ

Tahajjud Planner · Sunnah Fasting Planner

دونوں پلانر اور ان کے الارم Plus اور Family میں دستیاب ہیں۔ عوامی ورژن میں کوئز کے سوالات اور دعاؤں اور اذکار کا اضافی مجموعہ شامل نہیں ہے۔

</details>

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
| Optional activation | When the owner opts in, the installation ID and the selected package and term go to the licence service. Checkout opens at Mollie. Linked installations check renewals online. | `api.noorhubhome.com`, `checkout.mollie.com`, `www.mollie.com`, `mollie.com` |
| Subscription, donations, setup and support | Following a store, activation, charity, setup or support link leaves the dashboard. The licence portal receives the ID you choose to enter there. | `shop.noorhubhome.com`, `ihhnl.org`, `my.home-assistant.io`, `github.com` |

Other reading references, credits and custom donation links open their own sites when selected. Prayer times come from the Home Assistant entities you configure. Those integrations, connected devices and HACS have their own network behaviour.

**Externe verbindingen.** De tabel vermeldt per functie de gebruikte diensten. De inbox controleert automatisch op nieuwe berichten. Een portret of radio-overzicht kan al bij het openen laden. De hadithteksten in alle negen talen staan in deze versie lokaal. De gekozen media en tafsir worden online opgehaald. Gebruiksstatistieken zijn apart instelbaar. Voor de controle van de licentiecode is geen internet nodig.

## Support

Review the [alarm credits](custom_components/noorhub/frontend/alarms/CREDITS.md) and [translation sources](custom_components/noorhub/frontend/ayah/editions.json).

[Report a problem](https://github.com/jelle2503/noorhub-ha/issues) with your Home Assistant and NoorHub versions. Remove tokens, names, private addresses and household details from logs before sharing.
