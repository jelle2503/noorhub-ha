// The illustrations are local. Each card/preview gets its own shadow root for the SVG IDs.
const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
const group=(x,y,k,inner)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+inner+'</g>'
const svg=(w,h,inner)=>'<svg width="100%" height="100%" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true">'+inner+'</svg>'
const halo=(x,y,r,id)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#'+id+')"/>'
const grain=(j)=>{const a=Math.sin(j*4937.41+42)*1117;return a-Math.floor(a)}
const rotate=(a,s)=>`<g transform="rotate(${a})">${s}</g>`
const path=(d,f='none',s='none',t=1,o=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${t}" opacity="${o}"/>`
const dot=(x,y,r,f,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`
const goldInk='var(--gold)',glow='var(--glow)',blue='var(--tile)',sky='var(--sky)',jade='var(--gem)',dark='var(--shade)'
function rose(x,y,r,c=blue,b=glow){
 const poly=each(16,i=>{let k=i*Math.PI/8,t=i%2?7.2:10;return (i?'L':'M')+Math.round(t*10*Math.cos(k))/10+' '+Math.round(t*10*Math.sin(k))/10})+'Z'
 return group(x,y,r/10,path(poly,c,b,.53)+each(8,i=>rotate(i*45,path('M0 0Q-4-4 0-8Q4-4 0 0Z',i%2?goldInk:c,b,.25)+dot(0,-5,.6,b)))+dot(0,0,2.4,goldInk)+dot(0,0,1.08,c))
}

const paper='var(--paper)',wall='var(--stone)',wood='var(--wood)',copper='var(--copper)',leafInk='var(--foliage)',turq='var(--turq)',night='var(--deep)',mist='var(--mist)'
const rect=(x,y,w,h,fill,r=0,op=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" opacity="${op}"/>`
const ellipse=(x,y,rx,ry,c,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}"/>`
const grad=(id,colors,type='v')=>{
 let tag=type==='r'?'radialGradient':'linearGradient'
 return `<${tag} id="${id}" ${type==='v'?'x1="0" x2="0" y1="0" y2="1"':''}>${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c[0]==='v'||c[0]==='#'?c:c[0]}" stop-opacity="${Array.isArray(c)?c[1]:1}"/>`).join('')}</${tag}>`
}
const fill=id=>'url(#'+id+')'
const transform=(x,y,sx,sy,d)=>`<g transform="translate(${x} ${y}) scale(${sx} ${sy})">${d}</g>`
const arch=(x,y,w,h,bg,line='none',weight=1)=>path(`M${x-w/2} ${y} v${-h*.56} C${x-w*.54} ${y-h*.87} ${x-w*.16} ${y-h*.86} ${x} ${y-h} C${x+w*.16} ${y-h*.86} ${x+w*.54} ${y-h*.87} ${x+w/2} ${y-h*.56} V${y} Z`,bg,line,weight)
const gem=(x,y,k,c)=>group(x,y,k,path('M0-9L3-6 7-7 6-3 9 0 6 3 7 7 3 6 0 9-3 6-7 7-6 3-9 0-6-3-7-7-3-6Z',c,glow,.55)+dot(0,0,2.4,glow))
function lace(id,f,s,a=13){
 return `<pattern id="${id}" width="${a}" height="${a}" patternUnits="userSpaceOnUse">${rect(0,0,a,a,f)}${group(a/2,a/2,a/20,path('M0-10L4-4 10 0 4 4 0 10-4 4-10 0-4-4ZM-7-7H7V7H-7ZM-10-10L-7-7M10-10L7-7M10 10L7 7M-10 10L-7 7','none',s,.78,.85)+dot(0,0,1.48,s))}</pattern>`
}

function frond(x,y,k,a,c){
 return group(x,y,k,rotate(a,path('M0 0Q-12-19 0-36Q12-14 0 0Z',c)+path('M0-1Q-2-22 0-33','none',paper,.7,.42)))
}
function bloom(x,y,k,ink){
 return group(x,y,k,each(6,i=>rotate(i*60,path('M0 0C-12-14 11-16 0 0Z',ink,paper,.4)))+dot(0,0,2.6,glow))
}
function bower(x,y,k,flip){
 let branch=path('M-3 148Q5 68 20 55Q48 37 67 0M-7 111Q24 83 32 30Q95 56 119-8M-5 75Q19 37 6-8','none',wood,4)
 branch+=each(44,j=>{
  const u=grain(j+34),v=grain(j+820),t=grain(j+156),a=u**2*149-13,b=v*(139*Math.exp(-a/45)+21)-12
  return frond(a,b,0.42+t*.59,20+grain(240+j)*172,[sky,leafInk,'var(--olive)',turq][j%4])+(j%3===1?bloom(a+7,b+16,.52+t*.29,j%2?'var(--petal)':'var(--peach)'):'')
 })
 return transform(x,y,flip?-k:k,k,branch)
}
function vessel(x,y,k){
 return group(x,y,k,ellipse(0,1,25,4,night,.37)+path('M-18-43H18L13-34C32-19 15-6 11 0H-11Q-29-21-13-34Z',wood,copper,.8)+
 path('M-14-36Q-10-21-13-4Q-4 2 2-1Q14-22 8-36Z',copper,'none',1,.75)+
 rect(-19,-44,38,7,goldInk,2)+rect(-15,-35,30,3,sky)+path('M-19-24Q0-17 19-24L17-15Q0-9-17-15Z',turq,glow,.8)+each(5,i=>gem(-14+7*i,-16-i%2*1.1,.29,sky))+
 ellipse(0,-43,17,2,wood)+path('M-14-40H8','none',paper,1.2,.65))
}
function pot(x,y,k){
 return group(x,y,k,each(12,i=>frond(0,-41,.9+.9*grain(30+i),-68+12*i,[leafInk,turq,'var(--olive)',sky][i%4]))+vessel(0,0,1))
}
function minaret(x,y,k){
 return group(x,y,k,path('M-7 0V-57L-10-62H-6V-81L0-108L6-81V-62H10L7-57V0Z',wall,glow,.7)+
 path('M-1 0V-58H7V0ZM-1-63V-81H6V-63Z',copper,'none',0,.6)+path('M-6-81L0-108L6-81ZM-10-65H10V-60H-10Z',turq)+
 path('M-9-60H9M0-116V-107M-5-81H6','none',goldInk,1.6)+dot(0,-112,2,goldInk)+each(3,j=>rect(-4+3.4*j,-75,2,8,sky,1)))
}
function dome(x,y,k){
 return group(x,y,k,path('M-41 0V-17H-34C-52-43-13-50 0-70C13-50 52-43 34-17H41V0Z',turq,glow,1)+
 each(9,j=>path('M0-69Q'+(-60+j*15)+' -36 '+(-32+j*8)+' -17','none',glow,1,.48))+
 rect(-41,-18,82,2,goldInk)+each(9,j=>arch(-33+j*8.2,0,5,12,sky))+path('M0-82V-66','none',goldInk,1.6)+dot(0,-75,3,glow))
}
function fountain(x,y,k){
 return group(x,y,k,ellipse(0,3,87,9,night,.34)+path('M-77-9L-53-16H53L77-9V-2L48 7H-48L-77-2Z',turq,paper,1.4)+
 path('M-76-9L-48-2H48L76-9L52-17H-51Z',wall,paper,1)+path('M-64-10L-44-5H44L64-10L46-14H-46Z',turq)+
 each(10,j=>path('M'+(-37+grain(j)*74)+' '+(-12+grain(j+15)*7)+'h'+(3+grain(30+j)*15),'none',glow,.8,.82))+
 each(9,j=>gem(j*10-40,2,.34,sky))+
 path('M-12-9L-6-22Q-27-23-32-36H32Q27-23 6-22L12-9Z',wall,glow,1.3)+ellipse(0,-36,32,4,paper)+ellipse(0,-36,28,2,turq)+
 path('M-6-10V-23Q-22-25-24-34H-12Q-10-28 1-24L3-10Z',copper,'none',0,.76)+
 `<g class="water">${each(7,j=>path(`M0-36Q${(j-3)*3}-${71+9*grain(j)} ${(j-3)*6}-36`,'none',paper,1.14,.86)+dot((j-3)*4,-54+4*grain(j),1.25,paper))}${each(12,j=>path(`M${-28+j*5.1} -35q${(j-5)*1.3} 7 ${(j-5)*1.6} 25`,'none',paper,.9,.57))}</g>`)
}
function destination(j,u,floor,apex,step){
 const H=floor-apex,isOn=step===j,isDone=j<step
 const w=u*.84,mid=w*.86,c=isOn?glow:isDone?jade:paper
 const gate=arch(0,H,w,H-3,wall,goldInk,1.35)+arch(0,H,mid+4,H-9,sky,c,2)+arch(0,H,mid-3,H-13,fill('c-mosaic'),goldInk,1.2)+
 arch(0,H,mid-12,H-19,isOn?fill('c-chamber'):fill('c-door'),c,1.3)
 const pillar=group(w*.49,0,1,rect(-5,H*.46,9,H*.54,fill('c-column'))+rect(-8,H*.46-3,15,7,wall)+rect(-8,H-9,15,9,wall)+rect(-7,H-7,14,2,goldInk)+rect(-8,H*.46,15,2,copper))
 const entrance=isOn?
   arch(0,H,(mid-12)*.63,(H-19)*.76,fill('c-open'),glow,1.2)+
   arch(0,H,(mid-12)*.43,(H-19)*.61,fill('c-sun'),c,1)+
   each(4,l=>rect(-mid*(.44-l*.024)+6,H-3-l*3,mid*(.88-2*l*.024)-12,1.5,glow))+
   halo(0,H*.72,w*.52,'c-light'):
   path(`M0 19V${H}M${-mid*.5+7} ${H*.8}H${mid*.5-7}`,'none',goldInk,1,.76)+
   each(2,a=>{
    const ww=(mid-12)*.41,cx=(a?1:-1)*(mid-12)*.235
    return group(cx,H*.78,1,rect(-ww/2,-H*.17,ww,H*.36,sky,1,.92)+
     path(`M${-ww*.45} ${-H*.153} h${ww*.9} v${H*.32} h${-ww*.9}Z`,'none',copper,.86)+
     each(5,x=>path(`M${(x-2)*ww*.17} ${-H*.15} v${H*.31}`,'none',paper,.46,.25))+
     rose(0,H*.07,Math.min(ww*.4,H*.09),turq,goldInk)+
     dot(0,-H*.05,Math.min(ww*.2,4.6),copper)+ellipse(0,-H*.03,Math.min(ww*.2,3.8),4.3,sky)+ellipse(0,-H*.03,Math.min(ww*.14,2.8),3.7,goldInk)+dot(0,-H*.03,1.35,sky))
   })+
   arch(0,H*.4,mid*.33,H*.17,fill('c-filigree'),goldInk,1)
 return group(0,apex,1,gate+entrance+pillar+transform(0,0,-1,1,pillar)+gem(0,5,1.05,isOn?goldInk:turq))
}
function court(step,w=660,h=240){
 const u=w*.225,k=clamp(w/643,.51,1.24),base=h*.735,eave=h*.215
 const start=w*.1625,litX=start+step*u
 const day=step===2?0:1
 let out=`<defs>
 ${grad('c-sky',day?['var(--haze)',mist,'var(--peach)']:[dark,sky,'var(--haze)'])}
 ${grad('c-stone',[paper,wall,'var(--terracotta)'])}${grad('c-column',[copper,paper,wall,copper],'h')}
 ${grad('c-open',[sky,wood,'var(--peach)'])}${grad('c-sun',[glow,paper,'var(--peach)'])}
 ${grad('c-chamber',[wood,copper,glow])}${grad('c-door',[dark,wood,sky])}
 ${grad('c-light',[[glow,.95],[glow,.3],[glow,0]],'r')}
 ${grad('c-rays',[[glow,.08],[glow,.65],[paper,.18]])}
 ${grad('c-floor',[wall,paper,'var(--terracotta)'])}${grad('c-walk',[[glow,.28],[glow,.94]])}
 ${lace('c-mosaic',turq,paper,10)}${lace('c-filigree',sky,goldInk,9)}
 </defs>`+rect(0,0,w,h,fill('c-sky'))
 out+=halo(w*.38,0,w*.4,'c-light')+each(24,j=>day?ellipse(grain(j)*w,grain(64+j)*59,7+grain(j+34)*56,1+grain(j+78)*2.1,glow,.22):dot(w*grain(j),grain(j+8)*65,1,glow,.84))
 out+=minaret(w*.247,eave+3,k*.43)+minaret(w*.758,eave+6,k*.5)+dome(w*.5,eave+3,k*.66)+dome(w*.36,eave+9,k*.32)+dome(w*.64,eave+9,k*.33)
 out+=rect(0,eave,w,base-eave,fill('c-stone'))+rect(0,base-34,w,34,fill('c-mosaic'))
 const teeth=Math.ceil(w/10)
 out+=each(teeth,j=>path('M'+j*10+' '+(eave+2)+'v-5l4-5 4 5v5Z',wall,paper,.6))+
 rect(0,eave,w,5,copper)+rect(0,eave+5,w,13,fill('c-mosaic'))+rect(0,eave+17,w,3,goldInk)
 out+=rect(0,base,w,h-base,fill('c-floor'))+each(19,j=>path(`M${w*.5+(j-9)*w*.04} ${base}L${w*.50+(j-9)*w*.145} ${h}`,'none',wood,1,.28))+
 each(5,j=>path(`M0 ${base+(h-base)*((j+1)/5)**1.68}H${w}`,'none',wood,.9,.38))+
 path(`M${litX-u*.28} ${base}H${litX+u*.28}L${w*.59} ${h}H${w*.41}Z`,fill('c-walk'))+
 rect(0,base-3,w,4,copper)+rect(0,base,w,1.4,paper)
 out+=each(4,j=>group(start+u*j,0,1,destination(j,u,base,eave+12-(j===0||j===3?0:11),step)))
 // The active arch casts light onto its path, including in the mirrored layout.
 const offset=w*.5-litX
 out+=group(litX,eave+44,1,`<g class="hf-rays" fill="url(#c-rays)">
  <path d="M-16 0L-5 0L${offset+9} ${h-eave}L${offset-54} ${h-eave}Z"/>
  <path d="M3 0L10 0L${offset+57} ${h-eave}L${offset+29} ${h-eave}Z" opacity=".74"/>
 </g>`)
 out+=each(5,j=>{let x=w*.05+j*u;return group(x,eave,1,rose(0,31,Math.min(10,w*.022),blue)+path('M0 45V62','none',wood,1.2)+path('M0 55L-5 60V72L0 77 5 72V60Z',glow,wood,1)+dot(0,66,2,paper))})
 out+=each(2,i=>transform(i?w:0,0,i?-1:1,1,rect(0,eave,w*.034,base-eave,fill('c-filigree'))+rect(w*.023,eave,w*.015,base-eave,fill('c-column'))+
 pot(w*.045,base+19,.82*k)+pot(w*.226,base+7,.48*k)))
 out+=bower(0,0,k*.97,false)+bower(w,0,k*1.12,true)
 out+=fountain(w*.5,h-10,.81*k)
 return svg(w,h,out)
}

function pendant(x,y,k){
 return group(x,y,k,ellipse(3,21,27,5,dark,.24)+path('M-9-16Q-12 5-23 23Q-6 33 23 23Q8-2 8-16Z',copper,goldInk,.8)+
 each(12,j=>path(`M${(j-5.5)*1.3}-14Q${(j-5)*2} 15 ${(j-5.5)*3.76} ${27-Math.abs(j-5)}`,'none',j%3===0?glow:goldInk,1.2))+
 path('M-10-19Q-20-32 0-38Q20-32 10-19Z',wood,goldInk,1.6)+rect(-10,-19,20,6,goldInk,1.4)+rect(-10,-17,20,1,glow)+gem(0,-30,.94,blue))
}
const beadLoc=(w,h,j,n)=>{let t=n===1?.5:j/(n-1);return [w*(.108+.784*t),h*(.27+.395*Math.sin(Math.PI*t))]}
function stringArt(n,w=660,h=160){
 const k=clamp(w/645,.62,1.15)
 const color=night
 let out=`<defs>${grad('s-weave',[sky,'var(--haze)',sky],'h')}${lace('s-print',color,'var(--haze)',22)}</defs>`+
 rect(0,0,w,h,fill('s-weave'))+rect(0,0,w,h,fill('s-print'),0,.39)+
 each(2,i=>transform(i?w:0,0,i?-1:1,1,rect(5,0,1.5,h,goldInk)+rect(18,0,1,h,goldInk)+each(13,j=>gem(12,5+j*15,.61,sky))))

 const steps=clamp(n*12,32,90)
 const cord=each(steps+1,j=>{let [x,y]=beadLoc(w,h,j,steps+1);return (j?'L':'M')+x+' '+y})
 out+=path(cord,'none',dark,5)+path(cord,'none',goldInk,3)+path(cord,'none',glow,.92)
 out+=each(n-1,j=>{let [x,y]=beadLoc(w,h,j+.5,n);return group(x,y,k,rotate(20-40*j/(n-1),rect(-4,-7,8,14,goldInk,2)+rect(-1.5,-8,3,16,glow,1)))})
 out+=each(2,j=>{let [x,y]=beadLoc(w,h,j?n-1:0,n);return path(`M${x} ${y} Q${j?x+36:x-36} ${h*.04} ${j?x-20:x+20} -6`,'none',goldInk,3)})
 out+=path(`M${w*.5} ${h*.63}v${h*.25}`,'none',goldInk,3)+pendant(w*.5,h-25*k,k*.71)
 return svg(w,h,out)
}

const style = `
.hf {
  --gold:var(--nh-art-accent);
  --glow:var(--nh-page-glow,color-mix(in srgb,var(--gold) 38%,#fff5dc));
  --paper:var(--nh-page-glow,color-mix(in srgb,var(--glow) 45%,#fffaf1));
  --sky:var(--nh-art-bg);
  --haze:var(--nh-art-ridge);
  --mist:color-mix(in srgb,var(--haze) 48%,var(--glow));
  --stone:var(--nh-page-haze,color-mix(in srgb,var(--gold) 24%,#ecc899));
  --terracotta:var(--nh-page-haze,color-mix(in srgb,var(--gold) 29%,#ac5b37));
  --wood:var(--nh-page-dusk,color-mix(in srgb,#633221 73%,var(--sky)));
  --copper:var(--nh-page-accent,color-mix(in srgb,var(--gold) 37%,#a66334));
  --peach:var(--nh-page-gold,color-mix(in srgb,var(--gold) 38%,#ff9752));
  --petal:var(--nh-page-accent,color-mix(in srgb,var(--gold) 14%,#ca3852));
  --turq:var(--nh-page-ridge,color-mix(in srgb,var(--haze) 71%,#008a8b));
  --foliage:var(--nh-page-dusk,color-mix(in srgb,var(--haze) 55%,#3d7138));
  --olive:var(--nh-page-haze,color-mix(in srgb,var(--haze) 30%,#b4b363));
  --deep:var(--nh-page-shade,color-mix(in srgb,var(--sky) 70%,#060b1e));
  --shade:var(--nh-page-shadow,color-mix(in srgb,var(--sky) 40%,#030d17));
  --gem:var(--nh-page-gold,color-mix(in srgb,var(--haze) 40%,#84ebde));
  --tile:var(--nh-page-tone,color-mix(in srgb,var(--sky) 44%,#295089));
  --mark:var(--nh-card-accent-ink);
  color:var(--nh-card-text);container-type:inline-size;overflow-wrap:anywhere;line-height:1.45
}
.hf *{box-sizing:border-box}
.hf [hidden],.hf #path,.hf :is(.practice-row,#verses):not(:has(> :not([hidden]))){display:none!important}
.hf button{cursor:pointer;min-height:44px;max-width:100%;overflow-wrap:anywhere;font-family:inherit;font-weight:600;font-size:14px;line-height:1.3}
.hf button:disabled{opacity:.55}
.hf .hf-tools,.hf .hf-tail{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between;margin-block:8px 12px}
.hf #passage{font-size:17px;margin:0;color:var(--nh-card-text)}
.hf .hf-tools button,.hf .hf-pair button,.hf .hf-tail button{
  font-family:inherit;font-size:14px;line-height:1.25;color:var(--nh-card-text);
  background:var(--nh-card-soft);border-radius:11px;border:1px solid var(--nh-card-line);padding:8px 11px
}
.hf :is(.hf-tools,.hf-pair,.hf-tail) button:hover{border-color:var(--mark)}
.hf button.hf-main,.hf .hf-tools [aria-expanded=true]{background:var(--nh-action);color:var(--nh-on-action);border-color:transparent}
.hf #practiceForm{background:var(--nh-card-soft);padding:14px;border:1px solid var(--nh-card-line);border-radius:14px}
.hf #practiceForm .hf-help{grid-column:1/-1;font-size:14px}
.hf #practiceForm select{overflow:hidden;text-overflow:ellipsis}
.hf #practiceForm :is(input,select){background-color:var(--nh-card);color:var(--nh-card-text)}
.hf #prompt{font-size:14px;color:var(--nh-card-muted);margin-block:10px;text-align:center}
.hf .hf-gates{background:var(--nh-card-soft);border-radius:15px;overflow:hidden}
.hf-rays{opacity:0;transform-origin:0 0;animation:var(--nh-card-animation,hf-shaft calc(5.5s * var(--nh-fx-pace)) ease-in-out infinite alternate var(--nh-fx-state,running))}
@keyframes hf-shaft{from{opacity:.2;transform:skewX(-4deg)}to{opacity:var(--nh-fx-peak);transform:skewX(5deg)}}
.hf .hf-picture{position:relative;height:clamp(135px,36cqw,253px);background:var(--sky)}
/* Tone the masonry with the sky, keeping the numbered controls independent. */
.hf .hf-picture>svg{
  --paper:color-mix(in srgb,var(--nh-page-bg,#fffaf1) 55%,var(--glow));
  --stone:color-mix(in srgb,var(--gold) 24%,var(--nh-page-shade,#ecc899))
}
.hf .hf-picture>svg,.hf .hf-cord>svg{display:block;width:100%;height:100%;pointer-events:none}
.hf .hf-picture button,.hf .hf-cord button{
  display:grid;place-items:center;position:absolute;transform:translate(-50%,-50%);border:0;
  top:50%;width:21%;height:62%;padding:0;background:transparent;color:var(--paper)
}
.hf .hf-picture button>span,.hf .hf-cord button>span{
  display:grid;place-items:center;line-height:1;font-size:clamp(13px,3cqw,17px);font-weight:650;
  height:clamp(25px,6.6cqw,36px);aspect-ratio:1;border-radius:50%;
  background:var(--shade);color:var(--glow);border:1px solid var(--glow);box-shadow:0 2px 6px var(--shade)
}
.hf .hf-picture button[aria-current] span,.hf .hf-cord button.hf-selected span{
  background:var(--glow);color:var(--shade);box-shadow:0 0 0 2px var(--copper),0 3px 12px var(--shade);
  border:1px solid var(--paper)
}
.hf :is(.hf-picture,.hf-cord) button:is(:hover,:focus-visible) span{outline:2px solid var(--paper);outline-offset:3px}
.hf .hf-labels{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.hf .hf-labels button{background:transparent;color:var(--nh-card-muted);border:0;border-radius:0;font:inherit;font-size:14px;padding:6px 3px;hyphens:auto}
.hf .hf-labels button[aria-current]{background:color-mix(in srgb,var(--nh-accent) 10%,transparent);font-weight:700}
.hf .hf-labels button:focus-visible{outline-offset:-3px}
.hf .hf-cord{position:relative;background:var(--sky);height:clamp(100px,24cqw,170px);overflow:hidden;border-radius:14px}
.hf .hf-cord button{width:min(50px,var(--width));height:52px}
.hf .hf-cord button span{position:relative;font-size:clamp(12px,3cqw,16px);height:clamp(28px,7cqw,43px);
  background:radial-gradient(circle at 28% 22%,var(--haze),var(--sky) 49%,var(--shade));color:var(--nh-art-day-ink,var(--paper));
  border-color:var(--gold);box-shadow:inset 0 -4px 5px var(--shade),0 4px 7px #0005}
.hf .hf-cord button.hf-selected span{background:radial-gradient(circle at 25% 22%,var(--paper),var(--glow) 52%,var(--gold))}
.hf .hf-cord button.hf-complete span::after{content:"✓";position:absolute;inset:-9px auto auto -5px;
  color:var(--glow);background:var(--shade);border-radius:50%;width:16px;line-height:16px;font-size:12px}

.hf .hf-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch;margin-block:10px;gap:9px}
.hf .hf-pair>div{display:grid;align-content:center;justify-items:center;gap:8px;padding:15px 10px;
  border:1px solid var(--nh-card-line);border-radius:13px;text-align:center;min-width:0}
.hf .hf-pair>div+div{background:var(--nh-card-soft)}
.hf .hf-pair p,.hf .hf-reading p{margin:0;max-width:100%;min-width:0}
.hf .hf-pair b,.hf .hf-reading b{color:var(--mark);font-size:14px}
.hf :is(.hf-pair,.hf-reading) p[lang=ar]{font:normal clamp(23px,5cqw,33px)/1.85 var(--nh-arabic-font);letter-spacing:normal}
.hf .hf-pair small{color:var(--nh-card-muted);font-size:13px}
.hf .hf-jump{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin:10px 0;font-size:14px;font-weight:600}
.hf .hf-jump select{font:inherit;min-height:44px;background:var(--nh-card);color:var(--nh-card-text);border:1px solid var(--nh-card-line);border-radius:11px;padding:6px 9px;max-width:100%}
.hf .hf-credit{font-size:12px;color:var(--nh-card-muted)}
.hf .hf-tail output{font-size:14px;color:var(--nh-card-muted)}
.hf .hf-labels button:hover{color:var(--nh-card-text);text-decoration:underline}
.hf .hf-labels button[aria-current]{color:var(--nh-card-text);box-shadow:inset 0 -3px var(--mark)}
.hf #hfChallenge{margin-top:12px}
.hf #hfChallenge .hf-jump select{font-size:16px}
.hf .hf-tail button{flex:1}
.hf .hf-reading{text-align:center;padding:12px 0}
.hf .hf-reading small{display:block;margin-top:8px;color:var(--nh-card-muted)}
.hf .hf-compact .hf-picture{height:clamp(114px,29cqw,189px)}
.hf .hf-standard{font-size:14px;display:grid;gap:12px;background:var(--nh-card-soft);padding:15px;border-radius:15px}
.hf .hf-standard strong{font-size:22px;font-weight:500}
.hf .hf-standard .hf-labels>span{border-top:3px solid var(--nh-card-line);padding-top:8px;font-size:13px}
.hf .hf-standard .hf-labels>span:first-child{color:var(--mark);border-color:currentColor}
.hf .hf-standard .hf-reading{text-align:start}
.hf .hf-standard .hf-reading p[lang=ar]{text-align:end}
.hf .hf-standard .hf-labels{gap:6px}
@container(max-width:470px){
 .hf .hf-labels button{font-size:12px}
 .hf .hf-pair{grid-template-columns:minmax(0,1fr)}
 .hf .hf-pair>div{padding-block:10px}
 .hf .hf-tools button,.hf .hf-tail button{font-size:13px}
 .hf #passage{font-size:15px}
}
@container(max-width:315px){
 .hf .hf-labels{grid-template-columns:repeat(2,minmax(0,1fr))}
 .hf .hf-labels button::before{content:attr(data-number) " · "}
 .hf .hf-tools button{flex:auto}
 .hf .hf-tail output{width:100%;text-align:center}
 .hf #practiceForm label:not(:has(select)),.hf #repetition div{grid-column:1/-1}
 .hf #repetition div{grid-template-columns:1fr}
}
`;

function element(tag, text, cls) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

function button(name, handler) {
  const node = element('button', name);
  node.type = 'button';
  if (handler) node.onclick = handler;
  return node;
}

// Keep focus on the same gate when the courtyard changes.
function gates(labels, activate) {
  const wrap = element('div', undefined, 'hf-gates');
  wrap.innerHTML = '<div class="hf-picture"><div hidden></div></div><div class="hf-labels"></div>';
  const picture = wrap.firstChild, row = wrap.lastChild;
  const rtl = /[\u0600-\u06ff]/u.test(labels[0]);
  const items = labels.map((text, i) => {
    const handler = activate && (() => activate(i));
    const gate = button('', handler), label = button(text, handler);
    gate.style.left = (16.25 + 22.5 * (rtl ? 3-i : i))+'%';
    gate.setAttribute('aria-label', text);
    gate.dataset.gate = i;
    gate.append(element('span'));
    label.dataset.number = i+1;
    picture.append(gate);
    row.append(label);
    return [gate, label];
  });
  function select(index) {
    if (wrap.dataset.step === String(index)) return;
    wrap.dataset.step = index;
    picture.firstChild.outerHTML = court(rtl ? 3-index : index);
    items.forEach(([gate,label],i) => {
      gate.firstChild.textContent = i < index ? '✓' : i+1;
      for (const node of [gate,label]) {
        if (i===index) node.setAttribute('aria-current','step');
        else node.removeAttribute('aria-current');
      }
    });
  }
  return {wrap,select};
}

// The bead positions use the same path as the illustrated cord. Show a
// sliding window for long surahs and keep actual verse numbers on each bead.
function strand(container, from, count, current, learned, choose, t) {
  const focus = container.querySelector(':focus')?.dataset.bead;
  container.innerHTML = stringArt(count);
  container.style.setProperty('--width', (78.4/(count-1))+'%');
  for (let j=0; j<count; j++) {
    const number = from+j;
    const bead = button('', choose && (() => choose(number)));
    const [x,y] = beadLoc(100,100,j,count);
    bead.dataset.bead = number;
    bead.style.left = x+'%';
    bead.style.top = y+'%';
    bead.classList.toggle('hf-selected',number===current || number===current+1);
    bead.classList.toggle('hf-complete',learned.has(number));
    bead.setAttribute('aria-label', t('Verzenketting')+' · '+number);
    if (number===current) bead.setAttribute('aria-current','true');
    bead.append(element('span',number));
    container.append(bead);
  }
  if (focus) container.querySelector('[data-bead="'+focus+'"]')?.focus({preventScroll:true});
}

function verseText(part, reading) {
  const arabic = element('p',reading.arabic);
  arabic.dir = 'rtl';
  arabic.lang = 'ar';
  part.append(arabic);
  if (reading.roman) {
    const line = element('small',reading.roman);
    line.dir = 'ltr';
    line.lang = 'ar-Latn';
    part.append(line);
  }
  if (reading.text) {
    const line = element('p',reading.text);
    line.lang = reading.language;
    line.dir = 'auto';
    part.append(line);
  }
}

export class HifzMadrassa {
  // Isolated read-only sample: no profile, recitation player, listeners or saves.
  static preview(host, value, reading, t) {
    const root = host.attachShadow({mode:'open'});
    const frame = element('div',undefined,'hf');
    root.append(element('style',style),frame);
    const labels = ['Luisteren','Meelezen','Uit het hoofd','Controleren'].map(t);
    frame.dataset.hifzSample = value;
    if (value === 'classic') {
      const text = element('div',undefined,'hf-reading');
      verseText(text,reading);
      text.append(element('small',reading.credit));
      const sample = element('div',undefined,'hf-standard');
      const path = element('div',undefined,'hf-labels');
      labels.forEach((s,i) => path.append(element('span',(i+1)+' · '+s)));
      sample.append(element('strong',t('Vandaag oefenen')),element('bdi',reading.reference),
        path,element('span',t('Luister naar de gekozen verzen.')),text);
      frame.append(sample);
      return;
    }
    const route = gates(labels);
    route.wrap.classList.add('hf-compact');
    route.select(1);
    const cord = element('div',undefined,'hf-cord');
    strand(cord,1,5,1,new Set(),null,t);
    const pair = element('div',undefined,'hf-pair');
    const question = element('div');
    question.append(element('bdi','1:2'),element('strong',t('Welke ayah volgt?')),button(t('Eerste woord')));
    const first = element('div');
    first.append(element('bdi',reading.reference));
    verseText(first,reading);
    pair.append(first,question);
    const bar = element('div',undefined,'hf-tools');
    bar.append(element('bdi',reading.reference+'–7'),button(t('Passage')+' ▾'));
    const pairLabel = element('div',t('Verzenketting'),'hf-jump');
    pairLabel.append(element('bdi','1 → 2'));
    frame.append(bar,route.wrap,pairLabel,cord,pair,element('small',reading.credit));
  }

  constructor(practice,host,labels) {
    this.practice = practice;
    const {ui,t} = practice;
    this.host = host;
    host.classList.add('hf');
    host.prepend(element('style', style));
    this.route = gates(labels.map(t), index => {
      if (index !== this.index || this.inChain) practice.moveStep(index-this.index);
      else if (!index) this.editPassage();
    });
    const panel = element('div',undefined,'hf-tools');
    this.toggle = button(t('Passage')+' ▾', () => this.editPassage(!this.expanded));
    this.toggle.setAttribute('aria-controls','practiceForm hfSaved');
    this.chain = button(t('Verzenketting'), () => {
      const r = practice.range;
      if (r.start === r.end) {
        this.editPassage();
        ui.lastVerse.focus({preventScroll:true});
        return;
      }
      if (!this.inChain) practice.moveStep(1-this.index,true);
      else {
        this.setChain(false);
        practice.show();
        this.chain.focus({preventScroll:true});
      }
    });
    this.chain.setAttribute('aria-controls','hfChallenge');
    ui.path.before(panel,ui.practiceForm,this.route.wrap);
    panel.append(ui.passage,this.toggle,this.chain);
    this.help = element('p', t('Kies minstens twee verzen voor de verzenketting.'),'hf-help');
    ui.practiceForm.append(this.help);
    ui.practiceForm.addEventListener('invalid', () => this.editPassage(true,false),true);
    ui.practiceForm.addEventListener('keydown', event => {
      if (event.key==='Escape') {
        event.stopPropagation();
        this.editPassage(false);
        this.toggle.focus({preventScroll:true});
      }
    });
    this.challenge = element('div');
    this.challenge.id = 'hfChallenge';
    this.challenge.dataset.i18nSkip = '';
    this.challenge.innerHTML = `<div class="hf-cord" dir="ltr"></div>
      <div class="hf-pair" aria-live="polite"></div><div class="hf-tail"></div>
      <small class="hf-credit"></small>`;
    this.cord = this.challenge.firstChild;
    this.pair = this.challenge.querySelector('.hf-pair');
    this.tail = this.challenge.querySelector('.hf-tail');
    ui.reader.before(this.challenge);
    const transport = ui.resume.parentElement;
    this.saved = element('div');
    this.saved.id = 'hfSaved';
    ui.practiceForm.after(this.saved);
    // Keep the passage picker and player compact. Resume and reviews still
    // use exactly the same profile controls and semantics as the classic card.
    this.saved.append(transport,ui.clearPosition);
    this.footer = practice.card.shadowRoot.querySelector('footer');
    const picker = element('label',t('Verzenketting'),'hf-jump');
    this.jump = element('select');
    this.jump.dir = 'ltr';
    this.jump.onchange = () => this.choose(Number(this.jump.value));
    picker.append(this.jump);
    this.challenge.prepend(picker);
    this.reset();
  }

  reset(keepEditor=false) {
    this.learned = new Set();
    if (!keepEditor) this.expanded = false;
    this.setChain(false);
  }

  setChain(active) {
    this.inChain = active;
    if (active && this.learned.size === this.practice.range.end - this.practice.range.start) {
      this.learned.clear();
    }
    this.sequence = (this.sequence || 0)+1;
    if (active) this.expanded = false;
  }

  editPassage(open=true,focus=true) {
    const {ui} = this.practice;
    this.expanded = open;
    this.saved.hidden = !open && this.index>=0;
    ui.practiceForm.hidden = !open;
    this.toggle.setAttribute('aria-expanded',String(open));
    if (open && focus) ui.chapter.focus({preventScroll:true});
  }

  show(index) {
    this.index = index;
    const {ui,range:r,t} = this.practice;
    this.route.wrap.hidden = index<0;
    this.toggle.hidden = index<0;
    this.chain.hidden = index<0 || index>1;
    this.help.hidden = r.start!==r.end;
    this.chain.textContent = t(this.inChain?'Sluiten':'Verzenketting');
    this.chain.setAttribute('aria-expanded',String(this.inChain));
    this.route.wrap.classList.toggle('hf-compact',this.inChain);
    if (index>=0) this.route.select(index);
    this.editPassage(index===0 && this.expanded,false);
    this.challenge.hidden = !this.inChain;
    this.footer.hidden = this.inChain;
    if (!this.inChain) this.pair.replaceChildren();
    ui.prompt.hidden = this.inChain;
    if (this.inChain) {
      ui.playback.hidden = ui.reader.hidden = ui.verses.hidden = true;
      this.drawPair();
    }
  }

  // A pair always points at its first verse, never outside the selected
  // passage. Correctness is self-assessed and never grants a session score.
  choose(number) {
    const {range:r} = this.practice;
    const target = clamp(number,r.start,r.end-1);
    if (target === r.cursor) this.drawPair();
    else this.practice.moveVerse(target-r.cursor);
  }

  drawPair() {
    const {range:r,t} = this.practice, {start,end,cursor} = r;
    // The full list remains reachable in one gesture even on a narrow phone.
    if (this.jump.dataset.range !== start+'-'+end) {
      this.jump.dataset.range = start+'-'+end;
      this.jump.replaceChildren(...Array.from({length:end-start},(_,i) =>
        new Option((start+i)+' → '+(start+i+1),start+i)));
    }
    this.jump.value = cursor;
    const count = Math.min(end-start+1,clamp(Math.floor(this.host.clientWidth/52),3,7));
    const from = clamp(cursor-Math.floor((count-2)/2),start,end-count+1);
    strand(this.cord,from,count,cursor,this.learned,n=>this.choose(n),t);
    this.showPair('hidden');
  }

  async showPair(mode) {
    const {range:r,t,card,counts} = this.practice;
    const {chapter,cursor,end,start} = r;
    const seq = ++this.sequence;
    const focusInside = this.tail.matches(':focus-within') || this.pair.matches(':focus-within');
    const first = element('div'), second = element('div');
    first.append(element('bdi',chapter+':'+cursor));
    second.append(element('bdi',chapter+':'+(cursor+1)));
    this.pair.replaceChildren(first,second);
    const count = element('output',t('Verzenketting')+' · ');
    const score = element('bdi',this.learned.size+' / '+(end-start));
    score.dir = 'ltr';
    count.append(score);
    this.tail.replaceChildren(count);
    const credit = this.challenge.querySelector('.hf-credit');
    credit.textContent = '';
    const index = counts.slice(0,chapter-1).reduce((a,b)=>a+b,0)+cursor-1;
    const read = i => card.constructor.journeyReading(i,card.language,card.phonetic)
      .catch(() => card.constructor.journeyReading(i,card.language,false));
    try {
      const [a,b] = await Promise.all([read(index),mode==='hidden'?null:read(index+1)]);
      if (seq!==this.sequence || !card.isConnected) return;
      verseText(first,a);
      credit.textContent = a.credit;
      if (a.roman || b?.roman) {
        const source = element('a','Quran JSON');
        source.href = 'https://quran-json.risanb.com/#transliteration';
        source.target = '_blank';
        source.rel = 'noopener noreferrer';
        const licence = source.cloneNode(false);
        licence.href = 'https://creativecommons.org/licenses/by-sa/4.0/';
        licence.textContent = 'CC BY-SA 4.0';
        credit.append(' · ',source,' · ',licence);
      }
      if (mode==='show') {
        verseText(second,b);
        const retry = button(t('Nog oefenen'),()=>this.showPair('hidden'));
        const ok = button(t('Gelukt'),()=>{
          this.learned.add(cursor);
          if (this.learned.size===end-start) {
            this.setChain(false);
            this.practice.show();
            this.practice.ui.result.textContent = t('Alle overgangen geoefend');
            this.practice.ui.nextStep.focus({preventScroll:true});
            return;
          }
          let next = cursor;
          do { next = next>=end-1 ? start : next+1; } while (this.learned.has(next));
          this.choose(next);
        });
        ok.className = 'hf-main';
        this.tail.append(retry,ok);
        if (focusInside) retry.focus({preventScroll:true});
      } else {
        second.append(element('strong',t('Welke ayah volgt?')));
        if (b) verseText(second,{arabic:b.arabic.trim().split(/\s+/u)[0]+' …'});
        const hint = button(t(b?'Hint verbergen':'Eerste woord'),()=>this.showPair(b?'hidden':'hint'));
        const check = button(t('Controleer vers'),()=>this.showPair('show'));
        check.className = 'hf-main';
        second.append(hint,check);
        if (focusInside) hint.focus({preventScroll:true});
      }
    } catch {
      if (seq===this.sequence) second.append(element('span',t('Vertaling niet beschikbaar')));
    }
  }
}
