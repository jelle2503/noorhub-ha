// Lantaarnnacht — deterministic skyline and lights, animated in local canvas coordinates.
let seed=19804;
function random(){seed=(seed*48271)%2147483647;return seed/2147483647}
const stars=Array.from({length:160},(_,i)=>[random(),random(),random()*1.25+.28,random()*6.28,i%9===1]);
seed=365254551;
const city=Array.from({length:64},()=>[random(),random(),random()]);
const tau=Math.PI*2;
function illustrate(canvas,colors){
 const g=canvas.getContext('2d');
 let w,h,ratio;
 function rect(x,y,a,b,fill){g.fillStyle=fill;g.fillRect(x,y,a,b)}
 function disc(x,y,r,fill){g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=fill;g.fill()}
 function path(d,fill,stroke,width=1){
   const p=new Path2D(d);
   if(fill){g.fillStyle=fill;g.fill(p)}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
 }
 function line(x,y,a,b,color,width=1){
   g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=color;g.lineWidth=width;g.stroke();
 }
 function grad(y,b,stops){
   const s=g.createLinearGradient(0,y,0,b);
   for(const [k,c] of stops)s.addColorStop(k,c);
   return s;
 }
 function glow(x,y,r,c,a){
   const s=g.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,c);s.addColorStop(1,c+'00');
   g.save();g.globalAlpha*=a;rect(x-r,y-r,2*r,2*r,s);g.restore();
 }
 function move(x,y,scale,fn){
   g.save();g.translate(x,y);g.scale(scale,scale);fn();g.restore();
 }
 function sparkle(x,y,r,color){
   move(x,y,r,()=>path('M0 -1.3Q.1 -.13 .9 0Q.1 .13 0 1.3Q-.1 .13 -.9 0Q-.1 -.13 0-1.3Z',color));
 }
 function crescent(x,y,r){
   glow(x,y,r*2.7,'#ffd680',.24);
   move(x,y,r,()=>{
    g.rotate(-.27);
    path('M.28 -.98A1 1 0 1 0 .96 .33Q.13 .41 .02 -.22Q-.07 -.61 .28 -.98Z',grad(-1,1,[[0,'#fffada'],[1,colors.gold]]));
   });
   sparkle(x+r*.75,y-r*.56,r*.2,'#fff9d8');
 }
 function sprinkle(t,area,show){
   for(const [fx,fy,r,offset,big] of stars){
    if(!show(fx,fy))continue;
    const x=w*fx,y=area*fy;
    g.save();g.globalAlpha=.5+.4*Math.sin(offset+t*(.9+r));
    if(big){glow(x,y,13,colors.gold,.35);sparkle(x,y,r*3.1,'#ffeeae')}
    else disc(x,y,r*.84,'#ffefcc');
    g.restore();
   }
 }
 function fanous(x,y,scale,len,t,offset){
  move(x,y,scale,()=>{
   g.rotate(Math.sin(1.08*t+offset)*.092);
   const metal=colors.gold;
   line(0,0,0,len,'#f1bc72',1.15);
   for(let j=7;j<len-4;j+=8)disc(0,j,1.3,'#f4cb83');
   g.translate(0,len);
   glow(0,39,70,'#ffbb47',.27+.11*Math.sin(1.8*t+offset));
   disc(0,-2,4,metal);disc(0,-2,2,colors.shade);
   path('M0 0C-2 7-14 8-14 18H14C14 8 2 7 0 0Z','#553129',metal,1.6);
   path('M0 3Q-7 11-7 17M0 3Q7 11 7 17M0 3V18',null,metal,.95);
   path('M-16 20L-12 57L0 66L12 57L16 20Z',grad(20,65,[[0,'#ba571f'],[.46,'#ffed8c'],[1,'#d56418']]),metal,1.6);
   path('M-7 56L-9 29Q-9 24 0 19Q9 24 9 29L7 56Z',grad(22,56,[[0,'#ffb544'],[.53,'#fffde5'],[1,'#ffc252']]),'#955323',1.7);
   for(const v of [-1,1]){
    for(let i=0;i<5;i++)disc(v*(13-.38*i),27+i*6,1.1,'#99451f');
    line(0,65,v*18,57,metal,2);
   }
   rect(-19,16,38,5,'#956129');rect(-19,16,38,2,metal);rect(-17,20,34,1,'#ffe8a6');
   rect(-16,55,32,4,'#96521b');rect(-17,55,34,1.6,'#ffe5a6');rect(-16,59,32,1,metal);
   disc(0,67,2.7,metal);line(0,68,0,76,metal);sparkle(0,79,4.2,metal);
   glow(0,40,28,'#fff89c',.48+.16*Math.sin(3*t+offset));
  });
 }
 function tower(x,y,scale,ink,lights){
  move(x,y,scale,()=>{
   path('M-5 0L-4 -46L-7 -50V-53H-4V-74L-6 -77V-80H-3V-93L0 -110L3 -93V-80H6V-77L4 -74V-53H7V-50L4 -46L5 0Z',ink);
   rect(-6,-80,12,1.5,lights);rect(-7,-53,14,1.5,lights);
   rect(-1,-93,2,8,lights);rect(-1,-68,2,10,lights);
   rect(-.6,-116,1.2,8,lights);disc(0,-117,1.35,lights);
  });
 }
 function mosque(x,y,scale,ink,light){
   move(x,y,scale,()=>{
    tower(-63,0,.91,ink,light);tower(58,0,1.1,ink,light);
    function dome(x,y,a){
     move(x,y,a,()=>{
       rect(-35,-26,70,26,ink);
       path('M-33 -26C-44 -52 -7 -61 0-76C7 -61 44 -52 33 -26Z',ink);
       line(0,-86,0,-75,ink,1.6);disc(0,-82,2.2,light);
       path('M0-86A5 5 0 1 1 3-95A4.4 4.4 0 1 0 0-86',light);
       for(let i=-3;i<=3;i++){
        rect(i*9-1.35,-20,2.7,9,light);disc(i*9,-20,1.35,light);
       }
     });
    }
    rect(-81,-11,162,12,ink);dome(-42,-9,.55);dome(42,-9,.55);dome(0,-16,1.08);
    for(let i=0;i<25;i++)disc(-71+6*i,-6,1.1,i%4?light:ink);
   });
 }
 function night(seconds,calm){
  // In calm mode only the lanterns move. The countdown has its own clock.
  const t=calm?0:seconds, swing=calm?seconds*.48:seconds;
  const narrow=w<460;
  const sc=Math.min(w/680,1.15),horizon=h*.872;
  rect(0,0,w,h,grad(0,h,[[0,colors.top],[.35,colors.sky],[.64,colors.haze],[.83,colors.dusk],[.89,'#ffba78'],[1,colors.shade]]));
  glow(w*.5,h*.47,w*.41,colors.veil,.88);
  sprinkle(t,h*.82,(x,y)=>Math.abs(x-.5)>.32||y<.34||y>.84);
  for(const sign of [-1,1]){
   const left=sign<0;
   const n=narrow?6:11;
   const anchor=left?0:w;
   let px=anchor,py=56;
   for(let i=1;i<=n;i++){
    const k=i/n;
    const x=anchor-sign*w*.407*k,y=58+Math.sin(k*2.79)*52-k*24;
    line(px,py,x,y,'#ecc77794',.88);
    const intensity=.59+.39*Math.sin(1.8*t-i*.81+sign);
    glow(x,y+3,10,colors.gold,intensity*.84);
    line(x,y,x,y+4,'#e1bd7c');disc(x,y+5,1.9,'#ffecaa');
    px=x;py=y;
   }
  }
  crescent(w*.5,w<=520?100:78,narrow?18:22);
  for(let i=0;i<64;i++){
   const [a,b,c]=city[i],x=i*w/62,dy=(.03+.048*b+.14*Math.abs(i/62-.5))*h;
   const top=horizon-dy;
   rect(x,top,w/58+3,dy,colors.city);
   if(a>.6)disc(x+w/111,top,w/108,colors.city);
   if(c>.4)rect(x+3,top+6,2,2,'#f9bb73');
  }
  mosque(.28*w,horizon,sc*.45,colors.far,'#ffc271');
  mosque(.74*w,horizon,sc*.52,colors.far,'#ffc271');
  mosque(.107*w,horizon,sc*.91,colors.near,colors.gold);
  mosque(.886*w,horizon,sc*1.04,colors.dome,colors.gold);
  rect(0,horizon-6,w,7,colors.bank);
  for(let i=0;i<83;i++)disc(i*w/82,horizon-6,1.1+Math.sin(i)*.45,'#ffd087');
  rect(0,horizon,w,h-horizon,grad(horizon,h,[[0,colors.ripple],[.6,colors.water],[1,colors.shade]]));
  for(let i=0;i<108;i++){
    const a=city[i%64],v=a[0]*h*.119;
    const x=w*((i%5)*.198+.1)+Math.sin(i*42.5+t*1.22)*18;
    rect(x,horizon+v,2+9*a[1],1.2,i%4?'#f8ad5e88':'#f1c49c55');
  }
  for(let i=0;i<40;i++){
    const a=city[i],x=w*((a[0]+t*.003)%1),y=h*(.98-(a[1]+t*.043)%1*.37);
    if(Math.abs(x-w*.5)<Math.max(w*.23,104)&&y<h*.76)continue;
    glow(x,y,5,colors.gold,.4);disc(x,y,a[2]+.32,'#ffdf95');
  }
  const f=narrow ? .54 : Math.min(.94,sc+.12);
  fanous(.093*w,56,f,58,swing,0);fanous(.91*w,58,f,53,swing,1.6);
  if(!narrow){fanous(.211*w,55,f*.6,54,swing,3);fanous(.796*w,51,f*.68,53,swing,4)}
 }
 return (seconds,calm)=>{
   const width=canvas.clientWidth,height=canvas.clientHeight,scale=Math.min(2,devicePixelRatio||1);
   if(!width||!height)return;
   if(w!==width||h!==height||scale!==ratio){
    w=width;h=height;ratio=scale;
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    g.setTransform(ratio,0,0,ratio,0,0);
   }
   night(seconds,calm);
 };
}

