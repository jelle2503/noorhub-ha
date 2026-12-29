// The five illustrations share one heading. Keep paths stable during sensor updates.
export const compass=`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
  <circle cx="16" cy="16" r="13"/>
  <path d="M22 9 18.5 18.5 10 23 13.5 13.5Z"/>
  <path fill="currentColor" d="M22 9 18.5 18.5 13.5 13.5Z"/></svg>`;
const kaba=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">
  <path fill="#191a1b" d="M-19-14 3-20 19-13V13L-2 20-19 13Z"/>
  <path fill="#3b3631" d="M-19-14-2-7V20L-19 13Z"/>
  <path fill="#5a5042" d="M-19-14 3-20 19-13-2-7Z"/>
  <path fill="none" stroke="#f4cb77" stroke-width="3" d="M-19-8-2-1 19-7"/>
  <path fill="#d4ae62" d="M2 3 8 1V12L2 14Z"/>
  <path stroke="#b8995c" stroke-width="1" d="M-17-4-4 1M11 0 17-2"/></g>`;
const ticks=(count,rad,major)=>Array.from({length:count},(_,i)=>`<path d="M0 -${rad}v${i%major?5:12}" stroke="currentColor" stroke-width="${i%major?1:1.75}" opacity="${i%major?.48:.93}" transform="rotate(${i*360/count})"/>`).join('');
const disc=points=>`<div class="q-sun"></div><svg class="q-dial" viewBox="-170 -170 340 340">
 <g fill="none" stroke="var(--gold)">
  <circle r="157"/>
  <circle r="151" opacity=".4"/>
  <circle r="108" stroke-width=".8" opacity=".6"/></g>
 <g data-cardinals>${ticks(120,146,10)}${points.map((l,i)=>`<g data-bearing="${i*45}"><text text-anchor="middle" y="5" font-size="${i%2?10:15}" opacity="${i%2?.68:1}" fill="currentColor">${l}</text></g>`).join('')}</g>
<path d="M-7 -164H7L0 -150Z" fill="var(--accent)"/>
 <g stroke="var(--gold)" opacity=".55" fill="none">${Array.from({length:8},(_,i)=>`<path transform="rotate(${i*45})" d="M0-85Q12-55 22-50L0-28-22-50Q-12-55 0-85Z"/>`).join('')}</g>
<g data-rotate>
  <path d="M0 -97 16 0 0 74-16 0Z" fill="var(--surface)" stroke="var(--gold)"/>
  <path d="M0 -98 16 0 0-9-16 0Z" fill="var(--accent)"/>
  <path d="M0 -98V-9L16 0Z" fill="var(--gold)"/>
  <circle r="11" fill="var(--surface)" stroke="var(--gold)" stroke-width="2"/>
  <circle r="5" fill="var(--accent)"/>
 <g data-upright="-126">
  <circle r="21" fill="var(--surface)" stroke="var(--gold)"/>${kaba(0,0,.68)}</g></g></svg>`;
const ribbon=(arch=false)=>{
 const c=arch?'#fff9e6':'var(--accent)';
 return `<svg viewBox="0 0 320 107">
 <g stroke="${c}" fill="none">
  <path opacity=".6" d="M0 64H320"/>${Array.from({length:41},(_,i)=>`<path d="M${160+(i-20)*7.85} 65v${i%3?5:10}" opacity=".68"/>`).join('')}<path stroke-width="2" d="M160 73v12M154 83l6-8 6 8"/>
  <circle cx="160" cy="36" r="24" stroke-dasharray="3 4"/></g>
 <g data-rail>
  <circle r="21" fill="${arch?'#fbf2da':'var(--bg)'}" stroke="var(--gold)"/>${kaba(0,0,.76)}<path d="M-4 24h8L0 30Z" fill="${c}"/></g>${arch?'':`<g fill="currentColor" opacity=".7" text-anchor="middle" font-size="11"><text x="19" y="96">−180°</text><text x="160" y="99">0°</text><text x="299" y="96">+180°</text></g>`}</svg>`;
};
const rug=()=>`<svg class="q-rug" viewBox="-170 -170 340 340">
<g opacity=".47" fill="none" stroke="var(--gold)">
  <circle r="160" stroke-dasharray="2 7"/>
  <path stroke-dasharray="3 5" d="M0-163V163M-155 0H155"/>
  <path stroke-width="2" d="M-6-151 0-159 6-151"/></g>
