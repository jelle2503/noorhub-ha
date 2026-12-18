import './wall-board.js';
import {TvReceiver} from './tv-cast.js';
// Paired accounts receive only the display blocks selected by the administrator.
const labels = {
  nl: ['Gebedstijden','Geen tijden beschikbaar','Wanddisplay niet beschikbaar','Tabletaccount','Geen toegang','Opslaan','Opgeslagen'],
  en: ['Prayer times','No times available','Wall display unavailable','Tablet account','No access','Save','Saved'],
  ar: ['مواقيت الصلاة','لا توجد مواقيت متاحة','شاشة الحائط غير متاحة','حساب الجهاز اللوحي','بلا صلاحية','حفظ','تم الحفظ'],
  de: ['Gebetszeiten','Keine Zeiten verfügbar','Wandanzeige nicht verfügbar','Tablet-Konto','Kein Zugriff','Speichern','Gespeichert'],
  fr: ['Horaires de prière','Aucun horaire disponible','Affichage mural indisponible','Compte tablette','Aucun accès','Enregistrer','Enregistré'],
  tr: ['Namaz vakitleri','Vakit bilgisi yok','Duvar ekranı kullanılamıyor','Tablet hesabı','Erişim yok','Kaydet','Kaydedildi'],
  es: ['Horarios de oración','No hay horarios disponibles','Pantalla mural no disponible','Cuenta de la tableta','Sin acceso','Guardar','Guardado'],
  id: ['Waktu salat','Waktu tidak tersedia','Layar dinding tidak tersedia','Akun tablet','Tanpa akses','Simpan','Tersimpan'],
  ur: ['نماز کے اوقات','اوقات دستیاب نہیں','وال ڈسپلے دستیاب نہیں','ٹیبلٹ اکاؤنٹ','رسائی نہیں','محفوظ کریں','محفوظ ہو گیا'],
};
const screenLabels = {
  nl:['Scherm wakker houden','Het scherm wakker houden is niet beschikbaar.'],
  en:['Keep screen awake','Keeping the screen awake is unavailable.'],
  ar:['إبقاء الشاشة مضاءة','يتعذر إبقاء الشاشة مضاءة.'],
  fr:['Garder l’écran allumé','Le maintien de l’écran allumé est indisponible.'],
  de:['Bildschirm wach halten','Der Bildschirm kann nicht wach gehalten werden.'],
  tr:['Ekranı açık tut','Ekranı açık tutma kullanılamıyor.'],
  es:['Mantener la pantalla encendida','No se puede mantener la pantalla encendida.'],
  id:['Biarkan layar menyala','Layar tidak dapat dipertahankan menyala.'],
  ur:['اسکرین روشن رکھیں','اسکرین روشن رکھنے کی سہولت دستیاب نہیں ہے۔'],
};
class NoorHubWall extends HTMLElement {
  constructor() {
    super();
    // On the direct /noorhub-wall route HA can assign hass before the
    // catalog resolves and this element upgrades. Unshadow the setter.
    if (Object.hasOwn(this, 'hass')) {
      this._hass = this.hass;
      delete this.hass;
    }
    this.receiver = new TvReceiver(this);
    this.attachShadow({mode:'open'});
    this.shadowRoot.innerHTML = `<style>
      :host{display:block;color:var(--primary-text-color);background:var(--primary-background-color);min-height:100%}
      main{max-width:90rem;margin:auto;padding:clamp(1rem,5vw,3rem);font:1.15rem/1.6 system-ui}
      h1{font-size:clamp(1.7rem,6vw,3.2rem)}ul{padding:0;list-style:none}li{display:flex;justify-content:space-between;padding:.55rem 0;border-bottom:1px solid var(--divider-color)}
      select,button{font:inherit;max-width:100%;margin:.3rem;padding:.4rem}label{display:block}
      [data-tv]:not([hidden]),[data-tv] form:not([hidden]){display:flex;align-items:center;gap:12px;flex-wrap:wrap}
      [data-tv]{margin:12px 0;border-radius:16px;padding:12px;border:1px solid currentColor}
      [data-tv] input{width:8em;font:inherit;letter-spacing:.25em;padding:8px;border-radius:10px}
      [data-tv] button{border-radius:10px;background:var(--primary-color,#155444);color:var(--text-primary-color,white)}
    </style><main><h1></h1><p role="status"></p><noorhub-wall-board hidden></noorhub-wall-board><form hidden><label for="account"></label>
    <select id="account"></select><button></button></form><div data-tv hidden></div><section hidden><label><input id="awake" type="checkbox"> <span></span></label><small role="status"></small></section></main>`;
    this.el = selector => this.shadowRoot.querySelector(selector);
    this.restart = () => this.start();
    this.el('#awake').onchange = () => {
      const enabled = this.el('#awake').checked;
      try { localStorage.setItem(this.screenKey, enabled ? '1' : '0'); } catch {}
      if (enabled) this.acquireScreen();
      else this.releaseScreen();
    };
    this.el('form').onsubmit = async event => {
      event.preventDefault();
      const current = this.session;
      this.el('button').disabled = true;
      try {
        await this._hass.callWS({type:'noorhub/wall_access', user_id:this.el('select').value || null});
        if (current === this.session) this.el('p').textContent = this.words[6];
      } catch {
        if (current === this.session) this.el('p').textContent = this.words[2];
      } finally { this.el('button').disabled = false; }
    };
  }
  showTV(info){
    const box=this.el('[data-tv]');
    box.hidden=!info?.enabled;
    if(box.hidden){box.replaceChildren();return;}
    const nl=this.lang==='nl';
    const disabled=info.blocked||!info.available||info.problem;
    const mode=info.unlocked?'lock':disabled?'off':'unlock';
    if(box.dataset.mode!==mode||!box.children.length){
      box.dataset.mode=mode;
      box.innerHTML='<strong></strong><form><input type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" autocomplete="off" required placeholder="••••"><button type="submit"></button></form><output role="status"></output>';
      const form=box.querySelector('form'),code=form.querySelector('input'),button=form.querySelector('button');
      form.hidden=mode==='off';
      code.hidden=code.disabled=mode!=='unlock';
      code.setAttribute('aria-label',nl?'Persoonlijke tv-code':'TV PIN');
      button.textContent=info.unlocked?(nl?'Kijken beëindigen':'End session'):(nl?'Tv vrijgeven':'Unlock TV');
      form.onsubmit=async event=>{
        event.preventDefault();
        if(button.disabled)return;
        const request={type:'noorhub/tv_time',action:mode};
        if(mode==='unlock')request.code=code.value;
        const current=this.session;
        form.reset();button.disabled=true;
        try{
          const result=await this._hass.callWS(request);
          if(current===this.session){this.request++;this.showTV(result);}
        }catch(e){
          if(current===this.session)box.querySelector('output').textContent=nl?e.message:'TV access denied';
        }finally{button.disabled=false;}
      };
    }
    const label=info.problem?(nl?'Uitschakelen mislukt':'Power off failed'):info.blocked?'Family Focus':
       !info.available?(nl?'Televisie niet bereikbaar':'TV unreachable'):
       info.unlocked?((info.movie?(nl?'Filmavond':'Movie night'):info.watching?'TV':nl?'Zet de tv binnen twee minuten aan':'Turn on the TV within two minutes')+' · '+Math.ceil(info.seconds/60)+' min'):
       nl?'TV-schermtijd':'TV screen time';
    box.querySelector('strong').textContent=label;
  }
  clearBoard() {
    this.receiver.reset();
    this.showTV(null);
    const next=document.createElement('noorhub-wall-board');next.hidden=true;
    this.el('noorhub-wall-board').replaceWith(next);
  }
  set hass(value) {
    const changed = this._hass?.user?.id !== value.user?.id || this._hass?.language !== value.language ||
      this._hass?.connected !== value.connected;
    this._hass = value;
    if (changed && this.isConnected) this.start();
  }
  connectedCallback() {
    window.addEventListener('offline', this.restart);
    window.addEventListener('online', this.restart);
    document.addEventListener('visibilitychange', this.restart);
    this.start();
  }
  disconnectedCallback() {
    window.removeEventListener('offline', this.restart);
    window.removeEventListener('online', this.restart);
    document.removeEventListener('visibilitychange', this.restart);
    this.stop();
  }
  releaseScreen() {
    this.attempt = null;
    if (this.lock) this.lock.release().catch(() => {});
    this.lock = null;
    this.el('small').textContent = '';
  }
  async acquireScreen() {
    if (!this.el('#awake').checked || this.attempt || this.lock || document.hidden) return;
    const token = this.attempt = {};
    try {
      const lock = await navigator.wakeLock.request('screen');
      if (this.attempt !== token) { await lock.release(); return; }
      this.lock = lock;
      lock.addEventListener('release', () => {
        if (this.lock !== lock) return;
        this.lock = null;
        this.el('small').textContent = this.screenWords[1];
      }, {once:true});
    } catch {
      if (this.attempt === token) this.el('small').textContent = this.screenWords[1];
    } finally { if (this.attempt === token) this.attempt = null; }
  }
  showScreenControl() {
    if (!this.el('section').hidden) return;
    const input = this.el('#awake');
    this.screenWords = screenLabels[this.lang] || screenLabels.en;
    this.screenKey = 'noorhub.wall.awake.' + this._hass.user.id;
    input.checked = false;
    try { input.checked = localStorage.getItem(this.screenKey) === '1'; } catch {}
    input.disabled = !navigator.wakeLock;
    this.el('section span').textContent = this.screenWords[0];
    this.el('section').hidden = false;
    if (input.disabled) this.el('small').textContent = this.screenWords[1];
    else this.acquireScreen();
  }
  hideScreenControl() {
    this.el('section').hidden = true;
    this.releaseScreen();
  }
  stop() {
    this.session = (this.session || 0) + 1;
    clearInterval(this.interval);
    this.hideScreenControl(); this.clearBoard(); this.el('select').replaceChildren();
    this.el('p').textContent = ''; this.el('form').hidden = true;
  }
  start() {
    this.stop();
    if (!this._hass?.user) return;
    this.lang = this._hass.language?.split('-')[0] || 'en';
    this.words = labels[this.lang] || labels.en;
    this.setAttribute('dir', ['ar','ur'].includes(this.lang) ? 'rtl' : 'ltr');
    this.el('h1').textContent = 'NoorHub';
    if (document.hidden) return;
    if (!navigator.onLine || this._hass.connected === false) { this.el('p').textContent = this.words[2]; return; }
    const owner = this._hass.user.is_owner;
    this.refresh(owner);
    if (!owner) this.interval = setInterval(() => this.refresh(false), 15000);
  }
  async refresh(owner) {
    const current = this.session;
    const request = this.request = (this.request || 0) + 1;
    try {
      const result = await this._hass.callWS(owner ? {type:'noorhub/wall_access'} : {type:'noorhub/wall',layout_version:1});
      if (current !== this.session || request !== this.request) return;
      if (owner) {
        this.el('label').textContent = this.words[3];
        this.el('button').textContent = this.words[5];
        this.el('select').replaceChildren(new Option(this.words[4], ''), ...Object.entries(result.accounts).map(([id,name])=>new Option(name,id)));
        this.el('select').value = result.selected || '';
        this.el('form').hidden = false;
        return;
      }
      this.el('h1').textContent='NoorHub';
      this.el('p').textContent='';
      const board=this.el('noorhub-wall-board');board.hidden=false;
      board.configure({...result,language:result.language==='auto'?this.lang:result.language});
      this.receiver.update(board.state);
      this.showTV(result.screen_time);
      this.showScreenControl();
    } catch {
      if (current !== this.session || request !== this.request) return;
      this.hideScreenControl(); this.clearBoard(); this.el('form').hidden = true; this.el('p').textContent = this.words[2];
    }
  }
}
if (!customElements.get('noorhub-wall')) customElements.define('noorhub-wall', NoorHubWall);
