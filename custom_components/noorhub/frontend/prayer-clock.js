// The countdown is drawn once, outside the page that holds the live cards.
const CLOCK_STYLE = `
dialog.nh-clock {
 --edge:var(--nh-scene-dusk);
 --glow:var(--nh-scene-bg);
 --gold:var(--nh-scene-accent);
 --sky:var(--nh-scene-shadow);
 position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;
 margin:0;padding:0;border:0;border-radius:0;overflow:hidden;overscroll-behavior:none;
 background:radial-gradient(ellipse 75% 62% at 50% 54%,var(--glow),transparent 95%),
            linear-gradient(var(--sky),var(--edge) 63%,var(--sky));
 color:#fff;cursor:pointer;user-select:none;touch-action:manipulation;
 font-family:inherit;text-align:center;isolation:isolate;
}
.nh-clock::backdrop{background:var(--sky,#08111b)}
.nh-clock[open]{display:grid;place-items:center}
.nh-clock svg{display:block;max-width:none;pointer-events:none}
.nh-clock .nc-stars,.nh-clock .nc-city,.nh-clock .nc-frame,.nh-clock .nc-pattern{
 position:absolute;pointer-events:none
}
.nc-stars{inset:0;width:100%;height:100%;color:var(--nh-scene-glow);mask-image:radial-gradient(ellipse 38% 42%,transparent 65%,#000 100%)}
.nc-pattern{inset:0;background-image:var(--nh-pattern,none);background-size:95px;opacity:.34;mask-image:linear-gradient(90deg,black,transparent 30%,transparent 70%,black)}
.nc-city{bottom:-1px;width:100%;height:min(36vh,24vw);color:var(--sky)}
.nc-city .nc-line{stroke:var(--gold);stroke-width:1;opacity:.36;fill:none}
.nc-city .nc-makkah,.nc-city .nc-madinah{display:none}
.nh-clock[data-style="makkah"] .nc-makkah,.nh-clock[data-style="madinah"] .nc-madinah{display:block}
.nh-clock .nc-frame{
 bottom:0;width:min(94vw,111vh);height:94%;color:var(--gold);overflow:visible;
 filter:drop-shadow(0 0 7px color-mix(in srgb,var(--gold) 18%,transparent))
}
.nc-frame path{vector-effect:non-scaling-stroke}
.nc-content{position:relative;display:grid;justify-items:center;align-content:center;
 width:min(88vw,96vh);height:78%;margin-top:min(12vh,11vw);line-height:1.15;
 font-size:min(3vw,3vh);color:var(--nh-side-text,#fff)}
.nc-moon{width:2.1em;height:2.1em;color:var(--gold);margin-bottom:.55em}
.nc-theme,.nc-caption{font:600 clamp(11px,min(2.6vw,1.77vh),22px)/1.45 system-ui,sans-serif}
.nc-theme{text-transform:uppercase;letter-spacing:.28em;color:var(--gold);padding-left:.28em}
.nc-content h2{color:inherit;font:400 min(12.4vw,10vh)/1.25 Georgia,'Times New Roman',serif;
 margin:.36em 0 .05em;max-width:100%;letter-spacing:-.02em}
.nc-content [role=timer]{font:500 min(16vw,17vh)/1.16 'Segoe UI',system-ui,sans-serif;
 font-variant-numeric:tabular-nums lining-nums;letter-spacing:.01em;color:var(--gold);
 direction:ltr;unicode-bidi:isolate;white-space:nowrap;margin-inline-end:.04em}
.nc-content [role=timer][data-long]{font-size:min(14.6vw,15.6vh)}
.nh-clock[data-minute] [role=timer]{font-size:min(23vw,20.8vh);font-weight:500}
.nc-rule{color:var(--gold);width:min(43vw,37vh);height:1em;margin:.9em 0}
.nc-caption{display:flex;align-items:center;gap:.85em;font-size:clamp(13px,min(3.1vw,2.1vh),30px)}
.nc-caption span{text-transform:uppercase;letter-spacing:.24em}
.nc-caption time{font-weight:500;letter-spacing:.08em;font-variant-numeric:tabular-nums}
.nc-caption b{height:.3em;width:.3em;background:var(--gold);transform:rotate(45deg)}
.nc-content:dir(rtl) h2{font-family:var(--nh-arabic-font,serif);line-height:1.5}
.nc-content:dir(rtl) .nc-caption span,.nc-content:dir(rtl) h2{letter-spacing:normal}
.nh-clock .nc-close{position:absolute;top:max(env(safe-area-inset-top),18px);inset-inline-end:max(env(safe-area-inset-right),18px);
 width:44px;height:44px;border-radius:50%;border:1px solid #ffffff38;
 background:#0001;color:#fffd;display:grid;place-items:center;padding:0}
.nh-clock .nc-close:hover{background:#ffffff18;color:white}
.nh-clock .nc-close:focus-visible{outline:1px solid var(--gold);outline-offset:2px}
@media (max-aspect-ratio:3/4){
 .nh-clock .nc-frame{height:88%}
 .nc-content{font-size:4vw}
 .nc-moon{width:2.6em;height:2.6em}
 .nc-content h2{font-size:min(13vw,9vh);margin:.65em 0 .18em}
 .nc-rule{margin:1.6em 0}
 .nc-city{height:34vw;width:100%;left:0}
 .nc-stars{mask-image:radial-gradient(ellipse 61% 28%,transparent 45%,black 95%)}
}
@media (max-height:440px){
 .nh-clock .nc-moon{display:none}
 .nc-rule{margin:.65em 0}
 .nc-content h2{margin-top:.32em}
 .nc-content{margin-top:10vh}
 .nh-clock .nc-close{top:8px;inset-inline-end:8px}
}
@media(prefers-reduced-motion:no-preference){
 .nh-clock[open] .nc-content{animation:nh-clock-in .42s ease-out both}
 @keyframes nh-clock-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
}`;

