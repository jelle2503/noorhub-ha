import {readCatalog} from './read-catalog.js';
const monthTable = await readCatalog('./ummalqura.json');
// Civil dates are ISO date keys. UTC is used for date arithmetic, never for deciding the local day.
const DAY = 86400000;
const MIN_DATE = '1900-01-01', MAX_DATE = '2099-12-31';
export const methods = ['islamic-umalqura', 'islamic-civil'];
const stores = new Map();
const at = key => Date.parse(key + 'T00:00:00Z');
const keyOf = value => new Date(value).toISOString().slice(0, 10);
export const shift = (key, days) => keyOf(at(key) + days * DAY);
export const validDay = key => typeof key === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(key) &&
  Number.isFinite(at(key)) && keyOf(at(key)) === key;
const parts = (date, options) => Object.fromEntries(new Intl.DateTimeFormat('en-CA', options)
  .formatToParts(date).map(({ type, value }) => [type, value]));
export function localKey(date, timeZone) {
  const { year, month, day } = parts(new Date(date), { timeZone, year:'numeric', month:'2-digit', day:'2-digit' });
  return [year, month, day].join('-');
}
const calculators = Object.fromEntries(methods.map(calendar => {
  const formatter = new Intl.DateTimeFormat('en-u-nu-latn', {
    calendar, timeZone:'UTC', year:'numeric', month:'numeric', day:'numeric'
  });
  return [calendar, formatter.resolvedOptions().calendar === calendar ? formatter : null];
}));
export function hijri(key, method, offset = 0) {
  if(method==='islamic-umalqura'){
    const ordinal=at(key)/DAY-offset,starts=monthTable.starts;
    if(!Number.isFinite(ordinal)||ordinal<starts[0]||ordinal>=starts.at(-1))return null;
    let low=0,high=starts.length-1;
    while(high-low>1){const mid=Math.floor((low+high)/2);if(starts[mid]<=ordinal)low=mid;else high=mid;}
    const months=monthTable.month-1+low;
    return {year:monthTable.year+Math.floor(months/12),month:months%12+1,day:ordinal-starts[low]+1};
  }
  const formatter = calculators[method];
  if (!formatter) return null;
  const result = {};
  for (const { type, value } of formatter.formatToParts(at(key) - offset * DAY)) {
    if (['year','month','day'].includes(type)) result[type] = Number(value);
  }
  return result;
}
export function calendarSettings(scope) {
  try { return JSON.parse(localStorage.getItem(scope)) || {}; }
  catch { return {}; }
}
export function saveCalendarSettings(scope, settings) {
  localStorage.setItem(scope, JSON.stringify(settings));
}
export function calendarScope(panel) {
  const member = panel.data?.household?.active || 'self';
  return 'noorhub-calendar-v1:' + (panel.demo ? 'demo' : (panel._hass?.user?.id || 'local')) +
    (member === 'self' ? '' : ':' + member);
}
export function getCalendarSettings(panel) {
  const scope = calendarScope(panel);
  if (!stores.has(scope)) stores.set(scope, calendarSettings(scope));
  return stores.get(scope);
}
export function updateCalendarSettings(panel, changes) {
  const scope = calendarScope(panel);
  const updated = { ...getCalendarSettings(panel), ...changes };
  saveCalendarSettings(scope, updated);
  stores.set(scope, updated);
}
export function localAnchor(reference, date, source, region, method, selectedMonth) {
  if (!validDay(reference) || !validDay(date) || !methods.includes(method) ||
      typeof source !== 'string' || typeof region !== 'string' ||
      !source.trim() || !region.trim() || source.length > 120 || region.length > 80) return null;
  const hijriReference = hijri(reference, method);
  if (!hijriReference) return null;
  let start = shift(reference, 1 - hijriReference.day);
  if (selectedMonth) {
    const projectedStart = shift(reference,1-selectedMonth.day);
    start = [-2,-1,0,1,2].map(days => shift(projectedStart,days)).find(key => {
      const h = hijri(key,method);
      return h?.day === 1 && h.month === selectedMonth.month && h.year === selectedMonth.year;
    });
    if (!start) return null;
  }
  const offset = (at(date) - at(start)) / DAY;
  if (Math.abs(offset) > 2) return null;
  return { date, offset, source:source.trim(), region:region.trim(), method };
}
export function calendarContext(panel) {
  const settings = getCalendarSettings(panel);
  const method='islamic-umalqura',anchor=null;
  const zone=panel.data.timezone||'Europe/Amsterdam';
  const now=panel.now(),today=localKey(now,zone);
  const age = now.getTime() - Date.parse(panel.data.updated);
  const fresh = panel.data.fresh && (panel.demo || (age >= 0 && age < 35 * 60000));
  const event = (name, key) => fresh && panel.data.events.find(e => e.name === name &&
    Number.isFinite(Date.parse(e.start)) && localKey(e.start, zone) === key);
  const maghrib = event('maghrib', today)?.start;
  const afterMaghrib = !!maghrib && now >= new Date(maghrib);
  const fajr = event('fajr', today)?.start;
  const beforeFajr = !!fajr && now < new Date(fajr) && !!event('maghrib', shift(today,-1));
  return {
    settings, method, zone, anchor, today, fresh,
    localSource:'ummalqura',
    date:key=>hijri(key,method),
    maghrib: key => event('maghrib', key)?.start,
    afterMaghrib, nightDate: afterMaghrib ? shift(today,1) : beforeFajr ? today : null
  };
}
export function monthGrid(selected, mode, context) {
  const h = context.date(selected);
  const start = mode === 'hijri' && h ? shift(selected, 1 - h.day) : selected.slice(0,8) + '01';
  const end = mode === 'hijri' && h
    ? shift(start, context.date(shift(start,29))?.day === 30 ? 30 : 29)
    : keyOf(new Date(Date.UTC(+start.slice(0,4), +start.slice(5,7), 1)));
  const days = Array.from({length:(at(end) - at(start))/DAY}, (_, i) => shift(start, i));
  return { start, end, days, leading:(new Date(at(start)).getUTCDay()+6)%7 };
}

// Use the installation's calendar day, including the last fasting day.
// A date seven days ahead in Ramadan marks the start of the preparation week.
export function ramadanWindow(context) {
  const {today, date} = context;
  const current = date(today);
  if (!current) return null;
  if (current.month === 9) return {start: shift(today, 1-current.day), day: current.day};
  const ahead = date(shift(today, 7));
  if (ahead?.month !== 9 || ahead.day > 7) return null;
  return {start: shift(today, 8-ahead.day), day: 0};
}

// Use the same observed month and local offset as the calendar grid.
export function ramadanMonth(context, previous=false) {
  const today=context.date(context.today);
  if (!today) return null;
  let probe=context.today;
  const direction=previous ? -1 : 1;
  for (let count=0; count<=12; count++) {
    const current=context.date(probe);
    if (!current) return null;
    const grid=monthGrid(probe,'hijri',context);
    if (current.month===9) return {year:current.year,days:grid.days};
    probe=direction<0 ? shift(grid.start,-1) : grid.end;
  }
  return null;
}

