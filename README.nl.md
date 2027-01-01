# NoorHub · Nederlands

## Nieuw in 1.0.11

- **Betalen via Abonnement** — Open als gezinslid Abonnement in Home Assistant. Controleer het bedrag en de verlenging op de NoorHub-betaalpagina. Mollie verwerkt de betaling.
- **Betalen op een ander apparaat** — Scan de QR-code op de betaalkaart met je telefoon. De betaallink is 15 minuten geldig.
- **Mijn NoorHub** — De eigenaar kan bij een actief Mollie-abonnement via Abonnement een bestaand Noormarket-account koppelen. De code is tien minuten geldig. Bekijk daar apparaten, betalingen en verlenging.
- **Account ontkoppelen** — De eigenaar kan de accountkoppeling bij Abonnement verwijderen. Automatische verlenging blijft daarbij ongewijzigd.
- **Vast gezinsscherm** — Op een voorbereide thuisset herken je het gedeelde scherm bij Welkom en Instellingen. Beheer vergrendelt weer zodra je het verlaat.
- **Meerdere persoonlijke apparaten** — Koppel in Beheer een telefoon en tablet aan hetzelfde profiel. Met een eigen pincode kun je op elk bevestigd toestel bij Privé en je tv-tijd. Beheer vraagt aparte toestemming.
- **Herstel na herstart** — De Home Assistant-app wacht na een herstart van de Mini Computer op NoorHub en je profiel. Het dashboard keert vanzelf terug.
- **Wall Display na een update** — Een tablet kan na een update de schermbeveiliging van hetzelfde profiel herstellen. Bij afspelen, een voorbeeld of onopgeslagen invoer wacht NoorHub met vernieuwen.
- **Modulegebruik** — Als je modulegebruik deelt, tellen standaard alle profielen mee, ook op bestaande installaties. Iedere module telt eenmaal per installatie per dag, zonder namen of profielcodes. Uitgeschakeld delen blijft uit.
- **Alle gebruikers meetellen** — Zet dit als eigenaar uit bij Naam en privacy of in de wizard om alleen jezelf mee te tellen. Onverzonden gezamenlijke rapporten vervallen. Eerdere totalen blijven staan.
- **Mobiele proef koppelen** — Deze update ondersteunt de aparte NoorHub-proefapp voor Android en iOS. Gebruik thuis de welkomstkaart voor de eerste activatie of een QR-code of link voor een extra toestel. De app wordt apart geleverd.
- **Toestel loskoppelen** — Kies in de proefapp Instellingen → Persoonlijk om je eigen telefoon los te koppelen. De vaste gezinstablet en het laatste herstelapparaat blijven beschermd.
- **Wisselen van apparaatrol** — Wanneer de beheerder een toestel gedeeld of persoonlijk maakt, opent de proefapp bij het verbinden een vers dashboard. Privévensters sluiten en de koppeling blijft behouden.
- **Appslot** — In de proefapp kun je bij Persoonlijk je eigen toestelvergrendeling inschakelen. Ontgrendel opnieuw na een appwissel. Dit geeft geen toegang tot Beheer.
- **Gezinstablet aan de stroom** — Kies in de proefapp bij Persoonlijk of het lokale gezinsscherm aan blijft tijdens het opladen. Op de accu gelden de gewone scherminstellingen.
- **Opnieuw verbinden** — De proefapp herstelt korte onderbrekingen thuis automatisch. Bij langere uitval zie je de volgende poging en kun je zelf opnieuw proberen. Een lokaal gezinsscherm blijft de klok tonen.
- **Gebedsherinnering** — Kies in de proefapp bij Persoonlijk → Meldingen vijf of tien minuten vooraf. Deze herinnering staat standaard uit en werkt alleen in de geopende app met actuele gebedstijden.
- **Abonnement in de proefapp** — Bekijk je pakket en modules op de kaart Abonnement. Alleen de bevoegde eigenaar kan de verlenging stoppen. Betalen en kortingscodes blijven buiten de proefapp.

## Installatie

Maak als beheerder eerst een back-up. Installeer NoorHub via Marketplace, herstart Home Assistant en voeg NoorHub toe bij Apparaten & diensten. Controleer de gebedstijden en test het geluid op laag volume.

### Hoe werk ik NoorHub bij?

Beschikbare updates vind je in je persoonlijke inbox. Maak eerst een back-up. Als beheerder kun je na het ontgrendelen van het beheer de update installeren via Berichten of Instellingen. Bevestig daarna de herstart van Home Assistant.

## Abonnementen

Basic is gratis. Plus en Family gelden voor alle profielen in huis.

### Basic · 17 gratis modules

- Gebedstijden en gezamenlijke adhan
- Quran Studio en Live Quran Radio
- 245 dua’s en 85 adhkar in acht sessies
- Masjid Connect
- Mushaf

### Plus · 25 modules voor alle profielen

- Alles van Basic en acht extra modules
- Tahajjud en Sunnah Fasting Planner
- Eigen kleuren en Signature-thema’s
- Oefen 120 lessen in negen talen. Lees de bron, pas de les toe en herhaal na één en zeven dagen.

### Family · 29 modules voor alle profielen

- Plus en vier extra gezinsmodules
- Alle profielen zien de timers en Filmavond.
- Gezinsquiz met 2.500 vragen in negen talen

### Alleen via NoorHub

