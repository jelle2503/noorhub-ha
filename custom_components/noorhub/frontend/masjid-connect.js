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
.mc-station .mc-wave{height:42px;display:flex;align-items:center;gap:2px;color:var(--gold);mask-image:linear-gradient(90deg,transparent,currentColor 10% 90%,transparent)}
.mc-wave i{display:block;flex:1;height:100%;border-radius:8px;background:currentColor;transform:scaleY(var(--mc-height,.055))}
@media(prefers-reduced-motion:no-preference){
 :host([data-nh-motion=calm]) .mc-wave i{transition:transform 150ms ease-out}
 :host([data-nh-motion=lively]) .mc-wave i{transition:transform 90ms linear}
}
.mc-station .mc-controls{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.mc-station .mc-controls a{display:inline-flex;gap:8px;align-items:center;text-decoration:none}
.mc-on .mc-controls a{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--gold) 55%,transparent)}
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
</style>`;
const mcWave=id=>'<div class="mc-wave" data-levels="'+id+'" aria-hidden="true">'+'<i></i>'.repeat(76)+'</div>';
// One public level per 100 ms of source audio. No audio or credentials go to this meter.
class MasjidMeter {
 constructor(id){
  this.values=new Array(38).fill(.055);
  this.nodes=[];
  this.stream=new EventSource('https://masjid.noorhubhome.com/m/'+encodeURIComponent(id)+'/wave');
  this.stream.onmessage=event=>{
   const level=Number(event.data);
   if(!Number.isInteger(level)||level<0||level>100)return;
   this.values.unshift(.055+.945*level/100);
   this.values.pop();
   this.draw();
   clearTimeout(this.timeout);
   this.timeout=setTimeout(()=>this.clear(),1100);
  };
  this.stream.onerror=()=>this.clear();
 }
 draw(){
  for(const node of this.nodes){
   const bars=node.children;
   this.values.forEach((value,i)=>{
    bars[37-i].style.setProperty('--mc-height',value);
    bars[38+i].style.setProperty('--mc-height',value);
   });
  }
 }
 clear(){clearTimeout(this.timeout);this.values.fill(.055);this.draw()}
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
  const nodes=[...this.p.shadowRoot.querySelectorAll('.mc-wave[data-levels]')];
  if(!nodes.length){this.disconnect();return}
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
 disconnect(){
  if(!this.observer)return;
  this.observer.disconnect();this.observer=null;this.visible.clear();
  document.removeEventListener('visibilitychange',this.syncMeters);
  this.motion.removeEventListener?.('change',this.syncMeters);
  for(const meter of this.meters.values())meter.close();
  this.meters.clear();
 }
 reset(){
  this.disconnect();
  this.key=this.p.member;this.busy=null;this.view=null;this.next=0;this.q='';this.tab='today';this.live=false;
 }
 mount(){
  const p=this.p;
  if(this.key!==p.member)this.reset();
  const bubble=p.shadowRoot.querySelector('[data-mc-bubble]');
  if(bubble)bubble.onclick=()=>{this.tab='today';p.releaseLink('Masjid Connect')?.open();this.paint()};
  this.paint();this.tick();
 }
 markup(settings=false){
  return `<div data-mc-root="${settings?'settings':'card'}" style="min-width:0;width:100%">${this.content(settings)}</div>`;
 }
 tick(){
  const p=this.p;
  if(this.key!==p.member)this.reset();
  if(!p.data||!p.isConnected||!p.member||!p.enabled(34)||Date.now()<this.next||this.busy)return;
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
   this.view=v;
  }catch(err){
   if(p.member!==key||token!==this.busy)return;
   if(value.op!=='get')p.toast(err.message||'Actie mislukt',true);
   else this.view={...this.view,error:true};
  }finally{if(this.busy===token){this.busy=null;this.paint()}}
 }
 paint(){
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
   const expanded=new Set([...el.querySelectorAll('details[data-mc-more][open]')].map(d=>d.dataset.mcMore));
   el.innerHTML=this.content(el.dataset.mcRoot==='settings');
   for(const d of el.querySelectorAll('details[data-mc-more]'))d.open=expanded.has(d.dataset.mcMore);
   this.localize?.(el,p.locale);
   el.onclick=e=>{
    const b=e.target.closest('[data-mc-action]');
    if(b){e.preventDefault();e.stopPropagation();this.act(b.dataset.mcAction,b.dataset.station)}
   };
   el.onchange=e=>{
    const k=e.target.dataset.mcOption;
    if(k){e.stopPropagation();const value=k==='speaker'?e.target.value:e.target.checked;
     this.save({[k]:value,...(k==='speaker'&&!value?{auto:false}:{})})}
   };
   const input=el.querySelector('[data-mc-search]');
   if(input){
    input.oninput=()=>{this.q=input.value;this.paint()};
    if(typing){input.focus({preventScroll:true});input.setSelectionRange(pos,pos)}
   }
  }
  this.watchMeters();
 }
 save(change){this.request({op:'save',settings:{...this.view.settings,...change}})}
 act(action,id){
  if(['today','favorites','discover'].includes(action)){this.tab=action;this.q='';this.paint();return}
  if(action==='retry'){this.next=0;this.tick();return}
  const s=this.view.settings,remove=s.favorites.includes(id);
  if(action==='star')this.save({favorites:remove?s.favorites.filter(x=>x!==id):[...s.favorites,id],...(remove&&s.home===id?{home:'',notify:false,auto:false}:{})});
  if(action==='home')this.save({home:id,auto:false,notify:false});
  if(['play','stop'].includes(action))this.request({op:action});
 }
 content(settings){
  const v=this.view,e=this.e;
  const btn=(k,label,id='',primary=false)=>`<button type="button" class="btn small ${primary?'primary':''}" data-mc-action="${k}" data-station="${e(id)}">${label}</button>`;
  if(!v?.settings)return v?.error?'Niet bereikbaar '+btn('retry','Opnieuw'):'Moskeeën ophalen…';
  const s=v.settings,h=v.stations.find(x=>x.id===s.home),speakers=this.p.availableSpeakers();
  const options=speakers.map(x=>`<option value="${e(x.id)}" ${s.speaker===x.id?'selected':''}>${e(x.name)}${x.is_group?' · groep':''}</option>`).join('');
  if(settings){
   const check=(k,label,disabled)=>`<label class="row"><input type="checkbox" data-mc-option="${k}" ${s[k]?'checked':''} ${disabled?'disabled':''}>${label}</label>`;
   return `<div style="display:grid;gap:14px"><strong>Mijn Moskee · ${e(h?.name||'Kies eerst een favoriet')}</strong>
    ${check('notify','Melding en live-bubbel naast de luisterprofielen',!h)}
    <label>Speaker of groep<select style="width:100%" data-mc-option="speaker"><option value="">Kies een speaker of groep</option>${options}</select></label>
    ${check('auto','Automatisch afspelen zodra Mijn Moskee live gaat',!h||!speakers.some(x=>x.id===s.speaker))}
    <small>Onderbreekt muziek op de gekozen speaker of groep, ook als NoorHub gesloten is. Het volume blijft gelijk.</small></div>`;
  }
  const time=new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
  const today=this.tab==='today',fav=this.tab==='favorites';
  const match=x=>[x.name,x.city,...[x,...x.schedule].flatMap(a=>[a.title,a.language,a.kind,a.speaker])].join(' ').toLowerCase().includes(this.q.trim().toLowerCase());
  let rows=v.stations.filter(x=>(!fav||s.favorites.includes(x.id))&&match(x)).sort((a,b)=>Number(b===h)-Number(a===h)||Number(b.live)-Number(a.live));
  const card=x=>{
   const live=x.live&&!v.error,star=s.favorites.includes(x.id);
   const later=x.schedule.filter(a=>a.time>=(x.localTime||time));
   const slot=a=>`<div class="mc-slot"><time dir="ltr">${e(a.time)}</time><div><b>${e(a.kind)}</b>${a.title!==a.kind?' · '+e(a.title):''}<small>${e(a.language)}</small></div></div>`;
   const zone=x.zone&&x.zone!=='Europe/Amsterdam'?x.zone:'Nederlandse tijd';
   const plan=today?`<div class="mc-plan"><header><b>Later vandaag</b><small>${e(zone)}</small></header>
    ${later.slice(0,2).map(slot).join('')||'<small>Geen verdere uitzendingen gepland.</small>'}
    ${later.length>2?`<details data-mc-more="${e(x.id)}"><summary>Meer vandaag · ${later.length-2}</summary>${later.slice(2).map(slot).join('')}</details>`:''}</div>`:'';
   return `<section class="mc-station ${live?'mc-on':''}">
    <div class="mc-top"><div>${x===h?'<div class="mc-label">Mijn Moskee</div>':''}<strong>${e(x.name)}</strong>
    <small>${e(x.city)}${x.test?' · TEST':''}</small></div>${btn('star',star?'★ Favoriet':'☆ Toevoegen',x.id)}</div>
    <div class="mc-air"><div class="mc-meta"><span class="mc-badge">${live?'LIVE':v.error||x.live===null?'Status onbekend':'Stand-by'}</span><b>${e(x.kind)}</b> · ${e(x.language)}</div>
    <div><div class="mc-title">${e(x.title)}</div>${x.speaker?'<small>'+e(x.speaker)+'</small>':''}</div>
    ${live?mcWave(e(x.id)):''}
    <div class="mc-controls"><a class="btn ${live?'primary':''}" target="_blank" rel="noopener noreferrer" href="https://masjid.noorhubhome.com/m/${encodeURIComponent(x.id)}">${live?'<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3 1L15 8L3 15Z"/></svg>Luisteren':'Moskeepagina ↗'}</a>
    ${star&&x!==h?btn('home','Maak Mijn Moskee',x.id):''}
    ${x===h&&s.speaker?(live?btn('play','Op speaker'):'')+btn('stop','Stop speaker'):''}</div>
    ${x.notice?'<div class="mc-info">'+e(x.notice)+'</div>':''}</div>
    ${plan}
   </section>`;
  };
  return mcStyle+`<div style="display:grid;gap:12px"><div class="row">${btn('today','Vandaag','',today)}${btn('discover','Ontdek','',this.tab==='discover')}${btn('favorites','Favorieten · '+s.favorites.length,'',fav)}</div>
   <input type="search" data-mc-search aria-label="Zoek moskee of uitzending" placeholder="Moskee, plaats, taal of uitzending" style="width:100%;padding-inline:12px" value="${e(this.q)}">
   ${v.error?'Geen verbinding · laatste programma':e(v.warning||'')}

   ${rows.map(card).join('')||(fav&&!s.favorites.length?'Voeg via Ontdek een favoriet toe en kies Mijn Moskee.':'Geen resultaten.')}</div>`;
 }
}
