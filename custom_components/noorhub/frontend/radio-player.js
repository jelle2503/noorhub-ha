// Public schedule metadata only. Audio loads directly from Assabile after a click.
const stations = {all:'The great voices', warsh:'Warsh', mujawwad:'Mujawwad'};
const channels = Object.keys(stations);
const media = /^https:\/\/media\.assabile\.com\/assabile\/recitations_[0-9]+\/mp3\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.mp3$/;
const by = (node,key) => node.querySelector('[data-radio-'+key+']');
function forDemo(json,key){
  if(json.station!==key)throw Error();
  return {now:json.maintenant,tracks:json.pistes.map(({debut,fin,piste})=>({
    start:debut,end:fin,url:piste.src,title:piste.title,voice:piste.subtitle.split(',')[0]
  }))};
}
function validGuide(guide){
  return Number.isSafeInteger(guide?.now)&&Array.isArray(guide.tracks)&&guide.tracks.length>0&&guide.tracks.length<=24&&
    guide.tracks.every((r,i)=>Number.isSafeInteger(r.start)&&Number.isSafeInteger(r.end)&&r.end>r.start&&
      (!i||guide.tracks[i-1].end===r.start)&&typeof r.url==='string'&&media.test(r.url)&&
      typeof r.title==='string'&&typeof r.voice==='string'&&r.title.length<=400&&r.voice.length<=400)&&
    guide.tracks[0].start<=guide.now&&guide.tracks.at(-1).end>guide.now;
}

