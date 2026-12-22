// Public schedule metadata only. Audio loads directly from Assabile after a click.
const stations = {all:'The great voices', warsh:'Warsh', mujawwad:'Mujawwad'};
const channels = Object.keys(stations);
const audioDelays = [2000,5000,10000,20000];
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

const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const paths={
  play:'M6 4L20 12 6 20Z', stop:'M5 5h14v14H5Z',
  retry:'M20 11a8 8 0 1 0-2 6M20 4v7h-7', wait:'M5 12h1m5 0h1m5 0h1',
  device:'M3 4H21V17H3ZM12 17V21M8 21H16', speaker:'M5 2h14v20H5Zm3 13a4 4 0 1 0 8 0 4 4 0 0 0-8 0m3-9a1 1 0 1 0 2 0 1 1 0 0 0-2 0',
  volume:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',silent:'M3 9H7L12 5V19L7 15H3ZM17 10l5 5m0-5-5 5'
};
function icon(name){
  const fill=name==='play'||name==='stop'?'currentColor':'none';
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}

function radioSky(station){
 const colors=[
  ['#0d2841','#306361','#e7c780','#64877a','#284d49','#112f30','#092122'],
  ['#763e49','#c67151','#ffce83','#b47256','#894837','#572f2c','#341f24'],
  ['#131532','#3d5084','#cca5a2','#796d8c','#494b73','#262d51','#121c37']
 ][station];
 // Keep each station recognisable while following the active theme, including custom colours.
 const tint=(i,amount,token='primary')=>`color-mix(in srgb,${colors[i]} ${100-amount}%,var(--nh-${token}))`;
 const zen=tint(0,78,'scene-shade'),mid=tint(1,70,'scene-tone'),horizon=tint(2,64,'scene-accent'),far=tint(3,65,'scene-haze');
 const hill=tint(4,73,'scene-light'),city=tint(5,76,'scene-dusk'),front=tint(6,81,'scene-shadow');
 const prefix='noor-radio-sky-'+station;
 const dot=(x,y,r,fill,opacity=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" opacity="'+opacity+'"/>';
 const tower=(x,y,s,c)=>'<g transform="translate('+x+' '+y+') scale('+s+')" fill="'+c+'"><path d="M-5 1V-45L-8-51H-4V-74L-6-78H-3V-90L0-108L3-90V-78H6L4-74V-51H8L5-45V1Z"/><path d="M-7-51H7M-5-78H5M0-110v-6" fill="none" stroke="'+c+'" stroke-width="1.6"/><path d="M-2-71v7M2-71v7M-2-43v7M2-43v7" stroke="#fdd790" stroke-width="1.6" opacity=".8"/></g>';
 function dome(x,y,s,c,style=0){
  return '<g transform="translate('+x+' '+y+') scale('+s+')" fill="'+c+'"><path d="M-50 10v-24h8v-7h9v-7h5'+(style?'C-37-53-8-56 0-73C8-56 37-53 28-28':'C-29-49-14-57 0-61C14-57 29-49 28-28')+'h5v7h9v7h8V10Z"/><path d="M0-54V-79M-32-28H32M-53-14H53" stroke="'+c+'" stroke-width="2"/>'+dot(0,-75,2,c)+dot(0,-80,1.4,c)+repeat(7,i=>'<path transform="translate('+(i*12-36)+' -1)" d="M-2 5v-8q2-6 4 0V5Z" fill="#ffdd8f" opacity="'+(.44+(i%3)*.17)+'"/>')+'</g>';
 }
 const skyline=(s,c)=>repeat(36,i=>'<rect x="'+(i*12-10)+'" y="'+(s-((i*37)%11))+'" width="'+(12+i%6)+'" height="70" rx="1" fill="'+c+'"/>');
 const stars=repeat(station===1?10:48,i=>dot((i*147+21)%400,(i*17+10)%108,.55+(i%5)*.24,'#ffecb4',.33+.14*(i%5)));
 const spire=(x,y,s,c)=>'<g fill="'+c+'" transform="translate('+x+' '+y+') scale('+s+')"><path d="M-12 5V-78H-14V-82H-6V-99H-7L0-109L7-99H6V-82H14V-78H12V5Z"/><path d="M0-108v-9" stroke="'+c+'" stroke-width="2"/>'+repeat(2,j=>'<path d="M-6 3V-2Q-4-7-2-2V3M2 3V-2Q4-7 6-2V3" transform="translate(0 '+(-68+j*14)+')" fill="#f3c683" opacity=".75"/>')+'</g>';
 const light=station===1?[231,99,33]:station===0?[162,76,22]:[230,70,22];
 const [mx,my,r]=light;
 const orb=station===1?dot(mx,my,r,'#ffe7aa'):'<path transform="translate('+mx+' '+my+')" d="M2-22A22 22 0 1 0 22 7A20 20 0 0 1 2-22Z" fill="#fff1ba"/>';
 const motifs=[
  ()=>tower(87,196,.79,city)+tower(328,192,1.27,city)+dome(247,175,.88,city)+dome(164,200,.86,city)+tower(213,193,1.36,front)+tower(302,191,1.01,front)+dome(260,188,1.21,front,1)+dome(111,203,.58,front),
  ()=>spire(270,175,.55,city)+dome(108,192,.65,city)+spire(149,184,1.25,front)+dome(195,203,.84,front)+spire(298,207,.91,front)+dome(32,194,.72,front),
  ()=>tower(110,185,.93,city)+dome(218,175,.64,city,1)+tower(313,186,.81,city)+tower(154,179,1.19,front)+tower(260,180,.93,front)+dome(203,175,1.09,front,1)+dome(277,178,.4,front,1)+dome(117,178,.43,front,1)
 ][station]();
 return '<svg class="radio-land" viewBox="0 0 400 216" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="'+prefix+'" x2="0" y2="1"><stop stop-color="'+zen+'"/><stop offset=".62" stop-color="'+mid+'"/><stop offset="1" stop-color="'+horizon+'"/></linearGradient><radialGradient id="'+prefix+'-glow"><stop stop-color="#ffe2a2" stop-opacity=".44"/><stop offset="1" stop-color="#ffe5ae" stop-opacity="0"/></radialGradient></defs><rect width="400" height="216" fill="url(#'+prefix+')"/>'+stars+dot(mx,my,110,'url(#'+prefix+'-glow)')+orb+
 '<path d="M0 98Q45 125 73 117T124 126T207 122T272 114T343 101L400 75V216H0Z" fill="'+far+'" opacity=".65"/><path d="M0 117Q59 134 122 149T272 142T400 107V216H0Z" fill="'+hill+'"/>'+
 (station===1?'<path d="M0 135C87 119 152 215 295 130Q355 97 400 144V220H0Z" fill="#f4b568" opacity=".44"/>':'')+
 skyline(station===2?171:184,city)+motifs+skyline(station===2?184:200,front)+
 (station===2?'<path d="M0 178H400V216H0Z" fill="'+front+'"/>'+repeat(65,i=>'<path d="M'+(26+i*47%344)+' '+(179+i*11%37)+'h'+(3+i%19)+'" stroke="'+(i%3?'#98b7e5':'#e5c27e')+'" opacity=".35"/>'):repeat(46,i=>dot((8+i*73)%400,192+(i*11)%23,.8+(i%3)*.3,'#f9d793',i%3?.48:.8)))+'</svg>';
}
// Decorative amplitude, with the played portion based on Assabile's live schedule.
function signal(station){
  return repeat(56,i=>{
    const seed=station+1;
    const envelope=.32+.68*Math.sin(i*.26+seed)**2;
    const height=9+Math.round(78*envelope*(.2+.8*Math.abs(Math.sin(i*17.53+seed*1.57))));
    return `<i style="height:${height}%;animation-delay:-${i*379%1130}ms"></i>`;
  });
}
function displayProgress(slot,track,now){
  const fraction=track?(now-track.start)/(track.end-track.start):0;
  by(slot,'progress').value=fraction;
  const wave=by(slot,'wave');
  if(!wave)return;
  const played=Math.round(fraction*wave.childElementCount);
  if(wave.dataset.played===String(played))return;
  wave.dataset.played=played;
  Array.from(wave.children).forEach((bar,i)=>bar.classList.toggle('elapsed',i<played));
}
function displayVolume(root,level){
  const percent=level==null?0:Math.round(level*100);
  const input=by(root,'volume');
  input.value=percent;
  input.style.setProperty('--radio-level',percent+'%');
  by(root,'level').textContent=level==null?'—':percent+'%';
  const sound=by(root,'sound');
  const state=percent?'volume':'silent';
  if(sound.dataset.icon!==state){
    sound.dataset.icon=state;
    sound.innerHTML=icon(state);
  }
}

export class RadioPlayer {
  constructor(panel,translate){
    this.panel=panel;
    this.t=translate;
    this.guide=new Map();
    this.pending=new Map();
    this.retry=new Map();
    this.guideFailures=0;
    this.device='';
    this.level=0.55;
    this.sequence=0;
    this.resume=()=>{
      if(this.playing&&this.panel.isConnected&&this.panel.data)this.tick();
    };
  }
  windowsMarkup(){
    return `<div class="radio-dial">${channels.map((key,i)=>`<article data-radio-station="${key}" aria-label="${stations[key]}">
        <div class="radio-window">
          ${radioSky(i)}
          <small data-radio-status></small><span aria-hidden="true">0${i+1}</span>
        </div>
        <div class="radio-now">
          <button type="button" data-radio-toggle disabled aria-label="${this.t('Luister live')} · ${stations[key]}">${icon('wait')}</button>
          <strong class="radio-band" dir="ltr">${stations[key]}${key==='all'?' · Hafs':''}</strong>
          <bdi data-radio-title></bdi><bdi data-radio-voice></bdi>
        </div>
        <div class="radio-signal">
          <div data-radio-wave aria-hidden="true">${signal(i)}</div>
          <progress data-radio-progress max="1" value="0" aria-label="${stations[key]}"></progress>
        </div>
        <small data-radio-next hidden>${this.t('Hierna')}</small>
        <ol data-radio-list></ol>
      </article>`).join('')}</div>`;
  }
  classicMarkup(){
    return `<div class="radio-classic">${channels.map(key=>`<article data-radio-station="${key}">
        <div class="classic-band"><strong>${stations[key]}${key==='all'?' · Hafs':''}</strong><span aria-hidden="true">0${channels.indexOf(key)+1}</span></div>
        <div class="classic-now">
          <small data-radio-status></small><bdi data-radio-title></bdi><bdi data-radio-voice></bdi>
          <progress data-radio-progress max="1" value="0" aria-label="${stations[key]}"></progress>
        </div>
        <button type="button" class="btn" data-radio-toggle disabled></button>
        <small data-radio-next>${this.t('Hierna')}</small>
        <ol data-radio-list></ol>
      </article>`).join('')}</div>`;
  }
  preview(host,layout){
    // No data-radio-root: tick() must keep any real session in the mini player.
    const windows=layout==='windows';
    host.innerHTML=windows?this.windowsMarkup():this.classicMarkup();
    const examples=[
      ['Al-Kahf','Mishary Rashid Alafasy',.45],
      ['Maryam','Yassin Al Jazairi',.7],
      ['Ar-Rahman','Abdul Basit Abdus Samad',.23]
    ];
    host.querySelectorAll('[data-radio-station]').forEach((slot,i)=>{
      const [title,voice,progress]=examples[i];
      slot.classList.add('has-guide');
      by(slot,'status').textContent=this.t('Voorbeeld');
      by(slot,'title').textContent=title;
      by(slot,'voice').textContent=voice;
      if(windows)by(slot,'toggle').innerHTML=icon('play');
      else{
        by(slot,'toggle').textContent=this.t('Luister live');
        by(slot,'next').hidden=true;
        by(slot,'list').remove();
      }
      displayProgress(slot,{start:0,end:1},progress);
    });
  }
  markup(layout='classic'){
    const windows=layout==='windows';
    const tools=`      <div class="radio-tools">
        <label><span data-radio-output>${icon('device')}</span>
          <select data-radio-device aria-label="${this.t('Afspelen op')}" title="${this.t('Afspelen op')}"></select>
        </label>
        <label><span data-radio-sound></span>
          <input type="range" min="0" max="100" step="1" data-radio-volume aria-label="${this.t('Volume')}">
          <output data-radio-level dir="ltr"></output>
        </label>
      </div>
`;
    return `<section data-radio-root data-i18n-skip data-radio-layout="${windows?'windows':'classic'}">
      ${windows?'':tools}
      ${windows?this.windowsMarkup():this.classicMarkup()}
      <p role="status" data-radio-message></p>
      ${windows?tools:''}
      <div class="radio-caption"><small>${this.t('Bij hervatten luister je weer live.')}</small>
        <a href="https://www.assabile.com/radio" target="_blank" rel="noopener noreferrer">Assabile ↗</a></div>
    </section>`;
  }
  get offline(){
    return navigator.onLine===false||(!this.panel.demo&&this.panel._hass?.connected===false);
  }
  connectionLost(){
    for(const cancel of this.pending.values())cancel();
    this.pending.clear();
    this.retry.clear();
    this.guideFailures=0;
  }
  async load(key){
    if(this.offline||this.pending.has(key))return;
    let cancel,timer;
    const deadline=new Promise((_,reject)=>{
      cancel=()=>reject(Error('Radio guide unavailable'));
      timer=setTimeout(cancel,15000);
    });
    this.pending.set(key,cancel);
    try {
      let guide;
      if(this.panel.demo){
        if(!/^https?:$/.test(location.protocol))throw Error();
        const response=await Promise.race([fetch('/api/radio/'+key,{signal:AbortSignal.timeout(10000),cache:'no-store'}),deadline]);
        if(!response.ok)throw Error();
        guide=forDemo(await response.json(),key);
      }else{
        guide=await Promise.race([this.panel._hass.callWS({type:'noorhub/radio',station:key}),deadline]);
      }
      if(this.pending.get(key)!==cancel)return;
      if(!validGuide(guide))throw Error();
      const saved=Date.now();
      this.guide.set(key,{...guide,saved});
      this.retry.set(key,saved+120000);
    }catch(error){
      if(this.pending.get(key)===cancel){
        this.retry.set(key,Date.now()+60000);
        if(['unauthorized','invalid_auth','access','invalid_profile'].includes(error?.code)){
          this.guide.delete(key);
          if(this.playing===key)this.cancel();
        }else if(this.playing===key&&!this.device&&!this.offline&&!this.current(key).track){
          this.guideFailures=Math.min(audioDelays.length+1,this.guideFailures+1);
        }
      }
    }finally{
      clearTimeout(timer);
      if(this.pending.get(key)===cancel){
        this.pending.delete(key);
        if(this.panel.isConnected&&this.panel.data)this.tick();
      }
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
    const symbol=by(root,'output');
    const name=this.device?'speaker':'device';
    if(symbol.dataset.icon!==name){
      symbol.dataset.icon=name;
      symbol.innerHTML=icon(name);
    }
    select.disabled=!!this.playing||!!this.stopping;
    select.onchange=()=>{this.device=select.value;this.note='';this.tick();};
    const volume=by(root,'volume');
    const id=this.device;
    const current=id?this.panel._hass.states[id]?.attributes?.volume_level:this.level;
    if(this.panel.shadowRoot.activeElement!==volume){
      displayVolume(root,current);
    }
    volume.disabled=!!id&&!this.panel.volumeTargets(id).length;
    volume.oninput=()=>{
      displayVolume(root,volume.valueAsNumber/100);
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
        mini.querySelector('bdi').textContent=[this.adhanStation&&this.t('Gepauzeerd'),stations[key],current.track?.title,current.track?.voice].filter(Boolean).join(' · ');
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
      const control=active?'stop':track?'play':waiting?'wait':'retry';
      button.disabled=!!this.stopping||control==='wait';
      if(button.dataset.transport!==control){
        button.dataset.transport=control;
        if(!button.classList.contains('btn'))button.innerHTML=icon(control);
      }
      button.onclick=()=>active?this.stop():track?this.play(key):this.load(key);
      const paused=this.adhanStation===key;
      const stamp=JSON.stringify([track?.start,track?.title,track?.voice,next?.map(r=>[r.start,r.title,r.voice]),active,paused,waiting,this.panel.locale,this.panel.data.timezone]);
      if(slot.dataset.stamp!==stamp){
        slot.dataset.stamp=stamp;
        const status=track?(active?this.t('Je luistert'):this.t('Nu live')):waiting?'…':this.t('Geen liveprogramma');
        slot.classList.toggle('has-guide',!!track);
        by(slot,'status').textContent=paused?this.t('Gepauzeerd'):status;
        button.title=active?this.t('Stop'):track?this.t('Luister live'):waiting?'…':this.t('Opnieuw proberen');
        if(button.classList.contains('btn'))button.textContent=button.title;
        button.setAttribute('aria-label',button.title+' · '+stations[key]);
        by(slot,'title').textContent=track?.title||'';
        by(slot,'voice').textContent=track?.voice||'';
        by(slot,'next').hidden=!next?.length;
        by(slot,'list').replaceChildren(...(next||[]).map(r=>{
          const li=document.createElement('li'),time=document.createElement('time'),name=document.createElement('bdi');
          time.dateTime=new Date(r.start).toISOString();
          time.textContent=new Date(r.start).toLocaleTimeString(this.panel.locale,{timeZone:this.panel.data.timezone||'Europe/Amsterdam',hour:'2-digit',minute:'2-digit'});
          name.textContent=r.title;
          const voice=document.createElement('bdi');
          voice.textContent=r.voice;
          li.append(time,name,voice);
          return li;
        }));
      }
      displayProgress(slot,track,now);
      if(active)this.synchronize(key,{track,now});
    }
    by(root,'message').textContent=this.adhanStation?this.t('Gepauzeerd voor de adhan. Het afspelen gaat automatisch verder.'):this.note||'';
  }
  synchronize(key,{track,now}){
    if(this.launching||this.adhanStation||this.audioRetry)return;
    if(this.device&&this.offline)return;
    if(!track){
      // A late background tick may arrive beyond the end of the cached guide.
      // Keep local listening intent while fetching the next live position.
      if(this.audio&&!this.device){
        if(this.offline){
          this.guideFailures=0;
          this.retry.delete(key);
          return;
        }
        // Count real attempts. A single delayed timer in a sleeping tab
        // may span many minutes, including the entire previous programme.
        if(this.pending.has(key))return;
        if(!this.guideFailures){this.load(key);return;}
        this.note=this.t('Uitzending opnieuw verbinden…');
        if(!this.guideTimer)this.guideTimer=setTimeout(()=>{
          this.guideTimer=null;
          if(this.playing===key&&this.panel.isConnected&&this.panel.data){
            this.retry.delete(key);
            this.tick();
          }
        },Math.max(5000,audioDelays[this.guideFailures-1]??60000));
        return;
      }
      this.stop();return;
    }
    clearTimeout(this.guideTimer);
    this.guideTimer=null;
    this.guideFailures=0;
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
    if(this.audio?.readyState>=2&&!this.audio.paused&&!this.audio.seeking&&
       this.audio.currentTime!==this.lastSeek&&Math.abs(this.audio.currentTime-(now-track.start)/1000)>4){
      this.audio.currentTime=(now-track.start)/1000;
      this.lastSeek=this.audio.currentTime;
    }
  }
  ownsOutput(){
    const state=this.panel._hass?.states?.[this.device];
    if(!state)return false;
    const url=state.attributes?.media_content_id;
    if(url&&url!==this.source)return false;
    return !['off','unavailable','paused'].includes(state.state);
  }
  rejoin(key){
    if(!channels.includes(key)||this.playing||this.device)return;
    // The old element was removed by HA. Start at today's live position,
    // never from a saved URL or on an external speaker.
    this.playing=key;
    this.audio=new Audio();
    this.start=null;
    this.tick();
  }
  pauseForAdhan(){
    if(this.device||!this.playing||!this.audio||
       (this.audio.paused&&this.start!=null&&!this.audioRetry&&!this.launching))return;
    this.adhanStation=this.playing;
    clearTimeout(this.audioRetry);
    this.audioRetry=null;
    clearInterval(this.watch);
    this.launching=false;
    this.audio.pause();
    this.tick();
  }
  resumeAfterAdhan(){
    if(!this.adhanStation||this.device||this.adhanStation!==this.playing)return;
    this.adhanStation=null;
    // Rejoin the current programme, even when the previous track has ended.
    this.start=null;
    this.note='';
    this.tick();
  }
  cancel(keepPlayer=false){
    this.adhanStation=null;
    this.sequence++;
    clearInterval(this.watch);
    clearTimeout(this.audioRetry);
    this.audioRetry=null;
    this.lastSeek=null;
    clearTimeout(this.endTimer);
    clearTimeout(this.guideTimer);
    this.guideTimer=null;
    this.guideFailures=0;
    document.removeEventListener('visibilitychange',this.resume);
    window.removeEventListener('pageshow',this.resume);
    window.removeEventListener('online',this.resume);
    this.playing=null;
    this.launching=false;
    if(this.audio){
      this.audio.onerror=this.audio.onloadedmetadata=null;
      this.audio.ontimeupdate=this.audio.onended=null;
      if(keepPlayer)return;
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
  async play(key,attempt=0){
    const {track,now}=this.current(key);
    if(!track||this.stopping||!this.panel.enabled(26))return;
    const target=this.device;
    if(!target&&this.panel.adhanPause?.active)return;
    const hass=this.panel._hass;
    if(target&&(this.offline||!this.speakers().some(r=>r.id===target)||!(hass.states[target]?.attributes?.supported_features&2))){
      this.note=this.t('Deze speaker kan niet live instappen. Kies een andere uitgang.');
      this.tick();return;
    }
    // Retain the element started by the listener across programme transitions.
    const reuse=!target&&this.playing===key&&!!this.audio;
    this.cancel(reuse);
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
        const audio=this.audio??=new Audio();
        document.addEventListener('visibilitychange',this.resume);
        window.addEventListener('pageshow',this.resume);
        window.addEventListener('online',this.resume);
        // Browser media events keep the programme moving even if the dashboard
        // timer is throttled. Never restart after a stop or a station change.
        const advance=()=>{
          if(sequence!==this.sequence||this.launching||!this.panel.isConnected||!this.panel.data)return;
          const live=this.current(key);
          if(live.track?.start!==track.start){
            this.tick();
          }else if(audio.ended){
            // A file can be a little shorter than its scheduled slot.
            clearTimeout(this.endTimer);
            this.endTimer=setTimeout(advance,Math.max(1,live.track.end-live.now));
          }
        };
        audio.ontimeupdate=audio.onended=advance;
        audio.volume=this.level;
        audio.preload='auto';
        audio.src=track.url;
        audio.currentTime=(now-track.start)/1000;
        const fail=()=>{
          if(sequence!==this.sequence||this.adhanStation||this.audioRetry)return;
          clearInterval(this.watch);
          this.note=this.t('Uitzending opnieuw verbinden…');
          const retry=()=>{
            if(sequence!==this.sequence||this.adhanStation||!this.panel.isConnected)return;
            if(navigator.onLine===false){this.audioRetry=setTimeout(retry,3000);return;}
            this.audioRetry=null;
            this.launching=false;
            const live=this.current(key);
            if(!live.track){this.start=null;this.tick();return;}
            this.play(key,live.track.start===track.start?Math.min(attempt+1,audioDelays.length):0);
          };
          this.audioRetry=setTimeout(retry,audioDelays[attempt]??60000);
          audio.pause();
          this.tick();
        };
        audio.onerror=fail;
        // A pending play() and a silent stall can both lack an error event.
        // A seek performed by synchronize() is not progress from the source.
        let position=audio.currentTime,progress=Date.now(),started=progress;
        this.watch=setInterval(()=>{
          if(sequence!==this.sequence||this.adhanStation||audio.ended)return;
          if(!this.launching&&(audio.paused||!this.current(key).track))return;
          if(!this.launching&&!audio.seeking&&audio.currentTime!==position&&audio.currentTime!==this.lastSeek){
            position=audio.currentTime;
            progress=Date.now();
            if(progress-started>=30000)attempt=0;
          }else if(Date.now()-progress>=20000)fail();
        },5000);
        audio.onloadedmetadata=()=>{
          if(sequence!==this.sequence)return;
          const live=this.current(key);
          if(live.track?.start===track.start)audio.currentTime=(live.now-track.start)/1000;
        };
        try{await audio.play();}
        catch(error){
          if(sequence!==this.sequence||this.adhanStation||this.audioRetry)return;
          if(error.name==='NotAllowedError'||error.name==='NotSupportedError')throw error;
          fail();return;
        }
        if(sequence!==this.sequence||this.audioRetry)return;
        if(this.panel.adhanPause?.active){this.pauseForAdhan();return;}
        this.panel.trackListening?.(audio,'radio');
      }
    }catch{
      if(sequence===this.sequence&&!this.adhanStation){this.note=this.t(target?'Controleer de speaker.':'Audio niet beschikbaar');await this.stop();}
    }finally{
      if(sequence===this.sequence){this.launching=false;this.tick();}
    }
  }
}
