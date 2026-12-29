"""One catalogue for the Web Push panel and the encrypted notification."""
LANGS = "nl en de fr es tr id ar ur".split()
_ROWS = """
preview|Voorbeeld|Preview|Vorschau|Aperçu|Vista previa|Önizleme|Pratinjau|معاينة|پیش منظر
ahead|Minuten vooraf · — zet het gebed uit|Minutes before · — disables prayer alerts|Minuten vorher · — schaltet das Gebet aus|Minutes avant · — désactive la prière|Minutos antes · — desactiva el aviso|Dakika önce · — kapatır|Menit sebelumnya · — mematikan|الدقائق قبل الصلاة · — للإيقاف|منٹ پہلے · — بند کریں
desktop|Op een werkcomputer kan je organisatie meldingen blokkeren.|Your organisation may block alerts on a work computer.|Auf Arbeitsgeräten können Mitteilungen gesperrt sein.|Les alertes peuvent être bloquées au travail.|Tu empresa puede bloquear los avisos.|İş bilgisayarında bildirimler engellenebilir.|Notifikasi bisa diblokir di komputer kantor.|قد تُحظر الإشعارات على جهاز العمل.|دفتر کے کمپیوٹر پر اطلاعات بند ہو سکتی ہیں۔
android|Controleer ook de Android-meldingen voor je browser.|Check Android notification settings for your browser too.|Auch Android-Benachrichtigungen für den Browser prüfen.|Vérifiez aussi les notifications Android du navigateur.|Revisa los avisos del navegador en Android.|Android tarayıcı bildirimlerini de kontrol edin.|Periksa juga izin peramban di Android.|تحقق أيضًا من إشعارات المتصفح في أندرويد.|اینڈرائیڈ میں براؤزر کی اطلاعات بھی دیکھیں۔
waiting|Verbinden…|Connecting…|Verbinden…|Connexion…|Conectando…|Bağlanıyor…|Menghubungkan…|جارٍ الاتصال…|رابطہ ہو رہا ہے…
online|Verbonden|Connected|Verbunden|Connecté|Conectado|Bağlandı|Terhubung|متصل|متصل
offline|Geen verbinding|Disconnected|Keine Verbindung|Déconnecté|Sin conexión|Bağlantı yok|Terputus|غير متصل|رابطہ نہیں ہے
refresh|Status vernieuwen|Refresh status|Status prüfen|Actualiser|Actualizar|Durumu yenile|Perbarui status|تحديث الحالة|حالت تازہ کریں
title|Meldingen|Notifications|Mitteilungen|Notifications|Notificaciones|Bildirimler|Notifikasi|الإشعارات|اطلاعات
generic|Je hebt een nieuwe melding|You have a new notification|Neue Mitteilung|Nouvelle notification|Nueva notificación|Yeni bildirim|Ada notifikasi baru|لديك إشعار جديد|آپ کے لیے نئی اطلاع ہے
enable|Meldingen inschakelen|Enable notifications|Mitteilungen erlauben|Activer les notifications|Activar notificaciones|Bildirimleri aç|Aktifkan notifikasi|تفعيل الإشعارات|اطلاعات فعال کریں
off|Uitschakelen|Disable|Ausschalten|Désactiver|Desactivar|Kapat|Nonaktifkan|إيقاف|بند کریں
save|Opslaan|Save|Speichern|Enregistrer|Guardar|Kaydet|Simpan|حفظ|محفوظ کریں
close|Sluiten|Close|Schließen|Fermer|Cerrar|Kapat|Tutup|إغلاق|بند کریں
test|Proefmelding|Test notification|Testmitteilung|Notification de test|Notificación de prueba|Deneme bildirimi|Uji notifikasi|إشعار تجريبي|آزمائشی اطلاع
sent|Aangeboden aan de pushdienst|Sent to push service|An Push-Dienst gesendet|Envoyée au service push|Enviada al servicio push|Bildirim hizmetine gönderildi|Dikirim ke layanan push|أُرسل إلى خدمة الإشعارات|اطلاع سروس کو بھیج دی گئی
saved|Opgeslagen|Saved|Gespeichert|Enregistré|Guardado|Kaydedildi|Tersimpan|تم الحفظ|محفوظ ہو گیا
personal|Dit apparaat · Persoonlijk|This device · Personal|Dieses Gerät · Persönlich|Cet appareil · Personnel|Este dispositivo · Personal|Bu cihaz · Kişisel|Perangkat ini · Pribadi|هذا الجهاز · شخصي|یہ آلہ · ذاتی
shared|Gedeeld · Alleen algemene meldingen|Shared · General alerts only|Geteilt · Nur allgemeine Hinweise|Partagé · Alertes générales|Compartido · Solo avisos generales|Ortak · Yalnız genel bildirimler|Bersama · Hanya notifikasi umum|مشترك · إشعارات عامة فقط|مشترکہ · صرف عمومی اطلاعات
explain|Ook onderweg via de pushdienst van je browser. Je toegang blijft gelijk. Tijden gelden voor thuis. Meldingen kunnen vertraagd zijn.|Via your browser’s push service even away from home. Access stays the same. Home times apply. Alerts may be delayed.|Auch unterwegs per Browser-Push. Zugriff unverändert. Es gilt die Zeit zu Hause. Verzögerungen möglich.|Via le service push du navigateur, même en déplacement. Accès inchangé. Heure du domicile. Retards possibles.|Por el servicio push del navegador incluso fuera de casa. Mismo acceso. Hora de casa. Puede haber retrasos.|Dışarıda da tarayıcı bildirim hizmetiyle. Erişim değişmez. Ev saati geçerlidir. Gecikme olabilir.|Lewat layanan push peramban juga di luar rumah. Akses tetap. Waktu rumah berlaku. Pesan bisa terlambat.|عبر خدمة المتصفح حتى خارج البيت. لا تتغير الصلاحيات. التوقيت للمنزل وقد يتأخر الإشعار.|گھر سے باہر بھی براؤزر کی سروس سے۔ رسائی وہی ہے۔ گھر کا وقت لاگو ہے۔ تاخیر ممکن ہے۔
blocked|Controleer de meldingsrechten van je browser en apparaat.|Check browser and device permissions.|Browser- und Geräterecht prüfen.|Vérifiez les autorisations du navigateur et de l’appareil.|Revisa los permisos del navegador y del equipo.|Tarayıcı ve cihaz izinlerini kontrol edin.|Periksa izin peramban dan perangkat.|تحقق من أذونات المتصفح والجهاز.|براؤزر اور آلے کی اجازت دیکھیں۔
ios|iOS 16.4 of hoger · Zet NoorHub op je beginscherm en open het icoon.|iOS 16.4 or later · Add NoorHub to your Home Screen and open its icon.|Ab iOS 16.4 · Zum Home-Bildschirm hinzufügen und öffnen.|iOS 16.4 ou plus · Ajoutez à l’écran d’accueil et ouvrez l’icône.|iOS 16.4 o posterior · Añade a inicio y abre el icono.|iOS 16.4 ve üstü · Ana ekrana ekleyip açın.|iOS 16.4 ke atas · Tambahkan ke layar utama lalu buka ikonnya.|من iOS 16.4 أضف التطبيق للشاشة الرئيسية وافتح الأيقونة.|iOS 16.4 یا بعد میں ہوم اسکرین پر شامل کر کے کھولیں۔
error|Niet gelukt. Controleer je keuzes, rechten en verbinding.|Check your choices, access and connection.|Auswahl, Rechte und Verbindung prüfen.|Vérifiez vos choix, droits et connexion.|Revisa las opciones, permisos y conexión.|Seçimleri, izinleri ve bağlantıyı kontrol edin.|Periksa pilihan, izin dan koneksi.|تحقق من خياراتك والصلاحيات والاتصال.|انتخاب، اجازت اور رابطہ دیکھیں۔
hide|Inhoud verbergen|Hide details|Inhalt ausblenden|Masquer le contenu|Ocultar contenido|İçeriği gizle|Sembunyikan isi|إخفاء المحتوى|تفصیل چھپائیں
quiet|Stille uren|Quiet hours|Ruhezeit|Heures calmes|Horas de silencio|Sessiz saatler|Jam tenang|ساعات الهدوء|خاموش اوقات
exception|Fajr ook tijdens stille uren|Allow Fajr in quiet hours|Fajr auch in Ruhezeit|Fajr même en mode silencieux|Permitir Fajr en silencio|Sessiz saatlerde sabah namazı|Izinkan Subuh saat tenang|استثناء الفجر|فجر کی اجازت دیں
pause|Pauzeren|Pause|Pausieren|Pause|Pausar|Duraklat|Jeda|إيقاف مؤقت|وقفہ
tomorrow|Tot morgen|Until tomorrow|Bis morgen|À demain|Hasta mañana|Yarına kadar|Sampai besok|حتى الغد|کل تک
resume|Hervatten|Resume|Fortsetzen|Reprendre|Reanudar|Sürdür|Lanjutkan|استئناف|بحال کریں
daily|Dagelijks herinneren om|Daily reminder at|Täglich um|Rappel quotidien à|Aviso diario a las|Günlük hatırlatma|Ingatkan setiap hari pukul|تذكير يومي الساعة|روزانہ یاد دہانی
digest|Leren in één dagoverzicht|Bundle learning reminders|Lernhinweise bündeln|Regrouper les rappels d’étude|Agrupar recordatorios de estudio|Öğrenme bildirimlerini birleştir|Gabungkan pengingat belajar|جمع تذكيرات التعلم|تعلیمی یاد دہانیاں اکٹھی کریں
pin|Beheerderscode|Admin PIN|Admin-PIN|Code admin|PIN de administración|Yönetici PIN’i|PIN admin|رمز المسؤول|منتظم کا پن
prayers|Gebedstijden|Prayer times|Gebetszeiten|Horaires de prière|Horarios de oración|Namaz vakitleri|Waktu salat|مواقيت الصلاة|نماز کے اوقات
pre|Bijna tijd voor het gebed|Prayer coming up|Gebet in Kürze|Prière imminente|Próxima oración|Namaz vakti yaklaşıyor|Sebentar lagi waktu salat|اقترب موعد الصلاة|نماز کا وقت قریب ہے
start|Het is tijd voor het gebed|Time for prayer|Gebetszeit|Heure de la prière|Hora de rezar|Namaz vakti|Waktunya salat|حان وقت الصلاة|نماز کا وقت ہے
iqama|Iqama|Iqama|Iqama|Iqama|Iqama|Kamet|Ikamah|الإقامة|اقامت
jumua|Jumu’ah · 30 min|Jumu’ah · 30 min|Freitagsgebet · 30 Min.|Jumu’ah · 30 min|Yumu’a · 30 min|Cuma · 30 dk|Jumat · 30 menit|الجمعة · ٣٠ دقيقة|جمعہ · ۳۰ منٹ
tahajjud|Tahajjud|Tahajjud|Tahadschud|Tahajjud|Tahayyud|Teheccüd|Tahajud|التهجد|تہجد
fast|Morgen sunnah-vasten|Sunnah fast tomorrow|Morgen Sunnah-Fasten|Jeûne sunna demain|Ayuno sunnah mañana|Yarın sünnet orucu|Puasa sunah besok|صيام السنة غدًا|کل سنت روزہ
white|Morgen een witte dag|White day tomorrow|Morgen weißer Tag|Jour blanc demain|Día blanco mañana|Yarın eyyâm-ı bîd|Besok ayyamul bidh|غدًا من الأيام البيض|کل ایام بیض میں سے ہے
iftar|Iftar|Iftar|Iftar|Iftar|Iftar|İftar|Berbuka|الإفطار|افطار
study|Leren en lezen|Learn and read|Lernen und lesen|Apprendre et lire|Aprender y leer|Öğren ve oku|Belajar dan membaca|التعلم والقراءة|مطالعہ اور تعلیم
goal|Je leesdoel van vandaag|Today’s reading goal|Heutiges Leseziel|Lecture du jour|Meta de lectura|Bugünün okuma hedefi|Target bacaan hari ini|هدف القراءة اليوم|آج کا مطالعہ
journey|Quran Journey|Quran Journey|Quran Journey|Quran Journey|Quran Journey|Kur’an yolculuğu|Perjalanan Al-Qur’an|رحلة القرآن|سفر قرآن
learn|Kennispaden|Learning paths|Lernpfade|Parcours|Rutas de aprendizaje|Bilgi yolları|Jalur belajar|مسارات العلم|علمی سفر
names|99 Namen van Allah|99 Names of Allah|99 Namen Allahs|99 Noms d’Allah|99 nombres de Allah|Allah’ın 99 ismi|99 Nama Allah|أسماء الله الحسنى|اللہ کے ۹۹ نام
adhkar|Adhkar|Adhkar|Adhkar|Adhkar|Adhkar|Zikirler|Zikir|الأذكار|اذکار
hifz|Tijd voor Hifz-herhaling|Hifz review due|Hifz wiederholen|Révision Hifz|Repaso de Hifz|Hıfz tekrarı|Ulangi hafalan|مراجعة الحفظ|حفظ کی دہرائی
family|Gezin|Family|Familie|Famille|Familia|Aile|Keluarga|العائلة|خاندان
quiz|Speel je mee met de gezinsquiz?|Join the family quiz?|Familienquiz mitspielen?|Quiz en famille ?|¿Juegas en familia?|Aile yarışmasına katıl?|Ikut kuis keluarga?|هل تشارك في المسابقة العائلية؟|خاندانی کوئز میں حصہ لیں؟
challenge|Nieuwe gezinsuitdaging|New family challenge|Neue Familienaufgabe|Nouveau défi en famille|Nuevo reto familiar|Yeni aile hedefi|Tantangan keluarga baru|تحد عائلي جديد|نیا خاندانی ہدف
completed|Gezinsdoel bereikt|Family goal reached|Familienziel erreicht|Défi familial réussi|Meta familiar lograda|Aile hedefine ulaşıldı|Target keluarga tercapai|تحقق الهدف العائلي|خاندانی ہدف پورا ہوا
tv|Nog 5 minuten tv-tijd|5 minutes of TV left|Noch 5 Minuten TV|Encore 5 min de télé|Quedan 5 min de TV|5 dakika TV kaldı|Sisa 5 menit TV|بقيت ٥ دقائق تلفاز|ٹی وی کے ۵ منٹ باقی
ask|15 minuten extra aanvragen|Request 15 more minutes|15 Minuten beantragen|Demander 15 min|Pedir 15 min|15 dakika iste|Minta 15 menit|طلب ١٥ دقيقة إضافية|مزید ۱۵ منٹ مانگیں
approve|Toestaan|Approve|Genehmigen|Accepter|Aceptar|Onayla|Setujui|موافقة|منظور کریں
decline|Afwijzen|Decline|Ablehnen|Refuser|Rechazar|Reddet|Tolak|رفض|مسترد کریں
request|Verzoek om extra tv-tijd|Extra TV time requested|Mehr TV-Zeit angefragt|Temps TV demandé|Solicitud de tiempo de TV|Ek TV süresi istendi|Permintaan tambahan TV|طلب وقت تلفاز إضافي|اضافی وقت کی درخواست
grant|15 minuten tv-tijd toegekend|15 TV minutes granted|15 TV-Minuten gewährt|15 min de TV accordées|15 min de TV concedidos|15 dakika TV verildi|Tambahan 15 menit TV|مُنحت ١٥ دقيقة تلفاز|مزید ۱۵ منٹ مل گئے
mosque|Mijn moskee|My mosque|Meine Moschee|Ma mosquée|Mi mezquita|Camim|Masjid saya|مسجدي|میری مسجد
live|Je moskee is live|Your mosque is live|Moschee sendet live|Votre mosquée est en direct|Tu mezquita en directo|Caminiz yayında|Masjid Anda siaran langsung|المسجد يبث الآن|مسجد کی نشریات جاری ہیں
lecture|Lezing|Lecture|Vortrag|Conférence|Conferencia|Sohbet|Kajian|محاضرة|درس
change|Gebedstijden gewijzigd|Prayer times changed|Gebetszeiten geändert|Horaires modifiés|Horarios modificados|Vakitler değişti|Jadwal salat berubah|تغيرت مواقيت الصلاة|نماز کے اوقات تبدیل
activity|Nieuwe activiteit|New activity|Neue Veranstaltung|Nouvelle activité|Nueva actividad|Yeni etkinlik|Kegiatan baru|نشاط جديد|نئی سرگرمی
help|Je moskee zoekt hulp|Your mosque needs help|Moschee sucht Hilfe|Votre mosquée a besoin d’aide|Tu mezquita necesita ayuda|Caminiz yardım istiyor|Masjid butuh bantuan|المسجد بحاجة لمساعدة|مسجد کو مدد درکار ہے
notice|Nieuws van je moskee|Mosque news|Neuigkeiten der Moschee|Infos de la mosquée|Noticias de tu mezquita|Caminizden haberler|Kabar masjid|أخبار المسجد|مسجد کی خبریں
inbox|Berichtenbox|Inbox|Postfach|Messagerie|Bandeja de entrada|Gelen kutusu|Kotak masuk|الرسائل|پیغامات
news|Nieuw bericht van NoorHub|News from NoorHub|Nachricht von NoorHub|Message de NoorHub|Noticias de NoorHub|NoorHub’dan haber|Berita NoorHub|رسالة من NoorHub|NoorHub کا نیا پیغام
reply|Nieuw antwoord van Support|New support reply|Neue Supportantwort|Réponse du support|Respuesta de soporte|Destek yanıtı|Balasan bantuan|رد جديد من الدعم|معاونت کا جواب
release|Nieuwe versie beschikbaar|Update available|Update verfügbar|Mise à jour disponible|Actualización disponible|Güncelleme mevcut|Pembaruan tersedia|تحديث متاح|اپ ڈیٹ دستیاب
device|Nieuw apparaat gekoppeld|New device paired|Neues Gerät gekoppelt|Nouvel appareil associé|Nuevo dispositivo vinculado|Yeni cihaz bağlandı|Perangkat baru terhubung|تم ربط جهاز جديد|نیا آلہ منسلک
away|Externe toegang gewijzigd|Remote access changed|Fernzugriff geändert|Accès distant modifié|Acceso remoto modificado|Uzaktan erişim değişti|Akses jarak jauh berubah|تغير الوصول عن بُعد|بیرونی رسائی تبدیل
new_speaker|Nieuwe speaker gevonden|New speaker detected|Neuer Lautsprecher gefunden|Nouvelle enceinte détectée|Nuevo altavoz detectado|Yeni hoparlör bulundu|Speaker baru ditemukan|تم اكتشاف مكبر صوت جديد|نیا اسپیکر ملا
speaker|Speaker niet bereikbaar|Speaker unavailable|Lautsprecher nicht erreichbar|Enceinte indisponible|Altavoz no disponible|Hoparlöre ulaşılamıyor|Speaker tidak tersedia|مكبر الصوت غير متاح|اسپیکر دستیاب نہیں
stale|Controleer je gebedstijden|Check prayer times|Gebetszeiten prüfen|Vérifiez les horaires|Revisa los horarios|Vakitleri kontrol et|Periksa jadwal salat|تحقق من مواقيت الصلاة|اوقات نماز دیکھیں
license|Abonnement of proef loopt af|Subscription or trial ending|Abo oder Test endet|Fin d’abonnement ou d’essai|Fin de suscripción o prueba|Abonelik veya deneme bitiyor|Langganan atau uji coba berakhir|الاشتراك أو التجربة تنتهي|رکنیت یا آزمائش ختم ہونے والی ہے
"""
TEXT = {key: values for key, *values in (line.split("|") for line in _ROWS.strip().splitlines())}


def labels(language):
    column = LANGS.index(language)
    return {key: row[column] for key, row in TEXT.items()}
