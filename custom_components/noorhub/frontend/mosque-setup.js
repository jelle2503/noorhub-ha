// MAWAQIT's own Home Assistant flow, available only to the initial local administrator.
export async function openMosque(panel){
 const root=panel.shadowRoot, channel=panel._hass;
 if(!channel.noorhubFactory||channel.noorhubRemote||!panel.profilesUI.admin||root.querySelector('dialog[open]'))return;
 const t=(nl,en)=>panel.locale==='nl'?nl:en;
 function add(parent,tag,text='',cls=''){
  const node=document.createElement(tag);node.textContent=text;node.className=cls;parent.append(node);return node;
 }
 const dialog=add(root,'dialog','','nh-first-mosque');
 dialog.setAttribute('aria-label','MAWAQIT');
 add(dialog,'style',".nh-first-mosque{color:var(--nh-text);background:var(--nh-card);width:min(410px,calc(100vw - 32px));box-sizing:border-box;max-height:85dvh;border:1px solid var(--nh-line);border-radius:20px;padding:20px;overflow:auto}.nh-first-mosque::backdrop{background:#0007}.nh-first-mosque form,.nh-first-mosque label{display:grid;min-width:0;gap:12px}.nh-first-mosque input,.nh-first-mosque button{min-height:44px;min-width:0;white-space:normal;overflow-wrap:anywhere;font-size:16px}.nh-first-mosque button:not(.primary){color:inherit}.nh-first-mosque h2{color:inherit;margin-top:0}");
 add(dialog,'h2','MAWAQIT');
 const info=add(dialog,'p');info.setAttribute('role','status');
 const form=add(dialog,'form');form.autocomplete='off';
 const cancel=add(dialog,'button',t('Sluiten','Close'),'btn');cancel.style.marginTop='16px';
 let closed=false,busy=false;
 const call=request=>channel.callWS({type:'noorhub/first_mosque',request});
 function close(done=false){
  if(closed)return;
  closed=true;clearInterval(timer);form.replaceChildren();dialog.close();dialog.remove();
  if(!done&&channel.connected!==false)call({action:'cancel'}).catch(()=>{});
 }
 const timer=setInterval(()=>{
  if(!panel.isConnected||!panel.profilesUI.admin||panel._hass.connection!==channel.connection||!dialog.isConnected)close();
 },500);
 cancel.onclick=()=>close();
 dialog.oncancel=e=>{e.preventDefault();close();};
 dialog.showModal();
 function field(name,type,max){
  const node=add(add(form,'label',name),'input');
  node.type=type;node.required=true;node.maxLength=max;node.autocomplete='off';return node;
 }
 async function next(request){
  if(closed||busy)return;
  busy=true;
  form.replaceChildren();form.onsubmit=e=>e.preventDefault();
  info.textContent=t('Even geduld…','Please wait…');
  try{
   const data=await call(request);
   if(closed)return;
   if(data.step==='done'){
    close(true);
    panel.toast(t('Moskee gekoppeld. Controleer de gebedstijden.','Mosque connected. Check the prayer times.'));
    await panel.load();
    return;
   }
   if(data.step==='user'){
    info.textContent=data.retry?t('Controleer je MAWAQIT-gegevens en probeer opnieuw.','Check your MAWAQIT account and try again.'):
     t('Log in bij MAWAQIT. Je eigen Mini Computer verzorgt de koppeling.','Sign in to MAWAQIT. Your Mini Computer handles this connection.');
    const email=field(t('E-mailadres','Email'),'email',254),pass=field(t('Wachtwoord','Password'),'password',512);
    add(form,'button',t('Inloggen','Sign in'),'btn primary').type='submit';
    form.onsubmit=e=>{e.preventDefault();next({action:'login',username:email.value.trim(),password:pass.value});pass.value='';};
   }else if(data.step==='keyword_search'){
    info.textContent=data.retry?t('Geen resultaat. Probeer een andere zoekterm.','No results. Try a different name.'):t('Zoek je moskee.','Find your mosque.');
    const query=field(t('Moskee of plaats','Mosque or city'),'search',100);
    add(form,'button',t('Zoeken','Search'),'btn primary').type='submit';
    form.onsubmit=e=>{e.preventDefault();next({action:'search',query:query.value.trim()});};
   }else if(data.step==='keyword_results'){
    info.textContent=t('Kies je moskee.','Select your mosque.');
    const nav=new Map([['previous_page',t('Vorige','Previous')],['next_page',t('Volgende','Next')],['new_search',t('Opnieuw zoeken','New search')]]);
    for(const choice of data.choices){
     const b=add(form,'button',nav.get(choice.value)||choice.label,'btn');b.type='button';
     b.onclick=()=>next({action:'choose',choice:choice.value});
    }
   }else throw Error();
  }catch{
   if(closed)return;
   info.textContent=t('Controleer de verbinding en ontgrendel het beheer opnieuw.','Check the connection and unlock the settings again.');
   const retry=add(form,'button',t('Opnieuw proberen','Try again'),'btn');retry.type='button';
   retry.onclick=()=>next({action:'start'});
  }finally{busy=false;}
 }
 await next({action:'start'});
}
