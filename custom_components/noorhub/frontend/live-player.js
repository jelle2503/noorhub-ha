// The dialog lives outside #screen so a background refresh never restarts video.
const style = `
dialog.nh-live-viewer {
  position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;
  max-width:none;max-height:none;overflow:hidden;background:#020906;color:white;
}
.nh-live-viewer.nh-inline{position:absolute;inset:0;color:white;background:#020906}
.nh-live-dock{position:fixed;inset-inline-end:16px;bottom:calc(16px + env(safe-area-inset-bottom));width:min(336px,74vw);aspect-ratio:16/9;min-height:156px;z-index:24;isolation:isolate;border-radius:16px;overflow:hidden;border:1px solid var(--nh-scene-accent);box-shadow:0 6px 25px #0005;background:#020906}
.nh-live-dock:empty,.nh-live-stage .nh-live-return,.nh-live-dock .nh-cast-toggle{display:none}
.nh-live-dock .nh-live-stage .nh-live-return{display:grid;place-items:center;min-height:36px;width:36px;padding:0;font:20px/1 system-ui}
.nh-live-dock .nh-live-stage.is-playing.quiet .nh-live-bar:not(:has(:focus-visible)){opacity:1;pointer-events:auto}
.nh-live-dock .nh-live-stage .nh-live-bar{flex-wrap:nowrap;padding-bottom:5px}
.nh-live-dock .nh-live-stage .nh-live-bar b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.nh-live-dock .nh-live-bar button{flex:none}
.nh-live-dock .nh-live-stage .nh-live-state strong{display:none}
.nh-live-dock .nh-live-state{overflow:auto}
.nh-inline .nh-live-stage .nh-live-bar{padding:5px 9px;gap:6px}
.nh-inline .nh-live-bar b{display:block;font-size:14px}
.nh-inline .nh-live-stage .nh-live-close{min-height:36px;width:36px;font-size:22px}
.nh-inline .nh-live-state{gap:6px;padding:8px 12px;font-size:13px}
.nh-inline .nh-live-state strong{font-size:19px}
.nh-inline .nh-live-state [role=status]{font-size:13px}
.nh-inline .nh-live-stage .nh-live-state button{min-height:38px;padding:6px 12px}
.nh-live-viewer::backdrop {background:#020906}
.nh-live-stage {
  display:flex;flex-direction:column;position:relative;width:100%;height:100%;
  background:black;color:#fff;isolation:isolate;overscroll-behavior:contain;
}
.nh-live-stage video {display:block;width:100%;height:100%;min-height:0;object-fit:contain;background:#000}
.nh-live-bar {
  display:flex;align-items:center;gap:12px;flex-shrink:0;
  padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) 10px max(14px,env(safe-area-inset-left));
  background:linear-gradient(120deg,var(--nh-scene-shade,#0b1c1b),var(--nh-scene-bg,#091312));
  border-bottom:1px solid #ffffff20;
}
.nh-live-stage.is-playing .nh-live-bar {
  position:absolute;inset:0 0 auto;z-index:1;
  background:linear-gradient(var(--nh-scene-shadow,#020a0aee),var(--nh-scrim,#020a0a92),transparent);border:0;padding-bottom:24px;
  transition:opacity .2s ease;
}
.nh-live-stage.is-playing.quiet .nh-live-bar:not(:has(:focus-visible)){opacity:0;pointer-events:none}
@media (prefers-reduced-motion:reduce){.nh-live-stage.is-playing .nh-live-bar{transition:none}}
.nh-live-bar .nh-cast-toggle{width:44px;padding:5px;flex:none}
.nh-live-bar .nh-cast-toggle span{display:none}
@media(max-width:440px){.nh-live-stage .nh-live-bar{gap:4px;flex-wrap:wrap}.nh-live-stage button[data-station]{font-size:12px;padding:6px;flex:1;min-width:60px;white-space:normal}}
.nh-live-bar b {font-size:16px;letter-spacing:-.3px;margin-inline-end:auto}
.nh-live-bar b::before{content:'';display:inline-block;width:8px;height:8px;vertical-align:2px;
  margin-inline-end:10px;border-radius:50%;background:#ff7166;box-shadow:0 0 0 4px #ff716619}
.nh-live-stage button{min-height:44px;padding:8px 16px;border:1px solid #ffffff30;color:#fff;
  border-radius:24px;background:#ffffff09;font-size:14px;font-weight:600;white-space:nowrap}
.nh-live-stage button:is(:hover,:focus-visible){background:#ffffff24;outline:2px solid #fff;outline-offset:2px}
.nh-live-stage button[aria-pressed=true],.nh-live-state button{background:var(--nh-scene-accent,#fff8e4);color:var(--nh-scene-on-accent,#153a33)}
.nh-live-stage .nh-live-close{font:26px/1 system-ui;width:44px;padding:0;margin-inline-start:8px}
.nh-live-content{position:relative;min-height:0;flex:1}
.nh-live-state{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:14px;
  padding:16px;text-align:center;background:linear-gradient(var(--nh-scrim,#0416139e),var(--nh-scene-dusk,#041613f2)),var(--live-cover) center/cover}
.nh-live-stage [hidden]{display:none}
.nh-live-state strong{font:500 clamp(23px,4vw,48px)/1.1 Georgia,serif;color:var(--nh-scene-glow,#fff8e4)}
.nh-live-state [role=status]{font-size:15px;max-width:38ch}
@media(max-width:630px),(max-height:460px){
 .nh-live-bar b{display:none}.nh-live-bar{gap:6px;justify-content:center;padding-block-end:6px}
 .nh-live-stage button{padding-inline:10px;font-size:13px}
 .nh-live-stage .nh-live-close{margin-inline-start:auto}
}
`;