export const SOURCES = {
  sacred: ['Koran 9:36', 'https://quran.com/9/36'],
  sacredNames: ['Sahih al-Bukhari 4662', 'https://sunnah.com/bukhari:4662'],
  dua: ['Koran 2:186', 'https://quran.com/2/186'],
  shahada: ['Koran 49:13', 'https://quran.com/49/13'],
  charity: ['Koran 2:261', 'https://quran.com/2/261'],
  gratitude: ['Koran 14:7', 'https://quran.com/14/7'],
  knowledge: ['Koran 20:114', 'https://quran.com/20/114'],
  reconciliation: ['Koran 49:10', 'https://quran.com/49/10'],
  fasting: ['Koran 2:185', 'https://quran.com/2/185'],
  hajj: ['Koran 22:27', 'https://quran.com/22/27'],
  qadr: ['Koran 97', 'https://quran.com/97'],
  isra: ['Koran 17:1', 'https://quran.com/17/1'],
  crescent: ['Sahih al-Bukhari 1909', 'https://sunnah.com/bukhari:1909'],
  night: ['Sahih al-Bukhari 1954', 'https://sunnah.com/bukhari:1954'],
  monday: ['Jami‘ at-Tirmidhi 747', 'https://sunnah.com/tirmidhi:747'],
  fridayFast: ['Sahih al-Bukhari 1985', 'https://sunnah.com/bukhari:1985'],
  usualFast: ['Sahih Muslim 1144b', 'https://sunnah.com/muslim:1144b'],
  white: ['Sunan Abi Dawud 2449', 'https://sunnah.com/abudawud:2449'],
  ashura: ['Sahih Muslim 1162b', 'https://sunnah.com/muslim:1162b'],
  ninth: ['Sahih Muslim 1134a', 'https://sunnah.com/muslim:1134a'],
  pilgrim: ['Sahih al-Bukhari 1988', 'https://sunnah.com/bukhari:1988'],
  shawwal: ['Sahih Muslim 1164a', 'https://sunnah.com/muslim:1164a'],
  shaban: ['Sahih Muslim 1156f', 'https://sunnah.com/muslim:1156f'],
  firstTen: ['Sahih al-Bukhari 969', 'https://sunnah.com/bukhari:969'],
  lastTen: ['Sahih al-Bukhari 2017', 'https://sunnah.com/bukhari:2017'],
  eid: ['Sahih al-Bukhari 1990', 'https://sunnah.com/bukhari:1990'],
  tashriq: ['Sahih Muslim 1141a', 'https://sunnah.com/muslim:1141a'],
  rajab: ['al-Shafi‘i, al-Umm · al-Iftaa’, 1903', 'https://www.aliftaa.jo/research-fatwas/1903'],
  badr: ['Ibn Hisham, al-Sira al-Nabawiyya §49.23', 'https://hadithunlocked.com/ibnhisham/49/23'],
  badrDates: ['Islam Museum · Badr', 'https://islam.museum/en/time-browser/s/place/badr/'],
  karbala: ['Al-Tabari, History XIX · The Caliphate of Yazid', 'https://books.google.com/books?id=zubkdYvBJpIC'],
  karbalaDate: ['Encyclopaedia Iranica · ʿĀšūrāʾ', 'https://www.iranicaonline.org/articles/asura/'],
  umm: ['King Fahd Complex · Madinah 1448 AH', 'https://qurancomplex.gov.sa/files/prayer-calendar-1448-madinah.pdf#page=7'],
  civil: ['Unicode CLDR · Islamic calendars', 'https://unicode.org/reports/tr35/tr35-dates.html#Calendar_Data'],
  israDating: ['Ibn Hajar, Fath al-Bari · dating', 'https://islamqa.org/hanafi/hadithanswers/122577/'],
};

// Original Dutch and English summaries; the links give the source texts and their attributions.
const theme = (nl, en, description, english, grade, ...sources) =>
  ({ title:[nl,en], text:[description,english], grade, sources });
const sacred = ['quran','sacred','sacredNames'];
export const THEMES = [
  null,
  theme('Een heilige maand', 'A sacred month', 'Neem tijd voor zelfonderzoek en herstel onrecht.', 'Take time to reflect and make amends.', ...sacred),
  theme('Goed omgaan met elkaar', 'Caring for one another', 'Denk na over hoe je mensen uit andere gemeenschappen leert kennen.', 'Reflect on how you get to know people from other communities.', 'quran','shahada'),
  theme('Vrede stichten', 'Making peace', 'Zet een stap richting verzoening als dat mogelijk is.', 'Take a step towards reconciliation where possible.', 'quran','reconciliation'),
  theme('Kennis zoeken', 'Seeking knowledge', 'Vraag om kennis en reserveer tijd om iets nieuws te leren.', 'Ask for knowledge and set aside time to learn.', 'quran','knowledge'),
  theme('Dankbaarheid oefenen', 'Practising gratitude', 'Sta stil bij iets waarvoor je dankbaar bent.', 'Reflect on something you are grateful for.', 'quran','gratitude'),
  theme('Vrijgevigheid', 'Generosity', 'Kies een manier om iemand te helpen met wat je hebt.', 'Find a way to help someone with what you have.', 'quran','charity'),
  theme('Rajab, een heilige maand', 'Rajab, a sacred month', 'Rajab is een van de vier heilige maanden. Neem tijd voor bezinning en dua.', 'Rajab is one of the four sacred months. Make time for reflection and dua.', ...sacred,'dua'),
  theme('Voorbereiden op Ramadan', 'Preparing for Ramadan', '‘A’isha beschreef dat de Profeet veel vrijwillig vastte in Sha’ban.', 'Aisha described the Prophet fasting frequently in Sha’ban.', 'sahih','shaban'),
  theme('Vasten en de Koran', 'Fasting and the Quran', 'Ramadan is de maand van het vasten en de openbaring van de Koran.', 'Ramadan is the month of fasting and the revelation of the Quran.', 'quran','fasting'),
  theme('Zes vastendagen in Shawwal', 'Six fasts in Shawwal', 'Overweeg zes vrijwillige vastendagen na Eid al-Fitr.', 'Consider six voluntary fasts after Eid al-Fitr.', 'sahih','shawwal'),
  theme('Een heilige maand', 'A sacred month', 'Neem tijd om je gedrag en omgang met anderen te herzien.', 'Take time to reflect on your actions and how you treat others.', ...sacred),
  theme('Hadj en goede daden', 'Hajj and good deeds', 'Dhul Hijjah is de hadjmaand. De eerste tien dagen nodigen uit tot goede daden.', 'Dhul Hijjah is the month of Hajj. The first ten days are a time for good deeds.', 'sahih','firstTen','hajj'),
];

const item = (id, when, content, options = {}) => ({ id, when, ...content, ...options });
const on = (month, day) => (h) => h.month === month && h.day === day;
const fastingItem = { fasting:true, reminder:true };
export const ENTRIES = [
  item('fitr', on(10,1), theme('Eid al-Fitr', 'Eid al-Fitr', 'Het feest na Ramadan. Op deze dag wordt niet gevast.', 'The festival after Ramadan. Fasting is prohibited on this day.', 'sahih','eid'), { reminder:true }),
  item('adha', on(12,10), theme('Eid al-Adha', 'Eid al-Adha', 'Het offerfeest. Op deze dag wordt niet gevast.', 'The festival of sacrifice. Fasting is prohibited on this day.', 'sahih','eid'), { reminder:true }),
  item('tashriq', h => h.month === 12 && h.day >= 11 && h.day <= 13, theme('Dagen van Tashriq', 'Days of Tashriq', 'Dagen van eten, drinken en Allah gedenken. De kalender geeft hier geen algemene vastenaanbeveling.', 'Days of eating, drinking and remembering Allah. The calendar offers no general fasting recommendation here.', 'sahih','tashriq')),
  item('arafah', on(12,9), theme('Dag van ‘Arafah', 'Day of Arafah', 'Vrijwillig vasten voor wie niet op hadj is. Volg je moskee voor de lokaal aangehouden datum.', 'Voluntary fasting for people who are not on Hajj. Follow your mosque for the date observed locally.', 'sahih','ashura','pilgrim'), fastingItem),
  item('ashura', on(1,10), theme('‘Ashura', 'Ashura', 'Vrijwillig vasten op de tiende van Muharram. Sahih Muslim vermeldt ook de intentie om de negende te vasten.', 'Voluntary fasting on the tenth of Muharram. Sahih Muslim also reports the intention to fast the ninth.', 'sahih','ashura','ninth'), fastingItem),
  item('white', h => [13,14,15].includes(h.day), theme('Witte dagen', 'White days', 'Vrijwillig vasten op de 13e, 14e en 15e van de Hijri-maand.', 'Voluntary fasting on the 13th, 14th and 15th of the Hijri month.', 'sahih','white'), fastingItem),
  item('weekly', (_, weekday) => [1,4].includes(weekday), theme('Vasten op maandag en donderdag', 'Monday and Thursday fasting', 'Een terugkerende gelegenheid om vrijwillig te vasten.', 'A recurring opportunity for voluntary fasting.', 'hasan','monday'), fastingItem),
  item('badr', on(9,17), theme('Slag bij Badr', 'Battle of Badr', 'Ibn Hisham noemt 17 Ramadan 2 AH. Andere dateringen noemen 19 of 21 Ramadan.', 'Ibn Hisham gives 17 Ramadan 2 AH. Other accounts date it to 19 or 21 Ramadan.', 'historical','badr','badrDates'), { certainty:'disputed' }),
  item('karbala', on(1,10), theme('Karbala', 'Karbala', 'Al-Husayn ibn ‘Ali werd bij Karbala gedood. De gangbare historische datering is 10 Muharram 61 AH.', 'Al-Husayn ibn Ali was killed at Karbala. The widely recorded historical date is 10 Muharram 61 AH.', 'historical','karbala','karbalaDate'), { certainty:'recorded' }),
  item('isra', on(7,27), theme('Al-Isra’', 'Al-Isra', 'Koran 17:1 noemt de nachtreis. De gangbare koppeling aan 27 Rajab is betwist; het vers geeft geen kalenderdatum.', 'Quran 17:1 mentions the Night Journey. The traditional association with 27 Rajab is disputed; the verse gives no calendar date.', 'disputed','isra','israDating'), { certainty:'disputed', night:true }),
  item('rajab', on(7,1), theme('De eerste nacht van Rajab', 'The first night of Rajab', 'Al-Shafi‘i vermeldt in al-Umm een overgeleverde uitspraak over vijf nachten. De versies die de uitspraak aan de Profeet toeschrijven hebben een zwakke overleveringsketen. Voor deze nacht is geen authentieke profetische garantie dat alle dua’s worden verhoord. Dua is elke dag en nacht mogelijk.', 'Al-Shafi‘i records a transmitted saying about five nights in al-Umm. Versions attributing it to the Prophet have a weak chain of transmission. No authentic prophetic guarantee says that all duas are granted on this night. You can make dua any day or night.', 'scholar','rajab','dua'), { night:true, attribution:'weak' }),
  item('qadr', h => h.month === 9 && [21,23,25,27,29].includes(h.day), theme('Zoek Laylat al-Qadr', 'Seek Laylat al-Qadr', 'Zoek deze nacht tijdens de oneven nachten van de laatste tien van Ramadan. De exacte nacht staat hier niet vast.', 'Seek this night during the odd nights of the last ten of Ramadan. The exact night is not established by this calendar.', 'sahih','lastTen','qadr'), { night:true, reminder:true }),
];

