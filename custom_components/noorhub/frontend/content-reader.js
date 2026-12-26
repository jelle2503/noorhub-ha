import './arabic-reading.js';
import {keepConnected,leaveNoorHub} from './background-connection.js';
import {Sierah} from './sierah.js';
const words = {
  nl:'Lezen|Zoeken|Passage|Fonetische weergave|Fonetiek niet beschikbaar|Geen passages gevonden|Lezen niet beschikbaar',
  en:'Read|Search|Passage|Show transliteration|Transliteration unavailable|No passages found|Reader unavailable',
  ar:'القراءة|بحث|المقطع|عرض النقل الصوتي|النقل الصوتي غير متاح|لم يتم العثور على مقاطع|القراءة غير متاحة',
  de:'Lesen|Suchen|Abschnitt|Umschrift anzeigen|Umschrift nicht verfügbar|Keine Abschnitte gefunden|Lesen nicht verfügbar',
  fr:'Lire|Rechercher|Passage|Afficher la translittération|Translittération indisponible|Aucun passage trouvé|Lecture indisponible',
  tr:'Oku|Ara|Bölüm|Okunuşu göster|Okunuş mevcut değil|Bölüm bulunamadı|Okuma kullanılamıyor',
  es:'Leer|Buscar|Pasaje|Mostrar transliteración|Transliteración no disponible|No se encontraron pasajes|Lectura no disponible',
  id:'Baca|Cari|Bagian|Tampilkan transliterasi|Transliterasi tidak tersedia|Bagian tidak ditemukan|Bacaan tidak tersedia',
  ur:'پڑھیں|تلاش کریں|عبارت|نقل حرفی دکھائیں|نقل حرفی دستیاب نہیں|کوئی عبارت نہیں ملی|مطالعہ دستیاب نہیں',
};
const searchable = text => String(text || '').normalize('NFKD').replace(/\p{M}/gu,'').replace(/ـ/g,'').toLowerCase();

