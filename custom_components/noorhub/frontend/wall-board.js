import {readCatalog} from './read-catalog.js';
export const wallCatalog = await readCatalog('./wall-catalog.json');
import './arabic-reading.js';
import {WallStudio,solarDark} from './wall-studio.js';
import {donationCode} from './sadaqah.js';
(() => {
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
const css=`
:host([data-tv]) .tools{display:none}
:host([data-tv]) .canvas{grid-auto-rows:minmax(clamp(8rem,29vh,24rem),auto)}
:host([data-tv]) .tile{font-size:clamp(1.05rem,2.1vw,2.25rem);pointer-events:none}
:host([data-tv]) .tile h3{font-size:clamp(1rem,1.45vw,1.8rem)}
:host{display:block;container-type:inline-size;color:var(--ink);color-scheme:var(--scheme);font:1rem/1.45 system-ui,sans-serif}:host(:fullscreen){overflow:auto;background:var(--bg);padding:clamp(12px,3vw,44px)}
*{box-sizing:border-box}[hidden]{display:none!important}.tools,.inspector,.library{display:flex;align-items:center;gap:.55rem;flex-wrap:wrap}.tools{justify-content:flex-end;margin-bottom:1rem}
button,select{font:inherit;color:var(--cardink);min-height:40px;padding:.4rem .8rem;border:1px solid var(--line);border-radius:8px;background:var(--card);cursor:pointer}button:disabled,select:disabled{opacity:.55;cursor:default}
button:focus-visible,select:focus-visible,.tile:focus-visible{outline:3px solid var(--focus);outline-offset:3px}.primary{background:var(--brand);color:var(--onbrand);border-color:transparent}
.canvas{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(.6rem,1.1vw,1.25rem);grid-auto-rows:minmax(8rem,auto)}
.tile{position:relative;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;isolation:isolate;grid-column:span var(--w);grid-row:span var(--h);min-width:0;min-height:calc(var(--h)*8rem);--tile-pad:clamp(.85rem,1.6vw,1.35rem);padding:var(--tile-pad);background:var(--card);color:var(--cardink);border:1px solid var(--line);border-radius:14px;cursor:pointer;container-type:inline-size}
.tile.selected{outline:3px solid var(--focus);outline-offset:-3px}.tile.dragover{box-shadow:inset 4px 0 var(--focus)}.tile>*{position:relative;z-index:1}
:host(:not([signature])) .tile{border-top:2px solid var(--accent)}
:host(:not([signature])) .glyph{background:var(--brand);color:var(--onbrand);border-color:transparent}
.tile h3{display:flex;align-items:center;gap:.55rem;margin:0 0 .65rem;font:600 clamp(.9rem,4cqw,1.15rem)/1.25 system-ui}.glyph{display:inline-grid;place-items:center;flex:none;width:1.55em;height:1.55em;border-radius:6px;border:1px solid currentColor}
.readout{font:500 clamp(1.65rem,calc(11cqw * var(--zoom)),5rem)/1.12 Georgia,serif;letter-spacing:-.035em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.sub{display:block;margin-top:.4em;font-size:clamp(.84rem,3cqw,1.2rem)}.rows{display:grid;gap:.3em}.rows>div{display:flex;gap:.5em;justify-content:space-between;border-top:1px solid var(--line);padding-top:.25em}.rows time{font-weight:650;font-variant-numeric:tabular-nums}.quote{font:normal clamp(1.4rem,8cqw,3rem)/1.8 Georgia,serif}.meta{margin:0}.inspector,.library{margin:1rem 0;padding:.85rem 1rem;background:var(--card);color:var(--cardink);border:1px solid var(--line);border-radius:12px}.inspector h3{margin:0;margin-inline-end:auto}.inspector label{display:flex;align-items:center;gap:.35rem}.empty{padding:1.3rem;border:1px dashed var(--line);border-radius:12px}.library strong{display:block;width:100%;font-size:.87rem}.pieces{display:flex;gap:.45rem;flex-wrap:wrap}.pieces button{display:inline-flex;align-items:center;gap:.45em;min-height:44px;background:var(--bg);color:var(--ink)}.pieces button span{font-size:1.2em}.pieces button:hover{border-color:var(--brand)}.inspector h3{font-size:1rem}
:host([signature=makkah]){--wall-pattern:repeating-linear-gradient(45deg,transparent 0 11px,#dac17c30 11px 12px)}
:host([signature=madinah]){--wall-pattern:repeating-radial-gradient(ellipse at 100% 110%,transparent 0 13px,#d2ddb533 14px 15px,transparent 16px 27px)}
:host([signature=ramadan]){--wall-pattern:radial-gradient(circle,#efd18d77 1px,transparent 1.5px)}
:host([signature=makkah]) .tile{border:1px solid #aa9158;border-radius:5px;background:linear-gradient(145deg,var(--card) 55%,color-mix(in srgb,var(--card) 85%,#a88a47))}:host([signature=makkah]) .tile h3{color:#fff3d4;background:#292722;border-bottom:3px double #c5a462}
:host([signature=madinah]) .tile{border-color:#839b7b;border-radius:30px 30px 15px 15px;background:linear-gradient(160deg,var(--card) 50%,color-mix(in srgb,var(--card) 85%,#5d997f))}:host([signature=madinah]) .tile h3{color:#f4f6db;background:#205341;border-bottom:2px solid #acc293}
:host([signature=ramadan]) .tile{border-color:#9da8c2;border-radius:20px;background:radial-gradient(at 100% 100%,color-mix(in srgb,var(--card) 83%,#25345b),var(--card) 68%)}:host([signature=ramadan]) .tile h3{color:#ffebc1;background:#202c46;border-bottom:2px solid #d9b970}
:host([signature]) .tile h3{margin:calc(-1 * var(--tile-pad)) calc(-1 * var(--tile-pad)) .8rem;padding:.7rem 1rem;background-image:var(--nh-ornament,var(--wall-pattern));background-size:auto 100%;background-position:right;background-repeat:no-repeat}
:host([signature=madinah]) .glyph{border-radius:50% 50% 5px 5px}:host([signature=ramadan]) .glyph{border-radius:50%}:host([signature=makkah]) .glyph{border-radius:2px}
.groups{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));width:100%;gap:1rem}.block-group{border-inline-start:3px solid color-mix(in srgb,var(--brand) 55%,var(--line));padding-inline-start:.85rem}.block-group h4{margin:0 0 .45rem;font-size:.95rem}.pieces button span{color:inherit;opacity:.8}.countdown{font-variant-numeric:tabular-nums;letter-spacing:-.05em}.verse,.passage{margin:.35em 0;overflow-wrap:anywhere}.verse{font:normal clamp(1.3rem,5cqw,2rem)/1.8 var(--nh-arabic-font,serif)}.tile .verse,.tile .passage{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:calc(2 * var(--h));overflow:hidden}.reading-ref{display:block;color:inherit;opacity:.78}.focus-state{display:flex;align-items:center;gap:.55em;font-weight:650}.focus-state i{width:.75em;height:.75em;border-radius:50%;border:2px solid currentColor}.focus-state .on{background:currentColor}.tile .plan>div:nth-child(n+5){display:none}dialog{max-height:85dvh;overflow:auto}
.donation-qr svg{display:block;width:min(100%,12rem);height:auto;margin:0 auto .65rem}.donation-qr+small{display:block;text-align:center;overflow-wrap:anywhere}dialog .donation-qr svg{width:min(100%,20rem)}
dialog{max-width:min(90vw,56rem);min-width:min(80vw,38rem);border:1px solid var(--line);padding:1.4rem;border-radius:16px;background:var(--card);color:var(--cardink)}dialog::backdrop{background:#121719aa}dialog .readout{font-size:clamp(2rem,7vw,5rem)}dialog button{margin-top:1.2rem}
@container(max-width:620px){.canvas{grid-template-columns:repeat(2,minmax(0,1fr))}.tile{grid-column:span min(var(--w),2);--tile-pad:.9rem}.tile[data-w="3"]{grid-column:1/-1}.inspector label{flex-wrap:wrap}}
@container(max-width:380px){.canvas{grid-template-columns:minmax(0,1fr)}.tile{grid-column:1/-1}}
`;

class WallBoard extends HTMLElement {
 constructor(){
  super();this.readings=new Map();this.attachShadow({mode:'open'});this.shadowRoot.innerHTML='<style>'+css+'</style><div class="tools"></div><div class="library"></div><div class="inspector"></div><div class="canvas"></div><p role="status"></p><dialog><h2></h2><div class="detail"></div><button data-a="close"></button></dialog>';
  this.q=s=>this.shadowRoot.querySelector(s);
  this.studio=new WallStudio(this,escape,wallCatalog.panorama);
  this.media=matchMedia('(prefers-color-scheme: dark)');this.onMode=()=>this.paint();
  this.shadowRoot.addEventListener('click',e=>{const el=e.target.closest('[data-a],[data-tile]');if(el)this.action(el.dataset.a||'tile',el.dataset.tile||el.dataset.new);});
  this.shadowRoot.addEventListener('keydown',e=>{if(e.target.matches('[data-tile]')&&[' ','Enter'].includes(e.key)){e.preventDefault();this.action('tile',e.target.dataset.tile);}});
  this.shadowRoot.addEventListener('change',e=>{const size=e.target.dataset.size;if(size&&this.draft){this.draft.find(b=>b.kind===this.selected)[size]=Number(e.target.value);this.render();this.q('[data-size="'+size+'"]')?.focus();}});
  this.shadowRoot.addEventListener('dragstart',e=>{const el=e.target.closest('[data-tile],[data-new]');if(!this.draft||!el)return;this.drag=el.dataset.tile||el.dataset.new;e.dataTransfer.setData('text/plain',this.drag);e.dataTransfer.effectAllowed='move';});
  this.shadowRoot.addEventListener('dragover',e=>{if(this.drag&&e.target.closest('.canvas'))e.preventDefault();});
  this.shadowRoot.addEventListener('drop',e=>{const el=e.target.closest('[data-tile]');if(this.drag&&this.draft&&e.target.closest('.canvas')){e.preventDefault();const kind=this.drag;this.drag=null;if(!this.draft.some(b=>b.kind===kind))this.add(kind,el?.dataset.tile);else if(el)this.move(kind,el.dataset.tile);}});
  this.shadowRoot.addEventListener('dragend',()=>{this.drag=null;});
 }
 connectedCallback(){this.media.addEventListener('change',this.onMode);this.timer=setInterval(()=>this.clocks(),1000);}
 disconnectedCallback(){this.studio.stop();this.media.removeEventListener('change',this.onMode);clearInterval(this.timer);}
 configure(state,save){
  const signature=JSON.stringify(state);this.save=save;
  if(this.last===signature)return;
  this.last=signature;this.state=state;
  this.toggleAttribute('paired',!!state.paired);
  this.lang=Object.hasOwn(phrases,state.language)?state.language:'en';
  this.words=phrases[this.lang].split('|');
  this.setAttribute('dir',['ar','ur'].includes(this.lang)?'rtl':'ltr');this.setAttribute('lang',this.lang);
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
  if(['makkah','madinah','ramadan','hijaz'].includes(theme.preset))this.setAttribute('signature',theme.preset);else this.removeAttribute('signature');
 }
 label(kind){
  if(kind.startsWith('sadaqah_')){
   const names={nl:['Eenmalig doneren','Maandelijks doneren'],en:['Donate once','Donate monthly'],ar:['تبرع لمرة واحدة','تبرع شهرياً'],fr:['Don ponctuel','Don mensuel'],de:['Einmalig spenden','Monatlich spenden'],tr:['Tek seferlik bağış','Aylık bağış'],es:['Donación única','Donación mensual'],id:['Donasi sekali','Donasi bulanan'],ur:['ایک بار عطیہ','ماہانہ عطیہ']};
   return 'IHHNL · '+names[this.lang][kind==='sadaqah_once'?0:1];
  }
  return wallCatalog.labels[kind]?this.word(kind):this.words[originalLabels.indexOf(kind)];
 }
 word(key){return wallCatalog.labels[key]?.[wallCatalog.locales.indexOf(this.lang)]||key;}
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
 content(kind){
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
  for(const el of this.shadowRoot.querySelectorAll('[data-clock]')){
   const time=this.time.format(now);if(el.textContent!==time)el.textContent=time;
  }
  for(const el of this.shadowRoot.querySelectorAll('[data-date]')){
   const date=this.day.format(now);if(el.textContent!==date)el.textContent=date;
  }
 }
 btn(action,index,disabled=false,primary=false){return `<button data-a="${action}" ${disabled?'disabled':''} class="${primary?'primary':''}">${escape(this.words[index])}</button>`;}
 visible(){
  // Keep seasonal blocks in the saved layout and the editor all year.
  return (this.draft||this.state.layout||[]).filter(b=>kinds.includes(b.kind)
   &&(this.draft||this.state.ramadanVisible!==false||wallCatalog.blocks[b.kind].module!==2)
   &&(!this.state.available||this.state.available.includes(b.kind)));
 }
 render(){
  this.studio.render();
  if(this.studio.active){
   this.q('.canvas').replaceChildren();this.q('.library').replaceChildren();
   this.q('.inspector').replaceChildren();this.q('.tools').replaceChildren();
   this.clocks();return;
  }
  const edit=!!this.draft,blocks=this.visible(),w=this.words,available=this.state.available||[];
  if(!blocks.some(b=>b.kind===this.selected))this.selected=blocks[0]?.kind;
  this.q('.tools').innerHTML=(this.saveDesign&&!edit?'<button class="primary" data-a="studio">Wall Display 2.0</button>':'')+(this.save?(edit?this.btn('save',9,this.busy,true)+this.btn('cancel',10,this.busy):this.btn('edit',8,false,true)):'')+this.btn('fullscreen',17);
  const remaining=available.filter(k=>kinds.includes(k)&&!blocks.some(b=>b.kind===k));
  const lib=this.q('.library');lib.hidden=!edit||!remaining.length;
  const groups={};for(const k of remaining)(groups[wallCatalog.blocks[k].group]??=[]).push(k);
  lib.innerHTML=lib.hidden?'':'<strong>'+escape(w[11])+'</strong><div class="groups">'+Object.entries(groups).map(([group,items])=>
   '<section class="block-group"><h4>'+escape(this.word(group))+'</h4><div class="pieces">'+items.map(k=>
    '<button draggable="true" data-a="add" data-new="'+k+'"><span aria-hidden="true">'+wallCatalog.blocks[k].icon+'</span>'+escape(this.label(k))+'</button>').join('')+'</div></section>').join('')+'</div>';
  this.q('.canvas').innerHTML=blocks.map(b=>{
   const name=escape(this.label(b.kind));
   return `<article tabindex="0" role="button" aria-label="${name}" data-tile="${b.kind}" data-w="${b.width}" draggable="${edit}" class="tile ${edit&&b.kind===this.selected?'selected':''}" style="--w:${b.width};--h:${b.height};--zoom:${(b.height+3)/4}"><h3><span class="glyph" aria-hidden="true">${wallCatalog.blocks[b.kind].icon}</span>${name}</h3><div>${this.content(b.kind)}</div></article>`;
  }).join('')||'<p class="empty">'+escape(w[19])+'</p>';
  const box=this.q('.inspector'),idx=blocks.findIndex(b=>b.kind===this.selected),b=blocks[idx];box.hidden=!edit||!b;
  const dimension=(key,label)=>'<label>'+escape(w[label])+'<select data-size="'+key+'">'+[1,2,3].map(n=>'<option '+(b[key]===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
  box.innerHTML=box.hidden?'':'<h3>'+escape(this.label(b.kind))+'</h3>'+dimension('width',12)+dimension('height',13)+this.btn('earlier',14,idx===0)+this.btn('later',15,idx===blocks.length-1)+this.btn('remove',16);
  this.q('dialog button').textContent=w[18];if(this.q('dialog').open){if(blocks.some(b=>b.kind===this.detail))this.q('.detail').innerHTML=this.content(this.detail);else this.q('dialog').close();}
  this.clocks();
  for(const {kind} of blocks)if(kind==='ayah'||kind==='hadith')this.loadReading(kind);
 }
 add(kind,before){
  if(!this.state.available?.includes(kind)||this.draft.some(b=>b.kind===kind))return;
  const index=this.draft.findIndex(b=>b.kind===before);this.draft.splice(index<0?this.draft.length:index,0,{kind,width:['ayah','hadith','verse_plan'].includes(kind)?2:1,height:1});
  this.selected=kind;this.render();this.q('[data-tile="'+kind+'"]')?.focus({preventScroll:true});
 }
 move(kind,target){
  const from=this.draft.findIndex(b=>b.kind===kind),to=this.draft.findIndex(b=>b.kind===target);
  if(from<0||to<0||from===to)return;
  this.draft.splice(to,0,this.draft.splice(from,1)[0]);this.selected=kind;this.drag=null;this.render();this.q('[data-tile="'+kind+'"]')?.focus();
 }
 async action(a,kind){
  if(this.busy)return;this.q('[role=status]').textContent='';
  if(a==='studio'){this.studio.open();return;}
  if(a==='fullscreen'){try{if(document.fullscreenElement)await document.exitFullscreen();else await this.requestFullscreen();}catch{}return;}
  if(a==='close'){this.q('dialog').close();return;}
  if(a==='tile'&&!this.draft){this.detail=kind;this.q('dialog h2').textContent=this.label(kind);this.q('.detail').innerHTML=this.content(kind);this.clocks();this.q('dialog').showModal();return;}
  if(a==='edit'&&this.studio.active){this.studio.open();return;}
  if(a==='edit'&&this.save)this.draft=(this.state.layout||[]).map(b=>({...b}));
  else if(a==='cancel')this.draft=null;
  else if(!this.draft)return;
  else if(a==='tile')this.selected=kind;
  else if(a==='add'){this.add(kind);return;}
  else if(a==='remove')this.draft=this.draft.filter(b=>b.kind!==this.selected);
  else if(a==='earlier'||a==='later'){const blocks=this.visible(),idx=blocks.findIndex(b=>b.kind===this.selected);this.move(this.selected,blocks[idx+(a==='later'?1:-1)]?.kind);return;}
  else if(a==='save'&&this.save){this.busy=true;this.render();try{if(await this.save(this.draft)){this.state.layout=this.draft;this.draft=null;}else this.q('[role=status]').textContent=this.words[22];}catch{this.q('[role=status]').textContent=this.words[22];}finally{this.busy=false;}}
  this.render();const focus=this.draft?(this.selected?'[data-tile="'+this.selected+'"]':'[data-new]'):'[data-a=edit]';this.q(focus)?.focus({preventScroll:true});
 }
}
WallBoard.studio=WallStudio;
WallBoard.solarDark=solarDark;
if(!customElements.get('noorhub-wall-board'))customElements.define('noorhub-wall-board',WallBoard);
})();