function starField() {
 // Fixed coordinates keep the sky still when a prayer changes or the tablet turns.
 let seed=147;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 return Array.from({length:220},(_,i)=>{
  const x=(random()*100).toFixed(2), y=(random()*94).toFixed(2);
  return i%13===0
   ? `<svg x="${x}%" y="${y}%" width="10" height="10" viewBox="0 0 10 10"><path d="M5 0 6 4 10 5 6 6 5 10 4 6 0 5 4 4Z" opacity=".8"/></svg>`
   : `<circle cx="${x}%" cy="${y}%" r="${(.4+random()*.95).toFixed(2)}" opacity="${(.22+random()*.62).toFixed(2)}"/>`;
 }).join('');
}

function skyline() {
 const minaret=`<path d="M-12 0V-116l-5-8h8v-45l-4-8h6v-32l7-21 7 21v32h6l-4 8v45h8l-5 8V0Z"/>
  <path class="nc-line" d="M0-245v15M-13-177h26m-29 53h32m-16-44v22"/>`;
 const dome=`<path d="M-64 0v-46h9q-10-37 25-53Q-5-112 0-127q5 15 30 28 35 16 25 53h9V0Z"/>
  <path class="nc-line" d="M-55-46H55M0-144v17M-32-46Q-39-85 0-127Q39-85 32-46"/>`;
 const wing=`<g transform="translate(95 326) scale(.86)">${minaret}</g>
  <g transform="translate(338 326) scale(.58)">${minaret}</g>
  <g transform="translate(226 326) scale(1.13)">${dome}</g>
  <g transform="translate(130 332) scale(.56)">${dome}</g>
  <g transform="translate(408 332) scale(.64)">${dome}</g>`;
 return `<svg class="nc-city" viewBox="0 0 1600 350" preserveAspectRatio="none" fill="currentColor" aria-hidden="true">
  <path opacity=".3" d="M0 146 99 191 194 176 360 251 534 213 802 280 954 223 1220 238 1447 155 1600 212V350H0Z"/>
  <g opacity=".62">${wing}<g transform="translate(1600) scale(-1 1)">${wing}</g></g>
  <g class="nc-madinah" transform="translate(800 370) scale(1.12)">${dome}</g>
  <g class="nc-makkah"><path d="M721 350V267l81-19 78 21v81Z"/><path class="nc-line" d="m721 267 81 20 78-18m-159 16 81 20 78-18m-78 0v88"/></g>
  <path d="M0 233Q218 287 360 283T800 326Q1008 280 1280 290T1600 241V350H0Z"/>
 </svg>`;
}

