// The Dutch practice pilot keeps answers only in the current element.
(()=>{
const plans=[
['Geloof en Tawhied','Verwoord wat vertrouwen op Allah voor jou betekent.','star','ramadan-night',[
['De basis van geloof','Wat betekent imaan?','De zes geloofspijlers','Wat is Tawhied?','Geloof en intentie','Een vraag over geloof'],
['Allah leren kennen','De Schenker','De Barmhartige','De Alwetende','De Vergevende','Namen in een dua'],
['Vertrouwen in je dag','Een lastige keuze','Inzet en vertrouwen','Als iets anders loopt','Dankbaarheid in het kleine','Een moment van hoop']]],
['Dagelijkse Sunnah','Kies een gewoonte en oefen die op een vast moment.','sun','hijaz-day',[
['Een dag beginnen','Ontwaken','Je dag bewust beginnen','De eerste begroeting','Onderweg naar buiten','Bij thuiskomst'],
['Aan tafel','Voor de eerste hap','Samen van één schaal','Ruimte maken voor een gast','Waardering voor het eten','Na de maaltijd'],
['Je dag afsluiten','Rust in huis','De laatste begroeting','Voor het slapengaan','Even terugkijken','Eén gewoonte vasthouden']]],
['Karakter en omgangsvormen','Oefen een reactie die je ook echt zou gebruiken.','chat','gate',[
['Omgaan met elkaar','Een zachte correctie','Als je boos bent','Een grap in de familieapp','Zeggen of zwijgen?','Een klein gebaar'],
['Eerlijk en betrouwbaar','Als je twijfelt','Een belofte nakomen','Geleende spullen','Een geheim bewaren','Je fout erkennen'],
['Goed gezelschap','Je buren leren kennen','Een zieke bezoeken','De groet beantwoorden','Iemand erbij betrekken','Een ruzie bijleggen']]],
['Het gebed','Maak ruimte voor het gebed in een gewone dag.','arch','madinah-day',[
['Ruimte voor salah','De betekenis van het gebed','De vijf momenten','De oproep herkennen','Voorbereid vertrekken','Een plek voor gebed'],
['Met aandacht','Je intentie','Rust bij de start','Luisteren naar de recitatie','Wanneer je afdwaalt','Na de salaam'],
['Thuis en samen','Een uitnodiging thuis','Op tijd in de moskee','Rust in de rij','Rekening houden met anderen','Je week voorbereiden']]],
['Reinheid en woedoe','Leg uit hoe je je rustig kunt voorbereiden.','drop','makkah-day',[
['Voor de woedoe','Waarom reinheid?','Water binnen bereik','Zuinig omgaan met water','Een schone plek','Een vaste routine'],
['Bewust oefenen','Handen en gezicht','Armen wassen','Het hoofd bestrijken','Aandacht voor de voeten','Samen de volgorde oefenen']]],
['Ouders, huwelijk en gezin','Bespreek thuis een behoefte en maak één afspraak.','heart','madinah-night',[
['Aandacht voor ouders','Luisteren zonder haast','Een verschil van mening','Hulp aanbieden','Familiebanden onderhouden','Even bellen'],
['Samen een thuis','Zorg voor je gezin','Taken verdelen','Een besluit overleggen','Ruimte voor elkaar','Een kind laten uitpraten']]],
['Dua en dhikr','Kies woorden die passen bij het moment.','moon','ramadan-night',[
['Persoonlijke dua','Waarom vragen?','Met aandacht beginnen','Woorden van dank','Vergeving vragen','Geduld met een antwoord'],
['Gedenken in je dag','Na het ontwaken','Tijdens een wandeling','Na het gebed','Bij spanning','Voor het slapen']]],
['Ramadan en vasten','Bereid je voor op lastige momenten van de vastendag.','lamp','ramadan-day',[
['Een vastendag','Je bedoeling','Samen voor suhoor','Een drukke ochtend','Geduld in de middag','De iftar delen'],
['Voorbij de maaltijd','Woorden tijdens het vasten','Geven in stilte','Tijd voor de Koran','De laatste nachten','Na Ramadan']]],
['De Koran begrijpen','Koppel één inzicht uit een korte soerah aan je dag.','book','makkah-night',[
['Al-Fatihah','De opening','Lof en dank','Barmhartigheid','Hulp vragen','Een gebed om leiding'],
['Korte soera’s','Al-Ikhlas','Al-Falaq','An-Nas','Al-Asr','Al-Kawthar']]],
['Het hiernamaals','Denk na over wat je vandaag wilt meegeven.','leaf','hijaz-night',[
['Leven met besef','Wat is blijvend?','Je tijd besteden','Kleine goede daden','Zorg voor je woorden','Iets goedmaken'],
['Hoop en verantwoordelijkheid','De ontmoeting met Allah','Rekenschap','Recht doen aan anderen','Hoop op vergeving','Een blijvend spoor']]]
];
const lessons=[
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
const heading=i=>plans[2][4][0][i+1];
const count=i=>plans[i][4].length*5;
const describe=i=>`${plans[i][4].length} hoofdstukken · ${count(i)} lessen`;
const teaser=['Hoe verbeter je iemand zonder diegene te beschamen?','Hoe reageer je als iemand over je grens gaat?','Je broer leest niet mee. De groep lacht. Wat doe jij?','Je ziet wat beter kan. Wil de ander dat ook horen?','Wanneer is een kleine moeite precies genoeg?'];
const labels=['Mildheid','Boosheid','Familieapp','Woorden','Een gebaar'];
const stats=['Kiezen','Begrijpen','Oefenen','Terugblik'];
const total=()=>plans.reduce((a,b)=>a+5*b[4].length,0);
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
`;
class KnowledgePractice extends HTMLElement {
 constructor(){
  super();
  this.attachShadow({mode:'open'});
  this.shadowRoot.addEventListener('click',e=>{
   const button=e.target.closest('button[data-go]');
   if(button&&!this.saving)this.go(button.dataset.go);
  });
 }
 connectedCallback(){
  if(!this.go)this.setup();
 }
 update(personal,day){
  this.today=day;
  this.progress=personal.knowledge_steps||{};
  this.last=personal.knowledge_last;
  this.read=personal.knowledge_read||[];
  this.refresh?.();
 }
 setup(){
 const me=this, $=sel=>this.shadowRoot.querySelector(sel);
 const pic=(name,cl='art')=>`<img class="${cl}" src="${this.picture(name)}" alt="" loading="lazy">`;
function rec(i,full=false){
 let p=plans[i];
 return btn('path:'+i,`<div class="cover">${pic(p[3],'thumb')}<span class="badge">${I(p[2])}</span>${full?`<span class="number">${count(i)} lessen</span>`:''}</div><div class="row"><div><b>${p[0]}</b><small>${full?p[1]:describe(i)}</small></div>${I('chev')}</div>`,'rec')
}
 const key=i=>'07-'+(i+1), state=i=>me.progress[key(i)]||{step:0};
 const done={has:i=>state(i).step===4,get size(){return lessons.filter((_,i)=>this.has(i)).length}};
 const due=i=>state(i).step===3&&state(i).day<me.today;
 const reviewDue=i=>done.has(i)&&Date.parse(me.today)-Date.parse(state(i).day)>=7*86400000;
 const suggested=()=>{
  const n=lessons.findIndex((_,i)=>due(i));
  if(n>=0)return n;
  const last=lessons.findIndex((_,i)=>me.last===key(i));
  return last>=0&&state(last).step<4?last:Math.max(0,lessons.findIndex((_,i)=>!done.has(i)));
 };
 let screen='home',path=2,idx=suggested(),step=0,choice=-1,answer=-1,family=false,from='home';
 function home(){
  const cur=state(idx),waiting=cur.step===3&&!due(idx),finished=done.size===5;
  const late=lessons.findIndex((_,i)=>reviewDue(i));
  return `<div class="hero">${pic('gate')}<div class="herotext">
   <div class="eyebrow">${I('compass')}Karakter en omgangsvormen</div>
   <h1>${finished?'Hoofdstuk afgerond':heading(idx)}</h1>
   <p>${finished?'Welke van de vijf reacties wil je blijven gebruiken?':waiting?'Je oefening staat klaar. Vanaf morgen kun je terugblikken.':teaser[idx]}</p>
   <div class="flex">${arrow('lesson:'+idx,done.has(idx)?'Opnieuw oefenen':due(idx)?'Naar terugblik':waiting?'Bekijk opdracht':cur.step?'Ga verder':'Start les '+(idx+1))}
    <span class="caption">${I('clock')} 3 min</span></div></div></div>
   ${late<0?'':arrow('recall:'+late,'Na een week · '+heading(late),'link')}
   <div class="pathline"><h2>Omgaan met elkaar</h2><span class="caption">${done.size} van 5 afgerond</span></div>
   <div class="track">${lessons.map((l,i)=>btn('lesson:'+i,`<i class="dot">${done.has(i)?I('check'):due(i)?I('sun'):i===idx?I('star'):state(i).step===3?I('clock'):i+1}</i><span>${labels[i]}</span>`,[i===idx?'active':'',done.has(i)?'done':'',i&&done.has(i-1)?'linked':''].join(' '),`aria-label="Les ${i+1} · ${heading(i)}${done.has(i)?' · afgerond':due(i)?' · terugblik beschikbaar':''}" ${i===idx?'aria-current="step"':''}`)).join('')}</div>
   <div class="shelf"><div class="row"><h2>Ontdek meer</h2>${arrow('all','Alle 10 paden','link')}</div>
   <div class="grid">${[1,3,6].map(i=>rec(i)).join('')}</div></div>`
 }
 function all(){return `<div class="intro"><h1>Alle kennispaden</h1><p class="sub">10 paden · 24 hoofdstukken · 120 lesonderwerpen</p>
  ${hint('Begin met de vijf oefeningen in hoofdstuk 07. In de andere hoofdstukken zie je welke onderwerpen volgen.','Omgaan met elkaar','compass')}
  ${arrow('path:2','Open hoofdstuk 07','link')}</div><div class="grid all">${plans.map((_,i)=>rec(i,true)).join('')}</div>`}
 function outline(){
  const p=plans[path],refs=path===1?['58120','3706']:path===2?['4965','4564','6460']:[];
  return `<div class="stepnav">${btn('all',I('back')+'Alle paden','link')}<div class="caption">${describe(path)}</div></div>
   <div class="scenery">${pic(p[3])}<div><div class="eyebrow">${I(p[2])} Kennispad ${path+1}</div><h1>${p[0]}</h1></div></div><p style="margin:18px 0">${p[1]}</p>
   ${refs.length?arrow('read:'+(path===1?'sunnah':'conduct'),'Leeslessen · '+refs.filter(ref=>me.read.includes(ref)).length+' van '+refs.length+' gelezen','link'):''}
   ${p[4].map(([ch,...rows],j)=>{const play=path===2&&j===0;
    return `<details class="chapter" ${j===0?'open':''}><summary><span>${String(plans.slice(0,path).reduce((a,p)=>a+p[4].length,j+1)).padStart(2,'0')}. ${ch}</span><span class="caption">${play?done.size+' van 5':'In voorbereiding'}</span>${I('chev')}</summary>
    ${rows.map((r,k)=>{
     const t=`<span class="num">${play&&done.has(k)?I('check'):k+1}</span><span>${r}</span>`;
     return play?btn('lesson:'+k,t+`<span class="right">${done.has(k)?'Herhaal':due(k)?'Terugblik':'Open'}${I('chev')}</span>`,'unit'):`<div class="unit">${t}</div>`}).join('')}</details>`}).join('')}`
 }
function choose(rows,n,name){return rows.map((r,i)=>btn(name+':'+i,`<i>${n===i?I('check'):String.fromCharCode(65+i)}</i><span>${r}</span>`,'choice',`aria-pressed="${i===n}"`)).join('')}
const hint=(t,label='',icon='leaf')=>`<div class="hint" role="status">${I(icon)}<div>${label?`<b>${label}</b>`:''}${t}</div></div>`;
function content(){
 const l=lessons[idx];
 if(step===0)return `<div class="eyebrow">Een herkenbaar moment</div><h1>${l.q}</h1><p>${l.scene}</p>
 ${choose(l.opts.map(([t])=>t),choice,'choice')}
 <div class="reply">${choice<0?'<div class="fine">Kies wat je zelf zou doen. Je kunt je keuze aanpassen.</div>':hint(l.opts[choice][1])+arrow('next','Bekijk de bron')}</div>`;
 if(step===1)return `<div class="eyebrow">${I('book')}In eigen woorden</div><h1>Wat leert de hadith?</h1>
 <div class="quote">${l.gist}</div><a class="source" href="https://hadeethenc.com/nl/browse/hadith/${l.ref}" target="_blank" rel="noopener noreferrer">HadeethEnc ${l.ref} · ${l.book} ${I('ext')}</a>
 <div class="fine">Korte samenvatting. De link opent de volledige bron.</div>
 <p>${l.bridge}</p>
 ${choice>=0?hint(l.opts[choice][0],'Jouw reactie','chat'):''}
 ${arrow('next','Probeer het uit')}`;
 if(step===2)return `<div class="eyebrow">Vandaag</div><h1>${family?'Oefen het samen':'Maak het concreet'}</h1>
 <div class="nav" role="group" aria-label="Manier van oefenen">${['Alleen','Samen'].map((t,i)=>btn('mode:'+i,I(i?'group':'person')+t,Boolean(i)===family?'sel':'',`aria-pressed="${Boolean(i)===family}"`)).join('')}</div>
 <div class="task"><b>${family?'Gesprek thuis':'Kleine opdracht'}</b><p>${family?l.together:l.task}</p></div>
 <div class="fine">Je hoeft niets in te typen. De opdracht is privé en levert geen extra punten op.</div>
 ${arrow('next','Ik ga dit oefenen')}<div class="fine">De terugblik opent vanaf morgen.</div>`;
 if(waiting())return `<div class="eyebrow">${I('clock')}Vanaf morgen</div><h1>Neem de tijd om te oefenen</h1>
   <p>${family?l.together:l.task}</p>${hint('Je kunt hier ook later terugkomen. Je andere lessen blijven beschikbaar.')}
   ${arrow('continue','Verder met mijn pad')}`;
 if(step===3)return `<div class="eyebrow">${I('sun')}Terugblik</div><h1>Wat kies je nu?</h1><p>${l.later}</p>
 ${choose(l.review,answer,'answer')}
 <div class="reply">${answer<0?'<div class="fine">Kies een reactie en ontdek waarom die helpt.</div>':hint(answer===l.key?l.why:'Bedenk hoe je de ander ruimte kunt geven. '+l.why,answer===l.key?'Dat past bij de les.':'Kijk nog eens naar het verschil.')+arrow('finish','Rond de les af')}</div>`;
 return `<div class="eyebrow">${I('check')}Terugblik voltooid</div><h1>${done.size===5?'Een hoofdstuk verder':'Les afgerond'}</h1>
 <p>Je hebt ${done.size} van de 5 lessen in <b>Omgaan met elkaar</b> afgerond.</p>
 ${hint(l.task,'Om te onthouden')}
 ${arrow('continue','Verder met mijn pad')}
 <div class="fine">Alleen de voortgang is bewaard. Je kunt deze les opnieuw oefenen.</div>`;
}
function lesson(){return `<div class="stepnav">${btn('prev',I('back')+(step>0&&step<4&&!(step===3&&due(idx))?'Vorige stap':from==='path'?'Hoofdstuk':'Mijn pad'),'link')}<div class="crumb">Les ${idx+1} van 5</div></div>
 <div class="stepbar">${stats.map((s,i)=>`<div class="${i<=step?'on':''}" ${step===i?'aria-current="step"':''}>${s}</div>`).join('')}</div>
 <div class="stage"><div class="visual">${pic('gate')}<h2><span>Omgaan met elkaar</span>${heading(idx)}</h2></div><div class="body">${content()}</div></div>`}
 const waiting=()=>step===3&&state(idx).step===3&&!due(idx);
 function render(focus=true){
  const active=screen==='home'||screen==='lesson';
  $('#root').innerHTML=`<div class="nav" role="navigation" aria-label="Kennispaden">${['Mijn pad','Alle paden'].map((s,i)=>btn(i?'all':'home',s,active===!i?'sel':'',active===!i?'aria-current="page"':'')).join('')}</div>
  <div class="pad">${screen==='home'?home():screen==='all'?all():screen==='path'?outline():lesson()}</div>
  <div class="fine">Oefenreeks · Nederlands · Inhoudelijke beoordeling door de Ustaad volgt.</div>`;
  if(focus){
   const h=$('h1');
   if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
   if(me.getBoundingClientRect().top<0)me.scrollIntoView({block:'start'});
  }
 }
 function openLesson(n,recall=false){
  idx=n;screen='lesson';choice=-1;answer=-1;family=false;
  step=recall?3:done.has(idx)?0:state(idx).step;
 }
 this.go=async code=>{
  const [a,b]=code.split(':'),k=+b;
  if(a==='read'){me.openReader(b);return}
  if(a==='home'||a==='all'){screen=a;if(a==='home')idx=suggested()}
  if(a==='path'){screen='path';path=k}
  if(a==='lesson'||a==='recall'){from=screen;openLesson(k,a==='recall')}
  if(a==='choice')choice=k;
  if(a==='answer')answer=k;
  if(a==='mode')family=!!k;
  if(a==='prev'){
   if(step===0||step===4||step===3&&due(idx)){screen=from;if(step===4)idx=suggested()}
   else step--;
  }
  if(a==='next'||a==='finish'){
   if((step===0&&choice<0)||(step===3&&(answer<0||waiting())))return;
   if(step+1>state(idx).step){
    this.saving=true;
    try{
     if(!await me.save({id:key(idx),step:step+1})||!me.isConnected)return;
    }finally{this.saving=false}
   }
   step++;
  }
  if(a==='continue'){
   const next=lessons.map((_,i)=>(i+idx+1)%5).find(i=>!done.has(i)&&(state(i).step<3||due(i)));
   if(next===undefined)screen='home';else openLesson(next);
  }
  if(['choice','mode','answer'].includes(a)){
   $('.body').innerHTML=content();$('[data-go="'+code+'"]').focus({preventScroll:true});
   const reply=$('.reply');if(reply&&reply.getBoundingClientRect().bottom>innerHeight)reply.scrollIntoView({block:'end'});
   return
  }
  render()
 };
 this.shadowRoot.innerHTML=`<style>${css}</style><div id="root" lang="nl" dir="ltr"></div>`;
 let lastDay=this.today,marks=JSON.stringify(this.progress);
 this.refresh=()=>{
  const changed=lastDay!==me.today||marks!==JSON.stringify(me.progress);
  lastDay=me.today;marks=JSON.stringify(me.progress);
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
