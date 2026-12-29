import {WallEditor} from './wall-editor.js';
import {PrayerSky} from './prayer-sky.js';
import {LivePlayer} from './live-player.js';
import {RadioPlayer} from './radio-player.js';

// Assets are resolved beside this module, including under Home Assistant ingress.
const asset = path => new URL('./'+path,import.meta.url).href;
const artwork = new Set(['hijaz','madinah','makkah','ramadan']);
const scene = (theme,dark) => !artwork.has(theme)?'':asset('scenes/'+theme+'-'+(dark?'night':'day')+'.webp');
const themes={hijaz:'Hijaz Sands',madinah:'Madinah Serenity',makkah:'Makkah Gold',ramadan:'Ramadan Nights'};
const skins={
 hijaz: [['#fffaF1','#392b22','#6a5342','#704323','#fffaf1'],['#30241e','#f9eedc','#d4bea4','#eac18b','#302016']],
 madinah:[['#f5f8ee','#173e31','#365944','#205b43','#fffaf1'],['#102d23','#f7f5de','#bcd4bd','#c7dba4','#0d2b24']],
 makkah:[['#fff9ec','#302319','#674a33','#624219','#fffcf4'],['#211e1a','#fff7e2','#d5c7ac','#efcb83','#26211c']],
 ramadan:[['#f3f1e8','#172341','#415076','#25345b','#fffdf7'],['#11182b','#fffdf7','#c5cfe3','#d9b970','#11182b']]
};
let fonts;
function loadFonts(){
 if(fonts||!document.fonts)return;
 fonts=[['Fraunces',400],['Manrope',400],['Manrope',600]].map(([family,weight])=>{
  const file=family+'-'+(weight===400?'Regular':'SemiBold')+'.ttf';
  const face=new FontFace('NH'+family,'url("'+asset('scenes/'+file)+'")',{weight:String(weight),display:'swap'});
  document.fonts.add(face);return face.load().catch(()=>null);
 });
}
export function solarDark(values,now,device){
 if(typeof values.sunDark==='boolean')return values.sunDark;
 const [rise,set]=(values.sun||[]).map(Date.parse);
 return rise<set ? +now<rise||+now>=set : device;
}
const widget=(kind,x,y,w,h,look='clear')=>({kind,x,y,w,h,look});
const templates=panorama=>({
 panorama,
 focus:[panorama[0],widget('mode',905,40,58,90),widget('date',42,173,525,65),widget('clock',34,234,430,208),
  widget('next',41,468,483,133),widget('arch',495,155,470,389),...panorama.slice(-2)],
 listening:[panorama[0],widget('mode',905,40,58,90),widget('clock',34,163,420,210),widget('next',41,410,487,140),
  widget('radio',30,672,305,288,'solid'),widget('studio',347,672,306,288,'solid'),widget('live_makkah',665,672,305,288,'glass')],
 family:[panorama[0],widget('profiles',740,35,142,88,'glass'),widget('mode',900,35,59,88),
  widget('clock',34,157,416,199),widget('date',42,358,510,70),widget('next',41,455,470,136),
  widget('calendar',27,631,294,345,'solid'),widget('leaderboard',334,631,303,345,'solid'),widget('hadith',650,631,322,345,'solid')],
 free:[widget('clock',45,92,400,216),widget('date',50,315,500,78)],
 prayer:[widget('clock',40,50,373,178),widget('next',44,275,486,154),widget('prayer_pair',44,453,375,183,'glass'),
  widget('arch',488,89,480,455),widget('prayers',31,700,938,163),widget('status',45,886,910,85)],
 quran:[widget('date',41,53,533,78),widget('clock',41,154,352,165),widget('ayah',414,52,548,543,'glass'),
  widget('journey',40,350,350,245,'glass'),widget('studio',36,640,420,330,'solid'),widget('verse_plan',484,640,480,330,'solid')],
 night:[widget('moon_phase',46,80,265,215,'glass'),widget('clock',354,86,472,235),widget('night_progress',338,362,611,218,'glass'),
  widget('night_left',35,693,295,255,'solid'),widget('tahajjud_wake',351,693,295,255,'solid'),widget('next',665,693,304,255,'solid')],
 calendar:[widget('calendar',35,49,457,569,'glass'),widget('clock',527,99,411,190),widget('hijri_progress',524,335,434,224,'glass'),
  widget('week_strip',34,692,568,264,'solid'),widget('year_progress',633,692,333,264,'solid')],
 learn:[widget('clock',49,57,299,168),widget('date',366,99,526,85),widget('name_today',34,274,443,327,'glass'),
  widget('goal_progress',511,274,445,327,'glass'),widget('letters_three',34,678,441,282,'solid'),widget('dhikr_three',508,678,455,282,'solid')],
 world:[widget('brand',47,40,189,72),widget('dual_clock',40,137,916,293,'glass'),widget('date',215,496,577,87),
  widget('live_makkah',38,636,449,326,'solid'),widget('live_madinah',512,636,450,326,'solid')]
});
const extra={analog:17,makkah_time:17,week_strip:17,year_progress:17,daylight:1,fast_span:1,prayer_span:1,iqama_left:1,sunrise_left:1,kahf_left:14,night_left:10,letters_three:13,dhikr_three:7,verse_next:3,brand:17,status:1,profiles:17,mode:17,live_makkah:17,live_madinah:17,radio:26,studio:3,fast_wake:15,verse_wake:27,calendar:6,leaderboard:25,arch:1};
const labels={
 de:'Panorama|Gebetsbogen|Hören|Familie|Frei|NoorHub folgen|Hell|Dunkel|Gerät|Sonne|Transparent|Glas|Deckend|Kompakt|Breit|Mein Profil|Tag / Nacht|Adhan und Iqama|Kalender|Familienrangliste|Sunna-Wecker|Koranwecker|Layout|Hintergrund|Anzeige|Widget hinzufügen|Stil|Vorschau|Zurück||Meinen Namen und meine Weckzeiten im Bildschirmschoner anzeigen.||Nächstes Gebet|in|Adhan an|Adhan aus|Iqama um|Kein Wecker|Tag|Woche|Monat|Gesamt|Fertig|Anpassen|Widget wählen|Nach vorne|Verschiebe die Widgets in der Vorschau und ändere ihre Größe.|Kein aktiver Wettbewerb|Keine Widgets verfügbar|Audio nicht verfügbar|Klein|Mittel|Groß|Vollbild|Widgets|Einstellungen|Keine Zeiten verfügbar|Für alle sichtbar, die auf den Bildschirm sehen.|Wähle vor dem Speichern ein sichtbares Widget.|Unter Module aktivieren|Von Sonnenaufgang bis Sonnenuntergang. Ohne Sonnendaten folgt das Display dem Gerät.||Standardgröße|Weiter|Zurück|Pause|Abspielen|Schließen|Heute|Profil wechseln|Stopp|Ein anderes Layout ändert nur die Vorschau, bis du speicherst.|Dynamischer Himmel · Sonne und Mond|Das Licht folgt dem Standort von Home Assistant. Die Gebetszeiten bleiben gleich.|Keine Himmelsdaten verfügbar. Die normale Anzeige bleibt aktiv.'.split('|'),
 fr:'Panorama|Arc des prières|Écouter|Famille|Libre|Suivre NoorHub|Clair|Sombre|Appareil|Soleil|Transparent|Verre|Opaque|Compact|Large|Mon profil|Jour / nuit|Adhan et iqama|Calendrier|Classement familial|Réveil du jeûne|Réveil coranique|Disposition|Fond|Affichage|Ajouter un widget|Style|Aperçu|Retour||Afficher mon nom et mes réveils sur l’écran de veille.||Prochaine prière|dans|Adhan activé|Adhan désactivé|Iqama à|Aucun réveil|Jour|Semaine|Mois|Total|Terminé|Personnaliser|Choisir un widget|Premier plan|Déplacez et redimensionnez les widgets dans l’aperçu.|Aucune compétition en cours|Aucun widget disponible|Audio indisponible|Petit|Moyen|Grand|Plein écran|Widgets|Réglages|Horaires indisponibles|Visible par toute personne qui regarde l’écran.|Sélectionnez un widget visible avant d’enregistrer.|Activer dans Modules|Du lever au coucher du soleil. Sans ces données, l’écran suit l’appareil.||Taille par défaut|Suivant|Précédent|Pause|Lecture|Fermer|Aujourd’hui|Changer de profil|Arrêter|La disposition enregistrée est conservée jusqu’au prochain enregistrement.|Ciel dynamique · soleil et lune|La lumière suit le lieu configuré dans Home Assistant. Les prières gardent leurs horaires.|Données indisponibles. L’affichage habituel reste actif.'.split('|'),
 es:'Panorama|Arco de oración|Escuchar|Familia|Libre|Seguir NoorHub|Claro|Oscuro|Dispositivo|Sol|Transparente|Cristal|Opaco|Compacto|Ancho|Mi perfil|Día / noche|Adhan e iqama|Calendario|Clasificación familiar|Alarma de ayuno|Alarma del Corán|Diseño|Fondo|Vista|Añadir widget|Estilo|Vista previa|Volver||Mostrar mi nombre y mis alarmas en el salvapantallas.||Siguiente oración|en|Adhan activo|Adhan inactivo|Iqama a las|Sin alarma|Día|Semana|Mes|Total|Listo|Personalizar|Elegir widget|Traer al frente|Mueve y cambia el tamaño de los widgets en la vista previa.|Sin competición activa|No hay widgets disponibles|Audio no disponible|Pequeño|Mediano|Grande|Pantalla completa|Widgets|Ajustes|Horarios no disponibles|Visible para quien mire la pantalla.|Elige un widget visible antes de guardar.|Activar en Módulos|Del amanecer al ocaso. Sin estos datos, la pantalla sigue al dispositivo.||Tamaño original|Siguiente|Anterior|Pausar|Reproducir|Cerrar|Hoy|Cambiar de perfil|Detener|El cambio solo modifica la vista previa hasta que guardes.|Cielo dinámico · sol y luna|La luz sigue la ubicación de Home Assistant sin cambiar las horas de oración.|Sin datos del cielo. Se mantiene la vista habitual.'.split('|'),
 tr:'Panorama|Namaz yayı|Dinle|Aile|Serbest|NoorHub’ı izle|Açık|Koyu|Cihaz|Güneş|Şeffaf|Cam|Opak|Kompakt|Geniş|Profilim|Gündüz / gece|Ezan ve kamet|Takvim|Aile sıralaması|Sünnet orucu alarmı|Kur’an alarmı|Düzen|Arka plan|Görünüm|Widget ekle|Stil|Önizleme|Geri||Ekran koruyucuda adımı ve alarm saatlerimi göster.||Sonraki namaz|kalan|Ezan açık|Ezan kapalı|Kamet|Alarm yok|Gün|Hafta|Ay|Toplam|Bitti|Özelleştir|Widget seç|Öne getir|Önizlemede widget’ları taşıyın ve boyutlarını değiştirin.|Aktif yarışma yok|Kullanılabilir widget yok|Ses kullanılamıyor|Küçük|Orta|Büyük|Tam ekran|Widget’lar|Ayarlar|Saatler kullanılamıyor|Ekrana bakan herkes görebilir.|Kaydetmeden önce görünür bir widget seçin.|Modüller bölümünden açın|Gün doğumundan gün batımına kadar. Veri yoksa cihazın ayarı kullanılır.||Varsayılan boyut|Sonraki|Önceki|Duraklat|Oynat|Kapat|Bugün|Profil değiştir|Durdur|Kaydedene kadar sadece önizleme değişir.|Dinamik gökyüzü · güneş ve ay|Işık Home Assistant konumunu izler. Namaz vakitleri değişmez.|Gökyüzü verisi yok. Normal görünüm etkin.'.split('|'),
 id:'Panorama|Busur salat|Dengarkan|Keluarga|Bebas|Ikuti NoorHub|Terang|Gelap|Perangkat|Matahari|Transparan|Kaca|Solid|Ringkas|Lebar|Profil saya|Siang / malam|Azan dan ikamah|Kalender|Peringkat keluarga|Alarm puasa sunah|Alarm Al-Qur’an|Tata letak|Latar|Tampilan|Tambah widget|Gaya|Pratinjau|Kembali||Tampilkan nama dan waktu alarm saya di penghemat layar.||Salat berikutnya|dalam|Azan aktif|Azan nonaktif|Ikamah pukul|Tidak ada alarm|Hari|Minggu|Bulan|Total|Selesai|Sesuaikan|Pilih widget|Ke depan|Geser dan ubah ukuran widget di pratinjau.|Tidak ada kompetisi aktif|Widget tidak tersedia|Audio tidak tersedia|Kecil|Sedang|Besar|Layar penuh|Widget|Pengaturan|Waktu tidak tersedia|Terlihat oleh siapa pun yang melihat layar.|Pilih widget yang terlihat sebelum menyimpan.|Aktifkan di Modul|Dari matahari terbit hingga terbenam. Tanpa data matahari, layar mengikuti perangkat.||Ukuran standar|Berikutnya|Sebelumnya|Jeda|Putar|Tutup|Hari ini|Ganti profil|Hentikan|Perubahan hanya berlaku di pratinjau hingga disimpan.|Langit dinamis · matahari dan bulan|Cahaya mengikuti lokasi Home Assistant tanpa mengubah jadwal salat.|Data langit tidak tersedia. Tampilan biasa tetap aktif.'.split('|'),
 ur:'پینوراما|نماز کی قوس|سنیں|خاندان|آزاد|NoorHub کے مطابق|روشن|تاریک|آلہ|سورج|شفاف|شیشہ|ٹھوس|مختصر|چوڑا|میری پروفائل|دن / رات|اذان اور اقامت|کیلنڈر|خاندانی درجہ بندی|سنت روزے کا الارم|قرآن کا الارم|ترتیب|پس منظر|نمائش|ویجٹ شامل کریں|انداز|پیش منظر|واپس||اسکرین سیور پر میرا نام اور الارم کے اوقات دکھائیں۔||اگلی نماز|باقی|اذان فعال|اذان بند|اقامت|کوئی الارم نہیں|دن|ہفتہ|مہینہ|کل|مکمل|تبدیلی کریں|ویجٹ منتخب کریں|آگے لائیں|پیش منظر میں ویجٹس منتقل کریں اور ان کا سائز بدلیں۔|فعال مقابلہ نہیں|کوئی ویجٹ دستیاب نہیں|آڈیو دستیاب نہیں|چھوٹا|درمیانہ|بڑا|پوری سکرین|ویجٹس|ترتیبات|اوقات دستیاب نہیں|اسکرین دیکھنے والا ہر شخص یہ معلومات دیکھ سکتا ہے۔|محفوظ کرنے سے پہلے ایک نظر آنے والا ویجٹ منتخب کریں۔|ماڈیولز میں فعال کریں|طلوع سے غروب تک۔ ڈیٹا نہ ہو تو آلے کی ترتیب استعمال ہوتی ہے۔||اصل سائز|اگلا|پچھلا|توقف|چلائیں|بند کریں|آج|پروفائل بدلیں|روکیں|محفوظ کرنے تک تبدیلی صرف پیش منظر میں نظر آتی ہے۔|متحرک آسمان · سورج اور چاند|روشنی ہوم اسسٹنٹ کے مقام کے مطابق ہے۔ نماز کے اوقات نہیں بدلتے۔|آسمان کی معلومات دستیاب نہیں۔ عام منظر فعال ہے۔'.split('|'),
 nl:['Panorama','Gebedsboog','Luisteren','Gezin','Vrij','Volg NoorHub','Licht','Donker','Apparaat','Zon','Transparant','Glas','Effen','Compact','Breed','Mijn profiel','Dag / nacht','Adhan en iqama','Kalender','Gezinscompetitie','Sunnah-wekker','Koranwekker','Indeling','Achtergrond','Weergave','Voeg widget toe','Stijl','Voorbeeld','Terug','','Toon mijn naam en wektijden in de schermbeveiliging.','','Volgend gebed','nog','Adhan aan','Adhan uit','Iqama om','Geen wekker','Dag','Week','Maand','Totaal','Gereed','Zelf aanpassen','Kies een widget','Voorgrond','Verplaats en vergroot widgets op het voorbeeld.','Geen actieve competitie','Geen beschikbare widgets','Audio niet beschikbaar','Klein','Middel','Groot','Volledig scherm','Widgets','Instellingen','Geen tijden beschikbaar','Iedereen die naar het scherm kijkt, kan dit zien.','Kies een zichtbare widget om de indeling op te slaan.','Inschakelen bij Modules','Zonsopkomst tot zonsondergang. Zonder zongegevens volgt het scherm je apparaat.','','Standaardmaat','Volgende','Vorige','Pauzeren','Afspelen','Sluiten','Vandaag','Wissel profiel','Stoppen','Een ander ontwerp vervangt je voorbeeld. Je opgeslagen indeling blijft behouden tot je opslaat.','Dynamische hemel · zon en maan','Volgt de locatie van Home Assistant en bepaalt de lichtstand. De gebedstijden blijven gelijk.','Geen actuele hemelgegevens. De gewone weergave blijft actief.'],
 en:['Panorama','Prayer arc','Listen','Family','Free','Follow NoorHub','Light','Dark','Device','Sun','Transparent','Glass','Solid','Compact','Wide','My profile','Day / night','Adhan and iqama','Calendar','Family leaderboard','Sunnah alarm','Quran alarm','Layout','Background','Appearance','Add widget','Style','Preview','Back','','Show my name and alarm times on the screen saver.','','Next prayer','in','Adhan on','Adhan off','Iqama at','No alarm','Day','Week','Month','All time','Done','Customize','Choose a widget','Bring forward','Drag and resize widgets on the preview.','No active competition','No widgets available','Audio unavailable','Small','Medium','Large','Full screen','Widgets','Settings','Times unavailable','Anyone looking at the screen can see this.','Choose a visible widget before saving.','Enable in Modules','From sunrise to sunset. Without solar data, the screen follows your device.','','Default size','Next','Previous','Pause','Play','Close','Today','Switch profile','Stop','Changing layouts replaces the preview. Your saved layout is kept until you save.','Dynamic sky · sun and moon','Uses the Home Assistant location to set the light. Prayer times stay unchanged.','Sky data unavailable. Using the regular appearance.'],
 ar:['بانوراما','قوس الصلاة','استماع','العائلة','حر','اتبع نورهب','فاتح','داكن','الجهاز','الشمس','شفاف','زجاج','مصمت','مضغوط','عريض','ملفي','ليل / نهار','الأذان والإقامة','التقويم','ترتيب العائلة','منبه الصيام','منبه القرآن','تخطيط','خلفية','مظهر','أضف أداة','نمط','معاينة','رجوع','','إظهار اسمي وأوقات التنبيه في شاشة التوقف.','','الصلاة القادمة','بعد','الأذان مفعّل','الأذان متوقف','الإقامة','لا منبه','اليوم','الأسبوع','الشهر','المجموع','تم','تخصيص','اختر أداة','إلى الأمام','حرّك الأدوات وغيّر حجمها.','لا منافسة نشطة','لا أدوات متاحة','الصوت غير متاح','صغير','متوسط','كبير','ملء الشاشة','الأدوات','الإعدادات','الأوقات غير متاحة','يمكن لكل من ينظر إلى الشاشة رؤية هذه المعلومات.','اختر أداة ظاهرة للحفظ.','تفعيل من الوحدات','من شروق الشمس إلى غروبها أو حسب الجهاز عند غياب البيانات.','','الحجم الافتراضي','التالي','السابق','إيقاف مؤقت','تشغيل','إغلاق','اليوم','تبديل الملف','إيقاف','يؤدي تغيير التخطيط إلى استبدال المعاينة فقط حتى الحفظ.','سماء متحركة · الشمس والقمر','يعتمد الضوء على موقع المنزل. لا تتغير مواقيت الصلاة.','بيانات السماء غير متاحة. يُستخدم المظهر العادي.']
};



