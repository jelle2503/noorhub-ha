/* Resolve one exact ID using the same local edition as the library. */
(() => {
  const rtl = new Set(['ar', 'ur']);
  const tr = text => window.NoorHubI18n?.tr(text) || text;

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
      this.contentLanguage = (config.language||'nl').split(/[-_]/)[0].toLowerCase();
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
      this.ui.source.hidden=false;
      if (language === 'nl') return;
      const {ui}=this;
      for(const field of ['text','reference','explanation','benefits','version'])ui[field].textContent='';
      ui.details.hidden=ui.benefitsDetails.hidden=true;
      ui.source.hidden=true;
      this.languageStatus.textContent=tr('Vertaling laden…');
      customElements.get('noorhub-hadith-library').reading(language,id).then(pack=>{
        if (request !== this.translationRequest || !this.isConnected) return;
        if(!pack){
          this.languageStatus.textContent=tr('Vertaling niet beschikbaar');
          return;
        }
        const {entry,language:actual,version}=pack;
        this.setTextLanguage(actual);
        ui.text.textContent=entry.hadith_text;
        ui.reference.textContent=[entry.grade,entry.takhrij].filter(Boolean).join('\n');
        ui.explanation.textContent=entry.explanation||'';
        ui.details.hidden=!ui.explanation.textContent;
        ui.benefits.textContent=entry.benefits||'';
        ui.benefitsDetails.hidden=!ui.benefits.textContent;
        if(actual==='ar'){
          ui.original.hidden=true;window.NoorHubReading?.after(ui.original,false);
          for(const field of ['text','reference','explanation','benefits'])window.NoorHubReading?.after(ui[field],this.phonetic,ui[field].textContent);
        }
        ui.source.href='https://hadeethenc.com/'+actual+'/browse/hadith/'+id;
        ui.source.hidden=false;
        ui.version.textContent=' · '+version+' · '+actual.toUpperCase();
        this.languageStatus.textContent=actual===language?'':tr('Vertaling niet beschikbaar')+' ('+language.toUpperCase()+') · English';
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
