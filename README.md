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

No YAML, separate Manager app or additional updater is required. Only administrators see available updates and installed changes in their inbox. Personal replies remain available to each profile. An administrator with management unlocked can install the version offered by Marketplace from the inbox or Settings. Confirm the restart separately. Home Assistant manages packages and backups. If NoorHub is missing, verify installation, restart Home Assistant and refresh the browser. To uninstall, remove the integration entry, remove the package in Marketplace and restart.

**Optional beta updates.** Stable is the default. With early updates enabled, NoorHub checks every 30 minutes even when the dashboard is closed. Choose your channel under **NoorHub → Settings → Updates**. On older versions, use Home Assistant. For an installed Marketplace copy, open **Settings → Devices & services → Marketplace → NoorHub**, enable the disabled **Pre-release** entity and turn on its switch. Updates appear in **Settings → Updates**. Back up before installing. Turning the switch off stops future beta offers and does not roll back an installed version.

## Installatie in het Nederlands

Maak eerst een back-up. Open de knop hierboven, bevestig de bron en installeer NoorHub. Herstart Home Assistant als daarom wordt gevraagd. Ga naar **Instellingen → Apparaten & diensten → Integratie toevoegen → NoorHub**. Open daarna **NoorHub** in de zijbalk en kies je taal en eventueel je speakers. Koppel in de wizard de verplichte MAWAQIT-kalender van je moskee. Controleer de tijden en test het geluid op laag volume. Je hebt geen aparte Manager nodig. Alleen beheerders zien updates en geïnstalleerde wijzigingen in Berichten. Elk profiel behoudt zijn persoonlijke berichten. Als beheerder met ontgrendeld beheer kun je de aangeboden Marketplace-versie installeren via Berichten of Instellingen. Bevestig de herstart apart. Home Assistant beheert de installatie en back-ups. Installeer deze versie nog niet over een bestaande privé-installatie. De overstap is alleen in een testomgeving gecontroleerd. Test eerst het terugzetten van je back-up op een aparte installatie. Gebruik de privé-updater en Marketplace niet naast elkaar.

**Optioneel bètakanaal.** Standaard ontvang je stabiele versies. Met Vroege updates ingeschakeld controleert NoorHub ook bij een gesloten dashboard elke 30 minuten op nieuwe versies. Kies je kanaal bij **NoorHub → Instellingen → Updates**. Gebruik op oudere versies de instellingen van Home Assistant. Open bij een Marketplace-installatie **Instellingen → Apparaten en diensten → Marketplace → NoorHub**. Schakel eerst de uitgeschakelde entiteit **Pre-release** in en zet daarna de schakelaar aan. Nieuwe versies verschijnen onder **Instellingen → Updates**. Maak voor installatie een back-up. Uitschakelen stopt nieuwe bèta-aanbiedingen. De geïnstalleerde versie blijft staan.

### Web app on registered systems

At home, go to **Settings → Admin → Devices and Connect**. On existing installations, choose the local web app and enable Connect if offered. Registration places your local IP under a random name in public DNS and requires consent. Keep port 18443 local. On a prepared mini PC with your own tablet, scan the supplied QR, open the home screen icon and enter the one-time 12-character code. Choose your admin PIN. For additional devices, approve the profile and eight digits within two minutes. Access away from home is optional.

For the screensaver, go to **Admin → TV and displays**. Choose Wall Display and a delay. Each profile can edit its own layout and preview individual widgets. Tap a widget to use it and reveal the close button for five seconds. The screensaver is local only.

Ga thuis naar **Instellingen → Beheer → Apparaten en Connect**. Kies op een bestaande installatie de lokale webapp en activeer Connect als die optie beschikbaar is. Na toestemming komt je lokale IP-adres onder een willekeurige naam in openbare DNS. Houd poort 18443 lokaal. Heb je een voorbereide Mini Computer met je eigen tablet? Scan de meegeleverde QR-code, open het icoon en voer de eenmalige code van twaalf tekens in. Kies je beheerderspincode. Bevestig voor extra apparaten het profiel en de acht cijfers binnen twee minuten. Toegang buitenshuis is optioneel.

