// Jumu’ah Experience. Both markers are display-only and never start playback.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const svg=(vb,body,cls='',mode='xMidYMid meet')=>`<svg class="${cls}" aria-hidden="true" viewBox="${vb}" preserveAspectRatio="${mode}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const v=x=>'var(--'+x+')';
const gold=v('gold'),sun=v('sun'),ice=v('ice'),deep=v('deep'),fir=v('fir'),palm=v('palm'),tile=v('tile'),haze=v('haze'),dust=v('dust');
const mixInk=(a,b,f)=>`color-mix(in srgb,${a} ${f}%,${b})`;
const T=(x,y,k=1)=>`translate(${x} ${y}) scale(${k})`;
const group=(tf,body,attrs='')=>`<g transform="${tf}" ${attrs}>${body}</g>`;
const circle=(r,color,more='')=>`<circle r="${r}" fill="${color}" ${more}/>`;
const ring=(r,stroke,width=1,extra='')=>circle(r,'none',`stroke="${stroke}" stroke-width="${width}" ${extra}`);
const flick='M0-6Q.6-.6 5 0Q.6.6 0 6Q-.6.6-5 0Q-.6-.6 0-6Z';
const sparkle=(x,y,z=1)=>`<path d="${flick}" transform="${T(x,y,z)}" fill="${sun}" class="jo-spark" style="--wait:-${(x%9)*.54}s"/>`;
const strokeIcon=(d,size=22)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const icons={
 book:'M12 6C9 4 5 4 2 4.5v14C5 18 9 18 12 20c3-2 7-2 10-1.5v-14C19 4 15 4 12 6v14M5 8l4 .7M5 12l4 .7M19 8l-4 .7M19 12l-4 .7',
 mosque:'M2 21h20M4 20v-9L2 9l2-6 2 6-2 2M8 20v-8h12v8M8 12q-2-4 6-8 8 4 6 8M14 4V2m-2 18v-3a2 2 0 0 1 4 0v3',
 date:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4M17 3v4M3 10h18m-14 4h1m3 0h1m3 0h1m-9 3h1m3 0h1'
};
function stops(colors){
 return colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('');
}
const linear=(id,colors,x=0,y=1)=>`<linearGradient id="${id}" x2="${x}" y2="${y}">${stops(colors)}</linearGradient>`;
function glow(id,color){
 return `<radialGradient id="${id}"><stop stop-color="${color}" stop-opacity=".85"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
}
function stars(n,w,h){
 return repeat(n,i=>{
  const x=(17+i*89+i*i*3)%w,y=(73*i+i*i*4+10)%h;
  return i%7===0?sparkle(x,y,.37+i%4*.11):`<circle cx="${x}" cy="${y}" r="${.35+(i%5)*.136}" fill="${sun}" opacity="${.22+i%6*.09}"/>`;
 });
}
const crossing=30, rest=2;
const flock=[{lag:0,dy:0,size:.94,seed:.18},{lag:.084,dy:-16,size:.76,seed:1.9}];
function birds(){
 return svg('0 0 730 350',flock.map(({lag,dy,size})=>group(T((.37-lag)*730,78+dy,size),`
  <path d="M0 0Q5-7 16-6Q8-3 2 0Z" fill="${gold}"/>
  <path d="M-10 3L-2-1Q.3-.1 2-1.6Q5-4 6-1.55L9-.8 5-.3Q3 2-1 1L-10 5-6 2Z" fill="${ice}"/>
  <path d="M1 0Q-5-7-17-5Q-8-3-2 1Z" fill="${ice}"/>`)).join(''),'jo-flock','none');
}

// The decorative clock runs only while the live card is on screen.
class OliveFlight{
 constructor(sky,mode){
  this.sky=sky;
  this.mode=mode;
  this.elapsed=0;
  this.birds=Array.from(sky.children,g=>({g,far:g.firstElementChild,near:g.lastElementChild}));
  sky.removeAttribute('viewBox');
  this.sizes=new ResizeObserver(this.resize);
  this.sizes.observe(sky);
  this.viewport=new IntersectionObserver(([entry])=>{
   this.visible=entry.isIntersecting;
   this.sync();
  });
  this.viewport.observe(sky);
  document.addEventListener('visibilitychange',this.sync);
  this.resize();
 }
 resize=()=>{
  this.width=this.sky.clientWidth;
  this.height=this.sky.clientHeight;
  this.draw();
 };
 draw(){
  const w=this.width,h=this.height;
  if(!w||!h)return;
  const scale=Math.min(1,Math.max(.79,w/693));
  const t=this.mode==='off'?0:this.elapsed;
  // Start with both birds in sight. The pause starts after the second exits.
  const margin=.06, span=1+flock[1].lag+2*margin;
  const cycle=span*crossing+rest;
  const seconds=(t+(.37+margin)*crossing)%cycle;
  if(seconds>=span*crossing){
   this.sky.style.visibility='hidden';
   return cycle-seconds;
  }
  this.sky.style.visibility='';
  this.birds.forEach(({g,near,far},i)=>{
   const {lag,dy,size,seed}=flock[i],u=seconds/crossing-margin-lag;
   const y=h*(.234+.046*Math.sin(6.6*u+.67)+.014*Math.sin(13*u+seed*.15))+dy*scale;
   const bank=4*Math.cos(6.6*u+.67)+1.9*Math.cos(13*u+seed*.15);
   const phase=2*Math.PI*t/((this.mode==='lively'?5:8)+i*.8);
   const a=t*2*Math.PI*(1.15+i*.08)+seed;
   const beat=.18+.82*Math.pow(Math.max(0,Math.cos(phase+seed*.42)),3);
   const arm=-3.3-beat*5.7*Math.cos(a),tip=arm-.8-beat*5.8*Math.cos(a-.67);
   const reach=17-3.8*beat*Math.abs(Math.cos(a-.4));
   g.setAttribute('transform',T(u*w,y+beat*.9*Math.cos(a)-1.6*Math.sin(phase+seed),size*scale)+' rotate('+bank+')');
   near.setAttribute('d',`M1 0 Q-3 ${arm-1} -6 ${arm-1} Q-10 ${arm-1.2} ${-reach} ${tip} Q-11 ${arm+2} -7 ${arm+2} L-2 1Z`);
   far.setAttribute('d',`M0 0 Q3 ${arm-2} 7 ${arm-2} Q11 ${arm-2} ${reach-1} ${tip-2} Q11 ${arm+1} 7 ${arm+1} L2 0Z`);
  });
 }
 tick=()=>{
  this.frame=this.timer=null;
  if(!this.sky.isConnected||!this.visible||document.hidden||this.mode==='off')return;
  const now=performance.now();
  if(now-this.last>=40){
   this.elapsed+=(now-this.last)/1000;
   this.last=now;
   const wait=this.draw();
   if(wait){this.timer=setTimeout(this.tick,Math.ceil(wait*1000));return}
  }
  this.frame=requestAnimationFrame(this.tick);
 };
 sync=()=>{
  clearTimeout(this.timer);
  cancelAnimationFrame(this.frame);
  this.last=performance.now();
  // Returning to the card should never start in the gap between flights.
  if(this.mode==='off'||this.elapsed>=.63*crossing)this.elapsed=0;
  this.draw();
  this.tick();
 };
 destroy(){
  this.visible=false;
  this.viewport.disconnect();
  this.sizes.disconnect();
  clearTimeout(this.timer);
  cancelAnimationFrame(this.frame);
  this.frame=this.timer=null;
  document.removeEventListener('visibilitychange',this.sync);
 }
}
function dome(x,y,k,ink,lit){
 return group(T(x,y,k),`<path d="M-54 1V-11Q-51-40-18-49Q-4-53 0-58Q4-53 18-49Q51-40 54-11V1Z" fill="${ink}"/>
 <g fill="none" stroke="${lit}" stroke-width="1.1"><path d="M-54-11Q-49-39-22-47Q-3-54 0-58M0-57Q-36-44-35-11M0-57Q-16-45-16-11M0-57V-11M-56-11H54M-55-8H54" opacity=".56"/>
 <path d="M0-58V-73M-3-63H3M2-78A4 4 0 1 0 5-72" stroke-width="1.8"/></g>
 <circle cy="-67" r="2" fill="${lit}"/>
 ${repeat(13,i=>`<path d="M${-49+i*7.9} 0v-4q2-4 4 0v4z" fill="${lit}" opacity="${i%4===2?.35:.84}"/>`)}`);
}
function minaret(x,y,k,ink,lit){
 return group(T(x,y,k),`<g fill="${ink}"><path d="M-5 0-3.6-124H3.6L5 0Z M-4-126 0-153 4-126Z M-6-124H6L4-120H-4Z"/>
 <path d="M-3.7-122-5 0H-2L-1-121Z" fill="${lit}" opacity=".28"/>
 ${[-106,-79,-49].map(y=>`<path d="M-7 ${y}h14v4l-3 5h-8l-3-5z"/><path d="M-7 ${y}h14m-13 3h11" stroke="${lit}" stroke-width=".9"/><rect x="-2.5" y="${y-6}" rx="1" width="1.8" height="5" fill="${lit}"/>`).join('')}
 <path d="M0-151v-8" stroke="${lit}" stroke-width="1"/><circle cy="-157" r="1.5" fill="${lit}"/></g>`);
}
function arcade(x,y,num,pitch,h,ink,o=1){
 return group(T(x,y),repeat(num,i=>`<path d="M${i*pitch} 0v-${h*.67}q0-${h*.2} ${pitch*.31}-${h*.33}q${pitch*.31} ${h*.13} ${pitch*.31} ${h*.33}V0Z"/>`),`fill="${ink}" opacity="${o}"`);
}
function city(x,y,k,ink,lit){
 const shade=mixInk(ink,lit,86);
 return group(T(x,y,k),`${minaret(-104,0,1.15,ink,lit)}${minaret(102,0,1.12,ink,lit)}${minaret(80,-9,.86,shade,lit)}${minaret(-78,-10,.9,shade,lit)}
 <path d="M-130 1V-22H-95V-47H-64V-67H-51V-80H51V-67H64V-47H95V-22H132V1Z" fill="${ink}"/>
 ${dome(0,-79,1,ink,lit)}${dome(-49,-45,.65,ink,lit)}${dome(49,-45,.65,ink,lit)}
 <path d="M-41-48V-76H41V-48" fill="${shade}"/>${arcade(-30,-54,7,9,16,lit,.85)}
 ${dome(0,-32,.55,ink,lit)}
 ${[-113,-82,-51,50,81,112].map(x=>dome(x,-20,.28,ink,lit)).join('')}
 <path d="M-131-20H131M-91-44H-23M91-44H23M-55-78H55M-130-17H130" fill="none" stroke="${lit}" opacity=".55"/>
 ${arcade(-122,-2,10,10.6,12,lit,.8)}${arcade(20,-2,10,10.6,12,lit,.8)}
 <path d="M-19 0v-30h38V0Z" fill="${shade}"/>${arcade(-8,0,1,25,24,lit,.93)}
 <path d="M-4 0v-12Q0-21 4-12V0" fill="${ink}"/>`);
}
const cypress=(x,y,k,ink)=>group(T(x,y,k),`<path d="M-1 0V-8Q-6-8-6-19Q-7-28-3-37Q-2-45 0-55Q4-45 4-37Q7-29 6-18Q6-8 1-8V0Z" fill="${ink}"/>`);
function tree(ink){
 const bark=mixInk(ink,deep,69);
 return group('',`<path d="M-8 0Q-1-13-3-25L-20-45-5-35-9-56 1-37Q9-51 26-55L8-39 6-29 26-35Q0-25 7 0Z" fill="${bark}"/>
 ${repeat(27,i=>{
 const cx=Math.cos(i*2.35)*Math.sqrt(i)*6,cy=-51+Math.sin(i*2.35)*Math.sqrt(i)*3;
 return `<ellipse cx="${cx}" cy="${cy}" rx="${9+i%5}" ry="${8+i%6}" fill="${mixInk(ink,palm,53+i%6*8)}" />`})}
 ${repeat(52,i=>`<path transform="translate(${Math.cos(i*4.05)*Math.sqrt(i)*4.6} ${-52+Math.sin(i*4.05)*Math.sqrt(i)*2.65}) rotate(${i*132})" d="M0 0Q0-4 5-7 5-1 0 0" fill="${i%4===0?gold:tile}" opacity=".64"/>`)}`);
}
const olive=(x,y,k,ink)=>`<g transform="${T(x,y,k)}"><use class="jo-tree" style="--gust:-${(x%9)*.6}s" href="#jo-tree-${ink===deep?'near':'far'}"/></g>`;
function road(){
 const curve='M-10 334C92 330 274 307 167 250S330 180 401 192 511 171 524 136Q536 113 594 109';
 return svg('0 0 730 350',`<defs>${linear('jo-morning',['var(--nh-art-day-shade,'+deep+')','var(--nh-art-day-bg,'+fir+')',tile,gold,sun])}${glow('jo-sunrise',gold)}
 <g id="jo-tree-far">${tree(fir)}</g><g id="jo-tree-near">${tree(deep)}</g>
 ${linear('jo-field',[tile,palm,fir])}${linear('jo-lane',[gold,sun,dust],1,0)}</defs>
 <rect width="730" height="250" fill="url(#jo-morning)"/>
 ${stars(49,710,111)}
 <g class="jo-solar">${group(T(640,83),circle(133,'url(#jo-sunrise)')+ring(52,ice,.7,'opacity=".57"')+circle(36,sun))}</g>
 <path d="M0 161Q90 64 262 132T530 122T730 86V274H0Z" fill="${haze}" opacity=".53"/>
 <path d="M0 155Q145 103 329 171L730 89V280H0Z" fill="${tile}"/>
 <g class="jo-village">${city(634,120,.41,deep,gold)}</g>
 ${repeat(12,i=>cypress(563+13*i,130,.42+i%5*.08,deep))}
 <path d="M0 174Q179 225 390 163T730 111V350H0Z" fill="url(#jo-field)"/>
 ${repeat(10,i=>`<path d="M730 ${122+i*8}Q597 ${105+i*9} 418 184" fill="none" stroke="${gold}" stroke-width="2.5" opacity=".34"/>`)}
 <path d="M0 233Q192 132 332 196T730 172V350H0Z" fill="${fir}"/>
 <path d="M730 197Q595 180 302 267T0 270V350H730Z" fill="${palm}"/>
 ${repeat(14,i=>`<path d="M740 ${202+6*i}Q658 ${143+14*i} 298 269" fill="none" stroke="${tile}" stroke-width="3" opacity=".55"/>`)}
 ${repeat(7,i=>olive(374+44*i,268-i*9,.39+i*.06,fir))}
 <path d="M742 294Q620 236 460 284T-4 256V354H742Z" fill="${deep}"/>
 <path d="${curve}" fill="none" stroke="${fir}" stroke-width="16" opacity=".74"/>
 <path d="${curve}" fill="none" stroke="url(#jo-lane)" stroke-width="8"/>
 <path d="${curve}" fill="none" stroke="${ice}" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 9" class="jo-walk"/>
 ${repeat(14,i=>cypress(260+i*16,187+(i*5)%9,.26+i%5*.05,fir))}
 ${olive(703,311,1.6,deep)}${olive(619,305,.69,deep)}
 ${olive(31,276,1.63,deep)}${olive(88,253,.7,fir)}
 ${repeat(62,i=>`<path d="M${(i*51)%730} ${325+Math.round(Math.cos(i*12)*13)}q2-9 ${-6+i%13}-${5+i%13}" fill="none" opacity=".38" stroke="${tile}" stroke-width="2"/>`)}
 ${repeat(24,i=>sparkle(29+i*28,310+(i*i*5)%35,.26+i%3*.14))}
 `,'jo-hills','none')+birds();
}
const waves=`<span class="jo-sound" aria-hidden="true">${repeat(27,i=>`<i style="--h:${Math.round(4+Math.pow(Math.sin(i*1.17),2)*18+Math.sin(i*.4)*3)}px;--wait:-${(i*7%13)/7}s"></i>`)}</span>`;

const styles=`
.jo-stage{container-type:inline-size;min-width:0}
.jo-route{
 --pad:clamp(18px,4cqw,32px);--serif:Georgia,"Times New Roman",serif;
 --deep:color-mix(in srgb,var(--nh-hero-end) 63%,#051020);--fir:color-mix(in srgb,var(--nh-hero-end) 90%,#153432);
 --palm:color-mix(in srgb,var(--nh-primary) 75%,#627363);--tile:color-mix(in srgb,var(--nh-primary) 44%,#a7c7b1);
 --haze:color-mix(in srgb,var(--nh-primary) 20%,#e0e9d8);--gold:color-mix(in srgb,var(--nh-hero-accent) 68%,#ffe39a);
 --sun:color-mix(in srgb,var(--gold) 19%,#fff5cd);--ice:color-mix(in srgb,var(--nh-accent) 6%,#fffcf4);
 --pen:color-mix(in srgb,var(--nh-hero-end) 70%,#1b2020);
 --dust:color-mix(in srgb,var(--nh-accent) 66%,#b07a41);
 width:100%;height:350px;min-width:0;box-sizing:border-box;border:1px solid var(--gold);border-radius:16px;position:relative;overflow:hidden;
 background:var(--fir);color:var(--ice);box-shadow:0 6px 12px color-mix(in srgb,var(--deep) 13%,transparent);
 isolation:isolate;font:400 14px/1.35 "Segoe UI",Arial,sans-serif;letter-spacing:normal;text-align:start
}
:host([data-nh-decoration=hijaz]) .jo-route{
 --deep:var(--nh-art-shade);--pen:var(--nh-art-shadow);
 --fir:var(--nh-art-bg);--gold:var(--nh-art-accent)
}
:host(:not([data-nh-colors=original])) .jo-route{
 --deep:var(--nh-art-shade);--fir:var(--nh-art-bg);--palm:var(--nh-art-tone);
 --tile:var(--nh-art-ridge);--haze:var(--nh-art-haze);--gold:var(--nh-art-accent);
 --sun:var(--nh-art-glow);--pen:var(--nh-art-shadow);--dust:var(--nh-art-ridge);
}
.jo-route *{box-sizing:border-box;min-width:0}
:host([data-nh-art=light]) .jo-route{--gold:var(--nh-art-gold)}
:host([data-nh-art=light]) .jo-hills{
 --deep:var(--nh-art-shadow);--fir:color-mix(in srgb,var(--nh-art-shadow) 62%,var(--nh-art-ridge));
 --palm:var(--nh-art-dusk);--dust:var(--nh-art-glow)}
:host([data-nh-art=light]) .jo-route .jo-way[data-off]{opacity:1;--sun:var(--nh-art-muted)}
:host([data-nh-art=light]) .jo-route :is(.jo-date-label,.jo-narrator,.jo-way){
 --sun:var(--nh-art-accent);--ice:var(--nh-art-ink);--gold:var(--nh-art-accent);
 --pen:var(--nh-art-on-accent);color:var(--ice);text-shadow:none}
.jo-route button{font:inherit;letter-spacing:normal;text-align:inherit;background:transparent;cursor:pointer;color:inherit;border:none;margin:0;padding:0}
.jo-route svg{display:block;flex-shrink:0}
.jo-route strong{display:block;font-family:var(--serif);font-weight:400;font-variant-numeric:lining-nums tabular-nums;letter-spacing:-.043em;line-height:1.04}
.jo-date{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:500;line-height:1.38}
.jo-sound{display:flex;gap:3px;align-items:center;justify-content:center;height:32px}
.jo-sound i{border-radius:8px;display:block;width:2.4px;height:var(--h);background:currentColor;animation:jo-ranging 1.8s var(--wait) infinite ease-in-out alternate}
.jo-flock{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.94;stroke:var(--pen);stroke-width:.7;stroke-linejoin:round;filter:drop-shadow(0 1px 1px color-mix(in srgb,var(--deep) 26%,transparent))}
.jo-solar{transition:transform 1.4s ease-in-out}
.jo-route[data-focus="1"] .jo-solar{transform:translate(-23px,20px)}
.jo-spark{animation:jo-spark 2.55s var(--wait) infinite alternate ease-in-out}
[data-olive-live] .jo-tree{animation:jo-breeze 4s var(--gust) ease-in-out infinite alternate}
@keyframes jo-breeze{from{transform:skewX(1.7deg)}to{transform:skewX(-2.2deg)}}
.jo-walk{animation:jo-walk 1.75s linear infinite}
.jo-route[data-focus="1"] .jo-walk{animation-direction:reverse}
@keyframes jo-ranging{from{transform:scaleY(.36);opacity:.57}to{transform:scaleY(1.13);opacity:1}}
@keyframes jo-spark{0%{opacity:.25}65%{opacity:1}100%{opacity:.53}}
@keyframes jo-walk{to{stroke-dashoffset:-30}}
@keyframes jo-beacon{from{opacity:.68;transform:scale(.88)}to{opacity:0;transform:scale(1.58)}}
:host(:not([data-nh-motion=lively])) .jo-route *,.jo-route:not([data-olive-live]) *{animation:none!important}
:host(:not([data-nh-motion=lively])) .jo-spark{opacity:.52}
/* JS flight and CSS scenery both follow the panel's effective motion mode. */
:host([data-nh-motion=off]) .jo-route *::after{animation:none!important;transition:none!important}

.jo-route .jo-date-label,.jo-route .jo-narrator{text-shadow:0 1px 5px var(--deep)}
.jo-date-label{position:absolute;top:6%;left:var(--pad);color:var(--sun)}
.jo-route .jo-way{position:absolute;transform:translate(-50%,50%);width:32%;display:flex;flex-direction:column;align-items:center;justify-content:end;transition:transform .35s}
.jo-route .jo-stop0{left:71.8%;bottom:61.1%}
.jo-route .jo-stop1{left:22.9%;bottom:28.6%}
.jo-way .jo-sign{display:grid;text-align:center;padding:9px 16px;border:1px solid var(--gold);border-radius:15px;background:var(--deep);color:var(--sun);position:absolute;bottom:calc(100% + 13px);width:max-content;max-width:100%;line-height:1.2;box-shadow:0 4px 9px color-mix(in srgb,var(--deep) 19%,transparent);transition:background .4s,color .4s}
.jo-way[aria-pressed=true] .jo-sign{background:var(--sun);color:var(--pen);border-color:var(--ice)}
.jo-stop-label{font-size:14px;font-weight:500}
.jo-way strong{font-size:clamp(31px,6.1cqw,44px)}
.jo-pin{display:grid;place-items:center;position:relative;width:42px;height:42px;border-radius:50%;background:var(--deep);border:1.5px solid var(--gold);color:var(--sun);transition:background .3s,color .3s}
.jo-way[aria-pressed=true] .jo-pin{background:var(--gold);color:var(--pen);border-color:var(--sun)}
:host([data-nh-motion=lively]) [data-olive-live] .jo-way[aria-pressed=true] .jo-pin::after{content:"";position:absolute;inset:0;border:2px solid var(--sun);border-radius:50%;animation:jo-beacon 2s ease-out infinite}
.jo-narrator{position:absolute;bottom:4%;right:var(--pad);display:flex;align-items:center;gap:16px;color:var(--ice);font-weight:500}
.jo-narrator small{display:block;font-size:12px;font-weight:500;color:var(--gold);margin-bottom:3px}
.jo-narrator .jo-sound{color:var(--gold);gap:2px}
.jo-narrator .jo-sound i{width:2px}
.jo-route[data-focus="0"] .jo-sound i{animation-play-state:paused}


.jo-hills{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.jo-route .jo-way:focus-visible .jo-sign{outline:3px solid var(--gold);outline-offset:3px}
.jo-way .jo-sign small{font-size:12px;line-height:1.25;color:inherit;margin-top:3px}
.jo-way .jo-sign small[hidden],.jo-route [hidden]{display:none}
.jo-route .jo-way strong{color:inherit;direction:ltr}
.jo-route .jo-way .jo-stop-label{color:inherit;line-height:1.25}
.jo-route .jo-way[data-off] strong{font:600 16px/1.5 "Segoe UI",sans-serif;letter-spacing:normal}
.jo-route .jo-way:disabled{cursor:default}
.jo-route .jo-way:enabled:hover .jo-pin{box-shadow:0 0 0 4px color-mix(in srgb,var(--gold) 40%,transparent)}
.jo-route .jo-date-label{max-width:46%}
.jo-narrator{max-width:76%;border-radius:10px;padding:4px 8px;background:color-mix(in srgb,var(--deep) 85%,transparent);text-align:start}
.jo-narrator bdi{display:block;overflow-wrap:anywhere;line-height:1.25}
.jo-narrator .jo-sound{flex:none}
.jo-route .jo-stop0 .jo-sign{bottom:calc(100% + 8px)}
.jo-route[data-split] .jo-stop0 .jo-sign{padding-block:6px}
.jo-route[data-split] .jo-stop0 strong{font-size:34px}
@container(max-width:565px){
 .jo-route{height:362px}
 .jo-route .jo-way{width:36%}
 .jo-route .jo-way .jo-sign{padding:9px 10px}
 .jo-route .jo-stop0 .jo-sign{transform:translateX(-14%)}
 .jo-route .jo-stop0 .jo-sign::after{content:"";position:absolute;right:32%;bottom:-9px;width:1px;height:9px;background:var(--gold)}
 .jo-route .jo-date-label .jo-date{font-size:12px}
 .jo-route .jo-narrator .jo-sound{display:none}
}
@container(max-width:419px){
 .jo-route{height:390px}
 .jo-route .jo-way{width:39%}
 .jo-route .jo-stop0 .jo-sign{transform:translateX(-19%)}
 .jo-route .jo-stop0 .jo-sign::after{right:28%}
 .jo-hills .jo-village{transform:translateX(19px)}
 .jo-hills .jo-solar{transform:translateX(15px)}
 .jo-hills .jo-solar circle{transform:scaleY(.56)}
 .jo-route[data-focus="1"] .jo-solar{transform:translate(6px,13px)}
 .jo-route .jo-date-label{left:10px;top:3%;max-width:44%}
 .jo-route .jo-date{gap:4px}
 .jo-route .jo-way .jo-sign{padding:9px 7px}
 .jo-route .jo-stop-label{font-size:12px}
 .jo-route .jo-narrator{font-size:13px;bottom:2%;right:8px;max-width:68%}
 .jo-route .jo-way strong{font-size:27px}
 .jo-route .jo-way .jo-sign small{font-size:11px}
}
@media(pointer:coarse){.jo-route .jo-pin{height:44px;width:44px}}
`;

// Calendar arithmetic is on the installation's local date, never the browser's
// date. UTC is used only as a date-only calendar to avoid daylight saving shifts.
function manualFriday(panel, now, time){
 const date=new Date(panel.localDay(now)+'T00:00:00Z');
 const localTime=new Intl.DateTimeFormat('en-GB',{
  hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:panel.data.timezone
 }).format(now);
 const days=(5-date.getUTCDay()+7)%7;
 date.setUTCDate(date.getUTCDate()+(days===0&&localTime>time?7:days));
 return date.toISOString().slice(0,10);
}

let illustration;
export class OliveRoute{
 static css=styles;
 constructor(panel,tr,escape){
  this.panel=panel;
  this.tr=key=>tr(key,panel.locale);
  this.escape=escape;
 }
 destroy(){
  this.flight?.destroy();
  this.flight=null;
 }
 syncMotion(){
  if(!this.flight)return;
  this.flight.mode=this.panel.dataset.nhMotion;
  this.flight.sync();
 }
 moments(preview){
  if(preview)return [
   {day:'2026-12-25',time:'13:00'},
   {day:'2026-12-25',time:'10:00',reciter:'Mishary Rashid Alafasy'}
  ];
  const panel=this.panel,{settings,friday,kahf_recordings}=panel.data;
  const now=panel.now(),manual=settings.jumua_time;
  const prayer=panel.upcoming('jumua')?.start;
  const next=friday?.next?.play;
  const scheduled=settings.kahf_enabled&&Math.floor(Date.parse(next)/60000)>=Math.floor(now.getTime()/60000);
  return [
   {day:manual?manualFriday(panel,now,manual):panel.localDay(prayer),time:manual||panel.time(prayer)},
   {day:scheduled?panel.localDay(next):'',time:scheduled?panel.time(next):settings.kahf_enabled?'—':this.tr('Uit'),
    reciter:kahf_recordings?.find(r=>r.id===settings.kahf_track)?.reciter||''}
  ];
 }
 date(day,short=false){
  if(!day)return '';
  const label=new Intl.DateTimeFormat(this.panel.locale,{
   day:'numeric',month:short?'short':'long',weekday:short?undefined:'long',timeZone:'UTC',calendar:'gregory'
  }).format(new Date(day+'T00:00:00Z'));
  return label.charAt(0).toLocaleUpperCase(this.panel.locale)+label.slice(1);
 }
 classicPreview(){
  const [prayer,kahf]=this.moments(true),e=this.escape;
  return `<div data-i18n-skip><span class="muted">${e(this.tr('Volgende Jumu’ah'))}</span>
   <div class="big">${prayer.time}</div><p>${e(this.tr('Reciteur'))} · ${kahf.reciter}</p>
   <p>${e(this.date(kahf.day))} · ${kahf.time}</p></div>`;
 }
 markup(preview=false){
  illustration??=road();
  const data=this.moments(preview),focus=data[0].day||!data[1].day?0:1;
  const e=this.escape;
  const markers=['Jumu’ah','Soera Al-Kahf'].map((name,i)=>`
    <button type="button" class="jo-way jo-stop${i}" ${preview?'':'data-action="olive_focus"'} data-value="${i}"
      aria-pressed="${i===focus}" ${data[i].day?'':'disabled data-off'}>
     <span class="jo-sign"><span class="jo-stop-label">${e(this.tr(name))}</span>
      <strong>${e(data[i].time)}</strong><small hidden></small></span>
     <span class="jo-pin">${strokeIcon(i?icons.book:icons.mosque,20)}</span>
    </button>`).join('');
  const wrapper=document.createElement('div');
  wrapper.innerHTML=`<div class="jo-stage" data-i18n-skip><div class="jo-route" ${preview?'':'data-olive-live'} data-focus="${focus}">
   ${illustration}
   <div class="jo-date-label"><div class="jo-date">${strokeIcon(icons.date,16)}<span aria-live="polite"></span></div></div>
   ${markers}
   <div class="jo-narrator" data-kahf-reciter>${waves}<span><small>${e(this.tr('Reciteur Al-Kahf'))}</small><bdi></bdi></span></div>
  </div></div>`;
  this.populate(wrapper.querySelector('.jo-route'),data,focus);
  return wrapper.innerHTML;
 }
 populate(view,data,focus){
  const [prayer,kahf]=data;
  if(!data[focus].day&&data[1-focus].day)focus=1-focus;
  view.dataset.focus=String(focus);
  const split=!!(prayer.day&&kahf.day&&prayer.day!==kahf.day);
  view.toggleAttribute('data-split',split);
  const heading=view.querySelector('.jo-date span');
  const label=this.date(data[focus].day)||this.tr('Geen tijd beschikbaar');
  if(heading.textContent!==label)heading.textContent=label;
  view.querySelectorAll('.jo-way').forEach((marker,i)=>{
   const {day,time}=data[i];
   marker.disabled=!day;
   marker.toggleAttribute('data-off',!day);
   marker.setAttribute('aria-pressed',String(i===focus));
   const stamp=marker.querySelector('small');
   stamp.textContent=split?this.date(day,true):'';
   stamp.hidden=!split;
   marker.querySelector('strong').textContent=time;
  });
  const reader=view.querySelector('.jo-narrator');
  reader.hidden=!kahf.reciter;
  reader.querySelector('bdi').textContent=kahf.reciter;
 }
 update(button){
  const panel=this.panel,view=panel.shadowRoot.querySelector('[data-olive-live]');
  const sky=view?.querySelector('.jo-flock');
  if(this.flight&&this.flight.sky!==sky)this.destroy();
  if(!view||button&&!view.contains(button))return;
  if(sky&&!this.flight)this.flight=new OliveFlight(sky,panel.dataset.nhMotion);
  // Do not restart the landscape or steal keyboard focus on clock ticks.
  const minute=Math.floor(panel.now().getTime()/60000);
  const {settings,friday,events}=panel.data;
  const key=[minute,settings.jumua_time,settings.kahf_enabled,settings.kahf_track,friday?.next?.play].join('|');
  if(!button&&view.clockKey===key&&view.events===events)return;
  view.clockKey=key;
  view.events=events;
  const focus=Number(button?.dataset.value??view.dataset.focus);
  if(focus===0||focus===1)this.populate(view,this.moments(false),focus);
 }
}