Open vanuit elk profiel in Home Assistant NoorHub → Abonnement. Kies Plus of Family per maand of per jaar. Controleer het bedrag en de automatische verlenging en betaal via Mollie. Alleen de eigenaar van Home Assistant kan in ontgrendeld beheer opzeggen. Na een geslaagde verificatie probeer je Plus of Family 30 dagen. Bij iDEAL betaal je hiervoor € 0,01. Controleer het bedrag, de eerste incassodatum en de verlenging. Opent de betaalpagina niet in de app? Kopieer de link en open die in je browser. Scan de QR-code op de betaalkaart met je telefoon. De betaallink is 15 minuten geldig. Betalen en kortingscodes blijven buiten de proefapp.

Na de betaalbevestiging activeert NoorHub je licentie automatisch, ook bij verlenging. Je hoeft geen code in te voeren.

[Abonnementen](https://noorhubhome.com/#licenties)

## Alle modules

### Basic – inbegrepen

- **Prayer Journey** — Gebedstijden, iqama, aftelling en adhan. Kies aparte favorieten voor Fajr en de overige gebeden.
- **Masjid Connect** — Ontdek moskeeën, bekijk het dagprogramma en luister live. Kies per profiel een favoriete moskee en stel via het tandwiel meldingen en automatisch luisteren in. Kies bij Mijn moskee via het tandwiel een volume voor automatisch afspelen en Op speaker. Laat leeg om het volume te behouden.
- **Live Quran Radio** — Luister naar drie livezenders en zie welke recitatie nu en hierna speelt.
- **Mushaf** — Onder Koran kies je in de boekenkast uit dertien uitgaven. Je bladert per pagina of springt naar een soera. Alle abonnementen hebben toegang. Kies in de boekenkast uit negen Assabile-uitgaven met het volledige blad en het originele sierkader.
- **Quran Studio** — Quran Studio speelt de volgende soera van dezelfde reciteur af.
- **99 Namen van Allah** — Zoek vanaf Basic op naam, uitspraak of betekenis. Open bij elke naam een bijpassend Koranvers. Vijf indelingen via het tandwiel. Favorieten en leerkaarten.
- **Dagelijkse Hadith** — Lees de hadith van vandaag met uitleg en bronvermelding.
- **Islamitische kalender** — Hijri-datum uit MAWAQIT en kalenderindicaties; toekomstige datums kunnen verschillen per bron en regio.
- **Tasbih & Dhikr** — Lokale teller met een eigen doel en optionele geschiedenis.
- **Adhkar** — Kies uit 85 adhkar in acht begeleide sessies. Voor de opnamen heb je internet nodig.
- **Dua Library** — Doorzoek 245 dua’s, bekijk de bronnen en bewaar je favorieten.
- **Jumu'ah Experience** — Bekijk de tijd voor het vrijdaggebed en open Al-Kahf. Met Plus of Family kun je de recitatie automatisch laten afspelen.
- **Zakat Center** — Bereken snel of loop je zakatjaar stap voor stap na. Vergelijk de nisab in goud en zilver of vul die in. Verberg bedragen. Bij vertrek worden ze gewist.
- **Wall Display** — Kies uit 11 indelingen en tot 67 widgets per profiel. Bedien Live in de schermbeveiliging. Tik voor de sluitknop. Volgend gebed toont in de widget en galerij uren en minuten. Onder een uur zie je alleen minuten.
- **Ayah of the Day** — Koranverskaart met vertaling en recitatie.
- **Hadith-bibliotheek** — Zoek op onderwerp, bekijk de bronnen en bewaar je favorieten.
- **Sadaqah** — Kies in de tuin een goede daad, alleen of samen. Een bloem markeert de dag zonder een bedrag op te slaan.

### Extra bij Plus

- **Ramadan Command Center** — Suhoor- en iftaroverzicht met instelbare, optionele wekroep.
- **Quran Journey** — Maak je eigen leesplan voor Ramadan of een ander moment in het jaar.
- **Sierah** — De levensloop van de profeet Mohammed ﷺ in 33 lessen.
- **Tahajjud Planner** — Plan je wekker in het laatste derde van de nacht, ook meer dan 120 minuten na het begin. De wekker gaat alleen vóór Fajr.
- **Hifz Academy** — Luister naar een recitatie, oefen uit je hoofd en plan je volgende herhaling.
- **Sunnah Fasting Planner** — Plan vrijwillige vastendagen en stel een wekker in voor suhoor.
- **Koranwekker** — Word wakker met gekozen verzen en laat het volume desgewenst geleidelijk stijgen.
- **Kennispaden** — Oefen 120 lessen in negen talen. Lees de bron, pas de les toe en herhaal na één en zeven dagen.

### Extra bij Family

- **TV-schermtijd** — Geef elk gezinslid een eigen code en dagelijks kijktegoed voor een geschikte tv.
- **Gezinsquiz** — Gezinsquiz met 2.500 vragen in negen talen.
- **NoorHub Kids** — NoorHub Kids biedt 155 lessen en tien eindproeven. De vertalingen en de lesinhoud wachten nog op onafhankelijke beoordeling.
- **Gezinscompetitie** — Doe vrijwillig mee en bekijk de scores op een lokaal scorebord.

[Handleiding, verbindingen en licenties](https://github.com/jelle2503/noorhub-ha#network-connections) · [NoorHub](https://noorhubhome.com/)
