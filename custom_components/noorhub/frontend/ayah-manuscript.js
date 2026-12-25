// The artwork is shared by the read-only sample and the live card. No images or fonts to download.
const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const svg=(w,h,body)=>`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${body}</svg>`
const group=(x,y,k,inner)=>`<g transform="translate(${x} ${y}) scale(${k})">${inner}</g>`
const star=(x,y,r)=>group(x,y,r,'<path d="M0-1Q.05-.08 1 0Q.06.04 0 1Q-.06.04-1 0Q-.05-.05 0-1" fill="var(--glow)"/>')

const rotate=(a,s)=>`<g transform="rotate(${a})">${s}</g>`
const path=(d,f='none',s='none',t=1,o=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${t}" opacity="${o}"/>`
const dot=(x,y,r,f,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`
const goldInk='var(--gold)',glow='var(--glow)',blue='var(--tile)',sky='var(--sky)',jade='var(--gem)',dark='var(--shade)',clay='var(--clay)'
function rose(x,y,r,c=blue,b=glow){
 const poly=each(16,i=>{let k=i*Math.PI/8,t=i%2?7.2:10;return (i?'L':'M')+Math.round(t*10*Math.cos(k))/10+' '+Math.round(t*10*Math.sin(k))/10})+'Z'
 return group(x,y,r/10,path(poly,c,b,.53)+each(8,i=>rotate(i*45,path('M0 0Q-4-4 0-8Q4-4 0 0Z',i%2?goldInk:c,b,.25)+dot(0,-5,.6,b)))+dot(0,0,2.4,goldInk)+dot(0,0,1.08,c))
}
function illumination(){
 const f=goldInk
 const corner=path('M0 0H120Q99 4 91 14Q77 9 67 22L57 20Q51 38 34 37Q37 52 20 57L22 67Q9 77 14 91Q4 99 0 120Z',blue,f,1.2)+path('M3 109V3H109M7 67V7H67','none',f,.8)+
 path('M7 84C25 63 1 37 17 20C32 3 35 33 23 32S18 14 36 13Q75 20 87 4M9 35Q8 62 35 52M35 9Q62 8 52 35','none',glow,.95)+
 path('M34 34Q55 29 55 15Q37 10 34 34Q10 37 15 55Q29 55 34 34',jade,f,.83)+
 rose(23,23,13.8,clay)+rose(9,53,6.6)+rose(53,9,6.6)+rose(12,75,5,clay)+rose(75,12,5,clay)+
 path('M27 58Q50 49 43 40Q54 50 58 27M14 101Q15 93 23 91L22 86M101 14Q93 15 91 23L86 22','none',f,1)+star(53,53,4)+star(26,71,3.8)+star(71,26,3.8)
 // Reuse a single corner in all four directions inside the card's shadow root.
 const motif=svg(120,120,'<defs><g id="msCorner">'+corner+'</g></defs><use href="#msCorner"/>')
 const mark=svg(24,24,rose(12,12,11,clay))
 return '<div class="ms-frame" aria-hidden="true">'+motif+svg(120,120,'<use href="#msCorner"/>').repeat(3)+mark.repeat(4)+'</div>'
}
function separator(){
 const fil=path('M8 0H80M13-1Q33-10 41 0M13 1Q33 10 41 0M41 0Q57-7 63 0Q57 7 41 0','none',goldInk,.82)+dot(80,0,1.5,goldInk)+path('M23 0Q27-5 35 0Q27 5 23 0',goldInk)+star(49,0,3.5)
 return `<span class="ms-divider" aria-hidden="true">${svg(178,24,group(89,12,1,fil+rotate(180,fil)+rose(0,0,11)))}</span>`
}
function inkArt(){
 let still=`<defs><linearGradient id="metal"><stop stop-color="${clay}"/><stop offset=".23" stop-color="${glow}"/><stop offset=".55" stop-color="${goldInk}"/><stop offset=".71" stop-color="${clay}"/><stop offset=".98" stop-color="${glow}"/></linearGradient><linearGradient id="ink"><stop stop-color="${dark}"/><stop offset=".28" stop-color="var(--haze)"/><stop offset=".52" stop-color="${sky}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>`
 const brass='url(#metal)'
 still+=`<ellipse cx="93" cy="116" rx="91" ry="10" fill="${dark}" opacity=".21"/>`+
 path('M5 96L55 72 163 99L122 131 15 112Z',goldInk,glow,.65)+path('M8 96L59 73 163 99L121 128Z',glow)+path('M27 94Q58 87 106 103T82 110Q36 98 50 95L86 97M37 99Q68 109 81 110','none',sky,1,.62)+
 path('M69 62L69 48 109 45L108 65C133 71 131 107 116 113Q95 124 59 113C46 106 42 74 69 62Z','url(#ink)',goldInk,1.3)+
 path('M65 48Q88 41 112 46V55Q93 62 65 56ZM60 67Q90 74 117 67L109 61Q91 67 68 61ZM50 101Q89 114 125 101L123 108Q90 121 54 108Z',brass,glow,.7)+
 path('M66 48Q87 44 112 47Q99 53 66 48',dark,glow,.5)+
 path('M48 80Q88 90 128 80M53 93Q92 101 125 93M72 71Q61 82 70 106M103 72Q113 87 102 106M61 70Q50 75 54 92','none',goldInk,.9)+
 rose(87,89,13)+rose(61,87,6.3,clay)+rose(116,87,6.3,clay)+
 group(103,46,.66,rotate(48,path('M-9 0L-8-51Q-6-81-1-96Q7-85 7-41L8 0Z',brass,glow,.8)+path('M-9-28H8M-9-33H8M-9-39H8M-9-66H6M-8-70H6M-9-78H6M-4-77L-4 0','none',clay,1.2)))+
 group(48,116,.88,rotate(80,path('M-6 7L-6-148Q0-157 6-148V7L0 29Z',brass,glow,.9)+path('M-6-48H6M-6-62H6M-6-72H6M-6-125H6M-6-139H6','none',clay,4)+path('M-5 12L0 29 5 12ZM-5-46H5M-5-53H5M-5-56H5M-5-58H5M-5-74H5M-5-122H5M-5-130H5M-5-142H5',sky,sky,1)))
 return svg(200,136,still)
}

const style=`
:host{
 display:block;min-width:0;container-type:inline-size;color:var(--nh-card-text);
 --gold:var(--nh-page-accent,color-mix(in srgb,var(--nh-card-accent-ink) 49%,#cf9e59));
 --glow:var(--nh-page-gold,color-mix(in srgb,var(--gold) 38%,#fff0c8));
 --tile:var(--nh-art-tone);
 --gem:var(--nh-page-ridge,color-mix(in srgb,var(--nh-action) 46%,#4fa498));
 --clay:var(--nh-page-dusk,color-mix(in srgb,var(--nh-card-accent-ink) 38%,#8d3938));
 --sky:var(--nh-art-bg);
 --shade:var(--nh-art-shade);
 --haze:var(--gem);
 --wash:color-mix(in srgb,var(--nh-page-bg,var(--nh-card)) 94%,var(--gold));
 --trim:color-mix(in srgb,var(--gold) 65%,transparent);
}
.ms-paper,.ms-paper *,.ms-tools *,.ms-study *{box-sizing:border-box}
.ms-live{border:0;background:transparent;padding:0;margin:0 0 15px}
.ms-paper{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;
 padding:clamp(39px,8cqi,53px) clamp(30px,10cqi,77px);margin:7px 0;
 color:var(--nh-page-ink,inherit);
 background:radial-gradient(ellipse at center,var(--wash),transparent 80%),var(--nh-page-bg,transparent)}
.ms-paper #reference{order:-1;display:flex;align-items:center;justify-content:center;gap:12px;
 color:var(--nh-page-accent,var(--nh-card-accent-ink));font-weight:650;font-size:14px;line-height:1.45;margin:0;overflow-wrap:anywhere;max-width:100%;text-wrap:balance}
.ms-paper #reference:before,.ms-paper #reference:after{content:'';height:1px;width:min(6cqi,48px);background:var(--gold);flex:none}
.ms-paper #arabic{max-width:100%;margin:0;text-align:center;text-wrap:balance;white-space:pre-wrap;
 font:400 calc(clamp(29px,7cqi,49px) * var(--zoom,1))/1.86 var(--nh-arabic-font,serif);overflow-wrap:anywhere}
.ms-paper #text{max-width:100%;margin:0;text-align:center;white-space:pre-wrap;text-wrap:pretty;
 font-weight:400;font-size:calc(clamp(17px,3.2cqi,20px) * var(--zoom,1));line-height:1.53;overflow-wrap:anywhere}
.ms-paper #text:empty,.ms-paper:has(#text:empty) .ms-divider{display:none}
.ms-paper #romanLine{color:var(--nh-page-accent,var(--nh-card-accent-ink));max-width:100%;overflow-wrap:anywhere}
.ms-paper #roman{font:italic calc(17px * var(--zoom,1))/1.5 Georgia,serif;text-wrap:balance}
.ms-paper #romanLine small{font-size:11px;color:var(--nh-page-muted,var(--nh-card-muted))}
.ms-paper svg,.ms-study svg{display:block;width:100%;height:auto}
.ms-frame{position:absolute;inset:5px;border:1px solid var(--gold);pointer-events:none;
 box-shadow:inset 0 0 0 3px var(--tile),inset 0 0 0 4px var(--gold),inset 0 0 0 7px var(--nh-page-bg,var(--nh-card)),inset 0 0 0 8px var(--trim)}
/* Let light skim the two gilded edges without crossing the verse. */
.ms-frame::before,.ms-frame::after{
 content:"";position:absolute;left:2%;top:0;width:24%;height:4px;opacity:0;border-radius:50%;
 background:linear-gradient(90deg,transparent,var(--gold),var(--nh-page-bg,var(--nh-card)),var(--gold),transparent);
 box-shadow:0 0 7px var(--gold);animation:var(--nh-card-animation,ms-gilt calc(5s * var(--nh-fx-pace)) ease-in-out infinite var(--nh-fx-state,running))
}
.ms-frame::after{top:auto;bottom:0;animation-direction:reverse}
@keyframes ms-gilt{0%,16%{opacity:0;transform:translateX(0)}49%{opacity:var(--nh-fx-peak)}82%,100%{opacity:0;transform:translateX(300%)}}
.ms-frame svg{position:absolute;width:clamp(50px,16cqi,110px)}
.ms-frame svg:first-child{top:0;left:0}
.ms-frame svg:nth-child(2){top:0;right:0;transform:rotate(90deg)}
.ms-frame svg:nth-child(3){bottom:0;right:0;transform:rotate(180deg)}
.ms-frame svg:nth-child(4){bottom:0;left:0;transform:rotate(270deg)}
.ms-frame svg:nth-child(n+5){width:clamp(16px,4cqi,22px);transform:translate(-50%,-50%)}
.ms-frame svg:nth-child(5){top:2px;left:50%}
.ms-frame svg:nth-child(6){top:50%;left:calc(100% - 2px)}
.ms-frame svg:nth-child(7){top:calc(100% - 2px);left:50%}
.ms-frame svg:nth-child(8){top:50%;left:2px}
.ms-divider{display:block;width:min(178px,72%)}
.ms-tools,.ms-nav,.ms-zoom{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ms-tools{justify-content:space-between;margin:9px 0 12px}
.ms-tools .date{margin:0}
.ms-zoom{gap:5px}
.ms-tools button,.ms-study button,.ms-preview{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;
 border:1px solid var(--nh-card-line);border-radius:11px;background:var(--nh-card-soft);color:var(--nh-control-ink);
 font:inherit;font-weight:600;font-size:14px;padding:7px 13px;overflow-wrap:anywhere;max-width:100%;cursor:pointer}
.ms-tools .ms-zoom button{min-width:44px;padding-inline:8px}
.ms-preview{cursor:default}
.ms-tools [hidden],.ms-study [hidden],.ms-study[hidden],.ms-focus .date,.ms-focus #details,.ms-focus #tafsir,
.ms-focus .recitation:not(:has(#stop:not([hidden]))),.ms-focus #library,.ms-focus .buttons{display:none!important}
.ms-tools button:hover,.ms-study button:enabled:hover{border-color:var(--nh-card-accent-ink)}
.ms-study{margin:12px 0;border:1px solid var(--nh-card-line);border-radius:15px;overflow:hidden}
.ms-wordrow{display:flex;flex-wrap:wrap;align-items:stretch;justify-content:center;gap:7px;padding:14px 9px}
.ms-wordrow button{font:400 clamp(24px,5.6cqi,36px)/1.7 var(--nh-arabic-font,serif);padding:4px 11px;min-width:44px}
.ms-wordrow button[aria-pressed=true]{box-shadow:inset 0 -3px var(--gold)}
.ms-gloss{display:grid;grid-template-columns:minmax(0,1fr) clamp(80px,26%,156px);padding:14px;
 align-items:center;gap:10px;background:var(--wash);overflow-wrap:anywhere}
.ms-gloss strong{display:block;font:400 25px/1.4 Georgia,serif;color:var(--nh-card-accent-ink)}
.ms-gloss [data-meaning]{font-size:17px;line-height:1.55}
.ms-gloss small{display:block;margin:4px 0;color:var(--nh-card-muted)}
.ms-nav{gap:6px;justify-content:space-between;padding:9px 12px}
.ms-nav button:before{content:attr(aria-label)}
.ms-nav bdi{font-variant-numeric:tabular-nums;color:var(--nh-card-muted);font-size:13px}
.ms-issue{display:grid;gap:10px;justify-items:center;text-align:center;padding:15px}
.ms-classic{border:1px solid var(--nh-card-line);border-radius:15px;background:var(--nh-card-soft);padding:15px}
.ms-classic #arabic{font:400 28px/1.8 var(--nh-arabic-font,serif);text-align:right}
.ms-classic #text{font-size:18px;line-height:1.5;margin:12px 0}
.ms-classic #reference{color:var(--nh-card-accent-ink);font-size:13px}
@container(max-width:385px){
 .ms-tools{gap:6px;justify-content:center}
 .ms-tools .date{width:100%;text-align:center}
 .ms-paper #reference:before,.ms-paper #reference:after{display:none}
 .ms-wordrow button{padding-inline:7px}
 .ms-nav button,.ms-tools button{padding-inline:9px;font-size:13px}
 .ms-gloss{grid-template-columns:minmax(0,1fr) 25%;padding:10px}
 .ms-nav{justify-content:space-between;gap:9px}
 .ms-nav button{min-width:44px;font-size:21px}
 .ms-nav [data-prev]:before,.ms-nav [data-next]:dir(rtl):before{content:"←"}
 .ms-nav [data-next]:before,.ms-nav [data-prev]:dir(rtl):before{content:"→"}
 .ms-gloss strong{font-size:21px}
}
`

// The verse, translation, recitation and favourites still belong to KoranVersDagCard.
// Never pair a word with an unrelated part of the continuous, translated sentence.
const wordLanguages={english:'en',indonesian:'id',turkish:'tr',urdu:'ur'}
function letters(text){
 return text.normalize('NFD').replace(/[\p{M}\s\u0640\u06d6-\u06ed]/gu,'').replace(/ى/g,'ي')
}
function matchWords(verse,key,arabic){
 if(verse?.verse_key!==key||!Array.isArray(verse.words))throw Error('Verse')
 const words=verse.words.filter(w=>w.char_type_name==='word')
 // Publishers differ on diacritics, pause marks, spacing and the dots under the final ya.
 // Check the whole verse in order. Never zip the two editions by whitespace.
 if(!words.length||words.some((w,i)=>w.position!==i+1||!w.text_uthmani?.trim()||
    !w.translation?.text?.trim()||!Object.hasOwn(wordLanguages,w.translation.language_name))||
    letters(words.map(w=>w.text_uthmani).join(''))!==letters(arabic))throw Error('Words')
 return words
}
function decorate(paper){
 paper.className='ms-paper'
 paper.insertAdjacentHTML('afterbegin',illumination())
 paper.querySelector('#text').insertAdjacentHTML('beforebegin',separator())
}

export class AyahManuscript {
 static preview(host,layout,reading,t){
  const root=host.attachShadow({mode:'open'})
  root.innerHTML=`<style>${style}</style><div class="ms-classic"><div id="arabic" dir="rtl" lang="ar"></div>
   <div id="text"></div><div id="reference" dir="auto"></div></div>`
  for(const key of ['arabic','reference','text'])root.getElementById(key).textContent=reading[key]
  root.getElementById('text').lang=reading.language
  if(layout==='manuscript'){
   const paper=root.querySelector('.ms-classic')
   decorate(paper)
   const tools=document.createElement('div')
   tools.className='ms-tools'
   for(const label of ['Leesstand','Woord voor woord']){
    const tag=document.createElement('span')
    tag.className='ms-preview'
    tag.textContent=t(label)
    tools.append(tag)
   }
   root.append(tools)
  }
  const credit=document.createElement('small')
  credit.textContent=reading.credit
  root.append(credit)
 }

 constructor(card,t){
  this.card=card
  this.t=t
  this.zoom=1
  const root=card.shadowRoot,ui=card.ui
  this.main=root.querySelector('main')
  this.paper=ui.arabic.parentElement
  this.paper.parentElement.classList.add('ms-live')
  decorate(this.paper)
  this.paper.insertAdjacentHTML('afterend',`<style>${style}</style>
   <div class="ms-tools" data-i18n-skip>
    <div class="ms-zoom" hidden>
     <button type="button" data-less>A−</button><button type="button" data-more>A+</button>
     <button type="button" data-roman></button>
    </div>
    <button type="button" data-focus aria-pressed="false"></button>
    <button type="button" data-words aria-expanded="false" aria-controls="msStudy"></button>
   </div>
   <section class="ms-study" id="msStudy" data-i18n-skip hidden>
    <div class="ms-issue" hidden><span role="status"></span><button type="button" data-retry hidden></button></div>
    <div data-results hidden>
     <div class="ms-wordrow" lang="ar" dir="rtl" role="group"></div>
     <div class="ms-gloss">
      <div aria-live="polite" aria-atomic="true">
       <strong dir="ltr" lang="ar-Latn"></strong><div data-meaning dir="auto"></div>
       <small><bdi data-lang></bdi> · Quran.com</small>
      </div>${inkArt()}
     </div>
     <div class="ms-nav"><button type="button" data-prev></button><bdi dir="ltr"></bdi><button type="button" data-next></button></div>
    </div>
   </section>`)
  this.q=selector=>root.querySelector(selector)
  const q=this.q
  q('.ms-tools').prepend(ui.date)
  q('[data-focus]').textContent=t('Leesstand')
  q('[data-words]').textContent=t('Woord voor woord')
  q('[data-retry]').textContent=t('Opnieuw proberen')
  q('[data-prev]').setAttribute('aria-label',t('Vorig woord'))
  q('[data-next]').setAttribute('aria-label',t('Volgend woord'))
  q('[data-roman]').textContent=t('Fonetisch')
  q('[data-less]').setAttribute('aria-label',t('Kleinere tekst'))
  q('[data-more]').setAttribute('aria-label',t('Grotere tekst'))
  q('[data-focus]').onclick=()=>this.focusMode(!this.focus)
  q('[data-more]').onclick=()=>this.resize(1)
  q('[data-less]').onclick=()=>this.resize(-1)
  q('[data-roman]').onclick=()=>this.transliteration(!this.roman)
  q('[data-words]').onclick=()=>q('#msStudy').hidden?this.loadWords():this.closeWords()
  q('[data-retry]').onclick=()=>this.loadWords()
  q('[data-prev]').onclick=()=>this.select(this.index-1)
  q('[data-next]').onclick=()=>this.select(this.index+1)
  root.addEventListener('keydown',e=>{
   if(e.key!=='Escape')return
   if(!q('#msStudy').hidden){this.closeWords();q('[data-words]').focus({preventScroll:true})}
   else if(this.focus){this.focusMode(false);q('[data-focus]').focus({preventScroll:true})}
   else return
   e.stopPropagation()
  })
 }

 focusMode(enabled){
  this.focus=enabled
  this.main.classList.toggle('ms-focus',enabled)
  this.q('[data-focus]').setAttribute('aria-pressed',String(enabled))
  this.q('[data-focus]').textContent=this.t(enabled?'Sluiten':'Leesstand')
  this.q('.ms-zoom').hidden=!enabled
  this.resize(0)
  this.transliteration(this.card.phonetic)
 }

 resize(step){
  this.zoom=Math.max(0,Math.min(3,this.zoom+step))
  this.paper.style.setProperty('--zoom',this.focus?[1,1.15,1.3,1.45][this.zoom]:1)
  this.q('[data-less]').disabled=this.zoom===0
  this.q('[data-more]').disabled=this.zoom===3
 }

 transliteration(on){
  this.roman=on
  this.q('[data-roman]').setAttribute('aria-pressed',String(on))
  this.card.showRoman(...this.card.verseId().split(':').map(Number))
 }

 newVerse(){
  this.closeWords()
  this.words=null
  this.page=null
  this.q('[data-results]').hidden=true
  this.q('.ms-wordrow').replaceChildren()
 }

 closeWords(){
  this.request?.abort()
  this.request=null
  this.q('#msStudy').hidden=true
  this.q('[data-words]').setAttribute('aria-expanded','false')
 }

 async loadWords(){
  const {q,card,t}=this
  const key=card.verseId()
  q('#msStudy').hidden=false
  q('[data-words]').setAttribute('aria-expanded','true')
  if(this.words){this.select(this.index);return}
  q('[data-results]').hidden=true
  q('.ms-issue').hidden=false
  q('.ms-issue span').textContent=t('Woordbetekenissen laden…')
  q('[data-retry]').hidden=true
  const request=this.request=new AbortController()
  const timer=setTimeout(()=>request.abort(),10000)
  try{
   const language=Object.values(wordLanguages).includes(card.language)?card.language:'en'
   const url='https://api.quran.com/api/v4/verses/by_key/'+key+'?words=true&word_fields=text_uthmani&language='+language
   const response=await fetch(url,{signal:request.signal,credentials:'omit',referrerPolicy:'no-referrer'})
   if(!response.ok)throw Error('Quran.com')
   const {verse}=await response.json()
   if(request!==this.request||card.verseId()!==key)return
   this.words=matchWords(verse,key,card.ui.arabic.textContent)
   this.select(0)
  }catch{
   if(request!==this.request)return
   q('.ms-issue span').textContent=t('Woordbetekenissen zijn nu niet beschikbaar.')
   q('[data-retry]').hidden=false
  }finally{
   clearTimeout(timer)
   if(request===this.request)this.request=null
  }
 }

 select(index){
  const {words,q}=this
  if(!words?.[index])return
  const word=words[index],row=q('.ms-wordrow'),start=index-index%4
  const lang=wordLanguages[word.translation.language_name]
  q('.ms-issue').hidden=true
  q('[data-results]').hidden=false
  // Keep the entire canonical verse intact above the four-word study window.
  if(this.page!==start){
   this.page=start
   row.replaceChildren(...words.slice(start,start+4).map((w,j)=>{
    const button=document.createElement('button')
    button.type='button'
    button.textContent=w.text_uthmani
    button.onclick=()=>this.select(start+j)
    return button
   }))
  }
  this.index=index
  Array.from(row.children).forEach((el,i)=>el.setAttribute('aria-pressed',String(start+i===index)))
  q('.ms-gloss strong').textContent=word.transliteration?.text||''
  q('[data-meaning]').textContent=word.translation.text
  q('[data-meaning]').lang=lang
  q('[data-lang]').textContent=Intl.DisplayNames?new Intl.DisplayNames([this.card.language],{type:'language'}).of(lang):lang.toUpperCase()
  q('.ms-nav bdi').textContent=(index+1)+' / '+words.length
  q('[data-prev]').disabled=index===0
  q('[data-next]').disabled=index===words.length-1
 }
}
