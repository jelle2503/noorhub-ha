const SADAQAH_LINKS={"nl_once":["https://ihhnl.org/doneer-nu/","0000000000,0000000000,0000000000,0000000000,01fda047f0,0104512410,01740bd5d0,0175a745d0,0175dd05d0,01057ef410,01fd5557f0,000144b000,01177fdf90,012a20c7f0,017ebed310,01616bfdb0,00bee89020,0153edc7f0,01674142d0,01a2149b30,00ad6fb820,01139007b0,00446ed250,00511bf330,01a428df90,0001adf110,01fd7175d0,010414d130,01758f7fb0,017450c820,01742e60f0,0104971cb0,01fd9c14a0,0000000000,0000000000,0000000000,0000000000"],"nl_month":["https://ihhnl.org/maandelijkse-donatie/","0000000000,0000000000,0000000000,0000000000,01fd2977f0,010544d410,0174ac15d0,01758fa5d0,017457a5d0,01048c7410,01fd5557f0,0001c0d000,016ea1e4b0,007a59ff10,0187d8cf60,01014e2710,01d63088c0,01318f2470,01b6f43870,00b3691c20,001e827ba0,00734a92e0,013412d540,0058c1af40,00dcf9dfc0,00018dd1f0,01fd7935a0,01053071a0,0174049f40,01759eeb90,0175208a50,0104ab1ba0,01fdb47720,0000000000,0000000000,0000000000,0000000000"],"en_once":["https://ihhnl.org/en/donate-now/","0000000000,0000000000,0000000000,0000000000,01fd80c7f0,010461b410,0174ebd5d0,01750745d0,0175bdc5d0,01057ea410,01fd5557f0,0001f4b000,0117af9f90,004af057f0,00ff2e8310,00428bfdb0,0047489020,00aa5d07f0,007c81d2d0,007a649b30,01176eb820,011a8047b0,0026eed250,006848f330,018c9adf90,00015ef110,01fd92f5d0,010414d130,01754dbf80,01747bc810,0174d260f0,01049c9cb0,01fd4294a0,0000000000,0000000000,0000000000,0000000000"],"en_month":["https://ihhnl.org/en/monthly-donation/","0000000000,0000000000,0000000000,0000000000,01fdc7c7f0,0104e1a410,017470d5d0,01750965d0,017587c5d0,010531a410,01fd5557f0,000187b000,01173e9f90,00e03717f0,0146bfc310,017ababdb0,00bf199020,00731fc7f0,00d4b292d0,001a179b30,001e4cb820,01f323c7b0,00467fd250,0073a8b330,01adda9f90,00010fb110,01fd22b5d0,010464d120,01756effa0,01747bc810,017477e0f0,010466dcb0,01fd0494a0,0000000000,0000000000,0000000000,0000000000"]};
// The offline matrix and link come from the same published destination.
export function donationCode(language, frequency) {
  const [url, encoded] = SADAQAH_LINKS[(language === 'nl' ? 'nl' : 'en') + '_' + frequency];
  const rows = encoded.split(',');
  const segments = [];
  rows.forEach((value, y) => {
    const bits = Number.parseInt(value, 16).toString(2).padStart(rows.length, '0');
    for (let x = 0; x < bits.length; x++) {
      if (bits[x] === '1') segments.push('M' + x + ' ' + y + 'h1v1h-1z');
    }
  });
  const svg = '<svg aria-hidden="true" focusable="false" viewBox="0 0 '+rows.length+' '+rows.length+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path fill="black" d="'+segments.join('')+'"/></svg>';
  return {url,svg};
}

