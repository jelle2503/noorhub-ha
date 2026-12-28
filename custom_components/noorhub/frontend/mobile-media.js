// One owner for hardware controls. Do not retain a detached card after a source change.
let owner;
const attempt=fn=>{try{return fn();}catch{}};
const logo=new URL('./noorhub-mark.png',import.meta.url).href;
const fallbackArt=[
  {src:logo,sizes:'256x256',type:'image/png'},
  {src:new URL('./app-icon.svg',import.meta.url).href,sizes:'512x512',type:'image/svg+xml'}
];
// The OS can fetch artwork outside the service worker. Compose a self-contained
// cover from the bundled scenes so it also works away from the home network.
const designs=new Map([
  ['quran',['live/makkah.webp','Makkah Live',.5,.65]],
  ['sunna',['live/madinah.webp','Madinah Live',.5,.60]],
  ['Quran Studio',['scenes/madinah-day.webp','Quran Studio',.98,.5]],
  ['Live Quran Radio',['scenes/hijaz-night.webp','Live Quran Radio',.88,.5]],
  ['Masjid Connect',['scenes/ramadan-day.webp','Masjid Connect',.9,.5]]
]);
const covers=new Map();
async function picture(src){
  const image=new Image();
  image.src=src;
  await image.decode();
  return image;
}
async function prepareCover(design){
  const [file,label,x,y]=design||[];
  const [mark,scene]=await Promise.all([picture(logo),file&&picture(new URL(file,import.meta.url).href)]);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fffcf5';
  ctx.fillRect(0,0,512,512);
  ctx.direction='ltr';
  ctx.textAlign='center';
  if(scene){
    const scale=Math.max(512/scene.width,292/scene.height);
    const width=512/scale,height=292/scale;
    ctx.drawImage(scene,(scene.width-width)*x,(scene.height-height)*y,width,height,0,0,512,292);
    ctx.fillStyle='#bb9353';
    ctx.fillRect(0,292,512,6);
    ctx.drawImage(mark,62,317,92,92);
    ctx.font='bold 62px system-ui, sans-serif';
    ctx.fillStyle='#064f46';
    ctx.fillText('NoorHub',299,383,282);
    ctx.font='bold 39px system-ui, sans-serif';
    ctx.fillStyle='#705127';
    ctx.fillText(label,256,453,380);
  }else{
    ctx.drawImage(mark,128,70,256,256);
    ctx.font='bold 66px system-ui, sans-serif';
    ctx.fillStyle='#064f46';
    ctx.fillText('NoorHub',256,395,362);
  }
  const type=scene?'image/jpeg':'image/png';
  return {src:canvas.toDataURL(type,.91),sizes:'512x512',type};
}
function coverFor(design){
  // Only fixed module designs are cached. Never retain a profile, title or stream URL.
  if(!covers.has(design))covers.set(design,prepareCover(design).catch(()=>{
    covers.delete(design);
    return design?coverFor(undefined):null;
  }));
  return covers.get(design);
}
export function releaseMedia(media){
  if(!owner || media && media!==owner.media)return;
  const {events,session,actions}=owner;
  owner=null;
  events.abort();
  for(const name of actions)attempt(()=>session.setActionHandler(name,null));
  attempt(()=>session.setPositionState());
  attempt(()=>{session.playbackState='none';session.metadata=null;});
}
export function attachMedia(media,{title,artist,album,channel,live=false,next,previous,onStop,onResume}={}){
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
  const credit=artist||album||'NoorHub';
  const info={title:title||album||'NoorHub',artist:/^NoorHub\b/i.test(credit)?credit:'NoorHub · '+credit,album:album||'NoorHub'};
  const publish=cover=>{
    if(!current())return;
    if(cover&&media.localName==='video')media.poster=cover.src;
    const artwork=cover?[cover,...fallbackArt]:fallbackArt;
    attempt(()=>{session.metadata=new MediaMetadata({...info,artwork});});
    if(!session.metadata)attempt(()=>{session.metadata=new MediaMetadata({...info,artwork:[fallbackArt[0]]});});
    if(!session.metadata)attempt(()=>{session.metadata=new MediaMetadata(info);});
  };
  publish();
  coverFor(designs.get(album==='NoorHub Live'?channel:album)).then(cover=>{if(cover)publish(cover);});
  status();
}