const looks=['clear','glass','solid','compact','wide'],modes=['inherit','light','dark','auto','sun'];
const periods=['day','week','month','all'];
const prayers=['fajr','shuruq','dhuhr','asr','maghrib','isha'];
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const icon=path=>' <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
const sun=icon('M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0');
const moon=icon('M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z');
const speaker=icon('M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q6 7 0 14');
const play=icon('M7 4v16l13-8Z'), pause=icon('M8 5v14m8-14v14');
const channels=['makkah','madinah'].map((city,i)=>({name:i?'Madinah Live':'Makkah Live',stream:i?'sunna':'quran',mosque:i?'Masjid an-Nabawi':'Masjid al-Haram',image:asset('live/'+city+'.webp')}));
const stations={all:'The great voices',warsh:'Warsh',mujawwad:'Mujawwad'};
const sizes={weather_badge:[216,340],weather_strip:[512,160],weather_detail:[360,350],day_ring:[207,337],moon_phase:[275,216],prayer_queue:[305,303],prayer_pair:[289,256],goal_progress:[310,226],family_goal:[310,226],name_today:[318,296],dual_clock:[347,184],analog:[195,330],week_strip:[396,190],letters_three:[300,226],dhikr_three:[290,320],mode:[63,100],profiles:[146,97],clock:[414,206],date:[475,75],next:[485,148],status:[906,90],prayers:[905,142],arch:[480,340],brand:[190,69],calendar:[292,355],leaderboard:[300,340],hadith:[356,344],studio:[375,375],radio:[312,275],live_makkah:[302,279],live_madinah:[302,279]};
const style=`
:host([studio]){padding:0;isolation:isolate}

.ws{--w-ac:#eac18b;--w-bg:#30241e;--w-fg:#f9eedc;--w-muted:#d4bea4;--w-on:#302016;font:400 1rem/1.35 NHManrope,system-ui,sans-serif}
.ws svg{width:1.26em;height:1.26em;flex:none;vertical-align:middle}
.ws .stage{position:relative;overflow:hidden;isolation:isolate;container-type:size;width:100%;aspect-ratio:1136/684;color:var(--w-fg);background:var(--w-bg);border-radius:1.5cqw;direction:ltr}
.ws .sky,.ws .wash{position:absolute;inset:0 0 34.35%;background-size:cover;background-position:94% 50%;pointer-events:none}
.ws .sky[data-live]{overflow:hidden;container-type:size;isolation:isolate}
.ws .sky :is(.dusk,.dawn,.air){position:absolute;inset:0;background-size:cover;background-position:94% 50%}
.ws .sky .dawn{opacity:0}
.ws .sky .sun-disc,.ws .sky .moon-disc{position:absolute;transform:translate(-50%,-50%);width:clamp(12px,3.2cqw,10cqh);height:auto;aspect-ratio:1;border-radius:100%;color:#fff3cf}
.ws .sky .sun-disc{box-shadow:0 0 1.6cqw #ffa531b3,0 0 4cqw 1cqw #ffd98073}
.ws .sky .moon-disc{filter:drop-shadow(0 0 .45cqw #ffe09f99)}
/* In live mode cover only the fixed disc in the original Hijaz painting with neighbouring sky texture. */
.ws[data-theme=hijaz] .sky[data-live] :is(.dawn,.dusk){inset:auto;left:94%;top:50%;width:max(100cqw,300cqh);aspect-ratio:3;transform:translate(-94%,-50%);background-size:100% 100%}
.ws[data-theme=hijaz] .sky[data-live] :is(.dawn,.dusk):before{content:"";position:absolute;inset:0;background:inherit;background-repeat:no-repeat;background-position:6% 0;background-size:100% 100%;transform:translateX(6%);mask-image:radial-gradient(ellipse 4% 12% at 53.75% 42.6%,black 48%,transparent 100%);-webkit-mask-image:radial-gradient(ellipse 4% 12% at 53.75% 42.6%,black 48%,transparent 100%)}
.ws[data-theme=madinah] .sky,.ws[data-theme=madinah] .sky :is(.dusk,.dawn){background-position:66% 50%}
.ws .sky[data-live]+.wash{display:none}
.ws[data-theme=makkah] .sky:after,.ws[data-theme=madinah] .sky:after{content:"";position:absolute;inset:0;background:color-mix(in srgb,var(--w-bg) 15%,transparent)}
.ws[data-theme=makkah] [data-kind=next] :is(.next-label,.next-row),.ws[data-theme=madinah] [data-kind=next] :is(.next-label,.next-row){color:var(--w-fg)}
.ws .panel .sky-choice{display:flex;align-items:center;flex-wrap:wrap;gap:.3rem 1.7rem}
.ws .wash{transition:background-color 8s linear;mix-blend-mode:soft-light}
.ws[data-layout=free] :is(.sky,.wash){bottom:0}
.ws:not([data-theme=hijaz]) .face.clear{text-shadow:0 0 2px var(--w-bg),0 1px 5px var(--w-bg),0 0 10px var(--w-bg)}
.ws .times .active,.ws .status,.ws .times{text-shadow:none}
.ws:is([data-theme=makkah],[data-theme=ramadan],[data-theme=madinah]) [data-kind=next] .face.clear{width:fit-content;max-width:100%;padding:0 2.4cqw;border-radius:1.55cqw;background:color-mix(in srgb,var(--w-bg) 86%,transparent);box-shadow:0 2px 6px #0001;text-shadow:none}
.ws:is([data-theme=makkah],[data-theme=madinah]) [data-kind=clock] .face.clear{paint-order:stroke fill;-webkit-text-stroke:.37cqw color-mix(in srgb,var(--w-bg) 85%,transparent)}
.ws:is([data-theme=makkah],[data-theme=madinah]) .arc text{paint-order:stroke fill;stroke:var(--w-bg);stroke-width:3.5px}
.ws[data-theme=makkah] .face.glass,.ws[data-theme=makkah] .face.wide{background:color-mix(in srgb,var(--w-bg) 92%,transparent);backdrop-filter:none}
.ws[data-theme=makkah] [data-kind=next] .face.clear,.ws[data-theme=madinah] [data-kind=next] .face.clear{text-shadow:0 0 3px var(--w-bg),0 0 6px var(--w-bg),0 0 11px var(--w-bg)}
:host(:is(:fullscreen,[data-wide])) .ws:not(.editing) .stage,:host([data-passive]) .ws .stage{border-radius:0;height:100vh;height:100dvh;aspect-ratio:auto}
:host(:is(:fullscreen,[data-wide])) .ws:not(.editing) .external,:host([data-passive]) .ws .external{display:none}
:host(:not(:fullscreen,[data-wide],[data-saver])) .ws .stage.we-portrait{aspect-ratio:684/1136;width:min(100%,46dvh);margin-inline:auto}
:host([data-saver]) .ws .stage{position:absolute;inset:0;height:100%;aspect-ratio:auto;border-radius:0}
.ws .external,.ws .row2,.ws .control,.ws .small-buttons{display:flex;align-items:center;gap:.45rem;flex-wrap:wrap}
.ws .external{margin:.75rem 0;justify-content:flex-end}
.ws .external b{margin-inline-end:auto}
.ws .panel{border:1px solid var(--line);border-radius:18px;padding:1rem;margin:10px 0;background:var(--card);color:var(--cardink)}
.ws .panel label{display:grid;gap:4px;min-width:0;font-size:.88rem}
.ws .panel select,.ws .panel input{min-width:0;max-width:100%;width:100%}
.ws .panel label.tick{display:flex;align-items:center;gap:.5rem;line-height:1.4;margin-top:.7rem}
.ws .panel .tick input{width:20px;height:20px;flex:none;accent-color:var(--brand)}
.ws .control{margin:.8rem 0}.ws .control>label{flex:1 1 135px}
.ws .panel .row2>strong{margin-inline-end:auto}
.ws .scenes{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.5rem}
.ws .scenes button{display:grid;gap:.35rem;align-content:start;padding:.25rem;overflow:hidden;font-size:clamp(.7rem,1.35cqw,.95rem);font-weight:600;overflow-wrap:anywhere}
.ws .scenes i{display:block;aspect-ratio:2.4;border-radius:6px;background:linear-gradient(125deg,var(--card),var(--brand)) center/cover}
.ws .scenes [aria-pressed=true],.ws [aria-pressed=true].pick{box-shadow:0 0 0 2px var(--brand);border-color:var(--card)}
.ws .panel small{display:block;opacity:.82;margin:.5rem 0}
.ws .widget{position:absolute;container-type:size;display:block;line-height:1.2;color:var(--w-fg);outline-offset:3px;box-sizing:border-box;cursor:pointer}
.ws .face{height:100%;width:100%;display:flex;flex-direction:column;justify-content:center;overflow:hidden;position:relative;border-radius:min(11cqh,2cqw);font-size:min(7cqw,14cqh);overflow-wrap:anywhere}
.ws .face:not(.clear){padding:min(5cqw,8cqh);border:1px solid color-mix(in srgb,var(--w-fg) 18%,transparent);background:var(--w-bg);border-radius:min(7cqw,10cqh)}
.ws .face.glass,.ws .face.wide{background:color-mix(in srgb,var(--w-bg) 77%,transparent);backdrop-filter:blur(10px)}
.ws .face.compact{padding:2cqw;text-align:center}
.ws .face.wide{display:flex;flex-flow:row;align-items:center;gap:4cqw;padding:2cqw}
.ws .face.wide>*{min-width:0;flex:1}
.ws .face.wide strong{max-width:38%}
.ws .face.compact .secondary,.ws .face.compact .passage{display:none}
.ws .weather{display:grid;place-items:center;gap:min(2cqw,3cqh);text-align:center;align-content:center;font:550 min(5.4cqw,9cqh)/1.2 NHManrope,sans-serif}
.ws .weather svg{height:min(19cqw,25cqh);width:auto;color:var(--w-ac)}
.ws .weather bdi{font:500 min(16cqw,25cqh)/1 NHFraunces,Georgia,serif;letter-spacing:-.03em}
.ws .weather.badge{width:min(88cqw,88cqh);aspect-ratio:1;border:1px solid var(--w-ac);border-radius:50%;margin:auto;background:radial-gradient(circle at 50% 25%,color-mix(in srgb,var(--w-ac) 16%,transparent),transparent 80%)}
.ws .weather.badge span{max-width:70%;font-size:min(6cqw,6cqh)}
.ws .weather.strip{display:flex;justify-content:space-evenly;font-size:min(4cqw,19cqh);gap:2cqw}
.ws .weather.strip svg{height:min(14cqw,58cqh)}
.ws .weather.strip bdi{font-size:min(10cqw,40cqh)}
.ws .weather.strip span{max-width:34%}
.ws .weather.detail{grid-template-columns:1fr 1.5fr;gap:min(2cqw,2cqh)}
.ws .weather.detail span,.ws .weather.detail div{grid-column:1/-1}
.ws .weather.detail div{display:flex;justify-content:space-between;width:100%;border-top:1px solid color-mix(in srgb,var(--w-fg) 20%,transparent);padding-top:2cqh;font-size:min(5.4cqw,8cqh)}
.ws .weather.detail div bdi{font:inherit;letter-spacing:normal}
.ws .sheet .weather{width:min(100%,330px);margin-inline:auto;font-size:1rem;gap:.65rem}
.ws .sheet .weather.detail>svg{height:3rem}
.ws .sheet .weather.detail>bdi{font-size:clamp(1.75rem,8vw,3rem)}
.ws .sheet .weather.detail div{font-size:1rem;gap:1em;padding-top:.6em}
.ws .sheet .weather svg{height:48px}
.ws .sheet .weather bdi{font-size:2rem}
.ws .face strong{font:600 min(6.7cqw,15cqh)/1.2 NHManrope,sans-serif;color:var(--w-ac);display:block;margin-bottom:.35em}
.ws .face .readout{font:400 min(12cqw,34cqh)/1.15 NHFraunces,Georgia,serif}
.ws .face .sub,.ws .face small{font-size:min(6cqw,13cqh);color:var(--w-muted);margin:.3em 0}
.ws .face .verse{font:normal min(8.5cqw,16cqh)/1.65 var(--nh-arabic-font,serif)}
.ws .face .verse,.ws .face .passage{display:-webkit-box;overflow:hidden;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:min(6cqw,12cqh)}
.ws .face .reading-ref{font-size:.72em}
.ws .brand{display:flex;align-items:center;gap:.4em;font-size:min(10.2cqw,55cqh);font-weight:600}
.ws .brand img{width:1.72em;height:1.72em;background:#fffaf1;padding:.19em;border-radius:26%;object-fit:contain}
.ws .clock{font:400 min(30cqw,100cqh)/1 NHFraunces,Georgia,serif;white-space:nowrap;letter-spacing:0}
.ws .date{font-size:min(3.4cqw,43cqh);color:var(--w-muted);white-space:nowrap}
.ws .date:first-letter{text-transform:uppercase}
.ws .next-label{font:600 min(2.35cqw,16.3cqh)/1.35 NHManrope,sans-serif;letter-spacing:.11em;text-transform:uppercase;color:var(--w-ac);margin-bottom:3.2cqh}
.ws .next-row{display:flex;align-items:center;gap:3.4cqw;white-space:nowrap;font-weight:600;margin-top:11cqh}
.ws .next-row bdi{font:400 min(7cqw,48cqh)/1.06 NHFraunces,Georgia,serif}
.ws .next-row time{font-size:min(5.3cqw,37cqh);color:var(--w-ac)}
.ws .next-row span{border-inline-start:1px solid var(--w-ac);padding-inline-start:3.4cqw;font-size:min(3.9cqw,26cqh)}
.ws .times{width:100%;display:flex;height:100%;align-items:center;gap:.35%;justify-content:space-between}
.ws .times>div{flex:1;display:grid;gap:7cqh;position:relative;align-content:center;justify-items:center;height:98%;border-radius:min(1.3cqw,15cqh);font-weight:600}
.ws .times>div+div:not(.active):before{content:"";position:absolute;inset-inline-start:0;top:24%;height:52%;border-inline-start:1px solid color-mix(in srgb,var(--w-ac) 25%,transparent)}
.ws .times>.active+div:before{display:none}
.ws .times>.active{background:var(--w-ac);color:var(--w-on)}
.ws .times span{font-size:min(1.55cqw,17cqh);color:var(--w-muted)}
.ws .times .active span{color:inherit}
.ws .times time{font-size:min(2.62cqw,28cqh)}
.ws .status{display:flex;align-items:center;justify-content:space-between;height:100%;border-top:1px solid color-mix(in srgb,var(--w-ac) 25%,transparent);font-size:min(1.67cqw,25cqh);color:var(--w-muted);font-weight:600}
.ws .status svg{margin-inline-end:.65em}
.ws .bubble{display:flex;align-items:center;gap:.45em;justify-content:center;font-size:min(12cqw,35cqh);font-weight:600}
.ws .orb{display:grid;place-items:center;aspect-ratio:1;width:min(95cqw,95cqh);border-radius:50%;background:var(--w-bg);color:var(--w-ac);border:1px solid currentColor;font-size:min(40cqw,40cqh);align-self:center}
.ws .bubble i{display:grid;place-items:center;width:1.9em;height:1.9em;flex:none;border-radius:50%;font-style:normal;background:var(--w-ac);color:var(--w-on)}
.ws .arc{height:100%;width:100%}
.ws .arc text{fill:currentColor;font:600 16px NHManrope,sans-serif;paint-order:stroke;stroke:var(--w-bg);stroke-width:3px}
.ws .arc text:last-child{font-size:13px}
.ws .media-select,.ws .media-controls{display:flex;align-items:center;justify-content:space-between;gap:.45em}
.ws .face button,.ws .face select{display:inline-flex;align-items:center;justify-content:center;font:inherit;min-height:0;color:inherit;padding:.27em;line-height:1.3;min-width:0;max-width:100%;border-radius:.5em;background:transparent;border:0}
.ws .face select{width:100%;background:color-mix(in srgb,var(--w-bg) 70%,transparent);font-size:.91em}
.ws .face option{color:var(--w-fg);background:var(--w-bg)}
.ws .media-controls{justify-content:center;margin-top:.2em}
.ws [data-kind=studio] .face,.ws [data-kind=radio] .face{font-size:min(6cqw,10cqh)}
.ws [data-kind=studio] .face strong,.ws [data-kind=radio] .face strong{font-size:min(7cqw,12cqh)}
.ws .widget[data-kind=studio] .face:not(.clear){padding:min(4cqw,3cqh)}
.ws [data-kind=studio] .face strong{font-size:min(6cqw,8cqh);margin-bottom:.2em}
.ws [data-kind=studio] .inner{display:grid;grid-auto-rows:max-content;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:center;gap:min(1.3cqw,1.2cqh);font-size:min(5.4cqw,8cqh)}
.ws [data-kind=studio] .inner>:not([data-change=track],[data-change=verse]){grid-column:1/-1}
.ws [data-kind=studio] .face .inner select{min-width:0;min-height:min(38px,14cqh);text-overflow:ellipsis}
.ws [data-kind=studio] .media-controls{margin:0;gap:1em}
.ws [data-kind=studio] .media-controls button{min-width:min(44px,20cqw);min-height:min(44px,17cqh)}
.ws [data-kind=studio] .media-note{text-align:center;font-variant-numeric:tabular-nums;font-size:.85em}
.ws [data-kind=studio] .ws-verse{max-height:min(5em,19.5cqh);overflow:auto;line-height:1.4;text-align:start;white-space:pre-line}
.ws [data-kind=studio] .ws-verse:empty{display:none}
.ws [data-kind=studio] .face.wide strong{display:none}
.ws [data-kind=studio] .media-note:empty{display:none}
.ws .face .media-note{min-height:1em}
.ws .face.wide .media-controls{margin-top:0}
.ws .face.wide .secondary{display:none}
.ws .face.wide .readout{font-size:min(10cqw,23cqh)}
.ws .face.compact .verse{-webkit-line-clamp:3}
.ws .face.wide .month{font-size:min(4cqw,9cqh)}
.ws .face.wide .times{flex:1}
.ws .face.wide .next-row{margin-top:0}
.ws .face.wide .next-label{margin-bottom:0}
.ws .face.wide .next-row span{display:none}
.ws .face.wide .next-row bdi{font-size:min(6cqw,40cqh)}
.ws .face.compact .next-row{justify-content:center}
.ws .face.compact .next-label{display:none}
.ws .face.wide .status{width:100%}
.ws .media-controls button,.ws .face .listen{border-radius:50%;background:var(--w-ac);color:var(--w-on);padding:.5em}
.ws .media-controls button:not(.listen){color:var(--w-fg);background:transparent}
.ws .livebox{position:absolute;inset:0;display:grid;place-items:center;background:center/cover}
.ws .livebox>button{display:flex;align-items:center;justify-content:center;gap:.5em;height:100%;width:100%;background:#0005;color:white;font-weight:600;font-size:min(8cqw,20cqh)}
.ws .media-note{font-size:.76em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:1.35em}
.ws .widget[data-kind=calendar] .face{padding:min(4cqw,5cqh)}
.ws .widget[data-kind=calendar] .face strong{font-size:min(6cqw,10cqh);margin-bottom:.2em}
.ws .widget[data-kind=calendar] .face small{font-size:min(5cqw,8cqh)}
.ws .widget[data-kind=hadith] .face .verse,.ws .widget[data-kind=hadith] .face .passage{font-size:min(5.4cqw,10cqh);line-height:1.35;margin:.2em 0}
.ws .widget[data-kind=hadith] .face .reading-ref{font-size:min(4cqw,8cqh)}
.ws .month{display:grid;grid-template-columns:repeat(7,1fr);justify-items:center;gap:.15em;font-size:min(5.2cqw,6.65cqh);line-height:1.28}
.ws .month span{min-width:1.52em;text-align:center}.ws .month .today,.ws .person.mine{border-radius:.5em;background:var(--w-ac);color:var(--w-on)}
.ws .person{display:flex;justify-content:space-between;align-items:center;padding:.3em .4em;gap:.5em}
.ws .person bdi{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ws .inner{min-height:0;overflow:auto;scrollbar-width:thin}
.ws .editing-tip{font-size:.84rem;margin-block:.6rem}
.ws.editing .widget{touch-action:none;user-select:none;cursor:grab;outline:1px dashed color-mix(in srgb,var(--w-fg) 50%,transparent)}
.ws.editing .widget>*{pointer-events:none}
.ws.editing .widget.selected{outline:2px solid var(--w-ac);box-shadow:0 0 0 3px var(--w-on);z-index:4}
.ws.editing .widget .handle{display:block;pointer-events:auto;position:absolute;inset:auto -3px -3px auto;border:3px solid var(--w-on);background:var(--w-ac);border-radius:50%;width:23px;height:23px;cursor:nwse-resize;touch-action:none}
.ws .stage:focus-visible,.ws .widget:focus-visible{outline:3px double var(--w-ac)}
.ws [data-error]{color:var(--cardink);font-weight:600}
.ws dialog{font-size:1.1rem;min-width:min(28rem,90vw);max-width:min(40rem,94vw);padding:1.25rem}
.ws dialog button{margin:.3rem}.ws dialog .month{font-size:1rem;gap:.5rem}.ws dialog .verse{font-size:1.45rem}
.ws dialog .reading-ref{margin:1rem 0}
:host([data-wide]) .ws{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;z-index:2147483647;margin:0;padding:0;border:0;overflow:hidden;background:var(--w-bg)}
.ws button.exit-wide{display:none}
:host(:is(:fullscreen,[data-wide])) .ws button.exit-wide{position:absolute;top:calc(.5rem + env(safe-area-inset-top,0px));right:calc(.5rem + env(safe-area-inset-right,0px));z-index:6;display:grid;place-items:center;min-width:44px;width:44px;height:44px;padding:0;border-radius:50%;border:1px solid var(--w-muted);background:var(--w-bg);color:var(--w-fg);font:400 28px/1 system-ui;box-shadow:0 2px 8px #0002}

.ws :is(.phase,.twin,.goal-ring){display:flex;align-items:center;justify-content:space-evenly;gap:4cqw;text-align:center}
.ws .widget .phase svg{width:min(39cqw,76cqh);height:auto}
.ws .twin>div{flex:1;display:grid;min-width:0}
.ws .twin>div+div{border-inline-start:1px solid var(--w-muted)}
.ws .twin bdi{font:400 min(10cqw,31cqh)/1.2 NHFraunces,serif}
.ws .day-ring{display:grid;place-items:center;align-self:center;flex:none;position:relative;width:min(87cqw,86cqh);aspect-ratio:1;border-radius:50%;font:400 min(14cqw,14cqh) NHFraunces,serif}
.ws .day-ring:before{content:'';position:absolute;inset:0;border-radius:50%;background:conic-gradient(var(--w-ac) var(--done,0%),color-mix(in srgb,var(--w-fg) 14%,transparent) 0);mask:radial-gradient(closest-side,transparent 84%,#000 85%)}
.ws .goal-ring .day-ring{width:min(35cqw,79cqh);font-size:min(8cqw,16cqh)}
.ws .goal-ring>div+div{font-size:min(5.5cqw,13cqh);min-width:0}
.ws .wall-agenda{font-size:min(6cqw,12cqh);gap:.12em}
.ws .wall-agenda>div{padding-top:.19em}
.ws .name-day{display:grid;justify-items:center;gap:3cqh;text-align:center;font-size:min(7cqw,15cqh)}
.ws .name-day [lang=ar]{font:normal min(13cqw,28cqh)/1.4 var(--nh-arabic-font,serif)}
.ws .name-day small{margin:0}
.ws .sheet :is(.goal-ring,.phase,.wall-agenda,.day-ring,.twin,.name-day,.name-day [lang=ar],.twin bdi){font-size:1.2rem}
.ws .sheet :is(.phase svg,.day-ring){width:7rem}
.ws .livebox>button{background:linear-gradient(180deg,#160d0644,transparent 33%,#140c06ce);justify-content:flex-end;align-items:flex-end;flex-direction:row-reverse;padding:6cqw;gap:4cqw;font:400 min(8.35cqw,19cqh)/1.3 NHFraunces,serif;text-shadow:0 1px 5px #0007}
.ws .livebox:before{content:'●  LIVE';position:absolute;top:8%;inset-inline-start:6%;color:#fff;background:#1a110abf;padding:1.2cqw 3cqw;border-radius:100px;font-size:min(4.6cqw,11cqh);letter-spacing:.08em;pointer-events:none}
.ws .livebox>button svg{padding:2.6cqw;width:min(14cqw,28cqh);height:min(14cqw,28cqh);border:1px solid #fff9;border-radius:50%;background:#fff3;margin-inline-start:auto}

@media(prefers-reduced-motion:reduce){.ws .wash{transition:none}}
@container(max-width:650px){.ws .scenes{grid-template-columns:repeat(3,minmax(0,1fr))}.ws .panel{padding:.75rem}.ws .external b{width:100%}}
@media(orientation:portrait){
 :host(:is([data-passive],:fullscreen,[data-wide])) .ws:not(.editing) .sky{background-position:72% 50%}
}
`;

