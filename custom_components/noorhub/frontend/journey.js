// Distances use calendar dates, never elapsed local hours. Intervals are zero-based, end exclusive.
// Juz boundaries checked against https://quran.com/juz/1 … /30 in the Hafs numbering used by QuranEnc.
const starts=["1:1","2:142","2:253","3:93","4:24","4:148","5:82","6:111","7:88","8:41","9:93","11:6","12:53","15:1","17:1","18:75","21:1","23:1","25:21","27:56","29:46","33:31","36:28","39:32","41:47","46:1","51:31","58:1","67:1","78:1"];
const dayMs=86400000;
const dayDiff=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/dayMs);
const moveDay=(day,n)=>new Date(Date.parse(day)+n*dayMs).toISOString().slice(0,10);
const times=['fajr','dhuhr','asr','maghrib','isha'];
const prayerNames=['Fajr','Dhuhr','Asr','Maghrib','Isha'];
const plans={full:'Hele Koran',half:'Eerste 15 juz',second:'Laatste 15 juz',double:'Twee keer de Koran',chapters:'Gekozen soera’s',range:'Eigen versbereik'};
const layouts={single:'Eén leesmoment',prayers:'Bij de vijf gebeden',fajr:'Voor en na Fajr',iftar:'Voor en na iftar',custom:'Eigen tijden'};
const numbers=(n,first=0)=>Array.from({length:n},(_,i)=>i+first);
const expand=ranges=>new Set(ranges.flatMap(([a,b])=>numbers(b-a,a)));
const pack=set=>{
 const ranges=[];
 for(const n of [...set].sort((a,b)=>a-b)){
  const prev=ranges.at(-1);
  if(prev?.[1]===n)prev[1]++;else ranges.push([n,n+1]);
 }
 return ranges;
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const options=(items,selected)=>Object.entries(items).map(([v,n])=>`<option value="${esc(v)}" ${String(selected)===v?'selected':''}>${esc(n)}</option>`).join('');
const btn=(a,t,v='',primary=false)=>`<button type="button" class="btn ${primary?'primary':''}" data-journey="${a}" data-j-value="${esc(v)}">${esc(t)}</button>`;
const tick=(key,label,value)=>`<label class="jq-tick"><input type="checkbox" name="${key}" ${value?'checked':''}>${esc(label)}</label>`;
const percent=(done,total)=>Math.floor(100*done/total);
const displayPercent=s=>s.done.size&&s.pct===0?'<1%':s.pct+'%';
const refDate=day=>new Date(day+'T12:00Z').toLocaleDateString(window.NoorHubI18n?.language||'nl-NL',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
const shortTime=m=>[Math.floor((m+1440)%1440/60),(m+1440)%60].map(v=>String(v).padStart(2,'0')).join(':');
function position(ref,counts){
 const [chapter,verse]=ref.split(':').map(Number);
 if(!counts[chapter-1]||verse<1||verse>counts[chapter-1]||!Number.isInteger(verse))throw Error('Controleer de soera en het vers.');
 return counts.slice(0,chapter-1).reduce((a,b)=>a+b,0)+verse-1;
}
function sequence(q,counts){
 const total=counts.reduce((a,b)=>a+b,0);
 const edges=starts.map(ref=>position(ref,counts)).concat(total);
 let passages=[],units=[0];
 if(q.goal==='chapters'){
  if(!q.chapters.length)throw Error('Kies minstens één soera.');
  for(const c of q.chapters){
   passages.push(...numbers(counts[c-1],position(c+':1',counts)));
   units.push(passages.length);
  }
  if(!q.perChapter)units=[0,passages.length];
 }else if(q.goal==='range'){
  const first=position(q.from,counts),last=position(q.to,counts);
  if(last<first)throw Error('Het eindvers moet na of op het beginvers liggen.');
  passages=numbers(last-first+1,first);units.push(passages.length);
 }else{
  const a=q.goal==='second'?15:0,b=q.goal==='double'?60:q.goal==='half'?15:30;
  for(let i=a;i<b;i++){
   const j=i%30;
   passages.push(...numbers(edges[j+1]-edges[j],edges[j]));
   units.push(passages.length);
  }
 }
 return {passages,units,edges,total:passages.length};
}
// Interpolate inside the juz, preserving exact boundaries on days 30, 60 and 90.
function divide(units,part,parts){
 if(part===parts)return units.at(-1);
 const x=part*(units.length-1)/parts,i=Math.floor(x);
 return Math.round(units[i]+(x-i)*(units[i+1]-units[i]));
}
function schedule(q,counts,today){
 const seq=sequence(q,counts),done=expand(q.done),base=expand(q.base);
 const elapsed=dayDiff(today,q.start),index=Math.min(q.days-1,Math.max(0,elapsed));
 const pending=numbers(seq.total).filter(i=>!base.has(i)),anchor=q.anchor;
 const units=anchor?[0,pending.length]:seq.units;
 const split=i=>divide(units,i-anchor,q.days-anchor);
 const dayItems=i=>i<anchor?[]:pending.slice(split(i),split(i+1));
 const previous=pending.slice(0,split(Math.max(anchor,index))).filter(i=>!done.has(i));
 const current=dayItems(index),completed=done.size===seq.total;
 const leftover=elapsed>=q.days?pending.filter(i=>!done.has(i)):previous;
 return {...seq,q,today,done,elapsed,index,dayItems,current,previous,leftover,completed,
   pct:percent(done.size,seq.total),end:moveDay(q.start,q.days-1),upcoming:elapsed<0};
}
function summary(q,counts){
 if(!q)return null;
 const {total}=sequence(q,counts),done=q.done.reduce((n,[a,b])=>n+b-a,0);
 return {percent:percent(done,total),start:q.start,days:q.days};
}
function readingSlots(q,clock){
 if(q.layout==='custom')return q.times.map((t,i)=>['Moment '+(i+1),t]);
 if(q.layout==='single')return [['Dagdoel',q.times[0]||'']];
 if(q.layout==='prayers')return times.map((key,i)=>[prayerNames[i],clock[key]||'']);
 const name=q.layout==='fajr'?'Fajr':'iftar',time=clock[q.layout==='fajr'?'fajr':'maghrib'];
 const [h,m]=(time||'').split(':').map(Number),min=h*60+m;
 return [['Voor '+name,time?shortTime(min-30):''],['Na '+name,time?shortTime(min+30):'']];
}
function slots(state,clock,i=state.index){
 const {q,dayItems,previous,index}=state,ids=dayItems(i),labels=readingSlots(q,clock);
 const chunks=labels.map(([label,at],k)=>{
  const pos=j=>Math.ceil(j*ids.length/labels.length);
  return {label,at,ids:ids.slice(pos(k),pos(k+1))};
 }).filter(x=>x.ids.length);
 if(i===index&&q.mode==='extra'&&previous.length)chunks.push({label:'Inhaalmoment',at:'',ids:previous});
 return chunks;
}
function defaults(start,ramadan=false){
 return {rev:0,start,days:30,ramadan,goal:'full',chapters:[],perChapter:false,from:'1:1',to:'1:7',
  layout:'single',times:['08:00'],reciter:'Alafasy_128kbps',remind:false,share:false,wall:false,
  done:[],mark:0,mode:'keep',anchor:0,base:[],readDay:'',seen:''};
}

// Estimate a duration only. The reader still uses complete verses and the same juz divisions.
// Even 5 minutes at 3 min/page fits the 365-day limit when partial pages are counted.
const fanDefault={minutes:20,pace:2};
const fanRates=[1,1.5,2,2.5,3];
const fanDays=({minutes,pace})=>Math.ceil(604*pace/minutes);

// Project the leaves from a common spine. Both shades and foiling follow the card theme.
// The live card and its settings preview can share the same shadow root.
function fanBook(minutes,sample){
 const id=sample?'jq-example':'jq-live',url=key=>'url(#'+id+'-'+key+')';
 const gold='var(--nh-accent)',paper='var(--jq-paper)',cover='var(--jq-cover)',ink='var(--jq-ink)';
 const gradient=(key,colors)=>`<linearGradient id="${id}-${key}" x1="0" x2="0" y1="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 const line=(points,stroke,width,fill='none')=>`<path d="M${points.join('L')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
 const a=minutes/60,spread=.65+.57*Math.sqrt(a),turn=-.05+a*.14;
 const project=(u,r,t,depth=0)=>{
  const side=Math.abs(u-.5)*2;
  const angle=Math.sign(u-.5)*(spread+(1.475-spread)*side)+turn+
   .138*Math.sin((u-.5)*Math.PI)*Math.sin(Math.PI*r)*r+.022*(t-.5)*Math.sin(u*19);
  const x=r*Math.sin(angle)*121+(u-.5)*11;
  const z=r*Math.cos(angle)*112+11*Math.sin(Math.PI*r)*(.5-side**1.35)+depth;
  return (x*.958+(t-.5)*37).toFixed(1)+','+(-x*.17-(t-.5)*107-z).toFixed(1);
 };
 const sheets=26;
 const side=sign=>{
  let out='';
  for(let i=0;i<sheets;i++){
   const u=.5+sign*(.5-i/(2*sheets-1));
   const pt=(r,t,z)=>project(u,r,t,z);
   if(!i){
    const board=z=>[pt(1.08,-.05,z),pt(1.08,1.05,z),pt(0,1.05,z),pt(0,-.05,z),pt(1.08,-.05,z)];
    out+=line(board(-7),ink,2,ink)+line(board(-4),gold,1.5,cover);
   }
   const edge=numbers(9).map(j=>pt(1.02*j/8,0));
   out+=line([...edge,pt(1.02,1),pt(0,1),edge[0]],ink,.36,url('pages'))+
    line(edge,paper,.85)+line([pt(1.02,0),pt(1.02,1)],i%5?paper:gold,1.15);
   if(i!==sheets-1)continue;
   const frame=n=>[pt(n,n),pt(1-n,n),pt(1-n,1-n),pt(n,1-n),pt(n,n)];
   const seal=(r,flutes=0,x=.5,y=.5)=>numbers(61).map(j=>{
    const angle=Math.PI*j/30,radius=r*(1+flutes*Math.cos(angle*10));
    return pt(x+radius*Math.cos(angle),y+.89*radius*Math.sin(angle));
   });
   out+=line(frame(.026),gold,1,url('vellum'))+line(frame(.07),gold,2,ink)+
    line(frame(.094),paper,.65)+line(frame(.12),gold,.7)+
    line(seal(.26,.09),paper,.86,cover)+line(seal(.21,.11),gold,.95,ink)+
    line(seal(.15,.23),paper,.65,gold)+line(seal(.105,.18),paper,.85,cover)+
    line(seal(.065,.13),paper,.56,gold);
   for(const x of [.19,.81])for(const y of [.19,.81])out+=line(seal(.055,.25,x,y),paper,.6,gold);
  }
  return out;
 };
 return `<svg viewBox="-176 -156 352 248" aria-hidden="true" focusable="false"><defs>
  ${gradient('pages',[paper,'var(--jq-edge)',gold,ink])}${gradient('vellum',[paper,'var(--jq-edge)',paper])}
  <radialGradient id="${id}-shadow"><stop stop-color="${ink}" stop-opacity=".85"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></radialGradient>
  </defs><ellipse cx="5" cy="33" rx="162" ry="36" fill="${url('shadow')}"/>
  ${side(1)}${side(-1)}
  <path d="M-22 53Q-16 71-59 76l8-5 5 5Q-7 69-14 53Z" fill="var(--jq-ribbon)" stroke="${gold}" stroke-width=".7"/></svg>`;
}

const css=`
.jq{--j:var(--nh-card-primary-ink);--g:var(--nh-card-accent-ink);color:var(--nh-card-text);container-type:inline-size;display:grid;grid-template-columns:minmax(0,1fr);gap:14px;min-width:0}
.jq p,.jq h3,.jq h4{margin:0}.jq small,.jq-muted{color:var(--nh-card-muted);line-height:1.55}.jq h3{line-height:1.25}
.jq-fan{--jq-cover:color-mix(in srgb,var(--nh-primary) 76%,#193943);--jq-ink:color-mix(in srgb,var(--nh-primary) 38%,#051018);--jq-edge:color-mix(in srgb,var(--nh-accent) 46%,#fff5d6);--jq-paper:color-mix(in srgb,var(--nh-accent) 13%,#fffdf5);--jq-ribbon:color-mix(in srgb,var(--nh-accent) 23%,#992e20);overflow:hidden;border:1px solid var(--nh-card-line);border-radius:17px}
:host(:not([data-nh-colors=original])) .jq-fan{
 --jq-cover:var(--nh-art-dusk);--jq-ink:var(--nh-art-shadow);--jq-edge:var(--nh-art-gold);
 --jq-paper:var(--nh-art-glow);--jq-ribbon:var(--nh-art-accent)
}
.jq :is(.jq-fan-top,.jq-intro) .nh-motes{color:var(--nh-art-accent)}
.jq-fan-top{--g:var(--nh-page-accent,var(--nh-card-accent-ink));color:var(--nh-page-ink,var(--nh-card-text));position:relative;isolation:isolate;padding:22px;background:radial-gradient(ellipse at 86% 54%,color-mix(in srgb,var(--nh-page-accent,var(--nh-primary)) 45%,transparent),transparent 56%),var(--nh-page-bg,var(--nh-card-soft))}
.jq-fan-copy{display:grid;grid-template-columns:47% minmax(0,1fr);align-items:center;gap:12px;min-width:0;align-content:center;overflow-wrap:anywhere}
.jq-fan-copy small{color:var(--g);text-transform:uppercase;letter-spacing:1.55px;font-weight:700;font-size:11px}
.jq-fan-copy h3{font-size:clamp(20px,4cqw,25px);letter-spacing:-.55px}
.jq-fan-art{grid-column:2;grid-row:1/6;display:grid;place-items:center;pointer-events:none;align-self:stretch}
.jq-fan-art svg{display:block;width:100%;height:auto;max-height:264px;overflow:visible}
.jq-fan-amount{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap;font-size:16px;color:var(--nh-page-muted,var(--nh-card-muted))}
.jq-fan-amount b{font-size:clamp(47px,11cqw,76px);letter-spacing:-.05em;font-weight:350;line-height:1;color:var(--nh-page-ink,var(--nh-card-text));font-variant-numeric:tabular-nums}
.jq .jq-fan input[type=range]{width:100%;max-width:none;min-width:0;height:36px;margin:0;padding:0;accent-color:var(--g);cursor:pointer;display:block;background:transparent;border:0}
.jq-fan .jq-row{font-size:12px;color:var(--nh-page-muted,var(--nh-card-muted))}
.jq-fan-rate{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px;color:var(--nh-page-muted,var(--nh-card-muted))}
.jq .jq-fan-rate select{min-width:0;max-width:100%;width:auto;background:var(--nh-card);border:1px solid var(--nh-card-line);color:var(--nh-card-text);font:inherit;font-weight:600;min-height:38px;border-radius:10px;padding:5px 9px}
.jq-fan-bottom{border-top:1px solid var(--nh-card-line);display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;gap:12px;padding:14px 18px}
.jq-fan-bottom output{display:grid;gap:4px;font-size:16px;flex:1 1 165px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.jq-fan-bottom small{font-size:13px}
.jq-fan-bottom .jq-actions{flex:1 1 285px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch}
.jq-fan-bottom .btn{min-width:0;padding-inline:9px}
.jq[data-j-sample] :disabled{opacity:1;cursor:default}
@container(max-width:480px){
 .jq-fan-top{padding:16px}
 .jq-fan-copy{gap:12px;display:grid;grid-template-columns:minmax(0,1fr) 45%;align-items:center}
 .jq-fan-copy>:is(small,.jq-fan-slider,.jq-fan-rate){grid-column:1/-1}
 .jq-fan-copy :is(h3,.jq-fan-amount){grid-column:1}
 .jq-fan-amount{font-size:13px;gap:5px}
 .jq-fan-art{grid-column:2;grid-row:2/4}
 .jq-fan-bottom{padding:14px}.jq-fan-bottom output{flex-basis:100%}
}
@container(max-width:330px){
 .jq-fan-top,.jq-fan-bottom{padding:12px}
 .jq-fan-bottom .jq-actions{grid-template-columns:minmax(0,1fr)}
 .jq-fan-copy{column-gap:4px}
 .jq-fan-copy small{letter-spacing:.9px}
 .jq-fan-amount{font-size:12px}
 .jq-fan-amount b{font-size:40px}
}
@media(pointer:coarse){.jq .jq-fan-rate select,.jq .jq-fan input[type=range],.jq-fan .btn{min-height:44px}}
.jq-intro{isolation:isolate;position:relative;overflow:hidden;padding:22px;border-radius:17px;background:linear-gradient(112deg,var(--nh-art-shade),var(--nh-art-bg));color:var(--nh-art-ink)}
.jq-intro::before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,var(--nh-art-day-glow,var(--nh-art-shadow)),transparent);opacity:.28}
.jq-intro h3{font-size:clamp(22px,6.6cqw,31px);color:inherit;letter-spacing:-.6px;max-width:68%;margin:7px 0}
.jq-intro p{font-size:14px;max-width:65%;line-height:1.55;color:var(--nh-art-muted)}
.jq-intro small{color:var(--nh-art-accent);letter-spacing:1.6px;font-size:11px;text-transform:uppercase;font-weight:700}
.jq-intro svg{width:37%;height:100%;position:absolute;right:0;bottom:0;opacity:.94;z-index:-1}
.jq-row,.jq-actions,.jq-step{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.jq-row{justify-content:space-between}
.jq .btn{min-height:40px;padding:8px 13px;border-radius:11px;white-space:normal;overflow-wrap:anywhere;line-height:1.3}
.jq .btn:disabled{opacity:.55}.jq .btn:focus-visible,.jq input:focus-visible,.jq select:focus-visible{outline:2px solid var(--g);outline-offset:3px}
.jq-actions .btn.primary{flex:1}.jq-step button[aria-pressed=true]{color:var(--j);background:var(--nh-card-note);border:1px solid currentColor}
.jq-box,.jq-slots{background:var(--nh-card-soft);border:1px solid var(--nh-card-line);border-radius:16px;padding:15px;display:grid;gap:9px}
.jq-slots{padding:0 12px;gap:0}.jq-slot{display:flex;gap:9px;align-items:center;min-height:53px;padding:9px 0;overflow-wrap:anywhere}
.jq-slot+.jq-slot{border-top:1px solid var(--nh-card-line)}.jq-slot>div{flex:1;min-width:0}.jq-slot b,.jq-slot small{display:block}
.jq-slot button:not(.btn){color:inherit;background:transparent;border:0;text-align:start;padding:4px 0;cursor:pointer;font:inherit;flex:1}
.jq-slot small,.jq-note{font-size:13px}.jq-slot time{font-weight:500;font-size:.92em;color:var(--j);margin-inline-start:5px}
.jq-tick{display:flex;gap:10px;align-items:center;font-size:14px;cursor:pointer;padding:7px 0}
.jq input[type=checkbox]{accent-color:var(--nh-primary);margin:0;flex-shrink:0;width:21px;height:21px;cursor:pointer}
.jq-done{color:var(--j);font-weight:700}.jq-bar{height:9px;border-radius:6px;overflow:hidden;background:var(--nh-card-line)}
.jq-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--j),var(--g));border-radius:inherit}.jq-percent{font-weight:750;color:var(--j);font-size:1.65rem;letter-spacing:-1px}
.jq-days{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:7px}
.jq-marks{display:flex;gap:6px;flex-wrap:wrap}.jq-marks span{font-size:12px;padding:5px 8px;border:1px solid var(--nh-card-line);border-radius:99px;color:var(--nh-card-muted)}
.jq-marks .earned{background:var(--nh-card-note);border-color:var(--g);color:var(--nh-card-note-text)}
.jq summary{cursor:pointer;line-height:2;font-weight:600}.jq details[open] summary{margin-bottom:10px}
.jq-dialog{padding:0;max-width:none;width:min(760px,96vw);max-height:93dvh;background:var(--nh-card);color:var(--nh-card-text);border:1px solid var(--nh-card-line);border-radius:22px;overscroll-behavior:contain}
.jq-dialog.jq-book{width:min(980px,96vw)}
.jq .jq-actions:has(.jq-mushaf)>.btn{flex:1 1 124px;min-width:0}
.jq .jq-actions:has(.jq-mushaf)>.btn.primary{flex-basis:160px}
@container(max-width:445px){.jq .jq-actions:has(.jq-mushaf)>.btn.primary{flex-basis:100%}}
.jq .jq-mushaf{border-color:var(--nh-card-line);color:var(--nh-card-primary-ink);background:var(--nh-card);font-weight:600}
.jq .jq-slot .jq-mushaf{font-size:13px;min-height:42px;padding-inline:10px;flex:none}
.jq-dialog::backdrop{background:var(--nh-scrim,#031321bc);backdrop-filter:blur(4px)}
.jq-dialog .jq{padding:0 clamp(14px,4vw,27px) 25px;gap:18px}
.jq-head{position:sticky;z-index:3;top:0;padding:16px 0 11px;background:var(--nh-card);border-bottom:1px solid var(--nh-card-line)}
.jq-head strong{display:block;font-size:1.13rem}.jq-head>div{flex:1;min-width:0;overflow-wrap:anywhere}.jq-dialog form{display:grid;gap:15px;margin:0}
.jq [hidden]{display:none!important}.jq-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,215px),1fr));gap:12px}
.jq-field{display:flex;flex-direction:column;gap:7px;min-width:0;font-size:14px;font-weight:600}
.jq .jq-field :is(input,select){width:100%;min-width:0;max-width:100%;min-height:42px;padding:9px 10px;background:var(--nh-card-soft);border:1px solid var(--nh-card-line);color:inherit;border-radius:10px;font:inherit}
.jq-chapters{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));padding:5px 10px;max-height:220px;overflow:auto;border:1px solid var(--nh-card-line);border-radius:12px}
.jq .jq-error{color:var(--nh-card-text);background:var(--nh-card-note);border-inline-start:4px solid var(--g);padding:11px}.jq-error:empty{display:none}
.jq-read{border-bottom:1px solid var(--nh-card-line);padding:5px 0 18px;scroll-margin-top:96px}.jq-read .arabic{font-family:"Noto Naskh Arabic","Traditional Arabic",serif;font-size:clamp(27px,6cqw,38px);line-height:2.08;text-align:right;margin:14px 0}
.jq-read .roman{font-style:italic;color:var(--j)}.jq-read p{line-height:1.7;margin-bottom:12px}.jq-read [data-comment]{white-space:pre-line;overflow-wrap:anywhere;line-height:1.65}
.jq-read summary{font-size:14px;color:var(--j)}.jq-reader-footer{position:sticky;bottom:0;padding:12px 0;background:var(--nh-card);border-top:1px solid var(--nh-card-line)}
.jq-reader-footer small{display:block}.jq-read.is-playing{background:var(--nh-card-note);border-radius:10px;padding:14px}
.jq .jq-split{display:grid;grid-template-columns:1fr 1fr;gap:8px}.jq .jq-split .btn{padding:15px 9px}
.jq .jq-medal{text-align:center;padding:30px 12px;place-items:center;display:grid;gap:16px}
.jq-medal svg{width:min(55vw,245px);color:var(--nh-art-accent);animation:j-rise .8s ease-out both}
.jq-khatm{width:100vw;height:100dvh;max-height:100dvh;border:0;border-radius:0;background:radial-gradient(ellipse at 50% 30%,var(--nh-art-bg),var(--nh-art-shade));color:var(--nh-art-ink)}
.jq-khatm .jq{min-height:95dvh;color:var(--nh-art-ink);align-content:center}.jq-khatm .jq-head{position:static;background:none}.jq-khatm .jq small{color:var(--nh-art-accent)}.jq-khatm .btn{background:var(--nh-card);color:var(--nh-card-text)}
.jq-khatm h2{color:inherit;font-size:clamp(30px,5vw,68px);margin:0}.jq-khatm svg{animation:j-rise 1s ease-out both,j-star 3s ease-in-out 2}
@keyframes j-rise{from{transform:translateY(15px) scale(.8);opacity:0}}
@keyframes j-star{50%{filter:drop-shadow(0 0 18px var(--nh-art-glow))}}
@media(prefers-reduced-motion:reduce){.jq-medal svg,.jq-khatm svg{animation:none}}
@container(max-width:360px){.jq-intro{padding:16px}.jq-intro h3{max-width:80%}.jq-intro svg{width:32%}.jq-actions .btn{flex:auto}.jq-field{font-size:13px}.jq-slot{gap:7px}}
`;
const artwork=`<svg viewBox="0 0 190 190" aria-hidden="true" fill="none" stroke="var(--nh-art-accent)" stroke-linecap="round" stroke-linejoin="round">
 <path d="M24 188V84Q24 38 95 8Q166 38 166 84V188M30 188V86Q30 42 95 15Q160 42 160 86V188" opacity=".53"/>
 <g stroke-width="1.5"><path d="M99 35a20 20 0 1 0 19 29A21 21 0 0 1 99 35Z" fill="var(--nh-art-glow)"/>
 <path d="m122 36 2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM56 77v14m-7-7h14m79-12v10m-5-5h10M69 51v5m-2-2h4"/>
 <path d="m48 152 94 23m-94 0 94-23M29 139l66 18 66-18" stroke-width="4"/>
 <path d="M95 151q-26-19-55-20l-5-31q35 4 60 22 25-18 60-22l-5 31q-29 1-55 20Z" fill="var(--nh-art-accent)" fill-opacity=".15" stroke-width="2"/>
 <path d="M95 122v29m-49-39 34 12m-32-3 32 12m64-21-34 12m32-3-32 12"/></g></svg>`;

export class QuranJourney{
 static css=css;
 static summary=summary;
 constructor(panel,names,calendar,month,tafsirSource,fetchTafsir,localizeTree,tr){
  this.tr=tr;
  this.translate=root=>localizeTree(root,this.p.locale);
  this.p=panel;this.names=names;this.calendar=calendar;this.month=month;
  this.source=tafsirSource;this.fetchTafsir=fetchTafsir;
  this.onClick=e=>{
   const button=e.target.closest('button[data-journey]');
   if(button&&!button.disabled){e.preventDefault();this.act(button.dataset.journey,button.dataset.jValue).catch(err=>this.error(err.message));}
  };
  panel.shadowRoot.addEventListener('click',this.onClick);
 }
 destroy(){this.p.shadowRoot.removeEventListener('click',this.onClick);this.close();}
 get data(){return this.p.data;}
 get counts(){return this.data.verse_counts;}
 get today(){return this.p.localDay(this.p.now());}
 get q(){return this.data?.personal?.journey;}
 get owner(){return this.data.household.active;}
 get name(){return this.p.profilesUI.name(this.owner);}
 get season(){
  const today=this.today;
  if(this.cachedDay!==today){
   this.cachedDay=today;
   this.ramadan=this.month(this.calendar(this.p))?.days||[];
  }
  return this.ramadan;
 }
 get invite(){
  const date=this.season[0];
  return date&&dayDiff(date,this.today)<=30;
 }
 get state(){
  if(!this.q)return null;
  if(this.cached?.q!==this.q||this.cached.today!==this.today)this.cached=schedule(this.q,this.counts,this.today);
  return this.cached;
 }
 get clock(){
  const out={};
  if(this.data.fresh)for(const e of this.data.events){
   if(times.includes(e.name)&&this.p.localDay(new Date(e.start))===this.today){
    out[e.name]=new Intl.DateTimeFormat('nl-NL',{timeZone:this.data.timezone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(e.start));
   }
  }
  return out;
 }
 verse(index){
  let n=index;
  for(let i=0;i<this.counts.length;i++){
   if(n<this.counts[i])return {chapter:i+1,v:n+1,name:this.names[i],ref:(i+1)+':'+(n+1)};
   n-=this.counts[i];
  }
  throw Error('Onbekend vers.');
 }
 range(s,ids,short=false){
  if(!ids.length)return 'Rustdag';
  // A selection or a catch-up session may skip entire surahs or finished passages.
  const cuts=[];
  for(let k=1;k<ids.length;k++)if(s.passages[ids[k]]!==s.passages[ids[k-1]]+1)cuts.push(k);
  if(cuts.length){
   const spans=[0,...cuts,ids.length],n=spans.length-1,show=Math.min(short?2:4,n);
   return numbers(show).map(k=>this.range(s,ids.slice(spans[k],spans[k+1]),short)).join(' · ')+(n>show?' · +'+(n-show):'');
  }
  const a=this.verse(s.passages[ids[0]]),b=this.verse(s.passages[ids.at(-1)]);
  if(ids.length===1)return short?a.ref:a.name+' '+a.ref;
  if(short)return a.ref+' – '+b.ref;
  if(a.chapter===b.chapter&&a.v<b.v)return a.name+' '+a.ref+'–'+b.v;
  return a.name+' '+a.ref+' – '+b.name+' '+b.ref;
 }
 juz(s,ids){
  if(!ids.length)return '';
  if(s.q.goal==='chapters')return s.q.perChapter?'Soera '+this.verse(s.passages[ids[0]]).chapter:'Gekozen soera’s';
  const which=id=>s.edges.findIndex(edge=>edge>s.passages[id]);
  const a=which(ids[0]),b=which(ids.at(-1));
  return 'Juz '+a+(a!==b?'–'+b:'');
 }
 get reminder(){
  if(!this.data||!this.p.enabled(29))return null;
  const s=this.state;
  if(!s||!s.q.remind||s.upcoming||s.completed)return null;
  const now=new Intl.DateTimeFormat('nl-NL',{timeZone:this.data.timezone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(this.p.now());
  const due=slots(s,this.clock).filter(row=>row.ids.some(i=>!s.done.has(i))&&row.at&&row.at<=now);
  const target=due.at(-1)||(s.leftover.length&&now>='08:00'?{ids:s.leftover,label:'Inhalen'}:null);
  if(!target)return null;
  const key=s.today+'@'+(target.at||'08:00');
  return {key,unread:s.q.seen<key,text:target.label+' · '+this.range(s,target.ids)};
 }
 async openReminder(){
  const r=this.reminder;
  if(!r)return;
  if(r.unread&&!await this.save({...this.q,seen:r.key},false))return;
  this.p.mailbox?.updateMailbox();
  this.openDays();
 }
 reminderTick(){
  if(!this.data||!this.p.enabled(29))return;
  const next=this.owner+'-'+this.today+'-'+Math.floor(+this.p.now()/60000);
  if(next!==this.ticked){this.ticked=next;this.p.mailbox?.updateMailbox();}
 }
 mini(){
  if(!this.p.enabled(29))return '';
  const days=this.season;
  if(!days.length||dayDiff(days[0],this.today)>14||this.today>days.at(-1))return '';
  const s=this.state;
  return `<div class="jq jq-box jq-ramadan">
   <svg aria-hidden="true" focusable="false" viewBox="0 0 300 48" width="100%" height="48" fill="none" stroke="currentColor" stroke-width="1.4">
    <path d="M0 2Q72 44 150 3Q228 44 300 2M29 15v9m242-9v9M95 21v8m110-8v8"/>
    <g fill="currentColor"><path d="M29 22l7 6-2 12-5 4-5-4-2-12zm242 0 7 6-2 12-5 4-5-4-2-12zM95 28l2 5 5 2-5 2-2 5-2-5-5-2 5-2zm110 0 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
    <path d="M153 9a16 16 0 1 0 13 22A14 14 0 0 1 153 9zm10 3 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>
    <path stroke="#fff1ba" stroke-width="3" d="M29 28v10m242-10v10"/>
   </svg><div class="jq-row"><strong>Quran Journey</strong>${s?esc(displayPercent(s)):''}</div>
   ${s?this.bar(100*s.done.size/s.total)+`<small>${this.status(s)}</small>${s.completed?'':'<b>'+esc(this.range(s,s.current))+'</b>'}`:'<small>Plan je Koranlezing voor Ramadan met één juz per dag.</small>'}
   ${btn(s?'days':'ramadan',s?'Mijn leesplan':'Ramadanplan maken')}${this.sharing()}</div>`;
 }
 banner(){
  if(!this.p.enabled(29)||this.q||!this.invite||!['home','quran','prayer'].includes(this.p.page))return '';
  return `<aside class="jq jq-box" style="margin-bottom:16px"><div class="jq-row"><div><b>Quran Journey · Ramadan ${this.season[0]<=this.today?'is begonnen':'begint op '+refDate(this.season[0])}</b><br><small>Maak een persoonlijk leesplan voor ${esc(this.name)}.</small></div>${btn('ramadan','Plan Ramadan')}</div></aside>`;
 }
 status(s){
  if(s.completed)return 'Leesdoel bereikt';
  if(s.upcoming)return 'Start op '+refDate(s.q.start);
  if(s.elapsed>=s.q.days)return 'De planning is afgelopen. Je kunt verder lezen.';
  const n=s.leftover.length;
  if(n)return n+' '+(n===1?'vers':'verzen')+' in te halen';
  return s.current.every(id=>s.done.has(id))?'Dagdoel bereikt':'Je ligt op schema';
 }
 bar(pct){return `<div class="jq-bar" role="progressbar" aria-label="Voortgang leesplan" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%;min-width:${pct?3:0}px"></i></div>`;}
 sharing(){
  const members=Object.entries(this.data.household.journeys||{});
  if(!members.length)return '';
  return `<details><summary>Gezinsvoortgang · ${members.length}</summary><div class="jq-slots">${members.map(([id,r])=>`<div class="jq-slot">${this.p.profilesUI.avatar(id)}<div><b>${esc(this.p.profilesUI.name(id))}</b><small>${r.readToday?'Vandaag gelezen':r.percent===100?'Afgerond':'Geen lezing gemarkeerd vandaag'}</small></div><b>${r.percent}%</b></div>`).join('')}</div></details>`;
 }
 get linked(){
  return !!(this.p.mushaf&&this.p.enabled(35)&&this.p.cardVisible(35)&&this.p.enabled(29)&&this.p.cardVisible(29));
 }
 planButton(value='',short=false){
  if(!this.linked)return '';
  const label=this.p.mushaf.word('inPlan');
  return `<button type="button" class="btn jq-mushaf" data-i18n-skip data-journey="mushaf" data-j-value="${esc(value)}" aria-label="${esc(label)}">${short?'Mushaf':esc(label)}</button>`;
 }
 openPlanReader(ids){
  const s=this.state;
  if(!this.linked||!s||s.upcoming)return;
  const entries=ids.filter(id=>!s.done.has(id)).map(id=>{
   const index=s.passages[id];
   return {id,index,ref:this.verse(index).ref};
  });
  if(!entries.length)return;
  const owner=this.p.mushaf.identity,day=this.today;
  // A deleted and recreated plan can restart at the same revision.
  const source=q=>JSON.stringify([q.start,q.goal,q.from,q.to,q.chapters,q.days,q.layout,q.times,q.anchor,q.base,q.perChapter,q.mode]);
  const plan=source(s.q);
  let rev=s.q.rev;
  const dialog=this.mount('Mushaf','<div data-j-mushaf data-i18n-skip></div>');
  dialog.classList.add('jq-book');
  const current=()=>this.dialog===dialog&&owner===this.p.mushaf.identity&&this.linked&&this.today===day;
  const valid=()=>current()&&this.q?.rev===rev&&source(this.q)===plan;
  const route={
   entries,cursor:0,valid,reciter:s.q.reciter,
   caption:rows=>this.range(s,rows.map(r=>r.id)),
   read:id=>this.state.done.has(id),
   progress:()=>({done:ids.filter(i=>this.state.done.has(i)).length,total:ids.length}),
   commit:async(selected,next)=>{
    if(!valid())return false;
    const ok=await this.mark(selected,true,{next,linked:true});
    if(!ok||!current()||this.q?.rev!==rev+1)return false;
    rev=this.q.rev;
    return true;
   },
   close:()=>{if(this.dialog===dialog)this.close()}
  };
  this.planReader=this.p.mushaf.forPlan(dialog.querySelector('[data-j-mushaf]'),route);
  this.planReader.openPart(0);
 }
 dismiss(){
  if(this.planReader?.saving)return;
  if(this.planReader?.draft!=null&&!confirm(this.planReader.word('discard')))return;
  this.close();
 }
 slotRows(s,i=s.index){
  const disabled=s.upcoming;
  const rows=slots(s,i===s.elapsed?this.clock:{},i);
  return `<div class="jq-slots">${rows.map(({ids,label,at},k)=>{
   const count=ids.filter(id=>s.done.has(id)).length,done=count===ids.length;
   return `<div class="jq-slot"><label class="jq-tick"><input type="checkbox" aria-label="${esc(label)} gelezen" data-j-check="${i}:${k}" ${done?'checked':''} ${disabled?'disabled':''}></label>
    <button type="button" data-journey="slot" data-j-value="${i}:${k}"><b>${esc(label)}${at?' <time>'+esc(at)+'</time>':''}</b><small>${esc(this.range(s,ids))} · ${count}/${ids.length}</small></button>
    ${rows.length>1&&!disabled&&!done&&this.linked?this.planButton('slot:'+i+':'+k,true):'<span class="jq-done">'+(done?'✓':'›')+'</span>'}</div>`;
  }).join('')}</div>`;
 }
 milestones(s){
  const hasJuz=s.q.goal==='full'||s.q.goal==='half'||s.q.goal==='second'||s.q.goal==='double';
  const first=hasJuz?s.edges[s.q.goal==='second'?16:1]-s.passages[0]:0;
  const stages=[...(first?[[numbers(first).every(i=>s.done.has(i)),'Eerste juz']]:[]),...[25,50,75,100].map(n=>[s.pct>=n,n+'%'])];
  return `<div class="jq-marks" aria-label="Mijlpalen">${stages.map(([yes,t])=>`<span class="${yes?'earned':''}">${yes?'★':'☆'} ${t}</span>`).join('')}</div>`;
 }
 // A draft only lives in this panel. Saving uses the existing per-profile reading plan.
 fanDrafts=new Map();
 get fanDraft(){return this.fanDrafts.get(this.owner)||fanDefault;}
 fanText(key,value){
  const text=this.tr(key,this.p.locale);
  return value===undefined?text:text.replace('{0}',()=>String(value));
 }
 fanEstimate(draft){
  const pages=(draft.minutes/draft.pace).toLocaleString(this.p.locale,{maximumFractionDigits:1});
  return `<b>${esc(this.fanText('Ongeveer {0} pagina’s per dag',pages))}</b>
   <small>${esc(this.fanText('De hele Koran in {0} dagen',fanDays(draft)))}</small>`;
 }
 preview(layout){return this.startCard(layout,true);}
 startCard(layout,sample=false){
  const name=sample?'Noor':this.name;
  const t=(key,value)=>esc(this.fanText(key,value));
  const button=(action,label,primary=false)=>sample?
   `<button type="button" class="btn ${primary?'primary':''}" disabled>${t(label)}</button>`:btn(action,this.fanText(label),'',primary);
  const ramadan=button('ramadan','Plan Ramadan');
  const wrap=body=>`<div class="jq" ${sample?'data-j-sample':''}>${body}${sample?'':this.sharing()}</div>`;
  if(layout!=='fan')return wrap(`<div class="jq-intro" data-i18n-skip>${artwork}<span class="nh-motes" aria-hidden="true"></span><small>${t('Voor {0}',name)}</small><h3>${t('Jouw leesplan')}</h3><p>${t('Lees in je eigen tempo. Begin vandaag of plan vooruit voor Ramadan.')}</p></div>
    <div class="jq-split" data-i18n-skip>${button('new','Leesplan maken',true)}${ramadan}</div>
    <small data-i18n-skip>${t('30, 60, 90 of 365 dagen, of kies zelf. Je kunt ook een paar soera’s lezen.')}</small>`);
  const draft=sample?fanDefault:this.fanDraft;
  const disabled=sample?'disabled':'';
  return wrap(`<div class="jq-fan" data-i18n-skip ${sample?'':'data-j-fan'}>
   <div class="jq-fan-top"><span class="nh-motes" aria-hidden="true"></span><div class="jq-fan-copy">
    <small>${name===this.tr('Mijn profiel',this.p.locale)?t('Jouw leesplan'):t('Voor {0}',name)} · ${t('Hele Koran')}</small>
    <h3>${t('Hoeveel tijd heb je?')}</h3>
    <div class="jq-fan-amount"><b>${draft.minutes}</b>${t('min per dag')}</div>
    <div class="jq-fan-art">${fanBook(draft.minutes,sample)}</div>
    <div class="jq-fan-slider">
     <input type="range" min="5" max="60" step="5" value="${draft.minutes}" aria-label="${t('Minuten per dag')}" ${disabled}>
     <div class="jq-row" aria-hidden="true"><span>5 ${t('min')}</span><span>30 ${t('min')}</span><span>60 ${t('min')}</span></div>
    </div>
    <label class="jq-fan-rate">${t('Mijn leestempo')}<select ${disabled}>${fanRates.map(rate=>
     `<option value="${rate}" ${rate===draft.pace?'selected':''}>${t('{0} min per pagina',rate.toLocaleString(this.p.locale))}</option>`).join('')}</select></label>
   </div></div>
   <div class="jq-fan-bottom"><output aria-live="polite">${this.fanEstimate(draft)}</output>
    <div class="jq-actions">${button('fan','Bekijk mijn plan',true)}${ramadan}</div></div>
  </div>`);
 }
 bindFan(node){
  const owner=this.owner;
  const slider=node.querySelector('input'),rate=node.querySelector('select');
  const update=()=>{
   if(owner!==this.owner||this.p.visual('journey_layout')!=='fan')return;
   const minutes=slider.valueAsNumber,pace=Number(rate.value);
   if(!fanRates.includes(pace)||!slider.validity.valid)return;
   if(this.fanDraft.minutes!==minutes)node.querySelector('.jq-fan-art').innerHTML=fanBook(minutes,false);
   this.fanDrafts.set(owner,{minutes,pace});
   node.querySelector('.jq-fan-amount b').textContent=minutes;
   node.querySelector('output').innerHTML=this.fanEstimate(this.fanDraft);
  };
  slider.oninput=update;
  rate.onchange=update;
 }
 card(settings=false){
  const s=this.state;
  if(!s&&settings)return `<section class="jq"><div class="jq-intro">${artwork}<h3>${esc(this.fanText('Jouw leesplan'))}</h3>
   <div class="jq-actions">${btn('new',this.fanText('Leesplan maken'),'',true)}</div></div></section>`;
  if(!s)return this.startCard(this.p.visual('journey_layout'));
  const q=s.q,day=s.index+1;
  const intro=`<div class="jq-row"><div><small>${esc(this.name)} · ${q.ramadan?'Ramadan':'Leesplan'}</small><h3>${plans[q.goal]}</h3></div><b class="jq-percent">${esc(displayPercent(s))}</b></div>${this.bar(100*s.done.size/s.total)}
   <div class="jq-row"><small>${s.done.size} van ${s.total} verzen</small><small>${refDate(q.start)} – ${refDate(s.end)}</small></div>`;
  if(settings)return `<section class="jq">${intro}
   <div class="jq-intro"><small>${s.completed?'Afgerond':(s.upcoming?'Vooruitblik · ':'')+'Dag '+day+' van '+q.days}</small>
    <h3>${s.completed?'Doel bereikt!':esc(this.range(s,s.current))}</h3></div><p>${layouts[q.layout]} · ${esc(this.data.verse_reciters[q.reciter])}</p>
   <div class="jq-actions">${btn('edit','Plan en voorkeuren wijzigen','',true)}${btn('new','Nieuw plan')+btn('erase','Plan verwijderen')}</div>
   <small>Je voortgang is persoonlijk. Delen met het gezin en tonen op Wall Display staan afzonderlijk in je voorkeuren.</small></section>`;
  const dayDone=s.current.every(i=>s.done.has(i));
  const resume=q.mark&&!s.completed&&!s.done.has(q.mark)&&s.current.includes(q.mark);
  const label=resume?'Verder bij '+this.verse(s.passages[q.mark]).ref:s.done.size?'Verder lezen':'Begin met lezen';
  return `<section class="jq">${intro}
   <div class="jq-intro">${artwork}<span class="nh-motes" aria-hidden="true"></span><small>${s.completed?'Afgerond':(s.upcoming?'Vooruitblik · ':'')+'Dag '+day+' van '+q.days}</small>
   <h3>${s.completed?'Doel bereikt!':this.juz(s,s.current)||'Rustdag'}</h3>
   <p>${s.completed?'Je hebt je leesplan voltooid.':esc(this.range(s,s.current))}</p></div>
   <b class="jq-done">${this.status(s)}</b>
   ${s.completed?'':this.slotRows(s)}
   ${!s.completed&&s.leftover.length?`<div class="jq-actions">${btn('catch','Inhalen of opnieuw verdelen')}</div>`:''}
   ${s.upcoming||s.completed||dayDone&&!s.leftover.length?'':`<div class="jq-actions">${btn(resume?'marked':'read',label,'',true)}${this.planButton()}${btn('listen','▶ Luisteren')}</div>`}
   ${q.mark&&!resume&&!s.completed?`<div class="jq-actions">${btn('marked','★ Verder bij '+this.verse(s.passages[q.mark]).ref)}</div>`:''}
   ${this.milestones(s)}
   <div class="jq-actions">${btn('days','Hele planning')+btn('edit','Plan wijzigen')+(s.completed?btn('new','Nieuw plan'):'')}</div>${this.sharing()}</section>`;
 }

 mount(title,content,full=false){
  this.close();
  const dialog=this.dialog=document.createElement('dialog');
  dialog.className='jq-dialog'+(full?' jq-khatm':'');
  dialog.setAttribute('aria-label',title);
  dialog.innerHTML=`<div class="jq"><div class="jq-head jq-row"><div><small>Quran Journey · ${esc(this.name)}</small><strong>${esc(title)}</strong></div>${btn('close','Sluiten')}</div>
    ${content}<div class="jq-error" role="alert"></div></div>`;
  this.p.shadowRoot.append(dialog);
  dialog.addEventListener('cancel',e=>{e.preventDefault();this.dismiss();});
  dialog.onchange=e=>this.check(e.target);
  this.translate(dialog);dialog.showModal();
  return dialog;
 }
 error(msg){
  const node=this.dialog?.querySelector('.jq-error');
  if(node){node.textContent=msg;node.scrollIntoView({block:'nearest'});}else this.p.toast(msg,true);
 }
 close(){
  if(this.planReader){
   this.planReader.reset();this.planReader=null;
   // Show new bookmarks immediately without replacing an unfinished free-reading note.
   if(!this.p.mushaf.pending)this.p.mushaf.paint();
  }
  this.stop();this.request?.abort();this.request=null;
  this.dialog?.close();this.dialog?.remove();this.dialog=null;
 }
 bind(){
  if(this.planReader&&(!this.linked||this.planReader.owner!==this.p.mushaf.identity||!this.q))this.close();
  for(const node of this.p.shadowRoot.querySelectorAll('#screen [data-j-fan]'))this.bindFan(node);
  for(const check of this.p.shadowRoot.querySelectorAll('#screen [data-j-check]'))check.onchange=()=>this.check(check);
 }
 async check(input){
  if(!input.dataset.jCheck)return;
  const ids=this.rowIds(input.dataset.jCheck),dialog=this.dialog;
  input.disabled=true;
  try{
   const saved=await this.mark(ids,input.checked);
   if(!saved)input.checked=!input.checked;
   else if(dialog&&this.dialog===dialog)this.openDays(Number(input.dataset.jCheck.split(':')[0]));
  }catch(e){input.checked=!input.checked;this.error(e.message);}
  finally{input.disabled=false;}
 }
 edit(action){
  const existing=action==='edit'?this.q:null;
  if(action==='ramadan'&&!this.season.length)throw Error('Geen Ramadan beschikbaar in de lokale kalender.');
  const q=existing||defaults(action==='ramadan'?this.season[0]:this.today,action==='ramadan');
  if(action==='fan')q.days=fanDays(this.fanDraft);
  const chapters=Object.fromEntries(this.names.map((name,i)=>[i+1,(i+1)+' · '+name]));
  const select=(name,label,items,val)=>`<label class="jq-field">${label}<select name="${name}">${options(items,val)}</select></label>`;
  const input=(key,label,type,value,extra='')=>`<label class="jq-field">${label}<input type="${type}" name="${key}" value="${esc(value)}" ${extra}></label>`;
  const range=(key,title)=>{
   const [c,v]=q[key].split(':');
   return `<div class="jq-fields">${select(key+'Chapter',title+' · soera',chapters,c)}${input(key+'Verse','Vers','number',v,'min="1"')}</div>`;
  };
  const timeFields=nums=>nums.map((t,i)=>`<div class="jq-field">Leesmoment ${i+1}<noorhub-time><input type="time" name="time" value="${esc(t)}" required></noorhub-time></div>`).join('');
  const season=existing?.ramadan&&q.start<=this.today?q.start:this.season[0];
  const d=this.mount(existing?'Leesplan aanpassen':'Maak je leesplan',`<form novalidate>
    <div class="jq-fields">${select('period','Startmoment',{free:'Eigen startdatum',...(season?{ramadan:'Ramadan · Umm al-Qura'}:{})},q.ramadan?'ramadan':'free')}
     ${input('start','Begindatum','date',q.start,'required')}</div>
    <small data-season></small>
    ${select('goal','Wat wil je lezen?',plans,q.goal)}
    <div data-chapters><div class="jq-chapters">${Object.entries(chapters).map(([id,title])=>tick('c'+id,title,q.chapters.includes(+id))).join('')}</div>
     ${tick('each','Eén soera per dag, in Koranvolgorde',q.perChapter)}</div>
    <div data-range>${range('from','Begin')+range('to','Einde')}</div>
    <div class="jq-fields">${input('days','Aantal leesdagen','number',q.days,'min="1" max="365" required')}<div class="jq-field">Snel kiezen<div class="jq-step" data-quick></div></div></div>
    <div class="jq-box" data-preview aria-live="polite"></div>
    ${select('layout','Hoe verdeel je de dag?',layouts,q.layout)}
    <div data-times class="jq-fields">${timeFields(q.times)}</div>
    <div data-more class="jq-actions">${btn('timeAdd','+ Tijd')+btn('timeRemove','− Tijd')}</div>
    <small data-time-note></small>
    ${select('reciter','Reciteur · Quran Studio per vers',this.data.verse_reciters,q.reciter)}
    <div class="jq-box">
    ${tick('remind','Herinner mij via Berichten in NoorHub',q.remind)}
    ${tick('share','Deel mijn percentage en vandaag gelezen met het gezin',q.share)}
    ${tick('wall','Toon mijn voortgang op Wall Display',q.wall)}
    <small>Je bladwijzer en verzen blijven bij je profiel. Herinneringen blijven op deze installatie.</small></div>
    <div class="jq-actions"><button type="submit" class="btn primary">Leesplan opslaan</button></div></form>`);
  const f=d.querySelector('form'),el=f.elements,find=k=>f.querySelector('[data-'+k+']');
  const selected=()=>numbers(114,1).filter(id=>el['c'+id].checked);
  const get=()=>{
   const value={...q,start:el.start.value,ramadan:el.period.value==='ramadan',days:Number(el.days.value),
    goal:el.goal.value,perChapter:el.goal.value==='chapters'&&el.each.checked,
    chapters:el.goal.value==='chapters'?selected():[],layout:el.layout.value,reciter:el.reciter.value,
    wall:el.wall.checked,share:el.share.checked,remind:el.remind.checked};
   if(existing?.done.length&&value.start>this.today)throw Error('Kies voor een plan met voortgang een begindatum tot en met vandaag.');
   if(!value.start||!/^\d{4}-\d{2}-\d{2}$/.test(value.start)||value.start<'1900-01-01'||value.start>'2199-12-31')throw Error('Kies een geldige begindatum.');
   if(value.goal==='range')for(const key of ['from','to'])value[key]=el[key+'Chapter'].value+':'+el[key+'Verse'].value;
   if(!Number.isInteger(value.days)||value.days<1||value.days>365)throw Error('Kies 1 tot 365 leesdagen.');
   if(value.ramadan&&value.days>30)throw Error('Een Ramadanplan heeft maximaal 30 dagen.');
   if(sequence(value,this.counts).total<value.days)throw Error('Kies minder dagen of meer verzen.');
   value.times=['single','custom'].includes(value.layout)?[...f.querySelectorAll('[name=time]')].map(e=>e.value).sort():[];
   if(value.times.includes('')||new Set(value.times).size!==value.times.length)throw Error('Kies verschillende, geldige tijden.');
   return value;
  };
  const redraw=e=>{
   const ramadan=el.period.value==='ramadan',layout=el.layout.value;
   if(e?.target===el.period){
    el.start.value=ramadan?season:this.today;
    if(ramadan)el.days.value='30';
   }
   el.start.disabled=ramadan;
   find('season').hidden=!ramadan;
   const note=season===this.season[0]&&this.season.length===29?
     'Deze Ramadan telt volgens de kalender 29 dagen. Kies 29 om binnen de maand te eindigen. Bij 30 lees je het laatste deel op de dag erna.':
     'Kies 29 leesdagen als je bij een maand van 30 dagen een reservedag wilt.';
   find('season').textContent=ramadan?'Volgens Umm al-Qura vanaf '+refDate(season)+'. '+note:'';
   find('range').hidden=el.goal.value!=='range';find('chapters').hidden=el.goal.value!=='chapters';
   for(const key of ['from','to']){
    const v=el[key+'Verse'];v.max=this.counts[Number(el[key+'Chapter'].value)-1];
    if(e?.target===el[key+'Chapter'])v.value=key==='from'?1:v.max;
   }
   const each=el.goal.value==='chapters'&&el.each.checked;
   el.days.disabled=each;
   if(each)el.days.value=selected().length;
   find('quick').innerHTML=each?'':(ramadan?[29,30]:[30,60,90,365]).map(n=>`<button class="btn" type="button" data-days="${n}" aria-pressed="${n===+el.days.value}">${n}</button>`).join('');
   find('times').hidden=!['single','custom'].includes(layout);
   find('more').hidden=layout!=='custom';
   if(!find('times').hidden){
    const inputs=find('times').querySelectorAll('input');
    if(!inputs.length||layout==='single'&&inputs.length>1)find('times').innerHTML=timeFields([inputs[0]?.value||'08:00']);
   }
   find('time-note').textContent=layout==='prayers'?'Volgt de gebedstijden van vandaag. Zonder actuele tijden zijn er geen tijdmeldingen.':
    ['iftar','fajr'].includes(layout)?'De leesmomenten liggen 30 minuten vóór en na '+(layout==='iftar'?'Maghrib.':'Fajr.'):'Je kunt op ieder moment lezen. De tijd wordt gebruikt voor herinneringen.';
   try{
    const x=get(),s=schedule({...x,anchor:0,base:[],done:[]},this.counts,x.start),ids=s.current;
    find('preview').innerHTML=`<b>Dag 1 · ${esc(this.range(s,ids))}</b><small>${s.total} ${s.total===1?'vers':'verzen'} · ${x.days} ${x.days===1?'dag':'dagen'} · t/m ${refDate(s.end)}</small>`;
    f.querySelector('[type=submit]').disabled=false;
   }catch(error){find('preview').textContent=error.message;f.querySelector('[type=submit]').disabled=true;}
   this.translate(f);
  };
  f.oninput=redraw;
  f.onclick=e=>{
   const b=e.target.closest('button');
   if(b?.dataset.days){el.days.value=b.dataset.days;redraw();}
   if(['timeAdd','timeRemove'].includes(b?.dataset.journey)){
    e.stopPropagation();
    const arr=[...find('times').querySelectorAll('input')].map(x=>x.value);
    if(b.dataset.journey==='timeAdd'&&arr.length<8)arr.push('');
    if(b.dataset.journey==='timeRemove'&&arr.length>1)arr.pop();
    find('times').innerHTML=timeFields(arr);redraw();
   }
  };
  f.onsubmit=async e=>{
   e.preventDefault();
   try{
    const next=get(),current=this.q;
    if((existing&&existing.rev!==current?.rev)||this.p.busy)throw Error('Het plan is gewijzigd. Open de instellingen opnieuw.');
    const reset=!existing||['goal','chapters','from','to'].some(k=>JSON.stringify(next[k])!==JSON.stringify(current[k]));
    if(current&&reset&&!window.confirm('Je vervangt het huidige leesplan en wist de voortgang van dit profiel. Doorgaan?'))return;
    if(reset)Object.assign(next,{mark:0,done:[],readDay:'',seen:''});
    if(reset||next.start!==current.start||next.days!==current.days)Object.assign(next,{anchor:0,base:[],mode:'keep'});
    if(await this.save(next)){this.close();this.p.toast('Leesplan opgeslagen');}
   }catch(err){this.error(err.message);}
  };
  redraw();
 }

 async save(next,render=true){
  if(this.p.busy||!this.p.enabled(29))return false;
  const rev=this.q?.rev||0;
  const ok=await this.p.change('journey',{rev,plan:next?{...next,rev:rev+1}:null},render);
  if(!ok)this.error('Opslaan is niet gelukt. Controleer of dit nog het actieve profiel is.');
  return ok;
 }
 rowIds(value){
  const [day,k]=value.split(':').map(Number);
  return slots(this.state,this.clock,day)[k]?.ids||[];
 }
 async mark(ids,on,{next:resume,linked=false}={}){
  if(!ids.length||this.p.busy||this.state.upcoming)return false;
  const s=this.state,q=s.q,done=new Set(s.done);
  for(const id of ids)on?done.add(id):done.delete(id);
  const mark=on?resume??numbers(s.total).find(n=>!done.has(n))??0:ids[0];
  const next={...q,mark,done:pack(done),readDay:on?this.today:done.size?q.readDay:''};
  const base=expand(q.base);
  if(!on&&ids.some(i=>base.has(i)))Object.assign(next,{base:[],anchor:0,mode:'keep'});
  const before=this.earned(s);
  if(!await this.save(next))return false;
  const after=this.earned(this.state);
  if(on&&(!linked||this.state.completed)&&after.some(x=>!before.includes(x))){
   const last=after.at(-1),full=this.state.completed&&['full','double'].includes(q.goal);
   this.mount('Mijlpaal bereikt',`<div class="jq-medal">${artwork}<h2>${full?'Khatm al-Quran':last}</h2><p>${esc(this.name)} · ${done.size} van ${s.total} verzen</p>${btn('close','Terug naar mijn plan')}</div>`,full);
  }
  return true;
 }
 earned(s){
  const result=[];
  if(['full','half','second','double'].includes(s.q.goal)){
   const size=s.edges[s.q.goal==='second'?16:1]-s.passages[0];
   if(numbers(size).every(i=>s.done.has(i)))result.push('Eerste juz gelezen');
  }
  for(const n of [25,50,75])if(s.pct>=n)result.push(n+'% gelezen');
  if(s.completed)result.push('Leesdoel bereikt');
  return result;
 }
 openDays(index=this.state.index){
  const s=this.state,q=s.q;
  const i=Math.max(q.anchor,Math.min(index,q.days-1)),ids=s.dayItems(i);
  const d=this.mount('Mijn leesplan',`<div class="jq-row"><b>Dag ${i+1} · ${refDate(moveDay(q.start,i))}</b><span>${this.juz(s,ids)}</span></div>
    <h3>${esc(this.range(s,ids))}</h3>
    ${this.slotRows(s,i)}
    <div class="jq-actions">${btn('dayRead','Lezen',i,true)}${!s.upcoming&&ids.some(id=>!s.done.has(id))?this.planButton('day:'+i):''}${btn('catch','Inhalen')+btn('edit','Plan wijzigen')}</div>
    <small>${s.upcoming?'Je bekijkt het plan vooraf. Afvinken kan vanaf de startdatum.':this.status(s)}</small>
    ${q.anchor?'<small>Opnieuw verdeeld vanaf dag '+(q.anchor+1)+'. Alle eerder gelezen verzen blijven meetellen.</small>':''}
    <div class="jq-days">${numbers(q.days-q.anchor,q.anchor).map(k=>{
     const day=s.dayItems(k),count=day.filter(id=>s.done.has(id)).length;
     return `<button type="button" class="btn" data-journey="day" data-j-value="${k}" aria-pressed="${i===k}" style="${i===k?'border-color:currentColor;background:var(--nh-card-note)':''}"><span>Dag ${k+1} ${count===day.length&&day.length?'✓':''}<br><small>${esc(this.range(s,day,true))}</small></span></button>`;
    }).join('')}</div>`);
  if(!ids.length)d.querySelector('[data-journey=dayRead]').disabled=true;
 }
 catchUp(){
  const s=this.state;
  const can=s.elapsed>0&&s.elapsed<s.q.days&&!s.completed;
  this.mount('Gemiste verzen',`<div class="jq-box"><b>${s.leftover.length} verzen in te halen</b><small>${this.status(s)}</small></div>
    <p>Alle gelezen verzen blijven meetellen. Kies hoe je verder wilt gaan.</p>
    ${can?btn('reschedule','Verdeel de resterende verzen over '+(s.q.days-s.elapsed)+' dagen','spread',true):''}
    ${s.leftover.length?btn('reschedule','Voeg een extra inhaalmoment toe','extra'):''}
    ${btn('reschedule','Oorspronkelijke planning aanhouden','keep')}
    ${s.elapsed>=s.q.days?btn('edit','Einddatum aanpassen'):''}`);
 }
 stop(){
  if(this.audio){this.audio.onended=null;this.audio.onerror=null;this.audio.pause();this.audio.removeAttribute('src');this.audio.load();this.audio=null;}
  const b=this.dialog?.querySelector('[data-journey=audio]');
  if(b){
   this.p.audioPlayer.transport(b,'play',this.tr('Luisteren',this.p.locale));
   const bar=b.closest('.nh-strip');
   this.p.audioPlayer.meter(bar,null,false);
   bar.style.removeProperty('--at');
  }
  this.dialog?.querySelector('.is-playing')?.classList.remove('is-playing');
 }
 play(index){
  this.stop();
  if(index>=this.readerIds.length)return;
  const state=this.state,reciter=state.q.reciter;
  if(!Object.hasOwn(this.data.verse_reciters,reciter))return;
  const {chapter,v}=this.verse(state.passages[this.readerIds[index]]);
  const url=`https://everyayah.com/data/${encodeURIComponent(reciter)}/${String(chapter).padStart(3,'0')}${String(v).padStart(3,'0')}.mp3`;
  const audio=this.audio=new Audio();
  audio.onplaying=()=>{if(this.audio===audio)this.p.trackListening(audio,'listen');};
  const error=()=>{if(this.audio===audio){this.stop();this.error('De recitatie is niet beschikbaar. Controleer je internetverbinding en probeer opnieuw.');}};
  audio.onerror=error;
  audio.onended=()=>{
   if(this.audio!==audio)return;
   if(index+1>=this.readerIds.length){this.stop();return;}
   if(index+1>=this.offset+5)this.pageReader(index+1);
   this.play(index+1);
  };
  const button=this.dialog.querySelector('[data-journey=audio]');
  this.p.audioPlayer.transport(button,'stop',this.tr('Stoppen',this.p.locale));
  this.p.audioPlayer.follow(button.closest('.nh-strip'),audio);
  this.dialog.querySelector('.jq-error').textContent='';
  const row=this.dialog.querySelector('[data-index="'+index+'"]');
  row?.classList.add('is-playing');row?.scrollIntoView({block:'nearest'});
  this.p.audioPlayer.play(audio,url).catch(error);
 }
 openRead(ids,listen=false,start=this.q.mark){
  if(!ids?.length)return;
  this.readerIds=ids;
  const q=this.q;
  this.mount('Lezen en luisteren',`<div class="jq-row"><div><b>${esc(this.range(this.state,ids))}</b><br><small>${esc(this.data.verse_reciters[q.reciter])} · EveryAyah</small></div></div>
   ${this.p.audioPlayer.strip('<button type="button" data-journey="audio"></button>')}
   <div data-j-text></div>
   <div class="jq-reader-footer"><small data-j-loc></small><div class="jq-actions"></div></div>`);
  this.stop();
  this.pageReader(Math.max(0,ids.indexOf(start)));
  if(listen)this.play(this.offset);
 }
 async pageReader(offset){
  const d=this.dialog,ids=this.readerIds,s=this.state,p=this.p,lang=p.locale;
  this.offset=offset;this.request?.abort();this.request=new AbortController();
  const signal=this.request.signal;
  const last=Math.min(ids.length,offset+5),slice=ids.slice(offset,last);
  const target=d.querySelector('[data-j-text]');
  const back=offset?btn('prev','Vorige'):'';
  d.querySelector('[data-j-loc]').textContent=`${offset+1}–${last} van ${ids.length} · ${s.done.size} gemarkeerd in je plan`;
  d.querySelector('.jq-reader-footer .jq-actions').innerHTML=back+(last<ids.length?btn('next','Volgende'):'')+
   (s.upcoming?'':btn('pageDone',last===ids.length?'Gelezen':'Gelezen en verder','',true));
  target.innerHTML=slice.map((id,k)=>{
   const a=this.verse(s.passages[id]);
   return `<article class="jq-read" data-index="${offset+k}"><div class="jq-row"><b>${a.name} · ${a.ref} ${s.done.has(id)?'✓':''}</b>
    <div class="jq-actions">${btn('playOne','▶',offset+k)}${btn('bookmark',s.q.mark===id?'★ Bladwijzer':'Bladwijzer',id)}</div></div>
    <div data-i18n-skip class="jq-verse">Vers laden…</div>
    <details><summary>Tafsir</summary><div data-i18n-skip data-comment></div></details>
    <div class="jq-actions">${!s.upcoming&&!s.done.has(id)?this.planButton('verse:'+(offset+k),true):''}${p.enabled(12)?btn('hifz','Oefen in Hifz',id):''}${p.enabled(3)?btn('studio','Quran Studio',id):''}</div></article>`;
  }).join('');
  this.translate(d);d.scrollTop=0;
  try{
   if(!customElements.get('koran-vers-dag-card')){
    if(p.demo)await window.NOORHUB_DEMO_LOAD('koran-vers-dag-card-v4.js');
    else await import(`./cards/koran-vers-dag-card-v4.js?v=${encodeURIComponent(this.data.version)}`);
   }
   const Card=customElements.get('koran-vers-dag-card');
   await Promise.all(slice.map(async(id,k)=>{
    const a=this.verse(s.passages[id]);
    const reading=await Card.journeyReading(s.passages[id],lang,this.data.personal.phonetic);
    if(signal.aborted)return;
    const node=target.querySelector('[data-index="'+(offset+k)+'"]');
    node.querySelector('.jq-verse').innerHTML=`<p lang="ar" dir="rtl" class="arabic">${esc(reading.arabic)}</p>
     ${reading.roman?`<p class="roman" dir="ltr">${esc(reading.roman)}</p>`:''}
     <p dir="auto" lang="${esc(reading.language)}">${esc(reading.text)}</p><small>${esc(reading.credit)}${reading.roman?' · Quran JSON · CC BY-SA 4.0':''}</small>`;
    const details=node.querySelector('details'),source=this.source(lang,this.data.personal.tafsir_source,a.chapter,a.v);
    details.querySelector('summary').textContent='Tafsir · '+source.name+' · '+source.lang.toUpperCase();
    const box=node.querySelector('[data-comment]');
    details.ontoggle=async()=>{
     if(!details.open||details.dataset.loaded||signal.aborted)return;
     details.dataset.loaded='1';box.textContent='Tafsir laden…';
     try{
      const data=await this.fetchTafsir(source,signal);
      if(!signal.aborted){box.dir='auto';box.replaceChildren(data.passage+' · '+source.site+'\n',data.body);}
     }catch{box.textContent='Tafsir niet beschikbaar. Open dit onderdeel opnieuw om het nog eens te proberen.';delete details.dataset.loaded;}
    };
    if(details.open)details.ontoggle();
   }));
  }catch{if(!signal.aborted)this.error('Deze verzen konden niet worden geladen. Sluit de lezer en probeer het opnieuw.');}
 }
 async act(a,v){
  if(a==='close'){this.dismiss();return;}
  if(!this.p.enabled(29)||this.p.busy)return;
  if(a==='fan'){
   if(!this.q&&this.p.visual('journey_layout')==='fan')this.edit(a);
   return;
  }
  if(['new','ramadan','edit'].includes(a)){this.edit(a);return;}
  if(a==='days'||a==='day'){this.openDays(v===''?this.state.index:+v);return;}
  if(a==='erase'){
   if(window.confirm('Leesplan en voortgang van dit profiel verwijderen?')&&await this.save(null))this.close();
   return;
  }
  if(a==='catch'){this.catchUp();return;}
  const s=this.state;
  if(!s)return;
  const q=s.q;
  if(a==='mushaf'){
   if(!this.linked||s.upcoming)return;
   if(v.startsWith('slot:'))this.openPlanReader(this.rowIds(v.slice(5)));
   else if(v.startsWith('day:'))this.openPlanReader(s.dayItems(Number(v.slice(4))));
   else if(v.startsWith('verse:'))this.openPlanReader(this.readerIds.slice(Number(v.slice(6))));
   else{
    const pending=slots(s,this.clock).filter(row=>row.ids.some(id=>!s.done.has(id)));
    const marked=pending.find(row=>row.ids.includes(q.mark)&&!s.done.has(q.mark));
    this.openPlanReader((marked||pending[0])?.ids||s.leftover);
   }
   return;
  }
  if(a==='reschedule'){
   const spread=v==='spread';
   if(await this.save({...q,mode:v,anchor:spread?s.elapsed:0,base:spread?q.done:[]}))this.close();
   return;
  }
  if(a==='slot'||a==='dayRead'){this.openRead(a==='slot'?this.rowIds(v):s.dayItems(+v));return;}
  if(a==='marked'){
   for(let i=q.anchor;i<q.days;i++){
    const ids=s.dayItems(i);
    if(ids.includes(q.mark)){this.openRead(slots(s,this.clock,i).find(row=>row.ids.includes(q.mark))?.ids||ids);return;}
   }
   this.openRead([q.mark]);return;
  }
  if(['read','listen'].includes(a)){
   const rows=slots(s,this.clock),left=rows.filter(r=>r.ids.some(id=>!s.done.has(id)));
   const ids=left.find(r=>r.ids.includes(q.mark))?.ids||left[0]?.ids||s.leftover;
   const at=ids.includes(q.mark)&&!s.done.has(q.mark)?q.mark:ids.find(i=>!s.done.has(i));
   this.openRead(ids,a==='listen',at);return;
  }
  if(a==='audio'){if(this.audio)this.stop();else this.play(this.offset);return;}
  if(a==='playOne'){this.play(+v);return;}
  if(a==='bookmark'){
   if(await this.save({...q,mark:+v})){
    for(const b of this.dialog.querySelectorAll('[data-journey=bookmark]'))b.textContent=+b.dataset.jValue===+v?'★ Bladwijzer':'Bladwijzer';
   }
   return;
  }
  if(a==='hifz'||a==='studio'){
   const ref=this.verse(s.passages[+v]);
   const id=a==='hifz'?12:3;
   if(id===12){
    const range={chapter:ref.chapter,start:ref.v,end:ref.v,cursor:ref.v,repeats:3,pause:1,mode:'range',iteration:1,step:'listen'};
    if(Object.hasOwn(this.data.hifz_reciters,q.reciter))range.reciter=q.reciter;
     if(this.data.personal.hifz_range&&!window.confirm('De huidige Hifz-oefening vervangen door dit vers?'))return;
     if(!await this.p.change('hifz_range',range,false))return;
   }else this.p.studioAyah=ref.ref;
   this.close();this.p.page='quran';this.p.render();
   this.p.shadowRoot.querySelector('[data-module="'+id+'"]')?.scrollIntoView({block:'start'});return;
  }
  if(['prev','next','pageDone'].includes(a)){
   this.stop();
   const before=this.dialog,n=a==='prev'?Math.max(0,this.offset-5):this.offset+5;
   if(a==='pageDone'){
    if(!await this.mark(this.readerIds.slice(this.offset,n),true)||before!==this.dialog)return;
    if(n>=this.readerIds.length){this.close();return;}
   }else if(!s.upcoming&&!await this.save({...q,mark:this.readerIds[n]}))return;
   this.pageReader(n);
  }
 }
}
