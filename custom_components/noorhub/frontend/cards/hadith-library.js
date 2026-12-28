/* Search the original supplied HadeethEnc export, without changing its bytes.
 * Lazy local loading: no remote search, no generated religious text.
 */
(() => {
const tr=s=>window.NoorHubI18n?.tr(s)||s;
const norm=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase();
// These are lexical search aids. The source text and its classification stay untouched.
const topicTerms = {
 nl: {prayer:'gebed|bidden|salaat|salah|salat|moskee', family:'familie|gezin|ouders|moeder|vader|kinderen|echtgenoot|verwant', patience:'geduld|geduldig|volharding|sabr', charity:'liefdadigheid|aalmoes|sadaqa|sadaqah|zakat|armen', manners:'gedrag|manieren|eerlijkheid|vriendelijkheid|buren'},
 en: {prayer:'prayer|prayers|salah|salat|mosque', family:'family|relatives|parents|mother|father|children|spouse', patience:'patience|patient|perseverance|steadfastness|sabr', charity:'charity|alms|donation|almsgiving|sadaqah|zakat', manners:'manners|conduct|courtesy|kindness|honesty'},
 fr: {prayer:'prière|prières|salat|mosquée', family:'famille|parents|mère|père|enfants|époux', patience:'patience|persévérance|endurance', charity:'aumône|charité|donation|zakat', manners:'comportement|conduite|politesse|honnêteté'},
 de: {prayer:'Gebet|Beten|Salah|Moschee', family:'Familie|Verwandte|Eltern|Mutter|Vater|Kinder', patience:'Geduld|Ausdauer|Standhaftigkeit', charity:'Wohltätigkeit|Almosen|Spende|Zakat', manners:'Benehmen|Verhalten|Höflichkeit|Ehrlichkeit'},
 tr: {prayer:'namaz|salât|mescit|cami', family:'aile|akraba|anne|baba|çocuk', patience:'sabır|sabretmek|sebat', charity:'sadaka|zekât|bağış|hayırseverlik', manners:'ahlak|edep|nezaket|dürüstlük'},
 es: {prayer:'oración|oraciones|rezo|mezquita|salat', family:'familia|parientes|padres|madre|padre|hijos', patience:'paciencia|perseverancia|constancia', charity:'caridad|limosna|donación|zakat', manners:'conducta|comportamiento|modales|cortesía'},
 id: {prayer:'salat|shalat|sholat|masjid', family:'keluarga|kerabat|ibu|ayah|anak', patience:'sabar|kesabaran|ketabahan', charity:'sedekah|infak|zakat|sumbangan', manners:'adab|akhlak|perilaku|kesopanan'},
 ar: {prayer:'صلاة|الصلاة|صلا|مسجد', family:'أسرة|عائلة|أقارب|والد|أهل', patience:'صبر|الصبر|تحمل', charity:'صدقة|الصدقة|زكاة|تبرع', manners:'أخلاق|آداب|أدب|حسن الخلق'},
 ur: {prayer:'نماز|صلوٰۃ|مسجد', family:'خاندان|رشتہ دار|والدین|بچے', patience:'صبر|بردباری|ثابت قدمی', charity:'صدقہ|زکوٰۃ|خیرات|عطیہ', manners:'اخلاق|آداب|شائستگی|دیانت داری'}
};
function searchTopics(language) {
 const terms = topicTerms[language] || topicTerms.nl;
 return Object.fromEntries(Object.entries(terms).map(([topic, words]) => [
   topic, [...new Set([...words.split('|'), ...topicTerms.ar[topic].split('|')].map(norm))]
 ]));
}
function queryGroups(query, topics) {
 const text = norm(query).trim().replace(/\s+/g, ' ');
 if (!text) return [];
 const groups = Object.values(topics);
 const exactTopic = groups.find(terms => terms.includes(text));
 if (exactTopic) return [exactTopic];
 return text.split(' ').slice(0,12).map(word => groups.find(terms => terms.includes(word)) || [word]);
}
function parseCsv(source){
 const rows=[];let row=[],cell='',quoted=false;
 for(let i=0;i<source.length;i++){const c=source[i];if(c==='"'){if(quoted&&source[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(!quoted&&(c===','||c==='\n'||c==='\r')){row.push(cell);cell='';if(c!==','){rows.push(row);row=[];if(c==='\r'&&source[i+1]==='\n')i++;}}else cell+=c;}
 if(row.length||cell)rows.push([...row,cell]);return rows;
}
let corpusPromise=null;
function dutchCorpus(){
 if(!corpusPromise)corpusPromise=(async()=>{
   let source=window.NOORHUB_HADITH_EXPORT;
   if(typeof source!=='string'){
     const response=await fetch('/noorhub-static/cards/hadeeth-dag-card-v2.js?v=0.7.2',{credentials:'same-origin',cache:'force-cache'});
     if(!response.ok)throw Error('Local source unavailable');
     const file=await response.text();
     if(file.length>7000000)throw Error('Source exceeds limit');
     const line=file.split('\n',3).find(l=>l.startsWith('const HADEETH_EXPORT = '));
     if(!line||!line.endsWith(';'))throw Error('Source format');
     source=JSON.parse(line.slice('const HADEETH_EXPORT = '.length,-1));
   }
   const [meta,head,...rows]=parseCsv(source);
   const fields=['id','title','title_ar','hadith_text','hadith_text_ar','grade','takhrij','lang','explanation','benefits',
                 'grade_ar','takhrij_ar','explanation_ar','benefits_ar'];
   if(!fields.every(x=>head.includes(x)))throw Error('Missing columns');
   const columns=fields.map(k=>head.indexOf(k)),seen=new Set(),entries=[];
   for(const row of rows){const e=Object.fromEntries(fields.map((f,i)=>[f,row[columns[i]]||'']));if(e.lang!=='nl'||!e.hadith_text.trim()||!/^\d+$/.test(e.id)||seen.has(e.id))continue;seen.add(e.id);entries.push(e);}
   if(!entries.length)throw Error('Empty source');
   return {entries,version:meta[0].match(/\(v[\d.]+\)/)?.[0].slice(1,-1)||'—',
    index:entries.map(searchText)};
 })().catch(e=>{corpusPromise=null;throw e;});
 return corpusPromise;
}
function searchText(entry){
 return norm([entry.id,entry.title,entry.title_ar,entry.hadith_text,entry.hadith_text_ar,
              entry.explanation,entry.benefits,entry.grade,entry.takhrij].join(' '));
}
async function corpus(language){
 if(language==='nl')return dutchCorpus();
 let stream;
 if(window.NOORHUB_HADITH_PACKS){
   const bytes=Uint8Array.from(atob(window.NOORHUB_HADITH_PACKS[language]),c=>c.charCodeAt(0));
   stream=new Blob([bytes]).stream();
 }else{
   const response=await fetch('/noorhub-static/hadith/'+language+'.bin');
   if(!response.ok)throw Error('Local source unavailable');
   stream=response.body;
 }
 const pack=await new Response(stream.pipeThrough(new DecompressionStream('gzip'))).json();
 const entries=pack.entries;
 return {entries,index:entries.map(searchText),version:pack.metadata.match(/v[\d.]+/)?.[0]||'—'};
}
// Deduplicate on the publisher's number. Keep the text, grade, language and
// source link together even when the interface uses another language.
let lastEdition;
function libraryCorpus(language){
 if(lastEdition?.language===language)return lastEdition.ready;
 const ready=collectEditions(language).catch(error=>{
  if(lastEdition?.ready===ready)lastEdition=null;
  throw error;
 });
 lastEdition={language,ready};
 return ready;
}
async function collectEditions(language){
 const unique=new Map(),editions=[];
 for(const lang of new Set([language,'en','ar'])){
  try{
   await window.noorhubDemoPack?.(lang);
   const pack=await corpus(lang);
   let count=0;
   for(const entry of pack.entries){
    if(!entry.hadith_text?.trim())continue;
    if(!unique.has(entry.id)){
     unique.set(entry.id,{...entry,lang,version:pack.version});
     count++;
    }
    if(lang==='ar')unique.get(entry.id).sahih=entry.grade.trim()==='صحيح';
   }
   if(count)editions.push(lang.toUpperCase()+' '+count);
  }catch(error){if(lang===language)throw error;}
 }
 const entries=[...unique.values()];
 return {entries,index:entries.map(searchText),editions};
}
const starIcon='<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="m12 2 3 6.4 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1z"/></svg>';
function setStar(button,saved,id){
 button.className='fav-star';
 button.innerHTML=starIcon;
 button.setAttribute('aria-pressed',String(saved));
 button.title=tr(saved?'Favoriet verwijderen':'Favoriet toevoegen')+' · '+id;
 button.setAttribute('aria-label',button.title);
}
function pickTen(matches,previous){
 const exclude=new Set(previous);
 const pool=matches.length>=20?matches.filter(i=>!exclude.has(i)):matches.slice();
 for(let i=0;i<Math.min(10,pool.length);i++){
  const n=i+Math.floor(Math.random()*(pool.length-i));
  [pool[i],pool[n]]=[pool[n],pool[i]];
 }
 return pool.slice(0,10);
}
// The same source fields and layout are used for daily reading and library detail.
// Preserve the original textContent (including line breaks) for source comparison.
function showBenefits(node,value=''){
 const list=document.createElement('ol');
 const parts=value.split(/(\r\n|\r|\n)/);
 let count=0;
 for(const part of parts){
  if(!part.trim()){list.append(part);continue;}
  const item=document.createElement('li');
  item.textContent=part;
  list.append(item);
  count++;
 }
 if(/^\s*[0-9٠-٩۰-۹]+[.)-]/m.test(value))list.style.listStyle='none';
 node.replaceChildren(...(count?[list]:[]));
 return count;
}

let nlSources;
function dutchSources(){
 if(window.NOORHUB_HADITH_SOURCES)return Promise.resolve(window.NOORHUB_HADITH_SOURCES);
 return nlSources??=fetch('/noorhub-static/hadith/nl-sources.json',{credentials:'same-origin'})
   .then(response=>{if(!response.ok)throw Error();return response.json();})
   .catch(()=>{nlSources=null;return null;});
}

function sourceElement(tag,cls){
 const node=document.createElement(tag);
 node.className=cls;
 node.setAttribute('data-i18n-skip','');
 return node;
}
class SourceView {
 constructor(ui){
  this.ui=ui;
  this.original=ui.original||ui.arabic;
  this.title=ui.original?sourceElement('h3','source-heading'):ui.title;
  if(ui.original)this.original.parentElement.before(this.title);
  this.categories=sourceElement('div','source-categories');
  (ui.original?this.title:ui.title.parentElement).before(this.categories);
  this.locator=sourceElement('div','source-locator');
  ui.reference.after(this.locator);
  this.details=ui.explanation.closest('details');
  this.benefits=ui.benefits.closest('details');
  this.count=sourceElement('span','source-count');
  this.benefits.querySelector('summary').append(this.count);
  this.arabic=sourceElement('details','source-arabic');
  this.arabic.innerHTML='<summary lang="ar">العربية</summary><div lang="ar" dir="rtl"></div>';
  this.benefits.after(this.arabic);
  for(const node of [this.title,this.original,ui.text,ui.reference,ui.explanation,ui.benefits,ui.version,ui.source]){
   node.setAttribute('data-i18n-skip','');
  }
  if(ui.text.getRootNode().querySelector('style[data-source-view]'))return;
  const styles=document.createElement('style');
  styles.dataset.sourceView='';
  styles.textContent=`
   .source-heading{font-size:1.04em;margin:0 0 12px;line-height:1.55;overflow-wrap:anywhere}
   .source-categories,.source-locator{font-size:13px;line-height:1.55;overflow-wrap:anywhere;color:var(--nh-card-muted)}
   .source-categories:not(:empty){margin-block-end:9px;white-space:pre-line}
   .source-locator:not(:empty){margin-block-start:5px}
   #benefits ol,.source-arabic ol{white-space:normal;margin:10px 0 0;padding-inline-start:1.9em}
   #benefits li,.source-arabic li,#explanation,.source-arabic p{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.7}
   #benefits li+li,.source-arabic li+li{margin-block-start:9px}
   #benefits li::marker,.source-arabic li::marker,.source-count{color:var(--nh-card-accent-ink);font-weight:600}
   .source-arabic summary,#detail summary{cursor:pointer;color:var(--nh-card-accent-ink);font-weight:600}
   .source-arabic [dir=rtl]{line-height:1.9;font-family:var(--nh-arabic-font);font-size:1.1em}
   .source-arabic p{margin-block:10px}
   #detail details{margin-block:12px;padding-block-start:10px;border-top:1px solid var(--nh-card-line)}
   #original,#reference{overflow-wrap:anywhere;white-space:pre-wrap}
   #original:not([hidden]){line-height:1.8;margin-bottom:8px}
  `;
  ui.text.getRootNode().append(styles);
 }
 clear(){
  this.key=null;
  this.categories.textContent=this.locator.textContent=this.title.textContent=this.count.textContent='';
  this.details.hidden=this.benefits.hidden=this.arabic.hidden=true;
  this.arabic.open=false;
  this.arabic.lastElementChild.replaceChildren();
  this.arabic.ontoggle=null;
  for(const node of [this.title,this.ui.text,this.ui.reference,this.ui.explanation,this.ui.benefits]){
   node.textContent='';
   window.NoorHubReading?.after(node,false);
  }
  this.original.hidden=true;
  this.original.textContent='';
  window.NoorHubReading?.after(this.original,false);
  this.ui.source.hidden=true;
  this.ui.version.textContent='';
 }
 show(entry,language,version,phonetic){
  const u=this.ui;
  const key=language+'/'+entry.id+'/'+version;
  const changed=key!==this.key;
  this.key=key;
  for(const node of [this.title,u.text,u.reference,u.explanation,u.benefits]){
   node.lang=language;
   node.dir=['ar','ur'].includes(language)?'rtl':'ltr';
  }
  this.title.textContent=entry.title||'';
  this.title.hidden=!entry.title;
  this.original.textContent=language==='ar'?'':entry.hadith_text_ar||'';
  this.original.hidden=!this.original.textContent;
  window.NoorHubReading?.after(this.original,phonetic&&!this.original.hidden,this.original.textContent);
  u.text.textContent=entry.hadith_text;
  u.reference.textContent=[entry.grade,entry.takhrij].filter(Boolean).join('\n');
  u.explanation.textContent=entry.explanation||'';
  const count=showBenefits(u.benefits,entry.benefits||'');
  this.count.textContent=count?' ('+count+')':'';
  this.details.hidden=!entry.explanation?.trim();
  this.benefits.hidden=!count;
  for(const node of [this.title,u.text,u.reference,u.explanation,u.benefits]){
   window.NoorHubReading?.after(node,language==='ar'&&phonetic,node.textContent);
  }
  u.source.hidden=false;
  u.source.href='https://hadeethenc.com/'+language+'/browse/hadith/'+entry.id;
  u.source.textContent='HadeethEnc nr. '+entry.id;
  u.version.textContent=' · '+version+' · '+language.toUpperCase();
  if(!changed)return;
  this.details.open=!this.details.hidden;
  this.benefits.open=!this.benefits.hidden;
  this.categories.textContent=this.locator.textContent='';
  if(language==='nl')dutchSources().then(data=>{
   if(this.key!==key||!data||data.edition!==version)return;
   this.categories.textContent=(data.paths[entry.id]||[]).map(path=>path.join(' › ')).join('\n');
   this.locator.textContent=data.citations[entry.id]||'';
  });
  this.arabic.hidden=language==='ar';
  this.arabic.open=false;
  const body=this.arabic.lastElementChild;
  body.replaceChildren();
  this.arabic.ontoggle=async()=>{
   if(!this.arabic.open||body.childElementCount)return;
   body.textContent=tr('Vertaling laden…');
   let original;
   // The Dutch CSV contains its own complete Arabic parallel text. Other
   // editions can open the same ID in the separately versioned Arabic pack.
   if(language==='nl'){
    original={version,entry:{id:entry.id,title:entry.title_ar,grade:entry.grade_ar,takhrij:entry.takhrij_ar,
      explanation:entry.explanation_ar,benefits:entry.benefits_ar,hadith_text:entry.hadith_text_ar}};
   }else{
    try{original=await HadithLibrary.wallEntry('ar',entry.id);}catch{/* Keep the selected translation. */}
   }
   if(this.key!==key||!this.arabic.open)return;
   const ar=original?.entry;
   if(!ar||String(ar.id)!==String(entry.id)){body.textContent=tr('Vertaling niet beschikbaar');return;}
   body.replaceChildren();
   const add=(tag,text)=>{
    if(!text)return;
    const node=document.createElement(tag);node.textContent=text;body.append(node);
   };
   add('h4',ar.title);
   if(ar.hadith_text!==this.original.textContent)add('p',ar.hadith_text);
   add('p',[ar.grade,ar.takhrij].filter(Boolean).join('\n'));
   if(ar.explanation){add('strong','الشرح');add('p',ar.explanation);}
   if(ar.benefits){
    add('strong','فوائد هذا الحديث');
    const benefits=document.createElement('div');
    showBenefits(benefits,ar.benefits);
    body.append(benefits);
   }
   const link=document.createElement('a');
   link.href='https://hadeethenc.com/ar/browse/hadith/'+entry.id;
   link.target='_blank';link.rel='noopener noreferrer';link.dir='ltr';
   link.textContent='HadeethEnc '+entry.id+' · '+original.version+' · AR';
   body.append(link);
  };
 }
}
class HadithLibrary extends HTMLElement{
 static searchGroups(query,language){return queryGroups(query,searchTopics(language));}
 static catalogue(language){return libraryCorpus(language);}
 static pickTen(rows,previous){return pickTen(rows,previous);}
 static sourceView(ui){return new SourceView(ui);}
 static async wallEntry(language,id){
  const packs=this.packs??=new Map();
  if(!packs.has(language)){
   if(packs.size>=2)packs.delete(packs.keys().next().value);
   packs.set(language,(async()=>{await window.noorhubDemoPack?.(language);return corpus(language);})());
  }
  let pack;
  try{pack=await packs.get(language);}catch(error){packs.delete(language);throw error;}
  const entry=pack.entries.find(row=>String(row.id)===String(id));
  return entry?{entry,version:pack.version}:null;
 }
 static async bukhariId(number){
  const sources=await dutchSources();
  return Object.entries(sources?.citations||{}).find(([,title])=>title==='Sahih al-Boekhari - '+number)?.[0];
 }
 static async reading(language,id){
  const base=(language||'en').split(/[-_]/)[0].toLowerCase();
  for(const candidate of new Set([base,'en'])){
   if(!['nl','ar','de','en','es','fr','id','tr','ur'].includes(candidate))continue;
   try{
    const pack=await this.wallEntry(candidate,id);
    if(pack?.entry?.hadith_text?.trim()&&String(pack.entry.id)===String(id))
     return {...pack,language:candidate};
   }catch{/* A missing pack cannot substitute a different hadith. */}
  }
  return null;
 }
 constructor(){super();this.attachShadow({mode:'open'});this.saved=new Set();this.page=0;this.limit=12;this.current=null;this.loading=false;}
 connectedCallback(){
  this.language=window.NoorHubI18n?.language||'nl';
  this.topics=searchTopics(this.language);
  this.direction=['ar','ur'].includes(this.language)?'rtl':'ltr';
  this.shadowRoot.innerHTML=`<style>
   :host{display:block;color:var(--nh-card-text,#fcf7e8);margin-top:12px}*{box-sizing:border-box}
   section{padding:14px;background:var(--nh-card,#132e27);border:1px solid var(--nh-card-line,#416356);border-radius:14px}
   h2{font-size:18px;margin:0 0 8px}p{margin:8px 0;white-space:pre-wrap;overflow-wrap:anywhere}
   label{display:block;margin:10px 0 3px}input[type=search],select{width:100%;padding:8px;background:var(--nh-card,#132e27);color:inherit;border:1px solid var(--nh-card-line,#7a9a89);border-radius:8px;font:inherit;min-height:40px}
   button{font:inherit;color:inherit;background:var(--nh-card-soft,#28483d);border:1px solid var(--nh-card-line,#7a9a89);border-radius:8px;cursor:pointer;padding:8px 12px;min-height:40px;white-space:normal;overflow-wrap:anywhere}
   button:disabled{opacity:.5;cursor:default}button[aria-pressed=true]{border:2px solid var(--nh-card-accent-ink,#ead29c)}.result{display:block;width:100%;text-align:start;margin:5px 0}.result small{display:block;opacity:.85}
   .muted{color:var(--nh-card-muted,#c5dacd);font-size:13px}.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}.arabic{font:normal 22px/1.9 Georgia,serif}.source{font-size:13px}a{color:var(--nh-card-accent-ink,#ead29c)}
   [hidden]{display:none!important}:focus-visible{outline:2px solid var(--nh-card-accent-ink,#ead29c);outline-offset:2px}
   .match{display:grid;grid-template-columns:1fr 44px;gap:6px;align-items:center;margin:6px 0}.match .result{min-width:0;margin:0}.match .result span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
   .fav-star{display:grid;place-items:center;min-height:44px;width:44px;padding:0;border-radius:50%;color:var(--nh-card-accent-ink)}
   .fav-star[aria-pressed=true] svg{fill:currentColor}#detail h3{flex:1;min-width:0;overflow-wrap:anywhere}
   .filters label{margin:0}.filters{gap:14px}.filters input{accent-color:var(--nh-action)}
   </style><section><h2>${tr('Hadithbibliotheek')}</h2><button id="open" hidden>${tr('Bibliotheek openen')}</button><p id="status" role="status" class="muted"></p><div id="library" hidden>
   ${this.searchBox([['all','Alles'],['prayer','Gebed'],['family','Familie'],['patience','Geduld'],['charity','Liefdadigheid'],['manners','Gedrag']])}
   <div class="row filters"><label><input type="checkbox" id="favoritesOnly"> ${tr('Alleen favorieten')}</label>
   <label><input type="checkbox" id="localOnly"> ${this.language.toUpperCase()}</label>
   <label><input type="checkbox" id="sahih"> Sahih</label></div>
   <p class="muted">${tr('Zoekthema’s zijn trefwoordfilters, geen religieuze classificatie.')}</p>
   <div class="row" id="shuffle"><strong>${tr('Willekeurige selectie')}</strong><button id="refresh">↻ ${tr('Verversen')}</button><button id="browse">${tr('Alle hadith')}</button></div>
   <p id="count" class="muted" role="status"></p><div id="results"></div>
   <div class="row"><button id="prev">${tr('Vorige')}</button><span id="page"></span><button id="next">${tr('Volgende')}</button></div>
   <article id="detail" hidden><div class="row"><h3 id="title" lang="${this.language}" dir="${this.direction}"></h3><button id="favorite" aria-pressed="false"></button></div><p id="arabic" class="arabic" lang="ar" dir="rtl"></p><p id="text" lang="${this.language}" dir="${this.direction}"></p><p id="reference" class="muted" lang="${this.language}" dir="${this.direction}"></p><details><summary>${tr('Uitleg')}</summary><p id="explanation" lang="${this.language}" dir="${this.direction}"></p></details><details><summary>${tr('Voordelen van deze hadieth')}</summary><div id="benefits" lang="${this.language}" dir="${this.direction}"></div></details><p><a id="source" target="_blank" rel="noopener noreferrer"></a> <span id="version"></span></p><p class="muted">${tr('Audio nog niet beschikbaar')}</p></article>
   <p class="muted">${tr('Je favorieten staan in je eigen profiel.')}</p></div></section>`;
  this.ui=Object.fromEntries([...this.shadowRoot.querySelectorAll('[id]')].map(e=>[e.id,e]));
  this.sourceView=new SourceView(this.ui);
  this.topic='all';this.browse=false;
  const u=this.ui;
  const filter=()=>{this.page=0;this.current=null;u.detail.hidden=true;this.results();};
  u.open.addEventListener('click',()=>this.load());
  for(const node of [u.query,u.favoritesOnly,u.localOnly,u.sahih])node.addEventListener(node===u.query?'input':'change',filter);
  const chips=this.shadowRoot.querySelectorAll('[data-action=topic_filter]');
  for(const chip of chips)chip.onclick=()=>{
   this.topic=chip.dataset.value;
   for(const item of chips)item.setAttribute('aria-pressed',String(item===chip));
   filter();
  };
  this.shadowRoot.querySelector('[data-action=topic_search]').onclick=filter;
  u.refresh.onclick=()=>{this.sample=pickTen(this.pool,this.sample);filter();};
  u.browse.onclick=()=>{this.browse=!this.browse;filter();};
  this.load();
  this.ui.prev.addEventListener('click',()=>{this.page--;this.results();});this.ui.next.addEventListener('click',()=>{this.page++;this.results();});
  this.ui.favorite.addEventListener('click',()=>this.toggle(this.current?.id));
 }
 async load(){
  if(this.loading||this.data)return;this.loading=true;this.ui.open.disabled=true;this.ui.status.textContent=tr('Bibliotheek laden…');
  try{
   this.data=await libraryCorpus(this.language);if(!this.isConnected)return;
   this.ui.library.hidden=false;this.ui.open.hidden=true;
   this.ui.status.textContent=['HadeethEnc.com',this.data.entries.length,...this.data.editions].join(' · ');
   this.results();
  }catch(e){this.ui.status.textContent=tr('Bron niet beschikbaar. Probeer opnieuw.');this.ui.open.hidden=this.ui.open.disabled=false;}
  finally{this.loading=false;}
 }
 set favorites(values){const next=new Set(Array.isArray(values)?values:[]);if(next.size===this.saved.size&&[...next].every(x=>this.saved.has(x)))return;this.saved=next;if(this.data&&this.ui){this.results();this.renderDetail();}}
 async toggle(id){if(!id||!this.onToggle||this.busy)return;this.busy=true;this.renderDetail();try{await this.onToggle(id);}finally{this.busy=false;this.renderDetail();}}
 results(){
  if(!this.data)return;
  const {entries,index}=this.data,u=this.ui;
  // A source number also works when copied in Arabic or Persian digits.
  const key=u.query.value.trim().replace(/^[#№]\s*/, '').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15));
  const exact=/^[0-9]+$/.test(key) ? entries.findIndex(entry=>String(entry.id)===key) : -1;
  const groups=exact<0?queryGroups(key,this.topics):[],subject=this.topics[this.topic];
  if(subject)groups.push(subject);
  let matches=(exact<0?entries.map((_,i)=>i):[exact]).filter(i=>
   (!u.localOnly.checked||entries[i].lang===this.language)&&(!u.sahih.checked||entries[i].sahih)&&
   (!u.favoritesOnly.checked||this.saved.has(entries[i].id)) &&
   groups.every(terms=>terms.some(term=>index[i].includes(term)))
  );
  const filtered=!!key||!!subject||u.favoritesOnly.checked;
  u.shuffle.hidden=filtered;
  u.refresh.hidden=this.browse;
  u.shuffle.querySelector('strong').hidden=this.browse;
  u.browse.textContent=tr(this.browse?'Willekeurige selectie':'Alle hadith');
  const random=!filtered&&!this.browse;
  u.prev.parentElement.hidden=random||matches.length<=this.limit;
  if(random){
   const filters=u.localOnly.checked+'-'+u.sahih.checked;
   this.pool=matches;
   if(!this.sample||this.sampleFor!==filters)this.sample=pickTen(matches);
   this.sampleFor=filters;
   matches=this.sample;
  }
  const pages=Math.max(1,Math.ceil(matches.length/this.limit));this.page=Math.max(0,Math.min(this.page,pages-1));
  u.count.textContent=matches.length?matches.length+' · '+tr('Resultaten'):tr('Geen passende hadith gevonden.');u.page.textContent=(this.page+1)+' / '+pages;u.prev.disabled=!this.page;u.next.disabled=this.page>=pages-1;
  const frag=document.createDocumentFragment();
  for(const i of matches.slice(this.page*this.limit,(this.page+1)*this.limit)){
   const e=entries[i],button=document.createElement('button'),title=document.createElement('span'),ref=document.createElement('small');button.type='button';button.className='result';button.dataset.hadithId=e.id;
   title.textContent=e.title||e.hadith_text;title.lang=e.lang;title.dir=['ar','ur'].includes(e.lang)?'rtl':'ltr';ref.textContent=e.lang.toUpperCase()+' · HadeethEnc nr. '+e.id+(e.grade?' · '+e.grade:'');button.append(title,ref);
   if(e.lang==='ar')window.NoorHubReading?.after(title,this.phonetic,title.textContent);
   const star=document.createElement('button'),row=document.createElement('div');row.className='match';
   setStar(star,this.saved.has(e.id),e.id);star.onclick=()=>this.toggle(e.id);
   row.append(button,star);
   button.addEventListener('click',()=>{this.current=e;this.renderDetail();u.detail.scrollIntoView({block:'nearest'});});frag.append(row);
  }
  if(u.favoritesOnly.checked){const known=new Set(entries.map(e=>e.id));for(const id of [...this.saved].filter(id=>!known.has(id)).slice(0,50)){const button=document.createElement('button');button.className='result';button.textContent='HadeethEnc nr. '+id+' · '+tr('Bron ontbreekt; verwijderen');button.addEventListener('click',()=>this.toggle(id));frag.append(button);}}
  u.results.replaceChildren(frag);
  if(this.current&&!matches.some(i=>entries[i]===this.current)){this.current=null;u.detail.hidden=true;}
 }
 renderDetail(){
  const u=this.ui,e=this.current;if(!u||!e)return;
  u.detail.hidden=false;
  this.sourceView.show(e,e.lang,e.version,this.phonetic);
  setStar(u.favorite,this.saved.has(e.id),e.id);u.favorite.disabled=this.busy||!this.onToggle;
 }
}
class StudyPaths extends HTMLElement {
 constructor(){super();this.attachShadow({mode:'open'});}
 connectedCallback(){
  this.language=window.NoorHubI18n?.language||'nl';
  this.shadowRoot.innerHTML=`<style>:host{display:block}[hidden]{display:none!important}input,button,select{font:inherit;color:inherit;background:var(--nh-card);border:1px solid currentColor;border-radius:.55em;padding:.5em;max-width:100%}select{display:block;width:100%;margin:.5em 0}article p{white-space:pre-line}.actions{display:flex;flex-wrap:wrap;gap:.55em}a{color:inherit}</style>
   <button id="open"></button><span id="status" role="status"></span><section hidden>
   <label><span id="searchLabel"></span><input id="search" type="search" maxlength="160"></label>
   <label><span id="pathLabel"></span><select id="path"></select></label>
   <label><span id="lessonLabel"></span><select id="lesson"></select></label>
   <article><h4></h4><p id="arabic" lang="ar" dir="rtl"></p><p id="text"></p><details><summary></summary><p id="explanation"></p></details>
   <p><a target="_blank" rel="noopener noreferrer"></a> · <small></small></p></article>
   <div class="actions"><button id="read"></button><button id="favorite"></button><button id="next"></button></div></section>`;
  this.el=s=>this.shadowRoot.querySelector(s);
  this.el('#open').textContent=this.language==='nl'&&!this.sample?'Leeslessen · Dagelijkse Sunnah en Gedrag':tr('Kennispaden openen');
  if(this.sample){
   for(const node of this.shadowRoot.querySelectorAll('.actions,label'))node.hidden=true;
  }
  this.el('#searchLabel').textContent=tr('Zoek in beide leespaden');
  this.el('#search').oninput=()=>this.choosePath();
  this.el('#pathLabel').textContent=tr('Leerpad');this.el('#lessonLabel').textContent=tr('Les');
  this.el('summary').textContent=tr('Uitleg');this.el('#next').textContent=tr('Volgende');
  for(const [id,title] of [['sunnah','Dagelijkse Sunnah'],['conduct','Gedrag']])this.el('#path').add(new Option(tr(title),id));
  this.el('#open').onclick=async()=>{
   this.el('#open').disabled=true;
   try{const data=await corpus(this.language);if(!this.isConnected)return;
    this.entries=new Map(data.entries.map(row=>[row.id,row]));this.version=data.version;
    this.el('#open').hidden=true;this.el('section').hidden=false;this.el('#status').textContent='';this.choosePath();
   }catch{this.el('#status').textContent=tr('Bron niet beschikbaar. Probeer opnieuw.');this.el('#open').disabled=false;}
  };
  this.el('#path').onchange=()=>this.choosePath();
  this.el('#lesson').onchange=()=>this.showLesson();
  this.el('#next').onclick=()=>{this.el('#lesson').selectedIndex++;this.showLesson();};
  this.el('#read').onclick=()=>this.change('knowledge_read',{id:this.row.id,read:!this.read.has(this.row.id)});
  this.el('#favorite').onclick=()=>this.change('hadith_favorite',this.row.id);
 }
 set personal(value){this.read=new Set(value?.knowledge_read||[]);this.favorites=new Set(value?.hadith_favorites||[]);if(this.row)this.markers();}
 choosePath(){
  const select=this.el('#lesson'),path=this.el('#path'),query=this.el('#search').value.trim();
  const previous=select.value,topics=searchTopics(this.language),groups=queryGroups(query,topics);
  path.disabled=Boolean(query);
  select.replaceChildren();
  const seen=new Set();
  for(const option of path.options){
   if(!query&&option.value!==path.value)continue;
   for(const id of this.paths?.[option.value]||[]){
    const entry=this.entries.get(id);
    if(!entry||seen.has(id))continue;
    const text=norm(option.text)+' '+searchText(entry);
    if(!groups.every(terms=>terms.some(term=>text.includes(term))))continue;
    select.add(new Option(entry.title,id));seen.add(id);
   }
  }
  select.disabled=!select.length;
  select.value=query&&seen.has(previous)?previous:Array.from(select.options).find(o=>!this.read.has(o.value))?.value||select.options[0]?.value||'';
  this.el('#status').textContent=select.length?'':tr('Geen lessen gevonden.');
  this.showLesson();
 }
 showLesson(){
  const select=this.el('#lesson'),e=this.entries.get(select.value);this.row=e;
  this.el('article').hidden=this.el('.actions').hidden=!e;if(!e)return;
  this.el('article').lang=this.language;this.el('article').dir=['ar','ur'].includes(this.language)?'rtl':'ltr';
  this.el('h4').textContent=e.title;this.el('#arabic').textContent=this.language==='ar'?'':e.hadith_text_ar;
  this.el('#text').textContent=e.hadith_text;this.el('#explanation').textContent=e.explanation;this.el('details').open=false;
  window.NoorHubReading?.after(this.el(this.language==='ar'?'#text':'#arabic'),this.phonetic,e.hadith_text_ar||e.hadith_text);
  if(this.language==='ar')for(const node of [this.el('h4'),this.el('#explanation')])window.NoorHubReading?.after(node,this.phonetic,node.textContent);
  this.el('a').textContent='HadeethEnc '+e.id;this.el('a').href='https://hadeethenc.com/'+this.language+'/browse/hadith/'+e.id;
  this.el('small').textContent=this.version+' · '+this.language.toUpperCase()+' · '+tr('Ustaad-review in afwachting');
  this.el('#next').disabled=select.selectedIndex===select.length-1;this.markers();
 }
 markers(){
  const id=this.row.id;
  for(const [selector,active,label] of [['#read',this.read.has(id),'Gelezen'],['#favorite',this.favorites.has(id),'Favoriet']]){
   const button=this.el(selector);button.setAttribute('aria-pressed',String(active));button.textContent=(active?'✓ ':'')+tr(label);
  }
 }
}
if(!customElements.get('noorhub-study-paths'))customElements.define('noorhub-study-paths',StudyPaths);
if(!customElements.get('noorhub-hadith-library'))customElements.define('noorhub-hadith-library',HadithLibrary);
})();
