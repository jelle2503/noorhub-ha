// Standalone shell for the existing versioned dashboard. The LAN is always tried first.
import {releaseMedia} from './mobile-media.js';
const $=id=>document.getElementById(id);
// A laptop invitation is a one-use request. Remove its fragment before loading the dashboard.
const laptop=location.origin==='https://connect.noorhubhome.com';
let invitation=laptop&&/^#join\/([a-f0-9]{32})\/([a-f0-9]{64})\/([a-f0-9]{32})\/([a-f0-9]{64})$/.exec(location.hash);
let notification=/^#notify\/(inbox|settings|push|[1-9][0-9]?)$/.exec(location.hash)?.[1];
if(notification||laptop&&location.hash)history.replaceState(null,'',location.pathname);
navigator.serviceWorker?.addEventListener('message',e=>{
  if(e.source!==navigator.serviceWorker.controller||e.data?.type!=='noorhub-notify')return;
  const panel=hub?.main?.firstElementChild;
  if(panel?.data&&panel.openNotification)panel.openNotification(e.data.target);
  else if(panel?.openNotification)panel.pendingNotice=e.data.target;
  else if(hub){hub.pendingNotice=e.data.target;if(hub.current&&hub.current!=='home'){history.replaceState(null,'',location.pathname);hub.open();}}
  else notification=e.data.target;
});
// Opening a replacement invitation in the same tab only changes the fragment.
if(laptop)addEventListener('hashchange',()=>{
  if(!location.hash.startsWith('#join/'))return;
  if(!device)location.reload();
  else history.replaceState(null,'',location.pathname);
});
// A public launch hint only. The permission stays with the USB operator.
const workshop=location.hash==='#werkplaats' && /^nh-[0-9a-f]{32}\.lan\.noorhubhome\.com$/.test(location.hostname);
if(workshop)history.replaceState(null,'',location.pathname);
const nl=navigator.language.startsWith('nl'), t=(a,b)=>nl?a:b;
document.documentElement.lang=nl?'nl':'en';
// Match the actual navigation surface. Keep the last confirmed colour on this
// device for cold launches, including when only the offline shell is available.
const bar=document.querySelector('meta[name="theme-color"]');
const manifest=document.querySelector('link[rel="manifest"]');
const barKey='noorhub-app-bar';
function appBar(color,save=false){
  if(!/^#[a-f0-9]{6}$/i.test(color))return;
  if(bar.content!==color)bar.content=color;
  if(!save)return;
  const href='./app.webmanifest?bar='+color.slice(1);
  if(manifest.getAttribute('href')!==href)manifest.setAttribute('href',href);
  try{if(localStorage.getItem(barKey)!==color)localStorage.setItem(barKey,color);}catch{}
}
appBar(matchMedia('(prefers-color-scheme: dark)').matches?'#102e2a':'#f9f4e9');
try{appBar(localStorage.getItem(barKey),true);}catch{}
const local=new URL('/api/noorhub/app/socket',location.href);
local.protocol=location.protocol==='https:'?'wss:':'ws:';
const encoder=new TextEncoder(),decoder=new TextDecoder();
function encode(bytes){
  let s='';
  for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return btoa(s);
}
function decode(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
// One pairing per origin. A suspended window may receive an old revocation
// after another window paired again. Compare and write in the same transaction.
function store(data,expectedId){
  return new Promise((ok,fail)=>{
    const req=indexedDB.open('noorhub-connect',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('device');
    req.onerror=()=>fail(req.error);
    req.onsuccess=()=>{
      const db=req.result,tx=db.transaction('device',data===undefined?'readonly':'readwrite');
      const bucket=tx.objectStore('device');
      const current=bucket.get(1);
      let changed=false;
      if(data!==undefined)current.onsuccess=()=>{
        if(current.result?.id!==expectedId)return;
        if(data)bucket.put(data,1);
        else bucket.delete(1);
        changed=true;
      };
      tx.oncomplete=()=>{db.close();ok(data===undefined?current.result:changed);};
      tx.onabort=()=>{db.close();fail(tx.error);};
    };
  });
}
let device,active,hub,retry,connecting=false,backoff=1000,installPrompt,countdown;
const installed=()=>matchMedia('(display-mode: standalone)').matches||!!navigator.standalone;
const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const homeOnly=t('Dit apparaat werkt alleen thuis. Verbind met je thuiswifi of laat de beheerder ‘Ook buitenshuis’ aanzetten.','Home access only. Connect to your home Wi-Fi or ask the administrator to enable access away from home.');
async function setRelay(relay){
  if(!device||device.relay===relay||laptop&&relay&&device.relay===relay+'/web/'+device.home)return;
  // Only accept the two deployment URLs from an authenticated LAN message.
  if(relay!==null&&!/^wss:\/\/(?:connect\.noorhubhome\.com\/v1|noorhubhome\.com\/api\/connect)\/[a-f0-9]{64}$/.test(relay))return;
  if(laptop&&relay)relay+='/web/'+device.home;
  const record={...device,relay};
  if(await store(record,record.id)&&device?.id===record.id)device=record;
}
const retryText=t('Opnieuw proberen','Try again');
const reopen=()=>location.reload();
function pairingChanged(){
  show(t('Een ander NoorHub-venster heeft de koppeling gewijzigd.','Another NoorHub window changed the pairing.'),t('Opnieuw openen','Reopen'),reopen);
}
function show(text,action,handler){
  clearInterval(countdown);
  $('activation').hidden=true;
  $('activation-code').value='';
  $('remaining').textContent='';
  $('intro').hidden=false;
  $('status').textContent=text;
  $('code').textContent='';
  $('go').hidden=!handler;
  $('go').textContent=action||'';
  $('go').onclick=handler||null;
}
function showPairingCode(message,digits){
  if(!/^[0-9]{8}$/.test(digits))throw Error('Invalid pairing code');
  const output=$('code'),button=$('go');
  show(message,t('Code kopiëren','Copy code'),async()=>{
    if(output.textContent!==digits)return;
    try{
      await navigator.clipboard.writeText(digits);
      if(output.textContent===digits)button.textContent=t('Code gekopieerd','Code copied');
    }catch{
      if(output.textContent!==digits)return;
      const range=document.createRange(),selection=getSelection();
      range.selectNodeContents(output);
      selection.removeAllRanges();selection.addRange(range);
      button.textContent=t('Kopieer de geselecteerde code','Copy the selected code');
    }
  });
  // Only the layout separates the groups. Copying always gives eight digits.
  const last=document.createElement('span');
  last.style.marginInlineStart='.45em';
  last.textContent=digits.slice(4);
  output.replaceChildren(digits.slice(0,4),last);
}
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  if(installed()||workshop||device)return;
  installPrompt=event;
  $('install').textContent=t('Op beginscherm zetten','Install NoorHub');
  $('install').hidden=false;
  $('install').onclick=async()=>{
    $('install').hidden=true;
    try{await installPrompt.prompt();}catch{}
    installPrompt=null;
  };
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
// Use the same activity and draft checks as the Home Assistant dashboard.
// Wait for the worker to commit the whole release, including lazy modules.
let updating,waiting=false,reloadTimer,retrySync;
function applyUpdate(){
  clearTimeout(reloadTimer);
  if(!waiting||document.hidden||!active||active.remote||!device)return;
  if(!hub?.safeToRefresh()){
    reloadTimer=setTimeout(applyUpdate,2000);
    return;
  }
  waiting=false;
  hub.rememberPage();
  location.reload();
}
function checkHome(retried=false){
  if(laptop)return;
  if(!active||active.remote||updating)return;
  // No background network poll. HA restarts, local reconnection and returning
  // to the foreground are the opportunities to pick up a new installation.
  clearTimeout(retrySync);
  updating=cacheHome('check').then(result=>{
    if(!device)return;
    if(!result){
      // A restart can leave the asset server briefly unavailable. No
      // permanent poll. Retry the interrupted check once on the same LAN.
      if(!retried)retrySync=setTimeout(()=>checkHome(true),15000);
      return;
    }
    waiting=!!result.reload;
    applyUpdate();
  }).catch(()=>{}).finally(()=>{updating=null;});
}
function enterActivation(rejected=false){
  show(t('Welkom thuis. Vul de eenmalige code van je NoorHub-kaart in om dit apparaat als eerste beheerder te koppelen.',
    'Welcome home. Enter the one-time code on your NoorHub card to pair this device as the first administrator.'));
  const form=$('activation'),input=$('activation-code'),warning=form.querySelector('p');
  form.hidden=false;
  form.querySelector('label').textContent=t('Activatiecode','Activation code');
  form.querySelector('button').textContent=t('Mijn NoorHub activeren','Activate my NoorHub');
  warning.textContent=rejected?t('Controleer de kaart en de code. Wacht na vijf pogingen één minuut.','Check your card and code. Wait a minute after five attempts.'):'';
  input.oninput=()=>{
    warning.textContent='';
    if(input.selectionStart===input.value.length){
      input.value=input.value.toUpperCase().replace(/[\s-]/g,'').replace(/(.{4})(?=.)/g,'$1-');
    }
  };
  form.onsubmit=event=>{
    event.preventDefault();
    const value=input.value.toUpperCase().replace(/[\s-]/g,'');
    if(!/^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{12}$/.test(value)){
      warning.textContent=t('Neem de twaalf tekens van je kaart over.','Enter the twelve characters from your card.');
      input.focus();return;
    }
    form.onsubmit=null;
    pair(false,value);
  };
}
function pair(factory=false,activation=''){
  factory=factory===true;
  const claiming=!!activation;
  $('install').hidden=true;
  $('hint').textContent='';
  show(t('Verbinden met je NoorHub…','Connecting to your NoorHub…'));
  const ws=new WebSocket(local);
  let paired=false,provisional;
  const again=()=>pair(factory);
  ws.onopen=()=>{
    ws.send(claiming?'activate_home':factory?'pair_set':'pair');
    if(claiming){ws.send(activation);activation='';}
  };
  ws.onmessage=async e=>{
    const result=JSON.parse(e.data);
    if(result.activate_home&&!factory&&!claiming){
      paired=true;enterActivation();return;
    }
    if(factory||claiming){
      if(claiming&&result.rejected){
        paired=true;
        if(provisional)await store(null,provisional.id).catch(()=>{});
        enterActivation(true);return;
      }
      if(result.saved&&provisional){
        paired=true;device=provisional;
        $('hint').textContent='';
        if(claiming){await connect();return;}
        show(t('Tablet gekoppeld · ','Tablet paired · ')+device.id.slice(-6),t('Open NoorHub','Open NoorHub'),connect);
        return;
      }
      if(claiming?!result.activation:!result.workshop){ws.close();return;}
      if(result.code){
        show(t('Laat deze pagina open voor de Tablethulp. De code is twee minuten geldig.','Keep this page open for tablet setup. The code is valid for two minutes.'));
        $('code').style.cssText='font-size:18px;letter-spacing:0;overflow-wrap:anywhere';
        $('code').textContent='NoorHub '+location.hostname.slice(27,35).toUpperCase()+' / '+result.code;
        return;
      }
    }
    if(result.code){
      showPairingCode(t('Laat de beheerder deze code binnen twee minuten bij jouw profiel invoeren.','Ask your administrator to enter this code for your profile within two minutes.'),result.code);
      const expires=Date.now()+1000*Math.min(120,result.ttl||120);
      function tick(){
        const n=Math.max(0,Math.ceil((expires-Date.now())/1000));
        $('remaining').textContent=t('Nog ','Time left ')+Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
        if(!n){clearInterval(countdown);ws.close();}
      }
      tick();countdown=setInterval(tick,1000);
      return;
    }
    paired=!factory&&!claiming;
    try{
      const key=await crypto.subtle.importKey('raw',decode(result.secret),'AES-GCM',false,['encrypt','decrypt']);
      const record={id:result.device,member:result.profile,key,relay:result.relay};
      if((factory||claiming)&&(result.profile!=='self'||result.relay!==null))throw Error('scope');
      if(!await store(record)){paired=true;pairingChanged();ws.close();return;}
      if(factory||claiming){
        provisional=record;
        ws.send('stored');
        return;
      }
      device=record;
      $('hint').textContent='';
      show(t('Gekoppeld apparaat · ','Paired device · ')+device.id.slice(-6),t('Open NoorHub','Open NoorHub'),connect);
      $('hint').textContent=device.relay?t('Thuis en onderweg via hetzelfde icoon.','Use the same icon at home and away.'):t('Alleen thuis op je eigen wifi.','At home on your own Wi-Fi.');
    }catch{paired=true;show(t('Opslaan mislukt. Controleer privébrowsen.','Storage unavailable. Check private browsing.'),retryText,again);ws.close();}
  };
  ws.onclose=()=>{
    if(!paired&&(factory||claiming)){
      if(provisional)show(t('Controleer de koppeling door NoorHub opnieuw te openen.','Reopen NoorHub to verify pairing.'),retryText,()=>location.reload());
      else if(claiming)show(t('Open NoorHub opnieuw op je thuiswifi.','Open NoorHub again on home Wi-Fi.'),retryText,reopen);
      else show(t('Controleer de werkorder en de verbinding met de HP.','Check the setup order and connection to the hub.'),retryText,again);
      return;
    }
    if(!paired)show(t('Koppelen lukt alleen thuis. Vraag een nieuwe code aan.','Pair at home. Request a new code.'),retryText,pair);};
}
async function enroll(){
  show(t('NoorHub voorbereiden…','Preparing NoorHub…'));
  const ready=await cacheHome().catch(()=>false);
  if(!ready){
    show(t('Geen koppeling gevonden in dit venster. Open het gekoppelde NoorHub-icoon of probeer het opnieuw op je thuiswifi.',
      'No pairing found in this window. Open your paired NoorHub icon or retry on home Wi-Fi.'),retryText,workshop?enroll:reopen);
    return;
  }
  if(workshop){pair(true);return;}
  if(installed()){pair();return;}
  const heading=t('Zet NoorHub op je beginscherm','Add NoorHub to your home screen');
  const how=apple?t('Tik op Deel en kies ‘Zet op beginscherm’. Open daarna het NoorHub-icoon om verder te gaan.','Tap Share and select Add to Home Screen. Then open the NoorHub icon to continue.'):
    t('Kies in het browsermenu ‘App installeren’ of ‘Toevoegen aan startscherm’. Open daarna het NoorHub-icoon om verder te gaan.','Choose Install app or Add to Home screen from the browser menu. Then open the NoorHub icon to continue.');
  show(heading,t('Koppel dit apparaat','Pair this device'),pair);
  $('hint').textContent=how;
  // A browser tab on iOS may have different storage from the installed web app.
  if(apple){
    $('go').hidden=true;
    $('browser').textContent=t('Alleen in deze browser koppelen','Pair in this browser only');
    $('browser').hidden=false;
    $('browser').onclick=()=>{$('browser').hidden=true;pair();};
  }
}
function dial(remote){
  return new Promise((resolve,reject)=>{
    const ws=new WebSocket(remote?device.relay:laptop?'wss://nh-'+device.home+'.lan.noorhubhome.com:18443/api/noorhub/app/socket':local);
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
    const hass={standalone:true,noorhubRemote:remote,connected:true,connection,states:{},callWS,appBar,
      language:navigator.language.split('-')[0],dockedSidebar:'always_hidden'};
    const link={ws,hass,remote};
    ws.onopen=()=>{if(!remote)ws.send('open');};
    ws.onmessage=event=>{
      receive=receive.then(async()=>{
        if(event.data==='-'){ws.close(4003);return;}
        if(event.data==='!'){ws.close();return;}
        if(event.data==='~'&&remote){ws.close(4004);return;}
        if(!challenge){
          if(!/^[a-f0-9]{48}$/.test(event.data))throw Error();
          challenge=event.data;transmit({hello:1});return;
        }
        const packet=decode(event.data);
        const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:packet.slice(0,12),additionalData:aad('home',rx++)},device.key,packet.slice(12));
        const msg=JSON.parse(decoder.decode(plain));
        if(!started){
          if(msg.type!=='ready'||msg.profile!==device.member||msg.remote!==remote)throw Error();
          if(!remote&&Object.hasOwn(msg,'relay'))await setRelay(msg.relay);
          started=true;clearTimeout(timer);
          hass.noorhubFactory=msg.factory===true&&!remote;
          hass.user={id:device.id,is_admin:msg.manager,is_owner:false,name:'NoorHub'};
          resolve(link);return;
        }
        if(msg.type==='access'&&!remote&&active===link){await setRelay(msg.relay);return;}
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
      if(remote&&event.code===4004)void setRelay(null).catch(()=>{});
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
  clearTimeout(retry);clearTimeout(reloadTimer);clearTimeout(retrySync);waiting=false;
  active=null;
  // Revocation is final. A routine network handoff must never stop the player.
  const panel=hub?.main?.firstElementChild;
  panel?.cards?.get(3)?.stopLocal?.();
  panel?.radio?.cancel?.();
  panel?.livePlayer?.close?.(false);
  releaseMedia();$('mount').replaceChildren();hub=null;
  $('banner').hidden=true;
  const previous=device;
  device=null;
  if(!previous)return;
  try{
    if(!await store(null,previous.id)){pairingChanged();return;}
  }catch{
    show(t('NoorHub kon de oude koppeling niet verwijderen.','NoorHub could not clear the old pairing.'),retryText,reopen);
    return;
  }
  show(t('De koppeling is verlopen of ingetrokken.','Pairing expired or revoked.'),t('Opnieuw koppelen','Pair again'),reopen);
}
function offline(){
  const reason=device?.relay?t('NoorHub is even niet bereikbaar. Controleer of de Mini Computer thuis aan staat en internet heeft.','NoorHub is offline. Check your Mini Computer and home internet connection.'):homeOnly;
  if(!hub)show(reason,retryText,connect);
  else{
    $('banner').hidden=false;
    $('banner').textContent=reason+' · '+retryText;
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
      try{next=await dial(true);}catch(e){
        if(e===4003){await revoked();return;}
        if(e===4004)await setRelay(null);
        throw e;
      }
    }
    const old=active;active=next;old?.ws.close();backoff=1000;
    if(!next.remote)checkHome();
    $('intro').hidden=$('banner').hidden=true;
    $('mount').hidden=false;
    if(!hub){
      const version='connect';
      await import('./hub.js?v='+version);
      hub=document.createElement('noorhub-hub-'+version);
      hub.pendingNotice=notification;notification=null;
      hub.hass=next.hass;$('mount').append(hub);
    }else{
      const panel=hub.main?.firstElementChild;
      const changed=hub._hass?.noorhubRemote!==next.remote;
      if(next.remote)panel?.wakeWall?.();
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
async function startLaptop(){
  device=await store();
  $('install').hidden=true;
  if(device){invitation=null;return connect();}
  if(!invitation)return show(t('Maak op je gekoppelde apparaat in Beheer een nieuwe uitnodiging voor buitenshuis.',
   'Create an invitation in management on your paired device.'));
  const [,home,room,id,secret]=invitation;
  invitation=null;
  const relay='wss://connect.noorhubhome.com/v1/'+room+'/web/'+home;
  const key=await crypto.subtle.importKey('raw',Uint8Array.from(secret.match(/../g),p=>parseInt(p,16)),'AES-GCM',false,['encrypt','decrypt']);
  let done=false,challenge,rx=0,serial=Promise.resolve();
  const ws=new WebSocket(relay);
  const timer=setTimeout(()=>ws.close(),310000);
  show(t('Wachten op de verbinding met thuis…','Connecting to your home…'));
  ws.onmessage=e=>{
   serial=serial.then(async()=>{
    if(!challenge){
     if(!/^[a-f0-9]{48}$/.test(e.data))throw Error();
     challenge=e.data;
     const iv=crypto.getRandomValues(new Uint8Array(12));
     const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(challenge+':join:0')},key,encoder.encode('pair'));
     ws.send(id+':'+encode(new Uint8Array([...iv,...new Uint8Array(data)])));
     return;
    }
    const raw=decode(e.data);
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12),additionalData:encoder.encode(challenge+':invite:'+rx)},key,raw.slice(12));
    const msg=JSON.parse(decoder.decode(plain));
    if(rx++===0){
     if(!/^\d{8}$/.test(msg.code)||!(msg.ttl>0&&msg.ttl<=300))throw Error();
     showPairingCode(t('Voer deze code op je eigen apparaat in bij de uitnodiging.','Enter this code on your own device in the invitation.'),msg.code);
     const until=Date.now()+msg.ttl*1000;
     countdown=setInterval(()=>{const n=Math.max(0,Math.ceil((until-Date.now())/1000));
      $('remaining').textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');if(!n)ws.close();},1000);
     return;
    }
    if(rx!==2||!/^[a-f0-9]{32}$/.test(msg.device)||typeof msg.profile!=='string'||decode(msg.secret).length!==32)throw Error();
    const record={id:msg.device,member:msg.profile,relay,home,
     key:await crypto.subtle.importKey('raw',decode(msg.secret),'AES-GCM',false,['encrypt','decrypt'])};
    if(!await store(record)){done=true;pairingChanged();return;}
    device=record;done=true;
    show(t('Apparaat gekoppeld','Device paired'),t('Open NoorHub','Open NoorHub'),connect);
   }).catch(()=>ws.close());
  };
  ws.onclose=()=>{clearTimeout(timer);serial.finally(()=>{
   if(!done)show(t('Uitnodiging verlopen of thuis niet bereikbaar. Maak een nieuwe uitnodiging in Beheer.',
    'Invitation expired or your home could not be reached. Create a new invitation.'));
  });};
}
async function main(){
  if(laptop)return startLaptop();
  if(!isSecureContext||!navigator.serviceWorker||!crypto.subtle)throw Error('HTTPS');
  // A saved copy can start on mobile data even when the LAN update check stalls.
  // Only the very first setup needs to wait for the worker registration.
  const worker=navigator.serviceWorker;
  const registration=worker.register('./app-worker.js',{scope:'./',updateViaCache:'none'});
  if(worker.controller)void registration.catch(()=>{});
  else await registration;
  try{device=await store();}
  catch{
    show(t('NoorHub kan de opgeslagen koppeling niet lezen. Controleer of je browser gegevens mag opslaan.',
      'NoorHub cannot read the saved pairing. Check that your browser allows site storage.'),retryText,reopen);
    return;
  }
  if(device)$('install').hidden=true;
  if(device&&workshop){
    show(t('Dit apparaat is al gekoppeld. Controleer het NoorHub-icoon.','This device is already paired. Check the NoorHub icon.'));
    return;
  }
  if(device)await connect();else await enroll();
}
main().catch(()=>show(t('Open NoorHub via HTTPS op je thuisnetwerk.','Open NoorHub over HTTPS at home.'),retryText,()=>location.reload()));
