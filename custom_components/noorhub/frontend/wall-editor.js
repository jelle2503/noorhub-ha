// Editor-only UI. The studio owns the editable copy and the real playback surface.
const icons={
 layout:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 widgets:'M4 12h16M12 4v16',style:'M20 14A9 9 0 0 1 10 3a9 9 0 0 0 10 11Z',
 privacy:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 portrait:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM11 19h2',
 landscape:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM18 10v4',
 back:'m10 5-7 7 7 7M3 12h18',right:'m9 6 6 6-6 6',check:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 12l3 3 5-6',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
 search:'M18 10.5A7.5 7.5 0 1 1 3 10.5 7.5 7.5 0 1 1 18 10.5Zm-2 5.5 5 5'
};
const mark=k=>'<svg class="we-icon '+k+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const audioKinds=['live_makkah','live_madinah','radio','studio'];
const featured=['live_makkah','analog','weather_strip','goal_progress','week_strip','studio','dua','daylight','live_madinah','makkah_time','moon_phase','name_today','prayer_queue','family_goal','day_ring'];
const tabs=['layout','widgets','style','privacy'];
const on=(a,b)=>'aria-pressed="'+(a===b)+'"';
const mobile=()=>window.matchMedia('(max-width:760px)').matches;
const css=`.ws .we-shell,.ws .we-gallery{--soft:color-mix(in srgb,var(--brand) 7%,var(--card));--dim:color-mix(in srgb,var(--cardink) 74%,var(--card));color:var(--cardink);font:400 15px/1.5 NHManrope,system-ui,sans-serif}
.ws .we-icon{width:19px;height:19px;flex:none;vertical-align:middle}
:host([dir=rtl]) .we-icon:is(.right,.back){transform:scaleX(-1)}
.ws :is(.we-gallery,.we-shell) :is(h2,h3,p){margin:0}
.ws :is(.we-gallery,.we-shell) :is(h2,h3){font:400 clamp(22px,2.1vw,30px)/1.2 NHFraunces,Georgia,serif;letter-spacing:-.02em;overflow-wrap:anywhere}
.ws :is(.we-gallery,.we-shell) button:not(.face *){display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;min-width:0;border-radius:13px;font-size:14px;font-weight:600;line-height:1.35;padding:8px 12px;overflow-wrap:anywhere;white-space:normal;margin:0}
.ws :is(.we-gallery,.we-shell) button:not(:disabled,.face *):hover{border-color:var(--cardink)}
.ws .we-shell.panel{display:grid;grid-template-columns:minmax(0,1fr) clamp(315px,30cqw,393px);padding:0;overflow:clip;box-shadow:0 12px 35px #58391f08}
.ws .we-row,.ws .we-foot,.ws .we-bar b{display:flex;align-items:center;gap:9px;justify-content:space-between;flex-wrap:wrap}
.ws .we-canvas{display:flex;flex-direction:column;justify-content:center;gap:16px;min-width:0;padding:clamp(12px,1.8cqw,28px)}
.ws .we-bed{flex:1;display:grid;place-items:center;min-height:0;border:1px solid var(--line);border-radius:16px;background:radial-gradient(var(--line) 1px,transparent 1.1px) center/14px 14px;padding:clamp(7px,1cqw,16px)}
.ws .we-bed.tall .stage{aspect-ratio:10/16;width:min(100%,36vh)}
.ws .we-bed.grid .stage:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(to right,#88765545 1px,transparent 1px),linear-gradient(to bottom,#88765545 1px,transparent 1px);background-size:5% 5%}
.ws .we-hint small{flex:1 1 36%}
.ws .we-shell small,.ws .we-viewer>small,.ws .we-gallery .we-row small,.ws .we-gallery .we-choices>p,.ws .we-viewer>p{font-size:13px;color:var(--dim);margin:0;opacity:1}
.ws .we-side{min-width:0;border-inline-start:1px solid var(--line);padding:16px;max-height:clamp(570px,74dvh,970px);overflow-y:auto;scrollbar-width:thin}
.ws .we-switch,.ws .we-side nav{display:flex;gap:3px;background:var(--soft);border-radius:14px;padding:4px;max-width:100%}
.ws .we-side nav{position:sticky;top:-16px;z-index:6;background:var(--soft);box-shadow:0 -16px var(--card)}
.ws .we-side nav button,.ws :is(.we-shell,.we-gallery) .we-switch button{flex:1 0 auto;background:none;color:var(--dim);border-color:transparent;padding:6px 8px;font-size:13px}
.ws .we-shell .we-side nav button{flex:1 1 0;min-width:0;overflow-wrap:anywhere;flex-direction:column;font-size:12px;gap:4px;padding:7px 1px}
.ws :is(.we-shell,.we-gallery) :is(nav,.we-switch) button[aria-pressed=true]{background:var(--card);color:var(--cardink);box-shadow:0 1px 5px #0001;border-color:var(--line)}
.ws .we-tools{margin-top:19px;display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
.ws .we-list{display:grid;gap:6px}.ws .we-list button{justify-content:space-between!important;text-align:start}
.ws .we-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.ws .we-shell .we-cards button{position:relative;flex-direction:column;align-self:stretch;justify-content:flex-start;font-size:13px;padding:5px 5px 9px;gap:6px}
.ws .we-image{width:100%;aspect-ratio:16/9;border-radius:9px;display:block;background:var(--w-bg) center/cover;color:var(--w-fg);overflow:hidden}
.ws .we-image svg{width:100%;height:100%}
.ws .we-cards button[aria-pressed=true],.ws .we-hint button[aria-pressed=true],.ws .we-tile:has([aria-pressed=true]){border-color:var(--brand);box-shadow:0 0 0 1px var(--brand)}
.ws .we-cards button[aria-pressed=true]:after{content:'✓';position:absolute;inset-block-start:9px;inset-inline-end:9px;background:var(--brand);color:var(--onbrand);width:22px;height:22px;border-radius:50%;display:grid;place-items:center}
.ws .we-exact summary{cursor:pointer;padding:10px 0;font-weight:600}
.ws .we-exact>div{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.ws .we-exact input,.ws .we-tools select{background:var(--card);color:var(--cardink);font:inherit;border:1px solid var(--line);border-radius:11px;padding:9px;min-height:44px}
.ws .we-foot{grid-column:1/-1;border-top:1px solid var(--line);padding:14px 18px;background:var(--card);z-index:6}
.ws .we-foot [data-error]{flex:1;font-size:13px}
.ws .we-gallery{padding:0;inset:0;width:100%;height:100%;max-width:100%;max-height:100%;min-width:0;overscroll-behavior:contain;border:0;border-radius:0;background:var(--bg);margin:0;overflow:auto;scrollbar-width:thin}
.ws .we-inner{max-width:1516px;margin:auto;padding:calc(18px + env(safe-area-inset-top,0px)) max(18px,3.8vw,env(safe-area-inset-left,0px),env(safe-area-inset-right,0px)) calc(30px + env(safe-area-inset-bottom,0px))}
.ws .we-bar{margin-bottom:24px;gap:12px;justify-content:flex-end}
.ws .we-bar b{margin-inline-end:auto;font:400 24px NHFraunces,serif;color:var(--ink)}
.ws .we-bar select{background:transparent;color:var(--ink);font-size:14px;max-width:210px}
.ws .we-bar select option{background:var(--card);color:var(--cardink)}
.ws .we-bar img{width:38px;height:38px;border-radius:12px;background:#fffaf2;padding:4px}
.ws .we-columns{display:grid;grid-template-columns:minmax(0,1.39fr) minmax(355px,1fr);align-items:start;gap:clamp(18px,2.9vw,45px)}
.ws .we-choices{color:var(--ink);min-width:0}
.ws .we-choices h2{font-size:clamp(31px,3vw,48px);outline:0}
.ws .we-choices>p{margin:6px 0 16px;color:var(--ink);opacity:.8}
.ws .we-choices label{display:flex;align-items:center;gap:7px;color:var(--cardink);border:1px solid var(--line);padding:4px 11px;background:var(--card);border-radius:14px;max-width:38%}
.ws .we-choices input{background:none;color:inherit;font:inherit;font-size:14px;border:none;min-width:0;width:100%;height:35px}
.ws .we-categories{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:18px}
.ws .we-gallery .we-categories button{border-radius:100px;font-size:13px;padding:7px 11px;min-height:39px}
.ws .we-categories button[aria-pressed=true]{background:var(--brand);color:var(--onbrand)}
.ws .we-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}
.ws .we-results h3{margin:24px 0 13px;font-size:22px}
.ws .we-tile{min-width:0;display:flex;position:relative;flex-direction:column;padding:5px 5px 0;border-radius:17px;border:1px solid var(--line);background:var(--card);color:var(--cardink)}
.ws .we-tile .we-demo{align-self:flex-start;border-radius:6px;padding:3px 6px;font-size:11px;line-height:1.2;color:var(--cardink);background:var(--soft);margin:5px 3px 0;overflow-wrap:anywhere}
.ws .we-tile:hover,.ws .we-tile:focus-within{border-color:var(--cardink)}
.ws .we-tile>button[data-g]{justify-content:space-between;flex:1;text-align:start;gap:4px;padding:10px 6px;border:0}
.ws .we-tile>button:after{position:absolute;inset:0;content:'';border-radius:17px}
.ws .we-tile .we-icon{width:16px}.ws .we-tile:has([aria-pressed=true])>button{color:var(--cardink)}
.ws .we-viewer{min-width:0;background:var(--card);padding:19px;border:1px solid var(--line);border-radius:22px;position:sticky;top:max(12px,env(safe-area-inset-top));max-height:calc(100dvh - 26px - env(safe-area-inset-top,0px));overflow:auto;scrollbar-width:thin;box-shadow:0 10px 30px #43250208}
.ws .we-viewer>.we-row{gap:7px;margin-bottom:14px}
.ws .we-viewer>.we-row>span{display:flex;align-items:center;gap:5px;color:var(--dim);font-size:12px;letter-spacing:.08em;text-transform:uppercase}
.ws .we-viewer .we-row h3{font-size:clamp(23px,2vw,32px)}
.ws .we-gallery .we-viewer>.we-back{display:none}
.ws .we-viewer>.primary{width:100%;margin-top:13px!important;min-height:49px!important}
.ws .we-viewer>small{display:block;text-align:center;margin-top:12px}
.ws .we-sample,.ws .we-scene{position:relative;isolation:isolate;overflow:hidden;border-radius:12px;aspect-ratio:1.55;container-type:size;background:var(--w-bg) var(--we-image) center/cover;color:var(--w-fg)}
.ws .we-viewer>.we-sample,.ws .we-context{margin-bottom:18px;aspect-ratio:1.41}
.ws .we-context{display:grid;place-items:center;padding:10px;background:var(--soft);border-radius:14px}
.ws .we-scene{width:100%;background:var(--w-bg);aspect-ratio:1136/684}
.ws .we-context.tall .we-scene{width:43%;aspect-ratio:10/16}
.ws .we-land{position:absolute;inset:0 0 34.35%;background:var(--we-image) center/cover}
.ws[data-layout=free] .we-land{bottom:0}
.ws .we-sample:before{content:'';position:absolute;inset:0;background:linear-gradient(100deg,color-mix(in srgb,var(--w-bg) 57%,transparent),transparent)}
.ws .we-gallery .widget{cursor:default;pointer-events:none;touch-action:auto;outline:0;user-select:none}
.ws .we-gallery .widget.we-proposed{outline:2px dashed var(--w-fg);outline-offset:1px;z-index:4}
.ws .we-sample .widget .face{align-items:center;text-align:center;text-shadow:none}
.ws .we-sample .inner{width:100%;overflow:hidden}
.ws .we-sample .face .verse{font-size:min(7cqw,14cqh)}
.ws .we-sample .month{gap:.15em;font-size:min(5.2cqw,6.65cqh)}
.ws .we-sample .widget[data-kind=studio] .readout{font-size:min(8cqw,17cqh)}
.ws .we-gallery .livebox>button{margin:0}
.ws .we-wave{display:flex;align-items:center;gap:1cqw;width:90%;height:21cqh;margin-top:6cqh}
.ws .we-wave i{flex:1;background:currentColor;border-radius:1cqw;opacity:.38}.ws .we-wave i:nth-child(-n+14){opacity:.9}
@container(max-width:890px){
 .ws .we-shell.panel{display:block;overflow:visible}
 .ws .we-side{max-height:none;overflow:visible;border-inline-start:0;border-top:1px solid var(--line);padding:13px}
 .ws .we-side nav{position:static;box-shadow:none}
 .ws .we-canvas{position:relative;top:0;z-index:5;gap:10px;background:var(--card);border-radius:17px}
 .ws .we-bed .stage{max-width:62dvh}.ws .we-bed.tall .stage{width:min(100%,21dvh)}
 .ws .we-cards{grid-template-columns:repeat(3,minmax(0,1fr))}
 .ws .we-tools{margin-top:13px}.ws .we-foot{border-radius:0 0 17px 17px;padding:10px}
}
@container(max-width:560px){
 .ws .we-canvas{padding:10px;gap:7px}
 .ws .we-cards{grid-template-columns:repeat(2,minmax(0,1fr))}
 .ws .we-canvas .we-switch span,.ws .we-foot button span,.ws .we-hint small{display:none}
 .ws .we-foot [data-error]:not(:empty){flex-basis:100%}
 .ws .we-foot{gap:5px}.ws .we-side{padding:9px}
 .ws .we-canvas h3{font-size:18px}.ws .we-canvas .we-row>div:first-child{flex:1;min-width:0;overflow-wrap:anywhere}
 .ws .we-canvas .we-switch button{min-width:40px;padding:6px}
 .ws .we-shell button:not(.face *){padding:7px 9px;font-size:13px}
 .ws .we-shell .we-side nav button{font-size:11px;padding-inline:0}
}
@media(max-height:700px){.ws .we-canvas{position:relative}}
@media(max-width:1080px){
 .ws .we-tiles{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 .ws .we-inner{padding-inline:16px}.ws .we-choices label{width:100%;max-width:none}
 .ws .we-viewer>.we-row>span{display:none}.ws .we-viewer .we-switch{flex:1}
}
@media(max-width:760px){
 .ws .we-inner{padding-inline:12px}.ws .we-columns{display:block}.ws .we-bar{gap:5px;margin-bottom:16px}
 .ws .we-gallery .we-bar b{font-size:18px;gap:4px}
 .ws .we-bar img{height:31px;width:31px}.ws .we-bar button span{display:none}
 .ws .we-bar select{order:5;max-width:100%;width:100%}
 .ws .we-choices input{font-size:16px}.ws .we-choices h2{font-size:28px}
 .ws .we-gallery .we-tile>button[data-g]{font-size:13px;padding-inline:3px}
 .ws .we-gallery .we-categories button{font-size:12px;padding:5px 9px}
 .ws .we-viewer,.ws .we-gallery.detail .we-choices{display:none}
 .ws .we-gallery.detail .we-viewer:not([hidden]){display:block;position:static;max-height:none;padding:12px}
 .ws .we-gallery .we-viewer>.we-back{display:flex;border:none;color:var(--brand);padding-inline:0;margin-bottom:6px}
 .ws .we-gallery .we-viewer .we-switch button{flex:1 1 0;min-width:0;overflow-wrap:anywhere;font-size:12px;padding-inline:4px}
}
`;

