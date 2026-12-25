// Personal, offline Zakat Center. All entered amounts stay in the mounted panel.
const langs=['nl','en','de','fr','es','tr','id','ar','ur'];
const copy={
  year: ["Mijn zakatjaar","My zakat year","Mein Zakat-Jahr","Mon année de zakat","Mi año de zakat","Zekât yılım","Tahun zakat saya","سنة زكاتي","میرا زکوٰۃ کا سال"],
  day: ["Peildatum","Assessment date","Stichtag","Date de référence","Fecha de referencia","Hesaplama tarihi","Tanggal acuan","تاريخ الحساب","حساب کی تاریخ"],
  set: ["Kies je peildatum","Choose a date","Stichtag wählen","Choisir la date","Elegir fecha","Tarih seç","Pilih tanggal","اختر التاريخ","تاریخ منتخب کریں"],
  when: ["Welke dag past bij mij?","Which date should I use?","Welcher Tag gilt für mich?","Quelle date retenir ?","¿Qué fecha elijo?","Hangi günü seçmeliyim?","Pilih tanggal berapa?","أي يوم أختار؟","کون سی تاریخ چنوں؟"],
  hawl: ["Neem als peildatum één maanjaar nadat je vermogen voor het eerst de nisab bereikte. Controleer de datum en je situatie bij twijfel.","Use one lunar year after your wealth first reached the nisab. Check the date and your circumstances if unsure.","Wähle ein Mondjahr nach dem ersten Erreichen des Nisab. Kläre bei Zweifeln Datum und Umstände.","Comptez une année lunaire après avoir atteint le nisab pour la première fois. En cas de doute, vérifiez la date et votre situation.","Cuenta un año lunar desde que alcanzaste el nisab por primera vez. Si tienes dudas, verifica la fecha y tu situación.","Malın nisaba ilk ulaştıktan bir kamerî yıl sonrasını seç. Emin değilsen tarihi ve durumunu danış.","Pilih satu tahun kamariah setelah harta pertama kali mencapai nisab. Jika ragu, periksa tanggal dan keadaanmu.","اختر موعدًا بعد مرور حول قمري على بلوغ مالك النصاب أول مرة. استشر مختصًا عند الشك في التاريخ أو حالتك.","مال پہلی بار نصاب تک پہنچنے کے ایک قمری سال بعد کی تاریخ چنیں۔ شک ہو تو تاریخ اور اپنے حالات کسی ماہر سے پوچھیں۔"],
  guide: ["Begeleid berekenen","Guided calculation","Schritt für Schritt","Calcul guidé","Cálculo guiado","Adım adım hesapla","Hitung bertahap","الحساب خطوة بخطوة","مرحلہ وار حساب"],
  quick: ["Snel rekenen","Quick calculation","Schnell berechnen","Calcul rapide","Cálculo rápido","Hızlı hesapla","Hitung cepat","حساب سريع","فوری حساب"],
  prepare: ["Goed voorbereid","Before you begin","Gut vorbereitet","Bien se préparer","Antes de empezar","Hazırlık","Persiapan","قبل البدء","شروع کرنے سے پہلے"],
  what: ["Wat tel ik mee?","What counts?","Was zählt dazu?","Que faut-il inclure ?","¿Qué debo incluir?","Neler dahil?","Apa yang dihitung?","ماذا أحسب؟","کیا شامل کروں؟"],
  cash: ["Bank en contant","Bank and cash","Konten und Bargeld","Comptes et espèces","Banco y efectivo","Banka ve nakit","Bank dan tunai","الحسابات والنقد","بینک اور نقدی"],
  stock: ["Handelsvoorraad","Trade inventory","Handelswaren","Stock commercial","Mercancía","Ticari mallar","Barang dagangan","عروض التجارة","تجارتی مال"],
  assets: ["Tel elke post één keer mee. Vul alleen het aftrekbare deel van je schuld in.","Count each item once. Enter only the deductible part of your debt.","Zähle jeden Posten einmal. Gib nur abzugsfähige Schulden an.","Comptez chaque poste une seule fois. Ne déduisez que la part admissible des dettes.","Cuenta cada partida una vez. Resta solo la deuda deducible.","Her kalemi bir kez say. Borcun yalnız düşülebilir kısmını gir.","Hitung tiap pos sekali. Masukkan hanya utang yang boleh dikurangi.","احسب كل بند مرة واحدة وأدخل فقط ما يجوز خصمه من الديون.","ہر مد ایک بار گنیں۔ قرض کا صرف قابل کٹوتی حصہ درج کریں۔"],
  questions: ["Wat moet ik nog uitzoeken?","What should I check?","Was muss ich noch klären?","Que dois-je vérifier ?","¿Qué debo comprobar?","Neyi kontrol etmeliyim?","Apa yang perlu saya cek?","ماذا أراجع؟","کیا جانچنا باقی ہے؟"],
  check: ["Tellen mijn sieraden mee? Welke schuld mag ik aftrekken? Heb ik geld dubbel geteld?","Does my jewellery count? Which debt may I deduct? Have I counted any money twice?","Zählt mein Schmuck? Welche Schulden darf ich abziehen? Habe ich Geld doppelt gezählt?","Dois-je inclure mes bijoux ? Quelles dettes déduire ? Ai-je compté une somme deux fois ?","¿Cuentan mis joyas? ¿Qué deudas puedo restar? ¿Conté algo dos veces?","Takılarım dahil mi? Hangi borcu düşebilirim? Aynı parayı iki defa saydım mı?","Apakah perhiasan dihitung? Utang mana yang boleh dikurangi? Adakah uang yang dihitung dua kali?","هل يشمل الحساب حُلِيّي؟ ما الديون التي أخصمها؟ هل حسبت مالًا مرتين؟","کیا زیور شامل ہے؟ کون سا قرض نکال سکتا ہوں؟ کیا کوئی رقم دو بار گنی گئی ہے؟"],
  compare: ["Waarom goud of zilver?","Why gold or silver?","Warum Gold oder Silber?","Pourquoi l’or ou l’argent ?","¿Por qué oro o plata?","Neden altın veya gümüş?","Mengapa emas atau perak?","لماذا الذهب أو الفضة؟","سونا یا چاندی کیوں؟"],
  basis: ["De nisab is de vermogensdrempel. Vergelijk met de totale waarde van 85 g goud of 595 g zilver. Vraag bij twijfel welke grens bij je past.","Nisab is the wealth threshold. Compare with the full value of 85 g of gold or 595 g of silver. If unsure, ask which applies.","Nisab ist die Vermögensgrenze. Vergleiche mit dem Gesamtwert von 85 g Gold oder 595 g Silber. Frage im Zweifel nach.","Le nisab est le seuil de richesse. Comparez au prix total de 85 g d’or ou 595 g d’argent. En cas de doute, demandez conseil.","El nisab es el umbral patrimonial. Compara con el valor total de 85 g de oro o 595 g de plata. Consulta si tienes dudas.","Nisap mal varlığı eşiğidir. 85 g altının veya 595 g gümüşün toplam değeriyle karşılaştır. Emin değilsen danış.","Nisab adalah ambang harta. Bandingkan dengan nilai total 85 g emas atau 595 g perak. Jika ragu, tanyakan kepada ahli.","النصاب هو الحد الأدنى للمال. قارن بقيمة ٨٥ غرامًا من الذهب أو ٥٩٥ غرامًا من الفضة. اسأل عند الشك.","نصاب مال کی حد ہے۔ 85 گرام سونے یا 595 گرام چاندی کی کل قیمت سے موازنہ کریں۔ شک ہو تو پوچھیں۔"],
  silver: ["Zilver","Silver","Silber","Argent","Plata","Gümüş","Perak","الفضة","چاندی"],
  gold: ["Goud","Gold","Gold","Or","Oro","Altın","Emas","الذهب","سونا"],
  manual: ["Eigen invoer","Manual entry","Eigene Eingabe","Saisie manuelle","Entrada manual","Elle giriş","Input manual","إدخال يدوي","ذاتی اندراج"],
  rates: ["Vul de totale drempel op de gekozen datum in. NoorHub haalt geen koersen op.","Enter the full threshold on the selected date. No rates are fetched.","Gib den gesamten Grenzwert am Stichtag ein. Kurse werden nicht abgerufen.","Saisissez le seuil total à la date choisie. Aucun cours en direct.","Indica el umbral total en esa fecha. No se consultan cotizaciones.","Seçilen tarihteki toplam nisabı gir. Canlı fiyat alınmaz.","Masukkan total nisab pada tanggal itu. Harga tidak diambil otomatis.","أدخل قيمة النصاب كاملة في التاريخ المحدد. لا تُجلب الأسعار تلقائيًا.","منتخب تاریخ پر پورے نصاب کی قیمت درج کریں۔ نرخ خودکار نہیں ہیں۔"],
  both: ["Vergelijk de drempels","Compare thresholds","Grenzen vergleichen","Comparer les seuils","Comparar umbrales","Eşikleri karşılaştır","Bandingkan nisab","قارن النصابين","حدوں کا موازنہ"],
  result: ["Uitkomst","Result","Ergebnis","Résultat","Resultado","Sonuç","Hasil","النتيجة","نتیجہ"],
  how: ["Hoe kom ik op dit bedrag?","How is this calculated?","Wie ergibt sich der Betrag?","Comment ce montant est-il obtenu ?","¿Cómo se calcula?","Nasıl hesaplandı?","Bagaimana perhitungannya?","كيف حُسب المبلغ؟","یہ رقم کیسے نکلی؟"],
  under: ["Onder de drempel","Below the threshold","Unter der Grenze","Sous le seuil","Por debajo del umbral","Nisabın altında","Di bawah nisab","دون النصاب","نصاب سے کم"],
  over: ["Drempel bereikt","Threshold reached","Grenze erreicht","Seuil atteint","Umbral alcanzado","Nisaba ulaşıldı","Nisab tercapai","بلغ النصاب","نصاب پورا ہوگیا"],
  next: ["Kies bezittingen","Choose assets","Vermögen wählen","Choisir les biens","Elegir bienes","Varlıkları seç","Pilih harta","اختر الأموال","اثاثے منتخب کریں"],
  show: ["Bekijk uitkomst","Show result","Ergebnis anzeigen","Voir le résultat","Ver resultado","Sonucu gör","Lihat hasil","اعرض النتيجة","نتیجہ دیکھیں"],
  hide: ["Bedragen verbergen","Hide amounts","Beträge verbergen","Masquer les montants","Ocultar importes","Tutarları gizle","Sembunyikan jumlah","إخفاء المبالغ","رقوم چھپائیں"],
  reveal: ["Bedragen tonen","Show amounts","Beträge anzeigen","Afficher les montants","Mostrar importes","Tutarları göster","Tampilkan jumlah","إظهار المبالغ","رقوم دکھائیں"],
  clear: ["Sluiten en bedragen wissen","Close and clear amounts","Schließen und Beträge löschen","Fermer et effacer les montants","Cerrar y borrar importes","Kapat ve tutarları sil","Tutup dan hapus jumlah","إغلاق ومسح المبالغ","بند کریں اور رقوم مٹائیں"],
  back: ["Terug","Back","Zurück","Retour","Volver","Geri","Kembali","رجوع","واپس"],
  example: ["Fictief rekenvoorbeeld","Fictional example","Fiktives Beispiel","Exemple fictif","Ejemplo ficticio","Temsili örnek","Contoh fiktif","مثال افتراضي","فرضی مثال"],
  exampleInfo: ["Probeer goud of zilver. De voorbeeldbedragen zijn verzonnen.","Try gold or silver. These amounts are fictional.","Probiere Gold oder Silber. Alle Beträge sind fiktiv.","Essayez l’or ou l’argent. Les montants sont fictifs.","Prueba oro o plata. Los importes son ficticios.","Altın veya gümüşü dene. Tutarlar temsilidir.","Coba emas atau perak. Semua angka adalah contoh.","جرّب الذهب أو الفضة. المبالغ افتراضية.","سونا یا چاندی چنیں۔ یہ رقمیں فرضی ہیں۔"],
  end: ["Voorbeeld sluiten","Close example","Beispiel schließen","Fermer l’exemple","Cerrar ejemplo","Örneği kapat","Tutup contoh","إغلاق المثال","مثال بند کریں"],
  source: ["Bron","Source","Quelle","Source","Fuente","Kaynak","Sumber","المصدر","ماخذ"],
  asof: ["Datum van de nisab","Nisab date","Datum des Nisab","Date du nisab","Fecha del nisab","Nisap tarihi","Tanggal nisab","تاريخ النصاب","نصاب کی تاریخ"],
};

