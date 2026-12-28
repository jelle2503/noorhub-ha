/* Prayer Journey · local sunrise, sunset and illustrated night. No external assets. */
const icons = {
 fajr:'M2 19h20M6 22h12M15 15A7 7 0 0 1 7 4a7 7 0 1 0 8 11ZM17 3v6m-3-3h6M20 11v2m-1-1h2',
 shuruq:'M2 18h20M6 21h12M6 18a6 6 0 0 1 12 0M12 9V2m-3 3 3-3 3 3M5 11 3 9m16 2 2-2M2 14h1m18 0h1',
 dhuhr:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 asr:'M16 10a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0ZM11.5 1v1.5M2 10h2m15 0h3M5 3l1.5 1.5M17 4.5 18.5 3M2 18l20-4M7 21l13-2.5',
 maghrib:'M2 18h20M6 21h12M6 18a6 6 0 0 1 12 0M12 2v7M9 6l3 3 3-3M5 11 3 9m16 2 2-2M2 14h1m18 0h1',
 isha:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11ZM17 2l1.2 3.8L22 7l-3.8 1.2L17 12l-1.2-3.8L12 7l3.8-1.2Z',
};

const clamp=x=>Math.max(0,Math.min(1,x));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const blend=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
const color=(a,alpha=1)=>'rgba('+a.map(Math.round).join(',')+','+clamp(alpha)+')';
const parse=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const white=[255,255,255],gold=[255,212,132];
// All sky stops are fractions of the actual day or night. Sunrise = 0, sunset = 1.
function painter(canvas,host){
 const ctx=canvas.getContext('2d');
 let width,height,scale,base,deep,paper,gild,frames,lastPalette;
 // Limit brightness independently of hue, including black/white custom themes.
 const tone=(rgb,target)=>{
  const y=rgb[0]*.213+rgb[1]*.715+rgb[2]*.072;
  return y>target?blend(rgb,[0,0,0],1-target/y):blend(rgb,white,(target-y)/(255-y));
 };
 function setColors(primary,accent){
  const original=host?.dataset.nhColors==='original';
  const key=primary+accent+original;
  if(lastPalette===key)return;
  lastPalette=key;
  const pigment=parse(primary);
  gild=parse(accent);
  if(original){
   // Original blue twilight, preserved for profiles that prefer each scene's own colours.
   deep=[10,20,45];
   paper=[252,251,255];
   base=blend(pigment,deep,.1);
   const tint=blend([91,159,209],base,.32);
   const night=blend(deep,base,.43),mid=blend([38,53,99],base,.43),low=blend([91,107,151],tint,.4);
   const noon=blend([82,163,223],tint,.37),aqua=blend([162,216,243],tint,.15);
   const dusk=blend([255,177,106],gild,.2);
   frames=[
    [-.51,night,mid,low],[-.18,night,mid,low],
    [-.116,blend(night,[48,56,110],.67),blend(mid,[120,108,159],.61),[234,156,147]],
    [-.043,blend(mid,[86,105,159],.6),[214,158,168],[255,205,149]],
    [0,blend(tint,[112,151,202],.7),[248,188,140],[255,227,163]],
    [.164,blend(noon,[133,187,218],.6),[192,226,240],[255,235,191]],
    [.5,noon,aqua,[246,246,214]],[.74,blend(noon,tint,.3),[190,216,226],[255,231,173]],
    [.932,blend(tint,[139,110,156],.6),[240,158,124],[255,211,121]],
    [1,blend(mid,[123,86,142],.58),[193,103,116],dusk],
    [1.055,blend(mid,[56,47,105],.59),blend([102,84,143],base,.2),[229,126,112]],
    [1.11,night,mid,blend([125,107,152],tint,.27)],[1.24,night,mid,low],[1.51,night,mid,low]
   ];
   return;
  }
  base=tone(pigment,63);
  const sand=blend(pigment,gild,.57);
  paper=tone(sand,246);
  deep=tone(blend(pigment,[34,30,39],.54),32);
  const mid=tone(blend(pigment,[69,66,79],.43),57);
  const low=tone(blend(sand,mid,.28),112);
  const dawn=tone(blend(gild,[233,150,114],.46),172);
  const dusk=tone(blend(gild,[252,166,88],.54),192);
  const noon=tone(pigment,154),haze=tone(sand,213),light=tone(gild,237);
  const violet=blend(mid,[97,69,106],.23);
  frames=[
   [-.51,deep,mid,low],[-.18,deep,mid,low],
   [-.116,mid,blend(low,violet,.33),dawn],
   [-.043,low,blend(dawn,haze,.43),light],
   [0,blend(noon,low,.38),blend(haze,dusk,.52),light],
   [.164,blend(noon,haze,.28),haze,light],
   [.5,noon,haze,paper],[.74,blend(noon,low,.11),haze,light],
   [.932,blend(low,noon,.27),blend(dawn,haze,.44),light],
   [1,blend(violet,low,.58),blend(dawn,low,.34),dusk],
   [1.055,violet,blend(violet,low,.52),blend(dawn,low,.58)],
   [1.11,deep,mid,low],[1.24,deep,mid,low],[1.51,deep,mid,low]
  ];
 }
 function skyColors(m){
  const k=frames.findIndex(f=>f[0]>m);
  const a=frames[k-1],b=frames[k],t=ease((m-a[0])/(b[0]-a[0]));
  return [1,2,3].map(i=>blend(a[i],b[i],t));
 }
 let seed=5169;
 function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const stars=Array.from({length:104},(_,i)=>[rand(),rand()*.78,rand()*.92+.38,rand()*6.28,i%13===0]);
 function glow(x,y,r,c,a){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color(c,a));g.addColorStop(.38,color(c,a*.39));g.addColorStop(1,color(c,0));
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
 }
 function disc(x,y,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
 function line(x,y,x2,y2,stroke,w=1){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()}
 const cloudShape=new Path2D('M0 26Q3 18 17 19Q20 11 31 12C38 -3 64 -6 73 12Q86 7 93 18Q106 16 111 22Q125 22 128 26C91 29 45 30 0 26Z');
 const mistShape=new Path2D('M0 27Q10 22 29 24Q38 17 47 20Q59 12 67 21Q84 16 96 24Q108 23 128 26Q69 32 0 27Z');
 function cloud(x,y,s,shade,amount,flip){
  ctx.save();ctx.translate(x,y);ctx.scale(flip?-s:s,s*.83);
  const g=ctx.createLinearGradient(0,0,0,30);
  g.addColorStop(0,color([255,253,237],.93*amount));g.addColorStop(1,color(blend(shade,white,.77),.43*amount));
  ctx.fillStyle=g;ctx.fill(cloudShape);ctx.fillStyle=color(shade,.21*amount);ctx.fill(mistShape);
  ctx.fillStyle=color(white,.4*amount);ctx.beginPath();ctx.ellipse(62,30,44,.65,0,0,Math.PI*2);ctx.fill();ctx.restore();
 }
 function constellation(seconds,amount){
  for(const [fx,fy,r,offset,big] of stars){
   if(Math.abs(fx-.5)<.2&&fy>.28)continue;
   const x=fx*width,y=fy*height,v=amount*(.62+.36*Math.sin(seconds*(big?1.18:.87)+offset));
   if(big){
    glow(x,y,10,[255,237,196],v*.48);
    ctx.save();ctx.translate(x,y);ctx.scale(r+.24,r+.24);ctx.fillStyle=color([255,239,197],v);
    ctx.beginPath();ctx.moveTo(0,-5);ctx.quadraticCurveTo(.6,-.5,4,0);ctx.quadraticCurveTo(.6,.5,0,5);ctx.quadraticCurveTo(-.6,.5,-4,0);ctx.quadraticCurveTo(-.6,-.5,0,-5);ctx.fill();ctx.restore();
   }else disc(x,y,r,color(white,v));
  }
 }
 const tower=new Path2D('M-3.8 0L-3.5 -44L-6 -49L-6 -51H-3V-69L-5 -73V-75H-2.7V-81L0 -96L2.7 -81V-75H5V-73L3 -69V-51H6V-49L3.5 -44L3.8 0Z');
 const dome=new Path2D('M-32 0V-26H-29C-34 -45 -11 -47 0 -62C11 -47 34 -45 29 -26H32V0Z');
 function mosque(x,y,size,paint,shade,lights,mirror){
  ctx.save();ctx.translate(x,y);ctx.scale(mirror?-size:size,size);
  function minaret(u,h){
   ctx.save();ctx.translate(u,0);ctx.scale(h,h);ctx.fillStyle=paint;ctx.fill(tower);
   line(0,-94,0,-101,paint,1);disc(0,-98,1.3,paint);
   line(-4.8,-73,4.8,-73,shade,1.3);line(-5.7,-49,5.7,-49,shade,1.7);
   ctx.fillStyle=color(gold,lights);ctx.fillRect(-1,-68,2,6);ctx.fillRect(-1,-42,2,5);
   ctx.restore();
  }
  function roof(u,s,dy){
   ctx.save();ctx.translate(u,dy);ctx.scale(s,s);ctx.fillStyle=paint;ctx.fill(dome);
   line(0,-59,0,-70,paint,1.2);disc(0,-65,1.7,paint);
   ctx.beginPath();ctx.arc(0,-71,3.2,0,Math.PI*1.35);ctx.strokeStyle=paint;ctx.lineWidth=1.35;ctx.stroke();
   line(-32,-26,32,-26,shade,1.8);
   for(let n=-3;n<=3;n++){
    const a=n*7;ctx.fillStyle=color([255,211,127],lights*(n===1 ? .59:.88));
    ctx.beginPath();ctx.moveTo(a-1.5,-12);ctx.lineTo(a-1.5,-19);ctx.quadraticCurveTo(a,-23,a+1.5,-19);ctx.lineTo(a+1.5,-12);ctx.fill();
   }
   ctx.restore();
  }
  minaret(-50,.84);minaret(43,1.02);
  ctx.fillStyle=paint;ctx.fillRect(-57,-14,116,17);roof(-31,.56,-6);roof(29,.51,-8);roof(0,.94,-4);
  ctx.restore();
 }
 function landscape(m,light,top,haze,sea){
  const w=width,h=height,sc=Math.min(w/670,h/238);
  const back=blend(top,base,.44),far=blend(back,haze,.28),middle=blend(back,base,.64),front=blend(deep,base,.1+light*.56);
  const ridge=(y,amp,phase,paint)=>{
   ctx.beginPath();ctx.moveTo(0,h);
   for(let i=0;i<=120;i++){
    const f=i/120,v=Math.sin(f*12+phase)*.45+Math.sin(f*27+phase*2)*.24+Math.sin(f*62-phase)*.1+Math.sin(f*97)*.035;
    ctx.lineTo(w*f,h*(y+amp*v-.045*Math.cos(f*2*Math.PI)));
   }
   ctx.lineTo(w,h);ctx.fillStyle=paint;ctx.fill();
  };
  ridge(.797,.115,1.4,color(far,.5));
  ridge(.824,.073,3.7,color(far,.76));
  mosque(w*.785,h*.876,sc*.64,color(middle,.8),color(far),.35*(1-light),true);
  ctx.fillStyle=color(middle,.88);
  for(let i=0;i<80;i++){
   const x=i*w/80,y=h*(.84+.012*Math.sin(2*i)+.018*Math.cos(i*.77));
   ctx.fillRect(x,y,w/80+1,h-y);
   if(i%5===1)disc(x+w/160,y,w/161,color(middle,.88));
  }
  const river=ctx.createLinearGradient(0,.87*h,0,h);
  river.addColorStop(0,color(blend(sea,back,.4)));river.addColorStop(1,color(blend(back,base,.54)));
  ctx.fillStyle=river;ctx.fillRect(0,.868*h,w,.14*h);
  for(let i=0;i<34;i++){
   const x=w*(.28+((i*.127+m/4500)%.5)),y=h*(.873+.12*(i*.713%1));
   line(x,y,x+sc*(6+i%8*3),y,color(sea,.12+.17*(i%3===0)),.8);
  }
  const ink=color(front),edge=color(blend(front,haze,.18));
  mosque(w*.146,h*.906,sc*.94,ink,edge,1-light*.94,false);
  mosque(w*.886,h*.906,sc*.77,ink,edge,1-light*.94,true);
  ctx.fillStyle=ink;
  ctx.beginPath();ctx.moveTo(0,h*.831);ctx.bezierCurveTo(.146*w,.841*h,.326*w,.89*h,.49*w,h*1.01);ctx.lineTo(0,h);ctx.fill();
  ctx.beginPath();ctx.moveTo(w,h*.814);ctx.quadraticCurveTo(.799*w,h*.813,.538*w,h*1.01);ctx.lineTo(w,h);ctx.fill();
  for(let i=0;i<16;i++){
   const f=(i%8)*.031,x=i<8?w*f:w*(1-f),y=h*(.863+f*.23);
   ctx.beginPath();ctx.ellipse(x,y,sc*(3.4+(i%3)),sc*(8+(i*7%16)),0,0,Math.PI*2);ctx.fill();
  }
 }
 function orb(x,y,isDay,a,m){
  const size=Math.max(9,Math.min(13,width/48));
  ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);
  if(isDay){
   glow(0,0,size*5.2,[255,207,104],.58);glow(0,0,size*2.7,[255,235,146],.83);
   for(let i=0;i<12;i++){
    const angle=i*Math.PI/6+m*.003,dx=Math.cos(angle),dy=Math.sin(angle);
    line(dx*size*1.42,dy*size*1.42,dx*size*(i%2?1.67:1.96),dy*size*(i%2?1.67:1.96),'#fff4c995',1.25);
   }
   disc(0,0,size*1.28,'#fff6cb55');disc(0,0,size,'#ffe58f');disc(0,-.8,size*.91,'#fffbd9');
  }else{
   glow(0,0,size*3.1,[211,226,255],.29);
   ctx.scale(size/12,size/12);ctx.rotate(-.16);
   ctx.fillStyle='#ffedb9';ctx.shadowColor='#ffe6a899';ctx.shadowBlur=8;
   ctx.beginPath();ctx.moveTo(4,-13);ctx.bezierCurveTo(-17,-15,-19,14,1,14);ctx.quadraticCurveTo(10,14,14,4);ctx.bezierCurveTo(3,10,-6,-5,4,-13);ctx.fill();
  }
  ctx.restore();
 }

 return function paint(phase,primary,accent,seconds,calm=false,drag=null){
  const w=drag?.width||canvas.clientWidth,h=drag?.height||canvas.clientHeight;
  if(!w||!h||!ctx)return;
  const ratio=drag?1:Math.min(window.devicePixelRatio||1,2);
  if(w!==width||h!==height||scale!==ratio){
   width=w;height=h;scale=ratio;
   canvas.width=Math.round(w*ratio);
   canvas.height=Math.round(h*ratio);
   ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  setColors(primary,accent);
  const {day,position,sky}=phase;
  const light=ease((sky+.11)/.27)*ease((1.093-sky)/.29);
  const [top,haze,sea]=skyColors(sky);
  const bg=ctx.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,color(top));bg.addColorStop(.56,color(haze));bg.addColorStop(.87,color(sea));bg.addColorStop(1,color(haze));
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  const at=f=>[arcX(f,w),h*arcY(f)];
  const [x,y]=at(position);
  const warm=Math.max(0,1-Math.min(Math.abs(sky),Math.abs(sky-1))/(day ? .3:.145));
  if(warm)glow(sky<.5?w*.085:w*.915,h*.81,h*1.42,[255,180,83],warm*.82);
  if(light<1)constellation(calm?seconds*.5:seconds,clamp(1.18-light*1.9));
  if(light>.003){
   const scale=Math.min(1.25,w/615);
   // Offset two layers so the clouds don't all stand still at once.
   const drift=(sky-.5)*.71;
   const breeze=Math.min(w*.042,32);
   const near=breeze*Math.sin(seconds*(calm ? .095 : .178)),far=calm?0:breeze*.72*Math.sin(seconds*.151+1.3);
   cloud(w*(.045+.32*drift)+near,h*.225,scale*1.2,haze,light*.78,false);
   cloud(w*(.945+.25*drift)+near,h*.29,scale*1.34,haze,light*.81,true);
   cloud(w*(.71+.28*drift)+far,h*.063,scale*.76,haze,light*.47,false);
   cloud(w*(.08+.21*drift)+far,h*.42,scale*.68,haze,light*.58,false);
   cloud(w*(.96+.12*drift)+far,h*.49,scale*.8,haze,light*.53,true);
  }
  if(light>.2){
   const flight=(sky+.11)/1.21;
   ctx.save();ctx.translate(w*(flight*1.25-.15),h*(.13+.024*Math.sin(sky*19)));
   ctx.globalAlpha=light*.59;
   for(let i=0;i<3;i++){
    const wing=calm?1.8:1.4+1.15*Math.sin(seconds*1.6+i),u=i*-14,v=i===1?6:-1;
    ctx.beginPath();ctx.moveTo(u-5,v-wing);ctx.quadraticCurveTo(u-1,v-wing,u,v);ctx.quadraticCurveTo(u+3,v-wing,u+5,v-wing);
    ctx.lineWidth=1.15;ctx.strokeStyle=color(base);ctx.stroke();
   }
   ctx.restore();
  }
  const morning=ease((sky+.102)/.073)*ease((1.065-sky)/.08);
  const bright=morning>.50;
  const ink=color(bright?deep:paper);
  const timeInk=bright?color(blend(deep,base,.26)):color(blend([255,234,167],gild,.12));
  // Keep the text readable even as the gradient crosses midtones at dawn and dusk.
  const twilight=1-Math.abs(2*morning-1);
  const veil=ctx.createRadialGradient(w*.5,h*.51,0,w*.5,h*.51,Math.min(w*.6,h*1.08));
  const hue=bright?paper:deep;
  const opacity=bright ? .4+.16*twilight : .6+.16*twilight;
  veil.addColorStop(0,color(hue,opacity));
  veil.addColorStop(.4,color(hue,opacity*(.56+.31*twilight)));
  veil.addColorStop(1,color(hue,0));
  ctx.fillStyle=veil;ctx.fillRect(0,0,w,h);
  canvas.parentElement.style.setProperty('--sky-ink',ink);
  canvas.parentElement.style.setProperty('--sky-time',timeInk);
  const arc=()=>{ctx.beginPath();ctx.moveTo(...at(0));ctx.quadraticCurveTo(w*.5,h*(2*arcY(.5)-arcY(0)),...at(1))};
  const metal=blend(gold,gild,.23);
  const track=blend(metal,base,morning);
  arc();ctx.strokeStyle=color(track,.45-.18*morning);ctx.lineWidth=1.1;ctx.stroke();
  ctx.save();ctx.beginPath();ctx.rect(0,0,x,h);ctx.clip();arc();ctx.strokeStyle=color(blend(metal,[255,249,206],morning),.96);ctx.lineWidth=1.75;ctx.stroke();ctx.restore();
  landscape((seconds%4500)*.5,light,top,haze,sea);
  orb(x,y,day,1,position*470);
 }
}