export class WallEditor{
 static css=css;
 constructor(studio,api){
  this.s=studio;this.api=api;
  this.word=k=>studio.b.word(k);
  this.e=studio.esc;
  this.button=(...a)=>studio.btn(...a);
  this.reset();
 }
 reset(){
  this.closeGallery(false);
  this.tab='layout';this.undo=[];this.grid=false;this.portrait=false;this.visitor=false;this.exact=false;
 }
 remember(draft=this.s.draft){
  if(!draft)return;
  this.undo.push({draft:structuredClone(draft),share:this.s.share,selected:this.s.selected});
  if(this.undo.length>50)this.undo.shift();
 }
 goBack(){
  if(!this.undo.length)return;
  Object.assign(this.s,this.undo.pop());
  this.s.b.render();
 }
 get available(){
  const s=this.s;
  return [...new Set([...featured,...s.options])].filter(k=>s.options.includes(k)&&s.can(k));
 }
 get templateNames(){
  const s=this.s;
  return [s.t(0),this.word('focus_layout'),s.t(2),s.t(3),s.t(4),...['prayer','quran','night','calendar','learn','world'].map(k=>this.word('layout_'+k))];
 }
 sceneName(key){
  return this.api.themes[key]||this.s.s.presetName||'NoorHub';
 }
 ground(key,dark){
  const url=this.api.scene(key,dark);
  return url?'url('+url+')':'radial-gradient(ellipse at 86% 20%,color-mix(in srgb,var(--brand) 32%,var(--w-bg)),var(--w-bg) 70%)';
 }
 miniLayout(key){
  const s=this.s;
  const shapes=this.template(key).map(({kind,x,y,w,h})=>{
   if(kind==='clock')return `<text x="${x}" y="${(y+h)*.56}" font-family="NHFraunces,serif" font-size="152" fill="currentColor">${this.e(s.b.fmt(s.now))}</text>`;
   if(kind==='arch')return '<path d="M520 296q195-380 390 0" fill="none" stroke="currentColor" stroke-width="12"/>';
   return `<rect x="${x}" y="${y*.56}" width="${w*.96}" height="${h*.45}" rx="14" fill="currentColor" opacity=".52"/>`;
  }).join('');
  return '<span class="we-image" style="background-image:'+this.ground(s.theme,s.dark)+'"><svg viewBox="0 0 1000 560">'+shapes+'</svg></span>';
 }
 layouts(){
  const s=this.s,labels=this.templateNames;
  return '<h3>'+s.t(22)+'</h3><div class="we-cards">'+Object.keys(s.layouts).map((key,i)=>this.button('template',this.miniLayout(key)+labels[i],key,on(key,s.draft.layout))).join('')+'</div><small>'+s.t(71)+'</small>';
 }
 themes(){
  const s=this.s,d=s.draft,opts=Object.fromEntries(this.api.modes.map((k,i)=>[k,s.t(5+i)]));
  const followsSky=s.dynamic&&s.skyAt(s.now);
  const buttons=['inherit',...Object.keys(this.api.themes)].map(k=>{
   const disabled=k!=='inherit'&&!s.s.allowed?.includes(k);
   const img=k==='inherit'?s.s.theme.preset:k;
   const caption=k==='inherit'?s.t(5)+'<small>'+this.e(this.sceneName(img))+'</small>':this.api.themes[k];
   return this.button('theme','<span class="we-image" style="background-image:'+this.ground(img,s.dark)+'"></span>'+caption+(disabled?' · Plus':''),k,on(k,d.theme)+(disabled?' disabled':''));
  }).join('');
  return `<h3>${this.word('theme')}</h3><div class="we-cards">${buttons}</div>
   ${d.theme==='inherit'?'<small class="follow-hint">'+s.b.word('follow_hint')+'</small>':''}
   <label>${s.t(24)}${s.select('mode',opts,followsSky?'sun':d.mode,followsSky?'disabled':'')}</label>
   ${d.mode==='sun'?'<small>'+s.t(60)+'</small>':''}
   <label class="tick"><input data-change="arch" type="checkbox" ${s.can('arch')?'':'disabled'} ${d.widgets.some(w=>w.kind==='arch')?'checked':''}> Prayer Journey · ${s.t(1)}</label>
   <label class="tick"><input data-change="dynamic" type="checkbox" ${s.dynamic?'checked':''}>${s.t(72)}</label>
   ${s.dynamic?'<small>'+s.t(s.skyAt(s.now)?73:74)+'</small>':''}`;
 }
 widgets(){
  const s=this.s,d=s.draft,w=d.widgets.find(item=>item.kind===s.selected);
  if(!w){
   const menu=d.widgets.map(it=>this.button('choose','<span>'+this.e(s.label(it.kind))+'</span>'+mark('right'),it.kind)).join('');
   return '<h3>'+s.t(54)+'</h3><small>'+this.word('choose_widget')+'</small>'+this.button('gallery',mark('layout')+this.word('gallery'),'','class="primary"')+
    '<b>'+this.word('on_board')+'</b><div class="we-list">'+menu+'</div>';
  }
  return `<div class="we-row"><h3>${this.e(s.label(w.kind))}</h3>${this.button('tool',mark('back')+s.t(54),'widgets')}</div>
    ${this.button('gallery',mark('widgets')+this.word('gallery'))}
    <label>${s.t(26)}${s.select('look',Object.fromEntries(this.api.looks.map((k,i)=>[k,s.t(i+10)])),w.look)}</label>
    <div class="we-row">${[50,51,52].map((i,j)=>this.button('size',s.t(i),j)).join('')}</div>
    <details class="we-exact" ${this.exact?'open':''}><summary>${this.word('exact')}</summary><div>
     ${['x','y','w','h'].map((k,i)=>`<label>${['X','Y',s.b.words[12],s.b.words[13]][i]} (%)<input type="number" step="0.1" min="${i<2?0:4.5}" max="${i<2?95.5:100}" value="${w[k]/10}" data-change="${k}"></label>`).join('')}
    </div></details><div class="we-row">${this.button('front',s.t(45))}${this.button('remove',s.b.words[16],'',d.widgets.length===1?'disabled':'')}</div>`;
 }
 privacy(){
  const s=this.s;
  return `<h3>${this.word('privacy')}</h3><small>${this.word('private_wall')}</small>
   ${s.s.canShare===false?'':`<label class="tick"><input type="checkbox" data-change="share" ${s.share?'checked':''}>${s.t(30)}</label>`}
   <small>${s.t(57)}</small>${this.button('visitor',mark('eye')+this.word('visitor'))}`;
 }
 render(stage){
  const s=this.s,b=s.b,labels=[s.t(22),s.t(54),this.word('theme'),this.word('privacy')];
  const layout=this.templateNames[Object.keys(s.layouts).indexOf(s.draft.layout)];
  const directions=['landscape','portrait'].map((key,i)=>this.button('format',mark(key)+'<span>'+this.word(key)+'</span>',key,on(this.portrait,!!i)+' aria-label="'+this.e(this.word(key))+'"')).join('');
  return `<div class="we-shell panel">
   <div class="we-canvas">
    <div class="we-row"><div><h3>Wall Display</h3><small>${this.e(this.sceneName(s.theme))} · ${layout}</small></div>
     <div class="we-switch">${directions}</div></div>
    <div class="we-bed ${this.portrait?'tall':''} ${this.grid?'grid':''}">${stage}</div>
    <div class="we-row we-hint"><small>${s.t(46)}</small>${this.button('grid',this.word('grid'),'',on(this.grid,true))}${this.button('preview',mark('eye')+s.t(27))}</div>
   </div>
   <aside class="we-side">
    <nav>${tabs.map((key,i)=>this.button('tool',mark(key)+labels[i],key,on(key,this.tab))).join('')}</nav>
    <div class="we-tools">${[()=>this.layouts(),()=>this.widgets(),()=>this.themes(),()=>this.privacy()][tabs.indexOf(this.tab)]()}</div>
   </aside>
   <div class="we-foot">${this.button('undo',mark('undo')+'<span>'+this.word('undo')+'</span>','','aria-label="'+this.e(this.word('undo'))+'"'+(this.undo.length?'':' disabled'))}
    <div data-error role="alert"></div>${this.button('cancel',b.words[10])}${this.button('save',b.words[9],'','class="primary"')}</div>
  </div>`;
 }
 template(key){
  const widgets=this.s.copyLayout(key);
  if(!widgets.length)return this.s.copyLayout('free');
  if(!this.portrait)return widgets;
  // Reflow only when a template is applied. Rotating a preview never rewrites an existing design.
  const small=new Set(['clock','date','next','status','prayers','week_strip','dual_clock','brand']);
  const rows=[];
  for(const item of widgets){
   const prev=rows.at(-1);
   if(prev&&prev.length===1&&!small.has(prev[0].kind)&&!small.has(item.kind))prev.push(item);
   else rows.push([item]);
  }
  const weights=rows.map(([item])=>({clock:165,brand:60,date:52,status:55,prayers:90,next:95,dual_clock:125,arch:248})[item.kind]||201);
  const factor=Math.min(1,(962-13*rows.length)/weights.reduce((a,b)=>a+b,0));
  let y=19;
  rows.forEach((row,i)=>{
   const h=Math.max(45,Math.floor(weights[i]*factor));
   row.forEach((it,j)=>Object.assign(it,{x:j?510:30,y,w:row.length===1?940:460,h}));
   y+=h+13;
  });
  return widgets;
 }
 proposal(kind){
  const used=this.s.draft.widgets,existing=used.find(w=>w.kind===kind);
  if(existing)return {...existing};
  const [width,height]=this.api.sizes[kind]||[295,235];
  const look=['arch','date','clock','mode','brand','analog'].includes(kind)?'clear':'glass';
  let best,score=Infinity;
  for(const ratio of [1,.88,.75,.62,.5]){
   const w=Math.min(960,Math.max(45,Math.round(width*ratio*(this.portrait?1.55:1))));
   const h=Math.min(960,Math.max(45,Math.round(height*ratio*(this.portrait?.65:1))));
   const xs=new Set([980-w,20]),ys=new Set([20,980-h]);
   for(const u of used){
    xs.add(u.x+u.w+12);xs.add(u.x-w-12);ys.add(u.y+u.h+12);ys.add(u.y-h-12);
   }
   for(const y of ys)for(const x of xs){
    if(x<0||y<0||x+w>1000||y+h>1000)continue;
    const overlap=used.reduce((n,u)=>n+Math.max(0,Math.min(x+w,u.x+u.w)-Math.max(x,u.x))*Math.max(0,Math.min(y+h,u.y+u.h)-Math.max(y,u.y)),0)/(w*h);
    if(!overlap)return {kind,x,y,w,h,look};
    if(overlap<score){score=overlap;best={kind,x,y,w,h,look};}
   }
  }
  return best;
 }
 group(k){return audioKinds.includes(k)?'listening':this.s.b.widgetGroup(k)}
 get groupKeys(){return ['all_widgets','time','prayer','fasting','quran','learning','family','listening']}
 openGallery(){
  if(!this.s.editing||this.dlg||!this.s.b.saveDesign)return;
  this.key='';this.category='all_widgets';this.query='';this.room=false;this.detail=false;
  this.scene=this.s.theme;this.night=this.s.dark;
  const dlg=this.dlg=document.createElement('dialog');
  dlg.className='we-gallery';dlg.setAttribute('aria-label',this.word('gallery'));
  this.s.root.append(dlg);
  dlg.addEventListener('cancel',e=>{e.preventDefault();this.back()});
  dlg.addEventListener('click',e=>{
   e.stopPropagation();
   const el=e.target.closest('[data-g]');
   if(el)this.action(el.dataset.g,el.dataset.key);
  });
  dlg.addEventListener('input',e=>{
   if(e.target.matches('[type=search]')){this.query=e.target.value;this.tiles()}
  });
  dlg.addEventListener('change',e=>{
   if(e.target.matches('[data-sky-choice]')){this.scene=e.target.value;this.tiles()}
  });
  this.draw();
  dlg.showModal();
  for(const k of ['ayah','hadith'])if(this.available.includes(k))this.s.b.loadReading(k);
 }
 closeGallery(focus=true){
  if(!this.dlg)return;
  const dlg=this.dlg;this.dlg=null;
  dlg.close();dlg.remove();
  if(focus)this.s.q('[data-cmd=gallery]')?.focus({preventScroll:true});
 }
 back(){
  if(!this.detail||!mobile()){this.closeGallery();return}
  this.detail=false;this.dlg.classList.remove('detail');this.dlg.scrollTop=this.scrollTop;
  this.dlg.querySelector('[data-g="show"][data-key="'+this.key+'"]')?.focus({preventScroll:true});
 }
 g(action,key,text,attrs=''){
  return '<button type="button" data-g="'+action+'" data-key="'+key+'" '+attrs+'>'+text+'</button>';
 }
 action(action,k){
  if(!this.s.editing||this.s.saving)return;
  switch(action){
   case 'back':this.back();return;
   case 'exit':this.closeGallery();return;
   case 'reset':this.query='';this.dlg.querySelector('input').value='';this.category='all_widgets';break;
   case 'filter':this.category=k;break;
   case 'light':this.night=k==='night';break;
   case 'zoom':this.room=k==='room';this.viewer();break;
   case 'show':
    this.key=k;
    if(mobile()){
     this.scrollTop=this.dlg.scrollTop;this.dlg.scrollTop=0;this.detail=true;this.dlg.classList.add('detail');
    }
    this.viewer();this.paintChoice();
    if(mobile())this.dlg.querySelector('[data-g=back]')?.focus({preventScroll:true});
    return;
   case 'confirm':{
    if(!this.s.can(k)||this.key!==k)return;
    const current=this.s.draft.widgets.find(w=>w.kind===k);
    if(!current){this.remember();this.s.draft.widgets.push(this.proposal(k))}
    this.s.selected=k;this.tab='widgets';this.exact=false;
    this.closeGallery(false);this.s.b.render();
    this.s.q('.selected')?.focus({preventScroll:true});return;
   }
   default:return;
  }
  if(action!=='zoom')this.tiles();
  this.dlg.querySelector('[data-g="'+action+'"][data-key="'+k+'"]')?.focus({preventScroll:true});
 }
 draw(){
  const s=this.s,dlg=this.dlg;
  const list=[...new Set([s.theme,s.s.theme.preset,...(s.s.allowed||[]).filter(key=>this.api.themes[key])])].filter(Boolean);
  if(!list.includes(this.scene))this.scene=s.theme;
  const choices=list.map(k=>'<option value="'+this.e(k)+'" '+(this.scene===k?'selected':'')+'>'+this.e(this.sceneName(k))+'</option>').join('');
  dlg.innerHTML=`<div class="we-inner">
   <div class="we-row we-bar"><b><img alt="" src="${this.api.logo}">NoorHub</b>
    <select data-sky-choice aria-label="${this.word('theme')}">${choices}</select>
    <div class="we-switch" data-light-switch></div>${this.g('exit','',mark('back')+'<span>'+s.t(28)+'</span>','aria-label="'+s.t(28)+'"')}</div>
   <div class="we-columns">
    <div class="we-choices"><div class="we-row"><h2 tabindex="-1" autofocus>${this.word('gallery')}</h2>
      <label>${mark('search')}<input type="search" value="${this.e(this.query)}" aria-label="${this.word('find_widget')}" placeholder="${this.word('find_widget')}"></label></div>
     <p>${this.word('choose_widget')}</p><div class="we-categories"></div><div class="we-results"></div></div>
    <div class="we-viewer" aria-live="polite"></div>
   </div></div>`;
  this.tiles();
 }
 tiles(){
  const s=this.s,d=this.dlg,options=this.available;
  const norm=t=>t.toLocaleLowerCase(s.b.lang).normalize('NFD').replace(/\p{M}/gu,'');
  const matched=options.filter(k=>(this.category==='all_widgets'||this.group(k)===this.category)&&
    norm(s.label(k)+' '+this.word(this.group(k))).includes(norm(this.query.trim())));
  const present=k=>s.draft.widgets.some(w=>w.kind===k);
  if(!matched.includes(this.key))this.key=matched.find(k=>!present(k))||matched[0]||'';
  s.palette(d,this.scene,this.night);
  d.style.setProperty('--we-image',this.ground(this.scene,this.night));
  d.querySelector('[data-light-switch]').innerHTML=['day','night'].map((k,i)=>this.g('light',k,mark(i?'style':'sun')+'<span>'+s.t(6+i)+'</span>',on(!!i,this.night)+' aria-label="'+s.t(6+i)+'"')).join('');
  d.querySelector('.we-categories').innerHTML=this.groupKeys.filter(g=>g==='all_widgets'||options.some(k=>this.group(k)===g)).map(g=>this.g('filter',g,this.word(g),on(g,this.category))).join('');
  d.querySelector('.we-results').innerHTML=[false,true].map(flag=>{
   const kinds=matched.filter(k=>present(k)===flag);
   if(!kinds.length)return '';
   return (flag?'<h3>'+this.word('on_board')+'</h3>':'')+'<div class="we-tiles">'+kinds.map(k=>`<div class="we-tile">${this.sample(k)}${this.example(k)?'<small class="we-demo">'+this.e(this.word('example'))+'</small>':''}
    ${this.g('show',k,'<span>'+this.e(s.label(k))+'</span>'+mark('right'),on(k,this.key))}</div>`).join('')+'</div>';
  }).join('')||'<p>'+this.word('no_matches')+'</p>'+this.g('reset','',this.word('all_widgets'));
  this.viewer();
 }
 paintChoice(){
  for(const b of this.dlg.querySelectorAll('[data-g=show]')){
   b.setAttribute('aria-pressed',String(b.dataset.key===this.key));
  }
 }
 sample(kind){
  const [ww,hh]=this.api.sizes[kind]||[300,210];
  const wide=['date','status','prayers','week_strip','next','dual_clock'].includes(kind);
  const k=kind;
  const look=['analog','brand','clock','day_ring','arch','mode','date','next'].includes(k)?'clear':'glass';
  const w=Math.min(wide?96:89,Math.max(46,ww/hh*91)),h=wide?65:86;
  const style=kind.startsWith('live_')?'inset:0':`left:${(100-w)/2}%;top:${(100-h)/2}%;width:${w}%;height:${h}%`;
  return '<div class="we-sample" inert aria-hidden="true">'+this.mirror({kind,look},style)+'</div>';
 }
 mirror(w,style,marked=false){
  const s=this.s,k=w.kind;
  let html;
  if(k==='studio'||k==='radio'){
   const voice=k==='radio'?'Assabile':s.reciters?.[s.voice]?.name||'Al-Fatiha';
   html='<strong>'+this.e(s.label(k))+'</strong><div class="readout">'+this.e(voice)+'</div><div class="we-wave">'+Array.from({length:34},(_,i)=>'<i style="height:'+(14+Math.abs(Math.sin(.3+i*5.31)*Math.cos(i*.36))*86)+'%"></i>').join('')+'</div>';
  }else if(k==='mode')html='<span class="orb">'+mark(this.night?'sun':'style')+'</span>';
  else html=this.example(k)||s.content(k);
  return `<div data-kind="${k}" class="widget${marked?' we-proposed':''}" style="${style}"><div dir="${s.b.dir}" class="face ${w.look}">${html}</div></div>`;
 }
 // Examples never enter the board state or its timers, even in the placement view.
 example(k){
  const s=this.s,v=s.v;
  if(k.startsWith('weather_')&&!v.weather)
   return s.weatherCard(k,{temp:18,unit:'°C',condition:'partlycloudy',feels:17,humidity:64,wind:12,windUnit:'km/h'});
  if(['goal_progress','family_goal'].includes(k)&&!v[k]?.target)
   return s.metricCard(k,{[k]:{title:s.label(k),total:7,target:10,unit:''}});
  let value='';
  if(k==='journey'&&!v.journey)value='45%';
  if(k==='verse_plan'&&!v.verse_plan?.length){
   return '<strong>'+this.e(s.label(k))+'</strong><div class="rows plan"><div><bdi>1:1</bdi><time>07:30</time></div><div><bdi>2:255</bdi><time>19:00</time></div></div>';
  }
  if(k==='verse_next'&&!v.verse_plan?.length)value='07:30';
  if(k==='iqama'&&!v.iqama)value='13:00';
  if(k==='iqama_left'&&!v.iqama)value='00:15:00';
  if(k==='kahf_left'&&!v.kahf||k==='night_left'&&!v.night)value='01:30:00';
  if(k==='iftar_countdown'&&(!v[k]?.start||v[k].season===false))value='00:45:00';
  if(k==='friday'&&!v.friday)value='13:00';
  if(!v[k])value=({fast_wake:'05:15',tahajjud_wake:'03:45',verse_wake:'07:30',suhoor_wake:'05:05',kahf:'10:00'})[k]||value;
  return value?'<strong>'+this.e(s.label(k))+'</strong><div class="readout" dir="ltr">'+value+'</div>':'';
 }
 viewer(){
  const s=this.s,k=this.key,d=this.dlg,area=d.querySelector('.we-viewer');
  area.hidden=!k;
  if(!k){area.replaceChildren();return}
  const placed=s.draft.widgets.some(w=>w.kind===k),prop=this.proposal(k);
  const overlap=!placed&&s.draft.widgets.some(w=>w.x<prop.x+prop.w&&w.y<prop.y+prop.h&&w.x+w.w>prop.x&&w.y+w.h>prop.y);
  const stage=this.room?'<div class="we-context '+(this.portrait?'tall':'')+'"><div class="we-scene" inert aria-hidden="true"><div class="we-land"></div>'+
    s.draft.widgets.filter(w=>s.can(w.kind)&&w.kind!==k).map(w=>this.mirror(w,s.styleWidget(w))).join('')+
    this.mirror(prop,s.styleWidget(prop),true)+'</div></div>':this.sample(k);
  const notes=[];
  if(this.example(k)||k==='studio'&&!s.reciters)notes.push(this.word('example'));
  if(audioKinds.includes(k))notes.push(this.word('silent_preview'));
  if(s.hiddenForVisitor(k))notes.push(this.word('not_on_saver'));
  if(overlap)notes.push(this.word('placement_hint'));
  if(s.seasonal(k))notes.push(this.word('offseason'));
  area.innerHTML=`
   ${this.g('back','',mark('back')+s.t(54),'class="we-back"')}
   <div class="we-row"><span>${mark('eye')} ${s.t(27)}</span><div class="we-switch">${this.g('zoom','solo',this.word('one_widget'),on(this.room,false))}${this.g('zoom','room',this.word('on_wall'),on(this.room,true))}</div></div>
   ${stage}
   <div class="we-row"><h3>${this.e(s.label(k))}</h3><small>${this.word(this.group(k))}</small></div>
   ${notes.length?'<p>'+notes.map(this.e).join(' · ')+'</p>':''}
   ${this.g('confirm',k,(placed?'':mark('widgets'))+(placed?this.word('edit_widget'):s.b.words[11]),'class="primary"')}
   <small>${placed?this.word('on_board'):s.t(46)}</small>`;
  area.scrollTop=0;
  for(const arc of d.querySelectorAll('.arc'))s.arc(arc,true);
  for(const minutes of d.querySelectorAll('[data-minutes]')){
   const mins=Math.ceil((Date.parse(s.v.next?.start)-s.now)/60000);
   minutes.textContent=mins>=0?s.t(33)+' '+mins+' min':'—';
  }
  s.b.clocks();
 }
}
