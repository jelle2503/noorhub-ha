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
 free:[widget('clock',45,92,400,216),widget('date',50,315,500,78)]
});
const extra={brand:17,status:1,profiles:17,mode:17,live_makkah:17,live_madinah:17,radio:26,studio:3,fast_wake:15,verse_wake:27,calendar:6,leaderboard:25,arch:1};
const labels={
 de:'Panorama|Gebetsbogen|Hören|Familie|Frei|NoorHub folgen|Hell|Dunkel|Gerät|Sonne|Transparent|Glas|Deckend|Kompakt|Breit|Mein Profil|Tag / Nacht|Adhan und Iqama|Kalender|Familienrangliste|Sunna-Wecker|Koranwecker|Layout|Hintergrund|Anzeige|Widget hinzufügen|Stil|Vorschau|Zurück|Klassisches Layout|Meinen Namen, meine Weckzeiten und meine Gesamtpunkte für die ausgewählten Widgets auf dem gekoppelten Wandtablet freigeben.|Keine freigegebenen Profile|Nächstes Gebet|in|Adhan an|Adhan aus|Iqama um|Kein Wecker|Tag|Woche|Monat|Gesamt|Fertig|Anpassen|Widget wählen|Nach vorne|Verschiebe die Widgets in der Vorschau und ändere ihre Größe.|Kein aktiver Wettbewerb|Keine Widgets verfügbar|Audio nicht verfügbar|Klein|Mittel|Groß|Vollbild|Widgets|Einstellungen|Keine Zeiten verfügbar|Für alle am Wanddisplay sichtbar|Wähle vor dem Speichern ein sichtbares Widget.|Unter Module aktivieren|Von Sonnenaufgang bis Sonnenuntergang. Ohne Sonnendaten folgt das Display dem Gerät.|Kein geteilter Wecker|Standardgröße|Weiter|Zurück|Pause|Abspielen|Schließen|Heute|Profil wechseln|Stopp|Ein anderes Layout ändert nur die Vorschau, bis du speicherst.|Dynamischer Himmel · Sonne und Mond|Das Licht folgt dem Standort von Home Assistant. Die Gebetszeiten bleiben gleich.|Keine Himmelsdaten verfügbar. Die normale Anzeige bleibt aktiv.'.split('|'),
 fr:'Panorama|Arc des prières|Écouter|Famille|Libre|Suivre NoorHub|Clair|Sombre|Appareil|Soleil|Transparent|Verre|Opaque|Compact|Large|Mon profil|Jour / nuit|Adhan et iqama|Calendrier|Classement familial|Réveil du jeûne|Réveil coranique|Disposition|Fond|Affichage|Ajouter un widget|Style|Aperçu|Retour|Disposition classique|Partager mon nom, mes réveils et mes points sur la tablette murale associée pour les widgets choisis.|Aucun profil partagé|Prochaine prière|dans|Adhan activé|Adhan désactivé|Iqama à|Aucun réveil|Jour|Semaine|Mois|Total|Terminé|Personnaliser|Choisir un widget|Premier plan|Déplacez et redimensionnez les widgets dans l’aperçu.|Aucune compétition en cours|Aucun widget disponible|Audio indisponible|Petit|Moyen|Grand|Plein écran|Widgets|Réglages|Horaires indisponibles|Visible par tous sur cet écran|Sélectionnez un widget visible avant d’enregistrer.|Activer dans Modules|Du lever au coucher du soleil. Sans ces données, l’écran suit l’appareil.|Aucun réveil partagé|Taille par défaut|Suivant|Précédent|Pause|Lecture|Fermer|Aujourd’hui|Changer de profil|Arrêter|La disposition enregistrée est conservée jusqu’au prochain enregistrement.|Ciel dynamique · soleil et lune|La lumière suit le lieu configuré dans Home Assistant. Les prières gardent leurs horaires.|Données indisponibles. L’affichage habituel reste actif.'.split('|'),
 es:'Panorama|Arco de oración|Escuchar|Familia|Libre|Seguir NoorHub|Claro|Oscuro|Dispositivo|Sol|Transparente|Cristal|Opaco|Compacto|Ancho|Mi perfil|Día / noche|Adhan e iqama|Calendario|Clasificación familiar|Alarma de ayuno|Alarma del Corán|Diseño|Fondo|Vista|Añadir widget|Estilo|Vista previa|Volver|Diseño clásico|Compartir mi nombre, mis alarmas y mi puntuación en la tableta vinculada para los widgets elegidos.|No hay perfiles compartidos|Siguiente oración|en|Adhan activo|Adhan inactivo|Iqama a las|Sin alarma|Día|Semana|Mes|Total|Listo|Personalizar|Elegir widget|Traer al frente|Mueve y cambia el tamaño de los widgets en la vista previa.|Sin competición activa|No hay widgets disponibles|Audio no disponible|Pequeño|Mediano|Grande|Pantalla completa|Widgets|Ajustes|Horarios no disponibles|Visible para todos en esta pantalla|Elige un widget visible antes de guardar.|Activar en Módulos|Del amanecer al ocaso. Sin estos datos, la pantalla sigue al dispositivo.|Sin alarmas compartidas|Tamaño original|Siguiente|Anterior|Pausar|Reproducir|Cerrar|Hoy|Cambiar de perfil|Detener|El cambio solo modifica la vista previa hasta que guardes.|Cielo dinámico · sol y luna|La luz sigue la ubicación de Home Assistant sin cambiar las horas de oración.|Sin datos del cielo. Se mantiene la vista habitual.'.split('|'),
 tr:'Panorama|Namaz yayı|Dinle|Aile|Serbest|NoorHub’ı izle|Açık|Koyu|Cihaz|Güneş|Şeffaf|Cam|Opak|Kompakt|Geniş|Profilim|Gündüz / gece|Ezan ve kamet|Takvim|Aile sıralaması|Sünnet orucu alarmı|Kur’an alarmı|Düzen|Arka plan|Görünüm|Widget ekle|Stil|Önizleme|Geri|Klasik düzen|Seçtiğim widget’lar için adımı, alarm saatlerimi ve puan toplamlarımı bağlı duvar tabletiyle paylaş.|Paylaşılan profil yok|Sonraki namaz|kalan|Ezan açık|Ezan kapalı|Kamet|Alarm yok|Gün|Hafta|Ay|Toplam|Bitti|Özelleştir|Widget seç|Öne getir|Önizlemede widget’ları taşıyın ve boyutlarını değiştirin.|Aktif yarışma yok|Kullanılabilir widget yok|Ses kullanılamıyor|Küçük|Orta|Büyük|Tam ekran|Widget’lar|Ayarlar|Saatler kullanılamıyor|Bu ekranda herkes görebilir|Kaydetmeden önce görünür bir widget seçin.|Modüller bölümünden açın|Gün doğumundan gün batımına kadar. Veri yoksa cihazın ayarı kullanılır.|Paylaşılan alarm yok|Varsayılan boyut|Sonraki|Önceki|Duraklat|Oynat|Kapat|Bugün|Profil değiştir|Durdur|Kaydedene kadar sadece önizleme değişir.|Dinamik gökyüzü · güneş ve ay|Işık Home Assistant konumunu izler. Namaz vakitleri değişmez.|Gökyüzü verisi yok. Normal görünüm etkin.'.split('|'),
 id:'Panorama|Busur salat|Dengarkan|Keluarga|Bebas|Ikuti NoorHub|Terang|Gelap|Perangkat|Matahari|Transparan|Kaca|Solid|Ringkas|Lebar|Profil saya|Siang / malam|Azan dan ikamah|Kalender|Peringkat keluarga|Alarm puasa sunah|Alarm Al-Qur’an|Tata letak|Latar|Tampilan|Tambah widget|Gaya|Pratinjau|Kembali|Tata letak klasik|Bagikan nama, jam alarm dan jumlah poin saya ke tablet dinding yang terhubung untuk widget yang dipilih.|Tidak ada profil yang dibagikan|Salat berikutnya|dalam|Azan aktif|Azan nonaktif|Ikamah pukul|Tidak ada alarm|Hari|Minggu|Bulan|Total|Selesai|Sesuaikan|Pilih widget|Ke depan|Geser dan ubah ukuran widget di pratinjau.|Tidak ada kompetisi aktif|Widget tidak tersedia|Audio tidak tersedia|Kecil|Sedang|Besar|Layar penuh|Widget|Pengaturan|Waktu tidak tersedia|Terlihat oleh semua orang di layar ini|Pilih widget yang terlihat sebelum menyimpan.|Aktifkan di Modul|Dari matahari terbit hingga terbenam. Tanpa data matahari, layar mengikuti perangkat.|Tidak ada alarm yang dibagikan|Ukuran standar|Berikutnya|Sebelumnya|Jeda|Putar|Tutup|Hari ini|Ganti profil|Hentikan|Perubahan hanya berlaku di pratinjau hingga disimpan.|Langit dinamis · matahari dan bulan|Cahaya mengikuti lokasi Home Assistant tanpa mengubah jadwal salat.|Data langit tidak tersedia. Tampilan biasa tetap aktif.'.split('|'),
 ur:'پینوراما|نماز کی قوس|سنیں|خاندان|آزاد|NoorHub کے مطابق|روشن|تاریک|آلہ|سورج|شفاف|شیشہ|ٹھوس|مختصر|چوڑا|میری پروفائل|دن / رات|اذان اور اقامت|کیلنڈر|خاندانی درجہ بندی|سنت روزے کا الارم|قرآن کا الارم|ترتیب|پس منظر|نمائش|ویجٹ شامل کریں|انداز|پیش منظر|واپس|کلاسیکی ترتیب|منتخب ویجٹس کے لیے میرا نام، الارم کے اوقات اور کل پوائنٹس منسلک وال ٹیبلیٹ پر دکھائیں۔|کوئی مشترکہ پروفائل نہیں|اگلی نماز|باقی|اذان فعال|اذان بند|اقامت|کوئی الارم نہیں|دن|ہفتہ|مہینہ|کل|مکمل|تبدیلی کریں|ویجٹ منتخب کریں|آگے لائیں|پیش منظر میں ویجٹس منتقل کریں اور ان کا سائز بدلیں۔|فعال مقابلہ نہیں|کوئی ویجٹ دستیاب نہیں|آڈیو دستیاب نہیں|چھوٹا|درمیانہ|بڑا|پوری سکرین|ویجٹس|ترتیبات|اوقات دستیاب نہیں|اس سکرین پر سب دیکھ سکتے ہیں|محفوظ کرنے سے پہلے ایک نظر آنے والا ویجٹ منتخب کریں۔|ماڈیولز میں فعال کریں|طلوع سے غروب تک۔ ڈیٹا نہ ہو تو آلے کی ترتیب استعمال ہوتی ہے۔|کوئی مشترکہ الارم نہیں|اصل سائز|اگلا|پچھلا|توقف|چلائیں|بند کریں|آج|پروفائل بدلیں|روکیں|محفوظ کرنے تک تبدیلی صرف پیش منظر میں نظر آتی ہے۔|متحرک آسمان · سورج اور چاند|روشنی ہوم اسسٹنٹ کے مقام کے مطابق ہے۔ نماز کے اوقات نہیں بدلتے۔|آسمان کی معلومات دستیاب نہیں۔ عام منظر فعال ہے۔'.split('|'),
 nl:['Panorama','Gebedsboog','Luisteren','Gezin','Vrij','Volg NoorHub','Licht','Donker','Apparaat','Zon','Transparant','Glas','Effen','Compact','Breed','Mijn profiel','Dag / nacht','Adhan en iqama','Kalender','Gezinscompetitie','Sunnah-wekker','Koranwekker','Indeling','Achtergrond','Weergave','Voeg widget toe','Stijl','Voorbeeld','Terug','Klassieke indeling','Deel mijn naam, wektijden en puntentotalen met de gekoppelde wandtablet voor de gekozen widgets.','Geen gedeelde profielen','Volgend gebed','nog','Adhan aan','Adhan uit','Iqama om','Geen wekker','Dag','Week','Maand','Totaal','Gereed','Zelf aanpassen','Kies een widget','Voorgrond','Verplaats en vergroot widgets op het voorbeeld.','Geen actieve competitie','Geen beschikbare widgets','Audio niet beschikbaar','Klein','Middel','Groot','Volledig scherm','Widgets','Instellingen','Geen tijden beschikbaar','Voor iedereen op het wanddisplay','Kies een zichtbare widget om de indeling op te slaan.','Inschakelen bij Modules','Zonsopkomst tot zonsondergang. Zonder zongegevens volgt het scherm je apparaat.','Geen gedeelde wekker','Standaardmaat','Volgende','Vorige','Pauzeren','Afspelen','Sluiten','Vandaag','Wissel profiel','Stoppen','Een ander ontwerp vervangt je voorbeeld. Je opgeslagen indeling blijft behouden tot je opslaat.','Dynamische hemel · zon en maan','Volgt de locatie van Home Assistant en bepaalt de lichtstand. De gebedstijden blijven gelijk.','Geen actuele hemelgegevens. De gewone weergave blijft actief.'],
 en:['Panorama','Prayer arc','Listen','Family','Free','Follow NoorHub','Light','Dark','Device','Sun','Transparent','Glass','Solid','Compact','Wide','My profile','Day / night','Adhan and iqama','Calendar','Family leaderboard','Sunnah alarm','Quran alarm','Layout','Background','Appearance','Add widget','Style','Preview','Back','Classic layout','Share my name, alarm times and point totals with the paired wall tablet for selected widgets.','No shared profiles','Next prayer','in','Adhan on','Adhan off','Iqama at','No alarm','Day','Week','Month','All time','Done','Customize','Choose a widget','Bring forward','Drag and resize widgets on the preview.','No active competition','No widgets available','Audio unavailable','Small','Medium','Large','Full screen','Widgets','Settings','Times unavailable','Shared with everyone on this display','Choose a visible widget before saving.','Enable in Modules','From sunrise to sunset. Without solar data, the screen follows your device.','No shared alarm','Default size','Next','Previous','Pause','Play','Close','Today','Switch profile','Stop','Changing layouts replaces the preview. Your saved layout is kept until you save.','Dynamic sky · sun and moon','Uses the Home Assistant location to set the light. Prayer times stay unchanged.','Sky data unavailable. Using the regular appearance.'],
 ar:['بانوراما','قوس الصلاة','استماع','العائلة','حر','اتبع نورهب','فاتح','داكن','الجهاز','الشمس','شفاف','زجاج','مصمت','مضغوط','عريض','ملفي','ليل / نهار','الأذان والإقامة','التقويم','ترتيب العائلة','منبه الصيام','منبه القرآن','تخطيط','خلفية','مظهر','أضف أداة','نمط','معاينة','رجوع','التخطيط الكلاسيكي','مشاركة اسمي وأوقات التنبيه ومجموع النقاط مع شاشة الحائط للأدوات المحددة.','لا توجد ملفات مشتركة','الصلاة القادمة','بعد','الأذان مفعّل','الأذان متوقف','الإقامة','لا منبه','اليوم','الأسبوع','الشهر','المجموع','تم','تخصيص','اختر أداة','إلى الأمام','حرّك الأدوات وغيّر حجمها.','لا منافسة نشطة','لا أدوات متاحة','الصوت غير متاح','صغير','متوسط','كبير','ملء الشاشة','الأدوات','الإعدادات','الأوقات غير متاحة','مشترك مع الجميع على الشاشة','اختر أداة ظاهرة للحفظ.','تفعيل من الوحدات','من شروق الشمس إلى غروبها أو حسب الجهاز عند غياب البيانات.','لا منبهات مشتركة','الحجم الافتراضي','التالي','السابق','إيقاف مؤقت','تشغيل','إغلاق','اليوم','تبديل الملف','إيقاف','يؤدي تغيير التخطيط إلى استبدال المعاينة فقط حتى الحفظ.','سماء متحركة · الشمس والقمر','يعتمد الضوء على موقع المنزل. لا تتغير مواقيت الصلاة.','بيانات السماء غير متاحة. يُستخدم المظهر العادي.']
};
const revertPrompt={
 nl:'Terug naar de klassieke indeling? Je opgeslagen ontwerp van Wall Display 2.0 wordt vervangen.',
 en:'Return to the classic layout? This replaces your saved Wall Display 2.0 design.',
 de:'Zurück zum klassischen Layout? Dein gespeichertes Design für Wall Display 2.0 wird ersetzt.',
 ar:'هل تريد العودة إلى التخطيط الكلاسيكي؟ سيحل محل تصميم Wall Display 2.0 المحفوظ.',
 fr:'Revenir à la disposition classique ? Votre disposition Wall Display 2.0 sera remplacée.',
 es:'¿Volver al diseño clásico? Se sustituirá tu diseño guardado de Wall Display 2.0.',
 tr:'Klasik düzene dönülsün mü? Kaydedilen Wall Display 2.0 düzeni değiştirilecek.',
 id:'Kembali ke tata letak klasik? Desain Wall Display 2.0 yang tersimpan akan diganti.',
 ur:'کلاسیکی ترتیب پر واپس جائیں؟ اس سے وال ڈسپلے 2.0 کا محفوظ ڈیزائن بدل جائے گا۔'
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
const sizes={mode:[63,100],profiles:[146,97],clock:[414,206],date:[475,75],next:[485,148],status:[906,90],prayers:[905,142],arch:[480,340],brand:[190,69],calendar:[292,355],leaderboard:[300,340],hadith:[356,344],studio:[312,275],radio:[312,275],live_makkah:[302,279],live_madinah:[302,279]};
const style=`
:host([studio]){padding:0;isolation:isolate}
:host([studio])>.canvas,:host([studio])>.tools,:host([studio])>.library,:host([studio])>.inspector,:host([studio])>p:empty{display:none!important}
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
:host(:fullscreen) .ws:not(.editing) .stage,:host([paired]) .ws .stage{border-radius:0;height:100vh;height:100dvh;aspect-ratio:auto}
:host(:fullscreen) .ws:not(.editing) .external,:host([paired]) .ws .external{display:none}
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
.ws .face.compact .secondary,.ws .face.compact .passage,.ws .face.compact .studio-voice{display:none}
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
.ws [data-kind=studio] .inner{display:grid;grid-template-columns:1fr 1fr;align-items:center}
.ws [data-kind=studio] .inner select,.ws [data-kind=studio] .inner .media-controls{grid-column:1/-1}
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
.ws .stage-actions{position:absolute;top:0;inset-inline-end:0;z-index:6;padding:.5rem;display:flex;gap:.5rem;background:var(--w-bg);border-radius:0 0 0 12px}
.ws .stage-actions button{background:var(--w-bg);color:var(--w-fg)}
@media(prefers-reduced-motion:reduce){.ws .wash{transition:none}}
@container(max-width:650px){.ws .scenes{grid-template-columns:repeat(3,minmax(0,1fr))}.ws .panel{padding:.75rem}.ws .external b{width:100%}}
@media(orientation:portrait){
 :host([paired]) .ws:not(.editing) .stage,:host(:fullscreen) .ws:not(.editing) .stage{height:auto;min-height:100dvh;display:flex;flex-direction:column;padding:4vw;gap:2vw;aspect-ratio:auto}
 :host(:is([paired],:fullscreen)) .ws:not(.editing) .widget{position:relative;width:100%!important;height:clamp(72px,33vw,250px)!important;inset:auto!important}
 :host(:is([paired],:fullscreen)) .ws:not(.editing) :is(.widget[data-kind=brand],.widget[data-kind=mode],.widget[data-kind=profiles],.widget[data-kind=date],.widget[data-kind=status]){height:60px!important}
 :host(:is([paired],:fullscreen)) .ws:not(.editing) .widget[data-kind=clock]{height:38vw!important}
 :host(:is([paired],:fullscreen)) .ws:not(.editing) .widget[data-kind=prayers]{height:18vw!important}
 :host(:is([paired],:fullscreen)) .ws:not(.editing) .widget[data-kind=calendar]{height:65vw!important}
 :host(:is([paired],:fullscreen)) .ws:not(.editing) .sky{background-position:72% 50%;bottom:auto;height:56vh;mask-image:linear-gradient(black 70%,transparent)}
}
`;

export class WallStudio {
 static sunName=lang=>(labels[lang]||labels.en)[9];
 static scene=scene;
 static loadFonts=loadFonts;
 constructor(board,escape,panorama){
  this.layouts=templates(panorama);
  this.b=board;this.esc=escape;this.station='all';this.voice=0;this.track=0;this.period='week';this.member=0;
  this.root=document.createElement('section');
  this.root.className='ws';this.root.hidden=true;
  this.root.innerHTML='<style>'+style+'</style><div class="workspace"></div><dialog class="sheet"></dialog>';
  this.q=s=>this.root.querySelector(s);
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
 get person(){return this.v.people?.[this.member]||this.v.people?.[0]||{};}
 t(i){return labels[this.b.lang]?.[i]||labels.en[i];}
 can(k){
  if(this.s.paired)return this.s.display.widgets.some(w=>w.kind===k);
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
  this.selected=this.draft.widgets[0]?.kind;
  this.b.render();
 }
 header(){
  const title='<b>Wall Display 2.0</b>';
  if(!this.draft)return '<div class="external">'+title+(this.b.save?this.btn('edit',this.b.words[8]):'')+this.btn('full',this.t(53))+'</div>';
  if(this.preview)return '<div class="external">'+title+this.btn('preview',this.t(28))+this.btn('full',this.t(53))+'</div>';
  const d=this.draft;
  const followsSky=this.dynamic&&this.skyAt(this.now);
  const opts=Object.fromEntries(modes.map((k,i)=>[k,this.t(5+i)]));
  const buttons=['inherit',...Object.keys(themes)].map(k=>{
   const disabled=k!=='inherit'&&!this.s.allowed?.includes(k);
   const img=k==='inherit'?(themes[this.s.theme.preset]?this.s.theme.preset:''):k;
   return this.btn('theme',`<i style="${artwork.has(img)?'background-image:url('+scene(img,this.dark)+')':''}"></i>${themes[k]||this.t(5)}${disabled?' · Plus':''}`,k,`aria-pressed="${d.theme===k}" ${disabled?'disabled':''}`);
  }).join('');
  return `<div class="external">${title}${this.btn('cancel',this.b.words[10])}${this.btn('preview',this.t(27))}${this.btn('save',this.b.words[9],'','class="primary"')}</div>
  <div class="panel"><div class="row2"><strong>${this.t(22)}</strong>${Object.keys(this.layouts).map((key,i)=>this.btn('template',this.t(i),key,'class="pick" aria-pressed="'+(d.layout===key)+'"')).join('')}</div>
  <small>${this.t(71)}</small><div class="scenes">${buttons}</div>
  <div class="control"><label>${this.t(24)}${this.select('mode',opts,followsSky?'sun':d.mode,followsSky?'disabled':'')}</label>
  <label>${this.t(25)}${this.select('add',{'':'＋ '+this.t(25),...Object.fromEntries(this.options.filter(k=>!d.widgets.some(w=>w.kind===k)).map(k=>[k,this.label(k)+(this.can(k)?'':' · '+this.t(59))]))},'')}</label>
  <label>${this.t(54)}${this.select('selected',Object.fromEntries(d.widgets.map(w=>[w.kind,this.label(w.kind)])),this.selected)}</label></div>
  ${d.mode==='sun'?'<small>'+this.t(60)+'</small>':''}
  <div class="sky-choice"><label class="tick"><input data-change="arch" type="checkbox" ${this.can('arch')?'':'disabled'} ${d.widgets.some(w=>w.kind==='arch')?'checked':''}> Prayer Journey · ${this.t(1)}</label>
  <label class="tick"><input data-change="dynamic" type="checkbox" ${this.dynamic?'checked':''}>${this.t(72)}</label></div>
  ${this.dynamic?'<small>'+this.t(this.skyAt(this.now)?73:74)+'</small>':''}</div>
  <div class="editing-tip">${this.t(46)}</div>`;
 }
 inspector(){
  const b=this.draft.widgets.find(w=>w.kind===this.selected);
  return `<div class="panel">${b?`<div class="row2"><strong>${this.esc(this.label(b.kind))}</strong>
  ${[50,51,52].map((i,j)=>this.btn('size',this.t(i),j)).join('')}${this.btn('front',this.t(45))}${this.btn('remove',this.b.words[16])}</div>
  <div class="control"><label>${this.t(26)}${this.select('look',Object.fromEntries(looks.map((k,i)=>[k,this.t(i+10)])),b.look)}</label>
  ${['x','y','w','h'].map((k,i)=>`<label>${['X','Y',this.b.words[12],this.b.words[13]][i]} (%)<input type="range" min="${i<2?0:45}" max="${i<2?955:1000}" value="${b[k]}" data-change="${k}"></label>`).join('')}</div>`:''}
  <label class="tick"><input type="checkbox" data-change="share" ${this.share?'checked':''}>${this.t(30)}</label>
  <small>${this.t(57)}</small><div class="row2">${this.btn('classic',this.t(29))}${this.btn('save',this.b.words[9],'','class="primary"')}</div></div>`;
 }
 styleWidget(w){return `left:${w.x/10}%;top:${w.y/10}%;width:${w.w/10}%;height:${w.h/10}%`;}
 render(){
  const d=this.design,b=this.b;
  const next=JSON.stringify([this.s.date,this.s.values?.people,this.s.display]);
  if(this.member&&this.lastPerson!==this.v.people?.[this.member]?.name)this.member=0;
  if(this.lastPublic&&this.lastPublic!==next&&this.q('.sheet').open)this.q('.sheet').close();
  this.lastPublic=next;
  this.root.hidden=!this.active;b.toggleAttribute('studio',!!this.active);
  if(!this.active){this.stop();this.q('.workspace').replaceChildren();this.root.remove();return;}
  if(!this.root.parentNode)b.shadowRoot.append(this.root);
  loadFonts();
  if(this.dragging)return;
  if(this.savedMode!==this.s.display?.mode){this.override=null;this.savedMode=this.s.display?.mode;}
  const widgets=d.widgets.filter(w=>this.can(w.kind)&&(this.editing||this.s.ramadanVisible!==false||!['ramadan','iftar_countdown','suhoor_wake'].includes(w.kind)));
  this.kinds=widgets.map(w=>w.kind);
  if(!this.kinds.includes('radio'))this.radio?.cancel();
  if(!this.kinds.includes('studio'))this.stopAudio();
  const live=this.live,playing=live?.current?.stream,viewer=live?.viewer;
  if(playing&&!this.kinds.includes(playing==='quran'?'live_makkah':'live_madinah'))live.close(false);
  this.root.classList.toggle('editing',this.editing);this.root.dataset.layout=d.layout;
  const html=widgets.map(w=>`<section class="widget ${this.editing&&w.kind===this.selected?'selected':''}" data-kind="${w.kind}" style="${this.styleWidget(w)}" tabindex="0" aria-label="${this.esc(this.label(w.kind))}">
  <div class="face ${w.look}" dir="${b.getAttribute('dir')}" ${this.editing?'inert':''}>${this.content(w.kind)}</div>${this.editing&&w.kind===this.selected?'<i class="handle"></i>':''}</section>`).join('');
  this.q('.workspace').innerHTML=this.header()+`<div data-error role="alert"></div><div class="stage" tabindex="0"><div class="sky"></div><div class="wash"></div>${html||this.t(48)}
  <div class="stage-actions" hidden>${this.btn('full',this.t(53))}${this.btn('dismiss','×')}</div></div>`+(this.editing?this.inspector():'');
  if(this.live?.viewer&&viewer)this.live.tile(playing)?.append(viewer);
  if(this.kinds.includes('studio')&&!this.reciters)this.catalog();
  for(const kind of ['hadith','ayah'])if(this.kinds.includes(kind))b.loadReading(kind);
  this.paint();this.tick();
 }
 paint(){
  if(!this.active||!this.q('.sky'))return;
  const dark=this.dark,key=Object.hasOwn(themes,this.theme)?this.theme:'plain',s=this.root;
  s.dataset.theme=key;s.toggleAttribute('data-light',!dark);
  const colors=skins[key]?.[Number(dark)]||[dark?this.s.theme.dark_card:this.s.theme.light_card,dark?'#fff':'#172520',dark?'#f0efd8':'#374438',dark?'#f9d79d':'#234433',dark?'#221a16':'#fff'];
  ['bg','fg','muted','ac','on'].forEach((name,i)=>s.style.setProperty('--w-'+name,colors[i]));
  const sky=this.q('.sky');
  if(!this.paintSky(sky,key,this.now))sky.style.backgroundImage=!artwork.has(key)?'radial-gradient(ellipse at 86% 20%,color-mix(in srgb,var(--brand) 32%,var(--w-bg)),var(--w-bg) 70%)':'url("'+scene(key,dark)+'")';
  this.lastDark=dark;
  const orb=this.q('.orb');if(orb)orb.innerHTML=dark?sun:moon;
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
  return `<strong>${this.t(19)} · ${this.t(38+periods.indexOf(this.period))}</strong><div class="inner">${rows.join('')||this.t(this.s.paired?31:47)}</div>`;
 }
 wake(k){
  const value=this.s.paired?this.person[k]:this.v[k];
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
  return `<strong>${this.label(k)}</strong><div class="readout">${at}</div><small>${value?sub:this.t(this.s.paired?61:37)}</small>`;
 }
 content(k){
  const v=this.v,b=this.b,e=this.esc;
  switch(k){
   case 'brand':return `<div class="brand"><img alt="" src="${asset('noorhub-mark.png')}">NoorHub</div>`;
   case 'date':return '<div class="date">'+e(b.day.format(this.now))+(this.hijri()?' · '+this.hijri():'')+'</div>';
   case 'clock':return '<div class="clock" dir="ltr" data-clock></div>';
   case 'next':return `<div class="next-label">${this.t(32)}</div><div class="next-row"><bdi>${b.prayer(v.next?.name)}</bdi><time>${b.fmt(v.next?.start)}</time><span data-minutes></span></div>`;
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

 arc(svg){
  const events=this.times(),now=+this.now;
  const [rise,set]=(this.v.sun||[]).map(Date.parse);
  const a=Date.parse(events[0].start),z=Date.parse(events[5].start);
  if(!(rise<set&&a<z&&events.every(e=>Number.isFinite(Date.parse(e.start))))){
   svg.innerHTML='<text x="255" y="115" text-anchor="middle">'+this.t(56)+'</text>';return;
  }
  if(this.dynamic&&!this.override&&!this.skyAt(this.now)){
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
  }catch{this.failed=true;}finally{this.loading=false;}
  this.fillStudio();
 }
 fillStudio(){
  const target=this.q('[data-kind=studio] .face');
  if(target)target.innerHTML=this.studio();
 }
 studio(){
  const reciter=this.reciters?.[this.voice];
  const list=a=>Object.fromEntries(a.map((x,i)=>[i,x.name]));
  return '<strong>Quran Studio</strong><div class="inner">'+(!reciter?(this.failed?this.t(49):'…'):
   this.select('voice',list(this.reciters),this.voice,'aria-label="Qari" class="studio-voice"')+
   this.select('track',list(reciter.tracks),this.track,'aria-label="Surah"')+
   '<div class="media-controls">'+this.btn('skip','◀','-1','aria-label="'+this.t(64)+'"')+
   this.btn('play',this.audio&&!this.audio.paused?pause:play,'','class="listen" aria-label="'+this.t(66)+'"')+this.btn('skip','▶','1','aria-label="'+this.t(63)+'"')+'</div><div class="media-note" data-elapsed></div>')+'</div>';
 }
 playerHost(){
  const b=this.b,p=b.panel;
  return {shadowRoot:b.shadowRoot, get isConnected(){return b.isConnected;},data:b.state,
   _hass:p?._hass||b.transport,demo:p?.demo,livePreview:p?.livePreview?.bind(p),enabled:id=>id===26&&this.kinds.includes('radio'),
   adhanPause:p?.adhanPause,trackListening:p?.trackListening?.bind(p)};
 }
 stopAudio(){
  const a=this.audio;this.audio=null;this.resumeAudio=null;
  if(a){a.onended=a.onerror=null;a.pause();a.removeAttribute('src');a.load();}
 }
 stop(){
  this.live?.close(false);this.radio?.cancel();this.stopAudio();this.radio=null;this.live=null;
  this.held=false;this.q('.sheet')?.close();clearTimeout(this.hide);
 }
 async listen(){
  if(this.audio&&!this.audio.paused){this.audio.pause();this.tick();return;}
  if(this.b.panel?.adhanPause?.active)return;
  const row=this.reciters?.[this.voice]?.tracks?.[this.track];if(!row)return;
  this.live?.close(false);this.radio?.cancel();this.b.panel?.radio?.cancel();
  const audio=this.audio??=new Audio(row.url);
  const fail=()=>{if(this.audio===audio){this.stopAudio();this.note(this.t(49));}};
  audio.onerror=fail;
  audio.onended=()=>{this.stopAudio();if(this.track+1<this.reciters[this.voice].tracks.length){this.track++;this.fillStudio();this.listen();}};
  this.b.panel?.trackListening?.(audio,'listen');
  try{await audio.play();this.tick();}catch{fail();}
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
  await r.play(key);this.tick();
 }
 watch(key){
  this.stopAudio();this.radio?.cancel();this.b.panel?.radio?.cancel();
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
  const eta=this.q('[data-minutes]'),now=this.now;
  if(eta){
   const mins=Math.ceil((Date.parse(this.v.next?.start)-now)/60000);
   const label=Number.isFinite(mins)&&mins>=0?this.t(33)+' '+mins+' '+(({ar:'د',ur:'منٹ',tr:'dk.',id:'mnt'})[this.b.lang]||'min.'):'—';
   if(eta.textContent!==label)eta.textContent=label;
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
  if(k==='profiles'&&this.b.panel){
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
   this.b.panel.profilesUI.show('profile_switch');return;
  }
  const sheet=this.q('.sheet');
  let body;
  if(k==='profiles')body=this.v.people?.map((row,i)=>this.btn('member',this.esc(row.name),i)).join('')||this.t(31);
  else if(k==='leaderboard')body=periods.map((p,i)=>this.btn('period',this.t(i+38),p)).join('')+this.ranking();
  else if(k==='calendar')body=this.btn('month','‹',-1)+this.btn('month',this.t(68),0)+this.btn('month','›',1)+this.calendar(this.month);
  else if(k==='prayers'||k==='arch'||k==='next')body='<div class="rows">'+this.times().map(p=>'<div>'+this.esc(p.label)+'<time>'+this.b.fmt(p.start)+'</time></div>').join('')+'</div>';
  else if(k==='studio'||k==='radio'||k.startsWith('live_'))return;
  else if(k==='brand'||k==='clock'){this.actions();return;}
  else body=this.content(k);
  sheet.innerHTML='<h2>'+this.esc(this.label(k))+'</h2>'+body+this.btn('close',this.t(67));
  if(!sheet.open)sheet.showModal();
 }
 actions(){
  const menu=this.q('.stage-actions');if(!menu)return;
  menu.hidden=!menu.hidden;clearTimeout(this.hide);
  this.hide=setTimeout(()=>menu.hidden=true,4500);
 }
 async click(event){
  const el=event.target.closest('[data-cmd]'),kind=event.target.closest('[data-kind]')?.dataset.kind;
  if(!el){
   if(this.editing||event.target.closest('button,select,input,.sheet'))return;
   if(kind){this.month=0;this.detail(kind);}
   else if(event.target.closest('.stage'))this.actions();
   return;
  }
  const {cmd,id}=el.dataset;
  if(this.saving)return;
  const d=this.draft;
  if(cmd==='edit'){this.open();return;}
  if(cmd==='full'){await this.b.action('fullscreen');return;}
  if(cmd==='dismiss'){this.actions();return;}
  if(cmd==='close'){this.q('.sheet').close();return;}
  if(cmd==='member'){this.member=+id;this.lastPerson=this.person.name;this.q('.sheet').close();this.b.render();return;}
  if(cmd==='period'){this.period=id;this.detail('leaderboard');this.q('[data-kind=leaderboard] .face').innerHTML=this.ranking();return;}
  if(cmd==='month'){this.month=+id?this.month+Number(id):0;this.detail('calendar');return;}
  if(['live','radio','play'].includes(cmd)&&this.b.panel?.adhanPause?.active)return;
  if(cmd==='live'){this.watch(id);return;}
  if(cmd==='play'){this.listen();return;}
  if(cmd==='radio'){this.tune();return;}
  if(cmd==='skip'){
   const playing=this.audio&&!this.audio.paused;this.stopAudio();
   const len=this.reciters[this.voice].tracks.length;this.track=(this.track+Number(id)+len)%len;this.fillStudio();
   if(playing)this.listen();return;
  }
  if(!d)return;
  const w=d.widgets.find(w=>w.kind===this.selected);
  if(cmd==='preview'){this.stop();this.preview=!this.preview;this.override=null;}
  if(cmd==='cancel'){this.stop();this.draft=null;this.override=null;this.preview=false;}
  if(cmd==='template'){
   d.layout=id;d.widgets=this.copyLayout(id);this.selected=d.widgets[0]?.kind;
  }
  if(cmd==='theme')d.theme=id;
  if(cmd==='size'&&w){
   const [width,height]=sizes[w.kind]||[300,225],factor=[.72,1,1.4][id];
   w.w=clamp(Math.round(width*factor),45,1000);w.h=clamp(Math.round(height*factor),45,1000);this.fit(w);
  }
  if(cmd==='front'&&w){d.widgets.splice(d.widgets.indexOf(w),1);d.widgets.push(w);}
  if(cmd==='remove')this.remove(this.selected);
  if(cmd==='classic'&&this.s.display?.widgets&&!window.confirm(revertPrompt[this.b.lang]||revertPrompt.en))return;
  if(cmd==='save'||cmd==='classic'){
   if(cmd==='save'&&!d.widgets.some(w=>this.can(w.kind))){this.note(this.t(58));return;}
   this.saving=true;
   const display=cmd==='classic'?{}:d;
   try{
    if(!await this.b.saveDesign(display,this.share))throw Error();
    this.s.display=display;this.s.share=this.share;this.draft=null;this.override=null;
   }catch{this.note(this.b.words[22]);return;}finally{this.saving=false;}
  }
  this.b.render();
 }
 remove(k){
  this.draft.widgets=this.draft.widgets.filter(w=>w.kind!==k);
  this.selected=this.draft.widgets.at(-1)?.kind;
 }
 add(k){
  if(!this.can(k)){this.note(this.t(59)+' · '+this.label(k));return;}
  const list=this.draft.widgets;
  if(!list.some(w=>w.kind===k)){
   const [w,h]=sizes[k]||[265,216];
   const item=widget(k,Math.round((1000-w)/2),Math.round((1000-h)/2),w,h,['arch','date','clock','mode','brand'].includes(k)?'clear':'glass');
   let best=Infinity;
   for(let y=25;y<=1000-h;y+=35)for(let x=975-w;x>=0;x-=35){
    const overlap=list.reduce((s,u)=>s+Math.max(0,Math.min(x+w,u.x+u.w)-Math.max(x,u.x))*Math.max(0,Math.min(y+h,u.y+u.h)-Math.max(y,u.y)),0);
    if(overlap<best){best=overlap;item.x=x;item.y=y;}
   }
   list.push(item);
  }
  this.selected=k;
 }
 change(el){
  const k=el.dataset.change,v=el.value;
  if(k==='station'){this.radio?.cancel();this.station=v;this.tick();return;}
  if(k==='voice'||k==='track'){this.stopAudio();this[k]=+v;if(k==='voice')this.track=0;this.fillStudio();return;}
  if(!k||!this.editing||this.saving)return;
  const w=this.draft.widgets.find(w=>w.kind===this.selected);
  if(k==='share'){this.share=el.checked;return;}
  if(k==='mode')this.draft.mode=v;
  if(k==='selected')this.selected=v;
  if(k==='add'&&v){if(!this.can(v)){this.note(this.t(59)+' · '+this.label(v));el.value='';return;}this.add(v);}
  if(k==='dynamic')this.draft.dynamic=el.checked;
  if(k==='arch'){if(el.checked)this.add('arch');else this.remove('arch');}
  if(k==='look'&&w)w.look=v;
  if(w&&['x','y','w','h'].includes(k)){w[k]=+v;this.fit(w);}
  this.b.render();
  this.q('[data-change="'+k+'"]')?.focus({preventScroll:true});
 }
 fit(w){w.x=clamp(w.x,0,1000-w.w);w.y=clamp(w.y,0,1000-w.h);}
 begin(e){
  const el=e.target.closest('.widget');
  if(!this.editing||!el||!e.isPrimary||e.button!==0||this.saving)return;
  e.preventDefault();this.selected=el.dataset.kind;
  const item=this.draft.widgets.find(w=>w.kind===this.selected);
  const rect=this.q('.stage').getBoundingClientRect();
  this.dragging={id:e.pointerId,item,el,start:{...item},x:e.clientX,y:e.clientY,resize:e.target.matches('.handle'),rect};
  el.setPointerCapture(e.pointerId);
 }
 drag(e){
  const a=this.dragging;if(!a||e.pointerId!==a.id)return;
  const {item,start,rect}=a;
  const dx=Math.round(1000*(e.clientX-a.x)/rect.width),dy=Math.round(1000*(e.clientY-a.y)/rect.height);
  if(a.resize){item.w=clamp(start.w+dx,45,1000-start.x);item.h=clamp(start.h+dy,45,1000-start.y);}
  else{item.x=start.x+dx;item.y=start.y+dy;this.fit(item);}
  a.el.style.cssText=this.styleWidget(item);
 }
 drop(){
  if(!this.dragging)return;
  this.dragging=null;this.b.render();
  this.q('[data-kind="'+this.selected+'"]')?.focus({preventScroll:true});
 }
 key(e){
  const k=e.target.dataset.kind;if(!k)return;
  if(!this.editing){if(e.key==='Enter'||e.key===' '){e.preventDefault();this.detail(k);}return;}
  const arrows={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
  if(!arrows[e.key]&&e.key!=='Enter')return;
  e.preventDefault();this.selected=k;
  const w=this.draft.widgets.find(u=>u.kind===k),[dx,dy]=arrows[e.key]||[0,0];
  if(e.shiftKey){w.w=clamp(w.w+dx*5,45,1000-w.x);w.h=clamp(w.h+dy*5,45,1000-w.y);}
  else{w.x+=dx*5;w.y+=dy*5;this.fit(w);}
  this.b.render();this.q('[data-kind="'+k+'"]')?.focus({preventScroll:true});
 }
}
