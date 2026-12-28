import {readCatalog} from './read-catalog.js';
export const wallCatalog = await readCatalog('./wall-catalog.json');
import './arabic-reading.js';
import {WallStudio,solarDark} from './wall-studio.js';
import {donationCode} from './sadaqah.js';
export const wallBoardTag=(() => {
const phrases={
 nl:'Klok|Volgend gebed|Gebedstijden|Islamitische datum|Suhoor en iftar|Jumu’ah|Laatste derde van de nacht|Dua van de dag|Indeling bewerken|Opslaan|Annuleren|Widget toevoegen|Breedte|Hoogte|Eerder|Later|Verwijderen|Volledig scherm|Sluiten|Nog geen widgets|Kies een widget|Geen tijden beschikbaar|Opslaan mislukt|Open widget|Afmetingen|Widgets',
 en:'Clock|Next prayer|Prayer times|Islamic date|Suhoor and iftar|Jumu’ah|Last third of the night|Dua of the day|Edit layout|Save|Cancel|Add block|Width|Height|Earlier|Later|Remove|Full screen|Close|No blocks yet|Choose a block|No times available|Could not save|Open block|Dimensions|Blocks',
 ar:'الساعة|الصلاة القادمة|مواقيت الصلاة|التاريخ الهجري|السحور والإفطار|الجمعة|الثلث الأخير من الليل|دعاء اليوم|تعديل التخطيط|حفظ|إلغاء|إضافة عنصر|العرض|الارتفاع|تقديم|تأخير|إزالة|ملء الشاشة|إغلاق|لا توجد عناصر بعد|اختر عنصرًا|لا توجد مواقيت متاحة|تعذّر الحفظ|فتح العنصر|الأبعاد|العناصر',
 fr:'Horloge|Prochaine prière|Horaires de prière|Date hégirienne|Suhoor et iftar|Jumu’ah|Dernier tiers de la nuit|Invocation du jour|Modifier la disposition|Enregistrer|Annuler|Ajouter un bloc|Largeur|Hauteur|Avancer|Reculer|Retirer|Plein écran|Fermer|Aucun bloc|Choisir un bloc|Horaires indisponibles|Échec de l’enregistrement|Ouvrir le bloc|Dimensions|Blocs',
 de:'Uhr|Nächstes Gebet|Gebetszeiten|Islamisches Datum|Suhur und Iftar|Jumu’ah|Letztes Nachtdrittel|Dua des Tages|Anordnung bearbeiten|Speichern|Abbrechen|Baustein hinzufügen|Breite|Höhe|Früher|Später|Entfernen|Vollbild|Schließen|Noch keine Bausteine|Baustein wählen|Keine Zeiten verfügbar|Speichern fehlgeschlagen|Baustein öffnen|Abmessungen|Bausteine',
 tr:'Saat|Sıradaki namaz|Namaz vakitleri|Hicri tarih|Sahur ve iftar|Cuma|Gecenin son üçte biri|Günün duası|Düzeni değiştir|Kaydet|İptal|Blok ekle|Genişlik|Yükseklik|Öne al|Geri al|Kaldır|Tam ekran|Kapat|Henüz blok yok|Bir blok seçin|Vakit bilgisi yok|Kaydedilemedi|Bloğu aç|Boyutlar|Bloklar',
 es:'Reloj|Próxima oración|Horarios de oración|Fecha islámica|Suhoor e iftar|Yumu’a|Último tercio de la noche|Dua del día|Editar diseño|Guardar|Cancelar|Añadir bloque|Ancho|Alto|Adelantar|Retrasar|Quitar|Pantalla completa|Cerrar|Aún no hay bloques|Elegir un bloque|Sin horarios|No se pudo guardar|Abrir bloque|Dimensiones|Bloques',
 id:'Jam|Salat berikutnya|Waktu salat|Tanggal Hijriah|Sahur dan iftar|Jumat|Sepertiga malam terakhir|Doa hari ini|Ubah tata letak|Simpan|Batal|Tambah blok|Lebar|Tinggi|Majukan|Mundurkan|Hapus|Layar penuh|Tutup|Belum ada blok|Pilih blok|Waktu belum tersedia|Gagal menyimpan|Buka blok|Ukuran|Blok',
 ur:'گھڑی|اگلی نماز|نماز کے اوقات|ہجری تاریخ|سحری اور افطار|جمعہ|رات کی آخری تہائی|آج کی دعا|ترتیب بدلیں|محفوظ کریں|منسوخ کریں|حصہ شامل کریں|چوڑائی|اونچائی|پہلے|بعد میں|ہٹائیں|پوری اسکرین|بند کریں|ابھی کوئی حصہ نہیں|حصہ منتخب کریں|اوقات دستیاب نہیں|محفوظ نہیں ہو سکا|حصہ کھولیں|پیمائش|حصے'
};
const originalLabels=['clock','next','prayers','hijri','ramadan','friday','night','dua'];
const kinds=Object.keys(wallCatalog.blocks);

const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const luminance=color=>{
 const rgb=color.slice(1).match(/../g).map(h=>parseInt(h,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
};
const ink=color=>{
 const level=luminance(color);
 return level>.22?'#151718':level>.179?'#000000':'#ffffff';
};
const contrastInk=(color,base)=>{
 const a=luminance(color),b=luminance(base);
 return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5?color:ink(base);
};
// Import saved rows once into the same free-positioned widget model used by the editor.
function initialDesign(state){
 const layout=(state.layout||[]).filter(row=>kinds.includes(row.kind));
 const base={layout:'panorama',theme:'inherit',mode:'inherit'};
 if(!layout.length||layout.map(w=>w.kind).join(',')==='clock,next,prayers'&&
    layout.every((w,i)=>w.width===i+1&&w.height===1)&&state.modules)return {...base,widgets:wallCatalog.panorama};
 const rows=[];
 for(const item of layout){
  const w=Math.min(3,Math.max(1,item.width||1)),h=Math.max(1,item.height||1);
  let row=rows.at(-1);
  if(!row||row.columns+w>3){row={columns:0,height:1,items:[]};rows.push(row);}
  row.items.push({kind:item.kind,w,x:row.columns});row.columns+=w;row.height=Math.max(h,row.height);
 }
 const height=rows.reduce((n,r)=>n+r.height,0),widgets=[];
 let y=0;
 for(const row of rows){
  for(const item of row.items)widgets.push({kind:item.kind,x:20+Math.floor(item.x*960/row.columns),
   y:Math.min(950,15+Math.floor(y*970/height)),w:Math.floor(item.w*960/row.columns)-10,
   h:Math.max(45,Math.floor(row.height*970/height)-10),look:'glass'});
  y+=row.height;
 }
 return {...base,layout:'free',dynamic:false,widgets};
}
const css=`
:host{display:block;container-type:inline-size;color:var(--ink);color-scheme:var(--scheme);font:1rem/1.45 system-ui,sans-serif}:host(:fullscreen){overflow:auto;background:var(--bg);padding:clamp(12px,3vw,44px)}
*{box-sizing:border-box}[hidden]{display:none!important}
button,select{font:inherit;color:var(--cardink);min-height:40px;padding:.4rem .8rem;border:1px solid var(--line);border-radius:8px;background:var(--card);cursor:pointer}button:disabled,select:disabled{opacity:.55;cursor:default}
button:focus-visible,select:focus-visible{outline:3px solid var(--focus);outline-offset:3px}.primary{background:var(--brand);color:var(--onbrand);border-color:transparent}
.readout{font:500 clamp(1.65rem,calc(11cqw * var(--zoom)),5rem)/1.12 Georgia,serif;letter-spacing:-.035em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.sub{display:block;margin-top:.4em;font-size:clamp(.84rem,3cqw,1.2rem)}.rows{display:grid;gap:.3em}.rows>div{display:flex;gap:.5em;justify-content:space-between;border-top:1px solid var(--line);padding-top:.25em}.rows time{font-weight:650;font-variant-numeric:tabular-nums}.quote{font:normal clamp(1.4rem,8cqw,3rem)/1.8 Georgia,serif}.meta{margin:0}
.donation-qr svg{display:block;width:min(100%,12rem);height:auto;margin:0 auto .65rem}.donation-qr+small{display:block;text-align:center;overflow-wrap:anywhere}dialog .donation-qr svg{width:min(100%,20rem)}
.wall-number{font:500 min(12cqw,26cqh)/1.22 Georgia,serif;font-variant-numeric:tabular-nums;margin-block:.1em}
.ws .sheet .wall-number{font-size:2rem}
.ws progress{display:block;width:100%;height:.38em;border:none;border-radius:1em;overflow:hidden;accent-color:var(--w-ac);margin-top:.5em}
.ws progress::-webkit-progress-bar{background:color-mix(in srgb,currentColor 15%,transparent)}
.ws progress::-webkit-progress-value{background:var(--w-ac);border-radius:1em}
.dial{position:relative;align-self:center;aspect-ratio:1;width:min(78cqw,78cqh);border:1px solid var(--w-ac);border-radius:50%;background:radial-gradient(circle,var(--w-bg) 59%,transparent 60%),repeating-conic-gradient(var(--w-ac) 0deg 1deg,transparent 1deg 30deg)}
.dial i{display:block;position:absolute;bottom:50%;left:49%;width:2%;height:28%;border-radius:4px;background:var(--w-fg);transform-origin:50% 100%;transform:rotate(var(--hour))}.dial i+i{height:40%;background:var(--w-ac);transform:rotate(var(--minute))}
.dial:after{content:'';position:absolute;inset:47%;border-radius:50%;background:var(--w-ac)}.sheet .dial{width:min(12rem,60vw)}
.week-strip,.wall-letters{display:flex;align-items:center;justify-content:space-evenly;gap:.12em;text-align:center}.week-strip span{font-size:min(3.75cqw,12cqh);padding:.5em .22em;flex:1;overflow:hidden;border-radius:.6em}
.week-strip b,.wall-letters b,.wall-reminders b{display:block;font:normal 1.65em/1.35 Georgia,serif}.week-strip [aria-current]{background:var(--w-ac);color:var(--w-on)}
.wall-letters b{font-size:min(17cqw,30cqh)}.wall-reminders{font-size:min(4cqw,7.5cqh);text-align:center}.wall-reminders span+span{display:block;margin-top:.35em}
dialog{max-width:min(90vw,56rem);min-width:min(80vw,38rem);border:1px solid var(--line);padding:1.4rem;border-radius:16px;background:var(--card);color:var(--cardink)}dialog::backdrop{background:#121719aa}dialog .readout{font-size:clamp(2rem,7vw,5rem)}dialog button{margin-top:1.2rem}
`;

class WallBoard extends HTMLElement {
 constructor(){
  super();this.readings=new Map();this.attachShadow({mode:'open'});this.shadowRoot.innerHTML='<style>'+css+'</style>';
  this.q=s=>this.shadowRoot.querySelector(s);
  this.studio=new WallStudio(this,escape,wallCatalog.panorama);
  this.media=matchMedia('(prefers-color-scheme: dark)');this.onMode=()=>this.paint();
 }
 connectedCallback(){this.media.addEventListener('change',this.onMode);this.timer=setInterval(()=>this.clocks(),1000);}
 disconnectedCallback(){this.studio.stop();this.media.removeEventListener('change',this.onMode);clearInterval(this.timer);}
 configure(state){
  const signature=JSON.stringify(state);
  if(this.last===signature)return;
  this.last=signature;
  this.state={...state,values:state.values||{},theme:state.theme||{},display:state.display?.widgets?state.display:initialDesign(state)};
  if(!this.state.available)this.state.available=kinds;
  this.toggleAttribute('data-passive',!this.saveDesign);
  this.lang=Object.hasOwn(phrases,state.language)?state.language:'en';
  this.words=phrases[this.lang].split('|');
  this.setAttribute('dir',['ar','ur'].includes(this.lang)?'rtl':'ltr');this.setAttribute('lang',this.lang);
  this.dayRingTime=new Intl.DateTimeFormat('en-GB',{timeZone:state.timezone,hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  this.makkahTime=new Intl.DateTimeFormat(this.lang,{timeZone:'Asia/Riyadh',hour:'2-digit',minute:'2-digit'});
  this.time=new Intl.DateTimeFormat(this.lang,{timeZone:state.timezone,hour:'2-digit',minute:'2-digit'});
  this.day=new Intl.DateTimeFormat(this.lang,{timeZone:state.timezone,weekday:'long',day:'numeric',month:'long'});
  this.paint();this.render();
 }
 paint(){
  if(!this.state)return;const theme=this.state.theme||{},dark=theme.mode==='sun'?solarDark(this.state.values,this.clockNow?.()||new Date(),this.media.matches):theme.mode==='dark'||(theme.mode==='auto'&&this.media.matches);
  const color=(key,fallback)=>/^#[0-9a-f]{6}$/i.test(theme[key])?theme[key]:fallback;
  const card=color(dark?'dark_card':'light_card',dark?'#192c25':'#ffffff'),bg=color(dark?'dark_bg':'light_bg',dark?'#101c18':'#f5f6f1'),brand=color('primary','#18483b');
  const accent=color('accent','#bf9c56');
  const colors={card,bg,ink:ink(bg),cardink:ink(card),brand,onbrand:ink(brand),accent,
   scheme:dark?'dark':'light',line:'color-mix(in srgb,'+card+' 74%,'+ink(card)+')',focus:contrastInk(accent,card)};
  for(const [key,value] of Object.entries(colors))this.style.setProperty('--'+key,value);
  this.onPalette?.(colors);
  this.studio.paint();
 }
 label(kind){
  if(kind.startsWith('sadaqah_')){
   const names={nl:['Eenmalig doneren','Maandelijks doneren'],en:['Donate once','Donate monthly'],ar:['تبرع لمرة واحدة','تبرع شهرياً'],fr:['Don ponctuel','Don mensuel'],de:['Einmalig spenden','Monatlich spenden'],tr:['Tek seferlik bağış','Aylık bağış'],es:['Donación única','Donación mensual'],id:['Donasi sekali','Donasi bulanan'],ur:['ایک بار عطیہ','ماہانہ عطیہ']};
   return 'IHHNL · '+names[this.lang][kind==='sadaqah_once'?0:1];
  }
  return wallCatalog.labels[kind]?this.word(kind):this.words[originalLabels.indexOf(kind)]||kind;
 }
 word(key){return wallCatalog.labels[key]?.[wallCatalog.locales.indexOf(this.lang)]||key;}
 widgetGroup(kind){
  return wallCatalog.blocks[kind]?.group||({
   profiles:'family',leaderboard:'family',status:'prayer',arch:'prayer',prayer_span:'prayer',
   iqama_left:'prayer',sunrise_left:'prayer',fast_wake:'fasting',fast_span:'fasting',
   night_left:'fasting',verse_wake:'quran',radio:'quran',studio:'quran',live_makkah:'quran',
   live_madinah:'quran',kahf_left:'quran',verse_next:'quran',letters_three:'learning',dhikr_three:'learning'
  })[kind]||'time';
 }
 readingKey(kind){return [this.state.date,this.lang,!!(this.state.phonetic??this.state.values?.[kind]?.phonetic)].join('/');}
 async loadReading(kind){
  const key=this.readingKey(kind),old=this.readings.get(kind);
  if(old?.key===key&&(!old.failedAt||Date.now()-old.failedAt<60000))return;
  const state={key};this.readings.set(kind,state);
  const phonetic=this.state.phonetic??this.state.values?.[kind]?.phonetic;
  const day=Math.floor(Date.parse(this.state.date+'T00:00Z')/86400000),lang=this.lang;
  const load=async(tag,file)=>{
   if(!customElements.get(tag)){
    if(window.NOORHUB_DEMO_LOAD)await window.NOORHUB_DEMO_LOAD(file);
    else await import('./cards/'+file);
   }
   return customElements.get(tag);
  };
  try{
   if(kind==='hadith'&&!['nl','ar'].includes(lang))await load('noorhub-hadith-library','hadith-library.js');
   const type=kind==='ayah'?await load('koran-vers-dag-card','koran-vers-dag-card-v4.js'):await load('hadeeth-dag-card','hadeeth-dag-card-v2.js');
   state.row=await type.wallReading(day,lang,phonetic);
  }catch{state.failedAt=Date.now();}
  if(this.readings.get(kind)!==state||this.readingKey(kind)!==key)return;
  for(const node of this.shadowRoot.querySelectorAll('[data-reading="'+kind+'"]'))node.innerHTML=this.readingText(kind);
 }
 readingText(kind){
  const cached=this.readings.get(kind);
  if(cached?.key!==this.readingKey(kind)||!cached.row)return cached?.failedAt?escape(this.word('unavailable')):'…';
  const r=cached.row;
  return '<p class="verse" lang="ar" dir="rtl">'+escape(r.arabic)+'</p>'+
   (r.roman?'<p class="passage" lang="ar-Latn" dir="ltr">'+escape(r.roman)+'</p>':'')+
   (r.text?'<p class="passage" lang="'+escape(r.language)+'" dir="auto">'+escape(r.text)+'</p>':'')+
   '<small class="reading-ref">'+escape(r.reference)+' · '+escape(r.credit)+'</small>'+
   (kind==='ayah'&&r.roman?'<small class="reading-ref">Quran JSON · CC BY-SA 4.0</small>':'');
 }
 prayer(name){const names={fajr:'Fajr',dhuhr:'Dhuhr',asr:'Asr',maghrib:'Maghrib',isha:'Isha'};
  const ar={fajr:'الفجر',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'};
  const ur={fajr:'فجر',dhuhr:'ظہر',asr:'عصر',maghrib:'مغرب',isha:'عشاء'};
  return ((this.lang==='ar'?ar:this.lang==='ur'?ur:names)[name]||'—');}
 fmt(value){if(!value)return '—';if(/^\d{2}:\d{2}$/.test(value))return value;const d=new Date(value);return Number.isFinite(+d)?this.time.format(d):'—';}
 metric(kind){
  const v=this.state.values,now=this.clockNow?.()||new Date(),day=Date.parse(this.state.date+'T00:00Z');
  const missing='<small>'+escape(this.word('unscheduled'))+'</small>';
  const main=(title,hint='')=>'<div class="wall-number" dir="auto">'+escape(title)+'</div><small>'+escape(hint)+'</small>';
  const meter=(start,end,title,hint)=>Number.isFinite(start)&&end>start?
    main(title,hint)+'<progress data-span-start="'+start+'" data-span-end="'+end+'" value="0" max="1" aria-label="'+escape(this.label(kind))+'"></progress>':missing;
  if(kind==='analog')return '<div class="dial" role="img" data-hands dir="ltr"><i></i><i></i></div>';
  if(kind==='makkah_time')return '<div class="wall-number" data-makkah dir="ltr"></div>';
  if(kind==='week_strip'){
   const weekday=new Intl.DateTimeFormat(this.lang,{weekday:'short',timeZone:'UTC'});
   const monday=day-(new Date(day).getUTCDay()+6)%7*86400000;
   return '<div class="week-strip">'+Array.from({length:7},(_,i)=>{
    const date=new Date(monday+i*86400000);
    return '<span '+(+date===day?'aria-current="date"':'')+'>'+weekday.format(date)+'<b>'+date.getUTCDate()+'</b></span>';
   }).join('')+'</div>';
  }
  if(kind==='year_progress'){
   const year=new Date(day).getUTCFullYear(),start=Date.UTC(year,0,1),end=Date.UTC(year+1,0,1);
   const elapsed=1+(day-start)/86400000,total=(end-start)/86400000;
   return main(elapsed+' / '+total,year)+'<progress value="'+elapsed+'" max="'+total+'" aria-label="'+year+'"></progress>';
  }
  if(kind==='letters_three'||kind==='dhikr_three'){
   const letters=kind==='letters_three',source=letters?Object.entries(wallCatalog.letters):Object.values(wallCatalog.dhikr);
   return '<div class="'+(letters?'wall-letters':'wall-reminders')+'">'+[0,1,2].map(n=>{
    const [arabic,roman]=source[(Math.abs(Math.floor(day/86400000))+n)%source.length];
    return '<span><b lang="ar" dir="rtl">'+escape(arabic)+'</b>'+((letters||this.state.phonetic||v.dhikr?.phonetic)?'<small dir="ltr">'+escape(roman)+'</small>':'')+'</span>';
   }).join('')+'</div>';
  }
  if(kind==='verse_next'){
   const time=new Intl.DateTimeFormat('en-GB',{timeZone:this.state.timezone,hourCycle:'h23',hour:'2-digit',minute:'2-digit'}).format(now);
   const item=(v.verse_plan||[]).filter(r=>r.time>=time).sort((a,b)=>a.time.localeCompare(b.time))[0];
   return item?main(this.fmt(item.time),item.verse):missing;
  }
  if(kind==='daylight'||kind==='fast_span'){
   const at=name=>v.prayers?.find(e=>e.name===name)?.start;
   const a=kind==='daylight'?v.sunrise:at('fajr'),z=at('maghrib'),start=Date.parse(a),end=Date.parse(z);
   const minutes=Math.round((end-start)/60000);
   return meter(start,end,Math.floor(minutes/60)+' h '+String(minutes%60).padStart(2,'0')+' min',this.fmt(a)+' – '+this.fmt(z));
  }
  if(kind==='prayer_span'){
   const a=v.previous,z=v.next;
   return meter(Date.parse(a?.start),Date.parse(z?.start),this.prayer(a?.name)+' · '+this.prayer(z?.name),this.fmt(a?.start)+' – '+this.fmt(z?.start));
  }
  const time=({iqama_left:v.iqama?.start,sunrise_left:v.next_sunrise,kahf_left:v.kahf,night_left:v.night})[kind];
  if(!(Date.parse(time)>=+now))return missing;
  return '<div class="wall-number" dir="ltr" data-until="'+escape(time)+'"></div><small>'+
   escape((kind==='iqama_left'?this.prayer(v.iqama.name)+' · ':'')+this.fmt(time))+'</small>';
 }
 content(kind){
  if(['analog','makkah_time','week_strip','year_progress','daylight','fast_span','prayer_span','iqama_left','sunrise_left','kahf_left','night_left','letters_three','dhikr_three','verse_next'].includes(kind))return this.metric(kind);
  const v=this.state.values||{},large=s=>'<div class="readout">'+escape(s)+'</div>',sub=s=>'<small class="sub">'+escape(s)+'</small>';
  if(kind==='sadaqah_once'||kind==='sadaqah_month'){
   const {url,svg}=donationCode(this.lang,kind==='sadaqah_once'?'once':'month');
   return '<div class="donation-qr">'+svg+'</div><small dir="ltr">'+escape(url)+'</small>';
  }
  const day=new Date(this.state.date+'T12:00Z'),ordinal=Math.floor(day.getTime()/86400000);
  if(kind==='date')return large(new Intl.DateTimeFormat(this.lang,{timeZone:'UTC',calendar:'gregory',day:'numeric',month:'long'}).format(day))+sub(new Intl.DateTimeFormat(this.lang,{timeZone:'UTC',weekday:'long',year:'numeric',calendar:'gregory'}).format(day));
  if(kind==='journey'){
   const j=v.journey;
   if(!j)return large('—');
   const elapsed=Math.floor((Date.parse(this.state.date)-Date.parse(j.start))/86400000);
   return large(j.percent+'%')+sub(Math.min(j.days,Math.max(0,elapsed+1))+' / '+j.days);
  }
  if(kind==='ayah'||kind==='hadith')return '<div data-reading="'+kind+'">'+this.readingText(kind)+'</div>';
  if(kind==='countdown'||kind==='iftar_countdown'){
   const item=v[kind];
   if(kind==='iftar_countdown'&&item?.season===false)return sub(this.word('offseason'));
   return item?.start?'<div class="readout countdown" dir="ltr" data-until="'+escape(item.start)+'"></div>'+sub((kind==='countdown'?this.prayer(item.name)+' · ':'')+this.fmt(item.start)):sub(this.words[21]);
  }
  if(kind==='iqama')return v.iqama?large(this.fmt(v.iqama.start))+sub(this.prayer(v.iqama.name)):sub(this.words[21]);
  if(kind==='sunrise')return v.sunrise?large(this.fmt(v.sunrise)):sub(this.words[21]);
  if(['kahf','suhoor_wake','tahajjud_wake'].includes(kind)){
   const when=new Date(v[kind]||NaN);
   return Number.isFinite(+when)?large(this.fmt(when))+sub(this.day.format(when)):sub(this.word('unscheduled'));
  }
  if(kind==='focus')return '<div class="focus-state"><i class="'+(v.focus?'on':'off')+'"></i>'+escape(this.word(v.focus?'blocked':'free'))+'</div>';
  if(kind==='verse_plan')return v.verse_plan?.length?'<div class="rows plan">'+v.verse_plan.map(r=>'<div><span dir="ltr">'+escape(r.verse)+'</span><time>'+escape(this.fmt(r.time))+'</time></div>').join('')+'</div>':sub(this.word('empty_plan'));
  if(kind==='dhikr'||kind==='letter'){
   const choices=kind==='dhikr'?Object.values(wallCatalog.dhikr):Object.entries(wallCatalog.letters);
   const [arabic,roman]=choices[((ordinal%choices.length)+choices.length)%choices.length];
   return '<div class="quote" lang="ar" dir="rtl">'+escape(arabic)+'</div>'+((kind==='letter'||(this.state.phonetic??v.dhikr?.phonetic))?'<span dir="ltr" lang="ar-Latn">'+escape(roman)+'</span>':'');
  }
  if(kind==='clock')return '<div class="readout" data-clock></div><small class="sub" data-date></small>';
  if(kind==='next')return large(this.prayer(v.next?.name))+sub(this.fmt(v.next?.start));
  if(kind==='prayers')return v.prayers?.length?'<div class="rows">'+v.prayers.map(p=>'<div><span>'+escape(this.prayer(p.name))+'</span><time>'+escape(this.fmt(p.start))+'</time></div>').join('')+'</div>':sub(this.words[21]);
  if(kind==='ramadan')return '<div class="rows">'+['fajr','maghrib'].map(n=>'<div><span>'+this.prayer(n)+'</span><time>'+escape(this.fmt(v.ramadan?.[n]))+'</time></div>').join('')+'</div>';
  if(kind==='hijri'){const h=v.hijri;return large(h?[h.day,h.month,h.year].map(n=>Number(n).toLocaleString(this.lang,{useGrouping:false})).join(' / '):'—');}
  if(kind==='dua')return '<div class="quote" lang="ar" dir="rtl">'+escape(v.dua?.arabic||'—')+'</div>'+window.NoorHubReading.html(this.state.phonetic??!!v.dua?.transliteration,v.dua?.arabic,v.dua?.transliteration)+sub(v.dua?.source||'');
  return large(this.fmt(v[kind]));
 }
 clocks(){if(!this.time)return;const now=this.clockNow?.()||new Date();this.studio.tick();
  for(const el of this.shadowRoot.querySelectorAll('[data-until]')){
   const seconds=Math.max(0,Math.ceil((Date.parse(el.dataset.until)-now.getTime())/1000));
   el.textContent=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  }
  const currentMinute=Math.floor(+now/60000);
  if(this.lastMetricMinute!==currentMinute){
   this.lastMetricMinute=currentMinute;
   for(const node of this.shadowRoot.querySelectorAll('[data-kind="moon_phase"] .face'))node.innerHTML=this.studio.metricCard('moon_phase');
   for(const node of this.shadowRoot.querySelectorAll('[data-kind="verse_next"] .inner'))node.innerHTML=this.metric("verse_next");
  }
  const rings=this.shadowRoot.querySelectorAll('[data-day-ring]');
  if(rings.length){
   const value=this.dayRingTime.format(now),[h,m,s]=value.split(':').map(Number);
   for(const ring of rings){
    ring.style.setProperty('--done',((h*3600+m*60+s)/864)+'%');
    ring.querySelector('time').textContent=value;
   }
  }
  for(const el of this.shadowRoot.querySelectorAll('[data-makkah]')){
   const time=this.makkahTime.format(now);if(el.textContent!==time)el.textContent=time;
  }
  for(const el of this.shadowRoot.querySelectorAll('[data-hands]')){
   const stamp=Math.floor(+now/60000);
   if(el.dataset.stamp===String(stamp))continue;
   el.dataset.stamp=stamp;
   const parts=new Intl.DateTimeFormat('en-GB',{timeZone:this.state.timezone,hourCycle:'h23',hour:'2-digit',minute:'2-digit'}).formatToParts(now);
   const hours=Number(parts.find(p=>p.type==='hour').value),minutes=Number(parts.find(p=>p.type==='minute').value);
   el.style.setProperty('--hour',((hours%12)*30+minutes*.5)+'deg');el.style.setProperty('--minute',(minutes*6)+'deg');
   el.setAttribute('aria-label',this.time.format(now));
  }
  for(const el of this.shadowRoot.querySelectorAll('[data-span-start]')){
   const {spanStart:start,spanEnd:end}=el.dataset;
   el.value=Math.min(1,Math.max(0,(+now-start)/(end-start)));
  }
  for(const el of this.shadowRoot.querySelectorAll('[data-clock]')){
   const time=this.time.format(now);if(el.textContent!==time)el.textContent=time;
  }
  for(const el of this.shadowRoot.querySelectorAll('[data-date]')){
   const date=this.day.format(now);if(el.textContent!==date)el.textContent=date;
  }
 }
 render(){this.studio.render();this.clocks();}
 closeOverlay(){
  if(!this.hasAttribute('data-wide'))return;
  this.removeAttribute('data-wide');
  const root=this.studio.root;
  if(root.hasAttribute('popover')){
   if(root.isConnected&&root.matches(':popover-open'))root.hidePopover();
   root.removeAttribute('popover');
  }
  document.removeEventListener('keydown',this.escapeOverlay);
 }
 async exitBoard(){
  this.closeOverlay();
  // Inside nested HA shadow roots document.fullscreenElement can be the
  // outer app. Only exit fullscreen if this board owns it.
  if(this.getRootNode().fullscreenElement===this){
   try{await document.exitFullscreen();}catch{return;}
  }
  this.studio.q('.external [data-cmd=full]')?.focus({preventScroll:true});
 }
 async action(name){
  if(name!=='fullscreen'||!this.saveDesign||this.hasAttribute('data-wide'))return;
  try{await this.requestFullscreen();}
  catch{
   if(!this.isConnected)return;
   // Some tablet browsers and embedded webviews disallow native fullscreen.
   // Keep the existing board mounted so playback and edit previews survive.
   this.setAttribute('data-wide','');
   const root=this.studio.root;
   if(root.showPopover){
    root.setAttribute('popover','manual');
    try{root.showPopover();}catch{root.removeAttribute('popover');}
   }
   this.escapeOverlay=e=>{
    if(e.key==='Escape'&&!this.studio.q('.sheet')?.open){e.preventDefault();this.exitBoard();}
   };
   document.addEventListener('keydown',this.escapeOverlay);
  }
  this.studio.q('.exit-wide')?.focus({preventScroll:true});
 }
}
WallBoard.studio=WallStudio;
WallBoard.solarDark=solarDark;
// HA can load a newer dashboard in a document that still has the previous
// board registered. A custom element cannot be redefined. Keep the existing
// view alive and give this module its own board, controls and preview.
const base='noorhub-wall-board';
let tag=base;
for(let i=2;customElements.get(tag);i++)tag=base+'-'+i;
customElements.define(tag,WallBoard);
return tag;
})();
