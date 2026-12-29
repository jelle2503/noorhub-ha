const rad=Math.PI/180;
const wrap=a=>(a%360+360)%360;
export const difference=(target,heading)=>wrap(target-heading+180)-180;

export function qiblaFor(lat,lon,accuracy=0){
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return null;
 const a=lat*rad,b=21.4225*rad,d=(39.8262-lon)*rad;
 const y=Math.sin(d)*Math.cos(b);
 const x=Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(d);
 const cross=Math.hypot(x,y);
 const dot=Math.sin(a)*Math.sin(b)+Math.cos(a)*Math.cos(b)*Math.cos(d);
 const km=6371.0088*Math.atan2(cross,dot);
 // A position fix overlapping the target, a pole or its antipode has no reliable bearing.
 if(!Number.isFinite(accuracy)||accuracy<0||Math.min(cross,Math.cos(a))*6371008.8<=Math.max(1,accuracy*10))return null;
 return {bearing:wrap(Math.atan2(y,x)/rad),km};
}

export function compassReading(event,angle){
 const {webkitCompassHeading:ios,webkitCompassAccuracy:accuracy,alpha,beta,gamma}=event;
 // Ignore relative events, which may arrive interleaved with absolute readings.
 if(!Number.isFinite(ios)&&!(event.absolute===true||
    (event.type==='deviceorientationabsolute'&&event.absolute!==false)))return null;
 if(!Number.isFinite(beta)||!Number.isFinite(gamma))return null;
 if(Math.abs(beta)>25||Math.abs(gamma)>25)return {flat:false};
 if(Number.isFinite(ios)){
  if(ios<0||ios>360||Number.isFinite(accuracy)&&(accuracy<0||accuracy>25))return null;
  return {heading:wrap(ios+angle)};
 }
 if(!Number.isFinite(alpha)||alpha<0||alpha>360)return null;
 return {heading:wrap(360-alpha+angle)};
}

// Call from a user gesture, before any await. The returned function owns all listeners.
export function listen(onChange,onReady){
 let stopped=false,frame=0,timer,heading=null,last=null,waiting=true;
 function unavailable(){
  clearTimeout(timer);
  cancelAnimationFrame(frame);
  frame=0;heading=last=null;
  if(!stopped)onChange({unavailable:true});
 }
 function resetTimeout(){
  clearTimeout(timer);
  timer=setTimeout(unavailable,8000);
 }
 function update(){
  frame=0;
  if(stopped||!last)return;
  if(last.flat===false){
   heading=null;
   onChange(last);
  }else{
   const delta=heading===null?0:difference(last.heading,heading);
   if(Math.abs(delta)<.3||Math.abs(delta)>75)heading=last.heading;
   else{
    heading=wrap(heading+delta*.32);
    frame=requestAnimationFrame(update);
   }
   onChange({heading});
  }
 }
 function receive(event){
  const next=compassReading(event,window.screen.orientation?.angle??window.orientation??0);
  if(stopped)return;
  if(!next){
   // A bad calibration must not leave the previous instruction visible.
   if(last&&Number.isFinite(event.webkitCompassHeading))unavailable();
   return;
  }
  if(next.flat===false&&last?.flat===false){resetTimeout();return;}
  last=next;
  resetTimeout();
  if(!frame)frame=requestAnimationFrame(update);
 }
 function watch(result){
  if(stopped||!waiting)return;
  waiting=false;
  // Do not stack the iOS motion and location prompts.
  queueMicrotask(()=>{if(!stopped)onReady();});
  if(result!=='granted'){unavailable();return;}
  window.addEventListener('deviceorientationabsolute',receive);
  window.addEventListener('deviceorientation',receive);
  resetTimeout();
 }
 function denied(){watch('denied');}
 try{
  const api=window.DeviceOrientationEvent;
  if(!window.isSecureContext||!api)denied();
  else if(typeof api.requestPermission==='function')Promise.resolve(api.requestPermission(true)).then(watch,denied);
  else watch('granted');
 }catch{denied();}
 return ()=>{
  stopped=true;
  window.removeEventListener('deviceorientationabsolute',receive);
  window.removeEventListener('deviceorientation',receive);
  clearTimeout(timer);
  cancelAnimationFrame(frame);
 };
}
