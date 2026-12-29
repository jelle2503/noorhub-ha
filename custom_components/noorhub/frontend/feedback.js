import {readCatalog} from './read-catalog.js';
const html=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nonce=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
const states={open:'Open',answered:'Beantwoord',closed:'Afgehandeld'};
const errors={rate:'Te veel verzoeken. Probeer het later opnieuw.',invalid:'Controleer de ingevulde velden.',missing:'Deze melding is niet meer beschikbaar.',closed:'Deze melding is afgehandeld.'};
// Treat both the signed pilot notes and the Marketplace release body as plain text.
// No remote links, markup or actions are evaluated.
function changeParts(line){
 const match=/^\*\*([^*]{1,100})\*\*\s*[-–—]\s*(.+)$/u.exec(line);
 return match?{title:match[1],body:match[2]}:{title:'',body:line};
}
// Compare the numeric release, then beta ordinal. Final follows beta for the same base.
function releaseParts(text,marketplace){
 const match=/^(\d{1,8})\.(\d{1,8})\.(\d{1,8})(?:b([1-9]\d{0,7}))?$/.exec(text);
 if(!match||(!marketplace&&match[4]))return null;
 return [Number(match[1]),Number(match[2]),Number(match[3]),Number(match[4]||Infinity)];
}

const releaseLanguages=new Map([
 ['english','en'],['nederlands','nl'],['العربية','ar'],['deutsch','de'],['español','es'],
 ['français','fr'],['bahasa indonesia','id'],['türkçe','tr'],['اردو','ur']
]);
function localizedChanges(notes,locale){
 const lines=lang=>Array.isArray(notes?.[lang])?notes[lang].filter(s=>typeof s==='string'&&s.trim()):[];
 const dutch=lines('nl'),english=lines('en'),chosen=lines(locale);
 // A legacy translation may describe just the first three items. Keep the
 // matching language and direction for each of the remaining entries.
 const fallback=english.length&&(dutch.length<=3||english.length>=dutch.length)?'en':'nl';
 const base=fallback==='en'?english:dutch;
 const source=chosen.length&&(base.length<=3||chosen.length>=base.length)?chosen:base;
 return source.map((line,i)=>({
  text:chosen[i]||line,lang:chosen[i]?locale:fallback,source:dutch[i]||line
 }));
}
const style=`
.release{display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;margin:.9rem 0;padding:1rem;border-radius:.9rem;background:var(--nh-card-soft,#e9f1ed);border:1px solid var(--nh-line,#aaa);border-inline-start:4px solid var(--nh-primary,#18483b)}
.release[hidden]{display:none}
.release svg{color:var(--nh-card-primary-ink,inherit);flex-shrink:0}
.release div{flex:1 1 11rem;min-width:0;overflow-wrap:anywhere}
.release small{display:block;margin-top:.25rem}
.release .changes{flex:1 0 100%;min-width:0;padding-block-start:.7rem;border-top:1px solid var(--nh-line,#aaa)}
.changes strong{font-size:.92em}
.changes ul{margin:.45rem 0 0;padding-inline-start:1.2rem;line-height:1.45;font-size:.95em}
.changes li+li{margin-block-start:.3rem}
.changes li::marker{color:var(--nh-card-primary-ink,inherit)}
.changes+.primary{margin-inline-start:auto}
.release .primary{flex:0 1 auto;min-width:0;white-space:normal}
.release [role=status]{flex-basis:100%;margin:0}
.release [role=status]:empty{display:none}
.list button.unread{background:var(--nh-card-soft,#e9f1ed);border-inline-start:4px solid var(--nh-primary,#18483b)}
.unread em{color:var(--nh-card-primary-ink,#18483b);font-style:normal;font-weight:650;font-size:.85em}
:host{color:inherit;font:inherit}dialog{font:inherit;color:var(--nh-card-text,inherit);background:var(--nh-card,#fff);border:1px solid var(--nh-line,#aaa);border-radius:16px;width:min(38rem,94vw);max-height:88dvh;box-sizing:border-box;padding:clamp(1rem,3vw,1.8rem);box-shadow:0 12px 50px #0004}dialog::backdrop{background:var(--nh-scrim,#12221ed0)}*{box-sizing:border-box}[hidden]{display:none!important}
header,.actions,.meta{display:flex;align-items:center;gap:.55rem;flex-wrap:wrap}header{justify-content:space-between}h2,h3,p{margin:.5rem 0}h2{font-size:1.35rem}.actions{margin:1rem 0}.meta,small{font-size:.84em}.messages{list-style:none;padding:0}.messages li{border-inline-start:3px solid var(--nh-accent,#a58242);padding:.5rem .85rem;margin:.75rem 0}.messages p{white-space:pre-wrap;overflow-wrap:anywhere}
label{display:grid;gap:.2rem;margin:.8rem 0;font-weight:600}input,select,textarea,button{font:inherit;color:inherit}input,select,textarea{width:100%;background:var(--nh-card,#fff);border:1px solid var(--nh-line,#aaa);border-radius:.5rem;padding:.54rem}textarea{resize:vertical;min-height:6rem}button{background:transparent;border:1px solid var(--nh-line,#aaa);border-radius:.5rem;min-height:40px;padding:.45rem .8rem;cursor:pointer}button:disabled{opacity:.55}button.primary{background:var(--nh-primary,#18483b);color:var(--nh-on-primary,#fff)}button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:2px solid currentColor;outline-offset:2px}.list{display:grid;gap:.4rem}.list button{display:grid;text-align:start;gap:.15rem;overflow-wrap:anywhere}.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(13rem,100%),1fr));gap:.15rem .8rem}.notice{font-size:.9em}.error{color:var(--nh-danger,#b33)}
.changes .all-changes{display:flex;align-items:center;gap:.45rem;margin-top:.7rem;font-weight:650;color:var(--nh-card-primary-ink,inherit);border-color:var(--nh-card-line,#aaa)}
.changes .all-changes[aria-expanded=true]{background:var(--nh-card,transparent)}
dialog.release-view{padding:0;width:min(912px,96vw);max-width:96vw;max-height:94dvh;border-radius:22px;border-color:var(--nh-card-line,#49546c);border-top:2px solid var(--nh-accent,#ddbd77);background:var(--nh-bg,#f8faf9);color:var(--nh-text,inherit);overflow:hidden;box-shadow:0 20px 96px #0006}
.release-view[open]{display:flex;flex-direction:column}
.release-view::backdrop{background:var(--nh-scrim,#070e20a3);backdrop-filter:blur(4px)}
.release-view header{display:block;position:relative;isolation:isolate;padding:22px 28px 0;background:linear-gradient(112deg,color-mix(in srgb,var(--nh-primary,#25365a) 18%,var(--nh-card,#fff)),var(--nh-card,#fff));color:var(--nh-card-text,inherit);border-bottom:1px solid var(--nh-card-line,#49546c)}
.release-view header::before{content:'';position:absolute;inset:0;pointer-events:none;z-index:-1;background:var(--art,none) right 10% center/auto 112% no-repeat;opacity:.38;mask-image:linear-gradient(to right,transparent 30%,black 78%)}
.release-view header small{display:block;padding-inline-end:44px;font-size:.74rem;letter-spacing:.11em;text-transform:uppercase;font-weight:700;color:var(--nh-card-accent-ink,inherit)}
.release-view h2{margin:8px 0 16px;padding-inline-end:44px;font:500 clamp(1.7rem,4vw,2.2rem)/1.14 Georgia,serif}
.release-view .x{position:absolute;inset-inline-end:18px;top:17px;border-radius:50%;width:40px;height:40px;padding:0;font:22px/1 system-ui;background:var(--nh-card,#fff);border-color:var(--nh-card-line,#aaa)}
.release-view nav{display:flex;align-items:stretch;gap:clamp(12px,3vw,24px)}
.release-view nav button{border:0;border-bottom:3px solid transparent;border-radius:0;font-size:.94rem;font-weight:650;padding:7px 0 10px;overflow-wrap:anywhere;min-height:44px;color:var(--nh-card-muted,inherit)}
.release-view nav [aria-pressed=true]{color:var(--nh-card-accent-ink,inherit);border-color:currentColor}
.release-view .history-row{display:flex;align-items:center;gap:6px;min-width:0}
.release-view .history-row nav{flex:1;overflow-x:auto;min-width:0;gap:6px;scrollbar-width:thin;overscroll-behavior:contain}
.history-row>button{padding:0;min-width:34px;background:transparent;font-size:1.45rem;border:0}
.history-row:dir(rtl)>button{transform:scaleX(-1)}
.release-view nav [role=tab]{flex:none;white-space:nowrap;display:grid;gap:4px;padding:8px 14px;border-radius:12px 12px 0 0;background:transparent;font-variant-numeric:tabular-nums}
.release-view nav [role=tab] span{font-size:.76rem;font-weight:500}
.release-view .history-count{display:inline-block;font:600 .85rem/1.2 system-ui,sans-serif;vertical-align:middle;border:1px solid var(--nh-card-line,#aaa);border-radius:1em;padding:5px 10px;margin-inline-start:10px}
.release-view nav [aria-selected=true]{background:color-mix(in srgb,var(--nh-card-accent-ink,currentColor) 12%,transparent);border-color:currentColor;color:var(--nh-card-accent-ink,inherit)}
.release-view nav [aria-current=true] b::before{content:'✓ ';color:var(--nh-card-accent-ink,inherit)}
.release-view .history-refresh{font-size:.82rem;padding:6px;min-height:36px}
.release-view .release-body{min-height:0;overflow:auto;overscroll-behavior:contain;padding:18px 26px 26px;scrollbar-width:thin}
.release-view .release-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.release-view .change-card{display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-content:start;align-items:center;gap:8px;overflow-wrap:anywhere;border:1px solid var(--nh-card-line,#aaa);border-radius:15px;background:var(--nh-card,#fff);color:var(--nh-card-text,inherit);padding:16px;text-align:start}
.change-card svg,.change-card b{color:var(--nh-card-accent-ink,inherit)}
.change-card span{grid-column:1/-1;font-size:.92rem;line-height:1.5}
.change-card b{font-size:1.2rem;line-height:1}
.change-card:dir(rtl) b{transform:rotate(180deg)}
.release-view button.change-card:hover,.release-view .x:hover{border-color:var(--nh-card-accent-ink,currentColor)}
.release-view button:focus-visible{outline-offset:-3px}
.release-view footer{border-top:1px solid var(--nh-line,#aaa);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:14px 26px}
.release-view footer div{flex:1 1 11rem;min-width:0;overflow-wrap:anywhere}
.release-view footer .primary{border:0;border-radius:11px;padding:10px 19px;font-weight:700;min-height:45px;background:var(--nh-action,#18483b);color:var(--nh-on-action,#fff)}
.release-view footer p{margin:0;font-size:.86em}
@media(max-width:680px){
 .release-view header{padding:16px 16px 0}.release-view .release-body,.release-view footer{padding:14px}
 .release-view .release-grid{grid-template-columns:1fr}.release-view .change-card{padding:14px}
 .release-view .x{top:12px;inset-inline-end:12px}.release-view nav button{font-size:.86rem}
 .release-view header::before{opacity:.2}
}
@media(max-height:500px){
 .release-view header{padding-block-start:8px}.release-view header small{display:none}.release-view h2{font-size:1.3rem;margin:5px 0}
 .release-view footer{padding-block:7px}
}
`;
class NoorHubFeedback extends HTMLElement{
 constructor(){
  super();this.attachShadow({mode:'open'});this.shadowRoot.innerHTML='<style>'+style+'</style><dialog aria-labelledby="heading"><header><h2 id="heading"></h2><button type="button" data-do="close">×</button></header><div class="notice" role="status"></div><main></main></dialog>';
  this.dialog=this.get('dialog');this.shadowRoot.addEventListener('click',e=>this.click(e));
  this.shadowRoot.addEventListener('submit',e=>this.submit(e));
  this.dialog.addEventListener('close',()=>{this.generation++;this.remove();this.opener?.focus();});
 }
 get(s){return this.shadowRoot.querySelector(s);}
 t(key){return this.translateLabel?.(key)||key;}
 caption(key){return html(this.t(key));}
 open(config){
  Object.assign(this,config);this.generation=0;this.page=0;
  this.get('#heading').textContent=this.t(config.inbox?'Berichten':'Centraal meldpunt');
  this.get('[data-do=close]').setAttribute('aria-label',this.t('Sluiten'));
  this.dialog.showModal();
  if(config.inbox){
   if(config.mailbox){
    this.release=document.createElement('section');
    this.release.className='release';this.release.hidden=true;
    this.get('main').before(this.release);
    config.mailbox.updateMailbox();
   }
   if(config.reading){
    const note=document.createElement('button');
    note.type='button';note.className='primary';note.dataset.do='journey';
    note.textContent='Quran Journey · '+config.reading.text;
    this.get('main').before(note);
   }
   this.show('<div class="actions">'+this.button('new','Nieuwe melding')+this.button('own','Vernieuwen')+'</div>');
   this.listing();
  }else this.compose();
 }
 showInstalled(news){
  if(!this.release||!this.dialog.open)return;
  if(!news){this.installed?.remove();this.installed=null;this.installedItem=null;return;}
  if(!this.installed){
   this.installed=document.createElement('section');
   this.installed.className='release installed';
   this.release.after(this.installed);
  }
  const changed=this.installedItem?.version!==news.version;
  this.installedItem=news;
  if(!changed)return;
  this.installed.innerHTML='<div><b>'+this.caption('Update geïnstalleerd')+' · <bdi>NoorHub '+html(news.version)+'</bdi></b>'+
   '<small>'+this.caption(news.channel==='beta'?'Vroege updates':'Stabiel')+'</small></div>'+this.button('installed-changes','Wat is er nieuw?');
  this.installed.querySelector('button').setAttribute('aria-haspopup','dialog');
 }
 showRelease(item){
  if(!this.release||!this.dialog.open)return;
  const content=item&&JSON.stringify([item.key,item.canManage,item.changes,item.previous,this.locale]);
  this.installing=!!this.mailbox.installing;
  if(this.releaseKey===content){
   for(const button of this.shadowRoot.querySelectorAll('[data-do=install-update]')){
    button.disabled=this.installing;
    button.textContent=this.t(this.installing?'Even geduld…':item?.restart?'Home Assistant herstarten':'Update installeren');
   }
   return;
  }
  if(!this.view?.hasAttribute('data-installed'))this.view?.close();
  this.releaseKey=content;
  this.releaseItem=item;
  this.release.hidden=!item;
  this.release.replaceChildren();
  if(!item)return;
  const title=item.restart?'Update geïnstalleerd':'Update beschikbaar';
  const detail=item.restart&&item.canManage?this.caption('Herstart Home Assistant en controleer de nieuwe versie.'):
   '<bdi>NoorHub '+html(item.version)+'</bdi> · '+this.caption(item.channel==='beta'?'Vroege updates':'Stabiel');
  this.release.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>'+
   '<div><b>'+this.caption(title)+(item.restart&&item.canManage?' · <bdi>'+html(item.version)+'</bdi>':'')+'</b><small>'+detail+'</small></div>'+
   (item.canManage?this.button('install-update',this.installing?'Even geduld…':item.restart?'Home Assistant herstarten':'Update installeren',true):'')+'<p role="status"></p>';
  const install=this.release.querySelector('button');
  if(item.changes.length){
   const section=document.createElement('section');
   section.className='changes';
   const label=document.createElement('strong');
   label.textContent=this.t('Wat is er nieuw?');
   const list=document.createElement('ul');
   list.lang=item.changes[0].lang;
   list.dir=['ar','ur'].includes(list.lang)?'rtl':'ltr';
   for(const {text} of item.changes.slice(0,3)){
    const row=document.createElement('li');
    const {title,body}=changeParts(text);
    if(title){
     const bold=document.createElement('b');
     bold.textContent=title;
     row.append(bold,' — ');
    }
    row.append(body);
    list.append(row);
   }
   section.append(label,list);
   if(item.changes.length>3){
    const more=document.createElement('button');
    more.type='button';more.className='all-changes';more.dataset.do='all-changes';
    more.setAttribute('aria-haspopup','dialog');more.setAttribute('aria-expanded','false');
    more.textContent=this.t('Alle wijzigingen bekijken')+' ('+item.changes.length+')';
    section.append(more);
   }
   (install||this.release.querySelector('[role=status]')).before(section);
  }
  if(install){install.disabled=this.installing;install.dataset.release=item.key;}
 }
 openInstalled(config,news){
  Object.assign(this,config);
  const changes=localizedChanges(news.notes,this.locale);
  const hasNotes=changes.length>0;
  if(!changes.length)changes.push({text:this.t('Er is geen toelichting bij deze versie.'),lang:this.locale});
  const prior=news.notes?.previous;
  this.openChanges({version:this.version,channel:news.channel,changes,hasNotes,
   prior:prior?.version,previous:localizedChanges(prior,this.locale)});
 }
 openChanges(installed=null){
  const item=installed||this.mailbox.currentUpdate();
  if(!item||item.restart||!installed&&item.key!==this.releaseItem?.key||this.view?.open)return;
  const view=this.view=document.createElement('dialog');
  if(installed)view.dataset.installed='true';
  view.className='release-view';
  view.setAttribute('aria-labelledby','changes-heading');
  if(this.releaseArt)view.style.setProperty('--art','url("'+this.releaseArt+'")');
  view.innerHTML='<header><small></small><h2 id="changes-heading" tabindex="-1" autofocus>'+this.caption('Wat is er nieuw?')+'</h2>'+
   '<button type="button" class="x" data-do="close-changes" aria-label="'+this.caption('Sluiten')+'">×</button><nav></nav></header>'+
   '<div class="release-body"><div class="release-grid"></div></div>'+
   '<footer><div><small></small><p role="status"></p></div>'+(installed||!item.canManage?this.button('close-changes','Sluiten',true):this.button('install-update','Update installeren',true))+'</footer>';
  this.release?.querySelector('.all-changes')?.setAttribute('aria-expanded','true');
  view.querySelector('header small').textContent=['NoorHub',this.planName,'·',this.t(item.channel==='beta'?'Vroege updates':'Stabiel')].filter(Boolean).join(' ');
  view.querySelector('footer small').textContent=this.t('Geïnstalleerde versie')+' · '+this.version;
  if(!installed&&item.canManage)view.querySelector('button.primary').dataset.release=item.key;
  const tabs=view.querySelector('nav');
  const select=(tab,changes)=>{
   for(const btn of tabs.children){
    if(this.history){
     btn.setAttribute('aria-selected',String(btn===tab));
     btn.tabIndex=btn===tab?0:-1;
    }else btn.setAttribute('aria-pressed',String(btn===tab));
   }
   const grid=view.querySelector('.release-grid');
   grid.replaceChildren();
   changes.forEach((change,i)=>{
    const {title,body}=changeParts(change.text);
    const link=(!this.history||tab.dataset.version===this.version)&&this.releaseLink?.(changeParts(change.source).title);
    const card=document.createElement(link?'button':'article');
    card.className='change-card';
    card.lang=change.lang;
    card.dir=['ar','ur'].includes(change.lang)?'rtl':'ltr';
    card.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+
     (link?.icon||'<path d="M12 3v18M3 12h18M5.5 5.5l13 13M18.5 5.5l-13 13"/>')+'</svg><strong></strong><span></span>';
    card.querySelector('strong').textContent=title||this.t('Wijziging')+' '+(i+1);
    card.querySelector('span').textContent=body.replace(/\*\*/g,'');
    if(link){
     card.type='button';
     card.querySelector('strong').insertAdjacentHTML('afterend','<b aria-hidden="true">›</b>');
     card.onclick=()=>{
      if(!installed&&(this.installing||this.mailbox.currentUpdate()?.key!==item.key))return;
      const standalone=installed&&!this.inbox;
      (standalone?view:this.dialog).addEventListener('close',link.open,{once:true});
      view.close();
      if(!standalone)this.dialog.close();
     };
    }
    grid.append(card);
   });
   grid.parentElement.scrollTop=0;
  };
  const tab=(label,version,entries)=>{
   const button=document.createElement('button');
   button.type='button';button.textContent=this.t(label)+' · '+version;
   button.onclick=()=>select(button,entries);
   tabs.append(button);
  };
  tab(installed?'Geïnstalleerde versie':'Update beschikbaar',item.version,item.changes);
  if(item.previous.length)tab(installed?'Vorige versie':'Geïnstalleerde versie',installed?item.prior:this.version,item.previous);
  tabs.firstElementChild.click();
  view.addEventListener('close',()=>{
   view.remove();
   if(installed&&!this.inbox){this.remove();this.opener?.focus();}
   if(this.view===view){
    this.view=null;
    this.release?.querySelector('.all-changes')?.setAttribute('aria-expanded','false');
   }
  },{once:true});
  this.shadowRoot.append(view);
  view.showModal();
  if(this.history)this.historyTabs(view,item,select);
 }
 async historyTabs(view,item,select){
  const [title,beta,refresh,failed,ready]=historyWords[this.locale]||historyWords.en;
  const tabs=view.querySelector('nav'),grid=view.querySelector('.release-body');
  const status=view.querySelector('footer [role=status]'),head=view.querySelector('header small');
  const heading=view.querySelector('h2'),count=document.createElement('span');
  heading.textContent=title;count.className='history-count';heading.append(count);
  const installed=this.version,rows=new Map();
  const include=row=>{
   if(!row||!releaseParts(row.version,true)||typeof row.beta!=='boolean'||row.beta!==row.version.includes('b'))return;
   const changes=localizedChanges(row.notes,this.locale);
   if(changes.length)rows.set(row.version,{...row,changes});
  };
  try{
   const saved=await bundledHistory();
   if(Array.isArray(saved))saved.forEach(include);
  }catch{ /* Always keep installed notes available, even offline. */ }
  if(!view.open)return;
  extraReleases.forEach(include);
  if(item.prior&&item.previous.length&&!rows.has(item.prior)&&releaseParts(item.prior,true))
   rows.set(item.prior,{version:item.prior,beta:item.prior.includes('b'),changes:item.previous});
  const own=rows.get(installed);
  if(!own||item.hasNotes)rows.set(installed,{...own,version:installed,beta:installed.includes('b'),changes:item.changes});
  const row=document.createElement('div');
  row.className='history-row';
  tabs.replaceWith(row);row.append(tabs);
  tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label',title);
  grid.id='history-body';grid.setAttribute('role','tabpanel');grid.tabIndex=0;
  const move=(index,focus)=>{
   const tab=tabs.children[(index+tabs.children.length)%tabs.children.length];
   if(focus)tab.focus({preventScroll:true});
   tab.click();
  };
  const current=()=>tabs.querySelector('[aria-selected=true]');
  const index=()=>Array.from(tabs.children).indexOf(current());
  const arrow=(direction,label)=>{
   const btn=document.createElement('button');
   btn.type='button';btn.textContent=direction<0?'‹':'›';btn.setAttribute('aria-label',this.t(label));
   btn.onclick=()=>move(index()+direction,false);
   return btn;
  };
  row.prepend(arrow(-1,'Vorige'));row.append(arrow(1,'Volgende'));
  tabs.onkeydown=e=>{
   const step=getComputedStyle(tabs).direction==='rtl'?-1:1;
   const positions={Home:0,End:tabs.children.length-1,ArrowRight:index()+step,ArrowLeft:index()-step};
   if(Object.hasOwn(positions,e.key)){e.preventDefault();move(positions[e.key],true);}
  };
  const render=()=>{
   const active=current()?.dataset.version||installed;
   tabs.replaceChildren();
   const entries=[...rows.values()].sort((a,b)=>{
    const x=releaseParts(a.version,true),y=releaseParts(b.version,true);
    if(!x||!y)return x?1:-1;
    for(let i=0;i<4;i++)if(x[i]!==y[i])return y[i]-x[i];
    return 0;
   });
   for(const {version,beta:isBeta,date,changes} of entries){
    const channel=isBeta?beta:this.t('Stabiel');
    const btn=document.createElement('button');
    btn.type='button';btn.setAttribute('role','tab');btn.dataset.version=version;
    btn.id='release-'+tabs.children.length;btn.setAttribute('aria-controls',grid.id);
    const name=document.createElement('b'),label=document.createElement('span');
    name.dir='ltr';name.textContent=version;label.textContent=channel;
    if(version===installed){
     btn.setAttribute('aria-current','true');
     btn.setAttribute('aria-label',[version,channel,this.t('Geïnstalleerde versie')].join(' · '));
    }
    btn.append(name,label);
    btn.onclick=()=>{
     select(btn,changes);
     count.textContent=changes.length+' '+this.t(changes.length===1?'Wijziging':'Wijzigingen').toLocaleLowerCase(this.locale);
     count.hidden=version===installed&&!item.hasNotes&&!own;
     grid.setAttribute('aria-labelledby',btn.id);
     const day=date&&Number.isFinite(Date.parse(date))?new Intl.DateTimeFormat(this.locale,{dateStyle:'long',timeZone:'UTC'}).format(new Date(date)):'';
     head.textContent=['NoorHub',channel,day].filter(Boolean).join(' · ');
     btn.scrollIntoView({block:'nearest',inline:'nearest'});
    };
    tabs.append(btn);
   }
   Array.from(tabs.children).find(b=>b.dataset.version===active).click();
  };
  render();
  const reload=document.createElement('button');
  reload.type='button';reload.className='history-refresh';reload.textContent=refresh;
  view.querySelector('footer').append(reload);
  reload.onclick=async()=>{
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000);
   view.addEventListener('close',()=>controller.abort(),{once:true});
   reload.disabled=true;status.textContent='…';
   try{
    const response=await fetch('https://api.github.com/repos/jelle2503/noorhub-ha/releases?per_page=100',
      {credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});
    if(!response.ok)throw Error();
    const remote=await response.json();
    if(!Array.isArray(remote)||!remote.length)throw Error();
    if(!view.open)return;
    for(const entry of remote.slice(0,100)){
     const version=entry?.tag_name;
     if(typeof version!=='string'||!releaseParts(version,true)||entry.draft!==false||
        !entry.published_at||!Number.isFinite(Date.parse(entry.published_at))||rows.has(version))continue;
     const record={version,beta:entry.prerelease,date:entry.published_at,notes:Mailbox.marketplaceNotes(entry.body,version)};
     include(record);
     if(rows.has(version))extraReleases.set(version,record);
    }
    render();status.textContent=ready+' · '+rows.size;
   }catch{status.textContent=failed;}
   finally{clearTimeout(timeout);reload.disabled=false;}
  };
 }
 note(message,error=false){const n=this.get('.notice');n.textContent=message;n.classList.toggle('error',error);}
 button(action,label,primary=false){return '<button type="button" data-do="'+action+'" class="'+(primary?'primary':'')+'">'+this.caption(label)+'</button>';}
 show(markup){this.get('main').innerHTML=markup;}
 compose(){
  this.note(this.demo?this.t('Demomeldingen blijven in deze browser.'):'');
  this.formNonce=nonce();this.show('<div class="actions">'+this.button('own','Mijn meldingen')+'</div><form data-form="create"><h3>'+this.caption('Nieuwe melding')+'</h3><div class="fields"><label>'+this.caption('Soort melding')+'<select name="category"><option value="bug">'+this.caption('Bug')+'</option><option value="idea">'+this.caption('Verbetering')+'</option></select></label><label>'+this.caption('Onderdeel')+'<select name="module"><option value="">'+this.caption('Algemeen')+'</option>'+this.modules.map(n=>'<option value="'+html(n)+'">'+html(this.t(n))+'</option>').join('')+'</select></label></div><label>'+this.caption('Onderwerp')+'<input name="title" minlength="2" maxlength="100" required></label><label>'+this.caption('Beschrijving')+'<textarea name="body" minlength="5" maxlength="3000" rows="4" required></textarea></label><p class="meta">'+this.caption('NoorHub Support ontvangt je tekst, het onderdeel en je NoorHub-versie.')+' '+html(this.version)+'</p><button class="primary" type="submit">'+this.caption('Melding versturen')+'</button></form>');
 }
 async run(op,data,success){
  if(this.busy)return;this.busy=true;
  const token=this.generation;
  this.dialog.setAttribute('aria-busy','true');this.note(this.t('Even geduld…'));
  const controls=[...this.get('main').querySelectorAll('button,input,textarea,select')];
  controls.forEach(n=>n.disabled=true);
  try{
   const result=await this.request(op,data);
   if(token===this.generation&&this.isConnected){this.note('');success(result);}
  }catch(e){
   if(token===this.generation&&this.isConnected)this.note(this.t(errors[e?.message]||'Verbinding met het meldpunt mislukt. Probeer opnieuw.'),true);
  }finally{this.busy=false;this.dialog.removeAttribute('aria-busy');controls.forEach(n=>n.disabled=false);}
 }
 item(t){
  const news=t.category==='notice';
  const date=new Intl.DateTimeFormat(this.locale,{dateStyle:'medium'}).format(t.updated||Date.now());
  const label=news?'NoorHub · '+date:html(t.id)+' · '+this.caption(states[t.status]);
  const badge=t.unread?'<em>'+this.caption(news?'Nieuw bericht':'Nieuw antwoord')+'</em>':'';
  return '<button type="button" '+(news?'data-notice':'data-ticket')+'="'+html(t.id)+'" class="'+(t.unread?'unread':'')+'">'+
   badge+'<b dir="auto">'+html(t.title)+'</b><small>'+label+'</small></button>';
 }
 async listing(page=0){
  await this.run('list',{page},result=>{
   this.page=page;this.show('<h3>'+this.caption('Mijn meldingen')+'</h3><div class="actions">'+this.button('new','Nieuwe melding')+this.button('refresh-list','Vernieuwen')+'</div><div class="list">'+result.items.map(t=>this.item(t)).join('')+'</div>'+(!result.items.length&&(!this.release||this.release.hidden)?'<p>'+this.caption('Nog geen meldingen')+'</p>':'')+'<div class="actions">'+(page?this.button('previous','Vorige'):'')+(result.more?this.button('next','Volgende'):'')+'</div>');
  });
 }
 detail(t){
  this.ticket=t.id;this.formNonce=nonce();
  this.show('<div class="actions">'+this.button('list','Mijn meldingen')+this.button('refresh-ticket','Vernieuwen')+'</div><h3>'+html(t.title)+'</h3><p class="meta"><b>'+html(t.id)+'</b> · '+this.caption(states[t.status])+' · '+this.caption(t.category==='bug'?'Bug':'Verbetering')+' · '+html(t.module||this.t('Algemeen'))+' · v'+html(t.version)+'</p><ol class="messages">'+t.messages.map(m=>'<li><small>'+this.caption(m.author==='support'?'NoorHub Support':'Melder')+' · '+html(new Intl.DateTimeFormat(this.locale,{dateStyle:'short',timeStyle:'short'}).format(m.stamp))+'</small><p>'+html(m.body)+'</p></li>').join('')+'</ol>'+
   (t.status!=='closed'?'<form data-form="reply">'+'<label>'+this.caption('Aanvulling')+'<textarea name="body" required maxlength="3000" rows="3"></textarea></label><button class="primary" type="submit">'+this.caption('Versturen')+'</button></form>':''));
 }
 markDisplayed(id,action,data){
  const displayed=()=>{
   if(!this.isConnected||!this.dialog.open||this.ticket!==id||!this.get('.messages'))return;
   this.request(action,data).catch(()=>{});
  };
  if(document.hidden)document.addEventListener('visibilitychange',displayed,{once:true});
  else displayed();
 }
 async click(event){
  const button=event.target.closest('button');
  if(!button||button.disabled)return;
  const op=button.dataset.do;
  if(op==='all-changes'){this.openChanges();return;}
  if(op==='installed-changes'&&this.installedItem){this.openInstalled({},this.installedItem);return;}
  if(op==='close-changes'){this.view?.close();return;}
  if(op==='journey'){this.dialog.close();this.openReading?.();return;}
  if(op==='close'){this.dialog.close();return;}
  if(op==='install-update'){
   await this.mailbox.installUpdate(button.dataset.release);
   return;
  }
  if(this.busy)return;
  if(button.dataset.notice){
   await this.run('notice',{id:button.dataset.notice},item=>{
    const stamp=new Intl.DateTimeFormat(this.locale,{dateStyle:'long',timeStyle:'short'}).format(item.created);
    this.ticket=item.id;
    this.show('<div class="actions">'+this.button('list','Mijn meldingen')+'</div><h3 dir="auto">'+html(item.title)+'</h3>'+
     '<small>NoorHub · '+html(stamp)+'</small><ol class="messages"><li><p dir="auto">'+html(item.body)+'</p></li></ol>');
    this.markDisplayed(item.id,'notice_seen',{id:item.id});
   });
   return;
  }
  if(button.dataset.ticket||op==='refresh-ticket'){
   await this.run('get',{id:button.dataset.ticket||this.ticket},t=>{
    this.detail(t);
    if(!t.messages.some(m=>m.author==='support'))return;
    this.markDisplayed(t.id,'seen',{id:t.id,count:t.messages.length});
   });return;
  }
  if(op==='new'){this.compose();return;}
  if(['own','list','refresh-list','previous','next'].includes(op)){await this.listing(op==='own'?0:this.page+(op==='next'?1:op==='previous'?-1:0));return;}
 }
 async submit(event){
  event.preventDefault();const form=event.target;
  if(this.busy||!form.reportValidity())return;
  const data=Object.fromEntries(new FormData(form));data.nonce=this.formNonce;
  if(form.dataset.form==='create'){await this.run('create',data,t=>{this.detail(t);this.note(this.t(this.demo?'Demomeldingen blijven in deze browser.':'Melding ontvangen')+' · '+t.id);});return;}
  data.id=this.ticket;await this.run('reply',data,t=>this.detail(t));
 }
 disconnectedCallback(){this.generation++;}
}
if(!customElements.get('noorhub-feedback'))customElements.define('noorhub-feedback',NoorHubFeedback);


