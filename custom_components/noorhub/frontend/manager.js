// The Marketplace and its Home Assistant update entity remain the only installer.
class NoorHubUpdates extends HTMLElement {
  constructor(){
    super();
    this.attachShadow({mode:'open'});
    this.generation=0;
    this.shadowRoot.innerHTML=`<style>
      :host{display:block;color:inherit;font:inherit}button,select{font:inherit;border:1px solid var(--nh-line);border-radius:12px;padding:10px 14px;min-height:44px;background:var(--nh-card);color:inherit;cursor:pointer}
      button:disabled,select:disabled{opacity:.6;cursor:default}#install{background:var(--nh-accent);color:var(--nh-on-accent);font-weight:700}
      #options,section{display:flex;align-items:center;gap:12px;flex-wrap:wrap}details{width:100%}summary{cursor:pointer}a{color:inherit}[hidden]{display:none}
      h3{margin:0}small{opacity:.8}label{display:grid;gap:6px}p{overflow-wrap:anywhere}
      </style><h3>Updates</h3><small>NoorHub 0.8.11b1 · Marketplace</small>
      <p role="status" aria-live="polite"></p>
      <div id="options" hidden><label><span></span><select id="channel" disabled>
        <option value="stable">Stable</option><option value="beta"></option></select></label>
        <button id="check"></button><button id="install" hidden></button>
        <details id="backup" hidden><summary></summary><p id="backup-info" aria-live="polite"></p><section>
        <button id="backup-now" type="button"></button><a href="/config/backup"></a></section></details>
        <a id="fallback" hidden href="/config/updates">Home Assistant · Updates</a></div>`;
    this.el=sel=>this.shadowRoot.querySelector(sel);
    this.el('#backup').ontoggle=()=>{if(this.el('#backup').open)this.backup(false)};
    this.el('#backup-now').onclick=()=>this.backup(true);
    this.el('#check').onclick=()=>this.run('check');
    this.el('#channel').onchange=e=>this.run('channel',e.target.value);
    this.el('#install').onclick=()=>{
      const s=this.state;if(!s)return;
      const restart=s.status==='pending_operator_test';
      const version=restart?s.installed_version:s.latest_version;
      const prompt=this.t(restart?'Home Assistant nu herstarten? Automatiseringen worden kort onderbroken.':'Deze versie installeren?');
      if(window.confirm('NoorHub '+version+' · '+prompt))this.run(restart?'restart':'install',{version,channel:s.channel});
    };
  }
  t(text){return window.NoorHubI18n?.tr(text)||text}
  set hass(value){
    const changed=this._hass?.user?.id!==value.user?.id;
    this._hass=value;if(changed&&this.isConnected)this.open();
  }
  connectedCallback(){if(this._hass)this.open()}
  disconnectedCallback(){++this.generation}
  open(){
    ++this.generation;this.busy=false;
    const admin=!!this._hass?.user?.is_admin;this.el('#options').hidden=!admin;
    if(!admin){this.el('[role=status]').textContent=this.t('Beheerder vereist');return;}
    this.el('label span').textContent=this.t('Updatekanaal');
    this.el('[value=stable]').textContent=this.t('Stabiel');
    this.el('[value=beta]').textContent=this.t('Vroege updates (minder getest)');
    this.el('#check').textContent=this.t('Controleren op updates');
    this.el('#backup').hidden=!this._hass.services?.backup;
    this.el('#backup summary').textContent=this.t('Home Assistant-back-up');
    this.el('#backup-now').textContent=this.t('Back-up maken met mijn HA-instellingen');
    this.el('#backup a').textContent=this.t('Back-ups beheren');
    this.run('status');
  }
  async run(action,value){
    if(this.busy||!this._hass?.user?.is_admin)return;
    const generation=this.generation, repository='1494386174', ws=msg=>this._hass.callWS(msg);
    this.busy=true;
    for(const id of ['#channel','#check','#install'])this.el(id).disabled=true;
    this.el('[role=status]').textContent=this.t(action==='check'?'Controleren op updates':'Even geduld…');
    try{
      const change=action==='install'||action==='restart';
      if(!change){
        // Ask NoorHub first, so a locked profile cannot start a settings change here.
        const initial=await ws({type:'noorhub/updates',action:'status'});
        if(generation!==this.generation)return;
        if(!initial.marketplace){this.display(initial);return;}
        if(action==='check')await ws({type:'marketplace/repository/refresh',repository});
        if(action==='channel')await ws({type:'marketplace/repository/beta',repository,show_beta:value==='beta'});
        const repo=await ws({type:'marketplace/repository/info',repository_id:repository});
        if(generation!==this.generation)return;
        if(!repo.installed||repo.full_name!=='jelle2503/noorhub-ha')throw Error();
        this.channel=repo.beta?'beta':'stable';
        this.el('#channel').value=this.channel;
      }
      const state=await ws({type:'noorhub/updates',action:change?action:'status',...(change?{value}:{})});
      if(generation!==this.generation)return;
      this.display(state);this.onUpdateState?.(state);
    }catch{
      if(generation!==this.generation)return;
      this.el('#fallback').hidden=false;
      this.el('#install').hidden=true;
      this.el('#channel').value=this.channel||'';
      this.el('[role=status]').textContent=this.t('Controle mislukt');
    }finally{
      if(generation===this.generation){
        this.busy=false;
        this.el('#check').disabled=false;
        this.el('#channel').disabled=!this.channel||!!this.state?.pending;
        this.el('#install').disabled=false;
      }
    }
  }
  display(data){
    this.state=data;
    const restart=data.status==='pending_operator_test';
    const status={available:'Update beschikbaar',up_to_date:'Bijgewerkt',installing:'Even geduld…',pending_operator_test:'Herstart Home Assistant en controleer de nieuwe versie.'};
    const version=restart?data.installed_version:data.status==='available'?data.latest_version:null;
    this.el('[role=status]').textContent=[this.t(status[data.status]||'Nog niet gecontroleerd'),version].filter(Boolean).join(' · ');
    this.el('#fallback').hidden=!!data.marketplace;
    this.el('#install').hidden=!restart&&data.status!=='available';
    this.el('#install').textContent=this.t(restart?'Home Assistant herstarten':'Update installeren');
    this.el('#channel').disabled=this.busy||!this.channel||restart;
  }
  async backup(create) {
    const hass=this._hass, generation=this.generation;
    if(!hass?.user?.is_admin || this.backupBusy)return;
    const button=this.el('#backup-now'), status=this.el('#backup-info');
    const t=text=>window.NoorHubI18n?.tr(text)||text;
    this.backupBusy=true;button.disabled=true;
    let requested=false;
    try {
      if(create){
        await hass.callWS({type:'backup/generate_with_automatic_settings'});
        requested=true;
        if(generation===this.generation)status.textContent=t('Back-up aangevraagd. Volg de voortgang in Home Assistant.');
      }else{
        const info=await hass.callWS({type:'backup/info'});
        if(generation!==this.generation)return;
        const last=info.last_completed_automatic_backup;
        const date=last?new Date(last):null;
        status.textContent=date&&Number.isFinite(date.getTime())?t('Laatste geslaagde back-up')+' · '+date.toLocaleString(hass.language):'';
        this.backupActive=info.state!=='idle';
      }
    }catch{
      if(generation===this.generation)status.textContent=t('Controleer de back-upinstellingen in Home Assistant.');
    }finally{
      if(generation===this.generation){
        this.backupBusy=false;
        button.disabled=requested||this.backupActive;
      }
    }
  }
}
if(!customElements.get('noorhub-updates'))customElements.define('noorhub-updates',NoorHubUpdates);