Kies onder **Beheer → TV en schermen → Schermbeveiliging** voor Wall Display en stel de wachttijd in. Elk profiel kan een eigen indeling maken en widgets vooraf bekijken. Tik op een widget om die te bedienen. Het kruisje blijft vijf seconden zichtbaar. De schermbeveiliging werkt alleen lokaal.

### Pair a laptop away from home

On your linked device, the Home Assistant owner opens **Settings → Admin → Devices and Connect → Pair away from home** and selects the profile. Open the private link on your laptop within five minutes. Confirm its eight digits and your administrator PIN on the original device. Bookmark the page after pairing. Check your employer’s policy before using a work laptop. Anyone with access to an unlocked trusted device can use the enabled sections. Leave PIN checks on for shared or managed devices. Under **Settings → General → Personal device**, turn trust on or require the PIN again. A new PIN also cancels trust. Revoke a lost device in Home Assistant under paired devices.

### Een laptop buitenshuis koppelen

Open als eigenaar op je gekoppelde apparaat **Instellingen → Beheer → Apparaten en Connect → Buitenshuis koppelen**. Kies het profiel en open de privélink binnen vijf minuten op de laptop. Bevestig de acht cijfers en je beheercode op het oorspronkelijke apparaat. Bewaar na het koppelen de pagina als bladwijzer. Controleer bij een werklaptop of privégebruik is toegestaan. Wie een ontgrendeld, vertrouwd apparaat gebruikt, kan de vrijgegeven onderdelen openen. Laat de pincode aan op gedeelde en beheerde apparaten. Bij **Instellingen → Algemeen → Persoonlijk apparaat** kun je vertrouwen in- of uitschakelen. Een nieuwe pincode heft het vertrouwen op. Trek bij verlies de koppeling in via de gekoppelde apparaten in Home Assistant.

## Plans and activation

**Basic is free.** Prayer times, the prayer countdown, the standard adhan and Quran playback work without a licence. One optional licence covers one installation. The totals below count module permissions for a new installation. Each plan includes the preceding plan. Monthly and annual terms grant the same permissions.

| Plan | Total | Personal features | Monthly | Annual |
| --- | ---: | --- | ---: | ---: |
| Basic | 17 | Everyday features | Free | Free |
| Plus | 25 | All profiles in the household | €4.99 | €49.90 |
| Family | 29 | All profiles in the household | €8.99 | €89.90 |

Both **Tahajjud Planner** and **Sunnah Fasting Planner** require Plus or Family, including their classic layouts and alarms. Basic can preview the layouts. The standard adhan and speaker groups stay free. Automatic Al-Kahf playback and separate volume levels per speaker are included from Plus.

Existing installations retain their earlier free access to Kennispaden, Gezinscompetitie, Koranwekker, TV-schermtijd, Quran Journey and Sierah, and their existing audio options. The table lists additions using the Dutch module names.

| Plan | Modules added | Appearance |
| --- | --- | --- |
| **Basic** | Prayer Journey, Live Quran Radio, Quran Studio, Dagelijkse Hadith, Islamitische kalender, Tasbih & Dhikr, Adhkar¹, Dua Library, Jumu'ah Experience, Zakat Center, Wall Display, Ayah of the Day, Hadith-bibliotheek, Sadaqah, 99 Namen van Allah, Masjid Connect, Mushaf | Six standard themes with light, dark or automatic mode, classic headers and card layouts |
| **Plus** | All of Basic plus Ramadan Command Center, Quran Journey, Sierah, Hifz Academy, Tahajjud Planner, Sunnah Fasting Planner, Koranwekker, Kennispaden | Custom colours, four Signature themes, five additional header styles and optional layouts for the calendar, Prayer Journey, Tahajjud Planner, Sunnah Fasting Planner, Jumu’ah Experience, Daily Hadith, the Hadith Library and Live Quran Radio |
| **Family** | All of Plus plus TV-schermtijd, Gezinsquiz², NoorHub Kids, Gezinscompetitie | Same as Plus |

¹ Basic includes the 245 duas (three daily texts and 242 more) and 85 Adhkar entries with eight guided Adhkar sessions. Texts are stored locally. Recordings use an internet connection when played.