// A fresh signed address is requested only for a stream the user already started.
const reconnectDelays=[2000,5000,10000,15000,20000];

export class LivePlayer {
  constructor(host, channels, translate) {
    this.host=host;
    this.channels=channels;
    this.t=translate;
  }

  get storageKey(){
    const member=this.host.data?.household?.active||'self';
    return 'noorhub-live-start-'+(this.host.demo?'demo':this.host._hass?.user?.id||'local')+(member==='self'?'':'-'+member);
  }

  get startInline(){
    const key=this.storageKey;
    if(this.lastKey!==key){
      this.lastKey=key;
      this.inlinePreference=false;
      try{this.inlinePreference=localStorage.getItem(key)==='card';}catch{}
    }
    return this.inlinePreference;
  }

  set startInline(value){
    this.lastKey=this.storageKey;
    this.inlinePreference=value;
    try{localStorage.setItem(this.lastKey,value?'card':'fullscreen');}catch{}
  }

  tile(channel,board=this.saverBoard){
    const scope=board?.isConnected?board.shadowRoot:this.host.shadowRoot;
    return scope.querySelector('.noorhub-live-channel[data-value="'+channel+'"]')?.parentElement;
  }

  moveInline(target){
    if(this.viewer.parentElement===target)return;
    // A state-preserving DOM move keeps MediaSource, native controls and playback intact.
    if(target.moveBefore&&this.viewer.isConnected&&target.isConnected)target.moveBefore(this.viewer,null);
    else target.append(this.viewer);
  }

  parkInline(){
    if(!this.viewer?.classList.contains('nh-inline'))return;
    if(!this.dock){
      this.dock=document.createElement('div');
      this.dock.className='nh-live-dock';
      this.host.shadowRoot.append(this.dock);
    }
    this.moveInline(this.dock);
  }

  restoreInline(){
    if(!this.viewer?.classList.contains('nh-inline'))return;
    if(this.storageKey!==this.ownerKey||this.host.page==='wizard'){this.close(false);return;}
    const tile=this.tile(this.current.stream);
    if(tile)this.moveInline(tile);
    else this.parkInline();
  }