export const zakatCSS=`
.zk{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;container-type:inline-size;overflow-wrap:anywhere;line-height:1.55}
.zk p,.zk h3,.zk dl,.zk dt,.zk dd{margin:0}
.zk h3,.zk #zakat-result,.zk-hero h3{font:400 1.53rem/1.2 var(--nh-heading-font,Georgia,serif);letter-spacing:-.02em}
.zk .zk-hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:center;padding:0 12px 0 0;border-radius:17px;overflow:hidden;background:linear-gradient(112deg,var(--nh-art-bg),var(--nh-art-light));color:var(--nh-art-ink);isolation:isolate}
.zk-hero>div{padding:24px 0;padding-inline-start:clamp(14px,4cqw,26px)}
.zk-hero svg{display:block;width:100%;max-height:230px;align-self:end}
.zk-hero strong{display:block;text-transform:uppercase;letter-spacing:.11em;font-size:12px}
.zk .zk-hero h3{font-size:clamp(24px,6cqw,40px);margin:8px 0}
.zk-hero span{font-size:14px;line-height:1.5}
.zk .btn{min-height:45px;padding:10px 12px;white-space:normal;overflow-wrap:anywhere;line-height:1.3}
.zk-actions,.zk-meta{display:flex;align-items:stretch;flex-wrap:wrap;gap:9px}
.zk-actions .btn,.zk-meta>*{flex:1 1 124px;min-width:0}
.zk-bar .btn{font-size:13px;background:var(--nh-soft);color:var(--nh-text)}
.zk-meta{align-items:end;font-size:13px}
.zk-topics{margin-block:-7px 0}
.zk-topics button{display:flex;align-items:center;justify-content:space-between;width:100%;gap:16px;text-align:start;padding:12px 0;background:none;color:var(--nh-text);border:0;border-bottom:1px solid var(--nh-line);font:inherit;font-weight:600;cursor:pointer}
.zk-topics button:hover{color:var(--nh-primary-ink)}
.zk-arrow{color:var(--nh-primary-ink);font-size:1.3em}
:host([dir=rtl]) .zk-arrow{transform:rotate(180deg)}
.zk-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;text-align:center;font-size:13px;color:var(--nh-muted)}
.zk-steps span{padding-block:7px;border-top:3px solid var(--nh-line)}
.zk-steps [aria-current]{color:var(--nh-primary-ink);border-color:currentColor;font-weight:700}
.zk-box,.zk-check,.zk-total{padding:clamp(12px,3cqw,19px);border:1px solid var(--nh-line);border-radius:14px}
.zk-box,.zk-total{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
.zk .zk-check summary{cursor:pointer;font-weight:650;color:var(--nh-primary-ink);padding:3px}
.zk .zk-check p{margin-block:10px}
.zk-number,.zk-meta label,.zk-box label{display:grid;gap:6px;min-width:0;font-size:14px}
.zk-number{padding:12px;background:var(--nh-soft);border-radius:13px;align-content:space-between}
.zk input,.zk select{width:100%;min-width:0;max-width:100%;font-size:16px;box-sizing:border-box}
.zk input[aria-invalid=true]{border:2px solid var(--nh-danger,#a64026)}
.zk-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,186px),1fr));gap:10px}
.zk-grid .zk-number:last-child:nth-child(odd){grid-column:1/-1}
.zk-total{background:var(--nh-soft);color:var(--nh-primary-ink);gap:5px}
.zk #zakat-result{font-size:clamp(22px,6cqw,39px);font-variant-numeric:tabular-nums}
.zk [data-zakat-summary]{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
.zk dl>div{display:flex;align-items:baseline;gap:6px 12px;justify-content:space-between;border-bottom:1px solid var(--nh-line);flex-wrap:wrap;padding:9px 0}
.zk dd{font-weight:650;font-variant-numeric:tabular-nums}
.zk a{color:var(--nh-primary-ink);text-underline-offset:3px}
@container(max-width:385px){
 .zk .zk-hero{grid-template-columns:minmax(0,1fr) 37%;padding:0}
 .zk-hero>div{padding-block:19px}
 .zk-hero svg{align-self:center}
 .zk .zk-hero h3{font-size:22px}
 .zk .zk-hero strong{font-size:10px}
 .zk-steps{font-size:12px}
}
`;