<g data-rotate><rect x="-84" y="-116" width="172" height="242" rx="3" fill="#0001"/><rect x="-87" y="-122" width="174" height="244" rx="3" fill="var(--rug)"/>
<g fill="none" stroke="#f2d394">
${[0,180].map(a=>`<g transform="rotate(${a})">${Array.from({length:43},(_,i)=>`<path stroke-width="2" d="M${i*4-84} -122v-8"/>`).join('')}</g>`).join('')}
<rect x="-82" y="-117" width="164" height="234"/><rect x="-68" y="-103" width="136" height="206"/>
${[0,180].map(a=>`<g transform="rotate(${a})">${Array.from({length:21},(_,i)=>`<path d="M75 ${-115+i*11}l4 5-4 5-4-5Z"/>`).join('')}${Array.from({length:12},(_,i)=>`<path d="M${-66+i*12} -115l5 5-5 5-5-5Z"/>`).join('')}</g>`).join('')}
<path d="M-59 94V-39Q-55-64-33-68Q-8-75 0-93Q8-75 33-68Q55-64 59-39V94Z" stroke-width="2"/>
<path d="M-48 83V-36Q-47-57-25-61L0-78 25-61Q47-57 48-36V83Z" opacity=".55"/>
<g transform="translate(0 25)" opacity=".74">${Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30})" d="M0-40 7-14 0-5-7-14Z"/>`).join('')}<circle r="3" fill="#f2d394"/></g></g>${kaba(0,-38,.93)}</g></svg>`;
const arrow=()=>`<svg viewBox="-150 -150 300 300" width="100%" height="100%">
  <circle r="137" fill="var(--surface)"/>
 <g stroke="var(--gold)" fill="none" stroke-width="2">
  <path d="M-6-128 0-134 6-128"/>
  <path opacity=".45" d="M0-119V117" stroke-dasharray="2 6"/></g>
 <g data-rotate>
  <path fill="var(--accent)" d="M0 -82 65 84 0 55-65 84Z"/>
  <path fill="var(--gold)" d="M0-82 65 84 0 55Z"/>
 <g data-upright="-102">${kaba(0,0,.74)}</g></g></svg>`;

export function picture(design,points){
 switch(design){
  case 'rose': return disc(points);
  case 'strip': return `<div class="q-strip">${ribbon()}</div>`;
  case 'arch': return `<div class="q-arch"><div>${ribbon(true)}</div></div>`;
  case 'arrow': return arrow();
  default: return rug();
 }
}

// SVG coordinates stay physical (clockwise), even inside an RTL dialog.
export function instrument(root){
 const rotate=root.querySelector('[data-rotate]'),upright=root.querySelector('[data-upright]');
 const cardinals=root.querySelector('[data-cardinals]'),names=root.querySelectorAll('[data-bearing]');
 const rail=root.querySelector('[data-rail]');
 return (turn,heading)=>{
  rotate?.setAttribute('transform',`rotate(${turn})`);
  upright?.setAttribute('transform',`translate(0 ${upright.dataset.upright}) rotate(${-turn})`);
  rail?.setAttribute('transform',`translate(${160+turn*.75} 36)`);
  cardinals?.setAttribute('transform',`rotate(${-heading})`);
  for(const name of names){
   const angle=Number(name.dataset.bearing);
   name.setAttribute('transform',`rotate(${angle}) translate(0 -121) rotate(${heading-angle})`);
  }
 };
}
