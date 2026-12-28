// The weekday is the local date of the morning prayer. Only the server rings alarms.
const two=n=>String(n).padStart(2,'0');
const clockText=m=>two(Math.floor(m/60)%24)+':'+two(m%60);
const minutes=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
const example={weekday:'03:15',weekend:'04:00',days:[0,2,4,5,6],prep:10,prayer:25,dua:10};
const steps=[['prep','Wudu',0,30],['prayer','Tahajjud',5,75],['dua','Dua',0,30]];
const fields=['weekday','weekend'];
const timeOK=s=>typeof s==='string'&&/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(s);
let serial=0;

function valid(plan){
 return !!plan&&Object.keys(plan).length===6&&fields.every(k=>timeOK(plan[k]))&&
  steps.every(([k,,lo,hi])=>Number.isInteger(plan[k])&&plan[k]>=lo&&plan[k]<=hi&&plan[k]%5===0)&&
  Array.isArray(plan.days)&&plan.days.length>0&&plan.days.length<=7&&new Set(plan.days).size===plan.days.length&&
  plan.days.every(n=>Number.isInteger(n)&&n>=0&&n<=6);
}
function wallClock(zone){
 const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 return at=>Date.parse(fmt.format(at).replace(' ','T')+'Z');
}
function proposal(data){
 // Keep an existing wake time and its selected days when moving to fixed prayer times.
 const {settings:s,tahajjud_window:night}=data;
 const preset={...example,days:s.tahajjud_program?.days||[0,1,2,3,4,5,6]};
 if(!s.tahajjud_enabled||!night?.wake)return preset;
 const start=Date.parse(night.wake)+preset.prep*60000;
 const local=new Date(wallClock(data.timezone)(start));
 const prayer=clockText(local.getUTCHours()*60+local.getUTCMinutes());
 return {...preset,weekday:prayer,weekend:prayer};
}
function clockOnDay(read,day,time,limit){
 let desired=day+minutes(time)*60000;
 if(desired>=limit)desired-=86400000;
 let at=desired;
 for(let n=0;n<3;n++)at+=desired-read(at);
 if(read(at)!==desired)return null;
 // Match fold=0 on the first occurrence of a repeated local time.
 const drift=desired-read(at-86400000)-86400000;
 if(drift<0&&read(at+drift)===desired)return at+drift;
 return at;
}
function schedule(data,plan,now,display=false){
 if(!data.fresh||!valid(plan))return null;
 const read=wallClock(data.timezone);
 const events=data.events||[];
 const fajrs=events.filter(e=>e.name==='fajr').map(e=>Date.parse(e.start)).sort((a,b)=>a-b);
 let next=null;
 for(const e of events){
  if(e.name!=='start of the last third')continue;
  const start=Date.parse(e.start);
  const fajr=fajrs.find(f=>f>start&&f-start<=43200000);
  if(!fajr||fajr<=now)continue;
  const ref=read(fajr),day=Math.floor(ref/86400000)*86400000;
  const weekday=(new Date(day).getUTCDay()+6)%7;
  if(!plan.days.includes(weekday))continue;
  const prayer=clockOnDay(read,day,plan[weekday>=5?'weekend':'weekday'],ref);
  if(prayer===null)continue;
  const wake=prayer-plan.prep*60000,end=prayer+(plan.prayer+plan.dua)*60000;
  if(wake<start||end>fajr||(display?end<=now:wake<now)||next&&next.wake<=wake)continue;
  next={start,wake,prayer,end,fajr};
 }
 return next&&Object.fromEntries(Object.entries(next).map(([k,t])=>[k,new Date(t).toISOString()]));
}

