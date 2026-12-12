// The entry point itself has no module dependencies, so a failed load can display a retry.
const version = new URL(import.meta.url).searchParams.get('v');
const suffix = version.replaceAll('.', '-');
const views = {
  home: ['NoorHub', './panel.js?v=' + encodeURIComponent(version), 'noorhub-panel-' + suffix],
  kids: ['NoorHub Kids', './kids.js', 'noorhub-kids'],
  lezen: ['Lezen', './content-reader.js', 'noorhub-content-reader'],
  tablet: ['Wanddisplay', './wall.js', 'noorhub-wall'],
};

class NoorHub extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:'open'});
    this.generation = 0;
    this.shadowRoot.innerHTML = '<style>:host{display:block;color:var(--primary-text-color);background:var(--primary-background-color);min-height:100%}nav,p{font:inherit;margin:0;padding:1rem}a,button{font:inherit;color:var(--primary-color);margin-inline-end:1rem}nav{border-bottom:1px solid var(--divider-color)}[hidden]{display:none}</style><nav hidden></nav><p role="status">NoorHub…</p><main></main>';
    this.main = this.shadowRoot.querySelector('main');
    this.nav = this.shadowRoot.querySelector('nav');
    this.status = this.shadowRoot.querySelector('[role=status]');
    this.open = this.open.bind(this);
  }
  connectedCallback() {
    window.addEventListener('hashchange', this.open);
    this.open();
  }
  disconnectedCallback() {
    ++this.generation;
    this.nav.replaceChildren();
    window.removeEventListener('hashchange', this.open);
  }
  set hass(value) {
    const changed = this._hass?.user?.id !== value.user?.id || this._hass?.connected !== value.connected;
    this._hass = value;
    if (changed && this.isConnected) this.open();
    else if (this.main.firstElementChild) this.main.firstElementChild.hass = value;
  }
  async open() {
    const key = ++this.generation, hass = this._hass;
    if (!this.isConnected) return;
    if (this.current === 'home') this.returnPage = this.main.firstElementChild?.page;
    this.current = null;
    this.main.replaceChildren();
    this.nav.replaceChildren();
    this.nav.hidden = true;
    this.status.hidden = false;
    this.status.textContent = 'NoorHub…';
    if (!hass?.user) return;
    try {
      const admin = hass.user.is_admin;
      const access = admin ? {views:Object.keys(views)} : await hass.callWS({type:'noorhub/views'});
      const allowed = access.views;
      const requested = location.hash.slice(1);
      if(admin&&requested==='manager')this.returnPage='settings';
      const view = allowed.includes(requested) ? requested : allowed[0];
      const [,file,tag] = views[view];
      await import(file);
      if (key !== this.generation) return;
      const element = document.createElement(tag);
      if (!customElements.get(tag)) throw Error('Het dashboardonderdeel is niet geladen.');
      if (view === 'home') element.startPage = this.returnPage;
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
      element.hass = this._hass;
      this.current = view;
      this.status.hidden = true;
      this.main.replaceChildren(element);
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
      this.status.textContent = 'NoorHub kon niet openen. ' + (error.message || '');
      const retry = document.createElement('button');
      retry.textContent = 'Opnieuw laden';
      retry.onclick = () => location.reload();
      this.status.append(' ', retry);
    }
  }
}

const tag = 'noorhub-hub-' + suffix;
if (!customElements.get(tag)) customElements.define(tag, NoorHub);
