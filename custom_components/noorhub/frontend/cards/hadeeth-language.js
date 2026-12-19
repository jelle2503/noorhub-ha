/* Resolve one exact ID using the same local edition as the library. */
(() => {
  const tr = text => window.NoorHubI18n?.tr(text) || text;

  // Avond aan het water. All paint is derived from the active NoorHub theme.
  function rep(n,fn){return Array.from({length:n},(_,i)=>fn(i)).join('')}
  const dot=(x,y,r,c,a)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+a+'"/>';
  const sky=(n,h)=>rep(n,i=>dot((31+i*131+i*i*41)%720,7+(i*61+i*i*7)%h,.45+(i%5)*.16,'color-mix(in srgb,#fff4c4 73%,var(--nh-hero-accent))',.29+(i%4)*.15));
  function lake(){
   const minaret=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-5 0v-48l-4-7h4v-21h-2l7-21 7 21H5v21h4l-4 7V0Z" fill="color-mix(in srgb,#16293a 51%,var(--nh-sidebar))"/><path d="M-1-72v7m3-7v7M-2-45v9m4-9v9" stroke="color-mix(in srgb,#ffd48d 45%,var(--nh-hero-accent))"/></g>';
   const shore=rep(4,i=>'<path d="M0 '+(226+i*12)+'Q100 '+(186+i*12)+' 225 '+(237+i*7)+'T505 '+(231+i*9)+'T720 '+(216+i*11)+'V270H0Z" fill="'+['color-mix(in srgb,#af7469 66%,var(--nh-accent))','color-mix(in srgb,#795465 66%,var(--nh-accent))','color-mix(in srgb,#4b4055 43%,var(--nh-primary))','color-mix(in srgb,#2a3448 43%,var(--nh-primary))'][i]+'"/>');
   const boat='<g transform="translate(413 286)"><g class="dh-boat"><path d="M-18 1Q0 5 20-2L10 6H-12Z M-1-27V0H-14Z M1-24V0L13-6Z" fill="color-mix(in srgb,#313047 43%,var(--nh-primary))"/></g></g>';
   const trees=(x,s)=>'<g transform="translate('+x+' 268) scale('+s+')">'+
    rep(7,i=>'<path d="M'+i*12+' 3q-10-26 0-'+(35+i*13%48)+'q10 44 0 82" fill="color-mix(in srgb,#10293a 51%,var(--nh-sidebar))"/>')+'</g>';
   return '<svg aria-hidden="true" focusable="false" class="dh-art" viewBox="0 0 720 330" preserveAspectRatio="xMidYMax slice">'+
    '<defs><linearGradient id="dh-evening" x2="0" y2="1"><stop stop-color="var(--dh-sky)"/>'+
    '<stop offset=".48" stop-color="color-mix(in srgb,#4f435f 21%,var(--nh-hero-end))"/>'+
    '<stop offset=".65" stop-color="color-mix(in srgb,#d58269 55%,var(--nh-accent))"/>'+
    '<stop offset=".77" stop-color="color-mix(in srgb,#ffc472 45%,var(--nh-hero-accent))"/>'+
    '<stop offset=".84" stop-color="color-mix(in srgb,#855c68 66%,var(--nh-accent))"/>'+
    '<stop offset="1" stop-color="color-mix(in srgb,#22374c 43%,var(--nh-primary))"/></linearGradient>'+
    '<radialGradient id="dh-blush"><stop stop-color="color-mix(in srgb,#ffdc8c 73%,var(--nh-hero-accent))"/>'+
    '<stop offset="1" stop-color="color-mix(in srgb,#ffbb74 45%,var(--nh-hero-accent))" stop-opacity="0"/></radialGradient></defs>'+
    '<rect width="720" height="330" fill="url(#dh-evening)"/>'+
    sky(93,169)+dot(350,232,82,'url(#dh-blush)',.88)+dot(350,228,24,'color-mix(in srgb,#ffeac1 73%,var(--nh-hero-accent))',1)+shore+
    '<g class="dh-mosque"><path d="M496 265v-27h24v-10h8q-8-22 24-37 32 15 24 37h8v9h18v30Z" fill="color-mix(in srgb,#16293a 51%,var(--nh-sidebar))"/><path d="M552 192v-15" stroke="color-mix(in srgb,#16293a 51%,var(--nh-sidebar))" stroke-width="2"/>'+
    minaret(512,264,.9)+minaret(596,264,1.14)+minaret(630,264,.58)+rep(6,i=>'<path d="M'+(525+10*i)+' 255v-10q2-7 4 0v10Z" fill="color-mix(in srgb,#ffc47f 45%,var(--nh-hero-accent))"/>')+'</g>'+trees(0,1.2)+trees(112,.7)+trees(658,1)+
    '<path d="M0 264q180-15 269 4H0ZM720 260q-156-8-310 8h310Z" fill="color-mix(in srgb,#10293a 51%,var(--nh-sidebar))"/>'+
    rep(86,i=>dot((i*71)%720,254+(i*19)%12,1,'color-mix(in srgb,#ffd08a 45%,var(--nh-hero-accent))',.6+i%3*.15))+
    '<g class="dh-ripples">'+
    rep(116,i=>'<path d="M'+((i*47)%720)+' '+(270+i*17%60)+'h'+(i*31%29+5)+'" stroke="color-mix(in srgb,#f5bc95 45%,var(--nh-hero-accent))" opacity=".29"/>')+
    '</g><g class="dh-glints">'+
    rep(36,i=>'<path d="M'+(306+(i*91)%51)+' '+(268+i*7%64)+'h'+(i*31%39+5)+'" stroke="color-mix(in srgb,#ffce89 45%,var(--nh-hero-accent))" opacity=".83"/>')+'</g>'+boat+
    '<path d="M0 313Q80 311 161 330H0ZM720 291Q636 292 547 330H720Z" fill="color-mix(in srgb,#10293a 51%,var(--nh-sidebar))"/>'+
    rep(4,i=>'<path d="M'+(243+i*15)+' '+(204-i*6%16)+'q6-2 9 3 2-6 9-6" fill="none" stroke="color-mix(in srgb,#4b3546 43%,var(--nh-primary))" stroke-width="1.5"/>')+'</svg>';
  }

  const styles = `
    :host{container-type:inline-size;color-scheme:var(--nh-scheme)}
    main{
      --dh-pad:clamp(15px,3.8cqw,28px);
      --dh-sky:light-dark(var(--nh-hero-end),color-mix(in srgb,var(--nh-sidebar) 88%,#06090e));
      --dh-gold:color-mix(in srgb,var(--nh-hero-accent) 57%,#fffcec);
      --dh-muted:color-mix(in srgb,var(--nh-hero-accent) 19%,white);
      --dh-hair:color-mix(in srgb,var(--nh-hero-accent) 38%,transparent);
      background:var(--nh-card);overflow-wrap:anywhere;line-height:1.55;
    }
    .dh-dusk{position:relative;isolation:isolate;overflow:hidden;background:var(--dh-sky);color:var(--dh-muted)}
    .dh-art{position:absolute;inset:auto 0 0;width:100%;height:max(330px,45.84cqw);z-index:-1;pointer-events:none}
    /* Keep the silhouette on the shore as the centre of the lake is cropped. */
    .dh-mosque{transform-origin:350px 268px}
    @container(max-width:570px){.dh-mosque{transform:scale(.76)}}
    @container(max-width:444px){.dh-mosque{transform:scale(.61)}}
    @container(max-width:349px){.dh-mosque{transform:scale(.5)}}
    @media(prefers-reduced-motion:no-preference){
      .dh-ripples{animation:var(--nh-card-animation,dh-ripples var(--nh-water-duration,3.9s) ease-in-out infinite alternate)}
      .dh-glints{animation:var(--nh-extra-animation,dh-glints 2.8s -.9s ease-in-out infinite alternate)}
      .dh-boat{animation:var(--nh-extra-animation,dh-boat 4.8s ease-in-out infinite alternate)}
      @keyframes dh-ripples{from{transform:translateX(-10px)}to{transform:translateX(10px)}}
      @keyframes dh-glints{from{opacity:.59;transform:translateX(5px)}to{opacity:1;transform:translateX(-6px)}}
      @keyframes dh-boat{from{transform:translate(-9px,1.4px) rotate(-3deg)}to{transform:translate(9px,-1.4px) rotate(3deg)}}
    }
    .dh-brand{display:flex;align-items:center;gap:10px;padding:14px var(--dh-pad) 0}
    .dh-brand>svg{color:var(--dh-gold);flex:none}
    .dh-brand>div{display:flex;align-items:center;flex-wrap:wrap;gap:3px 11px}
    .dh-brand #title{display:block;font-size:15px;font-weight:700;line-height:1.35;font-family:inherit;letter-spacing:normal}
    .dh-brand #date{color:inherit;margin:0;font-size:12px;padding-inline-start:11px;border-inline-start:1px solid var(--dh-hair)}
    #date::first-letter{text-transform:uppercase}
    .dh-brand #favorite{display:grid;place-items:center;flex:none;width:44px;height:44px;padding:0;
      border-radius:50%;border:1px solid var(--dh-hair);margin-inline-start:auto;color:inherit;background:transparent}
    .dh-brand #favorite:hover,.dh-brand #favorite[aria-pressed=true]{color:var(--dh-gold);background:#ffffff0e}
    #favorite[aria-pressed=true] svg{fill:currentColor}
    :host([data-module-body]) .dh-brand #favorite:focus-visible{outline-color:var(--dh-gold)}
    .dh-focus{display:grid;align-content:center;text-align:center;min-height:316px;padding:15px 8% max(164px,22.78cqw)}
    .dh-focus #text{font:400 clamp(20px,3.8cqw,29px)/1.28 Georgia,"Times New Roman",serif;text-wrap:balance;white-space:pre-line}
    .dh-focus #text.dh-long{max-width:66ch;margin-inline:auto;font-size:20px;line-height:1.55;text-align:start;text-wrap:pretty}
    .dh-focus #text:lang(ar),.dh-focus #text:lang(ur){font-family:var(--nh-arabic-font);line-height:1.76}
    .dh-intro{display:block;font:400 14px/1.53 "Segoe UI",Arial,sans-serif;margin:0 auto 10px;text-wrap:pretty;white-space:pre-wrap}
    #text:lang(ar) .dh-intro{font:400 18px/1.7 var(--nh-arabic-font)}
    .dh-focus [data-phonetic]{font-size:14px;margin-top:12px}
    ::slotted([slot=gear]){flex:none;color:inherit;border:1px solid var(--dh-hair);background:transparent}
    :host([data-classic]) main{--dh-pad:0px;--dh-gold:var(--nh-card-accent-ink);--dh-hair:var(--nh-card-line);background:transparent}
    :host([data-classic]) .dh-dusk{background:transparent;color:var(--nh-card-text)}
    :host([data-classic]) .dh-brand{padding:0}
    :host([data-classic]) .dh-brand>svg,:host([data-classic]) .dh-brand #title{display:none}
    :host([data-classic]) .dh-brand #date{color:var(--nh-card-muted);border:0;padding:0}
    :host([data-classic]) .dh-focus{min-height:0;padding:14px;text-align:start;border:1px solid var(--nh-card-line);border-radius:12px;background:var(--nh-card-soft)}
    :host([data-classic]) .dh-focus #text{font-size:18px;line-height:1.55;text-wrap:pretty}
    :host([data-classic]) .dh-focus #text:not(:lang(ar),:lang(ur)){font-family:inherit}
    :host([data-classic]) .dh-intro{display:inline;font:inherit;margin:0}
    .dh-info{display:flex;flex-wrap:wrap;align-items:baseline;gap:3px 10px;padding:15px var(--dh-pad) 12px;font-size:13px}
    .dh-info #reference{margin:0;white-space:normal;display:contents;color:inherit;font-size:inherit}
    .dh-grade::before{content:"";display:inline-block;width:16px;height:16px;vertical-align:-3px;margin-inline-end:5px;
      background:var(--nh-card-muted);mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8'%3E%3Cpath d='M12 2 3 6v6q0 6 9 10 9-4 9-10V6ZM8 12l3 3 5-6'/%3E%3C/svg%3E") center/contain no-repeat}
    .dh-grade{color:var(--nh-card-muted)}
    .dh-info .source-locator:not(:empty){margin:0;color:var(--nh-card-accent-ink)}
    .dh-info .source-categories:not(:empty){flex-basis:100%;margin:0;font-size:12px}
    .dh-body{padding-inline:var(--dh-pad)}
    .dh-tabs{display:flex;gap:4px;border-bottom:1px solid var(--nh-card-line)}
    :host([data-module-body]) .dh-tabs button{font-size:13px;font-weight:500;min-width:0;padding:7px 13px;
      color:var(--nh-card-muted);background:transparent;border:0;border-bottom:2px solid transparent;border-radius:8px 8px 0 0}
    :host([data-module-body]) .dh-tabs button:is([aria-selected=true],[aria-expanded=true]){font-weight:700;color:var(--nh-card-note-accent);
      background:var(--nh-card-note);border-bottom-color:currentColor}
    :host([data-module-body]) .dh-tabs button:hover{background:var(--nh-card-soft);color:var(--nh-card-text)}
    .dh-tabs button[aria-expanded]::before{content:"▸";margin-inline-end:4px}
    .dh-tabs button[aria-expanded=true]::before{content:"▾"}
    .dh-tabs button:dir(rtl)[aria-expanded=false]::before{content:"◂"}
    .dh-body details{border:0;margin:0;padding:0}
    .dh-body section{font-size:15px;padding:15px 0 20px}
    .dh-body .detail-text,.dh-body #benefits ol{margin:0}
    .dh-body #explanation,.dh-body #benefits li{line-height:1.64}
    .dh-body #benefits li{padding-inline-start:4px}
    .dh-body #benefits li+li{margin-block-start:12px}
    .dh-body .source-heading{font-size:15px}
    .dh-body .source-arabic [dir=rtl]{font-size:20px}
    .dh-body .source-arabic :is(h4,strong){display:block;font-size:21px;color:var(--nh-card-accent-ink);margin:10px 0 6px}
    .dh-body .source-arabic :is(p,li){line-height:1.85}
    .dh-body .source-arabic a{font:14px/1.5 "Segoe UI",Arial,sans-serif;unicode-bidi:isolate}
    .dh-body #original{color:var(--nh-card-accent-ink);font:400 24px/1.8 var(--nh-arabic-font)}
    footer{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin:0;
      border-top:1px solid var(--nh-card-line);padding:14px var(--dh-pad);font-size:12px;text-align:start}
    .dh-credit{display:flex;flex:1 1 110px;gap:2px 12px;flex-wrap:wrap;align-items:center}
    #source{color:inherit;text-underline-offset:3px;text-decoration-color:var(--nh-card-line)}
    #source::after{content:" ↗"}
    footer .buttons{justify-content:flex-end;max-width:100%}
    footer button{display:inline-flex;align-items:center;justify-content:center;gap:8px;font-size:13px}
    footer button svg{flex:none}
    @container(max-width:455px){
      .dh-brand>div{flex-direction:column;align-items:flex-start}
      .dh-brand #date{border:0;padding:0}
      .dh-focus{padding-inline:6%;min-height:310px}
      .dh-intro{font-size:13px}
      .dh-body section{font-size:14px}
      .dh-tabs{justify-content:space-between;gap:0}
      :host([data-module-body]) .dh-tabs button{padding-inline:6px;font-size:12px}
      .dh-info,.dh-info .source-locator{font-size:12px}
      footer{gap:8px}
      footer button{padding-inline:9px;font-size:12px}
    }
  `;

  const icon = (path,size=20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
  const Card = customElements.get('hadeeth-dag-card');
  const Library = customElements.get('noorhub-hadith-library');

  // Only separate an identifiable introduction. Keep both slices of the
  // publisher's text, including punctuation and whitespace, in the same node.
  function splitAfter(node,index,cls) {
    const text=node.textContent;
    if(index<=0||index>text.length)return;
    const label=document.createElement('span');
    label.className=cls;
    label.textContent=text.slice(0,index);
    node.replaceChildren(label,text.slice(index));
  }

  class NoorHubDailyHadith extends Card {
    constructor() {
      super();
      const u=this.ui;
      const view=this.sourceView=Library.sourceView(u);
      const main=this.shadowRoot.querySelector('main');
      const style=document.createElement('style');
      style.textContent=styles;
      this.shadowRoot.append(style);
      // Only the static illustration and icons are HTML. Move the original
      // controls and the shared source nodes so their handlers stay intact.
      main.innerHTML=`
        <div class="dh-dusk">
          <header class="dh-brand">
            ${icon('M12 5Q8 2 2 4v15q6-2 10 1 4-3 10-1V4q-6-2-10 1v15',22)}
            <div></div>
            <button type="button" id="favorite" aria-pressed="false">${icon('M12 2l3 6.4 7 1-5 5 .9 7-5.9-3.3-6 3.3 1-7-5-5 7-1Z')}</button>
            <slot name="gear"></slot>
          </header>
          <div class="dh-focus" aria-live="polite" aria-atomic="true"><p role="status"></p></div>
        </div>
        <div class="dh-info"></div>
        <div class="dh-body"><div class="dh-tabs" role="tablist"></div></div>
        <footer><div class="dh-credit" dir="ltr"></div><div class="buttons"></div></footer>`;
      const find=selector=>main.querySelector(selector);
      find('.dh-brand>div').append(u.title,u.date);
      this.languageStatus=find('[role=status]');
      find('.dh-focus').append(u.text);
      find('.dh-info').append(u.reference,view.locator,view.categories);
      find('.dh-credit').append(u.source,u.version);
      u.another.innerHTML=icon('M20 5v6h-6M4 19v-6h6M20 11a8 8 0 0 0-14-5M4 13a8 8 0 0 0 14 5',16);
      u.another.append(tr('Nieuwe hadieth'));
      u.daily.textContent=tr('Hadieth van vandaag');
      find('.buttons').append(u.daily,u.another);

      this.favorite=find('#favorite');
      this.favorite.onclick=async()=>{
        if(!this.onToggle||this.saving||!this.entryId)return;
        this.saving=true;
        this.refreshStar();
        try{await this.onToggle(this.entryId);}
        finally{this.saving=false;this.refreshStar();}
      };
      this.tablist=find('[role=tablist]');
      this.tablist.setAttribute('aria-labelledby','title');
      this.tabs=[
        this.addTab('explanation',tr('Uitleg'),view.details),
        this.addTab('benefits',tr('Voordelen'),view.benefits),
        this.addTab('arabic',tr('Arabisch'),view.arabic)
      ];
      this.tabs[1].button.append(view.count);
      this.tabs[2].panel.prepend(view.title,u.original);
      this.tablist.onkeydown=event=>{
        if(this.classic)return;
        const active=this.tabs.filter(t=>!t.button.hidden);
        const dir=getComputedStyle(this.tablist).direction==='rtl'?-1:1;
        const i=active.findIndex(t=>t.button===event.target);
        const next={Home:0,End:active.length-1,ArrowRight:i+dir,ArrowLeft:i-dir}[event.key];
        if(next===undefined||i<0)return;
        event.preventDefault();
        const tab=active[(next+active.length)%active.length];
        this.select(tab);
        tab.button.focus();
      };
    }

    addTab(name,label,details) {
      const button=document.createElement('button');
      button.type='button';
      button.id='tab-'+name;
      button.setAttribute('role','tab');
      button.textContent=label;
      const panel=document.createElement('section');
      panel.id='panel-'+name;
      panel.setAttribute('role','tabpanel');
      panel.setAttribute('aria-labelledby',button.id);
      panel.tabIndex=0;
      button.setAttribute('aria-controls',panel.id);
      // SourceView also serves the library. Here the tab is the only control
      // for its section, including lazy loading of the matching Arabic source.
      details.querySelector('summary').hidden=true;
      panel.append(details);
      this.tablist.append(button);
      this.tablist.parentElement.append(panel);
      const tab={button,panel,details};
      button.onclick=()=>this.select(this.classic&&!panel.hidden?null:tab);
      return tab;
    }

    select(selected) {
      for(const {button,panel,details} of this.tabs){
        const active=selected?.button===button;
        button.hidden=details.hidden;
        button.setAttribute(this.classic?'aria-expanded':'aria-selected',String(active));
        button.tabIndex=this.classic||active?0:-1;
        panel.hidden=!active;
        details.open=active;
      }
      this.tablist.hidden=this.tabs.every(tab=>tab.button.hidden);
    }

    set favorites(ids) {
      this.saved=new Set(ids||[]);
      this.refreshStar();
    }

    refreshStar() {
      const saved=this.saved?.has(this.entryId)??false;
      const label=tr(saved?'Favoriet verwijderen':'Favoriet toevoegen');
      this.favorite.title=label;
      this.favorite.setAttribute('aria-label',label);
      this.favorite.setAttribute('aria-pressed',String(saved));
      this.favorite.disabled=!this.onToggle||!this.entryId||!!this.saving;
    }

    connectedCallback() {
      if(!this.preview)super.connectedCallback();
    }

    disconnectedCallback() {
      if(!this.preview)super.disconnectedCallback();
    }

    setConfig(config) {
      this.preview=!!config.preview;
      this.classic=!!config.classic;
      this.toggleAttribute('data-classic',this.classic);
      // In Basic each button can collapse its section. A tablist always
      // requires a selected tab, so expose these controls as disclosures.
      this.tablist.setAttribute('role',this.classic?'group':'tablist');
      for(const {button,panel} of this.tabs){
        if(this.classic)button.removeAttribute('role');
        else button.setAttribute('role','tab');
        button.removeAttribute(this.classic?'aria-selected':'aria-expanded');
        panel.setAttribute('role',this.classic?'region':'tabpanel');
      }
      const dusk=this.shadowRoot.querySelector('.dh-dusk'),art=dusk.querySelector('.dh-art');
      if(config.classic)art?.remove();
      else if(!art)dusk.insertAdjacentHTML('afterbegin',lake());
      this.contentLanguage=(config.language||'nl').split(/[-_]/)[0].toLowerCase();
      this.onToggle=config.onToggle;
      this.favorites=config.favorites;
      super.setConfig({...config,title:tr('Dagelijkse Hadith')});
    }

    showReading(entry,language,version) {
      const u=this.ui;
      this.sourceView.show(entry,language,version,this.phonetic);
      const text=entry.hadith_text;
      u.text.classList.toggle('dh-long',text.length>550);
      // A dialogue can contain many speakers. Never style most of it as an introduction.
      const said=language==='nl'?text.indexOf('zei:'):-1;
      const intro=said>=0?said+4:language==='ar'?text.indexOf('«'):-1;
      if(intro>0&&intro<=260)splitAfter(u.text,intro,'dh-intro');
      if(entry.grade)splitAfter(u.reference,entry.grade.length,'dh-grade');
      // Keep the catalogue title with the parallel text instead of repeating
      // a short hadith in the landscape.
      const first=this.tabs.find(tab=>!tab.details.hidden);
      const titlePanel=this.sourceView.arabic.hidden?first:this.tabs[2];
      if(titlePanel){
        const title=this.sourceView.title;
        const reading=title.nextElementSibling;
        titlePanel.panel.prepend(title);
        if(reading?.hasAttribute('data-phonetic'))title.after(reading);
      }
      u.source.textContent='HadeethEnc '+entry.id;
      const name=new Intl.DisplayNames([this.contentLanguage||'nl'],{type:'language'}).of(language);
      u.version.textContent=name+' · '+version;
      this.entryId=String(entry.id);
      this.refreshStar();
      this.select(this.classic?null:first);
    }

    render() {
      const language=this.contentLanguage||'nl';
      const request=this.translationRequest=Symbol();
      const entry=Card.dailyEntry(this.currentIndex);
      this.ui.daily.hidden=this.currentIndex===this.dailyIndex;
      this.languageStatus.textContent='';
      if(language==='nl'){
        this.showReading(entry,language,Card.dailyVersion);
        return;
      }
      this.entryId=null;
      this.refreshStar();
      this.sourceView.clear();
      this.select(null);
      this.languageStatus.textContent=tr('Vertaling laden…');
      Library.reading(language,entry.id).then(pack=>{
        if(request!==this.translationRequest||!this.isConnected)return;
        if(!pack){
          this.languageStatus.textContent=tr('Vertaling niet beschikbaar');
          return;
        }
        this.showReading(pack.entry,pack.language,pack.version);
        this.languageStatus.textContent=pack.language===language?'':tr('Vertaling niet beschikbaar')+' ('+language.toUpperCase()+') · English';
      });
    }
  }

  if(!customElements.get('noorhub-daily-hadith')){
    customElements.define('noorhub-daily-hadith', NoorHubDailyHadith);
  }
})();
