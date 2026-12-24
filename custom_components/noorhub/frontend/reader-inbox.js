import {Mailbox} from './feedback.js';
import {readCatalog} from './read-catalog.js';
const strings = await readCatalog('./feedback-locales.json');

class ReaderInbox extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:'open'});
  }
  connectedCallback() {
    const locale = String(this.hass.language || 'nl').toLowerCase().split(/[-_]/)[0];
    const translateLabel = name => locale === 'nl' ? name : strings[name]?.[locale] || strings[name]?.en || name;
    this.lang = locale;
    this.locale = locale;
    this._hass = this.hass;
    this.dir = ['ar','ur'].includes(locale) ? 'rtl' : 'ltr';
    this.shadowRoot.innerHTML = `<style>
      :host{display:flex;justify-content:end;max-width:48rem;margin:auto;
        --nh-card:var(--card-background-color,#fff);--nh-bg:var(--primary-background-color,#fff);
        --nh-line:var(--divider-color,#aaa);--nh-card-text:var(--primary-text-color,#202827);
        --nh-card-muted:var(--secondary-text-color,#536764);--nh-card-primary-ink:var(--nh-card-text);
        --nh-card-soft:color-mix(in srgb,var(--nh-card-text) 8%,var(--nh-card));
        --nh-primary:var(--primary-color,#155245);--nh-on-primary:var(--text-primary-color,#fff);--nh-accent:var(--accent-color,#f6cb75);--nh-on-accent:#18201f}
      ${Mailbox.css}
    </style>${Mailbox.button}`;
    const opener = this.shadowRoot.querySelector('button');
    this.mailbox = new Mailbox(this, (action,data) => this.hass.callWS({type:'noorhub/feedback',action,data}), translateLabel);
    this.mailbox.updateMailbox();
    this.mailbox.refreshMailbox();
    opener.onclick = () => {
      this.refreshReleaseInfo();
      const dialog = document.createElement('noorhub-feedback');
      this.shadowRoot.append(dialog);
      dialog.open({opener,inbox:true,version:this.data?.version||this.version,locale,translateLabel,modules:['Lezen'],mailbox:this.mailbox,
        request:(action,data) => this.mailbox.feedbackRequest(action,data)});
    };
  }
  async refreshReleaseInfo() {
    if (this.refreshing) { this.refreshAgain = true; return; }
    const inbox = this.mailbox;
    this.refreshing = true;
    try {
      const data = await this.hass.callWS({type:'noorhub/release_info'});
      if (inbox !== this.mailbox || inbox.closed || !data?.version) return;
      this.data = data;
      inbox.updateMailbox();
    } catch { /* The personal inbox stays available when release info is unavailable. */ }
    finally {
      this.refreshing = false;
      if (this.refreshAgain && !this.mailbox?.closed) {
        this.refreshAgain = false;
        this.refreshReleaseInfo();
      }
    }
  }
  disconnectedCallback() {
    this.mailbox?.stop();
    this.shadowRoot.replaceChildren();
  }
}
if (!customElements.get('noorhub-reader-inbox')) customElements.define('noorhub-reader-inbox',ReaderInbox);