// Seven calendar days, stored as dates only. Labels, ideas and the chosen
// mode are local to the card and never travel with a family score.
const gardenCopy={
 nl:['Tuin van goede daden','Tijd','Aandacht','Hulp','Geld','Alleen','Samen','Ander idee','Vandaag gedaan','Markering weghalen','Laatste zeven dagen','Alleen de gemarkeerde dagen blijven een week bij je profiel.','Vandaag'],
 en:['Garden of good deeds','Time','Attention','Help','Money','On my own','Together','Another idea','Done today','Undo today','Last seven days','Only marked dates stay on your profile for one week.','Today'],
 de:['Garten der guten Taten','Zeit','Zuwendung','Hilfe','Geld','Allein','Gemeinsam','Andere Idee','Heute erledigt','Markierung entfernen','Letzte sieben Tage','Nur markierte Tage bleiben eine Woche in deinem Profil.','Heute'],
 fr:['Jardin des bonnes actions','Temps','Écoute','Aide','Argent','Seul','Ensemble','Autre idée','Fait ce jour','Annuler','Sept derniers jours','Seules les dates marquées restent une semaine sur ton profil.','Aujourd’hui'],
 es:['Jardín de buenas acciones','Tiempo','Atención','Ayuda','Dinero','A solas','En familia','Otra idea','Hecho hoy','Desmarcar','Últimos siete días','Solo se guardan las fechas marcadas en tu perfil durante una semana.','Hoy'],
 tr:['İyilik bahçesi','Zaman','İlgi','Yardım','Para','Tek başıma','Birlikte','Başka fikir','Bugün yaptım','İşareti kaldır','Son yedi gün','Sadece işaretlenen tarihler bir hafta boyunca profilinde kalır.','Bugün'],
 id:['Taman kebaikan','Waktu','Perhatian','Bantuan','Uang','Sendiri','Bersama','Ide lain','Selesai hari ini','Batalkan','Tujuh hari terakhir','Hanya tanggal yang ditandai tersimpan di profilmu selama satu minggu.','Hari ini'],
 ar:['حديقة الخير','وقت','اهتمام','مساعدة','مال','بمفردي','معًا','فكرة أخرى','أنجزت اليوم','إزالة العلامة','آخر سبعة أيام','تُحفظ في ملفك التواريخ المحددة فقط لمدة أسبوع.','اليوم'],
 ur:['نیکیوں کا باغ','وقت','توجہ','مدد','رقم','اکیلے','مل کر','دوسری تجویز','آج کر لیا','نشان ہٹائیں','گزشتہ سات دن','صرف نشان زد تاریخیں ایک ہفتے تک آپ کے پروفائل میں رہتی ہیں۔','آج']
};
// Each pair is an individual idea followed by a shared one.
const gardenIdeas={
 nl:[
  ['Bel iemand die je al even mist. Vraag wanneer het uitkomt en houd dat moment vrij.','Kies samen iemand die graag bezoek krijgt. Vraag of jullie deze week even langs mogen komen.',
   'Lees een kind tien minuten voor. Laat het kind het verhaal uitkiezen.','Geef iemand een kwartier rust. De een ruimt op, de ander houdt de kinderen bezig.',
   'Help iemand oefenen met Nederlands. Vraag over welk onderwerp diegene graag praat.','Spreek met een buur af om samen te wandelen. Laat de buur tempo en route kiezen.',
   'Bied aan om een boodschap mee te nemen voor iemand die moeilijk van huis kan.','Maak samen een lijstje met kleine klusjes. Geef elk een kwartier aan dezelfde klus.'],
  ['Vraag iemand hoe het écht gaat. Leg je telefoon weg en luister zonder meteen advies te geven.','Laat iedereen om de beurt één mooi en één lastig moment van vandaag delen. Luister tot de ander klaar is.',
   'Stuur een kort bericht aan iemand die een zware week had. Zeg erbij dat antwoorden niet hoeft.','Maak samen een kaartje voor iemand die jullie missen. Schrijf ieder één herinnering op.',
   'Bedank iemand voor iets dat vaak onopgemerkt blijft. Noem precies wat je waardeerde.','Kies samen iemand die altijd voor anderen klaarstaat. Vertel om de beurt wat dat voor jullie betekent.',
   'Groet iemand die vaak alleen staat. Vraag of het prettig is als je erbij komt zitten.','Leg bij het eten de telefoons weg. Vraag de stilste aan tafel waar die graag over wil praten.'],
  ['Neem thuis uit jezelf een taak over die een ander meestal doet.','Maak samen een extra portie eten. Vraag eerst of de ontvanger dat fijn vindt en wat die mag eten.',
   'Ruim iets op dat het pad voor een ander blokkeert, als je dat veilig kunt doen.','Kies een plank met spullen die jullie kunnen missen. Vraag een inzamelpunt wat het nodig heeft.',
   'Vraag een nieuwe buur waar je mee kunt helpen. Laat de buur kiezen.','Maak een nieuw gezin wegwijs in de buurt. Wijs samen een speeltuin of bibliotheek aan.',
   'Laat iemand een praktische handeling op de telefoon zelf proberen terwijl jij rustig uitlegt.','Vraag bij de moskee welke kleine klus blijft liggen. Spreek samen een moment af om te helpen.'],
  ['Kies een doel dat je raakt. Lees waar je bijdrage voor gebruikt wordt en beslis in alle rust.','Bekijk samen een waterproject. Wat verandert er aan een schooldag als water dichterbij is?',
   'Denk aan iemand die een onverwachte uitgave had. Vraag discreet welke steun welkom is.','Kies een project voor onderwijs. Bespreek welke spullen je zelf nodig hebt om te leren.',
   'Lees wat een organisatie met een eenmalige gift doet. Kies zelf of je wilt bijdragen.','Bespreek samen het verschil tussen voedsel voor vandaag en hulp voor later. Waar willen jullie aan bijdragen?',
   'Kijk bij een doel dat je al kent welke hulp er nu nodig is. Ook een kleine bijdrage is een keuze.','Laat ieder één doel noemen. Bespreek wat jullie erover willen weten voordat iemand doneert.']
 ],
 en:['Call someone you miss and make time to listen.','Arrange a visit together and ask what time suits them.','Thank someone for a specific thing they did.','Write a card together for someone who is ill.','Take on a chore someone else usually does.','Prepare an extra portion together for a neighbour who would like it.','Read how a cause uses donations before deciding.','Explore a water project together. What would change at school?'],
 de:['Ruf jemanden an, den du vermisst, und hör zu.','Plant zusammen einen Besuch und fragt, wann es passt.','Bedanke dich für eine konkrete Hilfe.','Schreibt gemeinsam eine Karte für einen kranken Menschen.','Übernimm eine Aufgabe, die sonst jemand anderes erledigt.','Kocht gemeinsam für jemanden, der sich darüber freut.','Lies nach, wie eine Spende verwendet wird.','Schaut euch ein Wasserprojekt an. Was ändert sich in der Schule?'],
 fr:['Appelle une personne qui te manque et écoute-la.','Organisez une visite et demandez quel horaire convient.','Remercie quelqu’un pour un geste précis.','Écrivez ensemble une carte à une personne malade.','Occupe-toi d’une tâche que fait habituellement un proche.','Préparez un repas pour un voisin qui le souhaite.','Lis comment un don sera utilisé avant de décider.','Explorez un projet d’eau potable. Que changerait-il à l’école ?'],
 es:['Llama a alguien a quien echas de menos y escucha.','Planead una visita y preguntad qué hora viene bien.','Agradece a alguien un gesto concreto.','Escribid juntos una tarjeta para alguien enfermo.','Haz una tarea de la que se suele ocupar otra persona.','Preparad una ración extra para un vecino que la quiera.','Lee cómo se usa una donación antes de decidir.','Explorad un proyecto de agua. ¿Qué cambiaría en la escuela?'],
 tr:['Özlediğin birini ara ve dinle.','Birlikte ziyaret planlayıp uygun zamanı sorun.','Birine yaptığı belirli bir iyilik için teşekkür et.','Hasta biri için birlikte bir kart yazın.','Genelde başkasının yaptığı bir işi üstlen.','İsteyen bir komşu için birlikte fazladan bir porsiyon hazırlayın.','Karar vermeden önce bağışın nasıl kullanıldığını oku.','Bir su projesini inceleyin. Okulda neler değişirdi?'],
 id:['Telepon seseorang yang kamu rindukan dan dengarkan ceritanya.','Rencanakan kunjungan bersama dan tanyakan waktu yang cocok.','Ucapkan terima kasih atas bantuan tertentu.','Buat kartu bersama untuk teman yang sakit.','Ambil alih pekerjaan rumah yang biasanya dilakukan orang lain.','Siapkan porsi tambahan untuk tetangga yang mau menerimanya.','Baca cara penggunaan donasi sebelum memutuskan.','Pelajari proyek air bersama. Apa yang berubah di sekolah?'],
 ar:['اتصل بشخص تشتاق إليه وأنصت له.','خططوا لزيارة واسألوا عن الوقت المناسب.','اشكر شخصًا على مساعدة محددة.','اكتبوا معًا بطاقة لمريض.','تولَّ مهمة منزلية يقوم بها غيرك عادةً.','حضّروا معًا حصة طعام إضافية لجار يرغب فيها.','اقرأ كيف يُستخدم التبرع قبل أن تقرر.','استكشفوا مشروع مياه معًا. ما الذي سيتغير في المدرسة؟'],
 ur:['جس کی یاد آتی ہے اسے فون کریں اور اس کی بات سنیں۔','مل کر کسی سے ملاقات کا مناسب وقت پوچھیں۔','کسی خاص مدد پر شکریہ ادا کریں۔','کسی بیمار کے لیے مل کر کارڈ لکھیں۔','گھر کا کوئی کام سنبھالیں جو عموماً دوسرا کرتا ہے۔','کسی پڑوسی کی رضامندی سے اس کے لیے مل کر کھانا بنائیں۔','فیصلے سے پہلے پڑھیں کہ عطیہ کیسے استعمال ہو گا۔','مل کر پانی کا منصوبہ دیکھیں۔ اسکول میں کیا بدلے گا؟']
};
export function givingGarden(panel){
 const lang=panel.locale,t=gardenCopy[lang]||gardenCopy.en;
 const [title,...labels]=t;
 const today=panel.data.learning?.day||panel.localDay(panel.now());
 const days=panel.pastDays(7,today).reverse();
 const marked=new Set(panel.data.personal.giving_days||[]);
 const {kind=0,pair=0,index=0}=panel.garden||{};
 const items=lang==='nl'?gardenIdeas.nl[kind]:(gardenIdeas[lang]||gardenIdeas.en).slice(2*kind,2*kind+2);
 const idea=items[2*((Math.floor(Date.parse(today)/86400000)+index)%(items.length/2))+pair];
 const action=(a,v,text,state)=>`<button type="button" class="btn small" data-action="garden_${a}" data-value="${v}" ${state===undefined?'':'aria-pressed="'+state+'"'}>${text}</button>`;
 const flower=(day,i)=>{
  const bloom=marked.has(day),y=bloom?[38,27,42,24,33,27,30][i]:[48,39,47,38,51,43,36][i];
  const stamp=new Date(day+'T12:00Z').toLocaleDateString(lang,{weekday:'short',timeZone:'UTC'});
  const hue=['var(--nh-page-gold,#dc8058)','var(--nh-page-glow,#faf0cb)','var(--nh-page-haze,#cf6663)','var(--nh-page-gold,#e5ac4e)','var(--nh-page-glow,#ffefd7)','var(--nh-page-accent,#ca5d4f)','var(--nh-page-gold,#e9a658)'][i];
  const tulip=`<path fill="${hue}" d="M-12 0Q-12-10 0-19Q13-11 12 0Q12 11 0 15Q-11 11-12 0"/>
   <path fill="var(--nh-page-haze,#f3c293)" d="M0 13Q-16 11-17-12Q1-8 7 11Z"/><path fill="${hue}" stroke="var(--nh-page-accent,#874728)" stroke-width=".65" d="M-6 14Q-3-7 17-11Q17 16-6 14"/>
   <path d="M0 13Q11 4 14-6" fill="none" stroke="var(--nh-page-glow,#fff1d8)" stroke-opacity=".7"/>`;
  const petals=Array.from({length:i%2?10:7},(_,n)=>`<g transform="rotate(${n*360/(i%2?10:7)})">
    <path d="M0 2C-6-4-8-16 0-17C8-16 6-4 0 2" fill="${hue}" stroke="var(--nh-page-accent,#985a31)" stroke-width=".55"/>
    <path d="M0-3V-13" stroke="var(--nh-page-accent,#a8642e)" opacity=".34" stroke-width=".9"/></g>`).join('');
  const head=bloom?(i%3===0?tulip:petals+'<circle r="5.6" fill="var(--nh-page-accent,#9c522c)"/><circle r="4.3" fill="var(--nh-page-gold,#eab057)"/><circle cx="-1" cy="-1" r="2" fill="var(--nh-page-glow,#fff1c1)"/>'):
   '<path d="M0 7Q-12 0 0-13Q11 0 0 7" fill="var(--sprout)"/><path d="M0 7Q-1-2-8-3Q-7 6 0 7Q7 6 8-3Q2-2 0 7" fill="var(--stem)"/>';
  const leaf=(h,flip,size)=>`<g transform="translate(0 ${h}) scale(${size*flip} ${size})">
   <path d="M0 0C0-16 10-18 25-25Q23-1 0 0" fill="${flip===1?'var(--stem)':'var(--sprout)'}"/>
   <path d="M0 0L21-21M7-7L10-16M11-11L19-13" stroke="var(--nh-page-glow,#efe3b6)" opacity=".56" stroke-width="1" fill="none"/></g>`;
  return `<span data-day="${day}" class="${bloom?'bloom':''}" aria-label="${stamp} · ${bloom?'✓':'–'}">
  <svg aria-hidden="true" viewBox="-31 0 62 100">
   <g transform="scale(${i%2?-1:1} 1)">
    <path d="M-1 100Q6 67 -2 ${y}" stroke="var(--stem)" stroke-width="2.4" fill="none"/>
    ${leaf(99,1,.81)}${leaf(94,-1,.98)}${leaf(78,1,.92)}${y<41?leaf(64,-1,.68):''}
    <g transform="translate(-2 ${y}) rotate(-9)">${head}</g>
   </g>
  </svg><span>${i===6?t[12]:stamp}</span></span>`;
 };
 return `<section class="giving-garden" data-garden>
 <div class="garden-bed"><strong>${title}</strong><small>${t[10]}</small><div class="garden-week">${days.map(flower).join('')}</div></div>
 <div class="garden-choices">${labels.slice(0,4).map((text,i)=>action('kind',i,text,kind===i)).join('')}</div>
 <div class="row">${t.slice(5,7).map((text,i)=>action('pair',i,text,pair===i)).join('')}
 ${items.length>2?action('next',0,t[7]):''}</div>
 <p aria-live="polite">${idea}</p>
 <div class="row">${action('today',marked.has(today)?0:1,marked.has(today)?'✓ '+t[9]:t[8],marked.has(today))}<small class="muted">${t[11]}</small></div>
 </section>`;
}