export class Tahajjud {
 static valid=valid;
 alarmArt(){return '<div class="tj-art" aria-hidden="true">'+room(400,280,'tj'+(++serial))+'</div>';}
 schedule(data,plan,now){return schedule(data,plan,now);}
 static css=`
.tj{--sky:var(--nh-art-bg);--gold:var(--nh-art-accent);
 --glow:color-mix(in srgb,var(--gold) 48%,#fff4d3);--star:#fff9ed;--shade:color-mix(in srgb,var(--sky) 50%,#010610);
 --haze:var(--nh-art-ridge);container-type:inline-size;min-width:0;font-variant-numeric:tabular-nums}
:host(:not([data-nh-colors=original])) .tj{--glow:var(--nh-art-glow);--shade:var(--nh-art-shadow)}
.tj *{box-sizing:border-box}
.tj [hidden]{display:none!important}
.tj svg{display:block}
.tj .tj-room{position:relative;isolation:isolate;overflow:hidden;background:var(--sky);color:var(--star);border-radius:14px;min-height:230px;display:grid;align-items:center}
.tj .tj-art{position:absolute;inset:auto 0 0 auto;height:100%;aspect-ratio:400/280;max-width:65%;z-index:-1;mask-image:linear-gradient(to right,transparent,#000 29%)}
.tj-moon,.tj-meteor{opacity:0}
.tj-moon{animation:var(--nh-card-animation,tj-moonlight calc(4s * var(--nh-fx-pace)) ease-in-out infinite alternate var(--nh-fx-state,running))}
.tj-meteor{animation:var(--nh-card-animation,tj-shoot calc(7s * var(--nh-fx-pace)) linear -1s infinite var(--nh-fx-state,running))}
@keyframes tj-moonlight{from{opacity:.24}to{opacity:var(--nh-fx-peak)}}
@keyframes tj-shoot{
 0%,12%{transform:translate(46px,-123px);opacity:0}
 18%{opacity:var(--nh-fx-peak)}
 30%,100%{transform:translate(-29px,-63px);opacity:0}
}
.tj .tj-art svg{height:100%;width:100%}
:host([data-nh-art=light]) .tj .tj-copy,
:host([data-nh-art=light]) .tj .tj-still{--star:var(--nh-art-ink);--glow:var(--nh-art-accent);color:var(--star);text-shadow:none}
:host([data-nh-art=light]) .tj .tj-window b{color:var(--nh-art-ink)}
:host([data-nh-art=light]) .tj[data-still] .tj-room{background:var(--sky)}
.tj .tj-copy{display:grid;justify-items:start;gap:7px;width:50%;padding:20px 0 58px 5%;text-shadow:0 1px 5px var(--shade)}
.tj .tj-label{font-size:12px;font-weight:650;letter-spacing:.06em;color:var(--glow)}
.tj .tj-hours{display:flex;align-items:center;gap:7px}
.tj .tj-time{font-size:clamp(32px,8cqi,54px);font-weight:500;line-height:1.04;letter-spacing:-.04em}
.tj .tj-hours button{width:38px;height:38px;border:1px solid color-mix(in srgb,var(--glow) 43%,transparent);border-radius:50%;background:var(--sky);color:var(--star);font:inherit;font-size:19px;cursor:pointer;padding:0}
.tj .tj-hours button:hover{border-color:var(--glow)}
.tj .tj-hours button:focus-visible{outline:2px solid currentColor}
.tj .tj-room small{color:inherit;font-size:12px}
.tj .tj-room .tj-still{display:flex;align-items:center;gap:7px;position:absolute;left:5%;bottom:10px;min-height:40px;background:transparent;color:var(--glow);font:inherit;font-size:13px;border:0;padding:0;cursor:pointer}
.tj .tj-room .tj-still:focus-visible{outline:2px solid currentColor}
.tj[dir=rtl] .tj-art{left:0;right:auto;transform:scaleX(-1)}
.tj[dir=rtl] .tj-copy{padding:20px 5% 58px 0}
.tj[dir=rtl] .tj-room .tj-still{left:auto;right:5%}
.tj[data-still] .tj-copy,.tj[data-still] .tj-details{display:none}
.tj[data-still] .tj-room{min-height:clamp(305px,75cqi,500px);background:var(--shade)}
.tj[data-still] .tj-art{height:auto;max-height:calc(100% - 55px);width:100%;max-width:none;bottom:55px;mask-image:none;opacity:.76}
.tj[data-still] .tj-room .tj-still{left:50%;right:auto;transform:translateX(-50%);white-space:nowrap}
.tj .tj-title,.tj .tj-alarm,.tj .tj-controls,.tj .tj-days,.tj .tj-clock,.tj .tj-step{display:flex;align-items:center;gap:8px;justify-content:space-between}
.tj .tj-title{margin:14px 0 8px;flex-wrap:wrap}
.tj .tj-title strong{font-size:15px}
.tj .tj-notice{margin:9px 0 0;font-size:13px;color:var(--nh-muted);line-height:1.45}
.tj .tj-step{padding:6px 0;border-top:1px solid var(--nh-line);font-size:14px}
.tj .tj-step>span{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0}
.tj .tj-step[data-step=prayer]>span{color:var(--nh-accent-ink);font-weight:700}
.tj .tj-step output{min-width:48px;text-align:center;font-size:13px}
.tj .tj-step button{min-width:38px;min-height:38px;width:38px;padding:0;border-radius:50%;font-size:18px}
.tj .tj-days{gap:4px;display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}
.tj .tj-day{font:inherit;display:grid;justify-items:center;gap:5px;position:relative;min-width:0;width:100%;padding:3px 0;background:none;color:var(--nh-text);border:0;cursor:pointer;font-size:12px}
.tj .tj-window{width:min(100%,65px);aspect-ratio:84/118;position:relative;display:grid;align-items:end;justify-items:center}
.tj .tj-window svg{position:absolute;inset:0;width:100%;height:100%}
.tj .tj-window b{background:var(--glow);color:var(--sky);width:17px;height:17px;border-radius:50%;position:relative;margin:0 0 6px;font-size:13px;line-height:17px}
.tj .tj-day[aria-pressed=false] svg{opacity:.42;filter:grayscale(.9)}
.tj .tj-day[aria-pressed=false] b{visibility:hidden}
.tj .tj-day:hover .tj-window{filter:brightness(1.2)}
.tj .tj-day[aria-pressed=true]{font-weight:650}
.tj .tj-picks{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}
.tj .tj-clock{font-size:13px;flex-wrap:wrap}
.tj .tj-clock input{min-width:0;width:auto;max-width:100%;padding:6px;background:var(--nh-soft);color:var(--nh-text);border:1px solid var(--nh-line);border-radius:10px;font:inherit;font-size:16px;min-height:42px}
.tj .tj-alarm{padding:12px 0 3px;border-top:1px solid var(--nh-line);font-size:14px;flex-wrap:wrap}
.tj .tj-alarm label{display:flex;align-items:center;gap:8px;min-height:40px;cursor:pointer}
.tj .tj-alarm input{appearance:none;display:grid;align-items:center;width:44px;height:25px;background:var(--nh-switch-off);border-radius:16px;cursor:pointer;margin:0;padding:3px;box-sizing:border-box}
.tj .tj-alarm input::before{content:"";width:19px;height:19px;background:white;border-radius:50%;box-shadow:0 1px 3px #0003}
.tj .tj-alarm input:checked{background:var(--nh-action)}
.tj .tj-alarm input:checked::before{justify-self:end}
.tj .tj-alarm input:disabled{opacity:.55;cursor:default}
.tj .tj-save{margin-top:10px;display:flex;flex-wrap:wrap;gap:8px}
@container(max-width:475px){
 .tj .tj-step>span{display:grid;gap:3px}.tj .tj-controls{gap:4px}
 .tj .tj-room{min-height:245px}.tj .tj-art{max-width:67%;height:auto;bottom:0}
 .tj .tj-copy{width:65%;padding-bottom:66px}.tj .tj-room .tj-still{bottom:20px}
 .tj .tj-hours{gap:4px}
 .tj .tj-picks{gap:8px}.tj .tj-clock{display:grid;align-content:space-between;grid-template-columns:minmax(0,1fr);gap:4px}
 .tj .tj-days{grid-template-columns:repeat(4,minmax(0,1fr))}
 .tj .tj-window{max-width:52px}.tj .tj-day{gap:3px}
 .tj .tj-clock input{width:100%}
}
@container(max-width:335px){
 .tj .tj-room{align-items:start;min-height:262px}.tj .tj-room .tj-still{top:155px;bottom:auto;left:5%;max-width:45%;text-align:start;font-size:12px}
 .tj .tj-copy{width:87%;gap:5px;padding-top:16px}.tj .tj-step{gap:3px;font-size:13px}
 .tj .tj-step button{min-width:34px;width:34px}.tj .tj-step output{min-width:43px;font-size:12px}
 .tj .tj-step small{font-size:11px}.tj .tj-art{max-width:72%}
 .tj[data-still] .tj-room .tj-still{top:auto;bottom:6px;max-width:none}
}
@media(pointer:coarse){.tj .tj-step button,.tj .tj-hours button{min-width:44px;min-height:44px}}
`;
 constructor(panel,translate,escape){
  this.panel=panel;
  this.t=key=>escape(translate(key,panel.locale));
  this.esc=escape;
 }
 markup(preview=false){
  const {panel:p,t,esc}=this,d=p.data,s=d.settings,id='tj'+(++serial);
  const saved=!preview&&valid(s.tahajjud_plan);
  const plan=saved?s.tahajjud_plan:preview?example:proposal(d);
  const assigned=preview||p.speakerIds('tahajjud').length>0;
  const dayName=(i,weekday)=>esc(new Intl.DateTimeFormat(p.locale,{weekday,timeZone:'UTC'}).format(Date.UTC(2024,0,1+i)));
  const control=(name,label)=>`<div class="tj-step" data-step="${name}">
    <span>${t(label)}<small dir="ltr"></small></span><div class="tj-controls" dir="ltr">
    <button type="button" class="btn" data-delta="-5" aria-label="${t(label)} − 5 min">−</button><output></output>
    <button type="button" class="btn" data-delta="5" aria-label="${t(label)} + 5 min">+</button></div></div>`;
  const html=`<div class="tj" data-i18n-skip dir="${['ar','ur'].includes(p.locale)?'rtl':'ltr'}" ${preview?'data-tj-sample inert':'data-tj-live'}>
   <div class="tj-room">
    <div class="tj-art" aria-hidden="true">${room(400,280,id)}</div>
    <div class="tj-copy">
     <span class="tj-label">${t('Mijn Tahajjud')}</span>
     <div class="tj-hours" dir="ltr">
      <button type="button" data-shift="-5" aria-label="${t('Mijn Tahajjud')} − 5 min">−</button>
      <strong class="tj-time"></strong>
      <button type="button" data-shift="5" aria-label="${t('Mijn Tahajjud')} + 5 min">+</button>
     </div>
     <small data-date></small><small data-window></small>
    </div>
    <button type="button" class="tj-still" aria-pressed="false"><svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor"/><path d="M10 2a8 8 0 1 1 0 16Z" fill="currentColor"/></svg><span>${t('Rustweergave')}</span></button>
   </div>
   <div class="tj-details">
    <div class="tj-notice" data-status role="status"></div>
    <div class="tj-title"><strong>${t('Mijn indeling')}</strong><small data-total></small></div>
    ${steps.map(row=>control(...row)).join('')}
    <div class="tj-title"><strong>${t('Weekritme')}</strong><small>${esc(d.timezone)}</small></div>
    <div class="tj-days" role="group" aria-label="${t('Weekdagen')}">
     ${each(7,i=>`<button class="tj-day" type="button" data-weekday="${i}" aria-label="${dayName(i,'long')}"><span>${dayName(i,'short')}</span><span class="tj-window" aria-hidden="true">${door(i,id)}<b>✓</b></span><small dir="ltr"></small></button>`)}
    </div>
    <div class="tj-picks">${fields.map((key,i)=>`<label class="tj-clock">${t(i?'Weekend':'Werkdagen')}<input type="time" required step="60" dir="ltr" data-clock="${key}" value="${plan[key]}"></label>`).join('')}</div>
    <div class="tj-alarm"><label><input type="checkbox" role="switch" data-enable ${assigned?'':'disabled'} ${assigned&&s.tahajjud_enabled&&!preview?'checked':''}>${t('Tahajjud-wekker')}</label><strong data-wake-at dir="ltr"></strong></div>
    ${assigned?'':`<small>${t('Laat een beheerder eerst een persoonlijke speaker toewijzen')}</small>`}
    ${preview?'':`<div class="tj-save"><button type="button" class="btn primary" data-save>${t('Opslaan')}</button><button type="button" class="btn" data-undo>${t('Annuleren')}</button></div>`}
   </div></div>`;
  if(!preview)return html;
  const holder=document.createElement('div');
  holder.innerHTML=html;
  this.bind(holder.firstElementChild,true);
  return holder.innerHTML;
 }
 bind(root,preview=false){
  if(!root)return;
  const {panel:p,t,esc}=this,d=p.data,s=d.settings;
  const saved=!preview&&valid(s.tahajjud_plan);
  const initial=saved?s.tahajjud_plan:preview?example:proposal(d);
  let plan=structuredClone(initial);
  let editing=null;
  let shown='weekday';
  const q=selector=>root.querySelector(selector);
  const alarm=q('[data-enable]'),enabled=alarm.checked;
  const show=()=>{
   const dirty=JSON.stringify(plan)!==JSON.stringify(initial)||alarm.checked!==enabled;
   const now=p.now().getTime();
   const matching=editing?{...plan,days:plan.days.filter(i=>editing===(i<5?'weekday':'weekend'))}:plan;
   const interval=preview?null:schedule(d,matching,now,true);
   const actual=interval?.prayer?interval:null;
   const day=actual?(new Date(p.localDay(actual.fajr)+'T12:00Z').getUTCDay()+6)%7:null;
   const upcoming=actual?(day<5?'weekday':'weekend'):(plan.days.some(i=>i<5)?'weekday':'weekend');
   shown=editing||upcoming;
   const proposed=plan[shown];
   const start=timeOK(proposed)?minutes(proposed):null;
   const showDate=actual&&shown===upcoming;
   const at=offset=>showDate?p.time(Date.parse(actual.prayer)+offset*60000):start===null?'—':clockText((start+offset+1440)%1440);
   q('.tj-time').textContent=at(0);
   q('[data-date]').innerHTML=showDate?esc(p.date(new Date(actual.prayer))):t(shown==='weekday'?'Werkdagen':'Weekend');
   q('[data-window]').innerHTML=preview?t('Laatste derde')+' · 02:07':showDate?t('Laatste derde')+' · '+esc(p.time(actual.start)):'';
   for(const b of root.querySelectorAll('[data-shift]'))b.disabled=start===null;
   let hint='';
   if(!preview){
    if(!plan.days.length)hint=t('Kies minimaal één weekdag.');
    else if(!valid(plan))hint=t('Kies een geldige tijd');
    else if(!actual&&matching.days.length)hint=t('Geen passende nacht bekend. De hele indeling moet binnen het laatste derde vallen.');
    if(!saved||dirty)hint=t('Voorstel')+' · '+t('Pas na opslaan geldt dit weekritme.')+(hint?' '+hint:'');
    q('[data-save]').disabled=!valid(plan)||saved&&!dirty;
    q('.tj-save').hidden=saved&&!dirty;
    q('[data-undo]').hidden=!dirty;
   }
   q('[data-status]').innerHTML=hint;
   q('[data-status]').hidden=!hint;
   q('[data-wake-at]').textContent=showDate||preview?at(-plan.prep):'—';
   q('[data-total]').textContent=plan.prep+plan.prayer+plan.dua+' min';
   let pos=-plan.prep;
   for(const [key,,low,high] of steps){
    const row=q('[data-step='+key+']'),len=plan[key];
    row.querySelector('small').textContent=len?at(pos)+' – '+at(pos+len):'—';
    row.querySelector('output').textContent=len+' min';
    row.querySelector('[data-delta="-5"]').disabled=len<=low;
    row.querySelector('[data-delta="5"]').disabled=len>=high;
    pos+=len;
   }
   for(const button of root.querySelectorAll('[data-weekday]')){
    const i=+button.dataset.weekday,on=plan.days.includes(i);
    button.setAttribute('aria-pressed',String(on));
    button.querySelector('small').textContent=on?plan[i<5?'weekday':'weekend']||'—':'—';
   }
  };
  show();
  if(preview)return;
  root.onclick=async event=>{
   const b=event.target.closest('button');
   if(!b||b.disabled||p.busy)return;
   if(b.matches('.tj-still')){
    const quiet=root.toggleAttribute('data-still');
    b.setAttribute('aria-pressed',String(quiet));
    b.querySelector('span').innerHTML=t(quiet?'Terug':'Rustweergave');
    return;
   }
   if(b.hasAttribute('data-save')){
    if(!valid(plan)||!p.paidVisuals()||p.member!==owner||!p.enabled(10))return;
    const patch={tahajjud_plan:plan};
    if(alarm.checked!==enabled)patch.tahajjud_enabled=alarm.checked;
    await p.change('configure',patch);
    return;
   }
   if(b.hasAttribute('data-undo')){
    plan=structuredClone(initial);alarm.checked=enabled;editing=null;
    for(const field of fields)q('[data-clock='+field+']').value=plan[field];
   }else if(b.dataset.shift){
    editing=shown;
    plan[editing]=clockText((minutes(plan[editing])+Number(b.dataset.shift)+1440)%1440);
    q('[data-clock='+editing+']').value=plan[editing];
   }else if(b.dataset.delta){
    const key=b.closest('[data-step]').dataset.step;
    plan[key]+=Number(b.dataset.delta);
   }else if(b.hasAttribute('data-weekday')){
    editing=null;
    const day=Number(b.dataset.weekday);
    plan.days=plan.days.includes(day)?plan.days.filter(i=>i!==day):[...plan.days,day].sort((a,b)=>a-b);
   }
   show();
  };
  const owner=p.member;
  root.onchange=event=>event.stopPropagation();
  root.oninput=event=>{
   if(event.target.dataset.clock){editing=event.target.dataset.clock;plan[editing]=event.target.value;}
   show();
  };
  root.onkeydown=e=>{
   if(e.key==='Escape'&&root.hasAttribute('data-still'))q('.tj-still').click();
  };
 }
}
// Inline artwork inherits the active profile palette. Each instance has its own paint servers.
const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const group=(x,y,k,inner)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+inner+'</g>'
const svg=(w,h,inner)=>'<svg width="100%" height="100%" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true">'+inner+'</svg>'
const star=(x,y,r)=>group(x,y,r,'<path d="M0-1Q.05-.08 1 0Q.06.04 0 1Q-.06.04-1 0Q-.05-.05 0-1" fill="var(--glow)"/>')
const halo=(x,y,r,id)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#'+id+')"/>'
const moon=(x,y,r)=>group(x,y,r,'<path d="M-.2-.98A1 1 0 1 1-.97.25A.86.86 0 0 0-.2-.98" fill="var(--glow)"/>')
const grain=(j)=>{const a=Math.sin(j*4937.41+42)*1117;return a-Math.floor(a)}
function stars(w,h,n){
 return each(n,j=>{
  const x=grain(j+34)*w,y=grain(j+223)*h
  return j%12===0?star(x,y,1.6+grain(j)*1.9):'<circle cx="'+x+'" cy="'+y+'" r="'+(.22+grain(j)*.8)+'" fill="var(--star)" opacity="'+(.25+grain(j)*.63)+'"/>'
 })
}
function gradient(id){
 return '<defs><linearGradient id="'+id+'sky" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--sky)"/><stop offset=".52" stop-color="var(--haze)" stop-opacity=".7"/><stop offset=".85" stop-color="var(--haze)"/><stop offset="1" stop-color="var(--sky)"/></linearGradient><radialGradient id="'+id+'halo"><stop stop-color="var(--glow)" stop-opacity=".86"/><stop offset=".36" stop-color="var(--gold)" stop-opacity=".34"/><stop offset="1" stop-color="var(--gold)" stop-opacity="0"/></radialGradient></defs>'
}
function tower(x,y,k){
 return group(x,y,k,'<path d="M-5 0v-52l-3-4v-3h4v-17l-2-3v-2h3v-9l3-12 3 12v9h3v2l-2 3v17h4v3l-3 4V0Z"/><path d="M0-100v-8m-7 49H7m-12-22h10" stroke="var(--gold)" stroke-width="1.2" fill="none"/><path d="M-1-63v-9h2v9zm0 26v-8h2v8z" fill="var(--glow)"/>')
}
function dome(x,y,k){
 return group(x,y,k,'<path d="M-31 0v-29h5C-32-53-5-55 0-69 6-54 32-52 26-29h5V0Z"/><path d="M0-65V-79M-26-29H26M-25-26H25M-11-29Q-17-47 0-67Q20-47 11-29" fill="none" stroke="var(--gold)" stroke-width=".8" opacity=".6"/>'+moon(1,-80,3)+each(7,j=>group(-22+7.3*j,-12,1,'<path d="M-1.3 0v-5l1.3-2 1.3 2v5z" fill="var(--glow)" opacity=".72"/>')))
}
function lamp(x,y,k,id){
 return group(x,y,k,'<path d="M0-110V-20m-6 7 6-9 6 9 2 3-2 14-6 8-6-8-2-14zM-7-10H7M-6 4H6M0 10v5" stroke="var(--gold)" fill="none" stroke-width="1"/>'+halo(0,-3,26,id+'halo')+'<path d="M-3-8l3-4 3 4v10l-3 4-3-4Z" fill="var(--glow)"/>')
}
function rosette(x,y,k){
 const leaves=each(8,j=>'<path transform="rotate('+j*45+')" d="M0 -22L4 -11L0 -6L-4 -11Z M0 -22L9 -21L13 -12L4 -11" />')
 return group(x,y,k,'<g stroke="var(--gold)" fill="none" stroke-width=".92">'+leaves+'<rect x="-4" y="-4" width="8" height="8" transform="rotate(45)"/></g>')
}
function lattice(id,size){
 return '<defs><pattern id="'+id+'tile" patternUnits="userSpaceOnUse" width="'+size+'" height="'+size+'" viewBox="0 0 52 52">'+rosette(26,26,1)+'<path d="M0 0L13 13M52 0L39 13M0 52L13 39M52 52L39 39M21 0L26 4L31 0M21 52L26 48L31 52" stroke="var(--gold)" fill="none"/></pattern></defs>'
}
function fanous(x,y,k,id,level){
 const sides='<path d="M-23 -36L-16 21L0 28L16 21L23 -36L0 -30Z" fill="var(--gold)" fill-opacity=".56"/><path d="M-18 -29L-12 17L-8 20L-12 -26ZM18 -29L12 17L8 20L12 -26ZM-8 -25L-5 20L0 23L5 20L8 -25L0 -22Z" fill="var(--star)" opacity="'+(.1+level*.89)+'"/>'
 const roof='<path d="M0-200V-78M-3 -74a3 3 0 1 1 6 0a3 3 0 1 1 -6 0M0-71C0-61 16-61 16-51L14-48L25-38L26-34L0-27L-26-34L-25-38L-14-48L-16-51Q-16-58-6-64L0-71ZM-15-51L0-47L15-51M-25-38L0-31L25-38M-14-48L0-44L14-48M-14-33L-7-46L0-64L7-46L14-33M0-32V-47M-18 20L0 26L18 20V25L11 29L15 34L0 39L-15 34L-11 29L-18 25ZM0 39V48L3 52L0 56L-3 52L0 48" fill="var(--shade)" stroke="var(--gold)" stroke-width="1.25" stroke-linejoin="round"/>'
 return group(x,y,k,'<g opacity="'+level+'">'+halo(0,0,105,id+'halo')+'</g><g stroke="var(--gold)" stroke-width="1">'+sides+'</g>'+roof+each(6,j=>star((j%3-1)*6,-40-Math.floor(j/3)*14,1.3))+'<g opacity="'+level+'">'+halo(0,-3,41,id+'halo')+star(0,-5,9)+'</g>')
}
function carpet(){
 const fringe=each(38,j=>'<path d="M'+(-91+j*4.9)+' 78l'+(j-18)*.14+' 5" stroke="var(--glow)" stroke-width="1.25" opacity=".8"/>')
 const border=each(15,j=>group(-76+10.85*j,71,1,'<path d="M-4 0L0 -2L4 0L0 2Z" fill="var(--gold)"/>'))
 return '<path d="M-51 9H55L103 83H-104Z" fill="var(--shade)" opacity=".8"/>'+fringe+'<path d="M-49 5H49L94 78H-94Z" fill="var(--haze)" stroke="var(--gold)" stroke-width="1.6"/><path d="M-45 8H45L86 75H-86Z M-38 12H38L69 66H-69Z" fill="var(--sky)" fill-rule="evenodd" stroke="var(--glow)" stroke-width=".9"/><path d="M-34 14H34L63 63H-63Z" fill="var(--sky)" stroke="var(--gold)" stroke-width=".7"/>'+border+
 each(2,j=>'<g transform="scale('+(j?-1:1)+' 1)">'+each(10,n=>group(45+3.36*n,12+5.52*n,1,'<path d="M-3 0L-1 -2.35L3 0L1 2.35Z" fill="var(--glow)" opacity=".82"/>'))+'</g>')+
 '<path d="M-52 60L-36 30Q-36 25-17 23Q-6 22 0 17Q6 22 17 23Q36 25 36 30L52 60ZM-41 59L-28 33C-31 26-9 29 0 22C9 29 31 26 28 33L41 59Z" fill="var(--gold)" fill-opacity=".28" stroke="var(--gold)" stroke-width="1"/><g transform="translate(0 42) scale(.92 .54)">'+rosette(0,0,1.05)+'</g>'
}
function room(w,h,id){
 const k=1,x=w/2,y=h-90
 const bp='M-81 0V-78Q-81-118-32-137Q-10-146 0-162Q10-146 32-137Q81-118 81-78V0Z'
 const outline='<path d="'+bp+'" fill="none" stroke="var(--gold)" stroke-width="1.5"/>'
 let art=gradient(id)+lattice(id,43)+'<rect width="'+w+'" height="'+h+'" fill="url(#'+id+'tile)" opacity=".12"/>'
 const view='<defs><clipPath id="'+id+'niche"><path d="'+bp+'"/></clipPath></defs><g clip-path="url(#'+id+'niche)"><rect x="-84" y="-164" width="168" height="164" fill="var(--sky)"/><rect x="-84" y="-164" width="168" height="164" fill="url(#'+id+'sky)"/>'+group(-82,-146,1,stars(164,136,68))+star(2,-100,4)+star(42,-67,3)+
 '<g class="tj-moon">'+halo(-29,-106,42,id+'halo')+'</g><path fill="var(--glow)" d="M-27-118a12 12 0 1 0 10 18a11 11 0 0 1-10-18Z"/>'+
 '<g class="tj-meteor" fill="var(--glow)"><path d="M0-1L28-22 1 1Z"/><circle r="1.7"/></g>'+
 '<path d="M-85-39L-63-51L-28-39L11-45L56-36L88-43V3H-85Z" fill="var(--sky)" opacity=".36"/><g fill="var(--sky)" opacity=".81">'+dome(-49,-7,.6)+tower(48,-6,.68)+dome(35,-7,.41)+tower(-69,-9,.45)+'</g><g fill="var(--shade)">'+dome(0,-7,.94)+tower(-31,-7,.8)+tower(31,-7,.8)+dome(70,-7,.5)+dome(-73,-7,.34)+'<rect x="-81" y="-18" width="162" height="22"/></g>'+each(16,j=>'<path d="M'+(-76+10*j)+' -12v6" stroke="var(--glow)" stroke-opacity="'+(.2+.75*grain(j))+'" stroke-width="1.6"/>')+'</g>'
 const side=each(2,j=>'<g transform="scale('+(j?1:-1)+' 1)"><path d="M102 1V-89Q102-106 127-126Q152-106 152-89V1Z" fill="var(--shade)" stroke="var(--gold)" opacity=".68"/><path d="M108 0V-89Q108-106 127-118Q146-106 146-89V0Z" fill="url(#'+id+'tile)" opacity=".47"/><path d="M92 -101V0M96-89V0M160-150V0M166-150V0M87-80H101M87-74H101M81-4H101" stroke="var(--gold)" fill="none" opacity=".57"/></g>')
 art+=group(x,y,k,side+group(0,0,1.097,outline)+group(0,0,1.04,outline)+view+outline+fanous(-126,-98,.72,id,.84)+fanous(126,-65,.88,id,1)+lamp(-57,-95,.79,id)+lamp(57,-95,.79,id))
 art+='<rect y="'+y+'" width="'+w+'" height="'+(h-y)+'" fill="var(--shade)"/><path d="M0 '+y+'H'+w+'" stroke="var(--gold)" opacity=".42"/>'+group(x,y,k,
 each(19,j=>'<path d="M'+((j-9)*45)+' 0L'+((j-9)*125)+' 246" fill="none" stroke="var(--gold)" opacity=".15"/>')+'<g transform="scale(1 .26)">'+halo(0,94,226,id+'halo')+'</g><g opacity=".36" transform="scale(1 .23)">'+halo(-126,45,70,id+'halo')+halo(126,45,70,id+'halo')+'</g>'+carpet())
 return svg(w,h,art)
}
function door(j,prefix){
 const id=prefix+'D'+j,frame='M4 115V52Q4 30 26 19Q37 14 42 4Q47 14 58 19Q80 30 80 52V115Z'
 return svg(84,118,gradient(id)+'<defs><clipPath id="'+id+'clip"><path d="'+frame+'"/></clipPath></defs><g clip-path="url(#'+id+'clip)"><rect width="84" height="118" fill="var(--sky)"/><rect width="84" height="118" fill="url(#'+id+'sky)"/>'+stars(83,83,17)+lamp(42,37+(j%3)*3,.86,id)+'<g fill="var(--shade)">'+dome(27+(j*17)%30,99,.48+j*.022)+tower(j%2?66:16,99,.51)+dome(70,99,.31)+'<rect y="94" width="84" height="24"/></g></g><path d="'+frame+'" stroke="var(--gold)" stroke-width="1.5" fill="none"/>')
}
