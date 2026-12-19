import {ProfileUI} from './profiles.js';
// Only anonymous turn points and selected profile IDs are submitted. Names and typed answers stay here.
(()=>{
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const topics={mix:'Van alles',faith:'Koran',stories:'Profeten',worship:'Aanbidding',sunnah:'Hadieth'};
const types={choice:'Kies één antwoord',truth:'Klopt het?',many:'Kies twee antwoorden',word:'Open vraag',talk:'Praat samen'};
const letters='ABCD';
const check='<path d="m5 12 4 4L19 6"/>';
const symbols={
  star:'<path fill="currentColor" d="M12 2l2.8 6.2L22 9l-5.3 4.8 1.6 7.2-6.3-3.6L5.7 21l1.6-7.2L2 9l7.2-.8Z"/>',
  back:'<path d="M19 12H5m7-7-7 7 7 7"/>',next:'<path d="M5 12h14m-7-7 7 7-7 7"/>',
  check,stop:'<path d="m6 6 12 12M6 18 18 6"/>',pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  light:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9Zm1 4h4"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01"/>',
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14"/>',
  muted:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  logo:'<path d="M3 21h18m-16-3V9q0-3 7-7 7 4 7 7v9m-11 0v-7q0-2 4-4 4 2 4 4v7"/>'
};
const icon=(name,size=19)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;
const sparkle=(x,y,n=1)=>`<path fill="currentColor" transform="translate(${x} ${y}) scale(${n})" d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10"/>`;
const moon='<path fill="#ffcd69" d="M39 7a25 25 0 1 0 18 36A24 24 0 0 1 39 7"/>';
const art={
 mix:moon+sparkle(45,24,1.3)+sparkle(29,36,.59)+sparkle(56,10,.5),
 faith:'<path fill="#985a39" d="M10 15 44 6l11 6v41l-35 7-10-6Z"/><path fill="#fffdf3" d="m11 14 32-6 10 5-33 6Z"/><path fill="#0b7262" d="m19 19 36-7v41l-36 7Z"/><path fill="none" stroke="#fdd37d" stroke-width="2" d="m23 22 28-5v32l-28 6Z"/><path fill="#ffcd69" d="m37 24 4 6 6 3-6 4-4 9-4-7-6-2 6-5Z"/><path fill="#dc6a4b" d="M24 13v13l3-4 4 2V12Z"/>',
 stories:'<path fill="#c15f38" d="M4 35h56L48 52H17Z"/><path d="M30 7v29" stroke="#794233" stroke-width="4"/><path fill="#28736e" d="M26 10 9 31h17Z"/><path fill="#fffdf5" d="M34 12v19h20Z"/><path fill="#ed9343" d="M32 6h17l-5 5 5 4H32Z"/><path stroke="#25879a" stroke-linecap="round" stroke-width="5" d="M5 52q6 6 13 0t14 0 14 0 13 0" fill="none"/>',
 worship:'<path fill="#28736e" d="M4 57V26h8v31M52 57V26h8v31"/><path fill="#ea9558" d="M8 11 2 25h12Zm48 0-6 14h12ZM16 36q-5-14 16-23 21 9 16 23Z"/><path d="M32 13V6" stroke="#ad722a" stroke-width="3"/><path fill="#145155" d="M13 57V35h38v22Z"/><path fill="#ffdf91" d="M25 57V46q7-11 14 0v11ZM17 41h4v11h-4zM43 41h4v11h-4z"/>',
 sunnah:'<path fill="#236e71" d="M3 20q11-2 29 7 16-9 29-7v32q-14-1-29 5-14-6-29-5Z"/><path fill="#fffaf1" d="M7 16q17 0 25 8 11-8 25-8v30q-17 0-25 7-8-7-25-7Z"/><path stroke="#e7b577" stroke-width="2" d="M32 25v28"/><path fill="#eb7456" d="M32 38C-4 14 23 0 32 13c9-13 36 1 0 25"/>',
 palm:'<path fill="#b87139" d="M25 57q10-14 6-36h6l-1 36Z"/><path fill="#188466" d="M33 21Q14 1 5 28q12-7 20-3Q6 29 12 46q9-14 20-15 13 1 20 15 7-15-13-21 11-5 20 3Q51 2 33 21"/>',
 star:'<path fill="#ffbc47" stroke="#e08627" stroke-width="2" d="m32 5 9 18 19 2-14 14 4 19-18-10-18 10 4-19L4 25l19-2Z"/>',
 sun:'<circle fill="#ffae58" cx="32" cy="32" r="17"/>'+Array.from({length:8},(_,i)=>`<path transform="rotate(${45*i} 32 32)" d="M32 5v5" stroke="#ed8839" stroke-width="5" stroke-linecap="round"/>`).join(''),
 heart:'<path fill="#de695c" d="M32 57Q-5 33 8 16q11-12 24 2 13-14 24-2 13 17-24 41"/>',
 cloud:'<path fill="#74b4d7" d="M18 47C-6 47 4 21 16 24c3-20 31-20 33 2 18 1 15 21 1 21Z"/>'
};
function picture(key){return `<svg aria-hidden="true" viewBox="0 0 64 64" width="50" height="50" style="color:#f39426">${art[key]}</svg>`;}
function skyline(lit=0,total=6){
 const tower='<path fill="#115052" d="M-6 0v-55h-4v-5h4v-13l6-14 6 14v13h4v5H6V0Z"/><path stroke="#eabe72" stroke-width="3" d="M0-86v-9M-10-59h20M0-66v-6"/>';
 const arch='<path d="M0 0V-11Q0-17 6-21Q12-17 12-11V0Z"/>';
 if(total>18){lit=lit===total?18:Math.max(1,Math.floor(lit*18/total));total=18;}
 const scale=Math.min(1,10/total);
 const windows=Array.from({length:total},(_,i)=>`<g transform="translate(${258-6*scale+(i-(total-1)/2)*15*scale} 172) scale(${scale} 1)" fill="${i<lit?'#ffdb84':'#27585c'}">${arch}</g>`).join('');
 return `<svg class="sky" aria-hidden="true" viewBox="0 0 440 185" fill="none" style="color:#ffdc88">
  <defs><radialGradient id="glow"><stop stop-color="#ffe2a8" stop-opacity=".7"/><stop offset="1" stop-color="#ffce96" stop-opacity="0"/></radialGradient></defs>
  <circle cx="282" cy="121" r="121" fill="url(#glow)"/>
  <g transform="translate(282 11) scale(.93)">${moon}</g>
  ${[[82,74,.66],[125,40,.44],[175,19,.78],[205,66,.73],[245,28,.41],[334,35,.6],[371,21,.4],[409,68,.8],[308,85,.6]].map(p=>sparkle(...p)).join('')}
  <path fill="#40827e" d="M0 186q92-97 201-64Q365 56 458 107v79Z"/>
  <path fill="#286969" d="M26 185q100-65 175-41Q319 73 453 130v55Z"/>
  <g transform="translate(130 173) scale(.86)">${tower}</g><g transform="translate(332 151) scale(1.13)">${tower}</g>
  <path fill="#17605a" d="M149 151q-9-20 31-41 37 20 29 41ZM307 152q-6-25 39-48 38 22 32 48Z"/>
  <path fill="#f3b473" d="M206 135C185 95 241 88 258 63c18 26 73 38 52 72Z"/>
  <path fill="#cb7656" d="M258 64q48 37 24 70h28c21-34-34-46-52-70"/>
  <path stroke="#ffdc8a" stroke-width="3" d="M258 65V52M207 126h103"/><circle fill="#ffdc8a" cx="258" cy="52" r="3.5"/>
  <path fill="#0c3f41" d="M78 185q45-32 89-27v-22h24v-5h134v5h22v20q47-4 100-31v60Z"/>
  <path d="M183 138h150" stroke="#e7b678" stroke-width="3"/>${windows}
  <g transform="translate(135 177) scale(-1.6 1.6) translate(-32 -57)">${art.palm}</g><g transform="translate(352 86) scale(1.8)">${art.palm}</g>
  <path fill="#093837" d="M16 185q77-35 179-10 182 18 245-47v57Z"/>
 </svg>`;
}

const points=n=>n===1?'1 punt':n+' punten';
const crown=`<svg aria-hidden="true" class="crown" viewBox="0 0 64 42">
 <path fill="#f3a02f" d="M5 10 20 19 32 3 44 19 59 10 53 34H11Z"/>
 <path fill="#ffda67" d="M5 10 23 25 32 3 41 25 59 10 52 33H12Z"/>
 <path fill="#fff1a0" d="M32 3v30H12L5 10l18 15Z"/>
 <path fill="#ed8845" d="m32 18 5 6-5 5-5-5Z"/>
 <g fill="#ffcd55"><circle cx="5" cy="10" r="4"/><circle cx="59" cy="10" r="4"/><circle cx="32" cy="4" r="4"/><rect x="10" y="34" width="44" height="6" rx="3"/></g>
</svg>`;
function festival(){
 const lantern=(x,y,n=1)=>`<g transform="translate(${x} ${y}) scale(${n})">
  <path stroke="#d3ae6d" stroke-width="1.5" d="M0 -160V0M0 53v12"/>
  <path fill="#ffca68" d="M0 -2Q-4 5-13 9L-8 14H8L13 9Q4 5 0-2M-12 45 0 56 12 45Z"/>
  <path fill="#ffce72" d="M-9 13H9L14 28 9 44H-9L-14 28Z"/>
  <path fill="#fff0b0" d="M-4 13H4L7 28 4 44H-4L-7 28Z"/>
  <path stroke="#faae4d" stroke-width="3" d="M-12 13H12M-12 44H12"/>
  <circle cy="64" r="2.5" fill="#ffc771"/></g>`;
 return `<svg aria-hidden="true" class="festive" viewBox="0 0 760 220">
  ${lantern(52,34)}${lantern(115,9,.68)}${lantern(708,34)}${lantern(645,9,.68)}
  ${[[40,164,.8],[100,97,.62],[142,48,.46],[196,26,.8],[252,88,.43],[300,22,.38],[437,18,.38],[497,80,.72],[557,43,.4],[608,76,.8],[680,124,.45],[738,175,.75]].map(p=>sparkle(...p)).join('')}
  ${Array.from({length:35},(_,i)=>`<circle cx="${(i*249+3)%756}" cy="${(i*39+12)%216}" r="${i%2?.9:1.55}" opacity=".57"/>`).join('')}
 </svg>`;
}
const periodNames={week:'Deze week',month:'Deze maand',all:'Aller tijden'};
const rankingCSS=`
 [data-quiz-ranking]{container-type:inline-size}
 .quiz-periods{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:4px;gap:3px;border-radius:14px;background:color-mix(in srgb,currentColor 7%,transparent)}
 .quiz-periods button[data-quiz-period]{background:transparent;color:inherit;min-width:0;min-height:42px;padding:5px 2px;border:1px solid transparent;border-radius:11px;line-height:1.2;font-size:14px;font-weight:600;white-space:normal;cursor:pointer}
 .quiz-periods button[data-quiz-period]:hover{border-color:currentColor}
 .quiz-periods button[data-quiz-period][aria-pressed=true]{background:var(--quiz-active,#076557);color:var(--quiz-ink,#fff);font-weight:750}
 .quiz-periods button[data-quiz-period]:focus-visible{outline:2px solid currentColor;outline-offset:2px}
 .quiz-span{margin:10px 0;text-align:center;font-size:14px;font-weight:600}
 @container (max-width:330px){.quiz-periods button[data-quiz-period]{font-size:12px}.quiz-span{font-size:13px}}
`;
function periodLabel(starts,period){
 if(period==='all')return 'Sinds de eerste quiz';
 const start=new Date(starts?.[period]+'T00:00:00Z');
 if(!Number.isFinite(start.getTime()))return periodNames[period];
 const options={month:'long',year:'numeric',timeZone:'UTC'};
 if(period==='month')return start.toLocaleDateString('nl-NL',options);
 const end=new Date(start);
 end.setUTCDate(end.getUTCDate()+6);
 const fmt=new Intl.DateTimeFormat('nl-NL',{...options,day:'numeric'});
 return fmt.formatRange?fmt.formatRange(start,end):fmt.format(start)+' – '+fmt.format(end);
}

const style=`
 ${rankingCSS}
 :host{display:block;color-scheme:light;--green:#076557;--ink:#123b39;--line:#d7e4dc;--muted:#466762;font:16px/1.48 "Segoe UI",system-ui,sans-serif;letter-spacing:normal;color:var(--ink);text-align:left}
 [hidden]{display:none!important}
 *,*::before,*::after{box-sizing:border-box}
 dialog,section{width:min(850px,96vw);background:#fffef9;color:var(--ink);border:0;border-radius:26px;box-shadow:0 20px 70px #002f3240;margin:auto;padding:0;overscroll-behavior:contain}
 main:fullscreen,dialog.quiz-expanded,section.quiz-expanded{
  background:#fffef9;color:var(--ink);width:100%;height:100dvh;max-height:100dvh;max-width:none;margin:0;
  overflow:auto;overscroll-behavior:contain;border-radius:0;padding-inline:max(20px,calc((100vw - 1060px)/2))}
 dialog.quiz-expanded,section.quiz-expanded{position:fixed;inset:0;z-index:10000}
 main:fullscreen nav,.quiz-expanded nav{padding-top:max(18px,env(safe-area-inset-top))}
 button[data-do=fullscreen]{display:none}
 @media(min-width:600px) and (min-height:500px),(min-width:960px) and (pointer:fine){
  button[data-do=fullscreen]{display:inline-flex}
 }
 button[data-do=fullscreen][aria-pressed=true]{display:inline-flex}
 dialog{max-width:100vw;max-height:94dvh;overflow:auto}dialog::backdrop{background:#071d2ad9}
 section{margin:clamp(12px,4vh,56px) auto}
 main{padding:0 32px 28px}
 nav,.row,.end,.bar,.actions,.pill,.brand,.controls,button,.badge{display:flex;align-items:center;gap:10px}
 nav,.bar,.controls,.end{justify-content:space-between}
 nav{padding:17px 0;flex-wrap:wrap}
 .brand{font-size:18px;font-weight:800;letter-spacing:-.4px}.brand i{background:var(--green);color:#fff3cb;padding:7px;display:grid;border-radius:15px 15px 7px 7px}
 button,input,select{font:inherit;color:inherit;min-width:0}
 button,select,input{background:white;border:1.5px solid var(--line);border-radius:14px;padding:10px 15px}
 button,select{cursor:pointer;min-height:44px;font-weight:650;font-size:15px;justify-content:center;line-height:1.3}
 button svg{flex-shrink:0}button:disabled{opacity:.52;cursor:default}
 button:hover:enabled,summary:hover{border-color:var(--green);background:#f1faf3}
 button:active:enabled{transform:translateY(1px)}
 button:focus-visible,summary:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #bc691e;outline-offset:3px}
 h1,h2,h3,p{margin:0}h1:focus,h2:focus{outline:none}
 h1{font-size:clamp(32px,5.6vw,46px);letter-spacing:-1.55px;line-height:1.1;font-weight:800}
 h2{font-size:clamp(23px,3.8vw,31px);line-height:1.24;letter-spacing:-.7px}h3{font-size:18px;letter-spacing:-.25px}
 small,.sub{color:var(--muted);font-size:14px}.sub{margin-top:5px}
 .hero{margin:0;position:relative;overflow:hidden;padding:28px 30px;background:linear-gradient(112deg,#064943 0%,#135856 47%,#18415a 86%);border-radius:21px;color:white}
 .hero p{margin-top:10px;max-width:49%;color:#e1f3eb;line-height:1.5}
 .hero>*:not(.sky){position:relative}
 .sky{position:absolute;bottom:0;right:0;width:54%}
 .label{display:block;text-transform:uppercase;letter-spacing:1.65px;font-size:12px;color:#ffdb91;font-weight:750;margin-bottom:8px}
 .main{background:var(--green);border-color:var(--green);color:white;min-height:49px;font-size:16px;padding:12px 23px}
 .main:hover:enabled{background:#074741;border-color:#074741}
 .bare{background:none;color:var(--green);border-color:transparent;padding:9px}
 .topics{display:grid;grid-template-columns:repeat(auto-fit,minmax(106px,1fr));gap:10px;margin-top:12px}
 .topic{flex-direction:column;border:2px solid transparent;position:relative;background:var(--pastel);gap:4px;padding:12px 4px}
 .topic:hover:enabled{background:var(--pastel)}
 .topic[aria-pressed=true]{border-color:var(--green);box-shadow:0 2px 0 var(--green)}
 .tick{display:grid;background:var(--green);color:white;padding:2px;border-radius:50%;position:absolute;top:7px;right:7px}
 .pad{margin-top:23px}
 .setup{display:flex;gap:20px;flex-wrap:wrap;margin-top:22px;justify-content:space-between}
 .round-size{min-width:0;flex:0 1 auto}
 .custom-count{display:inline-flex;align-items:center;gap:7px;color:var(--muted);font-size:14px}
 .round-size input{width:78px;min-height:44px;margin:0;padding:7px 8px;font-size:16px;text-align:center;border-color:#94b3aa}
 .round-size input[aria-invalid=true]{border-color:#b44f1c}
 #round-note{display:block;margin-top:6px}
 .board .source{margin-top:12px;padding-top:12px;border-top:1px solid #d5e0d9}
 .effect-toggle{font-size:14px;gap:6px;padding:8px 11px;background:#edf7ef;color:var(--green)}
 .effect-toggle[aria-pressed=false]{background:white;color:var(--muted)}
 .lit.win::before{content:'';display:var(--nh-glow-display,block);position:absolute;inset:0;background:linear-gradient(100deg,transparent 20%,#fff5b866 50%,transparent 80%);animation:var(--nh-extra-animation,glow .7s ease-out both)}
 .lit.win b{display:flex;gap:8px;align-items:center}
 .lit.win b svg{flex-shrink:0;animation:var(--nh-extra-animation,spark .65s ease-out both);filter:drop-shadow(0 0 6px #ffc94a88)}
 @keyframes glow{from{transform:translateX(-105%)}to{transform:translateX(105%)}}
 @keyframes spark{0%{transform:scale(.45) rotate(-35deg)}55%{transform:scale(1.55) rotate(12deg)}100%{transform:scale(1)}}
 @media(prefers-reduced-motion:reduce){.lit.win::before,.lit.win b svg{animation:none}.lit.win::before{display:none}}
 .track.long{gap:0;background:#dfeae3;border-radius:6px;overflow:hidden}.track.long span{flex:none}
 @media(max-width:500px){
  nav .controls{max-width:100%;flex-wrap:wrap}
  .round-size .seg button{min-width:38px;padding-inline:9px}
  .round-size input{width:65px}
  .custom-count{font-size:13px;gap:9px}
  .round-size .seg{gap:4px}
 }
 .setup h3{margin-bottom:10px}
 .seg{gap:6px;flex-wrap:wrap}.seg button{min-width:50px}
 .seg [aria-pressed=true],.option[aria-pressed=true]{color:#065044;background:#daf2e7;border-color:var(--green)}
 .end{padding-top:18px;border-top:1px solid var(--line);margin-top:24px;flex-wrap:wrap}
 .end .main{min-width:213px}.end>.sub{max-width:450px}
 .note{font-size:12px;color:#64756c;text-align:center;padding-top:16px}
 .roles{display:flex;gap:9px;align-items:center;flex-wrap:wrap;background:#f4f6ee;padding:11px;border-radius:14px;margin-top:15px}
 .pill{gap:5px;font-weight:600;font-size:14px}.pill svg{width:26px;height:26px}
 .track{display:flex;gap:5px;margin:12px 0 23px}.track span{height:8px;border-radius:6px;background:#dfeae3;flex:1}
 .track .on{background:#198576}.track .now{background:#efac49}
 .board{background:#f6f7ed;padding:23px;border-radius:21px}
 .bar{flex-wrap:wrap}.badge{gap:7px;font-size:14px;font-weight:650;color:var(--green)}
 .board h2{margin:12px 0 4px}.actions{flex-wrap:wrap;margin-top:15px}
 .choices{display:grid;gap:10px;margin-top:16px}
 .option{justify-content:flex-start;padding:12px;gap:12px;font-size:17px;text-align:left;overflow-wrap:anywhere}
 .option b{border-radius:11px;background:#eef2e7;min-width:36px;height:36px;display:grid;place-items:center}
 .option[aria-pressed=true] b{color:white;background:var(--green)}
 .many{grid-template-columns:repeat(2,minmax(0,1fr))}
 form{margin-top:15px}label{font-weight:600}input{width:100%;margin-top:8px;padding:15px;font-size:18px}
 .hint,.box{margin-top:16px;padding:16px 19px;border-radius:16px;background:#fff0d0;color:#69421f}
 .box{background:#e2f5e9;color:#12534a;padding:22px;animation:var(--nh-card-animation,open .34s ease-out)}
 .box h3{margin-top:8px;font-size:22px}.box p{margin:10px 0}
 .source{font-size:14px;display:flex;align-items:center;gap:7px;font-weight:650;color:var(--green)}
 details{border-bottom:1px solid var(--line);padding:10px 0}summary{cursor:pointer;font-weight:600;padding:7px 0}
 details p{margin:6px 0}.review{margin-top:17px}
 .blank{padding:42px 10px;text-align:center}.blank p{margin:14px auto;max-width:440px}.blank .actions{justify-content:center}

 .roster{background:#f4f6ee;border-radius:17px;padding:17px}
 .people,.roles,.guest{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
 .people button,.roles button{padding:7px 10px;max-width:100%}
 .people [aria-pressed=true]{background:#daf2e7;border-color:var(--green)}
 .guest{align-items:flex-end}.guest label{flex:1 1 190px;font-size:14px}
 .guest input{padding:10px;font-size:16px;margin-top:4px;height:44px}
 .roles{padding:0;background:transparent}
 .roles button{border:0}.roles small{font-size:12px}
 bdi{overflow-wrap:anywhere;min-width:0}
 .pill{min-width:0;gap:7px}.pill>svg,.pill .nh-person-icon{flex-shrink:0;width:31px;height:31px}
 .nh-person-icon{overflow:hidden;display:inline-grid;place-items:center;border-radius:50%;background:var(--avatar-bg)}
 .nh-person-icon svg{width:100%;height:100%}
 .lit{background:#0b504d;color:#ffdf91;position:relative;overflow:hidden;padding:13px 15px;border-radius:16px;margin-top:16px;min-height:84px;display:flex;align-items:center}
 .lit .sky{width:197px}.lit b{position:relative;max-width:52%;font-size:15px}


 .family-rank{margin-top:16px;border:1px solid var(--line);border-radius:16px;background:white;padding:5px 15px}
 .family-rank summary{display:flex;align-items:center;gap:8px;list-style:none;padding:10px 0;color:var(--green)}
 .family-rank summary::-webkit-details-marker{display:none}
 .family-rank summary svg{color:#db962d}
 .family-rank summary::after{content:'';margin-inline-start:auto;border-right:2px solid;border-bottom:2px solid;width:9px;height:9px;transform:rotate(45deg);margin-right:5px}
 .family-rank[open] summary::after{transform:rotate(225deg)}
 .family-rank table{border-collapse:collapse;width:100%;font-size:15px;font-variant-numeric:tabular-nums}
 .family-rank td,.family-rank th{border-top:1px solid var(--line);text-align:right;padding:10px 8px;vertical-align:middle}
 .family-rank th:first-child{text-align:left}
 .family-rank thead th{color:var(--muted);font-size:13px;font-weight:600}
 .family-rank td{font-weight:750;width:16%}
 .rank-player{display:grid;grid-template-columns:22px 36px minmax(0,1fr);align-items:center;gap:9px;text-align:left}
 .rank-player .nh-person-icon{height:36px;width:36px}
 .rank-player small{display:block;font-weight:400;font-size:12px}
 .rank-number{color:var(--muted);text-align:center}
 .leader{background:#fff5da}.leader .rank-number{color:#9a5c04}
 .family-rank .sub{padding:5px 0 10px}.save-warning{display:flex;flex-wrap:wrap;gap:10px;align-items:center;color:#874b1e}
 [data-save-status]:not(:empty){margin-top:14px;color:var(--green);font-size:14px}
 @media(max-width:500px){
  .family-rank{padding:5px 9px}.family-rank table{font-size:14px}.family-rank th,.family-rank td{padding:8px 3px}
  .family-rank thead th{font-size:12px}.rank-player{grid-template-columns:15px 26px minmax(0,1fr);gap:4px}
  .rank-player .nh-person-icon{height:26px;width:26px}
 }
 .rules{display:flex;align-items:flex-start;gap:12px;padding:15px 0 0;max-width:100%}
 .rules>svg{flex:none;width:36px;height:36px}.rules p{margin:3px 0}
 .turn{max-width:100%;flex-wrap:wrap;gap:7px}.turn .pill{max-width:100%}
 .total,.earned{display:inline-flex;align-items:center;gap:5px;border-radius:20px;padding:5px 10px;color:#684412;background:#fff0c8;font-size:14px;font-weight:700}
 .total svg,.earned svg{width:17px;height:17px}
 .earned{animation:var(--nh-card-animation,appear .38s ease-out)}
 .score-note{color:var(--muted);font-size:14px;font-weight:600}
 .standings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(204px,100%),1fr));gap:7px;margin:12px 0}
 .standing{background:#f2f6ef;border-radius:12px;padding:9px 11px;display:flex;gap:7px;align-items:center;font-size:14px}
 .standing b{margin-left:auto;white-space:nowrap}.standing small{font-weight:650}
 .podium{
  position:relative;isolation:isolate;overflow:hidden;text-align:center;padding:26px 5% 0;
  background:radial-gradient(ellipse at 50% 104%,#2c8a78 0%,transparent 73%),linear-gradient(170deg,#103248,#0d4c50 85%);
  color:#fffef8;border-radius:22px;container-type:inline-size
 }
 .podium .label{margin-bottom:5px}.podium h1{font-size:clamp(29px,5vw,41px);letter-spacing:-1.3px}
 .podium .subtitle{margin:8px 0 0;color:#daeee7;font-size:15px}
 .festive{position:absolute;inset:0 auto auto 0;color:#ffdd8a;fill:#fff0bf;width:100%;z-index:-1}
 .podium:before,.podium:after{content:"";position:absolute;z-index:-1;bottom:-50px;left:-15%;width:67%;height:39%;background:#0b4444aa;transform:rotate(12deg);border-radius:100% 100% 0 0}
 .podium:after{left:58%;height:46%;transform:rotate(-13deg);background:#07383b88}
 .stage{margin:47px auto 0;display:flex;align-items:flex-end;justify-content:center;gap:6px;max-width:635px}
 .place{flex:1;min-width:0;max-width:45%;--width:76px;--height:84px;animation:var(--nh-card-animation,appear .45s ease-out)}
 .place:only-child{max-width:94%}
 .gold{--metal:#ffd672;--shade:#e8a43a;--rim:#fff0aa;--edge:#945319;--height:116px;--width:94px}
 .silver{--metal:#cfdfec;--shade:#89a2b9;--rim:#f6fcff;--edge:#344f6c}
 .bronze{--metal:#f5b484;--shade:#cf7951;--rim:#ffd6b6;--edge:#7f3c21;--height:61px}
 .stage.three .silver{order:-1}
 .medallists{display:flex;flex-wrap:wrap;justify-content:center;align-items:start;gap:27px 5px}
 .medallist{grid-template-columns:minmax(0,1fr);min-width:0;flex:0 1 100%;max-width:100%;display:grid;justify-items:center;gap:8px}
 .shared .medallist{flex-basis:calc(50% - 3px);--width:61px}
 .place:only-child .medallist{flex-basis:calc(33.33% - 5px)}
 .medallist bdi{font-size:clamp(15px,2.7cqw,20px);line-height:1.15;font-weight:750;max-width:100%}
 .ring{position:relative;display:grid;place-items:center;aspect-ratio:1;width:min(var(--width),95%);border-radius:50%;
  background:linear-gradient(140deg,var(--rim),var(--metal),var(--shade));box-shadow:0 4px 15px #081c2861,0 0 0 4px #ffffff18;padding:4px}
 .gold .ring{box-shadow:0 4px 20px #061f3040,0 0 0 5px #ffe08f25,0 0 36px #ffcf6657}
 .ring .crown{position:absolute;bottom:94%;width:49%;filter:drop-shadow(0 3px 1px #46372133)}
 .ring .nh-person-icon,.ring>svg:not(.crown){width:100%;height:auto;aspect-ratio:1;border:2px solid #13484b;border-radius:50%}
 .ring>svg:not(.crown){background:#fff7de;padding:8%}
 .pod-score{font-size:15px;color:var(--rim);font-weight:700;margin:5px auto 19px;line-height:1.25}
 .step{position:relative;margin:0 auto;height:var(--height);background:linear-gradient(120deg,var(--metal) 8%,var(--shade));color:var(--edge);
  border-top:3px solid var(--rim);border-radius:4px 4px 0 0;font-weight:900;font-size:clamp(25px,6cqw,38px);display:flex;justify-content:center;align-items:flex-start;padding-top:7px}
 .step::before{content:"";position:absolute;bottom:100%;height:12px;inset-inline:0;background:var(--rim);clip-path:polygon(5% 0,95% 0,100% 100%,0 100%)}
 .step::after{content:"";position:absolute;inset:4px;background:linear-gradient(125deg,#fff1,transparent 30%,#fff3 30% 31%,transparent 31% 36%,#fff2 36% 47%,transparent 47%);border:1px solid #ffffff54;border-bottom:none;border-radius:4px}
 .step svg{color:var(--edge);margin-top:.34em;opacity:.5;width:.75em}
 .podium.empty{padding-bottom:26px}
 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
 @keyframes appear{from{transform:translateY(12px);opacity:.2}}
 @media(prefers-reduced-motion:reduce){.place,.earned{animation:none}}
 @container(max-width:500px){
  .podium h1{font-size:clamp(23px,7cqw,31px);padding:0 14%}
  .podium .subtitle{font-size:14px}
  .stage{gap:4px;margin-top:38px}
  .place{--width:18cqw;--height:65px}.gold{--width:22cqw;--height:90px}.bronze{--height:47px}
  .medallist bdi{font-size:14px}.medallist{gap:6px}
  .shared .medallist{flex-basis:100%;--width:15cqw}
  .place:only-child .medallist{flex-basis:calc(50% - 3px);--width:19cqw}
  .stage:has(.shared){flex-wrap:wrap;row-gap:20px}
  .stage:has(.shared) .gold{order:-2;flex-basis:100%;max-width:100%}
  .stage:has(.shared) .step{height:43px;border-radius:4px}
  .stage:has(.shared) .place:not(.gold):last-child:nth-child(2){max-width:100%}
  .stage:has(.shared) .medallists{row-gap:13px}
  .stage:has(.shared) .gold .medallists{row-gap:22px}
  .stage:has(.shared) .shared .medallist{flex-basis:calc(33.33% - 5px)}
  .stage.three .shared:not(.gold) .medallist{flex-basis:calc(50% - 3px)}
  .pod-score{font-size:13px}.step{padding-top:2px}
 }
 @keyframes open{from{transform:translateY(5px);opacity:.2}}
 @media(prefers-reduced-motion:reduce){.box{animation:none}}
 @media(max-width:670px){
 main{padding:0 16px 18px}.hero{padding:22px 18px}.hero p{max-width:65%;font-size:14px}
 .sky{width:56%;right:-6%}.topics{grid-template-columns:repeat(3,1fr);gap:7px}
 .topic{padding:9px 2px;font-size:14px}.topic svg[width="50"]{width:42px;height:42px}
 .tick{top:3px;right:3px}nav{gap:4px;padding:12px 0}.brand{font-size:16px;gap:5px}
 nav button{padding:8px;font-size:14px}.controls{gap:4px}.end>.main{width:100%}.end{margin-top:18px;gap:12px}
 .setup{gap:15px}.pad{margin-top:17px}.board,.box{padding:16px}.many{grid-template-columns:1fr}
 .option{font-size:16px;padding:9px}.seg button{padding:9px 11px}.actions{gap:5px}
 }
 @media(max-width:470px){
 section,dialog{width:100%;border-radius:0;margin:0;min-height:100dvh;max-height:100dvh}section{max-height:none}
 .lit .sky{width:53%}.lit{min-height:70px}.lit b{font-size:13px}.roster{padding:12px}.guest button{flex-grow:1}
 .hero{padding-bottom:85px}.hero p{max-width:100%;margin-top:6px}.sky{width:220px;right:-4px}
 .hero .label{margin-bottom:6px}.label{font-size:11px}
 .brand i{padding:5px}.brand svg{width:18px;height:18px}.brand{font-size:15px}
 nav button{padding:7px}.controls span{display:none}.seg button{min-width:45px}
 .topic{font-size:13px}.board .bar{gap:4px}.badge{font-size:13px}.bar small{font-size:13px}
 }
`;

const turnIcons=['mix','palm','star','sun','heart','cloud'];
const colors={mix:'#e2eff7',faith:'#fff1d2',stories:'#e5f4ed',worship:'#f0efd8',sunnah:'#fce7df'};
const plain=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/^(de|het|een) /,'');
const answer=q=>[].concat(q.answer).join(' · ');
const source=q=>q.ref.startsWith('B')?'Sahih al-Bukhari '+q.ref.slice(1):'Koran '+q.ref;
function shuffled(rows){
 const out=rows.slice();
 for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
// Least recently seen first. Within a batch of unseen cards, alternate themes and formats.
function draw(pool,n,seen){
 const left=shuffled(pool),deck=[],counts=new Map();
 const score=q=>[seen.get(q.id)||0, (counts.get(q.topic)||0)+(counts.get(q.kind)||0), +(deck.at(-1)?.kind===q.kind)];
 const rank=(a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2];
 while(deck.length<n&&left.length){
  const best=left.reduce((a,b)=>rank(score(a),score(b))<=0?a:b);
  left.splice(left.indexOf(best),1);deck.push(best);
  for(const key of [best.topic,best.kind])counts.set(key,(counts.get(key)||0)+1);
 }
 return deck;
}
const btn=(a,t,cls='',attrs='')=>`<button type="button" class="${cls}" data-do="${a}" ${attrs}>${t}</button>`;
const pick=(a,t,v,sel,cls='')=>btn(a,t,cls,`data-value="${v}" aria-pressed="${sel===v}"`);
const ref=(q,live=false)=>`<div class="source"${live?' id="quiz-source"':''}>${icon('book')}${escape(source(q))}</div>`;
class FamilyQuiz extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'});}
 open({rows,standalone=false,speech=false,profiles=[],board=null,saveRound=null,refreshBoard=null}){
  if(!Array.isArray(rows)||!rows.length){this.remove();return;}
  this.rows=rows;this.speech=speech;this.standalone=standalone;
  this.topic='mix';this.length=Math.min(6,rows.length);this.pass=false;this.requested=this.length;this.awards=[];
  this.board=board;this.saveRound=saveRound;this.refreshBoard=refreshBoard;this.period="week";
  this.people=profiles.map(({id,name,avatar},i)=>({id,name,avatar:Number.isInteger(avatar)?avatar:i}));
  this.icons=new ProfileUI();this.chosenPeople=[];this.guestName='';this.turns=null;this.restoreRotation();
  this.state='setup';this.lang='nl';this.dir='ltr';
  this.shadowRoot.innerHTML=`<style>${style}</style><${standalone?'section':'dialog'} aria-label="Gezinsquiz"><main></main></${standalone?'section':'dialog'}>`;
  this.main=this.shadowRoot.querySelector('main');
  this.main.addEventListener('fullscreenchange',()=>this.syncFullscreen());
  this.main.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&this.container.classList.contains('quiz-expanded')){
    e.preventDefault();this.toggleFullscreen();
   }
  });
  this.main.onclick=e=>{
   const period=e.target.closest('button[data-quiz-period]')?.dataset.quizPeriod;
   if(period){this.period=period;this.showPeriod();return;}
   const b=e.target.closest('button[data-do]');
   if(b&&b.type!=='submit'&&!b.disabled)this.act(b.dataset.do,b.dataset.value);
  };
  if(board&&refreshBoard){
   this.main.addEventListener('toggle',e=>{if(e.target.matches('.family-rank[open]'))this.syncBoard();},true);
   this.boardTimer=setInterval(()=>this.syncBoard(),30000);
  }
  this.main.onsubmit=e=>{
   e.preventDefault();
   if(this.state==='setup'&&this.pass)this.addGuest();else this.submit();
  };
  this.container=this.main.parentElement;
  if(!standalone){
   this.container.oncancel=e=>{
    if(this.container.classList.contains('quiz-expanded')){e.preventDefault();this.toggleFullscreen();}
   };
   this.container.onclose=()=>this.remove();this.container.showModal();
  }
  this.render();
 }
 disconnectedCallback(){
  clearInterval(this.boardTimer);this.quiet();
  if(this.audio){this.audio.close().catch(()=>{});this.audio=null;}
 }
 quiet(){if(this.reading){window.speechSynthesis?.cancel();this.reading=false;}}
 voice(){return this.speech&&window.speechSynthesis?.getVoices().find(v=>v.localService&&/^nl(?:-|$)/i.test(v.lang));}
 read(){
  const voice=this.voice();if(!voice)return;
  this.quiet();
  const msg=new SpeechSynthesisUtterance([source(this.q),this.q.prompt,...this.options].join('. '));
  msg.voice=voice;msg.lang=voice.lang;msg.rate=.88;this.reading=true;
  msg.onend=msg.onerror=()=>{this.reading=false;};window.speechSynthesis.speak(msg);
 }
 pool(key=this.topic){
  return this.rows.filter(q=>(key==='mix'||q.topic===key)&&(!this.pass||q.kind!=='talk'));
 }
 get players(){return this.pass?this.chosenPeople.length:1;}
 get maxPeople(){return Math.min(6,this.pool().length);}
 avatar(p){return p.guest?picture(turnIcons[p.avatar%turnIcons.length]):this.icons.icon(p.avatar);}
 person(p){return `<span class="pill">${this.avatar(p)}<bdi>${escape(p.name)}</bdi></span>`;}
 player(i){return this.person(this.chosenPeople[i]);}
 addGuest(){
  const name=this.guestName.trim().replace(/\s+/g,' '),field=this.main.querySelector('[name="guest"]');
  if(!name||this.people.concat(this.chosenPeople).some(p=>p.name.toLocaleLowerCase('nl')===name.toLocaleLowerCase('nl'))){
   field.setCustomValidity(!name?'Vul een roepnaam in.':'Deze naam staat er al. Kies een andere roepnaam.');field.reportValidity();return;
  }
  if(this.players>=this.maxPeople)return;
  this.chosenPeople.push({name,guest:true,avatar:turnIcons.findIndex((_,i)=>!this.chosenPeople.some(p=>p.guest&&p.avatar===i))});
  this.guestName='';this.resizeRound();
  this.render({action:'guest'});
 }
 // Only question IDs, in display order. Never store players, typed answers or scores here.
 restoreRotation(){
  this.seen=new Map();this.serial=0;this.effects=true;
  try{
   this.effects=localStorage.getItem('noorhub-quiz-muted')!=='1';
   const previous=JSON.parse(localStorage.getItem('noorhub-quiz-order-v1')||'[]');
   if(Array.isArray(previous))for(const id of previous.slice(-1000)){
    if(typeof id==='string'&&/^[a-z0-9-]{1,80}$/.test(id))this.seen.set(id,++this.serial);
   }
  }catch{/* Offline browsers can disable storage. */}
 }
 remember(id){
  this.seen.delete(id);
  this.seen.set(id,++this.serial);
  try{localStorage.setItem('noorhub-quiz-order-v1',JSON.stringify([...this.seen.keys()].slice(-1000)));}catch{}
 }
 fullscreenButton(){
  const expanded=this.shadowRoot.fullscreenElement===this.main||this.container.classList.contains('quiz-expanded');
  const label=expanded?'Volledig scherm verlaten':'Volledig scherm';
  const lines=expanded?'M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6':'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6';
  return btn('fullscreen',`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="${lines}"/></svg>`, 'bare',
    `aria-label="${label}" aria-pressed="${expanded}" title="${label}"`);
 }
 syncFullscreen(){
  const old=this.main.querySelector('[data-do=fullscreen]');
  if(!old)return;
  const focused=this.shadowRoot.activeElement===old;
  old.outerHTML=this.fullscreenButton();
  if(focused)this.main.querySelector('[data-do=fullscreen]').focus({preventScroll:true});
 }
 async toggleFullscreen(){
  if(this.shadowRoot.fullscreenElement===this.main){
   await document.exitFullscreen().catch(()=>{});
  }else if(this.container.classList.contains('quiz-expanded')){
   this.container.classList.remove('quiz-expanded');
  }else{
   // A modal dialog itself cannot enter fullscreen. Keep the current round in its main element.
   try{await this.main.requestFullscreen();}
   catch{this.container.classList.add('quiz-expanded');}
  }
  this.syncFullscreen();
 }
 soundButton(){
  return btn('effects',icon(this.effects?'sound':'muted',18)+`<span>Geluid ${this.effects?'aan':'uit'}</span>`,'effect-toggle',
    `aria-label="Geluid bij een goed antwoord" aria-pressed="${this.effects}" title="Geluid bij een goed antwoord"`);
 }
 enableAudio(){
  if(!this.effects)return;
  try{
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context)return;
   this.audio??=new Context();
   if(this.audio.state!=='running')this.audio.resume().catch(()=>{});
  }catch{/* Visual feedback also works without audio support. */}
 }
 reward(){
  this.enableAudio();
  const ctx=this.audio;
  if(!this.effects||!ctx)return;
  // A single short bubble pop with a smooth attack and decay. No recording or network.
  try{
   const tone=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
   tone.frequency.setValueAtTime(460,now);
   tone.frequency.exponentialRampToValueAtTime(1050,now+.085);
   gain.gain.setValueAtTime(0,now);
   gain.gain.linearRampToValueAtTime(.14,now+.012);
   gain.gain.exponentialRampToValueAtTime(.0001,now+.26);
   tone.connect(gain);gain.connect(ctx.destination);
   tone.onended=()=>{tone.disconnect();gain.disconnect();};
   tone.start(now);tone.stop(now+.27);
  }catch{/* Audio is optional. */}
 }
 toggleEffects(){
  this.effects=!this.effects;
  try{
   if(this.effects)localStorage.removeItem('noorhub-quiz-muted');
   else localStorage.setItem('noorhub-quiz-muted','1');
  }catch{}
  this.main.querySelector('[data-do="effects"]').outerHTML=this.soundButton();
  this.main.querySelector('[data-do="effects"]').focus({preventScroll:true});
  if(this.effects)this.reward();
 }
 get step(){return this.pass?Math.max(2,this.players):1;}
 get maxTurns(){return Math.floor(this.pool().length/this.step);}
 get ready(){return !this.pass||this.players>=2&&this.players<=this.maxPeople;}
 roundSizes(){
  const quick=this.pass?(this.step===2?[2,3,5]:this.step===3?[1,2,3,4]:[1,2,3]):[4,6,10];
  return quick.filter(v=>v<=this.maxTurns).map(v=>v*this.step);
 }
 resizeRound(){
  const count=this.pass?this.turns??Math.round(6/this.step):this.requested;
  this.length=this.step*Math.max(1,Math.min(count,this.maxTurns));
 }
 countNote(){
  if(this.pass&&this.players<2)return 'Kies minimaal twee spelers.';
  const amount=this.length===1?'1 vraag':this.length+' vragen';
  return `${amount} in totaal · maximaal ${this.maxTurns}${this.pass?' per speler':''}`;
 }
 configureCount(){
  const input=this.main.querySelector('[name="turns"]');
  if(!input)return;
  input.oninput=()=>{
   const value=input.valueAsNumber,ok=input.validity.valid&&Number.isInteger(value);
   if(ok){
    if(this.pass)this.turns=value;else this.requested=value;
    this.resizeRound();
   }
   input.setAttribute('aria-invalid',String(!ok));
   this.main.querySelector('[data-do="start"]').disabled=!ok||!this.ready;
   this.main.querySelector('#round-note').textContent=ok?this.countNote():`Kies een heel getal van 1 tot en met ${this.maxTurns}.`;
   for(const b of this.main.querySelectorAll('[data-do="count"]'))b.setAttribute('aria-pressed',String(ok&&+b.dataset.value===this.length));
  };
 }
 rules(){
  return `<div class="rules">${picture('star')}<div><b>Hoe verdien je punten?</b>
   <p class="sub">Meteen goed? 2 punten. Na een herkansing krijg je 1 punt. Hints zijn gratis. Bekijk je het antwoord, dan krijg je 0 punten.</p>
   <p class="sub">Gespreksvragen speel je in ‘Samen’. ${this.registrationHint()}</p>
  </div></div>`;
 }
 roster(){
  const full=this.players>=this.maxPeople;
  return `<div class="roster pad"><div class="bar"><h3>Wie spelen er mee?</h3><small>${this.players} van ${this.maxPeople} spelers</small></div>
   ${this.people.length?`<p class="sub">Kies gezinsleden in de volgorde waarin ze spelen. Gasten spelen alleen in deze quiz mee.</p>
   <div class="people" role="group" aria-label="Gezinsleden">${this.people.map((p,i)=>{
    const selected=this.chosenPeople.includes(p);
    return btn('member',this.person(p)+(selected?icon('check',16):''),'',`data-value="${i}" aria-pressed="${selected}" ${!selected&&full?'disabled':''}`);
   }).join('')}</div>`:'<p class="sub">Voeg je spelers toe als gast. In NoorHub kun je ook kiezen uit de gezinsprofielen.</p>'}
   ${full?'':`<form class="guest" autocomplete="off"><label>Gast toevoegen<input name="guest" required maxlength="24" placeholder="Roepnaam van de gast" value="${escape(this.guestName)}"></label><button data-do="guest" type="submit">+ Gast toevoegen</button></form>`}
   ${this.players?`<div class="roles" aria-label="Speelvolgorde">${this.chosenPeople.map((p,i)=>btn('remove',`${i+1}. ${this.person(p)}${p.guest?'<small>Gast</small>':''}${icon('stop',15)}`,'',`data-value="${i}" aria-label="${escape(p.name)} uit de quiz halen"`)).join('')}</div>`:''}
   <p role="status" class="sub">${this.players<2?'Kies minstens twee spelers om te beginnen.':'Geef het scherm na elke vraag door. Het actieve huisprofiel blijft hetzelfde.'}</p>
   </div>`;
 }
 showPeriod(){
  FamilyQuiz.showPeriod(this.main.querySelector('[data-quiz-ranking]'),this.people,this.board,p=>this.avatar(p),this.period);
 }
 async syncBoard(){
  if(!this.refreshBoard||this.refreshing||this.saveState==='saving'||document.hidden)return;
  const details=this.main.querySelector('.family-rank[open]');
  if(!details)return;
  const previous=this.board;
  this.refreshing=true;
  try{
   const fresh=await this.refreshBoard();
   if(!this.isConnected||this.board!==previous||this.saveState==='saving')return;
   if(!fresh){
    this.board=null;
    this.main.querySelector('.family-rank')?.remove();
   }else if(JSON.stringify(fresh)!==JSON.stringify(previous)){
    this.board=fresh;
    this.showPeriod();
   }
  }catch{/* Keep the last confirmed standings while disconnected. */}
  finally{this.refreshing=false;}
 }
 static get rankingCSS(){return rankingCSS;}
 static rankingTable(profiles,board,avatar,period='week'){
  if(!board)return '';
  return `<div data-quiz-ranking>
   <div class="quiz-periods" role="group" aria-label="Periode van de gezinsranglijst">
    ${Object.entries(periodNames).map(([key,title])=>`<button type="button" data-quiz-period="${key}" aria-pressed="${period===key}">${title}</button>`).join('')}
   </div>
   <div data-quiz-rows>${FamilyQuiz.rankingRows(profiles,board,avatar,period)}</div></div>`;
 }
 static showPeriod(container,profiles,board,avatar,period){
  if(!container||!board)return;
  for(const button of container.querySelectorAll('[data-quiz-period]')){
   button.setAttribute('aria-pressed',String(button.dataset.quizPeriod===period));
  }
  container.querySelector('[data-quiz-rows]').innerHTML=FamilyQuiz.rankingRows(profiles,board,avatar,period);
 }
 static rankingRows(profiles,board,avatar,period){
  const rows=board[period]||{};
  const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const sorted=profiles.map(player=>{
   const row=rows[player.id];
   return {player,points:count(row?.points),wins:count(row?.wins),played:count(row?.played)};
  }).sort((a,b)=>b.wins-a.wins||b.points-a.points);
  let prev;
  sorted.forEach((row,i)=>{
   row.rank=prev&&row.points===prev.points&&row.wins===prev.wins?prev.rank:i+1;
   prev=row;
  });
  return `<p class="quiz-span" aria-live="polite">${escape(periodLabel(board.starts,period))}</p>
    <table><thead><tr><th scope="col">Speler</th><th scope="col">Gewonnen</th><th scope="col">Punten</th></tr></thead>
    <tbody>${sorted.map(({player,points,wins,played,rank})=>`<tr class="${rank===1&&points>0?'leader':''}">
     <th scope="row"><div class="rank-player"><span class="rank-number">${played?rank:'–'}</span>${avatar(player)}
      <span><bdi>${escape(player.name)}</bdi><small>${played===1?'1 quiz':played+' quizzen'}</small></span></div></th>
     <td>${wins}</td><td>${points}</td></tr>`).join('')}</tbody></table>`;
 }
 get registered(){return this.board!=null&&this.saveRound&&this.chosenPeople.some(p=>p.id&&!p.guest);}
 rankingDetails(expanded=false){
  if(!this.board)return '';
  return `<details class="family-rank" ${expanded?'open':''}>
   <summary>${icon('star',18)}Gezinsranglijst</summary>
   ${FamilyQuiz.rankingTable(this.people,this.board,p=>this.avatar(p),this.period)}
   <p class="sub">Meeste overwinningen bovenaan. Bij evenveel overwinningen tellen de punten. Bij gedeelde winst krijgt elke winnaar één overwinning.</p>
  </details>`;
 }
 registrationHint(){
  if(!this.board)return 'De gezinsranglijst staat uit. Zet in NoorHub onder Instellingen → Gezinsprofielen de registratie voor de gezinscompetitie aan met minstens twee profielen.';
  return this.registered?'Na afloop tellen punten en overwinningen mee voor de gezinsranglijst. Gasten spelen alleen in deze ronde mee.':'Kies een gezinsprofiel om punten en overwinningen bij te houden. Gasten spelen alleen in deze ronde mee.';
 }
 resultStatus(){
  if(!this.round)return '';
  if(this.saveState==='failed')return `<div class="save-warning">Uitslag niet opgeslagen. Controleer of de gezinscompetitie nog aanstaat. ${btn('retry-save','Opnieuw opslaan')}</div>`;
  return this.saveState==='saved'?'Uitslag opgeslagen voor de gezinsprofielen.':'Uitslag opslaan…';
 }
 async saveResult(){
  if(!this.round||this.saveState==='saving'||this.saveState==='saved'||this.state!=='finish')return;
  const round=this.round;
  this.saveState='saving';
  this.updateResult();
  try{
   const board=await this.saveRound({round,players:this.chosenPeople.map(p=>p.guest?null:p.id),awards:this.awards.slice()});
   if(!board)throw Error('Geen gezinsranglijst');
   if(this.round!==round)return;
   this.board=board;
   this.saveState='saved';
  }catch{if(this.round===round)this.saveState='failed';}
  if(this.round===round)this.updateResult();
 }
 updateResult(){
  const status=this.main.querySelector('[data-save-status]');
  if(!status)return;
  status.innerHTML=this.resultStatus();
  const holder=this.main.querySelector('[data-family-ranking]');
  const open=holder.querySelector('details')?.open??true;
  holder.innerHTML=this.rankingDetails(open);
 }
 get turn(){return this.at%this.players;}
 standings(){
  // Record points by question. Rendering the same answer twice cannot award extra points.
  const totals=this.chosenPeople.map((player,i)=>({player,i,score:0}));
  this.awards.forEach((value,i)=>totals[i%this.players].score+=value);
  return totals;
 }
 standingsList(entries){
  return `<div class="standings">${entries.map(({player,score,rank})=>`<div class="standing">${rank?`<small>${rank}.</small>`:''}${this.person(player)}<b>${points(score)}</b></div>`).join('')}</div>`;
 }
 turnHeader(){
  if(!this.pass)return '<span class="badge">Samen</span>';
  const total=this.standings()[this.turn].score;
  return `<div class="row turn">${this.player(this.turn)}<span>is aan de beurt</span><span class="total">${picture('star')}${points(total)}</span></div>`;
 }
 podium(){
  const order=this.standings().sort((a,b)=>b.score-a.score);
  const groups=[];
  for(const [index,entry] of order.entries()){
   const prev=groups.at(-1);
   if(!prev||prev.score!==entry.score)groups.push({rank:index+1,score:entry.score,people:[]});
   entry.rank=groups.at(-1).rank;
   groups.at(-1).people.push(entry.player);
  }
  const top=groups.filter(g=>g.rank<=3&&g.score>0);
  const others=order.filter(row=>row.rank>3||!row.score);
  const title=!top.length?'Samen geoefend!':top[0].people.length>1?'Gedeeld gewonnen!':'Het podium';
  const n=this.length/this.players;
  const subtitle=top.length?`${this.players} spelers · ${n} ${n===1?'vraag':'vragen'} per speler`:'Bekijk de uitleg en bespreek wat jullie hebben ontdekt.';
  return `<div class="podium ${top.length?'':'empty'}">
   ${festival()}<span class="label">Gezinsquiz</span><h1 tabindex="-1">${title}</h1>
   <p class="subtitle">${subtitle}</p>
   ${top.length?`<div class="stage ${top.length===3?'three':''}">
    ${top.map(({rank,score,people})=>`<div data-rank="${rank}" class="place ${['','gold','silver','bronze'][rank]} ${people.length>1?'shared':''}">
     <span class="sr">${people.length>1?'Gedeelde plaats':'Plaats'} ${rank}</span>
     <div class="medallists">${people.map(p=>`<div class="medallist"><div class="ring">${rank===1?crown:''}${this.avatar(p)}</div><bdi>${escape(p.name)}</bdi></div>`).join('')}</div>
     <div class="pod-score">${points(score)}</div>
     <div class="step" aria-hidden="true">${icon('star',18)}${rank}${icon('star',18)}</div>
    </div>`).join('')}
   </div>`:''}</div>
   ${others.length?this.standingsList(others.map(row=>row.score?row:{...row,rank:null})):''}`;
 }
 get q(){return this.deck[this.at];}
 get done(){return this.at+(this.reveal?1:0);}
 start(){
  this.saveState='';
  this.round=this.pass&&this.registered?Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''):null;
  this.awards=[];this.deck=draw(this.pool(),this.length,this.seen);this.at=0;this.state='play';this.prepare();
 }
 prepare(){
  const q=this.q;this.remember(q.id);
  this.options=q.kind==='truth'?['Klopt','Klopt niet']:q.others?shuffled([].concat(q.answer,q.others)):[];
  this.reveal='';this.missed=false;this.hint=false;this.retry=false;this.chosen=[];this.typed='';
 }
 show(result){
  if(this.state!=='play'||this.reveal)return;
  if(this.pass)this.awards[this.at]=result==='correct'?(this.missed?1:2):0;
  this.quiet();if(result==='correct')this.reward();this.reveal=result;this.typed='';this.render();
 }
 submit(){
  if(this.state!=='play'||this.reveal)return;
  const q=this.q;
  if(q.kind==='word'&&!plain(this.typed))return;
  if(q.kind==='many'&&this.chosen.length!==2)return;
  const right=q.kind==='word'?[q.answer,...(q.accept||[])].some(a=>plain(a)===plain(this.typed))
    :q.kind==='many'?this.chosen.every(i=>q.answer.includes(this.options[i])):this.options[this.chosen[0]]===q.answer;
  if(right){this.show('correct');return;}
  this.missed=true;this.retry=true;this.hint=true;this.chosen=[];this.refresh();
  if(this.q.kind!=='word')this.main.querySelector('.hint').focus();
  const field=this.main.querySelector('input');field?.focus();field?.select();
 }
 act(action,value){
  if(action==='fullscreen'){this.toggleFullscreen();return;}
  if(action==='effects'){this.toggleEffects();return;}
  if(action==='close'){this.container.close();return;}
  if(action==='retry-save'){this.saveResult();return;}
  if(action==='home'){this.quiet();this.state='setup';this.awards=[];this.deck=[];this.typed='';this.render();return;}
  if(action==='resume'&&this.state==='pause'){this.state='play';this.render();return;}
  if(this.state==='setup'){
   if(action==='start'){if(!this.ready||!this.main.querySelector('[name=turns]').reportValidity())return;this.enableAudio();this.guestName='';this.start();this.render();return;}
   if(action==='topic'){
    this.topic=value;
    if(this.maxPeople<2)this.pass=false;
   }
   if(action==='count'){if(this.pass)this.turns=Number(value)/this.step;else this.requested=Number(value);}
   if(action==='mode'){this.pass=value==='pass';if(!this.pass)this.guestName='';}
   if(action==='member'){
    const p=this.people[Number(value)],at=this.chosenPeople.indexOf(p);
    if(at!==-1)this.chosenPeople.splice(at,1);
    else if(this.players<this.maxPeople)this.chosenPeople.push(p);
   }
   if(action==='remove')this.chosenPeople.splice(Number(value),1);
   this.resizeRound();
   this.render({action,value});return;
  }
  if(this.state!=='play')return;
  if(action==='pause'){this.quiet();this.state='pause';this.render();return;}
  if(this.reveal){
   if(action==='next'){
    if(this.at+1===this.deck.length){
     this.state='finish';this.render();this.saveResult();
    }else{this.at++;this.prepare();this.render();}
   }
   return;
  }
  if(action==='read'){this.read();return;}
  if(action==='answer'){
   const i=Number(value);
   if(this.q.kind==='many'){
    if(this.chosen.includes(i))this.chosen=this.chosen.filter(x=>x!==i);
    else if(this.chosen.length<2)this.chosen.push(i);
    this.retry=false;this.refresh();
   }else{this.chosen=[i];this.submit();}
  }
  if(action==='hint'){this.hint=true;this.refresh();this.main.querySelector('.hint').focus();}
  if(action==='check')this.submit();
  if(action==='show')this.show('shown');
 }
 refresh(){
  const root=this.main;
  root.querySelectorAll('.option').forEach((el,i)=>{
   const chosen=this.chosen.includes(i);
   if(this.q.kind==='many'){
    el.setAttribute('aria-pressed',String(chosen));el.disabled=!chosen&&this.chosen.length>=2;
    el.querySelector('b').innerHTML=chosen?icon('check'):letters[i];
   }
  });
  const check=root.querySelector('[data-do="check"],[type="submit"]');
  if(check)check.disabled=this.q.kind==='word'?!plain(this.typed):this.chosen.length!==2;
  const hint=root.querySelector('.hint');
  hint.hidden=!this.hint;
  const retry=this.q.kind==='word'?'Misschien gebruik je een ander woord. Probeer het nog eens of bekijk het antwoord.':'Probeer het nog eens. Kijk samen naar de hint.';
  hint.innerHTML=(this.retry?`<strong>${retry}</strong><br>`:'')+escape(this.q.hint);
  const help=root.querySelector('[data-do="hint"]');help.hidden=this.hint;
 }
 intro(){
  const pool=this.pool(),n=pool.length,unseen=pool.filter(q=>!this.seen.has(q.id)).length;
  const topicsHtml=Object.entries(topics).filter(([id])=>this.pool(id).length&&(id!=='mix'||new Set(this.pool('mix').map(q=>q.topic)).size>1));
  if(topicsHtml.length===1)this.topic=topicsHtml[0][0];
  const sizes=this.roundSizes();
  return `<header class="hero">${skyline(3,8)}<span class="label">${this.pool('mix').length} vragen · ${this.pass?'Om de beurt':'Samen'}</span><h1 tabindex="-1">Gezinsquiz</h1><p>Ontdek samen de verhalen van de profeten, de Koran en de sunnah. Laat de moskee stralen.</p></header>
   ${this.rankingDetails()}
   <div class="bar pad"><h3>Kies een thema</h3><small>${n} vragen${unseen!==n?' · '+unseen+' nieuw':''}</small></div>
   <div class="topics" role="group" aria-label="Thema">${topicsHtml.map(([id,name])=>btn('topic',picture(id)+name+(this.topic===id?`<span class="tick">${icon('check',14)}</span>`:''),'topic',`data-value="${id}" aria-pressed="${this.topic===id}" style="--pastel:${colors[id]}"`)).join('')}</div>
   <div class="setup"><div><h3>Hoe spelen jullie?</h3><div class="row seg" role="group" aria-label="Speelvorm">
    ${pick('mode','Samen','team',this.pass?'pass':'team')}
    ${n>=2?pick('mode','Om de beurt','pass',this.pass?'pass':'team'):''}</div></div>
   <div class="round-size"><h3><label for="round-size">${this.pass?'Vragen per speler':'Vragen per ronde'}</label></h3>
    <div class="row seg" role="group" aria-label="Aantal vragen">
     ${sizes.map(v=>btn('count',v/this.step,'',`data-value="${v}" aria-pressed="${v===this.length}"`)).join('')}
     <span class="custom-count"><span>of typ</span><input id="round-size" name="turns" type="number" inputmode="numeric" min="1" step="1" max="${this.maxTurns}" required value="${this.length/this.step}" aria-describedby="round-note"></span>
    </div><small id="round-note" aria-live="polite">${this.countNote()}</small></div></div>
   ${this.pass?this.roster():''}
   ${this.pass?this.rules():''}
   <div class="end"><div><b>${this.pass?'Speel voor het podium':'Samen laten we de lichtjes branden'}</b><p class="sub">${this.pass?'Bij gelijke punten delen jullie de plaats.':'Na elke vraag gaat er een lichtje aan. Hulp vragen mag altijd.'}</p></div>${btn('start','Start de quiz '+icon('next'),'main',!this.ready?'disabled':'')}</div>
   ${this.seen.size&&unseen<this.length?'<p class="sub">Als alle vragen aan bod zijn geweest, komen de oudste weer terug.</p>':''}`;
 }

 exercise(){
  const q=this.q,many=q.kind==='many',talk=q.kind==='talk',word=q.kind==='word';
  if(this.reveal){
   const last=this.done===this.length;
   return `<div class="lit${this.reveal==='correct'?' win':''}">${skyline(this.done,this.length)}<b>${this.reveal==='correct'?icon('star',23):icon('light')} Lichtje ${this.done} van ${this.length}</b></div><div class="box" role="status"><div class="bar"><div class="badge">${talk?'Jullie voorbeeld mag anders zijn':this.reveal==='correct'?'Goed gevonden!':'Samen ontdekt'}</div>${this.pass?this.awards[this.at]?`<span class="earned">${picture('star')}+${points(this.awards[this.at])}</span>`:'<span class="score-note">0 punten</span>':''}</div>
    <h3>${talk?'Bijvoorbeeld: ':''}${escape(answer(q))}</h3>
    <p>${escape(q.why)}</p></div>
    <div class="end">${last?'<strong>Alle lichtjes branden!</strong>':!this.pass?'<b>De volgende is weer voor jullie samen.</b>':`<div class="row">Geef door aan ${this.player((this.at+1)%this.players)}</div>`}
     ${btn('next',(last?(this.pass?'Bekijk het podium':'Bekijk jullie ronde'):'Volgende vraag')+icon('next'),'main')}</div>`;
  }
  const options=`<div class="choices ${many?'many':''}">${this.options.map((a,i)=>btn('answer',`<b aria-hidden="true">${letters[i]}</b><span>${escape(a)}</span>`,'option',`data-value="${i}"`)).join('')}</div>`;
  return `${talk?'<p class="pad">Bespreek het samen. Er zijn meerdere goede antwoorden.</p>':word?
   `<form autocomplete="off"><label>${this.pass?'Je antwoord':'Jullie antwoord'}<input type="text" maxlength="96" spellcheck="false" placeholder="Typ hier een kort antwoord" value="${escape(this.typed)}"></label><div class="actions"><button type="submit" class="main">Controleer antwoord</button></div></form>`:options}
   ${many?`<div class="actions">${btn('check','Controleer de twee antwoorden','main')}</div>`:''}
   <div role="status"><div class="hint" tabindex="-1" hidden></div></div>
   <div class="actions">${btn('hint',icon('light')+'Hint')}
    ${btn('show',talk?'Bekijk een voorbeeld':word&&!this.pass?'Zeg het hardop en vergelijk':'Bekijk antwoord',talk?'main':'bare')}</div>`;
 }
 play(){
  const q=this.q;
  return `<div class="bar"><strong>Vraag ${this.at+1} van ${this.length}</strong>${this.turnHeader()}</div>
   ${this.length>24?`<div class="track long" aria-hidden="true"><span class="on" style="width:${100*this.done/this.length}%"></span></div>`:
    `<div class="track" aria-hidden="true">${this.deck.map((_,i)=>`<span class="${i<this.done?'on':i===this.at?'now':''}"></span>`).join('')}</div>`}
   <div class="board" data-question="${escape(q.id)}">
    <div class="bar"><span class="badge">${picture(q.topic)}${topics[q.topic]} · ${types[q.kind]}</span>
    ${!this.reveal&&this.voice()?btn('read',icon('sound')+'Voorlezen'):''}</div>
    ${ref(q,true)}
    <h2 tabindex="-1" aria-describedby="quiz-source">${escape(q.prompt)}</h2>
   </div>${this.exercise()}
   ${this.pass?`<details><summary>Tussenstand</summary>${this.standingsList(this.standings())}</details>`:''}`;
 }
 finish(){
  const header=this.pass?this.podium():`<header class="hero">${skyline(this.length,this.length)}<span class="label">${this.length} van ${this.length} lichtjes</span><h1 tabindex="-1">Samen gelukt!</h1><p>De moskee straalt. Welke ontdekking wil je straks aan iemand vertellen?</p></header>`;
  return `${header}
   ${this.pass?`<div data-save-status role="status">${this.resultStatus()}</div><div data-family-ranking>${this.rankingDetails(true)}</div>`:''}
   <div class="end"><b>Jullie ronde is klaar.</b>${btn('home','Terug naar start','main')}</div>
   <div class="review"><h3>Nog eens bekijken</h3>${this.deck.map((q,i)=>`<details><summary>${escape(q.prompt)}</summary>${this.pass?`<div class="row">${this.player(i%this.players)}<small>${points(this.awards[i])}</small></div>`:''}<b>${q.kind==='talk'?'Bijvoorbeeld: ':''}${escape(answer(q))}</b><p>${escape(q.why)}</p>${ref(q)}</details>`).join('')}</div>`;
 }
 render(keep){
  const active=this.state==='play',paused=this.state==='pause';
  const page=active?this.play():paused?`<div class="blank">${picture('mix')}<h2 tabindex="-1">Even pauze</h2><p>Vraag ${this.at+1} van ${this.length} wacht op jullie. Je kunt ook hier stoppen.</p><div class="actions">${btn('resume','Verder spelen','main')}${btn('home','Ronde stoppen')}</div></div>`:this.state==='finish'?this.finish():this.intro();
  this.main.innerHTML=`<nav><div class="brand"><i>${icon('logo',23)}</i>Gezinsquiz</div><div class="controls">
   ${this.fullscreenButton()}${this.soundButton()}
   ${active?btn('pause',icon('pause',16)+'Pauze'):''}
   ${!this.standalone?btn('close',icon('stop')+'<span>Sluiten</span>','bare','aria-label="Quiz sluiten"'):active?btn('home',icon('stop')+'<span>Stoppen</span>','bare','aria-label="Ronde stoppen"'):''}</div></nav>
   ${page}`;
  if(active&&!this.reveal){
   const field=this.main.querySelector('input');
   if(field)field.oninput=()=>{this.typed=field.value;this.refresh();};
   this.refresh();
  }
  this.configureCount();
  const guest=this.main.querySelector('[name="guest"]');
  if(guest)guest.oninput=()=>{guest.setCustomValidity('');this.guestName=guest.value;};
  if(keep?.action==='guest'&&guest){guest.focus();return;}
  if(keep){
   const b=this.main.querySelector(`[data-do="${keep.action}"]${keep.value?'[data-value="'+keep.value+'"]':''}`);
   (b?.disabled?this.main.querySelector('[data-do="start"]'):b)?.focus({preventScroll:true});
  }else{
   this.main.querySelector('h1,h2')?.focus({preventScroll:true});
   if(this.standalone)window.scrollTo(0,0);else this.container.scrollTop=0;
  }
 }
}
if(!customElements.get('noorhub-family-quiz'))customElements.define('noorhub-family-quiz',FamilyQuiz);
})();
