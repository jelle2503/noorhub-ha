// The entry point itself has no module dependencies, so a failed load can display a retry.
const version = new URL(import.meta.url).searchParams.get('v');
const suffix = version.replaceAll('.', '-');
const views = {
  home: ['NoorHub', './panel.js?v=' + encodeURIComponent(version), 'noorhub-panel-' + suffix],
  lezen: ['Lezen', './content-reader.js', 'noorhub-content-reader'],
  tablet: ['Wanddisplay', './wall.js', 'noorhub-wall'],
};

class NoorHub extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:'open'});
    this.generation = 0;
    this.shadowRoot.innerHTML = '<style>:host{display:block;color:var(--primary-text-color,#f3f6f7);background:var(--primary-background-color,#172f27);min-height:100%}nav,p{font:inherit;margin:0;padding:1rem}a,button{font:inherit;color:var(--primary-color);margin-inline-end:1rem}nav{border-bottom:1px solid var(--divider-color)}p[role=status]{box-sizing:border-box;min-height:100vh;min-height:100dvh;background:#172f27;color:#f3f6f7;line-height:1.55;padding:1.25rem}p button{color:#172f27;background:#f1d49a;border:0;border-radius:12px;padding:12px;margin:6px;cursor:pointer}[hidden]{display:none}</style><nav hidden></nav><p role="status">NoorHub…</p><main></main>';
    this.main = this.shadowRoot.querySelector('main');
    this.nav = this.shadowRoot.querySelector('nav');
    this.status = this.shadowRoot.querySelector('[role=status]');
    this.open = this.open.bind(this);
    this.resume = () => {
      clearTimeout(this.resumeTimer);
      if (document.hidden) {
        if (this.current === 'home') this.main.firstElementChild?.pauseConnectionChecks?.();
        return;
      }
      // A restored tab can fire pageshow, online and visibilitychange together.
      this.resumeTimer = setTimeout(() => {
        if (!this.isConnected || document.hidden || !this._hass?.user) return;
        if (!this.current && this._hass.connected !== false) this.open();
        else if (this.current === 'lezen') this.checkProfile();
        else if (this.current === 'home') this.main.firstElementChild?.resumeDashboard?.();
      }, 120);
    };
  }
  connectedCallback() {
    // Keep the entry point loadable even if a cached browser lacks this module.
    import('./background-connection.js').then(background=>{
      this.background=background;
      background.keepConnected(this);
    }).catch(()=>{});
    window.addEventListener('hashchange', this.open);
    window.addEventListener('pageshow', this.resume);
    window.addEventListener('online', this.resume);
    document.addEventListener('resume', this.resume);
    document.addEventListener('visibilitychange', this.resume);
    this.open();
  }
  disconnectedCallback() {
    this.background?.leaveNoorHub(this);
    // HA can detach this very element after five minutes in a hidden tab.
    // Keep only the station names, in memory, until this tab is reattached.
    const panel = this.main.firstElementChild;
    this.playback = document.hidden && this.current === 'home' && panel?.data
      ? panel.activePlayback() : null;
    ++this.generation;
    clearTimeout(this.openTimer);
    clearTimeout(this.retryOpen);
    clearTimeout(this.resumeTimer);
    this.stopProfileWatch();
    this.nav.replaceChildren();
    window.removeEventListener('hashchange', this.open);
    window.removeEventListener('pageshow', this.resume);
    window.removeEventListener('online', this.resume);
    document.removeEventListener('resume', this.resume);
    document.removeEventListener('visibilitychange', this.resume);
  }
  set hass(value) {
    const identity = value?.user ? JSON.stringify([value.user.id, !!value.user.is_admin, !!value.user.is_owner]) : null;
    const accountChanged = identity !== this.identity;
    const connected = value?.connected !== false;
    const changed = accountChanged || this.connected !== connected;
    this.identity = identity;
    this.connected = connected;
    const backgroundChanged = this._hass?.suspendWhenHidden !== value?.suspendWhenHidden ||
      this._hass?.connection !== value?.connection;
    this._hass = value;
    if (backgroundChanged || accountChanged) this.background?.keepConnected(this);
    if (accountChanged) {
      this.returnPage = undefined;
      this.playback = null;
      this.current = null;
    }
    const panel = this.main.firstElementChild;
    if(this.current&&connected&&this.isConnected&&this.profileWatch?.connection!==value?.connection){
      this.watchProfile();
    }
    // Keep an already loaded dashboard mounted through a transport outage.
    // Linked dashboards revalidate their exact member via noorhub/get before
    // showing private data again. Other restricted views still reopen.
    if (changed && this.isConnected && !accountChanged && this.current === 'home'
        && value?.user && (value.user.is_admin || panel?.onProfileRevoked) && panel?.data) {
      panel.hass = value;
      if (connected) panel.resumeDashboard();
      else panel.connectionLost();
      return;
    }
    if (changed && this.isConnected) this.open();
    else if (panel) panel.hass = value;
  }
  notice(text, reload = false) {
    this.status.hidden = false;
    this.status.textContent = text;
    const retry = document.createElement('button');
    retry.textContent = reload ? 'Opnieuw laden' : 'Opnieuw proberen';
    retry.onclick = reload ? () => location.reload() : this.open;
    this.status.append(' ', retry);
  }
  retryOpening(){
    clearTimeout(this.retryOpen);
    const delay=this.retryDelay||2000;
    this.retryDelay=Math.min(60000,delay*2);
    this.retryOpen=setTimeout(()=>{
      if(this.isConnected&&!this.current&&this._hass?.user&&this._hass.connected!==false)this.open();
    },delay);
  }
  stopProfileWatch() {
    const watch=this.profileWatch;
    this.profileWatch=null;
    watch?.stop?.();
  }
  watchProfile() {
    this.stopProfileWatch();
    const connection=this._hass?.connection;
    if(!connection?.subscribeMessage||this._hass.user?.is_admin||!this.current||!this.isConnected)return;
    const watch=this.profileWatch={connection,key:this.generation};
    const member=this.current==='home'?this.main.firstElementChild?.member:null;
    connection.subscribeMessage(event=>{
      if(this.profileWatch!==watch||watch.key!==this.generation||!this.isConnected)return;
      if(event.profile!==member)this.open();
    },{type:'noorhub/profile_watch'}).then(stop=>{
      if(this.profileWatch===watch)watch.stop=stop;
      else stop();
    }).catch(()=>{
      if(this.profileWatch===watch)this.profileWatch=null;
    });
  }
  async checkProfile() {
    const key=this.generation;
    if(!this.isConnected||this.current!=='lezen'||document.hidden||this._hass?.user?.is_admin)return;
    if(!this.profileWatch)this.watchProfile();
    try {
      const access=await this._hass.callWS({type:'noorhub/views'});
      if(key!==this.generation)return;
      if(access.profile&&access.views.includes('home'))return this.open();
    } catch { /* Leave the reader available during a brief outage. */ }
  }
  async open() {
    const key = ++this.generation, hass = this._hass;
    this.stopProfileWatch();
    clearTimeout(this.retryOpen);
    clearTimeout(this.openTimer);
    if (!this.isConnected) return;
    if (this.current === 'home' && this.main.firstElementChild?.data) this.returnPage = this.main.firstElementChild.page;
    this.current = null;
    this.main.replaceChildren();
    this.nav.replaceChildren();
    this.nav.hidden = true;
    this.status.hidden = false;
    this.status.textContent = 'NoorHub…';
    if (hass?.connected === false) {
      this.notice('NoorHub wacht op de verbinding met Home Assistant.');
      return;
    }
    if (!hass?.user) return;
    this.openTimer = setTimeout(() => {
      if (key !== this.generation) return;
      ++this.generation;
      this.notice('Het openen van NoorHub duurt langer dan verwacht.');
      this.retryOpening();
    }, 15000);
    try {
      const admin = hass.user.is_admin;
      const access = admin ? {views:Object.keys(views)} : await hass.callWS({type:'noorhub/views'});
      if (key !== this.generation) return;
      const allowed = access.views.filter(id=>Object.hasOwn(views,id));
      const requested = location.hash.slice(1);
      if(admin&&requested==='manager')this.returnPage='settings';
      const view = allowed.includes(requested) ? requested : allowed[0];
      if (!view) {
        this.notice('Er is geen NoorHub-pagina beschikbaar voor dit account.');
        return;
      }
      const [,file,tag] = views[view];
      await import(file);
      if (key !== this.generation) return;
      const element = document.createElement(tag);
      if (!customElements.get(tag)) throw Error('Het dashboardonderdeel is niet geladen.');
      if (view === 'home') {
        element.startPage = this.returnPage;
        element.pendingPlayback = this.playback;
        if (!admin && access.profile) {
          // Use only the member returned by the authenticated server, never a saved picker value.
          element.member = access.profile;
          element.onProfileRevoked = () => {
            if (this.main.firstElementChild === element) this.open();
          };
        }
      }
      if (view !== 'home') {
        for (const id of admin ? ['home'] : allowed.filter(id => id !== view)) {
          const link = document.createElement('a');
          link.href = '#' + id;
          const name = id === 'home' ? 'Terug naar NoorHub' : views[id][0];
          link.textContent = window.NoorHubI18n?.tr(name) || name;
          this.nav.append(link);
        }
        this.nav.hidden = !this.nav.childElementCount;
      }
      this.playback = null;
      element.hass = this._hass;
      this.current = view;
      this.retryDelay=0;
      this.status.hidden = true;
      this.main.replaceChildren(element);
      if(!admin)this.watchProfile();
      if (!admin && view === 'lezen') {
        const info=document.createElement('details'),label=document.createElement('summary'),help=document.createElement('p');
        const nl=hass.language?.startsWith('nl');
        label.textContent=nl?'Persoonlijk dashboard openen':'Open personal dashboard';
        help.textContent=nl?'Je gebruikt nu de leesweergave. Vraag de beheerder de beheercode en je account te controleren bij Instellingen → Gezinsprofielen. Zodra je profiel gekoppeld is, opent je dashboard vanzelf.':'You are in reading mode. Ask the administrator to check the admin PIN and your account in Settings → Family profiles. Your dashboard opens automatically when your profile is linked.';
        label.style.cursor='pointer';
        info.append(label,help);this.nav.append(info);this.nav.hidden=false;
      }
      if (!admin && access.inbox && view === 'lezen') {
        // Keep reading available even if the inbox module is temporarily unavailable.
        import('./reader-inbox.js').then(() => {
          if (key !== this.generation) return;
          const inbox = document.createElement('noorhub-reader-inbox');
          inbox.hass = this._hass;
          inbox.version = version;
          this.nav.append(inbox);
          this.nav.hidden = false;
        }).catch(() => {});
      }
    } catch (error) {
      if (key !== this.generation) return;
      this.notice('NoorHub kon niet openen. Controleer de verbinding met Home Assistant.', true);
      if(!['unauthorized','invalid_auth','access'].includes(error?.code))this.retryOpening();
    } finally {
      if (key === this.generation) clearTimeout(this.openTimer);
    }
  }
}

const tag = 'noorhub-hub-' + suffix;
if (!customElements.get(tag)) customElements.define(tag, NoorHub);
