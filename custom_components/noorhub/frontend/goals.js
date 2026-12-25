// Profile goals and family challenges. Data stays in the integration's local store.
// Column order follows the language codes here. User-entered text is never translated.
const languages=['nl','en','de','fr','es','tr','id','ar','ur'];
const words={
  alarmNew:["Wekker instellen","Set an alarm","Wecker einrichten","Régler un réveil","Configurar alarma","Alarm kur","Atur alarm","ضبط منبّه","الارم لگائیں"],
  profile:["Profiel","Profile","Profil","Profil","Perfil","Profil","Profil","الملف الشخصي","پروفائل"],
  planner:["Wekker","Alarm","Wecker","Réveil","Alarma","Alarm","Alarm","المنبّه","الارم"],
  inactive:["Zet de module aan bij Modules.","Enable this module in Modules.","Aktiviere das Modul unter Module.","Activez ce module dans Modules.","Activa el módulo en Módulos.","Modüller bölümünde bu modülü açın.","Aktifkan di menu Modul.","فعّل الوحدة في قائمة الوحدات.","ماڈیولز میں یہ ماڈیول آن کریں۔"],
  remaining:["Nog te doen","Remaining","Noch offen","Reste à faire","Pendiente","Kalan","Tersisa","المتبقي","باقی"],
  personal:["Persoonlijke leerdoelen","Personal learning goals","Persönliche Lernziele","Objectifs personnels","Objetivos de aprendizaje","Hedeflerim","Target belajar pribadi","أهداف التعلّم الشخصية","ذاتی تعلیمی اہداف"],
  shared:["Gezamenlijke uitdagingen","Family challenges","Familienaufgaben","Défis en famille","Retos en familia","Aile etkinlikleri","Tantangan keluarga","تحديات عائلية","خاندانی چیلنجز"],
  alarms:["Wekkers van het gezin","Family alarms","Wecker der Familie","Réveils de la famille","Alarmas de la familia","Aile alarmları","Alarm keluarga","منبّهات العائلة","خاندان کے الارم"],
  private:["Alleen voor jou","Only you can see this","Nur für dich","Visible par vous seul","Solo para ti","Yalnızca sen görebilirsin","Hanya untukmu","خاص بك فقط","صرف آپ کے لیے"],
  together:["Samen, zonder ranglijst","Together, without rankings","Zusammen ohne Rangliste","Ensemble, sans classement","Juntos, sin clasificación","Sıralama olmadan birlikte","Bersama tanpa peringkat","معًا بلا ترتيب","مل کر، بغیر درجہ بندی"],
  choose:["Kies een voorbeeld of maak zelf een doel.","Choose a template or create your own goal.","Wähle eine Vorlage oder erstelle dein eigenes Ziel.","Choisissez un modèle ou créez votre objectif.","Elige un ejemplo o crea tu propio objetivo.","Bir örnek seç veya kendi hedefini oluştur.","Pilih contoh atau buat target sendiri.","اختر مثالًا أو أنشئ هدفك الخاص.","مثال منتخب کریں یا اپنا ہدف بنائیں۔"],
  sharedNote:["Iedereen ziet het totaal. Alleen je eigen bijdrage kun je wijzigen.","Everyone sees the total. You can only edit your own contribution.","Alle sehen die Summe. Du kannst nur deinen Beitrag ändern.","Le total est visible par tous. Vous modifiez uniquement votre contribution.","Todos ven el total. Solo puedes cambiar tu aportación.","Herkes toplamı görür. Yalnızca kendi katkını değiştirebilirsin.","Semua melihat jumlahnya. Hanya kontribusimu yang dapat kamu ubah.","يرى الجميع المجموع ويمكنك تعديل مساهمتك فقط.","مجموعہ سب کو نظر آتا ہے۔ صرف اپنا حصہ بدل سکتے ہیں۔"],
  verses:["Koran lezen","Read the Quran","Koran lesen","Lire le Coran","Leer el Corán","Kur’an oku","Baca Al-Qur’an","قراءة القرآن","قرآن پڑھیں"],
  surah:["Een nieuwe soera memoriseren","Memorise a new surah","Eine neue Sure auswendig lernen","Mémoriser une nouvelle sourate","Memorizar una nueva sura","Yeni bir sure ezberle","Hafalkan surah baru","حفظ سورة جديدة","نئی سورت حفظ کریں"],
  path:["Een Kennispad afronden","Complete a learning path","Einen Lernpfad abschließen","Terminer un parcours","Completar un itinerario","Bir öğrenme yolunu tamamla","Selesaikan jalur belajar","إتمام مسار تعلّم","تعلیمی سلسلہ مکمل کریں"],
  dua:["Nieuwe dua’s leren","Learn new duas","Neue Duas lernen","Apprendre des invocations","Aprender nuevas súplicas","Yeni dualar öğren","Pelajari doa baru","تعلّم أدعية جديدة","نئی دعائیں سیکھیں"],
  juz:["Samen één juz lezen","Read a juz together","Gemeinsam einen Dschuz lesen","Lire un juz ensemble","Leer un yuz juntos","Birlikte bir cüz oku","Baca satu juz bersama","قراءة جزء معًا","مل کر ایک پارہ پڑھیں"],
  ramadan:["Ramadan · de hele Koran","Ramadan · the whole Quran","Ramadan · der ganze Koran","Ramadan · tout le Coran","Ramadán · todo el Corán","Ramazan · Kur’an hatmi","Ramadan · khatam Al-Qur’an","رمضان · ختم القرآن","رمضان · مکمل قرآن"],
  quiz:["Quizvragen beantwoorden","Answer quiz questions","Quizfragen beantworten","Répondre au quiz","Responder preguntas","Bilgi soruları çöz","Jawab soal kuis","الإجابة عن أسئلة المسابقة","کوئز کے سوالات حل کریں"],
  familytime:["Samen een hadieth lezen","Read a hadith together","Gemeinsam einen Hadith lesen","Lire un hadith ensemble","Leer un hadiz juntos","Birlikte hadis oku","Baca hadis bersama","قراءة حديث معًا","مل کر حدیث پڑھیں"],
  listen:["Koran luisteren","Listen to the Quran","Koran hören","Écouter le Coran","Escuchar el Corán","Kur’an dinle","Dengarkan Al-Qur’an","الاستماع للقرآن","قرآن سنیں"],
  repeat:["Hifz herhalen","Review memorisation","Hifz wiederholen","Réviser la mémorisation","Repasar lo memorizado","Ezber tekrarı","Ulangi hafalan","مراجعة الحفظ","حفظ دہرائیں"],
  arabic:["Arabische woorden leren","Learn Arabic words","Arabische Wörter lernen","Apprendre des mots arabes","Aprender palabras árabes","Arapça kelime öğren","Pelajari kosakata Arab","تعلّم كلمات عربية","عربی الفاظ سیکھیں"],
  names:["Namen van Allah leren","Learn the names of Allah","Namen Allahs lernen","Apprendre les noms d’Allah","Aprender los nombres de Allah","Allah’ın isimlerini öğren","Pelajari nama-nama Allah","تعلّم أسماء الله","اللہ کے نام سیکھیں"],
  reflection:["Stilstaan bij een vers","Reflect on a verse","Über einen Vers nachdenken","Méditer un verset","Reflexionar sobre una aleya","Bir ayet üzerinde düşün","Renungkan satu ayat","تدبّر آية","ایک آیت پر غور کریں"],
  biography:["Sierah bestuderen","Study the Sirah","Die Sira studieren","Étudier la Sîra","Estudiar la Sira","Siyer çalış","Pelajari Sirah","دراسة السيرة","سیرت پڑھیں"],
  charity:["Een ander helpen","Help someone","Jemandem helfen","Aider quelqu’un","Ayudar a alguien","Birine yardım et","Bantu orang lain","مساعدة الآخرين","کسی کی مدد کریں"],
  dhikr:["Dhikr oefenen","Practise dhikr","Dhikr üben","Pratiquer le dhikr","Practicar dhikr","Zikir yap","Berzikir","المداومة على الذكر","ذکر کریں"],
  study:["Tafsier lezen","Read tafsir","Tafsir lesen","Lire le tafsir","Leer tafsir","Tefsir oku","Baca tafsir","قراءة التفسير","تفسیر پڑھیں"],
  gratitude:["Dankbaarheid delen","Share gratitude","Dankbarkeit teilen","Partager sa gratitude","Compartir la gratitud","Şükrettiklerini paylaş","Bagikan rasa syukur","مشاركة ما نحمد الله عليه","شکر کی باتیں بانٹیں"],
  teach:["Iets aan elkaar uitleggen","Teach one another","Einander etwas erklären","Apprendre les uns des autres","Enseñarnos algo","Birbirine öğret","Saling mengajar","تعليم بعضنا بعضًا","ایک دوسرے کو سکھائیں"],
  custom:["Zelf invullen","Custom","Eigene Eingabe","Personnaliser","Personalizado","Özel","Kustom","تخصيص","اپنی مرضی"],
  u_verses:["verzen","verses","Verse","versets","aleyas","ayet","ayat","آيات","آیات"],
  u_surahs:["soera’s","surahs","Suren","sourates","suras","sure","surah","سور","سورتیں"],
  u_paths:["Kennispaden","learning paths","Lernpfade","parcours","itinerarios","öğrenme yolu","jalur belajar","مسارات","تعلیمی سلسلے"],
  u_duas:["dua’s","duas","Duas","invocations","súplicas","dua","doa","أدعية","دعائیں"],
  u_juz:["juz","juz","Dschuz","juz","yuz","cüz","juz","أجزاء","پارے"],
  u_questions:["vragen","questions","Fragen","questions","preguntas","soru","soal","أسئلة","سوالات"],
  u_evenings:["avonden","evenings","Abende","soirées","noches","akşam","malam","أمسيات","شامیں"],
  u_minutes:["minuten","minutes","Minuten","minutes","minutos","dakika","menit","دقائق","منٹ"],
  u_repeats:["herhalingen","reviews","Wiederholungen","révisions","repasos","tekrar","ulangan","مراجعات","دہرائیاں"],
  u_words:["woorden","words","Wörter","mots","palabras","kelime","kata","كلمات","الفاظ"],
  u_names:["namen","names","Namen","noms","nombres","isim","nama","أسماء","نام"],
  u_pages:["pagina’s","pages","Seiten","pages","páginas","sayfa","halaman","صفحات","صفحات"],
  u_lessons:["lessen","lessons","Lektionen","leçons","lecciones","ders","pelajaran","دروس","اسباق"],
  u_deeds:["goede daden","good deeds","gute Taten","bonnes actions","buenas acciones","iyilik","amal baik","أعمال خير","نیکیاں"],
  u_days:["dagen","days","Tage","jours","días","gün","hari","أيام","دن"],
  u_sessions:["sessies","sessions","Einheiten","séances","sesiones","oturum","sesi","جلسات","نشستیں"],
  day:["Per dag","Daily","Täglich","Par jour","Cada día","Günlük","Harian","يوميًا","روزانہ"],
  week:["Per week","Weekly","Wöchentlich","Par semaine","Cada semana","Haftalık","Mingguan","أسبوعيًا","ہفتہ وار"],
  month:["Per maand","Monthly","Monatlich","Par mois","Cada mes","Aylık","Bulanan","شهريًا","ماہانہ"],
  once:["Zonder einddatum","No end date","Ohne Enddatum","Sans date de fin","Sin fecha de fin","Bitiş tarihi yok","Tanpa batas waktu","بلا تاريخ انتهاء","بغیر آخری تاریخ"],
  season:["Tijdens Ramadan","During Ramadan","Im Ramadan","Pendant le Ramadan","Durante Ramadán","Ramazan boyunca","Selama Ramadan","خلال رمضان","رمضان میں"],
  range:["Eigen periode","Custom dates","Eigener Zeitraum","Dates au choix","Fechas propias","Özel tarih aralığı","Rentang tanggal","فترة محددة","اپنی مدت"],
  start:["Begindatum","Start date","Startdatum","Début","Inicio","Başlangıç","Mulai","تاريخ البدء","شروع کی تاریخ"],
  end:["Einddatum","End date","Enddatum","Fin","Fin","Bitiş","Selesai","تاريخ الانتهاء","آخری تاریخ"],
  unit:["Eenheid","Unit","Einheit","Unité","Unidad","Birim","Satuan","الوحدة","اکائی"],
  target:["Hoeveel?","How many?","Wie viel?","Combien ?","¿Cuánto?","Ne kadar?","Berapa?","العدد المطلوب","کتنے؟"],
  period:["Periode","Period","Zeitraum","Période","Frecuencia","Dönem","Periode","الفترة","مدت"],
  template:["Wat wil je doen?","What would you like to do?","Was möchtest du tun?","Que souhaitez-vous faire ?","¿Qué quieres hacer?","Ne yapmak istiyorsun?","Apa yang ingin kamu lakukan?","ماذا تريد أن تفعل؟","کیا کرنا چاہتے ہیں؟"],
  title:["Eigen titel","Custom title","Eigener Titel","Titre personnalisé","Título propio","Başlık","Judul sendiri","عنوان مخصص","اپنا عنوان"],
  detail:["Wat wil je precies leren of doen?","What exactly will you learn or do?","Was genau möchtest du lernen oder tun?","Que voulez-vous apprendre ou faire précisément ?","¿Qué vas a aprender o hacer exactamente?","Tam olarak ne öğreneceksin veya yapacaksın?","Apa yang ingin kamu pelajari atau lakukan?","ماذا تريد أن تتعلّم أو تفعل بالتحديد؟","آپ خاص طور پر کیا سیکھنا یا کرنا چاہتے ہیں؟"],
  nights:["Avonden per week","Evenings per week","Abende pro Woche","Soirées par semaine","Noches por semana","Haftada kaç akşam","Malam per minggu","أمسيات في الأسبوع","ہر ہفتے شامیں"],
  off:["Uit","Off","Aus","Désactivé","Desactivado","Kapalı","Nonaktif","إيقاف","بند"],
  reminder:["Herinnering in NoorHub","In-app reminder","Erinnerung in NoorHub","Rappel dans NoorHub","Recordatorio en NoorHub","NoorHub hatırlatması","Pengingat di NoorHub","تذكير داخل NoorHub","NoorHub میں یاد دہانی"],
  automatic:["Automatisch meetellen","Count automatically","Automatisch zählen","Compter automatiquement","Contar automáticamente","Otomatik say","Hitung otomatis","احتساب تلقائي","خودکار گنتی"],
  time:["Tijd","Time","Uhrzeit","Heure","Hora","Saat","Waktu","الوقت","وقت"],
  enable:["Aanzetten","Enable","Aktivieren","Activer","Activar","Aç","Aktifkan","تفعيل","فعال کریں"],
  disable:["Uitzetten","Disable","Deaktivieren","Désactiver","Desactivar","Kapat","Nonaktifkan","تعطيل","بند کریں"],
  new:["Toevoegen","Add","Hinzufügen","Ajouter","Añadir","Ekle","Tambah","إضافة","شامل کریں"],
  save:["Opslaan","Save","Speichern","Enregistrer","Guardar","Kaydet","Simpan","حفظ","محفوظ کریں"],
  cancel:["Annuleren","Cancel","Abbrechen","Annuler","Cancelar","İptal","Batal","إلغاء","منسوخ کریں"],
  edit:["Aanpassen","Edit","Bearbeiten","Modifier","Editar","Düzenle","Ubah","تعديل","ترمیم"],
  pause:["Pauzeren","Pause","Pausieren","Suspendre","Pausar","Duraklat","Jeda","إيقاف مؤقت","وقفہ"],
  resume:["Hervatten","Resume","Fortsetzen","Reprendre","Reanudar","Sürdür","Lanjutkan","استئناف","جاری کریں"],
  delete:["Verwijderen","Delete","Löschen","Supprimer","Eliminar","Sil","Hapus","حذف","حذف کریں"],
  deleteAll:["Dit doel en de bijbehorende voortgang wissen?","Delete this goal and all its progress?","Dieses Ziel und den Fortschritt löschen?","Supprimer cet objectif et sa progression ?","¿Eliminar el objetivo y su progreso?","Hedef ve ilerlemesi silinsin mi?","Hapus target beserta kemajuannya?","حذف الهدف وكل التقدّم المرتبط به؟","یہ ہدف اور ساری پیش رفت حذف کریں؟"],
  today:["Vandaag","Today","Heute","Aujourd’hui","Hoy","Bugün","Hari ini","اليوم","آج"],
  thisWeek:["Deze week","This week","Diese Woche","Cette semaine","Esta semana","Bu hafta","Minggu ini","هذا الأسبوع","اس ہفتے"],
  done:["Doel bereikt","Goal reached","Ziel erreicht","Objectif atteint","Objetivo logrado","Hedef tamamlandı","Target tercapai","تحقق الهدف","ہدف مکمل"],
  paused:["Gepauzeerd","Paused","Pausiert","En pause","En pausa","Duraklatıldı","Dijeda","متوقف مؤقتًا","وقفہ ہے"],
  outside:["Buiten deze periode","Outside this period","Außerhalb des Zeitraums","Hors période","Fuera de este periodo","Dönem dışında","Di luar periode","خارج هذه الفترة","اس مدت سے باہر"],
  record:["Voortgang bijwerken","Update progress","Fortschritt ändern","Mettre à jour","Actualizar progreso","İlerlemeyi güncelle","Perbarui kemajuan","تحديث التقدّم","پیش رفت درج کریں"],
  contribution:["Mijn totaal van vandaag","My total today","Meine Summe heute","Mon total du jour","Mi total de hoy","Bugünkü toplamım","Total saya hari ini","مجموعي اليوم","آج میرا کل"],
  mark:["Vandaag afvinken","Mark today","Heute abhaken","Valider aujourd’hui","Marcar hoy","Bugünü işaretle","Tandai hari ini","تسجيل اليوم","آج نشان لگائیں"],
  undo:["Mijn bijdrage intrekken","Undo my contribution","Meinen Beitrag zurücknehmen","Retirer ma contribution","Retirar mi aportación","Katkımı geri al","Batalkan kontribusi saya","سحب مساهمتي","اپنا حصہ واپس لیں"],
  covered:["Vandaag al meegeteld","Today already counted","Heute bereits gezählt","Déjà compté aujourd’hui","Hoy ya cuenta","Bugün sayıldı","Hari ini sudah dihitung","احتُسب اليوم","آج کا شمار ہو گیا"],
  weekly:["Weekdoel voor het gezin","Family goal for the week","Wochenziel der Familie","Objectif familial de la semaine","Objetivo semanal familiar","Haftalık aile hedefi","Target mingguan keluarga","هدف الأسرة الأسبوعي","خاندان کا ہفتہ وار ہدف"],
  points:["Punten","Points","Punkte","Points","Puntos","Puan","Poin","النقاط","پوائنٹس"],
  ranking:["Punten tellen mee via Gezinscompetitie.","Points come from the family leaderboard.","Punkte stammen aus dem Familienwettbewerb.","Les points viennent du classement familial.","Los puntos proceden de la competición familiar.","Puanlar aile yarışmasından gelir.","Poin berasal dari kompetisi keluarga.","تُحتسب النقاط من المسابقة العائلية.","پوائنٹس خاندانی مقابلے سے ملتے ہیں۔"],
  empty:["Nog geen doelen gekozen","No goals selected","Noch keine Ziele ausgewählt","Aucun objectif choisi","Aún no hay objetivos","Henüz hedef seçilmedi","Belum ada target","لم تُحدّد أهداف بعد","ابھی کوئی ہدف منتخب نہیں"],
  max:["Maximaal 32 doelen","Up to 32 goals","Höchstens 32 Ziele","32 objectifs maximum","Máximo 32 objetivos","En fazla 32 hedef","Maksimal 32 target","حتى 32 هدفًا","زیادہ سے زیادہ 32 اہداف"],
  copy:["Kopiëren","Duplicate","Duplizieren","Dupliquer","Duplicar","Kopyala","Salin","نسخ","نقل بنائیں"],
  invalid:["Controleer de aantallen en datums.","Check quantities and dates.","Beträge und Daten prüfen.","Vérifiez les nombres et les dates.","Comprueba cantidades y fechas.","Sayıları ve tarihleri kontrol et.","Periksa jumlah dan tanggal.","تحقّق من الأعداد والتواريخ.","تعداد اور تاریخیں چیک کریں۔"],
  source:["Gekoppeld aan","Linked to","Verknüpft mit","Lié à","Vinculado a","Bağlı olduğu modül","Terhubung ke","مرتبط بـ","منسلک"],
  next:["Eerstvolgende wekker","Next alarm","Nächster Wecker","Prochain réveil","Próxima alarma","Sonraki alarm","Alarm berikutnya","المنبّه التالي","اگلا الارم"],
  noAlarm:["Geen geplande wekker","No upcoming alarms","Kein Wecker geplant","Aucun réveil prévu","No hay alarmas previstas","Planlanmış alarm yok","Tidak ada alarm terjadwal","لا يوجد منبّه مجدول","کوئی الارم طے نہیں"],
  missing:["Speaker ontbreekt of is offline","Speaker missing or offline","Lautsprecher fehlt oder ist offline","Enceinte absente ou hors ligne","Altavoz ausente o sin conexión","Hoparlör yok veya çevrimdışı","Speaker tidak ada atau luring","مكبّر الصوت غير متصل أو غير محدد","اسپیکر موجود نہیں یا آف لائن ہے"],
  overlap:["Zelfde tijd en speaker","Same time and speaker","Gleiche Zeit und gleicher Lautsprecher","Même heure et même enceinte","Misma hora y altavoz","Aynı saat ve hoparlör","Waktu dan speaker sama","نفس الوقت ومكبّر الصوت","ایک ہی وقت اور اسپیکر"],
  unknown:["Nog geen wektijd bekend","Time not yet known","Zeit noch unbekannt","Heure encore inconnue","Hora aún desconocida","Saat henüz bilinmiyor","Waktu belum diketahui","الوقت غير معروف بعد","وقت ابھی معلوم نہیں"],
  manage:["Open het gekozen profiel om de wekker te wijzigen.","Open the selected profile to edit its alarm.","Öffne das gewählte Profil, um den Wecker zu ändern.","Ouvrez le profil choisi pour modifier le réveil.","Abre el perfil para cambiar su alarma.","Alarmı değiştirmek için seçilen profili aç.","Buka profil yang dipilih untuk mengubah alarm.","افتح الملف المحدد لتعديل المنبّه.","الارم بدلنے کے لیے منتخب پروفائل کھولیں۔"],
  open:["Openen","Open","Öffnen","Ouvrir","Abrir","Aç","Buka","فتح","کھولیں"],
  all:["Alle profielen","All profiles","Alle Profile","Tous les profils","Todos los perfiles","Tüm profiller","Semua profil","كل الملفات","تمام پروفائلز"],
  speaker:["Speaker","Speaker","Lautsprecher","Enceinte","Altavoz","Hoparlör","Speaker","مكبّر الصوت","اسپیکر"],
  verse:["Koranwekker","Quran alarm","Koranwecker","Réveil coranique","Alarma coránica","Kur’an alarmı","Alarm Al-Qur’an","منبّه القرآن","قرآن کا الارم"],
  fast:["Vastenwekker","Fasting alarm","Fastenwecker","Réveil de jeûne","Alarma de ayuno","Oruç alarmı","Alarm puasa","منبّه الصيام","روزے کا الارم"],
  suhoor:["Suhoor","Suhoor","Suhur","Souhour","Suhur","Sahur","Sahur","السحور","سحری"],
  tahajjud:["Tahajjud","Tahajjud","Tahajjud","Tahajjud","Tahajjud","Teheccüd","Tahajud","التهجد","تہجد"],
  two:["Voeg een tweede profiel toe via Instellingen.","Add a second profile in Settings.","Füge in den Einstellungen ein zweites Profil hinzu.","Ajoutez un deuxième profil dans les paramètres.","Añade un segundo perfil en Ajustes.","Ayarlardan ikinci bir profil ekle.","Tambahkan profil kedua di Pengaturan.","أضف ملفًا ثانيًا في الإعدادات.","ترتیبات میں دوسرا پروفائل شامل کریں۔"],
  saved:["Opgeslagen","Saved","Gespeichert","Enregistré","Guardado","Kaydedildi","Tersimpan","تم الحفظ","محفوظ ہو گیا"],
  linkedHint:["Nieuwe voortgang telt mee vanaf het inschakelen.","Only new activity counts from activation.","Neue Aktivitäten zählen ab Aktivierung.","Seules les nouvelles activités sont comptées après activation.","Solo cuentan las actividades nuevas desde la activación.","Etkinleştirdikten sonraki ilerleme sayılır.","Kemajuan baru dihitung setelah diaktifkan.","يبدأ احتساب التقدّم الجديد بعد التفعيل.","فعال کرنے کے بعد نئی پیش رفت شمار ہوگی۔"],
  loggedHint:["Met een kopie kun je een andere eenheid kiezen.","Duplicate to change the unit.","Zum Ändern der Einheit duplizieren.","Dupliquez pour changer l’unité.","Duplica para cambiar la unidad.","Birimi değiştirmek için kopyala.","Salin untuk mengubah satuan.","انسخ الهدف لتغيير الوحدة.","اکائی بدلنے کے لیے نقل بنائیں۔"],
  manual:["Zelf bijhouden","Track manually","Manuell eintragen","Suivi manuel","Registro manual","Elle takip","Catat manual","تسجيل يدوي","خود درج کریں"],
  one:["Eén keer per dag","Once per day","Einmal täglich","Une fois par jour","Una vez al día","Günde bir kez","Sekali sehari","مرة يوميًا","روز ایک بار"],
  evening:["Avond afvinken","Mark this evening","Abend abhaken","Valider la soirée","Marcar esta noche","Akşamı işaretle","Tandai malam ini","تسجيل هذه الأمسية","آج کی شام درج کریں"],
  offnote:["Je voortgang blijft bewaard.","Your progress is saved.","Dein Fortschritt bleibt erhalten.","Votre progression est conservée.","Tu progreso se conserva.","İlerlemen kaydedilir.","Kemajuanmu tetap tersimpan.","يُحفظ تقدّمك.","پیش رفت محفوظ رہے گی۔"],
  active:["Actief","Active","Aktiv","Actif","Activo","Etkin","Aktif","نشط","فعال"],
  show:["Bekijk overzicht","Show overview","Übersicht anzeigen","Afficher le récapitulatif","Ver resumen","Özeti göster","Lihat ringkasan","عرض الملخص","جائزہ دیکھیں"],
  hide:["Inklappen","Collapse","Einklappen","Réduire","Contraer","Daralt","Ciutkan","طيّ","سمیٹیں"],
};
const templates={
 verses:['verses',10,'day'],surah:['surahs',1,'month'],path:['paths',1,'once'],dua:['duas',3,'week'],
 juz:['juz',1,'week'],ramadan:['juz',30,'ramadan'],quiz:['questions',100,'month'],
 familytime:['evenings',7,'week'],listen:['minutes',15,'day'],repeat:['repeats',5,'week'],
 arabic:['words',5,'week'],names:['names',3,'week'],reflection:['days',3,'week'],
 biography:['lessons',2,'week'],charity:['deeds',1,'week'],dhikr:['repeats',33,'day'],
 study:['pages',2,'week'],gratitude:['evenings',3,'week'],teach:['sessions',1,'week'],
 custom:['custom',1,'week']
};
const cycleKeys=['day','week','month','once','ramadan','range'];
const units=[...Object.keys(words).filter(k=>k.startsWith('u_')).map(k=>k.slice(2)),'custom'];
const planners={verse:27,tahajjud:10,suhoor:2,fast:15};
const sources={verses:[29,'Quran Journey'],path:[22,'Kennispaden'],dua:[9,'Dua Library'],repeat:[12,'Hifz Academy']};
const escapeHTML=(v)=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const text=(v)=>'<bdi>'+escapeHTML(v)+'</bdi>';
const dayOffset=(s,n)=>new Date(Date.parse(s+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
const midnight=s=>Date.parse(s+'T00:00:00Z');
const numberDay=s=>(new Date(midnight(s)).getUTCDay()+6)%7;
const countNights=(row)=>row.week?.filter(Boolean).length||0;
const reached=row=>row.total>=row.target&&countNights(row)>=row.evenings;
const once=row=>['days','evenings'].includes(row.unit);
const styles=`.ng{container-type:inline-size;margin:0 0 16px;min-width:0;grid-column:1/-1;color:var(--nh-text);text-align:start;font-variant-numeric:tabular-nums}.ng *{box-sizing:border-box;min-width:0}.ng .ng-top,.ng-flex{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.ng h3,.ng h4,.ng p{margin:0}.ng .ng-top{margin:0 0 12px}.ng .ng-top h3{font-size:clamp(18px,3cqw,26px);font-weight:680;letter-spacing:-.02em}.ng small,.ng-dlg small{display:block;color:var(--nh-muted);font-size:13px;font-weight:450;line-height:1.55}.ng .btn,.ng-dlg .btn{min-height:41px;padding:8px 14px;cursor:pointer;line-height:1.3;white-space:normal;overflow-wrap:anywhere;max-width:100%}.ng .ng-hero{--ngbg:var(--nh-art-bg,var(--nh-hero-end));position:relative;isolation:isolate;border-radius:20px;overflow:hidden;color:var(--nh-art-ink);display:flex;align-items:center;background:var(--ngbg);min-height:clamp(238px,28cqw,315px)}.ng-hero:before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,var(--ngbg) 40%,transparent 57%)}.ng-hero .ng-art{position:absolute;top:0;right:0;width:67%;height:100%;z-index:-2}.ng-art svg{display:block;width:100%;height:100%;max-width:none}.ng-copy{width:49%;padding:clamp(20px,3cqw,36px);padding-inline-end:0;overflow-wrap:anywhere}.ng-copy .ng-sub{font-size:12px;letter-spacing:.065em;font-weight:700;color:var(--nh-art-accent)}.ng-copy .ng-main{font:normal clamp(27px,4.4cqw,50px)/1.15 Georgia,serif;margin:10px 0;color:inherit}.ng-copy .ng-main bdi{overflow-wrap:anywhere}.ng-copy p{color:var(--nh-art-muted);font-size:15px;line-height:1.55}.ng .ng-copy .btn{background:var(--nh-art-accent);color:var(--nh-art-on-accent);border:1px solid var(--nh-art-accent);margin-top:15px;font-weight:650}.ng progress{width:100%;display:block;height:7px;accent-color:var(--nh-primary);border:none;appearance:none;border-radius:10px;overflow:hidden;margin:9px 0 3px}.ng progress::-webkit-progress-bar{background:var(--nh-line)}.ng progress::-webkit-progress-value{background:var(--nh-primary-ink)}.ng .ng-copy progress{max-width:320px;margin-top:14px;background:#ffffff33;accent-color:var(--nh-art-accent)}.ng .ng-copy progress::-webkit-progress-bar{background:#ffffff33}.ng .ng-copy progress::-webkit-progress-value{background:var(--nh-art-accent)}.ng .ng-copy progress::-moz-progress-bar{background:var(--nh-art-accent)}.ng .ng-copy [data-ng]:focus-visible{outline:2px solid currentColor;outline-offset:-5px}.ng-panes{display:grid;grid-template-columns:1.18fr 1fr;gap:14px;margin-top:14px}.ng .card{padding:18px;overflow-wrap:anywhere;min-width:0;display:block}.ng .ng-list{max-height:380px;overflow:auto;overscroll-behavior:contain}.ng-row{border:0;border-bottom:1px solid var(--nh-line);color:inherit;background:transparent;display:flex;gap:12px;align-items:center;font:inherit;width:100%;padding:13px 6px;text-align:start;overflow-wrap:anywhere;cursor:pointer;border-radius:9px}.ng-row[aria-pressed=true]{background:var(--nh-soft);box-shadow:inset 3px 0 var(--nh-accent)}.ng-row:hover{background:var(--nh-soft)}.ng-row b{font-size:15px}.ng-row>span{display:block;flex:1}.ng [data-ng]:focus-visible,.ng-dlg :focus-visible{outline:2px solid var(--nh-primary-ink);outline-offset:-2px}.ng-head{font-size:17px;font-weight:660;margin-bottom:10px}.ng .ng-note{background:var(--nh-soft);padding:11px 14px;font-size:14px;line-height:1.5;border-radius:12px;margin:12px 0}.ng .ng-detail{margin:10px 0;line-height:1.5}.ng-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center;margin:15px 0}.ng-days span{font-size:12px;display:grid;justify-items:center;gap:6px;overflow-wrap:anywhere}.ng-days i{width:min(32px,9cqw);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;background:var(--nh-soft);font-style:normal}.ng-days .hit{color:var(--nh-on-primary);background:var(--nh-primary)}.ng-days .current{outline:2px solid var(--nh-accent);outline-offset:1px}.ng .ng-tag{color:var(--nh-accent-ink);font-weight:630;font-size:13px}.ng .ng-alarm{display:grid;grid-template-columns:1fr .85fr 1.3fr auto;align-items:center;padding:12px 0;gap:10px;border-bottom:1px solid var(--nh-line)}.ng .ng-alarm b{font-size:17px}.ng .ng-alert{font-weight:650;color:var(--nh-danger)}.ng .ng-select{width:auto;max-width:100%;padding:9px 13px}.ng .ng-mini{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.ng-dlg{background:var(--nh-card,#fff);color:var(--nh-card-text,#173c32);border:1px solid var(--nh-line);box-shadow:0 20px 70px #0004;border-radius:20px;width:min(540px,95vw);max-height:91dvh;padding:22px;overscroll-behavior:contain}.ng-dlg::backdrop{background:var(--nh-scrim,#051f22aa);backdrop-filter:blur(3px)}.ng-dlg h3{margin:0 0 12px}.ng-dlg .ng-field{display:flex;font-size:14px;flex-direction:column;gap:5px;font-weight:600;min-width:0;flex:1;margin:7px 0}.ng-dlg .ng-field input,.ng-dlg select{width:100%;display:block;max-width:100%;min-width:0;padding:10px;min-height:44px;font:inherit;font-weight:450;border-radius:10px;border:1px solid var(--nh-line);color:inherit;background:var(--nh-soft)}.ng-dlg .ng-check{display:flex;align-items:center;gap:10px;margin:13px 0}.ng-dlg .ng-check input{width:20px;height:20px;accent-color:var(--nh-primary)}.ng-dlg [hidden]{display:none!important}.ng-dlg .ng-buttons{display:flex;gap:9px;justify-content:flex-end;flex-wrap:wrap;position:sticky;bottom:-22px;background:var(--nh-card);padding:16px 0 10px}.ng-dlg .ng-error{color:var(--nh-danger)}.ng-dlg form{margin:0;display:block}.ng-dlg .ng-formpair{display:flex;flex-wrap:wrap;gap:10px}.ng-formpair .ng-field{flex:1 1 152px}.ng[dir=rtl] .ng-hero:before{transform:scaleX(-1)}.ng[dir=rtl] .ng-art{left:0;right:auto}.ng[dir=rtl] .ng-art svg{transform:scaleX(-1)}.ng[dir=rtl] .ng-art text{transform-box:fill-box;transform-origin:center;transform:scaleX(-1)}.ng[dir=rtl] .ng-sub{letter-spacing:normal}
@container(max-width:720px){.ng-panes{grid-template-columns:1fr}.ng .ng-alarm{grid-template-columns:1fr 1fr}.ng-copy{padding:18px 8px 18px 18px}.ng .ng-hero{min-height:210px}.ng-copy .ng-main{font-size:28px}.ng-copy p{font-size:14px}.ng .card{padding:14px}}
@container(max-width:610px){.ng .ng-hero{display:block}.ng .ng-hero:before{inset:0 0 auto;aspect-ratio:2.06;background:linear-gradient(0deg,var(--ngbg),transparent 25%)}.ng .ng-hero .ng-art{position:relative;width:100%;height:auto;aspect-ratio:2.07}.ng .ng-copy{width:100%;padding:0 19px 20px}.ng .ng-copy .ng-main{font-size:30px}.ng .ng-top{gap:7px}.ng-hero .ng-copy .btn{width:100%}.ng-row{gap:8px}.ng .ng-top h3{font-size:18px}.ng .ng-alarm b{font-size:15px}.ng .btn{padding:8px 11px}.ng .ng-hero .ng-copy progress{max-width:none}}`;

// Artwork from the approved screen designs. No remote images or fonts.
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''), rand=i=>(Math.sin(i*3456.7+73)*13463.223%1+1)%1;
const g=(x,y,k,s,r=0,a=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})" opacity="${a}">${s}</g>`,path=(d,f='none',s='none',w=1,a=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${a}"/>`,rect=(x,y,w,h,f,r=0,a=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${r}" opacity="${a}"/>`,ell=(x,y,rx,ry,f,a=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" opacity="${a}"/>`,circ=(x,y,r,f,a=1)=>ell(x,y,r,r,f,a),gold='var(--nh-art-accent)',cream='var(--nh-page-glow,#ffedb9)',ink='var(--nh-art-shade)';
const base='var(--nh-art-bg)',tone='var(--nh-art-tone)',lit='var(--nh-art-light)';
function grad(id,colors,type='y'){
 let [tag,attrs]=type==='r'?['radialGradient','']:['linearGradient',type==='x'?'x2="100%" y2="0%"':'x2="0%" y2="100%"']
 return `<${tag} id="${id}" ${attrs}>${colors.map((c,i)=>{const [color,opacity=1]=c.split(':');return `<stop offset="${i/(colors.length-1)}" stop-color="${color}" stop-opacity="${opacity}"/>`}).join('')}</${tag}>`;
}
const sun=(x,y,r)=>circ(x,y,5*r,'url(#glow)')+circ(x,y,r,'var(--nh-page-glow,#ffecb4)'),shine=(x,y,r)=>circ(x,y,r,'url(#glow)'),star=(x,y,k)=>g(x,y,k,path("M0-1Q.08-.07 1 0Q.1.1 0 1Q-.08.09-1 0Q-.08-.09 0-1",cream)),stars=(n,h,seed=1)=>many(n,i=>{let x=640*rand(i+seed),y=h*rand(i+100+seed);return i%8===0?star(x,y,1.8+rand(i)*2.1):circ(x,y,rand(i+13)*.9+.3,'#fff0c4',rand(i)+.3)});
const moon=(x,y,r)=>shine(x,y,r*3.1)+g(x,y,r/22,path('M1 -22A22 22 0 1 0 22 6A20 20 0 0 1 1-22',cream),' -16')+star(x+11,y-8,3);
const rose=(x,y,k,color=gold)=>g(x,y,k,`<g fill="none" stroke="${color}" stroke-width=".9">${many(8,i=>`<path transform="rotate(${i*45})" d="M0-21L6-7 0 3-6-7Z M0-15L10-10 15 0"/>`)}</g>`+circ(0,0,2,color));
function ap(x,y,w,h){return `M${x-w/2} ${y+h}v${-h+w*.5} c0 ${-w*.31} ${w*.33} ${-w*.32} ${w*.5} ${-w*.5} c${w*.17} ${w*.18} ${w*.5} ${w*.19} ${w*.5} ${w*.5} V${y+h}Z`}
function skyline(x,y,k,f,lights=false){
 const tower=i=>g(i,-1,.86,path('M-4 0V-55L-7-60H-4V-80L-6-83H-3V-94L0-108L3-94V-83H6L4-80V-60H7L4-55V0Z',f)+rect(-3,-79,6,9,cream,1,lights?.8:.2)+rect(-6,-60,12,1.2,gold));
 return g(x,y,k,rect(-75,-19,150,20,f)+rect(-40,-39,80,40,f)+many(5,i=>g((i-2)*31,i===2?-31:-14,i===2?.88:.38,path('M-31 0 C-46-34-12-34 0-54 C12-34 46-34 31 0Z',f)+path('M0-51V-62','none',f,1.8)+circ(0,-62,1.6,gold)))+tower(-57)+tower(57)+many(13,i=>path(ap(i*11-66,-12,4,10),lights&&i%3?cream:'#70958c','none',0,.66))+many(7,i=>path(ap(i*10-30,-31,4,7),gold,'none',0,.6)));
}
function hills(y,colors,lights=false){
 return path(`M0 ${y-34}Q68 ${y-110} 190 ${y-35}Q266 ${y-96} 384 ${y-38} Q480 ${y-9} 528 ${y-36}T650 ${y-68}V320H0Z`,colors[0])+path(`M0 ${y-2} Q94 ${y-64} 180 ${y-39}T341 ${y-12} Q431 ${y-34} 530 ${y-16}T655 ${y-32}V320H0Z`,colors[1])+many(43,i=>{let h=7+rand(23*i)*22,x=i*15;return rect(x,y-h,18,h+5,colors[2])+((i%3)?rect(x+5,y-h+5,3,5,gold,1,.6):'')})+skyline(405,y-7,.85,colors[2],lights)+rect(0,y,650,320-y,colors[2]);
}
function lamp(x,y,k,on=true,hang=true){
 let f=on?'url(#flame)':'var(--nh-page-dusk,#324f58)',l=on?gold:'var(--nh-page-haze,#739595)';
 return (hang?path(`M${x} -5V${y-32*k}`,'none',l,.95,.8):'')+g(x,y,k,(on?shine(0,0,77)+shine(0,0,45):'')+`<circle cy="-33" r="3.2" fill="none" stroke="${l}" stroke-width="1.5"/>`+path('M-13-16Q-12-21-5-25L0-31L5-25Q12-21 13-16ZM-14 17H14L9 22H-9Z',ink,l,1.1)+path('M-13-16H13L10 17H-10Z',f,l,1.3)+path('M-5-16L-4 17M5-16L4 17M-14-14H14M-12 15H12M-12-19L-5-21 0-19 5-21 12-19M-9 24H9','none',ink,1.4,.85)+path('M-15-16H15M-12 17H12M-2-26V-22M2-26V-22','none',l,1.6)+(on?shine(0,0,24):'')+(hang?path('M0 22V31l-2 4 2 4 2-4-2-4',gold,l,1):''));
}
function foliage(x,y,k,c,c2){
 return g(x,y,k,many(8,i=>{
 const r=-70+i*21,l=64+32*rand(i);
 return g(0,0,1,path(`M0 0Q-1 ${-l*.44} 10 ${-l}`,'none',c2,1.25)+many(7,j=>g(j*1.25,-j*l/8-l/5,.85-j*.026,path('M0 0Q-18 2-23-15Q-7-18 0 0',j%3===0?c2:c)+path('M0 0L-18-12','none',c2,.55,.7),j%2?124:13)),r,.9)
 }))
}
function book(done){
 let side=path('M0 0Q23-28 91-31L132 21Q50 22 0 45Z','#845635',gold,2)+path('M0-1Q20-31 87-34L126 16Q46 18 0 41Z','#f0c083')+many(5,i=>path(`M0 ${39-i*2}Q42 ${18-i*2} ${124-i} ${15-i*2}L${87-i} ${-34-i*2}Q18-38 0-3`,i===4?'url(#paper)':'#ffe6b4','#b0864f',.75))+path('M7-1Q30-19 80-35L111 3Q44 8 7 24Z','none','#b18a4d',1.25)+many(6,i=>path(`M14 ${i*3.1} Q35 ${-13+i*3.95} ${79+i*4} ${-28+i*5.45}`,'none','#a88354',1,.84))
 return g(390,191,1.03,ell(2,81,173,16,'var(--nh-page-shadow,#061e20)',.62)+path('M-115 79L61 7 111 13-67 88Z','#6e4029','#cb8c49',2)+path('M-92 10L-49 10 101 81 60 88Z','#975936','#efb96b',2)+path('M-56 79L0 57L59 81M-70 75L0 46L76 80','none','#44271d',3)+g(-46,71,.34,rose(0,0,1),-19)+g(48,71,.34,rose(0,0,1),20)+side+`<g transform="scale(-1 1)">${side}</g>`+path('M26-24L43 25V55L50 47L57 53V25L34-27Z',tone,gold,1)+path('M0-7V33','none','#bf965c',1.4)+rose(0,49,.33)+(done?shine(0,-18,80)+many(8,i=>star(-90+rand(i)*185,-45-35*rand(i+12),4)):''),-3)
}
function scene(kind,body,sky,light=false){
 return `<svg viewBox="0 0 640 310" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>${grad('sky',sky)}${grad('glow',['var(--nh-page-glow,#fff3af):.92','var(--nh-page-gold,#ffca68):.39','var(--nh-page-gold,#ffc26c):0'],'r')}${grad('flame',['var(--nh-page-glow,#fffde3)','var(--nh-page-glow,#ffe8a3)','var(--nh-page-gold,#e5a450)'],'r')}${grad('paper',['#cda771','#fff5da','#fff0bf','#f2ca8b'],'x')}${grad('wood',['#b48049','#734328','#391f17'])}${grad('night',[ink,lit,'var(--nh-page-gold,#ffb76d)'])}${grad('shade',['var(--nh-page-shadow,#061f26):0','var(--nh-page-shadow,#041d24):.62'])}<pattern id="orn" width="48" height="48" patternUnits="userSpaceOnUse">${rose(24,24,1.12)}</pattern><pattern id="mesh" width="4" height="5" patternUnits="userSpaceOnUse">${circ(2,2,1,'var(--nh-page-shadow,#0a211f)')}</pattern></defs>${rect(0,0,640,310,'url(#sky)')}${body}</svg>`
}
function learnArt(done){
 let frame=path(ap(394,9,278,250),'none',gold,2)+path(ap(394,18,262,242),'none',cream,1.2)+path(ap(394,-3,302,274),'none',gold,1,.6)
 return scene(0,rect(0,0,640,310,'url(#orn)',0,.19)+`<clipPath id="window">${path(ap(394,18,262,222),'white')}</clipPath><g clip-path="url(#window)">`+rect(209,0,355,224,'url(#night)')+stars(124,150)+moon(438,76,21)+hills(201,['#776b64',lit,ink],true)+`</g>`+frame+rect(0,230,640,90,'url(#wood)')+many(8,i=>path(`M${i*93} 230L${i*127-124} 310`,'none','#3b2420',.8,.7))+path('M0 233H640V264L512 310H91Z',tone)+path('M25 237H658L472 310H46Z','none',gold,1.4)+many(8,i=>g(533+10*i,304-i*5,.28,rose(0,0,1)))+foliage(600,206,.83,'#216251','#67805a')+path('M574 191H630L620 237H583Z',base,'#bd9355',1.6)+rose(601,212,.61)+lamp(552,86,1.04)+lamp(214,120,.8)+lamp(256,209,1.32,true,false)+book(done)+many(21,i=>{let x=504+i*4,y=249+Math.sin(i*.29)*8;return circ(x,y,3,'var(--nh-page-gold,#cc9857)')+circ(x-1,y-1,.9,'var(--nh-page-glow,#ffde98)')})+path('M586 246l16 9 10 2-6 10-6-11','none',gold,2),[base,tone,ink])
}
function familyArt(week,days){
 const active=i=>week[i];
 let points=[[165,209],[231,175],[296,213],[364,180],[429,226],[500,182],[573,211]];
 return scene(1,stars(95,150)+moon(491,53,21)+hills(180,['var(--nh-page-haze,#5a5968)','var(--nh-page-ridge,#40475d)','var(--nh-page-dusk,#283a4b)'],true)+path('M0 187Q204 121 357 183T659 155V314H0Z',tone)+path('M0 213Q222 161 389 222T650 184V311H0Z',base)+path('M0 248Q190 224 393 264T640 234V315H0Z',ink)+many(42,i=>circ(rand(i)*640,220+rand(i+51)*90,1.1,gold,.4))+path('M115 247Q161 250 231 199Q281 256 364 204Q402 255 429 250Q480 246 500 206Q555 244 611 237','none','#ad895a',1.5)+points.map(([x,y],i)=>g(x,y,.95,ell(0,25,24,5,'#081e2a')+lamp(0,0,1,active(i),false)+`<text x="0" y="46" text-anchor="middle" fill="${active(i)?cream:'#b0bdc9'}" font-size="13" font-weight="600" direction="ltr">${days[i]}</text>`)).join('')+foliage(644,281,.83,'var(--nh-page-shadow,#0d3137)','var(--nh-page-ridge,#255052)')+foliage(149,298,.55,'var(--nh-page-shadow,#163238)','var(--nh-page-ridge,#295557)'),[ink,lit,'var(--nh-page-haze,#cc886b)','var(--nh-page-gold,#ffd18a)'])
}
function alarmArt(time){
 return scene(2,stars(94,135)+moon(409,56,17)+hills(228,['var(--nh-page-haze,#766578)','var(--nh-page-ridge,#564f6b)','var(--nh-page-dusk,#363f59)'],true)+path('M41-6H187V242H41ZM540 -4H660V250H540Z',base)+rect(548,0,92,245,'url(#orn)',0,.11)+many(2,i=>path(ap(278+i*173,4,165,255),'none',ink,9)+path(ap(278+i*173,5,157,255),'none','#e3b976',1.2))+rect(0,223,640,87,'url(#wood)')+rect(0,227,640,4,gold,0,.7)+rect(0,232,640,3,ink,0,.5)+ell(377,263,211,25,'#271e22',.45)+lamp(565,93,1.05)+g(504,202,1,ell(0,50,54,9,'#1c181b',.5)+path('M-41 38V-16A41 41 0 0 1 41-16V38Q0 51-41 38','#b8804c',gold,2)+path('M-34 36V-16A34 34 0 0 1 34-16V36Q0 44-34 36',tone,'#ecd093',1.1)+path('M-34 36V-16A34 34 0 0 1 34-16V36Q0 44-34 36','url(#mesh)')+path('M-8 22V12A8 8 0 0 1 8 12V22M0 22V14','none',gold,2))+g(333,190,1,rect(-66,57,14,18,ink,4)+rect(50,57,14,18,ink,4)+rect(-23,-58,46,16,'#ac8049',6)+rect(-90,-50,180,118,'#885734',21)+rect(-90,-50,174,113,'#ecc587',21)+rect(-85,-46,164,103,ink,18)+`<text direction="ltr" x="-3" y="18" font-family="Segoe UI,sans-serif" letter-spacing="2" text-anchor="middle" font-size="47" fill="${gold}">${time}</text>`+many(4,i=>circ(-17+i*10,37,2,i===0?gold:'#556466')))+foliage(626,222,.83,'var(--nh-page-shadow,#193d3c)','var(--nh-page-ridge,#477563)')+path('M601 204H653L642 255H611Z','var(--nh-page-shadow,#1a333d)',gold,1),[ink,lit,'var(--nh-page-haze,#ec9c84)','var(--nh-page-gold,#ffdb95)'])
}

// Local study tools
export class LearningGoals {
 constructor(panel,tr){
  this.panel=panel;
  this.tr=tr;
  this.selected={};
  this.expanded={};
  this.seen=new Set();
 }
 get d(){return this.panel.data}
 get f(){return this.d?.household||{}}
 get level(){return this.d?.license?.plan}
 get admin(){return this.f.admin===true}
 get lang(){return this.panel.locale||'nl'}
 t(key){const i=languages.indexOf(this.lang);return words[key]?.[i]||words[key]?.[1]||''}
 n(v){return Number(v).toLocaleString(this.lang)}
 get personal(){return ['plus','family'].includes(this.level)?this.d.learning_goals:null}
 get shared(){return this.level==='family'?this.f.challenges:null}
 get alarms(){return this.level==='family'&&this.admin?this.f.alarm_overview:null}
 get context(){return JSON.stringify([this.f.active,this.level,this.admin,this.lang,this.panel.page,this.panel.managedModule])}
 get css(){return styles}
 get days(){return Array.from({length:7},(_,i)=>new Intl.DateTimeFormat(this.lang,{weekday:'short',timeZone:'UTC'}).format(new Date(Date.UTC(2026,0,5+i))).replace(/\.$/,'').slice(0,6))}
 date(day){return new Intl.DateTimeFormat(this.lang,{day:'numeric',month:'short',calendar:'gregory',timeZone:'UTC'}).format(new Date(midnight(day)))}
 btn(key,action,style='small',id=''){
  return `<button type="button" class="btn ${style}" data-ng="${action}" data-uid="${escapeHTML(id)}">${this.t(key)}</button>`
 }
 head(key,more=''){return `<div class="ng-top"><h3>${this.t(key)}</h3><div class="ng-flex">${more}</div></div>`}
 wrap(key,content){return `<section class="ng" data-scope="${key}" dir="${['ar','ur'].includes(this.lang)?'rtl':'ltr'}" data-i18n-skip>${content}</section>`}
 hero(key,art,kicker,title,detail,buttons){
  // Prefix SVG resources per instance to keep gradients and clip sources independent.
  const svg=art.replaceAll('id="','id="ng-'+key+'-').replaceAll('url(#','url(#ng-'+key+'-');
  return `<div class="ng-hero"><div class="ng-art" dir="ltr" aria-hidden="true">${svg}</div><div class="ng-copy"><div class="ng-sub">${kicker}</div><div class="ng-main">${title}</div><p>${detail}</p>${buttons}</div></div>`
 }
 title(row){return row.title?text(row.title):this.t(row.template)}
 period(row){return row.cycle==='range'?this.date(row.start)+' – '+this.date(row.end):this.t(row.cycle==='ramadan'?'season':row.cycle)}
 unit(row){return row.unit==='custom'?text(row.label):this.t('u_'+row.unit)}
 count(row){return `<bdi>${this.n(row.total)} / ${this.n(row.target)}</bdi>`}
 bar(row){return `<progress aria-label="${this.t('target')}" max="${row.target}" value="${Math.min(row.total,row.target)}"></progress>`}
 canManage(key){return key==='personal'||key==='shared'&&this.panel.managedModule===25&&this.panel.canManageModule(25)}
 selectedRow(key){let block=this[key];return block?.items.find(i=>i.id===this.selected[key])||block?.items.find(i=>i.active)||block?.items[0]}
 status(row){return !row.active?this.t('paused'):!row.valid?this.t('outside'):reached(row)?'✓ '+this.t('done'):this.period(row)}
 compact(){
  const row=this.selectedRow('personal');
  if(!this.personal?.enabled||!row?.active||!row.valid)return '';
  return this.wrap('personal',`<div class="card ng-mini"><div><strong>${this.t('personal')}</strong><small>${this.title(row)} · ${this.count(row)} ${this.unit(row)}</small></div>${this.btn('open','goPersonal')}</div>`)
 }
 section(key){
  const shared=key==='shared',block=this[key],manager=this.canManage(key);
  if(!block){
   if(shared&&manager)
    return this.wrap(key,`<div class="card ng-mini"><div><strong>${this.t(key)}</strong><small>${this.t('two')}</small></div>${this.btn('open','profiles')}</div>`);
   return '';
  }
  if(!block.enabled&&!manager)return '';
  const row=this.selectedRow(key),week=row?.week||Array(7).fill(false),days=this.days;
  const intro=shared?this.t('together'):this.t('private');
  if(!block.enabled)return this.wrap(key,`<div class="card ng-mini"><div><strong>${this.t(key)}</strong><small>${intro} · ${this.t('choose')}</small></div>${this.btn('enable','enable','primary')}</div>`+(shared?this.points():''));
  const folded=this.expanded[key]===false;
  const top=this.head(key,(manager&&block.items.length<32?this.btn('new','new','primary'):'')+this.btn(folded?'show':'hide','fold')+(manager?this.btn('disable','disable'):''));
  if(folded)return this.wrap(key,top);
  const art=shared?familyArt(week,days):learnArt(row&&reached(row));
  if(!row)return this.wrap(key,top+this.hero(key,art,intro,this.t('empty'),manager?this.t('choose'):this.t('sharedNote'),manager?this.btn('new','new'):'')+(shared?this.points():''));
  const ready=row.active&&row.valid;
  const linked=row.automatic?sources[row.template]:null;
  const allowMark=once(row)&&!row.mine;
  const canLog=!linked&&ready&&(!allowMark||!row.todayDone);
  const cta=linked&&ready?this.btn('open','linked'):
    canLog?this.btn(once(row)?row.mine?'undo':row.unit==='evenings'?'evening':'mark':'record','log','primary',row.id):'';
  const detail=`${this.count(row)} ${this.unit(row)} · ${this.status(row)}`+
     (once(row)&&row.todayDone?' · '+this.t('covered'):'')+
     (ready&&row.total<row.target?`<br>${this.t('remaining')} · ${this.n(row.target-row.total)} ${this.unit(row)}`:'');
  const cover=this.hero(key,art,intro,this.title(row),detail,this.bar(row)+cta);
  const list=block.items.map(r=>`<button class="ng-row" data-ng="select" data-uid="${r.id}" aria-pressed="${row.id===r.id}"><span><span class="ng-flex"><b>${this.title(r)}</b>${this.count(r)}</span><small>${this.status(r)} · ${this.unit(r)}</small>${this.bar(r)}</span></button>`).join('');
  const strip=days.map((d,i)=>`<span>${d}<i class="${week[i]?'hit':''} ${numberDay(block.today)===i?'current':''}">${week[i]?'✓':'·'}</i></span>`).join('');
  const needed=row.evenings?`<span class="ng-tag">${this.t('nights')} · ${this.n(countNights(row))} / ${this.n(row.evenings)}</span>`:'';
  const hint=linked?`${this.t('source')} ${escapeHTML(this.tr(sources[row.template][1],this.lang))} · ${this.t(this.panel.enabled(linked[0])?'linkedHint':'inactive')}`:shared?this.t('sharedNote'):this.t('manual');
  const edit=manager?`<div class="ng-flex">${this.btn('edit','edit','small',row.id)}${this.btn(row.active?'pause':'resume','pause','small',row.id)}${block.items.length<32?this.btn('copy','copy','small',row.id):''}${this.btn('delete','delete','small danger',row.id)}</div>`:'';
  return this.wrap(key,top+cover+`<div class="ng-panes"><div class="card"><div class="ng-head">${this.t(key)} · ${this.n(block.items.length)}</div><div class="ng-list">${list}</div>${block.items.length>=32?`<small>${this.t('max')}</small>`:''}</div>
   <div class="card"><div class="ng-flex"><strong>${this.t('thisWeek')}</strong>${needed}</div><div class="ng-days">${strip}</div>
    ${row.evenings&&ready?this.btn(row.myNight?'undo':'evening','night','small',row.id):''}
    ${row.detail?`<p class="ng-detail">${text(row.detail)}</p>`:''}
    <small>${this.t('contribution')} · ${this.n(row.mine)} ${this.unit(row)}</small>
    ${row.reminder?`<small>${this.t('reminder')} · <bdi>${row.reminder}</bdi></small>`:''}
    <div class="ng-note">${hint}</div>${edit}</div></div>`+(shared?this.points():''))
 }
 points(){
  if(!this.f.competition||this.level!=='family')return '';
  return `<div class="card ng-mini" style="margin-top:12px"><div><strong>${this.t('weekly')}</strong>${this.panel.familyGoal(this.f)}<small>${this.t('ranking')}</small></div>${this.canManage('shared')?this.btn('edit','points'):''}</div>`
 }
 alarmSection(){
  const data=this.alarms;
  if(!Array.isArray(data))return '';
  const open=this.expanded.alarms;
  const top=this.head('alarms',(open?this.btn('alarmNew','alarmNew','primary'):'')+this.btn(open?'hide':'show','fold','small'));
  const name=id=>this.f.members[id]==='Mijn profiel'?escapeHTML(this.tr('Mijn profiel',this.lang)):text(this.f.members[id]);
  const next=data.find(r=>r.at&&r.enabled&&!r.missing);
  const when=r=>r.at?`<bdi>${this.panel.time(r.at)}</bdi>`:this.t(r.enabled?'unknown':'off');
  const stamp=r=>r.at?this.date(this.panel.localDay(r.at)):'';
  const outputs=new Map((this.d.catalog?.speakers||[]).map(r=>[r.id,r.name]));
  const label=next?`${name(next.member)} · ${this.t(next.kind)} · ${stamp(next)}<br>${next.targets.map(id=>text(outputs.get(id)||id)).join(', ')}`:this.t('noAlarm');
  const problem=data.filter(r=>r.enabled&&(r.missing||r.conflict)).length;
  const hint=problem?`<span class="ng-alert">${this.t('speaker')} · ${this.n(problem)} !</span>`:'';
  if(!open)return this.wrap('alarms',`<div class="card">${top}<div class="ng-flex"><div>${next?when(next)+' · ':''}${label}</div>${hint}</div></div>`);
  const enabled=data.filter(r=>r.enabled);
  const filter=this.filter&&Object.hasOwn(this.f.members,this.filter)?this.filter:'';
  const select=`<select class="ng-select" data-ng-filter aria-label="${this.t('all')}"><option value="">${this.t('all')}</option>${Object.keys(this.f.members).map(id=>`<option value="${escapeHTML(id)}" ${filter===id?'selected':''}>${name(id)}</option>`).join('')}</select>`;
  const rows=data.filter(a=>!filter||a.member===filter);
  const content=rows.map(a=>`<div class="ng-alarm"><div><strong>${name(a.member)}</strong><small>${this.t(a.kind)}</small></div><div><b>${when(a)}</b><small>${stamp(a)}</small></div><div>${a.targets.map(id=>text(outputs.get(id)||id)).join(', ')}${a.enabled&&a.missing?`<small class="ng-alert">${this.t('missing')}</small>`:''}${a.conflict?`<small class="ng-alert">${this.t('overlap')}</small>`:''}</div>${this.btn('open','alarm','small',a.member+':'+a.kind)}</div>`).join('');
  return this.wrap('alarms',top+this.hero('alarms',alarmArt(next?this.panel.time(next.at).replace(/[^0-9:٠-٩۰-۹]/g,'').slice(0,5):'– –'),this.t('next'),next?when(next):'—',label,'')+`<div class="card" style="margin-top:12px"><div class="ng-flex">${select}${hint}${this.btn('speaker','profiles')}</div>
    <div class="ng-flex"><span>${this.t('active')} · ${this.n(enabled.length)}</span><span>${this.t('speaker')} · ${this.n(new Set(enabled.flatMap(r=>r.targets)).size)}</span></div><p class="ng-note">${this.t('manage')}</p>${content||this.t('noAlarm')}</div>`)
 }

 editor(key,row,copy=false){
  const original=copy?null:row;
  const start=this[key].today;
  const initial=row?.template||(key==='shared'?'familytime':'verses');
  const field=(k,control)=>`<label class="ng-field"><span>${this.t(k)}</span>${control}</label>`;
  const input=(key,val,size)=>`<input name="${key}" maxlength="${size}" dir="auto" value="${escapeHTML(val)}">`;
  const select=(key,ls,val,fn=k=>this.t(k))=>`<select name="${key}">${ls.map(k=>`<option value="${k}" ${k===val?'selected':''}>${fn(k)}</option>`).join('')}</select>`;
  const options=key==='shared'?['juz','ramadan','quiz','dua','familytime',...Object.keys(templates).filter(k=>!['juz','ramadan','quiz','dua','familytime'].includes(k))]:Object.keys(templates);
  const reminder=key==='personal'?`<label class="ng-check"><input type="checkbox" name="auto" ${row?.automatic?'checked':''}>${this.t('automatic')} <span data-source></span></label><small data-link-note>${this.t('linkedHint')}</small>
   <div class="ng-formpair"><label class="ng-check"><input type="checkbox" name="notify" ${row?.reminder?'checked':''}>${this.t('reminder')}</label>${field('time',`<input type="time" required name="reminder" value="${row?.reminder||'20:00'}">`)}</div>`:'';
  const form=this.dialog(key,original?'edit':'new',field('template',select('template',options,initial))+
   field('title',input('title',row?.title,72))+field('detail',input('detail',row?.detail,200))+
   `<div class="ng-formpair">${field('target',`<input required type="number" min="1" max="999999" name="target" value="${row?.target||1}">`)}
   ${field('unit',select('unit',units,row?.unit,u=>u==='custom'?this.t('custom'):this.t('u_'+u)))}</div>`+
   field('unit',input('label',row?.label,28))+
   `<small data-copy-note hidden>${this.t('loggedHint')}</small>
   <div class="ng-formpair">${field('period',select('cycle',cycleKeys,row?.cycle,k=>this.t(k==='ramadan'?'season':k)))}${field('nights',select('evenings',[0,1,2,3,4,5,6,7],row?.evenings||0,k=>k?this.n(k):this.t('off')))}</div>
   <div class="ng-formpair" data-range>${field('start',`<input type="date" name="start" value="${row?.start||start}">`)}${field('end',`<input type="date" name="end" value="${row?.end||dayOffset(start,29)}">`)}</div>`+
   reminder+`<small data-limit></small>`,fields=>{
    const v=k=>fields.namedItem(k).value.trim();
    const config={template:v('template'),title:v('title'),detail:v('detail'),unit:v('unit'),label:v('unit')==='custom'?v('label'):'',
     target:+v('target'),cycle:v('cycle'),evenings:+v('evenings'),start:v('cycle')==='range'?v('start'):'',end:v('cycle')==='range'?v('end'):'',
     automatic:!!fields.namedItem('auto')?.checked,reminder:fields.namedItem('notify')?.checked?v('reminder'):''};
    if(config.template==='custom'&&!config.title||config.unit==='custom'&&!config.label||
       config.cycle==='range'&&(!(config.start&&config.end)||config.end<config.start||midnight(config.end)-midnight(config.start)>365*86400000))return false;
    return this.send(key,original?'edit':'create',original,{config})
   });
  const e=k=>form.elements.namedItem(k);
  const refresh=(reset)=>{
   const kind=e('template').value;
   if(reset){
    const [u,n,period]=templates[kind];e('unit').value=u;e('cycle').value=period;e('target').value=n;
    e('title').value='';e('label').value='';if(e('auto'))e('auto').checked=false;
   }
   if(original?.hasHistory){
    for(const k of ['template','unit','label'])e(k).disabled=true;
    form.querySelector('[data-copy-note]').hidden=false;
   }
   const period=e('cycle').value,custom=e('unit').value==='custom';
   e('title').required=kind==='custom';e('title').placeholder=this.t(kind);
   e('label').closest('label').hidden=!custom;e('label').required=custom;
   const range=period==='range';form.querySelector('[data-range]').hidden=!range;
   e('start').required=e('end').required=range;
   e('start').disabled=e('end').disabled=!range;
   e('end').min=e('start').value;
   const byDay=once({unit:e('unit').value});
   const max=byDay?({day:1,week:7,month:31,ramadan:30,once:366,range:1+(midnight(e('end').value)-midnight(e('start').value))/86400000})[period]:999999;
   e('target').max=String(Math.max(1,max));
   form.querySelector('[data-limit]').textContent=byDay?this.t('one')+' · 1 – '+this.n(max):'';
   if((period==='week'&&e('unit').value==='evenings')||period==='day'){
    e('evenings').value='0';e('evenings').closest('label').hidden=true
   }else e('evenings').closest('label').hidden=false;
   if(e('auto')){
    const source=sources[kind],linked=source&&e('unit').value===templates[kind][0];
    e('auto').closest('label').hidden=!linked;
    if(!linked)e('auto').checked=false;
    form.querySelector('[data-source]').textContent=source?' · '+this.tr(source[1],this.lang):'';
    form.querySelector('[data-link-note]').hidden=!e('auto').checked;
    e('reminder').disabled=!e('notify').checked;
   }
  };
  form.addEventListener('change',ev=>refresh(ev.target===e('template')));refresh(!row);
 }
 dialog(key,title,html,submit,accept='save'){
  this.close();
  const el=document.createElement('dialog');el.className='ng-dlg';el.dir=['ar','ur'].includes(this.lang)?'rtl':'ltr';
  el.setAttribute('data-i18n-skip','');el.setAttribute('aria-label',this.t(title));
  el.innerHTML=`<form><h3>${this.t(title)} · ${this.t(key)}</h3>${html}<div role="alert" class="ng-error"></div><div class="ng-buttons"><button type="button" class="btn" data-cancel>${this.t('cancel')}</button><button type="submit" class="btn ${title==='delete'?'danger':'primary'}">${this.t(title==='delete'?'delete':accept)}</button></div></form>`;
  this.panel.shadowRoot.append(el);this.modal=el;this.modalContext=this.context;
  el.addEventListener('close',()=>el.remove(),{once:true});
  el.querySelector('[data-cancel]').onclick=()=>this.close();
  const form=el.querySelector('form');
  form.onsubmit=async ev=>{
   ev.preventDefault();ev.stopPropagation();
   if(this.modalContext!==this.context||this.panel.busy)return;
   const button=form.querySelector('[type=submit]');button.disabled=true;
   try{
    if(await submit(form.elements)){if(this.modal===el)this.close()}
    else form.querySelector('[role=alert]').textContent=this.t('invalid')
   }finally{button.disabled=false}
  };
  el.showModal();return form
 }
 close(){if(this.modal){this.modal.close();this.modal.remove();this.modal=null}}
 async send(key,op,row,extra={}){
  const current=this[key];
  if(!current)return false;
  const cmd={op,...extra,...(row?{id:row.id,revision:row.revision}:{})};
  const action=key==='personal'?'family_learning':'family_challenge';
  const ok=await this.panel.change(action,cmd);
  if(ok){
   if(!this[key])return true;
   if(op==='create')this.selected[key]=this[key].items.at(-1)?.id;
   if(['enable','create'].includes(op))this.expanded[key]=true;
   this.renderPart(key);this.panel.toast(this.t('saved'));
  }
  return !!ok
 }
 renderPart(key){
  const prev=this.panel.shadowRoot.querySelector('[data-scope="'+key+'"]');
  if(!prev||this.panel.page==='home')return;
  prev.outerHTML=key==='alarms'?this.alarmSection():this.section(key);
  this.bind()
 }
 showModules(id){
  const p=this.panel;p.page='modules';p.render();
  p.shadowRoot.querySelector('[data-module-row="'+id+'"]')?.scrollIntoView({block:'center'});
  p.toast(this.t('inactive'))
 }
 async openAlarm(member,kind){
  const p=this.panel;
  if(!this.alarms||!Object.hasOwn(this.f.members,member)||!Object.hasOwn(planners,kind))return false;
  if(member!==this.f.active&&!(await p.change('profile_edit',member)))return false;
  if(this.f.active!==member||!this.alarms)return false;
  const id=planners[kind];
  if(p.enabled(id))await p.openModuleSettings(id);else this.showModules(id);
  return true
 }
 async act(key,action,id){
  const p=this.panel,block=this[key];
  if(action==='goPersonal'||action==='goShared'){
   p.page=key==='personal'?'knowledge':'family';this.expanded[key]=true;p.render();
   p.shadowRoot.querySelector('[data-scope="'+key+'"]')?.scrollIntoView({block:'start'});return
  }
  if(action==='profiles'){p.openFamilySettings();return}
  if(action==='points'&&this.canManage('shared')&&this.f.competition){
   this.dialog('shared','weekly',`<p>${this.t('ranking')}</p><label class="ng-field">${this.t('points')} · 0 = ${this.t('off')}<input type="number" name="points" required min="0" max="999999" value="${this.f.week_goal||250}"></label>
   <div class="ng-flex">${[0,50,100,250,500].map(v=>`<button class="btn small" type="button" data-amount="${v}">${v||this.t('off')}</button>`).join('')}</div>`,e=>p.change('family_week_goal',Number(e.namedItem('points').value)));
   for(const b of this.modal.querySelectorAll('[data-amount]'))b.onclick=()=>this.modal.querySelector('input').value=b.dataset.amount;
   return
  }
  if(!block||p.busy)return;
  if(action==='fold'){this.expanded[key]=key==='alarms'?!this.expanded[key]:this.expanded[key]===false;return this.renderPart(key)}
  if(key==='alarms'){
   if(!this.admin)return;
   if(action==='alarmNew'){
    const selected=this.filter||this.f.active;
    const people=Object.entries(this.f.members).map(([uid,name])=>`<option value="${escapeHTML(uid)}" ${selected===uid?'selected':''}>${escapeHTML(name==='Mijn profiel'?this.tr(name,this.lang):name)}</option>`).join('');
    const kinds=Object.keys(planners).map(k=>`<option value="${k}">${this.t(k)}</option>`).join('');
    return this.dialog(key,'alarmNew',`<label class="ng-field">${this.t('profile')}<select name="person">${people}</select></label>
     <label class="ng-field">${this.t('planner')}<select name="kind">${kinds}</select></label><small>${this.t('manage')}</small>`,
      fields=>this.openAlarm(fields.namedItem('person').value,fields.namedItem('kind').value),'open')
   }
   if(action!=='alarm')return;
   const [member,kind]=id.split(':');
   if(!block.some(r=>r.member===member&&r.kind===kind))return;
   return this.openAlarm(member,kind)
  }
  const row=block.items.find(r=>r.id===id);
  if(action==='select'&&row){this.selected[key]=id;return this.renderPart(key)}
  if(action==='linked'){
   const src=sources[this.selectedRow(key)?.template];if(!src)return;
   if(!p.enabled(src[0]))return this.showModules(src[0]);
   p.page=[29,12].includes(src[0])?'quran':'knowledge';p.render();
   p.shadowRoot.querySelector('[data-module="'+src[0]+'"]')?.scrollIntoView({block:'center'});
   if(src[0]===29&&Number.isInteger(p.journey.q?.mark))await p.journey.act('marked');
   return
  }
  if(action==='night'&&row)return this.send(key,'night',row,{amount:row.myNight?0:1,day:block.today});
  if(action==='log'&&row){
   const log=amount=>this.send(key,'log',row,{amount,day:block.today});
   if(once(row))return log(row.mine?0:1);
   const form=this.dialog(key,'record',`<strong>${this.title(row)}</strong><p>${this.count(row)} ${this.unit(row)}</p>
     <label class="ng-field">${this.t('contribution')} · ${this.unit(row)}
     <input type="number" name="amount" min="0" max="999999" required value="${row.mine}"></label>
     <div class="ng-flex">${[-1,1,5,10].map(v=>`<button type="button" class="btn small" data-by="${v}">${v>0?'+':''}${v}</button>`).join('')}</div>`,e=>log(+e.namedItem('amount').value));
   for(const b of form.querySelectorAll('[data-by]'))b.onclick=()=>{const input=form.elements.namedItem('amount');input.value=Math.max(0,Math.min(999999,+input.value+Number(b.dataset.by)))};
   return
  }
  if(!this.canManage(key))return;
  if(action==='enable')return this.send(key,'enable',null,{value:true});
  if(action==='disable')return this.dialog(key,'disable',`<p>${this.t('offnote')}</p>`,()=>this.send(key,'enable',null,{value:false}));
  if(action==='new')return this.editor(key);
  if(!row)return;
  if(action==='pause')return this.send(key,'pause',row);
  if(action==='edit'||action==='copy')return this.editor(key,row,action==='copy');
  if(action==='delete')this.dialog(key,'delete',`<strong>${this.title(row)}</strong><p>${this.t('deleteAll')}</p>`,()=>this.send(key,'delete',row))
 }
 bind(){
  if(this.modal&&this.context!==this.modalContext)this.close();
  const root=this.panel.shadowRoot;
  for(const node of root.querySelectorAll('[data-scope].ng')){
   node.onclick=ev=>{const btn=ev.target.closest('button[data-ng]');if(!btn)return;ev.stopPropagation();this.act(node.dataset.scope,btn.dataset.ng,btn.dataset.uid)};
   const filter=node.querySelector('[data-ng-filter]');
   if(filter)filter.onchange=ev=>{ev.stopPropagation();this.filter=filter.value;this.renderPart('alarms')};
  }
 }
 remind(){
  if(!this.personal?.enabled||document.hidden||['wall','wizard'].includes(this.panel.page)||this.modal?.open)return;
  const now=this.panel.now(),day=this.panel.localDay(now);
  if(this.personal.today!==day)return;
  const time=new Intl.DateTimeFormat('en-GB',{timeZone:this.d.timezone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
  if(this.lastDay!==day){this.lastDay=day;this.seen.clear()}
  for(const row of this.personal.items){
   if(!row.active||!row.valid||!row.reminder||row.reminder!==time||reached(row)||this.seen.has(row.id))continue;
   this.seen.add(row.id);
   this.panel.toast(this.t('reminder')+' · '+this.t('personal'));break
  }
 }

 demoChange(family,member,action,cmd,day,level,admin){
  const shared=action==='family_challenge',fail=()=>{throw Error(this.t('invalid'))};
  if(!['family','plus'].includes(level)||shared&&(level!=='family'||Object.keys(family.members).length<2||!admin&&!['log','night'].includes(cmd.op)))fail();
  const personal=family.learning_goals??={};
  const block=shared?(family.challenges??={items:[]}):(personal[member]??={items:[]});
  if(cmd.op==='enable'){block.enabled=!!cmd.value;return}
  if(!block.enabled)fail();
  const {config,op}=cmd;
  if(['edit','create'].includes(op)&&(!config||!templates[config.template]||!units.includes(config.unit)||!cycleKeys.includes(config.cycle)||!Number.isInteger(config.target)||config.target<1||config.target>999999||shared&&config.automatic))fail();
  if(op==='create'){
   if(block.items.length>=32)fail();
   block.items.push({id:Array.from(crypto.getRandomValues(new Uint8Array(16)),i=>i.toString(16).padStart(2,'0')).join(''),config,revision:1,active:true,log:{},nights:{}});return
  }
  const row=block.items.find(x=>x.id===cmd.id);if(!row||row.revision!==cmd.revision)fail();
  if(op==='delete')block.items=block.items.filter(x=>x!==row);
  else if(op==='edit')row.config=config;
  else if(op==='pause')row.active=!row.active;
  else if(['log','night'].includes(op)){
   if(!row.active||cmd.day!==day||!Number.isInteger(cmd.amount)||cmd.amount<0||cmd.amount>(op==='night'||once(row.config)?1:999999)||op==='log'&&row.config.automatic)fail();
   const log=op==='log'?row.log:row.nights;
   const entries=log[day]??={};
   if(cmd.amount)entries[member]=cmd.amount;else delete entries[member];
   if(!Object.keys(entries).length)delete log[day]
  }else fail();
  row.revision++
 }
 demoBounds(row,day,lunar){
  if(row.cycle==='range')return [row.start,row.end];
  if(row.cycle==='ramadan')return lunar?.month===9?[dayOffset(day,1-lunar.day),day]:[null,null];
  return [({once:'0001-01-01',day,week:dayOffset(day,-numberDay(day)),month:day.slice(0,8)+'01'})[row.cycle],day]
 }
 demoCredit(family,member,action,value,day,d,level){
  const block=family.learning_goals?.[member];
  if(!block?.enabled||!['family','plus'].includes(level))return;
  const before=this.d?.personal||{},after=d.personal;
  const paths=p=>Object.values(d.learning?.study_paths||{}).filter(ids=>ids.length&&ids.every(id=>p.knowledge_read?.includes(id))).length;
  const read=p=>(p.journey?.done||[]).reduce((n,[a,b])=>n+b-a,0);
  const event={dua_learned:['dua',(after.dua_learned?.length||0)-(before.dua_learned?.length||0)],knowledge_read:['path',paths(after)-paths(before)],journey:['verses',read(after)-read(before)],hifz_review:['repeat',value?.result==='remembered'?1:0]}[action];
  if(!event?.[1])return;
  for(const row of block.items){
   if(!row.active||!row.config.automatic||row.config.template!==event[0])continue;
   const [lo,hi]=this.demoBounds(row.config,day,d.hijri);if(!lo||day<lo||day>hi)continue;
   const entries=row.log[day]??={};entries[member]=Math.max(0,(entries[member]||0)+event[1]);row.revision++
  }
 }
 demoSnapshot(d,family,member,day,fajrWake,programWake){
  const project=(b,shared)=>({enabled:!!b?.enabled,today:day,items:b?.enabled?b.items.map(item=>{
   const row=item.config,[lo,hi]=this.demoBounds(row,day,d.hijri);
   const amounts=Object.entries(item.log).filter(([date])=>lo&&date>=lo&&date<=hi&&date<=day).map(([,entries])=>Object.values(entries).reduce((n,v)=>n+v,0)).filter(Boolean);
   const dates=row.evenings?item.nights:item.log;
   return {...row,id:item.id,revision:item.revision,active:item.active,valid:!!lo&&lo<=day&&day<=hi,shared,hasHistory:!!Object.keys(item.log).length,
    total:once(row)?amounts.length:amounts.reduce((n,v)=>n+v,0),mine:item.log[day]?.[member]||0,
    myNight:!!item.nights?.[day]?.[member],todayDone:Object.values(item.log[day]||{}).some(Boolean),
    week:Array.from({length:7},(_,i)=>Object.values(dates?.[dayOffset(day,i-numberDay(day))]||{}).some(Boolean))}
  }):[]});
  if(!['family','plus'].includes(d.license.plan))return;
  d.learning_goals=project(family.learning_goals?.[member],false);
  if(d.license.plan!=='family')return;
  if(Object.keys(family.members).length>1)d.household.challenges=project(family.challenges,true);
  if(!d.household.admin)return;
  const rows=[];
  const now=Date.now();
  for(const id of Object.keys(family.members)){
   const cfg=family.setups?.[id]||{},prefs=family.preferences?.[id]||{},target=family.wake_speakers?.[id];
   const add=(kind,at,targets,enabled=true)=>{
    const outputs=target?[target]:targets||[];
    rows.push({member:id,kind,at:at||null,targets:outputs,enabled,missing:!outputs.length||outputs.some(out=>!d.catalog.speakers.some(s=>s.id===out&&!['unknown','unavailable'].includes(s.state))),conflict:false})
   };
   const va=prefs.verse_alarm;
   if(va&&cfg.modules?.includes(27)){
    let at;
    if(va.enabled)for(let off=0;off<8;off++){
     const date=dayOffset(day,off);if(!va.days.includes(numberDay(date)))continue;
     const wall=Date.parse(date+'T'+va.time+'Z'),clock=new Intl.DateTimeFormat('sv-SE',{timeZone:d.timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
     const read=t=>Date.parse(clock.format(t).replace(' ','T')+'Z');
     let t=wall;for(let i=0;i<3;i++)t+=wall-read(t);
     if(read(t)===wall&&t>=now){at=new Date(t).toISOString();break}
    }
    add('verse',at,[],va.enabled)
   }
   if(cfg.modules?.includes(2)&&cfg.suhoor_enabled)add('suhoor',fajrWake(cfg.suhoor_minutes,(_,month)=>month===9,cfg.suhoor_program,true),cfg.suhoor_speakers);
   if(cfg.modules?.includes(15))for(const alarm of [cfg,prefs.alarm]){
    if(alarm?.fast_alarm_dates?.length&&(alarm!==cfg||cfg.fast_alarm_enabled))add('fast',fajrWake(alarm.fast_alarm_minutes??45,(date,month)=>month!==9&&alarm.fast_alarm_dates.includes(date),alarm.fast_alarm_program),alarm.fast_alarm_speakers)
   }
   if(cfg.modules?.includes(10)&&cfg.tahajjud_enabled){
    let wake=null;
    if(d.fresh&&cfg.tahajjud_plan?.days)wake=this.panel.nightPlanner.schedule({...d,settings:cfg},cfg.tahajjud_plan,now)?.wake;
    else if(d.fresh)for(const e of d.events.filter(e=>e.name==='start of the last third')){
     const start=Date.parse(e.start),fajr=d.events.find(f=>f.name==='fajr'&&Date.parse(f.start)>start&&Date.parse(f.start)-start<=43200000);
     if(!fajr)continue;
     const t=programWake(cfg.tahajjud_program,fajr.start,start+(cfg.tahajjud_offset||0)*60000,true);
     if(t>=now&&t<Date.parse(fajr.start)){wake=new Date(t).toISOString();break}
    }
    add('tahajjud',wake,[])
   }
  }
  for(const row of rows)row.conflict=!!row.at&&rows.some(r=>r!==row&&r.at===row.at&&r.targets.some(out=>row.targets.includes(out)));
  d.household.alarm_overview=rows.sort((a,b)=>(a.at||'z').localeCompare(b.at||'z'))
 }
}
