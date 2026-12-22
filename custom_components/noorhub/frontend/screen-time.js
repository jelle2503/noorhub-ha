// Screen time controls are outside the profile switcher. A TV code only starts viewing.
export function screenCard(panel, edit, esc, t){
 const d=panel.data,info=d.screen_time;
 if(!info?.visible)return '';
 const family=d.household,admin=panel.profilesUI.admin;
 if(edit&&admin){
  const devices=info.devices||[];
  const enabled=info.enabled;
  return `<form data-screen-config class="vstack">
   <p class="note">${t('De daglimiet begint om 06:00 uur opnieuw. Tot die tijd telt kijken na middernacht mee voor de vorige dag.')}</p>
   <label class="field">${t('Televisie')}<select name="entity">
    <option value="">${t('Niet ingesteld')}</option>
    ${devices.map(tv=>`<option value="${esc(tv.id)}" ${tv.id===info.entity?'selected':''}>${esc(tv.name)} · ${esc(tv.id)}</option>`).join('')}</select>
   </label>
   <label class="row"><input type="checkbox" name="enabled" ${enabled?'checked':''}>${t('Schermtijd bewaken')}</label>
   <small>${t('Bij inschakelen of opslaan stopt een lopende kijksessie. Gebruik voor elk gezinslid een andere tv-code van 4 tot 8 cijfers.')}</small>
   ${panel.demo?'<p class="note">'+t('Gebruik in de demo alleen verzonnen codes.')+'</p>':''}
   ${Object.keys(family.members).map(key=>{
    const row=info.limits?.[key];
    return `<fieldset class="screen-person" data-tv-member="${esc(key)}"><legend><span class="row">${panel.profilesUI.avatar(key)}<bdi data-i18n-skip>${esc(panel.profilesUI.name(key))}</bdi></span></legend>
    <div class="grid"><label class="field">${t('Minuten per dag')}<input type="number" name="minutes" min="0" max="1440" step="1" value="${row?.minutes||0}" required></label>
    <label class="field">${t('Persoonlijke tv-code')}<input type="password" inputmode="numeric" name="code" maxlength="8" autocomplete="new-password" pattern="[0-9]{4,8}" placeholder="${t(row?.has_code?'Leeg laten om te behouden':'4–8')}"></label></div>
    ${row?.minutes?`<small>${t('Vandaag over')} · ${Math.ceil(row.remaining/60)} min</small>`:''}</fieldset>`;
   }).join('')}
   <p role="alert"></p><button class="btn primary" type="submit">${t('Opslaan')}</button></form>`;
 }
 if(!info.enabled)return admin?panel.button('Schermtijd instellen','module_settings',28,'primary'):'';
 const movie=info.movie,canStart=admin&&info.can_movie&&!movie&&info.available&&!info.blocked&&!info.problem;
 const status=info.problem?'Uitschakelen mislukt':!info.available?'Televisie niet bereikbaar':info.blocked?'Family Focus is actief':movie?'Filmavond actief':info.watching?'Kijktijd loopt':info.unlocked?'Zet de tv binnen twee minuten aan':'Televisie vergrendeld';
 const remaining=info.unlocked?info.seconds:info.mine;
 const duration=seconds=>[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
 return `<div data-tv-watch class="vstack"><div class="screen-state">
   <div><small>${t('TV-schermtijd')}</small><strong role="status">${t(status)}</strong></div>
   ${remaining!=null?`<div><small>${t(movie?'Filmavond':'Vandaag over')}</small><b data-tv-left dir="ltr">${duration(remaining)}</b></div>`:''}</div>
   <small class="muted">${t('Nieuw dagtegoed om 06:00')}</small>
   ${family?.linked&&!info.own_control?'':info.unlocked?panel.button(movie?'Filmavond beëindigen':'Kijken beëindigen','screen_lock','','primary'):
    info.available&&!info.blocked?`<form data-screen-code class="row">
     <label class="field">${t('Persoonlijke tv-code')}<input name="code" type="password" inputmode="numeric" autocomplete="off" minlength="4" maxlength="8" required pattern="[0-9]{4,8}" placeholder="••••"></label>
     <button type="submit" class="btn primary">${t('Tv vrijgeven')}</button></form>`:''}
   ${canStart?`<details class="tv-movie" data-editor="tv-movie"><summary>
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M7 4v16M17 4v16M2 9h5m-5 6h5M17 9h5m-5 6h5M10 9l4 3-4 3z"/></svg>
    ${t('Filmavond')}</summary>
    <form data-screen-movie class="vstack"><small>${t('Samen kijken zonder persoonlijk tegoed te gebruiken. De tv vergrendelt bij uitzetten, uiterlijk om 06:00.')}</small>
     <div class="movie-times">${[60,120,180,0].map(m=>`<label><input type="radio" name="minutes" value="${m}" ${m===120?'checked':''}><span>${m?m+' min':t('Tot 06:00')}</span></label>`).join('')}</div>
     <button type="submit" class="btn primary">${t('Tv ontgrendelen')}</button>
    </form></details>`:movie?`<small>${t('Samen kijken zonder persoonlijk tegoed te gebruiken. De tv vergrendelt bij uitzetten, uiterlijk om 06:00.')}</small>`:''}
   ${panel.demo?`<div class="note">${t('Gebruik in de demo alleen verzonnen codes.')} ${panel.button(info.watching?'Demo-tv uit':'Demo-tv aan','screen_demo','','small')}</div>`:''}
   <p role="alert"></p>
   </div>`;
}

export function bindScreen(panel, t){
 const root=panel.shadowRoot;
 const watch=root.querySelector('[data-screen-code]'),config=root.querySelector('[data-screen-config]');
 const movie=root.querySelector('[data-screen-movie]');
 if(movie)movie.onsubmit=async event=>{
  event.preventDefault();
  if(!panel.busy)await panel.change('screen_movie',Number(movie.elements.minutes.value));
 };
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
   const id=person.dataset.tvMember,minutes=Number(person.elements.minutes.value),code=person.elements.code.value;
   if((minutes&&!code&&!panel.data.screen_time.limits?.[id]?.has_code)||(code&&used.has(code))){
    alert.textContent=t('Geef ieder gezinslid met kijktijd een eigen tv-code');return;
   }
   if(code)used.add(code);
   limits[id]={minutes,code};
  }
  for(const field of config.querySelectorAll('input[type=password]'))field.value='';
  if(await panel.change('screen_config',{entity,enabled,limits})&&enabled){
   panel.page='family';panel.render();
   panel.shadowRoot.querySelector('[data-module="28"]')?.scrollIntoView({block:'center'});
  }
 };
}