export class WallStudio {
 static sunName=lang=>(labels[lang]||labels.en)[9];
 static scene=scene;
 static loadFonts=loadFonts;
 constructor(board,escape,panorama){
  this.layouts=templates(panorama);
  this.b=board;this.esc=escape;this.station='all';this.voice=0;this.track=0;this.verse=0;this.period='week';
  this.root=document.createElement('section');
  this.root.className='ws';this.root.hidden=true;
  this.editor=new WallEditor(this,{themes,scene,looks,modes,sizes,logo:asset('noorhub-mark.png')});
  this.root.innerHTML='<style>'+style+WallEditor.css+'</style><div class="workspace"></div><dialog class="sheet"></dialog>';
  // Gallery previews reuse the widget markup. Only the real board and its detail sheet are interactive.
  const workspace=this.root.querySelector('.workspace'),sheet=this.root.querySelector('.sheet');
  this.q=s=>s==='.workspace'?workspace:s==='.sheet'?sheet:workspace.querySelector(s)||sheet.querySelector(s);
  this.root.addEventListener('click',event=>this.click(event));
  this.root.addEventListener('change',event=>this.change(event.target));
  this.root.addEventListener('pointerdown',e=>this.begin(e));
  this.root.addEventListener('pointermove',e=>this.drag(e));
  for(const name of ['pointerup','pointercancel','lostpointercapture'])this.root.addEventListener(name,()=>this.drop());
  this.root.addEventListener('keydown',e=>this.key(e));
 }
 get s(){return this.b.state;}
 get v(){return this.s.values;}
 get now(){return this.b.clockNow?.()||new Date();}
 get active(){return this.draft||this.s?.display?.widgets;}
 get design(){return this.draft||this.s.display;}
 get editing(){return !!this.draft&&!this.preview;}
 get theme(){return this.design.theme==='inherit'?this.s.theme.preset:this.design.theme;}
 get dynamic(){return this.design?.dynamic??!!this.design?.widgets?.some(w=>w.kind==='arch');}
 // The server provides local angles only. Interpolate once a minute, on the existing clock.
 skyAt(now){
  const window=this.v.sky;
  if(!window?.samples?.length||!(window.step>0))return null;
  const minute=Math.floor(+now/60000);
  if(this.cachedWindow===window&&this.cachedMinute===minute)return this.cachedSky;
  const index=(minute*60-window.start)/window.step,i=Math.floor(index);
  const a=window.samples[i],b=window.samples[i+1];
  this.cachedWindow=window;this.cachedMinute=minute;
  const values=a&&b&&a.map((v,k)=>v+(b[k]-v)*(index-i));
  return this.cachedSky=values?.length===7&&values.every(Number.isFinite)?values:null;
 }
 paintSky(sky,key,now){
  const reading=this.dynamic&&!this.override&&this.skyAt(now);
  if(!reading){
   if(sky.dataset.live){sky.replaceChildren();delete sky.dataset.live;delete sky.dataset.minute;}
   return false;
  }
  const minute=String(Math.floor(+now/60000));
  if(sky.dataset.live===key&&sky.dataset.minute===minute)return true;
  const [alt,east,moonAlt,moonEast,lit,right,above]=reading;
  const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
  const day=smooth((alt+9)/16),glow=1-smooth(Math.abs(alt+1)/11);
  const moonshine=lit*clamp(moonAlt/35,0,1)*(1-day);
  const hasArt=artwork.has(key);
  if(sky.dataset.live!==key){
   sky.dataset.live=key;
   sky.style.backgroundImage='none';
   sky.innerHTML='<div class="dusk"></div><div class="dawn"></div><div class="air"></div><div class="sun-disc"></div><svg class="moon-disc" viewBox="-10 -10 20 20"><path fill="currentColor"/></svg>';
   for(const [selector,night] of [['.dusk',true],['.dawn',false]]){
    const layer=sky.querySelector(selector);
    layer.style.backgroundImage=hasArt?'url("'+scene(key,night)+'")':night?
     'linear-gradient(170deg,#10182a,#263953 55%,#544043)':'linear-gradient(170deg,#b3d4e4,#f8ebd3 65%,#ccb08a)';
   }
  }
  sky.dataset.minute=minute;
  sky.querySelector('.dawn').style.opacity=day;
  // Project east to west into open sky, keeping bodies clear of buildings and widgets.
  const [mid,span,horizon]=({madinah:[48,5,60],makkah:[54,12,23],ramadan:[44,6,40],hijaz:[55,11,52]})[key]||[59,24,75];
  const point=(e,h)=>[mid-span*e,horizon-(horizon-9)*Math.sin(clamp(h,0,90)*Math.PI/180)];
  const [sunX,sunY]=point(east,alt),[moonX,moonY]=point(moonEast,moonAlt);
  const place=(el,x,y,opacity)=>{
   el.style.left=x.toFixed(2)+'%';el.style.top=y.toFixed(2)+'%';
   el.style.opacity=opacity.toFixed(3);el.style.visibility=opacity<=0?'hidden':'visible';
  };
  const disc=sky.querySelector('.sun-disc'),phase=sky.querySelector('.moon-disc');
  place(disc,sunX,sunY,smooth((alt+.833)/1.4));
  place(phase,moonX,moonY,smooth((moonAlt+.83)/1.4)*smooth(lit/.015)*(1-.57*day));
  // A semicircle and a signed elliptical terminator, rotated toward the sun.
  const r=Math.abs(1-2*lit)*10;
  phase.querySelector('path').setAttribute('d','M0 -10A10 10 0 0 1 0 10A'+r.toFixed(3)+' 10 0 0 '+(lit>.5?1:0)+' 0 -10Z');
  phase.style.transform='translate(-50%,-50%) rotate('+Math.atan2(-above,right)+'rad)';
  disc.style.backgroundColor=alt<5?'#ffde97':'#fffdf1';
  const air=sky.querySelector('.air');
  air.style.background='radial-gradient(ellipse at '+sunX+'% '+horizon+'%,rgba(255,174,94,'+(.51*glow)+'),transparent 55%),'+
   'linear-gradient(rgba(60,40,47,'+(.20*glow)+'),rgba(252,145,67,'+(.17*glow)+')),rgba(174,209,255,'+(.065*moonshine)+')';
  return true;
 }
 get dark(){
  const reading=this.dynamic&&!this.override&&this.skyAt(this.now);
  if(reading)return reading[0]<-.833;
  const mode=this.override||((this.design.mode==='inherit')?this.s.theme.mode:this.design.mode);
  return mode==='sun'?solarDark(this.v,this.now,this.b.media.matches):mode==='dark'||(mode==='auto'&&this.b.media.matches);
 }
 get options(){return [...new Set([...Object.keys(extra),...(this.s.available||[])])];}
 seasonal(k){return this.s.ramadanVisible===false&&['ramadan','iftar_countdown','suhoor_wake'].includes(k);}
 hiddenForVisitor(k){
  const show=this.draft?this.share:this.s.share;
  return ['goal_progress','family_goal','journey','leaderboard','verse_plan','verse_next','focus'].includes(k)||
   (!show&&['profiles','fast_wake','verse_wake','suhoor_wake','tahajjud_wake'].includes(k));
 }
 get person(){return this.v.people?.[0]||{};}
 t(i){return labels[this.b.lang]?.[i]||labels.en[i];}
 nextIn(now=this.now){
  const left=Date.parse(this.v.next?.start)-now;
  if(!Number.isFinite(left)||left<0)return '—';
  const total=Math.ceil(left/60000),hours=Math.floor(total/60),minutes=total%60;
  const lang=this.b.lang;
  const hour=({nl:'uur',de:'Std.',ar:'س',ur:'گھنٹے',tr:'sa.',id:'jam'})[lang]||'h';
  const minute=({de:'Min.',ar:'د',ur:'منٹ',tr:'dk.',id:'mnt'})[lang]||'min.';
  const parts=[];
  if(hours)parts.push(hours+' '+hour);
  if(minutes||!hours)parts.push(minutes+' '+minute);
  return this.t(33)+' '+parts.join(lang==='nl'?' en ':' ');
 }
 can(k){
  if(this.s.publicView)return this.s.display.widgets.some(w=>w.kind===k);
  return extra[k]?this.s.modules?.includes(extra[k]):this.s.available?.includes(k);
 }
 label(k){
  const n={brand:'NoorHub',status:this.t(17),profiles:this.t(69),mode:this.t(16),live_makkah:'Makkah Live',
   live_madinah:'Madinah Live',radio:'Live Quran Radio',studio:'Quran Studio',fast_wake:this.t(20),verse_wake:this.t(21),
   calendar:this.t(18),leaderboard:this.t(19),arch:'Prayer Journey',friday:"Jumu’ah Experience"};
  return n[k]||this.b.label(k);
 }
 btn(cmd,text,value='',attrs=''){return `<button type="button" data-cmd="${cmd}" data-id="${value}" ${attrs}>${text}</button>`;}
 select(key,items,value,attrs=''){
  return `<select data-change="${key}" ${attrs}>${Object.entries(items).map(([id,name])=>`<option value="${this.esc(id)}" ${String(value)===id?'selected':''}>${this.esc(name)}</option>`).join('')}</select>`;
 }
 copyLayout(key){
  return this.layouts[key].filter(w=>this.can(w.kind)).map(w=>({...w}));
 }
 open(){
  if(!this.b.saveDesign)return;
  loadFonts();this.stop();this.preview=false;this.override=null;
  this.draft=this.s.display?.widgets?JSON.parse(JSON.stringify(this.s.display)):
   {layout:'panorama',theme:'inherit',mode:'inherit',widgets:this.copyLayout('panorama')};
  this.share=!!this.s.share;
  this.editor.reset();this.selected=null;
  this.b.render();
 }
 header(){
  if(!this.draft)return this.b.saveDesign?'<div class="external">'+this.btn('edit',this.b.words[8],'','class="primary"')+this.btn('full',this.t(53))+'</div>':'';
  if(this.preview)return '<div class="external">'+this.btn('preview',this.t(28))+this.btn('full',this.t(53))+'</div>';
  return '';
 }
 styleWidget(w){return `left:${w.x/10}%;top:${w.y/10}%;width:${w.w/10}%;height:${w.h/10}%`;}
 render(){
  const d=this.design,b=this.b;
  const next=JSON.stringify([this.s.date,this.s.values?.people,this.s.display]);
  if(this.lastPublic&&this.lastPublic!==next&&this.q('.sheet').open)this.q('.sheet').close();
  this.lastPublic=next;
  this.root.hidden=!this.active;b.toggleAttribute('studio',!!this.active);
  if(!this.active)return;
  if(!this.root.parentNode)b.shadowRoot.append(this.root);
  loadFonts();
  if(this.dragging)return;
  if(this.savedMode!==this.s.display?.mode){this.override=null;this.savedMode=this.s.display?.mode;}
  const saver=b.hasAttribute('data-saver'),visitor=saver||this.editor.visitor;
  const widgets=d.widgets.filter(w=>this.can(w.kind)&&(this.editing||!this.seasonal(w.kind))&&(!visitor||!this.hiddenForVisitor(w.kind)));
  if(visitor&&!widgets.length&&this.can('clock'))widgets.push(widget('clock',230,320,570,300));
  this.kinds=widgets.map(w=>w.kind);
  if(!this.kinds.includes('radio'))this.radio?.cancel();
  if(!this.kinds.includes('studio'))this.stopAudio();
  const live=this.live,playing=live?.current?.stream,viewer=live?.viewer;
  if(playing&&!this.kinds.includes(playing==='quran'?'live_makkah':'live_madinah'))live.close(false);
  this.root.classList.toggle('editing',this.editing);this.root.dataset.layout=d.layout;
  const html=widgets.map(w=>`<section class="widget ${this.editing&&w.kind===this.selected?'selected':''}" data-kind="${w.kind}" style="${this.styleWidget(w)}" tabindex="0" aria-label="${this.esc(this.label(w.kind))}">
  <div class="face ${w.look}" dir="${b.getAttribute('dir')}" ${this.editing?'inert':''}>${this.content(w.kind)}</div>${this.editing&&w.kind===this.selected?'<i class="handle"></i>':''}</section>`).join('');
  // The screensaver has no toolbar, alert strip or editor controls, even after a refresh.
  const controls=saver||!b.saveDesign||this.editing?'':this.btn('dismiss','×','',`class="exit-wide" aria-label="${this.esc(this.t(67))}"`);
  const stage=`<div class="stage${this.preview&&this.editor.portrait?' we-portrait':''}"${saver?'':' tabindex="0"'}><div class="sky"></div><div class="wash"></div>${html||this.t(48)}${controls}</div>`;
  const persistent=saver&&b.panel?.livePlayer?.saverBoard===b?b.panel.livePlayer:null;
  persistent?.parkInline();
  const scroll=this.q('.we-side')?.scrollTop||0;
  this.q('.workspace').innerHTML=saver?stage:this.editing?this.editor.render(stage):this.header()+'<div data-error role="alert"></div>'+stage;
  const side=this.q('.we-side');
  if(side&&!this.editor.top)side.scrollTop=scroll;
  this.editor.top=false;
  if(this.editor.dlg){
   if(!this.editing)this.editor.closeGallery(false);
   else this.editor.tiles();
  }
  persistent?.restoreInline();
  if(this.live?.viewer&&viewer)this.live.tile(playing)?.append(viewer);
  if(this.kinds.includes('studio')&&!this.reciters)this.catalog();
  else if(this.verse)this.readVerse();
  for(const kind of ['hadith','ayah'])if(this.kinds.includes(kind))b.loadReading(kind);
  this.paint();this.tick();
 }
 paint(){
  if(!this.active||!this.q('.sky'))return;
  const dark=this.dark,key=Object.hasOwn(themes,this.theme)?this.theme:'plain',s=this.root;
  s.dataset.theme=key;s.toggleAttribute('data-light',!dark);
  this.palette(s,key,dark);
  const sky=this.q('.sky');
  if(!this.paintSky(sky,key,this.now))sky.style.backgroundImage=this.editor.ground(key,dark);
  this.lastDark=dark;
  const orb=this.q('.orb');if(orb)orb.innerHTML=dark?sun:moon;
 }
 palette(s,key,dark){
  const colors=skins[key]?.[Number(dark)]||[dark?this.s.theme.dark_card||'#10241f':this.s.theme.light_card||'#f9f6ec',dark?'#fff':'#172520',dark?'#f0efd8':'#374438',dark?'#f9d79d':'#234433',dark?'#221a16':'#fff'];
  ['bg','fg','muted','ac','on'].forEach((name,i)=>s.style.setProperty('--w-'+name,colors[i]));
 }
 hijri(){
  const h=this.v.hijri;if(!h?.month)return '';
  const names='Muharram|Safar|Rabi I|Rabi II|Jumada I|Jumada II|Rajab|Sha’ban|Ramadan|Shawwal|Dhul Qa’dah|Dhul Hijjah'.split('|');
  const ar='محرم|صفر|ربيع الأول|ربيع الآخر|جمادى الأولى|جمادى الآخرة|رجب|شعبان|رمضان|شوال|ذو القعدة|ذو الحجة'.split('|');
  return [h.day,(['ar','ur'].includes(this.b.lang)?ar:names)[h.month-1],h.year].join(' ');
 }
 times(){
  const lookup=Object.fromEntries((this.v.prayers||[]).map(p=>[p.name,p.start]));
  lookup.shuruq=this.v.sunrise;
  return prayers.map(k=>({name:k,label:k==='shuruq'?(this.b.lang==='nl'?'Shoeroeq':this.b.word('sunrise')):this.b.prayer(k),start:lookup[k]}));
 }
 calendar(offset=0){
  const d=new Date(this.s.date+'T12:00Z'),start=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+offset,1));
  const fmt=(date,opts)=>new Intl.DateTimeFormat(this.b.lang,{...opts,timeZone:'UTC',calendar:'gregory'}).format(date);
  const n=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate();
  const weekdays=Array.from({length:7},(_,i)=>'<b>'+fmt(new Date(Date.UTC(2024,0,i+1)),{weekday:'narrow'})+'</b>');
  const days=Array.from({length:n},(_,i)=>`<span class="${!offset&&i+1===d.getUTCDate()?'today':''}" style="${i?'':'grid-column:'+((start.getUTCDay()+6)%7+1)}">${i+1}</span>`);
  return `<strong>${fmt(start,{month:'long',year:'numeric'})}</strong><div class="month">${weekdays.join('')}${days.join('')}</div>${offset?'':'<small class="secondary">'+this.hijri()+'</small>'}`;
 }
 ranking(){
  const players=(this.v.people||[]).filter(p=>p.points).sort((a,b)=>b.points[this.period]-a.points[this.period]);
  const rows=players.map((p,i)=>`<div class="person ${p===this.person?'mine':''}"><bdi>${players.findIndex(x=>x.points[this.period]===p.points[this.period])+1}. ${this.esc(p.name)}</bdi><b>${p.points[this.period]||0}</b></div>`);
  return `<strong>${this.t(19)} · ${this.t(38+periods.indexOf(this.period))}</strong><div class="inner">${rows.join('')||this.t(47)}</div>`;
 }
 wake(k){
  const value=this.v[k];
  let at=this.b.fmt(k==='verse_wake'?value?.time:value),sub='';
  if(k==='verse_wake'&&value?.time){
   const day=new Date(this.s.date+'T12:00Z');
   const now=new Intl.DateTimeFormat('en-GB',{timeZone:this.s.timezone,hour:'2-digit',minute:'2-digit'}).format(this.now);
   for(let i=0;i<8;i++){
    if((i||now<=value.time)&&value.days.includes((day.getUTCDay()+6)%7)){
     sub=i?day.toLocaleDateString(this.b.lang,{weekday:'long',timeZone:'UTC'}):this.t(68);break;
    }
    day.setUTCDate(day.getUTCDate()+1);
   }
  }else if(value)sub=this.b.day.format(new Date(value));
  return `<strong>${this.label(k)}</strong><div class="readout">${at}</div><small>${value?sub:this.t(37)}</small>`;
 }
 // A custom Jumu'ah time is a clock reading in the home's zone, including after a DST change.
 fridayInstant(){
  const time=this.v.friday;
  if(!/^\d\d:\d\d$/.test(time||''))return time;
  const day=Date.parse(this.s.date+'T00:00Z'),offset=(5-new Date(day).getUTCDay()+7)%7;
  const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:this.s.timezone,dateStyle:'short',timeStyle:'short',hourCycle:'h23'});
  for(const delta of [offset,offset+7]){
   const local=new Date(day+delta*86400000).toISOString().slice(0,10)+'T'+time+'Z';
   let at=Date.parse(local);if(!Number.isFinite(at))return;
   for(let i=0;i<2;i++)at+=Date.parse(local)-Date.parse(fmt.format(at).replace(' ','T')+'Z');
   if(at>=+this.now)return new Date(at).toISOString();
  }
 }
 metricCard(k,v=this.v){
  const e=this.esc,b=this.b,now=this.now;
  const tag='<strong>'+e(this.label(k))+'</strong>',none='<small>'+e(b.word('unscheduled'))+'</small>';
  const meter=(n,total)=>'<progress aria-label="'+e(this.label(k))+'" max="'+total+'" value="'+Math.min(total,n)+'"></progress>';
  const lines=arr=>'<div class="rows wall-agenda">'+arr.map(([name,time])=>'<div><bdi>'+e(name)+'</bdi><time>'+e(time)+'</time></div>').join('')+'</div>';
  switch(k){
   case 'dual_clock':return '<div class="twin"><div><small>'+e(b.word('local_time'))+'</small><bdi data-clock></bdi></div><div><small>Makkah</small><bdi data-makkah></bdi></div></div>';
   case 'day_ring':return '<div class="day-ring" data-day-ring><time dir="ltr"></time></div>';
   case 'moon_phase':{
    const sky=this.skyAt(now);
    if(!sky)return tag+none;
    const lit=clamp(sky[4],0,1),angle=Math.atan2(-sky[6],sky[5])*180/Math.PI;
    const path='M0 -43A43 43 0 0 1 0 43A'+Math.max(.01,Math.abs(1-2*lit)*43)+' 43 0 0 '+(lit>.5?1:0)+' 0 -43Z';
    return '<div class="phase"><svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="43" fill="#222b41" stroke="var(--w-ac)"/><path d="'+path+'" transform="rotate('+angle+')" fill="#ffe1a3"/></svg><div>'+tag+'<bdi class="readout">'+Math.round(lit*100)+'%</bdi></div></div>';
   }
   case 'hijri_progress':return tag+(v.hijriDays?'<div class="readout">'+e(this.hijri())+'</div>'+meter(v.hijri.day,v.hijriDays):none);
   case 'prayer_queue':return tag+(v.queue?.length?lines(v.queue.map(p=>[b.prayer(p.name)+(p.tomorrow?' · '+b.word('tomorrow'):''),b.fmt(p.start)])):none);
   case 'prayer_pair':return tag+(v.next?.start?'<div class="readout">'+e(b.prayer(v.next.name))+'</div>'+lines([['Adhan',b.fmt(v.next.start)],[b.label('iqama'),b.fmt(v.pair)]]):none);
   case 'sunset_left':case 'friday_left':{
    const stamp=k==='friday_left'?this.fridayInstant():v.sunset_left;
    return tag+(Date.parse(stamp)>=+now?'<div class="readout" dir="ltr" data-until="'+e(stamp)+'"></div><small>'+e(b.day.format(new Date(stamp)))+' · '+e(b.fmt(stamp))+'</small>':none);
   }
   case 'night_progress':{
    const [start,end]=(v.night_interval||[]).map(Date.parse);
    return tag+(end>start?'<div class="readout">'+b.fmt(start)+' – '+b.fmt(end)+'</div><progress aria-label="'+e(this.label(k))+'" data-span-start="'+start+'" data-span-end="'+end+'" max="1" value="0"></progress>':none);
   }
   case 'name_today':{
    const n=v.dailyName;
    return n?'<div class="name-day"><bdi lang="ar" dir="rtl">'+e(n.arabic)+'</bdi><bdi dir="ltr">'+e(n.latin)+'</bdi><small>'+e(n.meaning)+'</small></div>':tag+none;
   }
   case 'goal_progress':case 'family_goal':{
    const t=v[k];
    if(!t?.target)return tag+none;
    const fraction=clamp(t.total/t.target,0,1);
    return '<div class="goal-ring"><div class="day-ring" style="--done:'+fraction*100+'%"><bdi>'+Math.round(fraction*100)+'%</bdi></div><div><strong>'+e(t.title)+'</strong><bdi>'+e(t.total)+' / '+e(t.target)+' '+e(t.unit)+'</bdi></div></div>';
   }
   default:return null;
  }
 }
 weatherCard(k,data=this.v.weather){
  const word=id=>this.esc(this.b.word(id));
  if(!data)return '<div class="weather">'+word('weather_none')+'</div>';
  const type=({sunny:'sun','clear-night':'night',partlycloudy:'mix',cloudy:'cloud',fog:'fog',rainy:'rain',
   pouring:'rain',lightning:'storm','lightning-rainy':'storm',snowy:'snow','snowy-rainy':'sleet',
   hail:'hail',windy:'wind','windy-variant':'wind'})[data.condition]||'other';
  const cloud='M6 17a4 4 0 0 1 0-8 6 6 0 0 1 11.6 1A3.5 3.5 0 1 1 18 17Z';
  const path={mix:'M2 5l1 1M9 1v2m6 0-1 1M4 9a5 5 0 0 1 9-3',rain:'M8 20l-1 2m6-2-1 2m6-2-1 2',
   fog:'M6 20h12M9 23h7',storm:'M13 14l-3 5h4l-2 4',snow:'M9 20l2 2m0-2-2 2m6-2 2 2m0-2-2 2',
   hail:'M8 21h.1m4 0h.1m4 0h.1',sleet:'M8 20l-1 2m6-2 2 2m0-2-2 2'};
  const glyph=type==='sun'?sun:type==='night'?moon:type==='wind'?icon('M2 8h11a3 3 0 1 0-3-3M4 12h15a2 2 0 1 0-2-2M3 16h10a3 3 0 1 1-3 3'):icon(cloud+(path[type]||''));
  const fmt=new Intl.NumberFormat(this.b.lang,{maximumFractionDigits:1});
  const unit=this.esc(data.unit||'°');
  const line=(id,value,suffix)=>Number.isFinite(value)?'<div>'+word(id)+'<bdi>'+fmt.format(value)+suffix+'</bdi></div>':'';
  const detail=k==='weather_detail'?line('feels',data.feels,unit)+line('humidity',data.humidity,'%')+line('wind',data.wind,' '+this.esc(data.windUnit||'')):'';
  return '<div class="weather '+k.slice(8)+'">'+glyph+'<bdi>'+fmt.format(data.temp)+unit+'</bdi><span>'+word('wx_'+type)+'</span>'+detail+'</div>';
 }
 content(k){
  if(k.startsWith('weather_'))return this.weatherCard(k);
  const card=this.metricCard(k);
  if(card!==null)return card;
  if(k==='analog')return this.b.content(k);
  const v=this.v,b=this.b,e=this.esc;
  switch(k){
   case 'brand':return `<div class="brand"><img alt="" src="${asset('noorhub-mark.png')}">NoorHub</div>`;
   case 'date':return '<div class="date">'+e(b.day.format(this.now))+(this.hijri()?' · '+this.hijri():'')+'</div>';
   case 'clock':return '<div class="clock" dir="ltr" data-clock></div>';
   case 'next':return `<div class="next-label">${this.t(32)}</div><div class="next-row"><bdi>${b.prayer(v.next?.name)}</bdi><time>${b.fmt(v.next?.start)}</time><span data-minutes>${e(this.nextIn())}</span></div>`;
   case 'prayers':return '<div class="times">'+this.times().map(p=>`<div class="${v.next?.name===p.name?'active':''}"><span>${e(p.label)}</span><time>${b.fmt(p.start)}</time></div>`).join('')+'</div>';
   case 'status':return `<div class="status"><span>${speaker}${this.t(v.adhan?34:35)}</span><span>${v.iqama?.start?this.t(36)+' '+b.fmt(v.iqama.start):''}</span></div>`;
   case 'mode':return '<div class="orb">'+(this.dark?sun:moon)+'</div>';
   case 'profiles':{
    const name=this.person.name||this.t(15);
    return `<div class="bubble"><i>${e([...name][0])}</i><bdi>${e(name)}</bdi></div>`;
   }
   case 'arch':return '<svg class="arc" viewBox="0 0 510 235" aria-label="Prayer Journey"></svg>';
   case 'leaderboard':return this.ranking();
   case 'calendar':return this.calendar();
   case 'live_makkah':case 'live_madinah':{
    const ch=channels[k==='live_makkah'?0:1];
    return `<div class="livebox" style="background-image:url('${ch.image}')">${this.btn('live',play+ch.name,ch.stream,`class="noorhub-live-channel" data-value="${ch.stream}"`)}</div>`;
   }
   case 'studio':return this.studio();
   case 'radio':return `<strong>Live Quran Radio</strong><div class="inner">${this.select('station',stations,this.station,'aria-label="Radio"')}<div class="media-note" data-guide></div><div class="media-controls">${this.btn('radio',play,'','class="listen" aria-label="'+this.t(66)+'"')}</div></div>`;
   case 'fast_wake':case 'verse_wake':case 'tahajjud_wake':return this.wake(k);
   case 'friday':return `<strong>Jumu’ah Experience</strong><div class="readout">${b.fmt(v.friday)}</div><small class="secondary">Al-Kahf · ${b.fmt(v.kahf)}</small>`;
   default:return `<strong>${e(this.label(k))}</strong><div class="inner">${b.content(k)}</div>`;
  }
 }

 arc(svg,preview=false){
  const events=this.times(),now=+this.now;
  const [rise,set]=(this.v.sun||[]).map(Date.parse);
  const a=Date.parse(events[0].start),z=Date.parse(events[5].start);
  if(!(rise<set&&a<z&&events.every(e=>Number.isFinite(Date.parse(e.start))))){
   svg.innerHTML='<text x="255" y="115" text-anchor="middle">'+this.t(56)+'</text>';return;
  }
  if(!preview&&this.dynamic&&!this.override&&!this.skyAt(this.now)){
   const phases=events.map(p=>({name:p.name,at:Date.parse(p.start),day:this.s.date}));
   const f=PrayerSky.phase(phases,now,this.s.date)?.sky??(now-rise)/(set-rise);
   const stops=[[-.16,[25,38,78]],[-.04,[210,134,124]],[0,[255,194,116]],[.17,[133,188,234]],[.5,[74,157,226]],[.75,[245,211,149]],[.94,[255,155,72]],[1,[227,114,94]],[1.13,[21,35,83]]];
   const j=clamp(stops.filter(([p])=>f>=p).length-1,0,stops.length-2),[lo,c]=stops[j],[hi,d]=stops[j+1];
   this.q('.wash').style.backgroundColor='rgba('+c.map((v,i)=>Math.round(v+(d[i]-v)*clamp((f-lo)/(hi-lo),0,1))).join(',')+',.68)';
  }
  const point=f=>[42+426*f,172-540*f*(1-f)];
  const ts=events.map(p=>Date.parse(p.start));
  let i=clamp(ts.filter(t=>t<=now).length-1,0,4);
  const progress=clamp((i+(now-ts[i])/(ts[i+1]-ts[i]))/5,0,1);
  const [x,y]=point(progress);
  const path='M42 172 Q255 -98 468 172';
  svg.innerHTML=`<path d="${path}" fill="none" stroke="var(--w-fg)" opacity=".6" stroke-dasharray="3 5" stroke-width="2"/>
   <path d="${path}" fill="none" stroke="var(--w-ac)" pathLength="100" stroke-dasharray="${100*progress} 100" stroke-width="2.5"/>
   ${events.map((p,i)=>{const [cx,cy]=point(i/5);return `<g transform="translate(${cx} ${cy})"><circle r="5" stroke="var(--w-bg)" stroke-width="2" fill="var(--w-ac)"/><text text-anchor="middle" y="28">${this.esc(p.label)}</text><text text-anchor="middle" y="47">${this.b.fmt(p.start)}</text></g>`;}).join('')}
   <circle cx="${x}" cy="${y}" r="14" fill="var(--w-ac)" opacity=".3"/><circle cx="${x}" cy="${y}" r="8" fill="var(--w-ac)" stroke="var(--w-bg)" stroke-width="2"/>`;
 }
 async catalog(){
  if(this.loading||this.failed)return;
  this.loading=true;
  try{
   if(!customElements.get('assabile-koran-card')){
    if(window.NOORHUB_DEMO_LOAD)await window.NOORHUB_DEMO_LOAD('assabile-koran-card-v6.js');
    else await import('./cards/assabile-koran-card-v6.js');
   }
   this.reciters=customElements.get('assabile-koran-card').wallReciters();
   // Full-surah recordings may be incomplete. Individual verses cover all chapters.
   this.chapters=this.reciters.find(r=>r.tracks.length===114)?.tracks||this.reciters[0]?.tracks;
  }catch{this.failed=true;}finally{this.loading=false;}
  this.fillStudio();
 }
 fillStudio(){
  const target=this.q('[data-kind=studio] .face');
  if(target){target.innerHTML=this.studio();if(this.verse)this.readVerse();}
 }
 studio(){
  const reciter=this.reciters?.[this.voice];
  const list=a=>Object.fromEntries(a.map((x,i)=>[i,x.name]));
  const voices=this.verseVoices(),word=k=>this.esc(this.b.word(k));
  const options={0:this.b.word('whole')};
  for(let n=1;n<=this.verseCount();n++)options[n]=this.b.word('verse_pick')+' '+n;
  const label='aria-label="'+word('voice_pick')+'" class="studio-voice"';
  return '<strong>Quran Studio</strong><div class="inner">'+(!reciter?(this.failed?this.t(49):'…'):
   (this.verse?this.select('reader',voices,this.reader,label):this.select('voice',list(this.reciters),this.voice,label))+
   this.select('track',list(this.studioTracks()),this.track,'aria-label="Surah"')+
   this.select('verse',options,this.verse,'aria-label="'+word('verse_pick')+'"')+
   '<div class="ws-verse" dir="auto" tabindex="0"></div>'+
   '<div class="media-controls">'+this.btn('skip','◀','-1','aria-label="'+this.t(64)+'"')+
   this.btn('play',this.audio&&!this.audio.paused?pause:play,'','class="listen" aria-label="'+this.t(66)+'"')+this.btn('skip','▶','1','aria-label="'+this.t(63)+'"')+'</div><div class="media-note" data-elapsed></div>')+'</div>';
 }
 verseVoices(){
  const data=this.b.panel?.data,voices=data?.verse_reciters||{};
  if(!Object.hasOwn(voices,this.reader)){
   const preferred=data?.personal?.ayah_reciter||'Alafasy_128kbps';
   this.reader=Object.hasOwn(voices,preferred)?preferred:Object.keys(voices)[0];
  }
  return voices;
 }
 studioTracks(){
  return (this.verse?this.chapters:this.reciters?.[this.voice]?.tracks)||[];
 }
 verseCount(){
  const chapter=this.studioTracks()[this.track]?.number;
  return this.b.panel?.data?.verse_counts?.[chapter-1]||0;
 }
 async readVerse(){
  const target=this.q('[data-kind=studio] .ws-verse'),verse=this.verse,chapter=this.studioTracks()[this.track]?.number;
  if(!target||!chapter||!verse)return;
  try{
   if(!customElements.get('koran-vers-dag-card')){
    if(window.NOORHUB_DEMO_LOAD)await window.NOORHUB_DEMO_LOAD('koran-vers-dag-card-v4.js');
    else await import('./cards/koran-vers-dag-card-v4.js');
   }
   const [row]=await customElements.get('koran-vers-dag-card').studyVerses(chapter,verse,verse,this.b.lang);
   target.textContent=row.text+' · '+row.credit;
  }catch{target.textContent=this.b.word('unavailable');}
 }
 stepTrack(step,loop){
  const len=this.studioTracks().length;
  if(!len)return false;
  if(this.verse&&this.verse+step>=1&&this.verse+step<=this.verseCount())this.verse+=step;
  else{
   if(!loop&&this.track+step>=len)return false;
   this.track=(this.track+step+len)%len;
   if(this.verse)this.verse=step>0?1:this.verseCount();
  }
  this.fillStudio();return true;
 }
 playerHost(){
  const b=this.b,p=b.panel;
  return {shadowRoot:b.shadowRoot, get isConnected(){return b.isConnected;},data:b.state,
   _hass:p?._hass,demo:p?.demo,livePreview:p?.livePreview?.bind(p),enabled:id=>id===26&&this.kinds.includes('radio'),
   prioritizeLive:session=>{
    if(this.live?.session!==session)return;
    this.stopAudio();this.radio?.cancel();
    p?.prioritizeLive?.(session,this.live);
   },
   adhanPause:p?.adhanPause,trackListening:p?.trackListening?.bind(p)};
 }
 stopAudio(){
  const a=this.audio;this.audio=null;this.resumeAudio=null;
  if(a){a.onended=a.onerror=null;a.pause();a.removeAttribute('src');a.load();}
 }
 stop(){
  this.editor.closeGallery(false);
  this.live?.close(false);this.radio?.cancel();this.stopAudio();this.radio=null;this.live=null;
  this.held=false;this.q('.sheet')?.close();this.b.closeOverlay();
 }
 claimLocalAudio(audio){
  const panel=this.b.panel;
  if(!panel||!audio||audio.paused||panel.adhanPause?.active)return;
  // A widget can replace an inline stream already playing behind the idle screen.
  panel.livePlayer?.close(false);
  panel.masjid?.stop();
  for(const other of panel.adhanPause?.sources?.()||[])if(other!==audio&&!other.paused)other.pause();
 }
 async listen(){
  if(this.audio&&!this.audio.paused){this.audio.pause();this.tick();return;}
  if(this.b.panel?.adhanPause?.active)return;
  const row=this.studioTracks()[this.track];if(!row)return;
  this.live?.close(false);this.radio?.cancel();this.b.panel?.radio?.cancel();
  let url=row.url;
  if(this.verse){
   if(!Object.hasOwn(this.verseVoices(),this.reader)||!/^[-a-zA-Z0-9_]+$/.test(this.reader)||
      !Number.isInteger(this.verse)||this.verse<1||this.verse>this.verseCount())return;
   const digits=n=>String(n).padStart(3,'0');
   url='https://everyayah.com/data/'+this.reader+'/'+digits(row.number)+digits(this.verse)+'.mp3';
  }
  const audio=this.audio??=new Audio(url);
  const fail=()=>{if(this.audio===audio){this.stopAudio();this.note(this.t(49));}};
  audio.onerror=fail;
  audio.onended=()=>{if(audio!==this.audio)return;this.stopAudio();if(this.stepTrack(1,false))this.listen();else this.tick();};
  this.b.panel?.trackListening?.(audio,'listen');
  try{await audio.play();if(this.audio===audio)this.claimLocalAudio(audio);this.tick();}catch{fail();}
 }
 note(message){const el=this.q('[data-error]');if(el)el.textContent=message;}
 async tune(){
  const r=this.radio??=new RadioPlayer(this.playerHost(),k=>this.b.translateWall?.(k)||k);
  if(r.playing===this.station){r.cancel();this.tick();return;}
  this.stopAudio();this.live?.close(false);this.b.panel?.radio?.cancel();
  const key=this.station;this.note('');
  if(!r.current(key).track)await r.load(key);
  if(r!==this.radio||key!==this.station||!this.active)return;
  if(!r.current(key).track){this.note(this.t(49));return;}
  await r.play(key);if(this.radio===r&&r.playing===key)this.claimLocalAudio(r.audio);this.tick();
 }
 watch(key){
  const panel=this.b.panel;
  if(this.b.hasAttribute('data-saver')&&panel?.idleWall?.firstElementChild===this.b){
   this.stopAudio();this.radio?.cancel();
   panel.livePlayer.open(key,this.b);
   return;
  }
  this.live??=new LivePlayer(this.playerHost(),channels,k=>this.b.translateWall?.(k)||k);
  this.live.inlinePreference=true;this.live.lastKey=this.live.storageKey;
  this.live.open(key);
 }
 tick(){
  if(!this.active||this.root.hidden||!this.q('.stage'))return;
  if(this.dark!==this.lastDark)this.paint();
  else if(this.dynamic&&!document.hidden){
   const sky=this.q('.sky');
   if(sky.dataset.minute!==String(Math.floor(+this.now/60000))&&(sky.dataset.live||this.skyAt(this.now))&&!this.override)this.paint();
  }
  const now=this.now,etas=this.root.querySelectorAll('[data-minutes]');
  if(etas.length){
   const label=this.nextIn(now);
   for(const eta of etas)if(eta.textContent!==label)eta.textContent=label;
  }
  const arc=this.q('.arc');if(arc&&arc.dataset.time!==String(Math.floor(+now/60000))){
   arc.dataset.time=String(Math.floor(+now/60000));this.arc(arc);
  }
  const r=this.radio;
  const paused=!!this.b.panel?.adhanPause?.active;
  if(paused&&!this.held){
   this.held=true;
   if(this.live?.current&&this.live.viewer)this.live.holdForAdhan();
   r?.pauseForAdhan();
   if(this.audio&&!this.audio.paused){this.resumeAudio=this.audio;this.audio.pause();}
  }else if(!paused&&this.held){
   this.held=false;
   this.live?.resumeAfterAdhan();r?.resumeAfterAdhan();
   if(this.audio&&this.resumeAudio===this.audio)this.audio.play().catch(()=>this.note(this.t(49)));
   this.resumeAudio=null;
  }
  if(r?.playing&&!paused)r.tick();
  const info=this.q('[data-guide]');
  if(info){
   const item=r?.current(this.station).track;
   info.textContent=r?.note||[item?.title,item?.voice].filter(Boolean).join(' · ')||'Assabile';
  }
  const elapsed=this.q('[data-elapsed]');
  if(elapsed&&this.audio){
   const n=Math.floor(this.audio.currentTime);
   elapsed.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  }
  for(const [cmd,on] of [['radio',r?.playing],['play',this.audio&&!this.audio.paused]]){
   const button=this.q('[data-cmd="'+cmd+'"]');
   if(button&&button.dataset.on!==String(!!on)){
    button.innerHTML=on?pause:play;button.dataset.on=String(!!on);
    button.setAttribute('aria-label',this.t(on?(cmd==='radio'?70:65):66));
   }
  }
 }
 detail(k){
  if(k==='mode'){
   if(this.override&&this.dynamic)this.override=null;
   else this.override=this.dark?'light':'dark';
   this.paint();return;
  }
  if(k==='profiles'){
   if(!this.b.panel||this.b.hasAttribute('data-saver')||this.editor.visitor)return;
   this.b.exitBoard();
   this.b.panel.profilesUI.show('profile_switch');return;
  }
  const sheet=this.q('.sheet');
  let body;
  if(k==='leaderboard')body=periods.map((p,i)=>this.btn('period',this.t(i+38),p)).join('')+this.ranking();
  else if(k==='calendar')body=this.btn('month','‹',-1)+this.btn('month',this.t(68),0)+this.btn('month','›',1)+this.calendar(this.month);
  else if(k==='prayers'||k==='arch'||k==='next')body='<div class="rows">'+this.times().map(p=>'<div>'+this.esc(p.label)+'<time>'+this.b.fmt(p.start)+'</time></div>').join('')+'</div>';
  else if(k==='studio'||k==='radio'||k.startsWith('live_'))return;
  else if(k.startsWith('weather_'))body=this.weatherCard('weather_detail');
  else if(k==='brand'||k==='clock')return;
  else body=this.content(k);
  sheet.innerHTML='<h2>'+this.esc(this.label(k))+'</h2>'+body+this.btn('close',this.t(67));
  this.b.clocks();
  if(!sheet.open)sheet.showModal();
 }
 async click(event){
  if(event.target.closest('.nh-live-viewer'))return;
  const el=event.target.closest('[data-cmd]'),kind=event.target.closest('[data-kind]')?.dataset.kind;
  if(!el){
   if(this.editing||event.target.closest('button,select,input,.sheet'))return;
   if(kind){this.month=0;this.detail(kind);}
   return;
  }
  const {cmd,id}=el.dataset;
  if(this.saving)return;
  const d=this.draft;
  if(cmd==='edit'){this.open();return;}
  if(cmd==='full'){await this.b.action('fullscreen');return;}
  if(cmd==='dismiss'){await this.b.exitBoard();return;}
  if(cmd==='close'){this.q('.sheet').close();return;}
  if(cmd==='period'){this.period=id;this.detail('leaderboard');this.q('[data-kind=leaderboard] .face').innerHTML=this.ranking();return;}
  if(cmd==='month'){this.month=+id?this.month+Number(id):0;this.detail('calendar');return;}
  if(['live','radio','play'].includes(cmd)&&this.b.panel?.adhanPause?.active)return;
  if(cmd==='live'){this.watch(id);return;}
  if(cmd==='play'){this.listen();return;}
  if(cmd==='radio'){this.tune();return;}
  if(cmd==='skip'){
   const playing=this.audio&&!this.audio.paused;this.stopAudio();
   this.stepTrack(Number(id),true);
   if(playing)this.listen();return;
  }
  if(!d)return;
  const ed=this.editor;
  if(cmd==='gallery'){ed.openGallery();return;}
  if(cmd==='undo'){ed.goBack();return;}
  if(cmd==='tool'){ed.tab=id;ed.top=true;ed.exact=false;this.selected=null;}
  if(cmd==='grid')ed.grid=!ed.grid;
  if(cmd==='format')ed.portrait=id==='portrait';
  if(cmd==='choose'){ed.top=true;this.selected=id;ed.exact=false;}
  if(['template','theme','size','front','remove'].includes(cmd))ed.remember();
  const w=d.widgets.find(w=>w.kind===this.selected);
  if(cmd==='preview'||cmd==='visitor'){this.stop();ed.visitor=cmd==='visitor';this.preview=!this.preview;this.override=null;}
  if(cmd==='cancel'){this.stop();ed.reset();this.draft=null;this.override=null;this.preview=false;}
  if(cmd==='template'){
   d.layout=id;d.widgets=ed.template(id);this.selected=null;
  }
  if(cmd==='theme')d.theme=id;
  if(cmd==='size'&&w){
   const [width,height]=sizes[w.kind]||[300,225],factor=[.72,1,1.4][id];
   w.w=clamp(Math.round(width*factor),45,1000);w.h=clamp(Math.round(height*factor),45,1000);this.fit(w);
  }
  if(cmd==='front'&&w){d.widgets.splice(d.widgets.indexOf(w),1);d.widgets.push(w);}
  if(cmd==='remove')this.remove(this.selected);

  if(cmd==='save'){
   if(!d.widgets.some(w=>this.can(w.kind))){this.note(this.t(58));return;}
   this.saving=true;
   const display=d;
   try{
    if(!await this.b.saveDesign(display,this.share))throw Error();
    if(this.draft!==display)return;
    this.s.display=display;this.s.share=this.share;this.draft=null;this.override=null;ed.reset();
   }catch{this.note(this.b.words[22]);return;}finally{this.saving=false;}
  }
  this.b.render();
 }
 remove(k){
  this.draft.widgets=this.draft.widgets.filter(w=>w.kind!==k);
  this.selected=null;this.editor.exact=false;
 }
 change(el){
  const k=el.dataset.change,v=el.value;
  if(k==='station'){this.radio?.cancel();this.station=v;this.tick();return;}
  if(['voice','track','verse','reader'].includes(k)){
   const chapter=this.studioTracks()[this.track].number;
   this.stopAudio();
   if(k==='reader')this.reader=v;
   else this[k]=+v;
   if(k==='verse'&&!this.verse&&!this.studioTracks().some(row=>row.number===chapter)){
    const available=this.reciters.findIndex(r=>r.tracks.some(row=>row.number===chapter));
    if(available>=0)this.voice=available;
   }
   if(k==='voice'||k==='verse')this.track=Math.max(0,this.studioTracks().findIndex(row=>row.number===chapter));
   if(k==='track'&&this.verse)this.verse=1;
   this.fillStudio();return;
  }
  if(!k||!this.editing||this.saving)return;
  const w=this.draft.widgets.find(w=>w.kind===this.selected);
  this.editor.remember();
  if(k==='share')this.share=el.checked;
  if(k==='mode')this.draft.mode=v;
  if(k==='dynamic')this.draft.dynamic=el.checked;
  if(k==='arch'){
   if(el.checked&&this.can('arch')&&!this.draft.widgets.some(item=>item.kind==='arch'))this.draft.widgets.push(this.editor.proposal('arch'));
   else if(!el.checked)this.remove('arch');
  }
  if(k==='look'&&w)w.look=v;
  if(w&&['x','y','w','h'].includes(k)){this.editor.exact=true;w[k]=clamp(Math.round(Number(v)*10),['w','h'].includes(k)?45:0,1000);this.fit(w);}
  this.b.render();
  this.q('[data-change="'+k+'"]')?.focus({preventScroll:true});
 }
 fit(w){w.x=clamp(w.x,0,1000-w.w);w.y=clamp(w.y,0,1000-w.h);}
 begin(e){
  const el=e.target.closest('.widget');
  if(this.editor.dlg||!this.editing||!el||!e.isPrimary||e.button!==0||this.saving)return;
  e.preventDefault();this.selected=el.dataset.kind;
  this.editor.tab='widgets';this.editor.top=true;this.editor.exact=false;
  const item=this.draft.widgets.find(w=>w.kind===this.selected);
  const rect=this.q('.stage').getBoundingClientRect();
  this.dragging={id:e.pointerId,item,el,start:{...item},x:e.clientX,y:e.clientY,resize:e.target.matches('.handle'),rect};
  el.setPointerCapture(e.pointerId);
 }
 drag(e){
  const a=this.dragging;if(!a||e.pointerId!==a.id)return;
  const {item,start,rect}=a;
  const dx=Math.round(1000*(e.clientX-a.x)/rect.width),dy=Math.round(1000*(e.clientY-a.y)/rect.height);
  if(!a.moved){
   if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<3)return;
   this.editor.remember();a.moved=true;
  }
  const snap=n=>this.editor.grid?Math.round(n/50)*50:n;
  if(a.resize){item.w=clamp(snap(start.w+dx),45,1000-start.x);item.h=clamp(snap(start.h+dy),45,1000-start.y);}
  else{item.x=snap(start.x+dx);item.y=snap(start.y+dy);this.fit(item);}
  a.el.style.cssText=this.styleWidget(item);
 }
 drop(){
  if(!this.dragging)return;
  this.dragging=null;this.b.render();
  this.q('[data-kind="'+this.selected+'"]')?.focus({preventScroll:true});
 }
 key(e){
  const k=e.target.dataset.kind;if(!k||this.editor.dlg||this.saving)return;
  if(!this.editing){if(e.key==='Enter'||e.key===' '){e.preventDefault();this.detail(k);}return;}
  const arrows={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
  if(!arrows[e.key]&&e.key!=='Enter')return;
  e.preventDefault();this.editor.tab='widgets';this.selected=k;
  if(e.key!=='Enter')this.editor.remember();
  const w=this.draft.widgets.find(u=>u.kind===k),[dx,dy]=arrows[e.key]||[0,0];
  if(e.shiftKey){w.w=clamp(w.w+dx*5,45,1000-w.x);w.h=clamp(w.h+dy*5,45,1000-w.y);}
  else{w.x+=dx*5;w.y+=dy*5;this.fit(w);}
  this.b.render();this.q('[data-kind="'+k+'"]')?.focus({preventScroll:true});
 }
}