// Use instants for elapsed time, and the installation's calendar for day boundaries.
// Never derive an alarm, a prayer time or the next prayer from the illustration.
const dayMs=86400000;
function shiftDay(day,offset){
 return new Date(Date.parse(day)+offset*dayMs).toISOString().slice(0,10);
}

// One reversible path for the entire local date. Day/night colours continue to
// use the actual sunrise and sunset, independent of space reserved for labels.
const minute=60000;
const arcY=f=>.73-1.96*f*(1-f);
const edge=w=>Math.max(25,w*.044);
const arcX=(f,w)=>edge(w)+(w-2*edge(w))*f;

function localStart(panel,day){
 // Find the first local minute, including 23/25-hour days and midnight shifts.
 const utc=Date.parse(day)/minute;
 let lo=utc-1440,hi=utc+1440;
 while(lo<hi){
  const mid=Math.floor((lo+hi)/2);
  if(panel.localDay(mid*minute)<day)lo=mid+1;else hi=mid;
 }
 return lo*minute;
}

function prayerPath(start,end,events,width){
 const gap=Math.min(.197,Math.max(.075,74/Math.max(1,width-2*edge(width))));
 const stops=[{at:start,f:0}];
 for(const [i,event] of events.entries()){
  const min=i?stops[i].f+gap:.09;
  const max=.91-(events.length-i-1)*gap;
  const f=Math.min(max,Math.max(min,(event.at-start)/(end-start)));
  stops.push({...event,f});
 }
 stops.push({at:end,f:1});
 function map(value,from,to){
  for(let i=1;i<stops.length;i++){
   const a=stops[i-1],b=stops[i];
   if(value>b[from]||b[from]===a[from])continue;
   return a[to]+(b[to]-a[to])*clamp((value-a[from])/(b[from]-a[from]));
  }
  return stops.at(-1)[to];
 }
 return {start,end,stops:stops.slice(1,-1),width,
  position:at=>map(at,'at','f'),
  instant:x=>stops.find(stop=>Math.abs(arcX(stop.f,width)-x)<5)?.at??
   map(clamp((x-edge(width))/(width-2*edge(width))),'f','at')};
}

