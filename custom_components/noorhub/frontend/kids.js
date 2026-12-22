import './arabic-reading.js';
import './family-quiz.js';
const KIDS_BANDS = {'4-6':'4–6 jaar · Samen lezen','7-9':'7–9 jaar · Zelf ontdekken','10-12':'10–12 jaar · Toepassen','13-16':'13–16 jaar · Verdiepen'};
const KIDS_TOPICS = {letters:'Arabische letters',samen:'Samen leven',sierah:'Sierah',koran:'Koran',dua:'Dua en dhikr'};
const escapeKids = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function kidsButton(label,action,value='',style=''){
  return `<button type="button" class="${style}" data-action="${action}" data-value="${escapeKids(value)}">${escapeKids(label)}</button>`;
}
const KIDS_STYLE = `
:host{display:block;color:var(--nh-text,#193e37);background:var(--nh-bg,#edf3ee);color-scheme:var(--nh-scheme,light);min-height:100vh;font:18px/1.55 system-ui,sans-serif}
*{box-sizing:border-box}main{max-width:780px;margin:auto;padding:clamp(16px,4vw,36px)}article,aside{background:var(--nh-card,white);color:var(--nh-card-text,#193e37);border:1px solid var(--nh-card-line,#cbd9d1);border-radius:20px;padding:clamp(18px,4vw,34px);margin:14px 0}
h1,h2,h3,p{margin:0 0 .65em}h1{font-size:clamp(30px,5vw,44px);line-height:1.15}h2{font-size:1.3em}h3{font-size:1.08em}
header{margin-bottom:20px}button,input,select{font:inherit}button{border:1px solid var(--nh-card-line,#76968b);border-radius:12px;padding:10px 16px;min-height:46px;background:var(--nh-card,#fff);color:var(--nh-card-primary-ink,#19483b);cursor:pointer;text-align:start}button:hover{background:var(--nh-card-soft,#e5f1e9)}button.primary{background:var(--nh-action,#175642);color:var(--nh-on-action,#fff);border-color:var(--nh-action,#175642)}button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid var(--nh-card-accent-ink,#a34a08);outline-offset:3px}button:disabled{opacity:.6;cursor:default}
.actions,.choices{display:flex;flex-wrap:wrap;gap:10px}.choices{flex-direction:column}.item{margin:12px 0;display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap;border-top:1px solid var(--nh-card-line,#d5e0d9);padding:14px 0 0}.muted,small{color:var(--nh-card-muted,#486258)}.feedback{border-inline-start:4px solid var(--nh-accent,#ba8129);padding:8px 14px;background:var(--nh-card-note,#fff7e6);color:var(--nh-card-note-text,inherit)}.good{border-color:var(--nh-primary,#49866c);background:var(--nh-card-note,#eef7f1)}.arabic{font-family:serif;font-size:2em;line-height:1.8;text-align:center}.young{font-size:1.16em}.quiet{font-size:.9em}
label{display:block;margin:10px 0}input:not([type=checkbox]),select{display:block;width:100%;max-width:32em;border:1px solid var(--nh-card-line,#799286);border-radius:8px;padding:8px;background:var(--nh-card,#fff);color:var(--nh-card-text,#193e37)}
fieldset{border:1px solid var(--nh-card-line,#cbd9d1);border-radius:10px;margin:12px 0}input[type=checkbox]{width:18px;height:18px;vertical-align:middle}a{color:var(--nh-card-primary-ink,#175642)}details{margin:12px 0}button.danger{color:var(--nh-danger,#872a28)}summary{cursor:pointer}progress{width:100%;accent-color:var(--nh-card-primary-ink,#175642)}footer{margin-top:20px}
`;