² Family includes all 2500 Dutch quiz questions and their translations into eight other languages. NoorHub Kids offers 155 lessons. The new translations and lessons await independent review. Choose Gezinsquiz in Modules to play. Every five questions the family can recall an earlier answer and discuss an example together. The 20 conversation prompts carry no points.

In Home Assistant, open **NoorHub → Subscription** from any profile. Choose Plus or Family, monthly or yearly. Check the price and automatic renewal, then pay via Mollie. Only the Home Assistant owner can cancel with management unlocked. Once payment is confirmed, NoorHub activates your licence automatically, including on renewal. No code is needed. Try Plus or Family for 30 days after successful verification. With iDEAL this costs €0.01. Check the amount, first debit date and renewal. If checkout does not open in the app, copy the link into your browser. Scan the QR code on the payment card with your phone. The payment link lasts 15 minutes. Payments and discount codes stay outside the test app.

[Compare all plans](https://noorhubhome.com/en/#licenties)

<details>
<summary>Already bought a licence from Noormarket?</summary>

For an earlier order with a manual code, copy the **Installation ID** under **NoorHub → Subscription**, sign in to the [Noormarket licence portal](https://shop.noorhubhome.com/apps/noorhub) with the account used for the order and link the installation. If manual activation is available, paste your code into **Activate license**. Removing a code locally does not cancel a subscription. Never share your code, installation ID or order details in a public issue.

</details>

### Abonnement in het Nederlands

Eén licentie geldt voor één NoorHub-installatie. De aantallen geven aan tot hoeveel modules je toegang krijgt bij een nieuwe installatie.

| Pakket | Modules | Voor wie | Per maand | Per jaar |
| --- | ---: | --- | ---: | ---: |
| Basic | 17 | Dagelijks gebruik | Gratis | Gratis |
| Plus | 25 | Alle profielen in het huishouden | € 4,99 | € 49,90 |
| Family | 29 | Alle profielen in het huishouden | € 8,99 | € 89,90 |

**Plus** voegt acht modules toe aan Basic. De volledige Tahajjud Planner en Sunnah Fasting Planner vallen hieronder, ook de klassieke weergaven en wekkers. Basic toont hiervan voorbeelden. De gewone adhan en speakergroepen blijven gratis. Automatisch Al-Kahf afspelen en een apart volume per speaker zijn beschikbaar vanaf Plus.

**Family** voegt vier gezinsmodules toe aan Plus. Maand- en jaarlicenties bieden dezelfde toegang. Bestaande installaties behouden de eerder gratis modules Kennispaden, Gezinscompetitie, Koranwekker, TV-schermtijd, Quran Journey en Sierah en hun bestaande audiofuncties.

Met Family krijg je alle 2500 Nederlandse quizvragen en de vertalingen in acht andere talen. NoorHub Kids biedt 155 lessen. De nieuwe vertalingen en lessen wachten op onafhankelijke beoordeling. Kies **Gezinsquiz** bij **Modules** om te spelen. In **De Kennisreis** kijk je elke vijf vragen samen terug. Er zijn 2480 kennisvragen en 20 gespreksvragen zonder punten. Basic bevat 245 dua’s (de drie dagelijkse teksten en 242 extra dua’s) en 85 adhkar met acht begeleide sessies. Voor de opnamen en het openen van externe bronlinks is een internetverbinding nodig.

Basic biedt zes standaardthema’s met lichte, donkere of automatische weergave. Met Plus en Family stel je ook je eigen kleuren in en gebruik je de Signature-collectie.

Open vanuit elk profiel in Home Assistant **NoorHub → Abonnement**. Kies Plus of Family per maand of per jaar. Controleer het bedrag en de automatische verlenging en betaal via Mollie. Alleen de eigenaar van Home Assistant kan in ontgrendeld beheer opzeggen. Na de betaalbevestiging activeert NoorHub je licentie automatisch, ook bij verlenging. Je hoeft geen code in te voeren. Na een geslaagde verificatie probeer je Plus of Family 30 dagen. Bij iDEAL betaal je hiervoor € 0,01. Controleer het bedrag, de eerste incassodatum en de verlenging. Opent de betaalpagina niet in de app? Kopieer de link en open die in je browser. Scan de QR-code op de betaalkaart met je telefoon. De betaallink is 15 minuten geldig. Betalen en kortingscodes blijven buiten de proefapp.

[Vergelijk alle pakketten](https://noorhubhome.com/#licenties)

<details>
<summary>Heb je eerder bij Noormarket een licentie gekocht?</summary>

Heb je voor die bestelling een handmatige code nodig? Kopieer dan je **Installatie-ID** bij **NoorHub → Abonnement**. Log met je bestelaccount in op het [licentieportaal](https://shop.noorhubhome.com/apps/noorhub) en koppel je installatie. Als handmatige activatie beschikbaar is, plak je de code bij **Licentie activeren**. Een code lokaal verwijderen beëindigt je abonnement niet. Deel je code, installatie-ID en bestelgegevens nooit in een openbaar bericht.

</details>

<details>
<summary>Deutsch · Basic / Plus / Family</summary>

- **Basic** · 17 kostenlose Module für den Alltag
- **Plus** · 25 Module für alle Profile · Basic und 8 weitere Module · € 4,99 pro Monat / € 49,90 pro Jahr
- **Family** · 29 Module für alle Profile · Plus und 4 weitere Familienmodule · € 8,99 pro Monat / € 89,90 pro Jahr

Basic enthält 245 Duas und 85 Adhkar in acht geführten Einheiten. Für die Aufnahmen brauchst du eine Internetverbindung. Ab Plus kannst du den Tahajjud Planner und den Sunnah Fasting Planner mit Weckern nutzen. Family bietet 2.500 Quizfragen in neun Sprachen.

Basic enthält sechs Standardthemen mit hellem, dunklem oder automatischem Modus. Mit Plus und Family kannst du auch eigene Farben und die Signature-Kollektion nutzen.

Öffne in Home Assistant über ein beliebiges Profil **NoorHub → Abonnement**. Wähle Plus oder Family mit Monats- oder Jahreszahlung. Prüfe Preis und automatische Verlängerung und zahle über Mollie. Nur der Home Assistant-Inhaber kann bei entsperrter Verwaltung kündigen. Nach der Zahlungsbestätigung aktiviert NoorHub deine Lizenz automatisch, auch bei Verlängerungen. Du brauchst keinen Code. Teste Plus oder Family nach der Bestätigung 30 Tage lang. Per iDEAL kostet die Prüfung 0,01 €. Prüfe Betrag, ersten Einzug und Verlängerung. Öffnet sich die Zahlung nicht in der App, kopiere den Link in deinen Browser. Scanne den QR-Code auf der Zahlungskarte mit dem Handy. Der Zahlungslink gilt 15 Minuten. Zahlungen und Rabattcodes bleiben außerhalb der Test-App.

[Alle Pakete vergleichen](https://noorhubhome.com/de/#licenties)

</details>

<details>
<summary>Français · Basic / Plus / Family</summary>

- **Basic** · 17 modules gratuits au quotidien
- **Plus** · 25 modules pour tous les profils · Basic et 8 modules de plus · € 4,99 par mois / € 49,90 par an
- **Family** · 29 modules pour tous les profils · Plus et 4 modules familiaux de plus · € 8,99 par mois / € 89,90 par an

Basic inclut 245 invocations et 85 adhkar répartis en huit séances guidées. Une connexion Internet est nécessaire pour écouter les enregistrements. Dès Plus, vous avez accès au Tahajjud Planner et au Sunnah Fasting Planner avec leurs réveils. Family propose 2 500 questions en neuf langues.

Basic propose six thèmes standard en mode clair, sombre ou automatique. Avec Plus et Family, vous pouvez aussi personnaliser les couleurs et utiliser la collection Signature.

Dans Home Assistant, ouvrez **NoorHub → Abonnement** depuis le profil de votre choix. Choisissez Plus ou Family au mois ou à l’année. Vérifiez le prix et le renouvellement automatique, puis payez via Mollie. Seul le propriétaire de Home Assistant peut résilier après déverrouillage de la gestion. NoorHub active automatiquement votre licence après confirmation du paiement, y compris au renouvellement. Aucun code à saisir. Après vérification, essayez Plus ou Family pendant 30 jours. Avec iDEAL, la vérification coûte 0,01 €. Vérifiez le montant, la date du premier prélèvement et le renouvellement. Si le paiement ne s’ouvre pas dans l’appli, copiez le lien dans votre navigateur. Scannez avec votre téléphone le code QR de la carte de paiement. Le lien reste valable 15 minutes. Paiements et codes de réduction restent hors de l’application de test.

[Comparer les offres](https://noorhubhome.com/fr/#licenties)

</details>

<details>
<summary>Español · Basic / Plus / Family</summary>

- **Basic** · 17 módulos gratuitos para el día a día
- **Plus** · 25 módulos para todos los perfiles · Basic y 8 módulos más · € 4,99 al mes / € 49,90 al año
- **Family** · 29 módulos para todos los perfiles · Plus y 4 módulos familiares más · € 8,99 al mes / € 89,90 al año

Basic incluye 245 súplicas y 85 adhkar en ocho sesiones guiadas. Para escuchar las grabaciones necesitas conexión a internet. A partir de Plus puedes usar Tahajjud Planner y Sunnah Fasting Planner con sus alarmas. Family incluye 2500 preguntas en nueve idiomas.

Basic incluye seis temas estándar con modo claro, oscuro o automático. Con Plus y Family también puedes personalizar los colores y usar la colección Signature.

En Home Assistant, abre **NoorHub → Suscripción** desde cualquier perfil. Elige Plus o Family mensual o anual. Revisa el precio y la renovación automática y paga por Mollie. Solo el titular de Home Assistant puede cancelar con la gestión desbloqueada. NoorHub activa tu licencia automáticamente al confirmarse el pago, también en las renovaciones. No necesitas ningún código. Prueba Plus o Family durante 30 días tras la verificación. Con iDEAL cuesta 0,01 €. Revisa el importe, la fecha del primer cargo y la renovación. Si el pago no se abre en la aplicación, copia el enlace en el navegador. Escanea con el móvil el código QR de la tarjeta de pago. El enlace dura 15 minutos. Los pagos y códigos de descuento quedan fuera de la aplicación de prueba.

[Comparar los planes](https://noorhubhome.com/es/#licenties)

</details>

<details>
<summary>Bahasa Indonesia · Basic / Plus / Family</summary>

- **Basic** · 17 modul gratis untuk sehari-hari
- **Plus** · 25 modul untuk semua profil · Basic dan 8 modul tambahan · € 4,99 per bulan / € 49,90 per tahun
- **Family** · 29 modul untuk semua profil · Plus dan 4 modul keluarga tambahan · € 8,99 per bulan / € 89,90 per tahun

Basic mencakup 245 doa dan 85 zikir dalam delapan sesi terpandu. Rekaman audio memerlukan koneksi internet. Mulai dari Plus, Anda dapat menggunakan Tahajjud Planner dan Sunnah Fasting Planner beserta alarmnya. Family menyediakan 2.500 pertanyaan kuis dalam sembilan bahasa.

Basic menyediakan enam tema standar dengan mode terang, gelap, atau otomatis. Dengan Plus dan Family, Anda juga bisa menyesuaikan warna dan menggunakan koleksi Signature.

Di Home Assistant, buka **NoorHub → Langganan** dari profil mana pun. Pilih Plus atau Family bulanan atau tahunan. Periksa harga dan perpanjangan otomatis, lalu bayar melalui Mollie. Hanya pemilik Home Assistant yang dapat membatalkan setelah membuka kunci admin. NoorHub mengaktifkan lisensi secara otomatis setelah pembayaran dikonfirmasi, termasuk saat perpanjangan. Anda tidak perlu memasukkan kode. Coba Plus atau Family selama 30 hari setelah verifikasi. Verifikasi iDEAL dikenakan €0,01. Periksa jumlah, tanggal debit pertama dan perpanjangan. Jika pembayaran tidak terbuka di aplikasi, salin tautan ke peramban. Pindai kode QR pada kartu pembayaran dengan ponsel. Tautan berlaku 15 menit. Pembayaran dan kode diskon tidak tersedia di aplikasi uji.

[Bandingkan paket](https://noorhubhome.com/id/#licenties)

</details>

<details>
<summary>Türkçe · Basic / Plus / Family</summary>

- **Basic** · Günlük kullanım için 17 ücretsiz modül
- **Plus** · 25 modül, tüm profiller için · Basic ve 8 ek modül · € 4,99 aylık / € 49,90 yıllık
- **Family** · 29 modül, tüm profiller için · Plus ve 4 ek aile modülü · € 8,99 aylık / € 89,90 yıllık

Basic, 245 dua ve sekiz rehberli oturumda 85 zikir içerir. Ses kayıtlarını dinlemek için internet bağlantısı gerekir. Plus ve Family ile Tahajjud Planner ve Sunnah Fasting Planner özelliklerini alarmlarıyla birlikte kullanabilirsiniz. Family ayrıca dokuz dilde 2.500 yarışma sorusu sunar.

Basic, açık, koyu veya otomatik modda altı standart tema sunar. Plus ve Family ile kendi renklerinizi seçebilir ve Signature koleksiyonunu kullanabilirsiniz.

Home Assistant’ta herhangi bir profilden **NoorHub → Abonelik** bölümünü açın. Aylık veya yıllık Plus ya da Family seçin. Fiyatı ve otomatik yenilemeyi kontrol edip Mollie ile ödeyin. Yalnızca Home Assistant sahibi yönetim kilidini açıp iptal edebilir. Ödeme onaylanınca NoorHub lisansınızı otomatik olarak etkinleştirir. Yenilemede de kod girmenize gerek yoktur. Doğrulamadan sonra Plus veya Family’yi 30 gün deneyin. iDEAL ile doğrulama 0,01 € tutar. Tutarı, ilk tahsilat tarihini ve yenilemeyi kontrol edin. Ödeme uygulamada açılmazsa bağlantıyı tarayıcınıza kopyalayın. Ödeme kartındaki QR kodunu telefonunuzla tarayın. Ödeme bağlantısı 15 dakika geçerlidir. Ödeme ve indirim kodları test uygulamasında yer almaz.

[Paketleri karşılaştırın](https://noorhubhome.com/tr/#licenties)

</details>

<details dir="rtl">
<summary>العربية · Basic / Plus / Family</summary>

- **Basic** · 17 وحدة مجانية للاستخدام اليومي
- **Plus** · 25 وحدة لكل الملفات · Basic و8 وحدات إضافية · € 4,99 شهريًا / € 49,90 سنوياً
- **Family** · 29 وحدة لكل الملفات · Plus و4 وحدات أسرية إضافية · € 8,99 شهريًا / € 89,90 سنوياً

تشمل باقة Basic ‏245 دعاءً و85 ذكرًا في ثماني جلسات موجّهة. تحتاج إلى اتصال بالإنترنت للاستماع إلى التسجيلات. تتوفر أداتا Tahajjud Planner وSunnah Fasting Planner مع المنبّهات في باقتَي Plus وFamily. وتضم باقة Family مسابقة عائلية فيها 2500 سؤال بتسع لغات.

تشمل خطة Basic ست سمات قياسية مع الوضع الفاتح أو الداكن أو التلقائي. يمكنك أيضًا تخصيص الألوان واستخدام مجموعة Signature مع Plus وFamily.

افتح **NoorHub ← الاشتراك** في Home Assistant من أي ملف شخصي. اختر Plus أو Family شهريًا أو سنويًا. راجع السعر والتجديد التلقائي ثم ادفع عبر Mollie. يحق لمالك Home Assistant وحده الإلغاء بعد فتح قفل الإدارة. يُفعّل NoorHub ترخيصك تلقائيًا بعد تأكيد الدفع وعند التجديد. لا حاجة إلى إدخال رمز. جرّب Plus أو Family لمدة 30 يومًا بعد نجاح التحقق. تبلغ كلفة التحقق عبر iDEAL ‏0.01 €. راجع المبلغ وتاريخ أول خصم والتجديد. إن لم يفتح الدفع داخل التطبيق، انسخ الرابط إلى المتصفح. امسح رمز QR على بطاقة الدفع بهاتفك. رابط الدفع صالح لمدة 15 دقيقة. الدفع ورموز الخصم خارج التطبيق التجريبي.

[مقارنة الباقات](https://noorhubhome.com/ar/#licenties)

</details>

<details dir="rtl">
<summary>اردو · Basic / Plus / Family</summary>

- **Basic** · روزمرہ استعمال کے لیے 17 مفت ماڈیول
- **Plus** · 25 ماڈیول، تمام پروفائلز کے لیے · Basic کے ساتھ 8 اضافی ماڈیول · € 4,99 فی مہینہ / € 49,90 سالانہ
- **Family** · 29 ماڈیول، تمام پروفائلز کے لیے · Plus اور 4 اضافی خاندانی ماڈیول · € 8,99 فی مہینہ / € 89,90 سالانہ

Basic میں 245 دعائیں اور آٹھ رہنمائی والے سیشنز میں 85 اذکار شامل ہیں۔ ریکارڈنگ سننے کے لیے انٹرنیٹ درکار ہے۔ Plus اور Family میں Tahajjud Planner اور Sunnah Fasting Planner کے ساتھ الارم بھی دستیاب ہیں۔ Family میں نو زبانوں میں 2500 سوالات پر مشتمل خاندانی کوئز بھی شامل ہے۔

Basic میں چھ معیاری تھیمز کے ساتھ روشن، گہرا یا خودکار موڈ شامل ہے۔ Plus اور Family میں آپ اپنے رنگ بھی منتخب کر سکتے ہیں اور Signature مجموعہ استعمال کر سکتے ہیں۔

Home Assistant میں کسی بھی پروفائل سے **NoorHub ← رکنیت** کھولیں۔ ماہانہ یا سالانہ Plus یا Family چنیں۔ قیمت اور خودکار تجدید دیکھ کر Mollie کے ذریعے ادائیگی کریں۔ صرف Home Assistant کا مالک انتظامی لاک کھول کر منسوخ کر سکتا ہے۔ ادائیگی کی تصدیق پر NoorHub آپ کا لائسنس خود بخود فعال کرتا ہے۔ تجدید پر بھی کوڈ درج کرنے کی ضرورت نہیں۔ کامیاب تصدیق کے بعد Plus یا Family کو 30 دن آزمائیں۔ iDEAL سے تصدیق کی فیس €0.01 ہے۔ رقم، پہلی کٹوتی کی تاریخ اور تجدید دیکھیں۔ اگر ایپ میں ادائیگی نہ کھلے تو لنک نقل کر کے براؤزر میں کھولیں۔ ادائیگی کارڈ پر موجود QR کوڈ فون سے اسکین کریں۔ ادائیگی کا لنک 15 منٹ تک کارآمد ہے۔ ادائیگی اور رعایتی کوڈ آزمائشی ایپ سے باہر رہتے ہیں۔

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
| Masjid Connect, directions | Choosing directions opens Apple Maps on Apple devices or Google Maps on other devices and passes the mosque destination to the selected service. | `maps.apple.com`, `www.google.com` |
| Inbox, feedback and usage statistics | The inbox checks for new replies and announcements automatically. Sending a report shares the entered content, module and version. Usage sharing includes the installation ID. When module sharing is enabled, all profiles count by default. Each module is counted once per installation per day. In Name and privacy, the owner can limit this to their own use or turn sharing off. | `noorhubhome.com` |
| Sierah | The 33 lessons and questions are stored locally in nine languages. The translations are drafts pending review. Following a reference or biography link opens the selected external site. | `data.quranacademy.com`, `eweb.furman.edu`, `www.hadithcollection.app`, `sunnah.com`, `hadeethenc.com`, `hadithe.de`, `hadith.one`, `quran.com`, `quranenc.com`, `islamhouse.com`, `d1.islamhouse.com`, `islamansiklopedisi.org.tr` |
| Daily Hadith, Hadith Library and study paths | This release reads the Dutch corpus and eight other language packs locally. Opening a source link visits HadeethEnc. In **0.8.0** the daily card also requested a translation automatically for languages other than Dutch. | `hadeethenc.com` |
| Quran Studio, Hifz, Friday recitation and Live Quran Radio | Showing a reciter can load a portrait. Opening radio can request station information. Playing a recording loads the selected audio. | `www.assabile.com`, `media.assabile.com`, `cdn.mp3quran.net`, `upload.wikimedia.org` |
| Verse playback, Quran Journey, verse schedules and alarms | Playing or scheduling individual verses can request reciter and verse files. | `everyayah.com` |
| Adhan | Preview, speaker test or scheduled playback of the default or selected recording. Custom audio uses the address you provide. | `cdn.aladhan.com`, `archive.org`, `media.assabile.com` |
| Tafsir | Expanding the commentary requests the chosen edition and verse. Source links open the corresponding provider. | `api.quran.com`, `quranenc.com`, `quran.com` |
| NoorHub Live | Starting Makkah or Madinah Live requests the current stream address and video segments. | `aloula.faulio.com`, `live.kwikmotion.com` |
| Dua and Adhkar audio | When you play a supported recording on this device or a selected speaker. | `audio.opendua.org` |
| Mobile test app | The separately installed test app uses a local origin on Android and iOS. This name identifies the app on the device. It is not a public server. Pairing uses the Mini Computer’s local HTTPS address and requires authorization. | `noorhub.localhost` |
| NoorHub Connect | Pair at home over trusted HTTPS or use a five-minute invitation from the owner. The laptop loads the public web app from the Connect service, which retrieves the published files from GitHub. On registered systems an administrator approves the profile and temporary code. Optional access away from home uses an outgoing connection. Select Home only to keep local pairing or revoke the device entirely. Manage pre-existing external access separately. | `provision.noorhubhome.com`, `challenges.cloudflare.com`, `noorhubhome.com`, `connect.noorhubhome.com`, `raw.githubusercontent.com` (via Connect) |
| Local web app | On registered systems the service publishes a private IPv4 address in public DNS under a unique name. Certificate renewal is automatic. The certificate key stays on the device. Admins may pause this local service without changing Home Assistant. | `provision.noorhubhome.com`, `lan.noorhubhome.com` |
| Device notifications | Only after you select topics and give the browser permission, the integration delivers encrypted notifications via the browser’s push provider. Turn them off per device in Settings. Shared devices hide content. | `fcm.googleapis.com`, `updates.push.services.mozilla.com`, `*.push.apple.com`, `*.notify.windows.com` |
| Qibla compass | When you start the compass, heading and coordinates are processed on your device. Enter coordinates manually if needed. | No location is sent to NoorHub. |
| Mushaf | The browser requests pages, fonts, text, tajwid and selected verse audio from these providers. Page positions, stars and notes stay in the local profile. | `www.assabile.com`, `api.quranpedia.net`, `api.quran.com`, `everyayah.com` |
| Masjid Connect | The integration checks the directory and live status. Playing a broadcast loads audio, and the visible card can request sound levels. The test mosque has a fictional programme. | `masjid.noorhubhome.com` |
| Reading and Zakat Center | Open the source of the names, the Dutch Zakat Fund or its calculator by following a link. Local calculation amounts are not included in the links. | `islamicapi.com`, `nationaalzakatfonds.nl`, `calculator.nationaalzakatfonds.nl` |
| Optional support | Only with separate permission, support can see and control NoorHub and Home Assistant for up to 30 minutes. Hide private data before sharing. Stop the session at any time. | `noorhubhome.com` |
| Optional activation | When a household member subscribes, the installation ID and the selected package and term go to the licence service. The temporary NoorHub checkout link and QR code lead to payment via Mollie. Linked installations check renewals online. The owner can link or unlink a Noormarket account to review devices, payments and renewal. | `api.noorhubhome.com`, `shop.noorhubhome.com`, `checkout.mollie.com`, `www.mollie.com`, `mollie.com`, `pay.ideal.nl`, `pay.wero.ideal.nl` |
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
