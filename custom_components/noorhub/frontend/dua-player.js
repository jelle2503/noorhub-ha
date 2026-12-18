// The audio belongs to an OpenDua recitation step, not to the result's position.
// Keep the browser audio alive across a redraw of the same text (e.g. a count).
export class DuaPlayer {
 constructor(panel,Player,translate){
  this.panel=panel;
  this.Player=Player;
  this.t=translate;
  this.widgets=new Map();
  this.outputs=new Map();
 }
 get links(){return this.panel.demo?window.NOORHUB_DUA_AUDIO:this.panel.data?.dua_audio;}
 get remote(){return this.panel.data?.dua_playback;}
 marker(entry,step){
  if(!this.links)return '';
  const id=step?.recordings?.[0]?.id||this.links[entry];
  if(!/^recording-\d{6}$/.test(id)||!/^[a-z0-9-]+$/.test(entry))return '';
  return '<div data-dua-player="'+entry+'" data-recording="'+id+'"></div>';
 }
 hasAudio(entry){
  if(!this.links)return false;
  this.tracks();
  return this.playable?.has(entry.id)||this.index?.has(this.links[entry.id]);
 }
 tracks(){
  const pack=this.panel.sourcePack;
  if(!pack||pack===this.pack)return;
  this.pack=pack;
  this.index=new Map();
  this.playable=new Set();
  const visit=(entry,steps)=>{
   for(const step of steps){
    if(step.type==='repeat')visit(entry,step.steps);
    const rec=step.type==='recitation'&&step.recordings?.[0];
    if(!rec||rec.reciterId!=='reciter-0001'||!/^recording-\d{6}$/.test(rec.id))continue;
    const match=/^https:\/\/audio\.opendua\.org\/hisn\/v0\.0\.3\/OD-(\d{3})(?:-\d+)?\.mp3$/.exec(rec.url);
    if(match&&entry==='opendua-entry-000'+match[1]){
     this.index.set(rec.id,{...rec,entry});
     this.playable.add(entry);
    }
   }
  };
  for(const entry of pack.entries){
   if(entry.source==='OpenDua')for(const v of entry.variations)visit(entry.id,v.steps);
  }
 }
 bind(){
  this.tracks();
  const nodes=this.panel.shadowRoot.querySelectorAll('[data-dua-player]');
  const next=new Map(),sequence=new Map();
  for(const node of nodes){
   const {duaPlayer:entry,recording}=node.dataset;
   const rec=this.index?.get(recording);
   if(!rec||!this.links||rec.entry!==entry&&this.links[entry]!==recording)continue;
   const code=entry+'/'+recording;
   const i=sequence.get(code)||0;
   sequence.set(code,i+1);
   const key=code+'/'+i;
   let w=this.widgets.get(key);
   if(w&&w.rec===rec&&w.language===this.panel.locale){
    if(w.node!==node)node.replaceWith(w.node);
   }else w=this.build(node,entry,rec,i);
   next.set(key,w);
  }
  for(const [key,w] of this.widgets)if(next.get(key)!==w)this.clear(w);
  this.widgets=next;
  this.update();
 }
 reset(){
  for(const w of this.widgets.values())this.clear(w);
  this.widgets.clear();this.outputs.clear();
  this.revision=(this.revision||0)+1;
 }
 build(node,entry,rec,ordinal){
  const root=node.attachShadow({mode:'open'});
  root.innerHTML=`<style>
   :host{display:block;color:var(--nh-card-text);margin:14px 0;font:inherit;min-width:0}
   label{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:.88rem;margin-bottom:10px}
   select{flex:1 1 9rem;max-width:100%;min-width:0;min-height:44px;background:var(--nh-card-soft,var(--nh-card));border:1px solid var(--nh-card-line);border-radius:11px;color:inherit;padding:8px;font:inherit}
   option{color:var(--nh-card-text);background:var(--nh-card)}
   button{cursor:pointer}button:disabled{opacity:.55;cursor:default}
   small{display:block;font-size:.78rem;color:var(--nh-card-text);margin-top:5px}
   a{color:inherit} [role=status]:empty{display:none}
  </style><label><span></span><select></select></label><button type="button"></button>
  <small role="status"></small><small lang="en" dir="ltr">Recitation by Muhammad Jumah for <a href="https://opendua.org/licence/audio" target="_blank" rel="noopener noreferrer">OpenDua</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></small>`;
  node.dir=this.panel.dir||'auto';node.lang=this.panel.locale;
  root.querySelector('label span').textContent=this.t('Afspelen op');
  const audio=new Audio(),output=root.querySelector('select'),listen=root.querySelector('button');
  audio.preload='none';
  const ui={listen,output,audio,trackLength:rec.durationSeconds};
  const wave=new this.Player(ui,this.t);
  const w={node,ui,entry,rec,ordinal,wave,language:this.panel.locale,status:root.querySelector('[role=status]')};
  output.onchange=()=>{
   this.clear(w);
   this.outputs.set(entry,output.value);
   this.update();
  };
  listen.onclick=()=>this.toggle(w);
  ui.stop.onclick=()=>w.ui.remote?this.command('dua_stop',this.remote.token,w):this.clear(w);
  for(const event of ['playing','pause','play'])audio.addEventListener(event,()=>wave.verse());
  audio.onended=()=>this.clear(w);
  audio.onerror=()=>{if(audio.hasAttribute('src'))this.failed(w);};
  return w;
 }
 clear(w){
  const {audio}=w.ui;
  if(audio.hasAttribute('src')){
   audio.pause();audio.removeAttribute('src');audio.load();
  }
  w.status.textContent='';
  w.wave.verse();
 }
 failed(w){
  this.clear(w);
  w.status.textContent=this.t('Deze opname kan niet worden afgespeeld.');
 }
 async toggle(w){
  if(this.busy)return;
  const {audio,output,remote}=w.ui;
  w.status.textContent='';
  if(remote)return this.command(remote.state==='paused'?'dua_resume':'dua_pause',remote.token,w);
  if(!audio.paused){audio.pause();return;}
  if(this.remote){
   if(!await this.command('dua_stop',this.remote.token,w))return;
   if(!w.node.isConnected)return;
  }
  for(const other of this.widgets.values())if(other!==w)this.clear(other);
  if(output.value!=='local'&&!this.panel.demo){
   return this.command('dua_play',{entry:w.entry,recording:w.rec.id,speaker:output.value},w);
  }
  if(output.value!=='local')w.status.textContent=this.t('Demo: beluisteren simuleert een afspeelopdracht.');
  if(!audio.hasAttribute('src'))audio.src=w.rec.url;
  try{await audio.play();}
  catch(e){if(audio.hasAttribute('src')&&e.name!=='AbortError')this.failed(w);}
 }
 async command(action,value,w){
  if(this.busy)return false;
  const revision=this.revision;
  this.busy=true;this.update();
  try{
   const data=await this.panel.request(action,value);
   if(this.revision!==revision||!this.panel.isConnected)return false;
   this.panel.data.dua_playback=data.dua_playback;
   return true;
  }catch(e){
   if(this.revision===revision)w.status.textContent=typeof e?.message==='string'?this.t(e.message):this.t('Deze opname kan niet worden afgespeeld.');
   return false;
  }finally{this.busy=false;this.update();}
 }
 tick(){
  const remote=this.remote;
  if(!remote||this.busy||this.reading||this.panel.demo)return;
  this.reading=true;
  this.panel._hass.callWS({type:'noorhub/dua_state'}).then(state=>{
   if(this.panel.isConnected&&!this.busy&&this.remote===remote){
    this.panel.data.dua_playback=state;
    this.update();
   }
  }).catch(()=>{}).finally(()=>{this.reading=false;});
 }
 update(){
  if(!this.widgets.size)return;
  const rows=this.panel.availableSpeakers(),signature=JSON.stringify(rows.map(r=>[r.id,r.name]));
  for(const w of this.widgets.values()){
   const {output,listen}=w.ui;
   const remote=this.remote;
   const active=!w.ordinal&&remote?.recording===w.rec.id&&remote.entry===w.entry?remote:null;
   if(w.signature!==signature){
    w.signature=signature;
    output.replaceChildren(new Option(this.t('Dit apparaat'),'local'),...rows.map(r=>new Option(r.name,r.id)));
    output.value=this.outputs.get(w.entry)||'local';
    if(!output.value)output.value='local';
   }
   if(active){
    if(!Array.from(output.options).some(o=>o.value===active.speaker))output.add(new Option(this.t('Speaker niet beschikbaar'),active.speaker));
    output.value=active.speaker;
   }
   output.disabled=!!active||this.busy;
   w.ui.remote=active;
   listen.disabled=this.busy||!!active&&(active.state==='starting'||active.state==='buffering'||!(active.features&(active.state==='paused'?16384:1)));
   w.ui.stop.disabled=this.busy||active?.state==='starting';
   w.wave.verse();
  }
 }
}
