// Interactive learning paths. Never persist answers, family mode or reflections.
(()=>{
const paths=[{"start":0,"end":15,"icon":"star","image":"ramadan-night"},{"start":15,"end":30,"icon":"sun","image":"hijaz-day"},{"start":30,"end":45,"icon":"chat","image":"gate"},{"start":45,"end":60,"icon":"arch","image":"madinah-day"},{"start":60,"end":70,"icon":"drop","image":"makkah-day"},{"start":70,"end":80,"icon":"heart","image":"madinah-night"},{"start":80,"end":90,"icon":"moon","image":"ramadan-night"},{"start":90,"end":100,"icon":"lamp","image":"ramadan-day"},{"start":100,"end":110,"icon":"book","image":"makkah-night"},{"start":110,"end":120,"icon":"leaf","image":"hijaz-night"}];
const refs=[
 "H6468","H4563","112:1","H4560","16:43",
 "3:8","7:156","6:59","39:53","7:180",
 "3:159","H4721","57:23","14:7","94:5-6",
 "30:17","H4560","4:86","43:13","24:61",
 "H58120","H58120","H5437","H5798","H5798",
 "24:58","4:86","H6274","59:18","41:30",
 "H5796","H4709","H5514","H5437","H4568",
 "49:6","17:34","4:58","8:27","3:135",
 "H4965","H3706","4:86","H4717","49:10",
 "20:14","H3700","62:9","7:31","2:144",
 "H4560","23:1-2","7:204","20:14","H6203",
 "20:132","62:9","H65097","2:83","4:103",
 "H65004","H3444","7:31","2:125","5:6",
 "H3313","5:6","H3444","H8386","H3313",
 "17:23","31:15","17:24","H3854","4:36",
 "30:21","5:2","42:38","H5439","31:18",
 "2:186","7:55","14:39","3:16","2:153",
 "33:42","3:191","H65102","13:28","H6274",
 "H4196","2:187","2:183","3:134","76:8-9",
 "49:12","2:271","2:185","H4202","41:30",
 "1:1","1:2","1:3","1:5","1:6",
 "112:1-4","113:1-5","114:1-6","103:1-3","108:1-3",
 "18:46","103:1-3","99:7","50:18","4:58",
 "18:110","17:14","4:135","39:53","H5354",
];
// Practice styles: explain, routine, dialogue, demonstrate, reflect,
// close reading, consider consequences, plan.
const methods=[
 6,0,0,4,2, 4,0,4,4,4, 6,7,6,1,0,
 1,4,2,1,2, 1,3,2,1,1, 3,2,5,4,1,
 2,2,2,2,2, 6,2,6,6,2, 2,2,2,2,2,
 0,7,7,7,3, 4,1,6,4,1, 2,7,3,2,7,
 0,3,3,3,1, 3,3,3,3,3,
 2,2,2,6,2, 2,7,2,6,2,
 4,4,4,4,4, 1,4,1,4,1,
 4,7,1,2,6, 2,6,7,7,1,
 5,5,5,5,5, 5,5,5,5,5,
 6,7,6,6,6, 0,6,6,4,6
];
// Contrast real applications from the same chapter.
const pairs=[],reviewPairs=[],weekPairs=[];
for(let i=0;i<120;i++){
 const offset=i%5,base=i-offset;
 const peers=[1,2,3,4].map(n=>base+(offset+n)%5);
 pairs.push([peers[1],peers[2]]);
 reviewPairs.push([peers[0],peers[2]]);
 // Source recall compares across topics, without reusing a reference.
 const candidates=[37,71,23,53].map(n=>(i+n)%120).filter(j=>refs[j]!==refs[i]);
 weekPairs.push(candidates.slice(0,2));
}
// Do not ask the reader to choose between eating and drinking after
// giving thanks, or between two nearly identical evening habits.
reviewPairs[23]=[20,21];
reviewPairs[24]=[21,22];
reviewPairs[27]=[25,26];
reviewPairs[29]=[25,26];
const catalogue={
 nl:{
  ui:{"home":"Mijn pad","all":"Alle paden","paths":"Kennispaden","chapters":"hoofdstukken","lessons":"lessen","lesson":"Les","start":"Start les","resume":"Ga verder","repeat":"Opnieuw oefenen","nextDay":"Naar terugblik","weekly":"Na een week","view":"Bekijk opdracht","chapter":"Hoofdstuk","completed":"afgerond","more":"Ontdek meer","reading":"Leeslessen","of":"van","choice":"Kiezen","understand":"Begrijpen","practice":"Oefenen","review":"Terugblik","what":"Welke toepassing past hier het best?","matches":"Dat past bij dit voorbeeld.","different":"Deze keuze past beter bij dit andere voorbeeld. Probeer het nog eens.","source":"Bekijk de bron","meaning":"Lees de bron","application":"Toepassing van NoorHub","explain":"Toelichting bij de bron","try":"Probeer het uit","solo":"Alleen","family":"Samen","small":"Kleine opdracht","talk":"Gesprek thuis","privacy":"NoorHub bewaart alleen je voortgang. De antwoorden blijven privé.","commit":"Ik ga dit oefenen","wait":"Neem de tijd om te oefenen","tomorrow":"De terugblik opent vanaf morgen.","back":"Terug","which":"Bij welke situatie hoort deze aanpak?","finish":"Rond de les af","done":"Les afgerond","weekDone":"Weekherhaling afgerond","again":"Verder met mijn pad","weeklyQ":"Welke toepassing herken je in deze bron?","fail":"De brontekst kon niet worden geladen.","qc":"Inhoudelijke beoordeling door de Ustaad volgt.","quran":"Koran","hadith":"Hadith","retry":"Opnieuw proberen","weekAt":"Weekherhaling vanaf"},
  paths:["Geloof en Tawhied","Dagelijkse Sunnah","Karakter en omgangsvormen","Het gebed","Reinheid en woedoe","Ouders, huwelijk en gezin","Dua en dhikr","Ramadan en vasten","De Koran begrijpen","Het hiernamaals"],
  chapters:["De basis van geloof","Allah leren kennen","Vertrouwen in je dag","Een dag beginnen","Aan tafel","Je dag afsluiten","Omgaan met elkaar","Eerlijk en betrouwbaar","Goed gezelschap","Ruimte voor salah","Met aandacht","Thuis en samen","Voor de woedoe","Bewust oefenen","Aandacht voor ouders","Samen een thuis","Persoonlijke dua","Gedenken in je dag","Een vastendag","Voorbij de maaltijd","Al-Fatihah","Korte soera’s","Leven met besef","Hoop en verantwoordelijkheid"],
  insights:[
   "Wat je gelooft, stuurt ook je bedoeling en je gedrag.",
   "Een naam van Allah helpt je begrijpen wat je in je dua vraagt.",
   "Vertrouwen laat ruimte voor inspanning én voor een uitkomst die je niet beheerst.",
   "Een alledaags moment kan je helpen om bewust aan Allah te denken.",
   "Aan tafel is er aandacht voor de Gever en voor wie naast je zit.",
   "Een vast avondmoment helpt bij aandacht, rust en regelmaat.",
   "De toon van je eerste reactie kan de ander ruimte geven.",
   "Vraag je af welk recht of vertrouwen je hier beschermt.",
   "Goede omgang begint met oog voor de behoefte van de ander.",
   "Voorbereiding helpt om de tijd en bedoeling van het gebed te bewaken.",
   "Je aandacht mag steeds terugkeren naar Allah.",
   "Plan samen met geduld en houd rekening met elkaar.",
   "Een schone plek en rituele reinheid zijn twee verschillende aandachtspunten.",
   "Kijk precies waar de tekst wassen of vegen beschrijft.",
   "Respectvol spreken kan samengaan met een eigen grens.",
   "Goede zorg begint met vragen wat iemand nodig heeft.",
   "Je kunt je rechtstreeks tot Allah richten met hoop en nederigheid.",
   "Verbind de herinnering aan Allah met een herkenbaar moment.",
   "De intentie en je omgang met anderen geven het vasten betekenis.",
   "Ook buiten de maaltijd kun je een gewoonte uit Ramadan meenemen.",
   "Lees het vers in verband met de lofprijzing en de smeekbede in deze soera.",
   "Zoek de kern van de soera in de woorden van de verzen zelf.",
   "Juist een kleine keuze laat zien wat je belangrijk vindt.",
   "Verantwoording en hoop op vergeving horen bij elkaar.",
  ],
  prompts:[
   "Leg dit zonder spiekbriefje uit en controleer één woord in de bron.",
   "Eén stelt de vraag, de ander legt uit. Zoek samen de aanwijzing in de tekst.",
   "Kies een vast moment voor deze stap en probeer hem vandaag uit.",
   "Spreek af wie het voorbeeld voordoet en wie het volgende moment herkent.",
   "Spreek de eerste zin hardop uit. Probeer ook een zachtere formulering.",
   "Speel de situatie na, wissel van rol en bespreek welke woorden hielpen.",
   "Loop deze handeling langzaam door. Controleer het lastige punt in de tekst.",
   "Doe het om de beurt voor en geef één vriendelijke aanwijzing.",
   "Kies een geschikt moment en formuleer je eigen woorden in stilte.",
   "Kies samen een herinneringsmoment. Je eigen woorden mag je privé houden.",
   "Lees de passage opnieuw. Vertel de betekenis uit je hoofd en vergelijk.",
   "Eén leest, de ander benoemt de kern. Wijs samen de bijbehorende woorden aan.",
   "Bedenk wie je keuze raakt en wat je vandaag al kunt doen.",
   "Bedenk een tweede voorbeeld zonder namen. Welke stap maakt verschil?",
   "Zet deze stap in een dagplanning. Waar past hij als het druk is?",
   "Leg twee dagschema’s naast elkaar en kies samen een haalbaar moment.",
  ],
  lessons:[
   // 01 · De basis van geloof
   ["Wat betekent imaan?","Je ziet glas op het fietspad.","Haal het veilig weg. Ook zo wordt geloof zichtbaar.","Wie kan hier straks veilig langs?"],
   ["De zes geloofspijlers","Iemand telt vijf geloofspijlers, net als de zuilen van de islam.","Noem de zes. Geloof in Allah, Zijn engelen, boeken, boodschappers, de Laatste Dag en de voorbeschikking.","Welke twee haal je snel door elkaar?"],
   ["Wat is Tawhied?","Een vriend vraagt aan wie wij aanbidding richten.","Leg uit dat Allah Eén is en dat wij alleen Hem aanbidden.","Wat betekent ‘alleen’ in je antwoord?"],
   ["Geloof en intentie","Je wilt een gift filmen voor de reacties.","Ga na voor wie je dit doet. Je bedoeling telt.","Zou je ook geven zonder camera?"],
   ["Een vraag over geloof","Je krijgt een geloofsvraag waarop je geen antwoord weet.","Zeg wat je nog niet weet en vraag een deskundige.","Wie kan je antwoord controleren?"],
   // 02 · Allah leren kennen
   ["De Schenker","Je wilt standvastig blijven als je verhuist.","Vraag de Schenker om genade en een standvastig hart.","Wat vraag je naast een nieuw begin?"],
   ["De Barmhartige","Iemand denkt buiten Allahs barmhartigheid te vallen.","Lees hoe Zijn barmhartigheid alles omvat.","Welk woord maakt de reikwijdte duidelijk?"],
   ["De Alwetende","Een blad valt ongemerkt op straat.","Bedenk dat zelfs dit Allah niet ontgaat.","Waarom is zo’n klein blad een sterk voorbeeld?"],
   ["De Vergevende","Na een fout durf je amper terug te keren.","Vraag vergeving en wanhoop niet aan Allahs genade.","Welke eerste stap durf je nu te zetten?"],
   ["Namen in een dua","Je zoekt woorden voor een dua om kennis.","Roep Allah aan met een passende naam, zoals Al-Alim.","Waarom past deze naam bij je vraag?"],
   // 03 · Vertrouwen in je dag
   ["Een lastige keuze","Twee opleidingen lijken even geschikt.","Overleg, kies en vertrouw daarna op Allah.","Wie ziet iets dat jij mist?"],
   ["Inzet en vertrouwen","Je hoopt op werk maar verstuurt geen sollicitaties.","Kom in actie zoals de vogels die ’s morgens uitvliegen.","Wat zou vandaag jouw eerste sollicitatiestap zijn?"],
   ["Als iets anders loopt","Je plaats in het team gaat naar iemand anders.","Geef teleurstelling ruimte zonder erin te blijven hangen.","Wat blijft na dit verlies mogelijk?"],
   ["Dankbaarheid in het kleine","Je hebt ineens weer warm water.","Benoem de gunst en dank Allah ervoor.","Welke gewone gunst mis je pas als ze wegvalt?"],
   ["Een moment van hoop","Je ziet alleen nog de moeilijke kant van je studie.","Zoek ook het gemak dat met moeite komt.","Wie of wat maakt leren vandaag iets lichter?"],
   // 04 · Een dag beginnen
   ["Ontwaken","Je wekker gaat. Je hand zoekt meteen je telefoon.","Begin de ochtend met het verheerlijken van Allah.","Wat kun je doen vóór je het scherm ontgrendelt?"],
   ["Je dag bewust beginnen","Vandaag help je vrijwillig in de buurt.","Bepaal voor je begint waarom je helpt.","Hoe verandert je hulp als niemand je ziet?"],
   ["De eerste begroeting","Onderweg groet iemand je met de salaam.","Groet even goed of nog beter terug.","Hoe klinkt een nog mooiere groet?"],
   ["Onderweg naar buiten","Je stapt voor een reis in de trein.","Denk aan Wie dit vervoer voor je mogelijk maakt.","Wat kun je onderweg niet zelf regelen?"],
   ["Bij thuiskomst","Je komt thuis en iedereen is bezig.","Begroet je huisgenoten bij binnenkomst.","Hoe begroet je iemand die druk bezig is?"],
   // 05 · Aan tafel
   ["Voor de eerste hap","Je vork is al onderweg naar je mond.","Noem Allahs naam voor de eerste hap.","Wat herinnert je eraan vóór je begint?"],
   ["Samen van één schaal","Je reikt over anderen heen naar de schaal.","Neem van wat dicht bij jou ligt.","Wat verandert dit voor de persoon tegenover je?"],
   ["Ruimte maken voor een gast","Een onverwachte gast staat aan de deur.","Schuif op en bied de gast een plaats aan.","Waar kan de gast zitten zonder om ruimte te vragen?"],
   ["Waardering voor het eten","Het avondeten is op. Wat zeg je?","Prijs Allah voor de maaltijd.","Wat zeg je bij je laatste hap?"],
   ["Na de maaltijd","Je zet je lege glas op het aanrecht.","Dank Allah ook voor wat je hebt gedronken.","Waarvoor ben je dankbaar bij deze slok?"],
   // 06 · Je dag afsluiten
   ["Rust in huis","Na Isha wil je een slaapkamer binnenlopen.","Klop eerst aan en respecteer het privémoment.","Wat doe je als niemand antwoordt?"],
   ["De laatste begroeting","Vanuit de gang klinkt een laatste salaam.","Beantwoord ook die laatste groet.","Hoe weet de ander dat je hem hebt gehoord?"],
   ["Voor het slapengaan","Je zoekt een korte recitatie voor de nacht.","Lees de laatste twee verzen van Al-Baqarah.","Welke twee versnummers zoek je op?"],
   ["Even terugkijken","De dag is om. Wat neem je mee naar morgen?","Kies één daad van vandaag om bij stil te staan.","Welke daad wil je morgen anders doen?"],
   ["Eén gewoonte vasthouden","Een goede gewoonte verdwijnt zodra je het druk hebt.","Kies een klein vast moment om vol te houden.","Wat lukt zelfs op een drukke avond?"],
   // 07 · Omgaan met elkaar
   ["Een zachte correctie","Je neefje stoot een glas om. Iedereen kijkt.","Stel hem gerust en pak samen een doekje.","Welke woorden nemen de spanning weg?"],
   ["Als je boos bent","Een speler beschuldigt je van vals spelen.","Pauzeer voordat je boos reageert.","Hoe klinkt een vraag zonder beschuldiging?"],
   ["Een grap in de familieapp","De familieapp lacht om je afwezige broer.","Kom voor hem op en stop de grap.","Hoe stop je de grap zonder iemand te vernederen?"],
   ["Zeggen of zwijgen?","Een vriend laat trots zijn werk zien.","Vraag eerst of hij advies wil.","Wat als je vriend alleen iets wil delen?"],
   ["Een klein gebaar","Je buur staat met volle handen voor de deur.","Vraag of je de deur mag openen.","Hoe laat je ruimte om nee te zeggen?"],
   // 08 · Eerlijk en betrouwbaar
   ["Als je twijfelt","Er gaat een onbevestigd verhaal over een klasgenoot rond.","Controleer het bericht voordat je iemand schaadt.","Wat weet je zelf en wat heb je alleen gehoord?"],
   ["Een belofte nakomen","Je had beloofd vanmiddag te helpen. Een vriend nodigt je uit.","Houd je afspraak of overleg tijdig over een ander moment.","Wanneer moet de ander uiterlijk van je horen?"],
   ["Geleende spullen","Je vindt een geleend boek in je kast.","Geef het terug aan de eigenaar.","Hoe komt het boek vandaag terug?"],
   ["Een geheim bewaren","Een vriend vertelt iets persoonlijks. Anderen zijn nieuwsgierig.","Bewaar zijn vertrouwen. Deel het verhaal niet.","Wat zeg je zonder de inhoud te delen?"],
   ["Je fout erkennen","Je hebt iemand ten onrechte beschuldigd.","Erken je fout, vraag vergeving en zet het recht.","Wie moet je rechtzetting ook horen?"],
   // 09 · Goed gezelschap
   ["Je buren leren kennen","Er komen nieuwe buren naast je wonen.","Stel je voor en bied praktische hulp aan.","Welke hulp kan de buur makkelijk weigeren?"],
   ["Een zieke bezoeken","Een klasgenoot herstelt thuis na een operatie.","Vraag wanneer een kort bezoek welkom is.","Wat als bezoek vandaag te veel is?"],
   ["De groet beantwoorden","Iemand die je amper kent zegt salaam.","Beantwoord de groet ook als je haast hebt.","Hoe reageer je terwijl je doorloopt?"],
   ["Iemand erbij betrekken","Een nieuwkomer zit alleen tijdens de pauze.","Nodig diegene uit zoals je zelf graag ontvangen wordt.","Welke uitnodiging voelt vrijblijvend?"],
   ["Een ruzie bijleggen","Twee vrienden praten na ruzie niet meer.","Luister naar beiden en help vrede te sluiten.","Hoe laat je beiden uitpraten?"],
   // 10 · Ruimte voor salah
   ["De betekenis van het gebed","Een kind vraagt waarom je steeds bidt.","Leg uit dat je Allah in het gebed gedenkt.","Hoe leg je gedenken uit aan een kind?"],
   ["De vijf momenten","Je wilt alle verplichte gebeden in je planner zetten.","Noteer Fajr, Dhuhr, Asr, Maghrib en Isha.","Welk gebed valt in je drukste uur?"],
   ["De oproep herkennen","De vrijdagoproep klinkt terwijl je verkoopt.","Leg de handel stil voor het vrijdaggebed als dat voor jou geldt.","Wat leg je vóór de oproep al klaar?"],
   ["Voorbereid vertrekken","Je vertrekt direct van je werk naar de moskee.","Leg passende kleding klaar.","Wat neem je mee in je werktas?"],
   ["Een plek voor gebed","In een onbekende kamer zoek je de gebedsrichting.","Bepaal waar de Kaäba is en richt je die kant op.","Hoe controleer je de richting op deze plek?"],
   // 11 · Met aandacht
   ["Je intentie","Je gaat bidden terwijl anderen toekijken.","Sta stil bij je bedoeling om voor Allah te bidden.","Wat verandert er als er geen publiek is?"],
   ["Rust bij de start","Het gebed begint terwijl je nog gehaast bent.","Neem een rustig moment voor een aandachtige start.","Hoe herken je dat je tot rust komt?"],
   ["Luisteren naar de recitatie","Je hoort de Koranrecitatie maar praat nog door.","Onderbreek het gesprek en luister aandachtig.","Wat zeg je om het gesprek te pauzeren?"],
   ["Wanneer je afdwaalt","Tijdens het gebed denk je aan je boodschappen.","Breng je aandacht terug naar de herinnering aan Allah.","Waar richt je je aandacht opnieuw op?"],
   ["Na de salaam","Je wilt direct na de salaam weer opstaan.","Neem even tijd voor dhikr.","Welk moment houd je vrij na de afsluiting?"],
   // 12 · Thuis en samen
   ["Een uitnodiging thuis","Je kinderen zijn nog aan het spelen als het gebed nadert.","Nodig ze met geduld uit om samen te bidden.","Hoe nodig je uit zonder te haasten?"],
   ["Op tijd in de moskee","De vrijdagmarkt overlapt met Jumu'ah.","Plan je vertrek zodat je de oproep kunt volgen.","Hoeveel reistijd heb je nodig?"],
   ["Rust in de rij","Er zit een opening in de gebedsrij.","Sluit rustig aan en maak de rij recht.","Hoe sluit je aan zonder iemand te duwen?"],
   ["Rekening houden met anderen","Iemand schuift onhandig langs je heen.","Spreek de ander vriendelijk aan.","Welke vriendelijke zin past hier?"],
   ["Je week voorbereiden","Je nieuwe rooster laat weinig pauzes toe.","Leg de gebedstijden naast je rooster en reserveer tijd.","Welke pauze kun je vooraf vrijhouden?"],
   // 13 · Voor de woedoe
   ["Waarom reinheid?","Je handen zijn schoon. Waarom nog rituele reinheid?","Onderscheid zichtbaar vuil van reinheid als deel van het geloof.","Wat kun je niet aan je handen zien?"],
   ["Water binnen bereik","De kraan is ver van je zitplaats.","Zet een kan met water binnen handbereik.","Hoe zet je het water veilig binnen bereik?"],
   ["Zuinig omgaan met water","Tijdens het wassen stroomt veel water weg.","Draai de kraan zachter en voorkom verspilling.","Wanneer kan de kraan even uit?"],
   ["Een schone plek","Er ligt vuil op de plek waar je wilt bidden.","Maak de gebedsplek schoon als blijk van zorg.","Welk deel van de plek vraagt aandacht?"],
   ["Een vaste routine","Je vergeet de voorbereiding tot het gebed begint.","Koppel het controleren van je woedoe aan de gebedstijd.","Wat wordt jouw herinneringsmoment?"],
   // 14 · Bewust oefenen
   ["Eerst de handen","Een kind vraagt waarmee de getoonde wassing begint.","Laat zien hoe je eerst je handen wast.","Welke stap volgt in de beschrijving na de handen?"],
   ["Armen wassen","Je mouwen bedekken je ellebogen.","Stroop ze op en was ook de ellebogen.","Welk deel blijft onder de mouw verborgen?"],
   ["Het hoofd bestrijken","Je twijfelt of je water over je hoofd moet gieten.","Laat zien hoe je met vochtige handen over het hoofd strijkt.","Hoe verschilt strijken van overgieten?"],
   ["Aandacht voor de voeten","Op je voet is een droog plekje zichtbaar.","Let bij het wassen op de hele voet, ook de hiel.","Waar controleer je nog op droge plekken?"],
   ["Samen de volgorde oefenen","Je helpt iemand de volgorde te onthouden.","Doe de stappen van de overlevering langzaam voor.","Waar in de volgorde aarzel je?"],
   // 15 · Aandacht voor ouders
   ["Luisteren zonder haast","Je vader vertelt voor de derde keer hetzelfde.","Luister uit en antwoord met respect.","Wat kun je vragen als hij klaar is?"],
   ["Een verschil van mening","Je bent het oneens met je ouders.","Houd je grens en blijf goed met hen omgaan.","Hoe zeg je respectvol nee?"],
   ["Hulp aanbieden","Je moeder heeft een moeilijke dag.","Bied hulp aan en vraag Allah om genade voor je ouders.","Welk klusje kan vandaag verlichting geven?"],
   ["Familiebanden onderhouden","Een familielid neemt zelf nooit contact op.","Neem zelf initiatief als dat veilig kan.","Welke vorm van contact voelt veilig?"],
   ["Even bellen","Je hebt maar vijf minuten voor je volgende afspraak.","Bel je ouders kort en vraag hoe het gaat.","Welke vraag past in vijf minuten?"],
   // 16 · Samen een thuis
   ["Zorg voor je gezin","Je partner komt uitgeput thuis.","Toon genegenheid en vraag wat verlichting geeft.","Wat zou je eerst willen vragen?"],
   ["Taken verdelen","Na het eten ruimt steeds dezelfde persoon op.","Verdeel de taken zodat je elkaar helpt.","Wie doet nu het onzichtbare werk?"],
   ["Een besluit overleggen","Jullie plannen een verhuizing die iedereen raakt.","Overleg met alle betrokkenen voor het besluit.","Wie heeft nog niets kunnen zeggen?"],
   ["Ruimte voor elkaar","Je partner heeft even stilte nodig.","Toon medeleven en geef ruimte.","Hoe bied je rust zonder afstandelijk te worden?"],
   ["Een kind laten uitpraten","Je kind zoekt lang naar woorden.","Keer je naar je kind toe en laat het uitpraten.","Hoe laat je merken dat er tijd is?"],
   // 17 · Persoonlijke dua
   ["Waarom vragen?","Je voelt je te klein om zelf iets te vragen.","Richt je rechtstreeks tot Allah. Hij is nabij.","Wat durf je in je eigen woorden te vragen?"],
   ["Met aandacht beginnen","Je maakt je druk over hoe je dua klinkt voor anderen.","Vraag in alle nederigheid en met zachte stem.","Hoe klinkt je vraag als je alleen bent?"],
   ["Woorden van dank","Je hebt lang op goed nieuws gewacht en het komt.","Begin met lof voor de ontvangen gunst.","Welke gunst wil je bij naam noemen?"],
   ["Vergeving vragen","Je hebt berouw over een harde opmerking.","Vraag je Heer om vergeving en herstel de schade.","Wat moet je bij de ander herstellen?"],
   ["Geduld met een antwoord","Je vraagt al weken om uitkomst.","Zoek steun in geduld en gebed.","Wat kan je helpen terwijl je wacht?"],
   // 18 · Gedenken in je dag
   ["Na het ontwaken","Je opent de gordijnen in het ochtendlicht.","Verheerlijk Allah in de ochtend.","Welke ochtendhandeling kan als herinnering dienen?"],
   ["Tijdens een wandeling","Tijdens een wandeling vallen de wolken je op.","Denk na over de schepping en gedenk de Schepper.","Wat valt je op aan de lucht?"],
   ["Na het gebed","Je hebt het verplichte gebed net afgesloten.","Herinner je in je dhikr dat Allah geen deelgenoot heeft.","Wat betekent ‘geen deelgenoot’ hier?"],
   ["Bij spanning","Je voelt spanning voor een gesprek.","Neem een moment voor dhikr als bron van rust.","Wanneer in het gesprek kun je even pauzeren?"],
   ["Voor het slapen","Je zoekt een avondgewoonte met de Koran.","Reciteer ’s nachts de slotverzen van Al-Baqarah.","Waar vind je de twee slotverzen?"],
   // 19 · Een vastendag
   ["Je bedoeling","Je omgeving vast. Wat drijft jou?","Richt je vasten op geloof en hoop op Allahs beloning.","Wat zou je bedoeling zijn als je alleen vastte?"],
   ["Samen voor suhoor","Aan tafel is er twijfel over het einde van suhoor.","Controleer het aanbreken van de ware dageraad.","Hoe controleer je de lokale begintijd van Fajr?"],
   ["Een drukke ochtend","Je ochtend zit vol afspraken terwijl je vast.","Kies één bewuste daad die je godsbewustzijn versterkt.","Op welk druk moment wil je bewust kiezen?"],
   ["Geduld in de middag","Een collega maakt een scherpe opmerking vlak voor iftar.","Beheers je boosheid en overweeg vergeving.","Wat kun je zeggen zonder terug te kwetsen?"],
   ["De iftar delen","Er is vanavond genoeg eten voor een extra bord.","Deel eten met iemand in nood zonder dank te verwachten.","Hoe deel je zonder iets terug te vragen?"],
   // 20 · Voorbij de maaltijd
   ["Woorden tijdens het vasten","De lunchpauze verandert in roddelen.","Bescherm de afwezige door van onderwerp te veranderen.","Hoe verander je het onderwerp op een rustige manier?"],
   ["Geven in stilte","Je wilt iemand helpen zonder diegene in verlegenheid te brengen.","Geef discreet aan wie het nodig heeft.","Wie hoeft niets van je gift te weten?"],
   ["Tijd voor de Koran","Je Ramadanagenda loopt vol met uitnodigingen.","Reserveer dagelijks een moment voor de Koran als leiding.","Welke afspraak met jezelf is haalbaar?"],
   ["De laatste nachten","De laatste nachten breken aan. Wat verdient aandacht?","Maak ruimte voor nachtgebed in de hoop op Laylat al-Qadr.","Welke avond houd je tijd vrij voor gebed?"],
   ["Na Ramadan","Na Eid valt je vaste leesmoment weg.","Zet je goede gewoonte in een haalbare vorm voort.","Welke kleine leesgewoonte past na Eid?"],
   // 21 · Al-Fatihah
   ["De opening","Je begint Al-Fatihah. Met wiens naam open je?","Begin in de naam van Allah.","Welke namen hoor je bij de opening?"],
   ["Lof en dank","Aan wie komt de lof toe in het tweede vers?","Prijs Allah als Heer van alle werelden.","Hoe ruim is ‘alle werelden’?"],
   ["Barmhartigheid","Welke eigenschappen hoor je in het derde vers?","Herken Ar-Rahman en Ar-Rahim, twee namen van barmhartigheid.","Welke twee namen hoor je ook in de opening?"],
   ["Hulp vragen","Je komt bij het vers over aanbidding en hulp.","Richt beide tot Allah alleen.","Welke twee werkwoorden staan samen in dit vers?"],
   ["Een gebed om leiding","Een vriend vraagt wat wij vragen voor onze weg.","Vraag om leiding op het rechte pad.","Waar vraag je om bij een moeilijke keuze?"],
   // 22 · Korte soera’s
   ["Al-Ikhlas","Iemand vraagt of Allah ergens op lijkt.","Lees Al-Ikhlas. Niets is aan Hem gelijk.","Welke woorden sluiten iedere vergelijking uit?"],
   ["Al-Falaq","Je zoekt bescherming tegen afgunst.","Zoek toevlucht bij de Heer van de dageraad.","Waar wordt afgunst in de soera genoemd?"],
   ["An-Nas","Je herkent een kwade influistering.","Zoek toevlucht bij de Heer van de mensen.","Bij Wie zoek je bescherming tegen influistering?"],
   ["Al-Asr","Jullie willen elkaar helpen je tijd goed te gebruiken.","Spreek elkaar aan op waarheid en geduld.","Wat kun je een vriend geduldig helpen volhouden?"],
   ["Al-Kawthar","Welke reactie op de overvloed noemt Al-Kawthar?","Herken de oproep om voor je Heer te bidden en te offeren.","Welke twee handelingen noemt het tweede vers?"],
   // 23 · Leven met besef
   ["Wat is blijvend?","Je vergelijkt je bezit met dat van een ander.","Kijk welke goede daden blijvende waarde hebben.","Wat van vandaag heeft ook morgen waarde?"],
   ["Je tijd besteden","Je hebt een vrij uur. Wat doe je ermee?","Help iemand en moedig geduld en waarheid aan.","Aan wie kun je dat vrije uur besteden?"],
   ["Kleine goede daden","Je denkt dat een klein gebaar niets uitmaakt.","Doe het goede, zelfs het gewicht van een stofje telt.","Welk klein gebaar blijft vaak ongezien?"],
   ["Zorg voor je woorden","Je staat op het punt een gemene reactie te sturen.","Bedenk dat je woorden worden opgetekend.","Zou je die reactie ook willen teruglezen?"],
   ["Iets goedmaken","Je hebt iets gehouden wat van een ander is.","Geef het toevertrouwde terug.","Welke afspraak over teruggave kun je maken?"],
   // 24 · Hoop en verantwoordelijkheid
   ["De ontmoeting met Allah","Je hoopt je Heer te ontmoeten. Hoe bereid je je voor?","Doe goed en aanbid Hem zonder deelgenoten.","Welke daad kun je doen zonder erkenning te zoeken?"],
   ["Rekenschap","Je denkt na over je eigen levensboek.","Kijk eerlijk naar je eigen daden.","Wat zou je eerlijk over vandaag opschrijven?"],
   ["Recht doen aan anderen","Een eerlijk getuigenis kan je familie benadelen.","Spreek rechtvaardig, ook als het tegen jezelf ingaat.","Zou je hetzelfde zeggen over een onbekende?"],
   ["Hoop op vergeving","Je denkt dat je verleden elke nieuwe start uitsluit.","Verlies de hoop op Allahs vergeving niet.","Welke stap naar herstel ligt nog open?"],
   ["Een blijvend spoor","Je kent iemand die graag vrijwilligerswerk zou doen.","Wijs de weg naar een goede daad die verder kan doorwerken.","Wie kun je met een goed initiatief verbinden?"],
  ]
 },
 en:{
  ui:{"home":"My path","all":"All paths","paths":"Learning paths","chapters":"chapters","lessons":"lessons","lesson":"Lesson","start":"Start lesson","resume":"Continue","repeat":"Practise again","nextDay":"Review now","weekly":"After a week","view":"View task","chapter":"Chapter","completed":"completed","more":"Explore more","reading":"Reading lessons","of":"of","choice":"Choose","understand":"Understand","practice":"Practise","review":"Review","what":"Which response fits best here?","matches":"That fits the example.","different":"Your choice fits this other example better. Try again.","source":"View source","meaning":"Read the source","application":"NoorHub application","explain":"Source notes","try":"Try it out","solo":"Alone","family":"Together","small":"Small task","talk":"Family conversation","privacy":"NoorHub saves only your progress. Your answers stay private.","commit":"I’ll practise this","wait":"Take time to practise","tomorrow":"The review opens tomorrow.","back":"Back","which":"Which situation fits this approach?","finish":"Complete lesson","done":"Lesson complete","weekDone":"Weekly review complete","again":"Continue my path","weeklyQ":"Which application do you recognise in this source?","fail":"The source text could not be loaded.","qc":"Review by the Ustaad is pending.","quran":"Quran","hadith":"Hadith","retry":"Try again","weekAt":"Weekly review from"},
  paths:["Faith and Tawhid","Daily Sunnah","Character and manners","Prayer","Purity and wudu","Parents, marriage and family","Dua and dhikr","Ramadan and fasting","Understanding the Quran","The Hereafter"],
  chapters:["Foundations of faith","Knowing Allah","Trust in daily life","Starting the day","At the table","Ending the day","Getting along","Honesty and trust","Good company","Making time for prayer","Praying with care","At home and together","Before wudu","Practising carefully","Caring for parents","Sharing a home","Personal supplication","Remembering Allah","A day of fasting","Beyond meals","Al-Fatihah","Short surahs","Living with awareness","Hope and responsibility"],
  insights:[
   "Belief shapes both motives and behaviour.",
   "A name of Allah can illuminate what you ask for.",
   "Trust allows for effort and for outcomes beyond your control.",
   "An everyday moment can remind you of Allah.",
   "At meals consider both the Giver and the people beside you.",
   "An evening routine can make space for reflection and calm.",
   "The tone of your first response can put someone at ease.",
   "Identify the right or trust at stake.",
   "Good company starts with noticing another person’s needs.",
   "Preparation protects the time and purpose of prayer.",
   "You can keep bringing your attention back to Allah.",
   "Plan patiently and consider one another.",
   "A clean space and ritual purity are distinct concerns.",
   "Notice where the text describes washing or wiping.",
   "Respect can coexist with a personal boundary.",
   "Care starts with asking what someone needs.",
   "You can turn directly to Allah with hope and humility.",
   "Connect remembrance to a familiar moment.",
   "Intention and conduct give fasting meaning.",
   "A Ramadan habit can extend beyond mealtimes.",
   "Read the verse in the context of praise and supplication in this surah.",
   "Find the central theme in the words of the surah.",
   "A small decision can show what you value.",
   "Accountability goes hand in hand with hope for forgiveness.",
  ],
  prompts:[
   "Explain it from memory and check one word in the source.",
   "Take turns asking and explaining. Locate the clue in the text.",
   "Choose a regular cue and try this today.",
   "Agree who will demonstrate and who will spot the next opportunity.",
   "Say your first sentence aloud. Try a gentler version.",
   "Act it out, swap roles and discuss which words helped.",
   "Rehearse slowly. Check the difficult detail in the text.",
   "Take turns demonstrating and offer one kind suggestion.",
   "Choose a moment and form your own words silently.",
   "Pick a shared reminder. You can keep your words private.",
   "Read again, explain from memory and compare.",
   "One reads, the other summarises. Point out the matching words together.",
   "Consider who is affected and what you can do today.",
   "Invent a second example without names. Which step helps?",
   "Fit this into a day plan. What about a busy day?",
   "Compare two schedules and find a workable moment together.",
  ],
  lessons:[
   // 01 · Foundations of faith
   ["What is faith?","There's broken glass on the path.","Remove it safely. Faith shows in actions too.","Who can pass safely now?"],
   ["Six pillars","Someone counts five articles of faith.","Name all six: Allah, His angels, books, messengers, the Last Day and divine decree.","Which two do you mix up?"],
   ["Tawhid","Who deserves our worship?","Worship Allah alone. He is One.","What does “alone” mean here?"],
   ["Intention","You want applause for your donation.","Check your motive before giving.","Would you give without an audience?"],
   ["Questions","You cannot answer a religious question.","Admit it and ask someone knowledgeable.","Who can check your answer?"],
   // 02 · Knowing Allah
   ["The Bestower","You fear losing your way after moving.","Ask the Bestower for mercy and a steadfast heart.","What do you need beyond a fresh start?"],
   ["Mercy","Someone feels beyond Allah's mercy.","Notice how His mercy encompasses everything.","Which word shows the scope of mercy?"],
   ["The All-Knowing","A leaf falls unnoticed.","Remember that even this is known to Allah.","Why is a tiny leaf a strong example?"],
   ["Forgiveness","A mistake keeps you from returning.","Seek forgiveness without despairing.","What first step feels possible now?"],
   ["Divine names","You want to ask for knowledge.","Call on Allah by a fitting name, such as Al-Alim.","Why does this name fit your request?"],
   // 03 · Trust in daily life
   ["Decisions","Two courses appeal equally.","Consult, decide and trust Allah.","Who sees something you missed?"],
   ["Effort","You hope for work but never apply.","Take action like birds setting out at dawn.","What job application step could you take today?"],
   ["Disappointment","Someone else wins your place.","Acknowledge the loss without dwelling on it.","What remains possible after the loss?"],
   ["Gratitude","Hot water is finally back.","Name this blessing and thank Allah.","Which everyday gift do you miss only when it is gone?"],
   ["Hope","Studying feels impossibly hard.","Look for the ease that accompanies hardship.","Who or what makes learning easier today?"],
   // 04 · Starting the day
   ["Waking up","The alarm rings. You reach for your phone.","Begin by glorifying Allah this morning.","What can you do before unlocking the screen?"],
   ["A purpose","You are volunteering today.","Decide why you want to help.","How would you help if nobody saw?"],
   ["First greeting","Someone greets you with salam outside.","Return an equal or better greeting.","How could you make the greeting warmer?"],
   ["Setting out","You board a train.","Remember Who made this journey possible.","What part of travel is beyond your control?"],
   ["Coming home","Everyone is busy when you arrive.","Greet the people at home.","How do you greet someone who is busy?"],
   // 05 · At the table
   ["First bite","Your fork is already raised.","Mention Allah's name before eating.","What could remind you before you begin?"],
   ["Sharing a dish","You reach across the platter.","Eat from the part nearest you.","How does this help the person opposite?"],
   ["A guest","An unexpected visitor arrives.","Make room and offer a seat.","Where can the guest sit without having to ask?"],
   ["After dinner","Your meal is over.","Praise Allah for the food.","What do you say after your last bite?"],
   ["After drinking","You put down an empty glass.","Thank Allah for the drink too.","What makes you grateful for this sip?"],
   // 06 · Ending the day
   ["Privacy","You approach a bedroom after Isha.","Knock and wait for permission.","What if nobody answers?"],
   ["Last greeting","You hear salam from the hallway.","Answer even that last greeting.","How will they know you heard them?"],
   ["Bedtime","Which verses could you read tonight?","Read the final two verses of Al-Baqarah.","Which two verse numbers will you look up?"],
   ["Reflection","What will you carry into tomorrow?","Examine one deed from today.","Which deed would you change tomorrow?"],
   ["Consistency","A habit slips on busy days.","Choose a small regular moment to keep it going.","What is manageable even on a busy evening?"],
   // 07 · Getting along
   ["Gentle correction","Your cousin spills water in front of everyone.","Reassure him and clean up together.","Which words ease embarrassment?"],
   ["Anger","A player accuses you of cheating.","Pause before reacting in anger.","How can you ask without accusing?"],
   ["Family chat","Relatives mock your absent brother.","Defend him and end the joke.","How can you stop the joke without shaming anyone?"],
   ["Advice","A friend proudly shows you her work.","Ask if she wants advice before commenting.","What if your friend just wants to share?"],
   ["Small kindness","A neighbour has both hands full.","Offer to open the door.","How can you leave room for a no?"],
   // 08 · Honesty and trust
   ["Checking news","A rumour about a classmate spreads.","Verify the story before harming anyone.","What did you witness and what is hearsay?"],
   ["Promises","An invitation clashes with your promise to help.","Keep the agreement or renegotiate early.","When does the other person need to know?"],
   ["Borrowed items","You find a borrowed book.","Return it to its owner.","How can the book get back today?"],
   ["Confidence","Friends ask about a private conversation.","Respect the confidence and keep it private.","What can you say without sharing details?"],
   ["Owning up","You wrongly accused someone.","Admit the mistake, seek forgiveness and correct it.","Who else needs to hear the correction?"],
   // 09 · Good company
   ["Neighbours","New neighbours move in.","Introduce yourself and offer practical help.","Which help is easy to decline?"],
   ["Visiting","A classmate is recovering at home.","Ask when a short visit would suit.","What if a visit is too much today?"],
   ["Returning salam","A near stranger greets you.","Answer even if you are in a hurry.","How can you reply while walking?"],
   ["Inclusion","A newcomer sits alone at break.","Offer the welcome you would appreciate.","Which invitation leaves a choice?"],
   ["Reconciliation","Two friends have stopped speaking.","Hear both sides and help make peace.","How will you let both finish?"],
   // 10 · Making time for prayer
   ["Purpose","A child asks why you pray.","Explain that prayer helps you remember Allah.","How would you explain remembrance to a child?"],
   ["Five prayers","What goes in your prayer planner?","Mark Fajr, Dhuhr, Asr, Maghrib and Isha.","Which prayer falls at your busiest time?"],
   ["The call","The Friday call sounds while you trade.","Pause trade for Friday prayer if it is required of you.","What can you prepare before the call?"],
   ["Preparation","You go straight from work to the mosque.","Pack suitable clothing.","What goes in your work bag?"],
   ["Direction","You need to pray in an unfamiliar room.","Locate the direction of the Kaaba and face it.","How can you check the direction here?"],
   // 11 · Praying with care
   ["Your intention","People are watching you pray.","Renew your purpose of worshipping Allah.","What changes without an audience?"],
   ["A quiet start","You arrive flustered.","Settle yourself before starting prayer.","How do you know you are calmer?"],
   ["Recitation","You keep chatting during Quran recitation.","Pause the conversation and listen.","What can you say to pause the conversation?"],
   ["Distraction","Your shopping list comes to mind in prayer.","Bring your thoughts back to Allah.","What can you focus on again?"],
   ["After salam","You want to jump up immediately.","Allow time for dhikr.","What time can you protect after prayer?"],
   // 12 · At home and together
   ["An invitation","Your children are still playing at prayer time.","Invite them patiently to pray together.","How can you invite without rushing?"],
   ["Friday plans","The market overlaps with Jumu'ah.","Plan to leave in time for the call.","How long will the journey take?"],
   ["The row","There is a gap in the prayer row.","Close the gap calmly and straighten the row.","How can you join without pushing?"],
   ["Consideration","Someone squeezes past awkwardly.","Address them kindly.","Which kind phrase fits here?"],
   ["The week","Your new timetable leaves few breaks.","Compare prayer times with your schedule and reserve time.","Which break can you reserve now?"],
   // 13 · Before wudu
   ["Purity","Your hands look clean. Why wudu?","Distinguish visible dirt from ritual purity.","What cannot be seen on your hands?"],
   ["Water nearby","The tap is beyond your reach.","Place a jug of water nearby.","How can you put water safely within reach?"],
   ["Using less","Water runs down the drain unused.","Reduce the flow to avoid waste.","When can you turn the tap off?"],
   ["Clean space","There is dirt where you want to pray.","Clean the space as an act of care.","Which part of the space needs attention?"],
   ["Routine","You often forget to prepare.","Check your wudu when prayer time approaches.","What will remind you to check?"],
   // 14 · Practising carefully
   ["Hands","Where does the demonstration begin?","Show how to wash the hands first.","What comes after the hands in the account?"],
   ["Arms","Your sleeves cover your elbows.","Roll them up and wash the elbows too.","What part is hidden under your sleeve?"],
   ["Head","Do you need to pour water over your head?","Demonstrate wiping with wet hands.","How does wiping differ from pouring?"],
   ["Feet","You notice a dry spot on your foot.","Wash carefully, including the heel.","Where will you check for dry spots?"],
   ["Order","A learner forgets the sequence.","Demonstrate the reported steps slowly.","Where do you hesitate in the sequence?"],
   // 15 · Caring for parents
   ["Listening","Your father tells the same story again.","Let him finish and reply respectfully.","What can you ask when he finishes?"],
   ["Disagreement","Your parents want something you cannot accept.","Keep your boundary and treat them kindly.","How do you say no respectfully?"],
   ["Offering care","Your mother is struggling today.","Offer help and ask Allah for mercy for your parents.","What task could ease her day?"],
   ["Family ties","A relative never calls first.","Reach out yourself if it is safe.","What kind of contact feels safe?"],
   ["A short call","You have just five minutes free.","Call your parents and ask how they are.","What can you ask in five minutes?"],
   // 16 · Sharing a home
   ["Loving care","Your spouse comes home exhausted.","Show affection and ask what would help.","What would you ask first?"],
   ["Shared tasks","One person always clears the table.","Share the work and help each other.","Who does the unseen work now?"],
   ["Decisions","A move will affect everyone.","Consult those affected before deciding.","Who has not had a chance to speak?"],
   ["Space","Your spouse needs quiet time.","Show compassion by giving them room.","How can you offer quiet without seeming distant?"],
   ["Listening to children","A child struggles to find words.","Turn towards them and wait.","How can you show there is time?"],
   // 17 · Personal supplication
   ["Asking","You feel too insignificant to ask.","Call upon Allah directly. He is near.","What can you ask in your own words?"],
   ["Humility","You worry about impressing listeners.","Pray humbly and quietly.","How does your request sound in private?"],
   ["Thanks","Long-awaited good news arrives.","Praise Allah for the blessing you received.","Which blessing do you want to name?"],
   ["Seeking forgiveness","You regret harsh words.","Ask your Lord to forgive you and repair the harm.","What do you need to put right with the other person?"],
   ["Waiting","You have prayed for relief for weeks.","Seek help through patience and prayer.","What helps you while you wait?"],
   // 18 · Remembering Allah
   ["Morning","You open the curtains at sunrise.","Glorify Allah in the morning.","Which morning action could remind you?"],
   ["A walk","Clouds catch your eye on a walk.","Reflect on creation and remember its Creator.","What do you notice in the sky?"],
   ["After prayer","You have just finished an obligatory prayer.","Remember in dhikr that Allah has no partner.","What does “no partner” mean here?"],
   ["Tension","You feel tense before a conversation.","Pause for remembrance as a source of calm.","When might you pause in the conversation?"],
   ["Night","You want a Quran habit before bed.","Recite the closing verses of Al-Baqarah at night.","Where can you find the final two verses?"],
   // 19 · A day of fasting
   ["Why fast?","Everyone around you is fasting. Why do you fast?","Fast with faith and hope for Allah's reward.","What if you were the only person fasting?"],
   ["Suhoor","Your family is unsure when to finish eating.","Check the time of true dawn.","How can you check the local start of Fajr?"],
   ["Busy morning","Your fasting day starts with a packed schedule.","Choose one conscious act of mindfulness of Allah.","Which busy moment calls for awareness?"],
   ["Patience","A colleague makes a cutting remark before iftar.","Restrain anger and consider forgiving.","What can you say without hurting back?"],
   ["Sharing iftar","You have an extra portion tonight.","Feed someone in need without expecting thanks.","How can you share without asking for anything?"],
   // 20 · Beyond meals
   ["Words","Lunch break turns to gossip.","Change the subject to protect the absent person.","How can you gently change the subject?"],
   ["Discreet giving","You want to help without embarrassing anyone.","Give privately to someone in need.","Who does not need to know about your gift?"],
   ["Quran time","Invitations fill your Ramadan calendar.","Reserve daily time for the Quran as guidance.","What reading appointment is realistic?"],
   ["Last nights","What deserves time in these nights?","Make time for night prayer hoping for Laylat al-Qadr.","Which evening can you reserve for prayer?"],
   ["After Ramadan","Your reading routine fades after Eid.","Keep a manageable version of the habit.","Which small reading habit fits after Eid?"],
   // 21 · Al-Fatihah
   ["Opening","Whose name opens Al-Fatihah?","Begin in Allah's name.","Which names do you hear at the opening?"],
   ["Praise","Who receives praise in verse two?","Praise Allah, Lord of all worlds.","How broad is “all worlds”?"],
   ["Mercy","Which names feature in verse three?","Recognise Ar-Rahman and Ar-Rahim, both expressing mercy.","Which two names also occur at the opening?"],
   ["Help","You reach the verse about worship and help.","Direct both to Allah alone.","Which two actions are linked in this verse?"],
   ["Guidance","What do we ask for on our journey?","Ask for guidance on the straight path.","What can you ask when facing a difficult choice?"],
   // 22 · Short surahs
   ["Al-Ikhlas","Does anything resemble Allah?","Read Al-Ikhlas. Nothing compares to Him.","Which words rule out comparison?"],
   ["Al-Falaq","You seek protection from envy.","Seek refuge with the Lord of daybreak.","Where does the surah mention envy?"],
   ["An-Nas","You recognise an evil whisper.","Seek refuge with the Lord of mankind.","With whom do you seek refuge from whispers?"],
   ["Al-Asr","How can friends use time well together?","Encourage one another in truth and patience.","What can you patiently help a friend keep doing?"],
   ["Al-Kawthar","What response to abundance is mentioned?","Identify the call to pray and sacrifice for your Lord.","Which two actions occur in verse two?"],
   // 23 · Living with awareness
   ["What lasts?","You compare possessions with a friend.","Consider which good deeds have lasting value.","What from today will still matter tomorrow?"],
   ["Time","An hour unexpectedly opens up.","Help someone and encourage truth and patience.","Who could benefit from that hour?"],
   ["Little deeds","You doubt that a tiny kindness matters.","Do good. Even an atom's weight counts.","Which tiny kindness often goes unnoticed?"],
   ["Speech","You are about to post a cruel reply.","Remember your words are recorded.","Would you want to read that reply again?"],
   ["Making amends","You kept something belonging to someone else.","Return what was entrusted to you.","What return arrangement can you make?"],
   // 24 · Hope and responsibility
   ["Meeting Allah","How can you prepare to meet your Lord?","Do good and worship Him without partners.","Which deed could you do without seeking recognition?"],
   ["Accountability","You think about the record of your life.","Examine your own actions honestly.","What would you honestly record about today?"],
   ["Justice","Honest testimony may hurt your family.","Be fair even against your own interests.","Would you say the same about a stranger?"],
   ["Hope","You think your past rules out a fresh start.","Keep hoping for Allah's forgiveness.","What step towards repair is still open?"],
   ["A lasting trace","A friend wants to volunteer.","Guide them to a good deed that can continue.","Who could you connect to a good cause?"],
  ]
 },
 de:{
  ui:{"home":"Mein Pfad","all":"Alle Pfade","paths":"Lernpfade","chapters":"Kapitel","lessons":"Lektionen","lesson":"Lektion","start":"Lektion starten","resume":"Weiter","repeat":"Erneut üben","nextDay":"Zum Rückblick","weekly":"Nach einer Woche","view":"Aufgabe ansehen","chapter":"Kapitel","completed":"abgeschlossen","more":"Mehr entdecken","reading":"Leselektionen","of":"von","choice":"Wählen","understand":"Verstehen","practice":"Üben","review":"Rückblick","what":"Welche Anwendung passt am besten?","matches":"Das passt zum Beispiel.","different":"Deine Wahl passt besser zu diesem anderen Beispiel. Versuche es erneut.","source":"Quelle ansehen","meaning":"Quelle lesen","application":"Anwendung von NoorHub","explain":"Hinweise zur Quelle","try":"Ausprobieren","solo":"Allein","family":"Zusammen","small":"Kleine Aufgabe","talk":"Familiengespräch","privacy":"NoorHub speichert nur den Fortschritt. Antworten bleiben privat.","commit":"Das übe ich","wait":"Nimm dir Zeit zum Üben","tomorrow":"Der Rückblick öffnet morgen.","back":"Zurück","which":"Welche Situation passt zu diesem Vorgehen?","finish":"Lektion abschließen","done":"Lektion abgeschlossen","weekDone":"Wochenrückblick abgeschlossen","again":"Meinen Pfad fortsetzen","weeklyQ":"Welche Anwendung erkennst du in dieser Quelle?","fail":"Der Quellentext konnte nicht geladen werden.","qc":"Die Prüfung durch den Ustaad steht noch aus.","quran":"Koran","hadith":"Hadith","retry":"Erneut versuchen","weekAt":"Wochenrückblick ab"},
  paths:["Glaube und Tawhid","Sunna im Alltag","Charakter und Umgang","Das Gebet","Reinheit und Wudu","Eltern, Ehe und Familie","Dua und Dhikr","Ramadan und Fasten","Den Koran verstehen","Das Jenseits"],
  chapters:["Glaubensgrundlagen","Allah kennenlernen","Vertrauen im Alltag","Am Morgen","Am Tisch","Am Abend","Miteinander","Ehrlichkeit und Vertrauen","Gute Gesellschaft","Zeit fürs Gebet","Achtsam beten","Zu Hause und gemeinsam","Vor dem Wudu","Sorgfältig üben","Für Eltern da sein","Zusammenleben","Persönliches Bittgebet","Allahs gedenken","Ein Fastentag","Mehr als Essenszeiten","Al-Fatiha","Kurze Suren","Bewusst leben","Hoffnung und Verantwortung"],
  insights:[
   "Glaube prägt Absicht und Verhalten.",
   "Ein Name Allahs verdeutlicht deine Bitte.",
   "Vertrauen lässt Raum für Einsatz und ungewisse Ergebnisse.",
   "Ein alltäglicher Moment kann an Allah erinnern.",
   "Denke am Tisch an den Geber und die Menschen neben dir.",
   "Ein fester Abendmoment schafft Ruhe zum Nachdenken.",
   "Dein erster Ton kann Sicherheit geben.",
   "Welches Recht oder Vertrauen schützt du hier?",
   "Guter Umgang beginnt beim Bedürfnis des anderen.",
   "Vorbereitung schützt Zeit und Sinn des Gebets.",
   "Du kannst deine Aufmerksamkeit immer wieder auf Allah richten.",
   "Plant geduldig und rücksichtsvoll.",
   "Ein sauberer Ort und rituelle Reinheit sind verschiedene Anliegen.",
   "Achte im Text auf Waschen und Streichen.",
   "Respekt lässt Raum für eigene Grenzen.",
   "Fürsorge beginnt mit der Frage nach dem Bedarf.",
   "Wende dich mit Hoffnung und Demut direkt an Allah.",
   "Verbinde das Gedenken mit einem vertrauten Moment.",
   "Absicht und Verhalten geben dem Fasten Sinn.",
   "Eine Gewohnheit aus dem Ramadan kann über Mahlzeiten hinausreichen.",
   "Lies den Vers im Zusammenhang mit Lob und Bitte dieser Sure.",
   "Suche das Thema im Wortlaut der Sure.",
   "Kleine Entscheidungen zeigen, was dir wichtig ist.",
   "Rechenschaft und Hoffnung auf Vergebung gehören zusammen.",
  ],
  prompts:[
   "Erkläre es auswendig und prüfe ein Wort in der Quelle.",
   "Fragt und erklärt abwechselnd. Findet die Textstelle.",
   "Wähle einen festen Anlass und probiere es heute aus.",
   "Bestimmt, wer es vormacht und wer die nächste Gelegenheit erkennt.",
   "Sprich den ersten Satz laut. Versuche ihn sanfter.",
   "Spielt es nach, tauscht die Rollen und besprecht hilfreiche Worte.",
   "Übe langsam und prüfe das schwierige Detail im Text.",
   "Macht es abwechselnd vor und gebt einen freundlichen Hinweis.",
   "Wähle einen Moment und finde im Stillen eigene Worte.",
   "Vereinbart eine Erinnerung. Eure Worte dürfen privat bleiben.",
   "Lies erneut, erkläre auswendig und vergleiche.",
   "Einer liest, einer fasst zusammen. Zeigt die passenden Worte.",
   "Wen betrifft deine Wahl? Was kannst du heute tun?",
   "Erfindet ein zweites Beispiel ohne Namen. Was hilft?",
   "Plane es ein. Wann passt es an vollen Tagen?",
   "Vergleicht zwei Tagespläne und sucht gemeinsam einen Zeitpunkt.",
  ],
  lessons:[
   // 01 · Glaubensgrundlagen
   ["Was ist Glaube?","Auf dem Weg liegen Scherben.","Räume sie sicher weg. Glaube zeigt sich auch im Handeln.","Wer kann jetzt sicher vorbeigehen?"],
   ["Sechs Säulen","Jemand zählt fünf Glaubensartikel.","Nenne alle sechs: Allah, Seine Engel, Bücher, Gesandten, den Jüngsten Tag und die Vorherbestimmung.","Welche beiden verwechselst du leicht?"],
   ["Tawhid","Wem gebührt Anbetung?","Bete allein Allah an. Er ist Einer.","Was bedeutet hier „allein“?"],
   ["Absicht","Du wünschst dir Beifall für deine Spende.","Prüfe vor dem Geben deine Absicht.","Würdest du auch ohne Publikum geben?"],
   ["Fragen","Eine Glaubensfrage überfordert dich.","Gib es zu und frage eine sachkundige Person.","Wer kann deine Antwort prüfen?"],
   // 02 · Allah kennenlernen
   ["Der Schenkende","Nach einem Umzug fürchtest du, vom Weg abzukommen.","Bitte den Schenkenden um Barmherzigkeit und ein standhaftes Herz.","Was brauchst du außer einem Neuanfang?"],
   ["Barmherzigkeit","Jemand fühlt sich von Allahs Barmherzigkeit ausgeschlossen.","Bedenke, dass Seine Barmherzigkeit alles umfasst.","Welches Wort zeigt die Reichweite der Barmherzigkeit?"],
   ["Der Allwissende","Unbemerkt fällt ein Blatt.","Selbst davon weiß Allah.","Warum ist ein kleines Blatt ein starkes Beispiel?"],
   ["Vergebung","Ein Fehler hindert dich an der Umkehr.","Bitte um Vergebung, ohne zu verzweifeln.","Welchen ersten Schritt wagst du jetzt?"],
   ["Allahs Namen","Du möchtest um Wissen bitten.","Rufe Allah mit einem passenden Namen an, etwa Al-Alim.","Warum passt dieser Name zu deiner Bitte?"],
   // 03 · Vertrauen im Alltag
   ["Entscheidungen","Zwei Kurse gefallen dir gleich gut.","Hole Rat ein, entscheide und vertraue Allah.","Wer sieht etwas, das dir entgeht?"],
   ["Einsatz","Du hoffst auf Arbeit, bewirbst dich aber nie.","Werde aktiv wie die Vögel, die morgens aufbrechen.","Welchen Bewerbungsschritt schaffst du heute?"],
   ["Enttäuschung","Jemand anders erhält den Platz.","Erkenne den Verlust an, ohne darin zu verharren.","Was bleibt trotz des Verlusts möglich?"],
   ["Dankbarkeit","Endlich gibt es wieder warmes Wasser.","Benenne diese Gabe und danke Allah.","Welche Gabe vermisst du erst, wenn sie fehlt?"],
   ["Hoffnung","Das Lernen fällt dir sehr schwer.","Achte auf die Erleichterung, die mit der Mühe kommt.","Was erleichtert dir heute das Lernen?"],
   // 04 · Am Morgen
   ["Aufwachen","Der Wecker klingelt. Du greifst zum Handy.","Beginne den Morgen damit, Allah zu preisen.","Was kannst du vor dem Entsperren tun?"],
   ["Ein Ziel","Heute hilfst du ehrenamtlich.","Kläre, warum du helfen möchtest.","Wie hilfst du, wenn niemand zusieht?"],
   ["Erster Gruß","Draußen grüßt dich jemand mit Salam.","Erwidere den Gruß gleichwertig oder schöner.","Wie klingt ein noch schönerer Gruß?"],
   ["Unterwegs","Du steigst in den Zug.","Denke daran, wer diese Fahrt ermöglicht.","Was kannst du auf Reisen nicht selbst bestimmen?"],
   ["Heimkehr","Bei deiner Ankunft sind alle beschäftigt.","Grüße die Menschen zu Hause.","Wie grüßt du jemanden, der beschäftigt ist?"],
   // 05 · Am Tisch
   ["Erster Bissen","Die Gabel ist schon oben.","Nenne vor dem Essen Allahs Namen.","Was erinnert dich vor dem ersten Bissen?"],
   ["Gemeinsame Platte","Du greifst über die ganze Platte.","Iss von dem, was dir am nächsten liegt.","Wie hilft das deinem Gegenüber?"],
   ["Besuch","Unerwartet kommt ein Gast.","Mach Platz und biete einen Sitz an.","Wo findet der Gast ungefragt Platz?"],
   ["Nach dem Essen","Dein Teller ist leer.","Lobe Allah für das Essen.","Was sagst du nach dem letzten Bissen?"],
   ["Nach dem Trinken","Du stellst das leere Glas ab.","Danke Allah auch für das Getränk.","Was schätzt du an diesem Schluck?"],
   // 06 · Am Abend
   ["Privatsphäre","Nach Ischa stehst du vor der Schlafzimmertür.","Klopfe und warte auf Erlaubnis.","Was tust du, wenn niemand antwortet?"],
   ["Abendgruß","Vom Flur hörst du Salam.","Erwidere auch den letzten Gruß.","Woran merkt man, dass du es gehört hast?"],
   ["Schlafenszeit","Welche Verse könntest du heute Abend lesen?","Lies die letzten beiden Verse von Al-Baqara.","Welche beiden Versnummern suchst du?"],
   ["Rückblick","Was nimmst du in den morgigen Tag mit?","Prüfe eine Tat von heute.","Welche Tat würdest du morgen ändern?"],
   ["Beständigkeit","An vollen Tagen fällt eine Gewohnheit aus.","Plane einen kurzen festen Moment dafür ein.","Was gelingt auch an einem vollen Abend?"],
   // 07 · Miteinander
   ["Sanft korrigieren","Dein Cousin verschüttet vor allen Wasser.","Beruhige ihn und wischt es gemeinsam auf.","Welche Worte lösen die Spannung?"],
   ["Zorn","Ein Spieler beschuldigt dich zu schummeln.","Halte inne, bevor du wütend reagierst.","Wie fragst du ohne Vorwurf?"],
   ["Familienchat","Alle spotten über deinen abwesenden Bruder.","Verteidige ihn und beende den Spott.","Wie stoppst du den Spott ohne Beschämung?"],
   ["Rat","Eine Freundin zeigt stolz ihre Arbeit.","Frage vor einem Kommentar, ob sie Rat möchte.","Was, wenn die Freundin nur etwas zeigen will?"],
   ["Kleine Hilfe","Ein Nachbar hat beide Hände voll.","Biete an, die Tür zu öffnen.","Wie lässt du Raum für ein Nein?"],
   // 08 · Ehrlichkeit und Vertrauen
   ["Nachprüfen","Ein Gerücht über einen Mitschüler geht um.","Prüfe die Nachricht, bevor du jemandem schadest.","Was weißt du selbst und was nur vom Hörensagen?"],
   ["Versprechen","Eine Einladung kollidiert mit zugesagter Hilfe.","Halte die Zusage ein oder sprich rechtzeitig darüber.","Bis wann braucht die andere Person Bescheid?"],
   ["Geliehenes","Du findest ein ausgeliehenes Buch.","Gib es dem Eigentümer zurück.","Wie kommt das Buch heute zurück?"],
   ["Vertraulichkeit","Freunde fragen nach einem privaten Gespräch.","Bewahre das anvertraute Geheimnis.","Was sagst du, ohne Details zu verraten?"],
   ["Fehler zugeben","Du hast jemanden zu Unrecht beschuldigt.","Gib es zu, bitte um Vergebung und stelle es richtig.","Wer muss die Richtigstellung noch hören?"],
   // 09 · Gute Gesellschaft
   ["Nachbarn","Nebenan zieht eine Familie ein.","Stelle dich vor und biete praktische Hilfe an.","Welche Hilfe lässt sich leicht ablehnen?"],
   ["Krankenbesuch","Eine Mitschülerin erholt sich zu Hause.","Frage, wann ein kurzer Besuch passt.","Was, wenn ein Besuch heute zu viel ist?"],
   ["Salam erwidern","Eine fast fremde Person grüßt dich.","Antworte auch in Eile.","Wie antwortest du im Vorbeigehen?"],
   ["Einbeziehen","In der Pause sitzt ein neues Kind allein.","Begrüße es so, wie du es dir wünschen würdest.","Welche Einladung lässt die Wahl offen?"],
   ["Versöhnung","Zwei Freunde reden nicht mehr miteinander.","Höre beide an und hilf, Frieden zu schließen.","Wie lässt du beide ausreden?"],
   // 10 · Zeit fürs Gebet
   ["Sinn","Ein Kind fragt, warum du betest.","Erkläre, dass das Gebet hilft, Allahs zu gedenken.","Wie erklärst du einem Kind das Gedenken?"],
   ["Fünf Gebete","Was trägst du im Gebetsplan ein?","Markiere Fadschr, Dhuhr, Asr, Maghrib und Ischa.","Welches Gebet fällt in deine geschäftigste Zeit?"],
   ["Der Ruf","Beim Handel ertönt der Freitagsruf.","Unterbrich den Handel, wenn du zum Freitagsgebet verpflichtet bist.","Was legst du vor dem Ruf bereit?"],
   ["Vorbereitung","Du gehst von der Arbeit direkt zur Moschee.","Packe geeignete Kleidung ein.","Was kommt in die Arbeitstasche?"],
   ["Richtung","Du betest in einem fremden Raum.","Bestimme die Richtung zur Kaaba und wende dich ihr zu.","Wie prüfst du hier die Richtung?"],
   // 11 · Achtsam beten
   ["Deine Absicht","Andere sehen dir beim Beten zu.","Erneuere die Absicht, Allah zu dienen.","Was ändert sich ohne Zuschauer?"],
   ["Ruhiger Beginn","Du kommst abgehetzt an.","Komm vor dem Gebet zur Ruhe.","Woran merkst du, dass du ruhiger wirst?"],
   ["Rezitation","Während der Koranrezitation redest du weiter.","Unterbrich das Gespräch und höre zu.","Wie unterbrichst du das Gespräch höflich?"],
   ["Ablenkung","Beim Beten denkst du an die Einkaufsliste.","Lenke deine Gedanken zurück zu Allah.","Worauf lenkst du den Fokus zurück?"],
   ["Nach dem Salam","Du willst sofort aufspringen.","Nimm dir Zeit für Dhikr.","Welche Zeit hältst du danach frei?"],
   // 12 · Zu Hause und gemeinsam
   ["Einladung","Zur Gebetszeit spielen die Kinder noch.","Lade sie geduldig zum gemeinsamen Gebet ein.","Wie lädst du ohne Zeitdruck ein?"],
   ["Freitagsplan","Der Markt fällt in die Zeit des Freitagsgebets.","Plane, rechtzeitig zum Ruf aufzubrechen.","Wie lange brauchst du für den Weg?"],
   ["Die Reihe","In der Gebetsreihe ist eine Lücke.","Schließe sie in Ruhe und richte die Reihe aus.","Wie schließt du ohne Drängeln auf?"],
   ["Rücksicht","Jemand drängt sich ungeschickt vorbei.","Sprich die Person freundlich an.","Welcher freundliche Satz passt?"],
   ["Die Woche","Dein neuer Stundenplan lässt wenig Pausen.","Vergleiche ihn mit den Gebetszeiten und halte Zeit frei.","Welche Pause kannst du reservieren?"],
   // 13 · Vor dem Wudu
   ["Reinheit","Deine Hände sehen sauber aus. Warum Wudu?","Unterscheide sichtbaren Schmutz von ritueller Reinheit.","Was siehst du deinen Händen nicht an?"],
   ["Wasser","Der Hahn ist außer Reichweite.","Stelle einen Krug Wasser bereit.","Wo steht das Wasser sicher und griffbereit?"],
   ["Sparen","Wasser fließt ungenutzt ab.","Drehe den Hahn etwas zu, um nichts zu verschwenden.","Wann kann der Hahn zu?"],
   ["Sauberer Platz","Dein Gebetsplatz ist schmutzig.","Reinige ihn aus Sorgfalt.","Welche Stelle braucht Aufmerksamkeit?"],
   ["Routine","Du vergisst oft die Vorbereitung.","Prüfe vor der Gebetszeit, ob dein Wudu noch gilt.","Was erinnert dich an die Prüfung?"],
   // 14 · Sorgfältig üben
   ["Hände","Wie beginnt die Vorführung?","Zeige zuerst das Waschen der Hände.","Was folgt laut Bericht nach den Händen?"],
   ["Arme","Die Ärmel bedecken deine Ellenbogen.","Kremple sie hoch und wasche die Ellenbogen mit.","Was verbirgt sich unter dem Ärmel?"],
   ["Kopf","Musst du Wasser über den Kopf gießen?","Zeige das Streichen mit nassen Händen.","Wie unterscheiden sich Streichen und Gießen?"],
   ["Füße","Eine Stelle am Fuß ist trocken geblieben.","Wasche gründlich bis zur Ferse.","Wo suchst du trockene Stellen?"],
   ["Reihenfolge","Ein Anfänger vergisst die Abfolge.","Zeige die überlieferten Schritte langsam.","Wo stockst du in der Abfolge?"],
   // 15 · Für Eltern da sein
   ["Zuhören","Dein Vater erzählt wieder dieselbe Geschichte.","Lass ihn ausreden und antworte respektvoll.","Was fragst du, wenn er fertig ist?"],
   ["Uneinigkeit","Deine Eltern verlangen etwas für dich Unannehmbares.","Wahre deine Grenze und bleibe freundlich.","Wie sagst du respektvoll Nein?"],
   ["Fürsorge","Deine Mutter hat einen schweren Tag.","Biete Hilfe an und bitte Allah um Erbarmen für deine Eltern.","Welche Aufgabe entlastet sie heute?"],
   ["Verwandtschaft","Ein Verwandter meldet sich nie zuerst.","Ergreife selbst die Initiative, wenn es sicher ist.","Welcher Kontakt fühlt sich sicher an?"],
   ["Kurzer Anruf","Du hast fünf Minuten frei.","Rufe deine Eltern an und frage nach ihrem Befinden.","Was kannst du in fünf Minuten fragen?"],
   // 16 · Zusammenleben
   ["Zuneigung","Dein Ehepartner kommt erschöpft heim.","Zeige Zuneigung und frage, was helfen würde.","Was würdest du zuerst fragen?"],
   ["Hausarbeit","Immer dieselbe Person räumt ab.","Teilt die Arbeit und helft einander.","Wer erledigt gerade die unsichtbare Arbeit?"],
   ["Mitbestimmen","Ein Umzug betrifft alle.","Berate dich vor der Entscheidung mit den Betroffenen.","Wer kam noch nicht zu Wort?"],
   ["Freiraum","Dein Ehepartner braucht Ruhe.","Zeige Mitgefühl und lass Raum dafür.","Wie gibst du Ruhe, ohne kühl zu wirken?"],
   ["Kindern zuhören","Ein Kind sucht nach Worten.","Wende dich ihm zu und warte.","Wie zeigst du, dass Zeit ist?"],
   // 17 · Persönliches Bittgebet
   ["Bitten","Du fühlst dich zu unbedeutend zum Bitten.","Wende dich direkt an Allah. Er ist nahe.","Was kannst du in eigenen Worten erbitten?"],
   ["Demut","Du willst Zuhörer beeindrucken.","Bitte demütig und leise.","Wie klingt deine Bitte allein?"],
   ["Dank","Eine lang ersehnte gute Nachricht trifft ein.","Lobe Allah für diese Gabe.","Welche Gabe möchtest du benennen?"],
   ["Um Vergebung bitten","Du bereust harte Worte.","Bitte deinen Herrn um Vergebung und mache den Schaden gut.","Was ist bei der anderen Person wiedergutzumachen?"],
   ["Warten","Seit Wochen bittest du um Erleichterung.","Suche Hilfe in Geduld und Gebet.","Was hilft dir beim Warten?"],
   // 18 · Allahs gedenken
   ["Morgen","Bei Sonnenaufgang öffnest du die Vorhänge.","Preise Allah am Morgen.","Welche Morgenhandlung erinnert dich?"],
   ["Spaziergang","Unterwegs fallen dir Wolken auf.","Denke über die Schöpfung nach und gedenke ihres Schöpfers.","Was fällt dir am Himmel auf?"],
   ["Nach dem Gebet","Dein Pflichtgebet ist gerade vorbei.","Gedenke im Dhikr der Einzigkeit Allahs.","Was bedeutet hier „ohne Teilhaber“?"],
   ["Anspannung","Ein Gespräch macht dich nervös.","Halte inne und finde Ruhe im Gedenken.","Wo kannst du im Gespräch innehalten?"],
   ["Nacht","Du möchtest vor dem Schlafen Koran lesen.","Rezitiere nachts die Schlussverse von Al-Baqara.","Wo findest du die letzten beiden Verse?"],
   // 19 · Ein Fastentag
   ["Warum fasten?","Alle fasten. Warum fastest du?","Faste im Glauben und in Hoffnung auf Allahs Lohn.","Was, wenn nur du fastest?"],
   ["Suhur","Wann soll die Familie aufhören zu essen?","Prüfe die Zeit der wahren Morgendämmerung.","Wie prüfst du den örtlichen Fadschr-Beginn?"],
   ["Voller Morgen","Dein Fastentag beginnt mit vielen Terminen.","Wähle eine Handlung, die dir Allah bewusst macht.","Wann brauchst du heute besondere Achtsamkeit?"],
   ["Geduld","Vor dem Iftar fällt eine spitze Bemerkung.","Beherrsche den Zorn und erwäge zu verzeihen.","Wie antwortest du, ohne zu verletzen?"],
   ["Iftar teilen","Heute ist eine Portion übrig.","Gib jemandem in Not zu essen, ohne Dank zu erwarten.","Wie teilst du ohne Gegenleistung?"],
   // 20 · Mehr als Essenszeiten
   ["Worte","In der Mittagspause wird gelästert.","Wechsle das Thema zum Schutz der abwesenden Person.","Wie wechselst du sanft das Thema?"],
   ["Diskret geben","Du möchtest helfen, ohne jemanden bloßzustellen.","Gib Bedürftigen im Verborgenen.","Wer muss nichts von der Gabe erfahren?"],
   ["Koranzeit","Einladungen füllen deinen Ramadan.","Reserviere täglich Zeit für den Koran als Wegweisung.","Welcher Lesetermin ist machbar?"],
   ["Letzte Nächte","Was verdient in diesen Nächten Zeit?","Plane Nachtgebet in Hoffnung auf Lailat al-Qadr.","Welchen Abend hältst du fürs Gebet frei?"],
   ["Nach Ramadan","Nach dem Fest liest du kaum noch.","Behalte eine kleinere, machbare Gewohnheit bei.","Welche kleine Lesegewohnheit passt nach dem Fest?"],
   // 21 · Al-Fatiha
   ["Eröffnung","Mit wessen Namen beginnt Al-Fatiha?","Beginne im Namen Allahs.","Welche Namen hörst du am Anfang?"],
   ["Lob","Wem gilt das Lob im zweiten Vers?","Lobe Allah, den Herrn der Welten.","Wie weit reicht „alle Welten“?"],
   ["Erbarmen","Welche Namen nennt Vers drei?","Erkenne Ar-Rahman und Ar-Rahim als Namen der Barmherzigkeit.","Welche zwei Namen stehen auch am Anfang?"],
   ["Hilfe","Du liest den Vers über Anbetung und Hilfe.","Richte beides allein an Allah.","Welche zwei Handlungen verbindet der Vers?"],
   ["Rechtleitung","Worum bitten wir für unseren Weg?","Bitte um Führung auf dem geraden Weg.","Worum bittest du bei einer schwierigen Wahl?"],
   // 22 · Kurze Suren
   ["Al-Ichlas","Gleicht irgendetwas Allah?","Lies Al-Ichlas. Nichts ist Ihm gleich.","Welche Worte schließen Vergleiche aus?"],
   ["Al-Falaq","Du suchst Schutz vor Neid.","Suche Zuflucht beim Herrn des Tagesanbruchs.","Wo nennt die Sure Neid?"],
   ["An-Nas","Du bemerkst eine böse Einflüsterung.","Suche Zuflucht beim Herrn der Menschen.","Bei wem suchst du Schutz vor Einflüsterungen?"],
   ["Al-Asr","Wie nutzen Freunde die Zeit gut?","Ermutigt einander zu Wahrheit und Geduld.","Wobei hilfst du einem Freund geduldig durchzuhalten?"],
   ["Al-Kauthar","Welche Antwort auf die Fülle wird genannt?","Finde die Aufforderung zu Gebet und Opfer für deinen Herrn.","Welche zwei Handlungen nennt Vers zwei?"],
   // 23 · Bewusst leben
   ["Was bleibt?","Du vergleichst deinen Besitz mit dem eines Freundes.","Überlege, welche guten Taten bleibenden Wert haben.","Was von heute zählt auch morgen?"],
   ["Zeit","Plötzlich hast du eine Stunde frei.","Hilf jemandem und ermutige zu Wahrheit und Geduld.","Wem hilft diese freie Stunde?"],
   ["Kleine Taten","Zählt eine winzige Freundlichkeit?","Tu Gutes. Selbst das Gewicht eines Stäubchens zählt.","Welche kleine Hilfe bleibt oft unbemerkt?"],
   ["Sprache","Du willst eine verletzende Antwort posten.","Denke daran, dass deine Worte aufgezeichnet werden.","Möchtest du die Antwort später wieder lesen?"],
   ["Wiedergutmachung","Du hast fremdes Eigentum behalten.","Gib das Anvertraute zurück.","Wie vereinbarst du die Rückgabe?"],
   // 24 · Hoffnung und Verantwortung
   ["Begegnung mit Allah","Wie bereitest du dich auf die Begegnung vor?","Tu Gutes und diene Ihm ohne Teilhaber.","Was kannst du ohne Anerkennung tun?"],
   ["Rechenschaft","Du denkst an das Buch deiner Taten.","Prüfe dein Handeln ehrlich.","Was würdest du ehrlich über heute festhalten?"],
   ["Gerechtigkeit","Eine wahre Aussage könnte deiner Familie schaden.","Bleibe gerecht, auch zum eigenen Nachteil.","Würdest du das über einen Fremden auch sagen?"],
   ["Zuversicht","Deine Vergangenheit scheint einen Neuanfang auszuschließen.","Hoffe weiter auf Allahs Vergebung.","Welcher Schritt zur Besserung bleibt offen?"],
   ["Eine Spur hinterlassen","Ein Freund möchte sich engagieren.","Zeige ihm eine gute Tat, die weiterwirken kann.","Wen kannst du mit einer guten Initiative verbinden?"],
  ]
 },
 fr:{
  ui:{"home":"Mon parcours","all":"Tous les parcours","paths":"Parcours","chapters":"chapitres","lessons":"leçons","lesson":"Leçon","start":"Commencer","resume":"Continuer","repeat":"Recommencer","nextDay":"Réviser","weekly":"Après une semaine","view":"Voir la tâche","chapter":"Chapitre","completed":"terminées","more":"Découvrir","reading":"Lectures","of":"sur","choice":"Choisir","understand":"Comprendre","practice":"Pratiquer","review":"Réviser","what":"Quelle application convient le mieux ?","matches":"Cela correspond à cet exemple.","different":"Ton choix convient mieux à cet autre exemple. Réessaie.","source":"Voir la source","meaning":"Lire la source","application":"Application de NoorHub","explain":"Notes sur la source","try":"Essayer","solo":"En solo","family":"Ensemble","small":"Petit exercice","talk":"Discussion en famille","privacy":"NoorHub ne garde que ta progression. Tes réponses restent privées.","commit":"Je vais essayer","wait":"Prends le temps de pratiquer","tomorrow":"La révision ouvre demain.","back":"Retour","which":"Quelle situation correspond à cette démarche ?","finish":"Terminer la leçon","done":"Leçon terminée","weekDone":"Révision de la semaine terminée","again":"Poursuivre mon parcours","weeklyQ":"Quelle application reconnais-tu dans cette source ?","fail":"Le texte de la source est indisponible.","qc":"La relecture par l’enseignant reste à faire.","quran":"Coran","hadith":"Hadith","retry":"Réessayer","weekAt":"Révision à partir du"},
  paths:["Foi et tawhid","Sunna au quotidien","Caractère et comportement","La prière","Pureté et ablutions","Parents, couple et famille","Invocations et dhikr","Ramadan et jeûne","Comprendre le Coran","L’au-delà"],
  chapters:["Les bases de la foi","Connaître Allah","La confiance au quotidien","Au réveil","À table","Le soir","Vivre ensemble","Honnêteté et confiance","Bonne compagnie","Du temps pour prier","Prier avec attention","Chez soi et en groupe","Avant les ablutions","S’exercer avec soin","Prendre soin des parents","Partager un foyer","Invocation personnelle","Évoquer Allah","Un jour de jeûne","Au-delà des repas","Al-Fatiha","Sourates courtes","Vivre en conscience","Espoir et responsabilité"],
  insights:[
   "La foi oriente l’intention et la conduite.",
   "Un nom d’Allah éclaire ce que tu demandes.",
   "La confiance laisse place à l’effort et à une issue incertaine.",
   "Un moment ordinaire peut rappeler Allah.",
   "À table, pense au Donateur et aux autres convives.",
   "Un rituel du soir favorise le calme et la réflexion.",
   "Le ton de ta première réponse peut apaiser.",
   "Quel droit ou quelle confiance protèges-tu ?",
   "Bien agir commence par voir le besoin de l’autre.",
   "La préparation préserve le temps et le sens de la prière.",
   "Tu peux toujours ramener ton attention vers Allah.",
   "Organisez-vous avec patience et égards.",
   "Propreté du lieu et pureté rituelle sont distinctes.",
   "Repère où le texte parle de lavage ou de passage des mains.",
   "Le respect permet de garder ses limites.",
   "Prendre soin commence par demander ce qui aiderait.",
   "Adresse-toi directement à Allah avec espoir et humilité.",
   "Associe le rappel à un moment familier.",
   "Intention et conduite donnent du sens au jeûne.",
   "Une habitude du Ramadan peut dépasser les repas.",
   "Lis ce verset à la lumière des louanges et demandes de la sourate.",
   "Cherche le thème dans les mots de la sourate.",
   "Un petit choix révèle tes priorités.",
   "Rendre des comptes va de pair avec l’espoir du pardon.",
  ],
  prompts:[
   "Explique de mémoire et vérifie un mot dans la source.",
   "Alternez questions et explications. Trouvez l’indice dans le texte.",
   "Choisis un repère régulier et essaie aujourd’hui.",
   "Décidez qui montre et qui repère la prochaine occasion.",
   "Dis ta première phrase à voix haute puis plus doucement.",
   "Jouez la scène, inversez les rôles et repérez les mots utiles.",
   "Répète lentement et vérifie le détail difficile dans le texte.",
   "Montrez à tour de rôle et donnez un conseil bienveillant.",
   "Choisis un moment et trouve tes mots en silence.",
   "Choisissez un rappel commun. Les mots peuvent rester privés.",
   "Relis, explique de mémoire et compare.",
   "L’un lit, l’autre résume. Montrez les mots correspondants.",
   "Qui est concerné ? Que peux-tu faire aujourd’hui ?",
   "Inventez un second exemple sans noms. Quel geste aide ?",
   "Prévois un créneau, même un jour chargé.",
   "Comparez deux emplois du temps pour trouver un moment possible.",
  ],
  lessons:[
   // 01 · Les bases de la foi
   ["La foi","Du verre brisé couvre le chemin.","Retire-le sans danger. La foi se traduit aussi en actes.","Qui pourra passer sans danger ?"],
   ["Six piliers","On ne cite que cinq articles de foi.","Nomme les six : Allah, Ses anges, Ses livres, Ses messagers, le Jour dernier et le décret divin.","Lesquels confonds-tu facilement ?"],
   ["Tawhid","Qui mérite notre adoration ?","Adore Allah seul. Il est Unique.","Que signifie « seul » ici ?"],
   ["Intention","Tu attends des applaudissements pour un don.","Examine ton intention avant de donner.","Donnerais-tu sans public ?"],
   ["Questions","Une question religieuse te dépasse.","Reconnais-le et consulte une personne compétente.","Qui peut vérifier ta réponse ?"],
   // 02 · Connaître Allah
   ["Le Donateur","Tu crains de t’égarer après un déménagement.","Demande au Donateur miséricorde et fermeté du cœur.","De quoi as-tu besoin au-delà du nouveau départ ?"],
   ["Miséricorde","Une amie se croit exclue de la miséricorde divine.","Rappelle que Sa miséricorde embrasse toute chose.","Quel mot montre l’étendue de Sa miséricorde ?"],
   ["L’Omniscient","Une feuille tombe sans témoin.","Souviens-toi qu’Allah le sait aussi.","Pourquoi une petite feuille est-elle un exemple fort ?"],
   ["Pardon","Une faute t’empêche de revenir.","Demande pardon sans désespérer.","Quel premier pas oses-tu faire ?"],
   ["Noms divins","Tu veux demander la connaissance.","Invoque Allah par un nom adapté, comme Al-Alim.","Pourquoi ce nom convient-il à ta demande ?"],
   // 03 · La confiance au quotidien
   ["Choisir","Deux formations te plaisent autant.","Consulte, décide et place ta confiance en Allah.","Qui voit ce qui t’échappe ?"],
   ["Effort","Tu espères un emploi sans jamais postuler.","Agis comme les oiseaux qui partent à l’aube.","Quelle démarche de candidature peux-tu faire aujourd’hui ?"],
   ["Déception","La place revient à une autre personne.","Reconnais la perte sans t’y enfermer.","Que reste-t-il de possible malgré la perte ?"],
   ["Gratitude","L’eau chaude est enfin revenue.","Nomme ce bienfait et remercie Allah.","Quel bienfait ordinaire remarques-tu seulement quand il manque ?"],
   ["Espoir","Les études semblent insurmontables.","Cherche la facilité qui accompagne la difficulté.","Qu’est-ce qui facilite ton apprentissage aujourd’hui ?"],
   // 04 · Au réveil
   ["Réveil","Le réveil sonne. Tu saisis ton téléphone.","Commence par glorifier Allah ce matin.","Que peux-tu faire avant de déverrouiller l’écran ?"],
   ["Un but","Tu fais du bénévolat aujourd’hui.","Précise pourquoi tu veux aider.","Comment aiderais-tu sans témoins ?"],
   ["Premier salut","On te dit salam dehors.","Rends un salut égal ou meilleur.","Comment rendre le salut plus chaleureux ?"],
   ["Départ","Tu montes dans le train.","Pense à Celui qui rend ce trajet possible.","Qu’est-ce qui échappe à ton contrôle en voyage ?"],
   ["Retour","À ton arrivée, tout le monde est occupé.","Salue les gens de la maison.","Comment saluer quelqu’un de très occupé ?"],
   // 05 · À table
   ["Première bouchée","Ta fourchette est déjà levée.","Prononce le nom d’Allah avant de manger.","Quel rappel avant de commencer ?"],
   ["Plat commun","Tu tends le bras vers l’autre bout du plat.","Mange ce qui est devant toi.","Quel effet pour la personne en face ?"],
   ["Visite","Un invité arrive à l’improviste.","Fais-lui de la place et offre-lui un siège.","Où l’invité peut-il s’asseoir sans le demander ?"],
   ["Après le repas","Tu as fini ton assiette.","Loue Allah pour ce repas.","Que dis-tu après la dernière bouchée ?"],
   ["Après avoir bu","Tu poses ton verre vide.","Remercie Allah aussi pour la boisson.","Qu’apprécies-tu dans cette gorgée ?"],
   // 06 · Le soir
   ["Intimité","Après Icha, tu arrives devant une chambre.","Frappe et attends la permission.","Et si personne ne répond ?"],
   ["Dernier salut","Un salam résonne dans le couloir.","Réponds aussi à ce dernier salut.","Comment saura-t-on que tu as entendu ?"],
   ["Au coucher","Quels versets lire ce soir ?","Lis les deux derniers versets d’Al-Baqara.","Quels numéros de versets chercher ?"],
   ["Bilan","Que retiendras-tu pour demain ?","Examine un acte de ta journée.","Quel geste changer demain ?"],
   ["Régularité","Une habitude se perd les jours chargés.","Prévois un court moment régulier pour la maintenir.","Que peux-tu maintenir même un soir chargé ?"],
   // 07 · Vivre ensemble
   ["Corriger en douceur","Ton cousin renverse de l’eau devant tout le monde.","Rassure-le et essuyez ensemble.","Quels mots apaisent la gêne ?"],
   ["Colère","Un joueur t’accuse de tricher.","Marque une pause avant de réagir sous le coup de la colère.","Comment demander sans accuser ?"],
   ["Discussion familiale","On se moque de ton frère absent.","Défends-le et mets fin aux moqueries.","Comment arrêter la moquerie sans humilier ?"],
   ["Conseil","Une amie montre fièrement son travail.","Demande si elle souhaite un conseil avant de commenter.","Et si elle voulait juste partager ?"],
   ["Petit geste","Un voisin a les bras chargés.","Propose de lui ouvrir la porte.","Comment laisser la possibilité de refuser ?"],
   // 08 · Honnêteté et confiance
   ["Vérifier","Une rumeur circule sur un camarade.","Vérifie les faits avant de nuire à quelqu’un.","Qu’as-tu vu et que t’a-t-on rapporté ?"],
   ["Promesse","Une invitation tombe le jour où tu as promis ton aide.","Tiens parole ou conviens vite d’un autre moment.","Quand faut-il prévenir l’autre ?"],
   ["Emprunt","Tu retrouves un livre emprunté.","Rends-le à son propriétaire.","Comment rendre le livre aujourd’hui ?"],
   ["Confidence","Des amis interrogent sur un entretien privé.","Respecte la confidence.","Que dire sans livrer de détails ?"],
   ["Reconnaître sa faute","Tu as accusé quelqu’un à tort.","Reconnais ton erreur, demande pardon et rectifie les faits.","Qui doit aussi entendre la rectification ?"],
   // 09 · Bonne compagnie
   ["Voisinage","Des voisins emménagent.","Présente-toi et propose une aide concrète.","Quelle aide est facile à refuser ?"],
   ["Visiter","Une camarade est en convalescence chez elle.","Demande quand une courte visite lui conviendrait.","Et si la visite la fatiguait ?"],
   ["Rendre le salam","Un inconnu ou presque te salue.","Réponds même si le temps presse.","Comment répondre en passant ?"],
   ["Accueillir","À la récréation, un nouvel élève est seul.","Offre-lui l’accueil que tu aimerais recevoir.","Quelle invitation laisse le choix ?"],
   ["Réconciliation","Deux amis ne se parlent plus.","Écoute les deux et aide-les à faire la paix.","Comment laisser chacun finir ?"],
   // 10 · Du temps pour prier
   ["Sens","Un enfant demande pourquoi tu pries.","Explique que la prière aide à se rappeler Allah.","Comment expliquer le rappel à un enfant ?"],
   ["Cinq prières","Que noter dans ton agenda de prière ?","Indique Fajr, Dhuhr, Asr, Maghrib et Icha.","Quelle prière tombe au moment le plus chargé ?"],
   ["L’appel","L’appel du vendredi retentit en pleine vente.","Suspends le commerce si la prière du vendredi t’incombe.","Que préparer avant l’appel ?"],
   ["Préparation","Tu vas du travail à la mosquée.","Emporte une tenue convenable.","Que mettre dans ton sac de travail ?"],
   ["Direction","Tu pries dans une salle inconnue.","Repère la direction de la Kaaba et tourne-toi vers elle.","Comment vérifier la direction ici ?"],
   // 11 · Prier avec attention
   ["Ton intention","On te regarde prier.","Renouvelle ton intention d’adorer Allah.","Que change l’absence de témoins ?"],
   ["Début serein","Tu arrives en courant.","Apaise-toi avant de commencer la prière.","Comment reconnaître le retour au calme ?"],
   ["Récitation","Tu bavardes pendant la récitation du Coran.","Interromps la conversation et écoute.","Que dire pour interrompre la conversation ?"],
   ["Distraction","Ta liste de courses te revient en prière.","Ramène tes pensées vers Allah.","Sur quoi recentrer ton attention ?"],
   ["Après le salam","Tu veux te lever aussitôt.","Garde du temps pour le dhikr.","Quel temps réserver après la prière ?"],
   // 12 · Chez soi et en groupe
   ["Invitation","Tes enfants jouent encore à l’heure de prier.","Invite-les patiemment à prier ensemble.","Comment inviter sans presser ?"],
   ["Le vendredi","Le marché coïncide avec la joumou’a.","Prévois de partir à temps pour l’appel.","Combien de temps faut-il pour le trajet ?"],
   ["Le rang","Un espace reste dans le rang de prière.","Comble-le calmement et aligne le rang.","Comment se placer sans bousculer ?"],
   ["Égards","Quelqu’un passe maladroitement devant toi.","Adresse-lui une parole aimable.","Quelle phrase aimable conviendrait ?"],
   ["La semaine","Ton nouvel horaire laisse peu de pauses.","Compare les horaires de prière et réserve des créneaux.","Quelle pause réserver dès maintenant ?"],
   // 13 · Avant les ablutions
   ["Pureté","Tes mains semblent propres. Pourquoi les ablutions ?","Distingue la saleté visible de la pureté rituelle.","Que ne voit-on pas sur tes mains ?"],
   ["L’eau","Le robinet est hors de portée.","Place une cruche d’eau à proximité.","Où placer l’eau à portée de main sans danger ?"],
   ["Économie","De l’eau coule inutilement.","Réduis le débit pour éviter le gaspillage.","Quand fermer le robinet ?"],
   ["Lieu propre","Ton lieu de prière est sale.","Nettoie-le avec soin.","Quel endroit demande de l’attention ?"],
   ["Habitude","Tu oublies souvent de te préparer.","Vérifie tes ablutions à l’approche de la prière.","Quel rappel t’aidera à vérifier ?"],
   // 14 · S’exercer avec soin
   ["Mains","Par où commencer la démonstration ?","Montre d’abord comment laver les mains.","Que décrit le récit après les mains ?"],
   ["Bras","Tes manches cachent tes coudes.","Relève-les et lave aussi les coudes.","Quelle partie cache la manche ?"],
   ["Tête","Faut-il verser de l’eau sur la tête ?","Montre le passage des mains mouillées.","Quelle différence entre passer la main et verser ?"],
   ["Pieds","Un endroit de ton pied est resté sec.","Lave soigneusement, talon compris.","Où chercher une zone sèche ?"],
   ["Ordre","Un débutant oublie la suite des gestes.","Montre lentement les étapes rapportées.","À quelle étape hésites-tu ?"],
   // 15 · Prendre soin des parents
   ["Écouter","Ton père raconte à nouveau la même histoire.","Laisse-le finir et réponds avec respect.","Que demander quand il a fini ?"],
   ["Désaccord","Tes parents demandent quelque chose d’inacceptable pour toi.","Garde tes limites avec bienveillance.","Comment dire non avec respect ?"],
   ["Soutien","Ta mère traverse une journée difficile.","Aide-la et demande à Allah de faire miséricorde à tes parents.","Quelle tâche pourrait la soulager ?"],
   ["Liens familiaux","Un proche n’appelle jamais en premier.","Prends l’initiative si tu peux le faire sans danger.","Quel contact te semble sûr ?"],
   ["Bref appel","Tu as cinq minutes libres.","Appelle tes parents pour prendre de leurs nouvelles.","Que demander en cinq minutes ?"],
   // 16 · Partager un foyer
   ["Affection","Ta moitié rentre à bout de forces.","Montre de la tendresse et demande ce qui aiderait.","Que demander d’abord ?"],
   ["Tâches","La même personne débarrasse toujours.","Partagez le travail et entraidez-vous.","Qui fait le travail invisible ?"],
   ["Concertation","Un déménagement concerne toute la famille.","Consulte les personnes concernées avant de décider.","Qui n’a pas encore parlé ?"],
   ["Espace","Ton conjoint a besoin de calme.","Respecte ce besoin avec compassion.","Comment laisser du calme sans paraître distant ?"],
   ["Écouter les enfants","Un enfant cherche ses mots.","Tourne-toi vers lui et attends.","Comment montrer que tu as le temps ?"],
   // 17 · Invocation personnelle
   ["Demander","Tu te sens trop insignifiant pour demander.","Invoque Allah directement. Il est proche.","Que peux-tu demander avec tes propres mots ?"],
   ["Humilité","Tu veux impressionner ceux qui écoutent.","Invoque humblement et discrètement.","Comment formules-tu ta demande en privé ?"],
   ["Remercier","Une bonne nouvelle longtemps attendue arrive.","Loue Allah pour le bienfait reçu.","Quel bienfait souhaites-tu nommer ?"],
   ["Demander pardon","Tu regrettes des paroles dures.","Demande pardon à ton Seigneur et répare le tort.","Quel tort dois-tu réparer envers l’autre ?"],
   ["Attendre","Tu demandes un soulagement depuis des semaines.","Cherche secours dans la patience et la prière.","Qu’est-ce qui t’aide à attendre ?"],
   // 18 · Évoquer Allah
   ["Matin","Au lever du soleil, tu ouvres les rideaux.","Glorifie Allah le matin.","Quel geste matinal peut servir de rappel ?"],
   ["Promenade","Des nuages attirent ton regard.","Contemple la création et évoque son Créateur.","Que remarques-tu dans le ciel ?"],
   ["Après la prière","Tu termines une prière obligatoire.","Rappelle dans le dhikr qu’Allah n’a pas d’associé.","Que signifie ici « sans associé » ?"],
   ["Tension","Une conversation à venir te stresse.","Accorde-toi une pause pour trouver le calme dans le rappel.","Quand faire une pause dans la conversation ?"],
   ["Nuit","Tu souhaites lire le Coran avant de dormir.","Récite la nuit les derniers versets d’Al-Baqara.","Où trouver les deux derniers versets ?"],
   // 19 · Un jour de jeûne
   ["Pourquoi jeûner ?","Tout le monde jeûne. Et toi, pourquoi ?","Jeûne avec foi en espérant la récompense d’Allah.","Et si tu jeûnais sans les autres ?"],
   ["Souhour","Ta famille hésite sur la fin du repas.","Vérifie l’heure de l’aube véritable.","Comment vérifier l’heure locale du Fajr ?"],
   ["Matin chargé","Ta journée de jeûne commence sur les chapeaux de roue.","Choisis un geste qui entretient la conscience d’Allah.","Quel moment chargé demande ton attention ?"],
   ["Patience","Un collègue te pique avant l’iftar.","Retiens ta colère et envisage de pardonner.","Que répondre sans blesser en retour ?"],
   ["Partager l’iftar","Une portion reste ce soir.","Nourris une personne dans le besoin sans attendre de merci.","Comment partager sans rien réclamer ?"],
   // 20 · Au-delà des repas
   ["Paroles","La pause tourne à la médisance.","Change de sujet pour protéger la personne absente.","Comment changer de sujet avec tact ?"],
   ["Don discret","Tu veux aider sans gêner.","Donne en privé à une personne démunie.","Qui n’a pas besoin de connaître ton don ?"],
   ["Temps du Coran","Les invitations remplissent ton Ramadan.","Réserve chaque jour un moment au Coran comme guide.","Quel rendez-vous de lecture est réaliste ?"],
   ["Dernières nuits","À quoi consacrer ces nuits ?","Prévois la prière nocturne dans l’espoir de Laylat al-Qadr.","Quelle soirée réserver à la prière ?"],
   ["Après Ramadan","Après l’Aïd, tu lis de moins en moins.","Garde une habitude plus modeste mais durable.","Quelle petite lecture maintenir après l’Aïd ?"],
   // 21 · Al-Fatiha
   ["Ouverture","Quel nom ouvre Al-Fatiha ?","Commence au nom d’Allah.","Quels noms entends-tu à l’ouverture ?"],
   ["Louange","À qui va la louange au deuxième verset ?","Loue Allah, Seigneur des mondes.","Que recouvre « les mondes » ?"],
   ["Clémence","Quels noms figurent au troisième verset ?","Reconnais Ar-Rahman et Ar-Rahim, deux noms de miséricorde.","Quels noms figurent aussi à l’ouverture ?"],
   ["Aide","Tu lis le verset sur l’adoration et l’aide.","Adresse les deux à Allah seul.","Quels actes ce verset relie-t-il ?"],
   ["Guidée","Que demandons-nous pour notre chemin ?","Demande à être guidé sur la voie droite.","Que demander face à un choix difficile ?"],
   // 22 · Sourates courtes
   ["Al-Ikhlas","Quelque chose ressemble-t-il à Allah ?","Lis Al-Ikhlas. Rien ne Lui est comparable.","Quels mots excluent la comparaison ?"],
   ["Al-Falaq","Tu cherches protection contre l’envie.","Cherche refuge auprès du Seigneur de l’aube.","Où la sourate mentionne-t-elle l’envie ?"],
   ["An-Nas","Tu perçois un mauvais murmure.","Cherche refuge auprès du Seigneur des humains.","Auprès de qui te réfugier contre les murmures ?"],
   ["Al-Asr","Comment bien employer le temps entre amis ?","Encouragez-vous à la vérité et à la patience.","Comment aider patiemment un ami à persévérer ?"],
   ["Al-Kawthar","Quelle réponse à l’abondance est évoquée ?","Repère l’appel à prier et à sacrifier pour ton Seigneur.","Quels actes cite le deuxième verset ?"],
   // 23 · Vivre en conscience
   ["Que reste-t-il ?","Tu compares tes biens à ceux d’un ami.","Réfléchis aux bonnes œuvres dont la valeur demeure.","Qu’est-ce qui comptera encore demain ?"],
   ["Temps","Une heure se libère soudain.","Aide quelqu’un et encourage la vérité et la patience.","Qui pourrait profiter de cette heure ?"],
   ["Petits actes","Un geste minuscule compte-t-il ?","Fais le bien. Même le poids d’un atome compte.","Quel petit geste passe inaperçu ?"],
   ["Parole","Tu vas publier une réponse blessante.","Souviens-toi que tes paroles sont consignées.","Voudrais-tu relire cette réponse ?"],
   ["Réparer","Tu as gardé le bien d’autrui.","Rends ce qui t’a été confié.","Quel accord prendre pour la restitution ?"],
   // 24 · Espoir et responsabilité
   ["Rencontrer Allah","Comment préparer la rencontre avec ton Seigneur ?","Fais le bien et adore-Le sans rien Lui associer.","Quel bien faire sans chercher de reconnaissance ?"],
   ["Rendre des comptes","Tu penses au registre de ta vie.","Examine honnêtement tes propres actes.","Que noterais-tu honnêtement sur ta journée ?"],
   ["Justice","La vérité risque de nuire à tes proches.","Sois juste même contre ton propre intérêt.","Dirais-tu la même chose d’un inconnu ?"],
   ["Espérance","Ton passé semble interdire un nouveau départ.","Continue d’espérer le pardon d’Allah.","Quel pas vers la réparation reste possible ?"],
   ["Une trace durable","Un ami veut s’engager.","Oriente-le vers une bonne œuvre qui peut durer.","Qui pourrais-tu mettre en lien avec une bonne cause ?"],
  ]
 },
 es:{
  ui:{"home":"Mi recorrido","all":"Todos","paths":"Recorridos","chapters":"capítulos","lessons":"lecciones","lesson":"Lección","start":"Empezar","resume":"Continuar","repeat":"Practicar otra vez","nextDay":"Repasar","weekly":"Tras una semana","view":"Ver tarea","chapter":"Capítulo","completed":"completadas","more":"Explorar","reading":"Lecturas","of":"de","choice":"Elegir","understand":"Entender","practice":"Practicar","review":"Repasar","what":"¿Qué aplicación encaja mejor aquí?","matches":"Encaja con el ejemplo.","different":"Tu elección encaja mejor con este otro ejemplo. Inténtalo otra vez.","source":"Ver fuente","meaning":"Leer la fuente","application":"Aplicación de NoorHub","explain":"Notas de la fuente","try":"Probar","solo":"A solas","family":"En familia","small":"Tarea breve","talk":"Charla en familia","privacy":"NoorHub solo guarda tu progreso. Las respuestas son privadas.","commit":"Voy a practicar","wait":"Tómate tiempo para practicar","tomorrow":"El repaso se abre mañana.","back":"Volver","which":"¿A qué situación corresponde esta forma de actuar?","finish":"Terminar lección","done":"Lección completada","weekDone":"Repaso semanal completado","again":"Seguir mi recorrido","weeklyQ":"¿Qué aplicación reconoces en esta fuente?","fail":"No se pudo cargar el texto de la fuente.","qc":"Pendiente de revisión por el maestro.","quran":"Corán","hadith":"Hadiz","retry":"Reintentar","weekAt":"Repaso semanal desde"},
  paths:["Fe y tawhid","Sunna diaria","Carácter y modales","La oración","Pureza y ablución","Padres, matrimonio y familia","Súplicas y recuerdo","Ramadán y ayuno","Comprender el Corán","La otra vida"],
  chapters:["Bases de la fe","Conocer a Allah","Confianza diaria","Al despertar","En la mesa","Al terminar el día","Convivencia","Honradez y confianza","Buena compañía","Tiempo para rezar","Rezar con atención","En casa y en grupo","Antes de la ablución","Práctica cuidadosa","Cuidar a los padres","Compartir el hogar","Súplica personal","Recordar a Allah","Un día de ayuno","Más allá de la comida","Al-Fatiha","Suras breves","Vivir con conciencia","Esperanza y responsabilidad"],
  insights:[
   "La fe orienta la intención y la conducta.",
   "Un nombre de Allah ilumina tu petición.",
   "Confiar deja sitio al esfuerzo y a resultados que no controlas.",
   "Un momento cotidiano puede recordarte a Allah.",
   "En la mesa piensa en el Dador y en los demás.",
   "Un momento fijo al final del día facilita la reflexión.",
   "El tono de tu primera respuesta puede dar calma.",
   "¿Qué derecho o confianza proteges aquí?",
   "El buen trato empieza por ver las necesidades ajenas.",
   "Prepararse protege el tiempo y el sentido de la oración.",
   "Siempre puedes volver a centrarte en Allah.",
   "Planificad con paciencia y consideración.",
   "Un lugar limpio y la pureza ritual son cuestiones distintas.",
   "Observa dónde se menciona lavar o pasar las manos.",
   "El respeto admite límites personales.",
   "Cuidar empieza por preguntar qué ayudaría.",
   "Puedes dirigirte a Allah con esperanza y humildad.",
   "Vincula el recuerdo a un momento familiar.",
   "Intención y conducta dan sentido al ayuno.",
   "Un hábito de Ramadán puede ir más allá de las comidas.",
   "Lee la aleya en el contexto de la alabanza y la súplica de la sura.",
   "Busca la idea central en las palabras de la sura.",
   "Una decisión pequeña revela tus prioridades.",
   "Rendir cuentas y esperar el perdón van de la mano.",
  ],
  prompts:[
   "Explica de memoria y comprueba una palabra en la fuente.",
   "Alternad preguntas y explicaciones. Buscad la pista en el texto.",
   "Elige un momento fijo y prueba hoy.",
   "Decidid quién lo muestra y quién detecta la próxima ocasión.",
   "Di tu primera frase en voz alta. Prueba otra más amable.",
   "Representad la escena, cambiad de papel y comentad qué palabras ayudaron.",
   "Ensaya despacio y verifica el detalle difícil en el texto.",
   "Haced turnos para mostrarlo y dad un consejo amable.",
   "Elige un momento y busca tus palabras en silencio.",
   "Elegid un recordatorio común. Las palabras pueden quedar en privado.",
   "Relee, explica de memoria y compara.",
   "Una persona lee y otra resume. Señalad las palabras clave.",
   "¿A quién afecta? ¿Qué puedes hacer hoy?",
   "Inventad otro ejemplo sin nombres. ¿Qué paso ayuda?",
   "Inclúyelo en tu agenda. ¿Y un día ajetreado?",
   "Comparad dos horarios y buscad un momento posible.",
  ],
  lessons:[
   // 01 · Bases de la fe
   ["La fe","Hay cristales rotos en el camino.","Retíralos con cuidado. La fe también se muestra en actos.","¿Quién podrá pasar sin peligro?"],
   ["Seis pilares","Alguien cuenta cinco artículos de fe.","Nombra los seis: Allah, Sus ángeles, libros, mensajeros, el Día Final y el decreto divino.","¿Cuáles confundes con facilidad?"],
   ["Tawhid","¿Quién merece nuestra adoración?","Adora solo a Allah. Él es Único.","¿Qué significa «solo» aquí?"],
   ["Intención","Quieres aplausos por tu donación.","Examina tu motivo antes de dar.","¿Darías sin público?"],
   ["Preguntar","No sabes responder una pregunta religiosa.","Reconócelo y consulta a alguien con conocimiento.","¿Quién puede verificar tu respuesta?"],
   // 02 · Conocer a Allah
   ["El Dador","Temes desviarte tras una mudanza.","Pide al Dador misericordia y firmeza de corazón.","¿Qué necesitas además de un nuevo comienzo?"],
   ["Misericordia","Una amiga se cree fuera de la misericordia de Allah.","Recuerda que Su misericordia lo abarca todo.","¿Qué palabra expresa el alcance de Su misericordia?"],
   ["El Omnisciente","Una hoja cae sin que nadie la vea.","Recuerda que Allah sabe incluso eso.","¿Por qué una hoja diminuta es un buen ejemplo?"],
   ["Perdón","Un error te impide volver.","Pide perdón sin desesperar.","¿Qué primer paso te atreves a dar?"],
   ["Nombres divinos","Quieres pedir conocimiento.","Invoca a Allah con un nombre apropiado, como Al-Alim.","¿Por qué encaja este nombre con tu petición?"],
   // 03 · Confianza diaria
   ["Decisiones","Dos cursos te atraen por igual.","Consulta, decide y confía en Allah.","¿Quién ve lo que se te escapa?"],
   ["Esfuerzo","Esperas trabajo sin enviar solicitudes.","Actúa como las aves que salen al amanecer.","¿Qué paso puedes dar para solicitar trabajo hoy?"],
   ["Decepción","Otra persona consigue la plaza.","Reconoce la pérdida sin quedarte en ella.","¿Qué sigue siendo posible tras la pérdida?"],
   ["Gratitud","Por fin vuelve el agua caliente.","Nombra este favor y agradece a Allah.","¿Qué favor cotidiano solo notas cuando falta?"],
   ["Esperanza","Estudiar parece imposible.","Busca el alivio que acompaña a la dificultad.","¿Qué te facilita estudiar hoy?"],
   // 04 · Al despertar
   ["Despertar","Suena la alarma y buscas el móvil.","Empieza la mañana glorificando a Allah.","¿Qué hacer antes de desbloquear la pantalla?"],
   ["Propósito","Hoy haces voluntariado.","Aclara por qué quieres ayudar.","¿Cómo ayudarías si nadie te viera?"],
   ["Primer saludo","En la calle te dicen salam.","Devuelve un saludo igual o mejor.","¿Cómo dar un saludo más cálido?"],
   ["Salida","Subes al tren.","Recuerda Quién hizo posible este viaje.","¿Qué no controlas durante el viaje?"],
   ["Regreso","Al llegar a casa todos están ocupados.","Saluda a quienes están en casa.","¿Cómo saludar a alguien ocupado?"],
   // 05 · En la mesa
   ["Primer bocado","Ya tienes el tenedor en alto.","Menciona el nombre de Allah antes de comer.","¿Qué te lo recordará antes de empezar?"],
   ["Plato común","Alargas el brazo hasta el otro extremo.","Come de la parte más cercana a ti.","¿En qué ayuda a quien tienes enfrente?"],
   ["Visita","Llega alguien por sorpresa.","Haz sitio y ofrece un asiento.","¿Dónde se puede sentar la visita sin tener que pedirlo?"],
   ["Tras la comida","Terminas tu plato.","Alaba a Allah por la comida.","¿Qué dices tras el último bocado?"],
   ["Tras beber","Dejas el vaso vacío.","Agradece a Allah también la bebida.","¿Qué agradeces de este sorbo?"],
   // 06 · Al terminar el día
   ["Intimidad","Tras Isha llegas a la puerta de un dormitorio.","Llama y espera permiso.","¿Y si nadie responde?"],
   ["Último saludo","Oyes un salam en el pasillo.","Responde también a ese último saludo.","¿Cómo sabrá que lo oíste?"],
   ["Al acostarse","¿Qué aleyas podrías leer esta noche?","Lee las dos últimas aleyas de Al-Baqara.","¿Qué números de aleya buscarás?"],
   ["Balance","¿Qué te llevas para mañana?","Examina una acción de hoy.","¿Qué acto cambiarías mañana?"],
   ["Constancia","En días ocupados abandonas un hábito.","Resérvale un momento breve y regular.","¿Qué es viable hasta en una noche ajetreada?"],
   // 07 · Convivencia
   ["Corregir con cariño","Tu primo derrama agua delante de todos.","Tranquilízalo y limpiad juntos.","¿Qué palabras alivian la vergüenza?"],
   ["Enfado","Un jugador te acusa de hacer trampa.","Haz una pausa antes de reaccionar con ira.","¿Cómo preguntar sin acusar?"],
   ["Chat familiar","Se burlan de tu hermano ausente.","Defiéndelo y corta la burla.","¿Cómo frenar la burla sin humillar?"],
   ["Consejo","Una amiga muestra orgullosa su trabajo.","Pregunta si quiere consejo antes de comentar.","¿Y si solo quiere compartirlo?"],
   ["Pequeño gesto","Un vecino lleva las manos ocupadas.","Ofrécete a abrir la puerta.","¿Cómo dar opción a decir que no?"],
   // 08 · Honradez y confianza
   ["Verificar","Circula un rumor sobre un compañero.","Comprueba los hechos antes de causar daño.","¿Qué viste y qué te contaron?"],
   ["Promesas","Una invitación coincide con una ayuda prometida.","Cumple el acuerdo o cambia la cita con tiempo.","¿Cuándo necesita saberlo la otra persona?"],
   ["Préstamo","Encuentras un libro prestado.","Devuélvelo a su dueño.","¿Cómo devolver hoy el libro?"],
   ["Confidencia","Te preguntan por una conversación privada.","Respeta la confidencia y guarda discreción.","¿Qué decir sin revelar detalles?"],
   ["Reconocer errores","Has acusado injustamente a alguien.","Admite el error, pide perdón y rectifica.","¿Quién más debe oír la rectificación?"],
   // 09 · Buena compañía
   ["Vecindad","Llegan nuevos vecinos.","Preséntate y ofrece ayuda concreta.","¿Qué ayuda resulta fácil rechazar?"],
   ["Visitar","Una compañera se recupera en casa.","Pregunta cuándo le vendría bien una visita breve.","¿Y si la visita le cansa?"],
   ["Devolver el salam","Una persona casi desconocida te saluda.","Responde incluso si tienes prisa.","¿Cómo responder de paso?"],
   ["Acogida","Un alumno nuevo está solo en el recreo.","Dale la bienvenida que te gustaría recibir.","¿Qué invitación deja libertad?"],
   ["Reconciliación","Dos amigos ya no se hablan.","Escucha a ambos y ayuda a hacer las paces.","¿Cómo dejar que ambos terminen?"],
   // 10 · Tiempo para rezar
   ["Sentido","Un niño pregunta por qué rezas.","Explica que la oración ayuda a recordar a Allah.","¿Cómo explicar el recuerdo a un niño?"],
   ["Cinco oraciones","¿Qué anotas en tu horario de oración?","Marca Fajr, Dhuhr, Asr, Maghrib e Isha.","¿Qué oración coincide con la hora de más trabajo?"],
   ["La llamada","La llamada del viernes suena durante una venta.","Interrumpe el comercio si debes asistir a la oración del viernes.","¿Qué preparar antes de la llamada?"],
   ["Preparación","Vas del trabajo a la mezquita.","Lleva ropa adecuada.","¿Qué llevar al trabajo?"],
   ["Dirección","Rezas en una sala desconocida.","Localiza la dirección de la Kaaba y oriéntate hacia ella.","¿Cómo verificar aquí la dirección?"],
   // 11 · Rezar con atención
   ["Tu intención","Te observan al rezar.","Renueva la intención de adorar a Allah.","¿Qué cambia sin espectadores?"],
   ["Inicio sereno","Llegas con prisas.","Recobra la calma antes de rezar.","¿Cómo notas que has recuperado la calma?"],
   ["Recitación","Hablas durante la recitación del Corán.","Detén la conversación y escucha.","¿Qué decir para pausar la conversación?"],
   ["Distracción","Piensas en la compra mientras rezas.","Vuelve a centrarte en Allah.","¿En qué volver a concentrarte?"],
   ["Tras el salam","Quieres levantarte enseguida.","Deja tiempo para el dhikr.","¿Qué tiempo reservar tras rezar?"],
   // 12 · En casa y en grupo
   ["Invitación","Tus hijos siguen jugando a la hora de rezar.","Invítalos con paciencia a rezar juntos.","¿Cómo invitar sin meter prisa?"],
   ["El viernes","El mercado coincide con la oración del viernes.","Planea salir a tiempo para la llamada.","¿Cuánto dura el trayecto?"],
   ["La fila","Hay un hueco en la fila de oración.","Ciérralo con calma y alinea la fila.","¿Cómo acercarte sin empujar?"],
   ["Consideración","Alguien pasa torpemente a tu lado.","Háblale con amabilidad.","¿Qué frase amable encaja?"],
   ["La semana","Tu nuevo horario deja pocas pausas.","Compáralo con las horas de oración y reserva tiempo.","¿Qué pausa puedes reservar?"],
   // 13 · Antes de la ablución
   ["Pureza","Tus manos parecen limpias. ¿Para qué la ablución?","Distingue la suciedad visible de la pureza ritual.","¿Qué no se ve en las manos?"],
   ["Agua cerca","No alcanzas el grifo.","Prepara una jarra de agua a tu lado.","¿Dónde poner el agua al alcance sin riesgo?"],
   ["Ahorrar","Se pierde agua por el desagüe.","Reduce el caudal para evitar el derroche.","¿Cuándo cerrar el grifo?"],
   ["Lugar limpio","Hay suciedad donde quieres rezar.","Limpia el lugar con esmero.","¿Qué parte del lugar requiere atención?"],
   ["Rutina","Olvidas prepararte a menudo.","Comprueba tu ablución al acercarse la oración.","¿Qué te recordará comprobarlo?"],
   // 14 · Práctica cuidadosa
   ["Manos","¿Cómo empieza la demostración?","Muestra primero cómo lavar las manos.","¿Qué sigue a las manos en el relato?"],
   ["Brazos","Las mangas tapan tus codos.","Súbelas y lava también los codos.","¿Qué parte oculta la manga?"],
   ["Cabeza","¿Hay que verter agua sobre la cabeza?","Muestra cómo pasar las manos mojadas.","¿En qué difieren pasar las manos y verter agua?"],
   ["Pies","Queda una zona seca en el pie.","Lava bien, incluido el talón.","¿Dónde buscar zonas secas?"],
   ["Orden","Un aprendiz olvida la secuencia.","Demuestra despacio los pasos transmitidos.","¿En qué paso dudas?"],
   // 15 · Cuidar a los padres
   ["Escuchar","Tu padre repite una historia.","Déjalo terminar y responde con respeto.","¿Qué preguntar cuando termine?"],
   ["Desacuerdo","Tus padres piden algo que no puedes aceptar.","Mantén tu límite con amabilidad.","¿Cómo decir que no con respeto?"],
   ["Cuidado","Tu madre tiene un día difícil.","Ayúdala y pide a Allah misericordia para tus padres.","¿Qué tarea podría aliviarla hoy?"],
   ["Parentesco","Un familiar nunca llama primero.","Toma la iniciativa si es seguro.","¿Qué tipo de contacto te parece seguro?"],
   ["Llamada breve","Tienes cinco minutos libres.","Llama a tus padres y pregunta cómo están.","¿Qué preguntar en cinco minutos?"],
   // 16 · Compartir el hogar
   ["Cariño","Tu pareja llega sin fuerzas.","Muestra afecto y pregunta qué le ayudaría.","¿Qué preguntarías primero?"],
   ["Tareas","Siempre recoge la mesa la misma persona.","Compartid la tarea y ayudaos.","¿Quién hace el trabajo invisible?"],
   ["Consulta","Una mudanza afecta a todos.","Consulta a los afectados antes de decidir.","¿Quién no ha podido hablar?"],
   ["Espacio","Tu pareja necesita tranquilidad.","Dale espacio con comprensión.","¿Cómo dar tranquilidad sin parecer distante?"],
   ["Escuchar a los niños","Un niño no encuentra las palabras.","Míralo y espera.","¿Cómo mostrar que hay tiempo?"],
   // 17 · Súplica personal
   ["Pedir","Te sientes insignificante para pedir.","Invoca a Allah directamente. Está cerca.","¿Qué puedes pedir con tus propias palabras?"],
   ["Humildad","Quieres impresionar a quien escucha.","Suplica con humildad y en voz baja.","¿Cómo suena tu petición en privado?"],
   ["Agradecer","Llega una buena noticia muy esperada.","Alaba a Allah por el favor recibido.","¿Qué favor quieres nombrar?"],
   ["Pedir perdón","Lamentas unas palabras duras.","Pide perdón a tu Señor y repara el daño.","¿Qué debes reparar con la otra persona?"],
   ["Esperar","Llevas semanas pidiendo alivio.","Busca ayuda en la paciencia y la oración.","¿Qué te ayuda mientras esperas?"],
   // 18 · Recordar a Allah
   ["Mañana","Abres las cortinas al amanecer.","Glorifica a Allah por la mañana.","¿Qué gesto matutino sirve de recordatorio?"],
   ["Paseo","Unas nubes llaman tu atención.","Reflexiona sobre la creación y recuerda a su Creador.","¿Qué observas en el cielo?"],
   ["Tras la oración","Acabas de completar una oración obligatoria.","Recuerda en el dhikr que Allah no tiene asociado.","¿Qué significa «sin asociados» aquí?"],
   ["Tensión","Te inquieta una conversación pendiente.","Haz una pausa y busca calma en el recuerdo.","¿Cuándo pausar la conversación?"],
   ["Noche","Quieres leer el Corán antes de dormir.","Recita de noche las aleyas finales de Al-Baqara.","¿Dónde encontrar las últimas dos aleyas?"],
   // 19 · Un día de ayuno
   ["¿Por qué ayunar?","Todos ayunan. ¿Y tú, por qué?","Ayuna con fe y esperando la recompensa de Allah.","¿Y si solo tú ayunaras?"],
   ["Suhur","Tu familia duda cuándo dejar de comer.","Comprueba la hora del alba verdadera.","¿Cómo comprobar la hora local de Fajr?"],
   ["Mañana ajetreada","Empiezas el ayuno con muchas citas.","Elige un acto que te haga consciente de Allah.","¿Qué momento ajetreado requiere conciencia?"],
   ["Paciencia","Un colega te provoca antes del iftar.","Contén la ira y considera perdonar.","¿Qué responder sin herir?"],
   ["Compartir el iftar","Esta noche sobra una ración.","Alimenta a quien lo necesite sin esperar agradecimiento.","¿Cómo compartir sin pedir nada?"],
   // 20 · Más allá de la comida
   ["Palabras","El descanso se convierte en murmuración.","Cambia de tema para proteger a la persona ausente.","¿Cómo cambiar de tema con tacto?"],
   ["Dar discretamente","Quieres ayudar sin avergonzar.","Da en privado a quien lo necesite.","¿Quién no necesita saber del donativo?"],
   ["Tiempo de Corán","Las invitaciones llenan tu Ramadán.","Dedica tiempo diario al Corán como guía.","¿Qué cita de lectura es viable?"],
   ["Últimas noches","¿A qué dedicar estas noches?","Reserva tiempo para rezar de noche esperando Laylat al-Qadr.","¿Qué noche reservar para rezar?"],
   ["Tras Ramadán","Lees cada vez menos después del Eid.","Mantén una versión más sencilla del hábito.","¿Qué lectura breve mantener tras el Eid?"],
   // 21 · Al-Fatiha
   ["Apertura","¿Qué nombre abre Al-Fatiha?","Comienza en el nombre de Allah.","¿Qué nombres oyes al empezar?"],
   ["Alabanza","¿A quién se alaba en la segunda aleya?","Alaba a Allah, Señor de los mundos.","¿Qué abarca «los mundos»?"],
   ["Misericordia","¿Qué nombres recoge la tercera aleya?","Reconoce Ar-Rahman y Ar-Rahim, dos nombres de misericordia.","¿Qué nombres aparecen también al empezar?"],
   ["Ayuda","Llegas a la aleya sobre adoración y ayuda.","Dirige ambas solo a Allah.","¿Qué acciones une la aleya?"],
   ["Guía","¿Qué pedimos para el camino?","Pide guía por el camino recto.","¿Qué pedir ante una decisión difícil?"],
   // 22 · Suras breves
   ["Al-Ijlas","¿Hay algo semejante a Allah?","Lee Al-Ijlas. Nada se Le compara.","¿Qué palabras excluyen la comparación?"],
   ["Al-Falaq","Buscas protección contra la envidia.","Refúgiate en el Señor del alba.","¿Dónde aparece la envidia en la sura?"],
   ["An-Nas","Percibes un mal susurro.","Refúgiate en el Señor de la humanidad.","¿En quién te refugias de los susurros?"],
   ["Al-Asr","¿Cómo aprovechar el tiempo entre amigos?","Animaos mutuamente a la verdad y la paciencia.","¿En qué ayudarías a un amigo a perseverar con paciencia?"],
   ["Al-Kawthar","¿Qué respuesta a la abundancia se menciona?","Identifica el llamado a rezar y sacrificar por tu Señor.","¿Qué dos actos indica la segunda aleya?"],
   // 23 · Vivir con conciencia
   ["¿Qué perdura?","Comparas tus bienes con los de un amigo.","Piensa qué buenas obras conservan su valor.","¿Qué seguirá importando mañana?"],
   ["Tiempo","De repente tienes una hora libre.","Ayuda a alguien y fomenta la verdad y la paciencia.","¿A quién dedicar esa hora?"],
   ["Actos pequeños","¿Importa un gesto diminuto?","Haz el bien. Hasta el peso de un átomo cuenta.","¿Qué pequeño gesto suele pasar inadvertido?"],
   ["Hablar","Vas a publicar una respuesta cruel.","Recuerda que tus palabras quedan registradas.","¿Te gustaría releer esa respuesta?"],
   ["Reparación","Conservas algo ajeno.","Devuelve lo que te confiaron.","¿Cómo acordar la devolución?"],
   // 24 · Esperanza y responsabilidad
   ["Encuentro con Allah","¿Cómo prepararte para encontrar a tu Señor?","Haz el bien y adóralo sin asociados.","¿Qué harías sin buscar reconocimiento?"],
   ["Rendir cuentas","Piensas en el registro de tu vida.","Examina tus actos con honradez.","¿Qué anotarías con sinceridad sobre hoy?"],
   ["Justicia","Un testimonio veraz puede perjudicar a tu familia.","Sé justo incluso contra tus intereses.","¿Dirías lo mismo de un desconocido?"],
   ["Confianza","Tu pasado parece impedir un nuevo comienzo.","Conserva la esperanza en el perdón de Allah.","¿Qué paso queda para reparar el daño?"],
   ["Huella duradera","Un amigo quiere hacer voluntariado.","Oriéntalo hacia una buena obra que pueda perdurar.","¿A quién podrías acercar a una buena causa?"],
  ]
 },
 tr:{
  ui:{"home":"Yolum","all":"Tüm yollar","paths":"Öğrenme yolları","chapters":"bölüm","lessons":"ders","lesson":"Ders","start":"Derse başla","resume":"Devam et","repeat":"Tekrar çalış","nextDay":"Tekrara geç","weekly":"Bir hafta sonra","view":"Görevi gör","chapter":"Bölüm","completed":"tamamlandı","more":"Keşfet","reading":"Okuma dersleri","of":"/","choice":"Seç","understand":"Anla","practice":"Uygula","review":"Tekrar","what":"Buraya en uygun uygulama hangisi?","matches":"Bu örneğe uyuyor.","different":"Seçimin şu diğer örneğe daha uygun. Yeniden dene.","source":"Kaynağı gör","meaning":"Kaynağı oku","application":"NoorHub uygulaması","explain":"Kaynak açıklaması","try":"Dene","solo":"Tek başına","family":"Birlikte","small":"Küçük görev","talk":"Aile sohbeti","privacy":"NoorHub yalnızca ilerlemeni kaydeder. Yanıtların gizli kalır.","commit":"Bunu deneyeceğim","wait":"Uygulamak için zaman ayır","tomorrow":"Tekrar yarın açılır.","back":"Geri","which":"Bu yaklaşım hangi duruma uygun?","finish":"Dersi bitir","done":"Ders tamamlandı","weekDone":"Haftalık tekrar tamamlandı","again":"Yoluma devam et","weeklyQ":"Bu kaynakta hangi uygulamayı görüyorsun?","fail":"Kaynak metni yüklenemedi.","qc":"Hocanın incelemesi bekleniyor.","quran":"Kur’an","hadith":"Hadis","retry":"Tekrar dene","weekAt":"Haftalık tekrar tarihi"},
  paths:["İman ve tevhid","Günlük sünnetler","Ahlak ve edep","Namaz","Temizlik ve abdest","Anne baba, evlilik ve aile","Dua ve zikir","Ramazan ve oruç","Kur’an’ı anlamak","Ahiret"],
  chapters:["İmanın temelleri","Allah’ı tanımak","Günlük hayatta tevekkül","Güne başlarken","Sofrada","Günü bitirirken","İyi geçinmek","Dürüstlük ve güven","İyi arkadaşlık","Namaza vakit ayırmak","Özenle namaz kılmak","Evde ve cemaatle","Abdest öncesi","Özenle uygulama","Anne babaya iyilik","Ortak yaşam","Kişisel dua","Allah’ı anmak","Oruçlu bir gün","Yemeklerin ötesinde","Fâtiha","Kısa sureler","Bilinçli yaşamak","Ümit ve sorumluluk"],
  insights:[
   "İman niyeti ve davranışı şekillendirir.",
   "Allah’ın bir ismi isteğini anlamana yardım eder.",
   "Tevekkül, çabayı ve sonucu kontrol edemeyeceğini kabul etmeyi birleştirir.",
   "Gündelik bir an Allah’ı hatırlatabilir.",
   "Sofrada nimeti vereni ve yanındakileri düşün.",
   "Düzenli bir akşam vakti sakin düşünmeye fırsat verir.",
   "İlk cevabının tonu karşındakini rahatlatabilir.",
   "Burada hangi hakkı veya emaneti koruyorsun?",
   "Güzel geçim başkasının ihtiyacını görmekle başlar.",
   "Hazırlık namazın vaktini ve gayesini korur.",
   "Dikkatini tekrar Allah’a yöneltebilirsin.",
   "Sabır ve anlayışla plan yapın.",
   "Temiz bir yer ve hükmî temizlik farklı konulardır.",
   "Metinde yıkama ve meshin nerede geçtiğine bak.",
   "Saygı kendi sınırını korumana engel olmaz.",
   "İlgi, neye ihtiyaç olduğunu sormakla başlar.",
   "Ümit ve tevazuyla doğrudan Allah’a yönelebilirsin.",
   "Zikri tanıdık bir ana bağla.",
   "Niyet ve davranış oruca anlam katar.",
   "Ramazan alışkanlığı sofranın ötesine geçebilir.",
   "Ayeti suredeki övgü ve dua ile birlikte oku.",
   "Ana fikri surenin kendi sözlerinde ara.",
   "Küçük tercihler değerlerini gösterir.",
   "Hesap bilinci ve af umudu birliktedir.",
  ],
  prompts:[
   "Ezberden açıkla ve bir kelimeyi kaynaktan kontrol et.",
   "Sırayla sorup açıklayın. Metinde ipucunu bulun.",
   "Düzenli bir an seç ve bugün dene.",
   "Kimin göstereceğini ve sıradaki fırsatı kimin fark edeceğini belirleyin.",
   "İlk cümleni sesli söyle. Daha nazik bir biçim dene.",
   "Canlandırın, rol değiştirin ve hangi sözlerin yardımcı olduğunu konuşun.",
   "Yavaşça dene ve zor noktayı metinden kontrol et.",
   "Sırayla gösterin ve nazik bir öneride bulunun.",
   "Bir an seç ve kendi sözlerini sessizce düşün.",
   "Ortak bir hatırlatma seçin. Sözleriniz size özel kalabilir.",
   "Tekrar oku, aklından açıkla ve karşılaştır.",
   "Biri okusun, diğeri özetlesin. İlgili sözleri gösterin.",
   "Kim etkilenir? Bugün ne yapabilirsin?",
   "İsimsiz başka bir örnek bulun. Hangi adım işe yarar?",
   "Gününe yerleştir. Yoğun bir günde ne zaman olur?",
   "İki programı karşılaştırıp uygun bir zaman bulun.",
  ],
  lessons:[
   // 01 · İmanın temelleri
   ["İman nedir?","Yolda kırık camlar var.","Güvenle kaldır. İman davranışlara da yansır.","Kim artık güvenle geçebilir?"],
   ["Altı esas","Birisi imanın beş şartını sayıyor.","Altısını say: Allah’a, meleklerine, kitaplarına, peygamberlerine, ahiret gününe ve kadere iman.","Hangi ikisini karıştırıyorsun?"],
   ["Tevhid","İbadet kimin hakkıdır?","Yalnız Allah’a ibadet et. O birdir.","Burada “yalnız” ne demek?"],
   ["Niyet","Bağışın için alkış bekliyorsun.","Vermeden önce niyetini gözden geçir.","Kimse görmese de verir misin?"],
   ["Sorular","Dinî bir soruyu cevaplayamıyorsun.","Bilmediğini söyle ve ehline sor.","Cevabını kim kontrol edebilir?"],
   // 02 · Allah’ı tanımak
   ["El-Vehhâb","Taşınınca yolunu kaybetmekten korkuyorsun.","El-Vehhâb’dan rahmet ve kalbine sebat dile.","Yeni başlangıç dışında neye ihtiyacın var?"],
   ["Rahmet","Bir arkadaşın kendini Allah’ın rahmetinden uzak görüyor.","O’nun rahmetinin her şeyi kuşattığını hatırla.","Hangi söz rahmetin kapsamını gösteriyor?"],
   ["El-Alîm","Kimse görmeden bir yaprak düşüyor.","Allah’ın bunu bile bildiğini düşün.","Küçük yaprak neden güçlü bir örnek?"],
   ["Bağışlanma","Bir hata geri dönmene engel oluyor.","Ümitsizliğe kapılmadan bağışlanma dile.","Şimdi hangi ilk adımı atabilirsin?"],
   ["Güzel isimler","İlim istemek istiyorsun.","Allah’a El-Alîm gibi uygun bir ismiyle dua et.","Bu isim neden isteğine uygun?"],
   // 03 · Günlük hayatta tevekkül
   ["Karar","İki kursu da aynı ölçüde beğendin.","Danış, karar ver ve Allah’a tevekkül et.","Senin kaçırdığını kim görebilir?"],
   ["Çaba","Başvurmadan iş bulmayı umuyorsun.","Sabah yuvasından çıkan kuşlar gibi harekete geç.","Bugün iş başvurusu için ne yapabilirsin?"],
   ["Hayal kırıklığı","İstediğin yere başkası alındı.","Kaybı kabul et, ona takılıp kalma.","Kayba rağmen hangi seçenekler kaldı?"],
   ["Şükür","Sonunda sıcak su geldi.","Bu nimeti dile getir ve Allah’a şükret.","Hangi nimeti ancak yokluğunda fark ediyorsun?"],
   ["Ümit","Ders çalışmak çok zor geliyor.","Zorlukla beraber gelen kolaylığı ara.","Bugün öğrenmeyi ne kolaylaştırıyor?"],
   // 04 · Güne başlarken
   ["Uyanış","Alarm çaldı, telefona uzandın.","Sabaha Allah’ı tesbih ederek başla.","Ekran kilidini açmadan ne yapabilirsin?"],
   ["Amaç","Bugün gönüllü çalışacaksın.","Neden yardım etmek istediğini belirle.","Kimse görmese nasıl yardım ederdin?"],
   ["İlk selam","Sokakta biri sana selam verdi.","Aynı güzellikte veya daha güzel karşılık ver.","Daha güzel selam nasıl olur?"],
   ["Yola çıkış","Trene bindin.","Bu yolculuğu mümkün kılanı hatırla.","Yolculuğun hangi kısmı elinde değil?"],
   ["Eve dönüş","Eve geldiğinde herkes meşgul.","Evdekilere selam ver.","Meşgul birini nasıl selamlarsın?"],
   // 05 · Sofrada
   ["İlk lokma","Çatalını kaldırdın bile.","Yemeden önce Allah’ın adını an.","Başlamadan ne hatırlatabilir?"],
   ["Ortak tabak","Tabağın öbür ucuna uzanıyorsun.","Kendi önünden ye.","Bu karşındaki kişiyi nasıl etkiler?"],
   ["Misafir","Beklenmedik bir misafir geldi.","Yer açıp oturacak bir yer göster.","Misafir sormadan nereye oturabilir?"],
   ["Yemek sonrası","Yemeğin bitti.","Yemek için Allah’a hamdet.","Son lokmadan sonra ne dersin?"],
   ["Su içince","Boş bardağı bıraktın.","İçecek için de Allah’a şükret.","Bu yudum için neye şükredersin?"],
   // 06 · Günü bitirirken
   ["Mahremiyet","Yatsıdan sonra yatak odasının kapısındasın.","Kapıyı çal ve izin bekle.","Kimse cevap vermezse ne yaparsın?"],
   ["Son selam","Koridordan bir selam duyuyorsun.","Bu son selamı da al.","Duyduğunu nasıl anlarlar?"],
   ["Yatarken","Bu gece hangi ayetleri okuyabilirsin?","Bakara suresinin son iki ayetini oku.","Hangi iki ayet numarasına bakarsın?"],
   ["Muhasebe","Yarına ne taşımak istiyorsun?","Bugünkü bir davranışını değerlendir.","Yarın hangi davranışı değiştirirsin?"],
   ["Devamlılık","Yoğun günlerde bir alışkanlığı aksatıyorsun.","Bunun için kısa ve düzenli bir zaman ayır.","Yoğun akşamda bile neyi sürdürebilirsin?"],
   // 07 · İyi geçinmek
   ["Nazikçe düzeltmek","Kuzenin herkesin önünde su döktü.","Onu rahatlat ve birlikte temizleyin.","Hangi sözler utancı hafifletir?"],
   ["Öfke","Bir oyuncu seni hileyle suçladı.","Öfkeyle karşılık vermeden önce dur.","Suçlamadan nasıl sorarsın?"],
   ["Aile sohbeti","Orada olmayan kardeşinle alay ediyorlar.","Onu savun ve alayı durdur.","Kimseyi utandırmadan alayı nasıl durdurursun?"],
   ["Tavsiye","Arkadaşın eserini gururla gösteriyor.","Yorum yapmadan önce öneri isteyip istemediğini sor.","Arkadaşın sadece paylaşmak istiyorsa ne olur?"],
   ["Küçük iyilik","Komşunun iki eli de dolu.","Kapıyı açmayı teklif et.","Hayır demesine nasıl fırsat verirsin?"],
   // 08 · Dürüstlük ve güven
   ["Haberi doğrulamak","Sınıf arkadaşın hakkında söylenti yayılıyor.","Birine zarar vermeden önce haberi araştır.","Neyi gördün, neyi duydun?"],
   ["Söz","Bir davet, yardım sözünle çakışıyor.","Sözünü tut veya zamanında yeni bir anlaşma yap.","En geç ne zaman haber vermelisin?"],
   ["Ödünç eşya","Ödünç aldığın kitabı buldun.","Sahibine geri ver.","Kitap bugün nasıl geri dönebilir?"],
   ["Sır","Arkadaşların özel bir konuşmayı soruyor.","Sana emanet edilen sırrı sakla.","Ayrıntı vermeden ne dersin?"],
   ["Hatayı kabul","Birine haksız suçlamada bulundun.","Hatanı kabul et, af dile ve düzelt.","Düzeltmeyi başka kim duymalı?"],
   // 09 · İyi arkadaşlık
   ["Komşular","Yan daireye yeni komşular taşındı.","Kendini tanıt ve somut bir yardım öner.","Hangi yardımı reddetmek kolaydır?"],
   ["Hasta ziyareti","Bir arkadaşın evde iyileşiyor.","Kısa bir ziyaret için uygun zamanı sor.","Ziyaret bugün ağır gelirse ne yaparsın?"],
   ["Selamı almak","Pek tanımadığın biri selam veriyor.","Acelen olsa da karşılık ver.","Yürürken nasıl cevap verirsin?"],
   ["Araya katmak","Yeni öğrenci teneffüste yalnız.","Kendin için istediğin sıcaklıkla onu karşıla.","Hangi davet seçimi ona bırakır?"],
   ["Barışma","İki arkadaşın artık konuşmuyor.","İkisini de dinle ve barışmalarına yardım et.","İkisine de nasıl söz hakkı verirsin?"],
   // 10 · Namaza vakit ayırmak
   ["Gaye","Bir çocuk neden namaz kıldığını soruyor.","Namazın Allah’ı hatırlamaya yardım ettiğini anlat.","Çocuğa zikri nasıl anlatırsın?"],
   ["Beş namaz","Namaz çizelgene neler yazacaksın?","Sabah, öğle, ikindi, akşam ve yatsıyı işaretle.","En yoğun saatine hangi namaz rastlıyor?"],
   ["Ezan","Alışveriş sırasında cuma ezanı okunuyor.","Cuma namazı sana farzsa alışverişi bırak.","Ezandan önce ne hazırlayabilirsin?"],
   ["Hazırlık","İşten doğruca camiye gideceksin.","Yanına uygun kıyafet al.","İş çantana ne koyarsın?"],
   ["Yön","Bilmediğin bir odada namaz kılacaksın.","Kâbe’nin yönünü bul ve oraya dön.","Burada yönü nasıl doğrularsın?"],
   // 11 · Özenle namaz kılmak
   ["Niyetin","Namazda seni izliyorlar.","Allah’a ibadet niyetini tazele.","Kimse görmeyince ne değişir?"],
   ["Sakin başlangıç","Telaşla geldin.","Namaza başlamadan önce sakinleş.","Sakinleştiğini nasıl anlarsın?"],
   ["Tilavet","Kur’an okunurken konuşuyorsun.","Sohbete ara ver ve dinle.","Konuşmaya ara vermek için ne dersin?"],
   ["Dalgınlık","Namazda alışveriş listen aklına geldi.","Dikkatini yeniden Allah’a yönelt.","Dikkatini tekrar neye yöneltirsin?"],
   ["Selamdan sonra","Hemen kalkmak istiyorsun.","Zikre zaman ayır.","Namazdan sonra hangi vakti ayırabilirsin?"],
   // 12 · Evde ve cemaatle
   ["Davet","Namaz vakti çocukların hâlâ oynuyor.","Sabırla birlikte namaza davet et.","Acele ettirmeden nasıl davet edersin?"],
   ["Cuma planı","Pazar alışverişi cumayla çakışıyor.","Ezana yetişecek şekilde çıkmayı planla.","Yol ne kadar sürüyor?"],
   ["Saf","Safta boşluk var.","Sakince boşluğu kapatıp safı düzelt.","İtmeden nasıl yaklaşırsın?"],
   ["Nezaket","Biri sıkışarak yanından geçiyor.","Ona güzel sözle hitap et.","Hangi nazik cümle uygun?"],
   ["Hafta","Yeni programında az mola var.","Namaz vakitlerini programınla karşılaştır ve yer ayır.","Hangi molayı ayırabilirsin?"],
   // 13 · Abdest öncesi
   ["Temizlik","Ellerin temiz görünüyor. Neden abdest?","Görünen kir ile hükmî temizliği ayırt et.","Ellerinde neyi göremezsin?"],
   ["Su","Musluğa ulaşamıyorsun.","Yakınına bir sürahi su koy.","Suyu güvenle nereye koyabilirsin?"],
   ["Tasarruf","Su boşa akıyor.","İsrafı önlemek için musluğu kıs.","Musluğu ne zaman kapatabilirsin?"],
   ["Temiz alan","Namaz kılacağın yer kirli.","Orayı özenle temizle.","Hangi alan özen istiyor?"],
   ["Alışkanlık","Sık sık hazırlığı unutuyorsun.","Namaz vakti yaklaşırken abdestini kontrol et.","Kontrolü ne hatırlatır?"],
   // 14 · Özenle uygulama
   ["Eller","Gösterime nereden başlanır?","Önce ellerin nasıl yıkandığını göster.","Rivayette ellerden sonra ne geliyor?"],
   ["Kollar","Giysinin kolları dirseklerini örtüyor.","Sıva ve dirseklerini de yıka.","Yenin altında neresi gizli kalır?"],
   ["Baş","Başına su dökmen gerekir mi?","Islak ellerle meshetmeyi göster.","Mesh etmek ve su dökmek nasıl farklıdır?"],
   ["Ayaklar","Ayağında kuru bir yer kaldı.","Topuğunla birlikte dikkatlice yıka.","Kuru yer için nereye bakarsın?"],
   ["Sıra","Yeni öğrenen biri sırayı unutuyor.","Rivayetteki adımları yavaşça göster.","Sıranın neresinde duraksıyorsun?"],
   // 15 · Anne babaya iyilik
   ["Dinlemek","Baban aynı hikâyeyi tekrar anlatıyor.","Bitirmesini bekle ve saygıyla cevap ver.","Bitirince ne sorabilirsin?"],
   ["Anlaşmazlık","Anne baban kabul edemeyeceğin bir şey istiyor.","Sınırını koru ve güzel davran.","Saygıyla nasıl hayır dersin?"],
   ["İlgi","Annen zor bir gün geçiriyor.","Yardım et ve anne baban için Allah’tan merhamet dile.","Hangi iş onu rahatlatabilir?"],
   ["Akrabalık","Bir akraban hiç önce aramıyor.","Güvenliyse ilk adımı sen at.","Nasıl bir temas güvenli gelir?"],
   ["Kısa arama","Beş dakikan boş.","Anne babanı ara ve hâllerini sor.","Beş dakikada ne sorabilirsin?"],
   // 16 · Ortak yaşam
   ["Sevgi","Eşin eve yorgun geldi.","Sevgi göster ve neyin iyi geleceğini sor.","Önce ne sorardın?"],
   ["İş bölümü","Masayı hep aynı kişi topluyor.","İşi paylaşın ve yardımlaşın.","Görünmeyen işleri kim yapıyor?"],
   ["İstişare","Taşınma herkesi etkileyecek.","Karar vermeden önce etkilenecek kişilere danış.","Kime henüz söz düşmedi?"],
   ["Alan","Eşin sessizlik istiyor.","Anlayış gösterip ona alan tanı.","Uzak görünmeden nasıl huzur sağlarsın?"],
   ["Çocuğu dinlemek","Bir çocuk kelimeleri bulmakta zorlanıyor.","Ona dön ve bekle.","Vaktin olduğunu nasıl gösterirsin?"],
   // 17 · Kişisel dua
   ["İstemek","Kendini dua edemeyecek kadar önemsiz hissediyorsun.","Doğrudan Allah’a dua et. O yakındır.","Kendi sözlerinle ne isteyebilirsin?"],
   ["Tevazu","Dinleyenleri etkilemek istiyorsun.","Alçak gönüllülükle ve sessizce dua et.","Yalnızken isteğini nasıl dile getirirsin?"],
   ["Hamd","Uzun zamandır beklediğin müjde geldi.","Aldığın nimet için Allah’a hamdet.","Hangi nimetin adını anmak istersin?"],
   ["Af dilemek","Kırıcı sözlerine pişmansın.","Rabbinden af dile ve zararı gider.","Karşındaki için neyi düzeltmelisin?"],
   ["Beklemek","Haftalardır ferahlık diliyorsun.","Sabır ve namazla yardım iste.","Beklerken sana ne yardımcı olur?"],
   // 18 · Allah’ı anmak
   ["Sabah","Gün doğarken perdeyi açıyorsun.","Sabah Allah’ı tesbih et.","Hangi sabah işi hatırlatıcı olabilir?"],
   ["Yürüyüş","Yolda bulutlar dikkatini çekti.","Yaratılışı düşün ve Yaratan’ı an.","Gökyüzünde ne fark ediyorsun?"],
   ["Namaz sonrası","Farz namazı yeni bitirdin.","Zikirde Allah’ın ortağı olmadığını hatırla.","Burada “ortağı yok” ne demek?"],
   ["Gerginlik","Bir konuşma öncesi gerginsin.","Durup zikirle huzur ara.","Konuşmanın neresinde durabilirsin?"],
   ["Gece","Uyumadan önce Kur’an okumak istiyorsun.","Gece Bakara’nın son ayetlerini oku.","Son iki ayeti nerede bulursun?"],
   // 19 · Oruçlu bir gün
   ["Neden oruç?","Herkes oruç tutuyor. Sen neden tutuyorsun?","İmanla ve karşılığını Allah’tan umarak oruç tut.","Yalnız sen oruç tutsan niyetin ne olurdu?"],
   ["Sahur","Ailen yemeği ne zaman bitireceğini bilmiyor.","Fecr-i sadık vaktini kontrol et.","Yerel imsak vaktini nasıl kontrol edersin?"],
   ["Yoğun sabah","Oruç günün yoğun başlıyor.","Allah’a karşı sorumluluğunu hatırlatan bir davranış seç.","Hangi yoğun anda dikkat gerekiyor?"],
   ["Sabır","İftardan önce iş arkadaşın laf attı.","Öfkeni tut ve affetmeyi düşün.","Kırmadan nasıl cevap verebilirsin?"],
   ["İftarı paylaşmak","Bu akşam bir porsiyon fazla var.","Teşekkür beklemeden bir ihtiyaç sahibini doyur.","Karşılık istemeden nasıl paylaşırsın?"],
   // 20 · Yemeklerin ötesinde
   ["Sözler","Öğle arası gıybete dönüştü.","Orada olmayan kişiyi korumak için konuyu değiştir.","Konuyu incelikle nasıl değiştirirsin?"],
   ["Gizli yardım","Birini utandırmadan yardım etmek istiyorsun.","İhtiyaç sahibine gizlice ver.","Yardımını kimin bilmesi gerekmiyor?"],
   ["Kur’an vakti","Ramazan takvimin davetlerle doldu.","Rehberin Kur’an’a her gün zaman ayır.","Hangi okuma saati gerçekçi?"],
   ["Son geceler","Bu gecelerde neye zaman ayırmalı?","Kadir Gecesi’ni umarak gece namazına vakit ayır.","Hangi geceyi namaza ayırırsın?"],
   ["Ramazan sonrası","Bayramdan sonra okuman azaldı.","Alışkanlığın sürdürülebilir bir kısmını koru.","Bayram sonrası hangi küçük okuma alışkanlığı kalır?"],
   // 21 · Fâtiha
   ["Açılış","Fâtiha kimin adıyla başlar?","Allah’ın adıyla başla.","Başlangıçta hangi isimleri duyuyorsun?"],
   ["Övgü","İkinci ayette hamd kime aittir?","Âlemlerin Rabbi Allah’a hamdet.","“Âlemler” neleri kapsar?"],
   ["Rahmet","Üçüncü ayette hangi isimler var?","Rahmeti ifade eden Rahmân ve Rahîm isimlerini tanı.","Hangi iki isim başta da geçiyor?"],
   ["Yardım","İbadet ve yardım ayetine geldin.","İkisini de yalnız Allah’a yönelt.","Ayette hangi iki eylem birleşiyor?"],
   ["Hidayet","Yolumuz için ne istiyoruz?","Dosdoğru yola iletilmeyi dile.","Zor bir kararda ne istersin?"],
   // 22 · Kısa sureler
   ["İhlâs","Allah’a benzeyen var mı?","İhlâs’ı oku. O’nun dengi yoktur.","Hangi sözler denkliği reddediyor?"],
   ["Felak","Hasetten korunmak istiyorsun.","Sabahın Rabbine sığın.","Surede haset nerede anılıyor?"],
   ["Nâs","Kötü bir vesvese fark ettin.","İnsanların Rabbine sığın.","Vesveseden kime sığınırsın?"],
   ["Asr","Arkadaşlar zamanı nasıl iyi kullanabilir?","Birbirinize hakkı ve sabrı tavsiye edin.","Arkadaşının neyi sürdürmesine sabırla yardım edebilirsin?"],
   ["Kevser","Bolluğa nasıl karşılık verilmesi anılıyor?","Rabbin için namaz kılma ve kurban kesme emrini bul.","İkinci ayet hangi iki eylemi anıyor?"],
   // 23 · Bilinçli yaşamak
   ["Ne kalır?","Malını arkadaşınınkiyle kıyaslıyorsun.","Hangi iyi işlerin değerinin kalıcı olduğunu düşün.","Bugünden yarına ne değer taşır?"],
   ["Vakit","Aniden bir saatin boşaldı.","Birine yardım et, hakkı ve sabrı tavsiye et.","Boş saati kime ayırabilirsin?"],
   ["Küçük işler","Ufacık bir iyiliğin önemi var mı?","İyilik yap. Zerre kadarı bile önemlidir.","Hangi küçük iyilik fark edilmez?"],
   ["Söz","Kırıcı bir cevap göndermek üzeresin.","Sözlerinin kaydedildiğini hatırla.","O cevabı sonra okumak ister misin?"],
   ["Telafi","Başkasına ait bir şeyi elinde tuttun.","Emaneti geri ver.","İade için nasıl anlaşabilirsin?"],
   // 24 · Ümit ve sorumluluk
   ["Allah’a kavuşmak","Rabbine kavuşmaya nasıl hazırlanırsın?","Salih amel işle ve ibadette O’na ortak koşma.","Hangi iyiliği övgü beklemeden yapabilirsin?"],
   ["Hesap","Amel defterini düşünüyorsun.","Davranışlarını dürüstçe değerlendir.","Bugün hakkında dürüstçe ne yazardın?"],
   ["Adalet","Doğru şahitlik ailene zarar verebilir.","Aleyhine de olsa adil ol.","Yabancı için de aynısını söyler misin?"],
   ["Umut","Geçmişin yeni bir başlangıca engel görünüyor.","Allah’ın bağışlamasından ümidini kesme.","Telafi için hangi adım mümkün?"],
   ["Kalıcı iz","Arkadaşın gönüllü çalışmak istiyor.","Onu devam edebilecek bir iyiliğe yönlendir.","Kimi hayırlı bir girişimle buluşturabilirsin?"],
  ]
 },
 id:{
  ui:{"home":"Jalur saya","all":"Semua jalur","paths":"Jalur belajar","chapters":"bab","lessons":"pelajaran","lesson":"Pelajaran","start":"Mulai","resume":"Lanjutkan","repeat":"Berlatih lagi","nextDay":"Mulai ulasan","weekly":"Setelah sepekan","view":"Lihat tugas","chapter":"Bab","completed":"selesai","more":"Jelajahi","reading":"Bacaan","of":"dari","choice":"Pilih","understand":"Pahami","practice":"Latihan","review":"Ulasan","what":"Penerapan mana yang paling sesuai?","matches":"Sesuai dengan contoh ini.","different":"Pilihanmu lebih cocok untuk contoh lain ini. Coba lagi.","source":"Lihat sumber","meaning":"Baca sumber","application":"Penerapan dari NoorHub","explain":"Penjelasan sumber","try":"Coba","solo":"Sendiri","family":"Bersama","small":"Tugas singkat","talk":"Obrolan keluarga","privacy":"NoorHub hanya menyimpan kemajuan. Jawaban tetap pribadi.","commit":"Saya akan berlatih","wait":"Luangkan waktu untuk berlatih","tomorrow":"Ulasan dibuka besok.","back":"Kembali","which":"Situasi mana yang cocok dengan cara ini?","finish":"Selesaikan pelajaran","done":"Pelajaran selesai","weekDone":"Ulasan mingguan selesai","again":"Lanjutkan jalur saya","weeklyQ":"Penerapan mana yang kamu kenali dari sumber ini?","fail":"Teks sumber gagal dimuat.","qc":"Menunggu tinjauan ustaz.","quran":"Al-Qur’an","hadith":"Hadis","retry":"Coba lagi","weekAt":"Ulasan mingguan mulai"},
  paths:["Iman dan tauhid","Sunah harian","Akhlak dan adab","Salat","Bersuci dan wudu","Orang tua, pernikahan, dan keluarga","Doa dan zikir","Ramadan dan puasa","Memahami Al-Qur’an","Akhirat"],
  chapters:["Dasar iman","Mengenal Allah","Tawakal sehari-hari","Memulai hari","Di meja makan","Menutup hari","Bergaul","Jujur dan amanah","Teman yang baik","Waktu untuk salat","Salat dengan khusyuk","Di rumah dan berjemaah","Sebelum wudu","Berlatih dengan cermat","Berbakti kepada orang tua","Hidup serumah","Doa pribadi","Mengingat Allah","Sehari berpuasa","Selain makan dan minum","Al-Fatihah","Surah pendek","Hidup dengan kesadaran","Harapan dan tanggung jawab"],
  insights:[
   "Iman membentuk niat dan perilaku.",
   "Nama Allah membantu memahami permohonanmu.",
   "Tawakal mencakup usaha dan menerima hasil di luar kendali.",
   "Momen biasa dapat mengingatkanmu kepada Allah.",
   "Di meja makan ingat Pemberi dan orang di sekitarmu.",
   "Rutinitas malam memberi ruang untuk merenung.",
   "Nada jawaban pertama dapat menenangkan orang lain.",
   "Hak atau amanah apa yang kamu jaga?",
   "Pergaulan baik dimulai dengan melihat kebutuhan orang lain.",
   "Persiapan menjaga waktu dan tujuan salat.",
   "Perhatian bisa kembali diarahkan kepada Allah.",
   "Rencanakan dengan sabar dan saling memperhatikan.",
   "Kebersihan tempat dan suci dari hadas berbeda.",
   "Perhatikan bagian yang menyebut membasuh atau mengusap.",
   "Menghormati tetap memungkinkan batas pribadi.",
   "Peduli dimulai dengan menanyakan kebutuhan.",
   "Berdoalah langsung kepada Allah dengan harap dan rendah hati.",
   "Kaitkan zikir dengan momen yang akrab.",
   "Niat dan perilaku memberi makna pada puasa.",
   "Kebiasaan Ramadan bisa berlanjut di luar waktu makan.",
   "Baca ayat dalam konteks pujian dan permohonan surah ini.",
   "Cari inti surah dalam kata-kata ayatnya.",
   "Pilihan kecil menunjukkan apa yang kamu hargai.",
   "Tanggung jawab sejalan dengan harapan akan ampunan.",
  ],
  prompts:[
   "Jelaskan dari ingatan lalu periksa satu kata dalam sumber.",
   "Bergiliran bertanya dan menjelaskan. Temukan petunjuk di teks.",
   "Pilih waktu tetap dan coba hari ini.",
   "Tentukan siapa yang mencontohkan dan siapa yang mengenali kesempatan berikutnya.",
   "Ucapkan kalimat pertama. Coba versi lebih lembut.",
   "Peragakan, tukar peran dan bahas kata yang membantu.",
   "Latih perlahan dan periksa detail sulit dalam teks.",
   "Bergiliran memperagakan dan beri satu saran ramah.",
   "Pilih waktu dan rangkai kata sendiri dalam hati.",
   "Pilih pengingat bersama. Kata-kata pribadi boleh dirahasiakan.",
   "Baca lagi, jelaskan dari ingatan dan bandingkan.",
   "Satu membaca, satu merangkum. Tunjukkan kata yang sesuai.",
   "Siapa yang terdampak? Apa yang bisa kamu lakukan hari ini?",
   "Buat contoh kedua tanpa nama. Langkah mana yang membantu?",
   "Masukkan ke jadwal. Kapan jika sedang sibuk?",
   "Bandingkan dua jadwal dan cari waktu yang cocok.",
  ],
  lessons:[
   // 01 · Dasar iman
   ["Apa itu iman?","Ada pecahan kaca di jalan.","Singkirkan dengan aman. Iman juga tampak dalam tindakan.","Siapa yang kini bisa lewat dengan aman?"],
   ["Enam rukun","Seseorang menyebut lima rukun iman.","Sebutkan keenamnya: iman kepada Allah, malaikat, kitab, rasul, hari akhir, serta takdir baik dan buruk.","Dua hal mana yang mudah tertukar?"],
   ["Tauhid","Siapa yang berhak disembah?","Sembahlah Allah saja. Dia Maha Esa.","Apa arti “saja” di sini?"],
   ["Niat","Kamu ingin dipuji karena bersedekah.","Periksa niatmu sebelum memberi.","Maukah kamu memberi tanpa penonton?"],
   ["Bertanya","Kamu tidak bisa menjawab pertanyaan agama.","Akui dan tanyakan kepada orang yang berilmu.","Siapa yang bisa memeriksa jawabanmu?"],
   // 02 · Mengenal Allah
   ["Maha Pemberi","Kamu takut tersesat setelah pindah rumah.","Mohon rahmat dan keteguhan hati kepada Yang Maha Pemberi.","Apa yang dibutuhkan selain awal baru?"],
   ["Rahmat","Seorang teman merasa jauh dari rahmat Allah.","Ingat bahwa rahmat-Nya meliputi segala sesuatu.","Kata apa yang menunjukkan luasnya rahmat?"],
   ["Maha Mengetahui","Sehelai daun jatuh tanpa terlihat.","Ingat bahwa Allah mengetahui hal itu juga.","Mengapa daun kecil menjadi contoh kuat?"],
   ["Ampunan","Kesalahan membuatmu enggan kembali.","Mintalah ampun tanpa berputus asa.","Langkah awal apa yang berani kamu ambil?"],
   ["Nama Allah","Kamu ingin memohon ilmu.","Berdoalah dengan nama Allah yang sesuai, seperti Al-Alim.","Mengapa nama ini cocok dengan permintaanmu?"],
   // 03 · Tawakal sehari-hari
   ["Keputusan","Dua kursus sama menariknya.","Bermusyawarahlah, putuskan, lalu bertawakal kepada Allah.","Siapa melihat hal yang terlewat olehmu?"],
   ["Ikhtiar","Kamu berharap mendapat pekerjaan tanpa melamar.","Berusahalah seperti burung yang pergi pagi hari.","Apa langkah melamar kerja hari ini?"],
   ["Kecewa","Tempat itu diberikan kepada orang lain.","Akui kehilangan tanpa larut di dalamnya.","Apa yang masih mungkin setelah kehilangan?"],
   ["Syukur","Air hangat akhirnya mengalir lagi.","Sebut nikmat ini dan bersyukurlah kepada Allah.","Nikmat apa yang baru terasa saat hilang?"],
   ["Harapan","Belajar terasa sangat sulit.","Carilah kemudahan yang menyertai kesulitan.","Apa yang memudahkan belajar hari ini?"],
   // 04 · Memulai hari
   ["Bangun","Alarm berbunyi dan kamu meraih ponsel.","Awali pagi dengan bertasbih kepada Allah.","Apa yang bisa dilakukan sebelum membuka layar?"],
   ["Tujuan","Hari ini kamu menjadi relawan.","Tentukan alasanmu membantu.","Bagaimana kamu membantu saat tak dilihat?"],
   ["Salam pertama","Seseorang memberi salam di jalan.","Balas dengan setara atau lebih baik.","Bagaimana memberi salam yang lebih hangat?"],
   ["Berangkat","Kamu naik kereta.","Ingat siapa yang memungkinkan perjalanan ini.","Apa yang di luar kendalimu dalam perjalanan?"],
   ["Pulang","Semua sibuk saat kamu tiba.","Beri salam kepada orang di rumah.","Bagaimana menyapa orang sibuk?"],
   // 05 · Di meja makan
   ["Suapan pertama","Sendokmu sudah terangkat.","Sebut nama Allah sebelum makan.","Apa yang mengingatkanmu sebelum mulai?"],
   ["Satu hidangan","Kamu meraih makanan di ujung nampan.","Makanlah dari bagian terdekat.","Apa manfaatnya bagi orang di depanmu?"],
   ["Tamu","Tamu datang tanpa diduga.","Beri ruang dan tawarkan tempat duduk.","Di mana tamu bisa duduk tanpa meminta?"],
   ["Selesai makan","Piringmu sudah kosong.","Pujilah Allah atas makanan itu.","Apa ucapanmu seusai suapan terakhir?"],
   ["Setelah minum","Kamu meletakkan gelas kosong.","Syukuri juga minuman yang Allah berikan.","Apa yang kamu syukuri dari tegukan ini?"],
   // 06 · Menutup hari
   ["Privasi","Selepas Isya kamu di depan kamar tidur.","Ketuk pintu dan tunggu izin.","Bagaimana jika tak ada jawaban?"],
   ["Salam terakhir","Terdengar salam dari lorong.","Jawab juga salam terakhir itu.","Bagaimana mereka tahu kamu mendengar?"],
   ["Menjelang tidur","Ayat apa yang bisa dibaca malam ini?","Baca dua ayat terakhir Al-Baqarah.","Dua nomor ayat mana yang kamu cari?"],
   ["Renungan","Apa yang akan kamu bawa ke hari esok?","Tinjau satu perbuatan hari ini.","Perbuatan apa yang ingin kamu ubah besok?"],
   ["Istikamah","Kebiasaanmu terlewat saat sibuk.","Sisihkan waktu singkat secara teratur.","Apa yang bisa dijaga saat malam sibuk?"],
   // 07 · Bergaul
   ["Menegur lembut","Sepupumu menumpahkan air di depan semua orang.","Tenangkan dia dan bersihkan bersama.","Kata apa yang mengurangi rasa malu?"],
   ["Marah","Seorang pemain menuduhmu curang.","Berhenti sejenak sebelum menanggapi dengan marah.","Bagaimana bertanya tanpa menuduh?"],
   ["Grup keluarga","Mereka mengejek saudaramu yang tidak hadir.","Bela dia dan hentikan ejekan.","Bagaimana menghentikan ejekan tanpa mempermalukan?"],
   ["Nasihat","Temanmu bangga menunjukkan hasil karyanya.","Tanya apakah ia ingin saran sebelum berkomentar.","Bagaimana kalau temanmu hanya ingin berbagi?"],
   ["Kebaikan kecil","Kedua tangan tetanggamu penuh barang.","Tawarkan bantuan membuka pintu.","Bagaimana memberinya ruang menolak?"],
   // 08 · Jujur dan amanah
   ["Memeriksa berita","Beredar kabar tentang teman sekelas.","Periksa kebenarannya sebelum merugikan orang.","Apa yang kamu lihat dan apa yang hanya kamu dengar?"],
   ["Janji","Undangan datang saat kamu berjanji membantu.","Tepati janji atau rundingkan lebih awal.","Kapan paling lambat kamu perlu memberi tahu?"],
   ["Pinjaman","Kamu menemukan buku pinjaman.","Kembalikan kepada pemiliknya.","Bagaimana buku bisa kembali hari ini?"],
   ["Rahasia","Teman menanyakan percakapan pribadi.","Jaga rahasia yang dipercayakan.","Apa yang bisa dikatakan tanpa membuka rincian?"],
   ["Mengakui salah","Kamu salah menuduh seseorang.","Akui kesalahan, minta maaf, dan luruskan tuduhan.","Siapa lagi perlu mendengar koreksimu?"],
   // 09 · Teman yang baik
   ["Tetangga","Tetangga baru pindah ke sebelah.","Perkenalkan diri dan tawarkan bantuan nyata.","Bantuan apa yang mudah ditolak?"],
   ["Menjenguk","Temanmu sedang memulihkan diri di rumah.","Tanyakan kapan cocok untuk kunjungan singkat.","Bagaimana jika kunjungan membuatnya lelah?"],
   ["Menjawab salam","Orang yang nyaris tak dikenal memberi salam.","Jawab meski sedang terburu-buru.","Bagaimana menjawab sambil berjalan?"],
   ["Menyambut","Murid baru sendirian saat istirahat.","Sambut seperti kamu ingin disambut.","Ajakan apa yang memberi kebebasan?"],
   ["Mendamaikan","Dua teman tak lagi berbicara.","Dengarkan keduanya dan bantu mereka berdamai.","Bagaimana memberi keduanya waktu bicara?"],
   // 10 · Waktu untuk salat
   ["Makna","Anak bertanya mengapa kamu salat.","Jelaskan bahwa salat membantu mengingat Allah.","Bagaimana menjelaskan zikir kepada anak?"],
   ["Lima salat","Apa isi jadwal salatmu?","Tandai Subuh, Zuhur, Asar, Magrib, dan Isya.","Salat apa yang bertepatan dengan jam tersibuk?"],
   ["Azan","Azan Jumat terdengar saat berdagang.","Hentikan jual beli jika salat Jumat wajib bagimu.","Apa yang disiapkan sebelum azan?"],
   ["Persiapan","Kamu ke masjid langsung dari kantor.","Bawa pakaian yang pantas.","Apa isi tas kerjamu?"],
   ["Arah","Kamu salat di ruang yang belum dikenal.","Cari arah Ka’bah dan menghadaplah ke sana.","Bagaimana memeriksa arah di sini?"],
   // 11 · Salat dengan khusyuk
   ["Niatmu","Orang melihatmu salat.","Perbarui niat beribadah kepada Allah.","Apa yang berubah saat tak ada yang melihat?"],
   ["Awal tenang","Kamu tiba dengan tergesa-gesa.","Tenangkan diri sebelum salat.","Bagaimana tahu kamu mulai tenang?"],
   ["Bacaan","Kamu mengobrol saat Al-Qur’an dibacakan.","Hentikan percakapan dan dengarkan.","Apa yang kamu ucapkan untuk menjeda obrolan?"],
   ["Gangguan","Daftar belanja terlintas saat salat.","Kembalikan perhatian kepada Allah.","Ke mana perhatianmu kembali?"],
   ["Selepas salam","Kamu ingin segera berdiri.","Luangkan waktu untuk berzikir.","Waktu apa yang kamu sisihkan setelah salat?"],
   // 12 · Di rumah dan berjemaah
   ["Ajakan","Anak-anak masih bermain saat waktu salat.","Ajak dengan sabar untuk salat bersama.","Bagaimana mengajak tanpa mendesak?"],
   ["Rencana Jumat","Waktu belanja bertabrakan dengan salat Jumat.","Atur keberangkatan agar tepat waktu saat azan.","Berapa lama perjalananmu?"],
   ["Saf","Ada celah dalam saf salat.","Rapatkan dengan tenang dan luruskan saf.","Bagaimana merapat tanpa mendorong?"],
   ["Tenggang rasa","Seseorang lewat dengan canggung.","Bicaralah kepadanya dengan baik.","Kalimat ramah apa yang sesuai?"],
   ["Pekan ini","Jadwal barumu minim jeda.","Bandingkan dengan waktu salat dan sisihkan waktu.","Jeda mana yang bisa kamu sisihkan?"],
   // 13 · Sebelum wudu
   ["Bersuci","Tangan tampak bersih. Mengapa berwudu?","Bedakan kotoran yang terlihat dari hadas.","Apa yang tidak terlihat di tangan?"],
   ["Air","Keran di luar jangkauan.","Letakkan kendi berisi air di dekatmu.","Di mana air aman dan terjangkau?"],
   ["Hemat","Air mengalir sia-sia.","Kecilkan aliran agar tidak boros.","Kapan keran bisa ditutup?"],
   ["Tempat bersih","Tempat salatmu kotor.","Bersihkan dengan teliti.","Bagian mana perlu diperhatikan?"],
   ["Kebiasaan","Kamu sering lupa bersiap.","Periksa wudumu menjelang waktu salat.","Apa pengingat untuk memeriksa?"],
   // 14 · Berlatih dengan cermat
   ["Tangan","Dari mana peragaan dimulai?","Tunjukkan cara membasuh tangan dahulu.","Apa setelah tangan dalam riwayat itu?"],
   ["Lengan","Bajumu menutupi siku.","Gulung lengan baju dan basuh juga siku.","Bagian mana tersembunyi di balik lengan baju?"],
   ["Kepala","Haruskah air dituang ke kepala?","Peragakan mengusap dengan tangan basah.","Apa beda mengusap dan menuang?"],
   ["Kaki","Ada bagian kaki yang masih kering.","Basuh dengan cermat termasuk tumit.","Di mana kamu memeriksa bagian kering?"],
   ["Urutan","Pemula lupa urutannya.","Peragakan perlahan langkah yang diriwayatkan.","Pada langkah mana kamu ragu?"],
   // 15 · Berbakti kepada orang tua
   ["Menyimak","Ayah mengulang cerita yang sama.","Biarkan selesai dan jawab dengan hormat.","Apa yang bisa kamu tanyakan setelah ia selesai?"],
   ["Beda pendapat","Orang tua meminta hal yang tak bisa kamu terima.","Pertahankan batasmu dan bersikap baik.","Bagaimana menolak dengan hormat?"],
   ["Peduli","Ibu sedang kesulitan hari ini.","Tawarkan bantuan dan mohon rahmat Allah bagi orang tuamu.","Tugas apa yang meringankan harinya?"],
   ["Silaturahmi","Kerabat tak pernah menghubungi dahulu.","Mulailah menghubungi jika aman.","Kontak seperti apa yang terasa aman?"],
   ["Telepon singkat","Kamu punya lima menit luang.","Telepon orang tua dan tanyakan kabarnya.","Apa yang bisa ditanyakan dalam lima menit?"],
   // 16 · Hidup serumah
   ["Kasih sayang","Pasanganmu pulang kelelahan.","Tunjukkan kasih sayang dan tanyakan kebutuhannya.","Apa pertanyaan pertamamu?"],
   ["Tugas bersama","Orang yang sama selalu membereskan meja.","Berbagi tugas dan saling membantu.","Siapa mengerjakan tugas yang tak terlihat?"],
   ["Musyawarah","Pindah rumah berdampak pada semua.","Ajak yang terdampak bermusyawarah sebelum memutuskan.","Siapa belum sempat bicara?"],
   ["Ruang","Pasanganmu perlu ketenangan.","Beri ruang dengan penuh pengertian.","Bagaimana memberi ketenangan tanpa terkesan menjauh?"],
   ["Mendengar anak","Anak kesulitan mencari kata.","Hadapkan wajah kepadanya dan tunggu.","Bagaimana menunjukkan bahwa kamu punya waktu?"],
   // 17 · Doa pribadi
   ["Memohon","Kamu merasa terlalu kecil untuk meminta.","Berdoalah langsung kepada Allah. Dia dekat.","Apa yang bisa diminta dengan kata sendiri?"],
   ["Rendah hati","Kamu ingin membuat pendengar terkesan.","Berdoalah dengan rendah hati dan lirih.","Bagaimana bunyi doamu saat sendirian?"],
   ["Terima kasih","Kabar baik yang dinanti tiba.","Pujilah Allah atas nikmat yang diterima.","Nikmat apa yang ingin kamu sebut?"],
   ["Memohon ampun","Kamu menyesali ucapan kasar.","Mohon ampun kepada Tuhanmu dan perbaiki akibatnya.","Apa yang perlu kamu perbaiki dengan orang itu?"],
   ["Menunggu","Berminggu-minggu kamu berdoa meminta kelapangan.","Mintalah pertolongan dengan sabar dan salat.","Apa yang membantu saat menunggu?"],
   // 18 · Mengingat Allah
   ["Pagi","Kamu membuka tirai saat matahari terbit.","Bertasbihlah kepada Allah pada pagi hari.","Kegiatan pagi apa bisa menjadi pengingat?"],
   ["Jalan kaki","Awan menarik perhatian saat berjalan.","Renungkan ciptaan dan ingat Penciptanya.","Apa yang kamu lihat di langit?"],
   ["Selepas salat","Kamu baru selesai salat wajib.","Ingat dalam zikir bahwa Allah tiada sekutu bagi-Nya.","Apa arti “tiada sekutu” di sini?"],
   ["Tegang","Kamu tegang sebelum berbicara.","Berhenti sejenak dan cari ketenangan dalam zikir.","Kapan kamu bisa berhenti sejenak saat berbicara?"],
   ["Malam","Kamu ingin membaca Al-Qur’an sebelum tidur.","Baca ayat penutup Al-Baqarah pada malam hari.","Di mana menemukan dua ayat terakhir?"],
   // 19 · Sehari berpuasa
   ["Mengapa puasa?","Semua berpuasa. Apa alasanmu?","Berpuasalah dengan iman dan mengharap pahala Allah.","Bagaimana jika hanya kamu yang berpuasa?"],
   ["Sahur","Keluarga ragu kapan berhenti makan.","Periksa waktu terbit fajar sadik.","Bagaimana memeriksa awal Subuh setempat?"],
   ["Pagi sibuk","Hari puasamu dimulai dengan banyak agenda.","Pilih satu tindakan yang menumbuhkan takwa kepada Allah.","Saat sibuk mana yang perlu perhatian?"],
   ["Sabar","Rekan menyindir sebelum berbuka.","Tahan amarah dan pertimbangkan untuk memaafkan.","Apa balasan yang tidak menyakiti?"],
   ["Berbagi buka","Ada satu porsi lebih malam ini.","Beri makan orang yang membutuhkan tanpa mengharap terima kasih.","Bagaimana berbagi tanpa meminta balasan?"],
   // 20 · Selain makan dan minum
   ["Ucapan","Istirahat siang berubah menjadi gibah.","Alihkan topik untuk melindungi orang yang tidak hadir.","Bagaimana mengubah topik dengan lembut?"],
   ["Sedekah diam-diam","Kamu ingin membantu tanpa mempermalukan.","Berikan secara pribadi kepada orang yang membutuhkan.","Siapa yang tak perlu tahu pemberianmu?"],
   ["Waktu Al-Qur’an","Undangan memenuhi jadwal Ramadan.","Sisihkan waktu harian untuk Al-Qur’an sebagai petunjuk.","Jadwal membaca apa yang realistis?"],
   ["Malam terakhir","Untuk apa waktu di malam-malam ini?","Luangkan waktu salat malam dengan mengharap Lailatulqadar.","Malam mana kamu sisihkan untuk salat?"],
   ["Setelah Ramadan","Selepas Id kebiasaan membaca memudar.","Pertahankan bagian kecil yang sanggup dijalankan.","Kebiasaan membaca kecil apa yang bertahan setelah Id?"],
   // 21 · Al-Fatihah
   ["Pembukaan","Nama siapa mengawali Al-Fatihah?","Mulailah dengan nama Allah.","Nama apa yang terdengar di awal?"],
   ["Pujian","Kepada siapa pujian di ayat kedua?","Pujilah Allah, Tuhan seluruh alam.","Seberapa luas “seluruh alam”?"],
   ["Kasih","Nama apa yang muncul di ayat ketiga?","Kenali Ar-Rahman dan Ar-Rahim yang menunjukkan kasih sayang.","Dua nama apa juga ada di awal?"],
   ["Pertolongan","Kamu sampai pada ayat ibadah dan pertolongan.","Tujukan keduanya hanya kepada Allah.","Dua tindakan apa yang dihubungkan ayat ini?"],
   ["Petunjuk","Apa yang kita minta dalam perjalanan?","Mohon petunjuk ke jalan yang lurus.","Apa yang kamu minta saat memilih hal sulit?"],
   // 22 · Surah pendek
   ["Al-Ikhlas","Adakah yang menyerupai Allah?","Baca Al-Ikhlas. Tiada yang setara dengan-Nya.","Kata apa yang meniadakan kesetaraan?"],
   ["Al-Falaq","Kamu mencari perlindungan dari dengki.","Berlindunglah kepada Tuhan yang menguasai waktu subuh.","Di mana dengki disebut dalam surah?"],
   ["An-Nas","Kamu mengenali bisikan jahat.","Berlindunglah kepada Tuhan manusia.","Kepada siapa kamu berlindung dari bisikan?"],
   ["Al-Asr","Bagaimana teman memanfaatkan waktu bersama?","Saling menasihati dalam kebenaran dan kesabaran.","Kebiasaan apa yang bisa kamu bantu teman pertahankan dengan sabar?"],
   ["Al-Kausar","Apa tanggapan atas nikmat berlimpah?","Temukan perintah salat dan berkurban untuk Tuhanmu.","Dua tindakan apa disebut ayat kedua?"],
   // 23 · Hidup dengan kesadaran
   ["Apa yang kekal?","Kamu membandingkan harta dengan teman.","Pikirkan amal baik yang nilainya bertahan.","Apa dari hari ini yang tetap bernilai besok?"],
   ["Waktu","Mendadak ada satu jam luang.","Bantu seseorang dan anjurkan kebenaran serta kesabaran.","Siapa bisa memanfaatkan satu jam itu?"],
   ["Amal kecil","Berartikah kebaikan yang kecil sekali?","Berbuat baiklah. Seberat zarah pun diperhitungkan.","Kebaikan kecil apa sering luput dari perhatian?"],
   ["Lisan","Kamu hendak mengirim tanggapan kejam.","Ingat bahwa ucapanmu dicatat.","Ingin membaca jawaban itu lagi kelak?"],
   ["Memperbaiki","Kamu masih menyimpan barang orang lain.","Kembalikan amanah itu.","Bagaimana menyepakati pengembalian?"],
   // 24 · Harapan dan tanggung jawab
   ["Bertemu Allah","Bagaimana bersiap bertemu Tuhanmu?","Beramal saleh dan sembahlah Dia tanpa menyekutukan-Nya.","Amal apa yang bisa dilakukan tanpa mencari pengakuan?"],
   ["Pertanggungjawaban","Kamu memikirkan catatan hidupmu.","Periksa perbuatanmu dengan jujur.","Apa yang jujur kamu catat tentang hari ini?"],
   ["Keadilan","Kesaksian jujur bisa merugikan keluarga.","Tetap adil meski merugikan diri sendiri.","Apakah kamu mengatakan hal serupa tentang orang asing?"],
   ["Harap","Masa lalu terasa menghalangi awal baru.","Tetap berharap pada ampunan Allah.","Langkah perbaikan apa masih terbuka?"],
   ["Jejak baik","Teman ingin menjadi relawan.","Tunjukkan jalan menuju kebaikan yang bisa berlanjut.","Siapa yang bisa kamu hubungkan dengan kegiatan baik?"],
  ]
 },
 ar:{
  ui:{"home":"مساري","all":"كل المسارات","paths":"مسارات التعلم","chapters":"فصلًا","lessons":"درسًا","lesson":"الدرس","start":"ابدأ الدرس","resume":"تابع","repeat":"تدرب مجددًا","nextDay":"ابدأ المراجعة","weekly":"بعد أسبوع","view":"اعرض المهمة","chapter":"الفصل","completed":"مكتمل","more":"اكتشف المزيد","reading":"دروس القراءة","of":"من","choice":"اختر","understand":"افهم","practice":"تدرب","review":"راجع","what":"أي تطبيق أنسب هنا؟","matches":"هذا يناسب المثال.","different":"اختيارك أنسب لهذا المثال الآخر. حاول مجددًا.","source":"اعرض المصدر","meaning":"اقرأ المصدر","application":"تطبيق من نورهب","explain":"شرح المصدر","try":"جرب الآن","solo":"بمفردي","family":"معًا","small":"مهمة قصيرة","talk":"حوار عائلي","privacy":"يحفظ نورهب تقدمك فقط وتبقى إجاباتك خاصة.","commit":"سأتدرب","wait":"خذ وقتك للتدرب","tomorrow":"تتاح المراجعة غدًا.","back":"رجوع","which":"أي موقف يناسب هذا التصرف؟","finish":"أكمل الدرس","done":"اكتمل الدرس","weekDone":"اكتملت المراجعة الأسبوعية","again":"تابع مساري","weeklyQ":"أي تطبيق تعرفت عليه في هذا النص؟","fail":"تعذر تحميل نص المصدر.","qc":"بانتظار مراجعة الأستاذ للمحتوى.","quran":"القرآن","hadith":"حديث","retry":"حاول مجددًا","weekAt":"المراجعة الأسبوعية من"},
  paths:["الإيمان والتوحيد","السنن اليومية","الأخلاق والآداب","الصلاة","الطهارة والوضوء","الوالدان والزواج والأسرة","الدعاء والذكر","رمضان والصيام","فهم القرآن","الآخرة"],
  chapters:["أصول الإيمان","معرفة الله","التوكل في الحياة اليومية","بداية اليوم","على المائدة","ختام اليوم","حسن التعامل","الصدق والأمانة","الصحبة الطيبة","وقت للصلاة","الصلاة بخشوع","في البيت ومع الجماعة","قبل الوضوء","التدرب بإتقان","بر الوالدين","الحياة المشتركة","الدعاء الخاص","ذكر الله","يوم من الصيام","ما وراء الطعام","الفاتحة","قصار السور","حياة بوعي","الرجاء والمسؤولية"],
  insights:[
   "الإيمان يوجه النية والعمل.",
   "يعينك اسم من أسماء الله على فهم طلبك.",
   "التوكل يجمع بين السعي وقبول نتيجة لا تملكها.",
   "قد تذكرك لحظة عادية بالله.",
   "تذكر على المائدة المنعم ومن بجوارك.",
   "وقت مسائي ثابت يتيح الهدوء والتأمل.",
   "قد تطمئن نبرة ردك الأول غيرك.",
   "ما الحق أو الأمانة التي تحفظها هنا؟",
   "حسن الصحبة يبدأ بملاحظة حاجة الآخر.",
   "الاستعداد يحفظ وقت الصلاة وغايتها.",
   "يمكنك رد انتباهك إلى الله كلما شردت.",
   "خططوا بصبر ومراعاة متبادلة.",
   "نظافة المكان والطهارة من الحدث أمران مختلفان.",
   "لاحظ مواضع الغسل والمسح في النص.",
   "يمكن الجمع بين الاحترام وحفظ حدودك.",
   "تبدأ الرعاية بالسؤال عن الحاجة.",
   "توجه إلى الله مباشرة برجاء وتضرع.",
   "اربط الذكر بلحظة مألوفة.",
   "النية والمعاملة تعطيان الصيام معنى.",
   "قد تستمر عادة رمضانية خارج أوقات الطعام.",
   "اقرأ الآية في سياق الثناء والدعاء في السورة.",
   "ابحث عن المعنى المحوري في ألفاظ السورة.",
   "يكشف الاختيار الصغير ما يهمك.",
   "يجتمع الشعور بالمسؤولية مع رجاء المغفرة.",
  ],
  prompts:[
   "اشرح من الذاكرة وتحقق من كلمة في المصدر.",
   "تناوبوا السؤال والشرح وابحثوا عن الدليل في النص.",
   "اختر موعدًا منتظمًا وجرب اليوم.",
   "حددوا من يعرض المثال ومن ينتبه للفرصة التالية.",
   "قل عبارتك الأولى بصوت مسموع وجرب صيغة ألطف.",
   "مثلوا الموقف وتبادلوا الأدوار وناقشوا الكلمات المفيدة.",
   "تدرب ببطء وراجع التفصيل الصعب في النص.",
   "تناوبوا العرض وقدموا ملاحظة لطيفة.",
   "اختر لحظة وصغ كلماتك في نفسك.",
   "اختاروا تذكيرًا مشتركًا ولكم أن تحتفظوا بكلماتكم لأنفسكم.",
   "اقرأ مجددًا واشرح من الذاكرة ثم قارن.",
   "يقرأ أحدكم ويلخص الآخر ثم حددوا الكلمات المناسبة.",
   "من يتأثر باختيارك وماذا تفعل اليوم؟",
   "تخيلوا مثالًا آخر دون أسماء. أي خطوة تفيد؟",
   "ضعها في جدولك. متى تناسب يومًا مزدحمًا؟",
   "قارنوا جدولين واختاروا وقتًا مناسبًا.",
  ],
  lessons:[
   // 01 · أصول الإيمان
   ["ما الإيمان؟","في الطريق زجاج مكسور.","أزله بأمان، فالإيمان يظهر في العمل أيضًا.","من يمكنه المرور بأمان الآن؟"],
   ["الأركان الستة","ذكر أحدهم خمسة أركان للإيمان.","اذكر الستة: الإيمان بالله وملائكته وكتبه ورسله واليوم الآخر والقدر خيره وشره.","بين أي ركنين تخلط؟"],
   ["التوحيد","من يستحق عبادتنا؟","اعبد الله وحده فهو أحد.","ماذا تعني كلمة وحده هنا؟"],
   ["النية","تنتظر ثناء الناس على تبرعك.","راجع نيتك قبل العطاء.","هل تتبرع دون جمهور؟"],
   ["السؤال","سُئلت عن أمر ديني لا تعرفه.","قل لا أعلم واسأل أهل العلم.","من يمكنه التحقق من إجابتك؟"],
   // 02 · معرفة الله
   ["الوهاب","تخشى الزيغ بعد الانتقال إلى مكان جديد.","سل الوهاب الرحمة وثبات القلب.","ما حاجتك إلى جانب البداية الجديدة؟"],
   ["الرحمة","يشعر صديق أنه محروم من رحمة الله.","تأمل كيف وسعت رحمته كل شيء.","أي لفظ يدل على سعة الرحمة؟"],
   ["العليم","تسقط ورقة دون أن يلاحظها أحد.","تذكر أن الله يعلم حتى سقوطها.","لماذا يعد سقوط ورقة مثالًا مؤثرًا؟"],
   ["المغفرة","يمنعك خطأ من الرجوع.","استغفر دون قنوط.","ما الخطوة الأولى الممكنة الآن؟"],
   ["الأسماء الحسنى","تريد أن تسأل الله علمًا.","ادع الله باسم يناسب طلبك مثل العليم.","لماذا يناسب هذا الاسم طلبك؟"],
   // 03 · التوكل في الحياة اليومية
   ["القرار","أعجبتك دورتان بالقدر نفسه.","استشر ثم اعزم وتوكل على الله.","من يرى ما فاتك؟"],
   ["السعي","ترجو وظيفة ولم تقدم طلبًا.","اسع كما تخرج الطيور في الصباح.","ما أول خطوة للتقدم إلى وظيفة اليوم؟"],
   ["خيبة الأمل","حصل غيرك على المقعد.","تقبل ما فات ولا تستغرق في الأسى.","ما الذي بقي ممكنًا بعد الفقد؟"],
   ["الشكر","عاد الماء الساخن أخيرًا.","اذكر هذه النعمة واشكر الله عليها.","أي نعمة مألوفة تلاحظها حين تغيب؟"],
   ["الأمل","تبدو الدراسة شاقة جدًا.","التمس اليسر الذي يصاحب العسر.","ما الذي ييسر دراستك اليوم؟"],
   // 04 · بداية اليوم
   ["الاستيقاظ","رن المنبه فمددت يدك إلى الهاتف.","ابدأ صباحك بتسبيح الله.","ما الذي يمكنك فعله قبل فتح الشاشة؟"],
   ["الهدف","ستتطوع اليوم.","حدد نيتك من المساعدة.","كيف تساعد إن لم يرك أحد؟"],
   ["أول تحية","ألقى أحدهم عليك السلام في الشارع.","رد بمثلها أو بأحسن منها.","كيف تكون التحية أحسن؟"],
   ["الانطلاق","ركبت القطار.","تذكر من سخر لك هذه الرحلة.","ما الذي لا تملكه في السفر؟"],
   ["العودة","الكل مشغول عند وصولك.","سلم على أهل البيت.","كيف تحيي شخصًا مشغولًا؟"],
   // 05 · على المائدة
   ["أول لقمة","رفعت الملعقة بالفعل.","سم الله قبل الأكل.","ما الذي يذكرك قبل البدء؟"],
   ["الطبق المشترك","مددت يدك إلى الطرف البعيد من الطبق.","كل مما يليك.","كيف يفيد ذلك من يقابلك؟"],
   ["الضيف","جاءك ضيف دون موعد.","أفسح له مكانًا واعرض عليه الجلوس.","أين يجلس الضيف دون أن يطلب؟"],
   ["بعد الطعام","انتهيت من وجبتك.","احمد الله على الطعام.","ماذا تقول بعد اللقمة الأخيرة؟"],
   ["بعد الشرب","وضعت الكأس الفارغة.","احمد الله على الشراب أيضًا.","على ماذا تشكر في هذه الرشفة؟"],
   // 06 · ختام اليوم
   ["الخصوصية","وقفت أمام غرفة نوم بعد العشاء.","اطرق الباب وانتظر الإذن.","ماذا لو لم يجب أحد؟"],
   ["آخر تحية","سمعت السلام من الممر.","رد هذه التحية الأخيرة أيضًا.","كيف يعلم الآخر أنك سمعته؟"],
   ["قبل النوم","أي آيات يمكنك قراءتها الليلة؟","اقرأ آخر آيتين من سورة البقرة.","عن أي رقمين للآيتين تبحث؟"],
   ["المراجعة","ماذا تحمل معك إلى الغد؟","راجع عملًا من أعمال اليوم.","أي عمل تود تغييره غدًا؟"],
   ["الاستقامة","تنقطع عادتك في الأيام المزدحمة.","خصص لها وقتًا قصيرًا منتظمًا.","ما الممكن حتى في مساء مزدحم؟"],
   // 07 · حسن التعامل
   ["التصحيح برفق","سكب قريبك الماء أمام الجميع.","طمئنه ونظفا المكان معًا.","ما الكلمات التي تخفف الحرج؟"],
   ["الغضب","اتهمك لاعب بالغش.","توقف لحظة قبل أن ترد بغضب.","كيف تسأل دون اتهام؟"],
   ["مجموعة الأسرة","يسخرون من أخيك الغائب.","دافع عنه وأوقف السخرية.","كيف توقف السخرية دون إهانة؟"],
   ["النصيحة","يعرض صديق عمله بفخر.","اسأله إن كان يريد نصيحة قبل التعليق.","ماذا لو أراد صديقك المشاركة فقط؟"],
   ["معروف صغير","يحمل جارك أغراضًا بكلتا يديه.","اعرض عليه فتح الباب.","كيف تترك مجالًا للرفض؟"],
   // 08 · الصدق والأمانة
   ["التثبت","انتشرت إشاعة عن زميل.","تحقق من الخبر قبل أن تؤذي أحدًا.","ما الذي شهدته وما الذي سمعته فقط؟"],
   ["الوعد","تعارضت دعوة مع وعد بالمساعدة.","أوف بالوعد أو اتفق مبكرًا على تعديل الموعد.","متى يجب إبلاغ الطرف الآخر؟"],
   ["العارية","وجدت كتابًا استعرته.","رده إلى صاحبه.","كيف تعيد الكتاب اليوم؟"],
   ["السر","يسألك الأصدقاء عن حديث خاص.","احفظ ما اؤتمنت عليه.","ماذا تقول دون كشف التفاصيل؟"],
   ["الاعتراف بالخطأ","اتهمت شخصًا بغير حق.","اعترف واستغفر وصحح الاتهام.","من أيضًا يحتاج إلى سماع التصحيح؟"],
   // 09 · الصحبة الطيبة
   ["الجيران","انتقل جيران جدد إلى جوارك.","عرف بنفسك واعرض مساعدة عملية.","ما المساعدة التي يسهل رفضها؟"],
   ["العيادة","يتعافى زميل في بيته.","اسأل عن وقت مناسب لزيارة قصيرة.","ماذا لو أتعبته الزيارة اليوم؟"],
   ["رد السلام","سلم عليك شخص بالكاد تعرفه.","رد ولو كنت مستعجلًا.","كيف ترد وأنت تمشي؟"],
   ["الترحيب","يجلس طالب جديد وحيدًا في الاستراحة.","رحب به كما تحب أن يرحب بك.","أي دعوة تترك له الاختيار؟"],
   ["الصلح","انقطع الكلام بين صديقين.","اسمع الطرفين وساعد على الإصلاح.","كيف تتيح لكل منهما إتمام كلامه؟"],
   // 10 · وقت للصلاة
   ["الغاية","يسألك طفل لماذا تصلي.","اشرح أن الصلاة تعين على ذكر الله.","كيف تشرح الذكر لطفل؟"],
   ["الصلوات الخمس","ماذا تضع في جدول صلاتك؟","حدد الفجر والظهر والعصر والمغرب والعشاء.","أي صلاة توافق أشد أوقاتك انشغالًا؟"],
   ["النداء","سمعت نداء الجمعة وأنت تبيع.","اترك البيع لصلاة الجمعة إن كانت واجبة عليك.","ماذا تجهز قبل النداء؟"],
   ["الاستعداد","ستذهب من العمل مباشرة إلى المسجد.","خذ معك لباسًا مناسبًا.","ماذا تضع في حقيبة العمل؟"],
   ["القبلة","ستصلي في غرفة لا تعرفها.","حدد جهة الكعبة واستقبلها.","كيف تتأكد من الاتجاه هنا؟"],
   // 11 · الصلاة بخشوع
   ["نيتك","يراك الناس وأنت تصلي.","جدد نية العبادة لله.","ما الذي يتغير في غياب الناس؟"],
   ["بداية هادئة","وصلت مضطربًا.","اهدأ قبل الدخول في الصلاة.","كيف تعرف أنك هدأت؟"],
   ["التلاوة","تواصل الحديث أثناء تلاوة القرآن.","توقف عن الكلام وأنصت.","ماذا تقول لتوقف الحوار قليلًا؟"],
   ["الشرود","تذكرت قائمة المشتريات في الصلاة.","أعد انتباهك إلى ذكر الله.","إلى ماذا تعيد انتباهك؟"],
   ["بعد السلام","تريد النهوض فورًا.","اترك وقتًا للذكر.","أي وقت تتركه بعد الصلاة؟"],
   // 12 · في البيت ومع الجماعة
   ["الدعوة","لا يزال الأطفال يلعبون عند وقت الصلاة.","ادعهم بصبر للصلاة معًا.","كيف تدعو دون استعجال؟"],
   ["خطة الجمعة","يتزامن السوق مع الجمعة.","خطط للخروج في وقت تدرك فيه النداء.","كم يستغرق الطريق؟"],
   ["الصف","هناك فرجة في صف الصلاة.","سدها بهدوء وسو الصف.","كيف تنضم دون دفع؟"],
   ["المراعاة","مر أحدهم بجانبك بصعوبة.","خاطبه بكلام طيب.","ما العبارة اللطيفة المناسبة؟"],
   ["الأسبوع","في جدولك الجديد فترات راحة قليلة.","قارنه بمواقيت الصلاة واحجز لها وقتًا.","أي استراحة يمكنك تخصيصها؟"],
   // 13 · قبل الوضوء
   ["الطهارة","يداك نظيفتان، فلماذا الوضوء؟","ميز بين الوسخ الظاهر والطهارة من الحدث.","ما الذي لا تراه على يديك؟"],
   ["الماء","لا تستطيع الوصول إلى الصنبور.","ضع إبريق ماء في متناولك.","أين تضع الماء بأمان في متناولك؟"],
   ["الاقتصاد","يجري الماء دون فائدة.","خفف تدفق الماء لتجنب الإسراف.","متى يمكنك إغلاق الصنبور؟"],
   ["مكان نظيف","في موضع صلاتك أوساخ.","اعتن بتنظيف المكان.","أي جزء من المكان يحتاج عناية؟"],
   ["العادة","كثيرًا ما تنسى الاستعداد.","تأكد من وضوئك مع اقتراب الصلاة.","ما الذي سيذكرك بالتحقق؟"],
   // 14 · التدرب بإتقان
   ["الكفان","من أين تبدأ العرض؟","بين أولًا كيف تغسل الكفين.","ماذا يلي الكفين في الرواية؟"],
   ["الذراعان","يغطي الكمان مرفقيك.","ارفعهما واغسل المرفقين أيضًا.","أي جزء يخفيه الكم؟"],
   ["الرأس","هل يلزم صب الماء على الرأس؟","بين المسح باليدين المبللتين.","كيف يختلف المسح عن الصب؟"],
   ["القدمان","لاحظت موضعًا جافًا في قدمك.","أحسن الغسل بما فيه العقب.","أين تبحث عن مواضع جافة؟"],
   ["الترتيب","نسي المتعلم تسلسل الوضوء.","اعرض الخطوات المروية ببطء.","عند أي خطوة تتردد؟"],
   // 15 · بر الوالدين
   ["الإنصات","يعيد أبوك القصة نفسها.","دعه يتم كلامه ورد باحترام.","ماذا تسأل حين ينتهي؟"],
   ["الخلاف","يريد والداك ما لا تستطيع قبوله.","تمسك بحدودك وعاملهما بإحسان.","كيف تقول لا باحترام؟"],
   ["الرعاية","تمر أمك بيوم صعب.","اعرض المساعدة وادع لوالديك بالرحمة.","أي مهمة تخفف عنها اليوم؟"],
   ["صلة الرحم","قريب لا يبادر بالاتصال.","بادر أنت إن كان ذلك آمنًا.","أي تواصل تشعر معه بالأمان؟"],
   ["مكالمة قصيرة","لديك خمس دقائق فقط.","اتصل بوالديك واسأل عن حالهما.","ماذا تسأل في خمس دقائق؟"],
   // 16 · الحياة المشتركة
   ["المودة","عاد شريك حياتك مرهقًا.","أظهر المودة واسأل عما قد يساعد.","ما أول ما تسأل عنه؟"],
   ["المهام","يرفع شخص واحد المائدة كل مرة.","تقاسموا العمل وتعاونوا.","من يقوم بالعمل الذي لا يراه أحد؟"],
   ["الشورى","سيؤثر الانتقال في الجميع.","شاور من يتأثر قبل القرار.","من لم تتح له فرصة الكلام؟"],
   ["مساحة خاصة","يحتاج شريك حياتك إلى الهدوء.","ارحمه وأفسح له المجال.","كيف تتيح الهدوء دون جفاء؟"],
   ["سماع الأطفال","يجد طفل صعوبة في التعبير.","أقبل عليه وانتظر.","كيف تبين أن هناك وقتًا؟"],
   // 17 · الدعاء الخاص
   ["الطلب","تستصغر شأنك عن الدعاء.","ادع الله مباشرة فهو قريب.","ماذا تسأل بكلماتك؟"],
   ["التضرع","تفكر في إبهار السامعين.","ادع بتضرع وخفية.","كيف تصوغ طلبك في خلوتك؟"],
   ["الثناء","وصلك خبر طيب طال انتظاره.","احمد الله على ما وهبك.","أي نعمة تريد تسميتها؟"],
   ["الاستغفار","ندمت على كلمات قاسية.","استغفر ربك وأصلح الضرر.","ماذا تصلح مع الطرف الآخر؟"],
   ["الانتظار","تدعو بالفرج منذ أسابيع.","استعن بالصبر والصلاة.","ما الذي يعينك وأنت تنتظر؟"],
   // 18 · ذكر الله
   ["الصباح","فتحت الستائر عند الشروق.","سبح الله في الصباح.","أي عمل صباحي يذكرك؟"],
   ["المشي","لفتتك السحب وأنت تمشي.","تفكر في الخلق واذكر الخالق.","ماذا تلاحظ في السماء؟"],
   ["بعد الصلاة","فرغت للتو من صلاة مفروضة.","اذكر أن الله وحده لا شريك له.","ماذا تعني لا شريك له هنا؟"],
   ["التوتر","تتوتر قبل محادثة.","توقف للذكر طلبًا لطمأنينة القلب.","متى يمكنك التوقف قليلًا في الحديث؟"],
   ["الليل","تريد عادة قرآنية قبل النوم.","اتل خواتيم البقرة ليلًا.","أين تجد الآيتين الأخيرتين؟"],
   // 19 · يوم من الصيام
   ["لماذا نصوم؟","يصوم من حولك، فلماذا تصوم؟","صم إيمانًا واحتسابًا.","ماذا لو كنت وحدك الصائم؟"],
   ["السحور","تتساءل الأسرة متى تنتهي من الطعام.","تحقق من وقت الفجر الصادق.","كيف تتحقق من وقت الفجر في بلدك؟"],
   ["صباح مزدحم","بدأ يوم صيامك بمواعيد كثيرة.","اختر عملًا تستحضر فيه تقوى الله.","أي لحظة مزدحمة تحتاج وعيًا؟"],
   ["الصبر","استفزك زميل قبل الإفطار.","اكظم غيظك وفكر في العفو.","بماذا ترد دون أن تجرح؟"],
   ["مشاركة الإفطار","لديك حصة إضافية الليلة.","أطعم محتاجًا دون انتظار شكر.","كيف تشارك دون طلب مقابل؟"],
   // 20 · ما وراء الطعام
   ["الكلام","تحولت الاستراحة إلى غيبة.","غير الموضوع صونًا للغائب.","كيف تغير الموضوع بلطف؟"],
   ["إخفاء الصدقة","تريد المساعدة دون إحراج أحد.","أعط المحتاج في السر.","من لا يحتاج إلى معرفة صدقتك؟"],
   ["وقت القرآن","امتلأ رمضان بالدعوات.","خصص وقتًا يوميًا للاهتداء بالقرآن.","أي موعد قراءة يمكنك الالتزام به؟"],
   ["الليالي الأخيرة","ما الذي يستحق وقتك في هذه الليالي؟","خصص وقتًا للقيام رجاء ليلة القدر.","أي ليلة تخصص فيها وقتًا للصلاة؟"],
   ["بعد رمضان","ضعفت عادتك في القراءة بعد العيد.","حافظ على قدر تستطيع الاستمرار فيه.","أي عادة قراءة صغيرة تلائمك بعد العيد؟"],
   // 21 · الفاتحة
   ["الافتتاح","باسم من تبدأ الفاتحة؟","ابدأ باسم الله.","أي أسماء تسمع في الافتتاح؟"],
   ["الحمد","لمن الحمد في الآية الثانية؟","احمد الله رب العالمين.","ما سعة معنى العالمين؟"],
   ["الرحمة","ما الاسمان في الآية الثالثة؟","تعرف على الرحمن والرحيم ودلالتهما على الرحمة.","أي اسمين وردا أيضًا في الافتتاح؟"],
   ["الاستعانة","وصلت إلى آية العبادة والاستعانة.","أفرد الله بهما.","ما الفعلان المقترنان في الآية؟"],
   ["الهداية","ماذا نسأل في طريقنا؟","اسأل الهداية إلى الصراط المستقيم.","ماذا تسأل عند الاختيار الصعب؟"],
   // 22 · قصار السور
   ["الإخلاص","هل يشبه الله شيء؟","اقرأ الإخلاص، فلا كفء له.","أي ألفاظ تنفي المماثلة؟"],
   ["الفلق","تطلب الحماية من الحسد.","استعذ برب الفلق.","أين ذكر الحسد في السورة؟"],
   ["الناس","تجد وسوسة شر.","استعذ برب الناس.","بمن تستعيذ من الوسوسة؟"],
   ["العصر","كيف يستثمر الأصدقاء الوقت معًا؟","تواصوا بالحق والصبر.","على أي عمل تعين صديقك بصبر ليواصل؟"],
   ["الكوثر","ما الاستجابة المذكورة لعطاء الكوثر؟","حدد الأمر بالصلاة والنحر لربك.","ما الفعلان المذكوران في الآية الثانية؟"],
   // 23 · حياة بوعي
   ["ماذا يبقى؟","تقارن مالك بمال صديقك.","تأمل الأعمال الصالحة الباقية.","ماذا يبقى له قيمة غدًا من يومك؟"],
   ["الوقت","فرغت لك ساعة فجأة.","أعن أحدًا وادع إلى الحق والصبر.","لمن تخصص تلك الساعة؟"],
   ["صغار الأعمال","هل لمعروف صغير قيمة؟","افعل الخير فحتى مثقال ذرة له أثر.","أي معروف صغير يغفل عنه الناس؟"],
   ["القول","سترسل ردًا جارحًا.","تذكر أن أقوالك تسجل.","هل تحب أن تقرأ ردك لاحقًا؟"],
   ["رد الحقوق","احتفظت بشيء يخص غيرك.","أد الأمانة إلى أهلها.","على أي موعد للرد تتفق؟"],
   // 24 · الرجاء والمسؤولية
   ["لقاء الله","كيف تستعد للقاء ربك؟","اعمل صالحًا ولا تشرك بعبادته أحدًا.","أي عمل تفعله دون طلب الثناء؟"],
   ["الحساب","تفكر في كتاب أعمالك.","حاسب نفسك بصدق.","ماذا تكتب بصدق عن يومك؟"],
   ["العدل","قد تضر شهادة الحق بأقربائك.","اعدل ولو على نفسك.","هل تقول الشيء نفسه عن غريب؟"],
   ["الرجاء","تظن أن ماضيك يمنع بداية جديدة.","لا تقنط من مغفرة الله.","ما خطوة الإصلاح التي لا تزال ممكنة؟"],
   ["أثر باق","صديق يريد التطوع.","دله على خير يمكن أن يستمر.","من تستطيع أن تدله على مبادرة خير؟"],
  ]
 },
 ur:{
  ui:{"home":"میرا راستہ","all":"تمام راستے","paths":"علمی راستے","chapters":"ابواب","lessons":"اسباق","lesson":"سبق","start":"شروع کریں","resume":"جاری رکھیں","repeat":"دوبارہ مشق","nextDay":"دہرائیں","weekly":"ایک ہفتے بعد","view":"کام دیکھیں","chapter":"باب","completed":"مکمل","more":"مزید دیکھیں","reading":"مطالعے کے اسباق","of":"از","choice":"چنیں","understand":"سمجھیں","practice":"مشق","review":"دہرائی","what":"یہاں کون سا عمل زیادہ مناسب ہے؟","matches":"یہ مثال کے مطابق ہے۔","different":"آپ کا انتخاب اس دوسری مثال کے لیے بہتر ہے۔ پھر کوشش کریں۔","source":"ماخذ دیکھیں","meaning":"ماخذ پڑھیں","application":"نورہب کی عملی مثال","explain":"ماخذ کی وضاحت","try":"آزمائیں","solo":"اکیلے","family":"مل کر","small":"مختصر کام","talk":"گھریلو گفتگو","privacy":"نورہب صرف پیش رفت محفوظ کرتا ہے۔ جواب نجی رہتے ہیں۔","commit":"میں مشق کروں گا","wait":"مشق کے لیے وقت نکالیں","tomorrow":"دہرائی کل کھلے گی۔","back":"واپس","which":"یہ طریقہ کس صورت حال کے لیے ہے؟","finish":"سبق مکمل کریں","done":"سبق مکمل ہوا","weekDone":"ہفتہ وار دہرائی مکمل ہوئی","again":"آگے بڑھیں","weeklyQ":"اس ماخذ میں کون سا عمل پہچانتے ہیں؟","fail":"ماخذ کا متن دستیاب نہیں۔","qc":"استاد کا جائزہ باقی ہے۔","quran":"قرآن","hadith":"حدیث","retry":"دوبارہ کوشش","weekAt":"ہفتہ وار دہرائی کی تاریخ"},
  paths:["ایمان اور توحید","روزمرہ کی سنتیں","اخلاق اور آداب","نماز","طہارت اور وضو","والدین، نکاح اور خاندان","دعا اور ذکر","رمضان اور روزہ","قرآن کو سمجھنا","آخرت"],
  chapters:["ایمان کی بنیادیں","اللہ کی معرفت","روزمرہ میں توکل","دن کا آغاز","دسترخوان پر","دن کا اختتام","میل جول","سچائی اور امانت","اچھی صحبت","نماز کے لیے وقت","خشوع سے نماز","گھر میں اور جماعت کے ساتھ","وضو سے پہلے","احتیاط سے مشق","والدین کی خدمت","مل کر رہنا","ذاتی دعا","اللہ کی یاد","روزے کا دن","کھانے سے آگے","سورۃ الفاتحہ","مختصر سورتیں","شعور کے ساتھ زندگی","امید اور ذمہ داری"],
  insights:[
   "ایمان نیت اور عمل کو سمت دیتا ہے۔",
   "اللہ کا نام اپنی درخواست سمجھنے میں مدد دیتا ہے۔",
   "توکل میں کوشش اور اختیار سے باہر نتیجہ قبول کرنا شامل ہیں۔",
   "عام لمحہ بھی اللہ یاد دلا سکتا ہے۔",
   "دسترخوان پر دینے والے اور ساتھ بیٹھنے والوں کو یاد رکھیں۔",
   "شام کا مقرر وقت غور کا موقع دیتا ہے۔",
   "پہلے جواب کا لہجہ دوسرے کو سکون دے سکتا ہے۔",
   "یہاں کس حق یا امانت کی حفاظت ہوتی ہے؟",
   "اچھے برتاؤ کی ابتدا دوسرے کی ضرورت دیکھنے سے ہوتی ہے۔",
   "تیاری نماز کے وقت اور مقصد کی حفاظت کرتی ہے۔",
   "توجہ بار بار اللہ کی طرف لا سکتے ہیں۔",
   "صبر اور باہمی لحاظ سے منصوبہ بنائیں۔",
   "جگہ کی صفائی اور حدث سے طہارت الگ باتیں ہیں۔",
   "متن میں دھونے اور مسح کے مقامات دیکھیں۔",
   "احترام کے ساتھ اپنی حد قائم رکھی جا سکتی ہے۔",
   "خیال رکھنے کی ابتدا ضرورت پوچھنے سے ہوتی ہے۔",
   "امید اور عاجزی کے ساتھ براہ راست اللہ سے مانگیں۔",
   "ذکر کو مانوس لمحے سے جوڑیں۔",
   "نیت اور برتاؤ روزے کو معنی دیتے ہیں۔",
   "رمضان کی عادت کھانے کے وقت سے آگے بھی چل سکتی ہے۔",
   "سورت کی حمد اور دعا کے تناظر میں آیت پڑھیں۔",
   "سورت کے الفاظ میں مرکزی خیال تلاش کریں۔",
   "چھوٹا فیصلہ آپ کی ترجیح بتاتا ہے۔",
   "جواب دہی اور مغفرت کی امید ساتھ ہیں۔",
  ],
  prompts:[
   "یاد سے سمجھائیں اور ماخذ میں ایک لفظ جانچیں۔",
   "باری باری سوال اور وضاحت کریں۔ متن میں اشارہ ڈھونڈیں۔",
   "مقرر وقت چنیں اور آج آزمائیں۔",
   "طے کریں کون دکھائے گا اور اگلا موقع کون پہچانے گا۔",
   "پہلا جملہ بلند آواز میں کہیں۔ نرم انداز بھی آزمائیں۔",
   "منظر دہرائیں، کردار بدلیں اور مفید الفاظ پر بات کریں۔",
   "آہستہ مشق کریں اور مشکل نکتہ متن میں جانچیں۔",
   "باری باری دکھائیں اور نرمی سے ایک مشورہ دیں۔",
   "وقت چنیں اور دل میں اپنے الفاظ بنائیں۔",
   "مل کر یاد دہانی چنیں۔ ذاتی الفاظ اپنے تک رکھ سکتے ہیں۔",
   "پھر پڑھیں، یاد سے سمجھائیں اور موازنہ کریں۔",
   "ایک پڑھے، دوسرا خلاصہ بتائے۔ متعلقہ الفاظ دکھائیں۔",
   "کس پر اثر پڑے گا؟ آج کیا کر سکتے ہیں؟",
   "نام لیے بغیر دوسری مثال بنائیں۔ کیا مدد دے گا؟",
   "اپنے دن میں وقت رکھیں۔ مصروف دن میں کب؟",
   "دو جدول دیکھ کر مناسب وقت چنیں۔",
  ],
  lessons:[
   // 01 · ایمان کی بنیادیں
   ["ایمان کیا ہے؟","راستے میں ٹوٹا ہوا شیشہ ہے۔","احتیاط سے ہٹائیں۔ ایمان عمل میں بھی ظاہر ہوتا ہے۔","اب کون حفاظت سے گزر سکتا ہے؟"],
   ["چھ ارکان","کسی نے ایمان کے پانچ ارکان گنوائے۔","چھ بتائیں: اللہ، اس کے فرشتوں، کتابوں، رسولوں، آخرت اور اچھی بری تقدیر پر ایمان۔","کن دو ارکان میں الجھن ہوتی ہے؟"],
   ["توحید","عبادت کا حق کس کا ہے؟","صرف اللہ کی عبادت کریں۔ وہ ایک ہے۔","یہاں صرف سے کیا مراد ہے؟"],
   ["نیت","آپ عطیے پر تعریف چاہتے ہیں۔","دینے سے پہلے نیت جانچیں۔","کیا لوگوں کے بغیر بھی دیں گے؟"],
   ["سوال","ایک دینی سوال کا جواب معلوم نہیں۔","لاعلمی تسلیم کریں اور اہل علم سے پوچھیں۔","جواب کی تصدیق کون کر سکتا ہے؟"],
   // 02 · اللہ کی معرفت
   ["الوہاب","نئی جگہ جا کر بھٹکنے کا ڈر ہے۔","الوہاب سے رحمت اور دل کی ثابت قدمی مانگیں۔","نئی ابتدا کے علاوہ کیا چاہیے؟"],
   ["رحمت","دوست خود کو اللہ کی رحمت سے دور سمجھتا ہے۔","سوچیں کہ اس کی رحمت ہر چیز کو گھیرے ہوئے ہے۔","کون سا لفظ رحمت کی وسعت دکھاتا ہے؟"],
   ["العلیم","ایک پتہ گرا، کسی نے نہیں دیکھا۔","یاد رکھیں کہ اللہ کو اس کا بھی علم ہے۔","چھوٹا پتہ مؤثر مثال کیوں ہے؟"],
   ["مغفرت","ایک غلطی واپسی سے روک رہی ہے۔","مایوس ہوئے بغیر مغفرت مانگیں۔","اب پہلا قدم کیا ہو سکتا ہے؟"],
   ["اللہ کے نام","آپ علم مانگنا چاہتے ہیں۔","اللہ کو مناسب نام سے پکاریں، مثلاً العلیم۔","یہ نام آپ کی درخواست سے کیسے ملتا ہے؟"],
   // 03 · روزمرہ میں توکل
   ["فیصلہ","دو نصاب یکساں پسند ہیں۔","مشورہ کریں، فیصلہ کریں اور اللہ پر بھروسا کریں۔","کون وہ بات دیکھتا ہے جو آپ سے رہ گئی؟"],
   ["کوشش","درخواست دیے بغیر کام کی امید ہے۔","صبح نکلنے والے پرندوں کی طرح کوشش کریں۔","کام کے لیے آج کون سا قدم اٹھا سکتے ہیں؟"],
   ["مایوسی","جگہ کسی اور کو مل گئی۔","نقصان تسلیم کریں مگر غم میں ڈوبے نہ رہیں۔","نقصان کے بعد کیا ممکن ہے؟"],
   ["شکر","گرم پانی پھر آنے لگا۔","اس نعمت کا ذکر کر کے اللہ کا شکر ادا کریں۔","کون سی عام نعمت کی کمی تب محسوس ہوتی ہے جب وہ نہ ہو؟"],
   ["امید","پڑھائی بے حد مشکل لگتی ہے۔","مشکل کے ساتھ موجود آسانی تلاش کریں۔","آج پڑھنے میں کیا آسانی ہے؟"],
   // 04 · دن کا آغاز
   ["بیداری","الارم بجتے ہی ہاتھ فون کی طرف بڑھا۔","صبح کا آغاز اللہ کی تسبیح سے کریں۔","سکرین کھولنے سے پہلے کیا کر سکتے ہیں؟"],
   ["مقصد","آج رضاکارانہ خدمت کرنی ہے۔","طے کریں کہ آپ کیوں مدد کرنا چاہتے ہیں۔","کوئی نہ دیکھے تو کیسے مدد کریں گے؟"],
   ["پہلا سلام","راستے میں کسی نے سلام کیا۔","ویسا ہی یا اس سے بہتر جواب دیں۔","سلام کا بہتر جواب کیسے دیں گے؟"],
   ["روانگی","آپ ریل میں سوار ہوئے۔","اسے یاد کریں جس نے یہ سفر ممکن بنایا۔","سفر میں کیا آپ کے اختیار سے باہر ہے؟"],
   ["واپسی","گھر پہنچے تو سب مصروف ہیں۔","گھر والوں کو سلام کریں۔","مصروف شخص کو کیسے سلام کریں گے؟"],
   // 05 · دسترخوان پر
   ["پہلا لقمہ","چمچ اٹھا لیا ہے۔","کھانے سے پہلے اللہ کا نام لیں۔","شروع کرنے سے پہلے کیا یاد دلائے گا؟"],
   ["ایک تھال","آپ تھال کے دوسرے سرے تک ہاتھ بڑھاتے ہیں۔","اپنے سامنے سے کھائیں۔","سامنے والے کو کیا فائدہ ہوگا؟"],
   ["مہمان","اچانک مہمان آ گیا۔","جگہ بنائیں اور بیٹھنے کو کہیں۔","مہمان مانگے بغیر کہاں بیٹھ سکتا ہے؟"],
   ["کھانے کے بعد","آپ کھانا کھا چکے ہیں۔","کھانے پر اللہ کی حمد کریں۔","آخری لقمے کے بعد کیا کہیں گے؟"],
   ["پینے کے بعد","خالی گلاس رکھ دیا۔","مشروب پر بھی اللہ کا شکر ادا کریں۔","اس گھونٹ میں کس بات کا شکر ہے؟"],
   // 06 · دن کا اختتام
   ["نجی وقت","عشا کے بعد خواب گاہ کے باہر ہیں۔","دستک دیں اور اجازت کا انتظار کریں۔","اگر جواب نہ ملے تو کیا کریں گے؟"],
   ["آخری سلام","راہداری سے سلام سنائی دیا۔","اس آخری سلام کا بھی جواب دیں۔","دوسرے کو کیسے معلوم ہوگا کہ آپ نے سنا؟"],
   ["سونے کا وقت","آج رات کون سی آیات پڑھ سکتے ہیں؟","سورۃ البقرہ کی آخری دو آیات پڑھیں۔","کن دو آیات کے نمبر تلاش کریں گے؟"],
   ["جائزہ","کل کے لیے کیا سیکھا؟","آج کے ایک عمل کا جائزہ لیں۔","کل کون سا عمل بدلیں گے؟"],
   ["استقامت","مصروف دن میں عادت چھوٹ جاتی ہے۔","اس کے لیے تھوڑا وقت باقاعدگی سے رکھیں۔","مصروف شام میں بھی کیا ممکن ہے؟"],
   // 07 · میل جول
   ["نرمی سے اصلاح","آپ کے کزن سے سب کے سامنے پانی گر گیا۔","تسلی دیں اور مل کر صاف کریں۔","کن الفاظ سے شرمندگی کم ہوتی ہے؟"],
   ["غصہ","ایک کھلاڑی نے دھوکے کا الزام لگایا۔","غصے میں جواب دینے سے پہلے رکیں۔","الزام لگائے بغیر کیسے پوچھیں گے؟"],
   ["خاندانی گفتگو","غیر موجود بھائی کا مذاق اڑایا جا رہا ہے۔","اس کا دفاع کریں اور مذاق روکیں۔","کسی کو ذلیل کیے بغیر مذاق کیسے روکیں گے؟"],
   ["مشورہ","دوست خوشی سے اپنا کام دکھاتا ہے۔","رائے دینے سے پہلے پوچھیں کہ کیا مشورہ چاہیے۔","اگر دوست صرف دکھانا چاہتا ہو تو؟"],
   ["چھوٹی نیکی","پڑوسی کے دونوں ہاتھوں میں سامان ہے۔","دروازہ کھولنے کی پیشکش کریں۔","انکار کی گنجائش کیسے رکھیں گے؟"],
   // 08 · سچائی اور امانت
   ["تصدیق","ہم جماعت کے متعلق افواہ پھیلی ہے۔","کسی کو نقصان پہنچانے سے پہلے خبر کی تصدیق کریں۔","کیا خود دیکھا اور کیا صرف سنا؟"],
   ["وعدہ","دعوت اسی وقت ہے جب مدد کا وعدہ ہے۔","وعدہ نبھائیں یا وقت سے پہلے نیا وقت طے کریں۔","دوسرے کو کب تک بتانا ضروری ہے؟"],
   ["ادھار","مانگ کر لی ہوئی کتاب مل گئی۔","مالک کو واپس کریں۔","کتاب آج کیسے واپس جائے گی؟"],
   ["راز","دوست نجی بات چیت کا پوچھتے ہیں۔","سپرد کیا ہوا راز محفوظ رکھیں۔","تفصیل بتائے بغیر کیا کہہ سکتے ہیں؟"],
   ["غلطی ماننا","آپ نے غلط الزام لگایا۔","غلطی مانیں، معافی مانگیں اور الزام کی تردید کریں۔","تصحیح اور کس کو سننی چاہیے؟"],
   // 09 · اچھی صحبت
   ["پڑوسی","نئے پڑوسی آئے ہیں۔","تعارف کرائیں اور عملی مدد پیش کریں۔","کون سی مدد سے انکار آسان ہے؟"],
   ["عیادت","ہم جماعت گھر پر صحت یاب ہو رہا ہے۔","مختصر ملاقات کے لیے مناسب وقت پوچھیں۔","اگر ملاقات آج تھکا دے تو؟"],
   ["جواب سلام","کم واقف شخص نے سلام کیا۔","جلدی میں بھی جواب دیں۔","چلتے ہوئے کیسے جواب دیں گے؟"],
   ["خوش آمدید","وقفے میں نیا طالب علم تنہا ہے۔","جیسا استقبال خود چاہتے ہیں ویسا ہی کریں۔","کون سی دعوت اختیار دیتی ہے؟"],
   ["صلح","دو دوستوں میں بات چیت بند ہے۔","دونوں کو سنیں اور صلح میں مدد کریں۔","دونوں کو بات مکمل کرنے کا موقع کیسے دیں گے؟"],
   // 10 · نماز کے لیے وقت
   ["مقصد نماز","بچہ پوچھتا ہے کہ آپ نماز کیوں پڑھتے ہیں۔","سمجھائیں کہ نماز اللہ کو یاد کرنے میں مدد دیتی ہے۔","بچے کو ذکر کیسے سمجھائیں گے؟"],
   ["پانچ نمازیں","نماز کے جدول میں کیا لکھیں؟","فجر، ظہر، عصر، مغرب اور عشا درج کریں۔","مصروف ترین وقت میں کون سی نماز ہے؟"],
   ["اذان","تجارت کے دوران جمعہ کی اذان ہوئی۔","اگر جمعہ آپ پر فرض ہے تو تجارت روک دیں۔","اذان سے پہلے کیا تیار رکھیں گے؟"],
   ["تیاری","کام سے سیدھے مسجد جانا ہے۔","مناسب لباس ساتھ رکھیں۔","کام کے تھیلے میں کیا رکھیں گے؟"],
   ["سمت","انجان کمرے میں نماز پڑھنی ہے۔","کعبہ کی سمت معلوم کر کے رخ کریں۔","یہاں سمت کیسے جانچیں گے؟"],
   // 11 · خشوع سے نماز
   ["آپ کی نیت","لوگ آپ کو نماز پڑھتے دیکھ رہے ہیں۔","اللہ کی عبادت کی نیت تازہ کریں۔","لوگ نہ ہوں تو کیا بدلتا ہے؟"],
   ["پرسکون آغاز","آپ گھبراہٹ میں پہنچے۔","نماز شروع کرنے سے پہلے سکون حاصل کریں۔","سکون آنے کا کیسے پتہ چلتا ہے؟"],
   ["تلاوت","قرآن کی تلاوت کے دوران آپ بات کر رہے ہیں۔","گفتگو روک کر توجہ سے سنیں۔","بات روکنے کے لیے کیا کہیں گے؟"],
   ["خیال بٹنا","نماز میں خریداری کی فہرست یاد آئی۔","توجہ دوبارہ اللہ کی طرف لائیں۔","توجہ دوبارہ کہاں لائیں گے؟"],
   ["سلام کے بعد","فوراً اٹھنے کا دل ہے۔","ذکر کے لیے وقت رکھیں۔","نماز کے بعد کتنا وقت رکھیں گے؟"],
   // 12 · گھر میں اور جماعت کے ساتھ
   ["دعوت","نماز کے وقت بچے کھیل رہے ہیں۔","صبر سے مل کر نماز پڑھنے کی دعوت دیں۔","جلدی کرائے بغیر کیسے بلائیں گے؟"],
   ["جمعہ کا منصوبہ","بازار کا وقت جمعہ سے ٹکراتا ہے۔","اذان کے لیے وقت پر نکلنے کا منصوبہ بنائیں۔","راستے میں کتنا وقت لگے گا؟"],
   ["صف","نماز کی صف میں خلا ہے۔","سکون سے خلا پر کریں اور صف سیدھی کریں۔","دھکا دیے بغیر کیسے شامل ہوں گے؟"],
   ["لحاظ","کوئی مشکل سے پاس سے گزرا۔","اس سے نرمی سے بات کریں۔","کون سا نرم جملہ مناسب ہے؟"],
   ["ہفتہ","نئے جدول میں وقفے کم ہیں۔","اوقات نماز سے موازنہ کر کے وقت رکھیں۔","کون سا وقفہ رکھ سکتے ہیں؟"],
   // 13 · وضو سے پہلے
   ["طہارت","ہاتھ صاف ہیں تو وضو کیوں؟","ظاہری میل اور شرعی طہارت میں فرق سمجھیں۔","ہاتھوں پر کیا نظر نہیں آتا؟"],
   ["پانی","نل تک ہاتھ نہیں پہنچتا۔","پانی کا جگ پاس رکھیں۔","پانی محفوظ اور قریب کہاں رکھیں گے؟"],
   ["بچت","پانی بے کار بہہ رہا ہے۔","اسراف سے بچنے کے لیے بہاؤ کم کریں۔","نل کب بند کر سکتے ہیں؟"],
   ["صاف جگہ","نماز کی جگہ گندگی ہے۔","اہتمام سے جگہ صاف کریں۔","کس حصے کو توجہ درکار ہے؟"],
   ["معمول","تیاری اکثر بھول جاتے ہیں۔","نماز قریب ہو تو وضو کی حالت دیکھیں۔","جانچ کی یاد کیا دلائے گا؟"],
   // 14 · احتیاط سے مشق
   ["ہاتھ","عملی نمائش کہاں سے شروع ہو؟","پہلے ہاتھ دھو کر دکھائیں۔","روایت میں ہاتھوں کے بعد کیا آتا ہے؟"],
   ["بازو","آستینیں کہنیوں تک ہیں۔","انہیں چڑھائیں اور کہنیاں بھی دھوئیں۔","آستین کے نیچے کون سا حصہ چھپا ہے؟"],
   ["سر","کیا سر پر پانی ڈالنا ضروری ہے؟","گیلے ہاتھوں سے مسح دکھائیں۔","مسح اور پانی ڈالنے میں کیا فرق ہے؟"],
   ["پاؤں","پاؤں پر خشک جگہ نظر آئی۔","ایڑی سمیت اچھی طرح دھوئیں۔","خشک جگہ کہاں دیکھیں گے؟"],
   ["ترتیب","سیکھنے والا ترتیب بھول گیا۔","روایت میں آئے مراحل آہستہ دکھائیں۔","ترتیب میں کہاں جھجک ہوتی ہے؟"],
   // 15 · والدین کی خدمت
   ["سننا","والد پھر وہی قصہ سناتے ہیں۔","بات مکمل کرنے دیں اور احترام سے جواب دیں۔","بات مکمل ہو تو کیا پوچھیں گے؟"],
   ["اختلاف","والدین ایسی بات چاہتے ہیں جو آپ قبول نہیں کر سکتے۔","اپنی حد قائم رکھیں اور اچھا سلوک کریں۔","احترام سے انکار کیسے کریں گے؟"],
   ["خیال","والدہ کا دن مشکل گزر رہا ہے۔","مدد پیش کریں اور والدین کے لیے رحمت مانگیں۔","کون سا کام آج ان کا بوجھ کم کرے گا؟"],
   ["رشتہ داری","ایک رشتہ دار کبھی پہلے فون نہیں کرتا۔","محفوظ ہو تو خود پہل کریں۔","کس طرح کا رابطہ محفوظ محسوس ہوتا ہے؟"],
   ["مختصر رابطہ","پانچ منٹ فارغ ہیں۔","والدین کو فون کر کے حال پوچھیں۔","پانچ منٹ میں کیا پوچھ سکتے ہیں؟"],
   // 16 · مل کر رہنا
   ["محبت","شریک حیات تھکے ہوئے گھر آئے۔","محبت دکھائیں اور پوچھیں کیا مدد چاہیے۔","پہلے کیا پوچھیں گے؟"],
   ["کام بانٹنا","میز ہمیشہ ایک ہی شخص صاف کرتا ہے۔","کام بانٹیں اور ایک دوسرے کا ہاتھ بٹائیں۔","چھپا ہوا کام کون کرتا ہے؟"],
   ["مشاورت","گھر بدلنے سے سب متاثر ہوں گے۔","فیصلے سے پہلے متاثر ہونے والوں سے مشورہ کریں۔","کسے بولنے کا موقع نہیں ملا؟"],
   ["مہلت","شریک حیات کو سکون چاہیے۔","ہمدردی سے تنہائی کا وقت دیں۔","بے رخی کے بغیر سکون کیسے دیں گے؟"],
   ["بچے کو سننا","بچے کو الفاظ نہیں مل رہے۔","اس کی طرف متوجہ ہوں اور انتظار کریں۔","وقت ہونے کا احساس کیسے دلائیں گے؟"],
   // 17 · ذاتی دعا
   ["مانگنا","دعا کے لیے خود کو معمولی سمجھتے ہیں۔","براہ راست اللہ سے مانگیں۔ وہ قریب ہے۔","اپنے الفاظ میں کیا مانگ سکتے ہیں؟"],
   ["عاجزی","سننے والوں کو متاثر کرنا چاہتے ہیں۔","عاجزی سے اور آہستہ دعا کریں۔","تنہائی میں کیسے مانگتے ہیں؟"],
   ["حمد","انتظار کے بعد اچھی خبر ملی۔","ملی ہوئی نعمت پر اللہ کی حمد کریں۔","کون سی نعمت کا نام لینا چاہتے ہیں؟"],
   ["معافی","سخت الفاظ پر پشیمانی ہے۔","رب سے مغفرت مانگیں اور نقصان کی تلافی کریں۔","دوسرے کے ساتھ کیا درست کرنا ہے؟"],
   ["انتظار","کئی ہفتوں سے آسانی کی دعا کر رہے ہیں۔","صبر اور نماز سے مدد لیں۔","انتظار میں کیا مدد دیتا ہے؟"],
   // 18 · اللہ کی یاد
   ["صبح","طلوع آفتاب پر پردے کھولے۔","صبح اللہ کی تسبیح کریں۔","صبح کا کون سا کام یاد دلا سکتا ہے؟"],
   ["چہل قدمی","چلتے ہوئے بادلوں پر نظر پڑی۔","تخلیق پر غور کریں اور خالق کو یاد کریں۔","آسمان میں کیا نظر آتا ہے؟"],
   ["نماز کے بعد","ابھی فرض نماز ختم ہوئی۔","ذکر میں یاد رکھیں کہ اللہ کا کوئی شریک نہیں۔","یہاں شریک نہ ہونے سے کیا مراد ہے؟"],
   ["تناؤ","گفتگو سے پہلے گھبراہٹ ہے۔","رک کر ذکر سے اطمینان حاصل کریں۔","گفتگو میں کب رک سکتے ہیں؟"],
   ["رات","سونے سے پہلے قرآن کا معمول چاہتے ہیں۔","رات کو سورۃ البقرہ کی آخری آیات پڑھیں۔","آخری دو آیات کہاں ملیں گی؟"],
   // 19 · روزے کا دن
   ["روزہ کیوں؟","سب روزہ رکھتے ہیں۔ آپ کیوں رکھتے ہیں؟","ایمان اور اللہ سے اجر کی امید کے ساتھ روزہ رکھیں۔","اگر صرف آپ روزہ رکھتے تو نیت کیا ہوتی؟"],
   ["سحری","گھر والوں کو کھانا روکنے کا وقت معلوم نہیں۔","صبح صادق کا وقت دیکھیں۔","فجر کا مقامی وقت کیسے جانچیں گے؟"],
   ["مصروف صبح","روزے کا آغاز بہت سے کاموں سے ہوا۔","ایسا عمل چنیں جو اللہ کا تقویٰ یاد دلائے۔","کس مصروف لمحے میں شعور درکار ہے؟"],
   ["صبر","افطار سے پہلے ساتھی نے طعنہ دیا۔","غصہ ضبط کریں اور معاف کرنے پر غور کریں۔","تکلیف دیے بغیر کیا جواب دیں گے؟"],
   ["افطار بانٹنا","آج ایک حصے کا کھانا زیادہ ہے۔","شکریے کی توقع کے بغیر کسی ضرورت مند کو کھلائیں۔","بدلے کے بغیر کیسے بانٹیں گے؟"],
   // 20 · کھانے سے آگے
   ["باتیں","وقفے میں غیبت شروع ہو گئی۔","غیر حاضر شخص کی خاطر موضوع بدلیں۔","نرمی سے موضوع کیسے بدلیں گے؟"],
   ["خاموش صدقہ","کسی کو شرمندہ کیے بغیر مدد کرنی ہے۔","ضرورت مند کو چھپ کر دیں۔","کس کو عطیے کا جاننا ضروری نہیں؟"],
   ["قرآن کا وقت","رمضان میں دعوتیں بہت ہیں۔","ہدایت کے لیے روز قرآن کا وقت رکھیں۔","تلاوت کا کون سا وقت ممکن ہے؟"],
   ["آخری راتیں","ان راتوں میں کس کام کو وقت دیں؟","شب قدر کی امید میں قیام کا وقت رکھیں۔","کس رات نماز کے لیے وقت رکھیں گے؟"],
   ["رمضان کے بعد","عید کے بعد تلاوت کم ہو گئی۔","عادت کا اتنا حصہ جاری رکھیں جو آسان ہو۔","عید کے بعد تلاوت کی کون سی چھوٹی عادت رہے گی؟"],
   // 21 · سورۃ الفاتحہ
   ["آغاز","فاتحہ کس کے نام سے شروع ہوتی ہے؟","اللہ کے نام سے شروع کریں۔","آغاز میں کون سے نام سنتے ہیں؟"],
   ["تعریف","دوسری آیت میں حمد کس کی ہے؟","تمام جہانوں کے رب اللہ کی حمد کریں۔","تمام جہانوں میں کیا شامل ہے؟"],
   ["رحمت","تیسری آیت میں کون سے نام ہیں؟","رحمت پر دلالت کرنے والے نام رحمان اور رحیم پہچانیں۔","کون سے دو نام شروع میں بھی ہیں؟"],
   ["مدد","عبادت اور مدد والی آیت آئی۔","دونوں کو صرف اللہ کے لیے خاص کریں۔","آیت میں کون سے دو عمل ساتھ ہیں؟"],
   ["ہدایت","راستے کے لیے کیا مانگتے ہیں؟","سیدھے راستے کی ہدایت مانگیں۔","مشکل فیصلے پر کیا مانگتے ہیں؟"],
   // 22 · مختصر سورتیں
   ["الاخلاص","کیا کوئی اللہ جیسا ہے؟","سورۃ الاخلاص پڑھیں۔ کوئی اس کے برابر نہیں۔","کون سے الفاظ برابری کی نفی کرتے ہیں؟"],
   ["الفلق","حسد سے حفاظت چاہتے ہیں۔","صبح کے رب کی پناہ مانگیں۔","سورت میں حسد کہاں آیا ہے؟"],
   ["الناس","برا وسوسہ محسوس ہوا۔","لوگوں کے رب کی پناہ مانگیں۔","وسوسوں سے کس کی پناہ مانگتے ہیں؟"],
   ["العصر","دوست وقت کا اچھا استعمال کیسے کریں؟","ایک دوسرے کو حق اور صبر کی نصیحت کریں۔","کس کام پر قائم رہنے میں دوست کی صبر سے مدد کر سکتے ہیں؟"],
   ["الکوثر","فراوانی کے جواب میں کیا ذکر ہے؟","اپنے رب کے لیے نماز اور قربانی کا حکم تلاش کریں۔","دوسری آیت میں کون سے دو عمل ہیں؟"],
   // 23 · شعور کے ساتھ زندگی
   ["کیا باقی ہے؟","آپ دوست سے مال کا موازنہ کرتے ہیں۔","سوچیں کون سی نیکیوں کی قدر باقی رہتی ہے۔","آج کی کس چیز کی قدر کل بھی ہوگی؟"],
   ["وقت","اچانک ایک گھنٹہ فارغ ملا۔","کسی کی مدد کریں اور حق و صبر کی نصیحت کریں۔","کسے یہ گھنٹہ دے سکتے ہیں؟"],
   ["چھوٹے کام","کیا معمولی نیکی اہم ہے؟","نیکی کریں۔ ذرہ بھر بھی شمار ہوتا ہے۔","کون سی چھوٹی نیکی نظر سے رہ جاتی ہے؟"],
   ["زبان","سخت جواب بھیجنے والے ہیں۔","یاد رکھیں کہ الفاظ لکھے جاتے ہیں۔","کیا یہ جواب بعد میں پڑھنا چاہیں گے؟"],
   ["تلافی","دوسرے کی چیز اپنے پاس رکھی ہے۔","امانت واپس کریں۔","واپسی کے لیے کیا طے کر سکتے ہیں؟"],
   // 24 · امید اور ذمہ داری
   ["اللہ سے ملاقات","رب سے ملاقات کی تیاری کیسے کریں؟","نیک عمل کریں اور عبادت میں شریک نہ ٹھہرائیں۔","کون سا عمل تعریف کے بغیر کر سکتے ہیں؟"],
   ["حساب","اپنے نامہ اعمال کا خیال آیا۔","دیانت داری سے اپنے اعمال جانچیں۔","آج کے بارے میں سچائی سے کیا لکھیں گے؟"],
   ["انصاف","سچی گواہی خاندان کو نقصان دے سکتی ہے۔","اپنے خلاف بھی انصاف کریں۔","کیا اجنبی کے لیے بھی یہی کہیں گے؟"],
   ["رجا","ماضی نئی ابتدا میں رکاوٹ لگتا ہے۔","اللہ کی مغفرت سے امید رکھیں۔","اصلاح کا کون سا قدم اب بھی ممکن ہے؟"],
   ["دیرپا اثر","دوست رضاکارانہ خدمت چاہتا ہے۔","ایسی نیکی کا راستہ بتائیں جو جاری رہ سکے۔","کسے کسی نیک کام سے جوڑ سکتے ہیں؟"],
  ]
 },
};
// Preserve the original five open-ended Dutch scenarios and their individual feedback.
const pilot=[
{q:'Hoe help je aan tafel?',scene:'Je neefje stoot een glas water om. Hij schrikt en iedereen kijkt naar hem. Wat zeg je als eerste?',
opts:[['“Geeft niks, ik pak een doekje.”','Je laat hem merken dat fouten mogen. Daarna kun je samen opruimen.'],['“Je moet ook beter opletten.”','Je wilt herhaling voorkomen. Op dit moment kan die zin zijn schaamte vergroten.'],['Ik ruim het zonder iets te zeggen op.','Je helpt meteen. Eén rustige zin kan hem ook geruststellen.']],
ref:5796,book:'Muslim',gist:'Vriendelijkheid maakt de manier waarop je iets doet mooier.',bridge:'Je kunt iemand helpen én iets leren. De volgorde en toon maken verschil.',
task:'Begin je volgende correctie met een zin die de ander geruststelt.',together:'Zeg allebei “Kom, we ruimen het op” op twee manieren. Welke toon helpt het meest?',
later:'Een collega maakt een fout in een groepsbericht. Hoe kun je diegene helpen zonder extra schaamte?',review:['Een vriendelijk privébericht sturen.','De fout aanwijzen met iedereen in de kopie.'],key:0,why:'Een rustig privébericht geeft de ander ruimte om zelf te herstellen.'},
{q:'Wat doe je met boosheid?',scene:'Iemand heeft je fiets geleend en met een lege band teruggezet. Je staat op het punt te vertrekken.',
opts:[['Ik stuur meteen een boos bericht.','Je maakt je frustratie duidelijk. Je eerste woorden kunnen het gesprek wel lastiger maken.'],['Ik wacht even en vraag wat er gebeurd is.','Je neemt ruimte voor je gevoel en houdt de deur open voor een oplossing.'],['Ik zeg er nooit meer iets over.','Even wachten helpt. Je mag er later nog steeds rustig op terugkomen.']],
ref:4709,book:'Al-Bukhari',gist:'De Profeet ﷺ adviseerde de man die om raad vroeg om zich niet door boosheid te laten leiden.',bridge:'Boosheid voelen en kiezen hoe je reageert zijn twee verschillende dingen.',
task:'Wacht bij irritatie één ademhaling en stel daarna een rustige vraag.',together:'Bedenk samen een zin waarmee je om een korte pauze kunt vragen.',
later:'Je verliest een spel en wilt iemand de schuld geven. Wat geeft je ruimte om te kiezen?',review:['Meteen bewijzen dat de ander vals speelde.','Even pauzeren en dan samen de regels bekijken.'],key:1,why:'Door te pauzeren kun je je bezwaar bespreken zonder direct te beschuldigen.'},
{q:'Wat schrijf jij terug?',scene:'In de familieapp maakt iemand een grap over je broer. Hij zit zelf niet in de groep. Er verschijnen steeds meer lachende reacties.',
opts:[['Ik lees mee en reageer niet.','Je doet niet mee aan de grap. Met één korte zin kun je ook voor je broer opkomen.'],['“Laten we dit niet over hem zeggen.”','Je komt op voor je broer en houdt je reactie kort. Zo hoeft niemand zelf het doelwit te worden.'],['Ik stuur de afzender een privébericht.','Dat kan een rustig gesprek openen. Bedenk ook wat de groep nodig heeft om de grap te stoppen.']],
ref:5514,book:'At-Tirmidhi en Ahmad',gist:'De overlevering moedigt aan om op te komen voor de eer van iemand die er zelf niet bij is.',bridge:'Je kunt de grap stoppen zonder de afzender te vernederen. Welke woorden passen bij jou?',
task:'Bedenk één zin die je kunt gebruiken als er over een afwezige wordt gelachen.',together:'Speel het gesprek na. Eén van jullie maakt een verzonnen grap, de ander buigt het gesprek om. Wissel daarna van rol.',
later:'Op school of op je werk wordt een gênante foto van een afwezige gedeeld. Wat kan het delen helpen stoppen?',review:['“Laten we de foto weghalen en niet verder sturen.”','De foto doorsturen om te vragen wat er is gebeurd.'],key:0,why:'Met de eerste reactie bescherm je de ander zonder de foto verder te verspreiden.'},
{q:'Is dit het moment?',scene:'Een vriend laat trots iets zien dat hij zelf heeft gemaakt. Jij ziet meteen een paar dingen die beter kunnen.',
opts:[['Ik noem direct alle verbeterpunten.','Je wilt helpen. Vraag eerst of je vriend op dit moment advies zoekt.'],['Ik vraag wat hij graag wil horen.','Een vraag geeft je vriend de keuze tussen samen blij zijn en samen verbeteren.'],['Ik zeg dat het perfect is.','Je wilt hem een goed gevoel geven. Een klein, oprecht compliment werkt ook.']],
ref:5437,book:'Al-Bukhari en Muslim',gist:'De overlevering spoort aan om iets goeds te zeggen of te zwijgen.',bridge:'Soms helpt een eerlijke vraag meer dan ongevraagd advies.',
task:'Vraag vandaag één keer of iemand advies wil of alleen een luisterend oor.',together:'Vertel elkaar iets waar je trots op bent. Vraag eerst waar de ander behoefte aan heeft.',
later:'Een vriend vertelt over een moeilijke toets. Wat is een behulpzaam begin?',review:['“Ik wist al dat je harder moest leren.”','“Wil je erover vertellen of zullen we samen oefenen?”'],key:1,why:'De vraag geeft hem ruimte om zelf te vertellen wat helpt.'},
{q:'Welke hulp past hier?',scene:'Bij de voordeur probeert een buur met volle boodschappentassen de sleutel te vinden.',
opts:[['Ik neem de tassen meteen over.','Je wilt helpen. Door het eerst te vragen geef je de buur ook een keuze.'],['Ik vraag of ik de deur kan openhouden.','Een kleine, concrete vraag maakt het makkelijk om hulp te accepteren of af te slaan.'],['Ik loop door om niet te storen.','Je laat ruimte. Een korte vraag kan ook beleefd zijn.']],
ref:4568,book:'Al-Bukhari en Muslim',gist:'Ook een kleine daad van vriendelijkheid kan een vorm van liefdadigheid zijn.',bridge:'Een eenvoudig gebaar is vaak al mogelijk met de tijd en middelen die je nu hebt.',
task:'Bied vandaag één concrete vorm van hulp aan en laat de ander zelf kiezen.',together:'Kies samen een onopvallend klusje dat iemand thuis zou waarderen.',
later:'Een nieuw gezinslid weet de weg in de buurt nog niet. Hoe kun je iets betekenen?',review:['Vragen of diegene samen een rondje wil lopen.','Een hele dag plannen zonder iets te overleggen.'],key:0,why:'Een aanbod geeft ruimte aan de behoefte van de ander.'}
];

const icons={
arr:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',chev:'M9 5l7 7-7 7',check:'M5 12l5 5L20 6',
sun:'M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42 M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
moon:'M20.9 13A9 9 0 1 1 11 3a7.3 7.3 0 0 0 9.9 10ZM17 3v5m-2.5-2.5h5',
clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
chat:'M5 18a3 3 0 0 1-2-3V7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-7l-6 4ZM7 9h10M7 13h6',
arch:'M3 21h18m-16 0V10c0-4.5 5.2-6 7-8 1.8 2 7 3.5 7 8v11m-10 0v-9q0-2 3-4 3 2 3 4v9',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
heart:'M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-2A5.5 5.5 0 0 1 22 8c0 6-7 10-10 13Z',
drop:'M12 2C10 6 5 10 5 15a7 7 0 1 0 14 0c0-5-5-9-7-13ZM8 14q0 3 3 4',
star:'M12 2l2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7z',
leaf:'M20 3C14 6 4 3 4 13a7 7 0 0 0 7 7c9 0 9-12 9-17ZM3 22l12-12',
lamp:'M12 2v3L6 10l2 9h8l2-9-6-5M6 10h12M6 22h12M12 13v3',
compass:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM15.7 8.3l-2.1 5.3-5.3 2.1 2.1-5.3zM12 1v2m0 18v2M1 12h2m18 0h2',
group:'M15 20v-1a6 6 0 1 0-12 0v1M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0m4-3a4 4 0 0 1 0 7m0 3q5 1 5 6',
person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 8 0 1 1 16 0',
reset:'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',ext:'M13 4h7v7m0-7L10 14m-1-9H4v15h15v-5'
};
const I=(k,cl='')=>`<svg class="${cl}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
const btn=(a,t,c='cta',extra='')=>`<button type="button" class="${c}" data-go="${a}" ${extra}>${t}</button>`;
const arrow=(a,t,c)=>btn(a,t+I('arr'),c);
const css=`*{box-sizing:border-box}
:host{--ink:#33291e;--muted:#6d6251;--bg:#f4ecdde8;--paper:#fffaf0;--tile:#fcf6e9;--line:#ded1bb;--accent:#784722;--gold:var(--nh-card-accent-ink,#ab7640);--deep:var(--nh-action,#205747);--on:var(--nh-on-action,#fffcf2);--low:var(--nh-card-note,#e2ecdf);--hero:#fff1dc;--head:var(--nh-card-soft,#f4e3c9);--ser:Fraunces,Georgia,serif}
:host([dark]){color-scheme:dark;--ink:#fff5e3;--muted:#d6c6b0;--bg:#1e1915;--paper:#30271f;--tile:#392f25;--line:#594838;--accent:#efc187;--gold:var(--nh-card-accent-ink,#cc9f65);--deep:var(--nh-action,#a2d8be);--on:var(--nh-on-action,#17352f);--low:var(--nh-card-note,#294338);--hero:#2c231e;--head:var(--nh-card-soft,#493425)}
:host{display:block;container-type:inline-size;color:var(--ink);font:15px/1.53 Manrope,sans-serif;scroll-margin-block-start:90px}
h1,h2,h3,p{margin:0}
button,a{font:inherit;color:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button{border:none;background:none;cursor:pointer;padding:0;text-align:inherit}button svg,a svg{flex-shrink:0}button:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid var(--gold);outline-offset:3px}
svg{display:block;width:21px;height:21px;flex-shrink:0;vertical-align:middle}
h1,h2{font:400 33px/1.1 var(--ser);letter-spacing:-.03em;text-wrap:balance}
h3{font-weight:700;line-height:1.28;letter-spacing:-.02em}

.top,.row,.link,.soft,.cta,.mark,.tools,.nav,.eyebrow,.pathline,.caption,.flex,.stepnav{display:flex;align-items:center;gap:10px}
.row,.top,.pathline,.stepnav{justify-content:space-between}









.nav button{font-weight:700;font-size:14px;min-height:39px;padding:5px 20px;border-radius:24px}
.nav .sel{background:var(--accent);color:var(--paper)}
.tool{display:grid;place-items:center;height:44px;width:44px;border-radius:50%;border:1px solid var(--line);color:var(--ink);background:var(--paper)}
.pad{padding:21px 24px 25px}
.eyebrow{font-size:11.5px;text-transform:uppercase;font-weight:700;letter-spacing:.125em;color:var(--accent);gap:7px}.eyebrow svg{width:17px;height:17px}
.hero,.scenery{background:var(--hero);isolation:isolate;position:relative;overflow:hidden;border-radius:16px}
.art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:68% 58%;z-index:-2}
.hero:after,.scenery:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,var(--hero) 0%,color-mix(in srgb,var(--hero),transparent 14%) 29%,transparent 68%);z-index:-1}
:host([dark]) .art,:host([dark]) .cover img{filter:brightness(.58) saturate(.78)}
.herotext{padding:33px 4%;width:61%;position:relative}
.herotext h1{font-size:clamp(43px,5.25vw,61px);letter-spacing:-.05em;line-height:1.01;margin:14px 0 12px}
.herotext p{font-size:16px;max-width:350px;line-height:1.55}.hero .flex{margin-top:22px;gap:18px}
.cta,.soft,.link{justify-content:center;text-decoration:none;border-radius:13px;font-weight:700;min-height:46px;padding:11px 18px;font-size:14.5px;text-align:center}
.cta{color:var(--on);background:var(--deep);box-shadow:0 4px 10px #12332915}.soft{border:1px solid var(--line);background:var(--tile)}.link{color:var(--accent);min-height:42px;padding:4px 0;gap:7px;font-size:14px}
.cta svg,.soft svg,.link svg{width:18px;height:18px}.caption{font-size:13px;gap:6px;color:var(--muted);font-weight:600}.caption svg{width:16px;height:16px}
.pathline{margin:23px 4px 17px}.pathline h2,.row h2{font-size:25px}
.track{display:flex;align-items:start;gap:0;position:relative;margin:0 0 20px}.track button{width:20%;display:grid;justify-items:center;gap:9px;min-height:78px;text-align:center;position:relative;color:var(--muted);font-size:13.5px;font-weight:600;line-height:1.34}
.track button span{max-width:140px;padding-inline:4px}.track button:before{content:'';width:100%;height:1px;border-top:2px dashed var(--line);position:absolute;right:50%;top:23px}
.track button:first-child:before{display:none}.track button.linked:before{border-top:2px solid var(--deep)}
.track .dot,.badge{display:grid;place-items:center;height:44px;width:44px;border:1px solid var(--line);color:var(--accent);border-radius:50%;background:var(--tile);position:relative;font:400 18px var(--ser)}
.track .done .dot{background:var(--deep);border-color:var(--deep);color:var(--on)}
.track .active{color:var(--accent);font-weight:700}
.track .active .dot{background:var(--accent);color:var(--paper);border:2px solid var(--paper);outline:1.5px solid var(--gold);box-shadow:0 0 0 6px #b67a2620}
.track .dot svg{height:22px;width:22px}
.shelf{border-top:1px solid var(--line);padding-top:13px;margin-top:8px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:10px}
.cover{height:120px;display:block;position:relative;overflow:hidden;isolation:isolate}
.cover img{width:100%;height:100%;object-fit:cover;object-position:61% 57%;display:block;position:absolute;inset:0;z-index:-2}
.rec{border-radius:14px;overflow:hidden;border:1px solid var(--line);background:var(--tile);flex:1}
.rec .row{padding:14px;line-height:1.38}.rec b{display:block;font-size:16px}
.rec small{color:var(--muted);display:block;font-size:12px;margin-top:4px}
.rec .badge{position:absolute;bottom:10px;left:12px;height:37px;width:37px;background:var(--nh-page-bg,#fffaefd9);color:var(--nh-page-accent,#75421d)}
.rec .badge svg{width:19px;height:19px}.shelf .cover{height:94px}.shelf .grid{margin-top:9px}

.grid.all{grid-template-columns:repeat(2,1fr);gap:17px}.all .cover{height:142px}.all .rec{text-align:start;display:flex;flex-direction:column}.all .rec .row{width:100%;align-items:flex-start}.all .rec b{font:23px var(--ser)}.all .rec small{font-size:14px}.all .cover{width:100%}.cover .number{position:absolute;right:11px;top:11px;background:var(--nh-page-shade,#342915da);color:var(--nh-page-ink,white);border-radius:20px;padding:5px 10px;font-size:12px}
.intro{margin:7px 0 25px}.intro h1{font-size:38px;margin-bottom:8px}.sub{color:var(--muted);line-height:1.5}
.scenery{min-height:196px;display:flex;align-items:center;padding:30px 4%}.scenery h1{font-size:37px;max-width:65%;margin:12px 0}
.scenery:after{background:linear-gradient(90deg,var(--hero) 0%,var(--hero) 31%,transparent 94%)}
.chapter{border:1px solid var(--line);border-radius:14px;margin-top:13px;overflow:hidden}
.chapter summary{display:flex;align-items:center;justify-content:space-between;cursor:pointer;padding:17px 19px;font-weight:700;gap:16px;background:var(--tile)}
.chapter summary::-webkit-details-marker{display:none}.chapter summary span:first-child{flex:1}.chapter[open] summary svg{transform:rotate(90deg)}
.unit{display:flex;align-items:center;gap:13px;padding:12px 18px;width:100%;border-top:1px solid var(--line);min-height:53px}.unit .num{width:27px;height:27px;display:grid;place-items:center;border-radius:50%;background:var(--low);color:var(--deep);font-weight:600;font-size:13px}
.unit .right{margin-inline-start:auto;display:flex;align-items:center;color:var(--accent);gap:5px;font-weight:600;font-size:13px}
.hint{background:var(--low);color:var(--deep);border-radius:13px;padding:15px 19px;display:flex;align-items:flex-start;gap:12px;font-size:14px;line-height:1.5;margin:17px 0 0}
.hint b{display:block;margin-bottom:4px}.crumb{gap:7px;display:flex;align-items:center;color:var(--muted);font-size:13px;font-weight:600}
.stepnav{margin:-6px 0 10px}.stepbar{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-bottom:22px}
.stepbar div{display:grid;gap:6px;color:var(--muted);font-size:13px;font-weight:600}
.stepbar div:before{content:'';height:4px;border-radius:6px;background:var(--line)}
.stepbar .on{color:var(--deep)}.stepbar .on:before{background:var(--deep)}
.stage{display:grid;grid-template-columns:minmax(210px,34%) 1fr;gap:clamp(24px,4vw,47px);align-items:stretch}
.visual{isolation:isolate;position:relative;border-radius:15px;overflow:hidden;min-height:365px;display:flex;align-items:flex-end}.visual .art{object-position:78% 50%}
.visual:after{position:absolute;content:'';inset:0;background:var(--nh-photo-label,linear-gradient(0deg,#211607e6,transparent 51%));z-index:-1}.visual h2{color:var(--nh-page-ink,#fff8e9);font-size:31px;padding:23px}.visual h2 span{display:block;font:600 11px Manrope;letter-spacing:.14em;text-transform:uppercase;margin-bottom:7px}
.body{padding:14px 14px 16px 0;align-self:center;max-width:640px}
.body h1{font-size:clamp(30px,3.2vw,40px);margin:10px 0 14px}
.body p{margin:9px 0 14px;font-size:16px;line-height:1.65}
.body .cta{margin-top:18px}
.choice{padding:12px 15px;display:flex;align-items:center;width:100%;border-radius:12px;margin-top:9px;background:var(--tile);border:1px solid var(--line);gap:12px;font-size:15px;font-weight:600}
.choice>i{font-style:normal;display:grid;place-items:center;min-width:28px;height:28px;color:var(--accent);background:var(--paper);border:1px solid var(--line);border-radius:50%;font-size:12px}
.choice[aria-pressed=true]{color:var(--deep);border-color:var(--deep);background:var(--low)}
.choice[aria-pressed=true] i{background:var(--deep);color:var(--on)}.choice svg{width:17px;height:17px}
.quote{border-inline-start:3px solid var(--gold);padding:4px 0 4px 18px;font:24px/1.4 var(--ser);margin:18px 0}
.source{display:flex;align-items:center;color:var(--accent);font-size:13px;font-weight:700;gap:6px}.source svg{width:15px;height:15px}
.task{background:var(--low);padding:19px;border-radius:14px;color:var(--deep);margin-top:16px}.task p{margin-bottom:0;font:24px/1.36 var(--ser)}
.body .nav{width:max-content;margin:19px 0 0}.body .nav button{display:flex;align-items:center;gap:7px}
.body .nav svg{width:17px;height:17px}.fine{color:var(--muted);font-size:12.5px;margin:12px 0 4px}.return{margin-top:8px}.return .link{min-height:37px}
@media(hover:hover){.choice:hover,.rec:hover,.soft:hover,.tool:hover{border-color:var(--gold)}.nav button:not(.sel):hover,.link:hover{color:var(--deep)}.cta:hover{filter:brightness(1.13)}button.unit:hover{background:var(--low)}}
@container (max-width:850px){.herotext{width:68%}.shelf .grid{gap:10px}.rec b{font-size:14px}.rec .row{padding:11px}.track button{font-size:12px}.stage{grid-template-columns:30% 1fr;gap:24px}.body{padding:8px 0}.herotext p{max-width:300px}.pad{padding:17px}.hero:after{background:linear-gradient(90deg,var(--hero),color-mix(in srgb,var(--hero),transparent 12%) 29%,transparent 78%)}}
@container (max-width:660px){
body{font-size:14px}.tag{font-size:9px}.tool{width:39px;height:39px}.tool svg{width:19px}

.pad{padding:12px}.hero,.scenery{border-radius:13px}.hero .art{height:193px;object-position:66% 56%}.hero:after{background:linear-gradient(180deg,transparent 84px,var(--hero) 190px)}.herotext{width:100%;padding:143px 16px 18px}.herotext h1{font-size:35px;margin:11px 0 8px;line-height:1.06}.herotext h1 br{display:none}.herotext p{font-size:14px}.herotext .eyebrow{font-size:10px;letter-spacing:.09em;border-radius:6px;color:var(--accent);background:var(--paper);width:fit-content;padding:4px 7px}.herotext .eyebrow svg{height:14px;width:14px}.hero .flex{margin-top:13px}.pathline{margin:18px 0 14px;gap:6px}.pathline h2,.row h2{font-size:20px}.caption{font-size:12px;gap:4px}.track button{font-size:11px;gap:8px}.track button span{padding:0 1px;max-width:100%;overflow-wrap:break-word}.track .dot{width:36px;height:36px;font-size:16px}.track button:before{top:18px}.track .dot svg{width:17px;height:17px}.track{margin-bottom:10px}
.shelf{padding-top:7px}.shelf .grid,.grid.all{grid-template-columns:1fr;gap:9px}.shelf .rec{display:flex;align-items:stretch}.shelf .rec .cover{width:30%;height:auto;min-height:78px}.shelf .rec .row{width:70%;padding-inline:13px;text-align:start}.shelf .rec .badge{display:none}.rec b{font-size:16px}.rec small{font-size:12px}.shelf .link{font-size:12px}
.stage{display:block}.visual{min-height:100px;height:105px;border-radius:11px}.visual h2{font-size:22px;padding:13px}.visual h2 span{font-size:10px;margin-bottom:4px}.visual:after{background:var(--nh-photo-label,linear-gradient(90deg,#251706ac,transparent 91%))}.stepbar{margin-bottom:12px}.stepbar div{font-size:11.5px}.stepnav{margin:-7px 0 3px}.stepnav button{font-size:13px}.body{padding:14px 2px 6px}.body h1{font-size:27px;line-height:1.1}.body p{font-size:14.5px;line-height:1.54}
.choice{font-size:13.5px;padding:12px 9px;gap:9px}.body .cta{width:100%;font-size:14px}.body .nav{margin-top:8px}.body .nav button{padding-inline:17px}.task{padding:16px}.task p,.quote{font-size:20px}.hint{padding:12px;font-size:13px;gap:8px;margin-top:12px}.intro h1{font-size:29px}.intro{margin:6px 0 14px}.all .cover{height:115px}.all .rec b{font-size:21px}.scenery{padding:17px;min-height:176px}.scenery h1{font-size:27px;max-width:88%}.chapter summary{padding:14px 12px;gap:10px}.chapter .caption{font-size:11px}.unit{font-size:14px;padding:10px}.unit .right{font-size:11px}.scenery:after{background:linear-gradient(90deg,var(--hero),color-mix(in srgb,var(--hero),transparent 22%) 49%,transparent 100%)}
}
@container (max-width:370px){.nav button{padding-inline:8px}.pad{padding:9px}.herotext h1{font-size:30px}.herotext .eyebrow{font-size:9px}.track button{font-size:10px}.unit{font-size:13px}.caption{font-size:11px}.body .nav button{padding-inline:13px}}
h1:focus{outline:none}.track button .dot{z-index:1}.track button span{width:100%;min-width:0}.track button{grid-template-columns:100%;grid-template-rows:auto 1fr}.track button.active .dot{box-shadow:0 0 0 5px var(--paper),0 0 0 6px #b67a2620}.herotext p{text-wrap:balance}.herotext .caption{color:var(--ink)}.herotext h1{max-width:460px}.hero:after{background:linear-gradient(90deg,var(--hero),color-mix(in srgb,var(--hero),transparent 8%) 28%,transparent 68%)}
@container (max-width:660px){.hero:after{background:linear-gradient(180deg,transparent 84px,var(--hero) 190px)}.track button span{font-size:clamp(10px,2.85vw,12px);letter-spacing:-.02em}.herotext h1{letter-spacing:-.04em}}
@container (max-width:355px){.track button span{font-size:9.5px;letter-spacing:-.04em}}

:host{--ink:var(--nh-text,#382e26);--muted:var(--nh-muted,#6d6251);--tile:var(--nh-soft,#fcf6e9);--paper:var(--nh-card,#fffaf0);--line:var(--nh-line,#ded1bb);--accent:var(--nh-primary-ink,#784722);--ser:Fraunces,Georgia,serif}
:host([dark]){--ink:var(--nh-text,#fff5e3);--muted:var(--nh-muted,#d6c6b0);--tile:var(--nh-soft,#392f25);--paper:var(--nh-card,#30271f);--line:var(--nh-line,#594838);--accent:var(--nh-primary-ink,#efc187)}
.hero,.scenery{--hero:var(--nh-art-bg,#fff1dc);--ink:var(--nh-art-ink,#392b22);--accent:var(--nh-art-accent,#784722);color:var(--ink)}
.art,.cover img{mix-blend-mode:var(--nh-photo-blend,normal);opacity:var(--nh-photo-opacity,1)}
.cover,.visual{background:var(--nh-page-tone,transparent)}
#root>.nav{width:max-content;margin:0 auto 15px 0}
#root>.pad{padding:0}
#root{overflow-wrap:anywhere}
.track button span{hyphens:auto}
.nav{gap:4px;padding:3px;border:1px solid var(--line);background:var(--paper);border-radius:27px}.nav button{min-height:40px}
@container(max-width:350px){.pathline,.shelf .row{flex-wrap:wrap}.nav button{padding-inline:7px}.stepbar div{font-size:10px}}
#root[dir=rtl] :is(.hero,.scenery,.visual):after{transform:scaleX(-1)}
#root[dir=rtl] .track button:before{right:auto;left:50%}
#root[dir=rtl] :is(h1,h2,.eyebrow,.track span,.choice,.nav button,.unit,.caption,.stepbar div){letter-spacing:normal;line-height:1.55}
#root[dir=rtl] :is(.link,.cta,.unit .right,.chapter summary) svg{transform:scaleX(-1)}
.nav,.flex,.stepnav,.pathline{flex-wrap:wrap;max-width:100%}
.nav button,.unit>span,.track button,.stage>*,.body,.task,.choice>*{min-width:0}
.unit .right{white-space:normal;text-align:end;max-width:35%}
.body .quote{font-size:1.06rem;line-height:1.75;white-space:pre-line;max-height:42vh;overflow:auto}
.body .source{display:inline-flex;max-width:100%;flex-wrap:wrap;gap:6px;align-items:center}
.body .reflect{border-block-start:1px solid var(--line);margin-block-start:14px;padding-block-start:12px;font:inherit;font-weight:600;line-height:1.55}
.notes{margin-block:12px;line-height:1.6}.notes summary{cursor:pointer;color:var(--accent)}
.notes p{white-space:pre-line;font-size:1rem}
.study-source{margin-bottom:16px}.study-source .fine{margin:4px 0}
.track button span{overflow-wrap:anywhere}.herotext h1{hyphens:auto}
@container(max-width:480px){.unit .right{font-size:11px}.track button span{font-size:11px}.stage .visual{height:auto}.stepbar div{font-size:11px}}
`;

// Only the selected locale is turned into a course. Stable IDs are independent
// of translated headings, display order, and the separate reading library.
const key=i=>String(1+Math.floor(i/5)).padStart(2,'0')+'-'+(i%5+1);
const chapter=i=>Math.floor(i/5);
const pathOf=i=>paths.findIndex(p=>i<p.end);
const rightToLeft=lang=>lang==='ar'||lang==='ur';
const week=604800000;
const weekReady=(row,today)=>row.step===4 && Date.parse(today)-Date.parse(row.day)>=week;
const sourceInfo=(ref,lang,t)=>ref.startsWith('H')
 ? {label:t.hadith+' · HadeethEnc '+ref.slice(1), url:'https://hadeethenc.com/'+lang+'/browse/hadith/'+ref.slice(1)}
 : {label:t.quran+' · '+ref, url:'https://quran.com/'+ref.split(':')[0]+'/'+ref.split(':')[1].split('-')[0]};

async function readSource(me,lang,ref){
 if(ref.startsWith('H')){
  const id=ref.slice(1);
  const pack=await customElements.get('noorhub-hadith-library').wallEntry(lang,id);
  const entry=pack?.entry;
  if(!entry?.hadith_text?.trim()||String(entry.id)!==id||entry.lang&&entry.lang!==lang)throw Error(ref);
  return {text:entry.hadith_text,notes:entry.explanation,
    credit:[entry.takhrij,entry.grade,'HadeethEnc '+pack.version].filter(Boolean).join(' · ')};
 }
 const Card=await me.verseCard();
 const [s,a,b]=ref.split(/[:-]/).map(Number);
 const verses=await Card.studyVerses(s,a,b||a,lang);
 return {text:verses.map(v=>v.text).join('\n'),credit:verses[0].credit,url:verses[0].url,notes:verses.map(v=>v.notes).filter(Boolean).join('\n')};
}

class KnowledgePractice extends HTMLElement {
 constructor(){
  super();
  this.attachShadow({mode:'open'});
  this.shadowRoot.addEventListener('click',e=>{
   const button=e.target.closest('button[data-go]');
   if(button&&!this.saving)this.go(button.dataset.go);
  });
 }
 connectedCallback(){if(!this.go)this.setup()}
 update(personal,day){
  this.today=day;
  this.progress=personal.knowledge_steps||{};
  this.last=personal.knowledge_last;
  this.read=personal.knowledge_read||[];
  this.refresh?.();
 }
 setup(){
 const me=this, $=sel=>this.shadowRoot.querySelector(sel);
 const lang=Object.hasOwn(catalogue,this.language)?this.language:'nl';
 const data=catalogue[lang],t=data.ui,lessons=data.lessons;
 const pic=(name,cl='art')=>`<img class="${cl}" src="${this.picture(name)}" alt="" loading="lazy">`;
 const title=i=>lessons[i][0],scene=i=>lessons[i][1],act=i=>lessons[i][2];
 const state=i=>me.progress?.[key(i)]||{step:0};
 const done=i=>state(i).step>=4;
 const due=i=>state(i).step===3&&state(i).day<me.today;
 const weekly=i=>weekReady(state(i),me.today);
 const list=(start,length)=>Array.from({length},(_,i)=>start+i);
 const score=(start,len)=>`<bdi>${list(start,len).filter(done).length} / ${len}</bdi> · ${t.completed}`;
 const first=fn=>lessons.findIndex((_,i)=>fn(i));
 const suggested=()=>{
  const ready=first(due);
  if(ready>=0)return ready;
  const last=first(i=>key(i)===me.last);
  if(last>=0&&state(last).step<4)return last;
  const pending=first(i=>[1,2].includes(state(i).step));
  if(pending>=0)return pending;
  if(last<0)return lang==='nl'?30:0;
  const after=list(1,lessons.length).map(n=>(last+n)%lessons.length);
  return after.find(i=>!done(i))??last;
 };
 let screen='home',idx=suggested(),path=pathOf(idx),step=0,choice=-1,answer=-1,family=false,from='home';
 // Change the position per visit, keeping it stable while the user
 // explores the options. Neither order nor choice enters profile storage.
 let position=0;
 const label=i=>weekly(i)?t.weekly:done(i)?t.repeat:due(i)?t.nextDay:state(i).step===3?t.view:state(i).step?t.resume:t.start;
 const rec=i=>{
  const p=paths[i],n=p.end-p.start;
  return btn('path:'+i,`<div class="cover">${pic(p.image,'thumb')}<span class="badge">${I(p.icon)}</span><span class="number">${n} ${t.lessons}</span></div><div class="row"><div><b>${data.paths[i]}</b><small>${score(p.start,n)}</small></div>${I('chev')}</div>`,'rec');
 };
 function home(){
  const start=chapter(idx)*5,n=pathOf(idx),p=paths[n],late=first(weekly),ready=first(due);
  return `<div class="hero">${pic(p.image)}<div class="herotext">
   <div class="eyebrow">${I('compass')}${data.paths[n]}</div>
   <h1>${title(idx)}</h1>
   <p>${state(idx).step===3&&!due(idx)?t.tomorrow:scene(idx)}</p>
   <div class="flex">${arrow('lesson:'+idx,label(idx))}<span class="caption">${score(0,120)}</span></div></div></div>
   ${late<0||idx===late?'':arrow('recall:'+late,t.weekly+' · '+title(late),'link')}
   ${ready<0||idx===ready?'':arrow('lesson:'+ready,t.nextDay+' · '+title(ready),'link')}
   <div class="pathline"><h2>${data.chapters[chapter(idx)]}</h2><span class="caption">${score(start,5)}</span></div>
   <div class="track">${list(start,5).map((i,j)=>btn('lesson:'+i,`<i class="dot">${due(i)||weekly(i)?I('sun'):done(i)?I('check'):i===idx?I('star'):state(i).step===3?I('clock'):j+1}</i><span>${title(i)}</span>`,[i===idx?'active':'',done(i)?'done':'',j&&done(i-1)?'linked':''].join(' '),i===idx?'aria-current="step"':'')).join('')}</div>
   <div class="shelf"><div class="row"><h2>${t.more}</h2>${arrow('all',t.all,'link')}</div>
   <div class="grid">${[1,2,3].map(j=>rec((n+j)%paths.length)).join('')}</div></div>`;
 }
 function all(){return `<div class="intro"><h1>${t.paths} (10)</h1><p class="sub">24 ${t.chapters} · 120 ${t.lessons}</p></div><div class="grid all">${paths.map((_,i)=>rec(i)).join('')}</div>`}
 function outline(){
  const p=paths[path],refs=path===1?['58120','3706']:path===2?['4965','4564','6460']:[];
  return `<div class="stepnav">${btn('all',I('back')+t.all,'link')}<div class="caption">${score(p.start,p.end-p.start)}</div></div>
   <div class="scenery">${pic(p.image)}<div><div class="eyebrow">${I(p.icon)} ${t.paths} · ${path+1}</div><h1>${data.paths[path]}</h1></div></div>
   ${refs.length?arrow('read:'+(path===1?'sunnah':'conduct'),t.reading+' · '+refs.filter(ref=>me.read.includes(ref)).length+' '+t.of+' '+refs.length,'link'):''}
   ${list(p.start/5,(p.end-p.start)/5).map(ch=>`<details class="chapter" ${ch===(pathOf(idx)===path?chapter(idx):p.start/5)?'open':''}><summary><span>${String(ch+1).padStart(2,'0')}. ${data.chapters[ch]}</span><span class="caption">${score(ch*5,5)}</span>${I('chev')}</summary>
    ${list(ch*5,5).map(i=>btn('lesson:'+i,`<span class="num">${done(i)?I('check'):i%5+1}</span><span>${title(i)}</span><span class="right">${label(i)}${I('chev')}</span>`,'unit')).join('')}</details>`).join('')}`;
 }
 function choose(rows,n,name){return rows.map((r,i)=>btn(name+':'+i,`<i>${n===i?I('check'):String.fromCharCode(65+i)}</i><span>${r}</span>`,'choice',`aria-pressed="${i===n}"`)).join('')}
 const hint=(text,label='',icon='leaf')=>`<div class="hint" role="status">${I(icon)}<div>${label?`<b>${label}</b>`:''}${text}</div></div>`;
 const legacy=()=>lang==='nl'&&idx>=30&&idx<35?pilot[idx-30]:null;
 const waiting=()=>step===3&&state(idx).step===3&&!due(idx);
 const task=()=>{
  const parts=legacy()?[family?legacy().together:legacy().task]:
   [act(idx),data.prompts[methods[idx]*2+Number(family)]];
  return parts.map(part=>`<p>${part}</p>`).join('')+`<p class="reflect">${lessons[idx][3]}</p>`;
 };
 // Compare real applications, never invent a religious statement as a foil.
 // Reverse the match on day one. After a week recall it from the source.
 function options(){
  const group=step===4?weekPairs:step===3?reviewPairs:pairs;
  const rows=group[idx].slice();
  rows.splice((position+(step===3?1:step===4?2:0))%3,0,idx);
  return rows;
 }
 function matched(){
  if(legacy()&&step!==4)return step===0?choice>=0:answer>=0;
  return options()[step===0?choice:answer]===idx;
 }
 function challenge(){
  const old=legacy(),start=step===0,review=step===3,n=start?choice:answer;
  let rows=options().map(review?scene:act),question=start?t.what:review?t.which:t.weeklyQ;
  let example=start?scene(idx):review?act(idx):'',feedback='';
  if(old&&start){
   rows=old.opts.map(([text])=>text);question=old.q;example=old.scene;
   if(n>=0)feedback=hint(old.opts[n][1]);
  }else if(old&&review){
   rows=old.review;example=old.later;question='Wat kies je nu?';
   if(n>=0)feedback=hint(old.why,n===old.key?t.matches:'Kijk nog eens naar het verschil.');
  }else if(n>=0){
   const other=options()[n];
   feedback=matched()?hint((review?scene(idx):act(idx))+'<br>'+data.insights[chapter(idx)],t.matches,'check'):
    hint((review?act(other):scene(other))+'<br>'+title(other),t.different,'chat');
  }
  return `<h1>${question}</h1>${step===4?source():`<p>${example}</p>`}
   ${choose(rows,n,start?'choice':'answer')}
   <div class="reply">${feedback}${matched()?arrow(start?'next':'finish',start?t.source:t.finish):''}</div>`;
 }
 function source(){
  const {url,label}=sourceInfo(refs[idx],lang,t);
  return `<div class="study-source"><a class="source" href="${url}" target="_blank" rel="noopener noreferrer"><bdi>${label.slice(0,label.lastIndexOf(' '))} <bdi dir="ltr">${label.split(' ').at(-1)}</bdi></bdi>${I('ext')}</a>
   <div class="extract" aria-live="polite" aria-busy="true">…</div></div>`;
 }
 async function populate(){
  const box=$('.extract');
  if(!box)return;
  box.setAttribute('aria-busy','true');
  // Do not invite guesses during source recall while the text is unavailable.
  const answers=step===4?[...me.shadowRoot.querySelectorAll('.choice')]:[];
  for(const button of answers)button.disabled=true;
  try{
   const item=await readSource(me,lang,refs[idx]);
   if(!box.isConnected)return;
   box.innerHTML=`<div class="quote" tabindex="0"></div><div class="fine"></div>${item.notes?`<details class="notes"><summary>${t.explain}</summary><p></p></details>`:''}`;
   if(item.url)box.previousElementSibling.href=item.url;
   box.firstElementChild.textContent=item.text;
   box.querySelector('.fine').textContent=item.credit;
   if(item.notes)box.querySelector('p').textContent=item.notes;
   for(const button of answers)button.disabled=false;
  }catch{
   box.innerHTML=t.fail+' '+btn('retry',t.retry,'link');
  }finally{box.setAttribute('aria-busy','false')}
 }
 function content(){
  const old=legacy();
  if(step===0||step===4||step===3&&!waiting())return challenge();
  if(step===1)return `<div class="eyebrow">${I('book')}${t.understand}</div><h1>${t.meaning}</h1>
   ${source()}${hint(act(idx),t.application)}<p>${old?old.bridge:data.insights[chapter(idx)]}</p>
   ${old&&choice>=0?hint(old.opts[choice][0],'Jouw reactie','chat'):''}${arrow('next',t.try)}`;
  if(waiting())return `<div class="eyebrow">${I('clock')}${t.tomorrow}</div><h1>${t.wait}</h1>${task()}${arrow('continue',t.again)}`;
  if(step===2)return `<h1>${t.try}</h1>
   <div class="nav" role="group" aria-label="${t.practice}">${[t.solo,t.family].map((s,i)=>btn('mode:'+i,I(i?'group':'person')+s,Boolean(i)===family?'sel':'',`aria-pressed="${Boolean(i)===family}"`)).join('')}</div>
   <div class="task"><b>${family?t.talk:t.small}</b>${task()}</div>
   <div class="fine">${t.privacy}</div>${arrow('next',t.commit)}<div class="fine">${t.tomorrow}</div>`;
  const date=new Date(Date.parse(state(idx).day)+week);
  return `<div class="eyebrow">${I('check')}${title(idx)}</div><h1>${step===6?t.weekDone:t.done}</h1><p>${score(0,120)}</p>
   ${hint(act(idx),t.application)}
   ${state(idx).step===4?(weekly(idx)?arrow('recall:'+idx,t.weekly,'link'):`<p>${t.weekAt} ${date.toLocaleDateString(lang,{timeZone:'UTC'})}</p>`):''}
   ${arrow('continue',t.again)}<div class="fine">${t.privacy}</div>`;
 }
 function lesson(){
  const ch=chapter(idx),labels=step===4||step===6?[t.weekly]:[t.choice,t.understand,t.practice,t.review];
  return `<div class="stepnav">${btn('prev',I('back')+t.back,'link')}<div class="crumb">${t.chapter} ${ch+1} · ${t.lesson} ${idx%5+1}/5</div></div>
   <div class="stepbar" style="grid-template-columns:repeat(${labels.length},minmax(0,1fr))">${labels.map((s,i)=>`<div class="${i<=step?'on':''}" ${step===i?'aria-current="step"':''}>${s}</div>`).join('')}</div>
   <div class="stage"><div class="visual">${pic(paths[pathOf(idx)].image)}<h2><span>${data.chapters[ch]}</span>${step===4?t.weekly:step===3&&!waiting()?t.review:title(idx)}</h2></div><div class="body">${content()}</div></div>`;
 }
 function render(focus=true){
  const active=screen==='home'||screen==='lesson';
  $('#root').innerHTML=`<div class="nav" role="navigation" aria-label="${t.paths}">${[t.home,t.all].map((s,i)=>btn(i?'all':'home',s,active===!i?'sel':'',active===!i?'aria-current="page"':'')).join('')}</div>
   <div class="pad">${screen==='home'?home():screen==='all'?all():screen==='path'?outline():lesson()}</div>
   <div class="fine">${t.qc}</div>`;
  me.loaded=populate();
  if(focus){
   const h=$('h1');
   if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
   if(me.getBoundingClientRect().top<0)me.scrollIntoView({block:'start'});
  }
 }
 function openLesson(n,recall=false){
  idx=n;screen='lesson';choice=-1;answer=-1;family=false;position=Math.floor(Math.random()*3);
  step=(recall||weekly(idx))?4:done(idx)?0:state(idx).step;
 }
 this.go=async code=>{
  const [a,b]=code.split(':'),k=+b;
  if(a==='read'){me.openReader(b);return}
  if(a==='retry'){me.loaded=populate();return}
  if(a==='home'||a==='all'){screen=a;if(a==='home')idx=suggested()}
  if(a==='path'){screen='path';path=k}
  if(a==='lesson'||a==='recall'){if(screen!=='lesson')from=screen;openLesson(k,a==='recall')}
  if(a==='choice')choice=k;
  if(a==='answer'){
   if(step===4&&!$('.extract .quote'))return;
   answer=k;
  }
  if(a==='mode')family=!!k;
  if(a==='prev'){
   if(step===0||step>=4||step===3&&due(idx)){screen=from;if(step>=5&&from==='home')idx=suggested()}
   else step--;
  }
  if(a==='next'||a==='finish'){
   if(waiting()||([0,3,4].includes(step)&&!matched())||step>4)return;
   if(step+1>state(idx).step){
    this.saving=true;
    try{
     if(!await me.save({id:key(idx),step:step+1})||!me.isConnected)return;
    }finally{this.saving=false}
   }
   step=step===3?5:step===4?6:step+1;
  }
  if(a==='continue'){
   const next=list(1,119).map(n=>(idx+n)%120).find(i=>due(i)||weekly(i)||state(i).step<3);
   if(next===undefined){screen='home';idx=suggested()}else{from='home';openLesson(next)}
  }
  if(['choice','mode','answer'].includes(a)){
   const box=$('.study-source');
   $('.body').innerHTML=content();
   if(box&&$('.study-source'))$('.study-source').replaceWith(box);
   $('[data-go="'+code+'"]').focus({preventScroll:true});
   const reply=$('.reply');if(reply&&reply.getBoundingClientRect().bottom>innerHeight)reply.scrollIntoView({block:'end'});
   return;
  }
  render();
 };
 this.shadowRoot.innerHTML=`<style>${css}</style><div id="root" lang="${lang}" dir="${rightToLeft(lang)?'rtl':'ltr'}"></div>`;
 let lastDay=this.today,marks=JSON.stringify(this.progress),readMarks=String(this.read);
 this.refresh=()=>{
  const changed=lastDay!==me.today||marks!==JSON.stringify(me.progress)||readMarks!==String(me.read);
  lastDay=me.today;marks=JSON.stringify(me.progress);readMarks=String(me.read);
  if(!changed||me.saving)return;
  if(screen==='home')idx=suggested();
  if(screen==='lesson'&&state(idx).step>step)openLesson(idx);
  render(false);
 };
 render(false);
 }
}
if(!customElements.get('noorhub-knowledge-practice'))customElements.define('noorhub-knowledge-practice',KnowledgePractice);
})();
