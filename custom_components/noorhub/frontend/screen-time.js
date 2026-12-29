// Screen time controls are outside the profile switcher. A TV code only starts viewing.
export function screenCard(panel, edit, esc, t){
 const d=panel.data,info=d.screen_time;
 if(!info?.visible)return '';
 const family=d.household,admin=panel.profilesUI.admin;
 if(edit&&!panel.canManageModule(28))return '';
 if(edit&&admin){
  const devices=info.devices||[];
  const enabled=info.enabled,managers=family.pin_admins||[];
  const approver=info.movie_admin||'self';
  return `<form data-screen-config class="vstack">
   <p class="note">${t('De daglimiet begint om 06:00 uur opnieuw. Tot die tijd telt kijken na middernacht mee voor de vorige dag.')}</p>
   <label class="field">${t('Televisie')}<select name="entity">
    <option value="">${t('Niet ingesteld')}</option>
    ${devices.map(tv=>`<option value="${esc(tv.id)}" ${tv.id===info.entity?'selected':''}>${esc(tv.name)} · ${esc(tv.id)}</option>`).join('')}</select>
   </label>
   <label class="row"><input type="checkbox" name="enabled" ${enabled?'checked':''}>${t('Schermtijd bewaken')}</label>
   <label class="field">${t('Wie mag Filmavond vrijgeven?')}<select name="movie_admin" required>
    ${!managers.includes(approver)?`<option value="">${t('Kies een beheerder met een eigen pincode')}</option>`:''}
    ${managers.map(key=>`<option value="${esc(key)}" ${key===approver?'selected':''} data-i18n-skip>${esc(panel.profilesUI.name(key))}</option>`).join('')}
    ${!managers.length?'<option value="self" selected>'+t('Hoofdprofiel')+'</option>':''}</select></label>
   <small>${t('Beheerders wijs je toe bij Instellingen → Beheer → Gezinsprofielen.')}</small>
   <small>${t(panel.demo?'Bij inschakelen of opslaan stopt een lopende kijksessie. Gebruik voor elk gezinslid een andere tv-code van 4 tot 8 cijfers.':'Opslaan stopt een lopende kijksessie. Elk gezinslid stelt de eigen pincode in bij Instellingen.')}</small>
   ${panel.demo?'<p class="note">'+t('Gebruik in de demo alleen verzonnen codes.')+'</p>':''}
   ${Object.keys(family.members).map(key=>{
    const row=info.limits?.[key];
    return `<fieldset class="screen-person" data-tv-member="${esc(key)}"><legend><span class="row">${panel.profilesUI.avatar(key)}<bdi data-i18n-skip>${esc(panel.profilesUI.name(key))}</bdi></span></legend>
    <div class="grid"><label class="field">${t('Minuten per dag')}<input type="number" name="minutes" min="0" max="1440" step="1" value="${row?.minutes||0}" required></label>
    ${panel.demo?`<label class="field">${t('Persoonlijke tv-code')}<input type="password" inputmode="numeric" name="code" maxlength="8" autocomplete="new-password" pattern="[0-9]{4,8}" placeholder="${t(row?.has_code?'Leeg laten om te behouden':'4–8')}"></label>`:
     `<small data-pin-state>${t(key==='self'&&family.pin_set?'Beheercode':info.personal?.includes(key)?'Persoonlijke pincode ingesteld':row?.has_code?'Bestaande tv-code actief':'Nog geen persoonlijke pincode')}</small>`}</div>
    ${row?.minutes?`<small>${t('Vandaag over')} · ${Math.ceil(row.remaining/60)} min</small>`:''}</fieldset>`;
   }).join('')}
   <p role="alert"></p><button class="btn primary" type="submit">${t('Opslaan')}</button></form>`;
 }
 if(!info.enabled)return admin?'<p>'+t('Uit')+'</p>':'';
 const movie=info.movie,canStart=info.movie_ready&&!movie&&info.available&&!info.blocked&&!info.problem;
 const status=info.problem?'Uitschakelen mislukt':!info.available?'Televisie niet bereikbaar':info.blocked?'Family Focus is actief':movie?'Filmavond actief':info.watching?'Kijktijd loopt':info.unlocked?'Zet de tv binnen twee minuten aan':'Televisie vergrendeld';
 const remaining=info.unlocked?info.seconds:info.mine;
 const duration=seconds=>[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
 const budgets=admin?info.limits:info.balances;
 const people=Object.keys(budgets||{}).filter(id=>budgets[id].minutes>0&&
   (Object.hasOwn(family.members,id)||budgets[id].name!=null));
 const ownProfile=!family?.device_shared&&people.includes(family?.active);
 const ownDevice=ownProfile&&family?.device_trust?.personal;
 const canKey=ownProfile&&panel.profilesUI.canUseKey?.('personal');
 const useKey=canKey&&family.device_passkey.personal;
 const activeId=info.watching&&!movie?people.find(id=>budgets[id].counting):null;
 const overview=people.length?`<section class="tv-budgets" aria-label="${t('Vandaag over')}">
   <div class="tv-title"><strong>${t('Vandaag over')}</strong></div>
   <div class="tv-people">${people.map(id=>{
    const row=budgets[id],active=id===activeId;
    const name=esc(panel.profilesUI.name(id)??row.name),seconds=active?info.seconds:row.remaining;
    const avatar=row.avatar==null?panel.profilesUI.avatar(id):panel.profilesUI.icon(row.avatar);
    return `<div class="tv-person" style="--tv-pct:${Math.min(100,Math.max(0,seconds/(row.minutes*60)*100))}%" ${active?'data-tv-counting':''}>
     <bdi data-i18n-skip>${name}</bdi>
      <div class="tv-portrait">${avatar}
       <progress aria-label="${name} · ${t('Vandaag over')}" value="${seconds}" max="${row.minutes*60}"></progress>
     </div>
     <b class="tv-time" dir="ltr" data-tv-balance ${active||!info.unlocked&&id===family.active?'data-tv-left':''}>${duration(seconds)}</b>
     ${active?`<small role="status">${t('Kijktijd loopt')}</small>`:''}
    </div>`;
   }).join('')}</div>
  </section>`:'';
 const needsPin=!panel._hass?.standalone||family?.device_shared;
 const clock=`<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20.8 10A9 9 0 1 0 10 20.8M12 7v5l2 1m4 2v7m-3.5-3.5h7"/></svg>`;
 const requestLabel=clock+'<span>'+t('15 minuten extra aanvragen')+'</span>';
 const urgent=info.mine<=300;
 const hint=`<small role="status" data-tv-warning ${urgent?'':'hidden'}>${t(info.mine?'Nog maximaal 5 minuten':'Je schermtijd is op')}</small>`;
 const requestForm=`<form data-tv-ask class="row">
   ${needsPin?`<label class="field">${t('Pincode')} · ${esc(panel.profilesUI.name(family.active))}
     <input name="pin" type="password" inputmode="numeric" autocomplete="off" minlength="4" maxlength="12" required pattern="[0-9]{4,12}" placeholder="••••"></label>`:''}
   <button type="submit" class="btn ${urgent||needsPin?'primary':''}">${requestLabel}</button></form>`;
 const state={waiting:'Verzoek ingediend · wacht op de beheerder',granted:'15 minuten extra toegekend',denied:'Verzoek om extra schermtijd afgewezen'}[info.extra_status];
 const ask=!info.extra_status||movie||panel.demo?'':state?`<div class="tv-response" role="status">${clock}<span>${t(state)}</span></div>`:
  `<section class="vstack" data-tv-request ${activeId===family.active?'data-tv-own':''}>
    ${hint}${needsPin?`<details data-editor="tv-request"><summary class="btn ${urgent?'primary':''}">${requestLabel}</summary>${requestForm}</details>`:requestForm}</section>`;
 const review=info.extra_pending?panel.button(t('Schermtijdverzoeken bekijken')+' ('+info.extra_pending+')','push_settings','','primary'):
  info.extra_alerts===false?panel.button(t('Meldingen voor schermtijdverzoeken instellen'),'push_settings','request','small'):'';
 return `<div data-tv-watch class="vstack">${activeId?'':`<div class="screen-state">
   <div><small>${t('TV-schermtijd')}</small><strong role="status">${t(status)}</strong></div>
   ${remaining!=null&&(movie||!people.length)?`<div><small>${t(movie?'Filmavond':'Vandaag over')}</small><b data-tv-left dir="ltr">${duration(remaining)}</b></div>`:''}</div>`}
   ${overview}
   <small class="muted">${t('Nieuw dagtegoed om 06:00')}</small>
   ${ask}${review}
   ${family?.linked&&!info.own_control?'':info.unlocked?panel.button(movie?'Filmavond beëindigen':'Kijken beëindigen','screen_lock','',ask?'':'primary'):
    info.available&&!info.blocked?`<form data-screen-code class="row">
     ${ownDevice||useKey?'<bdi>'+esc(panel.profilesUI.name(family.active))+'</bdi>':''}
     ${ownDevice?'':`<label class="field" ${useKey?'hidden':''}>${t('Pincode')}<input name="code" type="password" inputmode="numeric" autocomplete="off" minlength="4" maxlength="12" required pattern="[0-9]{4,12}" placeholder="••••" ${useKey?'disabled':''}></label>`}
     <button type="submit" class="btn primary">${t('Tv vrijgeven')}</button>
     ${useKey?`<button type="button" class="btn small" data-tv-pin data-i18n-skip>${esc(panel.menus.t('keyPin'))}</button>`:canKey?panel.button(panel.menus.t('keySetup'),'enrol_device','personal','small'):''}
    </form>`:''}
   ${!movie?`<details class="tv-movie" data-editor="tv-movie"><summary>
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M7 4v16M17 4v16M2 9h5m-5 6h5M17 9h5m-5 6h5M10 9l4 3-4 3z"/></svg>
    ${t('Filmavond')}<span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>${t('Beheercode')}</span></summary>
    ${canStart?`
    <form data-screen-movie class="vstack"><small>${t('Samen kijken zonder persoonlijk tegoed te gebruiken. De tv vergrendelt bij uitzetten, uiterlijk om 06:00.')}</small>
     <div class="movie-times">${[60,120,180,0].map(m=>`<label><input type="radio" name="minutes" value="${m}" ${m===120?'checked':''}><span>${m?m+' min':t('Tot 06:00')}</span></label>`).join('')}</div>
     <label class="field">${t('Pincode van de aangewezen beheerder')}${admin&&info.movie_admin?' · '+esc(panel.profilesUI.name(info.movie_admin)):''}
      <input type="password" inputmode="numeric" name="pin" autocomplete="off" required minlength="4" maxlength="12" pattern="[0-9]{4,12}" placeholder="••••"></label>
     ${panel.demo?'<small>'+t('Democode')+' · 123456</small>':''}
     <button type="submit" class="btn primary">${t('Tv ontgrendelen')}</button>
    </form>`:`<small>${t(info.movie_ready?status:'Kies een beheerder met een eigen pincode')}</small>`}</details>`:`<small>${t('Samen kijken zonder persoonlijk tegoed te gebruiken. De tv vergrendelt bij uitzetten, uiterlijk om 06:00.')}</small>`}
   ${panel.demo?`<div class="note">${t('Gebruik in de demo alleen verzonnen codes.')} ${panel.button(info.watching?'Demo-tv uit':'Demo-tv aan','screen_demo','','small')}</div>`:''}
   <p role="alert"></p>
   </div>`;
}

export function tickScreen(panel){
  const left=panel.shadowRoot.querySelector('[data-tv-left]'),tv=panel.data.screen_time;
  if(left&&(tv?.watching||tv?.movie)){
   const seconds=Math.max(0,Math.ceil(tv.seconds-(Date.now()-panel.tvTimeReceived)/1000));
   left.textContent=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
   if(!tv.movie){
    const ask=panel.shadowRoot.querySelector('[data-tv-own]');
    if(ask){
     ask.querySelector('[data-tv-warning]').hidden=seconds>300;
     ask.querySelector('.btn').classList.toggle('primary',seconds<=300);
    }
    const row=panel.shadowRoot.querySelector('[data-tv-counting]');
    if(row){
     const progress=row.querySelector('progress');
     progress.value=seconds;
     row.style.setProperty('--tv-pct',100*progress.position+'%');
    }
   }
   if(!seconds&&!panel.loading&&!panel.busy)panel.load(true);
  }
}

export function bindScreen(panel, t){
 const root=panel.shadowRoot;
 const watch=root.querySelector('[data-screen-code]'),config=root.querySelector('[data-screen-config]');
 const ask=root.querySelector('[data-tv-ask]');
 if(ask){
  const pin=ask.elements.pin,details=ask.closest('details');
  if(details)details.ontoggle=()=>{if(!details.open)pin.value='';};
  ask.onsubmit=async event=>{
   event.preventDefault();
   if(panel.busy)return;
   const code=pin?.value??'';
   if(pin)pin.value='';
   await panel.change('screen_request',code);
  };
 }
 const movie=root.querySelector('[data-screen-movie]');
 if(movie)movie.onsubmit=async event=>{
  event.preventDefault();
  if(panel.busy)return;
  const pin=movie.elements.pin.value;
  movie.elements.pin.value='';
  await panel.change('screen_movie',{minutes:Number(movie.elements.minutes.value),pin});
 };
 if(movie)movie.closest('details').ontoggle=event=>{if(!event.target.open)movie.elements.pin.value='';};
 const alternate=watch?.querySelector('[data-tv-pin]');
 const usePin=()=>{
  if(!alternate)return;
  alternate.hidden=true;
  const input=watch.elements.code;
  input.disabled=false;input.closest('label').hidden=false;input.focus();
 };
 if(alternate)alternate.onclick=usePin;
 if(watch)watch.onsubmit=async event=>{
  event.preventDefault();
  if(panel.busy)return;
  const input=watch.elements.code;
  let code=input?.value??{device:true};
  if(input?.disabled){
   if(panel.profilesUI.keyPending)return;
   try{code=await panel.profilesUI.deviceKey('screen');}
   catch{usePin();return;}
   if(!watch.isConnected||!input.disabled||panel.busy)return;
  }
  watch.reset();
  const ok=await panel.change('screen_unlock',code);
  if(!ok&&alternate&&watch.isConnected)usePin();
 };
 if(config)config.onsubmit=async event=>{
  event.preventDefault();
  if(panel.busy||!panel.canManageModule(28)||panel.managedModule!==28)return;
  const entity=config.elements.entity.value,enabled=config.elements.enabled.checked;
  const alert=config.querySelector('[role=alert]');
  if(enabled&&!entity){alert.textContent=t('Kies een beschikbare televisie in Home Assistant');return;}
  const limits={},used=new Set();
  for(const person of config.querySelectorAll('[data-tv-member]')){
   const id=person.dataset.tvMember,minutes=Number(person.elements.minutes.value),code=person.elements.code?.value||'';
   if((panel.demo&&minutes&&!code&&!panel.data.screen_time.limits?.[id]?.has_code)||(code&&used.has(code))){
    alert.textContent=t('Geef ieder gezinslid met kijktijd een eigen tv-code');return;
   }
   if(code)used.add(code);
   limits[id]=panel.demo?{minutes,code}:{minutes};
  }
  for(const field of config.querySelectorAll('input[type=password]'))field.value='';
  await panel.change('screen_config',{entity,enabled,limits,movie_admin:config.elements.movie_admin.value});
 };
}