// Local wall-clock time in the installation zone, independent of the browser.
function fridayInstant(panel,day,path){
 if(!path||new Date(day+'T00:00:00Z').getUTCDay()!==5)return null;
 const time=panel.data.settings.jumua_time;
 if(!time){
  const at=panel.data.events.filter(e=>e.name==='jumua').map(e=>Date.parse(e.start))
   .filter(t=>t>=path.start&&t<path.end).sort((a,b)=>a-b)[0];
  return at??null;
 }
 if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))return null;
 const [h,m]=time.split(':').map(Number),wanted=h*60+m;
 const zone=panel.data.timezone||'Europe/Amsterdam';
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
 let at=path.start+wanted*minute;
 for(let i=0;i<3;i++){
  const [hh,mm]=clock.format(at).split(':').map(Number);
  if(hh*60+mm===wanted)return at>=path.start&&at<path.end?at:null;
  at+=(wanted-hh*60-mm)*minute;
 }
 return null;
}

function skyPhase(events, now, today){
 const sunrise=events.find(e=>e.day===today&&e.name==='shuruq')?.at;
 const sunset=events.find(e=>e.day===today&&e.name==='maghrib')?.at;
 if(sunrise<sunset&&now>=sunrise&&now<sunset){
  const progress=(now-sunrise)/(sunset-sunrise);
  return {day:true,progress,sky:progress};
 }
 const beforeDawn=now<sunrise;
 if(!beforeDawn&&!(now>=sunset))return null;
 // Some single-day sensors have no adjacent sunrise or sunset. Only the decorative
 // moon uses today's daylight length in that case. Real adjacent events take priority.
 const adjacent=shiftDay(today,beforeDawn?-1:1);
 const other=events.find(e=>e.day===adjacent&&e.name===(beforeDawn?'maghrib':'shuruq'));
 const start=beforeDawn?(other?.at??sunset-dayMs):sunset;
 const end=beforeDawn?sunrise:(other?.at??sunrise+dayMs);
 if(!(start<=now&&now<end&&end-start<25*3600000))return null;
 const progress=(now-start)/(end-start);
 // Align the twilight colours with Isha and Fajr without changing the speed of the moon.
 const evening=progress<=.5;
 const twilight=events.find(e=>e.name===(evening?'isha':'fajr')&&e.at>start&&e.at<end);
 const stop=evening ? .11 : .116;
 const offset=(evening?twilight?.at-start:end-twilight?.at)/(end-start);
 const pivot=offset>0&&offset<.5?offset:stop;
 const r=evening?progress:1-progress;
 const v=r<=pivot?stop*r/pivot:stop+(.5-stop)*(r-pivot)/(.5-pivot);
 return {day:false,progress,sky:evening?1+v:-v};
}

