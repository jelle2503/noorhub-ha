// One owner for hardware controls. Do not retain a detached card after a source change.
let owner;
const attempt=fn=>{try{return fn();}catch{}};
export function releaseMedia(media){
  if(!owner || media && media!==owner.media)return;
  const {events,session,actions}=owner;
  owner=null;
  events.abort();
  for(const name of actions)attempt(()=>session.setActionHandler(name,null));
  attempt(()=>session.setPositionState());
  attempt(()=>{session.playbackState='none';session.metadata=null;});
}
export function attachMedia(media,{title,artist,album,live=false,next,previous,onStop,onResume}={}){
  const session=navigator.mediaSession;
  if(!session?.setActionHandler||!media?.addEventListener||media.paused||media.ended)return;
  releaseMedia();
  const events=new AbortController(),actions=[],src=media.src;
  const record=owner={media,session,events,actions};
  const current=()=>owner===record&&media.src===src;
  const listen=(name,fn)=>media.addEventListener(name,fn,{signal:events.signal});
  const bind=(name,fn)=>attempt(()=>{
    session.setActionHandler(name,details=>{
      if(!current())return;
      Promise.resolve(attempt(()=>fn(details||{}))).catch(()=>{});
    });
    actions.push(name);
  });
  const position=()=>{
    if(!current()||live||!Number.isFinite(media.duration)||media.duration<=0||!(media.playbackRate>0))return;
    attempt(()=>session.setPositionState({duration:media.duration,playbackRate:media.playbackRate,
      position:Math.min(media.duration,Math.max(0,media.currentTime))}));
  };
  const status=()=>{
    if(!current())return;
    attempt(()=>{session.playbackState=media.paused?'paused':'playing';});
    position();
  };
  const end=()=>{if(owner===record)releaseMedia(media);};
  listen('pause',status);listen('playing',status);
  for(const name of ['durationchange','seeked','ratechange','loadedmetadata'])listen(name,position);
  for(const name of ['ended','emptied','error'])listen(name,end);
  document.addEventListener('visibilitychange',status,{signal:events.signal});
  const seek=value=>{if(Number.isFinite(value)&&Number.isFinite(media.duration))media.currentTime=Math.max(0,Math.min(media.duration,value));};
  bind('pause',()=>media.pause());
  bind('play',()=>onResume?onResume():media.play());
  bind('stop',()=>{media.pause();if(!live)seek(0);end();return onStop?.();});
  if(!live){
    bind('seekto',d=>seek(d.seekTime));
    bind('seekbackward',d=>seek(media.currentTime-(d.seekOffset||10)));
    bind('seekforward',d=>seek(media.currentTime+(d.seekOffset||10)));
    if(next)bind('nexttrack',next);
    if(previous)bind('previoustrack',previous);
  }
  const info={title:title||'NoorHub',artist:artist||'NoorHub',album:album||'NoorHub'};
  attempt(()=>{session.metadata=new MediaMetadata({...info,artwork:[{src:new URL('./noorhub-mark.png',import.meta.url).href,type:'image/png'}]});});
  if(!session.metadata)attempt(()=>{session.metadata=new MediaMetadata(info);});
  status();
}