export function fastBlocked(h) {
  return !h || h.month === 9 || (h.month === 10 && h.day === 1) ||
    (h.month === 12 && h.day >= 10 && h.day <= 13);
}
// A recommendation is distinct from a calendar fact or a person's own routine.
// Do not single out Friday. Check neighbouring civil dates in the installation zone.
export function canSuggestFast(key, context, personal, series = []) {
  if (!validDay(key) || fastBlocked(context.date(key))) return false;
  if (new Date(at(key)).getUTCDay() !== 5) return true;
  return [-1,1].some(offset => {
    const adjacent = shift(key,offset);
    return (series.includes(adjacent) || personal?.planned_fasts?.includes(adjacent) || personal?.fasting?.[adjacent]) &&
      !fastBlocked(context.date(adjacent));
  });
}
export function dayEntries(key, context, night = false) {
  const h = context.date(key);
  if (!h) return [];
  const weekday = new Date(at(key)).getUTCDay();
  return ENTRIES.filter(e => !!e.night === night && e.when(h, weekday) && (!e.fasting || !fastBlocked(h)));
}
export function calendarReminders(context, personal) {
  const today = dayEntries(context.today, context);
  const tonight = context.nightDate ? dayEntries(context.nightDate,context,true) : [];
  const known = Array.isArray(context.settings.reminders) ? context.settings.reminders : [];
  return [...today,...tonight].filter(e => e.reminder && known.includes(e.id) &&
    (!e.fasting || canSuggestFast(context.today,context,personal)));
}

