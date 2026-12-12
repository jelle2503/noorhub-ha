/* Keep the supplied card and its daily rotation. Resolve the same source ID in the
 * chosen language using the official HadeethEnc API. The bundled Dutch text is the fallback.
 */
(() => {
  const supported = new Set(['nl', 'en', 'ar', 'fr', 'de', 'tr', 'es', 'id', 'ur']);
  const rtl = new Set(['ar', 'ur']);
  const cache = new Map();
  const tr = text => window.NoorHubI18n?.tr(text) || text;

  function fetchHadith(id, language) {
    if (!/^\d+$/.test(id) || !supported.has(language)) return Promise.resolve(null);
    const key = language + ':' + id;
    if (!cache.has(key)) {
      const url = new URL('https://hadeethenc.com/api/v1/hadeeths/one/');
      url.search = new URLSearchParams({language, id}).toString();
      const request = (async () => {
        const response = await fetch(url, {credentials: 'omit', signal: AbortSignal.timeout(8000)});
        if (response.status === 404) return null;
        if (!response.ok) throw Error('HadeethEnc unavailable');
        const entry = await response.json();
        if (String(entry?.id) !== id || !entry?.translations?.includes(language) ||
            typeof entry.hadeeth !== 'string' || !entry.hadeeth.trim()) return null;
        return entry;
      })().catch(error => {
        cache.delete(key);
        throw error;
      });
      if (cache.size >= 96) cache.delete(cache.keys().next().value);
      cache.set(key, request);
    }
    return cache.get(key);
  }

  const Card = customElements.get('hadeeth-dag-card');
  class NoorHubDailyHadith extends Card {
    constructor() {
      super();
      const status = document.createElement('p');
      status.className = 'date';
      status.setAttribute('role', 'status');
      this.ui.text.closest('article').prepend(status);
      this.languageStatus = status;
      for (const field of ['text', 'reference', 'explanation', 'benefits', 'version']) {
        this.ui[field].setAttribute('data-i18n-skip', '');
      }
    }

    setConfig(config) {
      this.contentLanguage = supported.has(config.language) ? config.language : 'nl';
      super.setConfig(config);
    }

    render() {
      super.render();
      for(const field of ['text','reference','explanation','benefits'])window.NoorHubReading?.after(this.ui[field],false);
      const language = this.contentLanguage || 'nl';
      const request = this.translationRequest = Symbol();
      const id = this.ui.source.pathname.match(/\/browse\/hadith\/(\d+)$/)?.[1];
      this.setTextLanguage('nl');
      this.languageStatus.textContent = '';
      if (language === 'nl' || !id) return;
      this.languageStatus.textContent = tr('Vertaling laden. Nederlandse bron wordt getoond.');
      fetchHadith(id, language).then(entry => {
        if (request !== this.translationRequest || !this.isConnected) return;
        if (!entry) {
          this.languageStatus.textContent = tr('Vertaling ontbreekt. Nederlandse bron wordt getoond.');
          return;
        }
        this.setTextLanguage(language);
        const {ui} = this;
        ui.text.textContent = entry.hadeeth;
        ui.reference.textContent = [entry.grade, entry.attribution].filter(Boolean).join('\n');
        ui.explanation.textContent = entry.explanation || '';
        ui.details.hidden = !ui.explanation.textContent;
        ui.benefits.textContent = Array.isArray(entry.hints) ? entry.hints.join('\n') : '';
        ui.benefitsDetails.hidden = !ui.benefits.textContent;
        if(language==='ar'){
          ui.original.hidden=true;window.NoorHubReading?.after(ui.original,false);
          for(const field of ['text','reference','explanation','benefits'])window.NoorHubReading?.after(ui[field],this.phonetic,ui[field].textContent);
        }
        ui.source.href = `https://hadeethenc.com/${language}/browse/hadith/${id}`;
        ui.version.textContent = ` · API v1 · ${language.toUpperCase()}`;
        this.languageStatus.textContent = '';
      }).catch(() => {
        if (request === this.translationRequest && this.isConnected) {
          this.languageStatus.textContent = tr('Vertaling onbereikbaar. Nederlandse bron wordt getoond.');
        }
      });
    }

    setTextLanguage(language) {
      for (const field of ['text', 'reference', 'explanation', 'benefits']) {
        this.ui[field].lang = language;
        this.ui[field].dir = rtl.has(language) ? 'rtl' : 'ltr';
      }
    }
  }

  if (!customElements.get('noorhub-daily-hadith')) {
    customElements.define('noorhub-daily-hadith', NoorHubDailyHadith);
  }
})();