function remaining(ms,locale){
 const minutes=Math.ceil(ms/60000);
 const parts=[Math.floor(minutes/60),minutes%60].flatMap((value,index)=>value?
  [new Intl.NumberFormat(locale,{style:'unit',unit:index?'minute':'hour',unitDisplay:'short'}).format(value)]:[]);
 return new Intl.ListFormat(locale,{type:'conjunction'}).format(parts);
}

export class PrayerSky {
 static phase(events,now,today){return skyPhase(events,now,today);}
 static css=`
.pj-sky{container-type:inline-size;margin:-16px calc(-1 * var(--module-pad)) 0;font:14px/1.35 "Segoe UI",system-ui,sans-serif;font-variant-numeric:tabular-nums;color:var(--nh-card-text)}
.pj-sky .pj-view{position:relative;height:clamp(222px,34cqw,254px);background:var(--nh-card);isolation:isolate}
.pj-sky canvas{display:block;width:100%;height:100%;position:absolute;inset:0}
.pj-sky .pj-next{position:absolute;inset:38% 0 auto;display:grid;justify-items:center;gap:3px;color:var(--sky-ink,var(--nh-card-text));pointer-events:none}
.pj-sky .pj-handle,.pj-sky .pj-point{position:absolute;top:var(--y);left:var(--x);transform:translate(-50%,-50%);width:44px;height:44px;touch-action:none;user-select:none;-webkit-user-select:none;border:0;border-radius:50%;background:none;padding:0;color:var(--sky-ink)}
.pj-sky .pj-handle{cursor:grab;outline-offset:1px}
.pj-sky .pj-handle:active{cursor:grabbing}
.pj-sky .pj-handle:focus-visible,.pj-sky .pj-point:focus-visible{outline:2px solid currentColor}
.pj-sky .pj-handle:is(:hover,:active):not(:focus-visible){box-shadow:inset 0 0 0 1.5px #fff9}
.pj-sky .pj-point{cursor:pointer;display:grid;place-items:center}
.pj-sky .pj-point::after{content:'';width:9px;height:9px;border-radius:50%;background:var(--nh-card);border:2px solid var(--nh-action);box-shadow:0 0 0 1px #fff9,0 1px 5px #0005}
.pj-sky .pj-point:is(:hover,:focus-visible,[data-next],[aria-pressed=true])::after{background:var(--nh-action);border-color:#fff8de;box-shadow:0 0 0 1px #37260a75,0 1px 5px #0005}
.pj-sky .pj-point[data-near]::after{opacity:0}
.pj-sky .pj-caption{font-size:clamp(13px,2.1cqw,15px);font-weight:500;letter-spacing:.015em}
.pj-sky .pj-main{display:flex;align-items:baseline;gap:.31em;font-size:clamp(26px,5.7cqw,39px);line-height:1.28;letter-spacing:-.037em}
.pj-sky .pj-main strong,.pj-sky .pj-main time{font-weight:650}
.pj-sky .pj-main time{color:var(--sky-time,var(--nh-card-accent-ink))}
.pj-sky .pj-wait{font-size:clamp(12px,2cqw,14px);font-weight:500}
.pj-sky .pj-strip{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;padding:13px 12px}
.pj-sky button{font:inherit;color:inherit;letter-spacing:inherit;margin:0}
.pj-sky .pj-strip button{display:grid;justify-items:center;align-content:center;gap:4px;position:relative;background:transparent;border:0;border-radius:12px;width:100%;padding:11px 1px 12px;min-width:0}
.pj-sky .pj-strip button:hover{background:color-mix(in srgb,var(--nh-card-note) 62%,var(--nh-card))}
.pj-sky .pj-strip button:active{transform:translateY(1px)}
.pj-sky .pj-strip button[aria-current="true"]{color:var(--nh-card-note-accent);background:var(--nh-card-note)}
.pj-sky .pj-strip button[aria-current="true"]::after{content:"";position:absolute;bottom:1px;width:22px;height:3px;border-radius:3px;background:var(--nh-card-accent-ink)}
.pj-sky .pj-strip span{font-size:clamp(12px,2.1cqw,14px);font-weight:500}
.pj-sky .pj-strip time{font-weight:620;font-size:clamp(17px,3.3cqw,21px);line-height:1.22}
.pj-sky .pj-strip svg,.pj-sky .pj-service svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round}
.pj-sky .pj-when{position:absolute;pointer-events:none;z-index:1;left:var(--x);top:var(--y);color:var(--nh-card-text);font-size:13px;font-weight:650;line-height:1;display:flex;align-items:center;gap:5px;border-radius:20px;white-space:nowrap;padding:5px 9px;height:26px;background:var(--nh-card);box-shadow:0 2px 8px #081c292b;transform:translate(calc(-50% + var(--shift,0px)),calc(-100% - 22px))}
.pj-sky .pj-when[hidden]{display:none}
.pj-sky .pj-when::after{content:'';position:absolute;inset:auto auto -18px calc(50% - var(--shift,0px));width:2px;height:18px;background:currentColor;box-shadow:0 0 2px var(--nh-card)}
.pj-sky .pj-clock{position:absolute;inset-inline-start:12px;bottom:10px;display:flex;align-items:center;gap:6px;pointer-events:none;color:var(--nh-card-text,#213b33);background:var(--nh-card,#fff);background:color-mix(in srgb,var(--nh-card,#fff) 90%,transparent);font-size:13px;font-weight:600;line-height:1;height:26px;padding:0 9px;border-radius:20px}
.pj-sky .pj-clock svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:1.75;stroke-linecap:round}
.pj-sky .pj-service svg{width:19px;height:19px;color:var(--nh-card-accent-ink)}
.pj-sky .pj-service::after{color:var(--nh-card-accent-ink);height:21px;bottom:-21px}
.pj-sky .pj-strip svg{color:var(--nh-card-muted);margin-bottom:2px}
.pj-sky .pj-strip [aria-current="true"] svg{color:inherit}
.pj-sky .pj-strip [aria-current="true"] span{font-weight:650}
@container(max-width:505px){
 .pj-sky .pj-strip{grid-template-columns:repeat(3,minmax(0,1fr));padding:8px;gap:4px}
 .pj-sky .pj-strip button{gap:2px;padding:8px 0}
 .pj-sky .pj-strip svg{height:21px;width:21px;margin-bottom:0}
 .pj-sky .pj-main{font-size:clamp(23px,6.8cqw,31px)}
 .pj-sky .pj-next{top:40%}
}
.pj-sky [hidden],.pj-sky .pj-reset[hidden]{display:none}
.pj-sky .prayers,.pj-sky .prayers tr,.pj-sky .prayers td{display:block;width:100%;border:0;padding:0;margin:0}
.pj-sky .pj-strip small{font-size:.8em;color:inherit}
.pj-sky .pj-strip button:enabled,.pj-sky .pj-reset{cursor:pointer}
.pj-sky .pj-strip button:focus-visible,.pj-sky .pj-reset:focus-visible{outline:2px solid currentColor;outline-offset:1px}
.pj-sky .pj-reset{position:absolute;inset-block-start:5px;inset-inline-end:5px;display:grid;place-items:center;background:transparent;border:0;border-radius:50%;width:44px;height:44px;padding:4px}
.pj-sky .pj-reset svg{background:var(--nh-card);border-radius:50%;width:32px;height:32px;padding:5px;fill:none;stroke:currentColor;stroke-width:1.75}
.pj-sky .pj-view[data-orb=none]{height:150px;background:var(--nh-card-soft)}
.pj-sky .pj-main{max-width:95%;text-align:center}
.pj-sky .pj-main time,.pj-sky .pj-strip time{direction:ltr}
.pj-sky .pj-strip span{overflow-wrap:anywhere;max-width:100%}
.pj-sky ~ .rakaat-hint{margin-block:10px}
`;
 static markup(iqama,labels){
  const rows=Object.entries(icons).map(([name,path])=>`
   <tr data-prayer-row="${name}"><td>
    <button type="button" data-sky-prayer="${name}" aria-pressed="false">
     <svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>
     <span>${labels[name]}</span><time data-time="${name}"></time>
     ${iqama?`<small>Iqama <bdi data-iqama="${name}"></bdi></small>`:''}
    </button>
   </td></tr>`).join('');
  return `<div class="pj-sky">
   <div class="pj-view">
    <canvas aria-hidden="true"></canvas>
    <div class="pj-clock" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg><time dir="ltr"></time></div>
    <div class="pj-when pj-service" hidden><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M2 25h24M4 25V12L2.5 10 5 5l2.5 5L6 12v13m3 0V15h15v10M10 15C8 8 15 9 16.5 5 18 9 25 8 23 15M14 25v-4q2.5-5 5 0v4M16.5 5V2M4 14h2M9 17h15"/></svg><span>Jumu’ah</span><time dir="ltr" data-sky-jumua></time></div>
    <div class="pj-handle" hidden tabindex="0" role="slider" aria-orientation="horizontal" aria-valuemin="0"></div>
    <div class="pj-next" aria-live="polite" aria-atomic="true">
     <div class="pj-caption"></div>
     <div class="pj-main"><strong></strong><time></time></div>
     <div class="pj-wait"></div>
    </div>
    <button type="button" class="pj-reset" hidden title="Terug naar nu" aria-label="Terug naar nu">
     <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6"/></svg>
    </button>
   </div>
   <table class="prayers"><tbody class="pj-strip">${rows}</tbody></table>
  </div>`;
 }