  open(channel,saverBoard=null) {
    const item=this.channels.find(entry=>entry.stream===channel);
    if(!item || !this.tile(channel,saverBoard))return;
    if(saverBoard&&this.current===item&&this.viewer?.classList.contains('nh-inline')){
      this.saverBoard=saverBoard;
      this.moveInline(this.tile(channel));
      return;
    }
    if(this.viewer){
      if(!this.viewer.classList.contains('nh-inline'))return;
      this.close(false);
    }
    this.saverBoard=saverBoard;
    const inline=!!saverBoard||this.startInline;
    this.ownerKey=this.storageKey;
    this.claimAudio=true;
    const dialog=this.viewer=document.createElement(inline?'div':'dialog');
    dialog.className=inline?'nh-live-viewer nh-inline':'nh-live-viewer';
    dialog.setAttribute('aria-label','NoorHub Live');
    dialog.innerHTML=`<style>${style}</style>
      <div class="nh-live-stage">
        <div class="nh-live-bar"><b>NoorHub Live</b>
          <button type="button" class="nh-live-close" autofocus>×</button>
        </div>
        <div class="nh-live-content">
          <video playsinline controls controlslist="nodownload nofullscreen"></video>
          <div class="nh-live-state"><strong></strong><span role="status"></span>
            <button type="button" hidden></button>
          </div>
        </div>
      </div>`;
    const close=dialog.querySelector('.nh-live-close');
    close.setAttribute('aria-label',this.t('Sluiten'));
    close.onclick=()=>this.close();
    if(this.host.tvCast&&!saverBoard){
      close.insertAdjacentHTML('beforebegin',this.host.tvCast.button(true));
      const button=close.previousElementSibling;
      button.removeAttribute('data-action');
      button.onclick=()=>{
        const station=this.current?.stream||channel;
        this.close(false);
        this.host.tvCast.open(station);
      };
    }
    if(inline){
      dialog.setAttribute('role','region');
      dialog.querySelector('b').textContent=item.name;
      const back=document.createElement('button');
      back.type='button';
      back.className='nh-live-return';
      back.textContent='↗';
      back.setAttribute('aria-label',this.t('Terug')+' · NoorHub Live');
      back.title=back.getAttribute('aria-label');
      back.onclick=()=>{
        this.host.openScoreTip?.('live');
        this.viewer?.querySelector('.nh-live-close')?.focus({preventScroll:true});
      };
      close.before(back);
      dialog.querySelector('video').setAttribute('controlslist','nodownload');
      close.removeAttribute('autofocus');
      this.tile(channel).append(dialog);
      close.focus({preventScroll:true});
      this.tune(channel);
      return;
    }
    for(const item of this.channels){
      const button=document.createElement('button');
      button.type='button';
      button.dataset.station=item.stream;
      button.textContent=item.name;
      button.onclick=()=>{if(item!==this.current){this.claimAudio=true;this.tune(item.stream);}};
      close.before(button);
    }
    const root=this.host.shadowRoot;
    root.append(dialog);
    dialog.oncancel=event=>{event.preventDefault();this.close();};
    dialog.onclose=()=>{if(this.viewer===dialog)this.close();};
    dialog.showModal();
    const stage=dialog.querySelector('.nh-live-stage');
    // Android can leave native fullscreen on unlock. The dialog still fills the
    // viewport. Only an explicit close or cancellation should stop playback.
    if(document.fullscreenEnabled&&!document.fullscreenElement && stage.requestFullscreen){
      stage.requestFullscreen().catch(()=>{});
    }
    this.tune(channel);
  }

  release(){
    clearTimeout(this.retryTimer);
    this.retryTimer=null;
    this.adhanChannel=null;
    const session=this.session;
    if(!session)return;
    this.session=null;
    clearTimeout(session.timer);
    clearInterval(session.watch);
    clearTimeout(session.controlsTimer);
    session.video.closest('.nh-live-stage').classList.remove('is-playing','quiet');
    session.controller.abort();
    session.hls?.destroy();
    const video=session.video;
    video.pause();
    video.removeAttribute('src');
    video.load();
  }

  connectionLost(){
    // Invalidate only an unresolved ticket. Playing HLS does not depend on HA.
    this.session?.waitingForUrl?.();
  }

