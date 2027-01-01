# NoorHub · English

## New in 1.0.11

- **Pay from Subscription** — Any household member can open Subscription in Home Assistant. Review the amount and renewal on the NoorHub payment page. Mollie processes the payment.
- **Pay on another device** — Scan the QR code on the payment card with your phone. The payment link lasts 15 minutes.
- **My NoorHub** — With an active Mollie subscription, the owner can link an existing Noormarket account from Subscription. The code lasts ten minutes. View devices, payments and renewal there.
- **Unlink account** — The owner can unlink the account from Subscription. Automatic renewal stays unchanged.
- **Shared family screen** — Welcome and Settings identify the shared screen on a prepared home kit. Management locks again when you leave it.
- **Multiple personal devices** — In Management, pair a phone and tablet with the same profile. Once you set your PIN, each approved device can access Private and your TV time. Management requires separate approval.
- **Recovery after restart** — When the Mini Computer restarts, the Home Assistant app waits for NoorHub and your profile. The dashboard returns automatically.
- **Wall Display after an update** — A tablet can restore the same profile’s screensaver after an update. NoorHub waits while media plays, a preview is open or input is unsaved.
- **Module usage** — If you share module usage, all profiles count by default, including on existing installations. Each module counts once per installation per day, without names or profile codes. Disabled sharing stays off.
- **Include all users** — The owner can turn this off under Name and privacy or in setup to count only the owner. Unsent shared reports are discarded. Past totals stay intact.
- **Pair the mobile test app** — This update supports the separate NoorHub test app for Android and iOS. At home, use the welcome card for first activation or a QR code or link for another device. The app comes separately.
- **Unpair a device** — In the test app, go to Settings → Personal to disconnect your own phone. The fixed family tablet and last recovery device remain protected.
- **Change device role** — When an administrator switches between shared and personal use, the test app opens a fresh dashboard on connection. Private windows close and pairing stays intact.
- **App lock** — In Personal in the test app, enable your own device lock. Unlock again after switching apps. This does not grant management access.
- **Family tablet on power** — In Personal in the test app, choose whether the local family screen stays awake while charging. Normal screen settings apply on battery.
- **Reconnect** — The test app recovers automatically from brief interruptions at home. For longer outages, see the next retry or try again yourself. A local family screen keeps showing the clock.
- **Prayer reminder** — In the test app under Personal → Notifications, choose five or ten minutes ahead. Off by default, this reminder works only in the open app with current prayer times.
- **Subscription in the test app** — See your plan and modules on the Subscription card. Only the authorized owner can stop renewal. Payments and discount codes stay outside the test app.

## Installation

As an administrator, make a backup first. Install NoorHub from Marketplace, restart Home Assistant and add NoorHub under Devices & services. Check prayer times and test audio at low volume.

### How do I update NoorHub?

Available updates appear in your personal inbox. Make a backup first. As an administrator, unlock management in NoorHub and install the update from Messages or Settings. Confirm the Home Assistant restart separately.

## Plans

Basic is free. Plus and Family cover all household profiles.

### Basic · 17 free modules

- Prayer times and shared adhan
- Quran Studio and Live Quran Radio
- 245 duas and 85 adhkar in eight sessions
- Masjid Connect
- Mushaf

### Plus · 25 modules for all profiles

- Everything in Basic plus eight modules
- Tahajjud and Sunnah Fasting Planner
- Custom colours and Signature themes
- Practise 120 lessons in nine languages. Read the source, apply it and review after one and seven days.

### Family · 29 modules for all profiles

- Plus and four extra family modules
- Everyone sees timers and movie night.
- Family quiz with 2,500 questions in nine languages

### Only in NoorHub

In Home Assistant, open NoorHub → Subscription from any profile. Choose Plus or Family, monthly or yearly. Check the price and automatic renewal, then pay via Mollie. Only the Home Assistant owner can cancel with management unlocked. Try Plus or Family for 30 days after successful verification. With iDEAL this costs €0.01. Check the amount, first debit date and renewal. If checkout does not open in the app, copy the link into your browser. Scan the QR code on the payment card with your phone. The payment link lasts 15 minutes. Payments and discount codes stay outside the test app.

Once payment is confirmed, NoorHub activates your licence automatically, including on renewal. No code is needed.

[Plans](https://noorhubhome.com/en/#licenties)

## All modules

### Basic – included

- **Prayer Journey** — Prayer times, iqama, countdown and adhan. Choose separate favourites for Fajr and the other prayers.
- **Masjid Connect** — Discover mosques, check today's schedule and listen live. Pick a favourite per profile and use the gear for alerts and automatic playback. In My mosque settings choose a volume for autoplay and speaker playback. Leave blank to keep it.
- **Live Quran Radio** — Listen to three live stations and see the current and upcoming recitations.
- **Mushaf** — All plans get 13 editions under Quran. Turn pages or jump to a surah. Choose any of nine Assabile editions on the shelf to see full pages with original borders.
- **Quran Studio** — Quran Studio continues with the next surah by the same reciter.
- **99 Names of Allah** — Search by name, sound or meaning from Basic. Verse for each name. Five layouts via ⚙. Favourites and flashcards.
- **Daily Hadith** — Read the daily hadith with an explanation and a source reference.
- **Islamic calendar** — Hijri date from MAWAQIT and calendar indications; future dates may vary by source and region.
- **Tasbih & Dhikr** — Local counter with a personal goal and optional history.
- **Adhkar** — Choose from 85 adhkar in eight guided sessions. Recordings require internet access.
- **Dua Library** — Search 245 duas, check their sources and save your favourites.
- **Jumu'ah Experience** — Check Friday prayer times and open Al-Kahf. With Plus or Family, you can schedule automatic recitation.
- **Zakat Center** — Check your zakat year quickly or step by step. Compare gold and silver nisab or set your own. Hide amounts. Leaving clears them.
- **Wall Display** — Choose 11 layouts and up to 67 widgets per profile. Control Live in the screensaver. Tap to show the close button. Next prayer shows hours and minutes in the widget and gallery. Below an hour it shows minutes only.
- **Ayah of the Day** — Quran verse card with translation and recitation.
- **Hadith library** — Search by topic, check the sources and save your favourites.
- **Sadaqah** — Pick a garden deed alone or as a family. Daily flower without amount.

### Extra with Plus

- **Ramadan Command Center** — Suhoor and iftar overview with a configurable optional wake-up call.
- **Quran Journey** — Create a reading plan for Ramadan or any other time of year.
- **Sirah** — The life of the Prophet Muhammad ﷺ in 33 lessons.
- **Tahajjud Planner** — Set an alarm in the last third of the night, even after 120 minutes. It only rings before Fajr.
- **Hifz Academy** — Listen, recite from memory and schedule your next review.
- **Sunnah Fasting Planner** — Plan voluntary fasting days and set a suhoor alarm.
- **Quran alarm** — Wake up to selected verses with an optional gradual volume increase.
- **Learning paths** — Practise 120 lessons in nine languages. Read the source, apply it and review after one and seven days.

### Extra with Family

- **TV screen time** — Set a personal code and daily viewing allowance for each family member on a compatible TV.
- **Family quiz** — Family quiz with 2,500 questions in nine languages.
- **NoorHub Kids** — NoorHub Kids includes 155 lessons and ten final assessments. Translations and lesson content await independent review.
- **Family competition** — Choose whether to take part and view scores on a local scoreboard.

[Guide, connections and licences](https://github.com/jelle2503/noorhub-ha#network-connections) · [NoorHub](https://noorhubhome.com/en/)