export class RamadanNight {
 static css=`
:host .module-card.rc{
 --rc-rule:var(--nh-card-line);--rc-foil:var(--nh-card-accent-ink);--rc-soft:var(--nh-card-muted);
 --rc-shade:var(--nh-scene-shade);--rc-sky:var(--nh-scene-bg);--rc-glint:var(--nh-scene-accent);--rc-start:var(--nh-scene-glow);--rc-end:var(--nh-scene-accent);
 container-type:inline-size;border-radius:22px;padding:0;overflow:hidden;
 background:var(--nh-card);color:var(--nh-card-text);
 font:14px/1.32 "Segoe UI",system-ui,sans-serif;letter-spacing:normal;font-variant-numeric:tabular-nums;
}
:host([data-nh-decoration=ramadan]) .module-card.rc[data-night-mode=dark]{
 --rc-rule:#39435c;--rc-foil:#facd7a;--rc-soft:#c5cee1;background:#182541;color:#fff7e6
}
.rc .module-head.rc-art::before,.rc .module-head.rc-art::after{display:none}
:host([data-nh-decoration]) .card.module-card.rc[data-module="2"]{border-top:2px solid var(--rc-glint)}
.rc .rc-art+footer{padding-top:16px}
.rc .rc-toggle b{white-space:nowrap;unicode-bidi:isolate}
.rc .rc-clock time:empty{display:none}
.rc .rc-switch{direction:ltr}
.rc .rc-heading svg,.rc .module-gear svg,.rc .rc-toggle svg{pointer-events:none}
.rc .rc-heading button:focus-visible,.rc .rc-toggle:focus-visible{outline:3px solid var(--rc-foil);outline-offset:3px}
@media(prefers-reduced-motion:reduce){.rc .rc-toggle .rc-switch:after{transition:none}}
.rc svg{width:26px;height:26px;stroke:currentColor;fill:none;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;flex:none}
:host .module-card.rc>.module-head[data-art]{margin:0;border-radius:0}
:host .module-card.rc>.module-head[data-art]+.rc-art{height:270px}
:host .module-card.rc>.module-head[data-art]+.rc-art .rc-center{inset:0}
:host .module-card.rc>.rc-art{display:block;margin:0;padding:0;border-bottom:0;height:334px;position:relative;isolation:isolate;background:var(--rc-shade);color:#fff7e6;overflow:hidden}
.rc .rc-art canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.rc .rc-heading{display:flex;align-items:center;gap:10px;padding:12px clamp(13px,3cqw,26px);height:64px;position:relative;z-index:2}
.rc .rc-heading>svg{color:var(--rc-glint);stroke:none;width:24px;height:24px}
.rc .rc-heading h3{margin:0;color:inherit;font-size:clamp(13px,2.4cqw,16px);letter-spacing:-.3px;font-weight:650}
.rc .module-gear{width:42px;height:42px;border-radius:50%;padding:0;border:1px solid #ffedc669;display:grid;place-items:center;margin-inline-start:auto;background:color-mix(in srgb,var(--rc-shade) 80%,transparent);flex:none}
.rc .module-gear svg{height:19px;width:19px}
.rc .module-gear:hover{background:var(--rc-sky)}
.rc small{display:block;color:inherit;font:inherit;font-size:13px;font-weight:450}
.rc .rc-kicker{display:flex;align-items:center;gap:10px;text-transform:uppercase;letter-spacing:.16em;font-size:12px;line-height:1.3;font-weight:650;color:var(--rc-glint)}
.rc .rc-center{display:grid;justify-items:center;align-content:center;position:absolute;inset:18px 0 0;text-align:center;pointer-events:none}
.rc .rc-center .rc-kicker:before,.rc .rc-center .rc-kicker:after{content:"";width:31px;height:1px;background:linear-gradient(to right,transparent,var(--rc-glint))}
.rc .rc-center .rc-kicker:after{transform:rotate(180deg)}
.rc .rc-center h2{color:inherit;letter-spacing:-.035em;font:italic clamp(28px,6.6cqw,51px)/1.3 Georgia,serif;margin:4px 0 10px}
.rc .rc-clock{display:flex;align-items:center;gap:12px;min-height:42px;max-width:92%;background:color-mix(in srgb,var(--rc-shade) 68%,transparent);border:1px solid color-mix(in srgb,var(--rc-glint) 36%,transparent);border-radius:40px;padding:6px 19px}
.rc .rc-clock time{font-weight:550;letter-spacing:.025em;font-size:21px;color:var(--rc-glint)}
.rc .rc-times{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));min-height:88px;align-items:center}
.rc .rc-times>div{display:flex;align-items:center;justify-content:center;gap:14px}
.rc .rc-times>div+div{border-inline-start:1px solid var(--rc-rule)}
.rc .rc-times svg{color:var(--rc-foil);width:32px;height:32px}
.rc .rc-times small{font-size:clamp(12px,2cqw,14px);color:var(--rc-soft)}
.rc .rc-times time{display:block;color:inherit;line-height:1.2;font-size:28px;letter-spacing:-.04em;font-weight:600}
.rc footer{padding:0 16px 16px}
.rc .rc-toggle{font:inherit;border:0;border-radius:14px;background:linear-gradient(112deg,var(--rc-start),var(--rc-end));color:var(--rc-toggle-text,#17213a);display:flex;align-items:center;gap:13px;width:100%;padding:12px 19px;text-align:start;min-height:65px}
.rc .rc-toggle:hover{filter:brightness(1.05)}
.rc .rc-toggle b{font-size:22px;letter-spacing:-.03em;margin-inline-start:auto;font-weight:650}
.rc .rc-toggle strong{font-size:15px;font-weight:680}
.rc .rc-toggle small{font-size:12px;line-height:1.5}
.rc .rc-switch{display:flex;align-items:center;background:var(--rc-shade);width:42px;height:24px;padding:3px;border-radius:30px;flex:none}
.rc .rc-switch:after{content:"";height:18px;width:18px;background:var(--rc-start);border-radius:50%;transform:translateX(18px);transition:transform .23s}
.rc .rc-toggle[aria-checked=false] .rc-switch{background:var(--nh-scene-tone,#695b4a)}
.rc .rc-toggle[aria-checked=false] .rc-switch:after{transform:translateX(0)}
@container(max-width:520px){
 :host .module-card.rc>.module-head.rc-art{height:402px}
 :host .module-card.rc>.module-head[data-art]+.rc-art{height:338px}
 .rc .rc-kicker{font-size:10px;letter-spacing:.13em}
 .rc .rc-times>div{gap:7px}
 .rc .rc-times svg{width:22px;height:22px}
 .rc .rc-times time{font-size:24px}
 .rc .rc-toggle{gap:9px;padding-inline:12px}
 .rc .rc-toggle b{font-size:19px}
 .rc .rc-toggle small{font-size:11px}
 .rc footer{padding:0 10px 10px}
}
@container(max-width:395px){
 .rc .rc-toggle>svg,.rc .rc-times svg{display:none}
 .rc .module-gear{width:38px;height:38px}
 .rc .rc-heading{gap:7px}
 .rc .rc-heading h3{font-size:13px}
}
.rc.rc-basic{
 --rc-rule:var(--nh-card-line);--rc-soft:var(--nh-card-muted);--rc-glint:var(--nh-card-accent-ink);
 --rc-start:var(--nh-card);--rc-shade:var(--nh-primary);container-type:inline-size;
 font-variant-numeric:tabular-nums;overflow-wrap:anywhere
}
.rc-basic .rc-kicker{color:var(--rc-soft);letter-spacing:normal;text-transform:none;font-size:14px}
.rc-basic h2,.rc-basic .rc-times svg,.rc-basic .rc-toggle>svg{display:none}
.rc-basic .rc-clock{background:none;border:0;border-radius:0;padding:0;max-width:none;flex-wrap:wrap}
.rc-basic .rc-times{border-block:1px solid var(--rc-rule);margin-block:6px 12px;min-height:74px}
.rc-basic .rc-times>div{justify-content:start;padding-inline:8px}
.rc-basic .rc-times time{font-size:22px}
.rc-basic footer{padding:0}
.rc-basic .rc-toggle{background:transparent;color:inherit;padding:4px 0;gap:8px;min-height:44px}
.rc-basic .rc-toggle small{color:var(--rc-soft)}
.rc-basic .rc-toggle b{font-size:16px}
.rc-basic .rc-toggle[aria-checked=false] .rc-switch{background:var(--rc-soft)}
`;

