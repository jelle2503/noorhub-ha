// Only the current HA tab. No HA credentials, HTML, external URLs or script are sent to the desk.
const secret='[data-remote],[data-private],[data-sensitive],[data-installation-id],.profile-menu,.profile-trigger,[data-family-settings],.license,.billing,.diagnostics,iframe,object,embed,[contenteditable],pre,code,ha-code-editor,ha-yaml-editor,ha-auth-flow,ha-mfa-module,ha-qr-code,input[type=password],input[type=file],input[type=hidden],input[autocomplete*=password],input[autocomplete*=one-time],input[autocomplete*=cc-]';
const protectedName=/(?:password|passwd|passphrase|wachtwoord|pincode|\bpin\b|totp|mfa|authenticat|two.factor|token|secret|api.key|credential|private.key|recovery|backup.code|webhook|onboarding|login|log.out|sign.out|uitloggen|verificatiecode|beveiligingscode|access.key|api.sleutel)/i;
const protectedRoute=/^\/(?:auth|onboarding|profile|developer-tools|hassio|a0d7b954_|config\/(?:users|persons|person|people|auth|system\/(?:backups|logs|network)|cloud|apps|addons|usb|security))(?=\/|$)|(?:terminal|file.editor|studio.code|ssh|ingress)/i;
const interactive='button,a[href],input,textarea,select,summary,label,[role=button],[role=link],[role=switch],[role=tab],[role=menuitem],[role=checkbox],[role=radio],[role=option],[tabindex],[data-action],ha-switch,ha-icon-button,ha-button,ha-list-item,ha-md-list-item,ha-card,ha-control-slider,ha-checkbox,ha-radio,ha-selector,ha-select,ha-tab,ha-settings-row,ha-navigation-list-item,md-list-item,mwc-list-item';
const parent=el=>el?.assignedSlot||el?.parentElement||el?.getRootNode()?.host;
function privateElement(el){
 if(el.matches(secret))return true;
 const action=el.getAttribute('data-action')||'';
 if(/^(?:profile_|billing_|payment|license|purchase|subscribe|checkout|pin_|install_|update_install|factory_reset|account_|auth_|inbox_)/i.test(action))return true;
 if(el.matches('a[href]')){
  try{
   const url=new URL(el.href,location.href);
   if(url.origin!==location.origin||protectedRoute.test(url.pathname)||el.target||el.hasAttribute('download'))return true;
  }catch{return true;}
 }
 if(el.matches('input,textarea,select,label,button,[role=button],a,ha-textfield,ha-input,ha-button,ha-password-field,ha-form-string,ha-form-password,ha-list-item,ha-navigation-list-item')){
  const name=[el.localName,el.id,el.name,el.placeholder,el.title,el.getAttribute('aria-label'),el.getAttribute('label'),action,el.getAttribute('autocomplete'),
   el.matches('input,textarea')?el.labels?.[0]?.textContent:el.textContent?.slice(0,160)].join(' ').replace(/[_-]/g,' ');
  if(protectedName.test(name))return true;
 }
 return false;
}
function safe(el){
 for(let p=el;p;p=parent(p))if(privateElement(p)||p.disabled||p.inert||p.getAttribute('aria-disabled')==='true')return false;
 return !!el?.isConnected;
}
function deepHit(x,y){
 let el=document.elementFromPoint(x,y);
 while(el?.shadowRoot){
  const next=el.shadowRoot.elementFromPoint(x,y);
  if(!next||next===el)break;
  el=next;
 }
 return el;
}
function focused(){
 let el=document.activeElement;
 while(el?.shadowRoot?.activeElement)el=el.shadowRoot.activeElement;
 return el;
}
function editable(el){
 return el?.matches('input,textarea,select')&&!el.readOnly&&safe(el)&&
 ['text','search','number','date','time','datetime-local','textarea','select-one'].includes(el.type);
}
function signature(el){
 return JSON.stringify([el.localName,el.dataset.action,el.dataset.value,el.getAttribute('href'),el.getAttribute('aria-label'),
  el.getAttribute('aria-checked'),el.checked,el.value,el.textContent?.slice(0,200)]);
}
function replaceValue(el,text){
 if(typeof text!=='string'||text.length>500||/[\u0000-\u001f\u007f]/.test(text)||!editable(el))return;
 if(el.localName==='select'){
  const option=[...el.options].find(o=>!o.disabled&&(o.text===text||o.value===text));
  if(!option)return;
  text=option.value;
 }else if(el.maxLength>=0&&text.length>el.maxLength)return;
 el.value=text;
 el.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
 el.dispatchEvent(new Event('change',{bubbles:true,composed:true}));
}
function move(el,amount){
 for(let p=el;p;p=parent(p)){
  if(p.scrollHeight>p.clientHeight&&/auto|scroll/.test(getComputedStyle(p).overflowY)){
   p.scrollBy(0,amount*p.clientHeight*.65);return;
  }
 }
 window.scrollBy(0,amount*innerHeight*.65);
}
// Initiate the browser picker from the customer's own trusted click. If a picker
// fails or is cancelled there is no fallback. Only a verified self-crop may play.
export function canCapture(){
 return !!(window.isSecureContext&&navigator.mediaDevices?.getDisplayMedia&&window.CropTarget?.fromElement);
}
export function captureTab(onEnd){
 if(!canCapture())return null;
 const picked=navigator.mediaDevices.getDisplayMedia({video:{frameRate:3},audio:false,preferCurrentTab:true,
  selfBrowserSurface:'include',surfaceSwitching:'exclude',monitorTypeSurfaces:'exclude'});
 return picked.then(async stream=>{
  const track=stream.getVideoTracks()[0],video=document.createElement('video');
  function close(){track?.removeEventListener('ended',onEnd);stream.getTracks().forEach(t=>t.stop());video.srcObject=null;}
  try{
   if(track?.getSettings().displaySurface!=='browser'||!track.cropTo)throw Error();
   await track.cropTo(await CropTarget.fromElement(document.documentElement));
   if(track.readyState!=='live')throw Error();
   track.addEventListener('ended',onEnd,{once:true});
   video.muted=true;video.playsInline=true;video.srcObject=stream;
   await video.play();
   return {video,track,close};
  }catch(e){close();throw e;}
 });
}
function jpeg(source){
 let canvas=source;
 for(let step=0;step<4;step++){
  for(const quality of [.78,.56,.36,.22]){
   const data=canvas.toDataURL('image/jpeg',quality);
   if(data.length<=120000)return data;
  }
  canvas=document.createElement('canvas');
  canvas.width=Math.round(source.width*.77**(step+1));canvas.height=Math.round(source.height*.77**(step+1));
  canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);
 }
 throw Error('frame');
}
const paint=['background-color','border-radius','border-color','border-style','border-width','color','font-size','font-weight','font-style','direction','text-align','line-height','letter-spacing','word-spacing','text-transform','white-space','padding','overflow','box-sizing','opacity','text-overflow','overflow-wrap'];
function paintBox(layer,el,r,style){
 const box=document.createElement('div');
 box.style.cssText='position:absolute;margin:0;pointer-events:none;';
 for(const prop of paint)box.style.setProperty(prop,style.getPropertyValue(prop));
 Object.assign(box.style,{top:r.y+'px',left:r.x+'px',width:r.width+'px',height:r.height+'px',boxSizing:'border-box',overflow:'hidden'});
 let content=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').trim();
 if(el.matches('input,textarea'))content=el.type==='checkbox'||el.type==='radio'?(el.checked?'☑':'☐'):el.value||el.placeholder;
 if(el.matches('select'))content=el.selectedOptions[0]?.text;
 if(!content&&el.matches('ha-switch,[role=switch]'))content=el.checked||el.getAttribute('aria-checked')==='true'?'●':'○';
 if(!content&&el.matches('button,ha-icon-button,ha-icon'))content=el.getAttribute('aria-label')||el.title||el.getAttribute('icon');
 if(content&&!/(https?:\/\/|@|[a-z0-9_-]{24,}|(?:\d[ -]?){7,})/i.test(content))box.textContent=content.slice(0,500);
 if(el===focused()){box.style.outline='2px solid #21bfa0';box.style.outlineOffset='-2px';}
 layer.append(box);
}
function visit(root,each){
 for(const el of root.children){
  if(el.matches('style,script,link,meta,noscript,template,svg,option')||el.hidden||el.inert)continue;
  if(each(el)===false)continue;
  if(el.shadowRoot)visit(el.shadowRoot,each);
  visit(el,each);
 }
}
const focusKeys=new WeakMap();
function focusKey(el){
 if(!focusKeys.has(el)){
  focusKeys.set(el,Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''));
  el.addEventListener('blur',()=>focusKeys.delete(el),{once:true});
 }
 return focusKeys.get(el);
}
export async function makeView(capture){
 const w=innerWidth,h=innerHeight,seen=new Map(),route=location.href,hidden=protectedRoute.test(location.pathname);
 const canvas=document.createElement('canvas'),scale=Math.min(1,1320/w,1280/h),masks=[];
 canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
 const ctx=canvas.getContext('2d',{alpha:false});
 ctx.scale(scale,scale);
 ctx.fillStyle=getComputedStyle(document.body).getPropertyValue('--primary-background-color').trim()||'#e8f0ed';
 ctx.fillRect(0,0,w,h);
 const layer=document.createElement('div');
 layer.style.cssText='position:relative;overflow:hidden;font-family:system-ui;width:'+w+'px;height:'+h+'px';
 const active=focused(),field=!hidden&&editable(active)?active:null,focus=field?focusKey(field):null;
 if(!hidden){
  if(capture){
   const {video,track}=capture;
   if(track.readyState!=='live'||track.muted||!video.videoWidth||!video.videoHeight)throw Error('capture');
   ctx.drawImage(video,0,0,w,h);
  }
  visit(document.body,el=>{
   const r=el.getBoundingClientRect();
   if(privateElement(el)){
    if(r.width&&r.height){masks.push(r);return false;}
    return;
   }
   if(r.width<1||r.height<1||r.right<0||r.bottom<0||r.x>=w||r.y>=h)return;
   const style=getComputedStyle(el);
   if(style.visibility!=='visible'||style.opacity==='0'||el.checkVisibility?.({checkVisibilityCSS:true,checkOpacity:true})===false)return;
   if(el.matches(interactive)&&safe(el))seen.set(el,{rect:r,id:signature(el)});
   if(!capture){
    const x=(Math.max(0,r.left)+Math.min(w,r.right))/2,y=(Math.max(0,r.top)+Math.min(h,r.bottom))/2;
    let hit=deepHit(x,y);
    while(hit&&hit!==el)hit=parent(hit);
    if(hit||r.height>h*.55)paintBox(layer,el,r,style);
   }
  });
  if(!capture){
   const xml=new XMLSerializer().serializeToString(layer);
   const img=new Image();
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><foreignObject width="100%" height="100%">'+xml+'</foreignObject></svg>');
   await img.decode();ctx.drawImage(img,0,0);
  }
 }else masks.push({x:0,y:0,width:w,height:h});
 for(const r of masks){
  ctx.fillStyle='#153c36';ctx.fillRect(r.x-3,r.y-3,r.width+6,r.height+6);
  if(r.width>90&&r.height>24){ctx.fillStyle='#fff';ctx.font='14px system-ui';ctx.fillText('Privé',r.x+10,Math.max(20,r.y+20));}
 }
 const validUntil=performance.now()+4000;
 return {image:jpeg(canvas),editable:!!field&&seen.has(field),focus,apply(input){
  if(document.hidden||performance.now()>validUntil||route!==location.href||w!==innerWidth||h!==innerHeight)return;
  if(input.workspace==='noorhub'||input.workspace==='homeassistant'){
   const path=input.workspace==='homeassistant'?'/config':'/noorhub';
   if(location.pathname!==path){
    history.pushState(null,'',path);
    window.dispatchEvent(new CustomEvent('location-changed',{detail:{replace:false}}));
   }
   return;
  }
  if(hidden)return;
  if(input.text!==undefined){
   if(field&&field===focused()&&focusKeys.get(field)===focus&&seen.get(field)?.id===signature(field))replaceValue(field,input.text);
   return;
  }
  if(input.scroll===1||input.scroll===-1){
   const center=deepHit(w*.57,h*.46);
   if(center)move(center,input.scroll);
   return;
  }
  if(![input.x,input.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1))return;
  const x=input.x*w,y=input.y*h;
  if(masks.some(r=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom))return;
  let el=deepHit(x,y);
  if(!safe(el))return;
  while(el&&!el.matches(interactive))el=parent(el);
  const old=seen.get(el);
  if(!old||old.id!==signature(el)||!safe(el))return;
  const r=old.rect;
  if(x<r.left||x>r.right||y<r.top||y>r.bottom)return;
  if(editable(el)){el.focus({preventScroll:true});return;}
  if(el.matches('input[type=range]')){
   const min=Number(el.min||0),max=Number(el.max||100);
   el.value=String(min+(max-min)*(x-r.left)/r.width);
   for(const name of ['input','change'])el.dispatchEvent(new Event(name,{bubbles:true,composed:true}));
  }else if(typeof el.click==='function')el.click();
 }};
}