const scales=`<svg aria-hidden="true" viewBox="0 0 310 224" fill="none" stroke="currentColor">
  <g opacity=".36"><path d="M25 224V124Q25 51 155 2Q285 51 285 124V224 M32 224V124Q32 57 155 10Q278 57 278 124V224"/>
  <circle cx="155" cy="122" r="87"/><circle cx="155" cy="122" r="81" stroke-width="4" stroke-dasharray="1 5"/></g>
  <circle cx="155" cy="120" r="104" fill="var(--nh-page-accent,var(--nh-accent))" opacity=".10" stroke="none"/>
  <g stroke-width="3.5" stroke-linecap="round"><path d="M76 84Q104 77 155 80Q206 77 234 84M155 62V181M135 182H175M125 188H185"/></g>
  <path d="M155 28Q155 48 168 49Q155 51 155 66Q155 50 142 49Q155 48 155 28" fill="var(--nh-page-accent,var(--nh-accent))" stroke="none"/>
  <circle cx="155" cy="80" r="10" fill="var(--nh-page-accent,var(--nh-accent))"/>
  ${[76,234].map(x=>`<g transform="translate(${x} 84)"><path d="M-39 62L0 0 39 62M0 0V62"/><circle r="3" fill="var(--nh-page-accent,var(--nh-accent))"/><path d="M-39 62H39Q0 110 -39 62Z" fill="var(--nh-page-accent,var(--nh-accent))"/><path d="M-28 68H28" stroke="white" opacity=".6"/></g>`).join('')}
  <path d="M73 198H237 M93 204H217" stroke="var(--nh-page-accent,var(--nh-accent))"/>
</svg>`;
const amounts=['cash','gold','stock','other','debt'];
const thresholds=['nisab','silver','goldLimit'];
const numberKeys=[...amounts,...thresholds];
const source='https://nationaalzakatfonds.nl/';
const dateLink=source+'kennisbank/in-welke-maand-moet-ik-zakat-betalen/';
const thresholdLink=source+'zilveren-nisab-als-standaard-in-de-zakat-calculator/';
const limits={nisab:'Eigen nisab',silver:'silver',goldLimit:'gold'};
const labels={cash:'cash',gold:'Goud/zilverwaarde',stock:'stock',other:'Overige relevante bezittingen',debt:'Direct aftrekbare schuld',...limits};

