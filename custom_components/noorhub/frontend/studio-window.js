// Artwork for Quran Studio. All colours follow the active NoorHub palette.
// Coordinates are measured inside the player, independently of the module header.
const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const group=(x,y,k,inner)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+inner+'</g>'
const svg=(w,h,inner)=>'<svg width="100%" height="100%" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true">'+inner+'</svg>'
const star=(x,y,r)=>group(x,y,r,'<path d="M0-1Q.05-.08 1 0Q.06.04 0 1Q-.06.04-1 0Q-.05-.05 0-1" fill="var(--glow)"/>')
const halo=(x,y,r,id)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#'+id+')"/>'
const moon=(x,y,r)=>group(x,y,r,'<path d="M-.2-.98A1 1 0 1 1-.97.25A.86.86 0 0 0-.2-.98" fill="var(--glow)"/>')
const grain=(j)=>{const a=Math.sin(j*4937.41+42)*1117;return a-Math.floor(a)}


const rotate=(a,s)=>`<g transform="rotate(${a})">${s}</g>`
const path=(d,f='none',s='none',t=1,o=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${t}" opacity="${o}"/>`
const dot=(x,y,r,f,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`
const goldInk='var(--gold)',glow='var(--glow)',sky='var(--sky)',dark='var(--shade)'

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

function lace(id,f,s,a=13){
 return `<pattern id="${id}" width="${a}" height="${a}" patternUnits="userSpaceOnUse">${rect(0,0,a,a,f)}${group(a/2,a/2,a/20,path('M0-10L4-4 10 0 4 4 0 10-4 4-10 0-4-4ZM-7-7H7V7H-7ZM-10-10L-7-7M10-10L7-7M10 10L7 7M-10 10L-7 7','none',s,.78,.85)+dot(0,0,1.48,s))}</pattern>`
}

function frond(x,y,k,a,c){
 return group(x,y,k,rotate(a,path('M0 0Q-12-19 0-36Q12-14 0 0Z',c)+path('M0-1Q-2-22 0-33','none',paper,.7,.42)))
}
function minaret(x,y,k){
 return group(x,y,k,path('M-7 0V-57L-10-62H-6V-81L0-108L6-81V-62H10L7-57V0Z',wall,glow,.7)+
 path('M-1 0V-58H7V0ZM-1-63V-81H6V-63Z',copper,'none',0,.6)+path('M-6-81L0-108L6-81ZM-10-65H10V-60H-10Z',turq)+
 path('M-9-60H9M0-116V-107M-5-81H6','none',goldInk,1.6)+dot(0,-112,2,goldInk)+each(3,j=>rect(-4+3.4*j,-75,2,8,sky,1)))
}
const solar='var(--light)',sunset='var(--sunset)';
function frieze(x,y,w,h,body,shade,k=11){
 const n=Math.max(1,Math.floor(w/k)),step=w/n
 return group(x,y,1,rect(0,-h,w,h,body)+rect(-2,-h,w+4,2,glow,0,.7)+each(n,j=>arch((j+.5)*step,0,step*.73,h*.78,shade,wall,.4)))
}
function terrace(id,w,h,theme){
 const k=clamp(w/645,.58,1.2),cx=w*(w<480?.72:.69),base=h*.665
 let land=''
 for(let z=0;z<3;z++){
   const lt=[mist,'var(--haze)',sky][z]
   land+=each(26,j=>{
    const ww=w/25,x=j*ww,b=base+2-z,a=(15+grain(j+816*z)*14)*(3-z)*k
    return group(x,b,1,rect(-3,-a,ww+6,a+2,lt,2,.75)+
     (j%4===0?group(ww/2,-a,k*(.42+.1*z),path('M-16 0q-4-10 15-17Q19-10 17 0Z',lt)+path('M0-15v-7','none',lt)): '')+
     each(4,l=>rect(ww*(l+.5)/4,-a+5,2,3,l%3?glow:wall,.6,.6)))
   })
 }
 function domeHall(scale,fillBody,roof){
  let hall=rect(-59,-39,118,39,fillBody)+path('M-41 -45 C-51 -72 -5 -85 0 -99 C5 -85 51 -72 41 -45Z',roof,wall,1)+
  path('M0-98Q-25-72-16-46H-36Q-47-70 0-98',turq,'none',0,.72)+
  each(13,j=>path(`M0 -98 Q${(j-6)*9.4} -69 ${(j-6)*6.66} -45`,'none',glow,.85,.58))+
  rect(-43,-47,86,8,fillBody)+rect(-45,-48,90,2,goldInk)+rect(-61,-41,122,3,goldInk)+rect(-61,-23,122,2,wood)+
  path('M0-99v-17','none',glow,1.3)+dot(0,-103,2,goldInk)+dot(0,-109,1.6,glow)+
  each(9,j=>arch(-52+j*13,-24,7,10,j%3?sky:glow,goldInk,.6))+
  frieze(-60,0,120,21,fillBody,sky,12)
  return group(0,0,scale,hall)
 }
 let city=each(2,j=>transform(j?1:0,0,j?1:-1,1,
   frieze(60,0,182,23,wall,sky,13)+frieze(37,-16,112,20,copper,night,11)+
   minaret(107,-25,1.15)+minaret(166,-15,.77)+minaret(72,-30,1.14)+
   group(73,-23,.62,domeHall(1,wall,turq))+group(138,-20,.4,domeHall(1,wall,goldInk))))
 if(theme==='makkah')city+=frieze(-75,0,150,56,wall,sky,13)+path('M-46-7V-91L16-109 52-94V-17L-8-4Z',night,goldInk,1.2)+path('M-46-91L-8-78 52-94 16-109Z',sky)+path('M-46-80L-8-66 52-82V-73L-8-57-46-71Z',goldInk)+path('M-8-78V-4L-46-7V-91Z',dark,'none',0,.4)+rect(3,-48,13,28,goldInk)
 else city+=domeHall(1.2,wall,theme==='madinah'?'var(--nh-page-accent,#148165)':turq)
 const structure=group(cx,base,k,city)
 const shadow=transform(cx,base+1,k,-k*.68,city)
 let water=rect(0,base,w,h-base,fill(id+'-sea'))+`<g opacity=".14">${shadow}</g>`+
 each(100,j=>{
  let t=grain(j+1721),x=grain(j+726)*w,y=base+t*(h-base),r=grain(j+190)*26
  return rect(x,y,r,.55+grain(j+109),j%3===0?sky:glow,1,.17+grain(j+566)*.5)
 })+each(47,j=>rect(cx+w*.148+(grain(j*3)-.5)*j*1.35,base+grain(12+j)*(h-base),5+grain(j+3)*17,1.5,solar,2,.56))
 water+=group(cx+w*.085,base+(h-base)*.4,k,`<g class="qs-waves" fill="none" stroke="var(--glow)" stroke-linecap="round">
  <path d="M-78 3q18-4 36 0t36 0t36 0t36 0t36 0" stroke-width="1.6"/>
  <path d="M-48 12q14-3 28 0t28 0t28 0t28 0" opacity=".8"/>
 </g>`)
 return land+structure+water
}
function hanging(x,y,k,id){
 return group(x,y,k,path('M0 -198V-28','none',glow,1.2)+halo(0,0,59,id)+
 path('M-12-11L-6-21 0-31 6-21 12-11 10 13 0 25-10 13Z',night,goldInk,1)+
 path('M-10-10H10V10H-10Z',solar,glow,.84)+ellipse(0,0,5,9,glow)+
 path('M-7-10V10M7-10V10M-3-10V10M3-10V10M-14-12H14M-13 12H13M-7-20H7M-6 18H6M0 25V34','none',copper,1.2)+dot(0,33,2.4,glow))
}
function bird(x,y,k,o=1){return group(x,y,k,path('M-9-3Q-3-4 0 0Q5-5 11-2Q4-2 0 2Z',dark,'none',0,o))}
function bay(w,h,theme){
 const id='qs-bay',k=clamp(w/660,.6,1.12),cx=w*(w<480?.72:.69),cy=h*.665,small=w<480
 let out='<defs>'+grad(id+'-dawn',[night,sky,'var(--haze)',sunset,glow])+grad(id+'-sea',[mist,turq,sky,night])+
 grad(id+'-sun',[[solar,.95],[sunset,.36],[solar,0]],'r')+grad(id+'-fog',[['var(--nh-art-day-bg,var(--shade))',.98],[sky,.96],[sky,.82],[sky,.06],[sky,.02]],'h')+
 grad(id+'-arch',[goldInk,copper,wall,wood,goldInk],'h')+lace('qs-knit',night,goldInk,14)+'</defs>'+
 rect(0,0,w,h*.7,fill(id+'-dawn'))+
 each(76,j=>dot(grain(j+62)*w,grain(372+j)*h*.41,grain(782+j)*.85+.22,glow,.42+grain(137+j)*.5))+
 each(9,j=>star(w*grain(90+j),h*.3*grain(48+j),1.6+grain(j)*1.8))+
 each(7,j=>ellipse(cx+(grain(30+j)-.5)*340,cy*(.56+.25*grain(42+j)),20+66*grain(55+j),1.4*grain(21+j)+.45,glow,.3))+
 halo(cx+w*.149,cy-57*k,119*k,id+'-sun')+
 (theme==='ramadan'||theme==='makkah'?moon(cx+w*.149,cy-78*k,18*k):dot(cx+w*.149,cy-57*k,28*k,solar,.95))+
 terrace(id,w,h,theme)+each(5,j=>bird(cx-k*103+j*7,h*.17+grain(75+j)*17,.35+grain(31+j)*.31,.8))
 const frameW=w*.64,center=w*.699
 out+=rect(0,0,w,h,fill(id+'-fog'))
 if(small)out+=rect(0,0,w,h,fill(id+'-fog'),0,.58)
 {
  out+=each(2,j=>transform(center,0,j?1:-1,1,
   path(`M0 1 Q${frameW*.115} 16 ${frameW*.24} 23 C${frameW*.42} 35 ${frameW*.45} 65 ${frameW*.45} 92 V${h}${j?`H${frameW}V-2H0Z`:""}`,j?night:'none',goldInk,1,j?.86:small?.09:.52)+
   path(`M0 5 Q${frameW*.115} 19 ${frameW*.24} 28 C${frameW*.42} 40 ${frameW*.44} 67 ${frameW*.44} 94 V${h}`,'none',glow,.86,j?1:small?.03:.24)+
   (j?rect(frameW*.46,0,22,h,fill('qs-knit'))+rect(frameW*.447,87,frameW*.016,h,fill(id+'-arch')):'')))
  out+=hanging(w*.896,h*.22,.71*k,id+'-sun')+hanging(w*.856,h*.119,.46*k,id+'-sun')+
  each(14,j=>frond(w-grain(30+j)*24,h+4,.85+grain(j)*1.38,-76+grain(j+12)*91,[night,sky,leafInk][j%3]))+
  each(11,j=>frond(w*.39+grain(78+j)*w*.19,h+12,.4+grain(j)*1.21,-61+grain(j+12)*112,[sky,turq,night][j%3]))
 }
 return svg(w,h,out)
}
function dome(x,y,k){
 return group(x,y,k,path('M-41 0V-17H-34C-52-43-13-50 0-70C13-50 52-43 34-17H41V0Z',turq,glow,1)+
 each(9,j=>path('M0-69Q'+(-60+j*15)+' -36 '+(-32+j*8)+' -17','none',glow,1,.48))+
 rect(-41,-18,82,2,goldInk)+each(9,j=>arch(-33+j*8.2,0,5,12,sky))+path('M0-82V-66','none',goldInk,1.6)+dot(0,-75,3,glow))
}

const routeX=(w,j,n)=>n<=1?w*.5:w*(.11+.78*j/(n-1)),routeY=(h,j)=>h*(j%2?.48:.73)
function route(w,h,theme,n,at){
 const k=clamp(w/580,.48,1.3)
 const palm=(x,y,k)=>group(x,y,k,path('M-5 0Q-10-29 1-58L4-58Q-2-29 4 0Z',wood,copper,.7)+each(11,m=>group(2,-56,.76+grain(m)*.65,rotate(m*28-140,path('M0 0Q-13-20 1-36Q-5-25 0-19L2-25L3-21L6-23Q7-6 0 0Z',m%2?sky:leafInk)))))
 let out='<defs>'+grad('qs-sands',[sky,'var(--haze)',sunset,paper])+grad('qs-land',[copper,wood,night])+grad('qs-camp',[[glow,.86],[goldInk,.5],[goldInk,0]],'r')+'</defs>'+
 rect(0,0,w,h*.75,fill('qs-sands'))+halo(w*.68,h*.41,95*k,'qs-camp')+
 (theme==='ramadan'?moon(w*.68,h*.32,k*17):dot(w*.68,h*.41,k*22,solar))+
 each(65,j=>dot(grain(j+62)*w,grain(372+j)*h*.36,grain(782+j)*.85+.22,glow,.42+grain(137+j)*.5))+
 each(3,l=>path('M0 '+h+' '+each(11,j=>'L'+w*(j/10)+' '+(h*(.28+grain(j+34+l)*.34+l*.08)))+' V'+h+'Z',[wall,copper,wood][l],'none',0,.66))+
 group(w*.87,h*.5,k*.53,frieze(-68,0,124,18,wall,sky)+minaret(-37,-16,.88)+dome(0,-12,.93)+minaret(35,-15,.69))+
 path(`M0 ${h*.41}Q${w*.25} ${h*.74} ${w*.44} ${h*.46}T${w} ${h*.37} V${h}H0Z`,fill('qs-land'))+
 path(`M0 ${h*.95}Q${w*.4} ${h*.38} ${w*.62} ${h*.78}T${w} ${h*.73} V${h}H0Z`,sky,'none',1,.76)
 out+=palm(17*k,h*.7,k*.92)+palm(47*k,h*.62,k*.53)+palm(w-13*k,h*.91,k*.58)+each(4,j=>bird(w*.46+j*9,h*.16+grain(35+j)*12,.51))
 let line=''
 for(let j=0;j<n;j++){
   const x=routeX(w,j,n),y=routeY(h,j),last=routeX(w,j-1,n),mid=(x+last)/2
   if(!j)line+='M'+x+' '+y
   else line+=` C${mid} ${routeY(h,j-1)} ${mid} ${y} ${x} ${y}`
 }
 out+=path(line,'none',dark,5,.64)+`<path d="${line}" fill="none" stroke="${glow}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="3 5"/>`+
 each(n,j=>{let x=routeX(w,j,n),y=routeY(h,j);return j===at?halo(x,y,33,'qs-camp')+star(x,y-25,5):''})
 return svg(w,h,out)
}


const style=`
.qs-studio {
  --gold:var(--nh-art-accent); --sky:var(--nh-art-bg);
  --haze:var(--nh-art-ridge); --glow:var(--nh-page-glow,color-mix(in srgb,var(--gold) 32%,#fff2cb));
  --deep:var(--nh-page-shade,color-mix(in srgb,var(--sky) 64%,#060b1e)); --shade:var(--nh-page-shadow,color-mix(in srgb,var(--sky) 40%,#020915));
  --olive:var(--nh-page-haze,color-mix(in srgb,var(--haze) 30%,#b4b363));
  --light:var(--nh-page-glow,#fff1b8); --sunset:var(--nh-page-gold,color-mix(in srgb,var(--gold) 46%,#ff9855));
  --paper:var(--nh-page-glow,color-mix(in srgb,var(--glow) 49%,#fffbef)); --stone:var(--nh-page-haze,color-mix(in srgb,var(--gold) 28%,#ecc899));
  --wood:var(--nh-page-dusk,color-mix(in srgb,#633221 73%,var(--sky))); --copper:var(--nh-page-accent,color-mix(in srgb,var(--gold) 37%,#a66334));
  --turq:var(--nh-page-ridge,color-mix(in srgb,var(--haze) 71%,#008a8b)); --foliage:var(--nh-page-dusk,color-mix(in srgb,var(--haze) 55%,#3d7138));
  --mist:color-mix(in srgb,var(--haze) 49%,var(--glow));
  container:qs / inline-size; min-width:0; color:var(--nh-card-text); overflow-wrap:anywhere;
}
.qs-studio .qs-bay {
  --deep:var(--nh-page-shade,color-mix(in srgb,var(--sky) 64%,#060b1e));
  --gold:var(--nh-art-day-accent,var(--nh-art-accent));
  --glow:var(--nh-page-accent,color-mix(in srgb,var(--gold) 32%,#fff2cb));
}
.qs-studio .qs-art {
  --glow:var(--nh-page-glow,color-mix(in srgb,var(--gold) 32%,#fff2cb));
  --shade:var(--nh-page-shadow,color-mix(in srgb,var(--sky) 40%,#020915));
}
.qs-studio * {box-sizing:border-box;min-width:0}
.qs-studio [hidden] {display:none!important}
.qs-studio .qs-bay {
  position:relative; isolation:isolate; display:grid; justify-items:start; align-content:center; gap:0;
  padding:clamp(16px,4cqw,29px); min-height:228px; background:var(--deep); border:0;
  border-radius:16px; overflow:hidden; color:var(--nh-art-day-ink,#fff9ed); text-align:left; direction:ltr;
}
.qs-studio .qs-bay:has(#libraryToggle){padding-inline:clamp(14px,4cqw,29px);gap:0;container-type:normal}
.qs-studio .qs-bay .portrait #initials{color:var(--nh-card-text);text-shadow:none}
.qs-art,.qs-art svg {position:absolute; inset:0; width:100%; height:100%; pointer-events:none}
.qs-art {z-index:-1}
.qs-studio .qs-ar {font:400 clamp(30px,5.5cqw,39px)/1.44 var(--nh-arabic-font,serif); color:var(--glow); text-shadow:0 1px 5px var(--deep)}
.qs-bay .qs-title {font:500 clamp(30px,6cqw,44px)/1.18 Georgia,serif;letter-spacing:-.03em}
.qs-bay .qs-title, .qs-bay .qs-person {max-width:64%;text-shadow:0 1px 6px var(--deep)}
.qs-bay .qs-meta {margin:6px 0 18px;font-size:13px;line-height:1.5}
.qs-studio .qs-person,.qs-row,.qs-grp,.qs-bar,.qs-nav,.qs-target {display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.qs-studio .qs-person{flex-wrap:nowrap; padding:3px 6px 3px 2px;border-radius:26px;background:color-mix(in srgb,var(--deep) 72%,transparent)}
.qs-studio .qs-person .portrait {width:43px;height:43px;flex:0 0 43px;border:1.5px solid var(--glow);font-size:14px}
.qs-studio .qs-person :is(.reciter-title,#name) {line-height:1.28; font-size:14px; color:inherit}
.qs-studio .qs-person .reciter-title{flex-wrap:nowrap;gap:4px}
.qs-studio .qs-bay :is(#favorite,#libraryToggle) {width:40px;height:40px;flex:none;border:0;background:var(--deep);color:var(--glow);padding:8px}
.qs-bay #libraryToggle {position:absolute; top:10px; right:10px; border-radius:50%}
.qs-studio button.qs-trigger {display:flex;align-items:center;text-align:left;background:transparent;gap:8px;color:inherit;border:0;padding:0;cursor:pointer}
.qs-trigger:hover{text-decoration:underline;text-underline-offset:4px}
.qs-trigger:after{content:"";width:.44em;height:.44em;flex:none;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg);margin:0 5px 4px; font-size:14px}
.qs-studio .fields {margin:13px 0 0}
.qs-bar {margin:12px 0;gap:7px}
.qs-bar button,.qs-nav button,.qs-row button,.qs-grp button {padding:8px 11px;font-size:13px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.qs-studio .qs-row svg,.qs-studio button svg{width:18px;height:18px;flex:none}
.qs-bar .qs-pin {margin-inline-start:auto}
.qs-row,.qs-nav {justify-content:space-between}
.qs-studio .qs-marks {gap:7px;margin:9px 0}
.qs-marks span{display:inline-flex;align-items:center;border:1px solid var(--nh-card-line);border-radius:18px;overflow:hidden}
.qs-studio .qs-marks button{border:0;background:none;color:var(--nh-card-accent-ink);padding:6px 10px}
.qs-studio .qs-marks button:last-child{padding-inline:7px}
.qs-studio .qs-marks button:hover{background:var(--nh-card-soft)}
.qs-studio .qs-target{margin-block:12px;gap:16px}
.qs-target>label{flex:1 1 152px}
.qs-target .volume {margin:0;flex:2 1 192px}
.qs-studio #status:empty{display:none}
.qs-studio #recitation-player .times {align-items:center}
.qs-studio #recitation-player .times button{padding:3px 9px;min-width:44px;background:var(--nh-card-soft);font-weight:600;color:var(--nh-card-text)}
.qs-studio .qs-path-start{min-height:44px;font:inherit;color:var(--nh-card-accent-ink);padding:4px 8px;gap:7px;display:inline-flex;align-items:center;border:0;background:transparent}
.qs-studio .qs-note {color:var(--nh-card-muted);margin:6px 0;font-size:12px;line-height:1.5}
.qs-studio .qs-note:empty{display:none}
.qs-book{
  position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));direction:ltr;align-items:stretch;
  background:repeating-conic-gradient(from 45deg at 50% 50%,var(--turq) 0deg 45deg,var(--gold) 45deg 55deg,var(--sky) 55deg 90deg) 0 0 / 14px 14px;
  padding:12px;min-height:204px;border-radius:14px;isolation:isolate
}
.qs-waves{opacity:0;animation:var(--nh-card-animation,qs-tide calc(3.2s * var(--nh-fx-pace)) ease-in-out infinite alternate var(--nh-fx-state,running))}
@keyframes qs-tide{from{opacity:.26;transform:translate(-12px,-3px)}to{opacity:var(--nh-fx-peak);transform:translate(12px,3px)}}
.qs-book:before{
 content:'';position:absolute;inset:5px;border:1px solid var(--glow);border-radius:10px;pointer-events:none;
 --wave:radial-gradient(ellipse,var(--glow),var(--gold) 32%,transparent 71%) no-repeat;
 background:var(--wave) -70% 0/40% 6px,var(--wave) 170% 100%/40% 6px;
 animation:var(--nh-card-animation,qs-light calc(3.6s * var(--nh-fx-pace)) ease-in-out infinite alternate var(--nh-fx-state,running))}
@keyframes qs-light{
 from{background-position:0 0,100% 100%;box-shadow:-4px 0 9px var(--gold);opacity:.42}
 to{background-position:100% 0,0 100%;box-shadow:4px 0 9px var(--gold);opacity:var(--nh-fx-peak)}
}
.qs-book:after{content:'';position:absolute;width:15px;height:32px;left:calc(50% - 7.5px);top:0;background:var(--copper);clip-path:polygon(0 0,100% 0,100% 100%,50% 80%,0 100%)}
.qs-book .qs-leaf{
  display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:10px;
  background:var(--nh-page-bg,color-mix(in srgb,var(--nh-card) 94%,var(--glow)));color:var(--nh-page-ink,var(--nh-card-text));padding:23px 20px;
  outline:1px solid var(--gold);outline-offset:-7px;box-shadow:inset -12px 0 14px -10px #38281955,0 3px var(--stone);
  border-radius:6px 4% 3% 6px;font-size:16px;line-height:1.5
}
.qs-book .qs-page-ar{grid-column:2;grid-row:1;box-shadow:inset 12px 0 14px -10px #38281955,0 3px var(--stone);border-radius:4% 6px 6px 3%}
.qs-book .qs-script {font:400 clamp(25px,4.2cqw,32px)/1.84 var(--nh-arabic-font,serif);color:inherit}
.qs-book .qs-ref,.qs-book .qs-roman {color:var(--nh-page-accent,var(--nh-card-accent-ink))}
.qs-book .qs-ref{font-weight:600;font-size:13px}
.qs-book .qs-roman{font-style:italic;line-height:1.55}
.qs-book .qs-text{white-space:pre-wrap}
.qs-book.single .qs-page-ar{grid-column:1/-1}
.qs-nav{padding-block:10px;gap:6px}
.qs-nav select{width:auto;font-size:14px;min-height:44px}
.qs-nav button:first-child,.qs-nav button:last-child{min-width:40px}
.qs-nav button[aria-pressed=true],.qs-bar button[aria-pressed=true]{background:var(--nh-action);color:var(--nh-on-action)}
.qs-book-ctrl{padding-bottom:6px}
.qs-credit{font-size:11px;color:var(--nh-card-muted);margin-block:6px;line-height:1.6}
.qs-road{border-block:1px solid var(--nh-card-line);padding-block:12px;margin-bottom:12px}
.qs-road .qs-row {gap:6px}
.qs-road select {flex:1 1 142px;width:auto;font-size:14px}
.qs-studio .qs-trail{height:116px;position:relative;direction:ltr;isolation:isolate;overflow:hidden;border-radius:12px;background:var(--sky);margin-block:10px}
.qs-studio .qs-trail button,.qs-studio .qs-trail span{position:absolute;transform:translate(-50%,-50%);border:0;display:grid;place-items:center;min-width:38px;min-height:42px;padding:0;background:transparent}
.qs-trail b{font-weight:650;font-size:13px;line-height:32px;background:var(--deep);color:var(--glow);border-radius:50%;width:32px;text-align:center;border:1px solid var(--glow)}
.qs-trail [aria-current=true] b{color:var(--deep);background:var(--glow);box-shadow:0 0 0 3px var(--sky),0 0 0 4px var(--glow)}
.qs-studio .qs-item {display:flex;align-items:center;border-bottom:1px solid var(--nh-card-line);gap:3px}
.qs-studio .qs-item button {background:none;border:0;font:inherit;color:var(--nh-card-text);padding:4px 6px;min-width:36px}
.qs-studio .qs-item button:hover:not(:disabled){background:var(--nh-card-soft)}
.qs-studio .qs-item button:first-child {flex:1;display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-items:center;text-align:start;gap:6px;line-height:1.28}
.qs-item small{display:block;color:var(--nh-card-muted);font-size:12px}
.qs-item [aria-current=true] strong,.qs-item [aria-current=true] b {color:var(--nh-card-accent-ink)}
.qs-studio .qs-item.over{box-shadow:inset 0 2px var(--nh-action)}
.qs-item[draggable=true]{cursor:grab}
.qs-studio .qs-empty{margin:8px 0}
.qs-studio .qs-total{font-size:13px;font-weight:600}
.qs-studio .qs-end{margin-block-start:9px}
.qs-demo {font:inherit;text-align:start}
.qs-demo .qs-player{display:flex;gap:8px;align-items:center;background:var(--nh-card-soft);padding:8px;border-radius:32px;margin-top:12px}
.qs-demo .qs-player b{display:grid;place-items:center;border-radius:50%;height:42px;width:42px;flex:none;background:var(--nh-action);color:var(--nh-on-action)}
.qs-demo .qs-player i{flex:1;height:24px;background:var(--nh-card-muted);border-radius:8px;opacity:.5}
.qs-demo .qs-player i:nth-child(3n){height:12px}
.qs-demo .qs-player i:nth-child(4n){height:18px}
.qs-demo .qs-player i:nth-child(-n+8){background:var(--nh-card-accent-ink);opacity:1}
.qs-demo .qs-row{margin-block:10px}
.qs-demo .qs-classic{border-block:1px solid var(--nh-card-line);padding:14px 0}
@container qs (max-width:500px){
 .qs-bay .qs-person,.qs-bay .qs-title{max-width:92%}
 .qs-bay .qs-person{margin-top:14px}
 .qs-studio .qs-bay {padding:15px;min-height:208px}
 .qs-studio .qs-person :is(.reciter-title,#name){font-size:13px}
 .qs-book{grid-template-columns:minmax(0,1fr);padding:10px}
 .qs-book .qs-page-ar{grid-column:1;grid-row:1}
 .qs-book .qs-leaf{box-shadow:none;outline:0;padding:17px;border-radius:0;font-size:15px}
 .qs-book .qs-page-ar:not(:only-child){padding-bottom:8px}
 .qs-book:after{left:12%;height:23px}
 .qs-studio .qs-target {gap:9px}
 .qs-nav .qs-grp{gap:4px}
 .qs-bar .qs-pin{margin-inline-start:0}
 .qs-studio .qs-item{gap:0;flex-wrap:wrap}
 .qs-studio .qs-item button:first-child{grid-template-columns:16px minmax(0,1fr);font-size:13px}
 .qs-studio .qs-item time{grid-column:2;font-size:12px}
 .qs-studio .qs-item button{min-width:32px;padding:3px}
}
@container qs (max-width:340px){
 .qs-studio .qs-bay{padding:10px}
 .qs-bay .qs-person{max-width:100%}
 .qs-studio .qs-person .portrait{width:34px;height:34px;flex-basis:34px}
 .qs-studio .qs-item button:first-child{flex-basis:100%}
 .qs-studio .qs-item button{min-width:44px}
}
`;


const html=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const get=(root,sel)=>root.querySelector(sel);
const icon=name=>`<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${{
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',pin:'M6 3h12v18l-6-4-6 4z',
  route:'M4 20c0-9 16-4 16-12 0-5-7-6-7-1 0 4 3 6 3 6M4 17a2 2 0 1 1 0 4 2 2 0 0 1 0-4',
  repeat:'M20 10V8a3 3 0 0 0-3-3H4l3-3M4 5l3 3M4 14v2a3 3 0 0 0 3 3h13l-3 3M20 19l-3-3',
  up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',close:'M6 6l12 12M6 18L18 6',
  back:'M21 12H3M10 5l-7 7 7 7',next:'M3 12h18M14 5l7 7-7 7',play:'M6 4l13 8L6 20z'
}[name]}"/></svg>`;

const scene='<div class="qs-art" aria-hidden="true"></div>';
const book=`<div class="qs-book" data-i18n-skip>
 <div class="qs-leaf qs-page-ar"><span class="qs-script" dir="rtl" lang="ar"></span><span class="qs-ref" dir="auto"></span></div>
 <div class="qs-leaf qs-page-text"><span class="qs-roman" lang="ar-Latn" dir="ltr"></span><span class="qs-text" dir="auto"></span></div>
</div><div class="qs-credit" data-i18n-skip></div>`;
function populateBook(root,row){
  const put=(sel,value)=>{
    const node=get(root,sel);
    node.textContent=value||'';
    node.hidden=!value;
    return node;
  };
  put('.qs-script',row.arabic);
  put('.qs-ref',row.reference);
  put('.qs-roman',row.roman);
  put('.qs-text',row.text).lang=row.language||'';
  get(root,'.qs-page-text').hidden=!(row.text||row.roman);
  get(root,'.qs-book').classList.toggle('single',!(row.text||row.roman));
  const credit=put('.qs-credit',row.credit);
  if(row.roman){
    credit.hidden=false;
    credit.insertAdjacentHTML('beforeend',' · <a href="https://quran-json.risanb.com/#transliteration" target="_blank" rel="noopener noreferrer">Quran JSON</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>');
  }
}
function drawBay(el,theme){
  const {clientWidth:w,clientHeight:h}=el;
  if(w&&h)get(el,'.qs-art').innerHTML=bay(w,h,theme);
}
function waypoints(el,rows,active,theme,preview=false){
  const w=el.clientWidth||480,h=el.clientHeight||116;
  const max=clamp(Math.floor(w/48),1,7);
  const start=clamp(active-Math.floor(max/2),0,Math.max(0,rows.length-max));
  const visible=rows.slice(start,start+max),n=visible.length;
  const tag=preview?'span':'button';
  el.innerHTML=`<div class="qs-art">${route(w,h,theme,n,active-start)}</div>`+visible.map((row,j)=>
    `<${tag} type="button" aria-current="${start+j===active}" aria-label="${html(row.title)}" data-qs="resume" data-index="${start+j}"
      style="left:${routeX(100,j,n)}%;top:${routeY(100,j)}%"><b>${start+j+1}</b></${tag}>`).join('');
}
export class StudioWindow {
  static preview(host,layout,reading,t){
    const root=host.attachShadow({mode:'open'}),sample=document.createElement('div');
    const theme=host.getRootNode().host?.clockStyle;
    const label=name=>html(t(name));
    sample.className='qs-studio qs-demo';
    root.append(sample);
    const player=`<div class="qs-player"><b>${icon('play')}</b>${each(28,()=>'<i></i>')}</div>`;
    const name='Mishary Rashid Alafasy';
    sample.innerHTML=`<style>${style}</style>`+(layout==='classic'?
      `<div class="qs-classic"><strong>${name} ☆</strong></div><div class="qs-row">${['Zoek reciteur','Reciteur','Soera','Afspelen op'].map(k=>'<span>'+label(k)+' ⌄</span>').join('')}</div>Al-Fatihah · الفاتحة${player}`:
      `<div class="qs-bay">${scene}<span class="qs-ar" lang="ar" dir="rtl">الفاتحة</span><div class="qs-title">Al-Fatihah</div>
      <span class="qs-meta">${label('Soera')} 1</span><b class="qs-person">${name} ☆</b></div>
      <div class="qs-row"><strong>${label('De open mushaf')}</strong><span>${icon('pin')} 0:14 · 0:36</span></div>${book}
      ${layout==='route'?`<div class="qs-row"><b>${label('Luisterroute')}</b>Al-Fatihah · Al-Ikhlas · Al-Falaq</div><div class="qs-trail"></div>`:''}${player}`);
    if(layout==='classic')return;
    populateBook(sample,reading);
    const hero=get(root,'.qs-bay'),trail=get(root,'.qs-trail');
    // No audio element, live library, user data or editable controls in the preview.
    const draw=()=>{
      drawBay(hero,theme);
      if(trail)waypoints(trail,['Al-Fatihah','Al-Ikhlas','Al-Falaq'].map(title=>({title})),0,theme,true);
    };
    draw();
    const observer=new ResizeObserver(()=>host.isConnected?draw():observer.disconnect());
    observer.observe(hero);
  }

  constructor(card,options){
    this.card=card;
    this.opts=options;
    this.t=card.config.translate;
    this.roman=card.config.phonetic===true;
    this.load=0;
    this.generation=0;
    this.verse=1;
    this.routeOn=options.layout==='route';
    const {ui}=card,root=this.root=card.shadowRoot;
    const hero=this.hero=get(root,'.hero'),main=get(root,'main'),fields=get(root,'.fields');
    main.classList.add('qs-studio');
    main.insertAdjacentHTML('afterbegin',`<style>${style}</style>`);
    const label=k=>html(this.t(k));
    hero.classList.add('qs-bay');
    hero.insertAdjacentHTML('afterbegin',`${scene}<span class="qs-ar" dir="rtl" lang="ar"></span>
      <button type="button" class="qs-trigger qs-title" aria-expanded="false" aria-controls="qs-choices"></button>
      <div class="qs-meta"></div><div class="qs-person"></div>`);
    const who=get(root,'.qs-person');
    who.append(get(root,'.portrait'),get(root,'.reciter-info'));
    ui.summary.hidden=true;
    const voice=document.createElement('button');
    voice.type='button';
    voice.className='qs-trigger';
    voice.setAttribute('aria-controls','qs-choices');
    voice.setAttribute('aria-expanded','false');
    ui.name.replaceWith(voice);
    voice.append(ui.name);
    fields.id='qs-choices';
    fields.hidden=true;
    const title=get(hero,'.qs-title');
    for(const trigger of [title,voice]){
      trigger.onclick=()=>{
        fields.hidden=!fields.hidden;
        for(const node of [title,voice])node.setAttribute('aria-expanded',String(!fields.hidden));
        if(!fields.hidden)(trigger===title?ui.surah:ui.search).focus({preventScroll:true});
      };
    }
    const skips=this.skips=document.createElement('div');
    skips.className='qs-grp';
    skips.hidden=true;
    for(const delta of [-10,10]){
      const skip=document.createElement('button');
      skip.type='button';
      skip.textContent=(delta<0?'−':'+')+'10 s';
      skip.setAttribute('aria-label',this.t('Spring naar een tijdstip')+' · '+skip.textContent);
      skip.onclick=()=>{
        if(!this.state.canSeek||card.seeking)return;
        ui.seek.value=String(clamp(Math.floor(this.state.elapsed)+delta,0,Number(ui.seek.max)));
        card.seek();
      };
      skips.append(skip);
    }
    ui.elapsed.after(skips);
    const target=document.createElement('div');
    target.className='qs-target';
    ui.volumeControl.before(target);
    target.append(ui.speaker.closest('label'),ui.volumeControl);
    fields.insertAdjacentHTML('afterend',`
    <section class="qs-tools" data-i18n-skip>
     <div class="qs-bar">
      <button type="button" data-qs="book" aria-pressed="false" aria-controls="qs-read">${icon('book')} ${label('De open mushaf')}</button>
      ${this.routeOn?`<button type="button" data-qs="route" aria-pressed="true" aria-controls="qs-list">${icon('route')} ${label('Luisterroute')}</button>`:''}
      <button type="button" class="qs-pin" data-qs="mark">${icon('pin')} ${label('Bewaar plek')}</button>
     </div>
     <div class="qs-marks qs-grp" dir="ltr"></div>
     <div class="qs-note qs-message" role="status"></div>
     <section id="qs-read" hidden>
      ${book}
      <div class="qs-nav">
       <div class="qs-grp" dir="ltr">
        <button type="button" data-qs="prev" aria-label="${label('Vorig vers')}">${icon('back')}</button>
        <select id="qs-verse" aria-label="${label('Versnummer')}"></select>
        <button type="button" data-qs="next" aria-label="${label('Volgend vers')}">${icon('next')}</button>
       </div>
       <button type="button" data-qs="roman" aria-pressed="${this.roman}">${label('Fonetisch')}</button>
      </div>
      <div class="qs-note qs-manual"></div>
      <div class="qs-grp qs-book-ctrl">
       <button type="button" data-qs="clip">${icon('play')} ${label('Speel per vers')}</button>
       <button type="button" data-qs="loop" aria-pressed="false">${icon('repeat')} ${label('Herhaal vers')}</button>
      </div>
     </section>
     ${this.routeOn?`<section class="qs-road" id="qs-list">
      <div class="qs-row"><select id="qs-lists" aria-label="${label('Afspeellijsten')}"></select>
      <button data-qs="add" type="button">＋ ${label('Voeg gekozen opname toe')}</button></div>
      <div class="qs-trail"></div><div class="qs-items"></div>
      <div class="qs-row qs-end">
       <button type="button" class="qs-path-start" data-qs="startRoute" aria-label="${label('Lijst afspelen of hervatten')}">${icon('play')} ${label('Luisterroute')}</button>
       <span class="qs-total"></span>
      <button type="button" data-qs="end" aria-pressed="false">${label('Stop na deze opname')}</button></div>
      </section>`:''}
    </section>`);
    this.reading=get(root,'#qs-read');
    this.pick=get(root,'#qs-verse');
    this.pick.onchange=()=>this.moveVerse(Number(this.pick.value));
    this.road=get(root,'.qs-road');
    if(this.road)this.setupRoute();
    this.tools=get(root,'.qs-tools');
    this.tools.onclick=e=>{
      const button=e.target.closest('[data-qs]');
      if(button)this.action(button.dataset.qs,Number(button.dataset.index)).catch(()=>this.note('Opname niet beschikbaar'));
    };
    this.observer=new ResizeObserver(rows=>{
      for(const row of rows){
        if(row.target===hero)drawBay(hero,this.opts.theme);
        else this.drawStops();
      }
    });
    if(card.isConnected)this.connect();
  }
  connect(){
    this.observer.observe(this.hero);
    if(this.road)this.observer.observe(this.trail);
  }
  disconnect(){
    this.load++;
    this.leaveVerse();
    this.observer.disconnect();
  }
  button(key){return get(this.root,`[data-qs="${key}"]`);}
  note(text){get(this.root,'.qs-message').textContent=text?this.t(text):'';}
  updateBook(){
    const token=++this.load;
    if(this.reading.hidden||!this.count)return;
    const verse=this.verse;
    this.pick.value=String(verse);
    this.button('prev').disabled=verse<=1;
    this.button('next').disabled=verse>=this.count;
    const index=this.opts.counts.slice(0,this.chapter-1).reduce((a,b)=>a+b,0)+verse-1;
    const show=row=>{
      if(token===this.load&&this.card.isConnected)populateBook(this.reading,row);
    };
    const ref=this.chapter+':'+verse;
    populateBook(this.reading,{reference:ref,arabic:'…'});
    this.opts.read(index,this.roman).catch(()=>this.opts.read(index,false))
      .then(row=>show(row),()=>show({reference:ref,text:this.t('Vertaling niet beschikbaar')}));
  }
  leaveVerse(){
    this.generation++;
    this.inVerse=false;
    this.pending=false;
  }
  cancelVerse(){
    const wasPlaying=this.inVerse;
    this.leaveVerse();
    if(wasPlaying)this.card.stopLocal();
  }
  moveVerse(n){
    if(n<1||n>this.count)return;
    const resume=this.inVerse&&!this.card.ui.audio.paused;
    this.cancelVerse();
    this.verse=n;
    this.updateBook();
    if(resume)this.playVerse();
    else this.card.refresh();
  }
  async playVerse(){
    if(!this.voice||this.state.entity!=='local'||this.reading.hidden||this.card.busy)return;
    const {card,opts}=this;
    card.listPlayback=null;
    this.leaveVerse();
    card.stopLocal();
    const token=++this.generation;
    this.pending=true;
    this.note('');
    card.refresh();
    try{
      const url=await opts.clip(opts.counts,this.chapter,this.verse,this.voice);
      if(token!==this.generation||!card.isConnected||card.ui.speaker.value!=='local')return;
      this.inVerse=true;
      this.pending=false;
      await card.play(url);
    }catch{
      if(token===this.generation){this.leaveVerse();this.note('Audio niet beschikbaar');}
    }finally{
      if(token===this.generation){this.pending=false;card.refresh();}
    }
  }
  verseEnded(){
    if(!this.inVerse)return false;
    if(!this.loop&&this.verse===this.count){
      this.leaveVerse();
      return true;
    }
    if(!this.loop){this.verse++;this.updateBook();}
    this.playVerse();
    return true;
  }


  refresh(state){
    const {card,opts}=this,{track,entity,active,session,position,elapsed,canSeek}=state;
    this.state=state;
    this.skips.hidden=!(canSeek&&position);
    const ref=card.collections.current(),data=card.libraryState();
    const changed=this.ref!==ref;
    if(changed||this.entity!==entity){
      this.entity=entity;
      this.ref=ref;
      if(this.pending||this.inVerse)this.cancelVerse();
      this.note('');
    }
    if(changed){
      const who=card.chosen;
      this.verse=1;
      this.chapter=track&&!who.sections?track[0]:0;
      this.count=opts.counts?.[this.chapter-1]||0;
      this.voice=this.count&&!who.recording&&Object.keys(opts.voices||{}).find(id=>opts.voices[id]===who.name);
      get(this.hero,'.qs-ar').textContent=track?.[2]||'';
      get(this.hero,'.qs-title').textContent=track?.[1]||this.t('Soera');
      get(this.hero,'.qs-meta').textContent=this.count?this.t('Soera')+' '+this.chapter+' · '+state.formatTime(track[3]):card.ui.summary.textContent;
      this.button('book').disabled=!this.count;
      if(!this.count)this.openBook(false);
      this.pick.replaceChildren(...Array.from({length:this.count},(_,i)=>new Option((i+1)+' / '+this.count,i+1)));
      this.updateBook();
      if(!who){
        get(this.root,'#qs-choices').hidden=false;
        for(const toggle of this.hero.querySelectorAll('.qs-trigger'))toggle.setAttribute('aria-expanded','true');
      }
    }
    const local=entity==='local',supported=local&&!!this.voice;
    const mode=[supported,this.inVerse,this.chapter,this.verse,this.pending].join(':');
    if(this.lastMode!==mode){
      this.lastMode=mode;
      get(this.root,'.qs-book-ctrl').hidden=!supported;
      get(this.root,'.qs-manual').textContent=supported?(this.inVerse?this.t('Per vers')+' · '+this.chapter+':'+this.verse:''):
        this.t('Blader zelf door de verzen bij deze opname of speaker.');
      this.button('clip').disabled=!!this.pending;
    }
    this.same=!!(active&&track&&session.track[4]===track[4]&&!session.clip);
    this.canMark=this.same&&position&&!this.inVerse&&!this.pending&&Number.isFinite(elapsed)&&canSeek;
    this.button('mark').disabled=!this.canMark||!!this.saving||!!card.busy;
    card.ui.track.hidden=!active||this.same||!!session?.clip;
    const key=[data.revision,ref,local,canSeek,this.same].join('|');
    if(this.markKey!==key){
      this.markKey=key;
      const marks=(data.marks||[]).filter(([id])=>id===ref).sort((a,b)=>a[1]-b[1]);
      get(this.root,'.qs-marks').innerHTML=marks.map(([,seconds])=>`
        <span><button type="button" data-qs="jump" data-index="${seconds}" ${local||this.same&&canSeek?'':'disabled'}>${state.formatTime(seconds)}</button>
        <button type="button" data-qs="erase" data-index="${seconds}" aria-label="${html(this.t('Verwijderen'))} ${state.formatTime(seconds)}">${icon('close')}</button></span>`).join('');
    }
    if(this.road)this.refreshRoute(data);
  }
  openBook(on){
    this.reading.hidden=!on;
    this.button('book').setAttribute('aria-pressed',String(on));
    if(!on)this.cancelVerse();
    this.updateBook();
  }
  async save(data){
    if(this.saving||this.card.collections.busy||!this.card.isConnected)return false;
    this.saving=true;
    try{return await this.card.config.saveLibrary(data);}
    finally{this.saving=false;this.card.refresh();}
  }
  async mark(remove,seconds){
    if(!this.ref||(!remove&&!this.canMark))return;
    const data=structuredClone(this.card.libraryState());
    data.marks??=[];
    const time=remove?seconds:Math.floor(this.state.elapsed);
    const index=data.marks.findIndex(([ref,n])=>ref===this.ref&&n===time);
    if(remove&&index>=0)data.marks.splice(index,1);
    else if(!remove&&index<0){
      if(data.marks.length>=100)return this.note('Verwijder eerst een luisterplek.');
      data.marks.push([this.ref,time]);
    }else return;
    if(await this.save(data))this.note(remove?'':'Luisterplek opgeslagen');
  }
  async jump(seconds){
    const {card,ref}=this,{entity}=this.state;
    if(!ref||card.busy)return;
    if(!this.same){
      if(entity!=='local')return;
      card.listPlayback=null;
      await card.play();
    }
    if(this.ref!==ref||this.state.entity!==entity||!this.same||!card.isConnected||!this.state.canSeek)return;
    await card.control('media_seek',entity,{seek_position:Math.min(seconds,this.state.duration)});
  }
  setupRoute(){
    this.trail=get(this.road,'.qs-trail');
    this.lists=get(this.road,'#qs-lists');
    this.lists.onchange=()=>{
      this.selectedList=this.lists.value;
      this.routeKey=null;
      this.card.refresh();
    };
    this.road.ondragstart=e=>{
      const row=e.target.closest('.qs-item');
      if(!row)return;
      this.drag={from:+row.dataset.index,key:this.routeKey};
      e.dataTransfer.effectAllowed='move';
      e.dataTransfer.setData('text/plain',row.dataset.index);
    };
    this.road.ondragover=e=>{
      if(!this.drag)return;
      e.preventDefault();
      for(const row of this.road.querySelectorAll('.qs-item'))row.classList.toggle('over',row===e.target.closest('.qs-item'));
    };
    this.road.ondragend=()=>{
      this.drag=null;
      get(this.road,'.over')?.classList.remove('over');
    };
    this.road.ondrop=e=>{
      const row=e.target.closest('.qs-item');
      if(!row||this.drag?.key!==this.routeKey)return;
      e.preventDefault();
      const data=structuredClone(this.card.libraryState());
      const list=data.lists.find(l=>l.name===this.selectedList);
      list.tracks.splice(+row.dataset.index,0,list.tracks.splice(this.drag.from,1)[0]);
      this.road.ondragend();
      this.save(data).catch(()=>this.note('Opname niet beschikbaar'));
    };
  }
  stopAfter(playing){return this.single&&this.selectedList===playing.name;}
  drawStops(){
    if(!this.rows||!this.trail.clientWidth)return;
    waypoints(this.trail,this.rows,this.active,this.opts.theme);
  }
  refreshRoute(data){
    if(this.road.hidden)return;
    const {card,state}=this;
    // A route is a named Studio list. Never append a selected recording to favourites implicitly.
    const lists=data.lists.filter(l=>l.name);
    const list=lists.find(l=>l.name===this.selectedList)||lists.find(l=>l.name===data.open)||lists[0];
    this.selectedList=list?.name;
    const tracks=list?.tracks||[];
    const playing=!!card.listPlayback&&card.listPlayback.name===this.selectedList;
    // Until the first play, a new route starts at its first stop even after reordering.
    const resume=list&&(list.name===data.open||list.seconds>0)?list.cursor:tracks[0];
    const active=tracks.indexOf(playing?card.listPlayback.ref:resume);
    const key=JSON.stringify([data.revision,this.selectedList,active]);
    const add=this.button('add');
    add.disabled=!this.ref||tracks.includes(this.ref)||this.saving||tracks.length>=150;
    if(this.routeKey!==key){
      this.routeKey=key;
      this.lists.replaceChildren(...(lists.length?lists.map(l=>new Option(l.name,l.name)):[new Option(this.t('Nieuwe afspeellijst'),'')]));
      this.lists.disabled=!list;
      this.lists.value=list?.name||'';
      this.active=active;
      this.rows=tracks.map(id=>{
        const item=card.resolveTrack(id);
        return {id,title:item?.track[1]||this.t('Opname niet beschikbaar'),name:item?.reciter.name||'',seconds:item?.track[3]||0};
      });
      const action=(key,i,label,symbol,disabled=false)=>`<button type="button" data-qs="${key}" data-index="${i}" aria-label="${html(this.t(label)+' · '+this.rows[i].title)}" ${disabled?'disabled':''}>${icon(symbol)}</button>`;
      get(this.road,'.qs-items').innerHTML=this.rows.map(({title,name,seconds},i)=>`
       <div class="qs-item" draggable="true" data-index="${i}">
        <button type="button" data-qs="resume" data-index="${i}" aria-current="${active===i}" ${name?'':'disabled'}>
         <b>${i+1}</b><span><strong>${html(title)}</strong><small>${html(name)}</small></span><time dir="ltr">${state.formatTime(seconds)}</time></button>
        ${action('up',i,'Omhoog','up',i===0)}${action('down',i,'Omlaag','down',i===tracks.length-1)}${action('remove',i,'Verwijderen','close')}
       </div>`).join('');
      this.drawStops();
    }
    const from=Math.max(active,0);
    const remaining=this.rows.slice(from,this.single?from+1:undefined).reduce((sum,r)=>sum+r.seconds,0);
    const played=playing&&this.same?state.elapsed:list?.seconds||0;
    const total=get(this.road,'.qs-total');
    const label=tracks.length?this.t('Resterend')+' · '+state.formatTime(Math.max(0,remaining-played)):this.t('Voeg de eerste opname toe om de route te starten.');
    if(total.textContent!==label)total.textContent=label;
    this.button('startRoute').hidden=!tracks.length||playing;
    this.button('end').hidden=!tracks.length;
  }
  async routeAction(key,i){
    const {card,selectedList:name}=this;
    if(!this.road||this.saving||card.collections.busy||card.busy)return;
    if(key==='add'&&!name){
      if(!this.ref)return;
      const data=structuredClone(card.libraryState());
      const title=this.t('Luisterroute');
      data.lists.push({name:title,tracks:[this.ref],cursor:this.ref,seconds:0});
      this.selectedList=title;
      return this.save(data);
    }
    const id=key==='add'?this.ref:this.rows[i]?.id;
    if(!name||!id)return;
    if(key==='resume'&&!card.resolveTrack(id))return this.note('Opname niet beschikbaar');
    if(key==='resume')this.cancelVerse();
    await card.collections.change(key,id,name);
    card.refresh();
  }
  async action(key,i){
    this.note('');
    switch(key){
      case 'book':this.openBook(this.reading.hidden);break;
      case 'roman':this.roman=!this.roman;this.button(key).setAttribute('aria-pressed',String(this.roman));this.updateBook();break;
      case 'loop':this.loop=!this.loop;this.button(key).setAttribute('aria-pressed',String(this.loop));break;
      case 'clip':return this.playVerse();
      case 'prev':case 'next':return this.moveVerse(this.verse+(key==='next'?1:-1));
      case 'mark':case 'erase':return this.mark(key==='erase',i);
      case 'jump':return this.jump(i);
      case 'route':this.road.hidden=!this.road.hidden;this.button(key).setAttribute('aria-pressed',String(!this.road.hidden));break;
      case 'end':this.single=!this.single;this.button(key).setAttribute('aria-pressed',String(this.single));break;
      case 'startRoute':return this.routeAction('resume',Math.max(0,this.active));
      case 'up':case 'down':case 'add':case 'remove':case 'resume':return this.routeAction(key,i);
    }
    this.card.refresh();
  }
}
