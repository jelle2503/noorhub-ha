// Local, decorative illustrations. Numeric module IDs are the stable catalog keys.
// Geometry is kept independent of the selected color palette and translated labels.
const designs={
 1:['prayer','الصلاة',272,310,50,.69],
 2:['ramadan','رمضان',256,244,34,.655],
 6:['calendar','التقويم',235,243,41,.685],
 10:['night','التهجد',272,273,38,.697],
 14:['friday','الجمعة',254,230,53,.7],
 15:['fast','الصيام',233,259,52,.664],
 3:['studio','القرآن',257,253,45,.690],
 26:['radio','الإذاعة',241,260,46,.706],
 29:['journey','الختمة',247,234,46,.72],
 12:['hifz','الحفظ',248,264,43,.69],
 19:['ayah','آية اليوم',281,273,32,.721],
 27:['alarm','المنبّه',222,222,55,.715],
 4:['hadith','الحديث',266,284,47,.676],
 33:['names','الأسماء الحسنى',243,249,46,.71],
 32:['sirah','السيرة',243,265,51,.659],
 7:['beads','التسبيح',235,299,44,.683],
 31:['adhkar','الأذكار',231,246,37,.722],
 9:['dua','الدعاء',249,253,42,.666],
 24:['library','الأحاديث',228,253,38,.67],
 13:['kids','الأطفال',226,238,37,.692],
 30:['quiz','المسابقة',240,238,41,.674],
 25:['rank','التنافس',240,224,42,.706],
 28:['time','وقت الشاشة',228,237,53,.707],
 22:['path','العلم',273,270,49,.713],
 16:['zakat','الزكاة',230,302,47,.694],
 23:['plant','الصدقة',232,242,43,.688],
 17:['wall','لوحة العرض',248,259,40,.683],
 35:['mushaf','المصحف',251,247,46,.71],
 34:['masjid','المساجد',250,250,42,.66],
 live:['live','البث المباشر',250,256,51,.679],
};
const styles=['line','light','detail','arabic','gold'];
// ink, base, shade, midtone, highlight, metal, glint and optional dark line-art ground
const palettes={
 madinah:['#082f2b','#17483e','#236956','#4b9880','#a0d4b8','#dcb579','#ffdfa0'],
 ramadan:['#070f27','#10213e','#183e68','#366792','#a3cde1','#e6ac64','#fff1c8'],
 makkah:['#100f11','#232123','#493e34','#87653f','#d3ac69','#e2b665','#fff6c2'],
 sand:['#573f28','#faf1de','#bc8c5c','#d4a976','#f4d492','#a05922','#fff1bd'],
};

function colors(preset,v,blend){
 if(['makkah','madinah','ramadan'].includes(preset))return palettes[preset];
 if(preset==='sand'&&v.scheme==='light')return palettes.sand;
 // Adapt ordinary and custom palettes to the active card surface, including auto mode.
 const base=v['card-soft'],ink=v['card-text'],tint=v['card-primary-ink'],metal=v['card-accent-ink'];
 const mix=n=>blend(base,tint,n);
 return [blend(base,ink,.12),base,mix(.16),mix(.34),mix(.78),metal,blend(metal,ink,.45),
   v.scheme==='light'?blend(tint,'#000000',.62):null];
}