function clockFace(){
 const arch='M24 804V344C24 154 256 146 400 14C544 146 776 154 776 344V804';
 return `<style>${CLOCK_STYLE}</style>
  <div class="nc-pattern" aria-hidden="true"></div>
  <svg class="nc-stars" aria-hidden="true" fill="currentColor">${starField()}</svg>
  <svg class="nc-frame" viewBox="0 0 800 800" preserveAspectRatio="none" fill="none" stroke="currentColor" aria-hidden="true">
   <path opacity=".74" stroke-width="1.25" d="${arch}"/>
   <path opacity=".34" transform="translate(10 15) scale(.975 1)" d="${arch}"/>
   <path opacity=".35" stroke-dasharray="1 6" transform="translate(-8 -11) scale(1.02 1)" d="${arch}"/>
   <path fill="currentColor" stroke="none" d="M400-4 408 12 400 28 392 12Z"/>
  </svg>
  ${skyline()}
  <div class="nc-content">
   <svg class="nc-moon" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true"><path d="M37 5a26 26 0 1 0 22 35A23 23 0 0 1 37 5Z"/><path d="m47 10 2.7 8.3L58 21l-8.3 2.7L47 32l-2.7-8.3L36 21l8.3-2.7Z"/></svg>
   <div class="nc-theme" dir="ltr"></div>
   <h2 id="nc-prayer"></h2>
   <div role="timer" dir="ltr" aria-live="off"></div>
   <svg class="nc-rule" aria-hidden="true" viewBox="0 0 240 18" fill="none" stroke="currentColor">
    <path d="M0 9H104M136 9H240M112 9l8-8 8 8-8 8Z" opacity=".8"/>
    <path fill="currentColor" d="M117 9l3-3 3 3-3 3ZM104 9l2-2 2 2-2 2ZM132 9l2-2 2 2-2 2Z"/>
   </svg>
   <div class="nc-caption"><span></span><b aria-hidden="true"></b><time dir="ltr"></time></div>
  </div>
  <button type="button" class="nc-close" autofocus><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`;
}

const IDLE_MINUTES=[1,2,5,10,15,30];

export class PrayerClock {
 constructor(host, storageKey, refresh) {
  this.host=host;
  this.key=storageKey;
  this.delay=5;
  this.enabled=false;
  try {
   const saved=JSON.parse(localStorage.getItem(this.key));
   this.enabled=saved?.enabled===true;
   if(IDLE_MINUTES.includes(saved?.minutes)) this.delay=saved.minutes;
  } catch { /* A private browser may allow preferences only for this visit. */ }
  this.lastInput=performance.now();
  this.listeners=new AbortController();
  const options={signal:this.listeners.signal,capture:true,passive:true};
  const activity=()=>{this.lastInput=performance.now();};
  for(const type of ['pointerdown','pointermove','wheel','input','keydown','touchmove']){
   window.addEventListener(type,activity,options);
  }
  document.addEventListener('visibilitychange',()=>{
   activity();
   if(document.hidden)this.hide();
   else refresh();
  },options);
 }

 save(enabled,minutes=this.delay) {
  if(!IDLE_MINUTES.includes(minutes))return;
  this.enabled=enabled;
  this.delay=minutes;
  this.lastInput=performance.now();
  try { localStorage.setItem(this.key,JSON.stringify({enabled,minutes})); } catch {}
 }

 settings() {
  const panel=this.host;
  const title='Schermbeveiliging';
  const subtitle='Toon de aftelklok na een periode zonder bediening op dit scherm.';
  return `<section class="clock-options">
   ${panel.toggle(title,subtitle,'clock_idle',this.enabled)}
   <div data-clock-delay ${this.enabled?'':'hidden'}>
    ${panel.select('clock_delay','Wachttijd in minuten',IDLE_MINUTES.map(value=>({id:String(value),name:String(value)})),String(this.delay),null)}
   </div>
   ${panel.enabled(17)?panel.wallSleepControl():''}
   <p class="muted">De laatste 60 seconden vóór elk gebed verschijnt de klok altijd. Tik om terug te gaan.</p>
   ${panel.button('Aftelklok bekijken','clock_preview','','small')}
  </section>`;
 }