  pauseForAdhan(){
    // Drop the HLS buffer and the retry/watchdog timers together. Resuming
    // an old ticket five minutes later can otherwise replay expired segments.
    const s=this.session;
    if(!this.viewer||(!this.retryTimer&&(!s||s.paused||s.blocked||(s.position!==undefined&&s.video.paused))))return;
    this.holdForAdhan();
  }

  holdForAdhan(){
    this.release();
    this.adhanChannel=this.current.stream;
    const state=this.viewer.querySelector('.nh-live-state');
    state.hidden=false;
    state.querySelector('button').hidden=true;
    state.querySelector('[role=status]').textContent=this.t('Gepauzeerd voor de adhan. Het afspelen gaat automatisch verder.');
  }

  resumeAfterAdhan(){
    if(this.adhanChannel&&this.viewer?.isConnected&&this.current?.stream===this.adhanChannel)
      this.tune(this.adhanChannel,1);
  }

  close(restoreFocus=true){
    const dialog=this.viewer;
    if(!dialog)return;
    this.viewer=null;
    this.release();
    const root=this.host.shadowRoot;
    if(root.fullscreenElement && dialog.contains(root.fullscreenElement))
      document.exitFullscreen().catch(()=>{});
    dialog.close?.();
    dialog.remove();
    this.dock?.remove();
    this.dock=null;
    this.claimAudio=false;
    if(restoreFocus)this.tile(this.current.stream)?.querySelector('button')?.focus({preventScroll:true});
    this.saverBoard=null;this.current=null;
  }

