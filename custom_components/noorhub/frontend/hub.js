// The entry point itself has no module dependencies, so a failed load can display a retry.
const version = new URL(import.meta.url).searchParams.get('v');
const suffix = version.replaceAll('.', '-');
const views = {
  home: ['NoorHub', './panel.js?v=' + encodeURIComponent(version), 'noorhub-panel-' + suffix],
  lezen: ['Lezen', './content-reader.js', 'noorhub-content-reader'],
};

// A Home Assistant tab can outlive a restart. Reload the document once so
// every ES module, imported catalogue and custom element uses one release.
// In the standalone app the service worker commits an entire shell first.
const release=v=>typeof v==='string'&&/^\d+\.\d+\.\d+(?:b\d+)?$/.test(v);
const previousBundle=release(version)&&!customElements.get(views.home[2])&&
  !!(customElements.get('noorhub-module-grid')||customElements.get('noorhub-wall-board')||
    customElements.get('noorhub-content-reader'));
const pages=new Set(['home','prayer','calendar','quran','knowledge','family','competition',
  'modules','subscription','appearance','settings','wall']);
const restoreKey='noorhub-after-refresh-'+(version==='connect'?'app':'ha');
function inUse(root,saver){
  if(!root)return false;
  if(root.fullscreenElement||root.querySelector('[aria-busy="true"],input:focus,textarea:focus,[contenteditable]:focus,[data-wide]'))return true;
  for(const dialog of root.querySelectorAll('dialog[open],[aria-modal="true"]'))if(dialog!==saver)return true;
  for(const el of root.querySelectorAll('*')){
    if((el.localName==='audio'||el.localName==='video')&&!el.paused&&!el.ended)return true;
    if(el.studio?.draft||el.studio?.saving||inUse(el.shadowRoot,saver))return true;
  }
  return false;
}
function restorePage(identity){
  try{
    const saved=JSON.parse(sessionStorage.getItem(restoreKey));
    sessionStorage.removeItem(restoreKey);
    if(saved&&saved.identity===identity&&Date.now()-saved.at<120000&&pages.has(saved.page))return saved;
  }catch{}
}

