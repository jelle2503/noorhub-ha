// The dashboard owns browser media. Home Assistant owns each receiver independently.
const icons = {
 music:'M9 17V5l12-2v12M9 9l12-2M9 17a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0M21 15a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0',
 speaker:'M5 5Q5 2 8 2H16Q19 2 19 5V19Q19 22 16 22H8Q5 22 5 19ZM16 14a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 6h.1',
 pause:'M9 5V19M15 5V19',resume:'M7 4l12 8-12 8z',stop:'M6 6h12v12H6z',
 volume:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
 close:'M6 6l12 12M6 18L18 6'
};
const svg=(key,n=18)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${key==='pause'?3:1.75}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
const labels={masjid:'Masjid Connect',quran:'Quran Studio',verse_schedule:'Quran Studio',radio:'Live Quran Radio',hifz:'Hifz Academy',dua:'Dua Library',adhkar:'Adhkar',journey:'Quran Journey',ayah:'Ayah of the Day',kids:'NoorHub Kids',live:'NoorHub Live'};
const radioName={all:'Hafs',mujawwad:'Mujawwad',warsh:'Warsh'};
const lex={
 en:['Listening now','Other device','Speaker in use','The adhan is protected','This stream is no longer available'],
 de:['Jetzt aktiv','Anderes Gerät','Lautsprecher belegt','Der Adhan ist geschützt','Dieser Stream ist nicht mehr verfügbar'],
 fr:['En écoute','Autre appareil','Enceinte occupée','L’adhan est protégé','Ce flux n’est plus disponible'],
 es:['En reproducción','Otro dispositivo','Altavoz ocupado','El adhan está protegido','Esta transmisión ya no está disponible'],
 tr:['Şimdi dinleyenler','Başka cihaz','Hoparlör kullanımda','Ezan koruma altında','Bu yayın artık mevcut değil'],
 ar:['يستمع الآن','جهاز آخر','مكبر الصوت مشغول','الأذان محمي','لم يعد هذا البث متاحًا'],
 id:['Sedang mendengarkan','Perangkat lain','Speaker sedang digunakan','Azan dilindungi','Siaran ini tidak lagi tersedia'],
 ur:['ابھی سن رہے ہیں','دوسرا آلہ','اسپیکر مصروف ہے','اذان محفوظ ہے','یہ نشریات اب دستیاب نہیں ہیں'],
 nl:['Nu te horen','Ander apparaat','Speaker is bezet','De adhan is beschermd','Deze stream is niet meer beschikbaar']
};