const GRADES = {
  quran:['Koran','Quran'], sahih:['Sahih','Sahih'], hasan:['Hasan','Hasan'],
  scholar:['Overlevering van een geleerde','Scholarly transmission'],
  weak:['Profetische toeschrijving: zwak','Prophetic attribution: weak'],
  historical:['Historisch','Historical'], disputed:['Betwist','Disputed']
};
const CERTAINTY = {
  disputed:['Historische datum betwist','Historical date disputed'],
  recorded:['Gangbare historische datering','Widely recorded historical date']
};
const METHOD_NAMES = { 'islamic-umalqura':'Umm al-Qura', 'islamic-civil':'Tabular (civil)' };
const LANGUAGE_IDS = ['nl','en','ar','fr','de','tr','es','id','ur'];
const UI = {
  city:['Maan boven de stad','Moon over the city','القمر فوق المدينة','Lune sur la ville','Mond über der Stadt','Şehrin üzerinde ay','Luna sobre la ciudad','Bulan di atas kota','شہر کے اوپر چاند'],
  wheel:['Maanwiel','Moon wheel','عجلة القمر','Roue lunaire','Mondrad','Ay çarkı','Rueda lunar','Roda bulan','قمری پہیہ'],
  calendar:['Islamitische kalender','Islamic calendar','التقويم الهجري','Calendrier islamique','Islamischer Kalender','Hicri takvim','Calendario islámico','Kalender Hijriah','اسلامی تقویم'],
  month:['Deze maand','This month','هذا الشهر','Ce mois-ci','Diesen Monat','Bu ay','Este mes','Bulan ini','اس ماہ'],
  plan:['Plan vastendag met herinnering','Plan fast with reminder','جدولة الصيام مع تذكير','Planifier le jeûne avec rappel','Fastentag mit Erinnerung planen','Hatırlatmalı oruç planla','Planificar ayuno con aviso','Jadwalkan puasa dan pengingat','یاد دہانی کے ساتھ روزہ طے کریں'],
  planned:['Vastendag gepland','Fast scheduled','تمت جدولة الصيام','Jeûne planifié','Fastentag geplant','Oruç planlandı','Ayuno programado','Puasa dijadwalkan','روزہ طے ہے'],
  cancelFast:['Dag en herinnering verwijderen','Remove day and reminder','إزالة اليوم والتذكير','Retirer le jour et le rappel','Tag und Erinnerung entfernen','Günü ve hatırlatmayı kaldır','Quitar día y aviso','Hapus hari dan pengingat','دن اور یاد دہانی ہٹائیں'],
  remindFast:['Herinnering toevoegen','Add reminder','إضافة تذكير','Ajouter un rappel','Erinnerung hinzufügen','Hatırlatma ekle','Añadir aviso','Tambahkan pengingat','یاد دہانی شامل کریں'],
  removeReminder:['Herinnering uitzetten','Turn off reminder','إيقاف التذكير','Désactiver le rappel','Erinnerung ausschalten','Hatırlatmayı kapat','Desactivar aviso','Matikan pengingat','یاد دہانی بند کریں'],
  enablePlanner:['Zet Sunnah Fasting Planner aan om te plannen.','Enable Sunnah Fasting Planner to schedule a fast.','فعّل مخطط صيام السنة للجدولة.','Activez Sunnah Fasting Planner pour planifier.','Zum Planen Sunnah Fasting Planner aktivieren.','Planlamak için Sunnah Fasting Planner’ı açın.','Activa Sunnah Fasting Planner para programar.','Aktifkan Sunnah Fasting Planner untuk menjadwalkan.','منصوبہ بندی کے لیے Sunnah Fasting Planner فعال کریں۔'],
  dates:['Komende feestdagen en bijzondere datums','Upcoming holidays and dates','الأعياد والمناسبات القادمة','Fêtes et dates à venir','Kommende Feiertage und wichtige Termine','Yaklaşan bayramlar ve önemli günler','Festividades y fechas próximas','Hari raya dan tanggal mendatang','آنے والی عیدیں اور اہم تاریخیں'],
  dayUnit:['dag','day','يوم','jour','Tag','gün','día','hari','دن'],
  daysUnit:['dagen','days','أيام','jours','Tage','gün','días','hari','دن'],
  israDate:['Isra en Mi’raj','Isra and Mi’raj','الإسراء والمعراج','Isra et Mi’raj','Isrā und Miʿrādsch','Miraç Kandili','Isra y Mi’raj','Isra Mikraj','اسراء و معراج'],
  shabanDate:['Midden van Sha‘ban','Mid-Sha‘ban','منتصف شعبان','Mi-Chaabane','Mitte des Schaʿbān','Şaban ayının ortası','Mediados de Sha‘ban','Nisfu Syakban','نصف شعبان'],
  ramadanDate:['Begin Ramadan','Start of Ramadan','بداية رمضان','Début du Ramadan','Beginn des Ramadan','Ramazan başlangıcı','Inicio de Ramadán','Awal Ramadan','آغاز رمضان'],
  qadrDate:['Laylat al-Qadr · 27e nacht¹','Laylat al-Qadr · 27th night¹','ليلة القدر · ليلة ٢٧¹','Laylat al-Qadr · 27ᵉ nuit¹','Lailat al-Qadr · 27. Nacht¹','Kadir Gecesi · 27. gece¹','Laylat al-Qadr · noche 27¹','Lailatulqadar · malam ke-27¹','لیلۃ القدر · ۲۷ویں رات¹'],
  fitrDate:['Eid al-Fitr','Eid al-Fitr','عيد الفطر','Aïd al-Fitr','Eid al-Fitr','Ramazan Bayramı','Eid al-Fitr','Idulfitri','عید الفطر'],
  arafahDate:['Dag van Arafah','Day of Arafah','يوم عرفة','Jour de Arafat','Tag von Arafat','Arefe günü','Día de Arafah','Hari Arafah','یوم عرفہ'],
  adhaDate:['Eid al-Adha','Eid al-Adha','عيد الأضحى','Aïd al-Adha','Eid al-Adha','Kurban Bayramı','Eid al-Adha','Iduladha','عید الاضحیٰ'],
  newYearDate:['Islamitisch nieuwjaar','Islamic New Year','رأس السنة الهجرية','Nouvel An hégirien','Islamisches Neujahr','Hicri yılbaşı','Año Nuevo islámico','Tahun baru Hijriah','اسلامی نیا سال'],
  ashuraDate:['Ashura','Ashura','عاشوراء','Achoura','Aschura','Aşure günü','Ashura','Asyura','عاشورہ'],
  mawlidDate:['Mawlid','Mawlid','المولد النبوي','Mawlid','Maulid','Mevlid Kandili','Mawlid','Maulid Nabi','میلاد النبی'],
  dateNote:['Aftellen tot de kalenderdatum. Lokale datums kunnen afwijken. ¹ De 27e nacht is een mogelijke nacht voor Laylat al-Qadr.','Countdown to the calendar date. Local dates may vary. ¹ The 27th night is one possible night for Laylat al-Qadr.','العد التنازلي للتاريخ الميلادي. قد تختلف التواريخ محليًا. ¹ ليلة ٢٧ من الليالي المحتملة لليلة القدر.','Compte à rebours avant la date civile. Les dates locales peuvent varier. ¹ La 27ᵉ nuit est une possibilité pour Laylat al-Qadr.','Der Countdown läuft bis zum Kalendertag. Lokale Daten können abweichen. ¹ Die 27. Nacht ist ein möglicher Termin für Lailat al-Qadr.','Takvim tarihine kalan süre. Yerel tarihler değişebilir. ¹ Kadir Gecesi 27. gece olabilir.','Cuenta atrás hasta la fecha del calendario. Las fechas locales pueden variar. ¹ La noche 27 es una posible fecha de Laylat al-Qadr.','Hitung mundur ke tanggal kalender. Tanggal setempat bisa berbeda. ¹ Malam ke-27 adalah salah satu kemungkinan Lailatulqadar.','تقویمی تاریخ تک الٹی گنتی۔ مقامی تاریخیں مختلف ہو سکتی ہیں۔ ¹ شب قدر ۲۷ویں رات بھی ہو سکتی ہے۔'],
  today:['Vandaag','Today','اليوم','Aujourd’hui','Heute','Bugün','Hoy','Hari ini','آج'],
  previous:['Vorige maand','Previous month','الشهر السابق','Mois précédent','Vorheriger Monat','Önceki ay','Mes anterior','Bulan sebelumnya','پچھلا مہینہ'],
  next:['Volgende maand','Next month','الشهر التالي','Mois suivant','Nächster Monat','Sonraki ay','Mes siguiente','Bulan berikutnya','اگلا مہینہ'],
  gregorian:['Gregoriaans','Gregorian','ميلادي','Grégorien','Gregorianisch','Miladi','Gregoriano','Masehi','عیسوی'],
  date:['Ga naar datum','Go to date','انتقل إلى التاريخ','Aller à la date','Datum auswählen','Tarihe git','Ir a fecha','Buka tanggal','تاریخ پر جائیں'],
  settings:['Kalenderinstellingen','Calendar settings','إعدادات التقويم','Réglages du calendrier','Kalendereinstellungen','Takvim ayarları','Ajustes del calendario','Pengaturan kalender','کیلنڈر کی ترتیبات'],
  method:['Rekenmethode','Calculation method','طريقة الحساب','Méthode de calcul','Berechnungsmethode','Hesaplama yöntemi','Método de cálculo','Metode perhitungan','حساب کا طریقہ'],
  detail:['Dagdetail','Day details','تفاصيل اليوم','Détails du jour','Tagesdetails','Gün ayrıntıları','Detalles del día','Detail hari','دن کی تفصیل'],
  whiteOptions:['Witte Dagen plannen','Plan the White Days','تخطيط الأيام البيض','Planifier les jours blancs','Weiße Tage planen','Eyyâm-ı bîdi planla','Planificar los días blancos','Jadwalkan Ayyamul Bidh','ایام بیض کی منصوبہ بندی'],
  whiteThree:['Alle 3 dagen plannen','Plan all 3 days','تخطيط الأيام الثلاثة','Planifier les 3 jours','Alle 3 Tage planen','3 günü de planla','Planificar los 3 días','Jadwalkan ketiga hari','تینوں دن شامل کریں'],
  whiteTwo:['Beide dagen plannen','Plan both days','تخطيط اليومين','Planifier les deux jours','Beide Tage planen','İki günü de planla','Planificar los dos días','Jadwalkan kedua hari','دونوں دن شامل کریں'],
  onlyDay:['Alleen deze dag','Just this day','هذا اليوم فقط','Ce jour seulement','Nur diesen Tag','Yalnız bu gün','Solo este día','Hari ini saja','صرف یہ دن'],
  withReminder:['Met herinnering in de kalender','With a calendar reminder','مع تذكير في التقويم','Avec rappel dans le calendrier','Mit Kalendererinnerung','Takvim hatırlatmasıyla','Con recordatorio en el calendario','Dengan pengingat kalender','کیلنڈر میں یاد دہانی کے ساتھ'],
  fridayFast:[
    'Kies voor vrijwillig vasten niet alleen de vrijdag. Vast ook op donderdag of zaterdag, tenzij de vrijdag samenvalt met je gebruikelijke vastenpatroon.',
    'Do not single out Friday for voluntary fasting. Fast on Thursday or Saturday as well, unless Friday coincides with your usual fasting routine.',
    'لا تخصّ يوم الجمعة بصيام التطوّع. صُم معه الخميس أو السبت، إلا إذا وافق صيامًا تعتاده.',
    'Ne réserve pas le jeûne volontaire au seul vendredi. Jeûne aussi le jeudi ou le samedi, sauf si le vendredi coïncide avec ton jeûne habituel.',
    'Wähle für freiwilliges Fasten nicht den Freitag allein. Faste auch am Donnerstag oder Samstag, es sei denn, der Freitag fällt auf einen deiner üblichen Fastentage.',
    'Nafile oruç için yalnızca cumayı seçme. Cuma günü düzenli olarak tuttuğun oruca denk gelmiyorsa perşembe veya cumartesi günü de oruç tut.',
    'No elijas solo el viernes para el ayuno voluntario. Ayuna también el jueves o el sábado, salvo que el viernes coincida con tu ayuno habitual.',
    'Jangan mengkhususkan hari Jumat untuk puasa sunah. Berpuasalah juga pada Kamis atau Sabtu, kecuali jika Jumat bertepatan dengan puasa rutinmu.',
    'نفلی روزے کے لیے صرف جمعہ کا دن مخصوص نہ کریں۔ جمعرات یا ہفتہ کو بھی روزہ رکھیں، الا یہ کہ جمعہ آپ کے معمول کے روزے کا دن ہو۔'
  ],
  reminders:['Herinneringen','Reminders','التذكيرات','Rappels','Erinnerungen','Hatırlatmalar','Recordatorios','Pengingat','یاد دہانیاں'],
};
const strings = locale => {
  const index = locale === 'nl' ? 0 : 1;
  return {
    pick: pair => pair[index],
    t: (nl, en) => index === 0 ? nl : en,
    ui: key => UI[key][LANGUAGE_IDS.indexOf(locale)] || UI[key][1],
    contentLang: index === 0 ? 'nl' : 'en'
  };
};
const e = value => String(value ?? '').replace(/[&<>"']/g, ch =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const sourceLinks = keys => keys.map(key => {
  const [name, url] = SOURCES[key];
  return `<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(name)}</a>`;
}).join(' · ');
const localeNumber = (locale, amount) => new Intl.NumberFormat(locale,{useGrouping:false}).format(amount);
const HIJRI_MONTHS = ['', 'Muharram', 'Safar', 'Rabi‘ al-Awwal', 'Rabi‘ al-Thani', 'Jumada al-Ula',
  'Jumada al-Akhira', 'Rajab', 'Sha‘ban', 'Ramadan', 'Shawwal', 'Dhul Qa‘dah', 'Dhul Hijjah'];