// The calculation belongs to the mounted card only. The existing profile action saves just the reminder.
export class ZakatCenter {
 constructor(panel,tr,currencies,lunar){
  this.panel=panel;
  this.tr=tr;
  this.currencies=currencies;
  this.lunar=lunar;
  this.clear();
 }
 clear(view='start'){
  this.view=view;
  this.hidden=false;
  this.example=false;
  this.values=Object.fromEntries(numberKeys.map(k=>[k,0]));
  this.limit='nisab';
  this.rateDay='';
  this.draft=null;
  this.currency=this.panel.data?.settings?.currency||'EUR';
 }
 t(k){
  const row=copy[k],lang=this.panel.locale;
  if(!row)return this.tr(k,lang);
  return row[langs.indexOf(lang)]||row[1];
 }
 get formatter(){return new Intl.NumberFormat(this.panel.locale,{style:'currency',currency:this.example?'EUR':this.currency});}
 get scale(){return 10**this.formatter.resolvedOptions().maximumFractionDigits;}
 calc(){
  // Work in the currency's smallest unit. 2.5% is exactly 1/40.
  const scale=this.scale;
  const units=k=>Math.round(this.values[k]*scale);
  const gross=amounts.slice(0,-1).reduce((sum,k)=>sum+units(k),0);
  const net=Math.max(0,gross-units('debt'));
  const due=k=>net>=units(k)?Math.round(net/40):0;
  const valid=amounts.every(k=>this.values[k]!==null);
  const fmt=this.formatter;
  return {valid,net,gross,units,due,money:n=>`<bdi>${fmt.format(n/scale)}</bdi>`};
 }
 button(value,text,primary=false,pressed){
  return `<button type="button" class="btn${primary?' primary':''}" data-action="zakat" data-value="${value}"${pressed===undefined?'':` aria-pressed="${pressed}"`}>${this.t(text)}</button>`;
 }
 link(url,label){
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${this.t(label)} · NZF (NL) ↗</a>`;
 }
 questions(){
  return `<details class="zk-check"><summary>${this.t('questions')}</summary><p>${this.t('check')}</p>${this.link('https://calculator.nationaalzakatfonds.nl/bereken','what')}</details>`;
 }
 home(){
  const p=this.panel,day=p.data.personal.zakat_reminder;
  const title=day?this.lunar(day)||day:this.t('set');
  const short=day?`<bdi>${day}</bdi>`:this.t('when');
  return `${p.zakatReminder()}
   <div class="zk-hero"><div><strong>${this.t('year')}</strong><h3>${title}</h3><span>${short}</span></div>${scales}</div>
   <div class="zk-actions">${this.button('when','guide',true)}${this.button('quick','quick')}</div>
   <h3>${this.t('prepare')}</h3>
   <div class="zk-topics">${[['when','when'],['assets','what'],['compare','compare']].map(([value,label])=>`<button type="button" data-action="zakat" data-value="${value}"><span>${this.t(label)}</span><span class="zk-arrow" aria-hidden="true">→</span></button>`).join('')}</div>
   ${this.questions()}${this.button('example','example')}`;
 }
 steps(){
  if(this.view==='quick'||this.example)return '';
  return `<div class="zk-steps">${['when','assets','result'].map((step,i)=>`<span ${this.view===step?'aria-current="step"':''}>${i+1} · ${this.t(['day','Bezittingen','result'][i])}</span>`).join('')}</div>`;
 }
 when(){
  const p=this.panel;
  const date=this.draft??p.data.personal.zakat_reminder??'';
  return `<h3>${this.t('when')}</h3><p>${this.t('hawl')}</p>${this.link(dateLink,'day')}
   <div class="zk-box">${p.zakatReminder(true,date)}
   <small class="muted" data-zakat-lunar>${date?this.lunar(date):''}</small></div>
   ${this.limits()}<div class="zk-actions">${this.button('start','back')}${this.button('assets','next',true)}</div>`;
 }
 input(k){
  const value=this.values[k],label=this.t(labels[k]);
  return `<label class="zk-number">${label}<input type="number" inputmode="decimal" autocomplete="off" data-field="zakat_${k}" min="0" max="1000000000" step="${1/this.scale}" value="${value??''}"${value===null?' aria-invalid="true"':''}></label>`;
 }
 currencyControl(){
  return `${this.panel.select('currency',this.t('Valuta'),this.currencies.map(id=>({id,name:id})),this.currency,null)}
    <small class="muted">${this.t('Geldbedragen worden niet omgerekend. Gebruik één valuta voor alle velden.')}</small>`;
 }
 assets(){
  return `<h3>${this.t('what')}</h3><p>${this.t('assets')}</p>
    <div class="zk-grid">${amounts.map(k=>this.input(k)).join('')}</div>`;
 }
 choices(keys){
  return `<div class="zk-actions">${keys.map(k=>this.button(k,limits[k],this.limit===k,this.limit===k)).join('')}</div>`;
 }
 limits(){
  const day=this.rateDay||this.panel.localDay(this.panel.now());
  return `<div class="zk-box">
    <strong>${this.t('compare')}</strong>
    <p>${this.t('basis')}</p>
    ${this.choices(thresholds)}
    ${this.limit==='nisab'?this.input('nisab'):`<div class="zk-grid">${this.input('silver')}${this.input('goldLimit')}</div>`}
    <small>${this.t('rates')}</small>
    <div class="zk-meta"><label>${this.t('asof')}<input type="date" data-zakat-asof value="${day}"></label>
    <div>${this.t('source')} · ${this.t('manual')}<br>${this.link(thresholdLink,'compare')}</div></div>
   </div>`;
 }
 summary(){
  const {valid,net,gross,units,due,money}=this.calc();
  const result=text=>`<div id="zakat-result">${text}</div>`;
  const k=this.limit;
  if(!valid||this.values[k]===null)return result(this.t('Waarde buiten het toegestane bereik'));
  if(this.view==='assets')return `<div class="zk-total">${this.t('Netto grondslag')}${result(money(net))}</div>`;
  const rate=units(k);
  const row=(key,value)=>`<div><dt>${this.t(key)}</dt><dd>${money(value)}</dd></div>`;
  const compare=k!=='nisab'&&this.values.goldLimit>0&&this.values.silver>0;
  const notice=rate?`<span>${this.t(net>=rate?'over':'under')} · ${this.t(limits[k])}</span>`:'';
  const breakdown=amounts.filter(a=>a!=='debt'&&units(a)>0).map(a=>row(labels[a],units(a))).join('');
  return `<div class="zk-total"><strong>${this.t('Indicatieve zakat (2,5%)')}</strong>
      ${result(rate?money(due(k)):this.t('Voer nisab in'))}${notice}</div>
    <details class="zk-check" open><summary>${this.t('how')}</summary>
      <dl>${breakdown}${row('Bezittingen',gross)}${row(labels.debt,units('debt'))}${row('Netto grondslag',net)}${rate?row(limits[k],rate):''}</dl>
      ${!rate?'':net>=rate?`<p dir="ltr">${money(net)} × ${new Intl.NumberFormat(this.panel.locale,{style:'percent',maximumFractionDigits:1}).format(.025)} = ${money(due(k))}</p>`:`<p dir="ltr">${money(net)} &lt; ${money(rate)}</p>`}
    </details>
    ${compare?`<div class="zk-box"><strong>${this.t('both')}</strong><dl>${['silver','goldLimit'].map(a=>`<div><dt>${this.t(limits[a])} · ${money(units(a))}</dt><dd>${money(due(a))}</dd></div>`).join('')}</dl></div>`:''}`;
 }
 render(){
  const currency=this.panel.data.settings.currency||'EUR';
  if(currency!==this.currency)this.clear(this.view);
  return `<section class="zk" data-zakat data-i18n-skip>${this.content()}</section>`;
 }
 content(){
  if(this.view==='start')return this.home();
  if(this.hidden)return `<div class="zk-actions">${this.button('reveal','reveal',true)}${this.button('start','clear')}</div>`;
  const example=this.example;
  const bar=`<div class="zk-actions zk-bar">${this.button('hide','hide')}${this.button('start',example?'end':'clear')}</div>`;
  const summary=`<div data-zakat-summary aria-live="polite">${this.summary()}</div>`;
  const disclaimer=`<small class="muted">${this.t('Eenvoudige rekenhulp, geen religieus of financieel oordeel. Controleer nisab, hawl, bezittingen en aftrekposten bij een deskundige. Bedragen worden niet opgeslagen.')}</small>`;
  if(example)return bar+`<h3>${this.t('example')}</h3><p>${this.t('exampleInfo')}</p>`+this.choices(['silver','goldLimit'])+summary+disclaimer;
  const top=bar+this.steps();
  if(this.view==='when')return top+this.currencyControl()+this.when();
  if(this.view==='assets')return top+this.currencyControl()+this.assets()+summary+this.questions()+`<div class="zk-actions">${this.button('when','back')}${this.button('result','show',true)}</div>`;
  const quick=this.view==='quick';
  return top+(quick?this.currencyControl()+this.assets():'')+this.limits()+summary+this.questions()+
    (quick?'':this.button('assets','back'))+disclaimer;
 }
 action(value,el){
  const root=el.closest('[data-zakat]');
  if(!root)return;
  if(value==='start')this.clear();
  else if(value==='hide'||value==='reveal')this.hidden=value==='hide';
  else if(value==='example'){
   this.clear('result');
   this.example=true;
   this.limit='silver';
   Object.assign(this.values,{cash:6000,debt:400,silver:950,goldLimit:8100});
  }else if(thresholds.includes(value))this.limit=value;
  else if(value==='compare'){this.view='when';this.limit='silver';}
  else if(['when','assets','result','quick'].includes(value))this.view=value;
  else return;
  root.innerHTML=this.content();
  const keep=thresholds.includes(value);
  let sel=keep?`[data-value="${value}"]`:value==='compare'?'.zk-box:last-of-type button':value==='reveal'?'[data-value="hide"]':'button';
  const target=root.querySelector(sel)||root.querySelector('button');
  target?.focus({preventScroll:true});
  if(!keep) (value==='compare'?root.querySelector('[data-value="silver"]'):root)?.scrollIntoView({block:'nearest'});
 }
 handleInput(el){
  const root=el.closest('[data-zakat]');
  if(!root)return;
  if(el.hasAttribute('data-zakat-day')){
   this.draft=el.value;
   root.querySelector('[data-zakat-lunar]').textContent=el.value?this.lunar(el.value):'';
   return;
  }
  if(el.hasAttribute('data-zakat-asof')){this.rateDay=el.value;return;}
  if(!el.dataset.field?.startsWith('zakat_'))return;
  const k=el.dataset.field.slice(6);
  if(!numberKeys.includes(k)||this.example)return;
  this.values[k]=el.validity.valid?Number(el.value):null;
  el.setAttribute('aria-invalid',String(!el.validity.valid));
  const result=root.querySelector('[data-zakat-summary]');
  if(result)result.innerHTML=this.summary();
 }
}