 static gear='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 3 .6-1h2.8l1 2.4 2 .8 2.3-1 2 2-1 2.4.9 2 2.3 1v2.7l-2.4 1-.8 2.1 1 2.3-2 2-2.4-1-2 .9-1 2.3h-2.8l-1-2.4-2-.8-2.3 1-2-2 1-2.3-.9-2.2-2.2-.9v-2.8l2.4-1 .8-2-1-2.3 2-2 2.4 1 2-.9Z" transform="translate(1 0) scale(.91)"/><circle cx="12" cy="12" r="3.7"/></svg>';

 static markup({day,year,start,active,canEdit,timing,gear,t,banner,classic}){
  const center=day?`
    <div class="rc-kicker" data-ramadan-day="${day}">${day} ${t('Ramadan')} ${year}</div>
    <h2>${t('Ramadan Mubarak')}</h2>
    <div class="rc-clock"><small data-live="iftar-label"></small><time dir="ltr" data-live="iftar-count"></time></div>`:`
    <div class="rc-kicker">${t('Ramadan')} ${year}</div>
    <h2>${t('Eerste vastendag')}</h2>
    <div class="rc-clock" data-ramadan-start="${start.key}">${start.label}</div>`;
  const times=day?`<div class="rc-times">
    <div><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M2 23h28M7 27h18M10 19a7 7 0 0 1 13-1M4 13l2 2m20 0 2-2M2 19h3m22 0h3M16 11V2m-4 4 4-4 4 4"/></svg>
      <span><small>${t('Einde suhoor / Fajr').replace(' / ',' · ')}</small><time dir="ltr" data-live="fajr"></time></span></div>
    <div><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M2 23h28M7 27h18M9 19a7 7 0 0 1 14 0M4 13l2 2m20 0 2-2M2 19h3m22 0h3M16 2v8m-4-4 4 4 4-4"/></svg>
      <span><small>${t('Iftar / Maghrib').replace(' / ',' · ')}</small><time dir="ltr" data-live="iftar"></time></span></div>
   </div>`:'';
  const heading=classic?center:`${banner?'<div class="rc-art">':'<header class="module-head rc-art" data-banner="2">'}
    <canvas aria-hidden="true"></canvas>
    ${banner?'':`<div class="rc-heading"><svg aria-hidden="true" viewBox="0 0 32 32"><path fill="currentColor" d="M22 3a13.6 13.6 0 1 0 7 19A12 12 0 0 1 22 3Z"/><path fill="currentColor" d="m23 7 1.4 4.6L29 13l-4.6 1.4L23 19l-1.4-4.6L17 13l4.6-1.4Z"/></svg><h3>${t('Ramadan Command Center')}</h3>${gear}</div>`}
    <div class="rc-center">${center}</div>
   ${banner?'</div>':'</header>'}`;
  return `${heading}${times}
   <footer>
    <button class="rc-toggle" type="button" role="switch" aria-checked="${active}" ${canEdit?'':'disabled'}
      data-action="ramadan_alarm" data-ramadan-toggle aria-label="${t('Ramadan wekker')}" aria-describedby="rc-schedule rc-wake">
      <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="17" r="11"/><path d="m3 8 6-5m14 0 6 5M16 10v7l4 2M9 26l-3 3m17-3 3 3"/></svg>
      <span><strong>${t('Ramadan wekker')}</strong><small id="rc-schedule">${t('Elke dag')} · ${timing}</small></span>
      <b id="rc-wake" data-live="ramadan-alarm"></b><span class="rc-switch" aria-hidden="true"></span>
    </button>
   </footer>`;
 }

