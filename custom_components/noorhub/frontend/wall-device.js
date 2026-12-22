// Standalone wall entry. No Home Assistant client, user selection or profile storage.
import './wall.js';

const root=document.querySelector('main');
const language=navigator.language?.split('-')[0]||'nl';
const nl=language==='nl', t=(a,b)=>nl?a:b;
document.documentElement.lang=nl?'nl':'en';
let display,form,busy=false,retry;

async function request(data){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch(location.pathname,{
   method:'POST',cache:'no-store',credentials:'same-origin',redirect:'error',signal:controller.signal,
   headers:{'Content-Type':'application/json','X-NoorHub-Wall':'1'},body:JSON.stringify(data)
  });
  const result=await response.json();
  if(!response.ok){
   if(response.status===403&&display)showPairing(result.error);
   throw Object.assign(new Error(t('Wanddisplay niet beschikbaar','Wall display unavailable')),{reason:result.error});
  }
  return result;
 }finally{clearTimeout(timer)}
}

function showPairing(reason){
 clearTimeout(retry);
 if(display){const previous=display;display=null;previous.remove();}
 if(form?.isConnected)return;
 root.innerHTML=`<style>
  *{box-sizing:border-box}
  .pair{display:grid;place-items:center;padding:1.2rem;min-height:100vh;min-height:100dvh;background:radial-gradient(ellipse at 70% 0,#235749,transparent 70%)}
  .pair form{width:min(100%,27rem);padding:clamp(1.3rem,5vw,2.4rem);background:#173932;border:1px solid #ffffff30;border-radius:26px;box-shadow:0 12px 48px #071e1c66}
  .pair h1{font:500 clamp(1.9rem,6vw,2.5rem) Georgia,serif;margin:.5rem 0 1rem}
  .pair strong{color:#f1d49a;letter-spacing:.1em}
  .pair p{color:#deede7}.pair label{display:block;font-weight:600}
  .pair input,.pair button{width:100%;padding:.9rem;border-radius:14px;font:inherit;border:0;margin-top:.65rem}
  .pair input{font:600 1.5rem monospace;text-align:center;letter-spacing:.15em;color:#173932}
  .pair button{background:#f1d49a;color:#173932;font-weight:700;cursor:pointer}
  .pair button:disabled{opacity:.55}.pair output{display:block;margin-top:.75rem}
 </style><div class="pair"><form autocomplete="off"><strong>NoorHub</strong>
 <h1>${t('Wandtablet koppelen','Pair wall tablet')}</h1>
 <p>${t('Laat de eigenaar in NoorHub bij Wanddisplay op ‘Wandtablet koppelen’ tikken en een code maken.','Ask the owner to open Wall display in NoorHub, choose Pair wall tablet and create a code.')}</p>
 <label>${t('Eenmalige koppelcode','One-time pairing code')}
 <input name="pair" inputmode="numeric" pattern="[0-9]{8}" required maxlength="8" placeholder="00000000" autocomplete="off"></label>
 <button>${t('Wanddisplay openen','Open wall display')}</button>
 <output role="status"></output></form></div>`;
 form=root.querySelector('form');
 const field=form.elements.pair,button=form.querySelector('button'),status=form.querySelector('output');
 if(reason==='origin')status.textContent=t('Gebruik HTTPS of open dit adres binnen het thuisnetwerk.','Use HTTPS or open this address on the home network.');
 field.oninput=()=>{field.value=field.value.replace(/[^0-9]/g,'').slice(0,8)};
 field.onpaste=e=>{const code=e.clipboardData?.getData('text')?.replace(/\s/g,'');if(/^\d{8}$/.test(code)){e.preventDefault();field.value=code;}};
 form.onsubmit=async e=>{
  e.preventDefault();
  if(button.disabled)return;
  button.disabled=true;status.textContent='';
  try{
   await request({code:field.value});
   field.value='';
   await open();
   if(form.isConnected)status.textContent=t('Sta cookies toe in deze browser om de tablet te onthouden.','Allow cookies to remember this tablet.');
  }catch(error){
   status.textContent=error.reason==='pair'?t('Code onjuist of verlopen. Vraag zo nodig een nieuwe code.','Incorrect or expired code. Ask for a new code.'):error.message;
   field.select();
  }finally{button.disabled=false}
 };
}

async function open(){
 if(busy||display)return;
 clearTimeout(retry);busy=true;
 try{
  const first=await request({type:'noorhub/wall',layout_version:1});
  let initial=first;
  display=document.createElement('noorhub-wall');
  display.hass={wallDevice:true,language,connected:true,callWS:async data=>{
   if(initial&&data.type==='noorhub/wall'){const value=initial;initial=null;return value;}
   return request(data);
  }};
  root.replaceChildren(display);
 }catch(error){
  if(error.reason==='pair'||error.reason==='origin')showPairing(error.reason);
  else{
   root.textContent=t('Wachten op NoorHub…','Waiting for NoorHub…');
   retry=setTimeout(open,8000);
  }
 }finally{busy=false}
}
window.addEventListener('online',()=>{if(!form?.isConnected)open()});
open();
