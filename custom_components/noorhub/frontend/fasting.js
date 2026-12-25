// The views share the personal calendar and the existing profile alarm. No separate scheduler.
import {calendarContext,calendarScope,dayEntries,canSuggestFast,fastBlocked,hijriLabel,shift,validDay} from './hijri-calendar.js';

const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const group=(x,y,k,inner)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+inner+'</g>'
const svg=(w,h,inner)=>'<svg width="100%" height="100%" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true">'+inner+'</svg>'
const star=(x,y,r)=>group(x,y,r,'<path d="M0-1Q.05-.08 1 0Q.06.04 0 1Q-.06.04-1 0Q-.05-.05 0-1" fill="var(--glow)"/>')
const halo=(x,y,r,id)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#'+id+')"/>'
const moon=(x,y,r)=>group(x,y,r,'<path d="M-.2-.98A1 1 0 1 1-.97.25A.86.86 0 0 0-.2-.98" fill="var(--glow)"/>')
const grain=(j)=>{const a=Math.sin(j*4937.41+42)*1117;return a-Math.floor(a)}
function stars(w,h,n){
 return each(n,j=>{
  const x=grain(j+34)*w,y=grain(j+223)*h
  return j%12===0?star(x,y,1.6+grain(j)*1.9):'<circle cx="'+x+'" cy="'+y+'" r="'+(.22+grain(j)*.8)+'" fill="var(--star)" opacity="'+(.25+grain(j)*.63)+'"/>'
 })
}
function gradient(id,dawn){
 return '<defs><linearGradient id="'+id+'sky" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--sky)"/><stop offset=".52" stop-color="var(--haze)" stop-opacity=".7"/><stop offset=".85" stop-color="'+(dawn?'var(--gold)':'var(--haze)')+'"/><stop offset="1" stop-color="var(--sky)"/></linearGradient><radialGradient id="'+id+'halo"><stop stop-color="var(--glow)" stop-opacity=".86"/><stop offset=".36" stop-color="var(--gold)" stop-opacity=".34"/><stop offset="1" stop-color="var(--gold)" stop-opacity="0"/></radialGradient></defs>'
}
function tower(x,y,k){
 return group(x,y,k,'<path d="M-5 0v-52l-3-4v-3h4v-17l-2-3v-2h3v-9l3-12 3 12v9h3v2l-2 3v17h4v3l-3 4V0Z"/><path d="M0-100v-8m-7 49H7m-12-22h10" stroke="var(--gold)" stroke-width="1.2" fill="none"/><path d="M-1-63v-9h2v9zm0 26v-8h2v8z" fill="var(--glow)"/>')
}
function dome(x,y,k){
 return group(x,y,k,'<path d="M-31 0v-29h5C-32-53-5-55 0-69 6-54 32-52 26-29h5V0Z"/><path d="M0-65V-79M-26-29H26M-25-26H25M-11-29Q-17-47 0-67Q20-47 11-29" fill="none" stroke="var(--gold)" stroke-width=".8" opacity=".6"/>'+moon(1,-80,3)+each(7,j=>group(-22+7.3*j,-12,1,'<path d="M-1.3 0v-5l1.3-2 1.3 2v5z" fill="var(--glow)" opacity=".72"/>')))
}
const flowers=(x,y,n)=>group(x,y,n,'<g stroke="var(--gold)" fill="none" stroke-width=".87">'+each(8,j=>'<path transform="rotate('+j*45+')" d="M0 -21L5 -12L0 -5L-5 -12Z M0-21L8.7-21L12-9L5-12M-5-12L0-21L-9-21"/>')+'<circle r="3.5"/></g>')
function palm(x,y,k,flip=false,detail=true){
 const stem='<path d="M-2 0 Q20-46 3-99 L-3-99 Q8-52-16 0 Z" fill="currentColor"/>'+each(13,j=>'<path d="M'+(-11+j*.9+9*Math.sin(j/14*Math.PI))+' '+(-6*j)+'l9 -3" stroke="var(--gold)" stroke-width=".65" opacity=".38"/>')
 const angles=[-34,-78,-115,-141,8,44,77,105,143]
 const fronds=angles.map((a,i)=>{
   const l=41+grain(i+2)*24
   const frond=detail?each(9,j=>{
     const u=(j+1)/10,tx=l*(u*.79+.21*u*u),ty=-l*(u-.48*u*u)
     const len=Math.sin(Math.PI*u)*11+2
     return '<path d="M'+tx+' '+ty+'l'+len*.92+' '+len+'l-'+(len*.92+2)+' -'+(len-2)+'zM'+tx+' '+ty+'l-'+len*.39+' -'+len*.91+'l'+(len*.39-2)+' '+(len*.91+1)+'z"/>'
   }):''
   return '<g transform="rotate('+a+')"><path d="M0 0Q'+.43*l+' -'+.63*l+' '+l+' -'+.52*l+'Q'+l*.32+' -'+.4*l+' 0 0" fill="currentColor"/>'+frond+'</g>'
 }).join('')
 return group(x,y,k,'<g transform="scale('+(flip?-1:1)+' 1)" fill="currentColor">'+stem+group(0,-95,1,detail?'<g class="sf-sway">'+fronds+'</g>':fronds)+group(0,-88,.6,each(7,j=>'<ellipse cx="'+(j*2-6)+'" cy="'+(grain(j)*5)+'" rx="1.7" ry="3" fill="var(--gold)" opacity=".8"/>'))+'</g>')
}
function dates(id){
 const cup='<g stroke="var(--star)" stroke-opacity=".85" stroke-width=".9"><path d="M-18-57L-14-1Q1 4 14-1L18-57" fill="var(--star)" fill-opacity=".09"/><ellipse cy="-57" rx="18" ry="3.7" fill="none"/><path d="M-16-40L-13-4Q0 1 13-4L16-40" fill="var(--haze)" fill-opacity=".7"/><ellipse cy="-40" rx="16" ry="3.2" fill="var(--star)" fill-opacity=".15"/><path d="M-14-52L-11-8M14-35L11-11" stroke-width="1.8"/><path d="M-8-35L-6-4M7-20L6-5" opacity=".48"/></g>'+star(16,-56,4)
 let fruit='<defs><radialGradient id="'+id+'fruit" cx=".28" cy=".28" r=".78"><stop stop-color="#ec9855"/><stop offset=".34" stop-color="#9d4929"/><stop offset=".8" stop-color="#522019"/><stop offset="1" stop-color="#310f15"/></radialGradient></defs>'
 for(const [x,y,a,s] of [[-12,-26,20,1],[9,-27,-25,1.1],[28,-20,-9,1],[-29,-16,34,1],[-5,-16,-41,.98],[16,-15,24,.87],[0,-36,-13,.88],[-18,-20,11,.85]]){
  fruit+=group(x,y,s,'<g transform="rotate('+a+')"><rect x="-13" y="-8" rx="8" width="26" height="16" fill="url(#'+id+'fruit)" stroke="#ffca83" stroke-width=".65"/><path d="M-10-2Q-8-6 2-5 M-7 0Q-2-2 4-2T10-3 M-9 3Q-7-1 0 2T11 0" stroke="#f8c071" fill="none" stroke-width=".65" opacity=".72"/><path d="M-8-4q3-2 9-1" stroke="#ffd99e" stroke-linecap="round" fill="none" stroke-width="1.4"/></g>')
 }
 return '<ellipse cy="3" rx="75" ry="8" fill="var(--shade)" opacity=".5"/>'+group(59,-5,1.1,cup)+'<ellipse cy="-16" rx="48" ry="8" fill="var(--shade)" stroke="var(--gold)" stroke-width="1.4"/>'+fruit+
 '<path d="M-48-16Q0-3 48-16Q38 3 0 2Q-37 3-48-16" fill="var(--sky)" stroke="var(--glow)" stroke-width="1.6"/><path d="M-40-10Q0 0 40-10M-19 1L-22 5H22L19 1" stroke="var(--gold)" fill="var(--haze)" stroke-width="1.1"/>'+each(11,i=>group((i-5)*6.5,-4-.16*(i-5)**2,.48,star(0,0,4)))
}
function oasis(w,h){
 const id='dawn',k=clamp(w/630,.59,1.12),base=h*.60,x=w*(w<420?.82:.722)
 let art=gradient(id,true)+'<defs><linearGradient id="oSky" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--sky)"/><stop offset=".37" stop-color="var(--haze)"/><stop offset=".66" stop-color="var(--apricot)"/><stop offset=".92" stop-color="var(--glow)"/></linearGradient><linearGradient id="oWater" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--haze)"/><stop offset="1" stop-color="var(--shade)"/></linearGradient></defs>'
 art+='<rect width="'+w+'" height="'+base+'" fill="url(#oSky)"/>'+stars(w,base*.69,48)+halo(x,base-55*k,130*k,id+'halo')+'<circle cx="'+x+'" cy="'+(base-55*k)+'" r="'+(31*k)+'" fill="var(--glow)"/>'
 art+=each(13,j=>'<path d="M'+grain(88+j)*w+' '+(32+grain(56+j)*83)+'q'+(16+28*grain(j))+' -6 '+(46+77*grain(56+j))+' 0Z" fill="var(--star)" opacity=".18"/>')
 art+='<g>'+each(3,j=>'<path d="M0 '+base+' '+each(18,i=>'L'+i*w/16+' '+(base-((3-j)*13+grain(12+i+j*41)*25)*k))+'L'+w+' '+base+'Z" fill="var(--sky)" opacity="'+(.25+j*.15)+'"/>')+'</g>'
 art+=group(x,base,k,'<g fill="var(--nh-art-day-shadow,var(--sky))">'+tower(-65,0,.84)+tower(-17,0,.67)+dome(-42,0,.77)+dome(-15,0,.41)+dome(-81,0,.32)+'</g>')
 art+='<rect y="'+base+'" width="'+w+'" height="'+(h-base)+'" fill="url(#oWater)"/><g class="sf-ripples">'+each(89,j=>'<rect x="'+(x+(grain(j*3)-.5)*(j%3===0?102:w))+'" y="'+(base+2+grain(j+2)*52)+'" width="'+(1+grain(j+558)*29)+'" height="'+(.6+grain(j))+'" fill="var(--glow)" opacity="'+(.05+grain(4*j)*.46)+'"/>')+'</g>'
 art+='<g color="var(--nh-art-day-shadow,var(--sky))">'+each(10,j=>palm(x+(j-3)*20*k,base+2,k*(.16+grain(j)*.19),j%2,false))+'</g>'
 art+=group(w,base,1,'<path d="M0-12Q-60-8-92 9Q-57 15 0 17" fill="var(--shade)"/>')+'<g color="var(--shade)">'+palm(w-19,base+6,k*1.25,true)+palm(w-54*k,base+5,k*.79,false)+palm(x-145*k,base+8,k*1.21,true)+'</g>'
 art+='<path d="M0 '+(h-34)+'Q'+w*.6+' '+(h-22)+' '+w+' '+(h-52)+'V'+h+'H0Z" fill="var(--deep)"/><path d="M0 '+(h-17)+'Q'+w*.6+' '+(h-8)+' '+w+' '+(h-34)+'M0 '+(h-11)+'Q'+w*.6+' '+(h-2)+' '+w+' '+(h-28)+'" fill="none" opacity=".6" stroke="var(--gold)"/>'
 const stop=w<470?.65:w<590?.55:.42
 art+='<defs><linearGradient id="oMask"><stop stop-color="var(--sky)"/><stop offset="'+(stop-.12)+'" stop-color="var(--sky)" stop-opacity=".95"/><stop offset="'+stop+'" stop-color="var(--sky)" stop-opacity=".84"/><stop offset="'+(Math.min(.87,stop+.21))+'" stop-color="var(--sky)" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#oMask)"/>'
 art+=group(w*(w<390?.794:.736),h-24,k*1.23,dates('o'))
 return svg(w,h,art)
}
function tapestry(w,h,j){
 const id='weave'+j
 return svg(w,h,'<defs><pattern id="'+id+'" width="29" height="29" patternUnits="userSpaceOnUse">'+flowers(14.5,14.5,.61)+'</pattern></defs><rect width="100%" height="100%" fill="'+(j?'var(--deep)':'var(--haze)')+'"/><rect width="100%" height="100%" fill="url(#'+id+')" opacity=".4"/><rect x="3" y="3" width="'+(w-6)+'" height="'+(h-6)+'" fill="none" stroke="var(--gold)" opacity=".75"/><rect x="9" y="10" width="'+(w-18)+'" height="'+(h-20)+'" rx="4" fill="var(--sky)" opacity=".86"/>'+each(2,n=>'<g transform="translate('+w/2+' '+(n?h-10:10)+') rotate('+(n?180:0)+')"><path d="M-31 0H-11L0 7L11 0H31" stroke="var(--gold)" fill="none"/>'+star(0,0,6)+'</g>'))
}
function lunar(w,h){
 const id='pearl',k=clamp(w/660,.57,1.11),r=32*k,cy=(h-147)*.51+10
 let g=gradient(id,false)+'<defs><radialGradient id="pearlLight" cx=".32" cy=".26" r=".85"><stop stop-color="var(--star)"/><stop offset=".67" stop-color="var(--glow)"/><stop offset="1" stop-color="var(--gold)"/></radialGradient></defs>'
 g+='<rect width="100%" height="100%" fill="url(#pearlsky)"/>'+stars(w,158,150)
 for(let j=0;j<3;j++){
   const x=w*(.5+(j-1)*(w<500?.32:.314))
   const spots=each(30,n=>'<ellipse cx="'+(grain(n*7)-.5)*r*1.48+'" cy="'+(grain(n*3+100)-.5)*r*1.23+'" rx="'+(.4+grain(n)*r*.16)+'" ry="'+(.4+grain(n)*r*.13)+'" fill="var(--sky)" opacity="'+(.023+grain(11+n)*.095)+'"/>')
   g+=group(x,cy,1,halo(0,0,2.1*r,id+'halo')+'<circle r="'+r+'" fill="url(#pearlLight)"/>'+spots+'<circle r="'+(r+4)+'" fill="none" stroke="var(--glow)" stroke-dasharray="1 4" opacity=".76"/>'+star(r*.65,-r*.76,4))
 }
 for(let j=0;j<3;j++){
  const y=cy+r+24+11*j
  g+='<path d="M0 '+h+each(23,n=>'L'+(n*w/22)+' '+(y-grain(n+j*10)*26))+'V'+h+'Z" fill="var(--sky)" opacity="'+(.42+.23*j)+'"/>'
 }
 g+='<rect y="'+(h-96)+'" width="100%" height="96" fill="var(--deep)" opacity=".58"/>'+each(75,j=>'<rect x="'+w*grain(j)+'" y="'+(h-92+grain(j+53)*85)+'" width="'+(grain(7*j)*29+2)+'" height="1" fill="var(--glow)" opacity=".095"/>')
 return svg(w,h,g)
}
function hourglass(w,h,frac){
 const x=w*.796,k=Math.min(1.09,w/424,h/202),id='sand'
 let g=gradient(id,false)+stars(w,h,59)+group(x,h*.5,k,'<g opacity=".18">'+flowers(0,0,4.27)+flowers(0,0,4.55)+'</g>')
 const cap=each(2,j=>'<g transform="scale(1 '+(j?1:-1)+')"><path d="M-54-83H54L61-77V-72H-61V-77Z M-51-70H51V-64H-51Z" fill="var(--haze)" stroke="var(--gold)" stroke-width="1.5"/><path d="M-58-75H58 M-47-67H47" stroke="var(--glow)" opacity=".9"/>'+each(11,n=>group((n-5)*9,-79,1,star(0,0,2.5)))+'</g>')
 const posts=each(2,j=>'<g transform="translate('+(j?48:-48)+' 0)"><path d="M-2-66V66H2V-66Z" fill="var(--gold)"/><path d="M-1-63V63" stroke="var(--glow)"/>'+each(7,n=>'<circle cy="'+((n-3)*20)+'" r="3" fill="var(--sky)" stroke="var(--gold)"/>')+'</g>')
 const cut='M-38-63Q-37-26-4-3Q0 0-4 3Q-37 26-38 63H38Q37 26 4 3Q0 0 4-3Q37-26 38-63Z'
 const sand='<g clip-path="url(#sandCut)"><rect x="-39" width="78" y="'+(-59*Math.sqrt(1-frac))+'" height="'+59*Math.sqrt(1-frac)+'" fill="var(--gold)"/><path d="M-39 63V'+(66-frac*48)+'Q0 '+(62-frac*80)+' 39 '+(66-frac*48)+'V63Z" fill="var(--gold)"/>'+
 (frac>0&&frac<1?'<path d="M0-6V61" stroke="var(--glow)" stroke-width="1.4" stroke-dasharray="1.5 2"/>':'')+each(140,n=>'<circle cx="'+(grain(n)*64-32)+'" cy="'+(n%2?(-grain(n*8)*57*Math.sqrt(1-frac)):63-grain(n+30)*frac*50)+'" r=".86" fill="var(--glow)" opacity=".66"/>')+'</g>'
 g+=group(x,h*.5,k,'<defs><clipPath id="sandCut"><path d="'+cut+'"/></clipPath></defs>'+halo(0,0,89,id+'halo')+'<path d="'+cut+'" fill="var(--sky)" stroke="var(--glow)" stroke-width="1.6"/>'+sand+posts+cap+'<path d="M-32-53Q-28-32-15-23M-32 54Q-28 32-15 23" stroke="var(--star)" opacity=".71" stroke-width="2.6" fill="none" stroke-linecap="round"/>'+star(39,-44,5)+star(-53,33,4))
 return svg(w,h,g)
}
function stamp(){
 return svg(54,62,'<path d="M2 5H19L27 1L35 5H52V57H35L27 61L19 57H2Z" fill="var(--sky)" stroke="var(--gold)" stroke-width="1.2"/><path d="M6 17V9H18M36 9H48V17M6 45V53H18M36 53H48V45" fill="none" stroke="var(--gold)" stroke-width=".7"/>')
}

