import {compass,picture,instrument} from './qibla-art.js';
import {words} from './qibla-text.js';
import {styles} from './qibla-style.js';
import {difference,listen,qiblaFor} from './qibla-heading.js';

const designs=['rose','strip','arch','rug','arrow'];
const mobile=()=>/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||
 navigator.userAgentData?.mobile||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const preference=panel=>designs.includes(panel.data?.settings?.qibla_design)?panel.data.settings.qibla_design:'rug';

export function qiblaButton(panel){
 if(!mobile()||panel.page==='wizard')return '';
 const title=words(panel.locale).title;
 return `<button type="button" class="qibla-open" data-action="qibla" data-i18n-skip
 aria-haspopup="dialog" aria-expanded="false" aria-label="${title}" title="${title}">${compass}</button>`;
}

export function openQibla(panel){
 if(panel.qibla||!qiblaButton(panel))return;
 const {page,locale,member}=panel,t=words(locale),points=t.points.split(' ');
 const dialog=document.createElement('dialog');
 dialog.className='nh-qibla';
 dialog.dir=['ar','ur'].includes(locale)?'rtl':'ltr';
 dialog.setAttribute('data-i18n-skip','');
 dialog.setAttribute('aria-labelledby','q-title');
 dialog.innerHTML=`<style>${styles}</style>
  <div class="q-head"><strong id="q-title">${t.title}</strong>
   <button type="button" class="q-x" aria-label="${t.close}">×</button></div>
  <button type="button" class="q-picker" aria-expanded="false" aria-controls="q-designs">${t.design} <b></b></button>
  <div class="q-save" role="status"></div>
  <div class="q-choices" id="q-designs" hidden></div>
  <div class="q-main">
   <div class="q-preview">${t.preview}</div>
   <div class="q-picture" aria-hidden="true" dir="ltr"></div>
   <div class="q-instruction" role="status"></div>
   <div class="q-result" hidden><bdi></bdi>${t.north}</div>
   <div class="q-help"></div>
   <button type="button" class="q-primary">${t.start}</button>
   <details hidden><summary>${t.manual}</summary>
    <form autocomplete="off">
     <label>${t.lat}<input name="lat" dir="ltr" placeholder="−90 … 90" required></label>
     <label>${t.lon}<input name="lon" dir="ltr" placeholder="−180 … 180" required></label>
     <div role="alert"></div><button type="submit">${t.use}</button>
    </form>
   </details>
  </div>`;
 const $=selector=>dialog.querySelector(selector);
 const chooser=$('.q-choices'),picker=$('.q-picker'),save=$('.q-save'),art=$('.q-picture');
 const primary=$('.q-primary'),help=$('.q-help'),label=$('.q-instruction'),details=$('details');
 const number=new Intl.NumberFormat(locale,{maximumFractionDigits:0});
 const degrees=new Intl.NumberFormat(locale,{maximumFractionDigits:1});
 let design,rotate,feedbackTimer,saving=false,closed=false,stop,attempt=0,target=null,reading=null,issue='',instruction='';
 const trigger=()=>panel.shadowRoot.querySelector('.qibla-open');
 const current=()=>!closed&&panel.member===member&&panel.page===page&&panel.locale===locale&&panel.isConnected;
 function close(){
  if(closed)return;
  closed=true;
  clearTimeout(feedbackTimer);
  stop?.();
  document.removeEventListener('visibilitychange',hide);
  window.removeEventListener('pagehide',close);
  if(dialog.open)dialog.close();
  dialog.remove();
  panel.qibla=null;
  trigger()?.setAttribute('aria-expanded','false');
 }
 function hide(){if(document.hidden)close();}
 function sync(){
  if(!current()||!trigger()){close();return;}
  trigger().setAttribute('aria-expanded','true');
  dialog.toggleAttribute('data-night',panel.style.getPropertyValue('--nh-scheme').trim()==='dark');
  if(!saving&&design!==preference(panel))draw(preference(panel));
 }
 function draw(next){
  design=dialog.dataset.design=next;
  $('.q-picker b').textContent=t[next];
  art.innerHTML=picture(next,points);
  rotate=instrument(art);
  for(const button of chooser.children)button.setAttribute('aria-pressed',String(button.dataset.choice===design));
  render();
 }
 function choose(open){
  if(open&&!chooser.childElementCount){
   chooser.innerHTML=designs.map(id=>`<button type="button" data-choice="${id}" aria-pressed="${id===design}">
    <span class="q-thumb" aria-hidden="true" dir="ltr">${picture(id,points)}</span>${t[id]}</button>`).join('');
   for(const thumb of chooser.querySelectorAll('.q-thumb'))instrument(thumb)(22,106);
  }
  save.textContent='';
  picker.setAttribute('aria-expanded',String(open));
  chooser.hidden=!open;
  $('.q-main').hidden=open;
  dialog.scrollTop=0;
  if(!open)picker.focus();
 }
 chooser.addEventListener('click',async event=>{
  const id=event.target.closest('button')?.dataset.choice;
  if(!designs.includes(id)||saving||!current())return;
  choose(false);
  if(id===design)return;
  saving=picker.disabled=true;
  draw(id);
  const ok=await panel.change('configure',{qibla_design:id},false);
  saving=picker.disabled=false;
  if(!current()){close();return;}
  sync();
  clearTimeout(feedbackTimer);
  const saved=ok&&design===id;
  save.textContent=saved?t.saved:t.error;
  if(saved)feedbackTimer=setTimeout(()=>{save.textContent='';},2800);
  picker.focus();
 });
 function indicate(text,aligned=false){
  if(instruction===text)return;
  instruction=text;
  label.hidden=!text;
  label.toggleAttribute('data-ok',aligned);
  label.innerHTML=text;
 }
 function motion(){
  const turn=difference(target.bearing,reading.heading),aligned=Math.abs(turn)<=4;
  rotate(turn,reading.heading);
  indicate(aligned?t.aligned:t[turn<0?'left':'right'].replace('{n}°',`<bdi>${number.format(Math.abs(turn))}°</bdi>`),aligned);
 }
 function render(){
  const preview=!attempt;
  const live=target&&Number.isFinite(reading?.heading);
  $('.q-preview').hidden=!preview;
  art.hidden=!preview&&!live;
  primary.hidden=!preview&&!issue&&(!target||!reading?.unavailable);
  primary.textContent=preview?t.start:t.retry;
  details.hidden=!issue;
  $('.q-result').hidden=!target;
  if(target){
   $('.q-result bdi').textContent=`${degrees.format(Math.round(target.bearing*10)%3600/10)}° · ${number.format(target.km)} ${t.km}`;
  }
  if(preview){
   rotate(22,106);
   indicate('');
   help.textContent=t.intro;
  }else if(live){
   motion();
   help.textContent=t.flat+' '+t.approx;
  }else{
   indicate(issue||(!target?t.loading:reading?.unavailable?t.noSensor:reading?.flat===false?t.flat:t.loading));
   help.textContent=issue||reading?.unavailable||reading?.flat===false?'':t.flat;
  }
 }
 function begin(manual=null){
  stop?.();
  const id=++attempt;
  const valid=()=>current()&&id===attempt;
  target=manual;reading=null;issue='';
  details.open=false;
  save.textContent='';
  render();
  const fail=reason=>{
   if(!valid())return;
   stop?.();
   issue=reason;
   render();
  };
  if(!manual&&!window.isSecureContext){fail(t.secure);return;}
  stop=listen(value=>{
   if(!valid())return;
   const moving=target&&Number.isFinite(value.heading)&&Number.isFinite(reading?.heading);
   reading=value;
   if(moving)motion();else render();
  },()=>{
   if(manual||!valid())return;
   try{
    navigator.geolocation.getCurrentPosition(({coords})=>{
     if(!valid())return;
     target=qiblaFor(coords.latitude,coords.longitude,coords.accuracy);
     if(!target){fail(t.uncertain);return;}
     render();
    },()=>fail(t.noGPS),{timeout:12000,maximumAge:60000,enableHighAccuracy:true});
   }catch{fail(t.noGPS);}
  });
 }
 $('form').addEventListener('submit',event=>{
  event.preventDefault();
  const value=name=>{
   const s=event.target.elements[name].value.trim().replace(',','.').replace('−','-');
   return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)?Number(s):NaN;
  };
  const lat=value('lat'),lon=value('lon'),point=qiblaFor(lat,lon);
  if(!point){
   $('[role=alert]').textContent=Math.abs(lat)<=90&&Math.abs(lon)<=180?t.uncertain:t.invalid;
   return;
  }
  event.target.reset();
  $('[role=alert]').textContent='';
  begin(point);
 });
 for(const type of ['click','input','change','submit'])dialog.addEventListener(type,e=>e.stopPropagation());
 primary.onclick=()=>begin();
 picker.onclick=()=>choose(chooser.hidden);
 $('.q-x').onclick=close;
 dialog.addEventListener('close',close);
 dialog.addEventListener('cancel',e=>{
  if(!chooser.hidden){e.preventDefault();choose(false);}
 });
 document.addEventListener('visibilitychange',hide);
 window.addEventListener('pagehide',close);
 panel.qibla={close,sync};
 panel.shadowRoot.append(dialog);
 sync();
 if(!closed)dialog.showModal();
}
