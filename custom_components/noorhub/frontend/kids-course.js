import {readCatalog} from './read-catalog.js';

let catalog, translations;
const recordings={};
const lessonKey=n=>'k'+String(n).padStart(3,'0');
const verseItem=v=>[v.ref,v.text,v.ref];
function prepare(l){
  const level=l.level, names=[1,2,4].includes(level);
  const items=level===9?[verseItem(l.verses[0])]:l.examples.map(([glyph,label,meaning],i)=>
    [names?l.audio[i]:glyph,level===4?l.audio[i]:glyph,label,meaning]);
  let test;
  if(level>=9)test=l.verses.slice(level===9?1:0).map(verseItem);
  else if(names)test=items;
  else test=(level===8?[l.challenge]:l.challenge.split(/\s+/)).map(glyph=>[glyph,glyph]);
  return {...l,number:l.id,id:lessonKey(l.id),items,test};
}
async function loadLessons(){
  if(catalog)return;
  const kidsCatalog = await readCatalog('./kids-course.json');
  const kidsCopy = await readCatalog('./kids-course-i18n.json');
  const kidsPath = await readCatalog('./kids-lessons.json');
  const verses=kidsPath.lessons.flatMap(l=>l.verses).concat(kidsPath.finalExamples);
  catalog={...kidsCatalog,...kidsPath,legacy:kidsCatalog.lessons,lessons:kidsPath.lessons.map(prepare),
    verses:Object.fromEntries(verses.map(v=>[v.ref,v]))};
  translations=kidsCopy;
}

// Translations can change the explanations and meanings, never the material
// being tested, recording keys, choice order, lesson numbers or assessment.
let languageData;
const editions=new Map();
const lessonFields=['title','goal','pronunciation','guided','independent','answer','passRule','remedy','audioNote'];
const levelFields=['title','objective','prerequisite','exam','answer','passRule','remedy'];
function localize(original,copy,fields){
  const entry={...original};
  for(const field of fields){
    if(!original[field])continue;
    if(!copy?.[field])throw Error('Missing Kids translation');
    entry[field]=copy[field];
  }
  return entry;
}
async function loadEdition(locale){
  if(locale==='nl')return catalog;
  if(editions.has(locale))return editions.get(locale);
  if(!languageData){
    const kidsEditions = await readCatalog('./kids-lessons-i18n.json');
    languageData=kidsEditions;
  }
  const dict=languageData[locale];
  const lessons=catalog.lessons.map(l=>{
    const copy=dict.lessons[l.id],entry=localize(l,copy,lessonFields);
    entry.items=l.items.map(([key,glyph,label,meaning],i)=>{
      if(meaning&&!copy.meanings?.[i])throw Error('Missing Kids meaning');
      return [key,glyph,label,meaning?copy.meanings[i]:meaning];
    });
    return entry;
  });
  const levels=catalog.levels.map(l=>localize(l,dict.levels[l.level-1],levelFields));
  const sources=Object.fromEntries(Object.entries(catalog.sources).map(([k,s])=>[k,{...s,title:dict.sourceTitles[k]||s.title}]));
  const edition={lessons,levels,sources};
  editions.set(locale,edition);
  return edition;
}

async function blobFor(key){
  const language=catalog.speech[key];
  const kind=language?'speech':'audio';
  const [offset,length]=language||catalog.clips[key];
  if(!recordings[kind]){
    const request=language?fetch('/noorhub-static/kids-speech.bin'):fetch('/noorhub-static/kids-audio.bin');
    recordings[kind]=request.then(r=>{
      if(!r.ok)throw Error('audio');
      return r.blob();
    }).catch(e=>{delete recordings[kind];throw e;});
  }
  const file=await recordings[kind];
  if(file.size<offset+length){delete recordings[kind];throw Error('audio');}
  return file.slice(offset,offset+length,language?'audio/mpeg':'audio/wav');
}
const lastMark=r=>r?.checks?.at(-1)?.mark||r?.mark;
const confirmed=r=>r?.mark==='Z'&&r.day>r.first;
const link=(url,caption)=>`<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${caption}</a>`;
const paragraph=text=>`<p>${escape(text)}</p>`;
const note=(title,body)=>`<details><summary>${title}</summary>${body}</details>`;
const groups=items=>items.split('/').map(g=>g.trim());

