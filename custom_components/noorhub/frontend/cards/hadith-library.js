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
   const fields=['id','title','title_ar','hadith_text','hadith_text_ar','grade','takhrij','lang','explanation','benefits'];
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
              entry.explanation,entry.grade,entry.takhrij].join(' '));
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
class HadithLibrary extends HTMLElement{
 static async wallEntry(language,id){
  await window.noorhubDemoPack?.(language);
  const pack=await corpus(language);
  const entry=pack.entries.find(row=>String(row.id)===String(id));
  return entry?{entry,version:pack.version}:null;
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
   </style><section><h2>${tr('Hadithbibliotheek')}</h2><p class="muted">HadeethEnc · ${this.language.toUpperCase()}</p><button id="open">${tr('Bibliotheek openen')}</button><p id="status" role="status" class="muted"></p><div id="library" hidden>
   <label for="query">${tr('Zoek hadith')}</label><input id="query" type="search" maxlength="160" placeholder="${tr('Onderwerp of trefwoord')}">
   <label for="topic">${tr('Zoekthema')}</label><select id="topic"><option value="all">${tr('Alle onderwerpen')}</option><option value="prayer">${tr('Gebed')}</option><option value="family">${tr('Familie')}</option><option value="patience">${tr('Geduld')}</option><option value="charity">${tr('Liefdadigheid')}</option><option value="manners">${tr('Gedrag')}</option></select>
   <p class="muted">${tr('Zoekthema’s zijn trefwoordfilters, geen religieuze classificatie.')}</p>
   <label><input type="checkbox" id="favoritesOnly"> ${tr('Alleen favorieten')}</label>
   <p id="count" class="muted" role="status"></p><div id="results"></div>
   <div class="row"><button id="prev">${tr('Vorige')}</button><span id="page"></span><button id="next">${tr('Volgende')}</button></div>
   <article id="detail" hidden><h3 id="title" lang="${this.language}" dir="${this.direction}"></h3><button id="favorite" aria-pressed="false"></button><p id="arabic" class="arabic" lang="ar" dir="rtl"></p><p id="text" lang="${this.language}" dir="${this.direction}"></p><p id="reference" class="muted" lang="${this.language}" dir="${this.direction}"></p><details><summary>${tr('Uitleg')}</summary><p id="explanation" lang="${this.language}" dir="${this.direction}"></p></details><details><summary>${tr('Voordelen van deze hadieth')}</summary><p id="benefits" lang="${this.language}" dir="${this.direction}"></p></details><p><a id="source" target="_blank" rel="noopener noreferrer"></a> <span id="version"></span></p><p class="muted">${tr('Audio nog niet beschikbaar')}</p></article>
   <p class="muted">${tr('Je favorieten staan in je eigen profiel.')}</p></div></section>`;
  this.ui=Object.fromEntries([...this.shadowRoot.querySelectorAll('[id]')].map(e=>[e.id,e]));
  this.ui.open.addEventListener('click',()=>this.load());
  for(const [el,event] of [[this.ui.query,'input'],[this.ui.topic,'change'],[this.ui.favoritesOnly,'change']])el.addEventListener(event,()=>{this.page=0;this.results();});
  this.ui.prev.addEventListener('click',()=>{this.page--;this.results();});this.ui.next.addEventListener('click',()=>{this.page++;this.results();});
  this.ui.favorite.addEventListener('click',()=>this.toggle(this.current?.id));
 }
 async load(){
  if(this.loading||this.data)return;this.loading=true;this.ui.open.disabled=true;this.ui.status.textContent=tr('Bibliotheek laden…');
  try{this.data=await corpus(this.language);if(!this.isConnected)return;this.ui.library.hidden=false;this.ui.open.hidden=true;this.ui.status.textContent='HadeethEnc.com · '+this.data.version+' · '+this.language.toUpperCase();this.results();}
  catch(e){this.ui.status.textContent=tr('Bron niet beschikbaar. Probeer opnieuw.');this.ui.open.disabled=false;}
  finally{this.loading=false;}
 }
 set favorites(values){const next=new Set(Array.isArray(values)?values:[]);if(next.size===this.saved.size&&[...next].every(x=>this.saved.has(x)))return;this.saved=next;if(this.data&&this.ui){this.results();this.renderDetail();}}
 async toggle(id){if(!id||!this.onToggle||this.busy)return;this.busy=true;this.renderDetail();try{await this.onToggle(id);}finally{this.busy=false;this.renderDetail();}}
 results(){
  if(!this.data)return;
  const {entries,index}=this.data,u=this.ui;
  const groups=queryGroups(u.query.value,this.topics),subject=this.topics[u.topic.value];
  if(subject)groups.push(subject);
  const matches=entries.map((_,i)=>i).filter(i=>
   (!u.favoritesOnly.checked||this.saved.has(entries[i].id)) &&
   groups.every(terms=>terms.some(term=>index[i].includes(term)))
  );
  const pages=Math.max(1,Math.ceil(matches.length/this.limit));this.page=Math.max(0,Math.min(this.page,pages-1));
  u.count.textContent=matches.length?matches.length+' · '+tr('Resultaten'):tr('Geen passende hadith gevonden.');u.page.textContent=(this.page+1)+' / '+pages;u.prev.disabled=!this.page;u.next.disabled=this.page>=pages-1;
  const frag=document.createDocumentFragment();
  for(const i of matches.slice(this.page*this.limit,(this.page+1)*this.limit)){
   const e=entries[i],button=document.createElement('button'),title=document.createElement('span'),ref=document.createElement('small');button.type='button';button.className='result';button.dataset.hadithId=e.id;
   title.textContent=e.title||e.hadith_text;title.lang=this.language;title.dir=this.direction;ref.textContent='HadeethEnc nr. '+e.id+(e.grade?' · '+e.grade:'')+(this.saved.has(e.id)?' · ♥':'');button.append(title,ref);
   if(this.language==='ar')window.NoorHubReading?.after(title,this.phonetic,title.textContent);
   button.addEventListener('click',()=>{this.current=e;this.renderDetail();u.detail.scrollIntoView({block:'nearest'});});frag.append(button);
  }
  if(u.favoritesOnly.checked){const known=new Set(entries.map(e=>e.id));for(const id of [...this.saved].filter(id=>!known.has(id)).slice(0,50)){const button=document.createElement('button');button.className='result';button.textContent='HadeethEnc nr. '+id+' · '+tr('Bron ontbreekt; verwijderen');button.addEventListener('click',()=>this.toggle(id));frag.append(button);}}
  u.results.replaceChildren(frag);
 }
 renderDetail(){
  const u=this.ui,e=this.current;if(!u||!e)return;
  u.detail.hidden=false;u.arabic.hidden=this.language==='ar';u.title.textContent=e.title;u.arabic.textContent=e.hadith_text_ar;u.text.textContent=e.hadith_text;u.reference.textContent=[e.grade,e.takhrij].filter(Boolean).join('\n');u.explanation.textContent=e.explanation;u.benefits.textContent=e.benefits;
  window.NoorHubReading?.after(this.language==='ar'?u.text:u.arabic,this.phonetic,e.hadith_text_ar||e.hadith_text);
  if(this.language==='ar')for(const node of [u.title,u.reference,u.explanation,u.benefits])window.NoorHubReading?.after(node,this.phonetic,node.textContent);
  u.source.href='https://hadeethenc.com/'+this.language+'/browse/hadith/'+e.id;u.source.textContent='HadeethEnc nr. '+e.id;u.version.textContent=this.data.version+' · '+this.language.toUpperCase();
  const selected=this.saved.has(e.id);u.favorite.textContent=tr(selected?'Favoriet verwijderen':'Favoriet toevoegen');u.favorite.setAttribute('aria-pressed',String(selected));u.favorite.disabled=this.busy||!this.onToggle;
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
  this.el('#open').textContent=tr('Kennispaden openen');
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
