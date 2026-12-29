// Only page indices, names and page counts. No external content is loaded until a book opens.
// Assabile /quran/mushaf for the nine facsimiles. Quranpedia /v2/{surahs,juzs}
// for text editions, whose verse numbering and chapter starts can differ.
const arabicNames=["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
const index0={chapters:[1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,477,483,489,496,499,502,507,511,515,518,520,523,526,528,531,534,537,542,545,549,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604],juz:[1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582]};
const index7={chapters:[1,2,57,85,114,136,160,187,197,218,234,250,266,273,280,286,301,314,327,335,346,356,366,375,386,393,404,414,426,434,441,445,448,458,465,471,477,485,491,500,510,517,524,532,535,539,544,549,554,557,560,563,566,569,572,576,580,585,589,593,596,598,599,601,603,605,607,610,613,615,618,620,622,624,626,628,630,632,634,636,637,638,639,641,642,644,644,645,646,648,649,650,651,651,652,652,653,654,655,655,656,656,657,657,658,658,658,659,659,660,660,660,661,661],juz:[]};
const index8={chapters:[1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,358,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,477,483,489,496,497,502,507,511,515,518,520,523,526,528,531,534,537,542,545,547,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,588,589,590,591,592,592,593,594,595,596,596,597,597,598,599,599,600,600,601,601,602,602,602,603,603,603,604,604,604,605,605,605],juz:[1,22,42,62,82,102,122,142,162,182,202,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582]};
const index9={chapters:[1,2,48,74,104,126,150,176,187,207,221,236,250,256,263,269,284,297,309,317,327,337,347,356,366,374,385,394,405,413,420,424,427,438,445,451,457,465,471,480,490,496,503,510,513,517,522,527,532,535,538,541,543,546,550,553,557,562,566,569,572,574,576,577,580,582,584,587,590,593,595,597,599,601,604,605,607,609,611,613,615,616,617,618,620,621,622,623,624,625,626,627,628,628,629,629,630,630,632,632,633,633,634,634,635,635,636,636,637,637,637,638,638,638],juz:[1,21,40,60,79,99,119,141,161,181,201,222,242,263,284,305,327,347,369,390,410,432,453,475,495,517,539,562,584,609]};
const index10={chapters:[1,2,41,63,86,104,122,143,152,168,180,192,203,209,215,220,232,242,252,259,267,275,283,290,299,305,314,322,331,337,342,346,348,357,363,368,373,379,384,391,399,404,410,416,418,421,426,429,433,436,438,441,443,446,448,451,454,458,461,464,467,468,469,471,473,475,477,479,481,483,485,487,489,490,492,493,495,497,498,500,501,502,503,504,505,506,507,508,509,510,511,511,512,512,513,513,514,514,515,516,516,517,517,518,518,518,519,519,519,520,520,521,521,521],juz:[]};
const index11={chapters:[2,3,51,78,107,129,152,178,188,209,222,236,250,256,262,268,283,294,306,313,323,332,343,351,360,367,377,386,397,405,412,416,419,429,435,441,446,453,459,468,478,484,490,496,499,503,507,512,516,519,521,524,527,529,532,535,538,543,546,550,552,554,555,557,559,561,563,565,568,570,572,574,577,579,581,583,585,587,588,590,591,592,593,595,596,597,598,598,599,601,601,602,603,603,604,604,605,605,606,606,607,607,608,608,608,609,609,609,609,610,610,610,611,611],juz:[]};
const index12={chapters:[2,3,46,70,97,116,137,160,169,188,200,213,225,231,236,241,255,265,276,283,291,300,309,316,325,331,340,348,358,365,371,374,377,386,392,397,402,409,413,421,430,435,441,447,449,453,457,461,464,467,469,472,474,476,479,482,485,489,492,496,498,500,501,503,505,507,509,511,513,515,517,519,521,522,524,525,527,529,530,531,533,533,534,535,536,537,538,538,539,540,541,541,542,542,543,543,544,544,545,545,545,546,546,546,547,547,547,547,548,548,548,548,549,549],juz:[]};
const books=[
 // These two companion prints use the same 604-page Madinah pagination.
 {id:'hafs',name:'Ḥafṣ · Madinah',pages:604,index:index0,text:true,print:'oman'},
 {id:'tajwid',name:'Ḥafṣ · Tajwīd',pages:604,index:index0,text:true,print:'maarifa'},
 {id:'warsh',name:'Warsh',pages:604,index:index0,text:true},
 {id:'qalun',name:'Qālūn',pages:604,index:index0,text:true},
 {id:'maarifa',name:'Tajwīd · Dār al-Maʿrifah',pages:604,index:index0},
 {id:'qatar',name:'Qatar',pages:604,index:index0},
 {id:'oman',name:'Oman',pages:604,index:index0},
 {id:'koweit',name:'Kuwait',pages:661,index:index7},
 {id:'diyanet',name:'Diyanet',pages:605,index:index8},
 {id:'mohammadi',name:'Muḥammadī · Warsh',pages:638,index:index9},
 {id:'shamarly',name:'Shamarly',pages:522,index:index10},
 {id:'indopak-15',name:'IndoPak · 15',pages:611,index:index11},
 {id:'indopak-16',name:'IndoPak · 16',pages:549,index:index12},
];
const lang=['nl','en','ar','fr','de','tr','es','id','ur'];
const labels={
 inPlan:'Lezen in Mushaf|Read in Mushaf|اقرأ في المصحف|Lire dans Mushaf|Im Mushaf lesen|Mushaftan oku|Leer en Mushaf|Baca di Mushaf|مصحف میں پڑھیں',
 planHint:'Alleen de geplande verzen staan hier. Bij verdergaan of afronden tellen ze automatisch mee.|Only scheduled verses appear here. Moving on or finishing saves your progress.|تظهر هنا الآيات المقررة فقط. يُحفظ تقدمك تلقائيًا عند المتابعة أو الإنهاء.|Seuls les versets prévus sont affichés. Votre progression est enregistrée en continuant ou en terminant.|Hier stehen nur geplante Verse. Beim Weiterblättern oder Abschließen wird dein Fortschritt gespeichert.|Yalnızca planlanan ayetler gösterilir. İlerleyince veya bitirince ilerlemen kaydedilir.|Solo se muestran los versículos previstos. Tu progreso se guarda al avanzar o terminar.|Hanya ayat terjadwal yang ditampilkan. Progres tersimpan saat melanjutkan atau menyelesaikan bacaan.|صرف طے شدہ آیات دکھائی گئی ہیں۔ آگے بڑھنے یا مکمل کرنے پر پیش رفت خود محفوظ ہو گی۔',
 finishPart:'Leesmoment afronden|Finish reading session|إنهاء جلسة القراءة|Terminer la séance|Leseabschnitt abschließen|Okumayı tamamla|Terminar la sesión|Selesaikan sesi|مطالعہ مکمل کریں',
 readThrough:'Tot hier gelezen|Read up to here|قرأت إلى هنا|Lu jusqu’ici|Bis hier gelesen|Buraya kadar okudum|Leído hasta aquí|Sudah dibaca sampai sini|یہاں تک پڑھ لیا',
 readCount:'Verzen gelezen|Verses read|الآيات المقروءة|Versets lus|Gelesene Verse|Okunan ayetler|Versículos leídos|Ayat dibaca|پڑھی گئی آیات',
 planChanged:'Het leesplan is gewijzigd. Open het opnieuw vanuit Quran Journey.|The reading plan changed. Reopen it from Quran Journey.|تغيّرت خطة القراءة. أعد فتحها من Quran Journey.|Le programme a changé. Rouvrez-le depuis Quran Journey.|Der Leseplan wurde geändert. Öffne ihn erneut über Quran Journey.|Okuma planı değişti. Quran Journey üzerinden yeniden aç.|El plan ha cambiado. Ábrelo de nuevo desde Quran Journey.|Rencana telah berubah. Buka kembali dari Quran Journey.|منصوبہ بدل گیا ہے۔ Quran Journey سے دوبارہ کھولیں۔',
 shelf:'De boekenkast|Bookshelf|خزانة المصاحف|Bibliothèque|Bücherregal|Kitaplık|Biblioteca|Rak buku|کتابوں کی الماری',
 read:'Lezen|Read|قراءة|Lire|Lesen|Oku|Leer|Baca|پڑھیں',
 resume:'Verder lezen|Continue reading|متابعة القراءة|Reprendre|Weiterlesen|Kaldığın yerden oku|Seguir leyendo|Lanjutkan membaca|پڑھنا جاری رکھیں',
 editions:'uitgaven|editions|طبعة|éditions|Ausgaben|baskı|ediciones|edisi|نسخے',
 all:'Alle uitgaven|All editions|كل الطبعات|Toutes les éditions|Alle Ausgaben|Tüm baskılar|Todas las ediciones|Semua edisi|تمام نسخے',
 select:'Kies uitgave|Choose edition|اختر الطبعة|Choisir une édition|Ausgabe wählen|Baskı seç|Elegir edición|Pilih edisi|نسخہ چنیں',
 page:'Pagina|Page|صفحة|Page|Seite|Sayfa|Página|Halaman|صفحہ',
 surah:'Soera|Surah|سورة|Sourate|Sure|Sure|Sura|Surah|سورت',
 juz:'Juz’|Juz|جزء|Juz’|Dschuz|Cüz|Yuz|Juz|پارہ',
 back:'Vorige pagina|Previous page|الصفحة السابقة|Page précédente|Vorige Seite|Önceki sayfa|Página anterior|Halaman sebelumnya|پچھلا صفحہ',
 next:'Volgende pagina|Next page|الصفحة التالية|Page suivante|Nächste Seite|Sonraki sayfa|Página siguiente|Halaman berikutnya|اگلا صفحہ',
 star:'Favoriet|Favorite|مفضلة|Favori|Favorit|Favori|Favorito|Favorit|پسندیدہ',
 saved:'Favorieten en notities|Favorites and notes|المفضلة والملاحظات|Favoris et notes|Favoriten und Notizen|Favoriler ve notlar|Favoritos y notas|Favorit dan catatan|پسندیدہ اور نوٹس',
 notes:'Notitie|Note|ملاحظة|Note|Notiz|Not|Nota|Catatan|نوٹ',
 margin:'Kantlijn|Margin|الهامش|Marge|Randnotizen|Kenar notu|Margen|Margin|حاشیہ',
 save:'Opslaan|Save|حفظ|Enregistrer|Speichern|Kaydet|Guardar|Simpan|محفوظ کریں',
 remove:'Notitie wissen|Delete note|حذف الملاحظة|Supprimer la note|Notiz löschen|Notu sil|Eliminar nota|Hapus catatan|نوٹ حذف کریں',
 done:'Bewaard|Saved|تم الحفظ|Enregistré|Gespeichert|Kaydedildi|Guardado|Disimpan|محفوظ ہو گیا',
 close:'Sluiten|Close|إغلاق|Fermer|Schließen|Kapat|Cerrar|Tutup|بند کریں',
 empty:'Je hebt nog geen favorieten of notities.|No favorites or notes yet.|لا توجد مفضلة أو ملاحظات بعد.|Aucun favori ni aucune note.|Noch keine Favoriten oder Notizen.|Henüz favori veya not yok.|Aún no tienes favoritos ni notas.|Belum ada favorit atau catatan.|ابھی کوئی پسندیدہ یا نوٹ نہیں۔',
 reading:'Tekst per vers|Selectable verses|آيات قابلة للتحديد|Versets sélectionnables|Einzelne Verse|Seçilebilir ayetler|Aleyas seleccionables|Ayat dapat dipilih|آیات کا انتخاب',
 print:'Gedrukte pagina’s|Printed pages|صفحات مطبوعة|Pages imprimées|Druckseiten|Basılı sayfalar|Páginas impresas|Halaman cetak|مطبوعہ صفحات',
 fit:'Hele pagina|Fit page|عرض الصفحة كاملة|Page entière|Ganze Seite|Tam sayfa|Página completa|Halaman penuh|مکمل صفحہ',
 listenHint:'Tik op een vers om daar te beginnen, het te bewaren of een notitie te maken.|Tap a verse to start there, save it or add a note.|اضغط على آية للبدء منها أو حفظها أو تدوين ملاحظة.|Touchez un verset pour commencer à cet endroit, le garder ou l’annoter.|Tippe auf einen Vers, um dort zu starten, ihn zu speichern oder eine Notiz hinzuzufügen.|Bir ayete dokunarak oradan başla, ayeti kaydet veya not ekle.|Toca una aleya para empezar ahí, guardarla o añadir una nota.|Ketuk ayat untuk mulai dari sana, menyimpannya, atau menambahkan catatan.|کسی آیت سے شروع کرنے، اسے محفوظ کرنے یا نوٹ لکھنے کے لیے اس پر ٹیپ کریں۔',
 hint:'Tik op een vers voor een favoriet of notitie.|Tap a verse to save it or add a note.|اضغط على آية لحفظها أو تدوين ملاحظة.|Touchez un verset pour le garder ou l’annoter.|Tippe auf einen Vers für Favoriten oder Notizen.|Favori veya not için ayete dokun.|Toca una aleya para guardarla o anotarla.|Ketuk ayat untuk menyimpan atau membuat catatan.|آیت کو محفوظ کرنے یا نوٹ کے لیے چھوئیں۔',
 loading:'Pagina laden…|Loading page…|جارٍ تحميل الصفحة…|Chargement…|Seite wird geladen…|Sayfa yükleniyor…|Cargando página…|Memuat halaman…|صفحہ لوڈ ہو رہا ہے…',
 retry:'Opnieuw proberen|Retry|إعادة المحاولة|Réessayer|Erneut versuchen|Yeniden dene|Reintentar|Coba lagi|دوبارہ کوشش کریں',
 failed:'Deze pagina is nu niet beschikbaar. Je leesplek blijft bewaard.|Page unavailable. Your place is saved.|الصفحة غير متاحة. موضعك محفوظ.|Page indisponible. Votre position est conservée.|Seite nicht verfügbar. Deine Leseposition bleibt gespeichert.|Sayfa açılamadı. Okuma konumun korundu.|Página no disponible. Tu posición se conserva.|Halaman tidak tersedia. Posisi tetap tersimpan.|صفحہ دستیاب نہیں۔ آپ کی جگہ محفوظ ہے۔',
 unsaved:'Niet opgeslagen. Controleer je verbinding en heropen je profiel.|Not saved. Check your connection and reopen your profile.|لم يتم الحفظ. تحقق من الاتصال وأعد فتح ملفك.|Échec de l’enregistrement. Vérifiez la connexion et rouvrez votre profil.|Nicht gespeichert. Verbindung prüfen und Profil erneut öffnen.|Kaydedilmedi. Bağlantını kontrol et ve profilini tekrar aç.|No se guardó. Comprueba la conexión y vuelve a abrir tu perfil.|Belum tersimpan. Periksa koneksi dan buka lagi profil Anda.|محفوظ نہیں ہوا۔ کنکشن چیک کر کے پروفائل دوبارہ کھولیں۔',
 larger:'Vergroten|Enlarge|تكبير|Agrandir|Vergrößern|Büyüt|Ampliar|Perbesar|بڑا کریں',
 smaller:'Verkleinen|Reduce|تصغير|Réduire|Verkleinern|Küçült|Reducir|Perkecil|چھوٹا کریں',
 mark:'Pagina bewaren|Bookmark page|حفظ الصفحة|Marquer la page|Seite merken|Sayfayı kaydet|Guardar página|Tandai halaman|صفحہ محفوظ کریں',
 confirm:'Deze notitie wissen?|Delete this note?|حذف هذه الملاحظة؟|Supprimer cette note ?|Diese Notiz löschen?|Bu not silinsin mi?|¿Eliminar esta nota?|Hapus catatan ini?|یہ نوٹ حذف کریں؟',
 discard:'Niet-opgeslagen tekst weggooien?|Discard unsaved text?|تجاهل النص غير المحفوظ؟|Abandonner le texte non enregistré ?|Ungespeicherten Text verwerfen?|Kaydedilmemiş metin silinsin mi?|¿Descartar texto sin guardar?|Buang teks yang belum disimpan?|غیر محفوظ متن حذف کریں؟',
 limit:'Je notitieboek is vol. Verwijder eerst een item.|Your notebook is full. Remove an entry first.|الدفتر ممتلئ. احذف عنصراً أولاً.|Carnet plein. Supprimez une entrée.|Notizbuch voll. Entferne einen Eintrag.|Defter dolu. Önce bir kayıt sil.|Cuaderno lleno. Borra un elemento.|Buku penuh. Hapus satu entri dahulu.|نوٹ بک بھری ہوئی ہے۔ پہلے ایک اندراج حذف کریں۔'
};
const icons={
 star:'M12 2l3 6.5 7 .9-5.2 5 1.4 7-6.2-3.5-6.2 3.5 1.4-7L2 9.4l7-.9Z',
 shelf:'M3 4h4v16H3zM7 3h4v17H7zM13 5l4-1 4 15-4 1zM2 21h20',
 book:'M12 6Q6 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14',
 fit:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M8 7h8v10H8Z',
 saved:'M3 5h8M3 10h8M3 15h6M15 4h6v15l-3-3-3 3z',
 note:'M15 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-7M9 15l1-4L19 2l3 3-9 9Z',
 pin:'M5 3h14v18l-7-5-7 5Z',close:'M5 5l14 14M5 19L19 5',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',save:'M4 12l5 5L20 6'
};
const icon=(key,fill=false)=>icons[key] ? `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`:'';
function star(x,y,r,n=8){
 const points=Array.from({length:2*n},(_,i)=>{
  const t=Math.PI*i/n,d=i%2?r*.7:r;
  return (x+d*Math.cos(t)).toFixed(2)+','+(y+d*Math.sin(t)).toFixed(2);
 });
 return `<polygon points="${points.join(' ')}"/>`;
}
function cover(i){
 // Keep each binding in the selected palette, with different mineral and plant dyes.
 const dye=['#07463f','#155977','#9d562b','#597449','#9c4339','#4c6359','#083e5a','#b18548','#456885','#455f33','#803a2c','#06665f','#5b382e'][i];
 const n=i%3, detail=n===0?'<path d="M25 67Q25 51 55 38Q85 51 85 67V96Q68 96 55 108Q42 96 25 96Z"/>':n===1?star(55,74,40,12):'<path d="M18 72Q55 56 55 32Q55 56 92 72Q55 90 55 113Q55 90 18 72Z"/>';
 return `<span class="ms-cover" style="--dye:${dye};--blend:${[96,67,16,75,35,87,54,23,56,70,89,46,68][i]}%"><svg viewBox="0 0 110 150" fill="none" stroke="currentColor" stroke-width=".8" aria-hidden="true">
 <rect x="6" y="6" width="98" height="138" rx="4"/><path d="M10 19Q20 19 20 10H90Q90 19 100 19V131Q90 131 90 140H20Q20 131 10 131Z"/>
 ${detail}${star(55,73,30,8+n*2)}<ellipse cx="55" cy="73" rx="25" ry="19" fill="var(--cloth)"/>
 ${star(55,23,6)}${star(55,125,6)}<path d="M26 23H46M64 23H84M26 125H46M64 125H84"/></svg>
 <b lang="ar" dir="rtl">القرآن</b></span>`;
}

const style=`<style>
.ms{--bg:var(--nh-card);--fg:var(--nh-card-text);--edge:var(--nh-card-line,var(--nh-line));--wash:var(--nh-card-soft);
 --metal:color-mix(in srgb,var(--nh-accent) 54%,var(--fg));--glint:color-mix(in srgb,var(--nh-accent) 48%,#fff7dd);
 --page:color-mix(in srgb,var(--bg) 94%,var(--nh-accent));color:var(--fg);container-type:inline-size;font-size:14px;min-width:0}
.ms *{box-sizing:border-box;min-width:0}
.ms :is(button,input,textarea,select){color:inherit;font:inherit;line-height:1.35;border:1px solid var(--edge);background:var(--bg);border-radius:11px;min-height:43px;max-width:100%;padding:8px 11px;margin:0}
.ms button{display:inline-flex;align-items:center;justify-content:center;gap:7px;cursor:pointer;overflow-wrap:anywhere;white-space:normal;min-width:42px}
.ms button:is(:hover,:focus-visible):not(:disabled){border-color:var(--metal);box-shadow:0 0 0 1px var(--metal)}
.ms button:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.ms button:disabled{opacity:.55;cursor:default}
.ms button.ms-cta,.ms button[aria-pressed=true]:not(.ms-volume,.ms-verse){background:var(--nh-action);color:var(--nh-on-action);border-color:transparent;font-weight:650}
.ms button svg{width:18px;height:18px;flex-shrink:0}
.ms .ms-line,.ms .ms-nav,.ms form{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ms .ms-line{justify-content:space-between}
.ms .ms-nav{margin-block:12px}
.ms .ms-group{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.ms .ms-head{flex:1;overflow-wrap:anywhere}
.ms .ms-head b,.ms .ms-head small,.ms .ms-entry small{display:block;color:inherit}
.ms small{font-size:12px;line-height:1.6;opacity:.85}
.ms .ms-title{font:600 clamp(21px,4cqw,29px)/1.2 Georgia,serif;letter-spacing:-.02em}
.ms .ms-modes{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:14px;background:var(--wash);margin-top:12px}
.ms .ms-modes button{flex-wrap:wrap;gap:2px 6px;border-color:transparent;background:none;font-weight:600;padding:6px}
.ms .ms-modes small{font-weight:400}
.ms .ms-shelf{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(126px,100%),1fr));gap:10px;margin-block:16px}
.ms .ms-volume{position:relative;padding:13px 6px 10px;display:flex;flex-direction:column;justify-content:flex-start;gap:12px;border-color:transparent;font-weight:600;background:none;font-size:13px}
.ms .ms-volume[aria-pressed=true]{background:var(--wash);border-color:var(--metal);box-shadow:inset 0 -3px var(--metal)}
.ms .ms-spine{position:absolute;inset-inline-end:7px;top:7px;padding:4px;background:var(--bg);border-radius:50%;display:grid}
.ms .ms-spine svg{width:15px;height:15px;color:var(--metal)}
.ms .ms-cover{width:100%;max-width:122px;aspect-ratio:110/150;display:grid;place-items:center;isolation:isolate;position:relative;flex-shrink:0;
 --fabric:color-mix(in srgb,var(--nh-primary) var(--blend),var(--nh-accent));
 --cloth:color-mix(in srgb,color-mix(in srgb,var(--fabric) 55%,var(--dye)) 65%,#071722);
 background:linear-gradient(125deg,#ffffff10,transparent 58%,#0002),var(--cloth);color:var(--glint);border-radius:4px 10px 10px 4px;box-shadow:inset 5px 0 4px #0004,0 2px var(--glint),0 4px var(--cloth),0 8px 12px #0002}
.ms .ms-cover svg{width:100%;height:100%;display:block;position:absolute;inset:0}
.ms .ms-cover b{font:600 19px/1.35 "Traditional Arabic","Times New Roman",serif;color:color-mix(in srgb,white 83%,var(--nh-accent));position:relative}
.ms .ms-resume{background:var(--wash);padding:16px;border:1px solid var(--edge);border-radius:15px;position:relative;isolation:isolate;overflow:hidden}
.ms.art .ms-resume{background:linear-gradient(115deg,color-mix(in srgb,var(--nh-primary) 13%,var(--bg)),var(--page))}
.ms.art .ms-resume:before{content:"";position:absolute;inset:-1px 5%;opacity:.14;background:repeating-radial-gradient(ellipse at 42% 160%,transparent 0 15px,var(--metal) 16px,transparent 17px);mask-image:linear-gradient(90deg,transparent 23%,black);z-index:-1}
.ms .ms-resume select{width:auto;max-width:min(100%,290px);flex:1 1 152px}
.ms .ms-paper{background:var(--bg);border:1px solid var(--edge);border-radius:12px;padding:clamp(12px,4cqw,34px);position:relative;overflow-wrap:anywhere;min-height:160px}
.ms.art .ms-paper{color:var(--nh-page-ink,var(--fg));--wash:color-mix(in srgb,currentColor 9%,transparent);--metal:color-mix(in srgb,var(--nh-accent) 54%,var(--nh-page-ink,var(--fg)));background:linear-gradient(145deg,transparent 48%,color-mix(in srgb,var(--nh-primary) 5%,transparent)),var(--nh-page-bg,var(--page));border:1px solid var(--metal);padding:clamp(18px,4cqw,40px);outline:1px solid color-mix(in srgb,var(--metal) 68%,transparent);outline-offset:-6px}
.ms .ms-paper>.ms-corner{width:31px;height:31px;position:absolute;color:var(--metal);pointer-events:none}
.ms .ms-heading{display:flex;align-items:center;justify-content:center;gap:11px;text-align:center;margin:10px auto;font:600 23px/1.7 "Traditional Arabic","Times New Roman",serif}
.ms.art .ms-heading{background:color-mix(in srgb,var(--nh-accent) 12%,transparent);border-block:1px solid var(--metal)}
.ms .ms-heading svg{width:22%;max-width:118px;height:24px;color:var(--metal)}
.ms .ms-ar{text-align:center;direction:rtl;line-height:2.1;letter-spacing:normal;word-spacing:normal}
.ms .ms-folio{width:min(100%,600px);justify-self:center;display:flex;flex-direction:column;min-height:min(136cqw,816px)}
.ms .ms-folio .ms-ar{margin-block:auto;text-wrap:pretty}
.ms .ms-folio .ms-opening .ms-verse{display:block;margin-inline:auto;text-wrap:balance}
.ms .ms-ar .ms-verse{font:inherit;display:inline;margin:0;border:0;padding:0 2px;box-decoration-break:clone;-webkit-box-decoration-break:clone;color:inherit;background:transparent;white-space:normal;letter-spacing:normal;word-spacing:normal;border-radius:4px}
.ms .ms-ar .ms-verse[aria-pressed=true]{background:color-mix(in srgb,var(--nh-accent) 18%,transparent);text-decoration:underline;text-decoration-color:var(--metal);text-underline-offset:.36em;text-decoration-thickness:1px}
.ms .ms-ar .ms-verse[aria-pressed=false]:hover{background:var(--wash);box-shadow:none}
.ms .ms-listen{margin:0 0 10px;padding:8px 10px 5px;border:1px solid var(--edge);border-radius:16px;background:var(--bg);font-size:13px}
.ms .ms-listen .ms-line{gap:4px 12px}
.ms .ms-listen select{flex:1 1 155px;max-width:min(100%,290px);min-height:38px;line-height:1.2;padding:6px 9px}
.ms .ms-listen label{display:flex;align-items:center;gap:6px;font-size:12px}
.ms .ms-listen input[data-ms-level]{padding:0;width:clamp(72px,18cqi,122px);min-height:32px;accent-color:var(--nh-action)}
@container(max-width:440px){.ms .ms-listen select{flex-basis:100%;max-width:100%}}
.ms .ms-listen .nh-strip{margin-top:7px}
.ms .ms-listen .nh-strip button{display:grid;padding:0}
.ms .ms-listen .nh-strip button svg{width:22px;height:22px}
.ms .ms-listen .signal input{padding:0}
.ms .ms-ar .ms-verse{scroll-margin-block-start:clamp(105px,29vh,235px)}
.ms .ms-ar .ms-verse[aria-current=true],.ms .ms-ar .ms-verse[aria-current=true]:hover{
 background:color-mix(in srgb,var(--nh-accent) 24%,var(--page));box-shadow:0 0 0 2px var(--metal),0 0 14px color-mix(in srgb,var(--nh-accent) 26%,transparent);text-decoration:none}
.ms .ms-verse[aria-current=true] .ms-end{background:var(--nh-action);color:var(--nh-on-action);border-radius:50%;line-height:1.4;padding-inline:.18em}
@media(min-height:660px){
 /* Keep the transport in the reading viewport, not in an unscrollable card. */
 .module-card[data-module="35"]:has(.ms-listen){overflow:clip}
 .ms .ms-listen:has([data-ms-stop]:not([hidden])){position:sticky;top:0;z-index:2}
}
.ms .ms-verse i{font:inherit}
.ms .ms-verse[data-marked] .ms-end{background:color-mix(in srgb,var(--nh-accent) 24%,transparent);border-radius:50%;box-shadow:0 0 0 1px var(--metal);line-height:1.26}
.ms .ms-verse .ms-end{white-space:nowrap;display:inline-block;font-size:.81em}
.ms .ms-foot{display:flex;justify-content:center;align-items:center;gap:9px;font-size:12px;margin:13px 0 0}
.ms .ms-foot:before,.ms .ms-foot:after{content:"";display:inline-block;width:25px;border-top:1px solid var(--metal)}
.ms .ms-plan{background:var(--wash);padding:13px;border-radius:14px;display:grid;gap:8px}
.ms .ms-plan select{flex:0 1 auto}
.ms .ms-plan progress{display:block;width:100%;height:7px;accent-color:var(--metal)}
.ms .ms-plan .ms-line bdi{font-variant-numeric:tabular-nums}
.ms .ms-progress{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin-block-start:13px}
.ms .ms-progress [data-ms=previous]{margin-inline-end:auto}
.ms .ms-reader{display:grid;gap:12px;align-items:start}
.ms .ms-margin{background:var(--wash);padding:14px;border:1px solid var(--edge);border-radius:12px;display:grid;gap:10px}
.ms.art .ms-margin{background:linear-gradient(152deg,color-mix(in srgb,var(--nh-accent) 10%,var(--bg)),var(--wash));border-inline-start:3px solid var(--metal)}
.ms .ms-margin textarea{resize:vertical;width:100%;font-size:16px;line-height:1.7;margin-top:8px}
.ms .ms-entry{padding:10px 0;display:grid;gap:7px;grid-template-columns:1fr auto auto;border-bottom:1px solid var(--edge);align-items:center}
.ms .ms-entry button:first-child{flex-direction:column;align-items:flex-start;text-align:start;border-color:transparent;background:none}
.ms .ms-entry small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;white-space:pre-wrap}
.ms .ms-pager{justify-content:center}
.ms .ms-pager input{width:68px;font:inherit;text-align:center;padding:6px}
.ms .ms-pager output{font-variant-numeric:tabular-nums}
.ms .ms-path select{flex:1 1 124px;width:124px}
.ms .ms-path select+select{max-width:136px}
.ms .ms-path{flex:1 1 260px}
.ms .ms-scan-head{display:flex;align-items:center;flex-wrap:wrap;margin-bottom:10px;gap:8px 14px;scroll-margin-top:10px}
.ms .ms-scan-head .ms-path{flex:1 1 230px}
.ms .ms-scan-head .ms-path select{flex-basis:100px}
.ms .ms-scan-head .ms-head{flex:1 1 110px}
.ms .ms-scan-tools{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.ms .ms-scan-tools output{text-align:center;font-variant-numeric:tabular-nums}
.ms .ms-scan-tools button,.ms .ms-scan-head button{padding:7px}
.ms .ms-scan-tools [data-ms=verses]{margin-inline:auto;padding-inline:12px}
.ms .ms-switch{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-block:10px}
.ms .ms-switch button{flex:1}
@container(max-width:500px){
 .ms .ms-scan-tools [data-ms=verses]{order:-1;flex-basis:100%}
}
.ms .ms-paper.ms-scan{padding:0;border:0;outline:none;background:none;min-height:0;color:var(--fg);scroll-margin-top:8px}
.ms .ms-print{overflow:auto;overscroll-behavior-inline:contain;line-height:0;border-radius:6px;
 background:linear-gradient(90deg,transparent,var(--wash) 20% 80%,transparent);padding-block:7px}
/* Size from the actual scan. Zoom scrolls within the page, starting on the right. */
.ms .ms-print img{--fit:min(100%,max(120px,var(--ms-height,100vh) - 138px)*var(--ms-ratio));width:calc(var(--fit)*var(--ms-zoom));
 max-width:none;max-height:none;display:block;margin:auto;height:auto;background:white;box-shadow:0 2px 7px #0002}
@supports(height:100svh){.ms .ms-print img{--ms-height:100svh}}
@container(max-width:600px){
 .ms .ms-scan-head .ms-path{order:1;flex-basis:100%}
 .ms .ms-scan-head .ms-head{flex:1 1 68px}
 .ms .ms-scan-head,.ms .ms-scan-tools,.ms .ms-scan-tools .ms-group{gap:5px}
}
.ms .ms-message{text-align:center;padding:24px 6px;display:grid;justify-items:center;gap:10px}
.ms [role=status]:empty{display:none}
.ms [role=status]{display:block;padding-block:6px;font-weight:600}
.ms .ms-source{font-size:12px;opacity:.86}
.ms .ms-peek{display:flex;align-items:center;gap:12px;padding:12px}
.ms .ms-peek .ms-cover{width:86px}
.ms .ms-peek .ms-cover b{font-size:15px}
@container(min-width:730px){.ms .ms-reader:has(.ms-margin){grid-template-columns:minmax(0,1.9fr) minmax(252px,1fr)}.ms .ms-margin{position:sticky;top:8px}}
@container(max-width:550px){.ms .ms-label{display:none}.ms [data-ms=expand] .ms-label{display:inline}.ms select[data-edition]{flex:1 1 124px}.ms .ms-shelf{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.ms .ms-cover{max-width:95px}.ms .ms-volume{padding:9px 5px}.ms .ms-cover b{font-size:16px}.ms .ms-resume{padding:11px}.ms :is(input,select,textarea){font-size:16px}.ms .ms-line>.ms-head{flex:1 1 131px}.ms .ms-paper{padding-inline:13px}.ms .ms-nav,.ms form{gap:5px}.ms .ms-entry{gap:3px}.ms .ms-entry button:first-child{padding-inline:4px}}
@container(max-width:350px){.ms .ms-line>.ms-head:not(:has(.ms-title)){flex-basis:100%}.ms .ms-path{flex-basis:100%}.ms .ms-cover{max-width:80px}}
</style>`;

const bookFor=id=>books.find(b=>b.id===id);
const fontNames=new Map();
async function loadFont(id){
 const face=id==='tajwid'?'hafs':id;
 if(!fontNames.has(face)){
  const font=new FontFace('NoorMushaf_'+face,'url(https://api.quranpedia.net/fonts/uthmanic-'+face+'.woff2)');
  fontNames.set(face,font.load().then(f=>{document.fonts.add(f);return f.family}).catch(error=>{fontNames.delete(face);throw error}));
 }
 return fontNames.get(face);
}
async function json(url,signal){
 const r=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error('Mushaf');
 return r.json();
}
// Treat remote data as plain text. Match only the color rules and the verse
// end mark, never insert a provider's markup into the panel.
function tajwidParts(text){
 if(typeof text!=='string')throw Error('Tajwid');
 const parts=[],raw=text.replace(/<span class=end>[٠-٩]+<\/span>\s*$/u,'');
 const stack=[''];
 let last=0;
 for(const match of raw.matchAll(/<tajweed class=([a-z_]+)>|<\/tajweed>/gu)){
  if(match.index>last)parts.push([stack.at(-1),raw.slice(last,match.index)]);
  if(match[1])stack.push(match[1]);
  else if(stack.length>1)stack.pop();
  else throw Error('Tajwid');
  last=match.index+match[0].length;
 }
 parts.push(['',raw.slice(last)]);
 if(stack.length!==1||parts.some(([,s])=>/[<>]/.test(s)))throw Error('Tajwid');
 return parts;
}
const ruleColor=key=>{
 if(/^(?:madda|mad_)/.test(key))return 'var(--ms-red)';
 if(/^(?:idgham|iqlab|ikhfa|ikhafa|ghunnah)/.test(key))return 'var(--ms-green)';
 if(/qalaqah|qalqalah/.test(key))return 'var(--ms-blue)';
 if(/ham_wasl|laam_shamsiyah|slnt/.test(key))return 'var(--ms-gray)';
 return 'inherit';
};
async function readPage(book,page,signal){
 if(!book.text){
  const image=new Image();
  image.referrerPolicy='no-referrer';
  image.alt=book.name+' · '+page;
  image.src='https://www.assabile.com/media/mushaf/ed/'+book.id+'-v1/'+page+'.webp';
  signal.addEventListener('abort',()=>image.removeAttribute('src'),{once:true});
  await image.decode();
  if(!image.naturalWidth||!image.naturalHeight)throw Error('Mushaf');
  return {image};
 }
 const taj=book.id==='tajwid',id=taj?'hafs':book.id;
 const [font,body,colored]=await Promise.all([
  loadFont(id),json('https://api.quranpedia.net/v2/pages/'+page+'/ayahs?mushaf='+id,signal),
  taj?json('https://api.quran.com/api/v4/quran/verses/uthmani_tajweed?page_number='+page,signal):null
 ]);
 const rows=body.data;
 if(!Array.isArray(rows)||!rows.length||rows.length>100||body.meta?.total!==rows.length||
    (body.meta?.mushaf?.riwayah??'hafs')!==id||taj&&colored?.verses?.length!==rows.length)throw Error('Mushaf');
 for(const [i,row] of rows.entries()){
  if(row.page!==page||!Number.isInteger(row.surah)||!Number.isInteger(row.ayah)||row.ayah<1||
      row.key!==row.surah+':'+row.ayah||!arabicNames[row.surah-1]||typeof row.text!=='string'||!row.text.trim())throw Error('Mushaf');
  if(taj){
   const item=colored.verses[i];
   if(item.verse_key!==row.key)throw Error('Tajwid');
   row.parts=tajwidParts(item.text_uthmani_tajweed);
  }
 }
 return {font,rows};
}
function corners(){
 return [[0,0],[1,0],[1,1],[0,1]].map(([x,y],i)=>`<svg class="ms-corner" style="${x?'right':'left'}:0;${y?'bottom':'top'}:0;transform:rotate(${i*90}deg)" viewBox="0 0 34 34" fill="var(--page)" stroke="currentColor" aria-hidden="true"><path d="M1 33Q31 31 33 1H12Q1 1 1 12Z"/><path d="M2 28Q24 26 28 2" fill="none"/>${star(13,13,9)}<circle cx="13" cy="13" r="3"/></svg>`).join('');
}
const ornament=`<svg viewBox="0 0 110 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M0 12H110M12 12Q33-3 62 12T94 12Q80 2 62 12T12 12"/>${star(43,12,8)}</svg>`;
const sources=b=>!b.text?'Assabile':b.id==='tajwid'?'Quranpedia · Quran.com':'Quranpedia';
// Quran Journey uses the 6,236-verse Hafs numbering. These are zero-based
// offsets of the first verse on each page, plus an exclusive sentinel.
// Derived from https://api.quranpedia.net/v2/mushafs/hafs/ayahs (page field only).
const hafsStarts=[
 0,7,12,23,31,36,44,55,64,68,76,83,90,95,100,108,112,119,126,133,
 141,148,152,160,170,176,183,188,193,197,203,209,217,222,226,231,237,240,244,252,
 255,259,263,266,271,276,281,288,289,293,302,308,315,322,330,338,345,354,363,370,
 376,384,393,401,408,414,425,433,441,446,450,458,466,473,479,487,493,499,504,507,
 512,516,519,526,530,537,544,552,558,567,572,579,584,587,594,598,606,614,620,627,
 633,640,647,655,663,668,671,674,678,682,686,692,700,705,710,714,719,726,733,739,
 746,752,759,764,772,777,782,789,797,807,816,824,833,841,848,857,862,870,879,883,
 890,899,907,913,919,926,931,935,940,946,954,965,976,984,991,997,1005,1011,1021,1027,
 1035,1041,1049,1058,1074,1084,1091,1097,1103,1109,1113,1117,1124,1132,1141,1149,1160,1168,1176,1185,
 1193,1200,1205,1212,1221,1229,1235,1241,1248,1255,1261,1266,1271,1275,1282,1289,1296,1303,1307,1314,
 1321,1328,1334,1341,1346,1352,1357,1364,1370,1378,1384,1389,1397,1406,1417,1425,1434,1442,1452,1461,
 1470,1478,1485,1492,1501,1510,1518,1526,1535,1544,1554,1561,1570,1581,1590,1600,1610,1618,1626,1633,
 1639,1648,1659,1665,1674,1682,1691,1699,1707,1712,1720,1725,1735,1741,1749,1755,1760,1768,1774,1783,
 1792,1802,1817,1833,1853,1872,1892,1907,1915,1927,1935,1943,1955,1965,1973,1980,1988,1994,2003,2011,
 2019,2029,2036,2046,2056,2067,2078,2087,2095,2104,2115,2125,2133,2144,2155,2160,2167,2174,2185,2193,
 2201,2214,2223,2237,2250,2261,2275,2288,2301,2314,2326,2345,2360,2385,2399,2412,2424,2435,2446,2461,
 2473,2483,2493,2507,2518,2527,2540,2555,2564,2573,2584,2595,2600,2610,2618,2625,2633,2641,2650,2659,
 2667,2673,2690,2700,2715,2732,2747,2762,2777,2791,2801,2811,2818,2822,2827,2834,2844,2849,2852,2857,
 2866,2875,2887,2898,2910,2922,2932,2951,2971,2992,3015,3043,3068,3091,3115,3138,3159,3172,3181,3194,
 3203,3214,3222,3235,3247,3257,3265,3273,3280,3287,3295,3302,3311,3322,3329,3336,3346,3354,3363,3370,
 3378,3385,3392,3403,3414,3424,3433,3441,3450,3459,3469,3480,3488,3497,3503,3514,3523,3533,3539,3548,
 3555,3563,3568,3576,3583,3587,3595,3606,3613,3620,3628,3637,3645,3654,3663,3671,3678,3690,3698,3704,
 3717,3732,3745,3759,3775,3788,3812,3839,3864,3890,3914,3941,3970,3986,3996,4012,4031,4053,4063,4068,
 4079,4089,4098,4105,4114,4125,4132,4140,4149,4158,4166,4173,4182,4191,4199,4210,4218,4229,4238,4247,
 4256,4264,4272,4282,4287,4294,4303,4316,4323,4335,4347,4358,4372,4385,4398,4414,4432,4453,4473,4486,
 4495,4505,4515,4524,4530,4538,4545,4556,4564,4574,4583,4592,4598,4606,4611,4616,4623,4630,4645,4665,
 4681,4705,4726,4749,4766,4784,4810,4828,4852,4873,4895,4919,4942,4970,4995,5029,5055,5078,5086,5093,
 5099,5104,5110,5115,5125,5129,5135,5142,5150,5155,5161,5168,5177,5185,5192,5199,5208,5217,5222,5229,
 5236,5241,5253,5267,5287,5313,5331,5358,5385,5415,5429,5447,5460,5475,5494,5513,5542,5570,5596,5616,
 5641,5672,5702,5728,5758,5798,5829,5852,5881,5908,5931,5958,5989,6015,6041,6067,6092,6118,6135,6151,
 6176,6193,6207,6221,6236
];
function pageOf(index){
 if(!Number.isInteger(index)||index<0||index>=hafsStarts.at(-1))throw Error('Mushaf');
 let lo=0,hi=hafsStarts.length-1;
 while(lo+1<hi){
  const mid=(lo+hi)>>1;
  if(hafsStarts[mid]<=index)lo=mid;else hi=mid;
 }
 return lo+1;
}
const firstPage=book=>book.index.chapters[0];
function start(state,book){return state.positions?.[book.id]||book.id+':'+firstPage(book)}

// Use a single native media element per reading session. Each source is one
// complete ayah, so even a long pause or a seek cannot drift into another verse.
class VersePlayback {
 constructor(reader){this.reader=reader;this.p=reader.p}
 get row(){return this.reader.loaded?.rows?.[this.index??this.selected()]}
 get title(){return this.row?this.reader.chapter(this.row.surah)+' '+this.row.key:'Mushaf'}
 get choices(){
  const {hifz_reciters,verse_reciters}=this.p.data;
  return {assabile:hifz_reciters||{},everyayah:verse_reciters||{}};
 }
 selected(){
  const r=this.reader,ref=r.key.split(':').slice(2).join(':');
  return Math.max(0,r.loaded?.rows?.findIndex(row=>row.key===ref)??0);
 }
 valid(){
  const r=this.reader;
  return r.host?.isConnected&&r.owner===r.identity&&r.section==='read'&&r.loaded?.rows&&
   ['hafs','tajwid'].includes(r.book.id)&&(!r.route||r.route.valid())&&this.p.enabled(35);
 }
 preferred(chosen=this.p.cards.get(3)?.chosen){
  const r=this.reader,saved=r.state.voice;
  const [provider,id]=saved?.split(':')||[];
  const choices=this.choices;
  if(Object.hasOwn(choices[provider]||{},id))return saved;
  // A Journey session can already have its own selected recitation.
  if(r.route&&Object.hasOwn(choices.everyayah,r.route.reciter))return 'everyayah:'+r.route.reciter;
  if(chosen&&!chosen.recording){
   for(const [source,items] of Object.entries(choices)){
    const match=Object.keys(items).find(k=>items[k]===chosen.name);
    if(match)return source+':'+match;
   }
  }
  for(const [source,items] of Object.entries(choices)){
   if(Object.hasOwn(items,'Alafasy_128kbps'))return source+':Alafasy_128kbps';
  }
  for(const [source,items] of Object.entries(choices)){
   if(Object.keys(items).length)return source+':'+Object.keys(items)[0];
  }
 }
 t(key){return this.reader.tr(key,this.p.locale)}
 markup(){
  const r=this.reader,esc=r.esc;
  if(!['hafs','tajwid'].includes(r.book.id)||!this.p.data.verse_counts)return '';
  const voice=this.voice||this.preferred();
  if(!voice)return '';
  const options=Object.entries(this.choices).map(([source,items])=>
   '<optgroup label="'+(source==='assabile'?'Assabile':'EveryAyah')+'">'+
   Object.entries(items).map(([id,name])=>{
    const v=source+':'+id;
    return '<option value="'+esc(v)+'" '+(voice===v?'selected':'')+'>'+esc(name)+'</option>';
   }).join('')+'</optgroup>').join('');
  return `<section class="ms-listen" aria-label="Quran Studio">
    <div class="ms-line"><div><b>Quran Studio</b> · <bdi dir="ltr" data-ms-range></bdi></div>
     <select data-ms-voice aria-label="${esc(this.t('Reciteur'))}">${options}</select>
    </div>
    ${this.p.audioPlayer.strip('<button type="button" data-ms-play></button>',
     '<input type="range" min="0" step="0.05" hidden aria-label="'+esc(this.t('Spring naar een tijdstip'))+'">','',
     '<button type="button" data-ms-stop></button>')}
    <div class="ms-line"><small aria-live="polite" data-ms-info></small>
     <label>${esc(this.t('Volume'))}<input type="range" data-ms-level min="0" max="100" value="100"></label></div>
   </section>`;
 }
 bind(){
  this.box=this.reader.host.querySelector('.ms-listen');
  if(!this.box){this.stop();return}
  const el=q=>this.box.querySelector(q);
  this.bar=el('.nh-strip');
  this.select=el('select');
  this.toggle=el('[data-ms-play]');
  this.end=el('[data-ms-stop]');
  this.seek=el('.signal input');
  this.level=el('[data-ms-level]');
  this.end.onclick=()=>this.stop();
  this.toggle.onclick=()=>this.running?this.pause():this.resume();
  this.select.onchange=()=>this.changeVoice(this.select.value);
  this.level.oninput=()=>{
   this.volume=Number(this.level.value)/100;
   if(this.audio){this.audio.muted=false;this.audio.volume=this.volume}
  };
  this.seek.oninput=()=>{if(Number.isFinite(this.audio?.duration))this.audio.currentTime=+this.seek.value};
  this.render();
 }
 get running(){return this.loading||!!this.audio&&!this.audio.paused&&!this.audio.ended}
 progress(){
  if(!this.box)return;
  const a=this.audio,d=a?.duration;
  this.seek.hidden=!(Number.isFinite(d)&&d>0);
  if(!this.seek.hidden){this.seek.max=d;this.seek.value=a.currentTime}
  this.bar.style.setProperty('--at',(this.seek.hidden?0:100*a.currentTime/d)+'%');
 }
 render(follow=false){
  if(!this.box?.isConnected||!this.reader.host?.isConnected||!this.row)return;
  const r=this.reader,player=this.p.audioPlayer,a=this.audio;
  const verse=this.audible&&this.running&&!a?.seeking?this.row.key:null;
  player.transport(this.toggle,this.running?'pause':'play',this.t(this.running?'Pauzeren':a?'Hervatten':'Afspelen'));
  player.transport(this.end,'stop',this.t('Stoppen'));
  this.end.hidden=this.index==null;
  this.level.value=Math.round((a?.muted?0:a?.volume??this.volume??1)*100);
  const last=r.loaded.rows.at(-1).key;
  const range=this.row.key+(this.row.key===last?'':' – '+last);
  const position=this.box.querySelector('[data-ms-range]');
  if(position.textContent!==range)position.textContent=range;
  const info=this.box.querySelector('[data-ms-info]');
  const text=this.error?this.t('Audio niet beschikbaar'):this.loading?this.t('Audio laden…'):
   (this.select.value.startsWith('assabile:')?'Assabile':'EveryAyah')+' · '+this.t('Dit apparaat');
  if(info.textContent!==text)info.textContent=text;
  this.progress();
  player.meter(this.bar,verse?a:null,!!verse);
  for(const el of r.host.querySelectorAll('.ms-verse')){
   if(el.dataset.key!==verse){el.removeAttribute('aria-current');continue}
   el.setAttribute('aria-current','true');
   if(!follow||r.draft!=null||r.margin||document.hidden)continue;
   const bounds=el.getBoundingClientRect(),dialog=r.host.closest('dialog')?.getBoundingClientRect();
   const top=(dialog?.top||0)+this.box.offsetHeight+12,bottom=(dialog?.bottom||innerHeight)-14;
   if(bounds.top<top||bounds.bottom>bottom)el.scrollIntoView({block:'start',behavior:'instant'});
  }
 }
 async changeVoice(voice){
  const r=this.reader;
  if(r.saving||this.p.busy||!this.valid()){
   this.select.value=this.voice||this.preferred();return;
  }
  const play=this.running,index=this.index;
  this.stop();
  this.select.value=voice;
  this.voice=voice;
  this.index=index;
  if(play)this.play(index);else this.render();
  if(!await r.write('voice',r.book.id,voice))this.stop();
 }
 pause(){
  if(!this.running)return;
  if(this.loading){
   const {index,voice}=this;
   this.stop();this.index=index;this.voice=voice;this.select.value=voice;
  }else this.audio.pause();
  this.audible=false;this.render();
 }
 silenceOthers(){
  const p=this.p;
  for(const other of [p.mushaf,p.journey?.planReader]){
   if(other&&other!==this.reader)other.player.pause();
  }
  const studio=p.cards.get(3)?.ui?.audio;
  if(studio&&!studio.paused)studio.pause();
  if(p.journey?.audio)p.journey.stop();
 }
 async resume(){
  if(!this.audio)return this.play(this.index??this.selected());
  if(!this.valid())return this.stop();
  const a=this.audio;
  this.silenceOthers();
  try{await a.play()}catch{if(this.audio===a&&a.paused)this.fail()}
 }
 jump(index){
  if(this.audio&&!this.p.adhanPause?.active){
   this.audio.pause();
   this.play(index);
  }
 }
 async play(index){
  if(!this.valid()||!this.reader.loaded.rows[index])return this.stop();
  const voice=this.voice=this.select.value;
  const [provider,id]=voice.split(':'),catalog=this.choices[provider];
  if(!catalog||!Object.hasOwn(catalog,id))return this.stop();
  this.silenceOthers();
  this.events?.abort();
  const events=this.events=new AbortController();
  const a=this.audio??=new Audio();
  const current=()=>this.events===events;
  this.index=index;
  this.audible=false;this.loading=true;this.error=false;
  this.render();
  const {surah,ayah}=this.row,counts=this.p.data.verse_counts;
  if(!(ayah>=1&&ayah<=counts[surah-1]))return this.fail();
  try{
   const url=provider==='assabile'?await this.p.studioVerseClip(counts,surah,ayah,id):
    'https://everyayah.com/data/'+encodeURIComponent(id)+'/'+String(surah).padStart(3,'0')+String(ayah).padStart(3,'0')+'.mp3';
   if(!current())return;
   if(!this.valid())return this.stop();
   const on=(type,fn)=>a.addEventListener(type,fn,{signal:events.signal});
   on('playing',()=>{
    if(!this.valid())return this.stop();
    if(a.src!==url||a.paused||a.ended||a.seeking)return;
    this.silenceOthers();
    this.p.trackListening(a,'listen',{title:this.title,artist:catalog[id],album:'Quran Studio',
     next:index+1<this.reader.loaded.rows.length?()=>this.jump(index+1):null,
     previous:index?()=>this.jump(index-1):null,onStop:()=>this.stop()});
    this.loading=false;this.audible=!a.paused;
    this.render(true);
   });
   on('pause',()=>{if(a.paused){this.loading=false;this.audible=false;this.render()}});
   for(const event of ['waiting','seeking'])on(event,()=>{this.audible=false;this.render()});
   on('ended',()=>{if(a.ended)this.play(index+1)});
   on('error',()=>{if(a.error)this.fail()});
   on('timeupdate',()=>this.progress());
   on('volumechange',()=>{this.volume=a.volume;this.render()});
   if(this.volume!=null)a.volume=this.volume;
   await this.p.audioPlayer.play(a,url);
  }catch{if(current())this.fail()}
 }
 fail(){
  const {index,voice}=this;
  this.stop();
  this.index=index;this.voice=voice;this.error=true;this.select.value=voice;
  this.render();
 }
 stop(){
  this.events?.abort();this.events=null;
  const a=this.audio;
  this.audio=null;this.audible=false;this.loading=false;this.error=false;
  this.voice=null;this.index=null;
  if(a){
   this.p.releaseReaderAudio(a);
   a.pause();a.removeAttribute('src');a.load();
  }
  if(this.select&&this.reader.loaded)this.select.value=this.preferred();
  this.render();
 }
 detach(){
  if(this.bar)this.p.audioPlayer.meter(this.bar,null,false);
  this.box=this.bar=this.select=this.level=this.seek=this.toggle=this.end=null;
 }
}

export class Mushaf {
 constructor(panel,chapters,esc,tr){
  this.p=panel;this.chapters=chapters;this.esc=esc;this.tr=tr;this.player=new VersePlayback(this);this.reset();
 }
 get audio(){return this.player.audio}
 syncStudio(chosen){
  const player=this.player;
  if(player.select&&player.index==null&&!this.state.voice){
   player.select.value=player.preferred(chosen);player.render();
  }
 }
 get state(){return this.p.data?.personal?.mushaf||{}}
 get identity(){return [this.p._hass?.user?.id,this.p.data?.household?.active,this.p.member].join('/')}
 get art(){return this.p.visual('mushaf_layout')==='illuminated'}
 get pending(){return this.saving||this.draft!=null}
 get selected(){return this.margin||this.key}
 word(key){return labels[key].split('|')[lang.indexOf(this.p.locale)]||labels[key].split('|')[1]}
 reset(){
  this.cancel();this.player.detach();this.player.volume=null;
  this.route=null;this.owner='';this.expanded=false;this.section='shelf';this.book=null;this.key='';this.host=null;
  this.printed=false;this.printError=false;
  this.loaded=null;this.margin=null;this.draft=null;this.saving=false;this.error='';this.size=0;this.zoom=0;this.notice='';
 }
 cancel(){this.player.stop();this.request?.abort();this.request=null;clearTimeout(this.timeout);this.cancelPrint()}
 cancelPrint(){this.printRequest?.abort();this.printRequest=null}
 markup(){return '<div data-mushaf data-i18n-skip></div>'}
 preview(layout){
  const art=layout==='illuminated';
  return style+`<div class="ms ${art?'art':''}" data-i18n-skip><div class="ms-paper">${art?corners():''}<div class="ms-peek">${art?cover(0):icon('')}<div><small>${this.word('shelf')} · 13</small><div class="ms-title">Ḥafṣ · Madinah</div><div class="ms-heading" lang="ar">${art?ornament:''}الفاتحة</div>${this.word('page')} 1 / 604</div></div></div></div>`;
 }
 mount(host=this.p.shadowRoot.querySelector('[data-mushaf]')){
  if(this.owner!==this.identity||!this.p.enabled(35))this.reset();
  this.owner=this.identity;this.host=host;
  if(!host){
   this.player.detach();this.cancel();
   if(!this.loaded?.image)this.printed=false;
   return;
  }
  if(!this.book)this.book=bookFor(this.state.last)||books[0];
  host.onclick=e=>{
   const target=e.target.closest('[data-ms]');
   if(this.route&&e.detail>1&&['advance','through'].includes(target?.dataset.ms))return;
   if(target&&!target.disabled)this.act(target.dataset.ms,target.dataset.key);
  };
  host.oninput=e=>{
   if(e.target.matches('textarea')){
    const text=e.target.value;
    if(this.draft==null)this.original=this.state.saved?.[this.margin]?.note||'';
    this.draft=text===this.original?null:text;
    const status=host.querySelector('[role=status]');if(status)status.textContent='';
   }
  };
  host.onchange=e=>{
   const {value,dataset}=e.target;
   if(dataset.jump&&value){
    const section=e.target.selectedIndex;
    e.target.selectedIndex=0;
    this.act('page',dataset.jump==='surah'&&this.book.text&&!this.printed?value+':'+section+':1':value);
   }
   if(dataset.edition)this.act(this.route?'binding':'select',value);
  };
  host.onsubmit=e=>{
   e.preventDefault();
   const field=e.target.querySelector('[name=folio]');
   if(field?.checkValidity())this.act('page',String(+field.value));
  };
  this.paint();
  if(this.section==='read'&&!this.loaded&&!this.request&&!this.error)this.open(this.key);
 }
 btn(cmd,label,svg='',key='',on=null,css='',disabled=false){
  return `<button type="button" class="${css}" data-ms="${cmd}" data-key="${this.esc(key)}" aria-label="${this.esc(label)}" ${on===null?'':'aria-pressed="'+on+'"'} ${disabled?'disabled':''}>${icon(svg,on)}${css.includes('ms-icon')?'':'<span class="'+(svg&&!css.includes('ms-cta')?'ms-label':'')+'">'+this.esc(label)+'</span>'}</button>`;
 }
 caption(key){
  const [id,n,s,a]=key.split(':'),book=bookFor(id);
  if(!book)return '';
  return book.name+(n?' · '+this.word('page')+' '+n:'')+(a?' · '+this.chapter(+s)+' '+s+':'+a:'');
 }
 chapter(s){return ['ar','ur'].includes(this.p.locale)?arabicNames[s-1]:this.chapters[s-1]}
 actions(key,compact=false){
  const entry=this.state.saved?.[key],label=this.word('star'),css=compact?'ms-icon':'';
  return this.btn('star',label,'star',key,!!entry?.star,css)+this.btn('note',this.word('notes'),'note',key,!!entry?.note,css);
 }
 shelf(){
  const b=this.book,index=books.indexOf(b),startKey=start(this.state,b),last=this.state.last;
  const selected=Math.floor(index/4)*4,offset=Math.min(books.length-4,selected);
  const group=this.expanded?books:books.slice(offset,offset+4);
  const options=printed=>books.filter(q=>Boolean(q.text)!==printed).map(q=>`<option value="${q.id}" ${q===b?'selected':''}>${q.name}</option>`).join('');
  return `<div class="ms-line"><div class="ms-head"><div class="ms-title">${this.word('shelf')}</div><small>${books.length} ${this.word('editions')}</small></div>
   ${this.btn('saved',this.word('saved'),'star')}</div>
   <div class="ms-modes">
    <button type="button" data-ms="mode" data-key="reading" aria-pressed="${!!b.text}">${this.word('reading')}</button>
    <button type="button" data-ms="mode" data-key="print" aria-pressed="${!b.text}">${this.word('print')} <small>Assabile</small></button>
   </div>
   ${this.art?`<div class="ms-shelf">${group.map(book=>{
    const i=books.indexOf(book),marked=this.state.saved?.[book.id]?.star;
    return `<button type="button" class="ms-volume" aria-pressed="${book===b}" data-ms="select" data-key="${book.id}">${cover(i)}<span>${book.name}</span>${marked?'<span class="ms-spine">'+icon('star',true)+'</span>':''}</button>`;
   }).join('')}</div>`:''}
   <div class="ms-line ms-nav"><select data-edition="yes" aria-label="${this.word('select')}">
    <optgroup label="${this.word('reading')}">${options(false)}</optgroup>
    <optgroup label="${this.word('print')} · Assabile">${options(true)}</optgroup></select>
    ${this.art?this.btn('expand',this.word('all'),'shelf','',!!this.expanded):''}</div>
   <div class="ms-line ms-resume"><div class="ms-head"><b>${b.name}</b>
   <small>${this.word(b.text?'reading':'print')} · ${this.word('page')} ${startKey.split(':')[1]} / ${b.pages}</small>
   <small>${sources(b)}</small></div><div class="ms-group">${this.actions(b.id,true)}
   ${this.btn('open',this.word(this.state.positions?.[b.id]?'resume':'read'),'book',startKey,null,'ms-cta')}</div></div>
   ${last&&b.id!==last?`<div class="ms-nav">${this.btn('open',this.word('resume')+' · '+this.caption(this.state.positions[last]),'book',this.state.positions[last])}</div>`:''}
   ${this.margin?this.editor():''}`;
 }
 editor(){
  const key=this.margin,txt=this.state.saved?.[key]?.note||'';
  return `<aside class="ms-margin"><div class="ms-line"><strong>${this.word('margin')}</strong>${this.btn('close',this.word('close'),'close','',null,'ms-icon')}</div>
    <div>${this.esc(this.caption(key))}</div>
    <label>${this.word('notes')}<textarea maxlength="2000" rows="5" dir="auto">${this.esc(this.draft??txt)}</textarea></label>
    <div class="ms-line">${this.btn('save',this.word('save'),'save',key,null,'ms-cta')}${txt?this.btn('erase',this.word('remove')):''}</div>
   </aside>`;
 }
 saved(){
  const items=Object.entries(this.state.saved||{}).filter(([key])=>bookFor(key.split(':')[0])).reverse();
  return `<div class="ms-line"><div class="ms-head ms-title">${this.word('saved')}</div>${this.btn('back',this.word('close'),'close','',null,'ms-icon')}</div>
   ${this.margin?this.editor():''}
   ${items.map(([key,item])=>`<div class="ms-entry">
    <button type="button" data-ms="open" data-key="${this.esc(key)}"><bdi>${this.esc(this.caption(key))}</bdi>${item.note?'<small dir="auto">'+this.esc(item.note)+'</small>':''}</button>
    ${this.actions(key,true)}</div>`).join('')||'<p>'+this.word('empty')+'</p>'}`;
 }
 pager(){
  const n=this.page,limit=this.book.pages;
  return `<form class="ms-pager" dir="ltr">
   ${this.btn('page',this.word('next'),'left',String(n+1),null,'ms-icon',n>=limit)}
   <input type="number" inputmode="numeric" name="folio" required min="1" max="${limit}" value="${n}" aria-label="${this.word('page')}">
   <output>/ ${limit}</output><button type="submit">${this.word('read')}</button>
   ${this.btn('page',this.word('back'),'right',String(n-1),null,'ms-icon',n<=1)}</form>`;
 }
 jump(type,list){
  if(!list.length)return '';
  return `<select data-jump="${type}" aria-label="${this.word(type)}"><option value="">${this.word(type)}</option>
   ${list.map((p,i)=>`<option value="${p}">${i+1}${type==='surah'?'. '+this.esc(this.chapter(i+1)):''} · ${p}</option>`).join('')}</select>`;
 }
 // A Journey session has its own cursor and draft, independent of the free reader.
 forPlan(host,route){
  this.player.pause();
  const reader=new Mushaf(this.p,this.chapters,this.esc,this.tr);
  reader.owner=this.identity;
  reader.route={...route,pages:Mushaf.planPages(route.entries)};
  reader.book=bookFor(this.state.last==='tajwid'?'tajwid':'hafs');
  reader.mount(host);
  return reader;
 }
 static planPages(entries){
  const pages=[];
  for(const entry of entries){
   const page=pageOf(entry.index),prev=pages.at(-1);
   // Finish the current block before a second pass starts, even on the same folio.
   if(!prev||prev.page!==page||prev.entries.at(-1).index>=entry.index)pages.push({page,entries:[]});
   pages.at(-1).entries.push(entry);
  }
  return pages;
 }
 openPart(index){
  const route=this.route,part=route.pages[index];
  if(!part)return;
  route.cursor=index;
  return this.open([this.book.id,part.page,part.entries[0].ref].join(':'));
 }
 planHeader(){
  const {pages,cursor,progress}=this.route;
  const {done,total}=progress(),part=pages[cursor],rows=part.entries;
  const title=this.route.caption(rows);
  return `<section class="ms-plan"><div class="ms-line">
   <div><bdi><b>${this.esc(title)}</b></bdi> · ${this.word('page')} ${part.page}</div>
   <select data-edition="yes" aria-label="${this.word('select')}">${books.slice(0,2).map(b=>`<option value="${b.id}" ${this.book===b?'selected':''}>${b.name}</option>`).join('')}</select>
   </div><div class="ms-line"><small>${this.word('readCount')}</small><bdi dir="ltr">${done} / ${total}</bdi></div>
   <progress aria-label="${this.word('readCount')}" value="${done}" max="${total}"></progress>
   <small>${this.word('planHint')}</small></section>`;
 }
 planControls(){
  const {pages,cursor,read}=this.route,part=pages[cursor],last=cursor===pages.length-1;
  const ref=this.key.split(':').slice(2).join(':');
  const selected=part.entries.findIndex(e=>ref===e.ref);
  const partial=selected>=0&&selected<part.entries.length-1&&!read(part.entries[selected].id);
  return `<div class="ms-progress">
   ${cursor?this.btn('previous',this.word('back'),'right','',null,'ms-icon'):''}
   ${partial?this.btn('through',this.word('readThrough')+' · '+part.entries[selected].ref,'',String(selected)):''}
   ${this.btn('advance',this.word(last?'finishPart':'next'),last?'save':'left','',null,'ms-cta')}</div>`;
 }
 async advance(through){
  const route=this.route;
  if(!route||!this.loaded||this.request)return;
  if(!route.valid()){this.notice=this.word('planChanged');this.paint();return}
  const {pages,cursor}=route,rows=pages[cursor].entries;
  const count=through==null?rows.length:through+1;
  if(!(count>0&&count<=rows.length))return;
  const ids=rows.slice(0,count).map(r=>r.id).filter(id=>!route.read(id));
  const next=rows[count]||pages[cursor+1]?.entries[0];
  if(ids.length){
   this.saving=true;
   this.host.setAttribute('aria-busy','true');
   let ok=false;
   try{ok=await route.commit(ids,next?.id)}
   finally{this.saving=false;this.host?.removeAttribute('aria-busy')}
   if(this.route!==route||this.owner!==this.identity||!this.host?.isConnected)return;
   if(!ok){this.notice=this.word('unsaved');this.paint();return}
  }
  if(!next||through!=null){route.close();return}
  return this.openPart(cursor+1);
 }
 scan(b){
  const n=this.page,linked=b!==this.book;
  const head=`<div class="ms-scan-head">
   ${this.btn('shelf',this.word('shelf'),'shelf','',null,'ms-icon')}
   <div class="ms-head"><b>${b.name}</b><small>${sources(b)}</small></div>
   <div class="ms-group ms-path">${this.jump('surah',b.index.chapters)}${this.jump('juz',b.index.juz)}</div>
   ${this.btn('saved',this.word('saved'),'saved','',null,'ms-icon')}
   ${this.loaded?this.actions(this.book.id+':'+n,true):''}</div>`;
  if(!this.loaded)return head+this.loading();
  const back=linked?this.btn('verses',this.word('reading')+' · '+this.book.name,'book','',null,'ms-cta'):'';
  if(!this.loaded.image)return head+back+this.loading();
  return head+`<div class="ms-reader"><div class="ms-paper ms-scan">
   <div class="ms-scan-tools">
    <div class="ms-group" dir="ltr">
     ${this.btn('page',this.word('next'),'left',String(n+1),null,'ms-icon',n>=b.pages)}
     <output aria-label="${this.word('page')}">${n} / ${b.pages}</output>
     ${this.btn('page',this.word('back'),'right',String(n-1),null,'ms-icon',n<=1)}
    </div>
    ${back}
    <div class="ms-group">
     ${this.btn('smaller',this.word('smaller'),'minus','',null,'ms-icon',!this.zoom)}
     ${this.btn('fit',this.word('fit'),'fit','',null,'ms-icon',!this.zoom)}
     ${this.btn('larger',this.word('larger'),'plus','',null,'ms-icon',this.zoom>=4)}
    </div>
   </div>
   <div class="ms-print" dir="rtl"></div></div>
   ${this.margin?this.editor():''}</div><div class="ms-nav ms-pager">${this.pager()}</div>`;
 }
 loading(){
  return `<div class="ms-message" role="status">${this.word(this.error?'failed':'loading')}${this.error?this.btn('open',this.word('retry'),'',this.key):''}</div>`;
 }
 reader(){
  if(!this.book.text)return this.scan(this.book);
  if(this.printed)return this.scan(bookFor(this.book.print))+(this.loaded?this.player.markup():'');
  const b=this.book,page=b.id+':'+this.page,show=!!this.loaded;
  const controls=this.route?this.planHeader():`<div class="ms-line"><div class="ms-group">${this.btn('shelf',this.word('shelf'),'shelf')}<strong>${b.name}</strong></div>
   <div class="ms-group">${this.btn('saved',this.word('saved'),'star')}${show&&this.key!==page?this.btn('star',this.word('mark'),'pin',page,!!this.state.saved?.[page]?.star,'ms-icon'):''}</div></div>
   <div class="ms-nav"><div class="ms-group ms-path">${this.jump('surah',b.index.chapters)}${this.jump('juz',b.index.juz)}</div>${this.pager()}</div>`;
  if(!show)return controls+this.loading();
  const data=this.loaded,ref=this.key.split(':').slice(2).join(':'),size=this.size;
  const name=ref?this.chapter(+this.key.split(':')[2])+' '+ref:this.word('page')+' '+this.page;
  const player=this.player.markup();
  const action=`<div class="ms-line ms-nav"><div class="ms-head"><b>${this.esc(name)}</b><small>${this.word(player?'listenHint':'hint')}</small></div>
   <div class="ms-group">${ref?this.btn('clear',this.word('page'),'close','',null,'ms-icon'):''}${this.actions(this.key)}
   ${this.btn('smaller',this.word('smaller'),'minus','',null,'ms-icon',size<=-1)}${this.btn('larger',this.word('larger'),'plus','',null,'ms-icon',size>=4)}</div></div>`;
  const edition=!this.route&&bookFor(b.print);
  const view=edition?`<div class="ms-switch">
   ${this.printError?'<span role="status">'+this.word('failed')+'</span>':''}
   ${this.btn('print',this.word('print')+' · '+edition.name+' · Assabile','book','',null,'ms-cta')}</div>`:'';
  return controls+view+action+player+`<div class="ms-reader"><div class="ms-paper${this.route?'':' ms-folio'}">${this.art?corners():''}
    ${this.textPage(data,ref)}
    <div class="ms-foot">${this.word('page')} ${this.page} · ${sources(b)}</div></div>
    ${this.margin?this.editor():''}</div>${this.route?this.planControls():'<div class="ms-nav ms-pager">'+this.pager()+'</div>'}`;
 }
 textPage(data,ref){
  const esc=this.esc;
  const opening=!this.route&&data.rows.every(row=>row.surah===1);
  return `<div class="ms-ar${opening?' ms-opening':''}" lang="ar" dir="rtl" style="font-family:${data.font};font-size:calc(clamp(23px,4cqw,31px) + ${this.size*4}px)">`+
   data.rows.map((r,i)=>{
    const heading=(!i||r.ayah===1)?`<div class="ms-heading">${this.art?ornament:''}<span>${arabicNames[r.surah-1]}</span>${this.art?ornament:''}</div>`:'';
    const basmala=r.basmalah?`<div>${esc(r.basmalah)}</div>`:'';
    const body=r.parts?r.parts.map(([rule,s])=>!rule?esc(s):`<i style="color:${ruleColor(rule)}">${esc(s)}</i>`).join(''):esc(r.text);
    return heading+basmala+`<button type="button" class="ms-verse" ${this.state.saved?.[this.book.id+':'+this.page+':'+r.key]?'data-marked':''} data-ms="verse" data-key="${r.key}" aria-pressed="${ref===r.key}">${body} <span class="ms-end">۝${String(r.ayah).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x])}</span></button> `;
   }).join('')+'</div>';
 }
 paint(){
  const host=this.host;
  if(!host?.isConnected||this.owner!==this.identity)return;
  this.player.detach();
  host.innerHTML=style+`<div class="ms ${this.art?'art':''}">${this.section==='shelf'?this.shelf():this.section==='saved'?this.saved():this.reader()}<div role="status">${this.esc(this.notice)}</div></div>`;
  this.player.bind();
  const frame=host.querySelector('.ms-print');
  if(frame){
   const image=this.loaded.image;
   image.style.setProperty('--ms-ratio',image.naturalWidth/image.naturalHeight);
   image.style.setProperty('--ms-zoom',1+this.zoom*.4);
   frame.append(image);
  }
  const area=host.querySelector('.ms-ar');
  if(area){
   const rgb=getComputedStyle(area).color.match(/\d+/g).map(Number);
   const light=rgb[0]*.299+rgb[1]*.587+rgb[2]*.114>140;
   const palette=light?['#ffa796','#70dfb0','#9fcaff','#c0c2c6']:['#a62c2b','#086444','#1e519b','#585966'];
   ['red','green','blue','gray'].forEach((k,i)=>area.style.setProperty('--ms-'+k,palette[i]));
  }
 }

 static demo(state={},value){
  if((state.rev||0)!==value.rev)throw Error('Mushaf');
  const next=structuredClone(state),{op,key}=value;
  if(op==='voice'){
   next.voice=value.value;
  }else if(op==='position'){
   next.last=key.split(':')[0];(next.positions??={})[next.last]=key;
  }else{
   const saved=next.saved??={},entry=saved[key]??={};
   if(value.value)entry[op]=value.value;else delete entry[op];
   if(!entry.star&&!entry.note)delete saved[key];
   if(Object.keys(saved).length>1000||Object.values(saved).reduce((n,r)=>n+(r.note?.length||0),0)>120000)throw Error('Mushaf');
  }
  next.rev=value.rev+1;
  return next;
 }
 async write(op,key,value){
  const owner=this.owner;
  if(!this.host?.isConnected||owner!==this.identity||!this.p.enabled(35))return false;
  const payload={op,key,rev:this.state.rev||0};
  if(op!=='position')payload.value=value;
  try{Mushaf.demo(this.state,payload)}catch{this.notice=this.word('limit');this.paint();return false}
  this.saving=true;
  this.host.setAttribute('aria-busy','true');
  const ok=await this.p.change('mushaf',payload,false);
  if(this.owner!==owner||this.identity!==owner)return false;
  this.saving=false;
  this.host?.removeAttribute('aria-busy');
  if(!ok){this.notice=this.word('unsaved');this.paint()}
  return !!ok;
 }
 alignScan(){
  const scan=this.host.querySelector('.ms-scan'),head=this.host.querySelector('.ms-scan-head');
  if(!scan||!head)return;
  const bottom=scan.getBoundingClientRect().bottom,top=head.getBoundingClientRect().top;
  if(bottom>innerHeight||top<0)(bottom-top+10<=innerHeight?head:scan).scrollIntoView({block:'start'});
 }
 // Keep the active edition, verse cursor, notes and audio when viewing its print.
 // A scan is optional and is never part of a partial Journey reading.
 async showPrint(){
  const data=this.loaded,edition=bookFor(this.book.print);
  if(this.route||!data?.rows||!edition||this.printRequest)return;
  this.printed=true;this.printError=false;
  this.paint();
  if(data.image){this.alignScan();return}
  const req=this.printRequest=new AbortController(),timeout=setTimeout(()=>req.abort(),16000);
  try{
   const {image}=await readPage(edition,this.page,req.signal);
   if(req.signal.aborted)throw Error('Mushaf');
   if(this.printRequest!==req||this.loaded!==data||this.owner!==this.identity)return;
   data.image=image;
  }catch{
   if(this.printRequest!==req||this.loaded!==data||this.owner!==this.identity)return;
   this.printed=false;this.printError=true;
  }finally{
   clearTimeout(timeout);
   if(this.printRequest===req)this.printRequest=null;
  }
  this.paint();
  if(this.printed)this.alignScan();
 }
 async open(key){
  const [id,n]=key.split(':'),book=bookFor(id),page=Number(n);
  if(!book||!Number.isInteger(page)||page<1||page>book.pages)return;
  this.cancel();
  if(book!==this.book||!book.print||this.route||this.section==='saved')this.printed=false;
  if(book!==this.book)this.zoom=0;
  this.printError=false;
  this.book=book;this.section='read';this.page=page;this.key=key;
  this.margin=null;this.loaded=null;this.error='';this.notice='';
  const req=this.request=new AbortController(),owner=this.owner;
  this.paint();
  const top=this.host?.getBoundingClientRect().top;
  if(!this.route&&top<0)this.host.scrollIntoView({block:'start'});
  this.timeout=setTimeout(()=>req.abort(),16000);
  try{
   const data=await readPage(book,page,req.signal);
   if(req!==this.request||owner!==this.identity||!this.host?.isConnected)return;
   if(req.signal.aborted)throw Error('Mushaf');
   const ref=key.split(':').slice(2).join(':');
   if(ref&&!data.rows?.some(r=>r.key===ref))throw Error('Mushaf');
   if(this.route){
    if(!this.route.valid()){this.error='page';this.notice=this.word('planChanged');this.paint();return}
    const part=this.route.pages[this.route.cursor];
    if(page!==part.page||data.rows.length!==hafsStarts[page]-hafsStarts[page-1])throw Error('Mushaf');
    data.rows=part.entries.map(({index,ref})=>{
     const row=data.rows[index-hafsStarts[page-1]];
     if(row?.key!==ref)throw Error('Mushaf');
     return row;
    });
   }
   this.loaded=data;
   if(this.printed)this.showPrint();else this.paint();
   if(this.route)this.host.closest('dialog').scrollTop=0;
   else if(data.image)this.alignScan();
   else if(ref&&!this.printed)this.host.querySelector('.ms-verse[aria-pressed=true]')?.scrollIntoView({block:'center'});
   if(this.state.last!==id||this.state.positions?.[id]!==key)await this.write('position',key);
  }catch{
   if(this.request!==req)return;
   this.loaded=null;this.error='page';this.paint();
  }finally{if(req===this.request){clearTimeout(this.timeout);this.request=null}}
 }
 async act(cmd,key){
  if(this.saving||this.p.busy||this.owner!==this.identity)return;
  this.notice='';
  if(!['save','erase','star','larger','smaller','fit','print','verses'].includes(cmd)&&this.draft!=null){
   if(!confirm(this.word('discard'))){if(cmd==='binding')this.host.querySelector('[data-edition]').value=this.book.id;return}
   this.draft=null;
  }
  if(this.route){
   if(['previous','binding','open','verse','clear'].includes(cmd)&&!this.route.valid()){
    this.notice=this.word('planChanged');this.paint();return;
   }
   if(cmd==='previous')return this.openPart(this.route.cursor-1);
   if(cmd==='advance'||cmd==='through')return this.advance(cmd==='through'?Number(key):null);
   if(cmd==='binding'&&['hafs','tajwid'].includes(key)){
    this.book=bookFor(key);return this.openPart(this.route.cursor);
   }
  }
  const pos=this.book.id+':'+this.page;
  if(cmd==='print')return this.showPrint();
  if(cmd==='verses'){
   this.cancelPrint();this.printed=false;this.paint();
   const selected=this.host.querySelector('.ms-verse[aria-pressed=true]');
   if(selected)selected.scrollIntoView({block:'center'});
   else this.host.querySelector('.ms-switch')?.scrollIntoView({block:'nearest'});
   return;
  }
  if(cmd==='open'&&key.includes(':'))return this.open(key);
  if(cmd==='page')return this.open(this.book.id+':'+key);
  if(cmd==='mode'){
   const matches=b=>b&&Boolean(b.text)===(key==='reading'),last=bookFor(this.state.last);
   this.expanded=false;
   if(!matches(this.book))this.book=bookFor(this.book.print)||(matches(last)?last:books.find(matches));
   this.margin=null;this.zoom=0;
  }
  if(cmd==='open'||cmd==='select'){
   if(this.book.id!==key)this.zoom=0;
   this.book=bookFor(key);this.section='shelf';this.margin=null;
  }
  if(cmd==='expand')this.expanded=!this.expanded;
  if(cmd==='back'||cmd==='shelf'){
   this.section=cmd==='back'&&this.returnTo==='read'&&this.loaded?'read':'shelf';
   if(this.section==='shelf'){this.cancel();this.loaded=null;this.printed=false}
   this.margin=null;
  }
  if(cmd==='saved'){
   this.cancel();this.returnTo=this.section;this.section='saved';this.margin=null;
   if(!this.loaded?.image)this.printed=false;
  }
  if(cmd==='close')this.margin=null;
  if(cmd==='note')this.margin=this.margin===key?null:key;
  if(cmd==='fit')this.zoom=0;
  if(cmd==='larger'||cmd==='smaller'){
   const delta=cmd==='larger'?1:-1;
   if(this.book.text&&!this.printed)this.size=Math.max(-1,Math.min(4,this.size+delta));
   else this.zoom=Math.max(0,Math.min(4,this.zoom+delta));
  }
  if(cmd==='verse'||cmd==='clear'){
   const next=cmd==='clear'||(!this.route&&this.key===pos+':'+key)?pos:pos+':'+key;
   if(next!==this.key&&!await this.write('position',next))return;
   const playing=this.player.running;
   this.player.stop();
   this.key=next;
   if(playing)this.player.play(this.player.selected());
   if(this.margin)this.margin=this.key;
  }
  if(cmd==='star'){
   if(!await this.write('star',key,!this.state.saved?.[key]?.star))return;
  }
  if(cmd==='save'||cmd==='erase'){
   if(this.draft!=null&&this.original!==(this.state.saved?.[this.margin]?.note||'')){
    this.notice=this.word('unsaved');this.paint();return;
   }
   if(cmd==='erase'&&!confirm(this.word('confirm')))return;
   const note=cmd==='erase'?'':(this.draft??this.state.saved?.[this.margin]?.note??'').trim();
   if(!await this.write('note',this.margin,note))return;
   this.draft=null;
   this.notice=this.word('done');
   if(!note)this.margin=null;
  }
  this.paint();
  if(cmd==='note'&&this.margin)this.host.querySelector('textarea')?.focus();
  if((cmd==='verse'||cmd==='clear')&&!this.player.running){
   const bar=this.host.querySelector('.ms-nav .ms-head');
   if(bar?.getBoundingClientRect().top<0)bar.scrollIntoView({block:'nearest'});
  }
 }
}