const escape=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const arabic=(value,cls='')=>`<bdi class="arabic ${cls}" lang="ar" dir="rtl">${escape(value)}</bdi>`;
const western=value=>`<bdi dir="ltr">${escape(value)}</bdi>`;
const dayAfter=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
function due(row){
  if(!row?.done||row.review||row.checks?.length>=2)return '';
  if(!row.checks?.length)return dayAfter(row.done,1);
  return [dayAfter(row.done,7),dayAfter(row.checks[0].day,1)].sort()[1];
}
function rounds(n,count){
  const order=[];
  for(let i=0;i<count;i++){
    const block=Array.from({length:n},(_,k)=>k);
    for(let j=n-1;j>0;j--){
      const k=Math.floor(Math.random()*(j+1));
      [block[j],block[k]]=[block[k],block[j]];
    }
    if(order[order.length-1]===block[0])block.reverse();
    order.push(...block);
  }
  return order;
}
const letters=[...'ابتثجحخدذرزسشصضطظعغفقكلمنهويء'];
function dots(c){
  if('بج'.includes(c))return 'below1';
  if(c==='ي')return 'below2';
  if('خذزضظغفن'.includes(c))return 'above1';
  if('تق'.includes(c))return 'above2';
  return 'ثش'.includes(c)?'above3':'none';
}
function forms(c){
  return 'ادذرزو'.includes(c)?[c,'ـ'+c]:[c+'ـ','ـ'+c+'ـ','ـ'+c];
}
const soundIcon=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>`;
const arch=`<svg class="arch" viewBox="0 0 210 173" aria-hidden="true" fill="none" stroke="currentColor"><path d="M12 171V103Q12 50 105 3Q198 50 198 103V171 M20 171V103Q20 54 105 12Q190 54 190 103V171"/><path d="m105 20 3 6-3 6-3-6zM0 164h39m132 0h39"/></svg>`;
const css=`
:host{display:block;container-type:inline-size;color:var(--nh-card-text,inherit);--ink:var(--nh-card-accent-ink,currentColor);--line:var(--nh-card-line,color-mix(in srgb,currentColor 22%,transparent));font:inherit;line-height:1.5}
*{box-sizing:border-box}button,a{font:inherit;color:inherit;touch-action:manipulation}
button{border:1px solid var(--line);border-radius:13px;min-height:44px;background:transparent;padding:9px 14px;cursor:pointer;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:7px;line-height:1.35;max-width:100%;overflow-wrap:anywhere}
button svg{width:20px;flex-shrink:0}button:disabled{opacity:.52;cursor:default}
button:not(:disabled):hover,button[aria-pressed=true]{background:color-mix(in srgb,var(--ink) 9%,transparent);border-color:var(--ink)}
button.primary,button.primary:enabled:hover{background:var(--nh-action,#165b49);color:var(--nh-on-action,white);border-color:transparent}
:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.top,.row,.foot,.meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.top{justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:10px}.top bdi{overflow-wrap:anywhere}
.top button,.flat{font-size:.92em;padding:7px 10px}.flat{border-color:transparent;color:var(--ink)}
.body{text-align:center}.meta{justify-content:center;color:var(--ink);font-weight:600;font-size:.95em;margin-top:16px}
h3{font-size:1.25em;line-height:1.35;margin:5px 0 10px}p{margin:6px auto;max-width:53ch}
:host(:lang(ur)){line-height:1.9}:host(:lang(ur)) button{line-height:1.75}
:host([dir=rtl]) .coach,:host([dir=rtl]) .guide{direction:rtl}
small,.small{font-size:.9em;opacity:.88}.row{justify-content:center}
.arabic{font:normal clamp(31px,8cqi,50px)/1.8 "Noto Naskh Arabic","Traditional Arabic","Times New Roman",serif;letter-spacing:normal}
.gate{position:relative;display:grid;place-items:center;min-height:174px;padding-top:24px;margin:auto;background:var(--nh-page-bg,transparent);color:var(--nh-page-ink,inherit);border-radius:16px}
.gate .arabic{font-size:92px;line-height:1.5}.arch{position:absolute;height:170px;width:210px;color:var(--nh-page-accent,var(--ink));opacity:.62;inset:0;margin:auto;mask-image:linear-gradient(black 68%,transparent)}
.name{font-size:1.35em;font-weight:600;line-height:1.4;margin:0 auto}
.shape{display:grid;justify-items:center;gap:6px;min-width:0}.shape small{font-size:.875rem;overflow-wrap:anywhere}
.register{display:grid;grid-template-columns:repeat(auto-fit,minmax(80px,1fr));gap:7px;margin:12px 0}
.register button{display:grid;gap:3px;padding:4px 2px 10px}.register .arabic{font-size:32px}
.register small{font-weight:400}.register strong{color:var(--ink)}.register bdi{line-height:1.5}
.symbol{margin:12px auto 4px;display:flex;gap:.45em;justify-content:center;align-items:center;flex-wrap:wrap}
.symbol .arabic{font-size:clamp(44px,14cqi,76px)}.verse .arabic,.long .arabic{font-size:clamp(24px,6cqi,36px);line-height:2}
.pair{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:9px;margin:15px 0}
.pair button{flex-direction:column;padding:10px 4px 13px;position:relative;min-width:0;gap:0;min-height:86px}
.pair button[aria-pressed=true]:after{content:"";position:absolute;bottom:5px;width:30px;height:2px;background:var(--ink)}
.pair .arabic{font-size:clamp(37px,10cqi,62px)}
.pair.long{grid-template-columns:1fr}.pair.long button{min-height:64px}.pair.long .arabic{font-size:clamp(24px,6cqi,34px)}
.pair.medium .arabic{font-size:clamp(25px,6cqi,39px)}
.dots .arabic{font-family:Tahoma,Arial,sans-serif}
.foot{justify-content:center;margin:15px auto 3px}.foot>button{flex:1 1 114px;max-width:236px}
.feedback{color:var(--ink);min-height:1.5em;margin-top:9px}.note{border-block-start:1px solid var(--line);padding-top:12px;margin:16px auto 0}
details{text-align:start;border-top:1px solid var(--line);padding:4px 0}summary{cursor:pointer;padding:11px 1px;font-weight:600}
.list{display:grid;gap:6px;padding:2px 0 10px}.list button,.stat{display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:start}
.list button .arabic,.stat .arabic{font-size:23px}.list small{color:var(--ink)}.stat{border-bottom:1px solid var(--line);padding:9px 4px}
.stat>span:first-child{flex:1;min-width:0}.stat>span:last-child{white-space:nowrap}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(46px,1fr));gap:5px}.grid button{padding:1px}.grid .arabic{font-size:26px}
progress{display:block;width:100%;height:7px;accent-color:var(--ink);margin:10px auto 15px}
a{color:var(--ink)}.sources{overflow-wrap:anywhere}.sources p{margin:10px 0}
@container(max-width:415px){.top{gap:4px}.top button{font-size:.9em;padding:6px 8px}.pair{gap:5px}.row{gap:4px}.pair.medium{grid-template-columns:1fr}.pair.medium button{min-height:58px;padding:5px}.pair.medium .arabic{font-size:29px}.top .row{flex-wrap:wrap}.name{font-size:1.2em}}
.pair{grid-template-columns:repeat(var(--n),minmax(0,1fr))}
.pair.medium .arabic,.test .arabic{font-size:clamp(28px,7cqi,40px)}
.test{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;margin-block:12px}
.test .arabic{padding-inline:6px;max-width:100%;overflow-wrap:normal}
.test button{padding:3px 9px;min-width:50px}
.coach{text-align:start;margin:14px auto 0;border-radius:14px;padding:12px 14px;background:color-mix(in srgb,var(--ink) 6%,transparent)}
.coach p,.body details p{margin:5px 0 10px;max-width:none}
.guide{margin-top:16px;text-align:start}
.guide small,.meta small{font-weight:400}
.badge{font-size:.87em;color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:3px 7px;display:inline-block}
.stat{flex-wrap:wrap}.list button small{flex-shrink:0;max-width:45%}
.chapter{max-width:100%;text-align:start;font-weight:600}
.test button .arabic{font-size:clamp(23px,6cqi,34px)}
.test button svg{width:16px}
.focus{border-inline-start:2px solid var(--ink);padding-inline:10px}
.focus .arabic{font-size:26px}
.test .long{font-size:clamp(24px,6cqi,32px);line-height:2}
details[open] summary{color:var(--ink)}
.name,.stat,.chapter,summary,p,.meta{overflow-wrap:anywhere}
.pair .arabic,.test .arabic,.symbol .arabic{word-break:normal;overflow-wrap:normal}
@container(max-width:415px){.list button{flex-wrap:wrap}.list button small{max-width:100%}.test{gap:4px}.test .arabic{padding-inline:2px}.pair button{font-size:.94em}.symbol{gap:.22em}.coach{padding:8px}.pair .arabic{font-size:34px}}
@media(forced-colors:active){button[aria-pressed=true]{outline:2px solid Highlight}}
`;

export class KidsCourse {
  constructor(panel){this.p=panel;this.generation=0;this.playId=0;}
  card(){return '<div data-kids-course data-i18n-skip></div>';}
  get course(){return this.p.data.personal?.kids_path||{};}
  get records(){return this.course.lessons||{};}
  get lesson(){return this.edition.lessons.find(l=>l.id===this.course.current)||this.edition.lessons[0];}
  get row(){return this.records[this.lesson.id]||{step:0};}
  get today(){return this.p.localDay(this.p.now());}
  get t(){return translations[this.locale];}
  get member(){return this.p.data.household?.active||'self';}
  get token(){return this.member+':'+(this.course.rev||0);}
  get q(){return this.row.step-this.lesson.items.length-(this.lesson.items.length>1?1:0);}
  get target(){return this.row.order?.[this.q];}
  async bind(){
    const node=this.p.shadowRoot.querySelector('[data-kids-course]');
    if(!node)return;
    const generation=++this.generation;
    this.root=node.shadowRoot||node.attachShadow({mode:'open'});
    this.handlers?.abort();
    this.handlers=new AbortController();
    this.root.addEventListener('click',event=>{
      const button=event.target.closest('button[data-k]');
      if(button&&!button.disabled&&!this.p.busy)this.click(button.dataset.k,button.dataset.v);
    },{signal:this.handlers.signal});
    try{
      await loadLessons();
      const requested=(this.p.locale||'en').split(/[-_]/)[0].toLowerCase();
      const locale=Object.hasOwn(translations,requested)?requested:'en';
      const edition=await loadEdition(locale);
      if(generation!==this.generation||!node.isConnected)return;
      this.locale=locale;this.edition=edition;
      node.lang=locale;node.dir=['ar','ur'].includes(locale)?'rtl':'ltr';
    }
    catch{
      if(generation===this.generation)this.root.innerHTML=`<style>${css}</style><button data-k="retry">↻ NoorHub Kids</button>`;
      return;
    }
    if(generation!==this.generation||!node.isConnected)return;
    this.resetStep();
    this.draw();
  }
  close(){
    ++this.generation;
    this.stop();
    this.handlers?.abort();
    this.root=null;this.view='';this.lastDraw=null;
  }
  stop(){
    ++this.playId;
    if(this.audio){
      this.audio.onended=this.audio.onerror=null;
      this.audio.pause();this.audio.removeAttribute('src');this.audio.load();
      this.audio=null;
    }
    if(this.blob)URL.revokeObjectURL(this.blob);
    this.blob=null;this.playing=false;
  }
  resetStep(){
    this.stop();this.heard=false;this.error=false;this.focus=-1;this.tried=false;
    this.seen=new Set();this.key=this.token;
  }
  async play(key,index){
    const same=this.playing&&this.focus===index;
    this.stop();this.error=false;
    if(same){this.draw();return;}
    this.focus=index;this.playing=true;
    const id=this.playId;
    const audio=this.audio=new Audio();
    const finish=ok=>{
      if(id!==this.playId||this.key!==this.token)return;
      this.stop();this.error=!ok;
      if(ok&&index!==-2){this.heard=true;this.seen.add(index);}
      this.draw();
    };
    audio.onended=()=>finish(true);
    audio.onerror=()=>finish(false);
    this.draw();
    try{
      if(catalog.clips[key]||catalog.speech[key]){
        const blob=await blobFor(key);
        if(id!==this.playId)return;
        audio.src=this.blob=URL.createObjectURL(blob);
      }else{
        audio.referrerPolicy='no-referrer';
        await this.p.audioPlayer.play(audio,catalog.verses[key].audio);
        return;
      }
      await audio.play();
    }catch{finish(false);}
  }
  btn(op,text,value='',cls='',disabled=false,selected=null){
    return `<button type="button" class="${cls}" data-k="${op}" data-v="${value}" ${disabled?'disabled':''} ${selected===null?'':'aria-pressed="'+selected+'"'}>${text}</button>`;
  }
  listen(){
    const t=this.t;
    const type=this.playing?'stop':'play',text=this.playing?t.stop:this.heard||this.error?t.again:t.listen;
    return this.p.audioPlayer.strip(`<button type="button" data-icon="${type}" data-k="play" data-v="" title="${escape(text)}" aria-label="${escape(text)}">${this.p.audioPlayer.icon(type)}</button>`);
  }
  date(key){return new Date(key+'T12:00:00Z').toLocaleDateString(this.locale,{day:'numeric',month:'short',timeZone:'UTC'});}
  title(l){return `<span class="chapter">${l.number} · ${escape(l.title)}</span>`;}
  glyph(item,form=-1){
    if(this.lesson.level===4&&form>=0){
      const shape=forms(item[0]);
      return shape[form%shape.length];
    }
    return item[1];
  }
  guide(l){
    const t=this.t;
    const refs=l.sources.map(k=>this.edition.sources[k]).map(s=>link(s.url,escape(s.title))).join(' · ');
    const verses=l.verses.map(v=>link(v.source,western(v.ref))).join(' · ');
    return `<div class="guide">
      ${note(t.goal,paragraph(l.goal)+'<b>'+t.guided+'</b>'+paragraph(l.guided)+'<b>'+t.rule+'</b>'+paragraph(l.passRule)+'<b>'+t.practice+'</b>'+paragraph(l.remedy))}
      ${note(t.sources,`<div class="sources">${refs}<p>${verses}</p></div>`)}</div>`;
  }
  detail(index,large){
    const l=this.lesson,[key,glyph,label,meaning]=l.items[index],t=this.t;
    let art='',hint='';
    if(l.level<=2){
      if(large)art=`<div class="gate">${arch}${arabic(key)}</div>`;
      hint=t[dots(key)];
    }else if(l.level===4){
      const shapes=forms(key),positions=t.links.split(' · ');
      if(large)art=`<div class="symbol" dir="rtl">${shapes.map((c,i)=>`<div class="shape">${arabic(c)}
        ${shapes.length===3?'<small dir="auto">'+positions[i]+'</small>':''}</div>`).join('')}</div>`;
      hint=shapes.length===2?t.break:'';
    }else if(large)art=`<div class="symbol ${l.level>=8?'long':''}">${arabic(glyph)}</div>`;
    const name=l.level===4?arabic(key)+' · '+western(label):western(label);
    const extra=l.level===7&&l.audio.length&&index===l.items.findIndex(it=>it[1].normalize('NFD').replace(/\p{M}/gu,'')===l.audio[0]);
    return `${art}<div class="name">${name}</div>${hint?'<p>'+hint+'</p>':''}
      ${meaning?note(t.meaning,paragraph(meaning)):''}
      ${extra?note(t.recording,paragraph(l.audioNote)+this.btn('extra',soundIcon+arabic(l.audio[0]),0)):''}`;
  }
  coach(l){
    const t=this.t;
    return `<div class="coach"><b>${t.sound}</b>
      ${l.focus?'<div class="focus">'+arabic(l.focus)+'</div>':''}${paragraph(l.pronunciation)}
      ${l.level===4?paragraph(l.audioNote):''}${l.items.length<=1?paragraph(l.guided):''}</div>`;
  }
  stages(){
    const t=this.t,row=this.row,l=this.lesson,n=l.items.length;
    const heading=`<div class="meta">${l.level} · ${escape(this.edition.levels[l.level-1].title)} · ${western(l.number+' / '+this.edition.lessons.length)}</div>`;
    if(row.done&&!row.review)return heading+this.result();
    if(row.step<n){
      return heading+`<h3>${l.level<=2?t.one:escape(l.title)} · ${western((row.step+1)+' / '+n)}</h3>
        ${this.detail(row.step,true)}
        <div class="foot">${this.listen()}${this.btn('next',t.next,'','',!this.seen.has(row.step)||this.playing)}</div>
        ${this.coach(l)}`;
    }
    const isCompare=n>1&&row.step===n,q=this.q;
    if(!isCompare&&q===(row.order?.length||0))return heading+this.transfer();
    const indexes=isCompare?l.items.map((_,i)=>i):this.options();
    const title=isCompare?t.compare:row.review?t.review:q<n?t.guided:t.solo;
    const count=isCompare?'':western((row.review||q<n?q+1:q-n+1)+' / '+(row.review||q<n?n:n*2));
    const wide=l.level>=8?'long':l.level>=5?'medium':'';
    const picks=indexes.map(i=>{
      const item=l.items[i],glyph=arabic(this.glyph(item,isCompare?0:Math.floor(q/n)));
      return isCompare?this.btn('sample',glyph+western(item[2]),i,'',false,this.focus===i):
        this.btn('answer',glyph,i,'',!this.heard||row.solved||this.playing,row.solved?this.target===i:null);
    }).join('');
    const grid=`<div class="pair ${wide}" style="--n:${Math.min(indexes.length,indexes.length===4?2:3)}" dir="rtl">${picks}</div>`;
    if(isCompare)return heading+`<h3>${title}</h3><p>${t.tap}</p>${grid}
        ${this.focus>=0&&this.focus<n?this.detail(this.focus,false):''}
        <div class="foot">${this.btn('next',t.next+' · '+this.seen.size+'/'+n,'','primary',this.seen.size!==n||this.playing)}</div>
        <div class="coach"><b>${t.guided}</b>${paragraph(l.guided)}</div>`;
    const feedback=row.solved?(row.help?t.helped:t.right):this.tried?t.retry:'';
    const target=l.items[this.target];
    const hint=row.help&&!row.solved?`<p>${western(target[2])}</p>${arabic(this.glyph(target,Math.floor(q/n)))}`:'';
    const button=row.solved?this.btn('next',t.next,'','primary'):
      this.btn('hint',t.hint,'','flat',row.help||!this.heard||this.playing);
    return heading+`<h3>${title} · ${count}</h3><p>${t.ask}</p>
      <div class="foot">${this.listen()}</div>${grid}
      <div role="status" class="feedback">${feedback}</div>${hint}
      ${row.solved?this.detail(this.target,false):''}
      <div class="foot">${button}</div>${!row.review&&q>=n?'<p class="small">'+t.first+'</p>':''}`;
  }
  options(){
    const n=this.lesson.items.length,q=this.q,round=Math.floor(q/n);
    const pool=this.row.order.slice(round*n,(round+1)*n).filter(i=>i!==this.target);
    if(q%2)pool.reverse();
    const result=pool.slice(0,2);
    result.splice((this.row.order.indexOf(this.target)+round+this.row.order[0])%(result.length+1),0,this.target);
    return result;
  }
  marks(op,help=false,disabled=false){
    return `<div class="foot">${['Z','H','O'].map(k=>this.btn(op,this.t[k],k,k==='Z'?'primary':'',disabled||(help&&k==='Z'))).join('')}</div>`;
  }
  models(items,op){
    return `<div class="test" dir="rtl">${items.map(([key,glyph],i)=>this.btn(op,
      arabic(glyph)+(catalog.verses[key]?western(key):'')+soundIcon,i,'',false,this.focus===i)).join('')}</div>`;
  }
  puzzle(puzzle){
    const row=this.row,l=this.lesson,t=this.t,n=puzzle.options.length;
    const indexes=l.level===2?row.order.slice(-n):Array.from({length:n},(_,i)=>(i+l.number)%n);
    const feedback=row.found?(row.miss?t.helped:t.right):row.miss?t.retry:'';
    return `<div class="test" dir="rtl">${indexes.map(i=>this.btn('identify',arabic(puzzle.options[i]),i,'',!!row.found,row.found?i===puzzle.index:null)).join('')}</div>
      <div role="status" class="feedback">${feedback}</div>`;
  }
  transfer(){
    const t=this.t,l=this.lesson,row=this.row,read=!!row.read;
    const puzzle=catalog.puzzles[l.id];
    const cards=l.level===1?row.order.slice(-l.items.length).map(i=>l.items[i]):l.test;
    const choices=puzzle&&!read?this.puzzle(puzzle):'';
    const text=l.level===4?arabic(l.challenge):cards.map(([,glyph])=>arabic(glyph,l.level>=8?'long':'')).join(' ');
    const task=`<h3>${row.review?t.review:t.solo} · ${escape(l.title)}</h3>
      <p>${t.aloud}</p>${l.level===2&&!read?'':'<div class="test" dir="rtl">'+text+'</div>'}
      ${l.level===2?paragraph(l.number===14?t.twoBelow:l.guided):''}
      ${paragraph(l.independent)}${choices}`;
    if(!read)return task+`<div class="foot">${this.btn('read',t.tried,'','primary',!!puzzle&&!row.found)}${this.btn('prompt',t.need)}</div>`;
    return task+`<div class="coach"><b>${t.key}</b>${paragraph(l.answer)}
      ${this.models(l.test,'model')}
      ${l.level===10?this.coach(l):''}
      <b>${t.rule}</b>${paragraph(l.passRule)}
      ${note(t.practice,paragraph(l.remedy))}</div>
      <p>${t.companion}</p>${row.read==='prompt'?'<p>'+t.helped+'</p>':''}
      ${this.marks('assess',row.read==='prompt',this.playing)}
      <p class="small">${t.interval}</p>`;
  }
  result(){
    const t=this.t,row=this.row,l=this.lesson,next=this.edition.lessons[l.number],level=this.edition.levels[l.level-1];
    const date=due(row),mark=lastMark(row);
    const results=l.items.length>1?l.items.map((item,i)=>{
      const checks=(row.checks||[]).map(r=>this.date(r.day)+' '+(r.hits[i]?'✓':'○'));
      return `<div class="stat"><span>${arabic(this.glyph(item))} ${western(item[2])}</span>
        <span>${western(row.hits[i]+' / 2')}${checks.length?'<br><small>'+checks.join(' · ')+'</small>':''}</span></div>`;
    }).join(''):'';
    const timeline=[row,...(row.checks||[])].map(r=>`<span class="badge">${this.date(r.day||r.done)} · ${t[r.mark]}</span>`).join(' ');
    return `<h3>${escape(l.title)}</h3><p>${t.aloud}</p>${timeline}
      ${mark!=='Z'?'<div class="coach"><b>'+t.practice+'</b>'+paragraph(l.remedy)+'</div>':''}
      ${results?'<h3>'+t.score+'</h3>'+results+'<p class="small">'+t.first+'</p>':''}
      ${date?(date<=this.today?this.btn('review',t.review,'','primary'):'<p>'+t.review+' · '+this.date(date)+'</p>'):''}
      <div class="foot">${this.btn('restart',t.redo)}
      ${l.number===level.end?this.btn('exam',t.exam,l.level,'primary'):next?this.btn('open',t.start,next.id,'primary'):''}</div>`;
  }
  menu(){
    const t=this.t,records=this.records,lessons=this.edition.lessons;
    const complete=lessons.filter(l=>records[l.id]?.done).length;
    const dueNow=lessons.filter(l=>due(records[l.id])&&due(records[l.id])<=this.today);
    const line=l=>{
      const r=records[l.id],status=r?.review?t.review:r?.done?t[lastMark(r)]:r?t.resume:'';
      return this.btn('open',this.title(l)+'<small>'+status+'</small>',l.id,'',false,this.lesson===l);
    };
    const chapters=this.edition.levels.map(l=>{
      const set=lessons.slice(l.start-1,l.end),e=this.course.exams?.['level'+l.level];
      return `<details ${this.lesson.level===l.level?'open':''}>
        <summary>${l.level} · ${escape(l.title)} · ${western(set.filter(s=>records[s.id]?.done).length+' / '+set.length)} ${confirmed(e)?'✓':''}</summary>
        ${paragraph(l.objective)}${paragraph(l.prerequisite)}
        <div class="list">${set.map(line).join('')}${this.btn('exam',t.exam+(e?' · '+t[e.mark]:''),l.level)}</div>
        </details>`;
    }).join('');
    return `<div class="meta">${t.progress} · ${western(complete+' / '+lessons.length)}</div><progress max="${lessons.length}" value="${complete}"></progress>
      <div class="row">${this.btn('reference',t.reference)}${this.btn('parents',t.parents)}</div>
      ${dueNow.length?note(t.review+' · '+dueNow.length,'<div class="list">'+dueNow.map(line).join('')+'</div>'):''}
      ${chapters}`;
  }
  get exam(){return this.edition.levels[this.level-1];}
  examItems(){
    const l=this.exam;
    if(l.level>=9){
      const refs=l.level===9?groups(l.items).map(r=>catalog.verses[r]):catalog.finalExamples;
      return refs.map(verseItem);
    }
    const test=groups(l.items).flatMap(g=>l.level===8?[g]:g.split(/\s+/));
    if(l.level===7)test.push(...'رَجُلٌ بَقَرٌ رِيحٌ حُوتٌ خَاتَمٌ'.split(' '));
    if(l.level===8)test.push('هَٰذَا حَجَرٌ','أَقْرَأُ دَرْسًا');
    if(l.level===4)return test.flatMap(g=>[g[0],g.at(-2)]).map(g=>[g,g]);
    return test.map(g=>[g,g]);
  }
  examPage(){
    const t=this.t,l=this.exam,e=this.course.exams?.['level'+l.level];
    const test=l.level>=9?this.examItems().map(([,glyph,ref])=>`<div class="verse">${arabic(glyph)} ${western(ref)}</div>`).join(''):
      groups(l.items).map(g=>`<div class="test" dir="rtl">${(l.level===8?[g]:g.split(/\s+/)).map(x=>arabic(x)).join(' ')}</div>`).join('');
    const status=e?`<p class="badge">${t[e.mark]} · ${confirmed(e)?this.date(e.first)+' + ':''}${this.date(e.day)}</p>
      ${confirmed(e)?'<p>'+t.passed+'</p>':e.mark==='Z'?'<p>'+t.later+'</p>':paragraph(l.remedy)}`:'';
    const next=l.level<10?this.btn('open',t.start,lessonKey(l.end+1)):'';
    return `<div class="meta">${t.exam} · ${l.level}</div><h3>${escape(l.title)}</h3>
      ${status}${paragraph(l.exam)}${l.level===10?western(l.items):''}${test}
      ${this.checked?`<div class="coach"><b>${t.key}</b>${paragraph(l.answer)}
        ${this.models(this.examItems(),'examplay')}
        <b>${t.rule}</b>${paragraph(l.passRule)}${note(t.practice,paragraph(l.remedy))}</div>
        <p>${t.companion}</p>${this.marks('grade',false,this.playing)}`:
        `<div class="foot">${this.btn('key',t.key,'','primary')}${confirmed(e)?next:''}</div>`}
      ${note(t.sources,l.sources.map(k=>link(this.edition.sources[k].url,escape(this.edition.sources[k].title))).join(' · '))}`;
  }
  reference(){
    const alphabet=letters;
    const current=alphabet[this.focus];
    return `<h3>${this.t.reference}</h3><div class="grid" dir="rtl">${alphabet.map((c,i)=>this.btn('letter',arabic(c),i,'',false,this.focus===i)).join('')}</div>
      ${current?'<div class="gate">'+arch+arabic(current)+'</div><p>'+western(catalog.letters[current])+' · '+this.t[dots(current)]+'</p>':''}`;
  }
  parents(){
    const t=this.t;
    const old=this.p.data.personal?.kids_course?.lessons||{};
    const legacy=catalog.legacy.filter(l=>old[l.id]).map(l=>{
      const r=old[l.id];
      return '<div class="stat"><span>'+l.items.map(i=>i[1]?arabic(i[1]):western(i[0])).join(' ')+'</span><span>'+
        (r.done?this.date(r.done)+' · '+western(r.hits.reduce((a,b)=>a+b,0)+' / '+(l.items.length*2)):t.resume)+'</span></div>';
    }).join('');
    const attention=this.edition.lessons.filter(l=>['H','O'].includes(lastMark(this.records[l.id]))).map(l=>
      this.btn('open',this.title(l),l.id)).join('');
    const credits=Object.entries(catalog.wordSources).map(([k,url])=>link(url,arabic(k))).join(' · ');
    const progress=letters.map(c=>{
      const lesson=this.edition.lessons.find(l=>l.level===1&&l.items.some(([key])=>key===c));
      const item=lesson.items.findIndex(([key])=>key===c);
      const row=this.records[lesson.id];
      const checks=(row?.checks||[]).map(r=>r.hits[item]?'✓':'○');
      const hits=row?.done?row.hits:row?.previous?.hits;
      const score=hits?western(hits[item]+' / 2'):'—';
      return this.btn('open',arabic(c)+'<strong>'+score+'</strong><small>'+western(checks.join(' ')||'·')+'</small>',lesson.id);
    }).join('');
    return `<h3>${t.parents}</h3><p>${t.adult}</p>
      ${attention?note(t.practice,'<div class="list">'+attention+'</div>'):''}
      ${legacy?note(t.previous+' · 44',legacy):''}
      <details open><summary>${t.level1} · ${t.progress}</summary>
      <p>${t.first} ${t.interval}</p><p class="small">✓ ${t.score} · ○ ${t.helped}</p>
      <div class="register" dir="rtl">${progress}</div></details><p>${t.online}</p>
      <details class="sources"><summary>${t.sources}</summary>
        <p>${link('https://commons.wikimedia.org/wiki/File:The_Arabic_Alphabet-0Isyy_ZvZR8.webm','Lesson 1 · The Arabic Alphabet')} · Waikato Islamic School of Education · ${link('https://creativecommons.org/licenses/by/3.0/','CC BY 3.0')}</p>
        <p>${credits}<br>Shtooka Project · Nhaily Mustapha, Vion Nicolas · ${link('https://creativecommons.org/licenses/by/3.0/us/','CC BY 3.0 US')}</p>
        <p>${t.edits}</p>
        <p>${t.synthetic} · ${link('https://github.com/espeak-ng/espeak-ng','eSpeak NG · ar')}</p>
        <p>${link('https://quranenc.com/','QuranEnc')} · ${link('https://everyayah.com/','EveryAyah')} · Mahmoud Khalil Al-Husary</p>
      </details>`;
  }
  draw(){
    if(!this.root||this.key!==this.token)return;
    const t=this.t,view=this.view,member=this.p.data.household?this.p.profilesUI.name(this.member):'';
    const old=this.root.activeElement?.dataset;
    const step=[this.lesson.id,this.row.step,this.row.read,view,this.level].join('/');
    const opened=this.lastDraw===step?[...this.root.querySelectorAll('details[open]')].map(e=>e.firstElementChild.textContent):[];
    this.lastDraw=step;
    const top=`<div class="top"><strong><bdi>${escape(member)}</bdi></strong>
      <div class="row">${view==='menu'?'':this.btn('menu',t.lessons)}
      ${view?this.btn('back',t.back):this.btn('parents',t.parents,'','flat')}</div></div>`;
    const body=view==='menu'?this.menu():view==='parents'?this.parents():view==='reference'?this.reference():
      view==='exam'?this.examPage():this.stages();
    const level=view==='exam'?this.level:view?0:this.lesson.level;
    const online=level>=9,synthetic=[3,5,6,7,8].includes(level);
    const hideGuide=!view&&this.lesson.level===10&&!this.row.read&&!this.row.done;
    this.root.innerHTML=`<style>${css}${this.p.audioPlayer.style}</style>${top}<section class="body ${!view&&level===2?'dots':''}">
      ${body}${this.error?'<p role="alert">'+t.error+'</p>':''}
      ${online?'<p class="small note">Al-Husary · '+t.online+'</p>':''}
      ${synthetic?'<p class="small note">'+t.synthetic+'</p>':''}
      ${!view&&!hideGuide?this.guide(this.lesson):''}</section>`;
    if(this.playing&&this.audio)this.p.audioPlayer.follow(this.root.querySelector('.nh-strip'),this.audio);
    for(const d of this.root.querySelectorAll('details'))if(opened.includes(d.firstElementChild.textContent))d.open=true;
    if(old?.k)this.root.querySelector(`[data-k="${old.k}"][data-v="${old.v}"]:enabled`)?.focus({preventScroll:true});
  }
  async click(op,value){
    if(op==='retry')return this.bind();
    if(this.key!==this.token)return;
    if(['menu','back','parents','reference','exam','key'].includes(op)){
      if(op==='exam')this.level=Number(value);
      this.view=op==='back'?'':op==='key'?'exam':op;
      this.checked=op==='key';this.resetStep();this.draw();return;
    }
    const l=this.lesson,index=Number(value);
    if(op==='letter')return this.play(letters[index],index);
    if(op==='sample')return this.play(l.items[index][0],index);
    if(op==='extra')return this.play(l.audio[index],-2);
    if(op==='model')return this.play(l.test[index][0],index);
    if(op==='examplay')return this.play(this.examItems()[index][0],index);
    if(op==='play'){
      const i=this.q<0?this.row.step:this.target;
      return this.play(l.items[i][0],i);
    }
    const lesson=op==='open'?value:op==='grade'?'level'+this.level:l.id;
    const payload={op:op==='grade'?'exam':op,lesson,rev:this.course.rev||0};
    if(op==='answer'||op==='identify')payload.index=index;
    if(op==='assess'||op==='grade')payload.mark=value;
    const generation=this.generation,member=this.member;
    this.stop();
    const saved=await this.p.change('kids_lesson',payload,false);
    if(!saved||generation!==this.generation||member!==this.member)return;
    this.view=op==='grade'?'exam':'';
    this.checked=false;
    if(op==='answer'||op==='hint'){
      this.key=this.token;this.tried=op==='answer'&&!this.row.solved;
    }else this.resetStep();
    this.draw();
  }
  // Standalone demo. Only HA persists a real household's results.
  static demo(personal,value,today){
    const c=personal.kids_path||{}, {op,lesson,index,mark}=value;
    const fail=()=>{throw Error('NoorHub Kids');};
    if(value.rev!==(c.rev||0))fail();
    const updated={...c,rev:value.rev+1};
    if(['assess','exam'].includes(op)&&!['Z','H','O'].includes(mark))fail();
    if(op==='exam'){
      if(!catalog.levels.some(e=>'level'+e.level===lesson))fail();
      const entry={mark,day:today};
      if(mark==='Z')entry.first=c.exams?.[lesson]?.first||today;
      personal.kids_path={...updated,exams:{...c.exams,[lesson]:entry}};
      return;
    }
    const l=catalog.lessons.find(item=>item.id===lesson);
    if(!l||(op!=='open'&&lesson!==(c.current||'k001')))fail();
    const n=l.items.length,start=n+(n>1?1:0);
    let r=structuredClone(c.lessons?.[lesson]||{});
    if(op==='restart'){
      if(!r.done||r.review)fail();
      r={previous:{done:r.done,hits:r.hits,mark:r.mark,checks:r.checks||[]}};
    }
    if(r.step===undefined)Object.assign(r,{step:0,hits:Array(n).fill(0),order:n>1?rounds(n,3):[]});
    const q=r.step-start;
    if(op==='review'&&due(r)&&due(r)<=today){
      Object.assign(r,{step:start,order:n>1?rounds(n,1):[],review:true,recall:Array(n).fill(0)});
    }else if(!['open','restart'].includes(op)){
      if(r.done&&!r.review)fail();
      if(op==='next'&&q<r.order.length&&(q<0||r.solved)){
        r.step++;delete r.solved;delete r.help;
      }else if(['hint','answer'].includes(op)&&q>=0&&q<r.order.length&&!r.solved){
        if(op==='answer'&&(!Number.isInteger(index)||index<0||index>=n))fail();
        if(op==='hint'||index!==r.order[q])r.help=true;
        else{
          r.solved=true;
          if(!r.help&&(r.review||q>=n))(r.review?r.recall:r.hits)[index]++;
        }
      }else if(q===r.order.length&&op==='identify'&&catalog.puzzles[lesson]&&!r.read&&!r.found){
        const {options,index:solution}=catalog.puzzles[lesson];
        if(!Number.isInteger(index)||index<0||index>=options.length)fail();
        r[index===solution?'found':'miss']=true;
      }else if(q===r.order.length&&['read','prompt'].includes(op)&&!r.read){
        if(catalog.puzzles[lesson]&&op==='read'&&!r.found)fail();
        r.read=r.miss?'prompt':op;delete r.found;delete r.miss;
      }else if(q===r.order.length&&op==='assess'&&r.read){
        if(r.read==='prompt'&&mark==='Z')fail();
        delete r.read;r.order=[];
        if(r.review){
          r.checks=[...(r.checks||[]),{day:today,hits:r.recall,mark}];delete r.recall;delete r.review;
        }else{r.done=today;r.mark=mark;delete r.previous;}
      }else fail();
    }
    personal.kids_path={...updated,current:lesson,lessons:{...c.lessons,[lesson]:r}};
  }
}