const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const fix=v=>Math.round(v*100)/100;
const pt=(r,deg,x=0,y=0)=>[fix(x+Math.cos(deg*Math.PI/180)*r),fix(y+Math.sin(deg*Math.PI/180)*r)];
const star=(n,r,q,phase=-90)=>'M'+Array.from({length:n*2},(_,i)=>pt(i%2?q:r,phase+i*180/n).join(' ')).join('L')+'Z';
const G=(x,y,k,body,rot=0,a=1)=>'<g transform="translate('+fix(x)+' '+fix(y)+') rotate('+rot+') scale('+fix(k)+')" opacity="'+a+'">'+body+'</g>';
const D=(d,fill='none',stroke='none',sw=1,a=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" opacity="'+a+'"/>';
const C=(x,y,r,f,s='none',sw=1,a=1)=>'<circle cx="'+fix(x)+'" cy="'+fix(y)+'" r="'+fix(r)+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'" opacity="'+a+'"/>';
const R=(x,y,w,h,f,r=0,a=1)=>'<rect x="'+fix(x)+'" y="'+fix(y)+'" width="'+fix(w)+'" height="'+fix(h)+'" rx="'+r+'" fill="'+f+'" opacity="'+a+'"/>';
const E=(x,y,rx,ry,f,rot=0,a=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" transform="rotate('+rot+' '+x+' '+y+')" opacity="'+a+'"/>';
const mirror=s=>'<g transform="scale(-1 1)">'+s+'</g>';
const pair=s=>s+mirror(s);
const wheel=(n,fn)=>repeat(n,i=>'<g transform="rotate('+fix(360*i/n)+')">'+fn(i)+'</g>');
const gradient=(id,colors,kind='x')=>{
 const tag=kind==='r'?'radialGradient':'linearGradient';
 return '<'+tag+' id="'+id+'" '+(kind==='y'?'x2="0" y2="1"':'')+'>'+colors.map(([at,col,op=1])=>'<stop offset="'+at+'%" stop-color="'+col+'" stop-opacity="'+op+'"/>').join('')+'</'+tag+'>';
};
const pick=(v,i)=>v[i%v.length];

function draw(key,v,tones,compact,motion='off'){
 const [ink,base,shade,jade,foam,metal,white]=tones,sand=tones===palettes.sand;
 const paper=v===1,close=v===2,script=v===3,illum=v===4;
 const id='nh',symbol=designs[key][0],index=Object.keys(designs).indexOf(String(key));
 // Leave side margins so background-size:cover keeps the star and palms together.
 const small=compact,W=symbol==='dua'?(small?680:1024):(small?406:820);
 const ref=k=>'url(#'+id+k+')';
 const no='none',accent=sand?'#915928':metal,lit=sand?'#764826':white;
 const low=sand?'#e7cc9f':(paper?ink:base),shadow=sand?'#91683b':ink,deep=sand?'#bd8959':shade;
 const br=sand?'#965222':foam;
 const line=illum?metal:(sand?'#aa7039':foam);
 const point=illum?lit:(sand?'#8f592d':metal),hot=ref('gold'),veil=ref('air'),silk=ref('silk'),blade=ref('edge'),tone=ref('shade'),sunlight=ref('lit');
 const glimmer=ref('glow');
 let pulse='';
 const opacity=paper?.14:close?.54:illum?.85:.58;
 let defs=gradient(id+'gold',[[0,accent],[25,lit],[54,accent],[79,lit],[100,accent]])+
   gradient(id+'edge',[[0,line,.12],[20,line,.65],[54,lit],[80,point],[100,line,.2]])+
   gradient(id+'air',[[0,base,0],[35,jade,.32],[84,foam,.27],[100,base,0]])+
   gradient(id+'silk',[[0,base],[21,shade],[50,jade],[77,shade],[100,base]])+
   gradient(id+'shade',[[0,paper?ink:shade],[94,low]],'y')+
   gradient(id+'lit',[[0,white],[46,metal],[100,sand?'#a56d3a':jade]],'y')+
   gradient(id+'glow',[[0,white,.82],[25,metal,.45],[68,metal,.13],[100,metal,0]],'r');
 const L=(d,col=line,a=opacity,t=.82)=>D(d,no,col,t,a);
 const P=(d,fill=deep,a=1,s=line,sw=.75)=>D(d,fill,s,sw,a);
 const H=(x,y,r,a=.53)=>C(x,y,r,glimmer,no,0,a);
 const gl=(x,y,r=3,col=lit)=>G(x,y,r,D('M0-1Q.08-.09 .82 0Q.08.09 0 1Q-.08.09-.82 0Q-.08-.09 0-1',col));
 const tick=(x,y,len,n=60,r=60,a=.66)=>G(x,y,1,wheel(n,j=>D('M0 -'+(r-(j%5===0?len:len*.45))+'V-'+r,no,j%5===0?point:line,j%5===0?.85:.58)),0,a);
 const ring=(x,y,r,col=point,a=.6,t=.75)=>C(x,y,r,no,col,t,a);
 const field=(x,y,rx,ry,n=25,a=.8)=>G(0,0,1,repeat(n,k=>{
   const dx=x+(Math.cos(819*k+index)*rx),dy=y+(Math.sin(31.3*k+index)*ry);
   return k%6?C(dx,dy,k%4*.18+.32,br):gl(dx,dy,2.4+k%3);
 }),0,a);
 const moon=(x,y,r,tilt=-20,col=hot)=>G(x,y,r/20,D('M-3 -20A20 20 0 1 0 19 5A17 17 0 0 1-3 -20Z',col),tilt);
 const blossom=(x,y,k=1,n=8,col=point)=>G(x,y,k,
   wheel(n,j=>D('M0-1.6Q-5-5-2-8L0-10L2-8Q5-5 0-1.6Z',j%2?low:deep,col,.75)+L('M0-3V-7',col,.84,.64))+
   C(0,0,2.6,hot)+C(0,0,1,ink));
 const geom=(x,y,r,n=8,angle=0)=>G(x,y,r/20,
   D(star(n,20,14),deep,point,.72)+D(star(n,17,11.8),low,line,.53)+
   wheel(n,()=>D('M0-16L-3-9L0-6L3-9Z',silk,point,.48))+C(0,0,5.6,point)+C(0,0,3.8,low)+C(0,0,1.8,lit),angle);
 const sprout=(x,y,k,tilt=0)=>G(x,y,k,P('M0 0C-8-17-1-21 7-25Q11-29 10-35Q16-22 6-14Q-1-8 0 0',hot,.92,no)+L('M0-5Q0-17 10-25',ink,.78,.7),tilt);
 const vine=(x,y,k=1,tilt=0)=>G(x,y,k,L('M0 0C22 23 37-41 67-19Q83-7 69 2C54 9 44-13 59-15M14 4Q30 8 38 0Q44-8 53-4M80-9Q88 4 97 1',hot,.92,.89)+
  blossom(58,-14,.68,7)+blossom(30,-7,.45,6)+blossom(79,-6,.43)+
  sprout(14,3,.56,22)+sprout(38,1,.46,100)+sprout(43,-17,.5,34)+sprout(77,-9,.66,36)+
  C(66,-8,2,hot)+C(9,4,1.3,hot)+gl(95,0,3,lit),tilt);
 const branch=(x,y,s,a)=>illum?vine(x,y,s,a):'';
 const curves=(path,n,dy,dx=0,col=line,alpha=.55)=>repeat(n,j=>G(dx*j,dy*j,1,L(path,j===0?point:col,alpha*(1-j/(n*1.35)),j?.7:1.04)));
 const shine=(x,y,r)=>H(x,y,r*3.4,paper?.96:.61)+C(x,y,r,paper?white:hot)+ring(x,y,r+3.4,lit,.6,.54);
 const leaf=(x,y,s,a=0)=>G(x,y,s,D('M0 0Q-2-28 34-32Q8-18 0 0Z',deep,line,.85)+L('M3-6Q12-25 34-32',point),a);
 const cut=(key,d,content)=>{
  defs+='<clipPath id="'+id+key+'"><path d="'+d+'"/></clipPath>';
  return '<g clip-path="'+ref(key)+'">'+content+'</g>';
 };
 const archpath=(x,y,r,b)=>'M'+(x-r)+' '+y+'v-'+b*.54+'q0 -'+b*.26+' '+r+' -'+b*.46+'q'+r+' '+b*.2+' '+r+' '+b*.46+'V'+y+'Z';
 const arch=(x,y,r,b,f=low,s=line,sw=.7)=>D(archpath(x,y,r,b),f,s,sw);
 const windows=(x,y,n,pitch,k=1)=>G(x,y,k,repeat(n,j=>arch(j*pitch,0,pitch*.35,pitch*1.39,shadow,point,.6)+arch(j*pitch,0,pitch*.22,pitch*1.1,j%3===0?metal:jade,no)));
 const finial=(x,y,k=1)=>G(x,y,k,L('M0 0V-10',lit,.95,.8)+C(0,-3,1.45,hot)+C(0,-6,1,lit)+moon(0,-11,2.45,-44));
 const minaret=(x,y,k=1,back=false)=>G(x,y,k,
    P('M-5 4L-4-33L-3-36V-56H3V-36L4-33L5 4Z',back?deep:shadow,1,back?jade:line,.6)+D('M0-55H3L5 0H0Z',jade,no,0,.4)+
    [-54,-36].map((z,j)=>G(0,z,j?1:.85,D('M-7 0H7L3 5H-3Z',low,point,.65)+R(-7,-1,14,1.3,point)+R(-6,-4,12,2.7,shade))).join('')+
    D('M-3.5-58L0-72L3.5-58Z',hot)+R(-.88,-49,1.76,8,lit,1)+R(-1,-30,2,12,point,1)+finial(0,-71,.42),0,back?.57:1);
 const cap=(x,y,k=1,back=false)=>G(x,y,k,
   D('M-29 0C-32-20-9-24 0-36C9-24 32-20 29 0Z',back?deep:(paper?ink:silk),back?jade:hot,.95)+
   (back?'':pair(repeat(4,j=>L('M0-35Q-'+(j*7+6)+'-19 -'+(j*6+4)+' 0',j===3?lit:line,.7,.64))))+
   R(-30,0,60,2,back?shade:hot)+finial(0,-35,.82),0,back?.68:1);
 const palm=(x,y,k=1,turn=0)=>G(x,y,k,D('M-1 0Q6-29-2-49Q8-31 3 0Z',shadow,line,.45)+
  G(-2,-49,1,repeat(8,j=>G(0,0,.83+j%3*.13,D('M0 0Q13-18 30-3Q21-9 13-6L12-8L10-5L8-7L5-3L4-5Z',shadow,line,.48),j*36-132))),turn);
 const ranges=(a,clr,phase=0,rough=1)=>{
   let d='M-520 190V'+a;
   for(let j=0;j<20;j++)d+='q42 '+fix(rough*19*Math.sin(2.4*j+phase))+' 69 '+fix(Math.cos(2.41*j+phase)*rough*13);
   return D(d+'V190Z',clr,point,.44);
 };
 const arcades=(x,y,k,n,roof=true)=>G(x,y,k,repeat(n,j=>G(j*25,0,1,arch(0,0,12,35,deep,line,.75)+arch(0,0,10,31,shadow,point,.75)+
  R(-12.9,-22,2.6,24,hot)+R(-14,-24,5,2,metal)+(roof?D('M-12-19V-38H12V-19Q9-31 0-35Q-9-31-12-19Z',low,point,.7):''))));
 const book=(x,y,k,angle=0)=>G(x,y,k,pair(
   D('M0-1Q-32-22-77-20L-73 14Q-33 10 0 25Z',shadow,point,1.7)+
   D('M0 0Q-37-22-73-25L-70 10Q-31 10 0 21Z',low,hot,1)+
   repeat(4,j=>L('M-1 '+(18-j*1.5)+'Q-31 '+(5-j*1.5)+' -69 '+(7-j*1.4),line,.76,.76))+
   D('M0 14Q-30-2-66 1L-63-31Q-33-30 0-9Z',paper?sunlight:silk,hot,1.12)+
   D('M0 14Q-19-4-47-10L-45-39Q-18-32 0-9Z',paper?white:shade,lit,.85,.82)+
   L('M-43-36Q-19-27-4-10V5Q-16-5-44-13Z',point,.89,.83)+
   G(-24,-17,.62,geom(0,0,9),23)+
   L('M-2 17Q-5-3 0-9',point,.67,.9))+
   D('M0 17L-6 34L-1 31L3 34L6 15Z',hot),angle);
 const pen=(x,y,k,angle=-26)=>G(x,y,k,D('M0 0L13-6L146-6L148 5L13 5Z',silk,hot,.9)+D('M0 0L19-5L15 0L19 4Z',hot)+L('M0 0H10',ink,.9,.8)+
  D('M27-5V5M30-5V5M32-5V5M112-5V5M116-5V5M22-3H144',no,point,.8),angle);
 const lamp=(x,y,k=1,a=0)=>G(x,y,k,
   L('M0-26V-186',point,.95,1)+repeat(6,j=>C(0,-34-j*9,j%2?1.1:1.7,hot))+
   C(0,0,49,glimmer,no,0,paper?1:.68)+
   D('M-17-15Q-12-20-4-23L0-31L4-23Q13-19 17-15Z',tone,hot,1.2)+C(0,-30,2,hot)+
   D('M-13-14L-11 13H11L13-14Z',sunlight,lit,.87)+
   pair(L('M-13 11L-13-8Q-11-13-6-14V14M-5 14V-8L0-13',''+ink,.93,1.8)+
    R(-11,-9,3,21,low,1,.62))+E(0,3,2.6,9,white)+
   R(-17,-16,34,2,hot)+R(-15,13,30,2,hot)+D('M-15 16Q-4 18 0 25Q4 18 15 16Z',tone,hot,.9)+C(0,27,1.65,hot)+
   L('M0 29V38',point,.87)+C(0,39,1.4,lit),a);
 // Keep motion within the cached picture. Static scenes have no animation
 // elements. No frame timers, measurements or SVG IDs in the dashboard DOM.
 const moving=motion!=='off',amount=motion==='lively'?1:.61,period=motion==='lively'?5.4:8.6;
 const timing=(offset=0,speed=1)=>{
  const seconds=period/speed;
  return ' dur="'+fix(seconds)+'s" begin="-'+fix(seconds*((index*.163+offset+2)%1))+'s" repeatCount="indefinite"';
 };
 const easing=n=>' calcMode="spline" keySplines="'+Array(n).fill('.42 0 .58 1').join(';')+'"';
 const tween=(body,type,values,offset=0,speed=1)=>!moving?body:
  '<g><animateTransform attributeName="transform" type="'+type+'" values="'+values.join(';')+'"'+
  timing(offset,speed)+easing(values.length-1)+'/>'+body+'</g>';
 const sway=(body,x,y,angle,offset=0)=>{
  const a=fix(angle*amount),pivot=' '+x+' '+y;
  return tween(body,'rotate',[-a+pivot,a+pivot,-a+pivot],offset);
 };
 const drift=(body,dx,dy)=>tween(body,'translate',['0 0',fix(dx*amount)+' '+fix(dy*amount),'0 0']);
 const glow=(r,core=1.5,star=false)=>H(0,0,r,.96)+H(0,0,r*.56,.86)+
   (core?C(0,0,core,white):'')+(star?gl(0,0,6,white):'');
 const fadeLight=(body,offset,strength=1,short=false)=>{
  const peak=fix(strength*amount);
  const values=short?[0,peak,0,0]:[0,peak,0];
  return '<g opacity="0"><animate attributeName="opacity" values="'+values.join(';')+'"'+timing(offset)+
   (short?' keyTimes="0;.09;.18;1"':'')+easing(values.length-1)+'/>'+body+'</g>';
 };
 const twinkle=(x,y,offset,r=14,core=1.5,star=false)=>G(x,y,1,fadeLight(glow(r,core,star),offset));
 const trace=(d,offset,r=11,star=false)=>fadeLight(
   '<g><animateMotion path="'+d+'"'+timing(offset)+'/>'+glow(r,star?2:1.55,star)+'</g>'+
   '<path d="'+d+'" pathLength="100" fill="none" stroke="'+white+'" stroke-width="1.45" stroke-linecap="round" stroke-dasharray="14 200">'+
   '<animate attributeName="stroke-dashoffset" values="7;-93"'+timing(offset)+'/></path>',offset);
 const sandStream=()=>!moving?L('M0-16V17',lit,.86,1.28):
   L('M0-16V17',lit,.3,.7)+repeat(5,n=>'<circle r="1.12" fill="'+white+'" opacity="'+amount+'">'+
     '<animate attributeName="cy" values="-14;18"'+timing(n*.2,3)+'/></circle>');
 const radioBar=(bar,x,y,n)=>{
  if(!moving||!(x>=128&&x<195||x>287&&x<=352))return bar;
  const a=amount*(.18+.09*Math.sin(n));
  const scales=[1-a,1+a,1-a].map(k=>'1 '+fix(k));
  return G(0,y,1,tween(G(0,-y,1,bar),'scale',scales,n*.093,3+n%3));
 };
 const highlights=()=>{
  if(!moving)return '';
  switch(symbol){
   case 'prayer':return trace('M198 9.05C244.49 8.25 296.16 13.79 357 29',.22,12,true);
   case 'radio':return twinkle(241,32,.32,9);
   case 'calendar':return trace('M204 52A31 31 0 0 1 266 52',.15,10);
   case 'friday':return fadeLight(drift(D('M191 10L207 10L166 79H129Z',white),7,0),.15,.22)+
     twinkle(193,26,.36,16,.85);
   case 'studio':return trace('M173 27Q220 25 256 47Q294 16 331 16',.23,14,true);
   case 'mushaf':return repeat(5,n=>twinkle(190+n*31,24+8*Math.cos(n*1.6),.15*n,9,1.3,true));
   case 'journey':return repeat(7,i=>twinkle(158+i*22,56-6*Math.cos(i*.82)-i*3.1,.28-i*.1,12,1.6,true));
   case 'ayah':return twinkle(281,42,.14,18);
   case 'live':return trace('M197 37L254 28L298 35',.31,9,true);
   case 'library':return repeat(3,i=>twinkle(197+i*18,76-[68,59,46][i]/2,-i*.21,14,2,true));
   case 'path':return trace('M188 75C325 62 211 69 277 54',.24);
   case 'quiz':return twinkle(242.55,63,.01,13,2.6)+twinkle(285,24,.24,10,1.5,true);
   case 'rank':return trace('M216 40H264',.25,10,true);
   case 'names':return twinkle(246,44,.12,16,2.1,true)+twinkle(178,39,.32,9);
   case 'zakat':return trace('M109 71H179',0,10)+trace('M279 57H349',.49,10);
   case 'wall':return fadeLight(drift(D('M220 64L267 15L278 15L230 65Z',white),9,0),0,.25);
   default:return '';
  }
 };
 const sceneMap={
 prayer:()=>{
  const arc='M-350 111C-20 114 57-46 357 29Q443 48 630 42';
  return H(201,51,110,.75)+field(205,16,107,14,16,.47)+
   repeat(17,j=>L('M202 57L'+pt(122,189+j*10,202,57).join(' '),line,.13,.8))+
   ring(201,51,30,line,.36)+ring(201,51,34,point,.3)+shine(201,51,24)+
   ranges(70,deep,8,.95)+ranges(72,low,15,.78)+
   arcades(46,91,.49,9)+arcades(339,90,.5,13)+
   minaret(248,89,.89)+minaret(359,87,.9)+minaret(227,89,.59,true)+minaret(377,89,.64,true)+
   cap(274,71,.52)+cap(334,71,.5)+cap(304,59,1.08)+
   D('M253 88V71H272V60H336V71H355V93Z',shadow,point,.75)+windows(279,81,6,9)+
   arch(305,92,9,24,shade,hot,1.1)+arch(305,93,6,20,sunlight,no)+
   curves('M-488 93Q-80 94 88 71C156 61 235 95 264 86S424 75 785 79',3,5,0,line,.75)+
   L(arc,hot,.76,1.03)+G(0,4,1,L(arc,line,.45))+
   [[60,37],[131,22],[202,14.2],[278,16.3],[353,28]].map(([x,y],j)=>C(x,y,2.1,j===2?lit:low,point,.85)).join('')+
   branch(379,74,.86,-22);
 },
 ramadan:()=>field(218,30,188,47,37,.9)+H(271,15,126,.36)+
  curves('M-466-72Q-44 133 178-14T552-91',3,3,0,line,.8)+
  L('M69-91Q180 80 325-44M292-47Q384 107 574-43',point,.63,.74)+
  repeat(11,j=>G(148+j*13,1+Math.sin(j*.5)*7,.78,j%3?C(0,0,1.5,metal):gl(0,0,4)))+
  moon(292,19,51,-11,hot)+ring(292,19,56,point,.52)+ring(292,19,59,line,.37)+
  G(298,29,1,geom(0,0,8.6),12)+gl(318,21,5)+
  lamp(173,12,.56)+sway(lamp(373,19,.78),373,-9,-3,.14)+lamp(134,20,.49)+sway(lamp(218,32,1.24),218,-7,4.5)+lamp(423,37,.58)+
  branch(137,82,.83,-12)+branch(315,77,.74,0),
 calendar:()=>{
  const moonCycle=(x,y,r,p)=>G(x,y,r/16,ring(0,0,19,point,.56,.67)+C(0,0,15,low,line,.82)+
   (p===0?moon(0,0,14.8,28):p===1?D('M0-15A15 15 0 0 0 0 15Z',hot):p===2?D('M0-15A15 15 0 0 0 0 15Q22 0 0-15Z',hot):shine(0,0,15)),0,.94);
  return H(262,42,92,.42)+field(235,42,149,48,21,.58)+
   repeat(7,n=>ring(219,219,140+18*n,n%3?line:point,.24,.68))+
   G(207,227,1,tick(0,0,10,165,208,.42),4)+
   L('M-350-27C-77-31 16 131 240 50S511-22 701 41',blade,.8,1.2)+
   [[71,73,9,0],[124,73,11,1],[176,67,13,2],[235,52,21,3],[291,32,14,2],[338,17,11,1],[381,7,9,0]].map(([x,y,r,p],j)=>j>3?G(x,y,1,moonCycle(0,0,r,p),180):moonCycle(x,y,r,p)).join('')+
   tick(235,52,4,36,32,.8)+ring(235,52,34,line,.43)+
   branch(282,81,.9,-6);
 },
 night:()=>H(308,26,71,.52)+field(190,32,232,44,74)+
   G(251,-4,1,D('M-110 111L0 22L112 110',jade,no,0,.12))+
   repeat(5,n=>L('M-224 90Q74 '+(108-n*9)+' 188 '+(41-n*9)+'T516 -80',line,.14+n*.04))+
   drift(moon(280,31,20,-31),0,-2.3)+drift(gl(290,27,5),0,-2.3)+ring(280,31,33,line,.36)+
   L('M204 44L242 10L273 4L309 16L363 6',line,.62)+
   [204,242,273,309,363].map((x,j)=>gl(x,[44,10,4,16,6][j],2.65)).join('')+
   ranges(68,deep,6,.83)+ranges(80,shadow,17,1.35)+palm(177,101,.86,-13)+minaret(242,101,.65)+cap(218,81,.54)+R(201,82,36,24,shadow)+
   D('M307-15H770V109H327V59Q326 27 287-5Z',shadow,point,.95)+
   repeat(4,n=>L('M'+(331+n*6)+' 93v-24q0-49-33-71',n===2?line:point,.7))+
   branch(376,86,.95,-96),
 friday:()=>{
   const pulpit=G(290,85,1,
     D('M-70 0L-21-46H20V0Z',tone,hot,1.09)+
     repeat(7,n=>G(-76+n*7,-n*6.2,1,D('M-12 0V-5H11V0Z',deep,line,.77)+R(-13,-6,25,1.2,hot)))+
     D('M-73-1L-14-55V-1Z',silk,point,1.15)+
     D('M-71-15L-16-64V-51L-71-2Z',deep,hot,.88)+
     repeat(6,n=>geom(-66+n*9,-13-n*8,3.8,6))+
     geom(-32,-18,12,8)+R(-76,-21,5,21,hot)+finial(-73,-21,.64)+
     R(-14,-61,32,61,shadow)+R(-10,-57,24,47,deep)+
     arch(2,-9,10,40,low,point)+geom(2,-30,8,8)+
     R(-18,-62,40,3,hot)+D('M-20-63L2-78L24-63Z',tone,hot,1.12)+finial(2,-77,.53)+
     R(-16,-60,3,60,hot)+R(17,-60,3,60,hot)+R(-20,-3,44,3,hot));
   return G(0,0,1,repeat(5,n=>arch(196,100,47+6*n,93+n*7,n===0?silk:no,n%2?line:point,.86)),0,.85)+
    windows(177,79,3,19)+H(185,38,96,.86)+
    D('M209-5L153 110H-20L187 2Z',veil,no,0,.92)+
    repeat(5,n=>L('M-380 '+(63+n*9)+'Q115 89 198 '+(12+n*6),line,.34))+
    G(418,94,1,repeat(4,n=>arch(0,0,59+5*n,108+n*7,no,point,.86)),0,.54)+
    L('M-310 85H760M-190 81H338',point,.76,1.14)+pulpit+lamp(104,27,.56)+branch(360,64,.85,-33);
 },
 fast:()=>H(215,60,130,.65)+shine(211,55,26)+
   repeat(18,n=>L('M'+pt(33,n*10+185,211,55).join(' ')+'L'+pt(n%2?49:71,n*10+185,211,55).join(' '),point,.55,.72))+
   repeat(6,n=>L('M-411 '+(-24+n*6)+'Q44 '+(69+n*3)+' 257 '+(43+n*4)+'T618 -90',line,.29))+
   ranges(64,deep,1,.62)+ranges(73,low,3,1.07)+ranges(82,shadow,4,.86)+
   sway(palm(298,84,1.47,12),298,84,2.4)+sway(palm(329,90,1.06,22),329,90,2.1,.08)+sway(palm(266,77,.76,-10),266,77,3.2,-.08)+
   repeat(6,n=>G(320+n*4,32+n*2,1.1,E(0,0,2.5,5,hot,-17)))+
   L('M-300 85Q111 86 200 72T567 50',hot,.83)+branch(86,77,.84,-18),
 studio:()=>H(248,53,128,.5)+
   repeat(49,n=>{
    const f=n*7-38,b=1+Math.abs(Math.sin(.42*n)+.37*Math.cos(n))*16*(1+Math.sin(n*.23));
    return R(f,48-b*.54,1.8,b,point,.92,.17+n%4*.04);
   })+
   curves('M-431 78C-77 78 21 5 110 44S209 4 269 45S377 21 643 40',6,3,-4,line,.6)+
   curves('M-388 87C39 111 33 64 132 62S214 71 267 60Q370 29 461 6',3,6,0,point,.65)+
   G(256,67,1,pair(D('M-84-5L37 29L31 34L-95-4Z',shadow,hot,1.4)))+
   book(256,58,1.19,-4)+gl(284,12,4)+branch(326,51,.88,-19),
 radio:()=>G(196,101,1,repeat(10,n=>ring(0,0,n*17+27,n%3?line:point,.58,.86)))+
   G(336,1,1,repeat(9,n=>ring(0,0,n*13+42,point,.34,.65)))+
   D('M-410 60Q87 98 212 43T643 2V154H-410Z',tone,no,0,.9)+
   G(0,0,1,repeat(102,n=>{
    const x=n*5.8-105,y=53+Math.cos(n/14)*10,b=(1.03+Math.sin(n*2)*.37)*(5+Math.pow(Math.sin(n*.28),4)*41);
    return radioBar(R(x,y-b*.5,2.15,b,n%4===0?lit:jade,1.1,.89),x,y,n);
   }),0,.85)+
   H(241,42,57,.48)+cap(241,81,1.02)+minaret(199,99,.81)+minaret(282,94,.9)+R(212,82,58,12,shadow)+
   gl(241,32,3.8)+branch(317,20,.63,-2),
 journey:()=>field(201,36,173,47,21,.52)+
   D('M-517 117Q-105-56 116 5Q248 36 298 4Q454-70 753-24V184H-517Z',veil)+
   curves('M-372 112C-29-24 44 14 95 30S226 84 273 42Q307 7 437 4',3,5,-10,line,.5)+
   H(306,29,79,.62)+repeat(7,n=>G(158+22*n,58-6*Math.cos(n*.82)-n*3.1,.62+n*.038,
    D('M-18-22Q-3-27 18-21V20Q-2 14-18 20Z',n===6?sunlight:silk,hot,.94)+
    D('M-14-19Q-1-23 14-18V14Q0 10-14 14Z',n===6?hot:deep,point,.8)+
    geom(0,-3,8.6,8),n*10-32))+
   L('M-310 109Q-38 39 62 44T210 65C313 103 350-33 626 20',hot,.84,1.26)+
   repeat(30,n=>{const x=53+n*11,y=66-Math.cos((x-53)/34)*8.6-Math.max(0,x-250)*.29;return C(x,y,n%5?1.12:2.55,n%5?line:hot,no,0,.88)})+
   G(106,28,.96,geom(0,0,11))+G(372,12,1,geom(0,0,11))+branch(310,86,.9,-15),
 hifz:()=>H(216,67,102,.4)+repeat(4,n=>G(177+n*36,59-3*n,1,arch(0,35,40,77+n*6,deep,line,1)+arch(0,36,34,69+n*6,low,point,.9),0,.87))+
   curves('M-400 59C56 9 110 89 259 48Q402 0 725 92',4,6,0,line,.44)+
   G(255,51,1.08,repeat(6,j=>G(1-j,0,1,D('M-54-29L51-27L48 25L-52 27Z',j===5?shadow:shade,hot,.84),j*7-28))+
    G(-7,-3,1,D('M-50-27H53V26H-50Z',silk,point,1.5)+D('M-46-23H49V22H-46Z',low,point,.65)+
     geom(0,0,19,10)+pair(G(-41,0,1,blossom(0,-18,.54)+blossom(0,17,.5)))+drift(D('M28-27V8L32 2L38 8V-27Z',hot),0,3),7),-5)+branch(312,78,.63,-40),
 ayah:()=>{
   const p='M-366 89Q16 49 66 66Q216 105 283 58Q383-23 646 0';
   return curves(p,5,5,-6,point,.65)+
    G(281,42,1,repeat(3,j=>G(0,0,1,sway(D(star(12,82+j*12,68+j*10),no,line,.55,.37),0,0,3.2),j*4))+
    D(star(12,53,42),silk,hot,1.28)+D(star(12,45,38),low,hot,.76)+
    wheel(12,()=>D('M0-9L-8-30L0-44L8-30Z',silk,hot,.7)+L('M0-12V-40',point,.85,.56))+
    geom(0,0,22,8)+blossom(0,0,1.1,8))+
    repeat(4,n=>L('M-321 '+(35+n*5)+'Q-30 3 216 '+(21+n*6),line,.46,.74))+branch(191,38,.88,167);
 },
 alarm:()=>H(218,87,123,.7)+G(240,112,1,
    repeat(4,j=>ring(0,0,68+j*14,point,.72,1.08))+tick(0,0,14,108,99,.76)+
    wheel(24,()=>D('M0-103L-2-107L0-111L2-107Z',point))+
    sway(D('M-5 0L42-82L2 1Z',hot),0,0,2.1)+L('M0 0L-76-63',lit,.7,1.2))+
    shine(185,65,21)+ranges(82,deep,1,.83)+book(237,75,.61,0)+
    curves('M-400-7Q-41 136 191 80T605 21',3,3,-3,point)+branch(360,64,.55,-30),
 hadith:()=>{
  const trail='M-520-21C-76 6-84 123 206 63C107 85 48-15 182 27C270 55 317 80 690 26';
  return G(0,0,1.02,D(trail,no,jade,10,.21))+L(trail,hot,.8,1.08)+
   curves('M-325 38C51 106-17-20 142 6Q286 37 437 14',3,4,0,line,.38)+
   L('M45 73Q76 86 135 75L150 71L132 78Q122 80 118 80',hot,.92,1.6)+
   repeat(10,j=>C(161+j*4,68+Math.sin(j*23)*4,j%3*.55+.41,accent,no,0,.68))+
   H(245,40,107,.26)+tween(pen(203,63,1.28,-23),'translate',['0 0',[-2.5*amount,1*amount].join(' '),[-5*amount,0].join(' '),[-2.5*amount,-1*amount].join(' '),'0 0'])+
   G(308,56,1,D('M-11-10V-5L-20 1L-16 20Q0 24 16 20L20 1L11-5V-10Z',tone,hot,1.04)+
    E(0,-10,13,3,point)+E(0,-10,10,1.8,ink)+P('M-19 2L0 6L19 2L15 17L0 19L-15 17Z',deep,.76)+
    geom(0,12,6,6)+R(-13,-6,26,1,lit))+
   L('M170 79Q250 73 457 82',blade,.8,1)+branch(365,82,.89,-30);
 },
 names:()=>field(253,39,134,41,33,.5)+(v===0?
   G(246,44,1,ring(0,0,35,point,.92)+ring(0,0,33,line,.85)+
    wheel(12,()=>D('M0-9Q-14-19 0-32Q14-19 0-9',no,point,.85)+L('M0-23V-37',point,.89,.7)+C(0,-39,1.15,point))+
    geom(0,0,16,8)+blossom(0,0,.54,8,point)):
   paper?drift(shine(246,42,27),0,-2.5)+G(246,42,1,
    wheel(24,i=>L('M0-31V-'+(i%2?55:82),point,.47,.65))+
    D('M-42 45V6Q-42-10-24-20Q-5-30 0-39Q5-30 24-20Q42-10 42 6V45H36V6Q36-7 19-16Q5-24 0-33Q-5-24-19-16Q-36-7-36 6V45Z',tone,point,.9)+
    D('M10-17A18 18 0 1 0 16 11A17 17 0 0 1 10-17',hot,point,.65)+gl(12,-5,4,point)):
   drift(shine(246,44,55),0,-2.5)+
   G(246,44,1,ring(0,0,43,point,.65)+ring(0,0,39,line,.52)+
    wheel(16,()=>D('M0-15Q-10-25 0-42Q10-25 0-15',low,point,.73)+L('M0-25V-38',hot,.8))+
    geom(0,0,23,12)+blossom(0,0,.79,8,hot)))+
   vine(155,57,.69,162)+vine(286,45,.86,13)+lamp(178,1,.65)+lamp(329,-12,.74)+
   (illum?G(246,44,1,wheel(32,()=>D('M0-42L-3-47L0-54L3-47Z',hot,point,.55)+C(0,-57,1.6,hot))):'')+
   repeat(3,n=>L('M70 '+(54+n*8)+'Q162 '+(3+n*5)+' 205 '+(40+n*4)+'M288 '+(37+n*3)+'Q354 '+(5+n*10)+' 467 30',line,.5,.75)),
 sirah:()=>field(298,40,109,40,20,.62)+drift(shine(259,39,26),0,-3.2)+
   D('M-400 84L15 70L66 59L89 62L136 25L152 39L214 61L305 24L390 53L562 3V155H-400Z',deep,line,.55,.72)+
   P('M-311 108L80 57L144 72L181 45L192 51L224 36L274 73L315 30L358 52L402 22L561 63V123Z',tone,.93)+
   D('M224 36L201 62L173 69L181 45L192 51ZM315 30L296 71L247 82Z',jade,no,0,.41)+
   P('M-300 97L86 67L172 78L204 58L244 85L271 76L292 83L333 48L384 61L591 11V153Z',shadow,.91)+
   repeat(5,n=>L('M-240 '+(75-n*6)+'Q44 '+(30+n*8)+' 120 '+(47+n*6)+'T325 95',point,.43))+
   G(204,70,.46,repeat(5,n=>R(-26+n*11,-n%3*9-9,11,26,shade))+cap(11,-12,.44)+palm(-37,5,.88))+branch(47,54,.88,4),
 beads:()=>{
   const cord=(t)=>[230+Math.cos(t)*122+Math.sin(t*2)*47,35+Math.sin(2*t+.45)*34+Math.cos(t)*13];
   const loop=Array.from({length:126},(_,j)=>cord(j/125*Math.PI*2).map(fix).join(' ')).join('L');
   return D('M'+loop,no,hot,1.7,.76)+
    curves('M-300 107C61 74 188-1 365 7T679 67',3,6,0,line,.55)+
    repeat(67,n=>{const [x,y]=cord((n+.5)*Math.PI*2/67);return G(x,y,1,C(0,0,4.2,n%11===0?hot:silk,point,.7)+C(-1.5,-1.7,.84,lit)+
      (moving&&n>=39&&n<51?fadeLight(glow(10,2.25),-(n-39)*.069,1,true):''));})+
    G(352,62,1,L('M0 0L-13-4',point,.96,1.26)+D('M0 0H19L24-4L28 0L24 4L19 0Z',hot)+R(2,-3,14,6,hot,3)+
    repeat(12,n=>L('M29 0Q52 '+(n*2-10)+' 80 '+(n*2.7-18),n%3===0?line:point,.8,.86)),-8)+
    branch(29,70,.74,-16);
 },
 adhkar:()=>G(231,43,1,
   repeat(24,j=>G(0,0,1,D('M0 4Q-4 44-106 76Q-34 40 0 4',j%3===0?shade:no,j%3===0?point:line,.7,.5),j*15))+
   D(star(10,48,30),tone,hot,.82)+tween(wheel(10,()=>P('M0-10C-20-20 0-23 0-43Q22-12 0-10',silk,.85,point,.65)),'scale',[1,1+.07*amount,1])+blossom(0,0,1.7,10))+
   G(149,43,1,vine(0,0,.84,163))+vine(304,37,1.25,8)+
   curves('M-400 45Q153 144 218 51T511 65',2,5)+branch(300,75,.72,-14),
 dua:()=>{
   const ground=tones[7]||ink,rim=sand?'#ffda88':'#ffe098';
   // Keep the star in the static artwork. Only its halo changes brightness.
   const starX=249,starY=14.5;
   pulse=G(starX,starY,1,gl(0,0,8.5,sand?'#ffd272':'#fffbea')+C(0,0,16,ref('pulse')));
   defs+=gradient(id+'dusk',[[0,ground,.6],[58,ground,.6],[100,ground,0]],'r')+
     gradient(id+'warm',[[0,'#ffce72',.85],[100,'#ffce72',0]],'r');
   // Palm up, thumb on the outside. Mirror at the little finger to form the cup.
   const hand=D('M-42 91L-36 70C-34 61-46 56-46 44Q-46 39-41 28C-39 24-34 29-35 35Q-31 26-23 17C-19 12-15 14-16 19C-12 12-6 15-9 22C-5 19-1 22-4 30Q1 27 0 36L0 54Q0 62-8 71L-14 91Z',ground,rim,1.55)+
     L('M-16 19Q-24 30-28 41M-9 22Q-16 33-19 44M-4 30Q-9 39-10 48',rim,.94,1.24)+
     L('M-35 35Q-37 41-31 43C-22 46-17 52-16 60M-30 41Q-12 44-1 56',rim,.96,1.35)+
     D('M-61 114L-38 66Q-20 68-7 79L-18 114Z',ground,metal,1.45);
   return H(220,16,115,.59)+repeat(18,j=>L('M249-32L'+pt(230,25+j*8,249,-32).join(' '),j%4===0?point:line,.15+j%3*.06,.84))+
     G(249,1,1,pair(repeat(4,n=>L('M-9 '+(80+n*3)+'C-54 '+(91+n*4)+' -119 8 -226 '+(-9+n*11),n===0?hot:line,.73,.92))))+
     field(220,24,90,32,12,.94)+E(249,50,128,100,ref('dusk'))+
     C(starX,12,20,ref('warm'))+G(starX,starY-7.5,.75,D('M0 0Q1 9 10 10Q1 11 0 20Q-1 11-10 10Q-1 9 0 0',sand?'#ad7424':'#fff3c0'))+
     '<g transform="translate(249 8) scale(1.03 .93)">'+pair(hand)+'</g>'+branch(322,87,1.1,-28);
 },
 library:()=>H(255,24,147,.2)+L('M-270 76H700M-250 80H715',hot,.74,1.23)+
   G(117,76,1,repeat(13,n=>{
    const a=pick([42,51,48,64,68,59,46,74,63,63,51,62,54],n);
    const color=pick([deep,low,silk,tone],n);
    return G(18*n+(n>9?16:0),0,1,
     D('M0 0V-'+(a-2)+'q8-4 16 0V0Z',color,n%2?line:point,.8)+R(2,-a+5,12,1.24,point)+R(2,-a+8,12,.65,line)+
     R(1,-10,14,.9,hot)+R(1,-7,14,.88,hot)+G(8,-a/2,1,n%3?geom(0,0,5,n%2?6:8,5):blossom(0,0,.63)),n>9?17:0);
   }))+
   repeat(3,n=>G(122,76-n*14,1,R(-93,-13,94,12,n%2?deep:shadow,3)+R(-90,-11,82,8,silk,2)+R(-6,-12,1,10,point)+R(-81,-12,1,10,point)+geom(-45,-7,5),n===2?5:0))+branch(68,23,.68,-12),
 kids:()=>field(233,32,159,44,38,.85)+
   G(223,15,1,moon(0,0,37,-35)+gl(12,2,9)+gl(28,-6,4.8))+
   [123,166,268,310,346].map((x,n)=>sway(G(x,[26,43,15,47,25][n],1,L('M0-90V0',hot,.75)+D(star(5,8+n%2*4,4+n%2),n%2?hot:silk,lit,.85),n%2?6:-5),x,-5,n%2?4:-3.3,n*.16)).join('')+
   repeat(3,j=>G(40*j,14*j,1,D('M-324 106Q-20 48 87 76Q98 52 131 67Q175 28 213 73Q249 59 274 76Q331 41 377 69T675 16V142H-370Z',j===0?deep:j===1?low:shadow,j%2?line:point,.9)))+
   branch(288,80,.72,3),
 quiz:()=>G(214,49,1,repeat(7,n=>G(0,0,1,repeat(5,j=>G(0,0,1,geom(61+j*39,0,6+j*2.6,4+j%3*2),0,.22+j*.14)),n*51.43)),0,.75)+
   G(238,40,1.3,D(star(8,38,28),silk,hot,.94)+D(star(8,33,24),low,point,.8)+
   D('M10-7Q13-20-1-20C-19-20-16-5-7 0Q1 3 1 11',no,hot,3.8)+C(1,18,2.4,lit),-8)+
   gl(285,24,7)+gl(206,65,4)+gl(329,68,4)+branch(57,78,.8,-28),
 rank:()=>repeat(6,n=>G(0,n*8,1,D('M-372 149Q10 77 103 78Q146 75 182 25L211 42L242 5L312 56L360 33L445 97V120Z',n===0?jade:n<4?shade:ink,n===0?hot:line,.7,.83)))+
   L('M-10 72Q113 78 172 54T242 5L380 29',hot,.75,1.19)+
   [[133,66,8],[182,32,12],[242,13,15],[307,56,10],[356,33,7]].map(([x,y,r])=>G(x,y,.95,D(star(5,r,r*.49),hot,lit,.55))).join('')+
   G(240,58,1,pair(D('M-24-15H-36Q-33 4-16 6',no,hot,2.2))+P('M-24-18H24C19 1 14 9 2 10V19L18 24H-18L-2 19V10C-15 8-20 1-24-18Z',tone,1,hot,1.22)+geom(0,-6,11))+branch(293,82,1,-7),
 time:()=>G(221,41,1,
   repeat(9,n=>G(0,0,1,L('M-293-70C-215 21-40-7 0 0S156-4 296 70',point,.33),n*3.1-9))+
   pair(repeat(6,n=>L('M-'+(36+n*9)+'-62L-'+(68+n*11)+' 61',line,.32,.6))))+
   G(232,43,1.03,
    P('M-29-32Q-30-16-4-2Q-4 3-10 8Q-29 17-28 34H28Q29 19 9 7Q5 4 4-2Q30-19 29-32Z',low,1,hot,1.25)+
    D('M-23-23H23Q0 1-23-23M-24 30Q0 8 24 30Z',sunlight)+sandStream()+
    pair(R(-36,-33,3,69,hot,1))+R(-42,-36,84,5,hot,1.5)+R(-42,34,84,5,hot,1.5),12)+
   field(250,46,113,33,23,.63)+branch(114,17,.66,36),
 path:()=>H(275,34,103,.65)+ranges(62,deep,3,1.43)+ranges(78,low,5,.97)+
  G(277,55,1,R(-30,-44,60,44,tone)+R(-31,-47,62,3,hot)+repeat(8,j=>R(-30+j*8,-51,4,4,point))+arch(0,0,22,44,deep,hot)+arch(0,0,16,39,sunlight,point)+pair(R(-28,-38,2,39,point)))+
  palm(233,62,.93,-12)+palm(309,63,.68,11)+
  D('M276 54C189 63 342 61 199 73C91 83 178 113-153 86L146 115C270 70 122 95 241 76C330 63 219 62 282 54Z',hot,point,.57)+
  curves('M-372 50Q110 36 208 67T730 10',3,3,0,line,.45)+branch(364,80,.71,-155),
 zakat:()=>{
  const pan=(x,y,n)=>G(x,y,1,
   pair(L('M0 0L-34 40M0 0L-12 42',point,.95,1))+
   repeat(n,j=>G(j===2?15:-8+14*j%25,-j*3.4,1,R(-12,36,23,4,hot,1.5)+E(-.6,36,11.3,1.65,metal)))+
   D('M-36 40Q0 68 36 40Z',silk,hot,1.09)+R(-37,39,74,2,hot,1)+C(0,0,2.4,hot)+C(0,54,1.4,lit));
  return repeat(7,n=>L('M-358 '+(26+n*11)+'Q-73 100 284 '+(23+n*8)+'T598 74',line,.39,.73))+
   H(218,13,121,.54)+G(229,24,1,finial(0,-6,1.12)+D('M0-8L-5 53L-30 60H30L5 53Z',tone,hot,1.2)+
   R(-36,59,72,2,point)+G(0,0,1,pair(D('M0 0Q-28-12-85 0Q-32-3 0 6Z',silk,hot,1)), -5)+
   pan(-85,7,5)+pan(85,-7,1)+geom(0,1,11,8)+geom(0,35,5,6))+
   branch(89,74,.86,191)+branch(347,66,.92,-33);
 },
 plant:()=>{
  const ear=(x,y,k,r)=>G(x,y,k,L('M0 8Q0-45 0-84',hot,.92,1.16)+
   pair(repeat(6,j=>G(0,-27-j*6.6,1-j*.064,
    D('M0-2Q-8-1-11-14Q-3-13 0-2',j%3===0?hot:silk,hot,.68)+L('M-8-10L-15-23',point,.72,.68))))+
   D('M0-62Q-7-70 0-80Q6-68 0-62',hot),r);
  return H(264,36,132,.48)+curves('M-400 12C-48 18 115 131 231 78S388 11 635 10',5,4,1,line,.6)+
   G(228,87,1,pair(repeat(4,n=>G(0,0,.86+n*.14,D('M0 0Q-27-45-105-29Q-47-57 0 0Z',tone,point,.71),6*n-11))))+
   [[150,84,.58,-37],[211,89,.85,-47],[222,91,1,-20],[229,90,1.09,7],[242,92,.96,31],[258,92,.84,56],[324,87,.66,32]].map((a,i)=>sway(ear(...a),a[0],a[1],1.85,-i*.053)).join('')+
   repeat(10,j=>G(223+j*14,84-j%2*4,1,leaf(0,0,.74,j*9)))+
   field(212,16,146,23,22,.86)+vine(127,76,.84,197)+branch(322,62,1,-8);
 },
 wall:()=>{
  const windowpane=(x,y,k,n)=>G(x,y,k,arch(0,23,40,120,shadow,point,1.1)+arch(0,23,35,114,deep,hot,.72)+
   cut('pane'+n,archpath(0,24,31,108),
    R(-36,-90,72,123,silk)+H(3,-45,60,.68)+cap(-12,1,.65)+minaret(18,9,.78)+
    R(-38,-1,76,45,shadow)+repeat(6,j=>L('M-33 '+(-92+j*26)+'l68-68m-68 0l68 68',point,.65,.78))+
    L('M0-95V23M-31-45H31',hot,.81,1.1))+pair(R(-39,-42,5,55,hot,1))+
   geom(0,-45,10,8)+R(-46,2,92,4,hot)+R(-46,7,92,8,low));
  return curves('M-400 30Q-195 67 91 65T621 19',4,6,0,line,.56)+
   repeat(11,n=>G(90+n*41,55,1,D(star(8,27,17),tone,line,.72,.49),4))+
   windowpane(98,66,.54,0)+windowpane(154,72,.72,1)+windowpane(348,72,.72,2)+windowpane(408,66,.54,3)+windowpane(251,77,1.27,4)+
   L('M-300 85L244 87L635 71',hot,.86,1.05)+branch(55,33,.93,-14);
 },
 mushaf:()=>{
  const leaf= D('M0 10Q-27-12-79-8L-71 30Q-34 25 0 46Z',silk,hot,1.3)+
   L('M-87-2L-79 38Q-35 31 0 48M-93 5L-85 45Q-34 36 0 49',point,.9,1.1)+
   repeat(4,n=>L('M-65 '+(1+n*6)+'Q-35 '+(-1+n*6)+'-9 '+(12+n*6),line,.94,1.15));
  return field(258,28,193,78,22,.48)+H(248,44,74,.65)+
   curves('M-315 76Q-120 44 14 64T216 73Q280 92 390 58T615 92',4,4,0,line,.6)+
   G(248,32,1,pair(leaf)+L('M0 10V46',point,.94,1.3)+D('M26-3L26 30L34 23L42 25V-6Z',hot,line,.6))+
   geom(248,18,11,8)+geom(137,37,8,8)+geom(362,37,8,8);
 },
 masjid:()=>{
  const fill=paper?tone:illum?low:base, trim=illum?hot:point;
  const arch=(x,y,k)=>G(x,y,k,D('M-4 0V-8Q-4-11 0-14Q4-11 4-8V0',paper?jade:no,line,.85)+L('M0-12V0',point,.65,.6));
  const tower=x=>G(x,0,1,
   D('M-4 82L-2.8 39L-6 34H-3V23L0 12L3 23V34H6L2.8 39L4 82Z',fill,line,1.15)+
   D('M-3 23L0 12L3 23Z',trim)+L('M0 12V7M-3 23H3M-5 36H5M-3 41H3M0 26V32M0 44V63',point,.93,.95)+C(0,8,1.2,point));
  const waves=repeat(3,j=>{
   const r=9+j*5.7,x=r*.74,y=r*.68;
   return tween(L('M'+(-x)+' '+(-y)+'Q'+(-1.28*r)+' 0 '+(-x)+' '+y+'M'+x+' '+(-y)+'Q'+(1.28*r)+' 0 '+x+' '+y,trim,1-j*.16,1.65),'scale',[1,fix(1+.22*amount),1],.12*j,1.8)
  });
  const wing=G(0,0,1,D('M-83 82V64H83V82Z',fill,line,.85)+L('M-84 61H84M-84 82H84',trim,.95,1.2)+repeat(14,i=>arch(-78+i*12,81,.98)));
  return G(250,5.3,.88,
    repeat(4,i=>L('M-225 '+(63+i*6)+'Q-145 '+(12+i*9)+' -89 '+(58+i*4)+'T20 69T159 '+(51+i*8),line,.31,.8))+
    field(0,34,120,33,24,.52)+ring(0,65,58,line,.24)+ring(0,65,61,point,.33)+
    gl(-79,25,3,point)+gl(73,35,3.8,point)+gl(-31,32,2.4,line)+gl(36,20,2.6,line)+
    tower(-52)+tower(52)+wing+
    D('M-29 82V57H29V82Z',fill,line,1.1)+
    D('M-27 56C-30 41-9 40 0 27C9 40 30 41 27 56Z',paper?silk:fill,line,1.35)+
    L('M-17 56Q-19 45 0 27Q19 45 17 56M-6 56Q-7 44 0 27Q7 44 6 56',point,.89,.86)+
    L('M-30 56H30M-31 59H31M0 27V20',trim,1,1.5)+
    repeat(4,j=>arch([-23,-14,14,23][j],81,1.13))+
    D('M-8 82V73Q-8 67 0 62Q8 67 8 73V82Z',paper?hot:jade,point,1.15)+L('M0 65V82',line,.9)+
    G(0,18,1,waves+C(0,0,3.3,trim)+ring(0,0,4.7,line,.72))+
    L('M-101 82H101M-72 85H72',trim,.85,1.05));
 },
 live:()=>{
  const kaba=G(254,17,1,
   D('M0 0L-58 11V61L0 74L44 62V9Z',sand?'#543622':ink,point,1.02)+
   D('M0 0L44 9V62L0 74Z',sand?'#302417':'#091619',point,.65)+
   D('M-58 11L-11 0H0L-58 12Z',low,point,.72)+
   D('M-58 18L0 9L44 16V21L0 15L-58 23Z',hot)+
   L('M-58 25L0 17L44 23M-58 21L0 12L44 18M-58 57L0 67L44 58',accent,.85,.67)+
   repeat(7,j=>G(-53+j*8,21-j*1.14,1,D('M-3.1 0L0-1.6L3.1-.85L1 1L-2 1.6Z',shadow)+C(0,8,1.02,point)))+
   repeat(5,j=>G(4.5+j*8,12.6+j*1.18,1,E(0,0,2.4,1.09,ink,6)+C(0,9,.97,point)))+
   D('M8 28L24 29V58L8 61Z',hot,point,.6)+L('M10 31L22 32V56L10 58ZM16 31V57',ink,.8,.93)+
   C(16,39,3,ink,point,.82)+C(16,39,1.7,lit)+L('M0 15V70',point,.67,.67));
  return field(218,15,155,28,21,.63)+H(245,42,128,.5)+
   ranges(41,deep,5,.95)+ranges(62,low,7,.62)+moon(210,14,9,-25)+gl(218,11,2.5)+
   minaret(145,62,.76)+minaret(169,61,.64)+minaret(329,64,.85)+minaret(347,63,.68)+
   arcades(-72,59,.43,56)+arcades(-73,84,.63,39)+
   curves('M-422-12Q-37 108 245 75T624 41',3,4,0,line,.67)+
   G(251,83,1,repeat(6,j=>E(0,j*6,181-j*16,6.1,j%2?deep:shadow,0,.78)))+
   kaba+branch(77,40,.64,190)+branch(362,39,.63,-25);
 }

 };

 const [,,focal,near,hh,place]=designs[key];
 const mid=script?(small?.62:.53):small?.685:place;
 const detailScale=symbol==='dua'?1.16:1.52;
 const k=(close?detailScale:paper?1.085:illum?.982:1)*(small?.82:1);
 const tx=mid*W-(close?near:focal)*k,ty=44-k*(close?hh:44);
 const fadeAt=small?45:26;
 defs+=gradient(id+'fade',[[0,base,1],[fadeAt-7,base,.98],[fadeAt+6,base,.67],[fadeAt+18,base,0],[88,base,0],[100,base,.4]])+
   gradient(id+'soft',[[0,base],[32,base],[69,paper?jade:shade],[95,low],[100,base]])+
   gradient(id+'ar',[[0,base,0],[small?42:52,base,0],[small?60:68,base,.9],[87,base,.92],[100,base,.43]]);
 const sky=paper?R(0,0,W,88,ref('soft'))+E(mid*W,hh,Math.min(W*.46,260),121,glimmer,0,.81)+
  G(tx,ty,k,D('M-400 210Q136-40 608-2L653-126Q-36-25-400 210Z',veil,no,0,.79)+
   repeat(3,n=>G(n*-50,6*n,1,D('M-262 130Q180-50 664 8V-67Q80-16-262 130Z',jade,no,0,.15))),0,.84):
  R(0,0,W,88,ref('soft'),0,illum?.3:.54);
 const drawing=sceneMap[symbol]()+highlights();
 const accentArt=illum?G(tx,ty,k,field(focal-54,36,166,45,39,.63)+
    [0,4,8].map((n,j)=>gl(focal-128+n*8,18+10*Math.cos(index*2+n),j===1?3.5:2.6)).join('')):'';
 const gilded=illum?G(tx,ty,k,
   G(focal-118-25*(index%3),pick([91,3,42,14,84],index),1,
    wheel(pick([16,12,10,14,8],index),j=>G(0,0,j%2?.81:1,
     D('M0-12C-23-20-10-47 0-58C10-47 23-20 0-12ZM0-57L-9-67L0-85L9-67Z',j%2?deep:shadow,point,.72)+
     D('M0-20Q-11-34 0-49Q11-34 0-20Z',silk,point,.71)+
     C(0,-67,1.83,lit)+L('M0-11V-46',point,.85,.86)))+
    geom(0,0,21,pick([10,8,6],index)),index*18,.64)+
    G(focal+100,pick([8,58,79],index),.9,vine(0,0,1.28,8-index%4*11),0,.62),0,.82):'';
 const work=sky+gilded+G(tx,ty,k,drawing,0,(paper?.97:close?.76:script?.58:illum?.9:.82)*.94)+accentArt+
    R(0,0,W,88,ref('fade'))+(script?R(0,0,W,88,ref('ar')):'')+
    L('M0 87.3H'+W,blade,illum?.98:.75,1.4);

 const image=(body,paints)=>{
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="88" viewBox="0 0 '+W+' 88"><defs>'+paints+'</defs><g stroke-linejoin="round" stroke-linecap="round">'+body+'</g></svg>';
  return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
 };
 // Match the exact framing of the scene, including compact and detail views.
 return {scene:image(work,defs),pulse:pulse&&image(G(tx,ty,k,pulse,0,script?.35:1),
   gradient(id+'pulse',[[0,'#fff9ce',.8],[36,'#ffdb78',.52],[76,metal,.15],[100,metal,0]],'r'))};
}

// Cache the current palette per panel. A header image never inserts hundreds
// of SVG elements or duplicate paint-server IDs into the Home Assistant DOM.
export class ModuleBanners {
 images=new Map();
 palette(preset,v,blend,artPigment,illustration){
  const next=colors(preset,v,blend);
  // Prayer Journey keeps its own palette, including the original signature colours.
  const art=illustration?colors('custom',illustration,blend).map(c=>c&&artPigment(c)):next;
  if(String(this.tones)===String(next)&&String(this.artTones)===String(art))return;
  this.images.clear();
  this.tones=next;
  this.artTones=art;
 }
 paint(node,motion='off'){
  const {banner:key,art:style}=node.dataset;
  if(!Object.hasOwn(designs,key)||!styles.includes(style))return;
  const compact=node.clientWidth<480;
  // The Dua light is already a CSS layer, synchronized with the panel.
  if(key==='9'||!['calm','lively'].includes(motion))motion='off';
  const tones=key==='1'?this.tones:this.artTones;
  const slot=key+':'+style+':'+compact+':'+motion;
  if(node.dataset.paint===slot&&this.images.has(slot)&&node._nhTones===tones)return;
  if(!this.images.has(slot)){
   if(this.images.size>=72)this.images.clear();
   this.images.set(slot,draw(key,styles.indexOf(style),tones,compact,motion));
  }
  const {scene,pulse}=this.images.get(slot);
  node.style.setProperty('--module-scene',scene);
  if(pulse)node.style.setProperty('--nh-dua-light',pulse);
  else node.style.removeProperty('--nh-dua-light');
  node.dataset.paint=slot;node._nhTones=tones;
 }
 label(id){
  return designs[id]?.[1]||'';
 }
}