 // Fill the same markup as the live table or sun arc, even before a prayer source is set.
 static preview(host,panel,tr,labels){
  const times={fajr:'05:38',shuruq:'07:10',dhuhr:'12:52',asr:'16:05',maghrib:'18:33',isha:'20:02'};
  const iqamas={fajr:'05:55',dhuhr:'13:10',asr:'16:20',maghrib:'18:43',isha:'20:15'};
  for(const heading of host.querySelectorAll('thead th'))heading.textContent=tr(heading.textContent,panel.locale);
  for(const row of host.querySelectorAll('[data-prayer-row]')){
   const name=row.dataset.prayerRow;
   // Keep the live panel clock from writing the household's times into a sample.
   delete row.dataset.prayerRow;
   row.querySelector('th,span').textContent=tr(labels[name],panel.locale);
   row.querySelector('[data-time]').textContent=times[name];
   row.querySelector('button')?.setAttribute('aria-current',String(name==='maghrib'));
   const iqama=row.querySelector('[data-iqama]');
   if(iqama){
    iqama.textContent=iqamas[name]||'—';
    if(iqama.parentElement.matches('small')){
     iqama.parentElement.hidden=!iqamas[name];
     iqama.previousSibling.textContent=tr('Iqama',panel.locale)+' ';
    }
   }
  }
  const view=host.querySelector('.pj-view');
  if(!view)return null;
  view.dataset.orb='sun';
  view.querySelector('.pj-clock').hidden=false;
  view.querySelector('.pj-clock time').textContent='17:30';
  view.querySelector('.pj-caption').textContent=tr('Volgend gebed',panel.locale);
  view.querySelector('.pj-main strong').textContent=tr(labels.maghrib,panel.locale);
  view.querySelector('.pj-main time').textContent=times.maghrib;
  const draw=painter(view.querySelector('canvas'),panel);
  const paint=()=>draw({day:true,position:.74,sky:.955},
   panel.style.getPropertyValue('--nh-primary'),panel.style.getPropertyValue('--nh-accent'),0);
  const resize=new ResizeObserver(paint);
  resize.observe(view);
  return {paint,disconnect:()=>resize.disconnect()};
 }