  async tune(channel,attempt=0){
    this.release();
    const item=this.current=this.channels.find(entry=>entry.stream===channel);
    const dialog=this.viewer;
    for(const button of dialog.querySelectorAll('[data-station]'))
      button.setAttribute('aria-pressed',String(button.dataset.station===channel));
    const state=dialog.querySelector('.nh-live-state');
    const status=state.querySelector('[role=status]');
    const action=state.querySelector('button');
    state.style.setProperty('--live-cover','url("'+item.image+'")');
    state.querySelector('strong').textContent=item.mosque;
    state.hidden=false;
    action.hidden=true;
    status.textContent=this.t(attempt?'Uitzending opnieuw verbinden…':'Uitzending laden…');
    const video=dialog.querySelector('video');
    video.setAttribute('aria-label',item.name);
    video.title=item.name+' · NoorHub Live';
    video.poster=new URL('./app-icon.svg',import.meta.url).href;
    if(this.host.adhanPause?.active){this.holdForAdhan();return;}
    const session=this.session={video,controller:new AbortController(),attempt,played:false};
    const {signal}=session.controller;
    const offline=()=>navigator.onLine===false||(!this.host.demo&&this.host._hass?.connected===false);
    const fail=error=>{
      if(signal.aborted)return;
      // The first playlist can fail before the browser emits "playing".
      const retry=!session.paused&&!session.blocked&&error?.name!=='NotSupportedError'&&
        !['unsupported','unauthorized','invalid_auth','access','invalid_profile'].includes(error?.code);
      this.release();
      state.hidden=false;
      status.textContent=this.t(retry?'Uitzending opnieuw verbinden…':'De uitzending is tijdelijk niet beschikbaar.');
      action.textContent=this.t('Opnieuw proberen');
      action.hidden=false;
      action.onclick=()=>this.tune(channel);
      if(!retry)return;
      const reconnect=()=>{
        if(this.viewer!==dialog||this.current!==item||this.session)return;
        // Don't queue requests in a disconnected HA client. Closing or switching
        // stations cancels this timer, including while waiting for the network.
        if(offline()){
          this.retryTimer=setTimeout(reconnect,3000);
          return;
        }
        this.tune(channel,Math.min(session.attempt+1,reconnectDelays.length));
      };
      // Slow down after repeated failures, without expiring an active session.
      this.retryTimer=setTimeout(reconnect,reconnectDelays[session.attempt]??60000);
    };
    if(this.host.demo&&!this.host.livePreview){
      this.release();
      status.textContent=this.t('Live kijken kan in NoorHub op Home Assistant.');
      return;
    }
    if(offline()){fail();return;}
    session.waitingForUrl=()=>fail({code:'connection_lost'});
    session.timer=setTimeout(fail,25000);
    try{
      const {url}=await (this.host.demo ? this.host.livePreview(channel,signal)
        : this.host._hass.callWS({type:'noorhub/live_video',channel}));
      if(signal.aborted)return;
      session.waitingForUrl=null;
      const play=async()=>{
        if(signal.aborted)return;
        try{await video.play();}
        catch(e){
          if(signal.aborted)return;
          if(e.name!=='NotAllowedError'){fail(e);return;}
          session.blocked=true;
          clearTimeout(session.timer);
          status.textContent='';
          action.hidden=false;
          action.textContent=this.t('Afspelen');
          action.onclick=play;
        }
      };
      const stage=dialog.querySelector('.nh-live-stage');
      const reveal=()=>{
        clearTimeout(session.controlsTimer);
        stage.classList.remove('quiet');
        if(!video.paused)session.controlsTimer=setTimeout(()=>stage.classList.add('quiet'),3000);
      };
      for(const event of ['pointermove','pointerdown','keydown','focusin'])
        stage.addEventListener(event,reveal,{signal});
      video.addEventListener('pause',()=>{
        if(!video.ended&&!video.error)session.paused=true;
        reveal();
      },{signal});
      video.addEventListener('playing',()=>{
        session.blocked=false;
        if(this.host.adhanPause?.active){this.holdForAdhan();return;}
        if(this.claimAudio||session.paused){
          this.claimAudio=false;
          this.host.prioritizeLive?.(session);
        }
        session.played=true;
        session.paused=false;
        session.position=video.currentTime;
        session.lastProgress=session.stableSince=performance.now();
        this.host.trackListening?.(video,'live',{album:'NoorHub Live',channel:item.stream,title:item.name,live:true,onStop:()=>this.close()});
        clearTimeout(session.timer);
        state.hidden=true;
        stage.classList.add('is-playing');
        reveal();
      },{signal});
      // Native HLS and MediaSource may stall indefinitely without an error event.
      // Measure playback progress rather than interpreting a single buffering event as failure.
      // Sleeping tabs can resume with a stale clock and no fresh video frame yet.
      const sampleAfterWake=()=>{
        if(document.hidden||!session.played||session.paused||video.paused)return;
        session.position=video.currentTime;
        session.lastProgress=performance.now();
      };
      document.addEventListener('visibilitychange',sampleAfterWake,{signal});
      document.addEventListener('resume',sampleAfterWake,{signal});
      window.addEventListener('pageshow',sampleAfterWake,{signal});
      session.watch=setInterval(()=>{
        if(signal.aborted||document.hidden||session.position===undefined||session.paused||video.paused)return;
        const now=performance.now();
        if(video.currentTime!==session.position){
          session.position=video.currentTime;
          session.lastProgress=now;
          if(now-session.stableSince>=30000)session.attempt=0;
        }else if(now-session.lastProgress>=15000)fail();
      },2000);
      video.addEventListener('error',fail,{signal});
      video.addEventListener('ended',fail,{signal});
      // Edge can report "maybe" for HLS even when its native player stalls.
      const mse=window.MediaSource?.isTypeSupported('video/mp4; codecs="avc1.42E01E,mp4a.40.2"');
      if(!mse && video.canPlayType('application/vnd.apple.mpegurl')){
        video.src=url;
        play();
      }else{
        const {default:Hls}=await import('./live/hls.light.min.mjs');
        if(signal.aborted)return;
        if(!Hls.isSupported()){fail({code:'unsupported'});return;}
        const hls=session.hls=new Hls({enableWorker:false,capLevelToPlayerSize:true,lowLatencyMode:false});
        hls.on(Hls.Events.ERROR,(_,error)=>{if(error.fatal)fail();});
        hls.on(Hls.Events.MANIFEST_PARSED,play);
        hls.loadSource(url);
        hls.attachMedia(video);
      }
    }catch(error){fail(error);}
  }
}
