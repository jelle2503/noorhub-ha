import './wall-board.js';
import {keepConnected,leaveNoorHub} from './background-connection.js';
import {TvReceiver} from './tv-cast.js';
// Only the standalone device page can supply the wall transport.
const unavailable = {
  nl:'Wanddisplay niet beschikbaar', en:'Wall display unavailable', ar:'شاشة الحائط غير متاحة',
  de:'Wandanzeige nicht verfügbar', fr:'Affichage mural indisponible', tr:'Duvar ekranı kullanılamıyor',
  es:'Pantalla mural no disponible', id:'Layar dinding tidak tersedia', ur:'وال ڈسپلے دستیاب نہیں'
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
      :host{display:block;color:var(--wall-ink,var(--primary-text-color));background:var(--wall-bg,var(--primary-background-color));min-height:100%;color-scheme:var(--wall-scheme,normal);accent-color:var(--wall-brand,auto)}
      :host([data-themed]){--nh-scene-bg:color-mix(in srgb,var(--wall-brand) 34%,black);--nh-side-text:white;--nh-scene-accent:color-mix(in srgb,var(--wall-accent) 25%,white);--nh-scrim:color-mix(in srgb,var(--nh-scene-bg) 85%,transparent)}
      main{max-width:90rem;margin:auto;padding:clamp(1rem,5vw,3rem);font:1.15rem/1.6 system-ui}
      h1{font-size:clamp(1.7rem,6vw,3.2rem)}ul{padding:0;list-style:none}li{display:flex;justify-content:space-between;padding:.55rem 0;border-bottom:1px solid var(--divider-color)}
      button{font:inherit;max-width:100%;margin:.3rem;padding:.65rem 1rem;border:1px solid currentColor;border-radius:12px;background:transparent;color:inherit;cursor:pointer}label{display:block}
      :host([panorama]) main{max-width:none;padding:0}
      :host([panorama]) h1,:host([panorama]) p:empty{display:none}
      :host([panorama]) section,:host([panorama]) div[data-tv]{margin-inline:1rem}
      [data-manage]{max-width:38rem;border:1px solid var(--divider-color,#9996);padding:clamp(16px,4vw,32px);border-radius:20px;background:var(--card-background-color,transparent);overflow-wrap:anywhere}
      [data-manage] code{display:block;padding:.8rem;border-radius:10px;background:var(--secondary-background-color,#8882);user-select:all;direction:ltr}
      [data-manage] output{display:block;font:600 clamp(24px,6vw,42px)/1.8 monospace;letter-spacing:.13em;direction:ltr}
      [data-manage] button:first-of-type{background:var(--primary-color,#155444);color:var(--text-primary-color,white);border-color:transparent}
      [hidden]{display:none!important}
      div[data-tv]:not([hidden]),div[data-tv] form:not([hidden]){display:flex;align-items:center;gap:12px;flex-wrap:wrap}
      div[data-tv]{margin:12px 0;border-radius:16px;padding:12px;border:1px solid currentColor}
      div[data-tv] input{width:8em;font:inherit;letter-spacing:.25em;padding:8px;border-radius:10px}
      div[data-tv] button{border-radius:10px;background:var(--wall-brand,var(--primary-color,#155444));color:var(--wall-onbrand,var(--text-primary-color,white))}
      div[data-tv] input{background:var(--wall-card);color:var(--wall-cardink);border:1px solid var(--wall-line)}
    </style><main><h1></h1><p role="status"></p><noorhub-wall-board hidden></noorhub-wall-board><div data-manage hidden></div><div data-tv hidden></div><section hidden><label><input id="awake" type="checkbox"> <span></span></label><small role="status"></small></section></main>`;
    this.el = selector => this.shadowRoot.querySelector(selector);
    this.restart = () => this.start();
    this.visibility = () => {
      if (document.hidden) this.releaseScreen();
      else if (this._hass?.wallDevice && this._hass.connected !== false) {
        this.acquireScreen();
        this.refresh();
      }
    };
    this.el('#awake').onchange = () => {
      const enabled = this.el('#awake').checked;
      try { localStorage.setItem(this.screenKey, enabled ? '1' : '0'); } catch {}
      if (enabled) this.acquireScreen();
      else this.releaseScreen();
    };
  }
  async manage(action='status') {
    const current=this.session, box=this.el('[data-manage]'), nl=this.lang==='nl';
    const txt=(a,b)=>nl?a:b;
    clearTimeout(this.pairTimer);
    box.querySelectorAll('button').forEach(button=>button.disabled=true);
    try {
      const result=await this._hass.callWS({type:'noorhub/wall_access',action});
      if(current!==this.session)return;
      this.el('p').textContent='';
      this.el('h1').textContent=txt('Wanddisplay','Wall display');
      box.hidden=false;
      box.replaceChildren();
      const add=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;box.append(el);return el;};
      add('strong',result.paired?txt('Tablet gekoppeld','Tablet paired'):txt('Nog geen tablet gekoppeld','No tablet paired'));
      add('p',txt('Open dit adres in de browser van de wandtablet. Gebruik een browser zonder persoonlijke Home Assistant-sessie.','Open this address on the tablet in a browser without a personal Home Assistant session.'));
      add('code',new URL(result.path,location.origin).href);
      if(result.code){
        add('output',result.code.slice(0,4)+' '+result.code.slice(4));
        add('p',txt('Voer de code binnen 5 minuten in. Bewaar het adres als startpagina op de tablet.','Enter this one-time code within 5 minutes. Save the address as the tablet start page.'));
        add('button',txt('Code annuleren','Cancel code')).onclick=()=>this.manage('cancel');
        this.pairTimer=setTimeout(()=>this.checkPair(current,Date.now()+result.seconds*1000),3000);
      }else{
        add('p',txt('Gezinsleden bewerken de gedeelde indeling in NoorHub. Op de tablet blijven persoonlijke profielen en beheer afgeschermd.','Family members edit the shared layout in NoorHub. The tablet has no profile or admin access.'));
        add('button',result.paired?txt('Tablet vervangen','Replace tablet'):txt('Koppelcode maken','Create pairing code')).onclick=()=>{
          if(!result.paired||window.confirm(txt('Als je de code op een andere tablet invoert, verliest de huidige tablet toegang. Doorgaan?','Entering this code on another tablet will disconnect the current tablet. Continue?')))this.manage('code');
        };
        if(result.paired)add('button',txt('Ontkoppelen','Unpair')).onclick=()=>{
          if(window.confirm(txt('Toegang van de wandtablet intrekken? De indeling blijft behouden.','Revoke tablet access? Your layout will be kept.')))this.manage('revoke');
        };
      }
    } catch {
      if(current!==this.session)return;
      box.replaceChildren();box.hidden=true;
      this.el('p').textContent=txt('Ontgrendel beheer als eigenaar en controleer of Wanddisplay aanstaat.','Unlock management as owner and check that Wall display is enabled.');
    }
  }
  async checkPair(current,deadline){
    if(current!==this.session)return;
    try{
      const data=await this._hass.callWS({type:'noorhub/wall_access',action:'status'});
      if(current!==this.session)return;
      if(!data.pending||Date.now()>=deadline)return this.manage();
    }catch{
      if(current!==this.session)return;
      return this.manage();
    }
    this.pairTimer=setTimeout(()=>this.checkPair(current,deadline),3000);
  }
  showTV(info){
    const box=this.el('div[data-tv]');
    box.hidden=!info?.enabled;
    if(box.hidden){box.replaceChildren();return;}
    const nl=this.lang==='nl';
    const disabled=info.blocked||!info.available||info.problem;
    const mode=info.unlocked?'lock':disabled?'off':'unlock';
    if(box.dataset.mode!==mode||!box.children.length){
      box.dataset.mode=mode;
      box.innerHTML='<strong></strong><form><input type="password" inputmode="numeric" pattern="[0-9]{4,12}" maxlength="12" autocomplete="off" required placeholder="••••"><button type="submit"></button></form><output role="status"></output>';
      const form=box.querySelector('form'),code=form.querySelector('input'),button=form.querySelector('button');
      form.hidden=mode==='off';
      code.hidden=code.disabled=mode!=='unlock';
      code.setAttribute('aria-label',nl?'Persoonlijke pincode of beheercode':'Personal or manager PIN');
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
    this.removeAttribute('panorama');
    this.removeAttribute('data-themed');
    for (const key of this.wallColors || []) this.style.removeProperty('--wall-'+key);
    const next=document.createElement('noorhub-wall-board');next.hidden=true;
    this.el('noorhub-wall-board').replaceWith(next);
  }
  set hass(value) {
    const changed = this._hass?.user?.id !== value.user?.id || this._hass?.language !== value.language ||
      this._hass?.connected !== value.connected;
    const backgroundChanged = this._hass?.suspendWhenHidden !== value.suspendWhenHidden ||
      this._hass?.connection !== value.connection;
    this._hass = value;
    if (!value.wallDevice && (changed || backgroundChanged)) keepConnected(this);
    if (changed && this.isConnected) this.start();
  }
  connectedCallback() {
    if (!this._hass?.wallDevice) keepConnected(this);
    window.addEventListener('offline', this.restart);
    window.addEventListener('online', this.restart);
    document.addEventListener('visibilitychange', this.visibility);
    this.start();
  }
  disconnectedCallback() {
    leaveNoorHub(this);
    window.removeEventListener('offline', this.restart);
    window.removeEventListener('online', this.restart);
    document.removeEventListener('visibilitychange', this.visibility);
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
    this.screenKey = 'noorhub.wall.awake.device';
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
    clearTimeout(this.pairTimer);
    this.hideScreenControl(); this.clearBoard();
    this.el('[data-manage]').replaceChildren(); this.el('[data-manage]').hidden=true;
    this.el('p').textContent = '';
  }
  start() {
    this.stop();
    if (!this._hass?.user && !this._hass?.wallDevice) return;
    this.lang = this._hass.language?.split('-')[0] || 'en';
    this.unavailable = unavailable[this.lang] || unavailable.en;
    this.setAttribute('dir', ['ar','ur'].includes(this.lang) ? 'rtl' : 'ltr');
    this.el('h1').textContent = 'NoorHub';
    if (!navigator.onLine || this._hass.connected === false) { this.el('p').textContent = this.unavailable; return; }
    if (!this._hass.wallDevice) {
      if(this._hass.user.is_owner)this.manage();
      else this.el('p').textContent=this.lang==='nl'?'Open NoorHub met je eigen gezinsprofiel. Vraag voor een wandtablet de eigenaar om een koppelcode.':'Open NoorHub with your family profile. Ask the owner for a tablet pairing code.';
      return;
    }
    this.refresh();
    this.interval = setInterval(() => this.refresh(), 15000);
  }
  async refresh() {
    const current = this.session;
    const request = this.request = (this.request || 0) + 1;
    try {
      const result = await this._hass.callWS({type:'noorhub/wall',layout_version:1});
      if (current !== this.session || request !== this.request) return;
      this.el('h1').textContent='NoorHub';
      this.el('p').textContent='';
      const board=this.el('noorhub-wall-board');board.hidden=false;
      board.onPalette = colors => {
        this.wallColors = Object.keys(colors);
        for (const key of this.wallColors) this.style.setProperty('--wall-'+key, colors[key]);
        this.setAttribute('data-themed','');
      };
      board.transport=this._hass;
      this.toggleAttribute('panorama',!!result.display);
      board.configure({...result,language:result.language==='auto'?this.lang:result.language});
      this.receiver.update(board.state);
      this.showTV(result.screen_time);
      this.showScreenControl();
    } catch {
      if (current !== this.session || request !== this.request) return;
      this.hideScreenControl(); this.clearBoard(); this.el('p').textContent = this.unavailable;
    }
  }
}
if (!customElements.get('noorhub-wall')) customElements.define('noorhub-wall', NoorHubWall);