 constructor(root,panel,tr,labels,prayers){
  this.root=root;
  this.panel=panel;
  this.translate=text=>tr(text,panel.locale);
  this.labels=labels;
  this.prayers=prayers;
  this.view=root.querySelector('.pj-view');
  this.canvas=root.querySelector('canvas');
  this.clock=this.view.querySelector('.pj-clock');
  this.service=this.view.querySelector('.pj-service');
  this.service.querySelector('span').textContent=this.translate('Jumu’ah');
  this.draw=painter(this.canvas,panel);
  this.buttons=[...root.querySelectorAll('[data-sky-prayer]')];
  this.reset=root.querySelector('.pj-reset');
  this.reset.title=this.translate('Terug naar nu');
  this.reset.setAttribute('aria-label',this.reset.title);
  this.reset.onclick=()=>this.select(null);
  this.buttons.forEach(b=>b.onclick=()=>this.select(b.dataset.skyPrayer));
  root.onkeydown=e=>{
   if(e.key==='Escape'&&(this.selected||this.previewAt!=null||this.drag)){e.stopPropagation();this.select(null)}
  };
  this.handle=this.view.querySelector('.pj-handle');
  this.handle.setAttribute('aria-label',this.translate('Sleep de zon of maan om de tijd te verkennen'));
  this.points=new Map(prayers.map(name=>{
   const button=document.createElement('button');
   button.type='button';
   button.className='pj-point';
   button.dataset.skyPoint=name;
   button.hidden=true;
   button.onclick=()=>this.select(name);
   this.handle.before(button);
   return [name,button];
  }));
  this.handle.onkeydown=e=>{
   if(!this.path||this.drag)return;
   const at=this.previewAt??this.path.stops.find(s=>s.name===this.selected)?.at??this.panel.now().getTime();
   const step={ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5,PageUp:60,PageDown:-60}[e.key];
   if(!step&&e.key!=='Home'&&e.key!=='End')return;
   e.preventDefault();
   e.stopPropagation();
   this.preview(e.key==='Home'?this.path.start:e.key==='End'?this.path.end:at+step*minute);
   this.resumeLater();
  };
  this.handle.onpointerdown=e=>{
   if(!this.path||this.drag||!e.isPrimary||e.button!==0)return;
   const rect=this.handle.getBoundingClientRect();
   this.handle.setPointerCapture(e.pointerId);
   this.previewDay=this.day;
   this.drag={id:e.pointerId,start:e.clientX,left:this.view.getBoundingClientRect().left,
    width:this.view.clientWidth,height:this.view.clientHeight,offset:e.clientX-rect.left-rect.width/2};
   clearTimeout(this.timer);
   this.handle.focus({preventScroll:true});
  };
  this.handle.onpointermove=e=>{
   if(e.pointerId!==this.drag?.id)return;
   if(this.drag.x==null&&Math.abs(e.clientX-this.drag.start)<3)return;
   this.drag.x=e.clientX;
   if(!this.moveFrame)this.moveFrame=requestAnimationFrame(()=>this.move());
  };
  this.handle.onpointerup=e=>{
   if(e.pointerId!==this.drag?.id)return;
   if(this.drag.x==null){
    // When the sun or moon covers a prayer, a tap still activates its marker.
    const point=Array.from(this.points.values()).find(button=>{
     if(button.hidden)return false;
     const rect=button.getBoundingClientRect();
     return Math.hypot(rect.left+rect.width/2-e.clientX,rect.top+rect.height/2-e.clientY)<=22;
    });
    if(point){this.select(point.dataset.skyPoint);return}
   }else{
    this.drag.x=e.clientX;
    this.move();
   }
   this.endDrag();
   this.update();
   if(this.previewAt!=null||this.selected)this.resumeLater();
  };
  this.handle.onpointercancel=this.handle.onlostpointercapture=e=>{
   if(e.pointerId===this.drag?.id)this.select(null);
  };
  this.resize=new ResizeObserver(()=>{
   if(this.drag)Object.assign(this.drag,{left:this.view.getBoundingClientRect().left,width:this.view.clientWidth,height:this.view.clientHeight});
   this.update();
  });
  this.resize.observe(this.view);
  // Only animate the decorative details while the card is visible. The panel's
  // shared clock still owns the time, the countdown and the position on the arc.
  this.visibility=new IntersectionObserver(([entry])=>{
   this.visible=entry.isIntersecting;
   this.paint();
  });
  this.visibility.observe(this.view);
 }

