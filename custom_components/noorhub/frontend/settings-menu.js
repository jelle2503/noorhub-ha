// The menu is a view over the existing actions. Rebuild allowed destinations from
// the current household and licence on every render, including after a PIN lock.
const iconPaths={
 music:'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3h3M20 16a3 3 0 1 1-3-3h3',
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
moon:'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',back:'m10 5-7 7 7 7M3 12h18',
people:'M15 20v-1a6 5 0 0 0-12 0v1M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM16 4a4 4 0 0 1 0 8m2 3q4 1 4 5',
heart:'M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z',
phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM10 5h4M11 19h2',
monitor:'M4 4h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM12 18v3M8 21h8',
settings:'M4 5h7m4 0h5M4 12h2m4 0h10M4 19h9m4 0h3M15 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM10 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM17 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
search:'M18 10.5A7.5 7.5 0 1 1 3 10.5 7.5 7.5 0 1 1 18 10.5Zm-2 5.5 5 5',
lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
check:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l3 3 5-6',
scan:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M7 7h3v3H7ZM14 7h3v3h-3ZM7 14h3v3H7ZM14 14h1v3h2',
arrow:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4'};

const ink=n=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+iconPaths[n]+'"/></svg>';
const ring='<svg viewBox="-110 -110 220 220" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".66"><circle r="93"/><circle r="97"/><circle r="63"/>'+Array.from({length:16},(_,i)=>'<g transform="rotate('+i*22.5+')"><path d="M0-94Q14-77 12-61L0-33-12-61Q-14-77 0-94ZM0-76 6-61 0-42-6-61Z M0-34 7-22 0-8-7-22Z"/><circle cy="-85" r="1.6" fill="currentColor"/></g>').join('')+'</svg>';

const locales=['nl','en','de','fr','es','tr','id','ar','ur'];
const words={
 inviteIntro:'Kies het profiel en maak een uitnodiging. Scan op het nieuwe apparaat de QR-code of open de link binnen vijf minuten. Bevestig alleen de code die je op dat apparaat ziet.|Choose a profile and create an invitation. On the new device, scan the QR code or open the link within five minutes. Confirm only the code you see on that device.|Wähle ein Profil und erstelle eine Einladung. Scanne auf dem neuen Gerät den QR-Code oder öffne den Link innerhalb von fünf Minuten. Bestätige nur den dort angezeigten Code.|Choisissez le profil et créez une invitation. Sur le nouvel appareil, scannez le code QR ou ouvrez le lien dans les cinq minutes. Confirmez uniquement le code affiché sur cet appareil.|Elige el perfil y crea una invitación. En el dispositivo nuevo, escanea el código QR o abre el enlace antes de cinco minutos. Confirma solo el código que veas en ese dispositivo.|Profili seçip daveti oluştur. Yeni cihazda beş dakika içinde QR kodunu tara veya bağlantıyı aç. Yalnızca o cihazda gördüğün kodu onayla.|Pilih profil dan buat undangan. Di perangkat baru, pindai kode QR atau buka tautan dalam lima menit. Konfirmasi hanya kode yang terlihat di perangkat itu.|اختر الملف الشخصي وأنشئ دعوة. امسح رمز QR أو افتح الرابط على الجهاز الجديد خلال خمس دقائق. لا تؤكّد إلا الرمز الذي تراه على ذلك الجهاز.|پروفائل منتخب کریں اور دعوت بنائیں۔ نئے آلے پر پانچ منٹ کے اندر کیو آر کوڈ اسکین کریں یا لنک کھولیں۔ صرف اسی آلے پر نظر آنے والے کوڈ کی تصدیق کریں۔',
 inviteProfile:'Profiel|Profile|Profil|Profil|Perfil|Profil|Profil|الملف الشخصي|پروفائل',
 inviteMake:'Uitnodiging maken|Create invitation|Einladung erstellen|Créer une invitation|Crear invitación|Davet oluştur|Buat undangan|إنشاء دعوة|دعوت بنائیں',
 inviteURL:'Privélink|Private link|Privater Link|Lien privé|Enlace privado|Özel bağlantı|Tautan pribadi|رابط خاص|نجی لنک',
 inviteCopy:'Link kopiëren|Copy link|Link kopieren|Copier le lien|Copiar enlace|Bağlantıyı kopyala|Salin tautan|نسخ الرابط|لنک کاپی کریں',
 inviteNewCode:'Koppelcode op het nieuwe apparaat|Code on the new device|Code auf dem neuen Gerät|Code sur le nouvel appareil|Código del nuevo dispositivo|Yeni cihazdaki kod|Kode di perangkat baru|الرمز على الجهاز الجديد|نئے آلے کا کوڈ',
 inviteConfirm:'Beheercode ter bevestiging|Administrator PIN to confirm|Zur Bestätigung die Admin-PIN eingeben|Code administrateur pour confirmer|PIN de administrador para confirmar|Onay için yönetici PIN’i|PIN pengelola untuk konfirmasi|رمز المشرف للتأكيد|تصدیق کے لیے منتظم کا پن',
 inviteAway:'Ook buitenshuis toestaan|Allow remote access|Fernzugriff erlauben|Autoriser l’accès à distance|Permitir acceso remoto|Uzaktan erişime izin ver|Izinkan akses jarak jauh|السماح بالوصول عن بُعد|دور سے رسائی کی اجازت دیں',
 inviteCancel:'Annuleren|Cancel|Abbrechen|Annuler|Cancelar|İptal|Batal|إلغاء|منسوخ کریں',
 inviteCopied:'Link gekopieerd|Link copied|Link kopiert|Lien copié|Enlace copiado|Bağlantı kopyalandı|Tautan disalin|تم نسخ الرابط|لنک کاپی ہو گیا',
 inviteCodes:'Controleer beide codes.|Check both codes.|Prüfe beide Codes.|Vérifiez les deux codes.|Comprueba ambos códigos.|İki kodu da kontrol et.|Periksa kedua kode.|تحقق من الرمزين.|دونوں کوڈ دیکھیں۔',
 inviteOnce:'Geldig voor één apparaat.|Valid for one device.|Für ein Gerät gültig.|Valable pour un appareil.|Válido para un dispositivo.|Tek cihaz için geçerli.|Berlaku untuk satu perangkat.|صالح لجهاز واحد.|صرف ایک آلے کے لیے۔',
 inviteExpired:'Uitnodiging verlopen|Invitation expired|Einladung abgelaufen|Invitation expirée|Invitación caducada|Davetin süresi doldu|Undangan kedaluwarsa|انتهت صلاحية الدعوة|دعوت کی مدت ختم ہو گئی',
 invitePaired:'Gekoppeld|Paired|Gekoppelt|Associé|Vinculado|Eşleştirildi|Tertaut|تم الاقتران|منسلک ہو گیا',
 inviteCancelled:'Geannuleerd|Cancelled|Abgebrochen|Annulé|Cancelado|İptal edildi|Dibatalkan|تم الإلغاء|منسوخ ہو گیا',
 inviteError:'Controleer NoorHub Connect, de uitnodiging en de codes.|Check NoorHub Connect, the invitation and codes.|Prüfe NoorHub Connect, die Einladung und die Codes.|Vérifiez NoorHub Connect, l’invitation et les codes.|Comprueba NoorHub Connect, la invitación y los códigos.|NoorHub Connect’i, daveti ve kodları kontrol et.|Periksa NoorHub Connect, undangan, dan kode.|تحقق من NoorHub Connect والدعوة والرمزين.|NoorHub Connect، دعوت اور کوڈز دیکھیں۔',
 deviceShared:'Vast gezinsscherm|Shared family screen|Gemeinsamer Familienbildschirm|Écran familial partagé|Pantalla familiar compartida|Ortak aile ekranı|Layar keluarga bersama|شاشة العائلة المشتركة|گھر کی مشترکہ اسکرین',
 devicePersonal:'Persoonlijk apparaat|Personal device|Persönliches Gerät|Appareil personnel|Dispositivo personal|Kişisel cihaz|Perangkat pribadi|جهاز شخصي|ذاتی آلہ',
 sharedHint:'Iedereen gebruikt een eigen code voor Privé, tv-tijd en Beheer.|Everyone must use their own PIN for Private, TV time and management.|Für Privates, TV-Zeit und Verwaltung braucht jeder seine eigene PIN.|Chacun utilise son code pour le privé, la télé et la gestion.|Cada persona usa su PIN para el área privada, el tiempo de TV y la administración.|Özel alan, TV süresi ve yönetim için herkes kendi PIN kodunu girer.|Semua orang menggunakan PIN sendiri untuk Pribadi, waktu TV, dan pengelolaan.|يستخدم كل شخص رمزه الخاص للخصوصية ووقت التلفاز والإدارة.|نجی حصے، ٹی وی کے وقت اور انتظام کے لیے ہر شخص اپنا کوڈ استعمال کرے۔',
 personalHint:'Privé en eigen tv-tijd zijn direct vertrouwd. Beheer vraagt apart om bevestiging.|Private access and your TV time are trusted immediately. Management needs separate approval.|Privates und eigene TV-Zeit sind sofort freigegeben. Die Verwaltung erfordert eine eigene Bestätigung.|Accès privé et temps de télé autorisés immédiatement. La gestion exige une confirmation distincte.|Acceso privado y tiempo de TV propios sin código. La gestión requiere confirmación aparte.|Özel alan ve kendi TV süreniz doğrudan açılır. Yönetim ayrıca onay ister.|Akses pribadi dan waktu TV sendiri langsung dipercaya. Pengelolaan memerlukan konfirmasi terpisah.|يتاح القسم الخاص ووقت التلفاز الشخصي مباشرة. تتطلب الإدارة تأكيدًا منفصلًا.|نجی حصے اور اپنے ٹی وی کے وقت کی فوری رسائی ہے۔ انتظام کے لیے الگ تصدیق ضروری ہے۔',
 makeShared:'Als gedeeld instellen|Set as shared|Als gemeinsam genutzt festlegen|Définir comme partagé|Marcar como compartido|Ortak cihaz yap|Jadikan perangkat bersama|تعيين كجهاز مشترك|مشترکہ بنائیں',
 makePersonal:'Als persoonlijk instellen|Set as personal|Als persönlich festlegen|Définir comme personnel|Marcar como personal|Kişisel cihaz yap|Jadikan perangkat pribadi|تعيين كجهاز شخصي|ذاتی بنائیں',
 modeReset:'Alle ontgrendelingen op dit apparaat vervallen. Daarna is de code weer nodig. Doorgaan?|This clears all unlocks on this device. The PIN will be required again. Continue?|Alle Freigaben auf diesem Gerät werden gelöscht. Die PIN ist wieder erforderlich. Fortfahren?|Les accès seront réinitialisés sur cet appareil. Le code sera à nouveau requis. Continuer ?|Se borrarán los desbloqueos de este dispositivo. Se volverá a pedir el PIN. ¿Continuar?|Bu cihazdaki tüm kilit açma izinleri silinecek. PIN tekrar gerekecek. Devam edilsin mi?|Semua izin buka kunci pada perangkat ini akan dihapus. PIN akan diminta lagi. Lanjutkan?|ستُلغى كل أذونات الفتح على هذا الجهاز وسيُطلب الرمز من جديد. هل تريد المتابعة؟|اس آلے کی تمام اجازتیں ختم ہو جائیں گی اور کوڈ دوبارہ درکار ہو گا۔ جاری رکھیں؟',
 trustPersonal:'Privé en eigen tv-tijd|Private and my TV time|Privates und eigene TV-Zeit|Vie privée et mon temps de télé|Área privada y mi tiempo de TV|Özel alan ve kendi TV sürem|Pribadi dan waktu TV saya|القسم الخاص ووقت التلفاز الشخصي|نجی حصہ اور میرا ٹی وی وقت',
 trustManage:'Beheer|Management|Verwaltung|Gestion|Administración|Yönetim|Pengelolaan|الإدارة|انتظام',
 deviceKey:'Toestelontgrendeling|Device unlock|Geräteentsperrung|Déverrouillage de l’appareil|Desbloqueo del dispositivo|Cihaz kilidi|Buka kunci perangkat|فتح قفل الجهاز|آلے کا لاک',
 keySetup:'Toestelontgrendeling instellen|Set up device unlock|Geräteentsperrung einrichten|Configurer le déverrouillage|Configurar desbloqueo|Cihaz kilidini ayarla|Atur pembukaan kunci|إعداد فتح قفل الجهاز|آلے کا لاک سیٹ کریں',
 keyOpen:'Ontgrendelen met toestel|Unlock with device|Mit Gerät entsperren|Déverrouiller avec l’appareil|Desbloquear con el dispositivo|Cihazla kilidi aç|Buka dengan perangkat|فتح بواسطة الجهاز|آلے سے کھولیں',
 keyPin:'Pincode gebruiken|Use PIN|PIN verwenden|Utiliser le code|Usar PIN|PIN kullan|Gunakan PIN|استخدام الرمز|پن استعمال کریں',
 keyHint:'Bevestig één keer je NoorHub-code. Daarna gebruik je een passkey met je gezicht, vingerafdruk of toestelcode. Je NoorHub-code blijft werken.|Confirm your NoorHub PIN once. Then use a passkey with your face, fingerprint or device PIN. Your NoorHub PIN still works.|Bestätige einmal deine NoorHub-PIN. Nutze dann einen Passkey mit Gesicht, Fingerabdruck oder Gerätecode. Deine NoorHub-PIN bleibt gültig.|Confirmez votre code NoorHub une fois. Utilisez ensuite une clé d’accès avec votre visage, empreinte ou code de l’appareil. Le code NoorHub reste valide.|Confirma tu PIN de NoorHub una vez. Después usa una llave de acceso con tu rostro, huella o código del dispositivo. Tu PIN seguirá funcionando.|NoorHub PIN’ini bir kez doğrula. Ardından yüz, parmak izi veya cihaz koduyla geçiş anahtarını kullan. NoorHub PIN’in geçerli kalır.|Konfirmasi PIN NoorHub sekali. Setelah itu gunakan kunci sandi dengan wajah, sidik jari, atau kode perangkat. PIN NoorHub tetap berlaku.|أكّد رمز نورهب مرة واحدة. بعد ذلك استخدم مفتاح مرور بالوجه أو البصمة أو رمز الجهاز. يبقى رمز نورهب صالحًا.|ایک بار نورہب پن کی تصدیق کریں۔ پھر چہرے، فنگر پرنٹ یا آلے کے کوڈ سے پاس کی استعمال کریں۔ نورہب پن بھی کام کرے گا۔',
 keyError:'Ontgrendelen is niet gelukt. Gebruik je NoorHub-code of probeer opnieuw.|Could not unlock. Use your NoorHub PIN or try again.|Entsperren fehlgeschlagen. Nutze deine NoorHub-PIN oder versuche es erneut.|Échec du déverrouillage. Utilisez votre code NoorHub ou réessayez.|No se pudo desbloquear. Usa tu PIN de NoorHub o vuelve a intentarlo.|Kilit açılamadı. NoorHub PIN’ini kullan veya tekrar dene.|Gagal membuka kunci. Gunakan PIN NoorHub atau coba lagi.|تعذّر فتح القفل. استخدم رمز نورهب أو حاول مجددًا.|لاک نہیں کھلا۔ اپنا نورہب پن استعمال کریں یا دوبارہ کوشش کریں۔',
 keySaved:'Toestelontgrendeling ingesteld|Device unlock set up|Geräteentsperrung eingerichtet|Déverrouillage configuré|Desbloqueo configurado|Cihaz kilidi ayarlandı|Pembukaan kunci diatur|تم إعداد فتح القفل|آلے کا لاک سیٹ ہو گیا',
 trustLabel:'Persoonlijk apparaat|Personal device|Persönliches Gerät|Appareil personnel|Dispositivo personal|Kişisel cihaz|Perangkat pribadi|جهاز شخصي|ذاتی آلہ',
 trustFamily:'Gezinsbeheer|Family management|Familienverwaltung|Gestion familiale|Gestión familiar|Aile yönetimi|Kelola keluarga|إدارة الأسرة|خاندان کا انتظام',
 trustOn:'Vertrouwd|Trusted|Vertrauenswürdig|Approuvé|De confianza|Güvenilir|Tepercaya|موثوق|قابل اعتماد',
 trustOff:'Code vereist|Code required|Code erforderlich|Code requis|Código obligatorio|Kod gerekli|Perlu kode|الرمز مطلوب|کوڈ ضروری ہے',
 trustWarn:'Iedereen met toegang tot dit ontgrendelde apparaat kan dit onderdeel openen. Gebruik dit alleen op je eigen toestel.|Anyone using this unlocked device can open this section. Only enable this on your personal device.|Jeder mit Zugriff auf das entsperrte Gerät kann diesen Bereich öffnen. Nur auf deinem eigenen Gerät aktivieren.|Toute personne utilisant cet appareil déverrouillé pourra ouvrir cette rubrique. Activez cette option uniquement sur votre appareil personnel.|Cualquiera que use el dispositivo desbloqueado podrá abrir esta sección. Actívalo solo en tu dispositivo personal.|Bu cihazın kilidi açıkken herkes bu bölüme girebilir. Yalnızca kendi cihazında etkinleştir.|Siapa pun dapat membuka bagian ini saat perangkat tidak terkunci. Aktifkan hanya di perangkat pribadi.|يمكن لأي شخص استخدام هذا القسم إذا كان الجهاز مفتوح القفل. فعّل هذا الخيار على جهازك الشخصي فقط.|آلہ کھلا ہو تو کوئی بھی اس حصے کو کھول سکتا ہے۔ صرف اپنے ذاتی آلے پر یہ سہولت فعال کریں۔',
 trustPin:'Persoonlijke pincode|Personal PIN|Persönliche PIN|Code PIN personnel|PIN personal|Kişisel PIN|PIN pribadi|الرمز الشخصي|ذاتی پن',
 trustAdmin:'Beheercode|Administrator PIN|Admin-PIN|Code administrateur|PIN de administrador|Yönetici PIN’i|PIN pengelola|رمز المشرف|منتظم کا پن',
 trustDisable:'Weer om code vragen|Require PIN again|PIN wieder abfragen|Redemander le code|Volver a pedir el PIN|Tekrar PIN iste|Minta PIN lagi|طلب الرمز مجددًا|دوبارہ پن طلب کریں',
 trustEnable:'Dit apparaat vertrouwen|Trust this device|Diesem Gerät vertrauen|Approuver cet appareil|Confiar en este dispositivo|Bu cihaza güven|Percayai perangkat ini|الوثوق بهذا الجهاز|اس آلے پر اعتماد کریں',
 trustError:'Controleer je code en probeer opnieuw.|Check your PIN and try again.|Prüfe deine PIN und versuche es erneut.|Vérifiez le code et réessayez.|Comprueba tu PIN y vuelve a intentarlo.|PIN’i kontrol edip tekrar dene.|Periksa PIN dan coba lagi.|تحقق من الرمز وحاول مجددًا.|اپنا پن دیکھیں اور دوبارہ کوشش کریں۔',

 'Wekmoment':'Wekmoment|Alarm time|Weckzeit|Heure de réveil|Hora de alarma|Alarm saati|Waktu alarm|وقت المنبه|الارم کا وقت',
 'Tijdstip':'Tijdstip|Time|Uhrzeit|Heure|Hora|Saat|Waktu|الوقت|وقت',
 'na start laatste derde':'na start laatste derde|after the last third starts|nach Beginn des letzten Drittels|après le début du dernier tiers|tras comenzar el último tercio|son üçte bir başladıktan sonra|setelah awal sepertiga terakhir|بعد بداية الثلث الأخير|آخری تہائی شروع ہونے کے بعد',
 'Alleen in het laatste derde van de nacht, vóór Fajr.':'Alleen in het laatste derde van de nacht, vóór Fajr.|Only in the last third of the night, before Fajr.|Nur im letzten Nachtdrittel vor Fajr.|Uniquement au dernier tiers de la nuit avant le Fajr.|Solo en el último tercio de la noche antes del Fajr.|Yalnızca gecenin son üçte birinde, sabah namazından önce.|Hanya pada sepertiga malam terakhir sebelum Subuh.|فقط في الثلث الأخير من الليل قبل الفجر.|صرف رات کی آخری تہائی میں، فجر سے پہلے۔',
 'Alleen op gekozen vastendagen vóór Fajr, buiten Ramadan.':'Alleen op gekozen vastendagen vóór Fajr, buiten Ramadan.|Before Fajr on selected fasting days outside Ramadan only.|Nur an gewählten Fastentagen vor Fajr außerhalb des Ramadan.|Avant le Fajr, uniquement les jours de jeûne choisis hors Ramadan.|Antes del Fajr, solo los días de ayuno elegidos fuera de Ramadán.|Sadece Ramazan dışında seçilen oruç günlerinde, imsak öncesi.|Hanya sebelum Subuh pada hari puasa pilihan di luar Ramadan.|قبل الفجر في أيام الصيام المختارة خارج رمضان فقط.|رمضان سے باہر صرف منتخب روزوں میں فجر سے پہلے۔',
 'Alleen tijdens Ramadan, vóór Fajr.':'Alleen tijdens Ramadan, vóór Fajr.|Only during Ramadan, before Fajr.|Nur im Ramadan vor Fajr.|Uniquement pendant le Ramadan avant le Fajr.|Solo en Ramadán antes del Fajr.|Sadece Ramazan ayında, imsak öncesi.|Hanya selama Ramadan sebelum Subuh.|في رمضان فقط قبل الفجر.|صرف رمضان میں فجر سے پہلے۔',
 'Audiobron':'Audiobron|Audio source|Audioquelle|Source audio|Fuente de audio|Ses kaynağı|Sumber audio|مصدر الصوت|آواز کا ذریعہ',
 'Wekgeluiden':'Wekgeluiden|Alarm sounds|Wecktöne|Sonneries|Sonidos de alarma|Alarm sesleri|Bunyi alarm|أصوات المنبه|الارم کی آوازیں',
 'Koranvers':'Koranvers|Quran verse|Koranvers|Verset du Coran|Aleya del Corán|Kur’an ayeti|Ayat Al-Qur’an|آية قرآنية|قرآنی آیت',
 'Audio-URL':'Audio-URL|Audio URL|Audio-URL|URL audio|URL de audio|Ses bağlantısı|URL audio|رابط الصوت|آڈیو کا لنک',
 'Eigen audio-URL':'Eigen audio-URL|Custom audio URL|Eigene Audio-URL|URL audio personnelle|URL de audio personal|Özel ses bağlantısı|URL audio sendiri|رابط صوت خاص|اپنی آڈیو کا لنک',
 'Sla de opname op en kies daarna Opslaan voor de wekker.':'Sla de opname op en kies daarna Opslaan voor de wekker.|Save the recording first, then save the alarm.|Speichere erst die Aufnahme, dann den Wecker.|Enregistrez le son, puis le réveil.|Guarda la grabación y luego la alarma.|Önce ses kaydını, ardından alarmı kaydet.|Simpan rekaman, lalu simpan alarm.|احفظ التسجيل ثم احفظ المنبه.|پہلے ریکارڈنگ محفوظ کریں، پھر الارم۔',
 'Vaste tijd':'Vaste tijd|Fixed time|Feste Uhrzeit|Heure fixe|Hora fija|Sabit saat|Waktu tetap|وقت ثابت|مقررہ وقت',
 awayPair:'Buitenshuis koppelen|Pair away from home|Außer Haus koppeln|Associer hors du domicile|Vincular fuera de casa|Ev dışında eşleştir|Pasangkan di luar rumah|الاقتران خارج المنزل|گھر سے باہر منسلک کریں',
 linkPhone:'Telefoon of tablet koppelen|Pair a phone or tablet|Telefon oder Tablet koppeln|Associer un téléphone ou une tablette|Vincular teléfono o tableta|Telefon veya tablet eşleştir|Pasangkan ponsel atau tablet|إقران هاتف أو جهاز لوحي|فون یا ٹیبلٹ منسلک کریں',
 audioDevices:'Speakers en groepen|Speakers and groups|Lautsprecher und Gruppen|Enceintes et groupes|Altavoces y grupos|Hoparlörler ve gruplar|Speaker dan grup|مكبرات الصوت والمجموعات|اسپیکر اور گروپ',
 family:'Gezin en toegang|Family and access|Familie und Zugriff|Famille et accès|Familia y acceso|Aile ve erişim|Keluarga dan akses|العائلة والوصول|خاندان اور رسائی',
 prayer:'Gebed en adhan|Prayer and adhan|Gebet und Adhan|Prière et adhan|Oración y adhan|Namaz ve ezan|Salat dan azan|الصلاة والأذان|نماز اور اذان',
 devices:'Apparaten en Connect|Devices and Connect|Geräte und Connect|Appareils et Connect|Dispositivos y Connect|Cihazlar ve Connect|Perangkat dan Connect|الأجهزة وConnect|آلات اور Connect',
 screen:'TV en schermen|TV and screens|TV und Bildschirme|TV et écrans|TV y pantallas|TV ve ekranlar|TV dan layar|التلفاز والشاشات|ٹی وی اور اسکرینیں',
 activity:'Gezinsactiviteiten|Family activities|Familienaktivitäten|Activités en famille|Actividades familiares|Aile etkinlikleri|Aktivitas keluarga|أنشطة العائلة|خاندانی سرگرمیاں',
 system:'Systeem en hulp|System and help|System und Hilfe|Système et aide|Sistema y ayuda|Sistem ve yardım|Sistem dan bantuan|النظام والمساعدة|نظام اور مدد',
 find:'Zoek een instelling|Find a setting|Einstellung suchen|Rechercher un réglage|Buscar un ajuste|Ayar ara|Cari pengaturan|ابحث عن إعداد|ترتیب تلاش کریں',
 empty:'Geen resultaten|No results|Keine Treffer|Aucun résultat|Sin resultados|Sonuç yok|Tidak ada hasil|لا توجد نتائج|کوئی نتیجہ نہیں',
 add:'Kaart toevoegen|Add card|Karte hinzufügen|Ajouter une carte|Añadir tarjeta|Kart ekle|Tambah kartu|إضافة بطاقة|کارڈ شامل کریں',
 search:'Zoek een kaart|Find a card|Karte suchen|Chercher une carte|Buscar tarjeta|Kart ara|Cari kartu|ابحث عن بطاقة|کارڈ تلاش کریں',
 pair:'Koppelen|Pair|Koppeln|Associer|Vincular|Eşleştir|Pasangkan|إقران|جوڑیں',
 pin:'Pincodes en startcodes|PINs and setup codes|PINs und Startcodes|Codes PIN et initiaux|PIN y códigos iniciales|PIN ve başlangıç kodları|PIN dan kode awal|رموز الدخول والبدء|پن اور ابتدائی کوڈ',
 admins:'Beheerders|Administrators|Administratoren|Administrateurs|Administradores|Yöneticiler|Pengelola|المشرفون|منتظمین',
 info:'Systeeminformatie|System information|Systeminformationen|Informations système|Información del sistema|Sistem bilgisi|Informasi sistem|معلومات النظام|نظام کی معلومات',
 privacy:'Naam en privacy|Name and privacy|Name und Datenschutz|Nom et confidentialité|Nombre y privacidad|Ad ve gizlilik|Nama dan privasi|الاسم والخصوصية|نام اور رازداری',
 help:'Hulp op afstand|Remote support|Fernhilfe|Assistance à distance|Asistencia remota|Uzaktan yardım|Bantuan jarak jauh|الدعم عن بُعد|دور دراز مدد',
 diagnosis:'Diagnose|Diagnostics|Diagnose|Diagnostic|Diagnóstico|Tanılama|Diagnostik|التشخيص|تشخیص',
 source:'Moskee en gebedstijden|Mosque and prayer times|Moschee und Gebetszeiten|Mosquée et horaires|Mezquita y horarios|Cami ve namaz saatleri|Masjid dan waktu salat|المسجد ومواقيت الصلاة|مسجد اور نماز کے اوقات',
 calendar:'Kalender beschikbaar|Calendar available|Kalender verfügbar|Calendrier disponible|Calendario disponible|Takvim hazır|Kalender tersedia|التقويم متاح|کیلنڈر دستیاب ہے',
 unavailable:'Controleer de kalender|Check calendar|Kalender prüfen|Vérifier le calendrier|Revisar calendario|Takvimi kontrol et|Periksa kalender|تحقق من التقويم|کیلنڈر دیکھیں',
 audio:'Speaker en volume|Speaker and volume|Lautsprecher und Lautstärke|Enceinte et volume|Altavoz y volumen|Hoparlör ve ses düzeyi|Speaker dan volume|مكبر الصوت ومستواه|اسپیکر اور آواز',
 timeDays:'Wektijd en dagen|Time and days|Weckzeit und Tage|Heure et jours|Hora y días|Saat ve günler|Waktu dan hari|الوقت والأيام|وقت اور دن',
 lastThird:'Laatste derde|Last third|Letztes Drittel|Dernier tiers|Último tercio|Son üçte bir|Sepertiga akhir|الثلث الأخير|آخری تہائی',
 suhoor:'Suhoortijd|Suhoor time|Suhoor-Zeit|Heure du suhoor|Hora del suhur|Sahur vakti|Waktu sahur|وقت السحور|سحری کا وقت',
 preFajr:'Wektijd vóór Fajr|Alarm before Fajr|Wecker vor Fajr|Réveil avant Fajr|Alarma antes del Fajr|Sabah namazından önce|Alarm sebelum Subuh|المنبه قبل الفجر|فجر سے پہلے الارم',
 wake:'Wekgeluid|Alarm sound|Weckton|Sonnerie|Sonido de alarma|Alarm sesi|Bunyi alarm|صوت المنبه|الارم کی آواز',
 reading:'Recitatie of ander geluid|Recitation or other sound|Rezitation oder anderer Ton|Récitation ou autre son|Recitación u otro sonido|Tilavet veya başka ses|Tilawah atau suara lain|تلاوة أو صوت آخر|تلاوت یا دوسری آواز',
 connected:'Gekoppelde apparaten|Paired devices|Gekoppelte Geräte|Appareils associés|Dispositivos vinculados|Eşleştirilmiş cihazlar|Perangkat tertaut|الأجهزة المرتبطة|منسلک آلات',
 localApp:'Lokale webapp|Local web app|Lokale Web-App|Application web locale|Aplicación web local|Yerel web uygulaması|Aplikasi web lokal|تطبيق الويب المحلي|مقامی ویب ایپ',
 home:'Startscherm|Home screen|Startbildschirm|Écran d’accueil|Pantalla de inicio|Ana ekran|Layar utama|الشاشة الرئيسية|مرکزی اسکرین',
 alarm:'Wekkers van het gezin|Family alarms|Familienwecker|Réveils familiaux|Alarmas familiares|Aile alarmları|Alarm keluarga|منبهات العائلة|خاندانی الارم',
 dates:'Vastendagen|Fasting dates|Fastentage|Jours de jeûne|Días de ayuno|Oruç günleri|Hari puasa|أيام الصيام|روزے کے دن',
 noDate:'Geen komende wekdatum|No upcoming alarm date|Kein anstehender Wecktermin|Aucun réveil prévu|Sin alarma próxima|Yaklaşan alarm yok|Belum ada tanggal alarm|لا يوجد موعد تنبيه قادم|اگلے الارم کی تاریخ مقرر نہیں',
 selected:'Gekozen|Selected|Ausgewählt|Sélection|Selección|Seçildi|Dipilih|المحدد|منتخب',
 cards:'Kaartweergave|Card layout|Kartenansicht|Affichage de la carte|Diseño de tarjeta|Kart görünümü|Tampilan kartu|عرض البطاقة|کارڈ کی ترتیب',
 reminders:'Herinneringen|Reminders|Erinnerungen|Rappels|Recordatorios|Hatırlatıcılar|Pengingat|التذكيرات|یاد دہانیاں',
 all:'Alle dua’s|All duas|Alle Duas|Toutes les invocations|Todas las súplicas|Tüm dualar|Semua doa|كل الأدعية|تمام دعائیں',
 learn:'Nog te leren|To learn|Noch zu lernen|À apprendre|Por aprender|Öğrenilecek|Belum dipelajari|للتعلم|سیکھنا باقی ہے',
};
const groups=[['family','people'],['prayer','moon'],['devices','phone'],['screen','monitor'],['activity','heart'],['system','settings']];
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’' -]/g,'');
export class SettingsMenu{
 constructor(panel,tr,escape){this.p=panel;this.tr=tr;this.e=escape;this.reset();}
 reset(){this.group='';this.item='';this.query='';this.owner=null;}
 t(key){
  const locale=this.p.locale;
  const labels=Object.hasOwn(words,key)?words[key].split('|'):null;
  return labels?labels[locales.indexOf(locale)]||labels[1]:this.tr(key,locale);
 }
 fold(key,label,hint,body,icon='settings'){
  return '<details class="nh-fold" data-editor="'+this.e(key)+'"><summary>'+ink(icon)+'<span><strong>'+this.e(this.t(label))+'</strong><small data-hint>'+this.e(hint)+'</small></span>'+ink('down')+'</summary><div class="nh-fold-body">'+body+'</div></details>';
 }
 routes(){
  const p=this.p,d=p.data;
  const remote=!p.demo&&(!p._hass?.standalone||p._hass?.noorhubFactory)&&d.household?.active==='self';
  const localPair=!p.demo&&p._hass?.standalone&&!p._hass.noorhubRemote&&d.household?.active==='self'&&d.household.can_pair===true;
  const tasks=[];
  const add=(g,id,title,terms='',show=true)=>{
   if(show)tasks.push({g,id:String(id),title:this.t(title),terms});
  };
  const mod=(g,id,label,terms)=>{if(p.canManageModule(id))add(g,id,label||p.managementTitle(id),terms);};
  add(0,'family','Gezinsprofielen','profielen gezinslid avatar');
  add(0,'pins','pin','pin code');
  add(0,'managers','admins','beheerder rechten');
  mod(1,6,'source','mawaqit islamic prayer times kalender');
  mod(1,1,'Adhan en speakers','iqama fajr adhan speakers afspeellijst');
  mod(1,14,null,'jumua vrijdag kahf reciteur');
  mod(1,2,null,'ramadan suhoor');
  mod(1,15,null,'sunnah vasten');
  add(2,'pair','linkPhone','noorhub connect qr telefoon tablet phone',remote||localPair);
  add(2,'invite','awayPair','laptop werk apparaat uitnodiging connect qr',!p.demo&&d.household?.active==='self'&&
   (p._hass?.standalone?!!d.household.can_invite:!!p._hass?.user?.is_owner));
  add(2,'devices','connected','connect toegang intrekken',remote);
  add(2,'speakers','audioDevices','speaker groep geluid volume sendspin');
  add(2,'local','localApp','connect https netwerk',remote&&!p._hass?.noorhubFactory);
  add(3,'tvs','Televisies','tv');
  mod(3,28,null,'tv schermtijd filmavond');
  mod(3,5,null,'tv blokkeren');
  add(3,'start','home','home');
  add(3,'saver','Schermbeveiliging','wall display screensaver aftelklok',p.canManageSaver);
  add(4,'alarms','alarm','wekker',!!p.goals.alarmSection());
  add(4,'competition','Gezinscompetitie','punten reset',p.entitled(25));
  mod(4,25,null,'uitdagingen');
  mod(4,23,null,'ihh projecten');
  add(5,'updates','Updates','beta versie');
  add(5,'status','info','hardware systeem cpu geheugen');
  add(5,'help','help','support',remote&&!p._hass?.noorhubFactory);
  add(5,'diagnosis','diagnosis','log');
  add(5,'privacy','privacy','naam gegevens');
  add(5,'wizard','Installatiewizard','setup');
  add(5,'subscription','Abonnement','plus family');
  return tasks;
 }

 view(id){
  const p=this.p,ui=p.profilesUI;
  const section=body=>`<section class="card full">${body}</section>`;
  switch(id){
   case 'family':return p.familySettings(false,true);
   case 'pins':return `<section class="card full" data-family-settings><div class="row split"><strong>${this.e(ui.name('self'))}</strong><small>${this.e(this.t('Beheercode'))}</small></div>${Object.keys(ui.family.members).map(key=>{
    const action=ui.startButton(key);
    return action?`<div class="row split" data-family-row="${this.e(key)}"><strong data-i18n-skip>${this.e(ui.name(key))}</strong>${action}</div>`:'';
   }).join('')}</section>`;
   case 'managers':return `<section class="card full" data-family-settings>${ui.managers()||ui.tools()}</section>`;
   case 'competition':return `<section class="card full" data-family-settings>${p.familyCompetition()}${ui.competitionResetButton()}</section>`;
   case 'alarms':return p.goals.alarmSection();
   case 'status':return p.controlCenter();
   case 'tvs':case 'speakers':return p.deviceMenu(id);
   case 'start':return section('<div data-start-screen></div>');
   case 'saver':return section(p.saverControl());
   case 'updates':return p.systemCard(true);
   case 'diagnosis':return p.diagnosticCard();
   case 'privacy':return section(p.field('name','Naam van je NoorHub',p.data.settings.name)+p.usageChoice());
   case 'invite':return section(p.invitationView());
   case 'pair':case 'devices':case 'local':case 'help':
    return `<section class="card full" data-remote data-remote-view="${id}" ${p._hass?.noorhubFactory?'data-setup-pair':''} data-i18n-skip></section>`;
   default:return '';
  }
 }
 detail(task){
  const p=this.p,{household:f,settings:s,version}=p.data;
  const on=value=>this.t(value?'Aan':'Uit');
  switch(task.id){
   case 'family':return String(Object.keys(f.members).length)+' · '+this.t('Gezinsprofielen');
   case 'pins':return this.t('Startcode toewijzen');
   case 'managers':return (f.admins||['self']).map(k=>p.profilesUI.name(k)).join(' · ');
   case '1':return on(s.adhan_enabled)+' · '+p.speakerIds('adhan').length+' '+this.t('Speakers');
   case '6':return s.calendar?.startsWith('ipt:')?'Islamic Prayer Times':s.calendar?'MAWAQIT':this.t('Moskee instellen');
   case '14':return [s.jumua_time||'MAWAQIT',s.kahf_enabled?'Al-Kahf '+s.kahf_time:''].filter(Boolean).join(' · ');
   case '2':case '15':return this.t('Speakers');
   case 'pair':case 'local':case 'devices':return 'NoorHub Connect';
   case 'speakers':return p.availableSpeakers().length+' '+this.t('Speakers');
   case 'saver':{
    const c=p.saverChoice();
    return c&&['clock','wall'].includes(c.mode)?(c.mode==='wall'?'Wall Display':this.t('Aftelklok'))+' · '+c.minutes+' min':this.t('Uit');
   }
   case 'competition':return on(f.competition);
   case '23':return 'IHH Nederland';
   case 'updates':return version?'NoorHub '+version:'';
   case 'status':return this.t(p.data.fresh?'calendar':'unavailable');
   case 'privacy':return s.name||'NoorHub';
   default:return '';
  }
 }
 management(){
  const p=this.p,e=this.e;
  if(!p.profilesUI.admin||p.page!=='settings'||!p.managementOpen)return '';
  const tasks=this.routes(),selection=tasks.find(t=>t.id===this.item);
  const title=i=>this.t(groups[i][0]);
  const back=`<button type="button" class="btn small" data-hub-back>${ink('back')}${e(this.t('Terug'))}</button>`;
  if(selection){
   const content=this.view(selection.id);
   if(content)return `<div data-management class="hub-task"><div class="row">${back}<small>${e(title(selection.g))}</small></div>
    <h2 tabindex="-1" data-hub-heading>${e(selection.title)}</h2>${content}</div>`;
  }
  this.item='';
  const route=task=>/^\d+$/.test(task.id)?`data-action="manage_module" data-value="${task.id}"`:
   task.id==='subscription'?'data-action="page" data-value="subscription"':task.id==='wizard'?'data-action="wizard"':`data-hub-item="${task.id}"`;
  const tile=(attrs,icon,label,sub)=>`<button type="button" class="hub-tile" ${attrs}><span>${ink(icon)}</span><span><strong>${e(label)}</strong><small>${e(sub)}</small></span>${ink('right')}</button>`;
  const quick=(id,icon,label)=>{
   const task=tasks.find(t=>t.id===id);
   return task?`<button type="button" class="btn" ${route(task)}>${ink(icon)}${e(label||task.title)}</button>`:'';
  };
  const sections=groups.map(([key,icon],i)=>{
   const entries=tasks.filter(t=>t.g===i);
   if(!entries.length)return '';
   return tile(`data-hub-group="${key}"`,icon,title(i),entries.slice(0,3).map(t=>t.title).join(' · '));
  }).join('');
  const selected=groups.findIndex(([key])=>key===this.group);
  const links=tasks.filter(t=>selected<0||selected===t.g).map(t=>
   tile(`${route(t)} data-hub-terms="${e(normalize([t.title,title(t.g),t.terms].join(' ')))}"`,groups[t.g][1],t.title,selected<0?title(t.g):this.detail(t))).join('');
  const status=tasks.find(t=>t.id==='status');
  const line=`<button type="button" class="btn hub-status" ${!p.data.fresh&&p.canManageModule(6)?'data-hub-calendar':route(status)}>${ink(p.data.fresh?'check':'moon')}<span>${e(this.t(p.data.fresh?'calendar':'unavailable'))} · ${p.availableSpeakers().length} ${e(this.t('Speakers'))}</span>${ink('right')}</button>`;
  return `<section class="card hub-index" data-management data-i18n-skip>
   <div class="hub-cap">${ring}${selected<0?'':back}<h2 data-hub-heading tabindex="-1">${selected<0?'NoorHub':e(title(selected))}</h2></div>
   ${selected<0?`<label class="hub-find">${ink('search')}<input type="search" autocomplete="off" data-hub-find placeholder="${e(this.t('find'))}" aria-label="${e(this.t('find'))}"></label>
   <div data-hub-home><div class="hub-quick">${quick('pair','scan',this.t('pair'))||quick('invite','scan')}${quick('family','people',this.t('Gezinsprofielen'))}${quick('updates','arrow')}</div>
    ${p.data.fresh?'':line}<div class="hub-list">${sections}</div>${p.data.fresh?line:''}</div>`:''}
   <div class="hub-list" data-management-links ${selected<0?'hidden':''}>${links}</div>
   <p role="status" hidden data-hub-none>${e(this.t('empty'))}</p></section>`;
 }
 bind(screen){
  const p=this.p,root=screen.querySelector('[data-management]');
  if(!root||!p.profilesUI.admin||!p.managementOpen)return;
  const calendar=root.querySelector('[data-hub-calendar]');
  if(calendar)calendar.onclick=()=>{
   if(!calendar.isConnected||!p.canManageModule(6))return;
   this.group='prayer';p.managedModule=6;p.render();
   screen.querySelector('[data-managed-module]')?.focus();
  };
  const input=root.querySelector('[data-hub-find]');
  if(input){
   input.value=this.query;
   input.oninput=()=>{
    this.query=input.value;
    const q=normalize(this.query),links=root.querySelector('[data-management-links]');
    links.hidden=!q;root.querySelector('[data-hub-home]').hidden=!!q;
    let count=0;
    for(const node of links.children){
     node.hidden=!node.dataset.hubTerms.includes(q);
     if(!node.hidden)count++;
    }
    root.querySelector('[data-hub-none]').hidden=!q||!!count;
   };
   input.oninput();
  }
  for(const btn of root.querySelectorAll('[data-hub-group],[data-hub-item],[data-hub-back]'))btn.onclick=()=>{
   if(!btn.isConnected||!p.profilesUI.admin||p.page!=='settings'||!p.managementOpen)return;
   let previous='';
   if(btn.hasAttribute('data-hub-back')){
    if(this.item){previous='[data-hub-item="'+this.item+'"]';this.item='';}
    else{previous='[data-hub-group="'+this.group+'"]';this.group='';}
   }else if(btn.dataset.hubItem)this.item=btn.dataset.hubItem;
   else this.group=btn.dataset.hubGroup;
   p.render();
   const target=previous&&Array.from(screen.querySelectorAll(previous)).find(el=>el.getClientRects().length);
   (target||screen.querySelector('[data-hub-heading]'))?.focus({preventScroll:true});
   (target||screen.querySelector('.settings-menu'))?.scrollIntoView({block:target?'nearest':'start'});
  };
 }

 // Small, inert diagrams mirror the compositions. Full samples still use
 // the real renderer and are only built on demand.
 miniature(key,value){
  if(!['daily_hadith_layout','hadith_layout','radio_layout'].includes(key))return '';
  const shape={
   classic:key==='radio_layout'?'M8 16a8 8 0 1 1 16 0 8 8 0 1 1-16 0M14 13l5 3-5 3ZM32 9h30M32 20h3l3-6 4 11 4-9 4 7 4-5 4 3h7':'M6 6h28v20H6z M39 7h27M39 13h20M39 21h28M39 26h15',
   lake:'M4 23l14-10 12 7 11-12 15 13 12-6M5 26h62M45 29h15M10 5h20M10 9h15',
   gates:'M6 27V14Q6 8 14 4Q22 8 22 14V27ZM28 27V14Q28 8 36 4Q44 8 44 14V27ZM50 27V14Q50 8 58 4Q66 8 66 14V27Z',
   desk:'M36 9Q22 3 8 7V25Q22 21 36 28Q50 21 64 25V7Q50 3 36 9V28M16 13h11M16 17h8M44 13h11M44 17h8',
   atlas:'M5 23 14 13 25 19 39 5 54 15 67 8M14 10v6m-3-3h6M39 2v6m-3-3h6M54 12v6m-3-3h6M36 26h29',
   shelf:'M4 27h64M9 27V9h8v18M20 27V4h10v23M33 27V8h6v19M51 27 42 8l7-3 10 20Z',
   garden:'M6 26Q24 11 38 22T68 17M38 22Q26 10 39 6Q49 15 38 22M14 18Q4 14 11 9Q20 11 14 18M50 6h17M50 10h10',
   windows:'M8 28V15Q8 8 18 4Q28 8 28 15V28ZM35 16h3l3-7 4 14 4-18 4 20 4-13 3 4h6'
  }[value];
  return shape?`<svg aria-hidden="true" viewBox="0 0 72 32"><path d="${shape}"/></svg>`:'';
 }
 static css=`
 .hub-index,.hub-task{max-width:980px;margin-inline:auto;min-width:0}
 .hub-index [hidden],.overview-editor li[hidden]{display:none!important}
 .hub-index svg,.nh-fold summary svg{flex:none}
 .hub-cap,.hub-find,.hub-quick,.hub-tile,.hub-status,.nh-fold>summary,.wake-head{display:flex;align-items:center;gap:12px}
 .hub-cap,.wake-head{overflow:hidden;position:relative;background:var(--nh-card-soft);border-radius:16px;padding:16px;margin-block:0 12px}
 .hub-cap>svg,.wake-head>svg{position:absolute;width:175px;inset-inline-end:-20px;opacity:.13;pointer-events:none}
 .hub-cap .btn[data-hub-back],.hub-task .btn[data-hub-back]{display:flex;align-items:center;gap:6px;min-height:44px;white-space:nowrap;flex-shrink:0}
 :host([dir=rtl]) [data-hub-back] svg{transform:scaleX(-1)}
 .hub-cap h2,.hub-task h2{margin-block:4px;line-height:1.3;overflow-wrap:anywhere}
 .hub-task>section{margin-block:14px}
 .hub-find{position:relative;margin:14px 0}
 .hub-find svg{position:absolute;inset-inline-start:13px;pointer-events:none}
 .hub-find input{width:100%;padding-inline-start:46px;min-height:48px;font-size:16px;color:inherit;background:var(--nh-card-soft);border-radius:14px;border:1px solid var(--nh-card-line)}
 .hub-task>section:not([data-control-center])>h3:first-child,.hub-task>section>[data-start-screen]>h3:first-child{display:none}
 .hub-task>section[data-device-menu] .checklist>div>.nh-fold{margin:0 0 6px;border:0;padding:0 5px}
 .hub-task>section[data-device-menu] .nh-fold>summary{min-height:44px;font-size:.88em}
 .hub-task>section[data-device-menu] .nh-fold>summary>svg:first-child{display:none}
 .hub-quick{gap:7px;align-items:stretch;margin-block-end:14px}
 .hub-quick .btn{flex:1;min-width:0;padding:10px 4px;display:grid;justify-items:center;gap:5px;font-size:.88em;overflow-wrap:anywhere;white-space:normal}
 .hub-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:10px}
 .hub-tile{min-width:0;width:100%;padding:14px 12px;font:inherit;color:inherit;text-align:start;cursor:pointer;background:var(--nh-card-soft);border:1px solid var(--nh-card-line);border-radius:15px}
 .hub-tile:hover,.hub-tile:focus-visible{border-color:var(--nh-accent)}
 .hub-tile>span:first-child{padding:9px;display:grid;background:var(--nh-action);color:var(--nh-on-action);border-radius:13px}
 .hub-tile>span:nth-child(2),.nh-fold summary span,.hub-status span{flex:1;min-width:0;overflow-wrap:anywhere}
 .hub-tile small,.nh-fold small[data-hint]{display:block;font-weight:400;margin-block-start:4px;opacity:.85}
 .hub-tile small:empty,.nh-fold small:empty{display:none}
 .hub-index .hub-status{width:100%;margin-block:12px;white-space:normal;text-align:start}
 :host([dir=rtl]) :is(.hub-tile,.hub-status)>svg{transform:scaleX(-1)}
 .nh-fold{min-width:0;margin-block:10px;padding:0 14px;border:1px solid var(--nh-card-line);border-radius:15px}
 .nh-fold>summary{cursor:pointer;min-height:54px;padding-block:10px;list-style:none}
 .nh-fold>summary::-webkit-details-marker{display:none}
 .nh-fold[open]>summary>svg:last-child{transform:rotate(180deg)}
 .nh-fold-body{padding-block:6px 14px;min-width:0;display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
 .nh-fold-body>:is(label,fieldset,.field,.note){margin:0}
 .nh-fold-body label:has(input[type=checkbox]),.wake-head label{min-height:44px;display:flex;align-items:center;gap:7px}
 .wake-head{justify-content:space-between;flex-wrap:wrap;margin:0}
 .wake-head>div:first-child{flex-basis:135px}
 .module-card .wake-head input[type=checkbox]{appearance:none;width:43px;height:25px;padding:3px;border:1px solid currentColor;border-radius:20px;cursor:pointer;background:var(--nh-card-soft);margin:0}
 .wake-head input[type=checkbox]::before{content:'';display:block;width:17px;height:17px;border-radius:50%;background:currentColor}
 .wake-head input:checked::before{margin-inline-start:auto}
 .module-card .wake-head input:checked{background:var(--nh-action);color:var(--nh-on-action)}
 .module-card .wake-head input:disabled{opacity:.55;cursor:not-allowed}
 .module-card .wake-head label{font-size:.77em;font-weight:600;flex-direction:column;justify-content:center;gap:4px}
 .module-card .tj.wake-cover .tj-room{min-height:128px;padding:16px 18px;display:grid;grid-template-columns:1fr;gap:8px;align-items:center}
 .wake-cover .wake-head strong{font:400 2.45em/1.1 var(--nh-serif,Georgia,serif)}
 .wake-cover .wake-head label{align-items:flex-start}
 .wake-cover .wake-head .tj-art{width:53%;height:auto;max-height:100%;bottom:auto;inset-block-end:0;align-self:end}
 :host([data-nh-art=light]) .wake-cover .wake-head{color:var(--nh-art-ink)}
 .module-card [data-verse-alarm] [role=alert]:empty{display:none}
 .module-card [data-verse-alarm] .nh-fold .note{margin:0}
 .module-card .wake-window>div{display:grid;align-content:space-between}
 .module-card .wake-window>div:nth-child(3){font-weight:700;border-radius:10px;background:var(--nh-card-soft)}
 .module-card .wake-window>div{padding-block:6px}
 .module-card [data-verse-alarm]{gap:10px}
 .wake-head>div{flex:1 1 160px;min-width:0}
 .wake-head strong{font-size:1.55em;line-height:1.2;overflow-wrap:anywhere;display:block;font-variant-numeric:tabular-nums}
 .wake-head small{display:block;margin-block-start:6px}
 .wake-head label{position:relative;cursor:pointer}

 .module-card [data-verse-alarm] .nh-fold{margin:0}
 .module-card [data-verse-alarm] .wake-shortcuts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-block:8px}
 .module-card [data-verse-alarm] .wake-shortcuts[hidden]{display:none}
 .module-card [data-verse-alarm] .wake-shortcuts button{padding-inline:1px;min-height:44px}
 .module-card .wake-window{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:0;gap:8px;text-align:center}
 .wake-window dd{margin:0;font-size:1.2em;font-variant-numeric:tabular-nums}
 .wake-window dt{font-size:.85em}
 .wake-window>div:nth-child(3){grid-column:2;grid-row:1;color:var(--nh-card-accent-ink)}
 .module-card .nh-fold .display-options h4{display:none}
 .module-card .display-choices:has(svg[viewBox="0 0 72 32"]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
 .module-card .display-choices .btn:has(svg[viewBox="0 0 72 32"]){flex-wrap:wrap;gap:4px;padding:9px}
 .module-card .display-choices svg[viewBox="0 0 72 32"]{width:100%;height:43px;order:-1}
 .module-card .display-choices .btn:has(svg[viewBox="0 0 72 32"]) svg[viewBox="0 0 24 24"]{display:none}
 .overview-editor [data-add-cards]>summary{cursor:pointer;min-height:44px;font-weight:650;padding-block:12px}
 .overview-editor [data-card-search]{width:100%;min-height:44px}
 `;
}
