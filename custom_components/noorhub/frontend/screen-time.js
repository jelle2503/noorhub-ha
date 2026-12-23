// Screen time controls are outside the profile switcher. A TV code only starts viewing.
export function screenCard(panel, edit, esc, t){
 const d=panel.data,info=d.screen_time;
 if(!info?.visible)return '';
 const family=d.household,admin=panel.profilesUI.admin;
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
   <small>${t('Beheerders wijs je toe bij Instellingen → Gezinsprofielen.')}</small>
   <small>${t(panel.demo?'Bij inschakelen of opslaan stopt een lopende kijksessie. Gebruik voor elk gezinslid een andere tv-code van 4 tot 8 cijfers.':'Opslaan stopt een lopende kijksessie. Elk gezinslid stelt de eigen pincode in bij Instellingen.')}</small>
   ${panel.demo?'<p class="note">'+t('Gebruik in de demo alleen verzonnen codes.')+'</p>':''}
   ${Object.keys(family.members).map(key=>{
    const row=info.limits?.[key];
    return `<fieldset class="screen-person" data-tv-member="${esc(key)}"><legend><span class="row">${panel.profilesUI.avatar(key)}<bdi data-i18n-skip>${esc(panel.profilesUI.name(key))}</bdi></span></legend>
    <div class="grid"><label class="field">${t('Minuten per dag')}<input type="number" name="minutes" min="0" max="1440" step="1" value="${row?.minutes||0}" required></label>
    ${panel.demo?`<label class="field">${t('Persoonlijke tv-code')}<input type="password" inputmode="numeric" name="code" maxlength="8" autocomplete="new-password" pattern="[0-9]{4,8}" placeholder="${t(row?.has_code?'Leeg laten om te behouden':'4–8')}"></label>`:
     `<small data-pin-state>${t(info.personal?.includes(key)?'Persoonlijke pincode ingesteld':row?.has_code?'Bestaande tv-code actief':'Nog geen persoonlijke pincode')}</small>`}</div>
    ${row?.minutes?`<small>${t('Vandaag over')} · ${Math.ceil(row.remaining/60)} min</small>`:''}</fieldset>`;
   }).join('')}
   <p role="alert"></p><button class="btn primary" type="submit">${t('Opslaan')}</button></form>`;
 }
 if(!info.enabled)return admin?panel.button('Schermtijd instellen','module_settings',28,'primary'):'';
 const movie=info.movie,canStart=info.movie_ready&&!movie&&info.available&&!info.blocked&&!info.problem;
 const status=info.problem?'Uitschakelen mislukt':!info.available?'Televisie niet bereikbaar':info.blocked?'Family Focus is actief':movie?'Filmavond actief':info.watching?'Kijktijd loopt':info.unlocked?'Zet de tv binnen twee minuten aan':'Televisie vergrendeld';
 const remaining=info.unlocked?info.seconds:info.mine;
 const duration=seconds=>[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
 const people=admin?Object.keys(family.members||{}).filter(id=>info.limits?.[id]?.minutes>0):[];
 const activeId=info.watching&&!movie?people.find(id=>info.limits[id].counting):null;
 const overview=people.length?`<section class="tv-budgets" aria-label="${t('Vandaag over')}">
   <div class="tv-title"><strong>${t('Vandaag over')}</strong>
    <button class="tv-style" type="button" data-action="page" data-value="appearance">
     <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 3a9 9 0 0 0 0 18c4 0 0-5 4-5 3 0 5-1 5-5 0-5-5-8-9-8Z"/><path stroke-width="2.8" d="M7 12h.01M10 8h.01M15 8.5h.01"/></svg>
     ${t('Uiterlijk')}</button></div>
   ${people.map(id=>{
    const row=info.limits[id],active=id===activeId;
    const name=esc(panel.profilesUI.name(id)),seconds=active?info.seconds:row.remaining;
    return `<div class="tv-person" style="--tv-pct:${Math.min(100,Math.max(0,seconds/(row.minutes*60)*100))}%" ${active?'data-tv-counting':''}>
     <div class="tv-portrait">${panel.profilesUI.avatar(id)}</div>
     <div><div class="tv-who"><bdi data-i18n-skip>${name}</bdi>
       ${active?`<small role="status"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2v12l11-6Z"/></svg>${t('Kijktijd loopt')}</small>`:''}</div>
      <progress aria-label="${name}" value="${seconds}" max="${row.minutes*60}"></progress></div>
     <div class="tv-time"><b dir="ltr" data-tv-balance ${active?'data-tv-left':''}>${duration(seconds)}</b><small>${row.minutes} min</small></div>
    </div>`;
   }).join('')}
  </section>`:'';
 return `<div data-tv-watch class="vstack">${activeId?'':`<div class="screen-state">
   <div><small>${t('TV-schermtijd')}</small><strong role="status">${t(status)}</strong></div>
   ${remaining!=null?`<div><small>${t(movie?'Filmavond':'Vandaag over')}</small><b data-tv-left dir="ltr">${duration(remaining)}</b></div>`:''}</div>`}
   ${overview}
   <small class="muted">${t('Nieuw dagtegoed om 06:00')}</small>
   ${family?.linked&&!info.own_control?'':info.unlocked?panel.button(movie?'Filmavond beëindigen':'Kijken beëindigen','screen_lock','','primary'):
    info.available&&!info.blocked?`<form data-screen-code class="row">
     <label class="field">${t(panel.demo?'Persoonlijke tv-code':'Persoonlijke pincode')}<input name="code" type="password" inputmode="numeric" autocomplete="off" minlength="4" maxlength="12" required pattern="[0-9]{4,12}" placeholder="••••"></label>
     <button type="submit" class="btn primary">${t('Tv vrijgeven')}</button></form>`:''}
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
 const movie=root.querySelector('[data-screen-movie]');
 if(movie)movie.onsubmit=async event=>{
  event.preventDefault();
  if(panel.busy)return;
  const pin=movie.elements.pin.value;
  movie.elements.pin.value='';
  await panel.change('screen_movie',{minutes:Number(movie.elements.minutes.value),pin});
 };
 if(movie)movie.closest('details').ontoggle=event=>{if(!event.target.open)movie.elements.pin.value='';};
 if(watch)watch.onsubmit=async event=>{
  event.preventDefault();
  if(panel.busy)return;
  const code=watch.elements.code.value;
  watch.reset();
  await panel.change('screen_unlock',code);
 };
 if(config)config.onsubmit=async event=>{
  event.preventDefault();
  if(panel.busy)return;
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
  if(await panel.change('screen_config',{entity,enabled,limits,movie_admin:config.elements.movie_admin.value})&&enabled){
   panel.page='family';panel.render();
   panel.shadowRoot.querySelector('[data-module="28"]')?.scrollIntoView({block:'center'});
  }
 };
}
