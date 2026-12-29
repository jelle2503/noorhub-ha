// Web Push is a per-installation, per-browser opt-in. Never prompt on load.
const supported=()=>isSecureContext&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const ios=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const home=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const target=sub=>sub&&({endpoint:sub.endpoint,keys:sub.toJSON().keys});
const call=(hub,op,data={})=>hub._hass.callWS({type:'noorhub/push',op,language:hub.locale,...data});
const keyBytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const laptop=location.origin==='https://connect.noorhubhome.com';
let workerPromise;
const registration=async()=>{
 const reg=laptop?await (workerPromise??=navigator.serviceWorker.register('./notify-worker.js',
  {scope:'./',updateViaCache:'none'}).catch(error=>{workerPromise=null;throw error;})):await navigator.serviceWorker.getRegistration();
 if(reg&&!reg.active&&(reg.installing||reg.waiting)){
  const sw=reg.installing||reg.waiting;
  await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error()),12000);
   sw.addEventListener('statechange',()=>{
    if(['activated','redundant'].includes(sw.state)){clearTimeout(timer);sw.state==='activated'?resolve():reject(Error());}
   });
  });
 }
 if(!reg?.active||!reg.pushManager)throw Error();
 return reg;
};
export async function reconcile(hub){
 if(!supported())return;
 const reg=await registration(),sub=await reg.pushManager.getSubscription();
 await call(hub,'reconcile',{target:Notification.permission==='granted'?target(sub):null});
}
function item(tag,text,props={}){
 const el=document.createElement(tag);if(text!=null)el.textContent=text;
 return Object.assign(el,props);
}
const css=`
dialog[data-push]{color:var(--nh-card-text);background:var(--nh-card);border:1px solid var(--nh-card-line);width:min(510px,94vw);max-height:88dvh;box-sizing:border-box;padding:0;border-radius:20px;overscroll-behavior:contain}
dialog[data-push]::backdrop{background:#0007}
[data-push] .pad{padding:0 18px 16px}
[data-push] .push-row,[data-push] label,[data-push] .push-bar{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}
[data-push] .push-bar{position:sticky;z-index:1;background:var(--nh-card);padding:12px 18px}
[data-push] label{min-height:44px;padding:3px 0;border-bottom:1px solid var(--nh-card-line);font-weight:500;cursor:pointer}
[data-push] .push-bar:first-of-type{top:0;border-bottom:1px solid var(--nh-card-line)}
[data-push] footer.push-bar{bottom:0;border-top:1px solid var(--nh-card-line)}
[data-push] summary{padding:13px 0;font-weight:650;cursor:pointer}
[data-push] details{border-bottom:1px solid var(--nh-card-line)}
[data-push] .preview{padding:14px;display:grid;align-items:center;gap:4px 12px;grid-template-columns:38px minmax(0,1fr);background:var(--nh-card-soft);border:1px solid var(--nh-card-line);border-radius:16px;margin-block:12px;overflow-wrap:anywhere}
[data-push] .preview img{grid-row:span 2;width:38px;height:38px;border-radius:10px;background:white}
[data-push] .preview strong{font-size:.92em;color:var(--nh-card-primary-ink)}
[data-push] .preview div{font-weight:550}
[data-push] select{background:var(--nh-card-soft);color:inherit;border:1px solid var(--nh-card-line);border-radius:9px;padding:8px;font:inherit}
[data-push] .push-hours{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:10px;align-items:center}
[data-push] .push-hours input[type=time]{width:100%;max-width:100%;padding:6px;min-height:42px}
[data-push] .push-status{font-size:.9em;color:var(--nh-card-muted);margin:10px 0}
[data-push] .push-personal{display:block;color:var(--nh-card-primary-ink);padding-top:12px}
[data-push] input:not([type=checkbox]),[data-push] select{width:auto;min-width:0;max-width:48%}
[data-push] input[type=checkbox]{width:21px;height:21px;accent-color:var(--nh-card-accent-ink)}
[data-push] .btn{min-height:40px;white-space:normal;overflow-wrap:anywhere}
[data-push] h2{margin:0;font:600 1.4rem Georgia,serif}
[data-push] p{font-size:.92em;line-height:1.55}
[data-push] output{font-size:.9em;max-width:100%}
`;