export class RadioPlayer {
  constructor(panel,translate){
    this.panel=panel;
    this.t=translate;
    this.guide=new Map();
    this.pending=new Set();
    this.retry=new Map();
    this.device='';
    this.level=0.55;
    this.sequence=0;
  }
  markup(){
    return `<section data-radio-root data-i18n-skip>
      <div class="radio-tools">
        <label>${this.t('Afspelen op')}<select data-radio-device></select></label>
        <label>${this.t('Volume')}<input type="range" min="0" max="100" step="1" data-radio-volume></label>
        <output data-radio-level></output>
      </div>
      <div class="radio-dial">${channels.map(key=>`<article data-radio-station="${key}">
        <div class="radio-band"><strong>${stations[key]}${key==='all'?' · Hafs':''}</strong><span aria-hidden="true">0${channels.indexOf(key)+1}</span></div>
        <div class="radio-now">
          <small data-radio-status></small><bdi data-radio-title></bdi><bdi data-radio-voice></bdi>
          <progress data-radio-progress max="1" value="0" aria-label="${stations[key]}"></progress>
        </div>
        <button type="button" class="btn" data-radio-toggle disabled></button>
        <small data-radio-next>${this.t('Hierna')}</small>
        <ol data-radio-list></ol>
      </article>`).join('')}</div>
      <p role="status" data-radio-message></p>
      <div class="row split"><small class="muted">${this.t('Bij hervatten luister je weer live.')}</small>
      <a href="https://www.assabile.com/radio" target="_blank" rel="noopener noreferrer">Assabile ↗</a></div>
    </section>`;
  }
  async load(key){
    if(this.pending.has(key))return;
    this.pending.add(key);
    try {
      let guide;
      if(this.panel.demo){
        if(!/^https?:$/.test(location.protocol))throw Error();
        const response=await fetch('/api/radio/'+key,{signal:AbortSignal.timeout(10000),cache:'no-store'});
        if(!response.ok)throw Error();
        guide=forDemo(await response.json(),key);
      }else{
        guide=await this.panel._hass.callWS({type:'noorhub/radio',station:key});
      }
      if(!validGuide(guide))throw Error();
      const saved=Date.now();
      this.guide.set(key,{...guide,saved});
      this.retry.set(key,saved+120000);
    }catch{
      this.retry.set(key,Date.now()+60000);
    }finally{
      this.pending.delete(key);
      if(this.panel.isConnected&&this.panel.data)this.tick();
    }
  }
  current(key){
    const g=this.guide.get(key);
    if(!g)return {};
    const now=g.now+Date.now()-g.saved;
    const i=g.tracks.findIndex(r=>r.start<=now&&now<r.end);
    if(i<0)return {};
    return {now,track:g.tracks[i],next:g.tracks.slice(i+1,i+3)};
  }
  speakers(){
    return this.panel.demo?[]:this.panel.availableSpeakers();
  }
  updateDevices(root){
    const rows=this.speakers(),select=by(root,'device');
    const options=JSON.stringify(rows.map(r=>[r.id,r.name]));
    if(this.device&&!rows.some(r=>r.id===this.device)){
      this.cancel();
      this.device='';
      this.note=this.t('Speaker niet beschikbaar');
    }
    if(select.dataset.items!==options){
      select.replaceChildren(new Option(this.t('Dit apparaat'),''),...rows.map(r=>new Option(r.name,r.id)));
      select.dataset.items=options;
    }
    select.value=this.device;
    select.disabled=!!this.playing||!!this.stopping;
    select.onchange=()=>{this.device=select.value;this.note='';this.tick();};
    const volume=by(root,'volume');
    const id=this.device;
    const current=id?this.panel._hass.states[id]?.attributes?.volume_level:this.level;
    if(this.panel.shadowRoot.activeElement!==volume){
      volume.value=Math.round((current??0)*100);
      by(root,'level').textContent=current==null?'—':volume.value+'%';
    }
    volume.disabled=!!id&&!this.panel.volumeTargets(id).length;
    volume.oninput=()=>{
      by(root,'level').textContent=volume.value+'%';
      if(!id){
        this.level=Number(volume.value)/100;
        if(this.audio)this.audio.volume=this.level;
      }
    };
    volume.onchange=async()=>{
      if(id&&this.device===id)try{await this.panel.quranConfig().remoteVolume(id,Number(volume.value)/100);}
      catch{this.note=this.t('Speaker niet beschikbaar');this.tick();}
    };
  }
  tick(){
    const root=by(this.panel.shadowRoot,'root');
    const mini=by(this.panel.shadowRoot,'mini');
    if(!this.panel.enabled(26)){
      if(this.playing)this.stop();
      if(mini)mini.hidden=true;
      return;
    }
    if(mini)mini.hidden=!!root||!this.playing;
    if(!root){
      const key=this.playing;
      if(!key)return;
      if(this.device&&!this.speakers().some(r=>r.id===this.device)){this.cancel();return;}
      if(Date.now()>=(this.retry.get(key)||0)&&!this.pending.has(key))this.load(key);
      const current=this.current(key);
      if(mini){
        mini.querySelector('bdi').textContent=[stations[key],current.track?.title,current.track?.voice].filter(Boolean).join(' · ');
        const close=mini.querySelector('button');
        close.textContent=this.t('Stop');
        close.onclick=()=>this.stop();
      }
      this.synchronize(key,current);
      return;
    }
    this.updateDevices(root);
    for(const key of channels){
      const {track,now,next}=this.current(key);
      const slot=root.querySelector('[data-radio-station="'+key+'"]');
      const active=this.playing===key;
      if(Date.now()>=(this.retry.get(key)||0)&&!this.pending.has(key))this.load(key);
      const waiting=this.pending.has(key);
      const button=by(slot,'toggle');
      slot.classList.toggle('on-air',active);
      button.classList.toggle('primary',active);
      button.disabled=!!this.stopping||(!track&&waiting&&!active);
      button.dataset.transport=active?'stop':track?'play':'';
      button.textContent=active?this.t('Stop'):track?this.t('Luister live'):waiting?'…':this.t('Opnieuw proberen');
      button.onclick=()=>active?this.stop():track?this.play(key):this.load(key);
      const stamp=JSON.stringify([track?.start,track?.title,track?.voice,next?.map(r=>[r.start,r.title,r.voice]),active,waiting,this.panel.locale,this.panel.data.timezone]);
      if(slot.dataset.stamp!==stamp){
        slot.dataset.stamp=stamp;
        by(slot,'status').textContent=track?'● '+(active?this.t('Je luistert'):this.t('Nu live')):waiting?'…':this.t('Geen liveprogramma');
        by(slot,'title').textContent=track?.title||'';
        by(slot,'voice').textContent=track?.voice||'';
        by(slot,'next').hidden=!next?.length;
        by(slot,'list').replaceChildren(...(next||[]).map(r=>{
          const li=document.createElement('li'),time=document.createElement('time'),name=document.createElement('bdi');
          time.dateTime=new Date(r.start).toISOString();
          time.textContent=new Date(r.start).toLocaleTimeString(this.panel.locale,{timeZone:this.panel.data.timezone||'Europe/Amsterdam',hour:'2-digit',minute:'2-digit'});
          name.textContent=r.title+' · '+r.voice;
          li.append(time,name);
          return li;
        }));
      }
      by(slot,'progress').value=track?(now-track.start)/(track.end-track.start):0;
      if(active)this.synchronize(key,{track,now});
    }
    by(root,'message').textContent=this.note||'';
  }
  synchronize(key,{track,now}){
    if(this.launching)return;
    if(!track){this.stop();this.retry.delete(key);return;}
    if(this.device){
      const state=this.panel._hass?.states?.[this.device];
      // An idle group just before the scheduled transition may have reached
      // the end of its file. A stop earlier in the programme ends the session.
      const ended=state?.state==='idle'&&now>=this.end-2000;
      if(!this.ownsOutput()||(!ended&&state?.state!=='playing'&&state?.state!=='buffering')){
        this.cancel();return;
      }
    }
    if(this.start!==track.start){this.play(key);return;}
    if(this.audio?.readyState>=2&&!this.audio.paused&&Math.abs(this.audio.currentTime-(now-track.start)/1000)>4)
      this.audio.currentTime=(now-track.start)/1000;
  }
  ownsOutput(){
    const state=this.panel._hass?.states?.[this.device];
    if(!state)return false;
    const url=state.attributes?.media_content_id;
    if(url&&url!==this.source)return false;
    return !['off','unavailable','paused'].includes(state.state);
  }
  cancel(){
    this.sequence++;
    this.playing=null;
    this.launching=false;
    if(this.audio){
      this.audio.onerror=this.audio.onloadedmetadata=null;
      this.audio.pause();
      this.audio.removeAttribute('src');
      this.audio.load();
      this.audio=null;
    }
  }
  async stop(){
    const target=this.playing&&this.device&&this.ownsOutput()?this.device:'';
    this.cancel();
    if(target){
      this.stopping=true;
      try{await this.panel._hass.callService('media_player','media_stop',{},{entity_id:target});}
      catch{this.note=this.t('Controleer de speaker.');}
      finally{this.stopping=false;}
    }
    if(this.panel.isConnected&&this.panel.data)this.tick();
  }
  async play(key){
    const {track,now}=this.current(key);
    if(!track||this.stopping||!this.panel.enabled(26))return;
    const target=this.device;
    const hass=this.panel._hass;
    if(target&&(!this.speakers().some(r=>r.id===target)||!(hass.states[target]?.attributes?.supported_features&2))){
      this.note=this.t('Deze speaker kan niet live instappen. Kies een andere uitgang.');
      this.tick();return;
    }
    this.cancel();
    const sequence=this.sequence;
    this.playing=key;
    this.source=track.url;
    this.start=track.start;
    this.end=track.end;
    this.launching=true;
    this.note='';
    this.tick();
    try{
      if(target){
        await hass.callService('media_player','play_media',{media_content_id:track.url,media_content_type:'music'},{entity_id:target});
        if(sequence!==this.sequence)return;
        // Seek only when the chosen speaker confirms the expected item.
        for(let i=0;i<30;i++){
          const state=this.panel._hass.states[target];
          if(sequence!==this.sequence)return;
          if(state?.state==='playing'&&this.ownsOutput())break;
          await new Promise(resolve=>setTimeout(resolve,200));
        }
        if(sequence!==this.sequence)return;
        if(!this.ownsOutput()||this.panel._hass.states[target]?.state!=='playing')throw Error();
        const live=this.current(key);
        if(live.track?.start===track.start)
          await hass.callService('media_player','media_seek',{seek_position:(live.now-track.start)/1000},{entity_id:target});
      }else{
        const audio=this.audio=new Audio();
        audio.volume=this.level;
        audio.preload='auto';
        audio.src=track.url;
        audio.currentTime=(now-track.start)/1000;
        audio.onerror=()=>{if(sequence===this.sequence){this.note=this.t('Audio niet beschikbaar');this.cancel();this.tick();}};
        audio.onloadedmetadata=()=>{
          if(sequence!==this.sequence)return;
          const live=this.current(key);
          if(live.track?.start===track.start)audio.currentTime=(live.now-track.start)/1000;
        };
        await audio.play();
        this.panel.trackListening?.(audio,'radio');
      }
    }catch{
      if(sequence===this.sequence){this.note=this.t(target?'Controleer de speaker.':'Audio niet beschikbaar');await this.stop();}
    }finally{
      if(sequence===this.sequence){this.launching=false;this.tick();}
    }
  }
}