// Draw at the actual size of each card, also when a collapsed preview opens.
let serial=0;
class FastingArt extends HTMLElement {
 static observedAttributes=['progress'];
 connectedCallback(){
  this.observer=new ResizeObserver(()=>this.paint());
  this.observer.observe(this);
  this.paint();
 }
 disconnectedCallback(){this.observer.disconnect();}
 attributeChangedCallback(){if(this.isConnected)this.paint();}
 paint(){
  const w=this.clientWidth,h=this.clientHeight;
  const frac=clamp(Number(this.getAttribute('progress'))||0,0,1);
  const key=[w,h,Math.round(frac*1000),this.dataset.art].join();
  if(!w||!h||key===this.key)return;
  this.key=key;
  const draw={oasis,lunar,glass:hourglass,mon:tapestry,thu:(w,h)=>tapestry(w,h,1),stamp}[this.dataset.art];
  if(!draw)return;
  const prefix='nhfast'+(++serial)+'-';
  this.innerHTML=draw(w,h,frac).replace(/(id="|url\(#)/g,'$1'+prefix);
 }
}
if(!customElements.get('nh-fasting-art'))customElements.define('nh-fasting-art',FastingArt);
const art=(name,ratio=0)=>`<nh-fasting-art aria-hidden="true" data-art="${name}" progress="${ratio}"></nh-fasting-art>`;
const duration=(start,end)=>{
 const minutes=Math.floor((Date.parse(end)-Date.parse(start))/60000);
 return [Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':');
};
const weekdays = key=>(new Date(key+'T12:00Z').getUTCDay()+6)%7;
const bell='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 11a7 7 0 1 1 14 0v4l2 3H3l2-3zM10 20q2 3 4 0M12 2v2"/></svg>';

export class FastingPlanner {
 constructor(panel,tr,esc){
  this.p=panel;
  this.t=key=>esc(tr(key,panel.locale));
 }
 static css=`
.sf-planner{
 --sky:var(--nh-art-bg);
 --deep:var(--nh-art-shade);
 --haze:var(--nh-art-ridge);
 --shade:var(--nh-art-shadow);
 --gold:var(--nh-art-accent);
 --glow:color-mix(in srgb,var(--gold) 46%,#fff5d5);
 --apricot:color-mix(in srgb,var(--gold) 52%,#ffa56f);
 --star:#fff8e9;container-type:inline-size;min-width:0;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;
}
:host(:not([data-nh-colors=original])) .sf-planner{--glow:var(--nh-art-glow);--apricot:var(--nh-art-accent)}
.sf-planner nh-fasting-art{display:block;position:absolute;inset:0;pointer-events:none;direction:ltr;overflow:hidden}
.sf-sway{transform-origin:0 0;animation:var(--nh-card-animation,sf-breeze calc(3.5s * var(--nh-fx-pace)) ease-in-out infinite alternate var(--nh-fx-state,running))}
.sf-ripples{animation:var(--nh-card-animation,sf-ripple calc(2.8s * var(--nh-fx-pace)) ease-in-out infinite alternate var(--nh-fx-state,running))}
@keyframes sf-breeze{from{transform:rotate(-3deg)}to{transform:rotate(4deg)}}
@keyframes sf-ripple{from{transform:translate(-5px,0);opacity:.49}to{transform:translate(6px,1.5px);opacity:var(--nh-fx-peak)}}
.sf-planner nh-fasting-art svg{display:block}
.sf-planner[dir=rtl] :is(.sf-hero,.sf-glass)>nh-fasting-art{transform:scaleX(-1)}
.sf-planner :is(button,input){font:inherit;min-width:0;max-width:100%;margin:0}
.sf-planner button{cursor:pointer;line-height:1.3;min-height:40px;padding:7px 11px;font-size:13px;font-weight:600;background:var(--nh-soft);color:var(--nh-text);border:1px solid var(--nh-line);border-radius:11px;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:normal}
.sf-planner button:hover:enabled{border-color:var(--nh-accent-ink)}
.sf-planner button:disabled{cursor:default;opacity:.62}
.sf-planner button:focus-visible{outline:2px solid currentColor;outline-offset:-4px}
.sf-planner button[aria-pressed=true],.sf-planner button.sf-cta{background:var(--nh-action);color:var(--nh-on-action);border-color:transparent}
.sf-planner .sf-hero,.sf-planner .sf-glass,.sf-planner .sf-moons{position:relative;isolation:isolate;border-radius:16px;overflow:hidden;background:var(--sky);color:var(--star)}
:host([data-nh-art=light]) .sf-planner{--apricot:var(--nh-art-gold)}
:host([data-nh-art=light]) .sf-planner :is(.sf-copy,.sf-weave,.sf-orb){
 --star:var(--nh-art-ink);--glow:var(--nh-art-accent);color:var(--star);text-shadow:none}
:host([data-nh-art=light]) .sf-planner :is(.sf-hero,.sf-glass) button:not([aria-pressed=true]){
 color:var(--nh-art-on-accent)}
.sf-planner .sf-copy{position:relative;display:grid;align-content:center;justify-items:start;gap:10px;width:57%;padding:22px clamp(15px,4cqw,30px);min-height:244px}
.sf-planner .sf-eyebrow{font-size:11px;font-weight:700;color:var(--glow);letter-spacing:1px;text-transform:uppercase}
.sf-planner .sf-heading{font:500 clamp(26px,6cqw,39px)/1.07 Georgia,serif;letter-spacing:-.03em}
.sf-planner .sf-small{font-size:12px;line-height:1.5}
.sf-planner .sf-times{display:flex;flex-wrap:wrap;gap:6px clamp(10px,2.4cqw,22px);margin:7px 0}
.sf-planner .sf-times span{display:grid;gap:4px;font-size:12px;color:var(--glow)}
.sf-planner .sf-times b{color:var(--star);font-size:16px}
.sf-planner :is(.sf-hero,.sf-glass) button{color:#08151f;background:var(--glow);border-color:var(--glow);min-height:41px;padding:9px 16px}
.sf-planner :is(.sf-hero,.sf-glass) button[aria-pressed=true]{color:var(--glow);background:var(--deep)}
.sf-planner .sf-glass .sf-copy{width:63%;justify-items:center;text-align:center;padding:15px 6px}
.sf-planner .sf-clock{font:500 clamp(32px,8cqw,57px)/1.13 system-ui;letter-spacing:-.04em}
.sf-planner .sf-bar,.sf-planner .sf-foot{display:flex;gap:9px;justify-content:space-between;align-items:center;flex-wrap:wrap;margin-top:12px;font-size:13px}
.sf-planner .sf-foot{border-top:1px solid var(--nh-line);padding-top:12px}
.sf-planner .sf-bar input{border-radius:9px;background:var(--nh-soft);color:var(--nh-text);border:1px solid var(--nh-line);padding:7px 8px;min-height:40px;width:auto}
.sf-planner .sf-days{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin:9px 0 0}
.sf-planner .sf-day{position:relative;flex-direction:column;min-height:62px;padding:8px 3px;gap:3px}
.sf-planner .sf-day small,.sf-planner .sf-entry small{font-weight:400;font-size:12px}
.sf-planner .sf-day[aria-current=true]{outline:2px solid var(--nh-accent-ink);outline-offset:-2px}
.sf-planner .sf-day [data-mark]{color:var(--nh-accent-ink);font-weight:bold;font-size:14px}
.sf-planner .sf-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:13px}
.sf-planner .sf-tabs button{font-size:13px;padding:7px 4px;min-height:44px}
.sf-planner .sf-entry{display:flex;align-items:center;flex-wrap:wrap;gap:10px;padding:11px 0;border-bottom:1px solid var(--nh-line);font-size:14px}
.sf-planner .sf-stamp{position:relative;display:grid;place-content:center;text-align:center;flex:none;width:50px;height:60px;color:var(--star)}
.sf-planner .sf-stamp b{font:23px Georgia,serif}
.sf-planner .sf-stamp>*:not(nh-fasting-art){position:relative}
.sf-planner .sf-stamp small{font-size:10px;text-transform:uppercase}
.sf-planner .sf-detail{display:grid;gap:4px;flex:1 1 124px}
.sf-planner .sf-actions{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-inline-start:auto}
.sf-planner .sf-actions svg{flex:none}
.sf-planner .sf-actions button{min-width:40px}
.sf-planner .sf-week{display:grid;grid-template-columns:30% 1fr;gap:10px;margin-top:12px}
.sf-planner .sf-week .sf-days{margin:0;gap:5px}
.sf-planner .sf-week .sf-day b{font:24px Georgia,serif}
.sf-planner button.sf-weave{position:relative;overflow:hidden;background:var(--deep);color:var(--star);flex-direction:column;padding:17px 14px;opacity:1}
.sf-planner .sf-weave span{position:relative;font-size:12px;color:var(--glow)}
.sf-planner .sf-weave b{position:relative;font:clamp(17px,3.8cqw,25px) Georgia,serif}
.sf-planner .sf-weave:after{content:'';position:absolute;inset:9px;background:color-mix(in srgb,var(--deep) 72%,transparent);border-radius:6px}
.sf-planner .sf-weave :is(b,span){z-index:1}
.sf-planner .sf-moons{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:10px 2%;gap:1%;margin-top:12px;direction:ltr}
.sf-planner .sf-orb{display:flex;flex-direction:column;position:relative;justify-content:flex-end;padding:112px 1px 14px;gap:6px;color:var(--star);background:transparent;border-radius:100px 100px 12px 12px;border:1px solid transparent;text-shadow:0 1px 3px var(--deep)}
.sf-planner .sf-orb[aria-pressed=true]{background:color-mix(in srgb,var(--gold) 13%,transparent);border-color:var(--glow);color:var(--star)}
.sf-planner .sf-orb b{font:clamp(15px,3.5cqw,22px) Georgia,serif}
.sf-planner .sf-orb span{display:flex;align-items:center;justify-content:center;background:var(--deep);color:var(--glow);border:1px solid var(--gold);border-radius:20px;min-height:32px;min-width:32px;font-size:16px}
.sf-planner .sf-orb[aria-pressed=true] span{background:var(--glow);color:var(--sky);text-shadow:none}
.sf-planner .sf-note{font-size:12px;color:var(--nh-muted);margin:10px 0;line-height:1.5}
.sf-planner .sf-muted{color:var(--nh-muted)}
.sf-planner .sf-compact{display:grid;gap:12px;padding:12px 0}
.sf-planner .sf-compact span{justify-self:start}
@container(max-width:500px){
 .sf-planner .sf-copy{width:72%;padding:18px 12px;text-shadow:0 1px 4px var(--deep);background:linear-gradient(90deg,transparent 58%,color-mix(in srgb,var(--sky) 42%,transparent) 83%,transparent)}
 .sf-planner .sf-days{grid-template-columns:repeat(2,minmax(0,1fr))}
 .sf-planner .sf-week{grid-template-columns:minmax(0,1fr);gap:5px}
 .sf-planner .sf-week .sf-days{grid-template-columns:repeat(4,minmax(0,1fr))}
 .sf-planner button.sf-weave{flex-direction:row;justify-content:space-between;padding:15px 17px}
 .sf-planner .sf-tabs button{font-size:12px}
 .sf-planner .sf-actions button{min-height:44px;min-width:44px}
 .sf-planner .sf-glass .sf-copy{width:60%}
 .sf-planner .sf-glass .sf-clock{font-size:clamp(26px,9cqw,42px)}
 .sf-planner .sf-clock+.sf-small{max-width:145px}
 .sf-planner .sf-orb{font-size:12px}
 .sf-planner .sf-times b{font-size:14px}
}
@container(max-width:355px){
 .sf-planner .sf-hero .sf-copy{padding-bottom:48px;width:85%}
 .sf-planner .sf-entry{gap:7px}
 .sf-planner .sf-entry .sf-actions{width:100%;justify-content:flex-end}
 .sf-planner .sf-tabs button{font-size:11px}
 .sf-planner .sf-week .sf-day small{font-size:11px}
}
`
 format(key,opts={weekday:'short',day:'numeric',month:'short'}){
  return new Intl.DateTimeFormat(this.p.locale,{...opts,timeZone:'UTC',calendar:'gregory'}).format(new Date(key+'T12:00Z'));
 }
 tag(c,key){
  const entry=dayEntries(key,c).find(x=>x.fasting&&x.id!=='weekly');
  return entry?this.t(entry.title[0]):'';
 }
 // Use only confirmed prayer events belonging to this civil day in HA's zone.
 times(c,key){
  const p=this.p;
  if(!c.fresh||!p.prayerSourceCurrent(+p.now()))return {};
  const fajr=p.data.events.find(e=>e.name==='fajr'&&p.localDay(e.start)===key)?.start;
  const sunset=c.maghrib(key);
  if(fajr&&sunset&&Date.parse(sunset)<=Date.parse(fajr))return {};
  return {fajr,sunset};
 }
 isFast(c){
  const personal=this.p.data.personal;
  return !fastBlocked(c.date(c.today))&&(personal.planned_fasts?.includes(c.today)||!!personal.fasting?.[c.today]);
 }
 oasis(c,key,times,selected,preview=false){
  const {p,t}=this;
  const {fajr,sunset}=times;
  const tag=this.tag(c,key);
  const title=this.format(key,{weekday:'long'})+(tag?' · '+tag:'');
  return `<div class="sf-hero">${art('oasis')}<div class="sf-copy">
   <div class="sf-eyebrow">${title}</div>
   <div class="sf-heading">${this.format(key,{day:'numeric',month:'long'})}</div>
   <div class="sf-small">${hijriLabel(c.date(key),p.locale)} · ${t('Umm al-Qura')}</div>
   ${!fajr&&!sunset?`<span class="sf-small">${t('Geen tijd beschikbaar')}</span>`:`<div class="sf-times"><span>${t('Fajr')}<b dir="ltr">${preview?'06:56':p.time(fajr)}</b></span>
    <span>${t('Iftar')}<b dir="ltr">${preview?'16:36':p.time(sunset)}</b></span>
    ${fajr&&sunset?`<span>${t('Vastenduur')}<b dir="ltr">${duration(fajr,sunset)}</b></span>`:''}
   </div>`}
   ${selected?`<button type="button" data-sf="agenda" aria-pressed="true">✓ ${t('Gepland')}</button>`:
    fastBlocked(c.date(key))?`<span class="sf-small">${t('Kies een andere dag voor vrijwillig vasten')}</span>`:
    `<button type="button" data-sf="plan" data-day="${key}">＋ ${t('Dag plannen')}</button>`}
  </div></div>`;
 }
 glass(c,preview=false){
  const {p,t}=this;
  const {fajr,sunset}=preview?{fajr:'06:56',sunset:'16:36'}:this.times(c,c.today);
  return `<div class="sf-glass" data-start="${preview?'':Date.parse(fajr)}" data-end="${preview?'':Date.parse(sunset)}">${art('glass',preview ? .78 : 0)}<div class="sf-copy">
   <div class="sf-small">${this.format(c.today,{weekday:'long',day:'numeric',month:'long'})}</div>
   <div class="sf-eyebrow" data-sf-phase>${t('Tot iftar')}</div>
   <div dir="ltr" role="timer" class="sf-clock">${preview?'02:10:00':'—'}</div>
   <div class="sf-small">${t('Fajr')} <bdi dir="ltr">${preview?fajr:p.time(fajr)}</bdi> · ${t('Maghrib')} <bdi dir="ltr">${preview?sunset:p.time(sunset)}</bdi></div>
   ${!fajr||!sunset?`<span class="sf-small">${t('Geen tijd beschikbaar')}</span>`:''}
  </div></div>`;
 }
 preview(layout){
  const {p,t}=this;
  const c={...calendarContext(p),today:'2026-12-24'};
  const demo={fajr:'2026-12-24T06:56:00+01:00',sunset:'2026-12-24T16:36:00+01:00'};
  const contents=layout==='classic'?`<div class="sf-compact"><span class="pill">${t('Witte dagen')}</span>
   <span class="btn primary">${t('Vandaag vasten registreren')}</span><b>${t('Mijn vastenplanning')}</b>${this.format(c.today)} · ${t('Dag plannen')}</div>`:
   this.oasis(c,c.today,demo,false,true)+`<div class="sf-bar"><b>${t('Mijn vastenplanning')}</b></div>`+this.tabs('agenda')+
   `<div class="sf-entry">${this.stamp(c.today)}<div class="sf-detail"><b>${this.format(c.today)}</b><small>${t('Witte dagen')} · ${t('Iftar')} 16:36</small></div>${bell} 06:11</div>
    <div class="sf-note">${t('Op een geplande vastendag verschijnt automatisch de zandloper tot iftar.')}</div>`+this.glass(c,true);
  return `<div class="sf-planner" data-sf-sample data-i18n-skip dir="${this.dir}" inert>${contents}</div>`;
 }
 get dir(){return ['ur','ar'].includes(this.p.locale)?'rtl':'ltr';}
 tabs(active){
  return `<div class="sf-tabs" role="group" aria-label="${this.t('Mijn vastenplanning')}">${[['week','Vaste weekdagen'],['white','Witte dagen'],['agenda','Vastenagenda']].map(([key,title])=>
   `<button type="button" data-sf="${key}" aria-pressed="${key===active}">${this.t(title)}</button>`).join('')}</div>`;
 }
 stamp(day){
  return `<div class="sf-stamp">${art('stamp')}<b>${this.format(day,{day:'numeric'})}</b><small>${this.format(day,{month:'short'})}</small></div>`;
 }
 checkDay(c,key){return validDay(key)&&key>=c.today&&key<=shift(c.today,365)&&!fastBlocked(c.date(key));}
 picks(c){
  // Offer the next four suggested dates, never fill gaps with invented prayer times.
  const list=[];
  for(let i=0;i<64&&list.length<4;i++){
   const k=shift(c.today,i);
   if(dayEntries(k,c).some(e=>e.fasting)&&canSuggestFast(k,c,this.p.data.personal))list.push(k);
  }
  return `<div class="sf-days">${list.map(k=>`<button type="button" class="sf-day" data-sf="choose" data-day="${k}" aria-current="${k===this.ui.key}">
    <b>${this.planned.has(k)?'<span data-mark>✓</span> ':''}${this.format(k)}</b>
    <small>${this.tag(c,k)||hijriLabel(c.date(k),this.p.locale).split(' ').slice(0,2).join(' ')}</small></button>`).join('')}</div>`;
 }
 suggestedSeries(c,dates){
  const valid=dates.filter(k=>this.checkDay(c,k));
  return valid.filter(k=>canSuggestFast(k,c,this.p.data.personal,valid));
 }
 addMany(c,dates,label){
  const eligible=this.suggestedSeries(c,dates),pending=eligible.filter(k=>!this.planned.has(k));
  if(!eligible.length)return `<small>${this.t('niet beschikbaar')}</small>`;
  return `<button type="button" class="sf-cta" data-sf="many" data-days="${pending.join(',')}" ${pending.length?'':'disabled'}>${pending.length?this.t(label)+' · '+pending.length:'✓ '+this.t('Gepland')}</button>`;
 }
 weeks(c){
  const rows=[0,3].map(idx=>Array.from({length:4},(_,j)=>shift(c.today,(idx-weekdays(c.today)+7)%7+7*j)));
  return rows.map((list,i)=>{
   const pending=list.filter(k=>this.checkDay(c,k)&&!this.planned.has(k));
   return `<div class="sf-week"><button type="button" data-sf="many" class="sf-weave" data-days="${pending.join(',')}" ${pending.length?'':'disabled'}>
    ${art(i?'thu':'mon')}<b>${this.format(list[0],{weekday:'long'})}</b><span>${pending.length?'＋ '+this.t('Dag plannen')+' · '+pending.length:list.some(k=>this.planned.has(k))?'✓ '+this.t('Gepland'):this.t('niet beschikbaar')}</span></button>
    <div class="sf-days">${list.map(day=>this.dateButton(c,day,false)).join('')}</div></div>`;
  }).join('')+`<div class="sf-bar"><b>${this.t('Vier weken')}</b>${this.addMany(c,rows.flat(),'Samen plannen')}</div>`;
 }
 dateButton(c,day,white){
  const h=c.date(day),on=this.planned.has(day),ok=this.checkDay(c,day)&&canSuggestFast(day,c,this.p.data.personal);
  return `<button type="button" data-sf="${on?'agenda':'plan'}" data-day="${day}" class="${white?'sf-orb':'sf-day'}" aria-pressed="${on}" ${ok||on?'':'disabled'}
    aria-label="${this.format(day)} · ${on?this.t('Gepland'):ok?this.t('Dag plannen'):this.t('niet beschikbaar')}">
   ${white?`<small>${h.day} · ${this.format(day,{weekday:'short'})}</small><b>${this.format(day,{day:'numeric',month:'short'})}</b>`:
    `<b>${this.format(day,{day:'numeric'})}</b><small>${this.format(day,{month:'short'})}</small>`}
   <span>${on?'✓':ok?'＋':'—'}</span></button>`;
 }
 whites(c){
  const {t}=this,months=[];
  // Advance by Hijri months, respecting 29/30 day months and exclusions.
  for(let cursor=c.today;cursor<=shift(c.today,365);){
   const h=c.date(cursor);
   if(!h)break;
   const start=shift(cursor,13-h.day),list=[start,shift(start,1),shift(start,2)];
   if(this.suggestedSeries(c,list).length)months.push(list);
   // The 13th plus 18 days is always in the following month, even after a 30-day month.
   cursor=shift(start,18);
  }
  if(!months.length)return `<p>${t('Datum onbekend')}</p>`;
  this.ui.month=clamp(this.ui.month,0,months.length-1);
  const list=months[this.ui.month];
  return `<div class="sf-bar"><button type="button" data-sf="prev" ${this.ui.month?'':'disabled'}>${t('Vorige')}</button>
   <b>${hijriLabel(c.date(list[0]),this.p.locale,false)}</b>
   <button type="button" data-sf="next" ${this.ui.month===months.length-1?'disabled':''}>${t('Volgende')}</button></div>
   <div class="sf-moons">${art('lunar')}${list.map(k=>this.dateButton(c,k,true)).join('')}</div>
   <div class="sf-bar"><small>${t('Umm al-Qura')}</small>${this.addMany(c,list,'Samen plannen')}</div>`;
 }
 get alarm(){return this.p.data.household?.preferences?.alarm||{};}
 get hasSpeaker(){return this.p.speakerIds('fast_alarm').length>0;}
 wake(c,key){
  const {p,t,alarm}=this;
  const program=alarm.fast_alarm_program;
  if(!this.hasSpeaker)return {warning:t('De toegewezen speaker is niet beschikbaar.')};
  if(program?.enabled===false||program?.days&&!program.days.includes(weekdays(key)))return {warning:t('Wekker instellen')+' · '+t('Weekdagen')};
  const {fajr}=this.times(c,key);
  const offset=alarm.fast_alarm_minutes??45;
  if(!fajr)return {label:program?.relative===false?program.time:offset+' min '+t('vóór Fajr')};
  let at=Date.parse(fajr)-offset*60000;
  if(program?.relative===false){
   // Find a local clock value using the actual Fajr offset, including DST changes.
   const wall=new Intl.DateTimeFormat('sv-SE',{timeZone:c.zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
   const wanted=key+' '+program.time;
   const candidate=Date.parse(fajr)+Date.parse(wanted.replace(' ','T')+'Z')-Date.parse(wall.format(new Date(fajr)).replace(' ','T')+'Z');
   at=[candidate-3600000,candidate,candidate+3600000].find(x=>wall.format(x)===wanted);
   if(!at||at>=Date.parse(fajr))return {warning:t('Alleen bij een bekende Fajr na de wektijd.')};
  }
  const previous=p.localDay(at)!==key;
  if(previous&&!(Date.parse(c.maghrib(p.localDay(at)))<=at))return {warning:t('Geen tijd beschikbaar')};
  if(at<+p.now())return {warning:t('Wektijd verstreken')};
  return {label:(previous?this.format(p.localDay(at))+' · ':'')+p.time(at)};
 }
 agenda(c){
  const {p,t}=this;
  const dates=[...new Set([...this.planned,...this.alarms])].sort();
  const max=Math.max(1,Math.ceil(dates.length/4));
  this.ui.page=clamp(this.ui.page,0,max-1);
  const list=dates.slice(this.ui.page*4,this.ui.page*4+4);
  const hasSpeaker=this.hasSpeaker;
  const message=!hasSpeaker&&list.length?`<div class="sf-note">${t('De toegewezen speaker is niet beschikbaar.')}</div>`:'';
  return message+list.map(k=>{
   const scheduled=this.alarms.has(k),planned=this.planned.has(k),{label,warning}=this.wake(c,k);
   const alarmLabel=scheduled?(warning?t('Wekdatum verwijderen'):label):t('Uit');
   const tag=this.tag(c,k);
   const reminder=p.data.personal.fast_reminders?.includes(k)&&canSuggestFast(k,c,p.data.personal);
   const iftar=this.times(c,k).sunset;
   return `<div class="sf-entry" data-entry="${k}">
    ${this.stamp(k)}
    <div class="sf-detail"><b>${this.format(k,{weekday:'long'})}</b>
     <small>${hijriLabel(c.date(k),p.locale)}${tag?' · '+tag:''}${iftar?' · '+t('Iftar')+' '+p.time(iftar):''}</small>
     ${reminder?`<small>${t('Herinnering in kalender')}</small>`:''}
     ${!planned?`<small>${t('Wekdatum')}</small>`:''}
     ${warning&&hasSpeaker?`<small>${warning}</small>`:''}
    </div>
    <div class="sf-actions"><button type="button" data-sf="alarm" data-day="${k}" aria-label="${t('Wekker')} · ${this.format(k)} · ${alarmLabel}" aria-pressed="${scheduled}" ${!scheduled&&(warning||!this.checkDay(c,k))?'disabled':''}>${bell} ${alarmLabel}</button>
    ${planned?`<button type="button" data-sf="remove" data-day="${k}" aria-label="${t('Dag verwijderen')} · ${this.format(k)}">×</button>`:
     this.checkDay(c,k)?`<button type="button" data-sf="plan" data-day="${k}">${t('Dag plannen')}</button>`:''}</div>
   </div>`;
  }).join('')+(max>1?`<div class="sf-bar"><button type="button" data-sf="older" ${this.ui.page?'':'disabled'}>${t('Vorige')}</button>${this.ui.page+1} / ${max}
   <button type="button" data-sf="newer" ${this.ui.page<max-1?'':'disabled'}>${t('Volgende')}</button></div>`:'')+
   (!dates.length?`<div class="sf-note">${t('Nog geen vastendagen gepland.')}</div>`:'');
 }
 body(c){
  const {p,t,ui}=this,today=c.today;
  const active=this.isFast(c),registered=!!p.data.personal.fasting?.[today];
  const checked=this.planned.has(ui.key);
  const chosen=ui.key;
  const showPick=active&&ui.tab==='agenda';
  const next=[...this.planned].find(day=>day>today);
  return (active?this.glass(c):this.oasis(c,chosen,this.times(c,chosen),checked))+
   (!active||showPick?`<div class="sf-bar"><label for="sf-date"><b>${t('Kies je vastendag')}</b></label>
    <input id="sf-date" aria-label="${t('Kies je vastendag')}" type="date" min="${today}" max="${shift(today,365)}" value="${chosen}"/>
    ${showPick?`<button type="button" data-sf="plan" data-day="${chosen}" ${checked||!this.checkDay(c,chosen)?'disabled':''}>${t(checked?'Gepland':'Dag plannen')}</button>`:''}</div>`:'')+
   (active?'':this.picks(c))+
   `<div class="sf-foot"><b>${t('Mijn vastenplanning')} · ${this.planned.size}</b>
    ${next?`<small>${t('Volgende')} · ${this.format(next)}</small>`:''}
   </div>`+this.tabs(ui.tab)+
   (ui.tab==='week'?this.weeks(c):ui.tab==='white'?this.whites(c):ui.tab==='agenda'?this.agenda(c):'')+
   `<div class="sf-bar">
    ${!p.data.household?.competition&&!fastBlocked(c.date(today))?`<button type="button" aria-pressed="${registered}" data-sf="register">${registered?'✓ '+t('Vandaag geregistreerd'):t('Vandaag vasten registreren')}</button>`:''}
    ${ui.tab==='agenda'?`<button type="button" data-sf="settings">${t('Wekker instellen')}</button>`:''}
   </div>`;
 }
 markup(){
  const c=calendarContext(this.p),id=calendarScope(this.p)+'|'+c.today;
  this.planned=new Set((this.p.data.personal.planned_fasts||[]).filter(k=>validDay(k)&&k>=c.today).sort());
  this.alarms=new Set((this.alarm.fast_alarm_dates||[]).filter(k=>validDay(k)&&k>=c.today));
  if(this.ui?.id!==id){
   let key=[...this.planned].find(k=>this.checkDay(c,k));
   if(!key)for(let i=0;i<64;i++){
    const day=shift(c.today,i);
    if(dayEntries(day,c).some(e=>e.fasting)&&canSuggestFast(day,c,this.p.data.personal)){key=day;break;}
   }
   this.ui={id,key:key||c.today,tab:'',page:0,month:0};
  }
  return `<div data-sf-live data-i18n-skip dir="${this.dir}" class="sf-planner">${this.body(c)}</div>`;
 }
 bind(root){
  if(!root)return;
  root.onclick=event=>{
   const b=event.target.closest('button[data-sf]');
   if(!b||b.disabled)return;
   event.stopPropagation();
   this.act(b);
  };
  root.onchange=event=>{
   const input=event.target;
   if(input.id!=='sf-date')return;
   event.stopPropagation();
   if(input.value&&input.reportValidity()){
    this.ui.key=input.value;
    this.refresh(root,'#sf-date');
   }
  };
  this.tick();
 }
 refresh(root,focus){
  root.innerHTML=this.body(calendarContext(this.p));
  if(focus)root.querySelector(focus)?.focus({preventScroll:true});
  this.tick();
 }
 async act(b){
  const {p,ui}=this,c=calendarContext(p),root=b.closest('[data-sf-live]');
  if(!root||p.busy||!p.enabled(15)||p.visual('fasting_layout')!=='oasis'||ui.id!==calendarScope(p)+'|'+c.today)return;
  const {sf,day}=b.dataset;
  if(day&&!validDay(day))return;
  let focus='[data-sf="'+sf+'"]'+(day?'[data-day="'+day+'"]':'');
  if(['agenda','week','white'].includes(sf)){
   ui.tab=ui.tab===sf&&!day?'':sf;
   if(day||b.closest('.sf-hero')){
    const days=[...new Set([...this.planned,...this.alarms])].sort();
    ui.page=Math.floor(days.indexOf(day||ui.key)/4);
    ui.tab='agenda';focus='.sf-tabs [data-sf="agenda"]';
   }
  }else if(sf==='choose')ui.key=day;
  else if(sf==='next'||sf==='prev')ui.month+=sf==='next'?1:-1;
  else if(sf==='older'||sf==='newer')ui.page+=sf==='newer'?1:-1;
  else if(sf==='settings')return root.closest('[data-module]')?.querySelector('.module-gear')?.click();
  else if(sf==='register')return p.change('fasting',null);
  else if(sf==='alarm'){
   const dates=new Set(this.alarms);
   if(dates.has(day))dates.delete(day);
   else if(this.checkDay(c,day)&&!this.wake(c,day).warning)dates.add(day);
   else return;
   return p.alarmChange('fast_alarm',{fast_alarm_dates:[...dates].sort()});
  }else if(sf==='many'){
   const days=this.suggestedSeries(c,b.dataset.days.split(',')).filter(k=>!this.planned.has(k));
   if(days.length)return p.change('fast_plan',{days,enabled:true});
   return;
  }else if(sf==='remove'||sf==='plan'){
   if(sf==='remove'&&this.alarms.has(day)){
    p.toast('Zet eerst de wekker voor deze dag uit.',true);return;
   }
   if(sf==='plan'&&!this.checkDay(c,day))return;
   return p.change('fast_plan',{day,enabled:sf==='plan'});
  }else return;
  this.refresh(root,focus);
 }
 tick(){
  const p=this.p,root=p.shadowRoot?.querySelector('[data-sf-live]');
  if(!root)return;
  const now=+p.now(),current=p.prayerSourceCurrent(now);
  const stamp=String(p.data.updated)+'|'+current+'|'+(this.ui.tab==='agenda'?Math.floor(now/60000):'');
  if(root.dataset.sync!==stamp){
   const initial=root.dataset.sync==null;
   root.dataset.sync=stamp;
   if(!initial&&p.shadowRoot.activeElement?.id==='sf-date'&&current){
    root.dataset.sync='pending';
   }else if(!initial){
    const c=calendarContext(p);
    if(this.ui.id!==calendarScope(p)+'|'+c.today)return;
    const active=p.shadowRoot.activeElement;
    const control=active?.dataset?.sf;
    const focus=control?[...root.querySelectorAll('button')].indexOf(active):-1;
    root.innerHTML=this.body(c);
    if(focus>=0)root.querySelectorAll('button')[focus]?.focus({preventScroll:true});
   }
  }
  const clock=root.querySelector('.sf-clock');
  if(!clock)return;
  const {start,end}=clock.closest('.sf-glass').dataset;
  const a=current?Number(start):NaN,b=current?Number(end):NaN;
  const before=now<a,after=now>=b;
  const label=this.t(after?'Iftar Mubarak':before?'Tot Fajr':'Tot iftar');
  const phase=root.querySelector('[data-sf-phase]');
  if(phase.textContent!==label)phase.textContent=label;
  const target=before?a:b;
  const text=!Number.isFinite(target)?'—':after?p.time(b):p.delta(new Date(target).toISOString());
  if(clock.textContent!==text)clock.textContent=text;
  const fraction=Number.isFinite(b-a)?clamp((now-a)/(b-a),0,1):after?1:0;
  const glass=root.querySelector('[data-art=glass]'),ratio=fraction.toFixed(3);
  if(glass.getAttribute('progress')!==ratio)glass.setAttribute('progress',ratio);
 }
}