 destroy(){
  this.endDrag();
  clearTimeout(this.timer);
  this.resize.disconnect();
  this.visibility.disconnect();
  cancelAnimationFrame(this.frame);
 }

 move(){
  cancelAnimationFrame(this.moveFrame);
  this.moveFrame=null;
  if(!this.drag||!this.path)return;
  const {start,end}=this.path;
  const at=this.path.instant(this.drag.x-this.drag.left-this.drag.offset);
  const stamp=Math.max(start,Math.min(end-minute,Math.round(at/minute)*minute));
  if(stamp===this.previewAt)return;
  // The one-second clock and resize observer still handle changes to the schedule.
  // Between ticks only the moving handle, light, next prayer and preview time change.
  if(!this.drag.ready){this.preview(stamp);if(this.drag)this.drag.ready=true;return;}
  this.previewAt=stamp;
  const phase=skyPhase(this.times,stamp,this.day);
  if(!phase||!this.phase){this.update();return;}
  phase.position=this.path.position(stamp);
  this.phase=phase;
  const {handle,view,points,path,prayers,panel}=this;
  const time=panel.time(stamp);
  const x=arcX(phase.position,path.width);
  handle.style.setProperty('--x',100*x/path.width+'%');
  handle.style.setProperty('--y',100*arcY(phase.position)+'%');
  handle.setAttribute('aria-valuenow',String(Math.floor((stamp-start)/minute)));
  handle.setAttribute('aria-valuetext',time);
  view.querySelector('.pj-main time').textContent=time;
  const marker=path.stops.find(s=>s.at===stamp);
  const next=this.times.find(e=>e.at>stamp&&prayers.includes(e.name)&&(e.day===this.day||e.day===this.tomorrow));
  if(next!==this.drag.next||marker!==this.drag.marker||!this.drag.painted){
   this.drag.next=next;this.drag.marker=marker;this.drag.painted=true;
   view.querySelector('strong').textContent=marker?this.translate(this.labels[marker.name]):'';
   view.querySelector('.pj-wait').textContent=next?this.translate('Daarna '+this.labels[next.name]+' om '+panel.time(next.start)):'';
   for(const button of this.buttons){
    const name=button.dataset.skyPrayer;
    const active=(marker||next)?.name===name&&(marker||next).at===path.stops.find(s=>s.name===name)?.at;
    button.setAttribute('aria-current',String(active));
    points.get(name)?.toggleAttribute('data-next',active);
   }
  }
  for(const stop of path.stops)points.get(stop.name)?.toggleAttribute('data-near',Math.abs(x-arcX(stop.f,path.width))<17);
  view.dataset.orb=phase.day?'sun':'moon';
  view.dataset.progress=phase.progress.toFixed(6);
  this.paint();
 }

 endDrag(){
  cancelAnimationFrame(this.moveFrame);
  this.moveFrame=null;
  const id=this.drag?.id;
  this.drag=null;
  if(id!=null&&this.handle.hasPointerCapture(id))this.handle.releasePointerCapture(id);
 }

 preview(at){
  const {start,end}=this.path;
  this.selected=null;
  this.previewAt=Math.max(start,Math.min(end-minute,Math.round(at/minute)*minute));
  this.previewDay=this.day;
  this.update();
 }

 resumeLater(){
  clearTimeout(this.timer);
  this.timer=setTimeout(()=>this.select(null),10000);
 }

 select(name){
  clearTimeout(this.timer);
  this.endDrag();
  if(this.panel.shadowRoot.activeElement===this.reset){
   (this.buttons.find(b=>b.dataset.skyPrayer===this.selected)||this.handle).focus({preventScroll:true});
  }
  this.previewAt=null;
  this.selected=this.selected===name?null:name;
  this.previewDay=this.panel.localDay(this.panel.now());
  if(this.selected)this.resumeLater();
  this.update();
 }

 updatePath(day,today,current){
  const w=this.view.clientWidth;
  if(!current||w<=44||!today.length){
   this.path=null;
   return;
  }
  if(this.day!==day||this.pathZone!==this.zone){
   this.day=day;
   this.pathZone=this.zone;
   this.start=localStart(this.panel,day);
   this.end=localStart(this.panel,shiftDay(day,1));
   this.path=null;
  }
  if(this.path?.width===w&&this.pathEvents===this.times)return;
  this.pathEvents=this.times;
  const prayers=this.prayers.map(name=>today.find(e=>e.name===name)).filter(Boolean);
  this.path=prayerPath(this.start,this.end,prayers.sort((a,b)=>a.at-b.at),w);
 }

 placeClock(now,day){
  const {path,clock,service,panel}=this;
  clock.hidden=!this.phase||!path;
  service.hidden=true;
  if(clock.hidden)return;
  const w=path.width,h=this.view.clientHeight;
  const key=[day,panel.data.timezone,panel.data.settings.jumua_time];
  if(this.fridayEvents!==this.events||this.fridayKey!==key.join('|')){
   this.fridayEvents=this.events;this.fridayKey=key.join('|');
   this.fridayAt=fridayInstant(panel,day,path);
  }
  const clockTime=clock.querySelector('time'),text=panel.time(now);
  if(clockTime.textContent!==text)clockTime.textContent=text;
  if(this.fridayAt==null)return;
  service.hidden=false;
  const time=service.querySelector('time'),friday=panel.time(this.fridayAt);
  if(time.textContent!==friday)time.textContent=friday;
  const f=path.position(this.fridayAt),x=arcX(f,w),y=arcY(f)*h;
  const half=service.offsetWidth/2;
  let left=half+5,right=w-5-half;
  if(!this.reset.hidden&&y<96){
   if(getComputedStyle(this.view).direction==='rtl')left+=44;else right-=44;
  }
  service.style.setProperty('--x',x+'px');service.style.setProperty('--y',y+'px');
  service.style.setProperty('--shift',(Math.min(right,Math.max(left,x))-x)+'px');
 }

