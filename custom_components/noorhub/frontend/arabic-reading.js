/* Source readings take precedence. Arabic without vowel marks can only be
 * transcribed by spelling; never supply guessed vowels as a recitation. */
(() => {
 const consonants={ا:'ā',ب:'b',ت:'t',ث:'th',ج:'j',ح:'ḥ',خ:'kh',د:'d',ذ:'dh',ر:'r',ز:'z',س:'s',ش:'sh',ص:'ṣ',ض:'ḍ',ط:'ṭ',ظ:'ẓ',ع:'ʿ',غ:'gh',ف:'f',ق:'q',ك:'k',ل:'l',م:'m',ن:'n',ه:'h',و:'w',ي:'y',ى:'ā',ء:'ʾ',ؤ:'ʾ',ئ:'ʾ',أ:'ʾ',إ:'ʾ',آ:'ʾā',ٱ:'',ة:'h'};
 const vowels={'َ':'a','ِ':'i','ُ':'u','ً':'an','ٍ':'in','ٌ':'un','ٰ':'ā'};
 const places={
 'الحرم المدني':'al-Ḥaram al-Madanī','الحرم المكي':'al-Ḥaram al-Makkī','المسجد الأقصى':'al-Masjid al-Aqṣā','المدينة النبوية':'al-Madīnah an-Nabawiyyah','مكة المكرمة':'Makkah al-Mukarramah','القدس':'al-Quds','فلسطين':'Filasṭīn','السعودية':'as-Suʿūdiyyah','الرياض':'ar-Riyāḍ','الدفنة':'ad-Dafnah','جامع الإمام محمد بن عبدالوهاب':'Jāmiʿ al-Imām Muḥammad ibn ʿAbd al-Wahhāb','جامع الراجحي':'Jāmiʿ ar-Rājiḥī','جامع الملك فهد':'Jāmiʿ al-Malik Fahd','عمر بن الخطاب':'ʿUmar ibn al-Khaṭṭāb','مسجد الرفاعي':'Masjid ar-Rifāʿī','دبي':'Dubayy','أم القيوين':'Umm al-Qaywayn','عجمان':'ʿAjmān','مسقط':'Masqaṭ','عمان':'ʿUmān','نجران':'Najrān','قطر':'Qaṭar','مصر':'Miṣr','القاهرة':'al-Qāhirah','الكويت':'al-Kuwayt','الإمارات':'al-Imārāt','العراق':'al-ʿIrāq','المغرب':'al-Maghrib','الجزائر':'al-Jazāʾir','تونس':'Tūnis','لبنان':'Lubnān','الأردن':'al-Urdun','سوريا':'Sūriyā','تركيا':'Turkiyā','الهند':'al-Hind','باكستان':'Bākistān','أفغانستان':'Afghānistān','أندونيسيا':'Indūnīsiyā','ماليزيا':'Mālīziyā','بروناي':'Brūnāy','جزر المالديف':'Juzur al-Māldīf','جزر هاواي':'Juzur Hāwāy','جورجيا':'Jūrjiyā','دار السلام':'Dār as-Salām','كولومبيا':'Kūlūmbiyā','كينيا':'Kīniyā'};
 const letters={ا:'alif',ب:'bāʾ',ت:'tāʾ',ث:'thāʾ',ج:'jīm',ح:'ḥāʾ',خ:'khāʾ',د:'dāl',ذ:'dhāl',ر:'rāʾ',ز:'zāy',س:'sīn',ش:'shīn',ص:'ṣād',ض:'ḍād',ط:'ṭāʾ',ظ:'ẓāʾ',ع:'ʿayn',غ:'ghayn',ف:'fāʾ',ق:'qāf',ك:'kāf',ل:'lām',م:'mīm',ن:'nūn',ه:'hāʾ',و:'wāw',ي:'yāʾ'};
 const escapes={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
 const familiar={الله:'Allāh',لله:'lillāh',رسول:'rasūl',صلى:'ṣallā',عليه:'ʿalayhi',وسلم:'wa-sallam',رضي:'raḍiya',عنها:'ʿanhā',عنه:'ʿanhu',عنهم:'ʿanhum',عن:'ʿan',قال:'qāla',قالت:'qālat',ابن:'ibn',بن:'bin',بنت:'bint',النبي:'an-nabī',ﷺ:'ṣallā Allāhu ʿalayhi wa-sallam'};
 function wordReading(word){
  const key=word.replace(/\p{M}/gu,'');
  if(Object.hasOwn(familiar,key)&&!/[ً-ِ]$/.test(word))return {text:familiar[key],partial:false};
  const groups=Array.from(word.matchAll(/([\u0621-\u064A\u0671])([\p{M}]*)/gu));
  let text='',partial=false;
  for(let i=0;i<groups.length;i++){
   const [,base,marks]=groups[i], next=groups[i+1];
   const vowel=[...marks].find(m=>Object.hasOwn(vowels,m));
   if(i===0&&['ا','ٱ'].includes(base)&&next?.[1]==='ل'){
    const sun=groups[i+2];text+=sun?.[2].includes('ّ')?'a':'al';i++;continue;
   }
   let sound=consonants[base]??base;
   if(base==='ة'&&vowel)sound='t';
   if((base==='ا'||base==='ٱ')&&vowel)sound='';
   if(base==='ا'&&i===groups.length-1&&text.endsWith('an'))continue;
   text+=sound+(marks.includes('ّ')?sound:'');
   if(vowel){
    const long={ 'َ':['ا','ى'], 'ُ':['و'], 'ِ':['ي'] }[vowel];
    if(long?.includes(next?.[1])&&!next[2]){text+=({'َ':'ā','ُ':'ū','ِ':'ī'})[vowel];i++;}
    else text+=vowels[vowel];
   }else if(!marks.includes('ْ')&&i<groups.length-1&&!['ا','آ','ى'].includes(base))partial=true;
  }
  return {text,partial};
 }
 function read(arabic,supplied){
  if(supplied?.trim())return {text:supplied,spelling:false};
  if(!/[\u0621-\u064A]/u.test(arabic||''))return null;
  const words=arabic.trim().split(/\s+/u);
  if(words.every(w=>Object.hasOwn(letters,w)))return {text:words.map(w=>letters[w]).join(' · '),spelling:false};
  const parts=arabic.split('،').map(p=>p.trim());
  if(parts.every(p=>Object.hasOwn(places,p)))return {text:parts.map(p=>places[p]).join(', '),spelling:false};
  let spelling=false;
  const text=arabic.normalize('NFKC').replaceAll('ـ','').replace(/[\u0621-\u064A\u0671][\u0621-\u064A\u0671\p{M}]*/gu,word=>{
   const row=wordReading(word);spelling||=row.partial;return row.text;
  });
  return {text,spelling};
 }
 function html(enabled,arabic,supplied){
  const row=enabled&&read(arabic,supplied);
  if(!row)return '';
  const escape=s=>s.replace(/[&<>"']/g,c=>escapes[c]);
  const label='Letterweergave volgens de Arabische spelling';
  return '<div data-phonetic dir="ltr" lang="ar-Latn" style="overflow-wrap:anywhere;white-space:normal;line-height:1.6;text-align:start" data-i18n-skip>'+escape(row.text)+(row.spelling?' <small dir="auto" lang="'+(window.NoorHubI18n?.language||'nl')+'">('+escape(window.NoorHubI18n?.tr(label)||label)+')</small>':'')+'</div>';
 }
 function after(node,enabled,arabic,supplied){
  const previous=node.nextElementSibling;
  if(previous?.hasAttribute('data-phonetic'))previous.remove();
  const line=html(enabled,arabic,supplied);
  if(line)node.insertAdjacentHTML('afterend',line);
 }
 window.NoorHubReading={read,html,after};
})();