 static preview(sample,value,host,blend,t){
  const classic=value==='classic',root=document.createElement('div');
  root.className=classic?'rc rc-basic':'card module-card rc';
  root.innerHTML=this.markup({day:12,year:1448,classic,t,gear:'',active:true,canEdit:false,timing:t('45 min vóór Fajr')});
  const times={'iftar-count':'01:42:18','iftar-label':t('Iftar over'),fajr:'06:12',iftar:'18:02','ramadan-alarm':'05:27'};
  for(const field of root.querySelectorAll('[data-live]')){
   field.textContent=times[field.dataset.live];
   field.removeAttribute('data-live');
  }
  for(const field of root.querySelectorAll('[id],[data-action]')){
   for(const name of ['id','data-action','aria-describedby','data-ramadan-toggle'])field.removeAttribute(name);
  }
  sample.replaceChildren(root);
  return classic?null:new RamadanNight(root,host,blend,true);
 }
 constructor(root,host,blend,preview=false){
  this.root=root;
  this.canvas=root.querySelector('canvas');
  this.host=host;
  this.preview=preview;
  this.visible=false;
  this.theme(host,blend);
  if(preview){
   const details=root.closest('details');
   if(details)details.ontoggle=()=>{if(details.open)this.draw(0,true);};
   return;
  }
  this.sizes=new ResizeObserver(this.sync);
  this.sizes.observe(this.canvas);
  this.viewport=new IntersectionObserver(([entry])=>{
   this.visible=entry.isIntersecting;
   this.sync();
  });
  this.viewport.observe(this.canvas);
  document.addEventListener('visibilitychange',this.sync);
 }