class NoorHubContentReader extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:'open'});
    this.shadowRoot.innerHTML=`<style>
      :host{display:block;min-inline-size:0;color:var(--primary-text-color);font:1rem/1.6 system-ui}
      article{overflow-wrap:anywhere} #text{white-space:pre-line} details{margin-block:1rem} summary{cursor:pointer}
      main{max-width:48rem;margin:auto;padding:2rem 1rem} label,input[type=search],select{display:block}
      fieldset,label{min-inline-size:0;overflow-wrap:anywhere}
      input[type=search],select{box-sizing:border-box;width:100%;min-width:0;min-height:44px;text-overflow:ellipsis}
      input,select{font:inherit;max-width:100%;margin-block:.3rem .8rem} [lang=ar]{font-size:1.5rem}
    </style><main><h1></h1><fieldset hidden><label><span></span><input type="search"></label>
    <label><span></span><select id="passages"></select></label><label><input id="phonetic" type="checkbox"> <span></span></label></fieldset>
    <article hidden><h2></h2><p id="arabic" dir="rtl" lang="ar"></p><p id="roman" dir="ltr"></p><p id="text" dir="auto"></p><ul></ul><div id="questions"></div><small id="edition"></small></article>
    <p role="status"></p></main>`;
    this.get=selector=>this.shadowRoot.querySelector(selector);
    this.get('[type=search]').oninput=()=>this.filter();
    this.get('#passages').onchange=()=>{
      this.show();
      if(this.selected?.ref.startsWith('sierah/'))this.refresh({bookmark:this.selected.id});
    };
    this.get('#phonetic').onchange=()=>this.refresh({phonetic:this.get('#phonetic').checked});
    this.generation=0;
  }
  set hass(value){
    const changed=this._hass?.user?.id!==value.user?.id || this._hass?.connected!==value.connected || this._hass?.language!==value.language;
    const backgroundChanged=this._hass?.suspendWhenHidden!==value.suspendWhenHidden||
      this._hass?.connection!==value.connection;
    this._hass=value;
    if(changed||backgroundChanged)keepConnected(this);
    if(changed&&this.isConnected)this.start();
  }
  connectedCallback(){keepConnected(this);this.start();this.timer=setInterval(()=>{if(!this.pending&&!this._hass?.noorhubRemote)this.refresh();},30000);}
  disconnectedCallback(){leaveNoorHub(this);clearInterval(this.timer);this.clear();}
  clear(){
    this.generation++;
    this.pending=false;
    this.rows=[];this.data=null;
    this.get('#passages').replaceChildren();this.get('[type=search]').value='';this.get('#phonetic').checked=false;
    this.get('fieldset').hidden=true;this.get('article').hidden=true;
    for(const id of ['h2','#arabic','#text','#roman','ul','#questions','#edition','[role=status]'])this.get(id).replaceChildren();
  }
  start(){
    this.clear();
    const lang=this._hass?.language?.split('-')[0]||'en';
    this.lang=words[lang]?lang:'en';
    this.labels=words[this.lang].split('|');
    this.dir=['ar','ur'].includes(lang)?'rtl':'ltr';
    this.get('h1').textContent='NoorHub · '+this.labels[0];
    this.shadowRoot.querySelectorAll('label span').forEach((el,i)=>el.textContent=this.labels[i+1]);
    this.refresh();
  }
  async refresh(args={}){
    if(!this.isConnected||!this._hass?.user)return;
    const generation=++this.generation;
    this.pending=true;
    try{
      if(this._hass.connected===false)throw Error();
      const data=await this._hass.callWS({type:'noorhub/content',...args});
      if(generation!==this.generation)return;
      this.data=data;
      this.rows=[...Sierah.lessons(data.lessons,this.lang).flatMap(l=>l.passages.map((p,i)=>({
        ...p,ref:'sierah/'+p.id,label:l.title+' · '+p.title,
        questions:i===l.passages.length-1?[l.quiz,l.reflection].filter(Boolean):[]
      }))),
        ...(data.passages||[]),...data.duas.map(p=>({...p,ref:'dua/'+p.id,label:p.title}))];
      this.get('fieldset').hidden=false;this.get('#phonetic').checked=data.phonetic===true;
      this.filter();
    }catch{
      if(generation!==this.generation)return;
      this.clear();this.get('[role=status]').textContent=this.labels[6];
    }finally{if(generation===this.generation)this.pending=false;}
  }
  filter(){
    const picker=this.get('#passages'), previous=picker.value||'sierah/'+this.data?.bookmark;
    const terms=searchable(this.get('[type=search]').value).split(/\s+/).filter(Boolean);
    const matches=this.rows.filter(p=>{
      const text=searchable([p.label,p.title,p.arabic,p.transliteration,p.translation,p.text,p.nl,p.source].filter(Boolean).join(' '));
      return terms.every(t=>text.includes(t));
    });
    picker.replaceChildren(...matches.map(p=>new Option(p.label,p.ref)));
    if(matches.some(p=>p.ref===previous))picker.value=previous;
    this.show();
  }
  get selected(){return this.rows?.find(p=>p.ref===this.get('#passages').value);}
  show(){
    const p=this.selected;
    this.get('article').hidden=!p;this.get('[role=status]').textContent=p?'':this.labels[5];
    if(!p)return;
    this.get('h2').textContent=p.title||p.label;
    this.get('#arabic').textContent=p.arabic||'';
    const roman=this.get('#roman');
    roman.hidden=!this.data.phonetic||!(p.arabic||p.transliteration);
    const reading=window.NoorHubReading.read(p.arabic,p.transliteration);
    roman.dir='ltr';roman.lang='ar-Latn';
    roman.textContent=roman.hidden?'':reading?.text||this.labels[4];
    roman.title=reading?.spelling?(window.NoorHubI18n?.tr('Letterweergave volgens de Arabische spelling')||this.labels[4]):'';
    this.get('#text').textContent=[p.text||p.nl,p.translation].filter(Boolean).join(' · ');
    this.get('#edition').textContent=p.ref?.startsWith('sierah/')?Sierah.edition(this.lang).notice:'';
    this.get('#questions').replaceChildren(...(p.questions||[]).map(item=>{
      const details=document.createElement('details'), question=document.createElement('summary'), answer=document.createElement('p');
      question.textContent=item.question;answer.textContent=item.answer;
      details.append(question,answer);return details;
    }));
    this.get('ul').replaceChildren(...(p.sources||(p.source?[{label:p.source}]:[])).map(s=>{
      const li=document.createElement('li');
      if(s.localUrl){
        const local=document.createElement('a');
        local.textContent=s.provider+' · '+Sierah.edition(this.lang).language;
        local.href=s.localUrl;local.hreflang=this.lang;li.append(local,' · ');
      }
      if(/^https?:\/\//i.test(s.url||'')){const a=document.createElement('a');a.textContent=s.label+(s.languages?' ('+s.languages+')':'');a.href=s.url;li.append(a);}
      else li.textContent=s.label;return li;
    }));
  }
}
if(!customElements.get('noorhub-content-reader'))customElements.define('noorhub-content-reader',NoorHubContentReader);