class NoorHub extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:'open'});
    this.generation = 0;
    this.lastAction=-Infinity;
    this.edited=new Set();
    const interaction=e=>{
      this.lastAction=performance.now();
      if(e.type!=='input')return;
      for(const field of this.edited)if(!field.isConnected)this.edited.delete(field);
      const field=e.composedPath()[0];
      if(field?.matches?.('textarea,input:not([type]),input:is([type=text],[type=email],[type=password],[type=tel],[type=number],[type=url],[type=date],[type=time]),[contenteditable]'))this.edited.add(field);
    };
    for(const name of ['pointerdown','keydown','input','wheel','touchstart'])
      this.addEventListener(name,interaction,{capture:true,passive:true});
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
    this.watchTransport();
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
    this.unwatchTransport?.();
    this.background?.leaveNoorHub(this);
    // HA can detach this very element after five minutes in a hidden tab.
    // Keep only the station names, in memory, until this tab is reattached.
    const panel = this.main.firstElementChild;
    this.playback = document.hidden && this.current === 'home' && panel?.data
      ? panel.activePlayback() : null;
    ++this.generation;
    clearTimeout(this.openTimer);
    clearTimeout(this.refreshTimer);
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
  watchTransport() {
    this.unwatchTransport?.();
    const socket=this._hass?.connection;
    if(!this.isConnected||this._hass?.standalone||!socket?.addEventListener||!socket.removeEventListener)return;
    // Companion may reuse a connection object through a server restart. A
    // ready event is enough even if HA batches away both connected changes.
    const ready=()=>{
      if(this.isConnected&&socket===this._hass?.connection)this.resume();
    };
    socket.addEventListener('ready',ready);
    this.unwatchTransport=()=>{
      socket.removeEventListener('ready',ready);
      this.unwatchTransport=null;
    };
  }
  set hass(value) {
    const identity = value?.user ? JSON.stringify([value.user.id, !!value.user.is_admin, !!value.user.is_owner]) : null;
    const accountChanged = identity !== this.identity;
    const connected = value?.connected !== false;
    const swapped = this._hass?.connection !== value?.connection;
    const changed = accountChanged || this.connected !== connected ||
      (swapped && !!this._hass?.connection && !value?.standalone);
    this.identity = identity;
    this.connected = connected;
    const backgroundChanged = this._hass?.suspendWhenHidden !== value?.suspendWhenHidden || swapped;
    if(changed)clearTimeout(this.resumeTimer);
    this._hass=value;
    if(swapped)this.watchTransport();
    if (backgroundChanged || accountChanged) this.background?.keepConnected(this);
    if (accountChanged) {
      const saved=this.identity ? restorePage(this.identity) : undefined;
      this.returnPage=saved?.page;
      this.returnSaver=saved?.saver;
      this.edited?.clear();
      this.pendingVersion=null;
      clearTimeout(this.refreshTimer);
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
  safeToRefresh() {
    const panel=this.main.firstElementChild;
    if(!this.isConnected||!this.current||!panel||document.hidden||this._hass?.connected===false||
        this._hass?.noorhubRemote||navigator.onLine===false||document.fullscreenElement||
        performance.now()-this.lastAction<5000)return false;
    const saver=panel.idleWall;
    if(this.current==='home'){
      if(!panel.data||!pages.has(panel.page)||panel.loading||panel.busy||saver?.hasAttribute('data-preview')||
         panel.data.ringing?.length||
         panel.adhanPause?.active||panel.activePlayback?.()||panel.hasPendingEdits?.())return false;
      const media=panel.adhanPause?.sources?.()||new Set();
      for(const audio of [...media,panel.masjid?.player?.audio,panel.radio?.audio,panel.livePlayer?.session?.video]){
        if(audio&&!audio.paused&&!audio.ended)return false;
      }
    }
    for(const field of this.edited){
      if(!field.isConnected){this.edited.delete(field);continue;}
      if(field.isContentEditable||field.value!==field.defaultValue)return false;
    }
    return navigator.mediaSession?.playbackState!=='playing'&&!inUse(this.shadowRoot,saver);
  }
  rememberPage() {
    const page=this.current==='home'&&this.main.firstElementChild?.page;
    if(pages.has(page))try{
      const panel=this.main.firstElementChild;
      const saver=panel.idleWall&&!panel.idleWall.hasAttribute('data-preview')?panel.data?.household?.active:null;
      sessionStorage.setItem(restoreKey,JSON.stringify({page,at:Date.now(),identity:this.identity,saver}));
    }catch{}
  }
  installed(value) {
    if(!release(version)||!release(value))return;
    if(value===version&&!previousBundle){
      this.pendingVersion=null;
      clearTimeout(this.refreshTimer);
      return;
    }
    if(this.pendingVersion===value&&this.refreshTimer)return;
    this.pendingVersion=value;
    this.refreshWhenReady();
  }
  refreshWhenReady() {
    clearTimeout(this.refreshTimer);
    this.refreshTimer=null;
    const target=this.pendingVersion;
    if(!target||document.hidden||!this.isConnected||this._hass?.connected===false)return;
    if(!this.safeToRefresh()){
      this.refreshTimer=setTimeout(()=>this.refreshWhenReady(),2000);
      return;
    }
    // A stale HA shell, captive portal or unavailable session storage must
    // never produce an automatic reload loop. Recheck on the next connection.
    const key='noorhub-refresh-attempt';
    try{
      const last=JSON.parse(sessionStorage.getItem(key));
      if(last?.target===target&&Date.now()-last.at<120000)return;
      sessionStorage.setItem(key,JSON.stringify({target,at:Date.now()}));
    }catch{return;}
    this.rememberPage();
    location.reload();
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
      this.installed(access.version);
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
    let importing=false;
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
      importing=true;
      await import(file);
      importing=false;
      if (key !== this.generation) return;
      const element = document.createElement(tag);
      if (!customElements.get(tag)) throw Error('Het dashboardonderdeel is niet geladen.');
      if (view === 'home') {
        element.startPage = this.returnPage;
        const saver=this.returnSaver;
        this.returnSaver=null;
        if(saver)element.restoreSaver=()=>this.lastAction===-Infinity&&element.data?.household?.active===saver;
        if(hass.standalone&&this.pendingNotice){
          element.pendingNotice=this.pendingNotice;
          this.pendingNotice=null;
        }
        element.onInstalledVersion=v=>{
          if(this.main.firstElementChild===element)this.installed(v);
        };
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
      if(!hass.standalone)try{sessionStorage.removeItem('noorhub-module-recovery');}catch{}
      if(view==='lezen')this.installed(access.version);
      if(!admin)this.watchProfile();
      if (!admin && view === 'lezen') {
        const info=document.createElement('details'),label=document.createElement('summary'),help=document.createElement('p');
        const nl=hass.language?.startsWith('nl');
        label.textContent=nl?'Persoonlijk dashboard openen':'Open personal dashboard';
        help.textContent=nl?'Je gebruikt nu de leesweergave. Vraag de beheerder de beheercode en je account te controleren bij Instellingen → Beheer → Gezinsprofielen. Zodra je profiel gekoppeld is, opent je dashboard vanzelf.':'You are in reading mode. Ask the administrator to check the admin PIN and your account in Settings → Administration → Family profiles. Your dashboard opens automatically when your profile is linked.';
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
      // Failed ES imports stay failed for this document, even once HA is
      // reachable. Retry one fresh document only after the panel is registered.
      if(importing&&!hass.standalone&&release(version)){
        try{
          const access=await hass.callWS({type:'noorhub/views'});
          if(key!==this.generation)return;
          const marker='noorhub-module-recovery';
          if(this.isConnected&&!document.hidden&&this._hass?.connected!==false&&
              access.views?.length&&release(access.version)&&sessionStorage.getItem(marker)!==access.version){
            sessionStorage.setItem(marker,access.version);
            location.reload();
            return;
          }
        }catch{ /* HA is still starting or storage is unavailable. */ }
        if(key!==this.generation)return;
      }
      this.notice('NoorHub kon niet openen. Controleer de verbinding met Home Assistant.', true);
      if(!['unauthorized','invalid_auth','access'].includes(error?.code))this.retryOpening();
    } finally {
      if (key === this.generation) clearTimeout(this.openTimer);
    }
  }
}

const tag = 'noorhub-hub-' + suffix;
if (!customElements.get(tag)) customElements.define(tag, NoorHub);
