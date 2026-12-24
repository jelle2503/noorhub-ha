# NoorHub for Home Assistant

![NoorHub](custom_components/noorhub/brand/icon.png)

Bring prayer times, a prayer countdown, the Hijri calendar and optional audio to a shared home display. Connect a MAWAQIT mosque during setup and choose your speakers. Audio starts disabled. Basic is free. See [plans and activation](#plans-and-activation) and [network connections](#network-connections) before installing.

[Nederlands](README.nl.md) · [English](README.en.md) · [العربية](README.ar.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [اردو](README.ur.md)

## Installation

Requires Home Assistant 2026.11 or newer and an administrator account. Create a backup first. If you already run a previous private build of NoorHub, finish any pending update or rollback first. Do not install two copies under the same domain. Migration was tested only in an isolated environment. Keep your existing installation until you have verified a restore on a separate instance. Do not mix the private updater with Marketplace updates.

[![Open NoorHub in Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=jelle2503&repository=noorhub-ha&category=integration)

1. Open the link, confirm the repository if prompted, install NoorHub and restart Home Assistant when prompted.
2. [Add the NoorHub integration](https://my.home-assistant.io/redirect/config_flow_start/?domain=noorhub) or go to Settings → Devices & services → Add integration → NoorHub.
3. Open NoorHub in the sidebar. Set your language, connect the required MAWAQIT calendar and check the times against your mosque, then select optional speakers. Test at low volume before enabling scheduled audio.

No YAML, separate Manager app or additional updater is required. Every personal NoorHub inbox shows available updates and the changes in the installed version. An administrator with management unlocked can install the version offered by Marketplace from the inbox or Settings. Confirm the restart separately. Home Assistant manages packages and backups. If NoorHub is missing, verify installation, restart Home Assistant and refresh the browser. To uninstall, remove the integration entry, remove the package in Marketplace and restart.

**Optional beta updates.** Stable is the default. With early updates enabled, NoorHub checks every 30 minutes even when the dashboard is closed. Choose your channel under **NoorHub → Settings → Updates**. On older versions, use Home Assistant. For an installed Marketplace copy, open **Settings → Devices & services → Marketplace → NoorHub**, enable the disabled **Pre-release** entity and turn on its switch. Updates appear in **Settings → Updates**. Back up before installing. Turning the switch off stops future beta offers and does not roll back an installed version.

## Installatie in het Nederlands

Maak eerst een back-up. Open de knop hierboven, bevestig de bron en installeer NoorHub. Herstart Home Assistant als daarom wordt gevraagd. Ga naar **Instellingen → Apparaten & diensten → Integratie toevoegen → NoorHub**. Open daarna **NoorHub** in de zijbalk en kies je taal en eventueel je speakers. Koppel in de wizard de verplichte MAWAQIT-kalender van je moskee. Controleer de tijden en test het geluid op laag volume. Je hebt geen aparte Manager nodig. Iedereen met een persoonlijke inbox ziet de beschikbare update en kan na installatie de wijzigingen teruglezen. Als beheerder met ontgrendeld beheer kun je de aangeboden Marketplace-versie installeren via Berichten of Instellingen. Bevestig de herstart apart. Home Assistant beheert de installatie en back-ups. Installeer deze versie nog niet over een bestaande privé-installatie. De overstap is alleen in een testomgeving gecontroleerd. Test eerst het terugzetten van je back-up op een aparte installatie. Gebruik de privé-updater en Marketplace niet naast elkaar.

**Optioneel bètakanaal.** Standaard ontvang je stabiele versies. Met Vroege updates ingeschakeld controleert NoorHub ook bij een gesloten dashboard elke 30 minuten op nieuwe versies. Kies je kanaal bij **NoorHub → Instellingen → Updates**. Gebruik op oudere versies de instellingen van Home Assistant. Open bij een Marketplace-installatie **Instellingen → Apparaten en diensten → Marketplace → NoorHub**. Schakel eerst de uitgeschakelde entiteit **Pre-release** in en zet daarna de schakelaar aan. Nieuwe versies verschijnen onder **Instellingen → Updates**. Maak voor installatie een back-up. Uitschakelen stopt nieuwe bèta-aanbiedingen. De geïnstalleerde versie blijft staan.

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
| **Basic** | Prayer Journey, Live Quran Radio, Quran Studio, Dagelijkse Hadith, Islamitische kalender, Tasbih & Dhikr, Adhkar¹, Dua Library, Jumu'ah Experience, Zakat Center, Wall Display, Ayah of the Day, Control Center, Hadith-bibliotheek, Sadaqah | Six standard themes with light, dark or automatic mode, classic headers and card layouts |
| **Plus** | All of Basic plus Ramadan Command Center, Quran Journey, Sierah, Hifz Academy, Tahajjud Planner, Sunnah Fasting Planner, Koranwekker, Kennispaden | Custom colours, four Signature themes, five additional header styles and optional layouts for the calendar, Prayer Journey, Tahajjud Planner, Sunnah Fasting Planner, Jumu’ah Experience, Daily Hadith, the Hadith Library and Live Quran Radio |
| **Family** | All of Plus plus TV-schermtijd, Family Focus, Prayer Atmosphere, Gezinsquiz², NoorHub Kids, Gezinscompetitie | Same as Plus |

¹ Basic includes the 245 duas (three daily texts and 242 more) and 85 Adhkar entries with eight guided Adhkar sessions. Texts are stored locally. Recordings use an internet connection when played.

² Family includes all 2500 Dutch quiz questions and their translations into eight other languages. NoorHub Kids offers 155 lessons. The new translations and lessons await independent review. Choose Gezinsquiz in Modules to play. Every five questions the family can recall an earlier answer and discuss an example together. The 20 conversation prompts carry no points.

**Subscribe in NoorHub.** Basic is free and does not require a store account. As the Home Assistant owner, open your own profile, unlock management and go to **NoorHub → Subscription**. Choose Plus or Family and monthly or yearly billing. Review the price and automatic renewal, then pay via Mollie. Once payment is confirmed, NoorHub activates your licence automatically, including on renewal. No code is needed.

[Compare all plans](https://noorhubhome.com/en/#licenties)

<details>
<summary>Already bought a licence from Noormarket?</summary>

For an earlier order with a manual code, copy the **Installation ID** under **NoorHub → Subscription**, sign in to the [Noormarket licence portal](https://shop.noorhubhome.com/apps/noorhub) with the account used for the order and link the installation. If manual activation is available, paste your code into **Activate license**. Removing a code locally does not cancel a subscription. Never share your code, installation ID or order details in a public issue.

</details>

### Abonnement in het Nederlands

Eén licentie geldt voor één NoorHub-installatie. De aantallen geven aan tot hoeveel modules je toegang krijgt bij een nieuwe installatie.

| Pakket | Modules | Voor wie | Per maand | Per jaar |
| --- | ---: | --- | ---: | ---: |
| Basic | 15 | Dagelijks gebruik | Gratis | Gratis |
| Plus | 23 | Eén profiel dat de beheerder kiest | € 4,99 | € 49,90 |
| Family | 29 | Alle profielen in het huishouden | € 8,99 | € 89,90 |

**Plus** voegt acht modules toe aan Basic. De volledige Tahajjud Planner en Sunnah Fasting Planner vallen hieronder, ook de klassieke weergaven en wekkers. Basic toont hiervan voorbeelden. De gewone adhan en speakergroepen blijven gratis. Automatisch Al-Kahf afspelen en een apart volume per speaker zijn beschikbaar vanaf Plus.

**Family** voegt zes gezinsmodules toe aan Plus. Maand- en jaarlicenties bieden dezelfde toegang. Bestaande installaties behouden de eerder gratis modules Kennispaden, Gezinscompetitie, Koranwekker, TV-schermtijd, Quran Journey en Sierah en hun bestaande audiofuncties.

Met Family krijg je alle 2500 Nederlandse quizvragen en de vertalingen in acht andere talen. NoorHub Kids biedt 155 lessen. De nieuwe vertalingen en lessen wachten op onafhankelijke beoordeling. Kies **Gezinsquiz** bij **Modules** om te spelen. In **De Kennisreis** kijk je elke vijf vragen samen terug. Er zijn 2480 kennisvragen en 20 gespreksvragen zonder punten. Basic bevat 245 dua’s (de drie dagelijkse teksten en 242 extra dua’s) en 85 adhkar met acht begeleide sessies. Voor de opnamen en het openen van externe bronlinks is een internetverbinding nodig.

Basic biedt zes standaardthema’s met lichte, donkere of automatische weergave. Met Plus en Family stel je ook je eigen kleuren in en gebruik je de Signature-collectie.

**Een abonnement afsluiten in NoorHub.** Basic is gratis en werkt zonder winkelaccount. Open als eigenaar van Home Assistant je eigen profiel en ontgrendel het beheer. Ga in NoorHub naar **Abonnement** en kies Plus of Family. Kies maand- of jaarbetaling, controleer de prijs en de automatische verlenging en betaal via Mollie. Na de betaalbevestiging activeert NoorHub je licentie automatisch, ook bij verlenging. Je hoeft geen code in te voeren.

[Vergelijk alle pakketten](https://noorhubhome.com/#licenties)

<details>
<summary>Heb je eerder bij Noormarket een licentie gekocht?</summary>

Heb je voor die bestelling een handmatige code nodig? Kopieer dan je **Installatie-ID** bij **NoorHub → Abonnement**. Log met je bestelaccount in op het [licentieportaal](https://shop.noorhubhome.com/apps/noorhub) en koppel je installatie. Als handmatige activatie beschikbaar is, plak je de code bij **Licentie activeren**. Een code lokaal verwijderen beëindigt je abonnement niet. Deel je code, installatie-ID en bestelgegevens nooit in een openbaar bericht.

</details>

<details>
<summary>Deutsch · Basic / Plus / Family</summary>

- **Basic** · 15 kostenlose Module für den Alltag
- **Plus** · 23 Module · Basic und 8 weitere für ein Profil · € 4,99 pro Monat / € 49,90 pro Jahr
- **Family** · 29 Module · Plus für alle Profile und 6 weitere Module · € 8,99 pro Monat / € 89,90 pro Jahr

Basic enthält 245 Duas und 85 Adhkar in acht geführten Einheiten. Für die Aufnahmen brauchst du eine Internetverbindung. Ab Plus kannst du den Tahajjud Planner und den Sunnah Fasting Planner mit Weckern nutzen. Family bietet 2.500 Quizfragen in neun Sprachen.

Basic enthält sechs Standardthemen mit hellem, dunklem oder automatischem Modus. Mit Plus und Family kannst du auch eigene Farben und die Signature-Kollektion nutzen.

Öffne als Inhaber von Home Assistant dein eigenes Profil, entsperre die Verwaltung und gehe zu **NoorHub → Abonnement**. Wähle Plus oder Family und monatliche oder jährliche Zahlung. Prüfe den Preis und die automatische Verlängerung und bezahle über Mollie. Nach der Zahlungsbestätigung aktiviert NoorHub deine Lizenz automatisch, auch bei Verlängerungen. Du brauchst keinen Code.

[Alle Pakete vergleichen](https://noorhubhome.com/de/#licenties)

</details>

<details>
<summary>Français · Basic / Plus / Family</summary>

- **Basic** · 15 modules gratuits au quotidien
- **Plus** · 23 modules · Basic et 8 modules de plus pour un profil · € 4,99 par mois / € 49,90 par an
- **Family** · 29 modules · Plus pour tous les profils et 6 modules de plus · € 8,99 par mois / € 89,90 par an

Basic inclut 245 invocations et 85 adhkar répartis en huit séances guidées. Une connexion Internet est nécessaire pour écouter les enregistrements. Dès Plus, vous avez accès au Tahajjud Planner et au Sunnah Fasting Planner avec leurs réveils. Family propose 2 500 questions en neuf langues.

Basic propose six thèmes standard en mode clair, sombre ou automatique. Avec Plus et Family, vous pouvez aussi personnaliser les couleurs et utiliser la collection Signature.

En tant que propriétaire de Home Assistant, ouvrez votre profil, déverrouillez la gestion et allez dans **NoorHub → Abonnement**. Choisissez Plus ou Family et un paiement mensuel ou annuel. Vérifiez le prix et le renouvellement automatique, puis payez via Mollie. NoorHub active automatiquement votre licence après confirmation du paiement, y compris au renouvellement. Aucun code à saisir.

[Comparer les offres](https://noorhubhome.com/fr/#licenties)

</details>

<details>
<summary>Español · Basic / Plus / Family</summary>

- **Basic** · 15 módulos gratuitos para el día a día
- **Plus** · 23 módulos · Basic y 8 más para un perfil · € 4,99 al mes / € 49,90 al año
- **Family** · 29 módulos · Plus para todos los perfiles y 6 módulos más · € 8,99 al mes / € 89,90 al año

Basic incluye 245 súplicas y 85 adhkar en ocho sesiones guiadas. Para escuchar las grabaciones necesitas conexión a internet. A partir de Plus puedes usar Tahajjud Planner y Sunnah Fasting Planner con sus alarmas. Family incluye 2500 preguntas en nueve idiomas.

Basic incluye seis temas estándar con modo claro, oscuro o automático. Con Plus y Family también puedes personalizar los colores y usar la colección Signature.

Como propietario de Home Assistant, abre tu perfil, desbloquea la administración y ve a **NoorHub → Suscripción**. Elige Plus o Family y el pago mensual o anual. Comprueba el precio y la renovación automática y paga a través de Mollie. NoorHub activa tu licencia automáticamente al confirmarse el pago, también en las renovaciones. No necesitas ningún código.

[Comparar los planes](https://noorhubhome.com/es/#licenties)

</details>

<details>
<summary>Bahasa Indonesia · Basic / Plus / Family</summary>

- **Basic** · 15 modul gratis untuk sehari-hari
- **Plus** · 23 modul · Basic dan 8 modul tambahan untuk satu profil · € 4,99 per bulan / € 49,90 per tahun
- **Family** · 29 modul · Plus untuk semua profil dan 6 modul tambahan · € 8,99 per bulan / € 89,90 per tahun

Basic mencakup 245 doa dan 85 zikir dalam delapan sesi terpandu. Rekaman audio memerlukan koneksi internet. Mulai dari Plus, Anda dapat menggunakan Tahajjud Planner dan Sunnah Fasting Planner beserta alarmnya. Family menyediakan 2.500 pertanyaan kuis dalam sembilan bahasa.

Basic menyediakan enam tema standar dengan mode terang, gelap, atau otomatis. Dengan Plus dan Family, Anda juga bisa menyesuaikan warna dan menggunakan koleksi Signature.

Sebagai pemilik Home Assistant, buka profil Anda, buka kunci pengelolaan, lalu pilih **NoorHub → Langganan**. Pilih Plus atau Family dan pembayaran bulanan atau tahunan. Periksa harga dan perpanjangan otomatis, lalu bayar melalui Mollie. NoorHub mengaktifkan lisensi secara otomatis setelah pembayaran dikonfirmasi, termasuk saat perpanjangan. Anda tidak perlu memasukkan kode.

[Bandingkan paket](https://noorhubhome.com/id/#licenties)

</details>

<details>
<summary>Türkçe · Basic / Plus / Family</summary>

- **Basic** · Günlük kullanım için 15 ücretsiz modül
- **Plus** · 23 modül · Basic ve bir profil için 8 ek modül · € 4,99 aylık / € 49,90 yıllık
- **Family** · 29 modül · Tüm profillere Plus ve 6 ek modül · € 8,99 aylık / € 89,90 yıllık

Basic, 245 dua ve sekiz rehberli oturumda 85 zikir içerir. Ses kayıtlarını dinlemek için internet bağlantısı gerekir. Plus ve Family ile Tahajjud Planner ve Sunnah Fasting Planner özelliklerini alarmlarıyla birlikte kullanabilirsiniz. Family ayrıca dokuz dilde 2.500 yarışma sorusu sunar.

Basic, açık, koyu veya otomatik modda altı standart tema sunar. Plus ve Family ile kendi renklerinizi seçebilir ve Signature koleksiyonunu kullanabilirsiniz.

Home Assistant sahibi olarak kendi profilinizi açın, yönetim kilidini kaldırın ve **NoorHub → Abonelik** bölümüne gidin. Plus veya Family ile aylık ya da yıllık ödeme seçin. Fiyatı ve otomatik yenilemeyi kontrol edip Mollie üzerinden ödeyin. Ödeme onaylanınca NoorHub lisansınızı otomatik olarak etkinleştirir. Yenilemede de kod girmenize gerek yoktur.

[Paketleri karşılaştırın](https://noorhubhome.com/tr/#licenties)

</details>

<details dir="rtl">
<summary>العربية · Basic / Plus / Family</summary>

- **Basic** · 15 وحدة مجانية للاستخدام اليومي
- **Plus** · 23 وحدة · Basic و8 وحدات إضافية لملف واحد · € 4,99 شهريًا / € 49,90 سنوياً
- **Family** · 29 وحدة · Plus لجميع الملفات و6 وحدات إضافية · € 8,99 شهريًا / € 89,90 سنوياً

تشمل باقة Basic ‏245 دعاءً و85 ذكرًا في ثماني جلسات موجّهة. تحتاج إلى اتصال بالإنترنت للاستماع إلى التسجيلات. تتوفر أداتا Tahajjud Planner وSunnah Fasting Planner مع المنبّهات في باقتَي Plus وFamily. وتضم باقة Family مسابقة عائلية فيها 2500 سؤال بتسع لغات.

تشمل خطة Basic ست سمات قياسية مع الوضع الفاتح أو الداكن أو التلقائي. يمكنك أيضًا تخصيص الألوان واستخدام مجموعة Signature مع Plus وFamily.

بصفتك مالك Home Assistant، افتح ملفك الشخصي وافتح قفل الإدارة ثم اختر **الاشتراك** في NoorHub. اختر Plus أو Family والدفع الشهري أو السنوي. راجع السعر والتجديد التلقائي ثم ادفع عبر Mollie. يُفعّل NoorHub ترخيصك تلقائيًا بعد تأكيد الدفع وعند التجديد. لا حاجة إلى إدخال رمز.

[مقارنة الباقات](https://noorhubhome.com/ar/#licenties)

</details>

<details dir="rtl">
<summary>اردو · Basic / Plus / Family</summary>

- **Basic** · روزمرہ استعمال کے لیے 15 مفت ماڈیول
- **Plus** · 23 ماڈیول · Basic کے ساتھ ایک پروفائل کے لیے 8 اضافی ماڈیول · € 4,99 فی مہینہ / € 49,90 سالانہ
- **Family** · 29 ماڈیول · تمام پروفائلز کے لیے Plus اور 6 اضافی ماڈیول · € 8,99 فی مہینہ / € 89,90 سالانہ

Basic میں 245 دعائیں اور آٹھ رہنمائی والے سیشنز میں 85 اذکار شامل ہیں۔ ریکارڈنگ سننے کے لیے انٹرنیٹ درکار ہے۔ Plus اور Family میں Tahajjud Planner اور Sunnah Fasting Planner کے ساتھ الارم بھی دستیاب ہیں۔ Family میں نو زبانوں میں 2500 سوالات پر مشتمل خاندانی کوئز بھی شامل ہے۔

Basic میں چھ معیاری تھیمز کے ساتھ روشن، گہرا یا خودکار موڈ شامل ہے۔ Plus اور Family میں آپ اپنے رنگ بھی منتخب کر سکتے ہیں اور Signature مجموعہ استعمال کر سکتے ہیں۔

اگر آپ Home Assistant کے مالک ہیں تو اپنا پروفائل کھولیں، انتظامی ترتیبات کا لاک کھولیں اور NoorHub میں **رکنیت** منتخب کریں۔ Plus یا Family اور ماہانہ یا سالانہ ادائیگی کا انتخاب کریں۔ قیمت اور خودکار تجدید کی تصدیق کے بعد Mollie کے ذریعے ادائیگی کریں۔ ادائیگی کی تصدیق پر NoorHub آپ کا لائسنس خود بخود فعال کرتا ہے۔ تجدید پر بھی کوڈ درج کرنے کی ضرورت نہیں۔

[پیکیجز کا موازنہ کریں](https://noorhubhome.com/ur/#licenties)

</details>

## Licensing and sources

NoorHub source code is available under [MPL-2.0](LICENSE). Third-party texts, translations, audio and other resources retain their own terms. See the [transliteration credits and CC BY-SA 4.0 notice](custom_components/noorhub/frontend/ayah/ROMANISATION.md).

## Dua Library and Adhkar sources

NoorHub organises the entries by topic and session. The source recordings are streamed without edits. [OpenDua](https://opendua.org) v0.0.5 by Ihsan Labs at the Human Development Fund is based on Hisn al-Muslim by Sa'id ibn Ali ibn Wahf al-Qahtani. The [editorial material and data](https://opendua.org/licence/data) and [recitation by Muhammad Jumah for OpenDua](https://opendua.org/licence/audio) use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The underlying religious texts are separate from that licence.

Additional sources include [Masnun Dua by IslamicAPI](https://github.com/islamicapi/masnun-dua), [QuranEnc.com, Nederlands Islamitisch Centrum, v2.0.10](https://quranenc.com/en/browse/dutch_center), and short Arabic passages from Sahih al-Bukhari and Sahih Muslim with Dutch descriptions.

## Network connections

Settings, the licence check and the bundled reading collections run in Home Assistant. The panel, Home Assistant and selected media devices can make the connections below. An external host can see the requesting IP address and the requested resource. A speaker or TV may fetch the media itself, and streams can redirect to a delivery network.

| Feature | When a connection is made | Hosts |
| --- | --- | --- |
| Family quiz, optional online lobby | When you connect, Home Assistant sends a signed Family licence, installation ID, quiz edition and a pseudonymous player identifier to the NoorHub service on Cloudflare. The browser uses a one-time ticket. During play the service processes question IDs, choices and scores. Other players see generated aliases. Local rounds work independently. | `quiz.noorhubhome.com` |
| Inbox, feedback and usage statistics | The inbox checks for new replies and announcements automatically. Sending a report shares the entered content, module and version. If enabled, statistics use separate identifiers for installation activity and optional daily module counts. | `noorhubhome.com` |
| Sierah | The 33 lessons and questions are stored locally in nine languages. The translations are drafts pending review. Following a reference or biography link opens the selected external site. | `data.quranacademy.com`, `eweb.furman.edu`, `www.hadithcollection.app`, `sunnah.com`, `hadeethenc.com`, `hadithe.de`, `hadith.one`, `quran.com`, `quranenc.com`, `islamhouse.com`, `d1.islamhouse.com`, `islamansiklopedisi.org.tr` |
| Daily Hadith, Hadith Library and study paths | This release reads the Dutch corpus and eight other language packs locally. Opening a source link visits HadeethEnc. In **0.8.0** the daily card also requested a translation automatically for languages other than Dutch. | `hadeethenc.com` |
| Quran Studio, Hifz, Friday recitation and Live Quran Radio | Showing a reciter can load a portrait. Opening radio can request station information. Playing a recording loads the selected audio. | `www.assabile.com`, `media.assabile.com`, `cdn.mp3quran.net`, `upload.wikimedia.org` |
| Verse playback, Quran Journey, verse schedules and alarms | Playing or scheduling individual verses can request reciter and verse files. | `everyayah.com` |
| Adhan | Preview, speaker test or scheduled playback of the default or selected recording. Custom audio uses the address you provide. | `cdn.aladhan.com`, `archive.org`, `media.assabile.com` |
| Tafsir | Expanding the commentary requests the chosen edition and verse. Source links open the corresponding provider. | `api.quran.com`, `quranenc.com`, `quran.com` |
| NoorHub Live | Starting Makkah or Madinah Live requests the current stream address and video segments. | `aloula.faulio.com`, `live.kwikmotion.com` |
| Dua and Adhkar audio | When you play a supported recording on this device or a selected speaker. | `audio.opendua.org` |
| Optional activation | When the owner opts in, the installation ID and the selected package and term go to the licence service. Checkout opens at Mollie. Linked installations check renewals online. | `api.noorhubhome.com`, `checkout.mollie.com`, `www.mollie.com`, `mollie.com` |
| Subscription, donations, setup and support | Following a store, activation, charity, setup or support link leaves the dashboard. The licence portal receives the ID you choose to enter there. | `shop.noorhubhome.com`, `ihhnl.org`, `my.home-assistant.io`, `github.com` |
| Version history | The bundled history works offline. Choosing refresh in Settings requests public release information from GitHub. | `api.github.com` |
| NoorHub Kids | The lessons include reading and teaching references. Opening a reference takes you to the source site. | `abouttajweed.com`, `corpus.quran.com`, `dictionary.ksaa.gov.sa`, `eric.ed.gov`, `ies.ed.gov`, `learning.aljazeera.net`, `openbooks.lib.msu.edu`, `repository.iiq.ac.id`, `www.alquranacademy.com`, `www.furqangroup.com` |
| Dynamic sky | The position of the sun and moon is computed locally. The source code cites the astronomical method. | `stjarnhimlen.se` (reference only) |

Other reading references, credits and custom donation links open their own sites when selected. Prayer times come from the Home Assistant entities you configure. Those integrations, connected devices and HACS have their own network behaviour.

**Externe verbindingen.** De tabel vermeldt per functie de gebruikte diensten. De inbox controleert automatisch op nieuwe berichten. Een portret of radio-overzicht kan al bij het openen laden. De hadithteksten in alle negen talen staan in deze versie lokaal. De gekozen media en tafsir worden online opgehaald. Gebruiksstatistieken zijn apart instelbaar. NoorHub controleert de licentiecode lokaal.

**Open quizlobby.** Alleen als je kiest voor **Verbinden met de lobby** stuurt Home Assistant je ondertekende Family-licentie, installatiecode, quizversie en een afgeleide spelerscode naar de NoorHub-dienst op Cloudflare. De dienst kan je spelerscode bij een volgend bezoek herkennen. De browser gebruikt een eenmalig toegangsbewijs. De lobby verwerkt vraagcodes, antwoordkeuzes en scores. Andere spelers zien een tijdelijke spelnaam. De lokale gezinsquiz werkt zonder de lobby.

## Support

Review the [alarm credits](custom_components/noorhub/frontend/alarms/CREDITS.md) and [translation sources](custom_components/noorhub/frontend/ayah/editions.json).

[Report a problem](https://github.com/jelle2503/noorhub-ha/issues) with your Home Assistant and NoorHub versions. Remove tokens, names, private addresses and household details from logs before sharing.
