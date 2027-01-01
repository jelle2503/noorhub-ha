import {makeView,captureTab,canCapture} from './remote-view.js';
// Remove separators after insertion so a spaced code cannot lose its last digit.
// Leave invalid or overlong codes intact for validation. Never change a PIN.
export function bindPairingCode(input){
 input.dir='ltr';input.inputMode='numeric';input.autocomplete='one-time-code';
 input.pattern='[0-9]{8}';
 input.oninput=()=>{
  const digits=input.value.replace(/[\s-]/g,'');
  if(digits!==input.value&&/^[0-9]*$/.test(digits)){
   const caret=input.value.slice(0,input.selectionStart).replace(/[\s-]/g,'').length;
   input.value=digits;input.setSelectionRange(caret,caret);
  }
 };
}
const remoteLabels={
 enroll_error:["Activeren is niet gelukt. Controleer je internetverbinding en probeer opnieuw.","Activation failed. Check your internet connection and try again.","Aktivierung fehlgeschlagen. Prüfe deine Internetverbindung und versuche es erneut.","Échec de l’activation. Vérifiez votre connexion Internet et réessayez.","No se pudo activar. Comprueba tu conexión a Internet e inténtalo de nuevo.","Etkinleştirilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.","Aktivasi gagal. Periksa koneksi internet Anda dan coba lagi.","تعذّر التفعيل. تحقّق من اتصالك بالإنترنت وحاول مرة أخرى.","فعال نہیں ہو سکا۔ انٹرنیٹ کنکشن چیک کر کے دوبارہ کوشش کریں۔"],
 activate:["NoorHub Connect activeren","Activate NoorHub Connect","NoorHub Connect aktivieren","Activer NoorHub Connect","Activar NoorHub Connect","NoorHub Connect’i etkinleştir","Aktifkan NoorHub Connect","تفعيل NoorHub Connect","NoorHub Connect فعال کریں"],
 register_note:[
  "Open NoorHub thuis via een eigen beveiligd adres. Bij activering controleert Cloudflare de aanvraag. Je lokale IP-adres komt onder een willekeurige naam in openbare DNS. Toegang buitenshuis blijft een keuze per apparaat.",
  "Use your own secure address at home. Cloudflare checks the request. Your local IP address is published in public DNS under a random name. Away access is optional per device.",
  "Ein eigener sicherer Zugang für zu Hause. Cloudflare prüft die Anfrage. Deine lokale IP-Adresse wird unter einem zufälligen Namen im öffentlichen DNS eingetragen. Zugriff von unterwegs ist pro Gerät optional.",
  "Utilisez une adresse sécurisée à domicile. Cloudflare vérifie la demande. Votre IP locale est publiée dans le DNS public sous un nom aléatoire. L’accès à distance est facultatif pour chaque appareil.",
  "Usa una dirección segura en casa. Cloudflare verifica la solicitud. Tu IP local se publica en el DNS público con un nombre aleatorio. El acceso remoto es opcional por dispositivo.",
  "Evde güvenli bir adres kullanın. Cloudflare isteği doğrular. Yerel IP adresiniz rastgele bir adla genel DNS’e kaydedilir. Dışarıdan erişim her cihaz için isteğe bağlıdır.",
  "Gunakan alamat aman di rumah. Cloudflare memeriksa permintaan. IP lokal Anda diterbitkan di DNS publik dengan nama acak. Akses di luar rumah bersifat opsional per perangkat.",
  "استخدم عنوانًا آمنًا في المنزل. تتحقق Cloudflare من الطلب. يُنشر عنوان IP المحلي في DNS العام باسم عشوائي. الوصول من خارج المنزل اختياري لكل جهاز.",
  "گھر میں محفوظ پتا استعمال کریں۔ Cloudflare درخواست کی تصدیق کرتا ہے۔ مقامی IP پتا ایک بے ترتیب نام سے عوامی DNS میں درج ہوگا۔ گھر سے باہر رسائی ہر آلے کے لیے اختیاری ہے۔"],
 verify:["Verbinding controleren…","Checking connection…","Verbindung wird geprüft…","Vérification de la connexion…","Verificando la conexión…","Bağlantı kontrol ediliyor…","Memeriksa koneksi…","جارٍ التحقق من الاتصال…","کنکشن کی جانچ جاری ہے…"],
 enroll_limit:["Er zijn te veel nieuwe aanvragen. Probeer het later opnieuw.","Too many new requests. Try again later.","Zu viele Anfragen. Versuche es später erneut.","Trop de demandes. Réessayez plus tard.","Demasiadas solicitudes. Inténtalo más tarde.","Çok fazla istek. Daha sonra tekrar deneyin.","Terlalu banyak permintaan. Coba lagi nanti.","طلبات كثيرة. حاول لاحقًا.","درخواستیں زیادہ ہیں۔ بعد میں کوشش کریں۔"],
 current:["Dit apparaat","This device","Dieses Gerät","Cet appareil","Este dispositivo","Bu cihaz","Perangkat ini","هذا الجهاز","یہ آلہ"],
 family_devices:["Telefoons en tablets","Phones and tablets","Handys und Tablets","Téléphones et tablettes","Teléfonos y tabletas","Telefonlar ve tabletler","Ponsel dan tablet","الهواتف والأجهزة اللوحية","فون اور ٹیبلٹ"],
 profile_choice:["Kies een gezinsprofiel","Choose a profile","Profil auswählen","Choisir un profil","Elige un perfil","Profil seçin","Pilih profil","اختر ملفًا شخصيًا","پروفائل منتخب کریں"],
 connecting:["Verbinding maken…","Connecting…","Verbindung wird hergestellt…","Connexion en cours…","Conectando…","Bağlanıyor…","Menghubungkan…","جارٍ الاتصال…","رابطہ قائم ہو رہا ہے…"],
 remote_pending:["Nog geen verbinding buitenshuis. Controleer de internetverbinding en tik op Vernieuwen.","Remote connection pending. Check your internet and tap Refresh.","Noch nicht verbunden. Internet prüfen und aktualisieren.","Connexion à distance en attente. Vérifiez Internet et actualisez.","Conexión pendiente. Comprueba Internet y actualiza.","Bağlantı bekleniyor. İnterneti kontrol edip yenileyin.","Menunggu koneksi. Periksa internet dan segarkan.","الاتصال الخارجي قيد الانتظار. تحقق من الإنترنت ثم حدّث.","بیرونی رابطہ زیر انتظار ہے۔ انٹرنیٹ چیک کریں اور تازہ کریں۔"],
 phone_pin:["Vul je beheerderscode in om te koppelen of toegang te wijzigen.","Enter your administrator PIN to pair or change access.","Für Änderungen Verwaltungs-PIN eingeben.","Saisissez le code administrateur pour modifier l’accès.","Introduce el PIN de administrador para cambiar el acceso.","Erişimi değiştirmek için yönetici kodunu girin.","Masukkan PIN administrator untuk mengubah akses.","أدخل رمز المسؤول لتعديل الوصول.","رسائی تبدیل کرنے کے لیے منتظم کا پن درج کریں۔"],
 approved:["Apparaat gekoppeld","Device paired","Gerät gekoppelt","Appareil associé","Dispositivo vinculado","Cihaz eşleştirildi","Perangkat terhubung","تم ربط الجهاز","آلہ منسلک ہوگیا"],
 home_sync:["Open het icoon één keer op de thuiswifi om de wijziging op te halen.","Open the icon once on home Wi-Fi to sync the change.","Zum Synchronisieren einmal im Heimnetz öffnen.","Ouvrez une fois sur le Wi-Fi de la maison.","Abre la app una vez en la red de casa.","Ev ağında bir kez açın.","Buka sekali di Wi-Fi rumah.","افتح التطبيق مرة على شبكة المنزل.","گھر کے وائی فائی پر ایک بار کھولیں۔"],

 admin_code:["Beheerderscode","Administrator PIN","Verwaltungscode","Code administrateur","Código de administración","Yönetici kodu","PIN administrator","رمز المسؤول","منتظم کا پن"],
 lan_ready:["Lokale webapp gereed","Local web app ready","Lokale Web-App bereit","Application locale prête","Aplicación local lista","Yerel web uygulaması hazır","Aplikasi web lokal siap","تطبيق الويب المحلي جاهز","مقامی ویب ایپ تیار ہے"],
 lan_preparing:["Het beveiligde adres wordt voorbereid.","Preparing the secure address.","Die sichere Adresse wird eingerichtet.","Préparation de l’adresse sécurisée.","Preparando la dirección segura.","Güvenli adres hazırlanıyor.","Menyiapkan alamat aman.","جارٍ تجهيز العنوان الآمن.","محفوظ پتا تیار ہو رہا ہے۔"],
 lan_network:["Controleer de netwerkkabel van NoorHub.","Check the NoorHub network cable.","Netzwerkkabel prüfen.","Vérifiez le câble réseau.","Comprueba el cable de red.","Ağ kablosunu kontrol edin.","Periksa kabel jaringan.","تحقق من كابل الشبكة.","نیٹ ورک کیبل چیک کریں۔"],
 lan_dns:["Het nieuwe netwerkadres is nog niet bereikbaar. Controleer je thuisnetwerk.","The new address is not reachable yet. Check your home network.","Adresse noch nicht erreichbar. Heimnetz prüfen.","Adresse inaccessible. Vérifiez le réseau local.","Dirección no disponible. Revisa la red local.","Adres henüz kullanılamıyor. Ev ağınızı kontrol edin.","Alamat belum dapat dijangkau. Periksa jaringan rumah.","العنوان غير متاح بعد. تحقق من الشبكة المنزلية.","پتا ابھی دستیاب نہیں۔ گھریلو نیٹ ورک چیک کریں۔"],
 lan_renewal:["Het huidige certificaat blijft geldig. NoorHub probeert de vernieuwing opnieuw.","The current certificate is still valid. NoorHub will retry renewal.","Zertifikat noch gültig. Neuer Versuch folgt.","Certificat encore valide. Nouvel essai prévu.","Certificado aún válido. Se volverá a intentar.","Sertifika geçerli. Yenileme tekrar denenecek.","Sertifikat masih berlaku. Pembaruan akan dicoba lagi.","الشهادة الحالية سارية. ستُعاد محاولة التجديد.","موجودہ سرٹیفکیٹ درست ہے۔ تجدید دوبارہ ہو گی۔"],
 lan_unavailable:["Lokale webapp nog niet beschikbaar. NoorHub probeert het opnieuw.","Local web app unavailable. NoorHub will retry.","Lokale Web-App nicht verfügbar. Neuer Versuch folgt.","Application indisponible. Nouvel essai prévu.","Aplicación no disponible. Se volverá a intentar.","Web uygulaması hazır değil. Yeniden denenecek.","Aplikasi belum tersedia. Akan dicoba lagi.","التطبيق غير متاح. ستُعاد المحاولة.","ایپ دستیاب نہیں۔ دوبارہ کوشش ہو گی۔"],
 lan_configuration:["Laat de registratie van deze mini-pc controleren.","Check the registration of this mini PC.","Registrierung des Mini-PCs prüfen.","Vérifiez l’enregistrement du mini-PC.","Revisa el registro del mini PC.","Mini bilgisayar kaydını kontrol edin.","Periksa pendaftaran PC mini.","تحقق من تسجيل الجهاز.","منی پی سی کی رجسٹریشن چیک کریں۔"],
 lan_pause:["Lokale webapp pauzeren","Pause local web app","Lokale Web-App pausieren","Suspendre l’application locale","Pausar aplicación local","Yerel uygulamayı duraklat","Jeda aplikasi lokal","إيقاف التطبيق المحلي مؤقتًا","مقامی ویب ایپ روکیں"],
 lan_resume:["Lokale webapp hervatten","Resume local web app","Lokale Web-App fortsetzen","Réactiver l’application locale","Reanudar aplicación local","Yerel uygulamayı sürdür","Lanjutkan aplikasi lokal","استئناف التطبيق المحلي","مقامی ویب ایپ بحال کریں"],
 lan_confirm:["De lokale webapp stopt voor iedereen. Toegang buitenshuis blijft apart instelbaar. Doorgaan?","Pause the local app for everyone? Remote access remains separate.","Lokale App für alle pausieren? Fernzugriff bleibt separat.","Suspendre pour tous ? L’accès distant reste indépendant.","¿Pausar para todos? El acceso remoto es independiente.","Herkes için duraklatılsın mı? Uzaktan erişim ayrıdır.","Jeda untuk semua? Akses jarak jauh terpisah.","إيقاف للجميع؟ الوصول عن بعد منفصل.","سب کیلئے روکیں؟ دور کی رسائی الگ ہے۔"],
 lan_release_pending:["Webapp gepauzeerd. Adres wordt nog opgeruimd.","App paused. Address cleanup pending.","Pausiert. Adresse wird entfernt.","En pause. Suppression de l’adresse en attente.","En pausa. Dirección pendiente de eliminar.","Duraklatıldı. Adres kaldırılacak.","Dijeda. Alamat akan dihapus.","متوقف. حذف العنوان قيد الانتظار.","موقوف۔ پتے کی صفائی باقی ہے۔"],
 failed:["Controleer de koppelcode en probeer opnieuw.", "Check the code and try again.", "Code prüfen und erneut versuchen.", "Vérifiez le code.", "Comprueba el código.", "Kodu kontrol edin.", "Periksa kode.", "تحقق من الرمز", "کوڈ چیک کریں"],
 steps:["Scan op de wifi thuis. Voeg NoorHub toe aan het beginscherm. Open het icoon en vul de code van dat apparaat hieronder in.", "Scan on home Wi-Fi. Add NoorHub to the home screen. Open the icon and enter its code here.", "Im Heimnetz scannen. Zum Startbildschirm hinzufügen, öffnen und Code eingeben.", "Scannez à la maison. Ajoutez à l’écran d’accueil, ouvrez et entrez le code.", "En casa, escanea, añade al inicio, abre e introduce el código.", "Evde tarayın, ana ekrana ekleyin, açın ve kodu girin.", "Pindai di rumah, tambahkan ke layar utama, buka dan masukkan kode.", "امسح في المنزل وأضف إلى الشاشة الرئيسية ثم افتح وأدخل الرمز.", "گھر پر اسکین کریں، ہوم اسکرین پر شامل کریں، کھولیں اور کوڈ درج کریں۔"],
 secure:["Open NoorHub thuis via HTTPS om een apparaat te koppelen.", "Use HTTPS at home to pair a device.", "Zu Hause HTTPS verwenden.", "Utilisez HTTPS chez vous.", "Usa HTTPS en casa.", "Evde HTTPS kullanın.", "Gunakan HTTPS di rumah.", "استخدم HTTPS في المنزل.", "گھر پر HTTPS استعمال کریں۔"],
 away:["Ook buitenshuis", "Also away from home", "Auch unterwegs", "Aussi à distance", "También fuera de casa", "Ev dışında da", "Juga di luar rumah", "خارج المنزل أيضًا", "گھر سے باہر بھی"],
 here:["Alleen thuis", "Home only", "Nur zu Hause", "À la maison", "Solo en casa", "Yalnızca evde", "Hanya di rumah", "في المنزل فقط", "صرف گھر پر"],
 approve:["Apparaat koppelen", "Pair device", "Gerät koppeln", "Associer", "Vincular", "Cihazı eşleştir", "Pasangkan", "ربط الجهاز", "آلہ جوڑیں"],
 connected:["Verbonden", "Connected", "Verbunden", "Connecté", "Conectado", "Bağlı", "Terhubung", "متصل", "منسلک"],
 pin:["Koppelcode", "Pairing code", "Kopplungscode", "Code", "Código", "Kod", "Kode", "رمز الربط", "کوڈ"],
 title:["NoorHub op afstand","Remote access","Fernzugriff","Accès à distance","Acceso remoto","Uzaktan erişim","Akses jarak jauh","الوصول عن بُعد","دور سے رسائی"],
 open:["Instellen en beheren","Set up and manage","Einrichten und verwalten","Configurer et gérer","Configurar y gestionar","Kur ve yönet","Atur dan kelola","الإعداد والإدارة","ترتیب اور انتظام"],
 help:["Hulp op afstand","Remote help","Fernhilfe","Assistance à distance","Asistencia remota","Uzaktan destek","Bantuan jarak jauh","المساعدة عن بُعد","دور سے مدد"],
 off:["Uitgeschakeld","Off","Aus","Désactivé","Desactivado","Kapalı","Nonaktif","متوقف","غیر فعال"],
 add:["Telefoon toevoegen","Add phone","Handy hinzufügen","Ajouter un téléphone","Añadir teléfono","Telefon ekle","Tambah ponsel","إضافة هاتف","فون شامل کریں"],
 retry:["Vernieuwen","Refresh","Aktualisieren","Actualiser","Actualizar","Yenile","Segarkan","تحديث","تازہ کریں"],
 status:["Technische status delen","Share technical status","Technischen Status teilen","Partager l’état technique","Compartir estado técnico","Teknik durumu paylaş","Bagikan status teknis","مشاركة الحالة التقنية","تکنیکی حالت شیئر کریں"],
 consent:["Maak een melding voor NoorHub Support. Deel maximaal 30 minuten versies, verbinding en beschikbaarheid van gebedstijden en speakers. De melding en chat blijven bewaard. Voor meekijken en bedienen volgt één aparte aanvraag.","Open a ticket and share versions, connectivity and availability of prayer times and speakers for up to 30 minutes. The ticket and chat remain. Viewing and control require one additional approval.","Ticket erstellen und Versionen, Verbindung und Verfügbarkeit von Gebetszeiten und Lautsprechern bis zu 30 Minuten teilen. Ticket und Chat bleiben. Ansehen und Bedienen gemeinsam freigeben.","Créer un ticket et partager versions, connexion et disponibilité des horaires et enceintes pendant 30 minutes maximum. Ticket et messages conservés. Une autorisation supplémentaire couvre affichage et contrôle.","Crear una consulta y compartir versiones, conexión y disponibilidad de horarios y altavoces durante 30 minutos como máximo. Se conservan consulta y chat. Ver y controlar requiere un permiso adicional común.","Destek kaydı açılır. Sürümler, bağlantı, namaz vakitleri ve hoparlör durumu en fazla 30 dakika paylaşılır. Kayıt ve sohbet saklanır. Görüntüleme ve kontrol için tek ek onay gerekir.","Buat tiket. Bagikan versi, koneksi, ketersediaan waktu salat dan pengeras suara hingga 30 menit. Tiket dan obrolan disimpan. Melihat dan mengendalikan perlu satu persetujuan tambahan.","أنشئ طلب دعم وشارك الإصدارات والاتصال وتوافر المواقيت والسماعات لمدة ٣٠ دقيقة كحد أقصى. يبقى الطلب والمحادثة. يلزم إذن إضافي واحد للعرض والتحكم معًا.","درخواست بنائیں۔ ورژن، رابطہ، اوقات نماز اور اسپیکر کی دستیابی ۳۰ منٹ تک شیئر ہوں گے۔ پیغامات محفوظ رہیں گے۔ دیکھنے اور چلانے کے لیے ایک مزید اجازت درکار ہے۔"],
 scope:["NoorHub Support wil in NoorHub én Home Assistant meekijken, apparaten bedienen en instellingen wijzigen en opslaan. Dit kan direct gevolgen hebben in huis. Deel alleen dit tabblad. Sluit privégegevens eerst. Je kunt altijd stoppen.","NoorHub Support wants to see NoorHub and Home Assistant, operate devices and change and save settings. This can affect your home immediately. Share only this tab. Close private information first. Stop at any time.","NoorHub Support möchte NoorHub und Home Assistant sehen, Geräte steuern und Einstellungen ändern und speichern. Das kann sofort im Haus wirken. Nur diesen Tab teilen, private Daten vorher schließen. Jederzeit beenden.","NoorHub Support souhaite voir NoorHub et Home Assistant, commander vos appareils et modifier et enregistrer les réglages. Effet immédiat possible chez vous. Partagez seulement cet onglet après avoir fermé les données privées. Arrêt à tout moment.","NoorHub Support quiere ver NoorHub y Home Assistant, controlar dispositivos y cambiar y guardar ajustes. Puede afectar a tu casa de inmediato. Cierra los datos privados y comparte solo esta pestaña. Puedes parar en cualquier momento.","NoorHub Support, NoorHub ve Home Assistant’ı görmek, cihazları kontrol etmek ve ayarları değiştirip kaydetmek istiyor. Evinizi anında etkileyebilir. Özel verileri kapatın ve yalnızca bu sekmeyi paylaşın. İstediğiniz an durdurabilirsiniz.","NoorHub Support ingin melihat NoorHub dan Home Assistant, mengontrol perangkat, mengubah dan menyimpan pengaturan. Rumah Anda bisa langsung terdampak. Tutup data pribadi lalu bagikan tab ini saja. Hentikan kapan saja.","يريد دعم NoorHub رؤية NoorHub وHome Assistant والتحكم بالأجهزة وتعديل الإعدادات وحفظها. قد يتأثر منزلك فورًا. أغلق المعلومات الخاصة وشارك علامة التبويب هذه فقط. يمكنك الإيقاف في أي وقت.","NoorHub سپورٹ NoorHub اور Home Assistant دیکھنا، آلات چلانا اور ترتیبات بدل کر محفوظ کرنا چاہتی ہے۔ گھر پر فوری اثر پڑ سکتا ہے۔ نجی معلومات بند کر کے صرف یہی ٹیب شیئر کریں۔ آپ کسی بھی وقت روک سکتے ہیں۔"],
 allow:["Toestaan voor beide apps","Allow both apps","Beide Apps freigeben","Autoriser les deux applications","Permitir ambas aplicaciones","İki uygulamaya izin ver","Izinkan kedua aplikasi","السماح للتطبيقين","دونوں ایپس کی اجازت دیں"],
 deny:["Weigeren","Decline","Ablehnen","Refuser","Rechazar","Reddet","Tolak","رفض","انکار کریں"],
 requested:["Toestemming gevraagd","Permission requested","Anfrage erhalten","Autorisation demandée","Permiso solicitado","İzin istendi","Izin diminta","طُلب الإذن","اجازت طلب کی گئی"],
 declined:["Geweigerd","Declined","Abgelehnt","Refusé","Rechazado","Reddedildi","Ditolak","تم الرفض","مسترد"],
 control:["Meekijken en bedienen","Viewing and control","Ansicht und Steuerung","Affichage et contrôle","Vista y control","Görüntüleme ve kontrol","Lihat dan kendalikan","العرض والتحكم","دیکھنا اور چلانا"],
 limited:["Vereenvoudigde weergave","Simplified view","Vereinfachte Ansicht","Vue simplifiée","Vista simplificada","Basit görünüm","Tampilan sederhana","عرض مبسط","سادہ منظر"],
 both:["Beide apps gedeeld","Both apps shared","Beide Apps freigegeben","Deux applications partagées","Ambas aplicaciones compartidas","İki uygulama paylaşıldı","Kedua aplikasi dibagikan","تمت مشاركة التطبيقين","دونوں ایپس شیئر کی گئیں"],
 edit:["Tekstinvoer gevraagd","Text input requested","Texteingabe angefragt","Saisie demandée","Entrada solicitada","Metin girişi istendi","Permintaan teks","طلب إدخال نص","متن کی درخواست"],
 revoke:["Toegang intrekken","Revoke access","Zugriff entziehen","Retirer l’accès","Revocar acceso","Erişimi kaldır","Cabut akses","سحب الوصول","رسائی واپس لیں"],
 revoked:["Toegang ingetrokken","Access revoked","Zugriff entzogen","Accès retiré","Acceso revocado","Erişim kaldırıldı","Akses dicabut","تم سحب الوصول","رسائی ختم"],
 cancelled:["Tabblad niet gedeeld. Vraag support om een nieuwe aanvraag.","Tab not shared. Ask support to request access again.","Tab nicht geteilt. Support muss erneut anfragen.","Onglet non partagé. Demandez une nouvelle invitation.","Pestaña sin compartir. Pide otra solicitud.","Sekme paylaşılmadı. Yeniden istek gönderilmesini isteyin.","Tab tidak dibagikan. Minta permintaan baru.","لم تتم مشاركة علامة التبويب. اطلب دعوة أخرى.","ٹیب شیئر نہیں ہوا۔ دوبارہ درخواست کرنے کو کہیں۔"],
 dock:["Balk verplaatsen","Move bar","Leiste verschieben","Déplacer la barre","Mover barra","Çubuğu taşı","Pindahkan bilah","نقل الشريط","بار منتقل کریں"],
 stop:["Direct stoppen","Stop now","Sofort beenden","Arrêter","Detener","Durdur","Hentikan","إيقاف فوري","فوراً روکیں"],
 watching:["Support verbonden","Support is connected","Support verbunden","Assistance connectée","Soporte conectado","Destek bağlı","Dukungan terhubung","الدعم متصل","سپورٹ منسلک ہے"],
 left:["Wachten op support","Waiting for support","Warten auf Support","En attente du support","Esperando al soporte","Destek bekleniyor","Menunggu dukungan","بانتظار الدعم","سپورٹ کا انتظار"],
 stopped:["Gestopt","Stopped","Beendet","Arrêté","Detenido","Durduruldu","Dihentikan","متوقف","بند"],
 expired:["Verlopen","Expired","Abgelaufen","Expiré","Caducado","Süresi doldu","Kedaluwarsa","منتهي","وقت ختم"],
 click:["Klikverzoek","Click request","Klickanfrage","Demande de clic","Solicitud de clic","Tıklama isteği","Permintaan klik","طلب نقر","کلک کی درخواست"],
 scroll:["Scrolverzoek","Scroll request","Scrollanfrage","Défilement","Desplazamiento","Kaydırma isteği","Permintaan gulir","طلب تمرير","اسکرول کی درخواست"],
 log:["Activiteiten","Activity","Aktivität","Activité","Actividad","Etkinlik","Aktivitas","النشاط","سرگرمی"],
 chat:["Berichten","Messages","Nachrichten","Messages","Mensajes","Mesajlar","Pesan","الرسائل","پیغامات"],
 busy:["Hulp actief op een ander apparaat","Help active on another device","Hilfe auf anderem Gerät aktiv","Assistance active sur un autre appareil","Asistencia activa en otro dispositivo","Başka cihazda destek açık","Bantuan aktif di perangkat lain","المساعدة نشطة على جهاز آخر","دوسرے آلے پر مدد فعال ہے"],
};