export async function openPush(hub,topic){
 const root=hub.shadowRoot;
 if(laptop&&supported())registration().catch(()=>{});
 if(root.querySelector('[data-push]'))return;
 const modal=item('dialog');modal.dataset.push='';modal.dataset.i18nSkip='';
 modal.setAttribute('aria-labelledby','push-title');
 modal.addEventListener('close',()=>modal.remove(),{once:true});
 modal.addEventListener('click',e=>e.stopPropagation());
 modal.addEventListener('change',e=>e.stopPropagation());
 modal.addEventListener('input',e=>e.stopPropagation());
 root.append(modal);
 modal.append(item('h2','NoorHub…',{id:'push-title'}));
 modal.showModal();
 let busy=false;
 function draw(s,message=''){
  const t=s.labels,p=s.prefs;
  modal.dir=['ar','ur'].includes(hub.locale)?'rtl':'ltr';
  const main=item('div',null,{className:'pad'}),top=item('header',null,{className:'push-bar'});
  const foot=item('footer',null,{className:'push-bar'}),result=item('output',message);
  result.setAttribute('aria-live','polite');
  const pin=item('input',null,{type:'password',inputMode:'numeric',autocomplete:'off',maxLength:12});
  const btn=(name,action,primary=false)=>{
   const el=item('button',name,{type:'button',className:'btn small'+(primary?' primary':'')});
   el.onclick=async()=>{
    if(busy)return;
    busy=true;el.disabled=true;result.textContent='…';
    try{
     const updated=await action();
     if(updated?.prefs&&modal.open)draw(updated,t.saved);
     else if(modal.open)result.textContent=updated?.refreshed?'':updated?.sent?t.sent:t.saved;
    }catch{result.textContent=supported()&&Notification.permission==='denied'?t.blocked:t.error;}
    finally{pin.value='';busy=false;el.disabled=false;}
   };
   return el;
  };
  const labeled=(parent,name,control)=>{
   const label=item('label',name);label.append(control);parent.append(label);return control;
  };
  const toggle=(parent,label,on,set,disabled=false)=>{
   const check=item('input',null,{type:'checkbox',checked:on,disabled});
   check.onchange=()=>set(check.checked);return labeled(parent,label,check);
  };
  const clock=(parent,key,label)=>{
   const input=labeled(parent,label,item('input',null,{type:'time',value:p[key]}));
   input.onchange=()=>p[key]=input.value;
  };
  top.append(item('h2',t.title,{id:'push-title'}),btn(t.close,()=>modal.close()));
  modal.replaceChildren(item('style',css),top,main,foot);
  main.append(item('b',s.shared?t.shared:t.personal,{className:'push-personal'}),item('p',t.explain));
  if(s.shared)labeled(main,t.pin,pin);
  if(s.pending.length&&!s.shared){
   main.append(item('h3',t.request));
   labeled(main,t.pin,pin);
   for(const req of s.pending){
    const row=item('div',null,{className:'push-row'});
    const decide=op=>call(hub,op,{member:req.id,pin:pin.value});
    row.append(item('bdi',req.name+' · +15 min'),btn(t.approve,()=>decide('approve'),true),btn(t.decline,()=>decide('decline')));
    main.append(row);
   }
  }
  const ok=supported()&&(!ios()||home())&&Notification.permission!=='denied';
  const tip=ios()&&!home()?t.ios:!ok?t.blocked:/Android/.test(navigator.userAgent)?t.android:ios()?'':t.desktop;
  if(!ok)main.append(item('p',tip));
  const preview=item('div',null,{className:'preview'});
  let chosen=p.topics[0]||'test';
  const update=()=>{
   const sample=chosen==='pre'?' · Isha 19:32':chosen==='jumua'?' · 13:00':'';
   preview.replaceChildren(item('img',null,{src:new URL('./noorhub-mark.png',import.meta.url).href,alt:''}),
    item('strong','NoorHub · '+t.preview),item('div',s.shared||p.hide?t.generic:t[chosen]+sample));
  };
  update();main.append(preview);
  toggle(main,t.hide,s.shared||p.hide,v=>{p.hide=v;update();},s.shared);
  const picked=new Set(p.topics);
  for(const [group,keys] of Object.entries(s.groups)){
   if(!keys.length)continue;
   const box=item('details'),head=item('summary');
   const count=()=>head.textContent=t[group]+' · '+keys.filter(k=>picked.has(k)).length;
   count();box.append(head);main.append(box);
   if(keys.includes(topic))box.open=true;
   if(group==='mosque'&&!s.mosque)box.append(item('p',t.mosque+' → Masjid Connect'));
   for(const k of keys){
    const c=toggle(box,t[k],picked.has(k),on=>{if(on)picked.add(k);else picked.delete(k);chosen=k;count();update();});
    c.onfocus=()=>{chosen=k;update();};
    if(k===topic&&!s.pending.length&&!message)c.focus();
    if(k==='pre')box.append(item('div',t.ahead,{className:'push-status'}));
    if(k==='pre')for(const [id,name] of Object.entries(s.names)){
     const select=item('select');
     for(const mins of [0,5,10,15,30])select.add(new Option(mins?mins+' min':'—',String(mins),false,mins===p.leads[id]));
     select.onchange=()=>p.leads[id]=Number(select.value);
     labeled(box,name,select);
    }
   }
   if(group==='study')toggle(box,t.digest,p.digest,v=>p.digest=v);
  }
  if(!s.shared)clock(main,'daily',t.daily);
  toggle(main,t.quiet,p.quiet,v=>p.quiet=v);
  const times=item('div',null,{className:'push-hours'});
  clock(times,'begin','');times.append('–');clock(times,'end','');
  times.querySelectorAll('input').forEach((el,i)=>el.setAttribute('aria-label',t.quiet+' '+(i+1)));
  main.append(times);
  toggle(main,t.exception,p.exception,v=>p.exception=v);
  if(s.ask)main.append(btn(t.ask,()=>call(hub,'ask')));
  if(s.active){
   if(Object.keys(s.streams||{}).length){
    const block=item('div',null,{className:'push-status'});
    const paint=states=>block.replaceChildren(...Object.entries(states).map(([k,v])=>item('p',t[k]+' · '+t[v])));
    paint(s.streams);
    main.append(block,btn(t.refresh,async()=>{paint(await call(hub,'streams'));return {refreshed:true};}));
   }
   const actions=item('div',null,{className:'push-row'});
   main.append(item('p',t.pause),actions);
   for(const h of s.paused?[0]:[1,8,'tomorrow']){
    actions.append(btn(!h?t.resume:h==='tomorrow'?t.tomorrow:h+' h',()=>call(hub,'pause',{hours:h,pin:pin.value})));
   }
   actions.append(btn(t.off,async()=>{
    const result=await call(hub,'disable');
    try{const reg=await registration();await (await reg.pushManager.getSubscription())?.unsubscribe();
     for(const n of await reg.getNotifications())n.close();await navigator.clearAppBadge?.();}catch{}
    return result;
   }));
   if(ok)foot.append(btn(t.test,()=>call(hub,'test')));
  }
  if(ok&&tip)main.append(item('p',tip,{className:'push-status'}));
  foot.append(result);
  if(ok)foot.append(btn(s.active?t.save:t.enable,async()=>{
   if(!picked.size||s.shared&&!pin.value)throw Error();
   // This is the only permission request. No round trip before the gesture.
   if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted')throw Error();
   const reg=await registration(),key=keyBytes(s.applicationKey);
   let sub=await reg.pushManager.getSubscription();
   if(sub?.options?.applicationServerKey){
    const prev=new Uint8Array(sub.options.applicationServerKey);
    if(prev.length!==key.length||!key.every((v,i)=>prev[i]===v)){await sub.unsubscribe();sub=null;}
   }
   const created=!sub;
   sub??=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
   try{return await call(hub,'save',{prefs:{...p,topics:[...picked]},target:target(sub),applicationKey:s.applicationKey,pin:pin.value});}
   catch(e){if(created)await sub.unsubscribe().catch(()=>{});throw e;}
  },true));
 }
 try{const s=await call(hub,'status');if(modal.open)draw(s);}
 catch(e){modal.close();throw e;}
}