const ARABIC_MONTHS = ['', 'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
  'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
export const hijriLabel = (h, locale, withDay = true) => h
  ? `${withDay ? localeNumber(locale,h.day)+' ' : ''}${(locale === 'ar' || locale === 'ur' ? ARABIC_MONTHS : HIJRI_MONTHS)[h.month]} ${localeNumber(locale,h.year)} AH` : '—';
const civilLabel = (key, locale, options) => new Intl.DateTimeFormat(locale, {
  calendar:'gregory', timeZone:'UTC', ...options
}).format(at(key));
const fullDate = (key, locale) => civilLabel(key, locale, { dateStyle:'full' });
const action = (label, name, value = '', extra = '') =>
  `<button type="button" class="btn small${name==='white-plan'?' primary':''}" data-cal-action="${name}" data-cal-value="${e(value)}" ${extra}>${e(label)}</button>`;

function renderEntry(entry, words) {
  const { pick, contentLang } = words;
  return `<div class="quote" data-cal-entry="${e(entry.id)}" lang="${contentLang}" dir="ltr">
    <h5>${e(pick(entry.title))}</h5>
    <span class="pill">${e(pick(GRADES[entry.grade]))}</span>
    ${entry.attribution ? `<span class="pill">${e(pick(GRADES[entry.attribution]))}</span>` : ''}
    ${entry.certainty ? `<span class="pill">${e(pick(CERTAINTY[entry.certainty]))}</span>` : ''}
    <p>${e(pick(entry.text))}</p><small>${sourceLinks(entry.sources)}</small>
  </div>`;
}

function renderSettings(context, words) {
  const { t, ui, pick } = words;
  const active = Array.isArray(context.settings.reminders) ? context.settings.reminders : [];
  return `<div data-cal-settings>
    <p>Umm al-Qura</p>
    <fieldset><legend>${e(ui('reminders'))}</legend>
      <p class="muted">${e(t('Zet per onderwerp een herinnering aan. Ze verschijnen op de betreffende dag in NoorHub op dit apparaat, zonder pushmelding of alarm. Bij een berekende datum staat dat erbij.','Opt in per topic. Reminders appear on the relevant day in NoorHub on this device, without push notifications or alarms. Calculated dates are identified as such.'))}</p>
      ${ENTRIES.filter(entry => entry.reminder).map(entry => `<label class="check" lang="${words.contentLang}">
        <input type="checkbox" data-cal-field="reminder" value="${entry.id}" ${active.includes(entry.id) ? 'checked' : ''}>
        <span>${e(pick(entry.title))}</span></label>`).join('')}
    </fieldset>
  </div>`;
}

function renderBoundary(panel, context, selected, words) {
  const { t } = words;
  const previous = shift(selected, -1), next = shift(selected, 1);
  const start = context.maghrib(previous), end = context.maghrib(selected);
  const timing = (key, time) => time
    ? `${fullDate(key,panel.locale)} · ${panel.time(time)}`
    : `${fullDate(key,panel.locale)} · ${t('Maghrib-tijd ontbreekt','Maghrib time unavailable')}`;
  return `<p class="muted">${e(t('Begin van deze Hijri-datum','Start of this Hijri date'))} · ${e(timing(previous,start))}<br>
    ${e(t('Volgende Hijri-datum vanaf','Next Hijri date from'))} · ${e(timing(selected,end))}
    ${context.afterMaghrib && selected === context.today ? `<br><strong>${e(t('Nu na Maghrib','Now after Maghrib'))} · ${e(hijriLabel(context.date(next),panel.locale))}</strong>` : ''}</p>
    <small>${sourceLinks(['night'])}</small>`;
}

// Assabile's calendar lists these recurring observances. Resolve their dates
// from the same local Umm al-Qura table as the rest of the calendar.
const occasions = new Map([
  [727,'israDate'],[815,'shabanDate'],[901,'ramadanDate'],[927,'qadrDate'],
  [1001,'fitrDate'],[1209,'arafahDate'],[1210,'adhaDate'],[101,'newYearDate'],
  [110,'ashuraDate'],[312,'mawlidDate']
]);
export function upcomingDates(context) {
  const result=[];
  for(let n=0;n<550 && result.length<12;n++){
    const key=shift(context.today,n);
    if(key>MAX_DATE)break;
    const h=context.date(key);
    if(!h)continue;
    const name=occasions.get(h.month*100+h.day);
    if(name)result.push({key,h,name,days:n});
  }
  return result;
}

// First instant of this civil day in HA's zone, even across a DST change.
export function calendarStart(key,zone){
  let low=at(key)-DAY,high=at(key)+DAY;
  while(high-low>1){
    const mid=Math.floor((high+low)/2);
    if(localKey(mid,zone)<key)low=mid;else high=mid;
  }
  return high;
}
export function tickDates(node,now,locale){
  const timer=node.querySelector('[data-cal-countdown]');
  if(!timer)return;
  const seconds=Math.max(0,Math.ceil((Number(timer.dataset.calCountdown)-Number(now))/1000));
  const days=Math.floor(seconds/86400);
  const label=timer.previousElementSibling;
  if(label.dataset.days!==String(days)){
    label.dataset.days=String(days);
    label.textContent=localeNumber(locale,days)+' '+strings(locale).ui(days===1?'dayUnit':'daysUnit');
  }
  const clock=[Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(v=>String(v).padStart(2,'0')).join(':');
  if(timer.textContent!==clock)timer.textContent=clock;
}
function datesMarkup(panel,context,ui){
  const rows=upcomingDates(context),locale=panel.locale;
  if(!rows.length)return '';
  return `<section class="cal-upcoming"><h3>${e(ui('dates'))}</h3>
    <div class="cal-occasions">${rows.map(({key,h,name,days},index)=>`
      <button type="button" class="cal-occasion" data-cal-action="upcoming" data-cal-value="${key}" aria-pressed="${panel.calendarView.selected===key}">
        <span class="cal-remaining"><strong>${days===0?e(ui('today')):localeNumber(locale,days)+' '+e(ui(days===1?'dayUnit':'daysUnit'))}</strong>${index===0&&days?`<bdi dir="ltr" role="timer" data-cal-countdown="${calendarStart(key,context.zone)}"></bdi>`:''}</span>
        <b>${e(ui(name))}</b><time datetime="${key}">${e(fullDate(key,locale))}</time>
        <bdi>${e(hijriLabel(h,locale))}</bdi>
      </button>`).join('')}</div>
    <p class="muted">${e(ui('dateNote'))} · <a href="https://www.assabile.com/calendar" target="_blank" rel="noopener noreferrer">Assabile ↗</a></p>
  </section>`;
}

const calendarSequence=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
const calendarIcons={ok:'m4 12 5 5L20 6',bell:'M5 10a7 7 0 0 1 14 0c0 6 2 6 2 8H3c0-2 2-2 2-8M10 21q2 2 4 0M12 1v2',prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7',moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12zM18 3v6m-3-3h6',dome:'M2 21h20M4 21v-9h16v9M5 12c0-5 5-5 7-9 2 4 7 4 7 9M12 1v3m-2 17v-4a2 2 0 0 1 4 0v4',sun:'M2 17h20M6 17a6 6 0 0 1 12 0M12 3v4M3 8l2 2m16-2-2 2M6 21h12',star:'m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z'};
const calendarIcon=(name,size=17)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" aria-hidden="true"><path d="'+calendarIcons[name]+'"/></svg>';
const calendarStars=calendarSequence(57,i=>'<circle class="nh-spark" cx="'+((i*137+34)%913)+'" cy="'+(8+(i*49)%117)+'" fill="var(--nh-scene-glow)" r="'+(i%8===0?1.8:.94)+'" style="animation-delay:-'+(i*1.37%5).toFixed(2)+'s"/>');
function mosque(x,y,scale,shade){
 const tower='<path d="M-3 1v-42l-2-4h2v-17l-2-4h3v-14L0-93l2 13v14h3l-2 4v17h2l-2 4V1Z"/><path stroke="var(--sun)" stroke-width="1" d="M-1-60v6m0 14v5"/>';
 return '<g transform="translate('+x+' '+y+') scale('+scale+')" fill="'+shade+'"><path d="M-51 8v-23q8-11 17-11v-6h6C-29-53-4-55 0-68c4 13 29 15 28 36h6v6q9 0 17 11V8Z"/><path d="M0-67v-9" stroke="'+shade+'" stroke-width="2"/><g transform="translate(-51 0)">'+tower+'</g><g transform="translate(51 0)">'+tower+'</g>'+calendarSequence(8,i=>'<path transform="translate('+(i*10-35)+' -9)" d="M-1 0v-6Q0-8 1-6V0Z" fill="var(--nh-scene-glow)" opacity=".8"/>')+'</g>';
}
const moonPhase=n=>'<span aria-hidden="true" class="nh-glow '+(n>15?'nh-waning':'')+'" style="--shadow:'+Math.round((1+Math.cos(n*Math.PI/15))*49)+'%"></span>';
function vista(n){
 const dark='var(--night-ink)';
 return '<div class="nh-art" aria-hidden="true"><svg viewBox="0 0 920 180" preserveAspectRatio="none">'+calendarStars+'</svg>'+moonPhase(n)+'<svg viewBox="0 0 920 180" preserveAspectRatio="xMaxYMax slice"><path d="M0 180Q300 145 452 160T785 120T920 124V180Z" fill="var(--nh-scene-light)" opacity=".65"/><path d="M0 159Q110 135 410 173T780 131Q883 142 920 122V180H0" fill="var(--night-ink)" opacity=".65"/>'+mosque(476,177,.58,'var(--nh-scene-bg)')+mosque(689,151,.59,'var(--nh-scene-tone)')+mosque(840,150,.87,'var(--nh-scene-bg)')+'<path d="M0 156Q165 134 390 163T650 149Q800 165 920 142V180H0Z" fill="'+dark+'"/>'+mosque(597,162,1.18,dark)+mosque(908,177,.65,dark)+'<path d="M537 126h120M569 118h56" stroke="var(--nh-scene-glow)" opacity=".55"/></svg></div>';
}
const wheelArtwork='<div class="nh-art" aria-hidden="true"><svg viewBox="0 0 500 500"><g fill="none" stroke="var(--sun)"><circle cx="250" cy="250" r="248" opacity=".35"/><circle cx="250" cy="250" r="190" opacity=".7"/><circle cx="250" cy="250" r="184" opacity=".25"/>'+calendarSequence(120,i=>'<path transform="rotate('+(i*3)+' 250 250)" opacity="'+(i%4===0?.85:.34)+'" d="M250 65v'+(i%4===0?14:6)+'"/>')+calendarSequence(12,i=>'<path transform="rotate('+(i*30)+' 250 250)" opacity=".15" d="M250 90Q280 124 330 111Q315 165 368 188"/>')+'</g><g class="nh-wheel-stars" fill="var(--nh-scene-glow)">'+calendarSequence(20,i=>'<circle class="nh-spark" cx="'+(250+133*Math.cos(Math.PI*i/10))+'" cy="'+(250+133*Math.sin(Math.PI*i/10))+'" r="'+(i%4===0?2.65:1.5)+'" style="animation-delay:-'+(i*1.37%5).toFixed(2)+'s"/>')+'</g></svg></div>';

function monthScene(panel, context, grid, selected, mode, monthTitle, previous, next, words, preview) {
  const {ui,pick} = words, {locale} = panel, {settings,today} = context;
  const wheel = (preview || panel.visual('calendar_layout')) === 'wheel';
  const lunar = context.date(selected);
  const title = lunar ? hijriLabel(lunar,locale).replace(/ AH$/,'') : monthTitle;
  const short = key => civilLabel(key,locale,{day:'numeric',month:'short'});
  const dates = grid.days.map((key,i) => {
    const date = context.date(key);
    const entries = [...dayEntries(key,context),...dayEntries(key,context,true)];
    const occasion = date && occasions.get(date.month*100+date.day);
    const planned = !preview && panel.data.personal?.planned_fasts?.includes(key);
    const note = planned ? ui('planned') : occasion ? ui(occasion) : entries.length ? pick(entries[0].title) : '';
    const primary = mode === 'hijri' && date ? date.day : Number(key.slice(-2));
    const secondary = mode === 'hijri' && date ? Number(key.slice(-2)) : date?.day;
    const label = [fullDate(key,locale),hijriLabel(date,locale),note].filter(Boolean).join(' · ');
    const angle = 2*Math.PI*i/grid.days.length;
    const position = wheel ? `style="left:${50+44*Math.sin(angle)}%;top:${50-44*Math.cos(angle)}%"` : '';
    const friday = (i+grid.leading)%7 === 4;
    const button = `<button type="button" class="nh-day calendar-day${friday?' nh-fri':''}${planned?' nh-planned':''}"
      data-cal-action="day" data-cal-value="${key}" ${position} aria-label="${e(label)}" aria-pressed="${selected===key}"
      ${today===key?'aria-current="date"':''} ${validDay(key)?'':'disabled'}>
      <strong>${localeNumber(locale,primary)}</strong>
      ${wheel?'':`<small>${secondary===undefined?'—':localeNumber(locale,secondary)}</small>`}
      ${note?'<i aria-hidden="true"></i>':''}</button>`;
    return {key,button,primary,entries,note,friday};
  });
  const choice = (label,name,value,checked,disabled=false) =>
    action(label,name,value,`aria-pressed="${checked}" ${disabled?'disabled':''}`);
  const controls = `<div class="nh-controls">
    <button type="button" class="nh-step" data-cal-action="previous" data-cal-value="${previous}" aria-label="${e(ui('previous'))}" ${previous<MIN_DATE?'disabled':''}>${calendarIcon('prev')}</button>
    ${action(ui('today'),'day')}
    <button type="button" class="nh-step" data-cal-action="next" data-cal-value="${next}" aria-label="${e(ui('next'))}" ${next>MAX_DATE?'disabled':''}>${calendarIcon('next')}</button></div>`;
  const bar = `<div class="nh-bar"><div class="nh-datehead"><h3>${e(monthTitle)}</h3>
    ${mode==='hijri'?`<span class="nh-meta">${e(short(grid.start))} – ${e(short(grid.days.at(-1)))}</span>`:''}</div>${controls}</div>`;
  const active = dates.find(d=>d.key===selected) || dates[0];
  const summary = `<div class="nh-event" aria-live="polite">
    <span class="nh-symbol">${calendarIcon(active.friday?'dome':active.entries.some(x=>x.fasting)?'sun':'moon',21)}</span>
    <button class="nh-event-detail" type="button" data-cal-action="detail" data-cal-value="${selected}" title="${e(ui('detail'))}">
      <strong>${e(active.note || title)}</strong><span class="nh-meta">${e(fullDate(selected,locale))}</span>
    </button>
    ${preview?'':fastBell(panel,context,selected,ui)}</div>`;
  const buttons = dates.map(d=>d.button).join('');
  const alternatives = dates.filter(d=>d.note && d.key!==selected && validDay(d.key));
  const agenda = [...alternatives.filter(d=>d.key>selected),...alternatives.filter(d=>d.key<selected)].slice(0,3);
  const tabs = preview ? '' : `<div class="row split"><div class="row">
    ${choice(ui('city'),'layout','city',!wheel)}${choice(ui('wheel'),'layout','wheel',wheel)}
    </div><div class="row">${choice(ui('gregorian'),'mode','gregorian',mode==='gregorian')}
    ${choice('Hijri','mode','hijri',mode==='hijri',!lunar)}</div></div>`;
  if (wheel) return tabs + `<div class="nh-cal nh-orbit">
    <div class="nh-in"><div class="nh-wheel" role="group" aria-label="${e(monthTitle)}">${wheelArtwork}${buttons}
      <div class="nh-core">${moonPhase(lunar?.day||1)}<h2>${e(title)}</h2><span class="nh-meta">${e(short(selected))}</span></div>
    </div><div class="nh-notes"><div class="nh-k">${calendarIcon('moon')}${e(ui('wheel'))}</div>${bar}${summary}
      <div class="nh-k">${calendarIcon('star')}${e(ui('month'))}</div><div class="nh-agenda">
      ${agenda.map(d=>`<button type="button" class="nh-row" data-cal-action="agenda" data-cal-value="${d.key}">
      <span class="nh-number">${localeNumber(locale,d.primary)}</span><span><b>${e(d.note)}</b><span class="nh-meta">${e(short(d.key))}</span></span>${calendarIcon('next')}</button>`).join('')}
      </div></div></div></div>`;
  return tabs + `<div class="nh-cal nh-city"><div class="nh-banner nh-night">${vista(lunar?.day||1)}
    <div class="nh-k">${calendarIcon('moon')}${e(ui('calendar'))}</div><h2>${e(title)}</h2>
    <p class="nh-byline">${e(fullDate(selected,locale))}</p></div><div class="nh-in">${bar}
    <div class="nh-month calendar-grid" role="group" aria-label="${e(monthTitle)}">
    ${calendarSequence(7,i=>`<div class="nh-dow${i===4?' nh-fri':''}" aria-hidden="true">${e(civilLabel(shift('2026-01-05',i),locale,{weekday:'short'}))}</div>`)}
    ${'<span aria-hidden="true"></span>'.repeat(grid.leading)}${buttons}</div></div>${summary}</div>`;
}

export function fastReminderDays(context, personal) {
  const {today,nightDate} = context;
  return (personal?.fast_reminders || []).filter(key => (key === today || key === nightDate) &&
    personal.planned_fasts?.includes(key) && canSuggestFast(key,context,personal));
}

// One explicit selection, scoped to this Hijri month. Never roll a past day
// into the next month or add an unrelated date to complete a series.
export function whiteFastDays(context,selected,personal) {
  const h=context.date(selected);
  if (!h || ![13,14,15].includes(h.day)) return [];
  const first=shift(selected,13-h.day);
  const candidates=[first,shift(first,1),shift(first,2)].filter(day=>
    day>=context.today && day<=shift(context.today,365) && !fastBlocked(context.date(day)));
  return candidates.filter(day=>canSuggestFast(day,context,personal,candidates));
}

function fastBell(panel,context,day,ui) {
  const {personal,settings} = panel.data;
  if (day<context.today || day>shift(context.today,365) || fastBlocked(context.date(day))) return '';
  const single=canSuggestFast(day,context,personal);
  const days=whiteFastDays(context,day,personal);
  const group=days.length>1 && days.includes(day) && settings?.modules?.includes(15) &&
    panel.paidVisuals?.() && days.some(key=>!personal?.fast_reminders?.includes(key));
  if (!single && !group) return '';
  const planned = personal?.planned_fasts?.includes(day);
  const on = !!personal?.fast_reminders?.includes(day);
  const linked = personal?.calendar_fasts?.includes(day);
  const available = settings?.modules?.includes(15);
  const label = !available ? ui('enablePlanner') : on ? ui(linked?'cancelFast':'removeReminder') :
    ui(planned?'remindFast':'plan');
  if (group) {
    const short=key=>civilLabel(key,panel.locale,{weekday:'short',day:'numeric',month:'short'});
    const title=ui('whiteOptions');
    return `<button type="button" class="nh-bell" data-cal-action="white-options" data-cal-value="${day}"
      aria-expanded="false" aria-label="${e(title)} · ${e(fullDate(day,panel.locale))}" title="${e(title)}">${calendarIcon(on?'ok':'bell',18)}</button>
     <div class="nh-fast-options" role="group" aria-label="${e(title)}" hidden>
      <strong>${e(title)}</strong>
      <span class="nh-fast-dates">${days.map(key=>`<bdi>${e(short(key))}</bdi>`).join(' ')}</span>
      <small>Sunnah Fasting Planner · ${e(ui('withReminder'))}</small>
      <div>${single?action((on?label:ui('onlyDay'))+' · '+short(day),on?'unplan':'plan',day):''}
       ${action(ui(days.length===3?'whiteThree':'whiteTwo'),'white-plan',day,`data-days="${days.join(',')}"`)}</div>
     </div>`;
  }
  return `<button type="button" class="nh-bell" data-cal-action="${on?'unplan':'plan'}" data-cal-value="${day}"
    aria-pressed="${on}" aria-label="${e(label)} · ${e(fullDate(day,panel.locale))}" title="${e(label)}"
    ${available?'':'aria-disabled="true"'}>${calendarIcon(on?'ok':'bell',18)}</button>`;
}

export function calendarMarkup(panel, context, settingsOnly=false, preview=null) {
  if(settingsOnly) return renderSettings(context, strings(panel.locale));
  const { today, settings, anchor, zone, method } = context;
  const selected = preview ? today : panel.calendarView.selected || today;
  const classic = (preview || panel.visual('calendar_layout')) === 'classic';
  const mode = (settings.mode || (classic?'gregorian':'hijri')) === 'hijri' && context.date(selected) ? 'hijri' : 'gregorian';
  const { t, ui, pick, contentLang } = strings(panel.locale);
  const words = { t, ui, pick, contentLang };
  const grid = monthGrid(selected,mode,context);
  const h = context.date(selected);
  const monthTitle = mode === 'hijri' && h ? hijriLabel(h,panel.locale,false)
    : civilLabel(selected,panel.locale,{month:'long',year:'numeric'});
  const classicGrid = () => `
    <div class="calendar-grid classic-month" role="group" aria-label="${e(monthTitle)}">
      ${Array.from({length:7},(_,i) => `<span class="muted" aria-hidden="true">${e(civilLabel(shift('2026-01-05',i),panel.locale,{weekday:'short'}))}</span>`).join('')}
      ${'<span aria-hidden="true"></span>'.repeat(grid.leading)}
      ${grid.days.map(key => {
        const date = context.date(key);
        const marker = (!preview && panel.data.personal?.planned_fasts?.includes(key)) || dayEntries(key,context).length || dayEntries(key,context,true).length;
        const options = `aria-label="${e(fullDate(key,panel.locale)+' · '+hijriLabel(date,panel.locale))}"
          aria-pressed="${key === selected}" ${key === today ? 'aria-current="date"' : ''}`;
        const primary = mode === 'hijri' && date ? date.day : Number(key.slice(-2));
        const secondary = mode === 'hijri' && date ? Number(key.slice(-2)) : date?.day;
        return `<button class="btn calendar-day" type="button" data-cal-action="day" data-cal-value="${key}" ${options} ${key < MIN_DATE || key > MAX_DATE ? 'disabled' : ''}>
          <strong>${e(localeNumber(panel.locale,primary))}</strong>
          <small>${secondary === undefined ? '—' : e(localeNumber(panel.locale,secondary))}</small>
          ${marker ? '<span aria-hidden="true">•</span>' : ''}</button>`;
      }).join('')}
    </div>`;
  if(preview) {
    // Share the actual month layout, without loading the planner or reminders.
    const scene=classic ? `<h4>${e(monthTitle)}</h4>${classicGrid()}`
      : monthScene(panel,context,grid,selected,mode,monthTitle,'','',words,preview);
    return `<div class="nh-calendar">${scene}</div>`;
  }
  const source = method === methods[0] ? 'umm' : 'civil';
  const theme = THEMES[h?.month];
  const dayItems = dayEntries(selected,context), nightItems = dayEntries(selected,context,true);
  const nextNightItems = dayEntries(shift(selected,1),context,true);
  const personalReminders=fastReminderDays(context,panel.data.personal);
  const reminders = calendarReminders(context,panel.data.personal).filter(entry=>!entry.fasting || !personalReminders.includes(today));
  const isolatedFriday = h && !fastBlocked(h) && !canSuggestFast(selected,context,panel.data.personal);
  const oldReminder = isolatedFriday && panel.data.personal?.fast_reminders?.includes(selected);
  const datedStatus='Umm al-Qura';
  const height = mode === 'hijri' && h ? h.day : Number(selected.slice(-2));
  const previousKey = shift(grid.start,-1);
  const previousGrid = monthGrid(previousKey,mode,context);
  const nextGrid = monthGrid(grid.end,mode,context);
  const samePosition = month => month.days[Math.min(height,month.days.length)-1];
  const previous = samePosition(previousGrid), next = samePosition(nextGrid);
  return `<div data-i18n-skip class="nh-calendar">
    ${reminders.length ? `<div class="note" role="status" data-cal-reminders><strong>${e(ui('reminders'))}</strong>
      <p>${e(reminders.map(entry => pick(entry.title)).join(' · '))}</p>
      <small>${e(t('Vastendagen en nachten volgen de gekozen kalender. Controleer voorlopige datums bij je moskee.','Fasting days and nights follow your selected calendar. Check provisional dates with your mosque.'))}</small></div>` : ''}
    ${personalReminders.map(key=>`<div class="note" role="status" data-fast-reminder>
      ${calendarIcon('bell')} ${e(ui('planned'))} · ${action(fullDate(key,panel.locale),'day',key)}</div>`).join('')}
    ${classic?`
    <div class="row split">
      <div class="row">
        ${action(ui('gregorian'),'mode','gregorian',`aria-pressed="${mode === 'gregorian'}"`)}
        ${action('Hijri','mode','hijri',`aria-pressed="${mode === 'hijri'}" ${h ? '' : 'disabled'}`)}
      </div>
      ${action(ui('today'),'day','')}
    </div>
    <div class="row split"><h4>${e(monthTitle)}</h4><div class="row">
      ${action(ui('previous'),'previous',previous,previous < MIN_DATE ? 'disabled' : '')}
      ${action(ui('next'),'next',next,next > MAX_DATE ? 'disabled' : '')}
    </div></div>
    ${classicGrid()}
    `:monthScene(panel,context,grid,selected,mode,monthTitle,previous,next,words)}
    <div class="field"><label for="cal-date">${e(ui('date'))}</label>
      <input id="cal-date" type="date" data-cal-field="date" min="${MIN_DATE}" max="${MAX_DATE}" value="${selected}"></div>
    <section aria-label="${e(ui('detail'))}" data-cal-detail tabindex="-1">
      ${h&&occasions.has(h.month*100+h.day)?`<strong>${e(ui(occasions.get(h.month*100+h.day)))}</strong>`:''}
      <div class="row split"><h4>${e(fullDate(selected,panel.locale))} · <bdi>${e(hijriLabel(h,panel.locale))}</bdi></h4>
        ${classic?fastBell(panel,context,selected,ui):''}</div>
      ${h ? `<span class="pill" data-cal-status>${e(datedStatus)}</span>` : `<span class="pill">${e(t('Hijri-methode niet beschikbaar in deze browser','Hijri method unavailable in this browser'))}</span>`}
      <p class="muted"><bdi>${e(METHOD_NAMES[method])} · ${e(zone)}</bdi> · ${sourceLinks([source])}
        ${anchor ? `<br><bdi>${e(anchor.source)} · ${e(anchor.region)}</bdi>` : ''}</p>
      ${oldReminder?action(ui(panel.data.personal.calendar_fasts?.includes(selected)?'cancelFast':'removeReminder'),'unplan',selected):''}
      ${renderBoundary(panel,context,selected,words)}
      ${theme ? `<h4>${e(t('Maandthema','Monthly theme'))}</h4>${renderEntry(theme,words)}` : ''}
      <h4>${e(t('Op deze dag','On this day'))}</h4>
      ${dayItems.map(entry => renderEntry(entry,words)).join('') || `<p class="muted">${e(t('Geen extra vermeldingen voor deze dag.','No additional entries for this day.'))}</p>`}
      ${isolatedFriday&&dayItems.some(entry=>entry.fasting)?`<p class="muted" data-friday-guidance>${e(ui('fridayFast'))} ${sourceLinks(['fridayFast','usualFast'])}</p>`:''}
      ${nightItems.length ? `<h4>${e(t('Nacht die deze Hijri-dag opent','Night opening this Hijri day'))}</h4>
        ${nightItems.map(entry => renderEntry(entry,words)).join('')}` : ''}
      ${nextNightItems.length ? `<h4>${e(t('Vanavond vanaf Maghrib','This evening from Maghrib'))}</h4>
        <p class="muted">${e(hijriLabel(context.date(shift(selected,1)),panel.locale))} · ${e(datedStatusForNight())}</p>
        ${nextNightItems.map(entry => renderEntry(entry,words)).join('')}` : ''}
    </section>
    ${datesMarkup(panel,context,ui)}
    <p class="muted">${e(t('Bron voor maanwaarneming','Source for moon sighting'))} · ${sourceLinks(['crescent'])}</p>
  </div>`;

  function datedStatusForNight() {
    return shift(selected,1) === anchor?.date ? t('Maandstart opgegeven door gebruiker','Month start reported by user')
      : t('Berekend · voorlopig','Calculated · provisional');
  }
}

export async function changeCalendar(panel, button) {
  const { calAction:actionName, calValue:value } = button.dataset;
  if (actionName === 'layout' && ['city','wheel'].includes(value)) {
    if (panel.visual('calendar_layout') === 'classic' || panel.busy) return;
    if (panel.visual('calendar_layout') !== value &&
        !await panel.change('configure',{calendar_layout:value},false)) return;
  } else if (actionName === 'white-options') {
    const options=button.nextElementSibling;
    if (!options?.classList.contains('nh-fast-options')) return;
    options.hidden=!options.hidden;
    button.setAttribute('aria-expanded',String(!options.hidden));
    if (!options.hidden) options.scrollIntoView({block:'nearest',behavior:'instant'});
    return;
  } else if (['plan','unplan','white-plan'].includes(actionName)) {
    const c = calendarContext(panel);
    if (!panel.data.settings.modules.includes(15)) {
      panel.toast(strings(panel.locale).ui('enablePlanner'));
      return;
    }
    if (panel.busy || !validDay(value) || value < c.today || value > shift(c.today,365) || fastBlocked(c.date(value))) return;
    const group=actionName==='white-plan',remind=actionName!=='unplan';
    let request;
    if (group) {
      const days=whiteFastDays(c,value,panel.data.personal);
      if (!panel.paidVisuals() || days.length<2 || !days.includes(value) || days.join(',')!==button.dataset.days) return;
      request={days,enabled:true,remind:true};
    } else {
      if (remind && !canSuggestFast(value,c,panel.data.personal)) return;
      const keep=!remind && !panel.data.personal?.calendar_fasts?.includes(value);
      request={day:value,enabled:remind || keep,remind};
    }
    if (!await panel.change('fast_plan',request)) return;
    panel.refreshCalendar(true);
    const bell=panel.shadowRoot.querySelector('.nh-calendar .nh-bell');
    bell?.focus({preventScroll:true});
    if (remind) {
      const dates=group?request.days:[value],ui=strings(panel.locale).ui;
      panel.toast(ui('planned')+' · '+dates.map(key=>civilLabel(key,panel.locale,{day:'numeric',month:'short'})).join(' · ')+' · '+ui('withReminder'));
    }
    return;
  } else if (actionName === 'mode') {
    updateCalendarSettings(panel,{mode:value});
  } else if (actionName === 'clear') {
    if (panel.demo) updateCalendarSettings(panel,{anchor:null});
    else await panel.change('configure',{calendar_anchor:null},false);
  } else {
    panel.calendarView.selected = validDay(value) ? value : null;
  }
  panel.refreshCalendar(true, ['day','agenda'].includes(actionName) ? { actionName:'day', value } : { actionName, value:null });
  if(actionName==='upcoming'||actionName==='detail'){
    const detail=panel.shadowRoot.querySelector('[data-cal-detail]');
    detail?.focus({preventScroll:true});
    detail?.scrollIntoView({block:'start'});
  }
}

export async function changeCalendarField(panel, field) {
  const { calField } = field.dataset;
  const context = calendarContext(panel);
  if (calField === 'date') {
    if (!field.checkValidity() || !validDay(field.value)) return;
    panel.calendarView.selected = field.value;
    panel.refreshCalendar(true, { field:calField });
  } else if (calField === 'method' && methods.includes(field.value)) {
    if (panel.demo) updateCalendarSettings(panel,{method:field.value});
    else if (field.value !== context.method) {
      await panel.change('configure',{calendar_method:field.value,calendar_anchor:null},false);
    }
    panel.refreshCalendar(true, { field:calField });
  } else if (calField === 'reminder' && ENTRIES.some(entry => entry.id === field.value && entry.reminder)) {
    const active = new Set(context.settings.reminders || []);
    if (field.checked) active.add(field.value);
    else active.delete(field.value);
    updateCalendarSettings(panel,{reminders:[...active]});
    panel.refreshCalendar(true, { field:calField, value:field.value });
  }
}

export async function submitCalendarAnchor(panel, form) {
  const context = calendarContext(panel);
  const fields = new FormData(form);
  const words = strings(panel.locale);
  const selected = panel.calendarView.selected || context.today;
  const month = context.date(selected);
  const anchor = localAnchor(selected, fields.get('date'),fields.get('source'),fields.get('region'),context.method,month);
  if (!month || !anchor || anchor.date < MIN_DATE || anchor.date > MAX_DATE) {
    panel.toast(words.t('Kies een datum binnen twee dagen van de berekende maandstart en vul de bron en regio in.',
      'Choose a date within two days of the calculated month start and enter the source and region.'),true);
    return;
  }
  const local = {...anchor,zone:context.zone,year:month.year,month:month.month};
  if (panel.demo) updateCalendarSettings(panel,{anchor:local});
  else if (!await panel.change('configure',{calendar_anchor:local},false)) return;
  panel.calendarView.selected = anchor.date;
  panel.refreshCalendar(true, { field:'date' });
}