// Draw in the webapp. Pairing URLs (including one-use invitation fragments) stay on this device.
export async function paintPairingQR(canvas,url,current){
 const {qrcode}=await import('./remote-qr.js');
 if(!current())return false;
 const code=qrcode(0,'M');code.addData(url);code.make();
 const n=code.getModuleCount();canvas.width=canvas.height=(n+8)*6;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(code.isDark(y,x))ctx.fillRect((x+4)*6,(y+4)*6,6,6);
 return true;
}

function localPairingURL(lan){
 if(/^https:\/\/nh-[a-f0-9]{32}\.lan\.noorhubhome\.com:18443\/noorhub-static\/app\.html$/.test(lan?.url||''))return lan.url;
 // A laptop can be on the LAN while its own origin is the external invitation site.
 if(lan?.state==='off'&&location.hostname!=='connect.noorhubhome.com'&&location.hostname!=='noorhub.localhost'&&
    (location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname))){
  return new URL('/noorhub-static/app.html',location.origin).href;
 }
 return '';
}

let live=null;
const controllers=new WeakMap();
function mount(panel){
 let root=panel.shadowRoot,lifetime,capture,cancelled=false,topDock=false;
 const app=document.querySelector('home-assistant'),connection=panel._hass?.connection;
 let feedback,holder,bar,lanRefresh,net={},opened=false,share={mode:'off'},ticker,beat,busy=false,error=false,epoch=0,logs=false;
 let verification;
 const frames=new Map();
 const actor=panel._hass?.user?.id;
 const allowed=()=>panel.isConnected&&panel._hass?.user?.id===actor&&panel._hass.connection===connection&&panel.profilesUI.admin&&panel.data?.household?.active==='self'&&
  (!webPair||panel.data.household.can_pair===true&&!panel._hass.noorhubRemote);
 const tablet=panel._hass?.noorhubFactory&&!panel._hass.noorhubRemote;
 const webPair=panel._hass?.standalone&&!tablet;
 const call=(action,extra={})=>tablet||webPair
  ?panel._hass.callWS({type:tablet?'noorhub/household_phone':'noorhub/pair_device',request:{action,...extra}})
  :(app?.hass||panel._hass).callWS({type:'noorhub/remote',action,...extra});
 const label=k=>remoteLabels[k]?.[['nl','en','de','fr','es','tr','id','ar','ur'].indexOf(panel.locale)]||remoteLabels[k]?.[1]||k;
 const el=(parent,tag,text='',cls='')=>{
  const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e;
 };
 const modeLabel=key=>panel.menus?.t(key)||key;
 function sharedChoice(parent){
  const field=el(parent,'label','','row'),box=el(field,'input');
  box.type='checkbox';box.dataset.sharedPair='';
  el(field,'span',modeLabel('deviceShared'));
  const note=el(parent,'small','','muted');
  box.onchange=()=>{note.textContent=modeLabel(box.checked?'sharedHint':'personalHint');};
  box.onchange();
  return box;
 }
 function modeButton(parent,device,send){
  el(parent,'small',modeLabel(device.shared?'deviceShared':'devicePersonal'),'muted');
  if(device.factory||!device.valid)return;
  const btn=button(parent,'set_shared',()=>{
   if(confirm(modeLabel('modeReset')))send('set_shared',{device:device.id,shared:!device.shared});
  });
  btn.textContent=modeLabel(device.shared?'makePersonal':'makeShared');
 }
 const button=(parent,key,handler,strong=false)=>{
  const b=el(parent,'button',label(key),'btn'+(strong?' primary':' small'));
  b.type='button';b.dataset.remoteAction=key;
  b.onclick=e=>{e.stopPropagation();if(e.isTrusted&&allowed())handler();};
  return b;
 };
 const link=(parent,text,url)=>{
  const a=el(parent,'a',text,'btn small');
  a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';
 };
 const active=()=>['status','control'].includes(share.mode);
 const report=()=>{error=true;draw();};
 const consent=(key,mode)=>{if(confirm(label(key)))change(mode);};
 function drawLog(){
  if(!holder?.isConnected)return;
  const list=holder.querySelector('[data-help-log]');
  if(!list)return;
  list.replaceChildren();
  for(const [stamp,action] of share.events||[])el(list,'li',new Date(stamp*1000).toLocaleTimeString()+' · '+label(action));
 }
 function draw(){
  clearTimeout(lanRefresh);
  if(!holder?.isConnected||!allowed())return;
  holder.replaceChildren();
  const view=holder.dataset.remoteView;
  const top=el(holder,'div','','row split');
  if(webPair)el(top,'strong','NoorHub Connect');
  else el(top,'h3',label(tablet?'family_devices':'title'));
  const box=el(holder,'div','','remote-steps');
  if(tablet||webPair){
   const start=button(top,opened?'retry':'open',()=>{opened=true;request('status');},!webPair);
   if(!opened)start.textContent=label('approve');
   if(busy){start.disabled=true;el(box,'p',label('verify'),'muted').role='status';return;}
   if(error)el(box,'p',label('failed')+(net.trusted?'':' '+label('phone_pin'))).role='alert';
   if(!opened)return;
   const url=panel._hass?.noorhubPairingUrl||(
    webPair?localPairingURL(net.lan):new URL('/noorhub-static/app.html',location.origin).href);
   if(!url){
    if(!error)el(box,'p',label('lan_unavailable'),'muted').role='status';
    return;
   }
   if(feedback&&!error)el(box,'p',label(feedback),'muted').setAttribute('role','status');
   if(net.devices?.some(d=>d.away&&d.valid)){
    const starting=!net.online&&feedback&&!error;
    const state=key=>'NoorHub Connect · '+label(key);
    const status=el(box,'p',state(net.online?'connected':starting?'connecting':'remote_pending'),'muted');
    status.setAttribute('role','status');
    // The local HP connects asynchronously after the first grant. Check once,
    // preserving any input already entered for the next family member.
    if(starting)lanRefresh=setTimeout(async()=>{
     if(!status.isConnected||!allowed()||busy)return;
     const snapshot=await call('status').catch(()=>null);
     if(!status.isConnected||!allowed()||busy)return;
     net.online=snapshot?.online===true;
     status.textContent=state(net.online?'connected':'remote_pending');
    },2500);
   }
   const layout=el(box,'div','','phone-pair');
   showCode(layout,url,'steps','NoorHub');
   const members=panel.data.household.members||{};
   const row=el(layout,'div','','phone-fields');
   const field=(tag,key)=>{
    const parent=webPair?el(row,'label',label(key),'field'):row;
    const input=el(parent,tag);
    input.setAttribute('aria-label',label(key));
    return input;
   };
   const select=field('select','profile_choice');
   select.append(new Option(webPair?'—':label('profile_choice'),''));
   if(!Object.hasOwn(members,'self'))select.append(new Option(panel._hass.user.name||'NoorHub','self'));
   for(const [id,name] of Object.entries(members))select.append(new Option(name,id));
   const code=field('input','pin'),pin=field('input','admin_code');
   for(const input of [code,pin]){
    input.inputMode='numeric';input.autocomplete='off';
    if(!webPair)input.placeholder=input.getAttribute('aria-label');
   }
   if(webPair)code.placeholder='0000 0000';
   bindPairingCode(code);
   pin.maxLength=12;
   pin.type='password';
   const pinHint=el(row,'small',label('phone_pin'),'muted');
   const choice=el(row,'label','','row'),away=el(choice,'input');away.type='checkbox';
   choice.hidden=!net.registered;away.disabled=!net.registered;
   el(choice,'span',label('away'));
   const shared=sharedChoice(row);
   const warn=el(row,'small');warn.role='alert';
   const skipPin=()=>webPair&&net.trusted===true&&!away.checked;
   away.onchange=()=>{
    pin.hidden=pin.disabled=skipPin();
    if(webPair)pin.parentElement.hidden=pin.disabled;
    if(pin.disabled)pin.value='';
    pinHint.textContent=pin.disabled?modeLabel('trustManage')+' · '+modeLabel('trustOn'):label('phone_pin');
    warn.textContent='';
   };
   away.onchange();
   function perform(action,detail){
    if(!allowed()||!row.isConnected||busy)return;
    if(!skipPin()&&!/^[0-9]{4,12}$/.test(pin.value)){warn.textContent=label('phone_pin');pin.focus();return;}
    const value=pin.value;pin.value='';
    request(action,skipPin()?detail:{...detail,pin:value});
   }
   button(row,'approve',()=>{
    if(!select.value){warn.textContent=label('profile_choice');select.focus();return;}
    if(!/^[0-9]{8}$/.test(code.value)){warn.textContent=label('pin')+' · 8';code.focus();return;}
    perform('approve',{member:select.value,code:code.value,away:away.checked,...(shared.checked?{shared:true}:{})});
   },true);
   if(webPair)return;
   for(const device of net.devices||[]){
    const item=el(box,'div','','row split');
    if(device.current)el(item,'strong',label('current'));
    el(item,'span',(members[device.profile]||'NoorHub')+' · '+device.id.slice(-6)+' · '+label(!device.valid?'expired':device.away?'away':'here'));
    modeButton(item,device,perform);
    if(device.valid&&net.registered){
     button(item,device.away?'here':'away',()=>perform('set_away',{device:device.id,away:!device.away}));
    }
    if(!device.current)button(item,'revoke',()=>{if(confirm(label('revoke')+'?'))perform('remove',{device:device.id});});
   }
   return;
  }
  if(view!=='help'&&!active()&&!panel._hass?.standalone){
   button(top,opened?'retry':'open',()=>{
    opened=true;
    request(['dns','network','unavailable'].includes(net.lan?.state)?'lan_check':'status');
   },true);
   if(busy)el(box,'p',label('verify'),'muted').role='status';
   if(opened&&!busy){
    const members=panel.data.household.members||{};
    const status=el(box,'div','NoorHub Connect · '+(net.online?label('connected'):label('here')),'muted');
    status.setAttribute('role','status');
    if(!net.registered&&net.room&&net.devices?.some(d=>d.away&&d.valid)&&!net.online){
     const details=el(box,'details');
     el(details,'summary','NoorHub Connect · ID');
     const code=el(details,'code',net.room);
     code.style.overflowWrap='anywhere';
    }
    const state=net.lan?.state||'off';
    if(!error&&['preparing','dns','release_pending'].includes(state)){
     lanRefresh=setTimeout(()=>{
      if(opened&&holder?.isConnected&&!document.hidden&&!active())request('status');
     },5000);
    }
    const url=localPairingURL(net.lan||{state:'off'});
    if(state==='off'&&!net.registered){
     const setup=el(box,'div','','card');
     el(setup,'p',label('register_note'));
     if(feedback==='enroll_limit'||feedback==='enroll_error')el(setup,'p',label(feedback)).role='alert';
     button(setup,'activate',()=>activate(setup),true);
    }
    if(state!=='off'){
     const paused=state==='paused'||state==='release_pending';
     const info=el(box,'div','','row split');
     el(info,'span',label(state==='paused'?'off':'lan_'+state),'muted').setAttribute('role','status');
     if(state!=='configuration'){
      if(paused)button(info,'lan_resume',()=>request('lan_resume'));
      else button(info,'lan_pause',()=>{if(confirm(label('lan_confirm')))request('lan_pause');});
     }
    }
    if(url&&view!=='local'&&view!=='devices'){
     const pairing=el(box,'div');
     pairing.dataset.pairing='';
     showCode(pairing,url,'steps','NoorHub');
     const row=el(pairing,'div','','row');
     const select=el(row,'select');select.setAttribute('aria-label',label('approve'));
     for(const [id,name] of Object.entries(members))select.append(new Option(name,id));
     if(!Object.hasOwn(members,'self'))select.prepend(new Option(panel._hass.user.name||'NoorHub','self'));
     const input=el(row,'input');bindPairingCode(input);
     input.placeholder=label('pin');input.setAttribute('aria-label',label('pin'));
     const choice=el(pairing,'label','','row'),away=el(choice,'input');away.type='checkbox';
     el(choice,'span',label('away'));
     const shared=sharedChoice(pairing);
     button(pairing,'approve',()=>{
      if(!input.value||!input.reportValidity()){input.focus();return;}
      request('approve',{member:select.value,code:input.value,away:away.checked,...(shared.checked?{shared:true}:{})});
     },true);
    }else if(!url&&state==='off')el(box,'p',label('secure'));
    if(view==='devices'&&!net.devices?.length)el(box,'p',label('family_devices')+' · 0','muted');
    if(view!=='local')for(const device of net.devices||[]){
     const row=el(box,'div','','row split');
     const expiry=device.until>0?' · '+new Date(device.until*1000).toLocaleDateString():'';
     el(row,'span',(members[device.profile]||'NoorHub')+' · '+device.id.slice(-6)+' · '+label(!device.valid?'expired':device.away?'away':'here')+expiry);
     modeButton(row,device,request);
     if(device.valid&&net.registered&&!device.factory)button(row,device.away?'here':'away',()=>request('set_away',{device:device.id,away:!device.away}));
     button(row,'revoke',()=>{if(confirm(label('revoke')+'?'))request('remove',{device:device.id});});
    }
   }
  }
  if(holder.hasAttribute('data-setup-pair')){
   if(error)el(box,'p',label('failed')).role='alert';
   return;
  }
  if(view&&view!=='help'&&!active()){
   if(error)el(box,'p',label('failed')).role='alert';
   return;
  }
  top.hidden=true;
  const help=el(holder,'div','','remote-help');
  el(help,'h3',label('help'));
  if(error)el(help,'p',label('failed')).role='alert';
  if(!active()){
   if(share.mode==='busy'){
    el(help,'p',label('busy'));button(help,'stop',()=>change('stop'));
   }else{
    el(help,'p',label('consent'),'muted');
    button(help,'status',()=>consent('consent','start'));
   }
  }else{
   el(help,'small',share.ticket||'');
   const row=el(help,'div','','row');
   el(row,'span',label(share.offer?'requested':share.mode));
   const messages=el(row,'button',label('chat'),'btn small');
   messages.type='button';messages.dataset.action='inbox_open';
  }
  if(share.events?.length){
   const details=el(help,'details');details.open=logs;details.ontoggle=()=>{if(details.isConnected)logs=details.open;};
   el(details,'summary',label('log'));el(details,'ul').dataset.helpLog='';drawLog();
  }
 }
 async function showCode(box,url,description,caption){
  box.querySelector('[data-code]')?.remove();
  const block=el(box,'div');block.dataset.code='';
  el(block,'p',label(description));
  try{
   const canvas=document.createElement('canvas');
   canvas.setAttribute('aria-label',label(caption));
   if(!await paintPairingQR(canvas,url,()=>block.isConnected&&allowed()))return;
   block.append(canvas);
  }catch{el(block,'p',label('failed'));}
  link(block,label(caption),url);
 }
 async function activate(setup){
  if(busy||verification||!allowed()||!setup.isConnected||panel._hass?.standalone)return;
  const origin='https://provision.noorhubhome.com';
  const ctl=verification=new AbortController();
  const stop=()=>{ctl.abort();if(verification===ctl)verification=null;};
  const failed=()=>{
   if(ctl.signal.aborted)return;
   stop();
   if(allowed()&&holder?.isConnected){feedback='enroll_error';error=false;draw();}
  };
  let timer=setTimeout(failed,20000);
  ctl.signal.addEventListener('abort',()=>clearTimeout(timer),{once:true});
  setup.parentElement.querySelector('[data-pairing]')?.remove();
  setup.replaceChildren();
  el(setup,'p',label('verify'),'muted').role='status';
  try{
   const {challenge}=await call('lan_begin');
   if(ctl.signal.aborted||!allowed()||!setup.isConnected){stop();return;}
   if(!/^[a-zA-Z0-9_-]{43}$/.test(challenge))throw Error();
   const frame=document.createElement('iframe');
   frame.title=label('verify');frame.referrerPolicy='no-referrer';
   frame.style.cssText='border:0;width:100%;height:90px;display:block';
   frame.src=origin+'/activate';
   frame.onload=()=>frame.contentWindow?.postMessage(challenge,origin);
   window.addEventListener('message',e=>{
    if(e.origin!==origin||e.source!==frame.contentWindow||e.data?.challenge!==challenge)return;
    if(!setup.isConnected||!allowed()){stop();return;}
    if(e.data.ready===true){clearTimeout(timer);timer=setTimeout(failed,120000);return;}
    if(typeof e.data.token!=='string'||!e.data.token||e.data.token.length>2048){failed();return;}
    stop();frame.remove();
    request('lan_activate',{verification:e.data.token});
   },{signal:ctl.signal});
   setup.append(frame);
  }catch{failed();}
 }
 async function request(action,extra={}){
  if(!allowed()||busy)return;
  verification?.abort();verification=null;
  busy=true;error=false;
  if(action==='lan_activate'||webPair)draw();
  try{
   const value=await call(action,extra);
   if(!allowed())return;
   if(tablet&&action==='set_shared'&&value.devices?.some(d=>d.current&&d.id===extra.device)){
    panel.managementOpen=false;
    Object.assign(panel.data.household,{admin:false,family_admin:false,device_shared:extra.shared,
        device_trust:{},device_passkey:{}});
    panel.profilesUI.close();panel.render();await panel.load(true);return;
   }
   if(!holder?.isConnected)return;
   if(value.limited){feedback='enroll_limit';return;}
   feedback=action==='approve'?'approved':action==='set_away'&&extra.away?'home_sync':null;
   net=value;
  }catch{if(action==='lan_activate')feedback='enroll_error';else error=true;}
  finally{busy=false;draw();}
 }
 function free(){
  frames.clear();capture?.close();capture=null;
 }
 function ongoing(){
  if(document.hidden||window.top!==window||!bar?.isConnected||!bar.getClientRects().length)return false;
  const hass=app?.hass||panel._hass;
  return (!app||app.isConnected)&&hass?.user?.id===actor&&hass.connected!==false&&hass.connection===connection&&
    (panel.isConnected?allowed():!!app&&!!connection);
 }
 function tick(){
  if(!bar)return;
  const left=Math.max(0,Math.ceil(Math.min(share.end-performance.now(),share.until-Date.now())/1000));
  bar.querySelector('strong').textContent=label(share.watching?'watching':'left')+' · '+label(share.mode)+' · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  if(!left||!ongoing())change('stop');
 }
 function strip(){
  bar?.remove();bar=null;clearInterval(ticker);
  if(!active())return;
  bar=el(document.body,'aside','','remote-bar');bar.dataset.remote='';bar.dataset.i18nSkip='';
  bar.style.cssText='position:fixed;inset:auto 10px max(12px,env(safe-area-inset-bottom)) auto;z-index:2147483647;margin:0;padding:12px;max-width:min(420px,calc(100vw - 44px));max-height:70vh;overflow:auto;background:#103d35;color:white;border:1px solid #d5b568;border-radius:16px;box-shadow:0 6px 24px #0005;font:500 14px/1.45 system-ui;direction:'+(["ar","ur"].includes(panel.locale)?'rtl':'ltr');
  if(bar.showPopover){bar.popover='manual';bar.showPopover();}
  function dock(){
   bar.style.inset=topDock?'max(12px,env(safe-area-inset-top)) auto auto 10px':'auto 10px max(12px,env(safe-area-inset-bottom)) auto';
  }
  dock();
  el(bar,'strong').style.display='block';
  function action(key,fn,primary=false){
   const b=el(bar,'button',label(key));b.type='button';b.dataset.remoteAction=key;
   b.style.cssText='padding:10px;margin:6px 6px 0 0;border-radius:10px;border:none;cursor:pointer;font:600 14px system-ui;color:#113e35;background:'+(primary?'#ffe2a0':'#eef7f5');
   b.onclick=e=>{e.stopPropagation();if(e.isTrusted&&(key==='stop'||ongoing()))fn();};
   return b;
  }
  if(share.mode==='control'){
   el(bar,'div','NoorHub + Home Assistant'+(capture?'':' · '+label('limited')));
   action('revoke',()=>change('revoke'));
  }else if(share.offer){
   const offer=share.offer;
   el(bar,'p',label('scope'));
   if(!canCapture())el(bar,'div',label('limited'));
   action('deny',()=>change('decline',offer));
   const b=action('allow',()=>{b.disabled=true;approve(offer);},true);
  }else if(cancelled)el(bar,'p',label('cancelled'));
  action('stop',()=>change('stop'),true);
  if(!share.offer)action('dock',()=>{topDock=!topDock;dock();});
  ticker=setInterval(tick,500);tick();
 }
 async function approve(offer){
  if(share.offer!==offer||share.mode!=='status'||!share.watching)return;
  const id=epoch;
  try{
   const stream=await captureTab(()=>{if(active()&&capture)change('stop');});
   if(id!==epoch||offer!==share.offer||!ongoing()||share.mode!=='status'||!share.watching){
    stream?.close();return;
   }
   capture=stream;
   change('allow_both',offer);
  }catch{
   if(id===epoch&&offer===share.offer){cancelled=true;change('decline',offer);}
  }
 }
 function update(value){
  const was=share;
  const left=Math.max(0,Math.min(value.seconds,1800))*1000;
  share={...value,end:Math.min(was.end??Infinity,performance.now()+left),until:Math.min(was.until??Infinity,Date.now()+left)};
  if(share.mode!=='control')free();
  if(share.offer)cancelled=false;
  if(!active()){
   if(live===api)live=null;
   lifetime?.abort();lifetime=null;
  }
  if(was.mode!==share.mode||was.watching!==share.watching||was.offer!==share.offer){strip();draw();}
  else {tick();drawLog();}
 }
 function watch(){
  live=api;
  lifetime=new AbortController();
  const options={signal:lifetime.signal};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)change('stop');},options);
  window.addEventListener('pagehide',()=>change('stop'),options);
  window.addEventListener('keydown',e=>{if(e.isTrusted&&e.key==='Escape')change('stop');},options);
  window.addEventListener('offline',()=>change('stop'),options);
 }
 async function change(target,offer){
  const id=++epoch;
  frames.clear();clearTimeout(beat);error=false;
  if(target!=='allow_both')free();
  if(target==='start'){
   if(live||document.hidden||!allowed()||window.top!==window)return;
   cancelled=false;watch();
  }
  if(target==='stop'){
   update({mode:'off',events:share.events,seconds:0});draw();
  }
  try{
   const value=await call('support_'+target,offer?{offer}:{});
   if(id!==epoch)return;
   if(target==='start'){
    share={mode:'off'};
    if(!allowed()||document.hidden){change('stop');return;}
   }
   update(value);
   draw();
   if(active()&&id===epoch)beat=setTimeout(()=>sync(id),100);
  }catch{
   if(id!==epoch)return;
   if(target!=='stop')await change('stop');
   report();
  }
 }
 async function sync(id){
  if(id!==epoch||!active())return;
  if(!ongoing()){change('stop');return;}
  try{
   const frame=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
   const payload={frame};
   if(share.mode==='control'){
    const view=await makeView(capture);
    if(id!==epoch||!ongoing())return;
    payload.image=view.image;payload.editable=view.editable;
    if(view.editable)payload.focus=view.focus;
    frames.set(frame,view);
    if(frames.size>6)frames.delete(frames.keys().next().value);
   }
   const value=await call('support_sync',payload);
   if(id!==epoch)return;
   if(!ongoing()||Date.now()>=share.until||performance.now()>=share.end){change('stop');return;}
   update(value);
   if(id===epoch&&value.mode==='control'&&value.watching&&value.input){
    const target=frames.get(value.input.frame);frames.delete(value.input.frame);
    target?.apply(value.input);
   }
   if(active()&&id===epoch)beat=setTimeout(()=>sync(id),value.mode==='status'?1500:700);
  }catch{if(id===epoch){await change('stop');report();}}
 }
 function detach(){
  verification?.abort();verification=null;
  clearTimeout(lanRefresh);
  holder=null;net={};opened=false;
  controllers.delete(panel);
  if(active()&&!ongoing())change('stop');
 }
 function attach(next){
  panel=next;root=panel.shadowRoot;
  panel.activityEvents?.signal.addEventListener('abort',detach,{once:true});
 }
 function render(){
  const next=root.querySelector(tablet?'section[data-setup-pair]':'[data-management] section[data-remote],.wizard section[data-setup-pair]');
  if(holder!==next||!allowed()){verification?.abort();verification=null;}
  holder=next;
  if(!allowed()){holder?.replaceChildren();if(active())change('stop');return;}
  if(!holder){opened=false;net={};feedback=null;return;}
  if(webPair&&!opened&&!busy){opened=true;request('status');return;}
  if(verification||busy)return;
  if(opened&&holder.querySelector("[data-code]")&&!active())return;
  draw();

 }
 const api={attach,detach,render,matches:p=>p._hass?.connection===connection&&p._hass?.user?.id===actor};
 attach(panel);
 return api;
}
export function bindRemoteAccess(panel){
 if(panel.demo)return;
 const prior=controllers.get(panel);
 if(prior&&!prior.matches(panel))prior.detach();
 if(!controllers.has(panel)){
  if(live?.matches(panel)){live.attach(panel);controllers.set(panel,live);}
  else if(panel.shadowRoot.querySelector('section[data-remote]'))controllers.set(panel,mount(panel));
 }
 controllers.get(panel)?.render();
}