class NoorHubKids extends HTMLElement {
  constructor(){
    super();this.attachShadow({mode:'open'});this.session=0;this.mode='home';this.notice='';this.busy=false;
    this.shadowRoot.addEventListener('click',e=>this.click(e));
    this.shadowRoot.addEventListener('submit',e=>{e.preventDefault();this.saveForm(e.target);});
  }
  set hass(value){
    const changed=this._hass?.user?.id!==value?.user?.id || this._hass?.connection!==value?.connection;
    if(changed)this.clearSession();
    this._hass=value;
    if(value&&this.isConnected&&!this.loaded&&!this.loading)this.load();
  }
  connectedCallback(){if(this.service||this._hass)this.load();}
  disconnectedCallback(){this.clearSession();}
  clearSession(){
    this.session++;this.stopSpeech();this.loaded=false;this.loading=false;this.busy=false;
    this.home=null;this.profile=null;this.quiz=[];this.lessons=[];this.formProfile=null;this.feedback='';this.notice='';this.mode='home';
    this.render();
  }
  get storageKey(){return 'noorhub-kids-last-'+(this._hass?.user?.id||'demo');}
  async request(action,value={}){
    const session=this.session;
    const result=await (this.service?this.service(action,value):this._hass.callWS({type:'noorhub/kids',action,value}));
    if(session!==this.session)throw new DOMException('Session changed','AbortError');
    return result;
  }
  async load(){
    const session=this.session;
    this.loading=true;this.notice='';
    try{
      this.home=await this.request('home');this.quiz=this.home.quiz||[];this.loaded=true;this.mode='home';this.profile=null;
      if(this.home.admin){
        let key='';try{key=sessionStorage.getItem(this.storageKey);}catch{}
        if(key && this.home.profiles.some(p=>p.id===key))this.accept(await this.request('view',{id:key}));
      }else if(this.home.profile)this.accept(this.home);
    }catch(error){if(session===this.session){this.home=null;this.notice=error.message||String(error);}}
    finally{if(session===this.session){this.loading=false;this.render();}}
  }
  accept(result){this.profile=result.profile;this.lessons=result.lessons;this.quiz=result.quiz||[];this.mode='library';}
  current(){return this.lessons?.find(l=>l.id===this.profile?.current);}
  async edit(action,extra={}){
    const data=await this.request(action,{id:this.profile.id,revision:this.profile.revision,lesson:this.current()?.id,...extra});
    this.profile=data.profile;this.lessons=data.lessons;
  }
  stopSpeech(){if(this.speaking){window.speechSynthesis?.cancel();this.speaking=false;}}
  localVoice(){return window.speechSynthesis?.getVoices().find(v=>v.localService&&/^nl(?:-|$)/i.test(v.lang));}
  async click(event){
    const button=event.target.closest('button[data-action]');if(!button||this.busy)return;
    const session=this.session,a=button.dataset.action,v=button.dataset.value;
    if(a==='family_quiz'&&this.quiz?.length){
      this.stopSpeech();
      this.busy=true;
      try{
        const info=this.service?null:await this.request('quiz');
        if(session!==this.session)return;
        const board=this.service?window.noorhubDemoQuiz?.board():info.quiz_board;
        const refreshBoard=this.service?window.noorhubDemoQuiz?.board:async()=>(await this.request('quiz_board')).quiz_board;
        const saveRound=this.service?this.quizDemoSave:async value=>(await this.request('quiz_result',value)).quiz_board;
        const allowed=info?new Set(info.quiz.map(q=>q.id)):null;
        const rows=allowed?this.quiz.filter(q=>allowed.has(q.id)):this.quiz;
        if(!rows.length)throw Error('Geen vragen beschikbaar.');
        const game=document.createElement('noorhub-family-quiz');this.shadowRoot.append(game);
        game.open({rows,profiles:this.quizProfiles||info?.quiz_profiles||[],board,saveRound,refreshBoard,
          speech:!!this.profile?.speech});
      }catch{
        if(session===this.session){this.notice='De gezinsquiz kon niet worden geopend.';this.render();}
      }finally{if(session===this.session)this.busy=false;}
      return;
    }
    this.busy=true;this.notice='';this.feedback='';
    if(a!=='speak')this.stopSpeech();
    try{
      if(a==='reload'){await this.load();return;}
      if(a==='manage'){
        try{sessionStorage.removeItem(this.storageKey);}catch{}
        await this.load();return;
      }
      if(a==='new'||a==='edit'){this.formProfile=a==='edit'?this.home.profiles.find(p=>p.id===v):null;this.mode='form';}
      if(a==='cancel'){this.mode='home';}
      if(a==='delete'){this.mode='confirm';}
      if(a==='keep'){this.mode='form';}
      if(a==='remove'){
        await this.request('delete',{id:this.formProfile.id,revision:this.formProfile.revision});
        await this.load();return;
      }
      if(a==='child'){
        this.accept(await this.request('view',{id:v}));
        try{sessionStorage.setItem(this.storageKey,v);}catch{}
      }
      if(a==='library'){this.accept(await this.request('view',{id:this.profile.id}));}
      if(a==='lesson'){await this.edit('open',{lesson:v});this.mode='lesson';}
      if(a==='resume'){this.accept(await this.request('view',{id:this.profile.id}));this.mode=this.current()?'lesson':'library';}
      if(a==='start'||a==='practice'){await this.edit(a);this.mode='lesson';}
      if(a==='answer'){
        const l=this.current(),question=this.next(l);
        if(!question || button.dataset.question!==question.id)return;
        if(Number(v)!==question.answer){this.feedback=question.hint;this.positive=false;}
        else{await this.edit('answer',{question:question.id,choice:Number(v)});this.feedback=question.why;this.positive=true;}
      }
      if(a==='speak' && this.profile?.speech){
        const voice=this.localVoice();this.stopSpeech();
        if(!voice){this.notice='Op dit apparaat is geen lokale Nederlandse voorleesstem beschikbaar.';}
        else{const u=new SpeechSynthesisUtterance(this.current().text);u.voice=voice;u.lang=voice.lang;u.volume=.65;u.rate=.88;this.speaking=true;window.speechSynthesis.speak(u);}
      }
    }catch(error){if(session===this.session)this.notice=error.message||String(error);}
    finally{if(session===this.session){this.busy=false;this.render();}}
  }
  async saveForm(form){
    if(this.busy||!form.reportValidity())return;
    const f=new FormData(form),topics=f.getAll('topic');
    if(!topics.length){this.notice='Kies minstens één onderwerp.';this.shadowRoot.querySelector('[role=alert]').textContent=this.notice;return;}
    this.busy=true;
    const session=this.session,old=this.formProfile;
    try{
      await this.request(old?'edit':'create',{id:old?.id||this.newId(),revision:old?.revision,name:f.get('name').trim(),band:f.get('band'),topics,speech:f.has('speech'),user:f.get('user')||''});
      await this.load();
    }catch(error){if(session===this.session){this.notice=error.message||String(error);this.shadowRoot.querySelector('[role=alert]').textContent=this.notice;}}
    finally{if(session===this.session)this.busy=false;}
  }
  newId(){
    if(crypto.randomUUID)return crypto.randomUUID();
    const bytes=crypto.getRandomValues(new Uint8Array(16));bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
    const h=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-');
  }
  next(l){return l.questions.find(q=>!this.profile.progress[l.id]?.answered?.includes(q.id));}
  familyQuiz(){
    return this.quiz?.length?`<article><h2>Gezinsquiz</h2><p>Ontdek samen de antwoorden. Kies een thema of speel om de beurt.</p>${kidsButton('Speel de gezinsquiz','family_quiz','','primary')}</article>`:'';
  }
  manager(){
    const profiles=this.home.profiles;
    return `<h1>Kinderprofielen</h1><p>Kies een roepnaam en een leesniveau. Elk kind heeft een eigen leesplek.</p>
    ${this.familyQuiz()}<article><h2>Mijn gezin</h2>${profiles.map(p=>`<div class="item"><div><strong>${escapeKids(p.name)}</strong><br><small>${KIDS_BANDS[p.band]}</small></div><div class="actions">${kidsButton('Samen oefenen','child',p.id,'primary')}${kidsButton('Bewerken','edit',p.id)}</div></div>`).join('')}
    <footer>${kidsButton('Kinderprofiel toevoegen','new','','primary')}</footer></article>`;
  }
  form(){
    const p=this.formProfile;
    if(this.mode==='confirm')return `<article><h1>Profiel verwijderen?</h1><p>De lessen en quizvoortgang van ${escapeKids(p.name)} worden van dit apparaat of deze installatie verwijderd.</p><div class="actions">${kidsButton('Profiel behouden','keep')}${kidsButton('Definitief verwijderen','remove','','danger')}</div></article>`;
    return `<h1>${p?'Profiel bewerken':'Nieuw kinderprofiel'}</h1><form><article>
      <label>Roepnaam <input required maxlength="36" name="name" value="${escapeKids(p?.name)}" autocomplete="off"></label>
      <label>Leeftijdsroute <select name="band">${Object.entries(KIDS_BANDS).map(([v,n])=>`<option value="${v}" ${v===p?.band?'selected':''}>${n}</option>`).join('')}</select></label>
      <label><input type="checkbox" name="speech" ${p?.speech?'checked':''}> Nederlands voorlezen op dit apparaat toestaan</label>
      <fieldset><legend>Beschikbare onderwerpen</legend>${this.home.topics.map(t=>`<label><input type="checkbox" name="topic" value="${t}" ${!p||p.topics.includes(t)?'checked':''}> ${KIDS_TOPICS[t]}</label>`).join('')}</fieldset>
      ${this.service?'':`<label>Eigen Home Assistant-account <select name="user"><option value="">Samen met ouder</option>${this.home.users.map(u=>`<option value="${escapeKids(u.id)}" ${u.id===p?.user?'selected':''}>${escapeKids(u.name)}</option>`).join('')}</select></label><p class="quiet">Met een gekoppeld account zonder beheerrechten opent het kind in NoorHub Kids alleen het eigen profiel.</p>`}
      <div class="actions"><button type="submit" class="primary">Opslaan</button>${kidsButton('Annuleren','cancel')}${p?kidsButton('Profiel verwijderen','delete','','danger'):''}</div></article></form>`;
  }
  library(){
    const p=this.profile,done=this.lessons.filter(l=>p.progress[l.id]?.completed).length,cur=this.current();
    return `<h1>Leren met ${escapeKids(p.name)}</h1><p>${KIDS_BANDS[p.band]}</p>
    ${this.familyQuiz()}${cur?`<article><small>Je leesplek</small><h2>${escapeKids(cur.title)}</h2>${kidsButton('Verder gaan','resume','','primary')}</article>`:''}
    <article><h2>Jouw lessen</h2><p>${done} van ${this.lessons.length} afgerond</p>
    ${this.lessons.map(l=>`<div class="item"><div><small>${KIDS_TOPICS[l.topic]}</small><br><strong>${escapeKids(l.title)}</strong></div>${kidsButton(p.progress[l.id]?.completed?'Terugkijken':'Open les','lesson',l.id)}</div>`).join('')}</article>
    ${this.home?.admin?kidsButton('Naar kinderprofielen','manage'):''}`;
  }
  lesson(){
    const l=this.current();if(!l)return this.library();
    const entry=this.profile.progress[l.id],question=this.next(l),started=entry?.started;
    let quiz=kidsButton('Begin de quiz','start','','primary');
    if(started && question){
      const index=l.questions.indexOf(question);
      quiz=`<small>Vraag ${index+1} van ${l.questions.length}</small><h2>${escapeKids(question.question)}</h2><div class="choices">${question.options.map((o,i)=>`<button data-action="answer" data-question="${escapeKids(question.id)}" data-value="${i}">${escapeKids(o)}</button>`).join('')}</div>`;
    }else if(started){quiz=`<h2>Les afgerond</h2><p>Je kunt een andere les kiezen of nog eens oefenen.</p>${kidsButton('Oefen opnieuw','practice')}`;}
    return `<div class="${this.profile.band==='4-6'?'young':''}"><header><small>${KIDS_TOPICS[l.topic]} · ${escapeKids(this.profile.name)}</small><h1>${escapeKids(l.title)}</h1></header>
    <article><p>${escapeKids(l.text)}</p>${l.arabic?`<p class="arabic" lang="ar" dir="rtl">${escapeKids(l.arabic)}</p>${window.NoorHubReading.html(this.phonetic??this.home?.phonetic,l.arabic,l.transliteration)}`:''}
    <details><summary>Bron bij de les</summary><p>${escapeKids(l.source.label)}</p></details>
    ${this.profile.speech?`<details><summary>Voorlezen</summary><p class="quiet">Nederlandse uitleg · dit apparaat · volume 65%. ${this.localVoice()?'':'Geen lokale Nederlandse stem beschikbaar.'}</p>
    <div class="actions">${kidsButton('Lees uitleg voor','speak')}${kidsButton('Stop voorlezen','stop')}</div></details>`:''}</article>
    <article>${this.feedback?`<p role="status" class="feedback ${this.positive?'good':''}">${escapeKids(this.feedback)}</p>`:''}${quiz}</article>
    ${kidsButton('Naar mijn lessen','library')}</div>`;
  }
  render(){
    let body;
    if(!this.home)body=kidsButton('Opnieuw laden','reload');
    else if(this.home.unlinked)body='<h1>NoorHub Kids</h1><p>Vraag een ouder om dit account aan je kinderprofiel te koppelen.</p>'+kidsButton('Opnieuw kijken','reload');
    else if(this.mode==='form'||this.mode==='confirm')body=this.form();
    else if(this.mode==='lesson')body=this.lesson();
    else if(this.profile)body=this.library();
    else body=this.manager();
    this.shadowRoot.innerHTML=`<style>${KIDS_STYLE}</style><main lang="nl" dir="ltr"><header><strong>NoorHub Kids</strong>${this.review?' · Nederlandse concepteditie voor beoordeling':this.service?' · Lokale demo':''}</header><div role="alert">${escapeKids(this.notice)}</div>${body}</main>`;
  }
}
if(!customElements.get('noorhub-kids'))customElements.define('noorhub-kids',NoorHubKids);