export class Listening {
 static css=`
 .nh-listening{display:flex;position:relative;flex:none}
 .nh-listening[hidden],.nh-streams[hidden]{display:none}
 .nh-listening button{font:inherit;min-height:44px;min-width:44px;border-radius:26px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;background:var(--nh-card);color:var(--nh-card-text);border:1px solid var(--nh-card-line)}
 .nh-listening button:focus-visible,.nh-listening input:focus-visible{outline:2px solid currentColor;outline-offset:2px}
 .nh-listening .nh-audio-pill{padding:4px 11px;gap:4px;font-size:14px;font-weight:650;color:var(--nh-card-accent-ink);padding-inline-start:6px;min-height:46px}
 .nh-listening .nh-audio-pill[aria-expanded=true]{border-color:var(--nh-accent);background:var(--nh-card-note)}
 .nh-audio-faces{display:flex;align-items:center;margin-inline-end:3px}
 .nh-audio-faces .nh-person-icon{width:34px;height:34px;box-shadow:0 0 0 2px var(--nh-card)}
 .nh-audio-face{position:relative;display:inline-flex;flex:none;border-radius:50%}
 .nh-audio-face+.nh-audio-face{margin-inline-start:-10px}
 .nh-audio-face:has(.nh-gold-plus){z-index:2}
 .nh-listening .nh-audio-status{position:absolute;inset-inline-start:25px;bottom:-3px;z-index:3;min-width:24px;min-height:24px;padding:2px;color:var(--nh-card-accent-ink);border-color:currentColor;box-shadow:0 0 0 2px var(--nh-card)}
 .nh-listening .nh-audio-status svg,.nh-stream-status svg{width:18px;height:18px;pointer-events:none}
 .nh-listening .nh-stream-status{gap:7px;max-width:100%;font-size:13px;border:0;color:var(--nh-card-accent-ink);text-align:start;background:transparent}
 @media(max-width:600px){.nh-listening .nh-audio-status{inset-inline-start:21px}}
 .nh-listening:has(.nh-audio-face+.nh-audio-face) .nh-audio-status{inset-inline-start:-2px}
 .nh-listening .nh-audio-pill{overflow:visible}
 .nh-gold-plus{position:absolute;inset:-1px;display:grid;place-items:center;pointer-events:none;color:var(--nh-listen-gold,#f8cc6f);isolation:isolate}
 .nh-gold-plus svg{grid-area:1/1;width:22px;height:22px;filter:drop-shadow(0 1px 2px #33240488) drop-shadow(0 0 4px #f6be4866);animation:nh-plus-flight 1.7s ease-out both}
 .nh-gold-plus::before{content:'';position:absolute;inset:-1px;border-radius:50%;border:2px solid currentColor;box-shadow:0 0 10px #f6be4855;animation:nh-plus-glow 1.65s ease-out both}
 .nh-gold-plus i{grid-area:1/1;opacity:0;width:8px;height:8px;background:currentColor;clip-path:polygon(50% 0,65% 35%,100% 50%,65% 65%,50% 100%,35% 65%,0 50%,35% 35%);animation:nh-plus-dust 1.1s .11s ease-out both}
 .nh-gold-plus i:last-child{--side:14px;animation-delay:.26s}
 :host([data-nh-motion=calm]) .nh-gold-plus svg{--travel:-40px;animation-duration:2.1s}
 :host([data-nh-motion=calm]) .nh-gold-plus i,:host([data-nh-motion=off]) .nh-gold-plus{display:none}
 @keyframes nh-plus-flight{0%{opacity:0;transform:translateY(-10px) scale(.5)}24%{opacity:1;transform:translateY(-29px) scale(1.05)}65%{opacity:1}100%{opacity:0;transform:translateY(var(--travel,-57px)) scale(.9)}}
 @keyframes nh-plus-dust{0%{opacity:0;transform:translateY(-12px) scale(.4)}35%{opacity:1}100%{opacity:0;transform:translate(var(--side,-16px),-46px) scale(.7)}}
 @keyframes nh-plus-glow{0%,100%{opacity:0}22%,52%{opacity:1}}
 .nh-streams{position:fixed;z-index:1100;isolation:isolate;width:min(410px,calc(100vw - 20px));padding:6px 15px 10px;background:var(--nh-card);color:var(--nh-card-text);border-radius:18px;border:1px solid var(--nh-card-line);box-shadow:0 12px 42px #0004;overflow:auto;overscroll-behavior:contain;text-align:start;font-size:14px;line-height:1.45}
 .nh-streams header,.nh-stream-row,.nh-streams label,.nh-stream-place{display:flex;align-items:center;gap:8px}
 .nh-streams header{color:var(--nh-card-accent-ink);position:sticky;top:-6px;background:var(--nh-card);padding-block:3px;z-index:1}
 .nh-streams header button{margin-inline-start:auto;border-color:transparent}
 .nh-stream-row{gap:7px;flex-wrap:wrap;border-top:1px solid var(--nh-card-line);padding:11px 0}
 .nh-stream-row .nh-person-icon{width:38px;height:38px}
 .nh-stream-text{flex:1;min-width:80px;overflow-wrap:anywhere}
 .nh-stream-text strong{display:block;font-size:15px}
 .nh-stream-place,.nh-stream-text small{color:var(--nh-card-muted);font-size:12px}
 .nh-stream-place svg,.nh-streams label svg{color:var(--nh-card-accent-ink);flex:none}
 .nh-streams label{width:100%;margin-inline-start:45px;font-size:12px;font-variant-numeric:tabular-nums}
 .nh-streams input[type=range]{margin:0;min-width:0;flex:1;height:32px;accent-color:var(--nh-action)}
 .nh-streams output{min-width:4ch}
 .nh-signal{display:flex;align-items:center;justify-content:center;gap:3px;width:42px}
 .nh-signal i{background:var(--nh-card-accent-ink);width:3px;height:16px;border-radius:4px}
 .nh-signal i:nth-child(odd){height:8px}.nh-signal i:nth-child(3){height:21px}
 :host(:is([data-nh-motion=lively],[data-nh-motion=calm])) .nh-signal[data-playing] i{animation:nh-sound 1s ease-in-out infinite alternate}
 :host([data-nh-motion=calm]) .nh-signal[data-playing] i{animation-duration:2.6s}
 .nh-signal[data-playing] i:nth-child(2n){animation-delay:-.71s!important}.nh-signal[data-playing] i:nth-child(3){animation-delay:-.35s!important}
 @keyframes nh-sound{from{transform:scaleY(.38)}to{transform:scaleY(1)}}
 @media(max-width:600px){.top:has(.nh-listening:not([hidden])){flex-wrap:wrap;row-gap:8px}.top .inbox-actions{margin-inline-start:auto}.nh-listening .nh-audio-pill{min-height:44px;padding-inline:5px 8px}.nh-audio-faces .nh-person-icon{width:30px;height:30px}}
 @media(max-width:380px){.nh-streams{padding-inline:10px}.nh-stream-row{gap:5px}.nh-streams label{margin-inline-start:0}}
 `;
 constructor(panel,translate,escape,chapters){
  this.p=panel;this.t=translate;this.esc=escape;this.chapters=chapters;
  this.ids=new WeakMap();this.seq=0;this.media=new Map();
 }
 get words(){return lex[this.p.locale]||lex.en}
 message(error){
  const msg=error?.message||String(error),i=lex.nl.indexOf(msg);
  return i>=0?this.words[i]:this.t(msg);
 }
 connect(connection){
  if(this.connection===connection)return;
  this.disconnect();
  if(!connection?.subscribeMessage)return;
  this.connection=connection;
  connection.subscribeMessage(view=>{
   if(this.connection===connection)this.accept(view);
  },{type:'noorhub/listening'}).then(stop=>{
   if(this.connection!==connection){stop();return;}
   this.off=stop;this.shared='[]';this.tick();
  }).catch(()=>{if(this.connection===connection)this.connection=null});
 }
 disconnect(){
  const family=this.p.data?.household;
  if(this.connection&&family?.automatic_statuses){
   delete family.automatic_statuses;
   if(this.p.isConnected)this.p.profilesUI.syncStatuses();
  }
  this.close();this.off?.();this.off=null;this.connection=null;this.shared=null;
  this.media.clear();
 }
 accept(view){
  const p=this.p;
  if(!p.isConnected||!p.data||!Array.isArray(view?.items))return;
  if(view.profile!==p.data.household?.active){
   if(view.profile)return;
   this.close();
  }
  p.data.listening=view.items;
  if(view.activities&&p.data.household){
   p.data.household.automatic_statuses=view.activities;
   p.profilesUI.syncStatuses();
  }
  this.tick();
 }
 async send(action,value){
  const p=this.p,member=p.member;
  const result=await p.request(action,value);
  if(p.member===member)this.accept(result);
 }
 remote(row,op,level){
  const value={speaker:row.speaker,token:row.token,op};
  if(op==='volume')value.level=level;
  return this.send('audio_control',value);
 }
 local(){
  const p=this.p,f=p.data.household,items=[],seen=new Set();
  this.media.clear();
  const add=(a,route,extra={})=>{
   if(!a||seen.has(a)||a.ended||a.error||a.muted||p.adhanPause?.saved?.has(a)||p.adhanPause?.active)return;
   // Pausing a live mosque stream closes the connection. Its controls remain usable.
   if(route!=='masjid'&&((!a.currentSrc&&!a.getAttribute?.('src'))||(a.paused&&!a.currentTime)))return;
   seen.add(a);
   if(!this.ids.has(a))this.ids.set(a,++this.seq);
   const id=this.ids.get(a);
   this.media.set(id,a);
   items.push({local:id,route,...extra,own:true,avatar:f.avatars?.[f.active]??0,name:f.members[f.active],
    volume:a.volume,state:a.paused?'paused':'playing',features:1|4096|16384});
  };
  if(p.radio.playing&&!p.radio.adhanStation){
   const {track}=p.radio.current(p.radio.playing);
   add(p.radio.audio,'radio',{station:p.radio.playing,title:[track?.title,track?.voice].filter(Boolean).join(' · ')});
  }
  for(const [id,card] of p.cards){
   const audio=card.ui?.audio;
   const match=audio?.src?.match(/(?:\/|-)(\d{3})(?:-|(?:\d{3})?\.mp3$)/);
   const session=[...(card.sessions?.values?.()||[])].find(item=>item.url===audio?.src);
   const chapter=Number(session?.track?.[0]||match?.[1]);
   add(audio,id===19?'ayah':id===12?'hifz':'quran',chapter>=1&&chapter<=114?{chapter}:{});
   add(card.practice?.audio,'hifz');
  }
  for(const w of p.duaPlayer.widgets.values())add(w.ui.audio,'dua',{entry:w.entry});
  for(const reader of [p.mushaf,p.journey?.planReader]){
   if(reader?.audio)add(reader.audio,'quran',{chapter:reader.player.row?.surah,title:reader.player.title});
  }
  add(p.journey?.audio,'journey');add(p.kidsCourse?.audio,'kids');
  add(p.livePlayer.session?.video,'live',{title:p.livePlayer.current?.name});
  const mosque=p.masjid?.player;
  if(mosque?.state==='playing'||mosque?.state==='paused')add(mosque.audio,'masjid',{title:mosque.name,station:mosque.id});
  return items;
 }
 share(items){
  if(!this.off||this.sharing||this.p._hass?.connected===false||Date.now()<(this.retryAfter||0))return;
  // Only public station identifiers travel with household presence.
  const value=items.filter(r=>r.volume>0&&(!['radio','masjid'].includes(r.route)||r.state==='paused'||this.canGlow(r)))
   .slice(0,10).map(({route,state,chapter,station})=>({route,state,
    ...(chapter==null?{}:{chapter}),...(station==null?{}:{station})}));
  const signature=JSON.stringify(value);
  if(this.shared===signature)return;
  const connection=this.connection,member=this.p.member;
  this.sharing=true;
  this.p.request('audio_presence',value).then(()=>{
   if(this.connection===connection&&member===this.p.member)this.shared=signature;
  }).catch(()=>{this.retryAfter=Date.now()+10000}).finally(()=>{this.sharing=false});
 }
 // Visual feedback only. Never submit scores or start playback on interaction.
 mount(){
  this.lastTouch=Date.now();
  this.p.addEventListener('pointerdown',this.touch,true);
  window.addEventListener('focus',this.returned);
  window.addEventListener('pageshow',this.returned);
  document.addEventListener('visibilitychange',this.returned);
 }
 unmount(){
  this.p.removeEventListener('pointerdown',this.touch,true);
  window.removeEventListener('focus',this.returned);
  window.removeEventListener('pageshow',this.returned);
  document.removeEventListener('visibilitychange',this.returned);
  this.stopPlus();this.disconnect();
 }
 stopPlus(){
  clearTimeout(this.plusTimer);
  this.el?.querySelector('.nh-gold-plus')?.remove();
 }
 returned=()=>{
  if(document.hidden){this.stopPlus();return;}
  this.lastTouch=Date.now();
  this.tick();
  this.plus('return');
 }
 touch=e=>{
  const now=Date.now(),idle=now-this.lastTouch>25000;
  this.lastTouch=now;
  if(!this.el||e.composedPath().includes(this.el))return;
  if(idle||now-(this.lastPlus||0)>8000)this.plus(idle?'return':'touch');
 }
 nextMoment(){
  const calm=this.p.dataset.nhMotion==='calm';
  return Date.now()+(calm?75000:35000)*(1+Math.random());
 }
 canGlow(r){
  if(r.state!=='playing'||r.quiet||r.volume===0||this.p.adhanPause?.active)return false;
  const audio=this.media.get(r.local);
  if(r.local)return !!audio&&!audio.muted&&audio.volume>0&&!audio.paused&&!audio.ended&&audio.readyState>=2;
  const state=this.p._hass?.states?.[r.speaker];
  return !state||(!state.attributes?.is_volume_muted&&state.attributes?.volume_level!==0&&
   !['paused','off','unavailable','unknown'].includes(state.state));
 }
 updatePlus(){
  const faces=[...this.el.querySelectorAll('.nh-audio-face')];
  let newlyPlaying;
  const keys=new Set();
  for(const face of faces){
   const key=face.dataset.person;
   if(this.rows.some(r=>this.key(r)===key&&this.canGlow(r))){
    keys.add(key);
    if(!this.playingKeys?.has(key))newlyPlaying??=face;
   }else face.querySelector('.nh-gold-plus')?.remove();
  }
  this.playingKeys=keys;
  if(!keys.size){this.nextPlus=0;return;}
  if(newlyPlaying||!this.nextPlus||Date.now()>=this.nextPlus){
   this.nextPlus=this.nextMoment();
   this.plus('listen',newlyPlaying);
  }
 }
 key(r){return JSON.stringify([r.name,r.avatar]);}
 plus(reason,preferred){
  const now=Date.now(),motion=this.p.dataset.nhMotion;
  if(!['calm','lively'].includes(motion)||document.hidden||!this.el?.isConnected||
     this.p._hass?.connected===false||now-(this.lastPlus||0)<(reason==='tap'?450:2200))return;
  const targets=Array.from(this.el.querySelectorAll('.nh-audio-face')).filter(el=>
   this.rows?.some(r=>this.key(r)===el.dataset.person&&this.canGlow(r)));
  if(!targets.length||preferred&&!targets.includes(preferred))return;
  const face=preferred||targets[(this.turn||0)%targets.length];
  const rect=face.getBoundingClientRect();
  if(!rect.width||rect.bottom<=0||rect.top>=innerHeight)return;
  this.turn=targets.indexOf(face)+1;this.lastPlus=now;
  this.stopPlus();
  const badge=document.createElement('span');
  badge.className='nh-gold-plus';badge.setAttribute('aria-hidden','true');
  if(rect.top<49)badge.style.setProperty('--travel','-33px');
  badge.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round"><path d="M4 12H20M12 4V20"/></svg><i></i><i></i>';
  face.append(badge);
  this.plusTimer=setTimeout(()=>badge.remove(),motion==='calm'?2150:1760);
 }
 tick(){
  const p=this.p,f=p.data?.household;
  if(!f||!p.isConnected)return;
  const local=this.local();
  this.share(local);
  const el=p.shadowRoot.querySelector('.nh-listening');
  if(!el)return;
  if(el!==this.el){
   this.close();this.el=el;this.stamp=null;
   el.onclick=this.click;el.oninput=this.input;el.onchange=this.change;
   el.onpointermove=this.hold;el.onkeydown=this.hold;el.onfocusin=this.hold;
   el.onpointerdown=e=>{this.dragging=e.target.type==='range';this.hold()};
   el.onpointerup=el.onpointercancel=()=>{this.dragging=false};
  }
  const speakers=new Map((p.data.catalog?.speakers||[]).map(s=>[s.id,s.name||s.id]));
  const rows=[...(p.data.listening||[]).filter(r=>!r.speaker||speakers.has(r.speaker)),...local];
  const status=p.profilesUI.statusCode(f.active);
  const stamp=JSON.stringify([f.active,p.locale,status,rows,rows.map(r=>speakers.get(r.speaker))]);
  if(this.dragging)return;
  if(this.stamp===stamp){this.updatePlus();return;}
  this.stamp=stamp;this.rows=rows;
  if(!rows.length){this.close();this.playingKeys=null;this.stopPlus();el.replaceChildren();el.hidden=true;return;}
  el.hidden=false;
  const h=this.esc,faces=new Map();
  // Only identify the current listener by the service's own flag, never by display name.
  const own=rows.find(r=>r.own);
  const caption=h(p.profilesUI.statusCaption()),icon=status?p.profilesUI.statusIcon(status):'';
  for(const r of own?[own,...rows.filter(item=>item!==own)]:rows){
   const key=this.key(r);
   faces.set(key,`<span class="nh-audio-face" data-person="${h(key)}">${p.profilesUI.icon(r.avatar)}</span>`);
  }
  const title=h(this.words[0]),wasOpen=this.open;
  const focus=p.shadowRoot.activeElement?.dataset?.focus;
  const scroll=el.querySelector('.nh-streams')?.scrollTop||0;
  el.innerHTML=`<button type="button" class="nh-audio-pill" aria-haspopup="dialog" aria-controls="nh-stream-list" aria-expanded="${!!wasOpen}" aria-label="${title} · ${rows.length}" data-op="open" data-focus="pill"><span class="nh-audio-faces">${[...faces.values()].slice(0,3).join('')}</span>${svg('music')}${rows.length}</button>
    ${own&&icon?`<button type="button" class="nh-audio-status" data-op="status" data-focus="status" title="${caption}" aria-label="${caption}" aria-haspopup="dialog">${icon}</button>`:''}
    <div class="nh-streams" id="nh-stream-list" role="dialog" aria-label="${title}" ${wasOpen?'':'hidden'}>
    <header>${svg('music')}<strong>${title}</strong><button type="button" data-op="close" data-focus="close" aria-label="${h(this.t('Sluiten'))}">${svg('close')}</button></header>
    <button class="nh-stream-status" type="button" data-op="status" data-focus="my-status" aria-haspopup="dialog">${icon}${caption}</button>
    ${rows.map((r,i)=>this.row(r,i,speakers)).join('')}</div>`;
  this.updatePlus();
  if(wasOpen){this.position();el.querySelector('.nh-streams').scrollTop=scroll;}
  if(focus)Array.from(el.querySelectorAll('[data-focus]')).find(b=>b.dataset.focus===focus)?.focus({preventScroll:true});
 }
 row(r,i,speakers){
  const h=this.esc,t=this.t,p=this.p,art=p.profilesUI.icon(r.avatar);
  const title=r.title||(r.chapter&&this.chapters[r.chapter-1]+(r.verse?' · '+r.verse:''))||
     (r.entry&&p.data.learning?.duas?.find(d=>d.id===r.entry)?.title)||radioName[r.station];
  const module=t(labels[r.route]||'Audio');
  const room=r.speaker?speakers.get(r.speaker):r.local?t('Dit apparaat'):this.words[1];
  const paused=r.state==='paused',op=paused?'resume':'pause';
  const person=r.name==='Mijn profiel'?t(r.name):r.name;
  const name=[person,title||module,room].join(' · ');
  const action=(key,label)=>`<button type="button" data-op="${key}" data-focus="${key}-${i}" aria-label="${h(t(label)+' · '+name)}">${svg(key)}</button>`;
  const features=r.token||r.local?r.features:0;
  const level=Number.isFinite(r.volume)?Math.round(100*r.volume):null;
  return `<div class="nh-stream-row" data-index="${i}">${art}<div class="nh-stream-text">
   <small><bdi>${h(person)}</bdi>${title?' · '+h(module):''}</small>
   <strong dir="auto">${h(title||module)}</strong>
   <span class="nh-stream-place">${svg('speaker',15)}<bdi>${h(room)}</bdi>${paused?' · '+h(t('Gepauzeerd')):r.state==='starting'?' …':''}</span></div>
   ${features&(paused?16384:1)?action(op,paused?'Hervatten':'Pauzeren'):''}
   ${features&4096?action('stop','Stop'):''}
   ${!features?`<span aria-hidden="true" class="nh-signal" ${r.state==='playing'?'data-playing':''}><i></i><i></i><i></i><i></i><i></i></span>`:''}
   ${features&&level!==null?`<label>${svg('volume',16)}<input data-focus="volume-${i}" type="range" min="0" max="100" step="1" value="${level}" aria-label="${h(t('Volume')+' · '+name)}"><output>${level}%</output></label>`:''}</div>`;
 }
 position=()=>{
  if(!this.open)return;
  const button=this.el.querySelector('.nh-audio-pill'),box=this.el.querySelector('.nh-streams');
  if(!button?.isConnected||!box){this.close();return;}
  const rect=button.getBoundingClientRect(),width=document.documentElement.clientWidth;
  const bottom=Math.max(0,innerHeight-rect.bottom-20),up=bottom<215&&rect.top>bottom;
  box.style.maxHeight=Math.min(490,up?rect.top-18:bottom)+'px';
  const start=this.p.dir==='rtl'?rect.left:rect.right-box.offsetWidth;
  box.style.left=Math.max(10,Math.min(start,width-box.offsetWidth-10))+'px';
  box.style.top=Math.max(8,up?rect.top-box.offsetHeight-8:rect.bottom+8)+'px';
 }
 hold=()=>{
  if(!this.open)return;
  clearTimeout(this.timer);
  this.timer=setTimeout(()=>this.close(),15000);
 }
 outside=e=>{if(!e.composedPath().includes(this.el))this.close()};
 escape=e=>{if(e.key==='Escape'){e.preventDefault();this.close(true)}};
 show(){
  this.open=true;this.el.querySelector('.nh-streams').hidden=false;
  this.el.querySelector('.nh-audio-pill').setAttribute('aria-expanded','true');
  this.position();this.hold();
  document.addEventListener('pointerdown',this.outside,true);
  document.addEventListener('focusin',this.outside,true);
  document.addEventListener('keydown',this.escape,true);
  window.addEventListener('resize',this.position);
  window.addEventListener('scroll',this.position,true);
 }
 close(focus=false){
  this.dragging=false;
  if(!this.open)return;
  this.open=false;clearTimeout(this.timer);
  const popup=this.el.querySelector('.nh-streams'),b=this.el.querySelector('.nh-audio-pill');
  if(popup)popup.hidden=true;
  b?.setAttribute('aria-expanded','false');
  if(focus)b?.focus({preventScroll:true});
  document.removeEventListener('pointerdown',this.outside,true);
  document.removeEventListener('focusin',this.outside,true);
  document.removeEventListener('keydown',this.escape,true);
  window.removeEventListener('resize',this.position);
  window.removeEventListener('scroll',this.position,true);
 }
 input=e=>{
  if(e.target.type==='range')e.target.nextElementSibling.textContent=e.target.value+'%';
 }
 change=e=>{
  if(e.target.type==='range')this.run(e.target,'volume',e.target.valueAsNumber/100);
 }
 click=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const op=b.dataset.op;
  if(op==='status'){this.close();this.p.profilesUI.show('profile_status');return;}
  if(op==='open')this.plus('tap',e.target.closest('.nh-audio-face'));
  if(op==='open'||op==='close'){if(this.open)this.close(true);else this.show();return;}
  this.run(b,op);
 }
 async run(button,op,level){
  const r=this.rows[Number(button.closest('[data-index]').dataset.index)],p=this.p;
  this.hold();
  if(!r||button.disabled)return;
  button.disabled=true;
  try{
   if(r.local){
    const a=this.media.get(r.local);
    if(!a||p.adhanPause?.active)return;
    if(op==='volume'){a.volume=level;if(a===p.radio.audio)p.radio.level=level;}
    if(r.route==='masjid'&&op!=='volume'){
     if(p.masjid.player?.audio!==a)return;
     if(op==='stop')p.masjid.stop();
     if(op==='pause')p.masjid.pause();
     if(op==='resume')p.masjid.listen(p.masjid.player.id);
     return;
    }
    if(a===p.radio.audio&&(op==='pause'||op==='resume')){
     p.radio.manualPause=op==='pause';
     if(op==='resume'){p.radio.start=null;p.radio.tick();return;}
    }
    if(op==='pause')a.pause();
    if(op==='resume'){await a.play();if(r.route==='quran')p.trackListening(a,'listen');}
    if(op==='stop'){
     const reader=[p.mushaf,p.journey?.planReader].find(item=>item?.audio===a);
     if(reader)reader.player.stop();
     else if(a===p.radio.audio)await p.radio.stop();
     else if(a===p.livePlayer.session?.video)p.livePlayer.close();
     else{a.pause();a.currentTime=0;}
    }
   }else if(r.token){
    await this.remote(r,op,level);
    if(r.route==='quran')p.refreshQuranState();
    if(r.route==='radio')p.radio.tick();
    if(r.route==='dua'||r.route==='hifz')p.load(true);
   }
  }catch(error){p.toast(this.message(error));}
  finally{button.disabled=false;this.stamp=null;this.tick();}
 }
}
