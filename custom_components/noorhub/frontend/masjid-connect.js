const mcStyle=`<style>
.mc-station{--gold:var(--nh-card-accent-ink);border:1px solid var(--nh-card-line);border-radius:18px;background:var(--nh-card-soft);overflow:hidden;overflow-wrap:anywhere;container-type:inline-size}
.mc-station.mc-on{border-color:color-mix(in srgb,var(--gold) 48%,var(--nh-card-line))}
.mc-station .mc-top,.mc-station .mc-air,.mc-station .mc-plan{padding:14px 16px}
.mc-station .mc-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.mc-top small,.mc-plan small,.mc-station .mc-info{text-wrap:pretty;color:var(--nh-card-muted);font-size:.82em;line-height:1.45}
.mc-top strong,.mc-top small{display:block}
.mc-top>div{flex:1 1 150px}
.mc-station .mc-label{font-size:.69em;font-weight:750;color:var(--gold);letter-spacing:.08em}
.mc-station .mc-air{border-block-start:1px solid var(--nh-card-line);display:grid;gap:9px}
.mc-on .mc-air{background:radial-gradient(ellipse at 92% 20%,color-mix(in srgb,var(--gold) 15%,transparent),transparent 74%)}
.mc-station .mc-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:.88em}
.mc-station .mc-badge{display:inline-flex;align-items:center;gap:6px;border-radius:20px;padding:4px 10px;background:var(--nh-card-line);font-weight:700;font-size:.88em}
.mc-on .mc-badge{background:#a82c3d;color:#fff;letter-spacing:.08em}
.mc-on .mc-badge:before{content:'';width:7px;height:7px;background:currentColor;border-radius:50%}
.mc-station .mc-title{font:600 1.4em/1.16 Georgia,serif;letter-spacing:-.02em;text-wrap:balance}
.mc-on .mc-title{font-size:clamp(1.48em,7cqi,1.95em)}
.mc-station .signal[data-levels] i{height:var(--mc-height,var(--h))}
.mc-station .mc-controls:not(:has(button)){display:none}
.mc-station:has([data-mc-action=pause-local]) .signal{--at:100%}
@media(prefers-reduced-motion:no-preference){
 :host([data-nh-motion=calm]) .mc-station .signal[data-levels] i{transition:height 150ms ease-out}
 :host([data-nh-motion=lively]) .mc-station .signal[data-levels] i{transition:height 90ms linear}
}
.mc-station .mc-controls{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.mc-station .mc-plan{border-top:1px solid var(--nh-card-line);display:grid;gap:9px}
.mc-plan header,.mc-slot>div{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap}
.mc-slot{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:start;font-size:.9em}
.mc-slot+.mc-slot{border-top:1px solid var(--nh-card-line);padding-top:8px}
.mc-slot time{font-weight:700;font-variant-numeric:tabular-nums;color:var(--gold)}
.mc-slot>div{justify-content:flex-start;column-gap:6px;row-gap:1px}
.mc-slot small{margin-inline-start:auto}
.mc-plan summary{cursor:pointer;font-size:.86em;font-weight:600}
.mc-plan details[open] summary{margin-bottom:8px}
.mc-plan header{font-size:.87em}
.mc-station{background:var(--nh-card);border-block-start:3px solid var(--gold);border-radius:22px}
.mc-station .mc-top{background:radial-gradient(circle at 79% 50%,transparent 24px,var(--nh-card-line) 25px,transparent 26px 48px,var(--nh-card-line) 49px,transparent 50px)}
.mc-top strong{font:500 1.45em/1.28 Georgia,serif;letter-spacing:-.03em}
.mc-station .mc-hero{position:relative;isolation:isolate;overflow:hidden;padding:clamp(16px,4cqi,26px);gap:12px;background:var(--nh-art-bg);color:var(--nh-art-ink)}
.mc-hero::before,.mc-hero::after{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none}
.mc-hero::before{background:var(--garden-img) 72% 61%/cover;opacity:.92}
:host(:not([data-nh-colors=original])) .mc-hero::before{background-color:var(--nh-art-tone);background-blend-mode:luminosity;opacity:.79}
.mc-hero::after{background:linear-gradient(100deg,var(--nh-art-bg) 5%,color-mix(in srgb,var(--nh-art-bg) 89%,transparent) 39%,transparent 95%)}
:host([dir=rtl]) .mc-hero:before,:host([dir=rtl]) .mc-hero:after{transform:scaleX(-1)}
.mc-station .mc-hero .mc-title{font:500 clamp(1.7em,6.6cqi,2.4em)/1.13 Georgia,serif;letter-spacing:-.035em}
.mc-hero>div{max-width:min(76%,36em);min-width:0}
.mc-station .mc-hero .mc-info,.mc-hero small{color:inherit}
.mc-hero .mc-meta{font-size:.77em;letter-spacing:.04em}
.mc-on .mc-hero .mc-badge{background:none;padding:0;color:inherit}
.mc-on .mc-hero .mc-badge:before{background:#d33424;box-shadow:0 0 0 4px #d3342422;margin:4px}
.mc-station .mc-hero .nh-strip{width:clamp(180px,55%,340px);max-width:100%;margin:0}
.mc-station .mc-hero .signal{color:var(--nh-art-ink)}
.mc-station .mc-hero .mc-controls:empty{display:none}
.mc-station .mc-hero .mc-controls:not(:has(button)){display:none}
.mc-times,.mc-detail,.mc-summary{padding:14px 16px;display:grid;gap:8px;font-size:.92em;line-height:1.45}
.mc-summary,.mc-times small{color:var(--nh-card-muted)}
.mc-times>div,.mc-choices{display:flex;flex-wrap:wrap;gap:4px}
.mc-times>div>div{display:grid;flex:1 1 43px;padding:5px 1px;text-align:center;border-radius:11px;font-variant-numeric:tabular-nums}
.mc-times span{font-size:.78em}
.mc-times [aria-current],.mc-choices button[aria-pressed=true],.mc-choices button:hover{background:var(--nh-card-soft);color:var(--gold)}
.mc-choices{border-top:1px solid var(--nh-card-line);padding:8px}
.mc-choices button,.mc-link{display:inline-flex;justify-content:center;align-items:center;gap:7px;min-height:44px;font:inherit;font-weight:600;cursor:pointer;border:none;border-radius:12px;font-size:.88em;text-decoration:none}
.mc-choices button{flex:1 1 auto;padding:7px;color:var(--gold);background:transparent}
.mc-choices svg,.mc-link svg{flex:none}
.mc-detail{border-block-start:1px solid var(--nh-card-line);background:var(--nh-card-soft);gap:13px}
.mc-detail b,.mc-summary b{color:var(--nh-card-accent-ink)}
.mc-detail .mc-link{width:fit-content;padding:0 16px;background:var(--nh-action);color:var(--nh-on-action);font-size:1em}
@container(max-width:410px){.mc-choices button{flex-basis:44%}.mc-hero>div{max-width:94%}.mc-hero::after{background:linear-gradient(100deg,var(--nh-art-bg),color-mix(in srgb,var(--nh-art-bg) 76%,transparent) 56%,transparent)}}
</style>`;
const mcStation=id=>typeof id==='string'&&/^(?:pilot|[a-f0-9]{16})$/.test(id);
// One public level per 100 ms of source audio. No audio or credentials go to this meter.
class MasjidMeter {
 constructor(id){
  this.values=[];
  this.nodes=[];
  this.stream=new EventSource('https://masjid.noorhubhome.com/m/'+encodeURIComponent(id)+'/wave');
  this.stream.onmessage=event=>{
   const level=Number(event.data);
   if(!Number.isInteger(level)||level<0||level>100)return;
   this.values.unshift(.055+.945*level/100);
   this.draw();
   clearTimeout(this.timeout);
   this.timeout=setTimeout(()=>this.clear(),1100);
  };
  this.stream.onerror=()=>this.clear();
 }
 draw(){
  for(const node of this.nodes){
   const bars=node.children,mid=(bars.length-1)/2;
   this.values.length=Math.min(this.values.length,Math.ceil(bars.length/2));
   for(let i=0;i<bars.length;i++){
    const level=this.values[Math.floor(Math.abs(mid-i))]??.055;
    bars[i].style.setProperty('--mc-height',Math.round(level*40)+'px');
   }
  }
 }
 clear(){clearTimeout(this.timeout);this.values=[];this.draw()}
 close(){this.stream.close();this.clear();this.nodes=[]}
}
export class MasjidConnect {
 constructor(panel,escape,localize){
  this.localize=localize;
  this.meters=new Map();
  this.visible=new Set();
  this.motion=matchMedia('(prefers-reduced-motion: reduce)');
  this.syncMeters=()=>{
   const active=new Map();
   if(!document.hidden&&!this.motion.matches&&this.p.isConnected&&!this.p.demo&&
      ['calm','lively'].includes(this.p.dataset.nhMotion)&&typeof EventSource==='function'){
    for(const node of this.visible){
     if(!node.isConnected)continue;
     const id=node.dataset.levels;
     if(!active.has(id))active.set(id,[]);
     active.get(id).push(node);
    }
   }
   for(const [id,meter] of this.meters){
    if(!active.has(id)||meter.stream.readyState===2){meter.close();this.meters.delete(id)}
   }
   for(const [id,nodes] of active){
    if(!this.meters.has(id))this.meters.set(id,new MasjidMeter(id));
    const meter=this.meters.get(id);
    meter.nodes=nodes;meter.draw();
   }
  };
  this.p=panel;this.e=escape;this.tab='today';this.q='';this.next=0;
 }
 watchMeters(){
  const nodes=[...this.p.shadowRoot.querySelectorAll('.mc-station .signal[data-levels]')];
  if(!nodes.length){this.disconnectMeters();return}
  if(!this.observer){
   this.observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
     if(entry.isIntersecting&&entry.target.isConnected)this.visible.add(entry.target);
     else this.visible.delete(entry.target);
    }
    this.syncMeters();
   });
   this.motion.addEventListener?.('change',this.syncMeters);
   document.addEventListener('visibilitychange',this.syncMeters);
  }
  this.observer.disconnect();this.visible.clear();
  const ids=new Set(nodes.map(n=>n.dataset.levels));
  for(const [id,meter] of this.meters)if(!ids.has(id)){meter.close();this.meters.delete(id)}
  for(const node of nodes)this.observer.observe(node);
 }
 disconnectMeters(){
  if(!this.observer)return;
  this.observer.disconnect();this.observer=null;this.visible.clear();
  document.removeEventListener('visibilitychange',this.syncMeters);
  this.motion.removeEventListener?.('change',this.syncMeters);
  for(const meter of this.meters.values())meter.close();
  this.meters.clear();
 }
 disconnect(){
  this.disconnectMeters();
  this.stop(false);
 }
 // Keep one native player outside the frequently refreshed programme markup.
 listen(id,attempt=0){
  const p=this.p,station=this.view?.stations?.find(x=>x.id===id);
  if(!mcStation(id)||station?.live!==true||this.view.error||
     !p.isConnected||!p.data||!p.enabled(34)||this.key!==p.member||p.demo)return;
  const previous=this.player;
  this.stop(false);
  // Reuse the user-activated element on mobile, but always rejoin the live edge.
  const audio=previous?.id===id?previous.audio:new Audio();
  const player=this.player={id,name:station.name,audio,state:'loading',attempt,started:attempt>0};
  if(p.adhanPause?.active){player.state='adhan';this.paint();return}
  const current=()=>this.player===player&&!!player.events;
  const events=player.events=new AbortController();
  const on=(event,fn)=>audio.addEventListener(event,()=>{if(current())fn()},{signal:events.signal});
  const failed=err=>{
   if(!current())return;
   if(!player.started||err?.name==='NotAllowedError'||player.attempt>=3){this.pause('error');return}
   this.releaseAudio();
   player.state='recovering';
   const retry=()=>{
    if(this.player!==player||player.state!=='recovering')return;
    if(this.p.listening?.local().some(r=>r.route!=='masjid'&&r.state==='playing')){this.stop();return}
    const station=this.view?.stations?.find(x=>x.id===id);
    if(this.view?.error||station?.live==null){
     if(++player.attempt<3){this.next=0;this.tick();schedule();return}
    }else if(station.live===true)this.listen(id,player.attempt+1);
    else {this.stop();return}
    if(this.player===player){player.state='error';this.paint()}
   };
   const schedule=()=>{player.retry=setTimeout(retry,[1500,3500,7000][player.attempt])};
   schedule();this.paint();
  };
  const loading=()=>{
   if(player.state!=='loading'){player.state='loading';this.paint()}
   clearTimeout(player.timeout);
   player.timeout=setTimeout(failed,15000);
  };
  on('waiting',loading);
  on('stalled',()=>{if(audio.readyState<3)loading()});
  on('error',failed);
  on('ended',failed);
  on('pause',()=>{if(audio.paused&&!audio.ended&&!audio.error)this.pause()});
  on('playing',()=>{
   if(audio.paused)return;
   if(p.adhanPause?.active){this.pauseForAdhan();return}
   clearTimeout(player.timeout);
   player.state='playing';player.started=true;
   // A flapping connection only gets a fresh budget after sustained playback.
   clearTimeout(player.stable);
   player.stable=setTimeout(()=>{if(current()&&player.state==='playing')player.attempt=0},30000);
   p.trackListening(audio,'radio',{title:station.title,artist:station.name,album:'Masjid Connect',live:true,
    onStop:()=>{if(this.player===player)this.stop()},onResume:()=>{if(this.player===player)this.listen(id)}});
   this.paint();
  });
  loading();
  audio.src='https://masjid.noorhubhome.com/m/'+id+'/live.wav';
  try{audio.play().catch(failed)}catch{failed()}
  this.paint();
 }
 releaseAudio(){
  const player=this.player;
  if(!player)return;
  clearTimeout(player.retry);clearTimeout(player.stable);
  if(!player.events)return;
  clearTimeout(player.timeout);
  player.events.abort();player.events=null;
  player.audio.pause();
  player.audio.removeAttribute('src');
  player.audio.load();
 }
 pause(state='paused'){
  if(!this.player?.events&&this.player?.state!=='recovering')return;
  this.releaseAudio();
  this.player.state=state;
  this.paint();
 }
 stop(repaint=true){
  if(!this.player)return;
  this.releaseAudio();
  this.player=null;
  if(repaint)this.paint();
 }
 get adhanStation(){return this.player?.state==='adhan'?this.player.id:null}
 pauseForAdhan(){this.pause('adhan')}
 resumeAfterAdhan(){
  const id=this.adhanStation;
  if(!id)return;
  this.player.state='paused';
  this.listen(id);
  if(this.player?.state==='paused')this.paint();
 }
 reset(){
  this.disconnect();
  this.detail=null;this.key=this.p.member;this.busy=null;this.saving=null;this.view=null;this.next=0;this.q='';this.tab='today';this.live=false;
 }
 mount(){
  const p=this.p;
  if(this.key!==p.member)this.reset();
  const bubble=p.shadowRoot.querySelector('[data-mc-bubble]');
  if(bubble)bubble.onclick=()=>{this.tab='today';this.q='';this.detail=null;p.releaseLink('Masjid Connect')?.open();this.paint()};
  this.paint();this.tick();
 }
 markup(settings=false){
  return `<div data-mc-root="${settings?'settings':'card'}" style="min-width:0;width:100%">${this.content(settings)}</div>`;
 }
 tick(){
  const p=this.p;
  if(this.key!==p.member)this.reset();
  if(!p.data||!p.isConnected||!p.member||!p.enabled(34)){this.stop(false);return}
  if(Date.now()<this.next||this.busy)return;
  if(this.observer)this.syncMeters();
  this.next=Date.now()+15000;this.request({op:'get'});
 }
 async request(value){
  const p=this.p,key=p.member;
  if(this.busy&&value.op==='get')return;
  const token=this.busy={};
  try{
   let v;
   if(p.demo){
    v={settings:{favorites:[],home:'',auto:false,notify:false,speaker:''},stations:[{id:'pilot',name:'Moskee De Horizon',city:'Voorbeeldstad',kind:'Recitatie',language:'Arabisch',title:'Koranrecitatie',test:true,live:false,schedule:[{time:'20:00',kind:'Les',title:'Samen leren',language:'Nederlands'}]}],...this.view};
    if(value.settings)v.settings=value.settings;
   }else v=await p.request('masjid',value);
   if(p.member!==key||token!==this.busy)return;
   const home=v.stations.find(s=>s.id===v.settings.home);
   if(!v.error&&home?.live===true&&v.settings.notify&&!this.live)p.toast(`${home.name} is live · ${home.kind} · ${home.title}`);
   if(!v.error&&home?.live!==null)this.live=!!home?.live;
   if(this.player&&!v.error){
    const current=v.stations.find(s=>s.id===this.player.id);
    if(!current||current.live===false)this.stop(false);
   }
   this.view=v;
  }catch(err){
   if(p.member!==key||token!==this.busy)return;
   if(value.op!=='get')p.toast(err.message||'Actie mislukt',true);
   else this.view={...this.view,error:true};
  }finally{if(this.busy===token){this.busy=null;this.paint(value.op==='get')}}
 }
 paint(refresh=false){
  const p=this.p,v=this.view,root=p.shadowRoot;
  const bubble=root.querySelector('[data-mc-bubble]');
  if(bubble){
   const h=v?.stations?.find(s=>s.id===v.settings.home);
   const show=h?.live&&v.settings.notify&&!v.error&&p.enabled(34);
   bubble.hidden=!show;bubble.style.display=show?'inline-flex':'none';
   bubble.textContent=show?'● Live · '+h.kind:'';
   bubble.title=show?h.name+' · '+h.title:'';
  }
  for(const el of root.querySelectorAll('[data-mc-root]')){
   const focus=root.activeElement,typing=focus&&el.contains(focus)&&focus.matches('[data-mc-search]');
   const pos=typing?focus.selectionStart:0;
   const control=focus&&el.contains(focus)&&focus.matches('[data-mc-action]')?focus.dataset:null;
   const expanded=new Set([...el.querySelectorAll('details[data-mc-more][open]')].map(d=>d.dataset.mcMore));
   const autoOpen=el.querySelector('[data-editor=masjid-auto]')?.open;
   const groupOpen=el.querySelector('[data-volume-members][open]')?.dataset.volumeMembers;
   if(focus&&el.contains(focus)&&focus.matches('[data-mc-room],[data-mc-level]')&&refresh)continue;
   el.innerHTML=this.content(el.dataset.mcRoot==='settings');
   const auto=el.querySelector('[data-editor=masjid-auto]');
   if(auto&&autoOpen)auto.open=true;
   const group=el.querySelector('[data-volume-members]');
   if(group&&groupOpen===group.dataset.volumeMembers)group.open=true;
   for(const d of el.querySelectorAll('details[data-mc-more]'))d.open=expanded.has(d.dataset.mcMore);
   this.localize?.(el,p.locale);
   if(control){
    const same=[...el.querySelectorAll('[data-mc-action]')].filter(b=>b.dataset.station===control.station);
    (same.find(b=>b.dataset.mcAction===control.mcAction)||same.find(b=>b.closest('.nh-strip')))?.focus({preventScroll:true});
   }
   el.onclick=e=>{
    const b=e.target.closest('[data-mc-action]');
    if(b){e.preventDefault();e.stopPropagation();this.act(b.dataset.mcAction,b.dataset.station)}
   };
   el.oninput=e=>{
    if(e.target.hasAttribute('data-mc-level')){
     e.stopPropagation();
     el.querySelector('[data-mc-percent]').textContent=e.target.value+'%';
    }
   };
   el.onchange=e=>{
    const node=e.target,k=node.dataset.mcOption,room=node.dataset.mcRoom;
    if(!k&&!room&&!node.hasAttribute('data-mc-level'))return;
    e.stopPropagation();
    if(!node.reportValidity())return;
    if(room){
     const room_volumes={...(this.saving||this.view.settings).room_volumes};
     if(node.value==='')delete room_volumes[room];else room_volumes[room]=node.valueAsNumber;
     this.save({room_volumes});
    }else if(k==='speaker')this.save({speaker:node.value,volume:null,room_volumes:{},...(!node.value?{auto:false}:{})});
    else if(k==='preset')this.save({volume:node.checked?(p.data.settings.audio_volume??40):null,room_volumes:{}});
    else if(k)this.save({[k]:node.checked});
    else this.save({volume:node.valueAsNumber});
   };
   const input=el.querySelector('[data-mc-search]');
   if(input){
    input.oninput=()=>{this.q=input.value;this.paint()};
    if(typing){input.focus({preventScroll:true});input.setSelectionRange(pos,pos)}
   }
  }
  this.watchMeters();
 }
 async save(change){
  const settings=this.saving={...(this.saving||this.view.settings),...change};
  try{await this.request({op:'save',settings});}
  finally{if(this.saving===settings)this.saving=null;}
 }
 act(action,id){
  if(['today','favorites','discover'].includes(action)){this.tab=action;this.detail=null;this.q='';this.paint();return}
  if(['agenda','visit','first','help'].includes(action)){
   const current=this.detail?.id===id?this.detail.action:this.tab==='today'?'agenda':'';
   this.detail={id,action:current===action?'closed':action};
   this.paint();return
  }
  if(action==='listen'){this.listen(id);return}
  if(action==='pause-local'&&this.player?.id===id){this.pause();return}
  if(action==='stop-local'&&this.player?.id===id){this.stop();return}
  if(action==='retry'){this.next=0;this.tick();return}
  const s=this.view.settings,remove=s.favorites.includes(id);
  if(action==='star')this.save({favorites:remove?s.favorites.filter(x=>x!==id):[...s.favorites,id],...(remove&&s.home===id?{home:'',notify:false,auto:false}:{})});
  if(action==='home')this.save({home:id,auto:false,notify:false});
  if(['play','stop'].includes(action))this.request({op:action});
 }
 transport(x,live){
  if(!mcStation(x.id))return '';
  const player=this.player?.id===x.id?this.player:null;
  if(!live&&!player)return '';
  const {audioPlayer:ui}=this.p,id=this.e(x.id),state=player?.state;
  const button=(action,icon,label)=>`<button type="button" data-mc-action="${action}" data-station="${id}" data-icon="${icon}" title="${label}" aria-label="${label} · ${this.e(x.name)}">${ui.icon(icon)}</button>`;
  const stop=button('stop-local','stop','Stoppen');
  const control=state==='playing'?button('pause-local','pause','Pauzeren'):
   state==='loading'||state==='recovering'||state==='adhan'||!live?stop:
   button('listen','play',state==='paused'?'Hervatten':state==='error'?'Opnieuw proberen':'Luister live');
  const note={recovering:'Verbinding herstellen…',loading:'Audio laden…',playing:'Je luistert · Dit apparaat',paused:'Bij hervatten luister je weer live.',
   adhan:'Gepauzeerd voor de adhan. Het afspelen gaat automatisch verder.',error:'De uitzending is tijdelijk niet beschikbaar.'}[state];
  const wave=live?`data-levels="${id}"`:'';
  const showStop=player&&control!==stop;
  return ui.strip(control,'',wave,showStop?stop:'')+
   (note?`<small class="mc-info" role="status">${note}</small>`:'');
 }
 prayerTimes(){
  const p=this.p,day=p.localDay(p.now()),events=p.data?.events;
  if(!p.data?.fresh||!events)return '';
  const names={fajr:'Fajr',dhuhr:'Dhuhr',asr:'Asr',maghrib:'Maghrib',isha:'Isha'};
  const today=events.filter(t=>Object.hasOwn(names,t.name)&&p.localDay(new Date(t.start))===day);
  if(today.length!==5)return '';
  const next=today.find(t=>Date.parse(t.start)>=+p.now());
  return `<div class="mc-times"><small>Gebedstijden thuis</small><div>${today.map(t=>`<div${t===next?' aria-current="time"':''}><span>${names[t.name]}</span><b dir="ltr">${this.e(p.time(t.start))}</b></div>`).join('')}</div></div>`;
 }
 discover(x,later){
  const c=x.community||{},e=this.e;
  const languages=[...new Set([x.language,...x.schedule.map(a=>a.language)].filter(Boolean))];
  const next=later[0];
  return `<div class="mc-summary">
   ${c.address?`<b data-i18n-skip>${e(c.address)}, ${e(x.city)}</b>`:''}
   ${languages.length?`<span>${languages.map(e).join(' · ')}</span>`:''}
   ${next?`<div><time dir="ltr">${e(next.time)}</time> · <span data-i18n-skip>${e(next.title)}${next.speaker?' · '+e(next.speaker):''}</span></div>`:''}
   ${c.access?`<span data-i18n-skip>${e(c.access)}</span>`:''}
   ${c.help&&c.contact?`<div><b>Help mee</b> · <span data-i18n-skip>${e(c.help)}</span></div>`:''}
  </div>`;
 }
 community(x,open){
  const c=x.community||{},e=this.e,id=e(x.id);
  const contact=/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(c.contact||'')?c.contact:'';
  const visit=c.address||c.travel||c.access||c.entrance||c.first||contact;
  const help=c.help&&contact;
  const field=(title,value)=>value?`<div><b>${title}</b><div data-i18n-skip dir="auto">${e(value)}</div></div>`:'';
  const mail=(subject,label)=>contact?`<a class="mc-link" href="mailto:${e(contact)}?subject=${e(encodeURIComponent(subject+' · '+x.name))}">${label}</a><span data-i18n-skip dir="ltr">${e(contact)}</span>`:'';
  const shapes={
   agenda:'M5 5h14a2 2 0 0 1 2 2v13H3V7a2 2 0 0 1 2-2M7 3v4m10-4v4M3 10h18M7 14h2m4 0h3m-9 3h2',
   visit:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM9 9a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
   first:'M4 21V10c0-4 5-6 8-9 3 3 8 5 8 9v11M2 21h20M9 21v-7a3 3 0 0 1 6 0v7',
   help:'M12 21 3.8 13A5.9 5.9 0 0 1 12 4.5 5.9 5.9 0 0 1 20.2 13Z',
   nav:'M3 11 21 3l-8 18-2-8Z'
  };
  const icon=k=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${shapes[k]}"/></svg>`;
  const button=(k,label)=>`<button type="button" aria-pressed="${open===k||(!open&&this.tab==='today'&&k==='agenda')}" data-station="${id}" data-mc-action="${k}">${icon(k)}<span>${label}</span></button>`;
  let info='';
  if(open==='visit'&&visit){
   if(c.address){
    const dest=c.address+', '+x.city;
    const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
    const url=(apple?'https://maps.apple.com/?daddr=':'https://www.google.com/maps/dir/?api=1&dir_action=navigate&destination=')+encodeURIComponent(dest);
    info=`<b data-i18n-skip dir="auto">${e(dest)}</b><a class="mc-link" target="_blank" rel="noopener noreferrer" href="${e(url)}">${icon('nav')}<span>Navigeer</span></a>`;
   }
   info+=field('Ingang en openingstijden',c.entrance)+field('Toegankelijkheid',c.access)+field('Parkeren en openbaar vervoer',c.travel)+
    field('Eerste bezoek',c.first)+mail('Bezoek','Contact');
  }
  if(open==='first'&&c.first)info=field('Eerste bezoek',c.first)+field('Ingang en openingstijden',c.entrance)+mail('Eerste bezoek','Contact');
  if(open==='help'&&help){
   info=field('Help mee',c.help)+(c.task?`<span data-i18n-skip dir="auto">${e(c.task)}</span>`:'')+
    (c.expires?`<div><span>Tot en met</span> <time>${e(new Intl.DateTimeFormat(this.p.locale,{dateStyle:'long',timeZone:'UTC'}).format(new Date(c.expires)))}</time></div>`:'')+
    mail('Help mee · '+c.help,'Reageer per e-mail');
  }
  return `<div class="mc-choices">${button('agenda','Agenda')}${visit?button('visit','Bezoek'):''}${c.first?button('first','Eerste bezoek'):''}${help?button('help','Help mee'):''}</div>${info?`<div class="mc-detail">${info}</div>`:''}`;
 }
 content(settings){
  const v=this.view,e=this.e;
  const btn=(k,label,id='',primary=false)=>`<button type="button" class="btn small ${primary?'primary':''}" data-mc-action="${k}" data-station="${e(id)}">${label}</button>`;
  if(!v?.settings)return v?.error?'Niet bereikbaar '+btn('retry','Opnieuw'):'Moskeeën ophalen…';
  const s=v.settings,h=v.stations.find(x=>x.id===s.home),speakers=this.p.availableSpeakers();
  const options=speakers.map(x=>`<option value="${e(x.id)}" ${s.speaker===x.id?'selected':''}>${e(x.name)}${x.is_group?' · groep':''}</option>`).join('');
  if(settings){
   const target=speakers.find(x=>x.id===s.speaker);
   const enabled=s.volume!=null;
   const levels=target?this.p.speakerGroupLevels('masjid',target,{value:s.volume},
    new Map(this.p.availableSpeakers(true).map(r=>[r.id,r])),s.room_volumes||{}):'';
   const preset=!target?'':target.volume_supported===false&&!levels?'<small>Geen volumeregeling</small>':`
    <label class="row"><input type="checkbox" data-mc-option="preset" ${enabled?'checked':''}>Startvolume instellen</label>
    ${enabled?`<label class="vstack"><span class="row split"><span>Volume (%)</span><b data-mc-percent dir="ltr">${s.volume}%</b></span>
     <input style="width:100%;margin:0" type="range" min="0" max="100" step="1" data-mc-level value="${s.volume}"></label>
     <small>Dit volume geldt bij de start van elke uitzending. Je kunt per speaker afwijken.</small>${levels}`:''}`;
   const check=(k,label,disabled)=>`<label class="row"><input type="checkbox" data-mc-option="${k}" ${s[k]?'checked':''} ${disabled?'disabled':''}>${label}</label>`;
   return `<div style="display:grid;gap:14px"><strong>Mijn Moskee · ${e(h?.name||'Kies eerst een favoriet')}</strong>
    ${check('notify','Melding en live-bubbel naast de luisterprofielen',!h)}
    ${this.p.menus.fold('masjid-auto','Automatisch afspelen zodra Mijn Moskee live gaat',
     s.auto?speakers.find(x=>x.id===s.speaker)?.name||this.p.menus.t('Aan'):this.p.menus.t('Uit'),
     `<label>Speaker of groep<select style="width:100%" data-mc-option="speaker"><option value="">Kies een speaker of groep</option>${options}</select></label>
    ${preset}
    ${check('auto','Automatisch afspelen zodra Mijn Moskee live gaat',!h||!speakers.some(x=>x.id===s.speaker))}
    <small>Onderbreekt muziek op de gekozen speaker of groep, ook als NoorHub gesloten is.</small>`,'sound')}</div>`;
  }
  const time=new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
  const today=this.tab==='today',fav=this.tab==='favorites';
  const onAir=x=>x?.live===true&&!v.error;
  const match=x=>[x.name,x.city,...Object.values(x.community||{}),...[x,...x.schedule].flatMap(a=>[a.title,a.language,a.kind,a.speaker])].join(' ').toLowerCase().includes(this.q.trim().toLowerCase());
  const rows=v.stations.filter(x=>(!fav||s.favorites.includes(x.id))&&(!today||!h||!!this.q.trim()||x===h)&&match(x)).sort((a,b)=>Number(b===h)-Number(a===h)||Number(b.live)-Number(a.live));
  // Keep the controls reachable even when a filter hides the playing station.
  const pinned=this.player&&!rows.some(x=>x.id===this.player.id)?this.player:null;
  const card=x=>{
   const live=onAir(x),star=s.favorites.includes(x.id);
   const later=x.schedule.filter(a=>a.time>=(x.localTime||time));
   const slot=a=>`<div class="mc-slot"><time dir="ltr">${e(a.time)}</time><div><b>${e(a.kind)}</b>${a.title!==a.kind?' · '+e(a.title):''}<small>${e(a.language)}</small></div></div>`;
   const zone=x.zone&&x.zone!=='Europe/Amsterdam'?x.zone:'Nederlandse tijd';
   const opened=this.detail?.id===x.id?this.detail.action:'';
   const plan=(opened==='agenda'||!opened&&today)?`<div class="mc-plan"><header><b>Later vandaag</b><small>${e(zone)}</small></header>
    ${later.slice(0,2).map(slot).join('')||'<small>Geen verdere uitzendingen gepland.</small>'}
    ${later.length>2?`<details data-mc-more="${e(x.id)}"><summary>Meer vandaag · ${later.length-2}</summary>${later.slice(2).map(slot).join('')}</details>`:''}</div>`:'';
   return `<section class="mc-station ${live?'mc-on':''}">
    <div class="mc-top"><div>${x===h?'<div class="mc-label">Mijn Moskee</div>':''}<strong data-i18n-skip>${e(x.name)}</strong>
    <small>${e(x.city)}${x.localTime?' · '+e(x.localTime):''}${x.test?' · TEST':''}</small></div>${btn('star',star?'★ Favoriet':'☆ Toevoegen',x.id)}</div>
    <div class="mc-air mc-hero"><div class="mc-meta"><span class="mc-badge">${live?'LIVE':v.error||x.live===null?'Status onbekend':'Stand-by'}</span><b>${e(x.kind)}</b> · ${e(x.language)}</div>
    <div><div class="mc-title" data-i18n-skip>${e(x.title)}</div>${x.speaker?'<small>'+e(x.speaker)+'</small>':''}</div>
    ${this.transport(x,live)}
    <div class="mc-controls">
    ${star&&x!==h?btn('home','Maak Mijn Moskee',x.id):''}
    ${x===h&&s.speaker?(live?btn('play','Op speaker'):'')+btn('stop','Stop speaker'):''}</div>
    ${x.notice?'<div class="mc-info">'+e(x.notice)+'</div>':''}</div>
    ${today&&x===h?this.prayerTimes():''}
    ${this.tab==='discover'?this.discover(x,later):''}
    ${plan}
    ${this.community(x,opened)}
   </section>`;
  };
  return mcStyle+`<div style="display:grid;gap:12px"><div class="row">${btn('today','Live luisteren','',today)}${btn('discover','Moskee ontdekken','',this.tab==='discover')}${btn('favorites','Favorieten · '+s.favorites.length,'',fav)}</div>
   <input type="search" data-mc-search aria-label="Zoek moskee of uitzending" placeholder="Moskee, plaats, taal of uitzending" style="width:100%;padding-inline:12px" value="${e(this.q)}">
   ${v.error?'Geen verbinding · laatste programma':e(v.warning||'')}

   ${pinned?`<section class="mc-station"><div class="mc-air"><strong>${e(pinned.name)}</strong>
    ${this.transport(pinned,onAir(v.stations.find(x=>x.id===pinned.id)))}</div></section>`:''}
   ${rows.map(card).join('')||(fav&&!s.favorites.length?'Voeg via Ontdek een favoriet toe en kies Mijn Moskee.':'Geen resultaten.')}</div>`;
 }
}
