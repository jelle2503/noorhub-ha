const html=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nonce=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
const states={open:'Open',answered:'Beantwoord',closed:'Afgehandeld'};
const errors={rate:'Te veel verzoeken. Probeer het later opnieuw.',invalid:'Controleer de ingevulde velden.',missing:'Deze melding is niet meer beschikbaar.',closed:'Deze melding is afgehandeld.'};
const style=`
.list button.unread{background:var(--nh-card-soft,#e9f1ed);border-inline-start:4px solid var(--nh-primary,#18483b)}
.unread em{color:var(--nh-card-primary-ink,#18483b);font-style:normal;font-weight:650;font-size:.85em}
:host{color:inherit;font:inherit}dialog{font:inherit;color:var(--nh-card-text,inherit);background:var(--nh-card,#fff);border:1px solid var(--nh-line,#aaa);border-radius:16px;width:min(38rem,94vw);max-height:88dvh;box-sizing:border-box;padding:clamp(1rem,3vw,1.8rem);box-shadow:0 12px 50px #0004}dialog::backdrop{background:#12221ed0}*{box-sizing:border-box}[hidden]{display:none!important}
header,.actions,.meta{display:flex;align-items:center;gap:.55rem;flex-wrap:wrap}header{justify-content:space-between}h2,h3,p{margin:.5rem 0}h2{font-size:1.35rem}.actions{margin:1rem 0}.meta,small{font-size:.84em}.messages{list-style:none;padding:0}.messages li{border-inline-start:3px solid var(--nh-accent,#a58242);padding:.5rem .85rem;margin:.75rem 0}.messages p{white-space:pre-wrap;overflow-wrap:anywhere}
label{display:grid;gap:.2rem;margin:.8rem 0;font-weight:600}input,select,textarea,button{font:inherit;color:inherit}input,select,textarea{width:100%;background:var(--nh-card,#fff);border:1px solid var(--nh-line,#aaa);border-radius:.5rem;padding:.54rem}textarea{resize:vertical;min-height:6rem}button{background:transparent;border:1px solid var(--nh-line,#aaa);border-radius:.5rem;min-height:40px;padding:.45rem .8rem;cursor:pointer}button:disabled{opacity:.55}button.primary{background:var(--nh-primary,#18483b);color:var(--nh-on-primary,#fff)}button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:2px solid currentColor;outline-offset:2px}.list{display:grid;gap:.4rem}.list button{display:grid;text-align:start;gap:.15rem;overflow-wrap:anywhere}.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(13rem,100%),1fr));gap:.15rem .8rem}.notice{font-size:.9em}.error{color:var(--nh-danger,#b33)}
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
   this.show('<div class="actions">'+this.button('new','Nieuwe melding')+this.button('own','Vernieuwen')+'</div>');
   this.listing();
  }else this.compose();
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
   this.page=page;this.show('<h3>'+this.caption('Mijn meldingen')+'</h3><div class="actions">'+this.button('new','Nieuwe melding')+this.button('refresh-list','Vernieuwen')+'</div><div class="list">'+result.items.map(t=>this.item(t)).join('')+'</div>'+(!result.items.length?'<p>'+this.caption('Nog geen meldingen')+'</p>':'')+'<div class="actions">'+(page?this.button('previous','Vorige'):'')+(result.more?this.button('next','Volgende'):'')+'</div>');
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
  if(op==='close'){this.dialog.close();return;}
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
.inbox-envelope:hover{color:var(--nh-card-primary-ink);border-color:currentColor}
.inbox-envelope.has-mail{color:var(--nh-on-primary);background:var(--nh-primary);border-color:var(--nh-primary);box-shadow:0 0 0 5px color-mix(in srgb,var(--nh-primary) 14%,transparent)}
.inbox-envelope [data-mail-count]{position:absolute;inset-block-start:-6px;inset-inline-end:-7px;background:var(--nh-accent);color:var(--nh-on-accent);border:2px solid var(--nh-bg);border-radius:16px;min-width:20px;padding:2px 4px;font:700 11px/1.2 system-ui}
`;
 constructor(host,send,translate){
  this.host=host;
  this.send=send;
  this.translate=translate;
  this.timer=setInterval(this.refreshMailbox,60000);
  document.addEventListener('visibilitychange',this.refreshMailbox);
 }
 stop(){
  this.closed=true;
  clearInterval(this.timer);
  document.removeEventListener('visibilitychange',this.refreshMailbox);
 }
 updateMailbox(){
  const button=this.host.shadowRoot.querySelector('.inbox-envelope');
  if(!button)return;
  const count=this.mailUnread||0,badge=button.querySelector('[data-mail-count]');
  const label=this.translate('Berichten')+(count?' · '+this.translate('Ongelezen')+' '+count:'');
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
  if(this.closed||!this.host.isConnected||document.hidden||this.mailPending)return;
  this.mailPending=true;
  try{await this.feedbackRequest('unread',{});}
  catch{ /* Keep the last known count while the support service is offline. */ }
  finally{this.mailPending=false;}
 };
}
