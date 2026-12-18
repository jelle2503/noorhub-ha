// The integration owns the update service. All operations use authenticated HA WebSockets.
class NoorHubUpdates extends HTMLElement {
  constructor(){
    super();this.attachShadow({mode:'open'});this.generation=0;
    this.shadowRoot.innerHTML=`<style>:host{display:block;color:inherit;font:inherit}button,input,select{font:inherit}button,select{margin:.35rem .5rem .35rem 0;padding:.4rem .7rem}label{display:block;margin:.5rem 0}[hidden]{display:none}</style>
      <h3 data-label>Updates</h3><p role="status" aria-live="polite"></p>
      <div id="options"><p><a href="/config/updates">Home Assistant · Updates</a></p><details id="backup" hidden><summary></summary><p id="backup-info" aria-live="polite"></p><button id="backup-now" type="button"></button><a href="/config/backup"></a></details></div>`;
    this.el=sel=>this.shadowRoot.querySelector(sel);
    this.el('#backup').ontoggle=()=>{if(this.el('#backup').open)this.backup(false)};
    this.el('#backup-now').onclick=()=>this.backup(true);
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
    this.shadowRoot.querySelectorAll('[data-label]').forEach(n=>{n.dataset.key??=n.textContent;n.textContent=this.t(n.dataset.key)});
    this.el('#backup').hidden=!this._hass.services?.backup;
    this.el('#backup summary').textContent=this.t('Home Assistant-back-up');
    this.el('#backup-now').textContent=this.t('Back-up maken met mijn HA-instellingen');
    this.el('#backup a').textContent=this.t('Back-ups beheren');
    this.el('[role=status]').textContent='NoorHub 0.8.8b1 · Marketplace';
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
