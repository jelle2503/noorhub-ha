// The edition id is stored per profile. Never accept URLs from profile data.
const EDITIONS = [
  {"id": "ibn-en", "lang": "en", "name": "Ibn Kathir (Abridged)", "resource": 169, "slug": "en-tafisr-ibn-kathir"},
  {"id": "maarif-en", "lang": "en", "name": "Ma’arif al-Qur’an", "resource": 168, "slug": "en-tafsir-maarif-ul-quran"},
  {"id": "tazkirul-en", "lang": "en", "name": "Tazkirul Quran", "resource": 817, "slug": "tazkirul-quran-en"},
  {"id": "ibn-ar", "lang": "ar", "name": "تفسير ابن كثير", "resource": 14, "slug": "ar-tafsir-ibn-kathir"},
  {"id": "ibn-ur", "lang": "ur", "name": "تفسیر ابن کثیر", "resource": 160, "slug": "tafseer-ibn-e-kaseer-urdu"},
  {"id": "mukhtasar-fr", "lang": "fr", "name": "Al-Mukhtaṣar", "slug": "french_mokhtasar", "version": "1.0.0"},
  {"id": "mukhtasar-es", "lang": "es", "name": "Al-Mukhtaṣar", "slug": "spanish_mokhtasar", "version": "1.0.0"},
  {"id": "mukhtasar-tr", "lang": "tr", "name": "Al-Mukhtaṣar", "slug": "turkish_mokhtasar", "version": "1.1.0"},
  {"id": "mukhtasar-id", "lang": "id", "name": "Al-Mukhtaṣar", "slug": "indonesian_mokhtasar", "version": "1.0.0"}
];

function primary(language) {
  const base=(language||'nl').split(/[-_]/)[0].toLowerCase();
  return EDITIONS.find(e=>e.lang===base)||EDITIONS[0];
}

export function tafsirOptions(language,automatic) {
  const labels=new Intl.DisplayNames([language],{type:'language'});
  const label=e=>e.name+' · '+labels.of(e.lang);
  return [{id:'auto',name:automatic+' — '+label(primary(language))},
    ...EDITIONS.map(e=>({id:e.id,name:label(e)}))];
}

export function tafsirSource(language,choice,chapter,verse) {
  const edition=EDITIONS.find(e=>e.id===choice)||primary(language);
  const key=chapter+':'+verse;
  const source=edition.resource?{
    site:'Quran.com · Quran Foundation',
    href:'https://quran.com/'+key+'/tafsirs/'+edition.slug,
    api:'https://api.quran.com/api/v4/tafsirs/'+edition.resource+'/by_ayah/'+key
  }:{
    site:'QuranEnc.com · Tafsir Center for Quranic Studies · v'+edition.version,
    href:'https://quranenc.com/en/browse/'+edition.slug+'/'+chapter+'#'+verse,
    api:'https://quranenc.com/api/v1/translation/aya/'+edition.slug+'/'+chapter+'/'+verse
  };
  return {...edition,...source,key};
}

// Rebuild only text and basic typography. The response cannot add links,
// images, styles, handlers or executable markup to the dashboard.
function tafsirText(text) {
  const source=document.createElement('template');
  source.innerHTML=text;
  const result=document.createDocumentFragment();
  function append(parent,node){
    if(node.nodeType===Node.TEXT_NODE){parent.append(node.data);return;}
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    const tag=node.localName;
    if(['script','style','iframe','object','svg','math','template','noscript'].includes(tag))return;
    if(['p','h2','h3','h4','br','strong','b','em','i','sup','blockquote','ul','ol','li','div','span'].includes(tag)){
      const child=document.createElement(/^h[234]$/.test(tag)?'h4':tag);
      if(node.lang==='ar'){child.lang='ar';child.dir='rtl';}
      if(tag==='p'||tag==='div'||tag==='blockquote')child.dir='auto';
      parent.append(child);
      parent=child;
    }
    for(const nested of node.childNodes)append(parent,nested);
  }
  for(const node of source.content.childNodes)append(result,node);
  if(!result.textContent.trim())throw Error('Empty tafsir');
  return result;
}

export async function fetchTafsir(source,signal) {
  const response=await fetch(source.api,{
    credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',
    signal:AbortSignal.any([signal,AbortSignal.timeout(15000)])
  });
  if(!response.ok)throw Error('Tafsir HTTP '+response.status);
  const {tafsir,result}=await response.json();
  if(source.resource){
    if(tafsir?.resource_id!==source.resource||tafsir.slug!==source.slug||
       !tafsir.verses||!Object.hasOwn(tafsir.verses,source.key)||typeof tafsir.text!=='string')
      throw Error('Unexpected tafsir or verse');
    const keys=Object.keys(tafsir.verses).filter(k=>/^\d{1,3}:\d{1,3}$/.test(k))
      .sort((a,b)=>a.split(':')[0]-b.split(':')[0]||a.split(':')[1]-b.split(':')[1]);
    return {passage:keys.length>1?keys[0]+' – '+keys.at(-1):source.key,body:tafsirText(tafsir.text)};
  }
  if(!result||result.sura+':'+result.aya!==source.key||typeof result.translation!=='string'||!result.translation.trim())
    throw Error('Unexpected tafsir or verse');
  const body=document.createDocumentFragment();
  for(const value of [result.translation,result.footnotes]){
    if(typeof value==='string'&&value.trim()){
      const p=document.createElement('p');
      p.textContent=value;
      body.append(p);
    }
  }
  return {passage:source.key,body};
}