 createDialog(){
  const dialog=document.createElement('dialog');
  dialog.className='nh-clock';
  dialog.setAttribute('aria-labelledby','nc-prayer');
  dialog.innerHTML=clockFace();
  dialog.addEventListener('click',event=>{event.stopPropagation();this.dismiss();});
  dialog.addEventListener('cancel',event=>{event.preventDefault();this.dismiss();});
  dialog.addEventListener('keydown',event=>{
   event.stopPropagation();
   if(event.key==='Escape'){event.preventDefault();this.dismiss();}
  });
  this.host.shadowRoot.append(dialog);
  this.dialog=dialog;
  this.timer=dialog.querySelector('[role=timer]');
 }

 dismiss(){
  // Closing the screensaver earlier must never suppress the final minute.
  if(this.mode==='minute')this.dismissed=this.eventKey;
  this.hide();
 }

 show(){
  // showModal blurs the active field. Its change event would save half-typed
  // settings. Let the next genuine edit or blur commit it instead.
  const dialog=this.dialog;
  let field=this.host.shadowRoot.activeElement;
  while(field?.shadowRoot?.activeElement)field=field.shadowRoot.activeElement;
  if(!field?.matches('input,textarea')){dialog.showModal();return;}
  let pending=false;
  const defer=e=>{e.stopImmediatePropagation();pending=true;};
  field.addEventListener('change',defer,true);
  try{dialog.showModal();}
  finally{field.removeEventListener('change',defer,true);}
  if(pending)this.pendingField=field;
 }

 hide(){
  if(!this.dialog?.open)return;
  this.dialog.close();
  const field=this.pendingField;
  this.pendingField=null;
  if(field?.isConnected && field.matches(':focus')){
   const done=new AbortController();
   field.addEventListener('change',()=>done.abort(),{signal:done.signal});
   field.addEventListener('blur',()=>{
    done.abort();
    if(this.dialog?.open)this.pendingField=field;
    else field.dispatchEvent(new Event('change',{bubbles:true}));
   },{signal:done.signal});
  }
  this.mode=null;
  this.lastInput=performance.now();
 }

 destroy(){
  this.listeners.abort();
  this.hide();
  this.dialog?.remove();
 }

 update(event,now,describe,preview=false) {
  const end=Date.parse(event?.start);
  const remaining=Math.ceil((end-now)/1000);
  if(!Number.isFinite(remaining)||remaining<=0||document.hidden||!this.host.isConnected){
   this.hide();
   return false;
  }
  const key=event.name+'@'+end;
  if(this.eventKey!==key){
   if(this.mode==='minute'||this.mode==='preview')this.hide();
   this.eventKey=key;
  }
  const minute=remaining<=60;
  const idle=this.enabled && performance.now()-this.lastInput>=this.delay*60000;
  if(minute && this.dismissed===key && !preview&&!this.dialog?.open)return false;
  if(this.mode==='minute'&&!minute)this.hide();
  if(this.dialog?.open&&(!this.host.getClientRects().length||getComputedStyle(this.host).visibility==='hidden')){
   this.hide();
   return false;
  }
  if(!this.dialog?.open){
   // The public demonstration uses invented times and must not interrupt a visitor.
   if(!preview&&!idle&&(!minute||this.host.demo))return false;
   if(!this.host.getClientRects().length||getComputedStyle(this.host).visibility==='hidden')return false;
   if(!minute&&!preview&&this.host.shadowRoot.querySelector('dialog[open],noorhub-feedback'))return false;
   if(!this.dialog)this.createDialog();
   this.mode=preview?'preview':'idle';
  }
  if(minute)this.mode='minute';
  const dialog=this.dialog;
  const info=describe();
  const setText=(selector,text)=>{
   const node=dialog.querySelector(selector);
   if(node.textContent!==text)node.textContent=text;
  };
  setText('#nc-prayer',info.name);
  setText('.nc-theme',info.theme);
  setText('.nc-caption span',info.adhan);
  setText('.nc-caption time',info.time);
  dialog.querySelector('.nc-close').setAttribute('aria-label',info.close);
  dialog.dataset.style=info.style;
  dialog.toggleAttribute('data-minute',minute);
  const parts=[Math.floor(remaining/60)%60,remaining%60];
  if(remaining>=3600)parts.unshift(Math.floor(remaining/3600));
  this.timer.toggleAttribute('data-long',parts.length===3);
  const digits=parts.map(v=>String(v).padStart(2,'0')).join(':');
  if(this.timer.textContent!==digits)this.timer.textContent=digits;
  if(!dialog.open)this.show();
  return true;
 }
}
