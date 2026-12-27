const icons={
  play:'<path d="M6 4.8Q6 2.6 8 3.8L21 11Q22.5 12 21 13L8 20.2Q6 21.4 6 19.2Z"/>',
  pause:'<rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/>',
  stop:'<rect x="5" y="5" width="14" height="14" rx="2.2"/>',
  star:'<path d="M12 2.2l3.05 6.14 6.78.98-4.91 4.79 1.16 6.78L12 17.7l-6.08 3.19 1.16-6.78-4.91-4.79 6.78-.98z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  dots:'<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>',
  list:'<path d="M3 5h18M3 11h10M3 17h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="m16 10 7 5-7 5z"/>',
  add:'<path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  arrow:'<path d="m10 7 5 5-5 5" stroke="currentColor" stroke-width="2" fill="none"/>'
};
function icon(name){
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="currentColor">${icons[name]}</svg>`;
}
function label(button,text){
  if(button.title===text)return;
  button.title=text;
  button.setAttribute('aria-label',text);
}
function transport(button,type,text){
  if(button.dataset.icon!==type){
    button.innerHTML=icon(type);
    button.dataset.icon=type;
  }
  label(button,text);
}

const levels=[9,14,20,16,8,15,25,29,17,13,22,14,10,7,12,23,19,29,24,17,12,17,9,20,24,14,17,22,11,8,16,12,19,29,23,14,20,10,6];
const waveStyle=`
 .nh-strip{display:flex;align-items:center;gap:6px;border-radius:38px;padding:7px;direction:ltr;box-sizing:border-box;
   --wave-ink:var(--nh-card-accent-ink,#efbe81);--wave-muted:color-mix(in srgb,var(--nh-card-muted,#b5c8bf) 37%,transparent);
   width:100%;min-width:0;background:color-mix(in srgb,var(--nh-card,#1d362c) 93%,var(--nh-card-text,#fcf7e8));
   border:1px solid var(--nh-card-line,#47695b);container-type:inline-size}
 .nh-strip button[data-icon],.nh-strip button[data-radio-toggle],#recitation-player .nh-strip button[data-icon]{
   display:grid;place-items:center;flex:none;width:52px;height:52px;min-height:44px;min-width:44px;
   margin:0;padding:0;box-sizing:border-box;cursor:pointer;line-height:1;
   border:none;border-radius:50%;background:var(--nh-action,#efbe81);color:var(--nh-on-action,#1e332a)}
 .nh-strip button:disabled{opacity:.55;cursor:default}
 .nh-strip button[data-icon=stop]:last-child,#recitation-player .nh-strip button[data-icon=stop]:last-child{width:44px;height:44px;background:transparent;color:var(--nh-card-text,inherit)}
 #recitation-player .nh-strip #endPractice:disabled{display:none}
 .nh-strip button:enabled:hover,.nh-strip button:focus-visible{outline:2px solid var(--wave-ink);outline-offset:2px}
 .nh-strip button svg{width:22px;height:22px;display:block}
 .nh-strip [hidden]{display:none!important}
 .nh-strip .signal{flex:1;min-width:0;position:relative;display:flex;align-items:center;gap:clamp(1px,.48cqi,3px);height:44px}
 .nh-strip .signal i{display:block;flex:1;min-width:0;border-radius:10px;height:var(--h);pointer-events:none;
   background:linear-gradient(to right,var(--wave-ink) var(--filled),var(--wave-muted) 0)}
 .nh-strip .signal :is(input,progress){position:absolute;inset:0;opacity:0;width:100%;height:100%;margin:0;padding:0}
 .nh-strip .signal input{cursor:pointer;z-index:1}
 .nh-strip .signal progress{pointer-events:none}
 .nh-strip .signal:has(input:focus-visible){outline:2px solid var(--wave-ink);outline-offset:3px;border-radius:4px}
 @container(max-width:300px){.nh-strip button:is([data-icon],[data-radio-toggle]),#recitation-player .nh-strip button[data-icon]{width:44px;height:44px}}
 @keyframes nh-audio-pulse{0%,100%{transform:scaleY(.62)}45%{transform:scaleY(1.13)}75%{transform:scaleY(.84)}}
 .nh-strip[data-meter=pulse] .signal i{animation:var(--nh-card-animation,nh-audio-pulse calc(var(--period) * var(--nh-fx-pace,1)) ease-in-out infinite var(--nh-fx-state,running));animation-delay:var(--delay)}
 @media(prefers-reduced-motion:reduce){.nh-strip[data-meter=pulse] .signal i{animation:none}}
 @media(forced-colors:active){.nh-strip .signal i{display:none}.nh-strip .signal :is(input,progress){opacity:1}.nh-strip button{border:1px solid ButtonText}}
 #recitation-player{width:100%;min-width:0;flex-basis:100%}
 #recitation-player .times{display:flex;justify-content:space-between;font-size:12px;font-variant-numeric:tabular-nums;
    color:var(--nh-card-muted,#b5c8bf);margin:7px 12px 0;direction:ltr}
 #recitation-player .times span{font-size:inherit}
`;

function strip(button='',overlay='',attribute='',tail=''){
  return `<div class="strip nh-strip">${button}<div class="signal" ${attribute}>${levels.map((h,i)=>
    `<i aria-hidden="true" style="--h:${h}px;--period:${850+i*137%730}ms;--delay:-${i*379%1130}ms;--filled:clamp(0%,calc(var(--at,0%) * ${levels.length} - ${100*i}%),100%)"></i>`).join('')}${overlay}</div>${tail}</div>`;
}

// The native output, volume, background playback and device routing never
// depend on Web Audio. No microphone or second audible player is involved.
let context;
const meters=new WeakMap();
// Chromium can leave the next capture silent if a track is explicitly stopped
// on seek. Reuse the element's own stream until it ends or the source changes.
const taps=new WeakMap();
// On remote speakers and cross-origin media, analyse a small window from
// the same recording. The buffer source only feeds the analyser, never speakers.
function sampleTap(analyser,clock){
  let node,origin,pending=false,retry=0,stopped=false;
  let buffers=[];
  function stop(){
    node?.stop();node?.disconnect();node=null;
  }
  async function load(at){
    pending=true;
    try{
      const part=await clock.read(at);
      if(stopped)return;
      if(!part?.audio||!Number.isFinite(part.start))throw Error();
      const bytes=Uint8Array.from(atob(part.audio),ch=>ch.charCodeAt(0));
      const data=await context.decodeAudioData(bytes.buffer);
      if(stopped)return;
      const end=part.start+data.duration;
      if(end<=at+.1)throw Error();
      buffers.push({data,start:part.start,end});
      if(buffers.length>2)buffers.shift();
    }catch{retry=performance.now()+15000;}
    finally{pending=false;}
  }
  return {
    sync(){
      const at=clock.position();
      const part=buffers.find(p=>p.start<=at&&at<p.end);
      if(!part||node&&Math.abs(context.currentTime-origin-at)>.18)stop();
      if(part&&!node){
        node=context.createBufferSource();
        node.buffer=part.data;
        node.connect(analyser);
        origin=context.currentTime-at;
        node.start(0,at-part.start);
        node.onended=event=>{if(node===event.target)node=null;};
      }
      if(!pending&&performance.now()>=retry){
        if(!part)load(at);
        else if(part.end-at<1.6&&!buffers.some(b=>b.start<=part.end&&b.end>part.end))load(part.end);
      }
      return !!node;
    },
    disconnect(){stopped=true;stop();buffers=[];}
  };
}

function meter(root,audio,active,sample){
  if(!root)return;
  const previous=meters.get(root);
  if(previous&&previous.audio===audio&&previous.active===active&&previous.key===sample?.key){
    previous.update(sample);
    return;
  }
  previous?.dispose();
  if(!audio&&!active)return;
  const abort=new AbortController();
  const bars=Array.from(root.querySelectorAll('.signal i'));
  let frame=0,source,analyser,stream,stamp=0;
  let anchor=performance.now(),at=sample?.at??0;
  const clock={
    read:point=>sample.read(point),
    position:()=>audio?audio.currentTime:at+(performance.now()-anchor)/1000
  };
  function update(next){
    if(!next||audio||!Number.isFinite(next.at)||next.at===sample?.at)return;
    sample=next;
    at=next.at;anchor=performance.now();
  }
  function reset(){
    cancelAnimationFrame(frame);frame=0;
    source?.disconnect();source=null;
    analyser?.disconnect();analyser=null;
    stream=null;
    if(root.dataset.meter==='spectrum')for(const b of bars)b.style.removeProperty('height');
    delete root.dataset.meter;
  }
  function dispose(){reset();abort.abort();meters.delete(root);}
  meters.set(root,{audio,active,dispose,key:sample?.key,update});
  function start(){
    reset();
    if(!root.isConnected){dispose();return;}
    if(!active||audio&&(audio.paused||audio.ended||audio.seeking))return;
    if(!sample)root.dataset.meter='pulse';
    if(!window.AudioContext||audio&&audio.readyState<2||
       window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    try{
      const url=audio&&new URL(audio.currentSrc||audio.src,location.href);
      const readable=audio?.captureStream&&(['blob:','data:'].includes(url.protocol)||url.origin===location.origin||audio.crossOrigin);
      if(!readable&&!sample)return;
      if(getComputedStyle(root).getPropertyValue('--nh-card-animation').trim()==='none')return;
      context??=new AudioContext();
      if(context.state==='suspended')context.resume().catch(()=>{});
      analyser=context.createAnalyser();
      analyser.fftSize=2048;analyser.smoothingTimeConstant=.66;
      if(readable){
        stream=taps.get(audio);
        if(!stream?.active){
          stream=audio.captureStream();
          if(!stream.getAudioTracks().length)throw Error('No track');
          taps.set(audio,stream);
        }
        source=context.createMediaStreamSource(stream);
        source.connect(analyser);
      }else source=sampleTap(analyser,clock);
      const data=new Uint8Array(analyser.frequencyBinCount);
      const edges=Array.from({length:bars.length+1},(_,i)=>Math.min(data.length,
        Math.round((70*Math.pow(125,i/bars.length))*analyser.fftSize/context.sampleRate)));
      const heights=new Float32Array(bars.length);
      const draw=now=>{
        if(!root.isConnected){dispose();return;}
        frame=requestAnimationFrame(draw);
        if(now-stamp<42)return;
        stamp=now;
        const style=getComputedStyle(root);
        if(style.getPropertyValue('--nh-card-animation').trim()==='none'||window.matchMedia('(prefers-reduced-motion: reduce)').matches){
          reset();return;
        }
        if(document.hidden||context.state!=='running'||style.getPropertyValue('--nh-fx-state').trim()==='paused'||!root.getClientRects().length)return;
        if(source.sync&&!source.sync()){
          if(root.dataset.meter==='spectrum')for(const b of bars)b.style.height='5px';
          return;
        }
        analyser.getByteFrequencyData(data);
        if(root.dataset.meter!=='spectrum')root.dataset.meter='spectrum';
        const amp=style.getPropertyValue('--nh-fx-pace').trim()==='1.8'?23:37;
        for(let i=0;i<bars.length;i++){
          let peak=0;
          for(let j=edges[i];j<Math.max(edges[i]+1,edges[i+1]);j++)peak=Math.max(peak,data[j]||0);
          const target=amp*Math.pow(peak/255,1.65);
          heights[i]+=(target-heights[i])*(target>heights[i] ? .68 : .24);
          bars[i].style.height=(5+Math.round(heights[i]))+'px';
        }
      };
      frame=requestAnimationFrame(draw);
    }catch{reset();if(!sample)root.dataset.meter='pulse';}
  }
  if(audio?.addEventListener){
    for(const ev of ['pause','ended','waiting','seeking','emptied','error'])audio.addEventListener(ev,reset,{signal:abort.signal});
    for(const ev of ['playing','seeked'])audio.addEventListener(ev,start,{signal:abort.signal});
  }
  start();
}

const clock=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
export class RecitationPlayer {
  static style=waveStyle;
  static strip=strip;
  static meter=meter;
  static icon=icon;
  static transport=transport;
  static follow(bar,audio){
    if(!bar)return;
    const update=()=>{
      const fraction=Number.isFinite(audio.duration)&&audio.duration>0?audio.currentTime/audio.duration:0;
      bar.style.setProperty('--at',(100*fraction).toFixed(2)+'%');
    };
    update();
    audio.addEventListener('timeupdate',update);
    meter(bar,audio,true);
  }
  // Try anonymous CORS only for providers supporting it. If that changes,
  // retry the same file through ordinary native playback, without sampling.
  static async play(audio,url){
    const same=audio.src===url;
    const readable=!same&&audio.captureStream&&/^https:\/\/(everyayah\.com|audio\.opendua\.org)\//i.test(url);
    if(!readable){
      if(!same){audio.removeAttribute?.('crossorigin');audio.src=url;}
      return audio.play();
    }
    const guard=e=>{if(audio.src===url)e.stopImmediatePropagation();};
    audio.addEventListener('error',guard,true);
    audio.crossOrigin='anonymous';audio.src=url;
    try{await audio.play();}
    catch(error){
      if(audio.src!==url||error.name==='AbortError'||error.name==='NotAllowedError')throw error;
      audio.removeAttribute('crossorigin');audio.src=url;
      return audio.play();
    }finally{audio.removeEventListener('error',guard,true);}
  }
  static preview(audio,t){
    const root=document.createElement('div');
    root.style.flex='1 1 100%';root.style.minWidth='0';
    root.innerHTML=`<style>${waveStyle}</style>${strip('<button type="button"></button>','<input type="range" min="0" step="0.1" hidden>')}`;
    const bar=root.querySelector('.nh-strip'),btn=root.querySelector('button'),seek=root.querySelector('input');
    const volume=document.createElement('input');
    volume.type='range';volume.min=0;volume.max=100;volume.value=Math.round(audio.volume*100);
    volume.setAttribute('aria-label',t('Volume'));
    volume.style.cssText='max-width:100%;accent-color:var(--nh-action)';
    volume.oninput=()=>{audio.muted=false;audio.volume=+volume.value/100;};
    audio.addEventListener('volumechange',()=>{volume.value=audio.muted?0:Math.round(audio.volume*100);});
    const level=document.createElement('label');
    level.style.cssText='display:flex;align-items:center;gap:8px;font-size:12px;margin:6px 12px';
    level.append(t('Volume'),volume);
    root.append(level);
    seek.setAttribute('aria-label',t('Spring naar een tijdstip'));
    seek.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=+seek.value;};
    btn.onclick=()=>audio.paused?audio.play().catch(()=>audio.onerror?.()):audio.pause();
    const update=()=>{
      const active=!audio.paused&&!audio.ended;
      transport(btn,active?'pause':'play',t(active?'Pauzeren':'Afspelen'));
      seek.hidden=!(audio.duration>0&&Number.isFinite(audio.duration));
      if(!seek.hidden){seek.max=audio.duration;seek.value=audio.currentTime;}
      bar.style.setProperty('--at',(seek.hidden?0:100*audio.currentTime/audio.duration)+'%');
      meter(bar,audio,active);
    };
    for(const ev of ['timeupdate','durationchange','pause','play','playing','ended','emptied'])audio.addEventListener(ev,update);
    audio.before(root);audio.hidden=true;audio.controls=false;update();
    return root;
  }
  constructor(ui,t){
    this.ui=ui;
    this.t=t;
    const player=this.root=document.createElement('div');
    player.id='recitation-player';
    player.innerHTML=`<style>${waveStyle}</style>${RecitationPlayer.strip()}<div class="times"></div>`;
    const strip=player.querySelector('.strip'),signal=player.querySelector('.signal'),times=player.querySelector('.times');
    this.strip=strip;
    if(ui.playRange){
      ui.playRange.before(player);
      strip.prepend(ui.playRange);
      strip.append(ui.endPractice);
      signal.insertAdjacentHTML('beforeend','<input type="range" min="0" step="0.1" id="practiceSeek" hidden>');
      this.seek=signal.querySelector('input');
      this.seek.setAttribute('aria-label',t('Spring naar een tijdstip'));
      this.seek.oninput=()=>{if(this.audio&&Number.isFinite(this.audio.duration))this.audio.currentTime=+this.seek.value;};
      times.innerHTML='<span></span><span></span>';
      this.times=times;
      transport(ui.endPractice,'stop',t('Stoppen'));
      this.practice(null);
      return;
    }
    if(ui.listen){
      ui.listen.before(player);
      strip.prepend(ui.listen);
      strip.insertAdjacentHTML('beforeend','<button id="stop" type="button" hidden></button>');
      signal.insertAdjacentHTML('beforeend','<input type="range" min="0" step="0.1" id="seek" hidden>');
      times.innerHTML='<span id="elapsed"></span><span id="duration"></span>';
      for(const node of player.querySelectorAll('[id]'))ui[node.id]=node;
      ui.seek.setAttribute('aria-label',t('Spring naar een tijdstip'));
      ui.seek.oninput=()=>{if(Number.isFinite(ui.audio.duration))ui.audio.currentTime=+ui.seek.value;};
      for(const event of ['timeupdate','durationchange','loadedmetadata','seeked']){
        ui.audio.addEventListener(event,()=>this.verse());
      }
    }else{
      const controls=ui.play.parentElement;
      controls.replaceWith(player);
      player.before(ui.track);
      strip.prepend(ui.play,ui.pause);
      strip.append(ui.stop);
      signal.append(ui.progress,ui.seek);
      const old=ui.elapsed.closest('.progress');
      times.append(ui.elapsed,ui.duration);
      old.remove();
      transport(ui.play,'play',t('Afspelen'));
    }
    transport(ui.stop,'stop',t('Stoppen'));
  }
  progress(seconds,total){
    const percent=total>0&&Number.isFinite(seconds)?Math.min(100,Math.max(0,100*seconds/total)):0;
    this.root.style.setProperty('--at',percent.toFixed(2)+'%');
  }
  studio(paused,sameTrack,elapsed,duration,sample,buffering=false){
    const {play,pause,seek}=this.ui;
    const before=play.getRootNode().activeElement;
    play.hidden=!pause.hidden&&sameTrack;
    transport(pause,paused?'play':'pause',this.t(paused?'Hervatten':'Pauzeren'));
    if((before===play&&play.hidden)||(before===pause&&pause.hidden)){
      (play.hidden?pause:play).focus({preventScroll:true});
    }
    this.progress(seek.hidden?elapsed:+seek.value,duration);
    const local=this.ui.speaker.value==='local';
    meter(this.strip,local?this.ui.audio:null,sameTrack&&!paused&&!buffering&&(!local||!this.ui.audio.paused),sample);
  }
  practice(audio){
    this.audio=audio;
    meter(this.strip,audio,!!audio&&!audio.paused);
    const duration=Number.isFinite(audio?.duration)?audio.duration:0;
    const elapsed=audio?.currentTime||0;
    const playing=audio&&!audio.paused;
    transport(this.ui.playRange,playing?'pause':'play',this.t(playing?'Pauzeren':audio?'Hervatten':'Oefenen op dit apparaat'));
    this.seek.hidden=!duration;
    if(duration){
      this.seek.max=duration;
      this.seek.value=elapsed;
      this.seek.setAttribute('aria-valuetext',clock(elapsed));
    }
    this.times.firstChild.textContent=clock(elapsed);
    this.times.lastChild.textContent=duration?clock(duration):'—';
    this.progress(elapsed,duration);
  }
  verse(){
    const {audio,output,listen,seek,stop,elapsed,duration}=this.ui;
    const {remote,trackLength}=this.ui;
    const local=(output.value==='local'||trackLength)&&audio.hasAttribute('src')&&!audio.ended;
    const active=local||remote;
    const total=remote?.media_duration||(local&&Number.isFinite(audio.duration)?audio.duration:trackLength||0);
    const playing=remote?remote.state!=='paused':local&&!audio.paused;
    const stamp=Date.parse(remote?.media_position_updated_at);
    const delay=remote&&playing&&Number.isFinite(stamp)?Math.max(0,(Date.now()-stamp)/1000):0;
    const at=remote?Math.min(total,(remote.media_position||0)+delay):local?audio.currentTime:0;
    transport(listen,playing?'pause':'play',this.t(playing?'Pauzeren':active&&(at||remote)?'Hervatten':'Afspelen'));
    stop.hidden=!active;
    meter(this.strip,remote?null:audio,!!playing);
    seek.hidden=!(local&&Number.isFinite(audio.duration)&&audio.duration);
    if(!seek.hidden){
      seek.max=total;
      seek.value=at;
      seek.setAttribute('aria-valuetext',clock(at));
    }
    elapsed.textContent=clock(at);
    duration.textContent=total?clock(total):'—';
    this.progress(at,total);
  }
}

// Both cards use the same controls. Their saved lists and playable references stay separate.
const libraryStyle=`
  .reciter-title{display:flex;align-items:center;gap:4px;min-width:0}
  .reciter-title h2{min-width:0}
  .hero .reciter-info{min-width:0}
  .hero:has(#libraryToggle){gap:clamp(5px,1vw,14px);padding-inline:0;container-type:inline-size}
  .verse-reciter{display:flex;align-items:center;width:100%;gap:4px}
  @container(max-width:355px){.hero .portrait{width:50px;height:50px;flex-basis:50px}.hero h2{font-size:18px}}
  #favorite.icon-btn,#libraryToggle.icon-btn{display:grid;place-items:center;flex:none;width:44px;height:44px;
    background:transparent;padding:0;border:none;color:var(--nh-card-accent-ink,#efbe81);border-radius:50%}
  #favorite[aria-pressed=false] svg{fill:none}
  #libraryToggle.icon-btn{margin-inline-start:auto;border:1px solid var(--nh-card-line,#537763);color:inherit}
  #favorite.icon-btn:hover,#libraryToggle.icon-btn:hover,#libraryToggle.icon-btn[aria-expanded=true]{background:var(--nh-card-soft,#34584a)}
  #library[hidden],#library [hidden],#libraryToggle[hidden],#favorite[hidden]{display:none!important}
  #library{--gold:var(--nh-card-accent-ink,#efbe81);--line:var(--nh-card-line,#476457);margin-block:14px;
    border-radius:15px;border:1px solid var(--line);padding:8px;min-width:0;
    background:color-mix(in srgb,var(--nh-card,#1d362c) 85%,#000)}
  #library [role=tablist]{display:flex;gap:5px;margin-bottom:6px}
  #library button{display:flex;align-items:center;gap:9px;min-height:44px;color:inherit;
    background:none;border:0;text-align:start;padding:5px 8px;min-width:0;font:inherit;font-size:13px;
    border-radius:10px;overflow-wrap:anywhere;line-height:1.35}
  #library button:hover:not(:disabled){background:var(--nh-card-soft,#315041)}
  #library button[role=tab]{flex:1;justify-content:center;text-align:center;padding:5px;font-weight:600}
  #library button[role=tab][aria-selected=true]{background:color-mix(in srgb,var(--nh-card-text,#eee) 14%,var(--nh-card,#1d362c));color:var(--gold)}
  #library .item{display:flex;align-items:center;gap:4px}
  #library .item button:first-child{flex:1;padding-block:8px}
  #library .item button:first-child>svg{width:33px;height:33px;box-sizing:border-box;padding:6px;border-radius:10px;background:var(--nh-card-soft,#34584a)}
  #library svg{flex:none;color:var(--gold)}
  #library .item button:last-child:not(:only-child){width:44px;justify-content:center}
  #library .item button[aria-expanded=true] svg{transform:rotate(90deg)}
  #library .item bdi{display:block;font-weight:600}
  #library .item small{display:block;font-size:12px;color:var(--nh-card-muted,#bcd0c1)}
  #library .item [aria-current=true] svg{outline:1px solid var(--gold)}
  #library .item .open-verse{flex:1;display:block;padding:0}
  #library .actions{display:flex;flex-wrap:wrap;gap:4px;padding-block:5px;border-block-start:1px solid var(--line)}
  #library .actions button{color:var(--gold)}
  #library .actions input{min-width:0;flex:1;width:100%;padding:8px;background:var(--nh-card-soft,#1d362c);
    border:1px solid var(--line);border-radius:9px;color:inherit;font:inherit}
  #libraryStatus{color:var(--nh-card-muted,#c5dacd);font-size:12px;margin:6px 8px}
  #libraryStatus:empty{display:none}
  #queue{max-height:20rem;overflow:auto;overscroll-behavior:contain}
  #track{display:block;margin-bottom:8px;font-size:13px;color:var(--nh-card-muted,#c5dacd)}
`;

export class RecitationLibrary {
  constructor(ui,options){
    Object.assign(this,options);
    this.ui=ui;
    const {library,favorite,libraryToggle}=ui;
    favorite.hidden=libraryToggle.hidden=false;
    favorite.innerHTML=icon('star');
    libraryToggle.innerHTML=icon('dots');
    label(libraryToggle,this.t('Afspeellijsten en favorieten'));
    libraryToggle.setAttribute('aria-controls','library');
    libraryToggle.setAttribute('aria-expanded','false');
    library.innerHTML=`<style>${libraryStyle}</style>
      <div role="tablist"><button type="button" role="tab" id="favoritesTab" aria-controls="libraryPanel"></button>
      <button type="button" role="tab" id="listsTab" aria-controls="libraryPanel"></button></div>
      <div role="tabpanel" id="libraryPanel"></div><p id="libraryStatus" role="status"></p>`;
    for(const node of library.querySelectorAll('[id]'))ui[node.id]=node;
    this.tab='favorites';
    this.listName='';
    favorite.onclick=()=>this.change('favorite',this.current());
    libraryToggle.onclick=()=>this.toggle(library.hidden);
    ui.favoritesTab.onclick=()=>this.show('favorites');
    ui.listsTab.onclick=()=>this.show('lists');
    library.onkeydown=e=>{
      if(e.key==='Escape'){this.toggle(false);libraryToggle.focus();}
      if(e.target.role==='tab'&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
        e.preventDefault();
        this.show(e.key==='Home'?'favorites':e.key==='End'?'lists':this.tab==='lists'?'favorites':'lists');
        ui[this.tab+'Tab'].focus();
      }
    };
  }
  toggle(open){
    this.ui.library.hidden=!open;
    this.ui.libraryToggle.setAttribute('aria-expanded',String(open));
    if(open)this.render(true);
  }
  show(tab,name='',adding=false){
    this.tab=tab;
    this.listName=name;
    this.adding=adding;
    this.detail=null;
    this.message('');
    this.render(true);
  }
  message(text){
    this.ui.libraryStatus.textContent=text?this.t(text):'';
  }
  button(parent,action,text,click,symbol=''){
    const b=document.createElement('button');
    b.type='button';
    b.dataset.library=action;
    if(symbol)b.innerHTML=icon(symbol);
    if(text)b.append(this.t(text));
    b.onclick=click;
    parent.append(b);
    return b;
  }
  group(parent,cls){
    const row=document.createElement('div');
    row.className=cls;
    parent.append(row);
    return row;
  }
  describe(button,title,sub){
    const body=document.createElement('span'),name=document.createElement('bdi'),info=document.createElement('small');
    body.setAttribute('data-i18n-skip','');
    name.textContent=title;
    info.textContent=sub;
    body.append(name,info);
    button.append(body);
  }
  render(force=false){
    const {favorite,library,favoritesTab,listsTab,libraryPanel:panel}=this.ui;
    const data=this.read(),ref=this.current(),favorites=data.lists[0];
    const saved=favorites.tracks.includes(ref);
    favorite.disabled=!ref||this.busy;
    if(favorite.getAttribute('aria-pressed')!==String(saved)){
      favorite.setAttribute('aria-pressed',String(saved));
      label(favorite,this.t(saved?'Favoriet verwijderen':'Favoriet opslaan'));
    }
    if(library.hidden||(!force&&this.revision===data.revision&&this.shown===ref))return;
    this.revision=data.revision;
    this.shown=ref;
    const isFav=this.tab==='favorites';
    for(const [tab,active,text,count] of [[favoritesTab,isFav,'Favorieten',favorites.tracks.length],[listsTab,!isFav,'Afspeellijsten',data.lists.length-1]]){
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
      tab.textContent=this.t(text)+' · '+count;
      if(active)panel.setAttribute('aria-labelledby',tab.id);
    }
    const position=panel.querySelector('#queue')?.scrollTop||0;
    panel.replaceChildren();
    const list=isFav?favorites:data.lists.find(l=>l.name&&l.name===this.listName);
    if(!list){
      if(this.adding)this.button(panel,'cancel','Terug',()=>this.show('favorites'));
      for(const row of data.lists.slice(1)){
        const b=this.button(this.group(panel,'item'),this.adding?'add':'open','',()=>{
          if(this.adding)this.change('add',this.current(),row.name);
          else this.show('lists',row.name);
        },this.adding?'add':'list');
        this.describe(b,row.name,this.t('Opnamen')+' · '+row.tracks.length);
      }
      const actions=this.group(panel,'actions');
      this.button(actions,'new','Nieuwe afspeellijst',()=>{
        actions.replaceChildren();
        const field=document.createElement('input');
        field.maxLength=60;
        field.id='listName';
        field.placeholder=this.t('Nieuwe afspeellijst');
        field.setAttribute('aria-label',field.placeholder);
        actions.append(field);
        const create=this.button(actions,'create','Lijst maken',()=>this.change('create',this.current(),field.value.trim()));
        field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();create.click();}};
        field.focus();
      },'add');
      return;
    }
    if(!isFav){
      const back=this.button(panel,'back','Terug',()=>this.show('lists'));
      const name=document.createElement('bdi');
      name.textContent=list.name;
      name.setAttribute('data-i18n-skip','');
      back.append(' · ',name);
    }
    const queue=this.group(panel,'tracks');
    queue.id='queue';
    for(const [index,id] of list.tracks.entries()){
      const item=this.resolve(id),row=this.group(queue,'item');
      const play=this.button(row,'resume','',()=>this.change('resume',id,list.name),'play');
      play.dataset.ref=id;
      play.setAttribute('aria-current',String(id===list.cursor));
      play.disabled=!item;
      const title=item?.title||this.t('Opname niet beschikbaar');
      this.describe(play,title,item?.sub||id);
      label(play,this.t('Lijst afspelen of hervatten')+' · '+title);
      if(this.openVerse){
        const open=this.button(row,'read','',()=>this.openVerse(id));
        open.className='open-verse';
        open.append(play.lastChild);
        play.style.flex='0 0 44px';
        label(open,title+' · '+id);
      }
      const more=this.button(row,'details','',()=>{
        this.detail=this.detail===id?null:id;
        this.render(true);
        this.ui.libraryPanel.querySelectorAll('[data-library=details]')[index]?.focus({preventScroll:true});
      },'arrow');
      label(more,this.t('Instellingen')+' · '+title);
      more.setAttribute('aria-expanded',String(this.detail===id));
      if(this.detail!==id)continue;
      const tools=this.group(queue,'actions');
      const action=(key,title)=>this.button(tools,key,title,()=>this.change(key,id,list.name));
      action('up','Omhoog').disabled=index===0;
      action('down','Omlaag').disabled=index===list.tracks.length-1;
      action('remember','Luisterplek bewaren');
      action('remove','Verwijder opname');
    }
    queue.scrollTop=position;
    const actions=this.group(panel,'actions');
    if(isFav)this.button(actions,'choose','Toevoegen aan lijst',()=>this.show('lists','',true),'add');
    else{
      this.button(actions,'add','Voeg gekozen opname toe',()=>this.change('add',this.current(),list.name),'add').disabled=!ref||list.tracks.includes(ref);
      if(!list.tracks.length)this.button(actions,'delete','Verwijder lege lijst',()=>this.change('delete',null,list.name));
    }
  }

  async change(action,id,name=''){
    if(this.busy)return;
    const data=structuredClone(this.read());
    const playbackKey=action==='resume'?this.playbackKey?.():null;
    let list=data.lists.find(row=>row.name===name);
    this.busy=true;
    this.ui.favorite.disabled=true;
    this.message('');
    try{
      if(action==='create'){
        if(!name||data.lists.length>=16||data.lists.some(row=>row.name.toLowerCase()===name.toLowerCase())){
          this.message('Kies een unieke lijstnaam');
          return;
        }
        list={name,tracks:[],cursor:'',seconds:0};
        data.lists.push(list);
      }
      if(!list)return;
      const index=list.tracks.indexOf(id);
      const add=action==='add'||(action==='favorite'&&index<0)||(action==='create'&&this.adding);
      if(add){
        if(!id||!this.resolve(id))return;
        if(index!==-1){this.message('Opname staat al in deze lijst');return;}
        list.tracks.push(id);
        if(!list.cursor)list.cursor=id;
      }else if((action==='favorite'||action==='remove')&&index>=0){
        list.tracks.splice(index,1);
        if(list.cursor===id){
          list.cursor=list.tracks[index]||list.tracks[index-1]||'';
          list.seconds=0;
        }
      }else if(action==='delete'&&name&&!list.tracks.length){
        data.lists=data.lists.filter(row=>row!==list);
        if(data.open===name)data.open='';
      }else if(action==='resume'||action==='remember'){
        if(index<0)return;
        if(action==='remember'){
          const seconds=this.position(id);
          if(!Number.isFinite(seconds)){this.message('Speel eerst deze opname af');return;}
          list.seconds=Math.max(0,Math.floor(seconds));
        }else if(list.cursor!==id)list.seconds=0;
        list.cursor=id;
        data.open=name;
      }else if(action==='up'||action==='down'){
        const next=index+(action==='up'?-1:1);
        if(index<0||next<0||next>=list.tracks.length)return;
        [list.tracks[index],list.tracks[next]]=[list.tracks[next],list.tracks[index]];
      }else if(action!=='create')return;
      if(!await this.save(data))return;
      if(action==='resume'&&this.playbackKey?.()===playbackKey)await this.play(list);
      if(action==='delete'||action==='add'||action==='create')this.show('lists',action==='delete'?'':name);
      if(action==='remember')this.message('Luisterplek opgeslagen');
    }finally{
      this.busy=false;
      this.render();
    }
  }
}