 theme(host,blend){
  const value=key=>host.style.getPropertyValue('--nh-'+key);
  const accent=value('accent')||'#d9b970',scheme=value('scheme');
  const raw=value('primary')||'#25345b';
  const brightest=Math.max(...raw.slice(1).match(/../g).map(channel=>parseInt(channel,16)));
  const primary=brightest>155?blend('#000000',raw,155/brightest):raw;
  const key=[host.clockStyle,primary,accent,scheme].join('/');
  if(key===this.themeKey)return;
  this.themeKey=key;
  // Preserve the original night sky in Ramadan Nights. Constrain custom
  // colors to a dark sky and light highlights, even for an all-white theme.
  const original=host.clockStyle==='ramadan';
  const base=value('scene-shadow')||blend('#060e20',primary,.25);
  const tint=(hex,weight=.72)=>original?hex:blend(hex,base,weight);
  const light=(hex,weight)=>original?hex:blend(hex,accent,weight);
  const sky=value('scene-bg')||blend(base,primary,.34);
  const colors={
   shade:tint('#101d39'),top:tint('#0c1730'),veil:tint('#152143',.87),
   sky:original?'#213969':sky,
   haze:original?'#565083':blend(blend('#555172',primary,.64),accent,.16),
   dusk:light('#dd785e',.56),gold:original?'#ffda90':value('scene-accent')||light('#ffda90',.16),
   city:tint('#6d506f',.36),far:tint('#463856',.47),
   near:tint('#161d3c'),dome:tint('#141c37'),bank:tint('#162040'),
   ripple:tint('#54456b',.36),water:tint('#262c51',.57)
  };
  const vars={shade:colors.shade,sky:colors.sky,glint:colors.gold,
   start:original?'#ffe5a7':value('scene-glow'),end:original?'#e9b969':value('scene-accent'),'toggle-text':original?'#17213a':value('scene-on-accent')};
  for(const [name,value] of Object.entries(vars))this.root.style.setProperty('--rc-'+name,value);
  this.root.dataset.nightMode=scheme;
  this.draw=illustrate(this.canvas,colors);
  if(this.preview){this.draw(0,true);return;}
  this.sync();
 }

 // Painting is independent of the panel clock. A still scene leaves the
 // countdown running and is repainted when the size or theme changes.
 sync=()=>{
  cancelAnimationFrame(this.frame);
  this.frame=null;
  this.last=null;
  if(!this.visible||document.hidden||!this.root.isConnected)return;
  if(this.host.dataset.nhMotion==='off')this.draw(0);
  else this.tick(performance.now());
 };
 tick=now=>{
  const calm=this.host.dataset.nhMotion==='calm';
  if(this.last===null||now-this.last>=(calm?80:40)){
   this.draw(now/1000,calm);
   this.last=now;
  }
  this.frame=requestAnimationFrame(this.tick);
 };
 destroy(){
  this.visible=false;
  cancelAnimationFrame(this.frame);
  this.frame=null;
  this.sizes.disconnect();
  this.viewport.disconnect();
  document.removeEventListener('visibilitychange',this.sync);
 }
}