// Shared by the main dashboard and the personal reader, with a separate host per session.
export class Mailbox{
 static button=`<button type="button" class="inbox-envelope" data-action="inbox_open"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="m3.3 6 7.3 6a2.3 2.3 0 0 0 2.8 0l7.3-6"/></svg><span data-mail-count aria-hidden="true" hidden></span></button>`;
 static css=`.inbox-envelope{position:relative;width:42px;height:42px;display:grid;place-items:center;cursor:pointer;border:1px solid var(--nh-line);border-radius:50%;background:var(--nh-card);color:var(--nh-card-muted)}
.inbox-envelope.has-update{border-color:var(--nh-accent);color:var(--nh-card-primary-ink);box-shadow:0 0 0 3px color-mix(in srgb,var(--nh-accent) 22%,transparent)}
.inbox-envelope:hover{color:var(--nh-card-primary-ink);border-color:currentColor}
.inbox-envelope.has-mail{color:var(--nh-on-primary);background:var(--nh-primary);border-color:var(--nh-primary);box-shadow:0 0 0 5px color-mix(in srgb,var(--nh-primary) 14%,transparent)}
.inbox-envelope [data-mail-count]{position:absolute;inset-block-start:-6px;inset-inline-end:-7px;background:var(--nh-accent);color:var(--nh-on-accent);border:2px solid var(--nh-bg);border-radius:16px;min-width:20px;padding:2px 4px;font:700 11px/1.2 system-ui}
`;
 constructor(host,send,translate){
  this.host=host;
  this.send=send;
  this.translate=translate;
  this.timer=setInterval(()=>{if(!this.host._hass?.noorhubRemote)this.refreshMailbox();},60000);
  document.addEventListener('visibilitychange',this.refreshMailbox);
 }
 stop(){
  this.closed=true;
  this.releaseWatch?.stop?.();
  this.releaseWatch=null;
  clearInterval(this.timer);
  document.removeEventListener('visibilitychange',this.refreshMailbox);
 }
 async watchReleases(){
  const connection=this.host._hass?.connection;
  if(this.closed||this.host.demo||!connection?.subscribeMessage||this.releaseWatch?.connection===connection)return;
  this.releaseWatch?.stop?.();
  const watch=this.releaseWatch={connection};
  try{
   const stop=await connection.subscribeMessage(()=>{
    if(this.closed||this.releaseWatch!==watch)return;
    if(document.hidden){this.releasePending=true;return;}
    // The server already checked the repository. Only read this profile's local status.
    if(this.host.syncRelease)this.host.syncRelease();
    else this.host.refreshReleaseInfo?.();
   },{type:'noorhub/release_watch'});
   if(this.releaseWatch===watch)watch.stop=stop;
   else stop?.();
  }catch{ /* The regular dashboard and reader polls also work on older servers. */ }
 }
 // Home Assistant supplies the release bodies for all versions being installed.
 // Keep each translation separate, including the subheadings used for older inboxes.
 static marketplaceNotes(markdown,version){
  if(typeof markdown!=='string'||markdown.length>262144)return {};
  const notes={nl:[],en:[]}, warnings={};
  let lang='en',found=false,tag='',heading='';
  for(const row of markdown.split(/\r?\n/)){
   const line=row.trim();
   if(!line||/^---+$/.test(line)||line.endsWith('<!-- NoorHub languages -->'))continue;
   // The beta publisher prefixes both languages before the English bullet list.
   if(line.startsWith('**Pre-release** · ')){warnings.en=line.slice('**Pre-release** · '.length);continue;}
   if(line.startsWith('**Bèta** · ')){warnings.nl=line.slice('**Bèta** · '.length);continue;}
   const header=/^#\s+(?:NoorHub\s+)?(\d+\.\d+\.\d+(?:b\d+)?)\b/.exec(line);
   if(header){
    if(!found&&header[1]!==version)return {};
    found=true;tag=header[1];lang='en';heading='';continue;
   }
   const subheading=line.startsWith('#### **')&&lang!=='en'&&lang!=='nl';
   if(!subheading&&/^#+\s/.test(line)){
    heading=line.replace(/^#+\s+/,'');
    const language=releaseLanguages.get(heading.toLowerCase());
    if(language){
     lang=language;heading='';notes[lang]??=[];
    }
    continue;
   }
   const text=line.replace(/^(?:[-*+]|####)\s+/,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1');
   const label=[tag&&tag!==version?tag:'',heading].filter(Boolean).join(' · ');
   notes[lang].push(label?label+' — '+text:text);
  }
  for(const lang of Object.keys(warnings))notes[lang].push(warnings[lang]);
  return notes;
 }

 // Local release alerts stay independent of the remote feedback service.
 currentUpdate(){
  const p=this.host, s=p.data?.release_notice||p.data?.system;
  if(p.demo||p.data?.household?.system_notices===false||!s||!['stable','beta'].includes(s.channel))return null;
  const canManage=!!(p._hass?.user?.is_admin&&p.profilesUI?.admin&&!p.data?.release_notice);
  const restart=!!s.pending&&s.status==='pending_operator_test';
  if(!restart&&(s.pending||s.status!=='available'))return null;
  const version=restart?s.installed_version:s.latest_version;
  const current=releaseParts(p.data.version,s.marketplace), candidate=releaseParts(version,s.marketplace);
  if(!current||!candidate||candidate[3]!==Infinity&&s.channel!=='beta')return null;
  const delta=candidate.map((part,i)=>part-current[i]).find(diff=>diff>0||diff<0);
  if(!(delta>0))return null;
  const key=[s.channel,version,restart?'restart':'available'].join('/');
  const entity=s.marketplace?s.update_entity:null;
  const notes=entity?(this.noteKey===entity+'/'+key?this.notes:{}):(!restart&&s.release_notes)||{};
  const locale=String(p.locale||'nl').toLowerCase().split(/[-_]/)[0];
  const changes=localizedChanges(notes,locale);
  const previous=notes.previous?.version===p.data.version?localizedChanges(notes.previous,locale):[];
  return {version,channel:s.channel,restart,changes,previous,key,entity,canManage};
 }
 fetchMarketplaceNotes(item){
  if(!item?.entity||item.restart||this.closed||!this.host._hass?.callWS)return;
  const key=item.entity+'/'+item.key;
  if(this.noteKey===key||this.loadingNotes===key||this.retryNotes?.key===key&&Date.now()<this.retryNotes.at)return;
  this.loadingNotes=key;
  this.host._hass.callWS({type:'update/release_notes',entity_id:item.entity}).then(response=>{
   if(this.closed||this.loadingNotes!==key||this.currentUpdate()?.key!==item.key)return;
   const notes=Mailbox.marketplaceNotes(response?.release_notes,item.version);
   if(!notes.en?.length&&!notes.nl?.length)throw Error('No matching release notes');
   this.noteKey=key;this.notes=notes;this.updateMailbox();
  }).catch(()=>{this.retryNotes={key,at:Date.now()+60000}}).finally(()=>{
   if(this.loadingNotes===key)this.loadingNotes=null;
  });
 }
 async installUpdate(key){
  const item=this.currentUpdate();
  if(!item?.canManage||key!==item.key||this.installing||this.closed)return;
  if(!window.confirm('NoorHub '+item.version+' · '+this.translate(item.restart?'Home Assistant nu herstarten? Automatiseringen worden kort onderbroken.':'Deze versie installeren?')))return;
  this.installing=true;this.updateMailbox();
  const p=this.host;
  let failed=false;
  try{
   const state=await p._hass.callWS({type:'noorhub/updates',action:item.restart?'restart':'install',value:{version:item.version,channel:item.channel}});
   if(!this.closed)p.applyUpdateState(state,true);
  }catch{
   failed=true;
   // The server might have withdrawn the release or changed the rollout.
   try{
    const state=await p._hass.callWS({type:'noorhub/updates',action:'status'});
    if(!this.closed)p.applyUpdateState(state,true);
   }catch{/* Preserve the message so an offline admin can try again. */}
  }finally{
   this.installing=false;this.updateMailbox();
   if(failed&&!this.closed){
    const message=this.translate('Installatie mislukt. Controleer opnieuw op updates.');
    const dialog=p.shadowRoot.querySelector('noorhub-feedback');
    if(dialog?.release&&!dialog.release.hidden){
      dialog.release.querySelector('[role=status]').textContent=message;
      if(dialog.view?.open)dialog.view.querySelector('[role=status]').textContent=message;
     }
    else if(dialog?.release)dialog.note(message,true);
    else p.toast(message,true);
   }
  }
 }
 unreadRelease(kind,key,section,dialog){
  if(!key)return false;
  const host=this.host,user=host._hass?.user?.id||host.hass?.user?.id;
  const store='noorhub-'+kind+'-read:'+user+':'+(host.data?.household?.active||'reader');
  const displayed=section&&!section.hidden&&dialog.dialog.open&&!document.hidden;
  this.seenReleases??=new Map();
  if(displayed)this.seenReleases.set(store,key);
  try{
   if(displayed)localStorage.setItem(store,key);
   else if(localStorage.getItem(store)===key)return false;
  }catch{/* Keep the per-profile session receipt when storage is disabled. */}
  return this.seenReleases.get(store)!==key;
 }
 updateMailbox(){
  const button=this.host.shadowRoot.querySelector('.inbox-envelope');
  if(!button)return;
  this.watchReleases();
  const item=this.currentUpdate(),dialog=this.host.shadowRoot.querySelector('noorhub-feedback:not([data-installed])');
  const news=this.host.data?.household?.system_notices===false?null:this.host.data?.installed_news;
  const installed=!this.host.demo&&news?.updated&&news.version===this.host.data?.version?news:null;
  this.fetchMarketplaceNotes(item);
  dialog?.showRelease?.(item);
  dialog?.showInstalled?.(installed);
  const unread=this.unreadRelease('update',!item?.restart&&item?.key,dialog?.release,dialog);
  const installedUnread=this.unreadRelease('installed',installed?.version,dialog?.installed,dialog);
  button.classList.toggle('has-update',!!item&&!item.restart);
  const count=(this.mailUnread||0)+(this.host.journey?.reminder?.unread?1:0)+(unread?1:0)+(installedUnread?1:0),badge=button.querySelector('[data-mail-count]');
  const label=this.translate('Berichten')+(item?' · '+this.translate(item.restart?'Update geïnstalleerd':'Update beschikbaar')+' '+item.version:'')+
    (installedUnread?' · '+this.translate('Update geïnstalleerd')+' '+installed.version:'')+
    (count?' · '+this.translate('Ongelezen')+' '+count:'');
  button.title=label;
  button.setAttribute('aria-label',label);
  button.classList.toggle('has-mail',count>0);
  badge.hidden=count===0;
  badge.textContent=count>99?'99+':String(count);
 }
 async feedbackRequest(action,data){
  if(this.closed)throw Error('unavailable');
  const revision=['seen','notice_seen','list','unread'].includes(action)?(this.mailRevision=(this.mailRevision||0)+1):0;
  const result=await (this.send(action,data));
  if(!this.closed&&this.host.isConnected&&revision===this.mailRevision&&Number.isSafeInteger(result.unread)&&result.unread>=0){
   this.mailUnread=result.unread;
   this.updateMailbox();
  }
  return result;
 }
 refreshMailbox=async()=>{
  if(this.closed||!this.host.isConnected||document.hidden)return;
  if(this.releasePending){this.releasePending=false;this.host.syncRelease?.();}
  this.updateMailbox();
  this.host.refreshReleaseInfo?.();
  if(this.mailPending)return;
  this.mailPending=true;
  try{await this.feedbackRequest('unread',{});}
  catch{ /* Keep the last known count while the support service is offline. */ }
  finally{this.mailPending=false;}
 };
}
const historyWords={
 nl:['Versiehistorie','Bèta','Vernieuwen via GitHub','GitHub is niet bereikbaar. De bewaarde versies blijven zichtbaar.','Bijgewerkt'],
 en:['Version history','Beta','Refresh from GitHub','GitHub is unavailable. Saved versions are still visible.','Updated'],
 de:['Versionsverlauf','Beta','Über GitHub aktualisieren','GitHub ist nicht erreichbar. Gespeicherte Versionen bleiben sichtbar.','Aktualisiert'],
 fr:['Historique des versions','Bêta','Actualiser via GitHub','GitHub est indisponible. Les versions enregistrées restent visibles.','Mis à jour'],
 es:['Historial de versiones','Beta','Actualizar desde GitHub','GitHub no está disponible. Se muestran las versiones guardadas.','Actualizado'],
 tr:['Sürüm geçmişi','Beta','GitHub’dan yenile','GitHub’a ulaşılamıyor. Kayıtlı sürümler gösteriliyor.','Güncellendi'],
 id:['Riwayat versi','Beta','Perbarui dari GitHub','GitHub tidak tersedia. Versi tersimpan tetap ditampilkan.','Diperbarui'],
 ar:['سجل الإصدارات','تجريبي','تحديث من GitHub','يتعذر الاتصال بـ GitHub. لا تزال الإصدارات المحفوظة ظاهرة.','تم التحديث'],
 ur:['ورژن کی تاریخ','بیٹا','GitHub سے تازہ کریں','GitHub دستیاب نہیں۔ محفوظ ورژن دکھائے جا رہے ہیں۔','تازہ ہو گیا']
};
const bundledHistory=()=>readCatalog('./release-history.json');
const extraReleases=new Map();
