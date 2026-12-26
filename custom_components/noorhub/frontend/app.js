// Standalone shell for the existing versioned dashboard. The LAN is always tried first.
import {releaseMedia} from './mobile-media.js';
const $=id=>document.getElementById(id);
const nl=navigator.language.startsWith('nl'), t=(a,b)=>nl?a:b;
document.documentElement.lang=nl?'nl':'en';
const local=new URL('/api/noorhub/app/socket',location.href);
local.protocol=location.protocol==='https:'?'wss:':'ws:';
const encoder=new TextEncoder(),decoder=new TextDecoder();
function encode(bytes){
  let s='';
  for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return btoa(s);
}
function decode(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
function store(data){
  return new Promise((ok,fail)=>{
    const req=indexedDB.open('noorhub-connect',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('device');
    req.onerror=()=>fail(req.error);
    req.onsuccess=()=>{
      const db=req.result,tx=db.transaction('device',data===undefined?'readonly':'readwrite');
      const bucket=tx.objectStore('device');
      const op=data===undefined?bucket.get(1):data?bucket.put(data,1):bucket.delete(1);
      tx.oncomplete=()=>{db.close();ok(op.result);};
      tx.onabort=()=>{db.close();fail(tx.error);};
    };
  });
}
let device,active,hub,retry,connecting=false,backoff=1000,installPrompt;
const retryText=t('Opnieuw proberen','Try again');
function show(text,action,handler){
  $('intro').hidden=false;
  $('status').textContent=text;
  $('code').textContent='';
  $('go').hidden=!handler;
  $('go').textContent=action||'';
  $('go').onclick=handler||null;
}
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();installPrompt=event;
  $('install').textContent=t('Op beginscherm zetten','Install NoorHub');
  $('install').hidden=false;
  $('install').onclick=async()=>{await installPrompt.prompt();$('install').hidden=true;};
});
async function cacheHome(command='prepare'){
  const reg=await navigator.serviceWorker.ready;
  return new Promise(ok=>{
    const port=new MessageChannel();
    const timer=setTimeout(()=>{port.port1.close();ok(false);},90000);
    port.port1.onmessage=e=>{clearTimeout(timer);ok(e.data);port.port1.close();};
    reg.active.postMessage(command,[port.port2]);
  });
}
// The new release is already cached, so a busy phone can keep its current
// document. Only reload on the start screen, without media or an open task.
let updating,waiting=false,reloadTimer,lastInput=-Infinity;
for(const name of ['pointerdown','keydown','input','wheel','touchstart']){
  window.addEventListener(name,()=>{lastInput=performance.now();},{capture:true,passive:true});
}
function inUse(root){
  if(!root)return false;
  if(root.querySelector('dialog[open], [aria-modal="true"], input:focus, textarea:focus, [contenteditable]:focus'))return true;
  for(const media of root.querySelectorAll('audio,video'))if(!media.paused&&!media.ended)return true;
  for(const el of root.querySelectorAll('*'))if(el.shadowRoot&&inUse(el.shadowRoot))return true;
  return false;
}
function applyUpdate(){
  clearTimeout(reloadTimer);
  if(!waiting||document.hidden||!active||active.remote||!device)return;
  const panel=hub?.main?.firstElementChild;
  if(performance.now()-lastInput<5000||hub&&(hub.current!=='home'||!panel?.data||
    panel.page!=='home'||panel.busy||panel.idleWall||panel.adhanPause?.active||
    panel.activePlayback?.()||navigator.mediaSession?.playbackState==='playing'||inUse(panel.shadowRoot))){
    reloadTimer=setTimeout(applyUpdate,5000);
    return;
  }
  waiting=false;
  location.reload();
}
function checkHome(){
  if(!active||active.remote||updating)return;
  // No background network poll. HA restarts, local reconnection and returning
  // to the foreground are the opportunities to pick up a new installation.
  updating=cacheHome('check').then(result=>{
    if(!result||!device)return;
    waiting=!!result.reload;
    applyUpdate();
  }).catch(()=>{}).finally(()=>{updating=null;});
}
function pair(){
  show(t('Houd de beheerder bij de hand.','Have your administrator ready.'));
  const ws=new WebSocket(local);
  let paired=false;
  ws.onopen=()=>ws.send('pair');
  ws.onmessage=async e=>{
    const result=JSON.parse(e.data);
    if(result.code){
      show(t('Laat de beheerder deze code binnen twee minuten bij jouw profiel invoeren.','Ask your administrator to enter this code for your profile within two minutes.'));
      $('code').textContent=result.code.slice(0,4)+' '+result.code.slice(4);
      return;
    }
    paired=true;
    try{
      const key=await crypto.subtle.importKey('raw',decode(result.secret),'AES-GCM',false,['encrypt','decrypt']);
      device={id:result.device,member:result.profile,key,relay:result.relay};
      await store(device);
      $('hint').textContent='';
      show(t('Gekoppeld apparaat · ','Paired device · ')+device.id.slice(-6),t('Open NoorHub','Open NoorHub'),connect);
    }catch{show(t('Opslaan mislukt. Controleer privébrowsen.','Storage unavailable. Check private browsing.'),retryText,pair);}
  };
  ws.onclose=()=>{if(!paired)show(t('Koppelen lukt alleen thuis. Vraag een nieuwe code aan.','Pair at home. Request a new code.'),retryText,pair);};
}
async function enroll(){
  show(t('NoorHub voorbereiden…','Preparing NoorHub…'));
  const ready=await cacheHome().catch(()=>false);
  if(!ready){show(t('Open thuis op wifi en controleer vrije opslagruimte.','Open on home Wi-Fi and check free space.'),retryText,enroll);return;}
  show(t('Voeg NoorHub toe aan je beginscherm en open het icoon om te koppelen.','Add NoorHub to your home screen and open the icon to pair.'),t('Koppel dit apparaat','Pair this device'),pair);
  if(!matchMedia('(display-mode: standalone)').matches&&!navigator.standalone)
    $('hint').textContent=t('iPhone · Deel → Zet op beginscherm. Android · ⋮ → Installeren.','iPhone · Share → Add to Home Screen. Android · ⋮ → Install.');
}
function dial(remote){
  return new Promise((resolve,reject)=>{
    const ws=new WebSocket(remote?device.relay:local);
    let challenge,seq=0,rx=0,serial=Promise.resolve(),receive=Promise.resolve(),counter=0,started=false;
    const pending=new Map(),events=new Map(),listeners=new Set();
    const timer=setTimeout(()=>ws.close(),remote?15000:4500);
    const aad=(direction,count)=>encoder.encode(challenge+':'+direction+':'+count);
    function transmit(message){
      serial=serial.then(async()=>{
        const iv=crypto.getRandomValues(new Uint8Array(12));
        const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad('phone',seq++)},device.key,encoder.encode(JSON.stringify(message)));
        const frame=new Uint8Array(12+cipher.byteLength);
        frame.set(iv);frame.set(new Uint8Array(cipher),12);
        ws.send(device.id+':'+encode(frame));
      }).catch(()=>ws.close());
    }
    function callWS(message,listener){
      if(ws.readyState!==1||!started)return Promise.reject(Error('Offline'));
      const id=++counter;
      if(listener)events.set(id,listener);
      return new Promise((ok,fail)=>{
        const timeout=setTimeout(()=>{pending.delete(id);events.delete(id);fail(Error('Timeout'));},40000);
        pending.set(id,{ok,fail,timeout});transmit({...message,id});
      });
    }
    const connection={
      connected:true,
      async subscribeMessage(fn,msg){
        const id=counter+1;
        await callWS(msg,fn);
        return ()=>{events.delete(id);if(ws.readyState===1)callWS({type:'unsubscribe',subscription:id}).catch(()=>{});};
      },
      async subscribeEvents(fn,name){
        if(name==='noorhub_family_changed')listeners.add(fn);
        return ()=>listeners.delete(fn);
      }
    };
    const hass={standalone:true,noorhubRemote:remote,connected:true,connection,states:{},callWS,
      language:navigator.language.split('-')[0],dockedSidebar:'always_hidden'};
    const link={ws,hass,remote};
    ws.onopen=()=>{if(!remote)ws.send('open');};
    ws.onmessage=event=>{
      receive=receive.then(async()=>{
        if(event.data==='-'){ws.close(4003);return;}
        if(event.data==='!'){ws.close();return;}
        if(!challenge){
          if(!/^[a-f0-9]{48}$/.test(event.data))throw Error();
          challenge=event.data;transmit({hello:1});return;
        }
        const packet=decode(event.data);
        const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:packet.slice(0,12),additionalData:aad('home',rx++)},device.key,packet.slice(12));
        const msg=JSON.parse(decoder.decode(plain));
        if(!started){
          if(msg.type!=='ready'||msg.profile!==device.member||msg.remote!==remote)throw Error();
          started=true;clearTimeout(timer);
          hass.user={id:device.id,is_admin:msg.manager,is_owner:false,name:'NoorHub'};
          resolve(link);return;
        }
        if(msg.type==='states'){
          hass.states={...(msg.replace?{}:hass.states),...msg.states};
          if(hub&&active===link&&!msg.replace)hub.hass={...hass};
          return;
        }
        if(msg.type==='change'){for(const fn of listeners)fn();return;}
        if(msg.type==='event'){events.get(msg.id)?.(msg.event);return;}
        const cb=pending.get(msg.id);if(!cb)return;
        pending.delete(msg.id);clearTimeout(cb.timeout);
        if(msg.success)cb.ok(msg.result);
        else{events.delete(msg.id);cb.fail(msg.error||Error());}
      }).catch(()=>ws.close());
    };
    ws.onclose=event=>{
      clearTimeout(timer);
      for(const cb of pending.values()){clearTimeout(cb.timeout);cb.fail(Error('Offline'));}
      events.clear();listeners.clear();connection.connected=false;hass.connected=false;
      if(!started){reject(event.code);return;}
      if(active!==link)return;
      active=null;
      if(event.code===4003){void revoked();return;}
      // A card with incomplete state during a restart must not prevent reconnection.
      offline();
      if(hub){
        $('mount').hidden=true;
        const panel=hub.main?.firstElementChild;
        panel?.wakeWall?.();
        hub.hass={...hass};
      }
    };
  });
}
async function revoked(){
  clearTimeout(retry);clearTimeout(reloadTimer);waiting=false;
  active=null;
  // Revocation is final. A routine network handoff must never stop the player.
  const panel=hub?.main?.firstElementChild;
  panel?.cards?.get(3)?.stopLocal?.();
  panel?.radio?.cancel?.();
  panel?.livePlayer?.close?.(false);
  releaseMedia();$('mount').replaceChildren();hub=null;
  $('banner').hidden=true;await store(null);device=null;
  show(t('De koppeling is verlopen of ingetrokken.','Pairing expired or revoked.'),t('Opnieuw koppelen','Pair again'),enroll);
}
function offline(){
  if(!hub)show(t('Thuis niet bereikbaar. Controleer de verbinding.','Home offline. Check your connection.'),retryText,connect);
  else{
    $('banner').hidden=false;
    $('banner').textContent=t('Verbinding verbroken · Opnieuw proberen','Disconnected · Retry');
    $('banner').onclick=connect;
  }
  clearTimeout(retry);
  if(!document.hidden){retry=setTimeout(connect,backoff);backoff=Math.min(backoff*2,120000);}
}
async function connect(){
  if(connecting||!device)return;
  if(active&&!active.remote){checkHome();return;}
  connecting=true;clearTimeout(retry);
  try{
    let next;
    try{next=await dial(false);}
    catch(code){
      if(code===4003){await revoked();return;}
      if(active||!device?.relay||document.hidden)throw Error('LAN');
      try{next=await dial(true);}catch(e){if(e===4003){await revoked();return;}throw e;}
    }
    const old=active;active=next;old?.ws.close();backoff=1000;
    if(!next.remote)checkHome();
    $('intro').hidden=$('banner').hidden=true;
    $('mount').hidden=false;
    if(!hub){
      const version='connect';
      await import('./hub.js?v='+version);
      hub=document.createElement('noorhub-hub-'+version);
      hub.hass=next.hass;$('mount').append(hub);
    }else{
      const panel=hub.main?.firstElementChild;
      const changed=hub._hass?.noorhubRemote!==next.remote;
      if(next.remote&&panel){panel.wakeWall?.();if(panel.page==='wall')panel.page='home';}
      const wasConnected=hub._hass?.connected!==false;
      hub.hass=next.hass;
      if(changed&&panel?.data&&hub.current==='home')panel.render({studio:panel.cards.get(3)});
      if(wasConnected)panel?.resumeDashboard?.();
    }
  }catch(error){
    if(active&&!hub){
      const lost=active;active=null;lost.ws.close();
      console.warn('NoorHub',error.name);
      show(t('Open de app opnieuw op je thuisnetwerk.','Reopen the app on your home network.'),retryText,()=>location.reload());
    }else if(!active)offline();
  }
  finally{connecting=false;}
}
window.addEventListener('online',connect);
window.addEventListener('pageshow',e=>{if(e.persisted)connect();});
navigator.connection?.addEventListener?.('change',connect);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)connect();});
async function main(){
  if(!isSecureContext||!navigator.serviceWorker||!crypto.subtle)throw Error('HTTPS');
  await navigator.serviceWorker.register('./app-worker.js',{scope:'./',updateViaCache:'none'}).catch(async e=>{
    if(!navigator.serviceWorker.controller)throw e;
  });
  device=await store();
  if(device)await connect();else await enroll();
}
main().catch(()=>show(t('Open NoorHub via HTTPS op je thuisnetwerk.','Open NoorHub over HTTPS at home.'),retryText,()=>location.reload()));
