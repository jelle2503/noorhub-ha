import {readCatalog} from './read-catalog.js';
const editions = await readCatalog('./sierah-i18n.json');

// The server chooses which lessons a profile may see. Translations never supply
// extra lessons or replace the identifiers used by bookmarks and family points.
function sourceFor(source,label,edition){
  const citation={...source,label:label||source.label};
  const verse=source.label.match(/^Koran (\d+)(?::(\d+))?/);
  if(verse){
    const [,chapter,first='1']=verse;
    citation.localUrl=edition.quran
      ? 'https://quranenc.com/en/browse/'+edition.quran+'/'+chapter+'#'+first
      : source.url.replace('quran.com/','quran.com/ar/');
    citation.provider=edition.quran?'QuranEnc':'Quran.com';
    citation.languages='AR';
  }else{
    const number=source.label.match(/^Sahih (?:al-Bukhari|Muslim) (\d+[a-z]?)/)?.[1];
    const hadith=number&&edition.hadith[number];
    if(hadith){
      citation.localUrl=hadith;
      citation.provider=new URL(hadith).hostname;
    }
    citation.languages=/^https:\/\/(?:sunnah\.com|www\.hadithcollection\.app)\//.test(source.url)?'AR / EN':'EN';
  }
  return citation;
}

export const Sierah={
  edition(locale){return editions[locale]||editions.en;},
  search(value,locale){
    return value.trim().toLocaleLowerCase(locale).normalize('NFKD').replace(/[\p{M}ـ]/gu,'');
  },
  lessons(rows,locale){
    const edition=this.edition(locale);
    return rows.map(lesson=>{
      const text=edition.lessons?.[lesson.id];
      return {...lesson,...text,passages:lesson.passages.map(p=>{
        const translation=text?.passages[p.id];
        return {...p,...translation,sources:p.sources.map((s,i)=>sourceFor(s,translation?.labels[i],edition))};
      })};
    });
  }
};