 placeControls(at,event){
  const path=this.path;
  const available=!!this.phase&&!!path;
  const place=(node,f)=>{
   node.style.setProperty('--x',arcX(f,path.width)*100/path.width+'%');
   node.style.setProperty('--y',arcY(f)*100+'%');
  };
  for(const [name,button] of this.points){
   const stop=available&&path.stops.find(s=>s.name===name);
   button.hidden=!stop;
   if(!stop)continue;
   place(button,stop.f);
   const label=this.translate(this.labels[name]);
   button.setAttribute('aria-label',label+' '+this.panel.time(stop.at));
   button.setAttribute('aria-pressed',String(this.selected===name));
   button.toggleAttribute('data-next',event?.at===stop.at);
   button.toggleAttribute('data-near',Math.abs(arcX(this.phase.position,path.width)-arcX(stop.f,path.width))<17);
  }
  this.handle.hidden=!available;
  if(!available)return;
  place(this.handle,this.phase.position);
  this.handle.setAttribute('aria-valuemax',String((path.end-path.start)/minute-1));
  this.handle.setAttribute('aria-valuenow',String(Math.floor((at-path.start)/minute)));
  this.handle.setAttribute('aria-valuetext',this.panel.time(at));
 }

 update(){
  const p=this.panel, data=p.data, now=p.now().getTime();
  const day=p.localDay(now);
  const current=p.prayerSourceCurrent(now);
  if(this.events!==data.events||this.zone!==data.timezone){
   this.events=data.events;
   this.zone=data.timezone;
   this.times=data.events.filter(e=>Object.hasOwn(icons,e.name)&&Number.isFinite(Date.parse(e.start)))
    .map(e=>({...e,at:Date.parse(e.start),day:p.localDay(e.start)})).sort((a,b)=>a.at-b.at);
  }
  const times=current?this.times:[];
  const today=times.filter(e=>e.day===day);
  const zoneChanged=this.pathZone!==this.zone;
  this.updatePath(day,today,current);
  if(!current||zoneChanged||(this.previewDay&&this.previewDay!==day)||((this.drag||this.previewAt!=null)&&!this.path)){
   this.endDrag();
   clearTimeout(this.timer);
   this.previewAt=this.selected=this.previewDay=null;
  }
  const preview=today.find(e=>e.name===this.selected);
  const exploring=this.previewAt!=null;
  const at=this.previewAt??preview?.at??now;
  const tomorrow=this.tomorrow=shiftDay(day,1);
  const next=times.find(e=>this.prayers.includes(e.name)&&e.at>at&&(e.day===day||e.day===tomorrow));
  const marker=exploring&&this.path.stops.find(s=>s.at===at);
  const event=preview||marker||next;
  const phase=skyPhase(times,at,day);
  if(phase)phase.position=this.path?.position(at)??phase.progress;
  const show=(el,text)=>{if(el.textContent!==text)el.textContent=text};
  for(const button of this.buttons){
   const name=button.dataset.skyPrayer, entry=today.find(e=>e.name===name);
   button.disabled=!entry;
   button.setAttribute('aria-pressed',String(!!preview&&preview.name===name));
   button.setAttribute('aria-current',String(!!entry&&event?.name===entry.name&&event.at===entry.at));
   show(button.querySelector('time'),p.time(entry?.start));
   const iqama=button.querySelector('[data-iqama]');
   if(iqama){
    iqama.parentElement.hidden=!entry?.iqama;
    show(iqama,p.time(entry?.iqama));
   }
  }
  const title=exploring?'Tijdvoorbeeld':preview?(preview.name==='shuruq'?'Zonsopkomst':'Gebedstijd'):
    !event?'Geen tijd beschikbaar':event.day===day?'Volgend gebed':'Volgend gebed · morgen';
  this.view.querySelector('.pj-next').setAttribute('aria-live',exploring?'off':'polite');
  show(this.view.querySelector('.pj-caption'),this.translate(title));
  show(this.view.querySelector('strong'),(!exploring||marker)&&event?this.translate(this.labels[event.name]):'');
  show(this.view.querySelector('.pj-main time'),exploring?p.time(at):event?p.time(event.start):'');
  const wait=!next?'':preview||exploring?'Daarna '+this.labels[next.name]+' om '+p.time(next.start):
   'Over '+remaining(next.at-now,p.locale);
  show(this.view.querySelector('.pj-wait'),this.translate(wait));
  this.reset.hidden=!preview&&!exploring;
  this.canvas.hidden=!phase;
  this.view.dataset.orb=!phase?'none':phase.day?'sun':'moon';
  this.phase=phase;
  this.placeControls(at,event);
  this.placeClock(now,day);
  if(!phase){
   cancelAnimationFrame(this.frame);
   delete this.view.dataset.progress;
   this.view.style.removeProperty('--sky-ink');
   this.view.style.removeProperty('--sky-time');
   return;
  }
  this.view.dataset.progress=phase.progress.toFixed(6);
  this.primary=p.style.getPropertyValue('--nh-primary');
  this.accent=p.style.getPropertyValue('--nh-accent');
  this.paint();
 }

 paint(){
  cancelAnimationFrame(this.frame);
  this.frame=null;
  if(!this.phase||document.hidden)return;
  const mode=this.panel.dataset.nhMotion;
  const animate=this.visible&&mode!=='off'&&!this.selected&&!this.drag;
  this.draw(this.phase,this.primary,this.accent,(animate||this.drag&&mode!=='off')?performance.now()/1000:0,mode==='calm',this.drag);
  if(!animate)return;
  // Slow drifting clouds, wingbeats and starlight need only a few frames per second.
  let last=performance.now();
  const tick=stamp=>{
   if(document.hidden)return;
   if(stamp-last>=100){
    this.draw(this.phase,this.primary,this.accent,stamp/1000,mode==='calm');
    last=stamp;
   }
   this.frame=requestAnimationFrame(tick);
  };
  this.frame=requestAnimationFrame(tick);
 }
}
