/* NoorHub - shared panel and offline demo. No external framework. */
import './arabic-reading.js';
import {Sierah} from './sierah.js';
import './time-wheels.js';
import {RecitationPlayer,RecitationLibrary} from './recitation-controls.js';
import {DuaPlayer} from './dua-player.js';
import './family-quiz.js';
import {wallCatalog} from './wall-board.js';
import {readCatalog} from './read-catalog.js';
import {HifzAcademy} from './hifz-academy.js';
import {StudioWindow} from './studio-window.js';
import {HifzMadrassa} from './hifz-madrassa.js';
import {Mailbox} from './feedback.js';
import {RadioPlayer} from './radio-player.js';
import {Listening} from './listening.js';
import {TvCast,tvState} from './tv-cast.js';
import {LivePlayer} from './live-player.js';
import {ProfileUI} from './profiles.js';
import {screenCard,bindScreen,tickScreen} from './screen-time.js';
import {bindStartScreen} from './start-screen.js';
import {PrayerClock} from './prayer-clock.js';
import {PrayerSky} from './prayer-sky.js';
import {ModuleBanners} from './module-banners.js';
import {Tahajjud} from './tahajjud.js';
import {FastingPlanner} from './fasting.js';
import {LearningGoals} from './goals.js';
import {OliveRoute} from './olive-route.js';
import {AyahManuscript} from './ayah-manuscript.js';
import {RamadanNight} from './ramadan-night.js';
import {tafsirOptions,tafsirSource,fetchTafsir} from './tafsir.js';
import {QuranJourney} from './journey.js';
import {KidsCourse} from './kids-course.js';
const alarmSounds = await readCatalog('./alarms/catalog.json');
import {donationCode} from './sadaqah.js';
import { tickDates, hijriLabel, calendarContext, calendarMarkup, changeCalendar, changeCalendarField, dayEntries, fastBlocked, canSuggestFast, submitCalendarAnchor, ramadanMonth, ramadanWindow, shift } from './hijri-calendar.js';
(() => {
/* BEGIN NOORHUB LOCALE DATA */
const TEXTS={"Startcode":{"en":"Start code","ar":"رمز البدء","fr":"Code initial","de":"Startcode","tr":"Başlangıç kodu","es":"Código inicial","id":"Kode awal","ur":"ابتدائی کوڈ"},"Herhaal startcode":{"en":"Repeat start code","ar":"أعد إدخال رمز البدء","fr":"Répéter le code initial","de":"Startcode wiederholen","tr":"Başlangıç kodunu tekrarla","es":"Repite el código inicial","id":"Ulangi kode awal","ur":"ابتدائی کوڈ دوبارہ درج کریں"},"Startcode toewijzen":{"en":"Assign start code","ar":"تعيين رمز البدء","fr":"Attribuer un code initial","de":"Startcode vergeben","tr":"Başlangıç kodu ata","es":"Asignar código inicial","id":"Tetapkan kode awal","ur":"ابتدائی کوڈ مقرر کریں"},"Startcode vervangen":{"en":"Replace start code","ar":"استبدال رمز البدء","fr":"Remplacer le code initial","de":"Startcode ersetzen","tr":"Başlangıç kodunu değiştir","es":"Cambiar código inicial","id":"Ganti kode awal","ur":"ابتدائی کوڈ تبدیل کریں"},"Startcode opgeslagen":{"en":"Start code saved","ar":"تم حفظ رمز البدء","fr":"Code initial enregistré","de":"Startcode gespeichert","tr":"Başlangıç kodu kaydedildi","es":"Código inicial guardado","id":"Kode awal disimpan","ur":"ابتدائی کوڈ محفوظ ہو گیا"},"Onjuiste startcode":{"en":"Incorrect start code","ar":"رمز البدء غير صحيح","fr":"Code initial incorrect","de":"Falscher Startcode","tr":"Başlangıç kodu yanlış","es":"Código inicial incorrecto","id":"Kode awal salah","ur":"ابتدائی کوڈ غلط ہے"},"Vraag de beheerder om een startcode":{"en":"Ask the administrator for a start code","ar":"اطلب رمز البدء من المسؤول","fr":"Demandez un code initial à l’administrateur","de":"Bitte die Verwaltung um einen Startcode","tr":"Yöneticiden bir başlangıç kodu iste","es":"Pide un código inicial al administrador","id":"Minta kode awal kepada pengelola","ur":"منتظم سے ابتدائی کوڈ مانگیں"},"Geef de startcode alleen aan dit gezinslid. Na het kiezen van een eigen pincode vervalt de startcode.":{"en":"Give the start code only to this family member. It expires once they choose their own PIN.","ar":"أعطِ رمز البدء لهذا الفرد من العائلة فقط. تنتهي صلاحية الرمز عند اختيار رمز سري شخصي.","fr":"Donnez ce code uniquement à ce membre de la famille. Il expire dès que la personne choisit son code PIN personnel.","de":"Gib den Startcode nur diesem Familienmitglied. Er verfällt, sobald die persönliche PIN festgelegt ist.","tr":"Başlangıç kodunu yalnızca bu aile üyesine ver. Kendi PIN’ini seçtiğinde başlangıç kodu geçersiz olur.","es":"Entrega el código inicial solo a este familiar. Caducará cuando elija su PIN personal.","id":"Berikan kode awal hanya kepada anggota keluarga ini. Kode tidak berlaku lagi setelah PIN pribadi dibuat.","ur":"ابتدائی کوڈ صرف اسی فرد کو دیں۔ ذاتی پن مقرر ہوتے ہی یہ کوڈ غیر مؤثر ہو جائے گا۔"},"Je bent de eerste beheerder van NoorHub. Stel een beheercode in om verder te gaan.":{"en":"You are the first NoorHub administrator. Set an administrator PIN to continue.","ar":"أنت أول مسؤول في NoorHub. عيّن رمز المسؤول للمتابعة.","fr":"Vous êtes le premier administrateur de NoorHub. Créez un code administrateur pour continuer.","de":"Du verwaltest NoorHub als erste Person. Lege eine Admin-PIN fest, um fortzufahren.","tr":"NoorHub’ın ilk yöneticisi sensin. Devam etmek için bir yönetici PIN’i belirle.","es":"Eres la primera persona en administrar NoorHub. Crea un PIN de administrador para continuar.","id":"Anda pengelola pertama NoorHub. Tetapkan PIN pengelola untuk melanjutkan.","ur":"آپ NoorHub کے پہلے منتظم ہیں۔ آگے بڑھنے کے لیے منتظم کا پن مقرر کریں۔"},"Vul je startcode in en kies je eigen pincode voor Privé en je tv-tijd.":{"en":"Enter your start code and choose your own PIN for Private and TV time.","ar":"أدخل رمز البدء واختر رمزًا سريًا شخصيًا للقسم الخاص ووقت مشاهدة التلفاز.","fr":"Saisissez votre code initial et choisissez votre code PIN pour l’espace privé et le temps de télévision.","de":"Gib deinen Startcode ein und wähle deine eigene PIN für den privaten Bereich und deine Fernsehzeit.","tr":"Başlangıç kodunu gir ve özel alanın ile TV süren için kendi PIN’ini seç.","es":"Introduce el código inicial y elige tu PIN personal para el área privada y tu tiempo de televisión.","id":"Masukkan kode awal dan pilih PIN pribadi untuk ruang pribadi dan waktu menonton TV.","ur":"ابتدائی کوڈ درج کریں اور نجی ترتیبات اور ٹی وی کے وقت کے لیے اپنا پن منتخب کریں۔"},"Kies een andere pincode dan je startcode en de beheercode. Deze pincode vervangt je oude tv-code.":{"en":"Choose a PIN different from your start code and the administrator PIN. It replaces your old TV code.","ar":"اختر رمزًا يختلف عن رمز البدء ورمز المسؤول. سيحل محل رمز التلفاز القديم.","fr":"Choisissez un code PIN différent du code initial et du code administrateur. Il remplace votre ancien code TV.","de":"Wähle eine andere PIN als den Startcode und die Admin-PIN. Sie ersetzt deinen bisherigen TV-Code.","tr":"Başlangıç kodundan ve yönetici PIN’inden farklı bir PIN seç. Bu PIN eski TV kodunun yerini alır.","es":"Elige un PIN distinto del código inicial y del PIN de administrador. Sustituirá a tu antiguo código de televisión.","id":"Pilih PIN yang berbeda dari kode awal dan PIN pengelola. PIN ini menggantikan kode TV lama.","ur":"ابتدائی کوڈ اور منتظم کے پن سے مختلف پن منتخب کریں۔ یہ ٹی وی کے پرانے کوڈ کی جگہ لے گا۔"},"Opslaan stopt een lopende kijksessie. Elk gezinslid stelt de eigen pincode in bij Instellingen.":{"en":"Saving ends any current viewing session. Each family member chooses their own PIN in Settings.","ar":"يُنهي الحفظ جلسة المشاهدة الحالية. يختار كل فرد من العائلة رمز دخوله في الإعدادات.","fr":"Enregistrer met fin à la séance en cours. Chaque membre de la famille choisit son code PIN dans les paramètres.","de":"Beim Speichern endet die laufende Fernsehsitzung. Jedes Familienmitglied legt seine PIN in den Einstellungen fest.","tr":"Kaydettiğinde izleme oturumu sona erer. Her aile üyesi Ayarlar bölümünde kendi PIN’ini belirler.","es":"Al guardar, finaliza la sesión actual. Cada familiar elige su PIN en Ajustes.","id":"Menyimpan akan mengakhiri sesi menonton. Setiap anggota keluarga memilih PIN sendiri di Pengaturan.","ur":"محفوظ کرنے سے موجودہ سیشن ختم ہو جاتا ہے۔ خاندان کا ہر فرد ترتیبات میں اپنا پن منتخب کرتا ہے۔"},"Later":{"en":"Later","ar":"لاحقًا","fr":"Plus tard","de":"Später","tr":"Daha sonra","es":"Más tarde","id":"Nanti","ur":"بعد میں"},"Huidige pincode":{"en":"Current PIN","ar":"رمز الدخول الحالي","fr":"Code PIN actuel","de":"Aktuelle PIN","tr":"Mevcut PIN","es":"PIN actual","id":"PIN saat ini","ur":"موجودہ پن"},"Persoonlijke pincode ingesteld":{"en":"Personal PIN set","ar":"تم تعيين رمز دخول شخصي","fr":"Code PIN personnel défini","de":"Persönliche PIN eingerichtet","tr":"Kişisel PIN ayarlandı","es":"PIN personal configurado","id":"PIN pribadi sudah diatur","ur":"ذاتی پن مقرر ہے"},"Persoonlijke pincode opgeslagen":{"en":"Personal PIN saved","ar":"تم حفظ رمز الدخول الشخصي","fr":"Code PIN personnel enregistré","de":"Persönliche PIN gespeichert","tr":"Kişisel PIN kaydedildi","es":"PIN personal guardado","id":"PIN pribadi disimpan","ur":"ذاتی پن محفوظ ہو گیا"},"Bestaande tv-code actief":{"en":"Existing TV code active","ar":"رمز التلفاز السابق فعال","fr":"Code TV existant actif","de":"Bisheriger TV-Code aktiv","tr":"Mevcut TV kodu etkin","es":"Código de TV actual activo","id":"Kode TV lama masih aktif","ur":"موجودہ ٹی وی کوڈ فعال ہے"},"Nog geen persoonlijke pincode":{"en":"No personal PIN yet","ar":"لم يتم تعيين رمز دخول شخصي بعد","fr":"Pas encore de code PIN personnel","de":"Noch keine persönliche PIN","tr":"Henüz kişisel PIN yok","es":"Aún sin PIN personal","id":"Belum ada PIN pribadi","ur":"ابھی ذاتی پن مقرر نہیں ہوا"},"Kies een andere persoonlijke pincode":{"en":"Choose a different personal PIN","ar":"اختر رمز دخول شخصيًا آخر","fr":"Choisissez un autre code PIN personnel","de":"Wähle eine andere persönliche PIN","tr":"Farklı bir kişisel PIN seç","es":"Elige otro PIN personal","id":"Pilih PIN pribadi yang lain","ur":"کوئی دوسرا ذاتی پن منتخب کریں"},"Wijzig je persoonlijke pincode bij Instellingen":{"en":"Change your personal PIN in Settings","ar":"غيّر رمز الدخول الشخصي في الإعدادات","fr":"Modifiez votre code PIN personnel dans les paramètres","de":"Ändere deine persönliche PIN in den Einstellungen","tr":"Ayarlar bölümünden kişisel PIN’ini değiştir","es":"Cambia tu PIN personal en Ajustes","id":"Ubah PIN pribadi di Pengaturan","ur":"ترتیبات میں اپنا ذاتی پن تبدیل کریں"},"Stel eerst een beheercode in":{"en":"Set an administrator PIN first","ar":"عيّن رمز المسؤول أولًا","fr":"Définissez d’abord un code administrateur","de":"Lege zuerst eine Administrator-PIN fest","tr":"Önce yönetici PIN’i belirle","es":"Configura primero un PIN de administrador","id":"Atur PIN admin terlebih dahulu","ur":"پہلے منتظم کا پن مقرر کریں"},"Persoonlijke pincode":{"en":"Personal PIN","ar":"رمز الدخول الشخصي","fr":"Code PIN personnel","de":"Persönliche PIN","tr":"Kişisel PIN","es":"PIN personal","id":"PIN pribadi","ur":"ذاتی پن"},"Persoonlijke pincode instellen":{"en":"Set your personal PIN","ar":"تعيين رمز الدخول الشخصي","fr":"Définir votre code PIN personnel","de":"Persönliche PIN festlegen","tr":"Kişisel PIN belirle","es":"Configurar tu PIN personal","id":"Atur PIN pribadi","ur":"ذاتی پن مقرر کریں"},"Persoonlijke pincode wijzigen":{"en":"Change your personal PIN","ar":"تغيير رمز الدخول الشخصي","fr":"Modifier votre code PIN personnel","de":"Persönliche PIN ändern","tr":"Kişisel PIN’i değiştir","es":"Cambiar tu PIN personal","id":"Ubah PIN pribadi","ur":"ذاتی پن تبدیل کریں"},"Herhaal je pincode":{"en":"Repeat your PIN","ar":"أعد إدخال رمز الدخول","fr":"Confirmez votre code PIN","de":"PIN wiederholen","tr":"PIN’i tekrarla","es":"Repite tu PIN","id":"Ulangi PIN","ur":"پن دوبارہ درج کریں"},"Onjuiste persoonlijke pincode":{"en":"Incorrect personal PIN","ar":"رمز الدخول الشخصي غير صحيح","fr":"Code PIN personnel incorrect","de":"Falsche persönliche PIN","tr":"Kişisel PIN yanlış","es":"PIN personal incorrecto","id":"PIN pribadi salah","ur":"ذاتی پن غلط ہے"},"Open Privé opnieuw met je persoonlijke pincode":{"en":"Reopen Private with your personal PIN","ar":"افتح القسم الخاص مجددًا برمز الدخول الشخصي","fr":"Rouvrez la section privée avec votre code PIN personnel","de":"Privat erneut mit deiner persönlichen PIN öffnen","tr":"Özel bölümünü kişisel PIN’inle tekrar aç","es":"Vuelve a abrir la sección privada con tu PIN personal","id":"Buka kembali bagian pribadi dengan PIN pribadi","ur":"اپنے ذاتی پن سے نجی حصہ دوبارہ کھولیں"},"Wacht even voor je opnieuw probeert":{"en":"Wait a moment before trying again","ar":"انتظر قليلًا قبل المحاولة مرة أخرى","fr":"Patientez avant de réessayer","de":"Warte kurz, bevor du es erneut versuchst","tr":"Tekrar denemeden önce biraz bekleyin","es":"Espera un momento antes de volver a intentarlo","id":"Tunggu sebentar sebelum mencoba lagi","ur":"دوبارہ کوشش سے پہلے تھوڑا انتظار کریں"},"Onjuiste beheercode":{"en":"Incorrect administrator PIN","ar":"رمز المسؤول غير صحيح","fr":"Code administrateur incorrect","de":"Falsche Administrator-PIN","tr":"Yönetici PIN’i yanlış","es":"PIN de administrador incorrecto","id":"PIN admin salah","ur":"منتظم کا پن غلط ہے"},"Bevestigen":{"en":"Confirm","ar":"تأكيد","fr":"Confirmer","de":"Bestätigen","tr":"Onayla","es":"Confirmar","id":"Konfirmasi","ur":"تصدیق کریں"},"Openen":{"en":"Open","ar":"فتح","fr":"Ouvrir","de":"Öffnen","tr":"Aç","es":"Abrir","id":"Buka","ur":"کھولیں"},"Op vakantie":{"en":"On vacation","ar":"في إجازة","fr":"En vacances","de":"Im Urlaub","tr":"Tatildeyim","es":"De vacaciones","id":"Sedang liburan","ur":"چھٹیوں پر"},"Op Umrah":{"en":"Performing Umrah","ar":"في العمرة","fr":"En Omra","de":"Auf Umra","tr":"Umredeyim","es":"De Umrah","id":"Sedang umrah","ur":"عمرے پر"},"Op Hadj":{"en":"Performing Hajj","ar":"في الحج","fr":"En pèlerinage du Hajj","de":"Auf Hadsch","tr":"Hacdayım","es":"De Hajj","id":"Sedang berhaji","ur":"حج پر"},"Radio luisteren":{"en":"Listening to the radio","ar":"أستمع إلى الإذاعة","fr":"À l’écoute de la radio","de":"Radio hören","tr":"Radyo dinliyorum","es":"Escuchando la radio","id":"Mendengarkan radio","ur":"ریڈیو سننے میں مصروف"},"Delen stoppen":{"en":"Stop sharing","ar":"إيقاف المشاركة","fr":"Arrêter le partage","de":"Nicht mehr teilen","tr":"Paylaşmayı durdur","es":"Dejar de compartir","id":"Berhenti berbagi","ur":"شیئر کرنا بند کریں"},"Druppel delen met gezin":{"en":"Share the drop with family","ar":"مشاركة رمز القطرة مع الأسرة","fr":"Partager la goutte avec ma famille","de":"Tropfen mit der Familie teilen","tr":"Damla simgesini ailemle paylaş","es":"Compartir la gota con mi familia","id":"Bagikan ikon tetes dengan keluarga","ur":"گھر والوں کو قطرے کا نشان دکھائیں"},"De druppel is alleen hier zichtbaar. Bij elke nieuwe vrijstelling staat delen uit.":{"en":"The drop is only visible here. Sharing is off at the start of each exemption.","ar":"تظهر القطرة هنا فقط. المشاركة متوقفة عند بدء كل إعفاء جديد.","fr":"La goutte est visible ici uniquement. Le partage est désactivé au début de chaque dispense.","de":"Der Tropfen ist nur hier sichtbar. Bei jeder neuen Befreiung ist das Teilen ausgeschaltet.","tr":"Damla yalnızca burada görünür. Her yeni muafiyette paylaşım kapalıdır.","es":"La gota solo es visible aquí. Cada nueva exención empieza sin compartirla.","id":"Ikon tetes hanya terlihat di sini. Berbagi dinonaktifkan setiap kali pengecualian dimulai.","ur":"قطرہ صرف یہاں نظر آتا ہے۔ ہر نئی رخصت کے آغاز پر شیئرنگ بند ہوتی ہے۔"},"Je gezin ziet de druppel tot je stopt met delen of de vrijstelling eindigt.":{"en":"Your family sees the drop until you stop sharing or the exemption ends.","ar":"ترى أسرتك القطرة حتى توقفي المشاركة أو ينتهي الإعفاء.","fr":"Ta famille voit la goutte jusqu’à la fin du partage ou de la dispense.","de":"Deine Familie sieht den Tropfen, bis du das Teilen beendest oder die Befreiung endet.","tr":"Sen paylaşmayı durdurana veya muafiyet sona erene kadar ailen damlayı görür.","es":"Tu familia verá la gota hasta que dejes de compartirla o termine la exención.","id":"Keluargamu melihat ikon tetes hingga kamu berhenti berbagi atau pengecualian berakhir.","ur":"گھر والوں کو قطرہ تب تک نظر آتا ہے جب تک آپ شیئرنگ بند نہ کریں یا رخصت ختم نہ ہو جائے۔"},"Tik op de foto voor de status en op de naam om van profiel te wisselen.":{"en":"Tap the picture for the status or the name to switch profiles.","ar":"اضغط على الصورة لعرض الحالة أو على الاسم لتبديل الملف الشخصي.","fr":"Touche l’image pour voir le statut ou le nom pour changer de profil.","de":"Tippe für den Status auf das Bild und zum Profilwechsel auf den Namen.","tr":"Durumu görmek için resme, profil değiştirmek için ada dokun.","es":"Toca la imagen para ver el estado o el nombre para cambiar de perfil.","id":"Ketuk gambar untuk melihat status atau nama untuk berganti profil.","ur":"کیفیت دیکھنے کے لیے تصویر پر اور پروفائل بدلنے کے لیے نام پر دبائیں۔"},"Automatisch deelt je activiteit met je gezin. Een handmatige keuze gaat voor tot middernacht.":{"en":"Automatic shares your activity with your family. A manual status takes priority until midnight.","ar":"يشارك الوضع التلقائي نشاطك مع أسرتك. للحالة اليدوية الأولوية حتى منتصف الليل.","fr":"Le mode automatique partage ton activité avec ta famille. Un statut manuel est prioritaire jusqu’à minuit.","de":"Im Automatikmodus sieht deine Familie deine Aktivität. Ein manueller Status hat bis Mitternacht Vorrang.","tr":"Otomatik mod etkinliğini ailenle paylaşır. Elle seçtiğin durum gece yarısına kadar önceliklidir.","es":"El modo automático comparte tu actividad con tu familia. Un estado manual tiene prioridad hasta medianoche.","id":"Mode otomatis membagikan aktivitasmu dengan keluarga. Status manual diutamakan hingga tengah malam.","ur":"خودکار حالت میں گھر والے آپ کی سرگرمی دیکھتے ہیں۔ آپ کی منتخب کردہ کیفیت کو آدھی رات تک ترجیح ملتی ہے۔"},"Koran lezen, dhikr, adhkar, Hifz en radio. Kies Geen status om automatisch delen uit te zetten.":{"en":"Quran reading, dhikr, adhkar, Hifz and radio. Select No status to stop automatic sharing.","ar":"قراءة القرآن والذكر والأذكار والحفظ والإذاعة. اختر «بلا حالة» لإيقاف المشاركة التلقائية.","fr":"Lecture du Coran, dhikr, adhkar, Hifz et radio. Choisis « Aucun statut » pour désactiver le partage automatique.","de":"Koranlesen, Dhikr, Adhkar, Hifz und Radio. Mit „Kein Status“ schaltest du das automatische Teilen aus.","tr":"Kur’an okuma, zikir, ezkâr, hafızlık ve radyo. Otomatik paylaşımı kapatmak için Durum yok’u seç.","es":"Lectura del Corán, dhikr, adhkar, Hifz y radio. Elige «Sin estado» para desactivar el uso compartido automático.","id":"Membaca Al-Qur’an, zikir, adzkar, hafalan, dan radio. Pilih Tanpa status untuk menghentikan berbagi otomatis.","ur":"تلاوت، ذکر، اذکار، حفظ اور ریڈیو۔ خودکار شیئرنگ روکنے کے لیے «کوئی کیفیت نہیں» منتخب کریں۔"},"Gevoel":{"en":"Mood","ar":"شعوري","fr":"Humeur","de":"Stimmung","tr":"Ruh hâlim","es":"Ánimo","id":"Perasaan","ur":"کیفیت"},"Mijn dag":{"en":"My day","ar":"يومي","fr":"Ma journée","de":"Mein Tag","tr":"Günüm","es":"Mi día","id":"Hari saya","ur":"میرا دن"},"Aan het bidden":{"en":"Praying","ar":"أصلي الآن","fr":"En prière","de":"Beim Gebet","tr":"Namaz kılıyorum","es":"Rezando","id":"Sedang salat","ur":"نماز میں ہوں"},"Koran lezen":{"en":"Reading the Quran","ar":"أقرأ القرآن","fr":"Lecture du Coran","de":"Koran lesen","tr":"Kur’an okuyorum","es":"Leyendo el Corán","id":"Membaca Al-Qur’an","ur":"تلاوتِ قرآن"},"Koran memoriseren":{"en":"Memorizing the Quran","ar":"أحفظ القرآن","fr":"Mémorisation du Coran","de":"Koran auswendig lernen","tr":"Kur’an ezberliyorum","es":"Memorizando el Corán","id":"Menghafal Al-Qur’an","ur":"حفظِ قرآن"},"Bezig met dhikr":{"en":"Doing dhikr","ar":"أذكر الله","fr":"En plein dhikr","de":"Beim Dhikr","tr":"Zikir yapıyorum","es":"Haciendo dhikr","id":"Sedang berzikir","ur":"ذکر میں مصروف"},"Bezig met dua":{"en":"Making dua","ar":"أدعو الله","fr":"Je fais des invocations","de":"Beim Bittgebet","tr":"Dua ediyorum","es":"Haciendo du‘a","id":"Sedang berdoa","ur":"دعا میں مصروف"},"Doe je dua voor mij?":{"en":"Will you make dua for me?","ar":"هل تدعو لي؟","fr":"Une invocation pour moi ?","de":"Machst du Dua für mich?","tr":"Benim için dua eder misin?","es":"¿Haces du‘a por mí?","id":"Maukah kamu mendoakanku?","ur":"میرے لیے دعا کریں گے؟"},"Ik vast vandaag":{"en":"I’m fasting today","ar":"اليوم أصوم","fr":"Je jeûne aujourd’hui","de":"Ich faste heute","tr":"Bugün oruçluyum","es":"Hoy estoy ayunando","id":"Hari ini saya berpuasa","ur":"آج میرا روزہ ہے"},"In de moskee":{"en":"At the mosque","ar":"في المسجد","fr":"À la mosquée","de":"In der Moschee","tr":"Camideyim","es":"En la mezquita","id":"Di masjid","ur":"مسجد میں ہوں"},"Naar Jumu’ah":{"en":"Off to Friday prayer","ar":"في طريقي إلى صلاة الجمعة","fr":"En route pour la prière du vendredi","de":"Auf dem Weg zum Freitagsgebet","tr":"Cuma namazına gidiyorum","es":"Voy a la oración del viernes","id":"Menuju salat Jumat","ur":"نمازِ جمعہ کے لیے روانہ"},"Ochtend- of avondadhkar":{"en":"Morning or evening adhkar","ar":"أذكار الصباح أو المساء","fr":"Adhkar du matin ou du soir","de":"Morgen- oder Abend-Adhkar","tr":"Sabah veya akşam zikirleri","es":"Adhkar de la mañana o la tarde","id":"Zikir pagi atau petang","ur":"صبح یا شام کے اذکار"},"Islamitische les":{"en":"Islamic studies","ar":"في درس ديني","fr":"Cours d’islam","de":"Islamunterricht","tr":"Din dersindeyim","es":"Clase de islam","id":"Kajian Islam","ur":"دینی درس"},"Samen iftar?":{"en":"Iftar together?","ar":"نفطر معًا؟","fr":"On partage l’iftar ?","de":"Gemeinsam Iftar machen?","tr":"Birlikte iftar yapalım mı?","es":"¿Compartimos el iftar?","id":"Buka puasa bersama?","ur":"ساتھ افطار کریں؟"},"Extra aandacht welkom":{"en":"I’d love some extra care","ar":"أحتاج إلى بعض الاهتمام","fr":"Un peu d’attention me ferait plaisir","de":"Etwas Zuwendung wäre schön","tr":"Biraz ilgi iyi gelir","es":"Me vendría bien un poco de cariño","id":"Ingin perhatian lebih","ur":"تھوڑی توجہ اچھی لگے گی"},"Dankbaar":{"en":"Grateful","ar":"أشعر بالامتنان","fr":"Plein de gratitude","de":"Dankbar","tr":"Şükrediyorum","es":"Con gratitud","id":"Bersyukur","ur":"شکر گزار"},"Vrolijk":{"en":"Happy","ar":"أشعر بالفرح","fr":"De bonne humeur","de":"Fröhlich","tr":"Neşeliyim","es":"De buen humor","id":"Gembira","ur":"خوش"},"Iets te vieren":{"en":"Something to celebrate","ar":"لدي ما أحتفل به","fr":"Quelque chose à fêter","de":"Etwas zu feiern","tr":"Kutlayacak bir şeyim var","es":"Algo que celebrar","id":"Ada yang ingin dirayakan","ur":"خوشی کا موقع"},"Even rust":{"en":"Some quiet time","ar":"أحتاج إلى بعض الهدوء","fr":"Un moment de calme","de":"Etwas Ruhe","tr":"Biraz sessizlik","es":"Un poco de calma","id":"Ingin tenang sebentar","ur":"کچھ دیر سکون چاہیے"},"Aan het uitrusten":{"en":"Resting","ar":"أستريح","fr":"Je me repose","de":"Ich ruhe mich aus","tr":"Dinleniyorum","es":"Descansando","id":"Sedang beristirahat","ur":"آرام کا وقت"},"Hulp welkom":{"en":"I could use a hand","ar":"أحتاج إلى مساعدة","fr":"Un coup de main serait bienvenu","de":"Hilfe willkommen","tr":"Yardım iyi olur","es":"Me vendría bien ayuda","id":"Butuh bantuan","ur":"مدد چاہیے"},"Knuffel welkom":{"en":"I’d love a hug","ar":"أحتاج إلى عناق","fr":"Envie d’un câlin","de":"Eine Umarmung wäre schön","tr":"Sarılmaya ihtiyacım var","es":"Me apetece un abrazo","id":"Ingin dipeluk","ur":"گلے لگنا اچھا لگے گا"},"Tijd voor een praatje":{"en":"Free for a chat","ar":"لدي وقت للدردشة","fr":"Disponible pour discuter","de":"Zeit zum Reden","tr":"Sohbete vaktim var","es":"Tengo tiempo para hablar","id":"Ada waktu untuk mengobrol","ur":"بات کرنے کا وقت ہے"},"Graag samen":{"en":"I’d like company","ar":"أحب أن نجلس معًا","fr":"Envie de compagnie","de":"Gerne zusammen","tr":"Birlikte vakit geçirelim","es":"Me apetece compañía","id":"Ingin ditemani","ur":"ساتھ وقت گزاریں"},"Samen thee?":{"en":"Tea together?","ar":"نشرب الشاي معًا؟","fr":"Un thé ensemble ?","de":"Zusammen Tee trinken?","tr":"Birlikte çay içelim mi?","es":"¿Tomamos un té?","id":"Minum teh bersama?","ur":"ساتھ چائے پئیں؟"},"Samen eten?":{"en":"Eat together?","ar":"نأكل معًا؟","fr":"On mange ensemble ?","de":"Zusammen essen?","tr":"Birlikte yiyelim mi?","es":"¿Comemos juntos?","id":"Makan bersama?","ur":"ساتھ کھانا کھائیں؟"},"Ik kan helpen":{"en":"I can help","ar":"يمكنني المساعدة","fr":"Je peux aider","de":"Ich kann helfen","tr":"Yardım edebilirim","es":"Puedo ayudar","id":"Saya bisa membantu","ur":"مدد کے لیے حاضر ہوں"},"Aan het koken":{"en":"Cooking","ar":"أطبخ","fr":"Je cuisine","de":"Beim Kochen","tr":"Yemek yapıyorum","es":"Cocinando","id":"Sedang memasak","ur":"کھانا پکانے میں مصروف"},"Aan het wandelen":{"en":"Out for a walk","ar":"أتنزه","fr":"En promenade","de":"Spazieren","tr":"Yürüyüşteyim","es":"De paseo","id":"Sedang berjalan-jalan","ur":"سیر پر ہوں"},"Zin in een spelletje":{"en":"Up for a game","ar":"أود أن نلعب","fr":"Envie de jouer","de":"Lust auf ein Spiel","tr":"Oyun oynayalım","es":"Me apetece jugar","id":"Ingin bermain","ur":"کھیلنے کا دل ہے"},"Niet storen":{"en":"Do not disturb","ar":"الرجاء عدم الإزعاج","fr":"Ne pas déranger","de":"Bitte nicht stören","tr":"Rahatsız etmeyin","es":"No molestar","id":"Jangan ganggu","ur":"خلل نہ ڈالیں"},"Aan het werk":{"en":"Working","ar":"أعمل","fr":"Au travail","de":"Bei der Arbeit","tr":"Çalışıyorum","es":"Trabajando","id":"Sedang bekerja","ur":"کام میں مصروف"},"Aan het leren":{"en":"Studying","ar":"أدرس","fr":"Je révise","de":"Beim Lernen","tr":"Ders çalışıyorum","es":"Estudiando","id":"Sedang belajar","ur":"پڑھائی میں مصروف"},"Op school":{"en":"At school","ar":"في المدرسة","fr":"À l’école","de":"In der Schule","tr":"Okuldayım","es":"En clase","id":"Di sekolah","ur":"اسکول میں ہوں"},"Onderweg":{"en":"On the way","ar":"في الطريق","fr":"En chemin","de":"Unterwegs","tr":"Yoldayım","es":"De camino","id":"Dalam perjalanan","ur":"راستے میں ہوں"},"Aan het lezen":{"en":"Reading","ar":"أقرأ","fr":"Je lis","de":"Beim Lesen","tr":"Kitap okuyorum","es":"Leyendo","id":"Sedang membaca","ur":"مطالعے میں مصروف"},"Aan het luisteren":{"en":"Listening","ar":"أستمع","fr":"J’écoute","de":"Beim Zuhören","tr":"Dinliyorum","es":"Escuchando","id":"Sedang mendengarkan","ur":"سننے میں مصروف"},"Ik slaap":{"en":"Sleeping","ar":"وقت النوم","fr":"Je dors","de":"Ich schlafe","tr":"Uyuyorum","es":"Durmiendo","id":"Sedang tidur","ur":"محوِ خواب"},"Vrouw":{"en":"Woman","ar":"امرأة","fr":"Femme","de":"Frau","tr":"Kadın","es":"Mujer","id":"Perempuan","ur":"خاتون"},"Dagpunten":{"en":"Daily points","ar":"نقاط اليوم","fr":"Points du jour","de":"Tagespunkte","tr":"Günlük puanlar","es":"Puntos diarios","id":"Poin harian","ur":"روزانہ کے پوائنٹس"},"Mijn status":{"en":"My status","ar":"حالتي","fr":"Mon statut","de":"Mein Status","tr":"Durumum","es":"Mi estado","id":"Status saya","ur":"میری کیفیت"},"Status":{"en":"Status","ar":"الحالة","fr":"Statut","de":"Status","tr":"Durum","es":"Estado","id":"Status","ur":"کیفیت"},"Privé":{"en":"Private","ar":"خاص","fr":"Privé","de":"Privat","tr":"Özel","es":"Privado","id":"Pribadi","ur":"نجی"},"Herinnering":{"en":"Reminder","ar":"تذكير","fr":"Rappel","de":"Erinnerung","tr":"Hatırlatma","es":"Recordatorio","id":"Pengingat","ur":"یاد دہانی"},"Geen status":{"en":"No status","ar":"بلا حالة","fr":"Aucun statut","de":"Kein Status","tr":"Durum yok","es":"Sin estado","id":"Tanpa status","ur":"کوئی کیفیت نہیں"},"Voor jou":{"en":"For you","ar":"لك","fr":"Pour toi","de":"Für dich","tr":"Senin için","es":"Para ti","id":"Untukmu","ur":"آپ کے لیے"},"Vrijstelling":{"en":"Exemption","ar":"إعفاء","fr":"Dispense","de":"Befreiung","tr":"Muafiyet","es":"Exención","id":"Pengecualian","ur":"رخصت"},"Vrijstelling actief":{"en":"Exemption active","ar":"الإعفاء ساري المفعول","fr":"Dispense en cours","de":"Befreiung aktiv","tr":"Muafiyet etkin","es":"Exención activa","id":"Pengecualian aktif","ur":"رخصت جاری ہے"},"Vrijstelling starten":{"en":"Start exemption","ar":"بدء الإعفاء","fr":"Activer la dispense","de":"Befreiung starten","tr":"Muafiyeti başlat","es":"Iniciar exención","id":"Mulai pengecualian","ur":"رخصت شروع کریں"},"Nu stoppen":{"en":"Stop now","ar":"إيقاف الآن","fr":"Arrêter maintenant","de":"Jetzt beenden","tr":"Şimdi bitir","es":"Detener ahora","id":"Hentikan sekarang","ur":"ابھی ختم کریں"},"Je gezin ziet je status tot middernacht.":{"en":"Your family can see your status until midnight.","ar":"ترى أسرتك حالتك حتى منتصف الليل.","fr":"Ta famille voit ton statut jusqu’à minuit.","de":"Deine Familie sieht deinen Status bis Mitternacht.","tr":"Ailen durumunu gece yarısına kadar görebilir.","es":"Tu familia ve tu estado hasta medianoche.","id":"Keluargamu dapat melihat statusmu hingga tengah malam.","ur":"گھر والے آدھی رات تک آپ کی کیفیت دیکھ سکتے ہیں۔"},"Je vrijstelling stopt morgen aan het einde van de dag.":{"en":"Your exemption ends at the end of tomorrow.","ar":"ينتهي إعفاؤك في نهاية يوم غد.","fr":"Ta dispense prend fin demain en fin de journée.","de":"Deine Befreiung endet morgen am Tagesende.","tr":"Muafiyetin yarın gün sonunda bitecek.","es":"Tu exención termina al finalizar el día de mañana.","id":"Pengecualianmu berakhir besok saat hari berganti.","ur":"آپ کی رخصت کل دن ختم ہونے پر ختم ہو گی۔"},"Je vrijstelling stopt aan het einde van vandaag.":{"en":"Your exemption ends at the end of today.","ar":"ينتهي إعفاؤك في نهاية اليوم.","fr":"Ta dispense prend fin ce soir.","de":"Deine Befreiung endet heute am Tagesende.","tr":"Muafiyetin bugün gün sonunda bitecek.","es":"Tu exención termina al finalizar el día de hoy.","id":"Pengecualianmu berakhir hari ini saat hari berganti.","ur":"آپ کی رخصت آج دن ختم ہونے پر ختم ہو گی۔"},"Alleen voor dit profiel. Geen openbaar icoon of gebedsvinkjes.":{"en":"Only visible in this profile. No public icon or prayer checkmarks.","ar":"لهذا الملف فقط. لا تظهر أيقونة عامة ولا تُسجّل الصلوات كأنها أُدّيت.","fr":"Uniquement pour ce profil. Aucune icône publique et aucune prière cochée.","de":"Nur in diesem Profil sichtbar. Kein öffentliches Symbol und keine Gebetshäkchen.","tr":"Yalnız bu profilde görünür. Herkese açık simge yoktur ve namazlar işaretlenmez.","es":"Solo para este perfil. Sin icono público ni oraciones marcadas.","id":"Hanya untuk profil ini. Tanpa ikon publik atau tanda centang salat.","ur":"صرف اس پروفائل کے لیے۔ کوئی عوامی نشان نہیں اور نمازوں پر ٹک نہیں لگے گا۔"},"Maximaal 7 dagen, inclusief de startdag. Een volledige dag telt voor 10 punten. Andere activiteiten tellen apart mee.":{"en":"Up to 7 days, including the first day. A full day earns 10 points. Other activities count separately.","ar":"حتى ٧ أيام بما فيها اليوم الأول. يُحسب اليوم الكامل بعشر نقاط. تُحتسب الأنشطة الأخرى بشكل منفصل.","fr":"7 jours maximum, premier jour compris. Un jour complet vaut 10 points. Les autres activités comptent séparément.","de":"Höchstens 7 Tage einschließlich des ersten Tages. Ein voller Tag zählt 10 Punkte. Andere Aktivitäten zählen separat.","tr":"İlk gün dahil en fazla 7 gün. Tam gün 10 puan eder. Diğer etkinlikler ayrıca sayılır.","es":"Máximo 7 días, incluido el primero. Un día completo suma 10 puntos. Las demás actividades cuentan aparte.","id":"Maksimal 7 hari termasuk hari pertama. Sehari penuh bernilai 10 poin. Kegiatan lain dihitung terpisah.","ur":"پہلے دن سمیت زیادہ سے زیادہ ۷ دن۔ پورے دن کے ۱۰ پوائنٹس ہیں۔ دیگر سرگرمیوں کے پوائنٹس الگ ہیں۔"},"Je kunt ook dhikr doen, een dua leren of een les volgen.":{"en":"You can also do dhikr, learn a dua or take a lesson.","ar":"يمكنك أيضًا ذكر الله أو تعلّم دعاء أو متابعة درس.","fr":"Tu peux aussi faire du dhikr, apprendre une invocation ou suivre un cours.","de":"Du kannst auch Dhikr machen, ein Bittgebet lernen oder eine Lektion bearbeiten.","tr":"Zikir de yapabilir, dua öğrenebilir veya derse katılabilirsin.","es":"También puedes hacer dhikr, aprender una súplica o seguir una lección.","id":"Kamu juga bisa berzikir, mempelajari doa, atau mengikuti pelajaran.","ur":"آپ ذکر بھی کر سکتی ہیں، دعا سیکھ سکتی ہیں یا درس میں شامل ہو سکتی ہیں۔"},"¼ punt per 15 minuten · geen daglimiet":{"en":"¼ point per 15 minutes · no daily limit","ar":"ربع نقطة لكل 15 دقيقة · بلا حد يومي","fr":"¼ de point par tranche de 15 minutes · sans limite quotidienne","de":"¼ Punkt pro 15 Minuten · kein Tageslimit","tr":"Her 15 dakikada ¼ puan · günlük sınır yok","es":"¼ de punto cada 15 minutos · sin límite diario","id":"¼ poin setiap 15 menit · tanpa batas harian","ur":"ہر 15 منٹ پر چوتھائی پوائنٹ · کوئی یومیہ حد نہیں"},"Kaartanimaties voor dit profiel toch toestaan op dit apparaat":{"en":"Allow card animations for this profile on this device anyway","ar":"السماح بحركة البطاقات لهذا الملف الشخصي على هذا الجهاز رغم ذلك","de":"Kartenanimationen für dieses Profil auf diesem Gerät trotzdem zulassen","fr":"Autoriser quand même les animations des cartes pour ce profil sur cet appareil","es":"Permitir de todos modos las animaciones de las tarjetas de este perfil en este dispositivo","tr":"Yine de bu cihazda bu profil için kart animasyonlarına izin ver","id":"Tetap izinkan animasi kartu untuk profil ini di perangkat ini","ur":"پھر بھی اس آلے پر اس پروفائل کے لیے کارڈ کی حرکت کی اجازت دیں"},"Wie mag Filmavond vrijgeven?":{"en":"Who can unlock Movie Night?","ar":"من يمكنه فتح أمسية الأفلام؟","fr":"Qui peut débloquer la soirée cinéma ?","de":"Wer darf den Filmabend freigeben?","tr":"Film gecesinin kilidini kim açabilir?","es":"¿Quién puede desbloquear la noche de cine?","id":"Siapa yang boleh membuka Malam Film?","ur":"فلم کی شام کا لاک کون کھول سکتا ہے؟"},"Kies een beheerder met een eigen pincode":{"en":"Choose an administrator with a personal PIN","ar":"اختر مشرفًا له رمز شخصي","fr":"Choisissez un administrateur avec un code personnel","de":"Wähle einen Administrator mit eigener PIN","tr":"Kişisel PIN’i olan bir yönetici seçin","es":"Elige un administrador con un PIN propio","id":"Pilih pengelola dengan PIN pribadi","ur":"اپنا پن رکھنے والا منتظم منتخب کریں"},"Beheerders wijs je toe bij Instellingen → Gezinsprofielen.":{"en":"Assign administrators in Settings → Family profiles.","ar":"عيّن المشرفين في الإعدادات ← ملفات العائلة.","fr":"Désignez les administrateurs dans Réglages → Profils familiaux.","de":"Unter Einstellungen → Familienprofile kannst du Administratoren zuweisen.","tr":"Yöneticileri Ayarlar → Aile profilleri bölümünden atayabilirsiniz.","es":"Asigna administradores en Ajustes → Perfiles familiares.","id":"Tunjuk pengelola di Pengaturan → Profil keluarga.","ur":"ترتیبات ← خاندانی پروفائلز میں منتظم مقرر کریں۔"},"Pincode van de aangewezen beheerder":{"en":"Designated administrator’s PIN","ar":"رمز المشرف المعيّن","fr":"Code de l’administrateur désigné","de":"PIN des ausgewählten Administrators","tr":"Seçilen yöneticinin PIN’i","es":"PIN del administrador designado","id":"PIN pengelola yang ditunjuk","ur":"مقرر کردہ منتظم کا پن"},"Democode":{"en":"Demo PIN","ar":"رمز تجريبي","fr":"Code de démonstration","de":"Demo-PIN","tr":"Demo PIN’i","es":"PIN de demostración","id":"PIN demo","ur":"آزمائشی پن"},"Beheerders":{"en":"Administrators","ar":"المشرفون","fr":"Administrateurs","de":"Administratoren","tr":"Yöneticiler","es":"Administradores","id":"Pengelola","ur":"منتظمین"},"Hoofdprofiel":{"en":"Main profile","ar":"الملف الرئيسي","fr":"Profil principal","de":"Hauptprofil","tr":"Ana profil","es":"Perfil principal","id":"Profil utama","ur":"مرکزی پروفائل"},"Beheer intrekken":{"en":"Revoke administrator access","ar":"إلغاء صلاحية الإشراف","fr":"Retirer les droits d’administration","de":"Administratorrechte entziehen","tr":"Yönetici yetkisini kaldır","es":"Retirar permisos de administración","id":"Cabut hak pengelola","ur":"انتظامی اختیار واپس لیں"},"Alleen lokale NoorHub-profielen kunnen beheerder worden.":{"en":"Only local NoorHub profiles can become administrators.","ar":"لا يمكن تعيين المشرفين إلا من ملفات NoorHub المحلية.","fr":"Seuls les profils NoorHub locaux peuvent devenir administrateurs.","de":"Nur lokale NoorHub-Profile können Administratoren werden.","tr":"Yalnızca yerel NoorHub profilleri yönetici olabilir.","es":"Solo los perfiles locales de NoorHub pueden ser administradores.","id":"Hanya profil NoorHub lokal yang bisa menjadi pengelola.","ur":"صرف مقامی NoorHub پروفائلز کو منتظم بنایا جا سکتا ہے۔"},"Beheerder aanwijzen of pincode wijzigen":{"en":"Assign an administrator or change their PIN","ar":"تعيين مشرف أو تغيير رمزه","fr":"Désigner un administrateur ou modifier son code","de":"Administrator zuweisen oder PIN ändern","tr":"Yönetici ata veya PIN’i değiştir","es":"Asignar administrador o cambiar su PIN","id":"Tunjuk pengelola atau ubah PIN","ur":"منتظم مقرر کریں یا پن بدلیں"},"Kies een profiel":{"en":"Choose a profile","ar":"اختر ملفًا","fr":"Choisir un profil","de":"Profil wählen","tr":"Profil seçin","es":"Elige un perfil","id":"Pilih profil","ur":"پروفائل منتخب کریں"},"Deze beheerder kan gezinsinstellingen wijzigen en andere beheerders aanwijzen.":{"en":"This administrator can change family settings and appoint other administrators.","ar":"يمكن لهذا المشرف تغيير إعدادات العائلة وتعيين مشرفين آخرين.","fr":"Cet administrateur peut modifier les réglages familiaux et désigner d’autres administrateurs.","de":"Dieser Administrator kann Familieneinstellungen ändern und weitere Administratoren benennen.","tr":"Bu yönetici aile ayarlarını değiştirebilir ve başka yöneticiler atayabilir.","es":"Este administrador puede cambiar los ajustes familiares y designar a otros administradores.","id":"Pengelola ini bisa mengubah pengaturan keluarga dan menunjuk pengelola lain.","ur":"یہ منتظم خاندان کی ترتیبات بدل سکتا ہے اور مزید منتظم مقرر کر سکتا ہے۔"},"Kies een andere code voor elke beheerder en voor de tv":{"en":"Use a different PIN for each administrator and TV code","ar":"اختر رمزًا مختلفًا لكل مشرف ولكل رمز تلفاز","fr":"Choisissez un code distinct pour chaque administrateur et chaque accès TV","de":"Verwende für jeden Administrator und jeden TV-Zugang einen eigenen Code","tr":"Her yönetici ve TV erişimi için farklı kodlar seçin","es":"Usa códigos distintos para cada administrador y cada acceso a la televisión","id":"Gunakan kode berbeda untuk setiap pengelola dan akses TV","ur":"ہر منتظم اور ٹی وی کے لیے الگ کوڈ منتخب کریں"},"Gezinscompetitie resetten":{"en":"Reset family challenge","ar":"إعادة ضبط تحدي الأسرة","fr":"Réinitialiser le défi familial","de":"Familienwettbewerb zurücksetzen","tr":"Aile yarışmasını sıfırla","es":"Reiniciar el reto familiar","id":"Atur ulang tantangan keluarga","ur":"خاندانی مقابلہ دوبارہ شروع کریں"},"Je wist definitief de competitiepunten en activiteiten van alle gezinsleden. Dit geldt voor de dag-, week-, maand- en totaalstand.":{"en":"This permanently clears everyone's challenge points and activity for the day, week, month and all time.","ar":"ستُحذف نقاط التحدي وأنشطته لجميع الأفراد من نتائج اليوم والأسبوع والشهر والمجموع الكلي. لا يمكن التراجع عن ذلك.","fr":"Les points et les activités du défi seront effacés pour toute la famille dans les classements du jour, de la semaine, du mois et général. Cette action est irréversible.","de":"Du löschst die Wettbewerbspunkte und Aktivitäten aller Teilnehmenden für Tag, Woche, Monat und Gesamtwertung. Das lässt sich nicht rückgängig machen.","tr":"Herkesin günlük, haftalık, aylık ve toplam yarışma puanları ve etkinlikleri silinecek. Bu işlem geri alınamaz.","es":"Se borrarán los puntos y las actividades del reto de toda la familia en las clasificaciones diaria, semanal, mensual y general. Esta acción es irreversible.","id":"Semua poin dan aktivitas tantangan setiap anggota akan dihapus dari peringkat harian, mingguan, bulanan, dan keseluruhan. Tindakan ini tidak dapat dibatalkan.","ur":"تمام افراد کے مقابلے کے پوائنٹس اور سرگرمیاں روزانہ، ہفتہ وار، ماہانہ اور مجموعی نتائج سے مٹ جائیں گی۔ یہ عمل واپس نہیں لیا جا سکتا۔"},"Profielen, persoonlijke voortgang, doelen en de aparte quizstand blijven behouden.":{"en":"Profiles, personal progress, goals and the separate quiz standings are kept.","ar":"ستبقى الملفات الشخصية والتقدم الفردي والأهداف وترتيب المسابقة المنفصلة محفوظة.","fr":"Les profils, la progression individuelle, les objectifs et le classement distinct du quiz sont conservés.","de":"Profile, persönliche Fortschritte, Ziele und die separate Quizrangliste bleiben erhalten.","tr":"Profiller, kişisel ilerleme, hedefler ve ayrı bilgi yarışması sıralaması korunur.","es":"Se conservan los perfiles, el progreso personal, las metas y la clasificación independiente del cuestionario.","id":"Profil, kemajuan pribadi, target, dan peringkat kuis terpisah tetap tersimpan.","ur":"پروفائل، ذاتی پیش رفت، اہداف اور کوئز کی الگ درجہ بندی برقرار رہیں گے۔"},"Punten wissen":{"en":"Clear points","ar":"مسح النقاط","fr":"Effacer les points","de":"Punkte löschen","tr":"Puanları sil","es":"Borrar puntos","id":"Hapus poin","ur":"پوائنٹس مٹائیں"},"De gezinscompetitie is opnieuw gestart. Iedereen staat op nul.":{"en":"The family challenge has restarted. Everyone starts at zero.","ar":"بدأ تحدي الأسرة من جديد. رصيد الجميع الآن صفر.","fr":"Le défi familial a redémarré. Tout le monde repart de zéro.","de":"Der Familienwettbewerb wurde neu gestartet. Alle beginnen bei null.","tr":"Aile yarışması yeniden başladı. Herkes sıfır puanla başlıyor.","es":"El reto familiar se ha reiniciado. Todos empiezan de cero.","id":"Tantangan keluarga dimulai lagi. Semua anggota mulai dari nol.","ur":"خاندانی مقابلہ دوبارہ شروع ہو گیا۔ سب کے پوائنٹس صفر ہیں۔"},"De gezinscompetitie is opnieuw gestart. Vernieuw het scherm.":{"en":"The family challenge has restarted. Refresh the screen.","ar":"بدأ تحدي الأسرة من جديد. حدّث الشاشة.","fr":"Le défi familial a redémarré. Actualisez l’écran.","de":"Der Familienwettbewerb wurde neu gestartet. Aktualisiere die Ansicht.","tr":"Aile yarışması yeniden başladı. Ekranı yenile.","es":"El reto familiar se ha reiniciado. Actualiza la pantalla.","id":"Tantangan keluarga dimulai lagi. Muat ulang layar.","ur":"خاندانی مقابلہ دوبارہ شروع ہو گیا۔ اسکرین تازہ کریں۔"},"Gezinscompetitie is uitgeschakeld":{"en":"The family challenge is off","ar":"تحدي الأسرة غير مفعّل","fr":"Le défi familial est désactivé","de":"Der Familienwettbewerb ist deaktiviert","tr":"Aile yarışması kapalı","es":"El reto familiar está desactivado","id":"Tantangan keluarga dinonaktifkan","ur":"خاندانی مقابلہ بند ہے"},"Bevestiging nodig":{"en":"Confirmation required","ar":"التأكيد مطلوب","fr":"Confirmation requise","de":"Bestätigung erforderlich","tr":"Onay gerekli","es":"Se requiere confirmación","id":"Konfirmasi diperlukan","ur":"تصدیق درکار ہے"},"Alleen een beheerder kan dit aanpassen":{"en":"Only an administrator can change this","ar":"لا يمكن تغيير هذا الإعداد إلا بواسطة مسؤول","fr":"Seul un administrateur peut modifier ce réglage","de":"Nur Administratoren können das ändern","tr":"Bunu yalnızca yönetici değiştirebilir","es":"Solo un administrador puede cambiarlo","id":"Hanya administrator yang dapat mengubah ini","ur":"صرف منتظم یہ تبدیل کر سکتا ہے"},"Beheercode vergeten?":{"en":"Forgot your admin PIN?","ar":"نسيت رمز الإدارة؟","fr":"Code administrateur oublié ?","de":"Verwaltungscode vergessen?","tr":"Yönetici kodunu unuttun mu?","es":"¿Olvidaste el código de administrador?","id":"Lupa PIN admin?","ur":"انتظامی کوڈ بھول گئے؟"},"Nieuwe beheercode instellen":{"en":"Set a new admin PIN","ar":"تعيين رمز إدارة جديد","fr":"Définir un nouveau code administrateur","de":"Neuen Verwaltungscode festlegen","tr":"Yeni yönetici kodu belirle","es":"Crear un nuevo código de administrador","id":"Atur PIN admin baru","ur":"نیا انتظامی کوڈ بنائیں"},"Nieuwe beheercode":{"en":"New admin PIN","ar":"رمز الإدارة الجديد","fr":"Nouveau code administrateur","de":"Neuer Verwaltungscode","tr":"Yeni yönetici kodu","es":"Nuevo código de administrador","id":"PIN admin baru","ur":"نیا انتظامی کوڈ"},"Herstel starten":{"en":"Start recovery","ar":"بدء الاسترداد","fr":"Démarrer la récupération","de":"Wiederherstellung starten","tr":"Kurtarmayı başlat","es":"Iniciar recuperación","id":"Mulai pemulihan","ur":"بازیابی شروع کریں"},"Herstel annuleren":{"en":"Cancel recovery","ar":"إلغاء الاسترداد","fr":"Annuler la récupération","de":"Wiederherstellung abbrechen","tr":"Kurtarmayı iptal et","es":"Cancelar recuperación","id":"Batalkan pemulihan","ur":"بازیابی منسوخ کریں"},"Na het opslaan wordt het beheer op alle apparaten vergrendeld.":{"en":"Saving locks admin access on all devices.","ar":"بعد الحفظ سيُقفل الوصول إلى الإدارة على جميع الأجهزة.","fr":"L’enregistrement verrouille l’accès administrateur sur tous les appareils.","de":"Nach dem Speichern wird die Verwaltung auf allen Geräten gesperrt.","tr":"Kaydedince tüm cihazlarda yönetici erişimi kilitlenir.","es":"Al guardar, se bloqueará el acceso de administrador en todos los dispositivos.","id":"Setelah disimpan, akses admin terkunci di semua perangkat.","ur":"محفوظ کرنے پر تمام آلات پر انتظامی رسائی مقفل ہو جائے گی۔"},"Open dit adres in een nieuw privévenster en meld je binnen 10 minuten aan met de gebruikersnaam en het wachtwoord van de Home Assistant-eigenaar.":{"en":"Open this address in a new private window and sign in within 10 minutes with the Home Assistant owner’s username and password.","ar":"افتح هذا العنوان في نافذة خاصة جديدة وسجّل الدخول خلال 10 دقائق باسم المستخدم وكلمة المرور لمالك Home Assistant.","fr":"Ouvrez cette adresse dans une nouvelle fenêtre privée et connectez-vous dans les 10 minutes avec l’identifiant et le mot de passe du propriétaire de Home Assistant.","de":"Öffne diese Adresse in einem neuen privaten Fenster und melde dich innerhalb von 10 Minuten mit Benutzername und Passwort des Home Assistant-Eigentümers an.","tr":"Bu adresi yeni bir gizli pencerede aç ve 10 dakika içinde Home Assistant sahibinin kullanıcı adı ve parolasıyla giriş yap.","es":"Abre esta dirección en una ventana privada nueva e inicia sesión en 10 minutos con el usuario y la contraseña del propietario de Home Assistant.","id":"Buka alamat ini di jendela privat baru dan masuk dalam 10 menit dengan nama pengguna dan kata sandi pemilik Home Assistant.","ur":"یہ پتہ ایک نئی نجی ونڈو میں کھولیں اور 10 منٹ کے اندر Home Assistant کے مالک کے صارف نام اور پاس ورڈ سے سائن ان کریں۔"},"Kies in dat venster het hoofdprofiel en ga naar Instellingen → Gezinsprofielen → Nieuwe beheercode instellen.":{"en":"In that window, select the main profile and go to Settings → Family profiles → Set a new admin PIN.","ar":"في تلك النافذة اختر الملف الرئيسي ثم انتقل إلى الإعدادات ← ملفات العائلة ← تعيين رمز إدارة جديد.","fr":"Dans cette fenêtre, choisissez le profil principal, puis Réglages → Profils familiaux → Définir un nouveau code administrateur.","de":"Wähle dort das Hauptprofil und gehe zu Einstellungen → Familienprofile → Neuen Verwaltungscode festlegen.","tr":"Bu pencerede ana profili seçip Ayarlar → Aile profilleri → Yeni yönetici kodu belirle yolunu izle.","es":"En esa ventana, elige el perfil principal y ve a Ajustes → Perfiles familiares → Crear un nuevo código de administrador.","id":"Di jendela tersebut, pilih profil utama lalu buka Pengaturan → Profil keluarga → Atur PIN admin baru.","ur":"اس ونڈو میں مرکزی پروفائل منتخب کریں اور ترتیبات ← خاندانی پروفائلز ← نیا انتظامی کوڈ بنائیں پر جائیں۔"},"Alleen de eigenaar van Home Assistant kan na een nieuwe aanmelding de beheercode vervangen. De huidige code blijft geldig totdat je de nieuwe opslaat.":{"en":"Only the Home Assistant owner can replace the admin PIN after signing in again. The current PIN stays valid until you save the new one.","ar":"يستطيع مالك Home Assistant وحده تغيير رمز الإدارة بعد تسجيل الدخول مجددًا. يظل الرمز الحالي صالحًا حتى تحفظ الرمز الجديد.","fr":"Seul le propriétaire de Home Assistant peut remplacer le code après une nouvelle connexion. Le code actuel reste valide jusqu’à l’enregistrement du nouveau.","de":"Nur der Eigentümer von Home Assistant kann den Verwaltungscode nach erneuter Anmeldung ändern. Der bisherige Code gilt, bis du den neuen speicherst.","tr":"Yönetici kodunu yalnızca Home Assistant sahibi yeniden giriş yaptıktan sonra değiştirebilir. Mevcut kod yenisi kaydedilene kadar geçerlidir.","es":"Solo el propietario de Home Assistant puede cambiar el código tras volver a iniciar sesión. El actual seguirá siendo válido hasta que guardes el nuevo.","id":"Hanya pemilik Home Assistant yang dapat mengganti PIN admin setelah masuk kembali. PIN lama tetap berlaku hingga PIN baru disimpan.","ur":"صرف Home Assistant کا مالک دوبارہ سائن ان کرنے کے بعد انتظامی کوڈ بدل سکتا ہے۔ نیا کوڈ محفوظ ہونے تک موجودہ کوڈ درست رہے گا۔"},"Herstel niet beschikbaar. Start opnieuw via Beheercode vergeten.":{"en":"Recovery unavailable. Start again with Forgot your admin PIN?","ar":"الاسترداد غير متاح. ابدأ مجددًا من «نسيت رمز الإدارة؟».","fr":"Récupération indisponible. Recommencez avec « Code administrateur oublié ? ».","de":"Wiederherstellung nicht verfügbar. Starte erneut über „Verwaltungscode vergessen?“.","tr":"Kurtarma kullanılamıyor. “Yönetici kodunu unuttun mu?” ile yeniden başla.","es":"Recuperación no disponible. Vuelve a empezar desde «¿Olvidaste el código de administrador?».","id":"Pemulihan tidak tersedia. Mulai lagi melalui “Lupa PIN admin?”.","ur":"بازیابی دستیاب نہیں۔ «انتظامی کوڈ بھول گئے؟» سے دوبارہ شروع کریں۔"},"Beheercode gewijzigd. Ontgrendel het beheer met je nieuwe code.":{"en":"Admin PIN changed. Unlock admin access with your new PIN.","ar":"تم تغيير رمز الإدارة. استخدم الرمز الجديد لفتح الإدارة.","fr":"Code modifié. Déverrouillez l’administration avec le nouveau code.","de":"Verwaltungscode geändert. Entsperre die Verwaltung mit dem neuen Code.","tr":"Yönetici kodu değiştirildi. Yönetimi yeni kodunla aç.","es":"Código cambiado. Desbloquea la administración con tu nuevo código.","id":"PIN admin diubah. Buka akses admin dengan PIN baru.","ur":"انتظامی کوڈ بدل گیا ہے۔ نئے کوڈ سے انتظامی رسائی کھولیں۔"},"Home Assistant-account":{"en":"Home Assistant account","ar":"حساب Home Assistant","fr":"Compte Home Assistant","de":"Home Assistant-Konto","tr":"Home Assistant hesabı","es":"Cuenta de Home Assistant","id":"Akun Home Assistant","ur":"Home Assistant اکاؤنٹ"},"Koppelen":{"en":"Link","ar":"ربط","fr":"Associer","de":"Verknüpfen","tr":"Bağla","es":"Vincular","id":"Tautkan","ur":"منسلک کریں"},"Ontkoppelen":{"en":"Unlink","ar":"إلغاء الربط","fr":"Dissocier","de":"Verknüpfung aufheben","tr":"Bağlantıyı kaldır","es":"Desvincular","id":"Putuskan tautan","ur":"رابطہ ختم کریں"},"Alleen toegang tot dit profiel, zonder beheerrechten.":{"en":"Access to this profile only, without administrator rights.","ar":"وصول إلى هذا الملف فقط، دون صلاحيات الإدارة.","fr":"Accès à ce profil uniquement, sans droits d’administration.","de":"Nur Zugriff auf dieses Profil, ohne Administratorrechte.","tr":"Yönetici yetkileri olmadan yalnızca bu profile erişim.","es":"Acceso solo a este perfil, sin permisos de administración.","id":"Hanya dapat mengakses profil ini, tanpa hak administrator.","ur":"صرف اس پروفائل تک رسائی، انتظامی اختیارات کے بغیر۔"},"Geen beschikbare Home Assistant-accounts.":{"en":"No available Home Assistant accounts.","ar":"لا توجد حسابات Home Assistant متاحة.","fr":"Aucun compte Home Assistant disponible.","de":"Keine verfügbaren Home Assistant-Konten.","tr":"Kullanılabilir Home Assistant hesabı yok.","es":"No hay cuentas de Home Assistant disponibles.","id":"Tidak ada akun Home Assistant yang tersedia.","ur":"کوئی Home Assistant اکاؤنٹ دستیاب نہیں ہے۔"},"Dit Home Assistant-account is niet beschikbaar.":{"en":"This Home Assistant account is unavailable.","ar":"حساب Home Assistant هذا غير متاح.","fr":"Ce compte Home Assistant est indisponible.","de":"Dieses Home Assistant-Konto ist nicht verfügbar.","tr":"Bu Home Assistant hesabı kullanılamıyor.","es":"Esta cuenta de Home Assistant no está disponible.","id":"Akun Home Assistant ini tidak tersedia.","ur":"یہ Home Assistant اکاؤنٹ دستیاب نہیں ہے۔"},"Ontkoppel eerst het Home Assistant-account.":{"en":"Unlink the Home Assistant account first.","ar":"ألغِ ربط حساب Home Assistant أولاً.","fr":"Dissociez d’abord le compte Home Assistant.","de":"Trenne zuerst das Home Assistant-Konto.","tr":"Önce Home Assistant hesabının bağlantısını kaldırın.","es":"Desvincula primero la cuenta de Home Assistant.","id":"Putuskan tautan akun Home Assistant terlebih dahulu.","ur":"پہلے Home Assistant اکاؤنٹ کا رابطہ ختم کریں۔"},"Taal":{"en":"Language","ar":"اللغة","fr":"Langue","de":"Sprache","tr":"Dil","es":"Idioma","id":"Bahasa","ur":"زبان"},"Automatisch (apparaat)":{"en":"Automatic (device)","ar":"تلقائي (الجهاز)","fr":"Automatique (appareil)","de":"Automatisch (Gerät)","tr":"Otomatik (cihaz)","es":"Automático (dispositivo)","id":"Otomatis (perangkat)","ur":"خودکار (آلہ)"},"Overzicht":{"en":"Overview","ar":"نظرة عامة","fr":"Accueil","de":"Übersicht","tr":"Genel bakış","es":"Inicio","id":"Ringkasan","ur":"جائزہ"},"Gebed":{"en":"Prayer","ar":"الصلاة","fr":"Prière","de":"Gebet","tr":"Namaz","es":"Oración","id":"Salat","ur":"نماز"},"Gebed & kalender":{"en":"Prayer & calendar","ar":"الصلاة والتقويم","fr":"Prière et calendrier","de":"Gebet & Kalender","tr":"Namaz ve takvim","es":"Oración y calendario","id":"Salat & kalender","ur":"نماز اور کیلنڈر"},"Koran & kennis":{"en":"Quran & knowledge","ar":"القرآن والمعرفة","fr":"Coran et savoir","de":"Koran & Wissen","tr":"Kur’an ve bilgi","es":"Corán y conocimiento","id":"Al-Qur'an & ilmu","ur":"قرآن اور علم"},"Huis & gezin":{"en":"Home & family","ar":"المنزل والأسرة","fr":"Maison et famille","de":"Haus & Familie","tr":"Ev ve aile","es":"Hogar y familia","id":"Rumah & keluarga","ur":"گھر اور خاندان"},"Modules":{"en":"Modules","ar":"الوحدات","fr":"Modules","de":"Module","tr":"Modüller","es":"Módulos","id":"Modul","ur":"ماڈیولز"},"Abonnement":{"en":"Subscription","ar":"الاشتراك","fr":"Abonnement","de":"Abonnement","tr":"Abonelik","es":"Suscripción","id":"Langganan","ur":"رکنیت"},"Uiterlijk":{"en":"Appearance","ar":"المظهر","fr":"Apparence","de":"Darstellung","tr":"Görünüm","es":"Apariencia","id":"Tampilan","ur":"ظاہری شکل"},"Instellingen":{"en":"Settings","ar":"الإعدادات","fr":"Paramètres","de":"Einstellungen","tr":"Ayarlar","es":"Ajustes","id":"Pengaturan","ur":"ترتیبات"},"Wall Display":{"en":"Wall display","ar":"شاشة الحائط","fr":"Écran mural","de":"Wanddisplay","tr":"Duvar ekranı","es":"Pantalla de pared","id":"Layar dinding","ur":"دیواری اسکرین"},"Welkom bij NoorHub":{"en":"Welcome to NoorHub","ar":"مرحبًا بك في NoorHub","fr":"Bienvenue dans NoorHub","de":"Willkommen bei NoorHub","tr":"NoorHub’a hoş geldiniz","es":"Te damos la bienvenida a NoorHub","id":"Selamat datang di NoorHub","ur":"NoorHub میں خوش آمدید"},"Islamic smart home":{"en":"Islamic smart home","ar":"منزل إسلامي ذكي","fr":"Maison connectée islamique","de":"Islamisches Smart Home","tr":"İslami akıllı ev","es":"Hogar inteligente islámico","id":"Rumah pintar Islami","ur":"اسلامی اسمارٹ ہوم"},"OFFLINE DEMONSTRATIE":{"en":"OFFLINE DEMO","ar":"عرض تجريبي دون اتصال","fr":"DÉMO HORS LIGNE","de":"OFFLINE-DEMO","tr":"ÇEVRİMDIŞI DEMO","es":"DEMO SIN CONEXIÓN","id":"DEMO LURING","ur":"آف لائن ڈیمو"},"Lokale Home Assistant-installatie":{"en":"Local Home Assistant installation","ar":"تثبيت Home Assistant المحلي","fr":"Installation Home Assistant locale","de":"Lokale Home Assistant-Installation","tr":"Yerel Home Assistant kurulumu","es":"Instalación local de Home Assistant","id":"Instalasi Home Assistant lokal","ur":"مقامی Home Assistant تنصیب"},"Geen commerciële release":{"en":"Not a commercial release","ar":"ليست نسخة تجارية","fr":"Version non commerciale","de":"Keine kommerzielle Version","tr":"Ticari sürüm değil","es":"Versión no comercial","id":"Bukan rilis komersial","ur":"تجارتی ورژن نہیں"},"Voorbeelddata":{"en":"Sample data","ar":"بيانات تجريبية","fr":"Données d’exemple","de":"Beispieldaten","tr":"Örnek veriler","es":"Datos de ejemplo","id":"Data contoh","ur":"نمونہ ڈیٹا"},"Mawaqit verbonden":{"en":"Mawaqit connected","ar":"Mawaqit متصل","fr":"Mawaqit connecté","de":"Mawaqit verbunden","tr":"Mawaqit bağlı","es":"Mawaqit conectado","id":"Mawaqit terhubung","ur":"Mawaqit متصل ہے"},"Configuratie nodig":{"en":"Setup required","ar":"الإعداد مطلوب","fr":"Configuration requise","de":"Einrichtung erforderlich","tr":"Kurulum gerekli","es":"Requiere configuración","id":"Perlu konfigurasi","ur":"ترتیب درکار ہے"},"Offline demonstratie. Gebedstijden zijn fictief; er worden geen echte apparaten bediend.":{"en":"Offline demo. Prayer times are fictional; no real devices are controlled.","ar":"عرض دون اتصال. أوقات الصلاة افتراضية ولا يتم التحكم بأجهزة حقيقية.","fr":"Démo hors ligne. Horaires fictifs ; aucun appareil réel n’est commandé.","de":"Offline-Demo. Fiktive Gebetszeiten; keine echten Geräte werden gesteuert.","tr":"Çevrimdışı demo. Namaz vakitleri örnektir; gerçek cihazlar kontrol edilmez.","es":"Demo sin conexión. Horarios ficticios; no se controlan dispositivos reales.","id":"Demo luring. Waktu salat fiktif; tidak ada perangkat nyata yang dikendalikan.","ur":"آف لائن ڈیمو۔ نماز کے اوقات فرضی ہیں، حقیقی آلات کنٹرول نہیں ہوتے۔"},"Instellingen blijven lokaal":{"en":"Settings stay local","ar":"الإعدادات تبقى محلية","fr":"Paramètres stockés localement","de":"Einstellungen bleiben lokal","tr":"Ayarlar yerel kalır","es":"Ajustes guardados localmente","id":"Pengaturan tetap lokal","ur":"ترتیبات مقامی رہتی ہیں"},"VOLGEND GEBED":{"en":"NEXT PRAYER","ar":"الصلاة القادمة","fr":"PROCHAINE PRIÈRE","de":"NÄCHSTES GEBET","tr":"SONRAKİ NAMAZ","es":"PRÓXIMA ORACIÓN","id":"SALAT BERIKUTNYA","ur":"اگلی نماز"},"Volgend gebed":{"en":"Next prayer","ar":"الصلاة القادمة","fr":"Prochaine prière","de":"Nächstes Gebet","tr":"Sonraki namaz","es":"Próxima oración","id":"Salat berikutnya","ur":"اگلی نماز"},"Kies je moskee":{"en":"Choose your mosque","ar":"اختر مسجدك","fr":"Choisissez votre mosquée","de":"Moschee auswählen","tr":"Caminizi seçin","es":"Elige tu mezquita","id":"Pilih masjid Anda","ur":"اپنی مسجد منتخب کریں"},"Geen tijd beschikbaar":{"en":"No time available","ar":"لا يوجد وقت متاح","fr":"Horaire indisponible","de":"Keine Zeit verfügbar","tr":"Vakit bulunamadı","es":"Horario no disponible","id":"Waktu tidak tersedia","ur":"وقت دستیاب نہیں"},"Islamitische datum nog niet beschikbaar":{"en":"Hijri date not available yet","ar":"التاريخ الهجري غير متاح بعد","fr":"Date hégirienne indisponible","de":"Hidschra-Datum noch nicht verfügbar","tr":"Hicri tarih henüz yok","es":"Fecha hégira aún no disponible","id":"Tanggal Hijriah belum tersedia","ur":"ہجری تاریخ ابھی دستیاب نہیں"},"Modules ingeschakeld":{"en":"Modules enabled","ar":"الوحدات المفعلة","fr":"Modules activés","de":"Module aktiviert","tr":"Etkin modüller","es":"Módulos activados","id":"Modul aktif","ur":"فعال ماڈیولز"},"Audio-uitgangen":{"en":"Audio outputs","ar":"مخارج الصوت","fr":"Sorties audio","de":"Audioausgänge","tr":"Ses çıkışları","es":"Salidas de audio","id":"Keluaran audio","ur":"آڈیو آؤٹ پٹس"},"TV-gebedsrust":{"en":"Prayer-time TV focus","ar":"إيقاف التلفاز للصلاة","fr":"Pause TV pour la prière","de":"TV-Gebetsruhe","tr":"Namazda TV molası","es":"Pausa de TV para orar","id":"Jeda TV saat salat","ur":"نماز کے وقت ٹی وی بند"},"Actief":{"en":"Active","ar":"نشط","fr":"Actif","de":"Aktiv","tr":"Etkin","es":"Activo","id":"Aktif","ur":"فعال"},"Uit":{"en":"Off","ar":"متوقف","fr":"Désactivé","de":"Aus","tr":"Kapalı","es":"Desactivado","id":"Nonaktif","ur":"بند"},"Animaties":{"en":"Animations","ar":"الحركات","fr":"Animations","de":"Animationen","tr":"Animasyonlar","es":"Animaciones","id":"Animasi","ur":"حرکات"},"Rustig":{"en":"Calm","ar":"هادئة","fr":"Douces","de":"Ruhig","tr":"Sakin","es":"Suaves","id":"Tenang","ur":"ہلکی"},"Levendig":{"en":"Lively","ar":"حيوية","fr":"Dynamiques","de":"Lebhaft","tr":"Canlı","es":"Dinámicas","id":"Dinamis","ur":"نمایاں"},"Je keuze geldt meteen voor alle kaarten van dit profiel.":{"en":"Your choice applies immediately to all cards on this profile.","ar":"يسري اختيارك فورًا على جميع بطاقات هذا الملف الشخصي.","fr":"Votre choix s’applique immédiatement à toutes les cartes de ce profil.","de":"Deine Wahl gilt sofort für alle Karten dieses Profils.","tr":"Seçiminiz bu profilin tüm kartlarına hemen uygulanır.","es":"Tu elección se aplica de inmediato a todas las tarjetas de este perfil.","id":"Pilihanmu langsung berlaku untuk semua kartu di profil ini.","ur":"آپ کا انتخاب اس پروفائل کے تمام کارڈز پر فوراً لاگو ہوگا۔"},"Dit apparaat staat op minder beweging. Je kaarten blijven hier stil.":{"en":"Reduced motion is enabled on this device. Your cards stay still here.","ar":"تقليل الحركة مفعّل على هذا الجهاز. ستبقى بطاقاتك ثابتة هنا.","fr":"La réduction des animations est activée sur cet appareil. Vos cartes restent fixes ici.","de":"Auf diesem Gerät ist „Bewegung reduzieren“ aktiv. Deine Karten bleiben hier unbewegt.","tr":"Bu cihazda hareket azaltma açık. Kartlarınız burada hareketsiz kalır.","es":"Este dispositivo tiene activada la reducción de movimiento. Tus tarjetas se mantienen estáticas aquí.","id":"Gerakan dikurangi di perangkat ini. Kartu di sini tetap diam.","ur":"اس آلے پر حرکت کم کرنے کی ترتیب فعال ہے۔ یہاں آپ کے کارڈز ساکن رہیں گے۔"},"Aan":{"en":"On","ar":"مفعل","fr":"Activé","de":"Ein","tr":"Açık","es":"Activado","id":"Aktif","ur":"چالو"},"Instellen":{"en":"Set up","ar":"إعداد","fr":"Configurer","de":"Einrichten","tr":"Kur","es":"Configurar","id":"Atur","ur":"ترتیب دیں"},"Geen modules actief in deze categorie.":{"en":"No active modules in this category.","ar":"لا توجد وحدات نشطة في هذه الفئة.","fr":"Aucun module actif dans cette catégorie.","de":"Keine aktiven Module in dieser Kategorie.","tr":"Bu kategoride etkin modül yok.","es":"No hay módulos activos en esta categoría.","id":"Tidak ada modul aktif di kategori ini.","ur":"اس زمرے میں کوئی فعال ماڈیول نہیں۔"},"Adhan":{"en":"Adhan","ar":"الأذان","fr":"Adhan","de":"Adhan","tr":"Ezan","es":"Adhan","id":"Azan","ur":"اذان"},"Iqama":{"en":"Iqama","ar":"الإقامة","fr":"Iqama","de":"Iqama","tr":"Kamet","es":"Iqama","id":"Ikamah","ur":"اقامت"},"Fajr":{"en":"Fajr","ar":"الفجر","fr":"Fajr","de":"Fajr","tr":"Sabah","es":"Fajr","id":"Subuh","ur":"فجر"},"Shoeroeq":{"en":"Sunrise","ar":"الشروق","fr":"Lever du soleil","de":"Sonnenaufgang","tr":"Güneş","es":"Amanecer","id":"Terbit matahari","ur":"طلوع آفتاب"},"Dhuhr":{"en":"Dhuhr","ar":"الظهر","fr":"Dhuhr","de":"Dhuhr","tr":"Öğle","es":"Dhuhr","id":"Zuhur","ur":"ظہر"},"Asr":{"en":"Asr","ar":"العصر","fr":"Asr","de":"Asr","tr":"İkindi","es":"Asr","id":"Asar","ur":"عصر"},"Maghrib":{"en":"Maghrib","ar":"المغرب","fr":"Maghrib","de":"Maghrib","tr":"Akşam","es":"Maghrib","id":"Magrib","ur":"مغرب"},"Isha":{"en":"Isha","ar":"العشاء","fr":"Isha","de":"Isha","tr":"Yatsı","es":"Isha","id":"Isya","ur":"عشاء"},"Jumu’ah":{"en":"Jumu’ah","ar":"الجمعة","fr":"Jumu’ah","de":"Freitagsgebet","tr":"Cuma","es":"Jumu’ah","id":"Jumat","ur":"جمعہ"},"Jumu’a":{"en":"Jumu’ah","ar":"الجمعة","fr":"Jumu’ah","de":"Freitagsgebet","tr":"Cuma","es":"Jumu’ah","id":"Jumat","ur":"جمعہ"},"Laatste derde":{"en":"Last third","ar":"الثلث الأخير","fr":"Dernier tiers","de":"Letztes Drittel","tr":"Son üçte bir","es":"Último tercio","id":"Sepertiga terakhir","ur":"آخری تہائی"},"Systeem":{"en":"System","ar":"النظام","fr":"Système","de":"System","tr":"Sistem","es":"Sistema","id":"Sistem","ur":"نظام"},"Prayer Journey":{"en":"Prayer Journey","ar":"رحلة الصلاة","fr":"Parcours des prières","de":"Gebetsübersicht","tr":"Namaz yolculuğu","es":"Jornada de oración","id":"Perjalanan salat","ur":"نماز کا سفر"},"Ramadan Command Center":{"en":"Ramadan Center","ar":"مركز رمضان","fr":"Centre Ramadan","de":"Ramadan-Zentrale","tr":"Ramazan merkezi","es":"Centro de Ramadán","id":"Pusat Ramadan","ur":"رمضان مرکز"},"Live Quran Radio":{"en":"Live Quran Radio","ar":"إذاعة القرآن المباشرة","fr":"Radio Coran en direct","de":"Koranradio live","tr":"Canlı Kur’an Radyosu","es":"Radio Corán en directo","id":"Radio Al-Qur’an Langsung","ur":"براہ راست قرآن ریڈیو"},"Quran Studio":{"en":"Quran Studio","ar":"استوديو القرآن","fr":"Studio Coran","de":"Koran-Studio","tr":"Kur’an stüdyosu","es":"Estudio del Corán","id":"Studio Al-Qur'an","ur":"قرآن اسٹوڈیو"},"Dagelijkse Hadith":{"en":"Daily hadith","ar":"حديث اليوم","fr":"Hadith du jour","de":"Hadith des Tages","tr":"Günün hadisi","es":"Hadiz diario","id":"Hadis harian","ur":"روزانہ حدیث"},"Family Focus":{"en":"Family Focus","ar":"تركيز الأسرة","fr":"Concentration familiale","de":"Familienfokus","tr":"Aile odağı","es":"Enfoque familiar","id":"Fokus keluarga","ur":"خاندانی توجہ"},"Islamitische kalender":{"en":"Islamic calendar","ar":"التقويم الهجري","fr":"Calendrier islamique","de":"Islamischer Kalender","tr":"Hicri takvim","es":"Calendario islámico","id":"Kalender Islam","ur":"اسلامی کیلنڈر"},"Tasbih & Dhikr":{"en":"Tasbih & Dhikr","ar":"التسبيح والذكر","fr":"Tasbih et dhikr","de":"Tasbih & Dhikr","tr":"Tesbih ve zikir","es":"Tasbih y dhikr","id":"Tasbih & zikir","ur":"تسبیح اور ذکر"},"Family Salah Tracker":{"en":"Family prayer tracker","ar":"متابعة صلاة الأسرة","fr":"Suivi des prières","de":"Familien-Gebetstracker","tr":"Aile namaz takibi","es":"Registro familiar de oración","id":"Pelacak salat keluarga","ur":"خاندانی نماز کا ریکارڈ"},"Dua Library":{"en":"Dua library","ar":"مكتبة الأدعية","fr":"Bibliothèque de douas","de":"Dua-Bibliothek","tr":"Dua kütüphanesi","es":"Biblioteca de duas","id":"Pustaka doa","ur":"دعاؤں کی لائبریری"},"Tahajjud Planner":{"en":"Tahajjud planner","ar":"منظم التهجد","fr":"Planificateur Tahajjud","de":"Tahajjud-Planer","tr":"Teheccüd planlayıcı","es":"Planificador de Tahajjud","id":"Perencana tahajud","ur":"تہجد کا منصوبہ"},"Prayer Atmosphere":{"en":"Prayer atmosphere","ar":"أجواء الصلاة","fr":"Ambiance de prière","de":"Gebetsatmosphäre","tr":"Namaz atmosferi","es":"Ambiente de oración","id":"Suasana salat","ur":"نماز کا ماحول"},"Hifz Academy":{"en":"Hifz Academy","ar":"أكاديمية الحفظ","fr":"Académie Hifz","de":"Hifz-Akademie","tr":"Hafızlık akademisi","es":"Academia Hifz","id":"Akademi tahfiz","ur":"حفظ اکیڈمی"},"NoorHub Kids":{"en":"NoorHub Kids","ar":"NoorHub للأطفال","fr":"NoorHub Enfants","de":"NoorHub Kinder","tr":"NoorHub Çocuk","es":"NoorHub Infantil","id":"NoorHub Anak","ur":"NoorHub بچے"},"Jumu'ah Experience":{"en":"Friday experience","ar":"برنامج الجمعة","fr":"Le vendredi","de":"Freitagsprogramm","tr":"Cuma programı","es":"Experiencia del viernes","id":"Program Jumat","ur":"جمعہ پروگرام"},"Sunnah Fasting Planner":{"en":"Sunnah fasting planner","ar":"منظم صيام السنة","fr":"Planificateur de jeûne sunnah","de":"Sunna-Fastenplaner","tr":"Sünnet oruç planı","es":"Planificador de ayuno sunna","id":"Perencana puasa sunah","ur":"مسنون روزوں کا منصوبہ"},"Zakat Center":{"en":"Zakat center","ar":"مركز الزكاة","fr":"Centre Zakat","de":"Zakat-Zentrale","tr":"Zekât merkezi","es":"Centro de Zakat","id":"Pusat zakat","ur":"زکوٰۃ مرکز"},"Ayah of the Day":{"en":"Ayah of the day","ar":"آية اليوم","fr":"Verset du jour","de":"Vers des Tages","tr":"Günün ayeti","es":"Aleya del día","id":"Ayat hari ini","ur":"آج کی آیت"},"Control Center":{"en":"Control center","ar":"مركز التحكم","fr":"Centre de contrôle","de":"Kontrollzentrum","tr":"Kontrol merkezi","es":"Centro de control","id":"Pusat kontrol","ur":"کنٹرول سینٹر"},"Uitgebreide kaart":{"en":"Detailed card","ar":"بطاقة مفصلة","fr":"Carte détaillée","de":"Detailkarte","tr":"Ayrıntılı kart","es":"Tarjeta detallada","id":"Kartu terperinci","ur":"تفصیلی کارڈ"},"Automatische adhan":{"en":"Automatic adhan","ar":"الأذان التلقائي","fr":"Adhan automatique","de":"Automatischer Adhan","tr":"Otomatik ezan","es":"Adhan automático","id":"Azan otomatis","ur":"خودکار اذان"},"Ramadan actief":{"en":"Ramadan active","ar":"رمضان نشط","fr":"Ramadan actif","de":"Ramadan aktiv","tr":"Ramazan etkin","es":"Ramadán activo","id":"Ramadan aktif","ur":"رمضان فعال"},"Buiten Ramadan / niet bevestigd":{"en":"Outside Ramadan / unconfirmed","ar":"خارج رمضان / غير مؤكد","fr":"Hors Ramadan / non confirmé","de":"Außerhalb Ramadan / unbestätigt","tr":"Ramazan dışı / doğrulanmadı","es":"Fuera de Ramadán / sin confirmar","id":"Di luar Ramadan / belum dikonfirmasi","ur":"رمضان کے باہر / غیر مصدقہ"},"Einde suhoor / Fajr":{"en":"End of suhoor / Fajr","ar":"نهاية السحور / الفجر","fr":"Fin du suhoor / Fajr","de":"Suhoor-Ende / Fajr","tr":"Sahur sonu / Sabah","es":"Fin del suhoor / Fajr","id":"Akhir sahur / Subuh","ur":"سحری کا اختتام / فجر"},"Iftar / Maghrib":{"en":"Iftar / Maghrib","ar":"الإفطار / المغرب","fr":"Iftar / Maghrib","de":"Iftar / Maghrib","tr":"İftar / Akşam","es":"Iftar / Maghrib","id":"Berbuka / Magrib","ur":"افطار / مغرب"},"Wekroep":{"en":"Wake-up call","ar":"نداء الاستيقاظ","fr":"Appel de réveil","de":"Weckruf","tr":"Uyandırma çağrısı","es":"Aviso de despertar","id":"Panggilan bangun","ur":"بیداری کی آواز"},"Suhoorwekker":{"en":"Suhoor alarm","ar":"منبه السحور","fr":"Réveil suhoor","de":"Suhoor-Wecker","tr":"Sahur alarmı","es":"Alarma de suhoor","id":"Alarm sahur","ur":"سحری الارم"},"Wekroep testen":{"en":"Test wake-up call","ar":"اختبار نداء الاستيقاظ","fr":"Tester le réveil","de":"Weckruf testen","tr":"Uyandırmayı dene","es":"Probar aviso","id":"Uji panggilan bangun","ur":"بیداری کی آواز آزمائیں"},"Wekker instellen":{"en":"Set alarm","ar":"ضبط المنبه","fr":"Régler le réveil","de":"Wecker einstellen","tr":"Alarmı ayarla","es":"Configurar alarma","id":"Atur alarm","ur":"الارم سیٹ کریں"},"Kaart laden…":{"en":"Loading card…","ar":"جارٍ تحميل البطاقة…","fr":"Chargement de la carte…","de":"Karte wird geladen…","tr":"Kart yükleniyor…","es":"Cargando tarjeta…","id":"Memuat kartu…","ur":"کارڈ لوڈ ہو رہا ہے…"},"TV-blokkade actief":{"en":"TV lock active","ar":"حظر التلفاز نشط","fr":"Blocage TV actif","de":"TV-Sperre aktiv","tr":"TV engeli etkin","es":"Bloqueo de TV activo","id":"Blokir TV aktif","ur":"ٹی وی لاک فعال"},"TV-blokkade uit":{"en":"TV lock off","ar":"حظر التلفاز متوقف","fr":"Blocage TV désactivé","de":"TV-Sperre aus","tr":"TV engeli kapalı","es":"Bloqueo de TV desactivado","id":"Blokir TV nonaktif","ur":"ٹی وی لاک بند"},"Nog geen TV gekoppeld":{"en":"No TV linked yet","ar":"لم يتم ربط تلفاز بعد","fr":"Aucune TV liée","de":"Noch kein TV verbunden","tr":"Henüz TV bağlanmadı","es":"Aún no hay TV vinculada","id":"Belum ada TV terhubung","ur":"ابھی ٹی وی منسلک نہیں"},"TV blokkeren":{"en":"Lock TV","ar":"حظر التلفاز","fr":"Bloquer la TV","de":"TV sperren","tr":"TV’yi engelle","es":"Bloquear TV","id":"Blokir TV","ur":"ٹی وی لاک کریں"},"Automatisch rond gebed":{"en":"Automatic around prayers","ar":"تلقائي حول الصلاة","fr":"Automatique autour des prières","de":"Automatisch zur Gebetszeit","tr":"Namaz vakti otomatik","es":"Automático durante la oración","id":"Otomatis saat salat","ur":"نماز کے وقت خودکار"},"Telling":{"en":"Count","ar":"العدد","fr":"Compteur","de":"Zähler","tr":"Sayaç","es":"Contador","id":"Hitungan","ur":"گنتی"},"Reset":{"en":"Reset","ar":"إعادة تعيين","fr":"Réinitialiser","de":"Zurücksetzen","tr":"Sıfırla","es":"Reiniciar","id":"Atur ulang","ur":"ری سیٹ"},"Persoonlijk doel":{"en":"Personal goal","ar":"الهدف الشخصي","fr":"Objectif personnel","de":"Persönliches Ziel","tr":"Kişisel hedef","es":"Objetivo personal","id":"Target pribadi","ur":"ذاتی ہدف"},"Voor het eten":{"en":"Before eating","ar":"قبل الطعام","fr":"Avant de manger","de":"Vor dem Essen","tr":"Yemekten önce","es":"Antes de comer","id":"Sebelum makan","ur":"کھانے سے پہلے"},"Bij het opstaan":{"en":"Upon waking","ar":"عند الاستيقاظ","fr":"Au réveil","de":"Beim Aufwachen","tr":"Uyanınca","es":"Al despertar","id":"Saat bangun","ur":"جاگنے پر"},"Kennis":{"en":"Knowledge","ar":"العلم","fr":"Savoir","de":"Wissen","tr":"İlim","es":"Conocimiento","id":"Ilmu","ur":"علم"},"Tahajjud-wekker":{"en":"Tahajjud alarm","ar":"منبّه التهجد","fr":"Réveil de Tahajjud","de":"Tahajjud-Wecker","tr":"Teheccüd alarmı","es":"Alarma de Tahajjud","id":"Alarm tahajud","ur":"تہجد کا الارم"},"Start laatste derde van de nacht (Mawaqit)":{"en":"Start of the last third of the night (Mawaqit)","ar":"بداية الثلث الأخير من الليل (Mawaqit)","fr":"Début du dernier tiers de la nuit (Mawaqit)","de":"Beginn des letzten Nachtdrittels (Mawaqit)","tr":"Gecenin son üçte birinin başlangıcı (Mawaqit)","es":"Inicio del último tercio de la noche (Mawaqit)","id":"Awal sepertiga malam terakhir (Mawaqit)","ur":"رات کی آخری تہائی کا آغاز (Mawaqit)"},"Scène:":{"en":"Scene:","ar":"المشهد:","fr":"Scène :","de":"Szene:","tr":"Sahne:","es":"Escena:","id":"Adegan:","ur":"منظر:"},"Niet ingesteld":{"en":"Not configured","ar":"غير مضبوط","fr":"Non configuré","de":"Nicht eingerichtet","tr":"Ayarlanmadı","es":"No configurado","id":"Belum diatur","ur":"ترتیب نہیں دی گئی"},"Lichtscène bij gebed":{"en":"Prayer lighting scene","ar":"إضاءة الصلاة","fr":"Éclairage de prière","de":"Gebetslichtszene","tr":"Namaz ışık sahnesi","es":"Iluminación de oración","id":"Adegan lampu salat","ur":"نماز کی روشنی"},"Scène kiezen":{"en":"Choose scene","ar":"اختر المشهد","fr":"Choisir une scène","de":"Szene wählen","tr":"Sahne seç","es":"Elegir escena","id":"Pilih adegan","ur":"منظر منتخب کریں"},"Soera of leerdoel":{"en":"Surah or learning goal","ar":"السورة أو هدف الحفظ","fr":"Sourate ou objectif","de":"Sure oder Lernziel","tr":"Sure veya öğrenme hedefi","es":"Sura u objetivo","id":"Surah atau target belajar","ur":"سورہ یا سیکھنے کا ہدف"},"Bijvoorbeeld Al-Mulk 1–5":{"en":"For example Al-Mulk 1–5","ar":"مثلاً الملك ١–٥","fr":"Par exemple Al-Mulk 1–5","de":"Zum Beispiel Al-Mulk 1–5","tr":"Örneğin Mülk 1–5","es":"Por ejemplo Al-Mulk 1–5","id":"Misalnya Al-Mulk 1–5","ur":"مثلاً الملک ۱–۵"},"Afgeronde oefensessies":{"en":"Completed practice sessions","ar":"جلسات التدريب المكتملة","fr":"Séances terminées","de":"Abgeschlossene Übungen","tr":"Tamamlanan çalışmalar","es":"Sesiones completadas","id":"Sesi latihan selesai","ur":"مکمل مشقیں"},"+ sessie":{"en":"+ session","ar":"+ جلسة","fr":"+ séance","de":"+ Einheit","tr":"+ oturum","es":"+ sesión","id":"+ sesi","ur":"+ نشست"},"− sessie":{"en":"− session","ar":"− جلسة","fr":"− séance","de":"− Einheit","tr":"− oturum","es":"− sesión","id":"− sesi","ur":"− نشست"},"Naar Koran":{"en":"Go to Quran","ar":"إلى القرآن","fr":"Aller au Coran","de":"Zum Koran","tr":"Kur’an’a git","es":"Ir al Corán","id":"Ke Al-Qur'an","ur":"قرآن پر جائیں"},"Kies een Arabische letter.":{"en":"Choose an Arabic letter.","ar":"اختر حرفًا عربيًا.","fr":"Choisissez une lettre arabe.","de":"Wähle einen arabischen Buchstaben.","tr":"Bir Arapça harf seçin.","es":"Elige una letra árabe.","id":"Pilih huruf Arab.","ur":"ایک عربی حرف منتخب کریں۔"},"Volgende Jumu’ah":{"en":"Next Jumu’ah","ar":"الجمعة القادمة","fr":"Prochaine Jumu’ah","de":"Nächstes Freitagsgebet","tr":"Sonraki Cuma","es":"Próximo Jumu’ah","id":"Jumat berikutnya","ur":"اگلا جمعہ"},"Koran-speler openen":{"en":"Open Quran player","ar":"فتح مشغل القرآن","fr":"Ouvrir le lecteur Coran","de":"Koran-Player öffnen","tr":"Kur’an oynatıcısını aç","es":"Abrir reproductor del Corán","id":"Buka pemutar Al-Qur'an","ur":"قرآن پلیئر کھولیں"},"Geen aanbevolen vastendag":{"en":"Not a recommended fasting day","ar":"ليس يوم صيام مستحب","fr":"Pas un jour de jeûne recommandé","de":"Kein empfohlener Fastentag","tr":"Önerilen oruç günü değil","es":"No es día de ayuno recomendado","id":"Bukan hari puasa anjuran","ur":"مستحب روزے کا دن نہیں"},"Hijri-datum ontbreekt":{"en":"Hijri date missing","ar":"التاريخ الهجري مفقود","fr":"Date hégirienne manquante","de":"Hidschra-Datum fehlt","tr":"Hicri tarih eksik","es":"Falta fecha hégira","id":"Tanggal Hijriah tidak ada","ur":"ہجری تاریخ موجود نہیں"},"Mogelijke aanbevolen vastendag":{"en":"Possible recommended fasting day","ar":"يوم صيام مستحب محتمل","fr":"Jour de jeûne recommandé possible","de":"Möglicher empfohlener Fastentag","tr":"Muhtemel sünnet oruç günü","es":"Posible día de ayuno recomendado","id":"Kemungkinan hari puasa anjuran","ur":"ممکنہ مستحب روزے کا دن"},"Geen standaard vastenindicatie vandaag":{"en":"No usual fasting indication today","ar":"لا توجد إشارة صيام معتادة اليوم","fr":"Pas d’indication habituelle de jeûne aujourd’hui","de":"Heute kein üblicher Fastenhinweis","tr":"Bugün olağan oruç önerisi yok","es":"Sin indicación habitual de ayuno hoy","id":"Tidak ada indikasi puasa umum hari ini","ur":"آج روزے کا عمومی اشارہ نہیں"},"✓ Vandaag geregistreerd":{"en":"✓ Recorded today","ar":"✓ تم التسجيل اليوم","fr":"✓ Enregistré aujourd’hui","de":"✓ Heute erfasst","tr":"✓ Bugün kaydedildi","es":"✓ Registrado hoy","id":"✓ Tercatat hari ini","ur":"✓ آج درج ہوا"},"Vandaag vasten registreren":{"en":"Record fasting today","ar":"سجل صيام اليوم","fr":"Enregistrer le jeûne du jour","de":"Heutiges Fasten erfassen","tr":"Bugünkü orucu kaydet","es":"Registrar ayuno de hoy","id":"Catat puasa hari ini","ur":"آج کا روزہ درج کریں"},"Spaargeld":{"en":"Savings","ar":"المدخرات","fr":"Épargne","de":"Ersparnisse","tr":"Birikimler","es":"Ahorros","id":"Tabungan","ur":"بچت"},"Goud/zilverwaarde":{"en":"Gold/silver value","ar":"قيمة الذهب والفضة","fr":"Valeur or/argent","de":"Gold-/Silberwert","tr":"Altın/gümüş değeri","es":"Valor de oro/plata","id":"Nilai emas/perak","ur":"سونے چاندی کی مالیت"},"Overige relevante bezittingen":{"en":"Other relevant assets","ar":"أصول أخرى ذات صلة","fr":"Autres biens concernés","de":"Sonstige relevante Vermögenswerte","tr":"Diğer ilgili varlıklar","es":"Otros bienes pertinentes","id":"Aset relevan lainnya","ur":"دیگر متعلقہ اثاثے"},"Direct aftrekbare schuld":{"en":"Immediately deductible debt","ar":"الديون القابلة للخصم فورًا","fr":"Dette immédiatement déductible","de":"Direkt abzugsfähige Schulden","tr":"Doğrudan düşülebilir borç","es":"Deuda deducible inmediata","id":"Utang yang dapat langsung dikurangkan","ur":"فوری قابل کٹوتی قرض"},"Eigen nisab":{"en":"Your nisab","ar":"النصاب الخاص بك","fr":"Votre nisab","de":"Eigener Nisab","tr":"Kendi nisabınız","es":"Tu nisab","id":"Nisab Anda","ur":"آپ کا نصاب"},"Indicatieve zakat (2,5%)":{"en":"Indicative zakat (2.5%)","ar":"زكاة تقديرية (٢٫٥٪)","fr":"Zakat indicative (2,5 %)","de":"Unverbindliche Zakat (2,5 %)","tr":"Tahmini zekât (%2,5)","es":"Zakat orientativo (2,5 %)","id":"Perkiraan zakat (2,5%)","ur":"تخمینی زکوٰۃ (۲٫۵٪)"},"Voer nisab in":{"en":"Enter nisab","ar":"أدخل النصاب","fr":"Saisissez le nisab","de":"Nisab eingeben","tr":"Nisap girin","es":"Introduce el nisab","id":"Masukkan nisab","ur":"نصاب درج کریں"},"Valuta":{"en":"Currency","ar":"العملة","fr":"Devise","de":"Währung","tr":"Para birimi","es":"Moneda","id":"Mata uang","ur":"کرنسی"},"Testgeluid":{"en":"Test sound","ar":"صوت الاختبار","fr":"Son de test","de":"Testton","tr":"Test sesi","es":"Sonido de prueba","id":"Suara uji","ur":"آزمائشی آواز"},"Stop":{"en":"Stop","ar":"إيقاف","fr":"Arrêter","de":"Stopp","tr":"Durdur","es":"Detener","id":"Hentikan","ur":"بند کریں"},"Speakers":{"en":"Speakers","ar":"مكبرات الصوت","fr":"Enceintes","de":"Lautsprecher","tr":"Hoparlörler","es":"Altavoces","id":"Speaker","ur":"اسپیکرز"},"Beschikbaar":{"en":"Available","ar":"متاح","fr":"Disponible","de":"Verfügbar","tr":"Kullanılabilir","es":"Disponible","id":"Tersedia","ur":"دستیاب"},"beschikbaar":{"en":"available","ar":"متاح","fr":"disponible","de":"verfügbar","tr":"kullanılabilir","es":"disponible","id":"tersedia","ur":"دستیاب"},"Moskee instellen":{"en":"Set up mosque","ar":"إعداد المسجد","fr":"Configurer la mosquée","de":"Moschee einrichten","tr":"Cami ayarla","es":"Configurar mezquita","id":"Atur masjid","ur":"مسجد ترتیب دیں"},"Hijri ontbreekt":{"en":"Hijri missing","ar":"الهجري غير متاح","fr":"Hijri manquant","de":"Hidschra fehlt","tr":"Hicri eksik","es":"Falta fecha hégira","id":"Hijriah tidak ada","ur":"ہجری تاریخ غائب"},"TV selecteren":{"en":"Select TV","ar":"اختر التلفاز","fr":"Sélectionner la TV","de":"TV auswählen","tr":"TV seç","es":"Seleccionar TV","id":"Pilih TV","ur":"ٹی وی منتخب کریں"},"Scène selecteren":{"en":"Select scene","ar":"اختر المشهد","fr":"Sélectionner une scène","de":"Szene auswählen","tr":"Sahne seç","es":"Seleccionar escena","id":"Pilih adegan","ur":"منظر منتخب کریں"},"Speakers selecteren":{"en":"Select speakers","ar":"اختر مكبرات الصوت","fr":"Sélectionner les enceintes","de":"Lautsprecher auswählen","tr":"Hoparlör seç","es":"Seleccionar altavoces","id":"Pilih speaker","ur":"اسپیکرز منتخب کریں"},"Audio instellen":{"en":"Set up audio","ar":"إعداد الصوت","fr":"Configurer l’audio","de":"Audio einrichten","tr":"Sesi ayarla","es":"Configurar audio","id":"Atur audio","ur":"آڈیو ترتیب دیں"},"Jouw abonnement:":{"en":"Your subscription:","ar":"اشتراكك:","fr":"Votre abonnement :","de":"Dein Abonnement:","tr":"Aboneliğiniz:","es":"Tu suscripción:","id":"Langganan Anda:","ur":"آپ کی رکنیت:"},"JOUW ABONNEMENT":{"en":"YOUR SUBSCRIPTION","ar":"اشتراكك","fr":"VOTRE ABONNEMENT","de":"DEIN ABONNEMENT","tr":"ABONELİĞİNİZ","es":"TU SUSCRIPCIÓN","id":"LANGGANAN ANDA","ur":"آپ کی رکنیت"},"Bekijk abonnementen":{"en":"View plans","ar":"عرض الاشتراكات","fr":"Voir les offres","de":"Abos ansehen","tr":"Paketleri görüntüle","es":"Ver planes","id":"Lihat paket","ur":"پیکیجز دیکھیں"},"Gratis basispakket":{"en":"Free basic plan","ar":"الباقة الأساسية المجانية","fr":"Offre de base gratuite","de":"Kostenloses Basispaket","tr":"Ücretsiz temel paket","es":"Plan básico gratuito","id":"Paket dasar gratis","ur":"مفت بنیادی پیکیج"},"Licentie actief":{"en":"License active","ar":"الترخيص نشط","fr":"Licence active","de":"Lizenz aktiv","tr":"Lisans etkin","es":"Licencia activa","id":"Lisensi aktif","ur":"لائسنس فعال"},"Licentie verlopen — Basic actief":{"en":"License expired — Basic active","ar":"انتهى الترخيص — Basic نشط","fr":"Licence expirée — Basic actif","de":"Lizenz abgelaufen — Basic aktiv","tr":"Lisans süresi doldu — Basic etkin","es":"Licencia caducada — Basic activo","id":"Lisensi kedaluwarsa — Basic aktif","ur":"لائسنس ختم — Basic فعال"},"Ongeldige licentie — Basic actief":{"en":"Invalid license — Basic active","ar":"ترخيص غير صالح — Basic نشط","fr":"Licence invalide — Basic actif","de":"Ungültige Lizenz — Basic aktiv","tr":"Geçersiz lisans — Basic etkin","es":"Licencia no válida — Basic activo","id":"Lisensi tidak valid — Basic aktif","ur":"غلط لائسنس — Basic فعال"},"Gesimuleerd abonnement":{"en":"Simulated subscription","ar":"اشتراك تجريبي","fr":"Abonnement simulé","de":"Simuliertes Abo","tr":"Örnek abonelik","es":"Suscripción simulada","id":"Langganan simulasi","ur":"فرضی رکنیت"},"Jouw pakket":{"en":"Your plan","ar":"باقتك","fr":"Votre offre","de":"Dein Paket","tr":"Paketiniz","es":"Tu plan","id":"Paket Anda","ur":"آپ کا پیکیج"},"/ maand":{"en":"/ month","ar":"/ شهر","fr":"/ mois","de":"/ Monat","tr":"/ ay","es":"/ mes","id":"/ bulan","ur":"/ ماہ"},"6 standaardthema’s":{"en":"6 standard themes","ar":"٦ سمات أساسية","fr":"6 thèmes standard","de":"6 Standardthemen","tr":"6 standart tema","es":"6 temas estándar","id":"6 tema standar","ur":"۶ معیاری تھیمز"},"Eigen kleuren en 3 Signature-thema’s":{"en":"Custom colors and 3 Signature themes","ar":"ألوان مخصصة و٣ سمات Signature","fr":"Couleurs personnalisées et 3 thèmes Signature","de":"Eigene Farben und 3 Signature-Themen","tr":"Özel renkler ve 3 Signature teması","es":"Colores propios y 3 temas Signature","id":"Warna khusus dan 3 tema Signature","ur":"ذاتی رنگ اور ۳ Signature تھیمز"},"Eigen kleuren zijn beschikbaar met Plus en Family.":{"en":"Custom colors are available with Plus and Family.","ar":"الألوان المخصصة متاحة مع Plus وFamily.","fr":"Les couleurs personnalisées sont disponibles avec Plus et Family.","de":"Eigene Farben sind mit Plus und Family verfügbar.","tr":"Özel renkler Plus ve Family ile kullanılabilir.","es":"Los colores propios están disponibles con Plus y Family.","id":"Warna khusus tersedia dengan Plus dan Family.","ur":"ذاتی رنگ Plus اور Family میں دستیاب ہیں۔"},"Huidige demo":{"en":"Current demo","ar":"العرض الحالي","fr":"Démo actuelle","de":"Aktuelle Demo","tr":"Mevcut demo","es":"Demo actual","id":"Demo saat ini","ur":"موجودہ ڈیمو"},"Probeer Basic":{"en":"Try Basic","ar":"جرّب Basic","fr":"Essayer Basic","de":"Basic testen","tr":"Basic’i dene","es":"Probar Basic","id":"Coba Basic","ur":"Basic آزمائیں"},"Probeer Plus":{"en":"Try Plus","ar":"جرّب Plus","fr":"Essayer Plus","de":"Plus testen","tr":"Plus’ı dene","es":"Probar Plus","id":"Coba Plus","ur":"Plus آزمائیں"},"Probeer Family":{"en":"Try Family","ar":"جرّب Family","fr":"Essayer Family","de":"Family testen","tr":"Family’yi dene","es":"Probar Family","id":"Coba Family","ur":"Family آزمائیں"},"Installatie-ID":{"en":"Installation ID","ar":"معرف التثبيت","fr":"ID d’installation","de":"Installations-ID","tr":"Kurulum kimliği","es":"ID de instalación","id":"ID instalasi","ur":"تنصیب کی شناخت"},"Ondertekende licentiecode":{"en":"Signed license code","ar":"رمز الترخيص الموقّع","fr":"Code de licence signé","de":"Signierter Lizenzcode","tr":"İmzalı lisans kodu","es":"Código de licencia firmado","id":"Kode lisensi bertanda tangan","ur":"دستخط شدہ لائسنس کوڈ"},"Plak je licentiecode hier":{"en":"Paste your license code here","ar":"ألصق رمز الترخيص هنا","fr":"Collez votre code ici","de":"Lizenzcode hier einfügen","tr":"Lisans kodunu buraya yapıştırın","es":"Pega tu código aquí","id":"Tempel kode lisensi di sini","ur":"لائسنس کوڈ یہاں پیسٹ کریں"},"Terug naar Basic":{"en":"Return to Basic","ar":"العودة إلى Basic","fr":"Revenir à Basic","de":"Zurück zu Basic","tr":"Basic’e dön","es":"Volver a Basic","id":"Kembali ke Basic","ur":"Basic پر واپس جائیں"},"Naar modulebeheer":{"en":"Manage modules","ar":"إدارة الوحدات","fr":"Gérer les modules","de":"Module verwalten","tr":"Modülleri yönet","es":"Gestionar módulos","id":"Kelola modul","ur":"ماڈیولز کا انتظام"},"Moskee / gebedskalender":{"en":"Mosque / prayer calendar","ar":"المسجد / تقويم الصلاة","fr":"Mosquée / calendrier des prières","de":"Moschee / Gebetskalender","tr":"Cami / namaz takvimi","es":"Mezquita / calendario de oración","id":"Masjid / kalender salat","ur":"مسجد / نماز کیلنڈر"},"MAWAQIT installeren / documentatie":{"en":"Install MAWAQIT / documentation","ar":"تثبيت MAWAQIT / الوثائق","fr":"Installer MAWAQIT / documentation","de":"MAWAQIT installieren / Dokumentation","tr":"MAWAQIT kurulumu / belgeler","es":"Instalar MAWAQIT / documentación","id":"Pasang MAWAQIT / dokumentasi","ur":"MAWAQIT نصب کریں / دستاویزات"},"Tijden vernieuwen":{"en":"Refresh times","ar":"تحديث الأوقات","fr":"Actualiser les horaires","de":"Zeiten aktualisieren","tr":"Vakitleri yenile","es":"Actualizar horarios","id":"Perbarui waktu","ur":"اوقات تازہ کریں"},"Gebedstijden geladen":{"en":"Prayer times loaded","ar":"تم تحميل أوقات الصلاة","fr":"Horaires chargés","de":"Gebetszeiten geladen","tr":"Namaz vakitleri yüklendi","es":"Horarios cargados","id":"Waktu salat dimuat","ur":"نماز کے اوقات لوڈ ہوگئے"},"Hijri maand":{"en":"Hijri month","ar":"الشهر الهجري","fr":"Mois hégirien","de":"Hidschra-Monat","tr":"Hicri ay","es":"Mes hégira","id":"Bulan Hijriah","ur":"ہجری مہینہ"},"Hijri dag":{"en":"Hijri day","ar":"اليوم الهجري","fr":"Jour hégirien","de":"Hidschra-Tag","tr":"Hicri gün","es":"Día hégira","id":"Hari Hijriah","ur":"ہجری دن"},"Hijri jaar":{"en":"Hijri year","ar":"السنة الهجرية","fr":"Année hégirienne","de":"Hidschra-Jahr","tr":"Hicri yıl","es":"Año hégira","id":"Tahun Hijriah","ur":"ہجری سال"},"Automatisch via moskee":{"en":"Automatic via mosque","ar":"تلقائي عبر المسجد","fr":"Automatique via la mosquée","de":"Automatisch über Moschee","tr":"Cami üzerinden otomatik","es":"Automático por la mezquita","id":"Otomatis via masjid","ur":"مسجد کے ذریعے خودکار"},"Maak NoorHub van jou":{"en":"Make NoorHub yours","ar":"اجعل NoorHub خاصًا بك","fr":"Personnalisez NoorHub","de":"Gestalte dein NoorHub","tr":"NoorHub’ı kişiselleştir","es":"Personaliza NoorHub","id":"Personalisasi NoorHub","ur":"NoorHub کو اپنا بنائیں"},"Alle kaarten, modules en het wanddisplay":{"en":"All cards, modules and the wall display","ar":"جميع البطاقات والوحدات وشاشة الحائط","fr":"Toutes les cartes, modules et l’écran mural","de":"Alle Karten, Module und das Wanddisplay","tr":"Tüm kartlar, modüller ve duvar ekranı","es":"Todas las tarjetas, módulos y pantalla mural","id":"Semua kartu, modul dan layar dinding","ur":"تمام کارڈز، ماڈیولز اور دیواری اسکرین"},"Kies een kleurenpalet":{"en":"Choose a color palette","ar":"اختر لوحة ألوان","fr":"Choisissez une palette","de":"Farbpalette wählen","tr":"Renk paleti seçin","es":"Elige una paleta","id":"Pilih palet warna","ur":"رنگوں کا مجموعہ منتخب کریں"},"Signature collectie":{"en":"Signature collection","ar":"مجموعة Signature","fr":"Collection Signature","de":"Signature-Kollektion","tr":"Signature koleksiyonu","es":"Colección Signature","id":"Koleksi Signature","ur":"Signature مجموعہ"},"Weergave":{"en":"Display mode","ar":"وضع العرض","fr":"Mode d’affichage","de":"Darstellungsmodus","tr":"Görünüm modu","es":"Modo de pantalla","id":"Mode tampilan","ur":"ڈسپلے موڈ"},"Licht":{"en":"Light","ar":"فاتح","fr":"Clair","de":"Hell","tr":"Açık","es":"Claro","id":"Terang","ur":"روشن"},"Donker":{"en":"Dark","ar":"داكن","fr":"Sombre","de":"Dunkel","tr":"Koyu","es":"Oscuro","id":"Gelap","ur":"تاریک"},"licht":{"en":"light","ar":"فاتح","fr":"clair","de":"hell","tr":"açık","es":"claro","id":"terang","ur":"روشن"},"donker":{"en":"dark","ar":"داكن","fr":"sombre","de":"dunkel","tr":"koyu","es":"oscuro","id":"gelap","ur":"تاریک"},"Automatisch":{"en":"Automatic","ar":"تلقائي","fr":"Automatique","de":"Automatisch","tr":"Otomatik","es":"Automático","id":"Otomatis","ur":"خودکار"},"Eigen kleuren":{"en":"Custom colors","ar":"ألوان مخصصة","fr":"Couleurs personnalisées","de":"Eigene Farben","tr":"Özel renkler","es":"Colores propios","id":"Warna khusus","ur":"ذاتی رنگ"},"Hoofdkleur":{"en":"Primary color","ar":"اللون الأساسي","fr":"Couleur principale","de":"Hauptfarbe","tr":"Ana renk","es":"Color principal","id":"Warna utama","ur":"بنیادی رنگ"},"Accentkleur":{"en":"Accent color","ar":"لون التمييز","fr":"Couleur d’accent","de":"Akzentfarbe","tr":"Vurgu rengi","es":"Color de acento","id":"Warna aksen","ur":"نمایاں رنگ"},"Lichte achtergrond":{"en":"Light background","ar":"خلفية فاتحة","fr":"Fond clair","de":"Heller Hintergrund","tr":"Açık arka plan","es":"Fondo claro","id":"Latar terang","ur":"روشن پس منظر"},"Lichte kaarten":{"en":"Light cards","ar":"بطاقات فاتحة","fr":"Cartes claires","de":"Helle Karten","tr":"Açık kartlar","es":"Tarjetas claras","id":"Kartu terang","ur":"روشن کارڈز"},"Donkere achtergrond":{"en":"Dark background","ar":"خلفية داكنة","fr":"Fond sombre","de":"Dunkler Hintergrund","tr":"Koyu arka plan","es":"Fondo oscuro","id":"Latar gelap","ur":"تاریک پس منظر"},"Donkere kaarten":{"en":"Dark cards","ar":"بطاقات داكنة","fr":"Cartes sombres","de":"Dunkle Karten","tr":"Koyu kartlar","es":"Tarjetas oscuras","id":"Kartu gelap","ur":"تاریک کارڈز"},"Inbegrepen":{"en":"Included","ar":"مشمول","fr":"Inclus","de":"Enthalten","tr":"Dahil","es":"Incluido","id":"Termasuk","ur":"شامل"},"Thema opslaan":{"en":"Save theme","ar":"حفظ السمة","fr":"Enregistrer le thème","de":"Thema speichern","tr":"Temayı kaydet","es":"Guardar tema","id":"Simpan tema","ur":"تھیم محفوظ کریں"},"Standaard herstellen":{"en":"Restore defaults","ar":"استعادة الافتراضي","fr":"Rétablir les défauts","de":"Standard wiederherstellen","tr":"Varsayılanı geri yükle","es":"Restaurar valores iniciales","id":"Pulihkan bawaan","ur":"ڈیفالٹ بحال کریں"},"Annuleren":{"en":"Cancel","ar":"إلغاء","fr":"Annuler","de":"Abbrechen","tr":"İptal","es":"Cancelar","id":"Batal","ur":"منسوخ"},"Niet-opgeslagen wijzigingen":{"en":"Unsaved changes","ar":"تغييرات غير محفوظة","fr":"Modifications non enregistrées","de":"Ungespeicherte Änderungen","tr":"Kaydedilmemiş değişiklikler","es":"Cambios sin guardar","id":"Perubahan belum disimpan","ur":"غیر محفوظ تبدیلیاں"},"Opgeslagen":{"en":"Saved","ar":"تم الحفظ","fr":"Enregistré","de":"Gespeichert","tr":"Kaydedildi","es":"Guardado","id":"Tersimpan","ur":"محفوظ"},"Live voorvertoning":{"en":"Live preview","ar":"معاينة مباشرة","fr":"Aperçu en direct","de":"Live-Vorschau","tr":"Canlı önizleme","es":"Vista previa en vivo","id":"Pratinjau langsung","ur":"براہ راست پیش منظر"},"geen apparaatbediening":{"en":"no device control","ar":"دون تحكم بالأجهزة","fr":"aucune commande d’appareil","de":"keine Gerätesteuerung","tr":"cihaz kontrolü yok","es":"sin control de dispositivos","id":"tanpa kendali perangkat","ur":"آلات کنٹرول نہیں ہوتے"},"NOORHUB · VOLGEND GEBED":{"en":"NOORHUB · NEXT PRAYER","ar":"NOORHUB · الصلاة القادمة","fr":"NOORHUB · PROCHAINE PRIÈRE","de":"NOORHUB · NÄCHSTES GEBET","tr":"NOORHUB · SONRAKİ NAMAZ","es":"NOORHUB · PRÓXIMA ORACIÓN","id":"NOORHUB · SALAT BERIKUTNYA","ur":"NOORHUB · اگلی نماز"},"Gebedstijden":{"en":"Prayer times","ar":"أوقات الصلاة","fr":"Horaires de prière","de":"Gebetszeiten","tr":"Namaz vakitleri","es":"Horarios de oración","id":"Waktu salat","ur":"نماز کے اوقات"},"Nog tot Maghrib":{"en":"Until Maghrib","ar":"حتى المغرب","fr":"Jusqu’au Maghrib","de":"Bis Maghrib","tr":"Akşama kalan","es":"Hasta Maghrib","id":"Hingga Magrib","ur":"مغرب تک باقی"},"Dagelijkse inspiratie":{"en":"Daily inspiration","ar":"إلهام يومي","fr":"Inspiration quotidienne","de":"Tägliche Inspiration","tr":"Günlük ilham","es":"Inspiración diaria","id":"Inspirasi harian","ur":"روزانہ تحریک"},"Typografie en accenten":{"en":"Typography and accents","ar":"الخطوط والتفاصيل","fr":"Typographie et accents","de":"Typografie und Akzente","tr":"Tipografi ve vurgular","es":"Tipografía y acentos","id":"Tipografi dan aksen","ur":"خطوط اور رنگ"},"Moskee":{"en":"Mosque","ar":"المسجد","fr":"Mosquée","de":"Moschee","tr":"Cami","es":"Mezquita","id":"Masjid","ur":"مسجد"},"Naam van je NoorHub":{"en":"Name of your NoorHub","ar":"اسم NoorHub الخاص بك","fr":"Nom de votre NoorHub","de":"Name deines NoorHub","tr":"NoorHub adınız","es":"Nombre de tu NoorHub","id":"Nama NoorHub Anda","ur":"آپ کے NoorHub کا نام"},"Standaard volume (%)":{"en":"Default volume (%)","ar":"مستوى الصوت الافتراضي (٪)","fr":"Volume par défaut (%)","de":"Standardlautstärke (%)","tr":"Varsayılan ses (%)","es":"Volumen predeterminado (%)","id":"Volume bawaan (%)","ur":"ڈیفالٹ والیوم (%)"},"Testgeluid afspelen":{"en":"Play test sound","ar":"تشغيل صوت الاختبار","fr":"Jouer un son de test","de":"Testton abspielen","tr":"Test sesi çal","es":"Reproducir sonido de prueba","id":"Putar suara uji","ur":"آزمائشی آواز چلائیں"},"Adhan media-ID / audio-URL":{"en":"Adhan media ID / audio URL","ar":"معرف وسائط الأذان / رابط الصوت","fr":"ID média adhan / URL audio","de":"Adhan-Medien-ID / Audio-URL","tr":"Ezan medya kimliği / ses URL’si","es":"ID de medio adhan / URL de audio","id":"ID media azan / URL audio","ur":"اذان میڈیا شناخت / آڈیو یو آر ایل"},"Afzonderlijke Fajr-adhan":{"en":"Separate Fajr adhan","ar":"أذان فجر منفصل","fr":"Adhan Fajr distinct","de":"Separater Fajr-Adhan","tr":"Ayrı sabah ezanı","es":"Adhan de Fajr separado","id":"Azan Subuh terpisah","ur":"علیحدہ فجر اذان"},"Adhan testen":{"en":"Test adhan","ar":"اختبار الأذان","fr":"Tester l’adhan","de":"Adhan testen","tr":"Ezanı dene","es":"Probar adhan","id":"Uji azan","ur":"اذان آزمائیں"},"Ramadan & Tahajjud":{"en":"Ramadan & Tahajjud","ar":"رمضان والتهجد","fr":"Ramadan et Tahajjud","de":"Ramadan & Tahajjud","tr":"Ramazan ve teheccüd","es":"Ramadán y Tahajjud","id":"Ramadan & tahajud","ur":"رمضان اور تہجد"},"Automatisch via MAWAQIT":{"en":"Automatic via MAWAQIT","ar":"تلقائي عبر MAWAQIT","fr":"Automatique via MAWAQIT","de":"Automatisch über MAWAQIT","tr":"MAWAQIT üzerinden otomatik","es":"Automático por MAWAQIT","id":"Otomatis via MAWAQIT","ur":"MAWAQIT کے ذریعے خودکار"},"Uit / buiten Ramadan":{"en":"Off / outside Ramadan","ar":"متوقف / خارج رمضان","fr":"Désactivé / hors Ramadan","de":"Aus / außerhalb Ramadan","tr":"Kapalı / Ramazan dışı","es":"Desactivado / fuera de Ramadán","id":"Nonaktif / di luar Ramadan","ur":"بند / رمضان کے باہر"},"Handmatig Ramadan actief":{"en":"Manually mark Ramadan active","ar":"تفعيل رمضان يدويًا","fr":"Activer Ramadan manuellement","de":"Ramadan manuell aktiv","tr":"Ramazanı elle etkinleştir","es":"Activar Ramadán manualmente","id":"Aktifkan Ramadan manual","ur":"رمضان دستی فعال کریں"},"Eenmalige suhoorwekker":{"en":"One-time suhoor alarm","ar":"منبه سحور لمرة واحدة","fr":"Réveil suhoor unique","de":"Einmaliger Suhoor-Wecker","tr":"Tek seferlik sahur alarmı","es":"Alarma única de suhoor","id":"Alarm sahur sekali","ur":"ایک بار سحری الارم"},"Alleen tijdens Ramadan":{"en":"Only during Ramadan","ar":"خلال رمضان فقط","fr":"Uniquement pendant le Ramadan","de":"Nur während Ramadan","tr":"Yalnız Ramazanda","es":"Solo durante Ramadán","id":"Hanya selama Ramadan","ur":"صرف رمضان میں"},"Minuten vóór Fajr":{"en":"Minutes before Fajr","ar":"دقائق قبل الفجر","fr":"Minutes avant Fajr","de":"Minuten vor Fajr","tr":"Sabahtan önce dakika","es":"Minutos antes de Fajr","id":"Menit sebelum Subuh","ur":"فجر سے پہلے منٹ"},"Wekvolume (%)":{"en":"Alarm volume (%)","ar":"صوت المنبه (٪)","fr":"Volume du réveil (%)","de":"Wecklautstärke (%)","tr":"Alarm sesi (%)","es":"Volumen de alarma (%)","id":"Volume alarm (%)","ur":"الارم والیوم (%)"},"Arabische suhoor-oproep (URL)":{"en":"Arabic suhoor call (URL)","ar":"نداء السحور بالعربية (رابط)","fr":"Appel suhoor arabe (URL)","de":"Arabischer Suhoor-Ruf (URL)","tr":"Arapça sahur çağrısı (URL)","es":"Llamada árabe de suhoor (URL)","id":"Panggilan sahur Arab (URL)","ur":"عربی سحری کی آواز (URL)"},"Arabische TTS-entiteit":{"en":"Arabic TTS entity","ar":"كيان تحويل النص إلى كلام بالعربية","fr":"Entité TTS arabe","de":"Arabische TTS-Entität","tr":"Arapça TTS varlığı","es":"Entidad TTS árabe","id":"Entitas TTS Arab","ur":"عربی TTS ادارہ"},"Tahajjud wekroep":{"en":"Tahajjud wake-up call","ar":"نداء التهجد","fr":"Réveil Tahajjud","de":"Tahajjud-Weckruf","tr":"Teheccüd çağrısı","es":"Aviso de Tahajjud","id":"Panggilan tahajud","ur":"تہجد کی آواز"},"Tahajjud-audio (optioneel)":{"en":"Tahajjud audio (optional)","ar":"صوت التهجد (اختياري)","fr":"Audio Tahajjud (facultatif)","de":"Tahajjud-Audio (optional)","tr":"Teheccüd sesi (isteğe bağlı)","es":"Audio Tahajjud (opcional)","id":"Audio tahajud (opsional)","ur":"تہجد آڈیو (اختیاری)"},"Huisbediening":{"en":"Home controls","ar":"التحكم بالمنزل","fr":"Commandes de la maison","de":"Haussteuerung","tr":"Ev kontrolü","es":"Control del hogar","id":"Kontrol rumah","ur":"گھر کا کنٹرول"},"Televisie":{"en":"Television","ar":"التلفاز","fr":"Télévision","de":"Fernseher","tr":"Televizyon","es":"Televisión","id":"Televisi","ur":"ٹیلی ویژن"},"Statusgestuurd":{"en":"State-triggered","ar":"حسب حالة الجهاز","fr":"Selon l’état","de":"Zustandsgesteuert","tr":"Durum tetiklemeli","es":"Según el estado","id":"Berdasarkan status","ur":"حالت کے مطابق"},"TV blokkeren rond gebed":{"en":"Lock TV around prayer","ar":"حظر التلفاز حول الصلاة","fr":"Bloquer la TV autour de la prière","de":"TV zur Gebetszeit sperren","tr":"Namazda TV’yi engelle","es":"Bloquear TV durante oración","id":"Blokir TV saat salat","ur":"نماز کے وقت ٹی وی لاک"},"Minuten extra gebedsrust":{"en":"Extra minutes of prayer focus","ar":"دقائق إضافية للهدوء","fr":"Minutes supplémentaires de calme","de":"Zusätzliche Minuten Gebetsruhe","tr":"Ek namaz molası (dakika)","es":"Minutos extra de concentración","id":"Menit tambahan ketenangan salat","ur":"نماز کے سکون کے اضافی منٹ"},"Lichtscène bij adhan":{"en":"Lighting scene at adhan","ar":"مشهد إضاءة عند الأذان","fr":"Éclairage à l’adhan","de":"Lichtszene beim Adhan","tr":"Ezanda ışık sahnesi","es":"Iluminación al adhan","id":"Adegan lampu saat azan","ur":"اذان پر روشنی"},"Scène automatisch activeren":{"en":"Activate scene automatically","ar":"تفعيل المشهد تلقائيًا","fr":"Activer la scène automatiquement","de":"Szene automatisch aktivieren","tr":"Sahneyi otomatik etkinleştir","es":"Activar escena automáticamente","id":"Aktifkan adegan otomatis","ur":"منظر خودکار فعال کریں"},"Optionele actie":{"en":"Optional action","ar":"إجراء اختياري","fr":"Action facultative","de":"Optionale Aktion","tr":"İsteğe bağlı işlem","es":"Acción opcional","id":"Tindakan opsional","ur":"اختیاری عمل"},"Systeemstatus":{"en":"System status","ar":"حالة النظام","fr":"État du système","de":"Systemstatus","tr":"Sistem durumu","es":"Estado del sistema","id":"Status sistem","ur":"نظام کی حالت"},"Kalender:":{"en":"Calendar:","ar":"التقويم:","fr":"Calendrier :","de":"Kalender:","tr":"Takvim:","es":"Calendario:","id":"Kalender:","ur":"کیلنڈر:"},"Laatst gelezen:":{"en":"Last read:","ar":"آخر قراءة:","fr":"Dernière lecture :","de":"Zuletzt gelesen:","tr":"Son okuma:","es":"Última lectura:","id":"Terakhir dibaca:","ur":"آخری بار پڑھا:"},"Installatiewizard":{"en":"Setup wizard","ar":"معالج الإعداد","fr":"Assistant de configuration","de":"Einrichtungsassistent","tr":"Kurulum sihirbazı","es":"Asistente de configuración","id":"Panduan konfigurasi","ur":"تنصیب کا معاون"},"Vernieuwen":{"en":"Refresh","ar":"تحديث","fr":"Actualiser","de":"Aktualisieren","tr":"Yenile","es":"Actualizar","id":"Perbarui","ur":"تازہ کریں"},"Laatste acties":{"en":"Recent actions","ar":"آخر الإجراءات","fr":"Actions récentes","de":"Letzte Aktionen","tr":"Son işlemler","es":"Acciones recientes","id":"Tindakan terakhir","ur":"حالیہ اعمال"},"Geen acties geregistreerd.":{"en":"No actions recorded.","ar":"لم يتم تسجيل إجراءات.","fr":"Aucune action enregistrée.","de":"Keine Aktionen erfasst.","tr":"Kayıtlı işlem yok.","es":"No hay acciones registradas.","id":"Tidak ada tindakan tercatat.","ur":"کوئی عمل درج نہیں۔"},"Welkom":{"en":"Welcome","ar":"مرحبًا","fr":"Bienvenue","de":"Willkommen","tr":"Hoş geldiniz","es":"Bienvenida","id":"Selamat datang","ur":"خوش آمدید"},"Kies je speakers":{"en":"Choose your speakers","ar":"اختر مكبرات الصوت","fr":"Choisissez vos enceintes","de":"Lautsprecher auswählen","tr":"Hoparlörlerinizi seçin","es":"Elige tus altavoces","id":"Pilih speaker Anda","ur":"اپنے اسپیکرز منتخب کریں"},"Kies je modules":{"en":"Choose your modules","ar":"اختر وحداتك","fr":"Choisissez vos modules","de":"Module auswählen","tr":"Modüllerinizi seçin","es":"Elige tus módulos","id":"Pilih modul Anda","ur":"اپنے ماڈیولز منتخب کریں"},"Afronden":{"en":"Finish","ar":"إنهاء","fr":"Terminer","de":"Abschließen","tr":"Tamamla","es":"Finalizar","id":"Selesai","ur":"مکمل کریں"},"Gebedskalender:":{"en":"Prayer calendar:","ar":"تقويم الصلاة:","fr":"Calendrier des prières :","de":"Gebetskalender:","tr":"Namaz takvimi:","es":"Calendario de oración:","id":"Kalender salat:","ur":"نماز کیلنڈر:"},"Nog niet gekozen":{"en":"Not selected yet","ar":"لم يتم الاختيار بعد","fr":"Pas encore choisi","de":"Noch nicht ausgewählt","tr":"Henüz seçilmedi","es":"Sin seleccionar","id":"Belum dipilih","ur":"ابھی منتخب نہیں"},"Vorige":{"en":"Back","ar":"السابق","fr":"Précédent","de":"Zurück","tr":"Geri","es":"Anterior","id":"Kembali","ur":"پچھلا"},"Later instellen":{"en":"Set up later","ar":"الإعداد لاحقًا","fr":"Configurer plus tard","de":"Später einrichten","tr":"Daha sonra ayarla","es":"Configurar después","id":"Atur nanti","ur":"بعد میں ترتیب دیں"},"Open NoorHub":{"en":"Open NoorHub","ar":"افتح NoorHub","fr":"Ouvrir NoorHub","de":"NoorHub öffnen","tr":"NoorHub’ı aç","es":"Abrir NoorHub","id":"Buka NoorHub","ur":"NoorHub کھولیں"},"Volgende":{"en":"Next","ar":"التالي","fr":"Suivant","de":"Weiter","tr":"İleri","es":"Siguiente","id":"Berikutnya","ur":"اگلا"},"Terug naar overzicht":{"en":"Back to overview","ar":"العودة إلى النظرة العامة","fr":"Retour à l’accueil","de":"Zur Übersicht","tr":"Genel bakışa dön","es":"Volver al inicio","id":"Kembali ke ringkasan","ur":"جائزے پر واپس"},"Volledig scherm":{"en":"Full screen","ar":"ملء الشاشة","fr":"Plein écran","de":"Vollbild","tr":"Tam ekran","es":"Pantalla completa","id":"Layar penuh","ur":"مکمل اسکرین"},"Voorbij":{"en":"Passed","ar":"انتهى","fr":"Passé","de":"Vorbei","tr":"Geçti","es":"Pasado","id":"Lewat","ur":"گزر گیا"},"Instellingen opgeslagen":{"en":"Settings saved","ar":"تم حفظ الإعدادات","fr":"Paramètres enregistrés","de":"Einstellungen gespeichert","tr":"Ayarlar kaydedildi","es":"Ajustes guardados","id":"Pengaturan disimpan","ur":"ترتیبات محفوظ"},"Testopdracht verzonden":{"en":"Test command sent","ar":"تم إرسال أمر الاختبار","fr":"Commande de test envoyée","de":"Testbefehl gesendet","tr":"Test komutu gönderildi","es":"Comando de prueba enviado","id":"Perintah uji dikirim","ur":"آزمائشی کمانڈ بھیجی گئی"},"Gebedskalender bijgewerkt":{"en":"Prayer calendar updated","ar":"تم تحديث تقويم الصلاة","fr":"Calendrier des prières actualisé","de":"Gebetskalender aktualisiert","tr":"Namaz takvimi güncellendi","es":"Calendario actualizado","id":"Kalender salat diperbarui","ur":"نماز کیلنڈر تازہ ہوا"},"Opdracht verwerkt":{"en":"Command processed","ar":"تم تنفيذ الأمر","fr":"Commande traitée","de":"Befehl verarbeitet","tr":"Komut işlendi","es":"Comando procesado","id":"Perintah diproses","ur":"کمانڈ مکمل"},"Opnieuw proberen":{"en":"Try again","ar":"حاول مجددًا","fr":"Réessayer","de":"Erneut versuchen","tr":"Tekrar dene","es":"Reintentar","id":"Coba lagi","ur":"دوبارہ کوشش کریں"},"NoorHub niet bereikbaar":{"en":"NoorHub unavailable","ar":"NoorHub غير متاح","fr":"NoorHub indisponible","de":"NoorHub nicht erreichbar","tr":"NoorHub erişilemiyor","es":"NoorHub no disponible","id":"NoorHub tidak tersedia","ur":"NoorHub دستیاب نہیں"},"Niet-opgeslagen wijzigingen geannuleerd":{"en":"Unsaved changes discarded","ar":"تم إلغاء التغييرات غير المحفوظة","fr":"Modifications non enregistrées annulées","de":"Ungespeicherte Änderungen verworfen","tr":"Kaydedilmemiş değişiklikler iptal edildi","es":"Cambios sin guardar descartados","id":"Perubahan belum disimpan dibatalkan","ur":"غیر محفوظ تبدیلیاں منسوخ ہوئیں"},"Dit thema vereist Plus of Family.":{"en":"This theme requires Plus or Family.","ar":"تتطلب هذه السمة Plus أو Family.","fr":"Ce thème nécessite Plus ou Family.","de":"Dieses Thema erfordert Plus oder Family.","tr":"Bu tema Plus veya Family gerektirir.","es":"Este tema requiere Plus o Family.","id":"Tema ini memerlukan Plus atau Family.","ur":"یہ تھیم Plus یا Family چاہتا ہے۔"},"Voor deze module is een hoger abonnement nodig.":{"en":"This module requires a higher plan.","ar":"تتطلب هذه الوحدة باقة أعلى.","fr":"Ce module nécessite une offre supérieure.","de":"Dieses Modul erfordert ein höheres Abo.","tr":"Bu modül daha yüksek bir paket gerektirir.","es":"Este módulo requiere un plan superior.","id":"Modul ini memerlukan paket lebih tinggi.","ur":"اس ماڈیول کے لیے اعلیٰ پیکیج درکار ہے۔"},"Selecteer eerst speakers.":{"en":"Select speakers first.","ar":"اختر مكبرات الصوت أولًا.","fr":"Sélectionnez d’abord les enceintes.","de":"Zuerst Lautsprecher auswählen.","tr":"Önce hoparlör seçin.","es":"Selecciona primero altavoces.","id":"Pilih speaker dahulu.","ur":"پہلے اسپیکرز منتخب کریں۔"},"Selecteer eerst het apparaat via Instellingen.":{"en":"Select the device in Settings first.","ar":"اختر الجهاز من الإعدادات أولًا.","fr":"Choisissez d’abord l’appareil dans les paramètres.","de":"Zuerst das Gerät in den Einstellungen wählen.","tr":"Önce Ayarlar’dan cihaz seçin.","es":"Selecciona primero el dispositivo en Ajustes.","id":"Pilih perangkat di Pengaturan dahulu.","ur":"پہلے ترتیبات میں آلہ منتخب کریں۔"},"Vul eerst een licentiecode in.":{"en":"Enter a license code first.","ar":"أدخل رمز الترخيص أولًا.","fr":"Saisissez d’abord un code de licence.","de":"Zuerst einen Lizenzcode eingeben.","tr":"Önce lisans kodu girin.","es":"Introduce primero un código de licencia.","id":"Masukkan kode lisensi dahulu.","ur":"پہلے لائسنس کوڈ درج کریں۔"},"Reciteur":{"en":"Reciter","ar":"القارئ","fr":"Récitateur","de":"Rezitator","tr":"Kâri","es":"Recitador","id":"Qari","ur":"قاری"},"Soera":{"en":"Surah","ar":"السورة","fr":"Sourate","de":"Sure","tr":"Sure","es":"Sura","id":"Surah","ur":"سورہ"},"Zoek reciteur":{"en":"Search reciter","ar":"ابحث عن قارئ","fr":"Chercher un récitateur","de":"Rezitator suchen","tr":"Kâri ara","es":"Buscar recitador","id":"Cari qari","ur":"قاری تلاش کریں"},"Afspelen op":{"en":"Play on","ar":"تشغيل على","fr":"Lire sur","de":"Abspielen auf","tr":"Şurada çal","es":"Reproducir en","id":"Putar di","ur":"اس پر چلائیں"},"Dit apparaat":{"en":"This device","ar":"هذا الجهاز","fr":"Cet appareil","de":"Dieses Gerät","tr":"Bu cihaz","es":"Este dispositivo","id":"Perangkat ini","ur":"یہ آلہ"},"▶ Afspelen":{"en":"▶ Play","ar":"▶ تشغيل","fr":"▶ Lire","de":"▶ Abspielen","tr":"▶ Oynat","es":"▶ Reproducir","id":"▶ Putar","ur":"▶ چلائیں"},"Pauzeren":{"en":"Pause","ar":"إيقاف مؤقت","fr":"Pause","de":"Pausieren","tr":"Duraklat","es":"Pausar","id":"Jeda","ur":"وقفہ"},"Stoppen":{"en":"Stop","ar":"إيقاف","fr":"Arrêter","de":"Stoppen","tr":"Durdur","es":"Detener","id":"Hentikan","ur":"بند کریں"},"Volume":{"en":"Volume","ar":"مستوى الصوت","fr":"Volume","de":"Lautstärke","tr":"Ses","es":"Volumen","id":"Volume","ur":"والیوم"},"Catalogus van Assabile ↗":{"en":"Assabile catalogue ↗","ar":"دليل Assabile ↗","fr":"Catalogue Assabile ↗","de":"Assabile-Katalog ↗","tr":"Assabile kataloğu ↗","es":"Catálogo de Assabile ↗","id":"Katalog Assabile ↗","ur":"Assabile فہرست ↗"},"Hadieth":{"en":"Hadith","ar":"حديث","fr":"Hadith","de":"Hadith","tr":"Hadis","es":"Hadiz","id":"Hadis","ur":"حدیث"},"Hadieth van de dag":{"en":"Hadith of the day","ar":"حديث اليوم","fr":"Hadith du jour","de":"Hadith des Tages","tr":"Günün hadisi","es":"Hadiz del día","id":"Hadis hari ini","ur":"آج کی حدیث"},"Uitleg":{"en":"Explanation","ar":"الشرح","fr":"Explication","de":"Erklärung","tr":"Açıklama","es":"Explicación","id":"Penjelasan","ur":"تشریح"},"Voordelen":{"en":"Benefits","ar":"الفوائد","fr":"Enseignements","de":"Lehren","tr":"Faydalar","es":"Enseñanzas","id":"Faedah","ur":"فوائد"},"Arabisch":{"en":"Arabic","ar":"العربية","fr":"Arabe","de":"Arabisch","tr":"Arapça","es":"Árabe","id":"Bahasa Arab","ur":"عربی"},"Voordelen van deze hadieth":{"en":"Benefits of this hadith","ar":"فوائد هذا الحديث","fr":"Enseignements de ce hadith","de":"Lehren dieses Hadiths","tr":"Hadisin faydaları","es":"Enseñanzas de este hadiz","id":"Faedah hadis ini","ur":"اس حدیث کے فوائد"},"Nieuwe hadieth":{"en":"New hadith","ar":"حديث جديد","fr":"Nouveau hadith","de":"Neuer Hadith","tr":"Yeni hadis","es":"Nuevo hadiz","id":"Hadis baru","ur":"نئی حدیث"},"Hadieth van vandaag":{"en":"Today's hadith","ar":"حديث اليوم","fr":"Hadith d’aujourd’hui","de":"Heutiger Hadith","tr":"Bugünün hadisi","es":"Hadiz de hoy","id":"Hadis hari ini","ur":"آج کی حدیث"},"Koranvers van de dag":{"en":"Quran verse of the day","ar":"آية اليوم","fr":"Verset du jour","de":"Koranvers des Tages","tr":"Günün ayeti","es":"Versículo del Corán del día","id":"Ayat Al-Qur'an hari ini","ur":"آج کی قرآنی آیت"},"Nieuw vers":{"en":"New verse","ar":"آية جديدة","fr":"Nouveau verset","de":"Neuer Vers","tr":"Yeni ayet","es":"Nueva aleya","id":"Ayat baru","ur":"نئی آیت"},"Vers van vandaag":{"en":"Today's verse","ar":"آية اليوم","fr":"Verset d’aujourd’hui","de":"Heutiger Vers","tr":"Bugünün ayeti","es":"Aleya de hoy","id":"Ayat hari ini","ur":"آج کی آیت"},"Voetnoten bij de vertaling":{"en":"Translation footnotes","ar":"هوامش الترجمة","fr":"Notes de traduction","de":"Fußnoten zur Übersetzung","tr":"Meal dipnotları","es":"Notas de traducción","id":"Catatan terjemahan","ur":"ترجمے کے حواشی"},"Tafsir":{"en":"Tafsir","ar":"التفسير","fr":"Tafsir","de":"Tafsir","tr":"Tefsir","es":"Tafsir","id":"Tafsir","ur":"تفسیر"},"Tafsir wordt geladen…":{"en":"Loading tafsir…","ar":"جارٍ تحميل التفسير…","fr":"Chargement du tafsir…","de":"Tafsir wird geladen…","tr":"Tefsir yükleniyor…","es":"Cargando tafsir…","id":"Memuat tafsir…","ur":"تفسیر لوڈ ہو رہی ہے…"},"Tafsirbron":{"en":"Tafsir source","ar":"مصدر التفسير","fr":"Source du tafsir","de":"Tafsir-Quelle","tr":"Tefsir kaynağı","es":"Fuente del tafsir","id":"Sumber tafsir","ur":"تفسیر کا ماخذ"},"Automatisch op basis van taal":{"en":"Automatic by language","ar":"تلقائي حسب اللغة","fr":"Automatique selon la langue","de":"Automatisch nach Sprache","tr":"Dile göre otomatik","es":"Automática según el idioma","id":"Otomatis sesuai bahasa","ur":"زبان کے مطابق خودکار"},"De uitleg wordt pas opgehaald als je Tafsir uitvouwt. De gekozen bron ontvangt dan het soera- en versnummer.":{"en":"The explanation loads when you expand Tafsir. The selected source then receives the surah and verse numbers.","ar":"يُحمّل الشرح عند فتح التفسير. يتلقى المصدر المختار حينها رقم السورة والآية.","fr":"L’explication se charge à l’ouverture du tafsir. La source choisie reçoit alors les numéros de sourate et de verset.","de":"Die Erklärung wird beim Aufklappen des Tafsirs geladen. Die gewählte Quelle erhält dann die Nummern von Sure und Vers.","tr":"Açıklama, tefsiri açtığınızda yüklenir. Seçilen kaynağa sure ve ayet numaraları iletilir.","es":"La explicación se carga al abrir el tafsir. La fuente elegida recibe entonces los números de sura y aleya.","id":"Penjelasan dimuat saat tafsir dibuka. Sumber yang dipilih akan menerima nomor surah dan ayat.","ur":"تفسیر کھولنے پر وضاحت لوڈ ہوتی ہے۔ منتخب ماخذ کو سورہ اور آیت کے نمبر بھیجے جاتے ہیں۔"},"De uitleg kon niet worden geladen. Probeer het opnieuw of open de bron.":{"en":"The explanation could not be loaded. Try again or open the source.","ar":"تعذّر تحميل التفسير. حاوِل مجددًا أو افتح المصدر.","fr":"Impossible de charger l’explication. Réessayez ou ouvrez la source.","de":"Die Erklärung konnte nicht geladen werden. Erneut versuchen oder die Quelle öffnen.","tr":"Açıklama yüklenemedi. Tekrar deneyin veya kaynağı açın.","es":"No se pudo cargar la explicación. Vuelve a intentarlo o abre la fuente.","id":"Penjelasan gagal dimuat. Coba lagi atau buka sumber.","ur":"تفسیر لوڈ نہیں ہو سکی۔ دوبارہ کوشش کریں یا ماخذ کھولیں۔"},"▶ Speel vers af":{"en":"▶ Play verse","ar":"▶ تشغيل الآية","fr":"▶ Écouter le verset","de":"▶ Vers abspielen","tr":"▶ Ayeti oynat","es":"▶ Reproducir aleya","id":"▶ Putar ayat","ur":"▶ آیت چلائیں"},"❚❚ Pauzeren":{"en":"❚❚ Pause","ar":"❚❚ إيقاف مؤقت","fr":"❚❚ Pause","de":"❚❚ Pausieren","tr":"❚❚ Duraklat","es":"❚❚ Pausar","id":"❚❚ Jeda","ur":"❚❚ وقفہ"},"Broninhoud: Nederlands. Vertalingen in andere talen zijn nog niet opgenomen; Arabische brontekst blijft behouden waar beschikbaar.":{"en":"Source content: Dutch. Other translations are not included yet; original Arabic is preserved where available.","ar":"محتوى المصدر بالهولندية. لم تُضف الترجمات الأخرى بعد؛ يبقى النص العربي الأصلي حيث يتوفر.","fr":"Contenu source en néerlandais. Les autres traductions ne sont pas encore incluses ; l’arabe original est conservé si disponible.","de":"Quellinhalt auf Niederländisch. Weitere Übersetzungen fehlen noch; arabischer Originaltext bleibt erhalten, sofern verfügbar.","tr":"Kaynak içerik Hollandacadır. Diğer çeviriler henüz yok; varsa Arapça asıl metin korunur.","es":"Contenido fuente en neerlandés. Aún no se incluyen otras traducciones; se conserva el árabe original si está disponible.","id":"Konten sumber berbahasa Belanda. Terjemahan lain belum disertakan; teks Arab asli dipertahankan jika tersedia.","ur":"ماخذ ڈچ زبان میں ہے۔ دیگر تراجم ابھی شامل نہیں؛ جہاں دستیاب ہو اصل عربی متن برقرار ہے۔"},"Mawaqit Gebedstijden":{"en":"Mawaqit prayer times","ar":"أوقات الصلاة Mawaqit","fr":"Horaires Mawaqit","de":"Mawaqit-Gebetszeiten","tr":"Mawaqit namaz vakitleri","es":"Horarios Mawaqit","id":"Waktu salat Mawaqit","ur":"Mawaqit نماز کے اوقات"},"Shoeroeq is zonsopkomst.":{"en":"Shuruq is sunrise.","ar":"الشروق هو طلوع الشمس.","fr":"Shuruq est le lever du soleil.","de":"Shuruq ist Sonnenaufgang.","tr":"Şuruk güneşin doğuşudur.","es":"Shuruq es el amanecer.","id":"Syuruk adalah terbit matahari.","ur":"شروق طلوع آفتاب ہے۔"},"Volgende tijd":{"en":"Next time","ar":"الوقت التالي","fr":"Prochain horaire","de":"Nächste Zeit","tr":"Sonraki vakit","es":"Próximo horario","id":"Waktu berikutnya","ur":"اگلا وقت"},"Muharram":{"en":"Muharram","ar":"محرم","fr":"Muharram","de":"Muharram","tr":"Muharrem","es":"Muharram","id":"Muharam","ur":"محرم"},"Safar":{"en":"Safar","ar":"صفر","fr":"Safar","de":"Safar","tr":"Safer","es":"Safar","id":"Safar","ur":"صفر"},"Rabi al-awwal":{"en":"Rabi al-awwal","ar":"ربيع الأول","fr":"Rabi al-awwal","de":"Rabi al-awwal","tr":"Rebiülevvel","es":"Rabi al-awwal","id":"Rabiulawal","ur":"ربیع الاول"},"Rabi al-thani":{"en":"Rabi al-thani","ar":"ربيع الآخر","fr":"Rabi al-thani","de":"Rabi al-thani","tr":"Rebiülahir","es":"Rabi al-thani","id":"Rabiulakhir","ur":"ربیع الثانی"},"Jumada al-ula":{"en":"Jumada al-ula","ar":"جمادى الأولى","fr":"Jumada al-ula","de":"Jumada al-ula","tr":"Cemaziyelevvel","es":"Jumada al-ula","id":"Jumadilawal","ur":"جمادی الاول"},"Jumada al-akhira":{"en":"Jumada al-akhira","ar":"جمادى الآخرة","fr":"Jumada al-akhira","de":"Jumada al-akhira","tr":"Cemaziyelahir","es":"Jumada al-akhira","id":"Jumadilakhir","ur":"جمادی الثانی"},"Rajab":{"en":"Rajab","ar":"رجب","fr":"Rajab","de":"Rajab","tr":"Recep","es":"Rajab","id":"Rajab","ur":"رجب"},"Sha’ban":{"en":"Sha’ban","ar":"شعبان","fr":"Chaabane","de":"Schaʿban","tr":"Şaban","es":"Sha’ban","id":"Syakban","ur":"شعبان"},"Ramadan":{"en":"Ramadan","ar":"رمضان","fr":"Ramadan","de":"Ramadan","tr":"Ramazan","es":"Ramadán","id":"Ramadan","ur":"رمضان"},"Shawwal":{"en":"Shawwal","ar":"شوال","fr":"Chawwal","de":"Schawwal","tr":"Şevval","es":"Shawwal","id":"Syawal","ur":"شوال"},"Dhu al-Qa’dah":{"en":"Dhu al-Qa’dah","ar":"ذو القعدة","fr":"Dhou al-Qa’da","de":"Dhu al-Qa’da","tr":"Zilkade","es":"Dhu al-Qa’dah","id":"Zulkaidah","ur":"ذوالقعدہ"},"Dhu al-Hijjah":{"en":"Dhu al-Hijjah","ar":"ذو الحجة","fr":"Dhou al-Hijja","de":"Dhu al-Hijja","tr":"Zilhicce","es":"Dhu al-Hijjah","id":"Zulhijah","ur":"ذوالحجہ"},"Koranrecitaties":{"en":"Quran recitations","ar":"تلاوات القرآن","fr":"Récitations du Coran","de":"Koranrezitationen","tr":"Kur’an tilavetleri","es":"Recitaciones del Corán","id":"Tilawah Al-Qur'an","ur":"قرآن کی تلاوت"},"Koran":{"en":"Quran","ar":"القرآن","fr":"Coran","de":"Koran","tr":"Kur’an","es":"Corán","id":"Al-Qur'an","ur":"قرآن"},"Hervatten":{"en":"Resume","ar":"استئناف","fr":"Reprendre","de":"Fortsetzen","tr":"Devam et","es":"Reanudar","id":"Lanjutkan","ur":"جاری رکھیں"},"Afspelen":{"en":"Play","ar":"تشغيل","fr":"Lire","de":"Abspielen","tr":"Oynat","es":"Reproducir","id":"Putar","ur":"چلائیں"},"Gepauzeerd":{"en":"Paused","ar":"متوقف مؤقتًا","fr":"En pause","de":"Pausiert","tr":"Duraklatıldı","es":"En pausa","id":"Dijeda","ur":"وقفہ"},"Audio laden…":{"en":"Loading audio…","ar":"جارٍ تحميل الصوت…","fr":"Chargement audio…","de":"Audio wird geladen…","tr":"Ses yükleniyor…","es":"Cargando audio…","id":"Memuat audio…","ur":"آڈیو لوڈ ہو رہی ہے…"},"Wachten op de speaker…":{"en":"Waiting for the speaker…","ar":"انتظار مكبر الصوت…","fr":"En attente de l’enceinte…","de":"Warten auf Lautsprecher…","tr":"Hoparlör bekleniyor…","es":"Esperando al altavoz…","id":"Menunggu speaker…","ur":"اسپیکر کا انتظار…"},"Positie onbekend":{"en":"Position unknown","ar":"الموضع غير معروف","fr":"Position inconnue","de":"Position unbekannt","tr":"Konum bilinmiyor","es":"Posición desconocida","id":"Posisi tidak diketahui","ur":"مقام نامعلوم"},"Speelt af":{"en":"Playing","ar":"قيد التشغيل","fr":"En lecture","de":"Wiedergabe läuft","tr":"Çalıyor","es":"Reproduciendo","id":"Sedang memutar","ur":"چل رہا ہے"},"Voortgang van de recitatie":{"en":"Recitation progress","ar":"تقدم التلاوة","fr":"Progression de la récitation","de":"Rezitationsfortschritt","tr":"Tilavet ilerlemesi","es":"Progreso de recitación","id":"Kemajuan tilawah","ur":"تلاوت کی پیش رفت"},"Spring naar een tijdstip":{"en":"Seek to a time","ar":"انتقل إلى وقت","fr":"Aller à un instant","de":"Zu einer Zeit springen","tr":"Bir zamana atla","es":"Ir a un instante","id":"Lompat ke waktu","ur":"وقت پر جائیں"},"Geen reciteur gevonden":{"en":"No reciter found","ar":"لم يتم العثور على قارئ","fr":"Aucun récitateur trouvé","de":"Kein Rezitator gefunden","tr":"Kâri bulunamadı","es":"No se encontró recitador","id":"Qari tidak ditemukan","ur":"قاری نہیں ملا"},"Geen reciteurs gevonden":{"en":"No reciters found","ar":"لم يتم العثور على قراء","fr":"Aucun récitateur trouvé","de":"Keine Rezitatoren gefunden","tr":"Kâri bulunamadı","es":"No se encontraron recitadores","id":"Qari tidak ditemukan","ur":"قاری نہیں ملے"},"Kies een Assabile-reciteur, soera en speaker.":{"en":"Choose an Assabile reciter, surah and speaker.","ar":"اختر قارئ Assabile وسورة ومكبر صوت.","fr":"Choisissez un récitateur Assabile, une sourate et une enceinte.","de":"Assabile-Rezitator, Sure und Lautsprecher wählen.","tr":"Assabile kârisi, sure ve hoparlör seçin.","es":"Elige recitador Assabile, sura y altavoz.","id":"Pilih qari Assabile, surah dan speaker.","ur":"Assabile قاری، سورہ اور اسپیکر منتخب کریں۔"},"Kies een beschikbare mediaspeler.":{"en":"Choose an available media player.","ar":"اختر مشغل وسائط متاحًا.","fr":"Choisissez un lecteur disponible.","de":"Verfügbaren Mediaplayer auswählen.","tr":"Kullanılabilir medya oynatıcı seçin.","es":"Elige un reproductor disponible.","id":"Pilih pemutar yang tersedia.","ur":"دستیاب میڈیا پلیئر منتخب کریں۔"},"Vers naar speaker sturen…":{"en":"Sending verse to speaker…","ar":"إرسال الآية إلى مكبر الصوت…","fr":"Envoi du verset à l’enceinte…","de":"Vers wird an Lautsprecher gesendet…","tr":"Ayet hoparlöre gönderiliyor…","es":"Enviando aleya al altavoz…","id":"Mengirim ayat ke speaker…","ur":"آیت اسپیکر پر بھیج رہے ہیں…"},"Afspeelopdracht verstuurd.":{"en":"Playback command sent.","ar":"تم إرسال أمر التشغيل.","fr":"Commande de lecture envoyée.","de":"Wiedergabebefehl gesendet.","tr":"Oynatma komutu gönderildi.","es":"Comando de reproducción enviado.","id":"Perintah pemutaran dikirim.","ur":"چلانے کی کمانڈ بھیجی گئی۔"},"Naam van reciteur":{"en":"Reciter name","ar":"اسم القارئ","fr":"Nom du récitateur","de":"Name des Rezitators","tr":"Kâri adı","es":"Nombre del recitador","id":"Nama qari","ur":"قاری کا نام"},"Gekozen reciteur":{"en":"Selected reciter","ar":"القارئ المختار","fr":"Récitateur choisi","de":"Ausgewählter Rezitator","tr":"Seçilen kâri","es":"Recitador elegido","id":"Qari terpilih","ur":"منتخب قاری"},"Geen soera’s":{"en":"No surahs","ar":"لا توجد سور","fr":"Aucune sourate","de":"Keine Suren","tr":"Sure yok","es":"No hay suras","id":"Tidak ada surah","ur":"کوئی سورت نہیں"},"Zwart, goud & geometrie":{"en":"Black, gold & geometry","ar":"أسود وذهبي وزخارف هندسية","fr":"Noir, or et géométrie","de":"Schwarz, Gold & Geometrie","tr":"Siyah, altın ve geometri","es":"Negro, oro y geometría","id":"Hitam, emas & geometri","ur":"سیاہ، سونا اور جیومیٹری"},"Groene koepel & koper":{"en":"Green dome & copper","ar":"قبة خضراء ونحاسي","fr":"Dôme vert et cuivre","de":"Grüne Kuppel & Kupfer","tr":"Yeşil kubbe ve bakır","es":"Cúpula verde y cobre","id":"Kubah hijau & tembaga","ur":"سبز گنبد اور تانبا"},"Software-updates":{"en":"Software updates","ar":"تحديثات البرامج","fr":"Mises à jour","de":"Software-Updates","tr":"Yazılım güncellemeleri","es":"Actualizaciones","id":"Pembaruan perangkat lunak","ur":"سافٹ ویئر اپ ڈیٹس"},"Hardwarecontrole":{"en":"Hardware check","ar":"فحص الأجهزة","fr":"Vérification matérielle","de":"Hardwareprüfung","tr":"Donanım kontrolü","es":"Comprobación de hardware","id":"Pemeriksaan perangkat keras","ur":"ہارڈ ویئر کی جانچ"},"Hardware":{"en":"Hardware","ar":"الجهاز","fr":"Matériel","de":"Hardware","tr":"Donanım","es":"Hardware","id":"Perangkat keras","ur":"ہارڈ ویئر"},"Architectuur":{"en":"Architecture","ar":"البنية","fr":"Architecture","de":"Architektur","tr":"Mimari","es":"Arquitectura","id":"Arsitektur","ur":"آرکیٹیکچر"},"Werkgeheugen (MB)":{"en":"Memory (MB)","ar":"الذاكرة (ميغابايت)","fr":"Mémoire (Mo)","de":"Arbeitsspeicher (MB)","tr":"Bellek (MB)","es":"Memoria (MB)","id":"Memori (MB)","ur":"میموری (MB)"},"Vrije opslag (MB)":{"en":"Free storage (MB)","ar":"التخزين المتاح (ميغابايت)","fr":"Stockage libre (Mo)","de":"Freier Speicher (MB)","tr":"Boş depolama (MB)","es":"Almacenamiento libre (MB)","id":"Penyimpanan bebas (MB)","ur":"خالی اسٹوریج (MB)"},"Geïnstalleerde versie":{"en":"Installed version","ar":"الإصدار المثبت","fr":"Version installée","de":"Installierte Version","tr":"Yüklü sürüm","es":"Versión instalada","id":"Versi terpasang","ur":"انسٹال شدہ ورژن"},"Beschikbare update":{"en":"Available update","ar":"التحديث المتاح","fr":"Mise à jour disponible","de":"Verfügbares Update","tr":"Mevcut güncelleme","es":"Actualización disponible","id":"Pembaruan tersedia","ur":"دستیاب اپ ڈیٹ"},"Updatekanaal":{"en":"Update channel","ar":"قناة التحديث","fr":"Canal de mise à jour","de":"Updatekanal","tr":"Güncelleme kanalı","es":"Canal de actualización","id":"Saluran pembaruan","ur":"اپ ڈیٹ چینل"},"Open NoorHub Manager in de Home Assistant-zijbalk voor controle, installatie en herstel. Automatische installatie staat uit.":{"en":"Open NoorHub Manager in the Home Assistant sidebar to check, install or restore updates. Automatic installation is off.","ar":"افتح NoorHub Manager من الشريط الجانبي في Home Assistant للفحص والتثبيت والاستعادة. التثبيت التلقائي معطل.","fr":"Ouvrez NoorHub Manager dans la barre latérale de Home Assistant pour vérifier, installer ou restaurer une version. L’installation automatique est désactivée.","de":"Öffne NoorHub Manager in der Home Assistant-Seitenleiste für Prüfung, Installation und Wiederherstellung. Die automatische Installation ist deaktiviert.","tr":"Kontrol, kurulum ve geri yükleme için Home Assistant kenar çubuğundan NoorHub Manager’ı açın. Otomatik kurulum kapalı.","es":"Abre NoorHub Manager en la barra lateral de Home Assistant para comprobar, instalar o restaurar versiones. La instalación automática está desactivada.","id":"Buka NoorHub Manager di bilah sisi Home Assistant untuk memeriksa, memasang, atau memulihkan versi. Pemasangan otomatis nonaktif.","ur":"جانچ، تنصیب اور بحالی کے لیے Home Assistant کی سائیڈ بار سے NoorHub Manager کھولیں۔ خودکار تنصیب بند ہے۔"},"Ondersteuningsprofiel (nog niet gecertificeerd)":{"en":"Support profile (not certified yet)","ar":"ملف الدعم (غير معتمد بعد)","fr":"Profil de support (non certifié)","de":"Supportprofil (noch nicht zertifiziert)","tr":"Destek profili (henüz sertifikalı değil)","es":"Perfil de soporte (sin certificar)","id":"Profil dukungan (belum tersertifikasi)","ur":"سپورٹ پروفائل (ابھی تصدیق شدہ نہیں)"},"Geen Manager-status beschikbaar":{"en":"Manager status unavailable","ar":"حالة المدير غير متاحة","fr":"État du gestionnaire indisponible","de":"Manager-Status nicht verfügbar","tr":"Yönetici durumu kullanılamıyor","es":"Estado del gestor no disponible","id":"Status pengelola tidak tersedia","ur":"منیجر کی حیثیت دستیاب نہیں"},"Controle vereist":{"en":"Check required","ar":"التحقق مطلوب","fr":"Vérification requise","de":"Prüfung erforderlich","tr":"Kontrol gerekli","es":"Comprobación necesaria","id":"Perlu pemeriksaan","ur":"جانچ ضروری ہے"},"Update beschikbaar":{"en":"Update available","ar":"تحديث متاح","fr":"Mise à jour disponible","de":"Update verfügbar","tr":"Güncelleme mevcut","es":"Actualización disponible","id":"Pembaruan tersedia","ur":"اپ ڈیٹ دستیاب ہے"},"Update in afwachting van test":{"en":"Update awaiting test","ar":"التحديث بانتظار الاختبار","fr":"Mise à jour en attente de test","de":"Update wartet auf Test","tr":"Güncelleme test bekliyor","es":"Actualización pendiente de prueba","id":"Pembaruan menunggu pengujian","ur":"اپ ڈیٹ جانچ کا منتظر ہے"},"Bijgewerkt":{"en":"Up to date","ar":"محدّث","fr":"À jour","de":"Aktuell","tr":"Güncel","es":"Al día","id":"Mutakhir","ur":"تازہ ترین"},"Geen automatische installatie of live updatefeed in de demo.":{"en":"No automatic installation or live update feed in the demo.","ar":"لا يوجد تثبيت تلقائي أو تحديث مباشر في العرض التجريبي.","fr":"Pas d’installation automatique ni de flux réel dans la démo.","de":"Keine automatische Installation oder Live-Updatequelle in der Demo.","tr":"Demoda otomatik kurulum veya canlı güncelleme akışı yoktur.","es":"No hay instalación automática ni fuente de actualizaciones en la demo.","id":"Tidak ada pemasangan otomatis atau sumber pembaruan langsung dalam demo.","ur":"ڈیمو میں خودکار تنصیب یا لائیو اپ ڈیٹ فیڈ نہیں ہے۔"},"Dua van vandaag":{"en":"Dua of the day","ar":"دعاء اليوم","fr":"Invocation du jour","de":"Dua des Tages","tr":"Günün duası","es":"Dua del día","id":"Doa hari ini","ur":"آج کی دعا"},"Favoriet toevoegen":{"en":"Add favorite","ar":"إضافة إلى المفضلة","fr":"Ajouter aux favoris","de":"Favorit hinzufügen","tr":"Favoriye ekle","es":"Añadir a favoritos","id":"Tambahkan favorit","ur":"پسندیدہ میں شامل کریں"},"Favoriet verwijderen":{"en":"Remove favorite","ar":"إزالة من المفضلة","fr":"Retirer des favoris","de":"Favorit entfernen","tr":"Favoriden çıkar","es":"Quitar de favoritos","id":"Hapus favorit","ur":"پسندیدہ سے ہٹائیں"},"Markeer als geleerd":{"en":"Mark as learned","ar":"تحديد كمحفوظ","fr":"Marquer comme appris","de":"Als gelernt markieren","tr":"Öğrenildi olarak işaretle","es":"Marcar como aprendido","id":"Tandai sudah dipelajari","ur":"سیکھا ہوا نشان زد کریں"},"Geleerd · ongedaan maken":{"en":"Learned · undo","ar":"محفوظ · تراجع","fr":"Appris · annuler","de":"Gelernt · rückgängig","tr":"Öğrenildi · geri al","es":"Aprendido · deshacer","id":"Dipelajari · urungkan","ur":"سیکھ لیا · واپس کریں"},"Geleerd":{"en":"Learned","ar":"محفوظ","fr":"Appris","de":"Gelernt","tr":"Öğrenildi","es":"Aprendido","id":"Dipelajari","ur":"سیکھا ہوا"},"Zoek dua":{"en":"Search duas","ar":"ابحث عن دعاء","fr":"Chercher une invocation","de":"Duas suchen","tr":"Dua ara","es":"Buscar dua","id":"Cari doa","ur":"دعا تلاش کریں"},"Onderwerp of trefwoord":{"en":"Topic or keyword","ar":"موضوع أو كلمة مفتاحية","fr":"Sujet ou mot-clé","de":"Thema oder Stichwort","tr":"Konu veya anahtar kelime","es":"Tema o palabra clave","id":"Topik atau kata kunci","ur":"موضوع یا کلیدی لفظ"},"Alle dua’s":{"en":"All duas","ar":"جميع الأدعية","fr":"Toutes les invocations","de":"Alle Duas","tr":"Tüm dualar","es":"Todas las duas","id":"Semua doa","ur":"تمام دعائیں"},"Favorieten":{"en":"Favorites","ar":"المفضلة","fr":"Favoris","de":"Favoriten","tr":"Favoriler","es":"Favoritos","id":"Favorit","ur":"پسندیدہ"},"Nog te leren":{"en":"To learn","ar":"للتعلم","fr":"À apprendre","de":"Noch zu lernen","tr":"Öğrenilecek","es":"Por aprender","id":"Belum dipelajari","ur":"سیکھنا باقی"},"Audio nog niet beschikbaar":{"en":"Audio not yet available","ar":"الصوت غير متاح بعد","fr":"Audio pas encore disponible","de":"Audio noch nicht verfügbar","tr":"Ses henüz mevcut değil","es":"Audio aún no disponible","id":"Audio belum tersedia","ur":"آڈیو ابھی دستیاب نہیں"},"Geen passende dua gevonden.":{"en":"No matching dua found.","ar":"لم يتم العثور على دعاء مطابق.","fr":"Aucune invocation trouvée.","de":"Keine passende Dua gefunden.","tr":"Uygun dua bulunamadı.","es":"No se encontró una dua.","id":"Tidak ada doa yang cocok.","ur":"کوئی مطابق دعا نہیں ملی۔"},"Lokale geschiedenis":{"en":"Local history","ar":"السجل المحلي","fr":"Historique local","de":"Lokaler Verlauf","tr":"Yerel geçmiş","es":"Historial local","id":"Riwayat lokal","ur":"مقامی تاریخچہ"},"Geschiedenis stoppen":{"en":"Stop recording history","ar":"إيقاف تسجيل السجل","fr":"Arrêter l'historique","de":"Verlauf stoppen","tr":"Geçmişi durdur","es":"Detener historial","id":"Hentikan riwayat","ur":"تاریخچہ بند کریں"},"Geschiedenis bijhouden":{"en":"Record history","ar":"تسجيل السجل","fr":"Enregistrer l'historique","de":"Verlauf erfassen","tr":"Geçmişi kaydet","es":"Registrar historial","id":"Catat riwayat","ur":"تاریخچہ محفوظ کریں"},"Geschiedenis wissen":{"en":"Clear history","ar":"مسح السجل","fr":"Effacer l'historique","de":"Verlauf löschen","tr":"Geçmişi temizle","es":"Borrar historial","id":"Hapus riwayat","ur":"تاریخچہ مٹائیں"},"Nog geen geschiedenis.":{"en":"No history yet.","ar":"لا يوجد سجل بعد.","fr":"Pas encore d'historique.","de":"Noch kein Verlauf.","tr":"Henüz geçmiş yok.","es":"Aún no hay historial.","id":"Belum ada riwayat.","ur":"ابھی کوئی تاریخچہ نہیں۔"},"Sadaqah":{"en":"Sadaqah","ar":"الصدقة","fr":"Sadaqa","de":"Sadaqa","tr":"Sadaka","es":"Sadaqa","id":"Sedekah","ur":"صدقہ"},"Doneren via IHH Nederland":{"en":"Donate via IHH Netherlands","ar":"التبرع عبر IHH Nederland","fr":"Dons via IHH Nederland","de":"Spenden über IHH Nederland","tr":"IHH Nederland üzerinden bağış","es":"Donar a través de IHH Nederland","id":"Donasi melalui IHH Nederland","ur":"IHH Nederland کے ذریعے عطیہ"},"Eenmalig doneren":{"en":"Donate once","ar":"تبرع لمرة واحدة","fr":"Don ponctuel","de":"Einmal spenden","tr":"Tek seferlik bağış","es":"Donar una vez","id":"Donasi sekali","ur":"ایک بار عطیہ دیں"},"Maandelijks doneren":{"en":"Donate monthly","ar":"تبرع شهريًا","fr":"Don mensuel","de":"Monatlich spenden","tr":"Aylık bağış","es":"Donar mensualmente","id":"Donasi bulanan","ur":"ماہانہ عطیہ دیں"},"QR-code tonen":{"en":"Show QR code","ar":"عرض رمز QR","fr":"Afficher le code QR","de":"QR-Code anzeigen","tr":"QR kodunu göster","es":"Mostrar código QR","id":"Tampilkan kode QR","ur":"کیو آر کوڈ دکھائیں"},"QR-code voor donatie":{"en":"Donation QR code","ar":"رمز QR للتبرع","fr":"Code QR de don","de":"Spenden-QR-Code","tr":"Bağış QR kodu","es":"Código QR de donación","id":"Kode QR donasi","ur":"عطیے کا کیو آر کوڈ"},"Adhan kiezen":{"en":"Choose adhan","ar":"اختر الأذان","fr":"Choisir l'adhan","de":"Adhan auswählen","tr":"Ezan seç","es":"Elegir adhan","id":"Pilih azan","ur":"اذان منتخب کریں"},"Alleen Fajr":{"en":"Fajr only","ar":"الفجر فقط","fr":"Fajr uniquement","de":"Nur Fajr","tr":"Yalnızca sabah","es":"Solo Fajr","id":"Hanya Subuh","ur":"صرف فجر"},"Adhanbibliotheek · MAWAQIT":{"en":"Adhan library · MAWAQIT","ar":"مكتبة الأذان · MAWAQIT","fr":"Bibliothèque d'adhans · MAWAQIT","de":"Adhan-Bibliothek · MAWAQIT","tr":"Ezan arşivi · MAWAQIT","es":"Biblioteca de adhan · MAWAQIT","id":"Pustaka azan · MAWAQIT","ur":"اذان لائبریری · MAWAQIT"},"Zoek adhan":{"en":"Search adhans","ar":"ابحث عن أذان","fr":"Rechercher un adhan","de":"Adhan suchen","tr":"Ezan ara","es":"Buscar adhan","id":"Cari azan","ur":"اذان تلاش کریں"},"Geen passende adhan gevonden.":{"en":"No matching adhan found.","ar":"لم يتم العثور على أذان مطابق.","fr":"Aucun adhan correspondant.","de":"Kein passender Adhan gefunden.","tr":"Uygun ezan bulunamadı.","es":"No se encontró un adhan.","id":"Tidak ada azan yang cocok.","ur":"کوئی موزوں اذان نہیں ملی۔"},"Mijn favorieten":{"en":"My favorites","ar":"مفضلتي","fr":"Mes favoris","de":"Meine Favoriten","tr":"Favorilerim","es":"Mis favoritos","id":"Favorit saya","ur":"میرے پسندیدہ"},"Eigen audio toevoegen":{"en":"Add your own audio","ar":"إضافة صوت خاص","fr":"Ajouter votre audio","de":"Eigenes Audio hinzufügen","tr":"Kendi sesini ekle","es":"Añadir audio propio","id":"Tambah audio sendiri","ur":"اپنی آڈیو شامل کریں"},"Bron en opnamen":{"en":"Source and recordings","ar":"المصدر والتسجيلات","fr":"Source et enregistrements","de":"Quelle und Aufnahmen","tr":"Kaynak ve kayıtlar","es":"Fuente y grabaciones","id":"Sumber dan rekaman","ur":"ماخذ اور ریکارڈنگ"},"Kies uit de bibliotheek. Elke volgende adhan kiest willekeurig één favoriet, waar mogelijk anders dan de vorige. Zonder favorieten geldt de eigen standaardbron.":{"en":"Choose from the library. One favorite is selected randomly per adhan, avoiding the previous one where possible. Without favorites, the matching default source is used.","ar":"اختر من المكتبة. يُختار أذان من المفضلة عشوائيًا مع تجنب التكرار إن أمكن. عند عدم وجود مفضلة يُستخدم المصدر الافتراضي المناسب.","fr":"Choisissez dans la bibliothèque. Un favori est sélectionné au hasard pour chaque adhan, en évitant la répétition si possible. Sans favoris, la source par défaut correspondante est utilisée.","de":"Aus der Bibliothek wählen. Pro Adhan wird ein Favorit zufällig gewählt, möglichst ohne Wiederholung. Ohne Favoriten gilt die passende Standardquelle.","tr":"Arşivden seçin. Her ezanda mümkünse önceki dışında rastgele bir favori seçilir. Favori yoksa ilgili varsayılan kaynak kullanılır.","es":"Elige de la biblioteca. Se elige un favorito al azar por adhan, evitando repetir si es posible. Sin favoritos se usa la fuente predeterminada correspondiente.","id":"Pilih dari pustaka. Satu favorit dipilih secara acak setiap azan, sebisa mungkin berbeda dari sebelumnya. Tanpa favorit, sumber bawaan yang sesuai digunakan.","ur":"لائبریری سے منتخب کریں۔ ہر اذان کے لیے ایک پسندیدہ آواز بے ترتیب منتخب ہوتی ہے، جہاں ممکن ہو پچھلی آواز سے مختلف۔ پسندیدہ نہ ہونے پر متعلقہ طے شدہ ماخذ استعمال ہوتا ہے۔"},"Demo: beluisteren simuleert een afspeelopdracht.":{"en":"Demo: preview simulates playback.","ar":"عرض تجريبي: الاستماع يحاكي أمر التشغيل.","fr":"Démo : l'écoute simule la lecture.","de":"Demo: Vorschau simuliert die Wiedergabe.","tr":"Demo: dinleme oynatmayı simüle eder.","es":"Demo: la vista previa simula la reproducción.","id":"Demo: pratinjau menyimulasikan pemutaran.","ur":"ڈیمو: سننے کا بٹن پلے بیک کی نقل کرتا ہے۔"},"Beluisteren speelt af op de gekozen speakers. MAWAQIT heeft internettoegang nodig.":{"en":"Preview plays on the selected speakers. MAWAQIT requires internet access.","ar":"يُشغّل الصوت على السماعات المحددة. يحتاج MAWAQIT إلى الإنترنت.","fr":"L'écoute se fait sur les enceintes choisies. MAWAQIT nécessite Internet.","de":"Vorschau auf den ausgewählten Lautsprechern. MAWAQIT benötigt Internet.","tr":"Önizleme seçili hoparlörlerde çalar. MAWAQIT internet gerektirir.","es":"La escucha usa los altavoces elegidos. MAWAQIT necesita Internet.","id":"Pratinjau diputar di speaker yang dipilih. MAWAQIT memerlukan internet.","ur":"سننے کے لیے منتخب اسپیکر استعمال ہوتے ہیں۔ MAWAQIT کو انٹرنیٹ چاہیے۔"},"Gebruik alleen een opname die bij dit adhantype hoort en die je mag gebruiken.":{"en":"Only use a recording of the appropriate adhan type that you have permission to use.","ar":"استخدم تسجيلًا مناسبًا لهذا النوع من الأذان ومسموحًا لك باستخدامه.","fr":"Utilisez uniquement un enregistrement adapté à cet adhan et que vous êtes autorisé à utiliser.","de":"Nur passende Aufnahmen verwenden, für die eine Nutzungserlaubnis besteht.","tr":"Yalnızca uygun ezan türüne ait ve kullanma izniniz olan kayıtları kullanın.","es":"Usa solo una grabación del tipo adecuado y que tengas permiso para usar.","id":"Gunakan hanya rekaman jenis azan yang sesuai dan yang diizinkan.","ur":"صرف مناسب اذان کی وہ ریکارڈنگ استعمال کریں جس کی اجازت ہو۔"},"Hadithbibliotheek":{"en":"Hadith library","ar":"مكتبة الحديث","fr":"Bibliothèque de hadiths","de":"Hadith-Bibliothek","tr":"Hadis kütüphanesi","es":"Biblioteca de hadices","id":"Pustaka hadis","ur":"حدیث لائبریری"},"Zoek hadith":{"en":"Search hadith","ar":"ابحث عن حديث","fr":"Chercher un hadith","de":"Hadith suchen","tr":"Hadis ara","es":"Buscar hadices","id":"Cari hadis","ur":"حدیث تلاش کریں"},"Bibliotheek openen":{"en":"Open library","ar":"فتح المكتبة","fr":"Ouvrir la bibliothèque","de":"Bibliothek öffnen","tr":"Kütüphaneyi aç","es":"Abrir biblioteca","id":"Buka pustaka","ur":"لائبریری کھولیں"},"Zoekthema":{"en":"Search topic","ar":"موضوع البحث","fr":"Sujet de recherche","de":"Suchthema","tr":"Arama konusu","es":"Tema de búsqueda","id":"Topik pencarian","ur":"تلاش کا موضوع"},"Alle onderwerpen":{"en":"All topics","ar":"جميع المواضيع","fr":"Tous les sujets","de":"Alle Themen","tr":"Tüm konular","es":"Todos los temas","id":"Semua topik","ur":"تمام موضوعات"},"Familie":{"en":"Family","ar":"الأسرة","fr":"Famille","de":"Familie","tr":"Aile","es":"Familia","id":"Keluarga","ur":"خاندان"},"Geduld":{"en":"Patience","ar":"الصبر","fr":"Patience","de":"Geduld","tr":"Sabır","es":"Paciencia","id":"Kesabaran","ur":"صبر"},"Liefdadigheid":{"en":"Charity","ar":"الصدقة","fr":"Charité","de":"Wohltätigkeit","tr":"Sadaka","es":"Caridad","id":"Sedekah","ur":"صدقہ"},"Gedrag":{"en":"Conduct","ar":"السلوك","fr":"Comportement","de":"Verhalten","tr":"Davranış","es":"Conducta","id":"Perilaku","ur":"اخلاق"},"Alleen favorieten":{"en":"Favorites only","ar":"المفضلة فقط","fr":"Favoris uniquement","de":"Nur Favoriten","tr":"Yalnızca favoriler","es":"Solo favoritos","id":"Hanya favorit","ur":"صرف پسندیدہ"},"Resultaten":{"en":"Results","ar":"النتائج","fr":"Résultats","de":"Ergebnisse","tr":"Sonuçlar","es":"Resultados","id":"Hasil","ur":"نتائج"},"Geen passende hadith gevonden.":{"en":"No matching hadith found.","ar":"لم يتم العثور على حديث مطابق.","fr":"Aucun hadith correspondant.","de":"Kein passender Hadith gefunden.","tr":"Uygun hadis bulunamadı.","es":"No se encontró un hadiz.","id":"Tidak ada hadis yang cocok.","ur":"کوئی موزوں حدیث نہیں ملی۔"},"Dagselectie: nog te leren":{"en":"Daily selection: to learn","ar":"اختيار اليوم: للتعلم","fr":"Choix du jour : à apprendre","de":"Tagesauswahl: noch zu lernen","tr":"Günün seçimi: öğrenilecek","es":"Selección diaria: por aprender","id":"Pilihan harian: belum dipelajari","ur":"روزانہ انتخاب: سیکھنا باقی"},"Dagselectie: alle dua’s":{"en":"Daily selection: all duas","ar":"اختيار اليوم: جميع الأدعية","fr":"Choix du jour : toutes les invocations","de":"Tagesauswahl: alle Duas","tr":"Günün seçimi: tüm dualar","es":"Selección diaria: todas las duas","id":"Pilihan harian: semua doa","ur":"روزانہ انتخاب: تمام دعائیں"},"Alles geleerd! Herhaal de dua van vandaag.":{"en":"All learned! Review today's dua.","ar":"تم تعلم الجميع! راجع دعاء اليوم.","fr":"Tout appris ! Révisez l'invocation du jour.","de":"Alles gelernt! Wiederhole die heutige Dua.","tr":"Hepsi öğrenildi! Günün duasını tekrar et.","es":"¡Todo aprendido! Repasa la dua de hoy.","id":"Semua dipelajari! Ulangi doa hari ini.","ur":"سب سیکھ لیا! آج کی دعا دہرائیں۔"},"7 dagen":{"en":"7 days","ar":"7 أيام","fr":"7 jours","de":"7 Tage","tr":"7 gün","es":"7 días","id":"7 hari","ur":"7 دن"},"30 dagen":{"en":"30 days","ar":"30 يومًا","fr":"30 jours","de":"30 Tage","tr":"30 gün","es":"30 días","id":"30 hari","ur":"30 دن"},"90 dagen":{"en":"90 days","ar":"90 يومًا","fr":"90 jours","de":"90 Tage","tr":"90 gün","es":"90 días","id":"90 hari","ur":"90 دن"},"Getelde herhalingen in gekozen periode:":{"en":"Counted repetitions in the selected period:","ar":"التكرارات المسجلة في الفترة المحددة:","fr":"Répétitions comptées dans la période choisie :","de":"Gezählte Wiederholungen im Zeitraum:","tr":"Seçili dönemdeki tekrar sayısı:","es":"Repeticiones en el periodo elegido:","id":"Pengulangan dalam periode pilihan:","ur":"منتخب مدت کی گنی گئی تکرار:"},"Assabile-adhancatalogus":{"en":"Assabile adhan catalogue","ar":"دليل الأذان من السبيل","fr":"Catalogue d’adhans Assabile","de":"Assabile-Adhan-Katalog","tr":"Assabile ezan kataloğu","es":"Catálogo de adanes de Assabile","id":"Katalog azan Assabile","ur":"اسّبیل اذان کیٹلاگ"},"Kies Fajr alleen voor een opname met ‘As-salatu khayrun min an-nawm’.":{"en":"Choose Fajr only for a recording with “As-salatu khayrun min an-nawm.”","ar":"اختر الفجر فقط للتسجيل الذي يتضمن «الصلاة خير من النوم».","fr":"Choisissez Fajr uniquement pour un enregistrement contenant « As-salatu khayrun min an-nawm ».","de":"Wähle Fajr nur für Aufnahmen mit „As-salatu khayrun min an-nawm“.","tr":"“Es-salâtü hayrun mine’n-nevm” ifadesini içeren kayıtlar için sabah namazını seçin.","es":"Elige Fajr solo para una grabación que incluya «As-salatu khayrun min an-nawm».","id":"Pilih Subuh hanya untuk rekaman yang memuat “As-salatu khayrun min an-nawm”.","ur":"فجر صرف اس ریکارڈنگ کے لیے منتخب کریں جس میں «الصلاة خير من النوم» ہو۔"},"Toevoegen aan Fajr":{"en":"Add to Fajr","ar":"إضافة إلى الفجر","fr":"Ajouter à Fajr","de":"Zu Fajr hinzufügen","tr":"Sabah namazına ekle","es":"Añadir a Fajr","id":"Tambahkan ke Subuh","ur":"فجر میں شامل کریں"},"Verwijderen uit Fajr":{"en":"Remove from Fajr","ar":"إزالة من الفجر","fr":"Retirer de Fajr","de":"Aus Fajr entfernen","tr":"Sabah namazından kaldır","es":"Quitar de Fajr","id":"Hapus dari Subuh","ur":"فجر سے ہٹائیں"},"Verplaatsen naar Fajr":{"en":"Move to Fajr","ar":"نقل إلى الفجر","fr":"Déplacer vers Fajr","de":"Zu Fajr verschieben","tr":"Sabah namazına taşı","es":"Mover a Fajr","id":"Pindahkan ke Subuh","ur":"فجر میں منتقل کریں"},"Toevoegen aan overige gebeden":{"en":"Add to other prayers","ar":"إضافة إلى الصلوات الأخرى","fr":"Ajouter aux autres prières","de":"Zu den übrigen Gebeten hinzufügen","tr":"Diğer namazlara ekle","es":"Añadir a las demás oraciones","id":"Tambahkan ke salat lainnya","ur":"دیگر نمازوں میں شامل کریں"},"Verwijderen uit overige gebeden":{"en":"Remove from other prayers","ar":"إزالة من الصلوات الأخرى","fr":"Retirer des autres prières","de":"Aus den übrigen Gebeten entfernen","tr":"Diğer namazlardan kaldır","es":"Quitar de las demás oraciones","id":"Hapus dari salat lainnya","ur":"دیگر نمازوں سے ہٹائیں"},"Verplaatsen naar overige gebeden":{"en":"Move to other prayers","ar":"نقل إلى الصلوات الأخرى","fr":"Déplacer vers les autres prières","de":"Zu den übrigen Gebeten verschieben","tr":"Diğer namazlara taşı","es":"Mover a las demás oraciones","id":"Pindahkan ke salat lainnya","ur":"دیگر نمازوں میں منتقل کریں"},"Op speakers":{"en":"On speakers","ar":"على مكبرات الصوت","fr":"Sur les enceintes","de":"Auf Lautsprechern","tr":"Hoparlörlerde","es":"En altavoces","id":"Di pengeras suara","ur":"اسپیکروں پر"},"Stop speakers":{"en":"Stop speakers","ar":"إيقاف مكبرات الصوت","fr":"Arrêter les enceintes","de":"Lautsprecher stoppen","tr":"Hoparlörleri durdur","es":"Detener altavoces","id":"Hentikan pengeras suara","ur":"اسپیکر بند کریں"},"Onbekende muezzin":{"en":"Unidentified muezzin","ar":"مؤذن غير معروف","fr":"Muezzin non identifié","de":"Unbekannter Muezzin","tr":"Bilinmeyen müezzin","es":"Muecín no identificado","id":"Muazin tidak diketahui","ur":"نامعلوم مؤذن"},"Deze opname kan niet worden afgespeeld.":{"en":"This recording could not be played.","ar":"تعذر تشغيل هذا التسجيل.","fr":"Impossible de lire cet enregistrement.","de":"Diese Aufnahme konnte nicht abgespielt werden.","tr":"Bu kayıt oynatılamadı.","es":"No se pudo reproducir esta grabación.","id":"Rekaman ini tidak dapat diputar.","ur":"یہ ریکارڈنگ چلائی نہیں جا سکی۔"},"Vertaling laden. Nederlandse bron wordt getoond.":{"en":"Loading translation. Showing the Dutch source.","ar":"جارٍ تحميل الترجمة. يُعرض النص الهولندي.","fr":"Chargement de la traduction. Le texte néerlandais est affiché.","de":"Übersetzung wird geladen. Der niederländische Text wird angezeigt.","tr":"Çeviri yükleniyor. Hollandaca kaynak gösteriliyor.","es":"Cargando la traducción. Se muestra la fuente en neerlandés.","id":"Memuat terjemahan. Sumber bahasa Belanda ditampilkan.","ur":"ترجمہ لوڈ ہو رہا ہے۔ ڈچ ماخذ دکھایا جا رہا ہے۔"},"Vertaling ontbreekt. Nederlandse bron wordt getoond.":{"en":"Translation missing. Showing the Dutch source.","ar":"الترجمة غير متوفرة. يُعرض النص الهولندي.","fr":"Traduction manquante. Le texte néerlandais est affiché.","de":"Übersetzung fehlt. Der niederländische Text wird angezeigt.","tr":"Çeviri yok. Hollandaca kaynak gösteriliyor.","es":"Falta la traducción. Se muestra la fuente en neerlandés.","id":"Terjemahan belum tersedia. Sumber bahasa Belanda ditampilkan.","ur":"ترجمہ دستیاب نہیں۔ ڈچ ماخذ دکھایا جا رہا ہے۔"},"Vertaling onbereikbaar. Nederlandse bron wordt getoond.":{"en":"Translation unreachable. Showing the Dutch source.","ar":"تعذر تحميل الترجمة. يُعرض النص الهولندي.","fr":"Traduction inaccessible. Le texte néerlandais est affiché.","de":"Übersetzung ist nicht erreichbar. Der niederländische Text wird angezeigt.","tr":"Çeviriye ulaşılamıyor. Hollandaca kaynak gösteriliyor.","es":"No se puede acceder a la traducción. Se muestra la fuente en neerlandés.","id":"Terjemahan tidak dapat diakses. Sumber bahasa Belanda ditampilkan.","ur":"ترجمے تک رسائی ممکن نہیں۔ ڈچ ماخذ دکھایا جا رہا ہے۔"},"Diagnose":{"en":"Diagnostics","ar":"التشخيص","fr":"Diagnostic","de":"Diagnose","tr":"Tanılama","es":"Diagnóstico","id":"Diagnostik","ur":"تشخیص"},"Diagnosebestand bekijken":{"en":"Preview diagnostic file","ar":"معاينة ملف التشخيص","fr":"Aperçu du fichier de diagnostic","de":"Diagnosedatei ansehen","tr":"Tanılama dosyasını görüntüle","es":"Ver el archivo de diagnóstico","id":"Pratinjau berkas diagnostik","ur":"تشخیصی فائل دیکھیں"},"Diagnosebestand opslaan":{"en":"Save diagnostic file","ar":"حفظ ملف التشخيص","fr":"Enregistrer le fichier de diagnostic","de":"Diagnosedatei speichern","tr":"Tanılama dosyasını kaydet","es":"Guardar el archivo de diagnóstico","id":"Simpan berkas diagnostik","ur":"تشخیصی فائل محفوظ کریں"},"Kies speakergroepen zonder gedeelde leden.":{"en":"Choose speaker groups without shared members.","ar":"اختر مجموعات سماعات لا تشترك في أي جهاز.","fr":"Choisissez des groupes d’enceintes sans membre commun.","de":"Wähle Lautsprechergruppen ohne gemeinsame Mitglieder.","tr":"Ortak üyesi olmayan hoparlör grupları seçin.","es":"Elige grupos de altavoces sin miembros compartidos.","id":"Pilih grup speaker tanpa anggota yang sama.","ur":"ایسے اسپیکر گروپ منتخب کریں جن میں کوئی اسپیکر مشترک نہ ہو۔"},"Ochtendadhkar":{"en":"Morning adhkar","ar":"أذكار الصباح","fr":"Adhkar du matin","de":"Morgen-Adhkar","tr":"Sabah zikirleri","es":"Adhkar de la mañana","id":"Zikir pagi","ur":"صبح کے اذکار"},"Avondadhkar":{"en":"Evening adhkar","ar":"أذكار المساء","fr":"Adhkar du soir","de":"Abend-Adhkar","tr":"Akşam zikirleri","es":"Adhkar de la tarde","id":"Zikir petang","ur":"شام کے اذکار"},"Sessie afgerond":{"en":"Session complete","ar":"اكتملت الجلسة","fr":"Session terminée","de":"Sitzung abgeschlossen","tr":"Oturum tamamlandı","es":"Sesión completada","id":"Sesi selesai","ur":"نشست مکمل ہوئی"},"Nieuwe sessie":{"en":"New session","ar":"جلسة جديدة","fr":"Nouvelle session","de":"Neue Sitzung","tr":"Yeni oturum","es":"Nueva sesión","id":"Sesi baru","ur":"نئی نشست"},"Tekst niet beschikbaar":{"en":"Text unavailable","ar":"النص غير متاح","fr":"Texte indisponible","de":"Text nicht verfügbar","tr":"Metin kullanılamıyor","es":"Texto no disponible","id":"Teks tidak tersedia","ur":"متن دستیاب نہیں"},"Herhalingen":{"en":"Repetitions","ar":"التكرارات","fr":"Répétitions","de":"Wiederholungen","tr":"Tekrarlar","es":"Repeticiones","id":"Pengulangan","ur":"تکرار"},"Na het gebed":{"en":"After prayer","ar":"بعد الصلاة","fr":"Après la prière","de":"Nach dem Gebet","tr":"Namazdan sonra","es":"Después de la oración","id":"Setelah salat","ur":"نماز کے بعد"},"Voor het slapengaan":{"en":"Before sleep","ar":"قبل النوم","fr":"Avant de dormir","de":"Vor dem Schlafengehen","tr":"Uyumadan önce","es":"Antes de dormir","id":"Sebelum tidur","ur":"سونے سے پہلے"},"Beginnersmodus":{"en":"Beginner mode","ar":"وضع المبتدئ","fr":"Mode débutant","de":"Anfängermodus","tr":"Başlangıç modu","es":"Modo principiante","id":"Mode pemula","ur":"ابتدائی موڈ"},"Fonetische weergave":{"en":"Show transliteration","ar":"إظهار النقل الصوتي","fr":"Afficher la translittération","de":"Umschrift anzeigen","tr":"Okunuşu göster","es":"Mostrar transliteración","id":"Tampilkan transliterasi","ur":"تلفظ دکھائیں"},"De gedeelde voortgang aan dit account koppelen?":{"en":"Attach shared progress to this account?","ar":"هل تريد ربط التقدم المشترك بهذا الحساب؟","fr":"Associer la progression partagée à ce compte ?","de":"Geteilten Fortschritt diesem Konto zuordnen?","tr":"Paylaşılan ilerleme bu hesaba bağlansın mı?","es":"¿Vincular el progreso compartido a esta cuenta?","id":"Tautkan progres bersama ke akun ini?","ur":"مشترکہ پیش رفت اس اکاؤنٹ سے منسلک کریں؟"},"Dag":{"en":"Day","ar":"يوم","fr":"Jour","de":"Tag","tr":"Gün","es":"Día","id":"Hari","ur":"دن"},"Niet geregistreerd":{"en":"Unrecorded","ar":"غير مسجّل","fr":"Non renseigné","de":"Nicht erfasst","tr":"Kaydedilmedi","es":"Sin registrar","id":"Belum dicatat","ur":"درج نہیں"},"Gebeden":{"en":"Prayed","ar":"أُدّيت الصلاة","fr":"Prière accomplie","de":"Gebetet","tr":"Kılındı","es":"Oración realizada","id":"Sudah salat","ur":"نماز ادا کی"},"Vrijgesteld":{"en":"Exempt","ar":"معفى","fr":"Dispensé","de":"Befreit","tr":"Muaf","es":"Exento","id":"Dikecualikan","ur":"مستثنیٰ"},"Afgelopen zeven dagen":{"en":"Past seven days","ar":"الأيام السبعة الماضية","fr":"Sept derniers jours","de":"Letzte sieben Tage","tr":"Son yedi gün","es":"Últimos siete días","id":"Tujuh hari terakhir","ur":"گزشتہ سات دن"},"Voortgang voor je eigen profiel.":{"en":"Progress for your own profile.","ar":"التقدم الخاص بملفك الشخصي.","fr":"Progression de votre profil.","de":"Fortschritt deines eigenen Profils.","tr":"Kendi profilinizin ilerlemesi.","es":"Progreso de tu perfil.","id":"Progres untuk profil Anda.","ur":"آپ کے اپنے پروفائل کی پیش رفت۔"},"Begin bij wudu en volg daarna het gebed stap voor stap.":{"en":"Start with wudu, then follow the prayer step by step.","ar":"ابدأ بالوضوء ثم اتبع خطوات الصلاة.","fr":"Commencez par les ablutions, puis suivez la prière pas à pas.","de":"Beginne mit der Gebetswaschung und folge dann dem Gebet Schritt für Schritt.","tr":"Abdestle başlayın, ardından namazı adım adım takip edin.","es":"Empieza con la ablución y sigue la oración paso a paso.","id":"Mulailah dengan wudu, lalu ikuti langkah-langkah salat.","ur":"وضو سے شروع کریں، پھر نماز کے مراحل دیکھیں۔"},"Favoriet opslaan":{"en":"Save favorite","ar":"حفظ في المفضلة","fr":"Ajouter aux favoris","de":"Favorit speichern","tr":"Favorilere kaydet","es":"Guardar favorito","id":"Simpan favorit","ur":"پسندیدہ میں محفوظ کریں"},"Opgeslagen verzen":{"en":"Saved verses","ar":"الآيات المحفوظة","fr":"Versets enregistrés","de":"Gespeicherte Verse","tr":"Kaydedilen ayetler","es":"Aleyas guardadas","id":"Ayat tersimpan","ur":"محفوظ آیات"},"Open in Quran Studio":{"en":"Open in Quran Studio","ar":"افتح في استوديو القرآن","fr":"Ouvrir dans Quran Studio","de":"In Quran Studio öffnen","tr":"Quran Studio’da aç","es":"Abrir en Quran Studio","id":"Buka di Quran Studio","ur":"قرآن اسٹوڈیو میں کھولیں"},"Vers in Quran Studio":{"en":"Verse in Quran Studio","ar":"آية في استوديو القرآن","fr":"Verset dans Quran Studio","de":"Vers in Quran Studio","tr":"Quran Studio’da ayet","es":"Aleya en Quran Studio","id":"Ayat di Quran Studio","ur":"قرآن اسٹوڈیو میں آیت"},"Mijn privégegevens beheren":{"en":"Manage my private data","ar":"إدارة بياناتي الخاصة","fr":"Gérer mes données privées","de":"Meine privaten Daten verwalten","tr":"Özel verilerimi yönet","es":"Gestionar mis datos privados","id":"Kelola data pribadi saya","ur":"میرا ذاتی ڈیٹا منظم کریں"},"Mijn profiel downloaden":{"en":"Download my profile","ar":"تنزيل ملفي الشخصي","fr":"Télécharger mon profil","de":"Mein Profil herunterladen","tr":"Profilimi indir","es":"Descargar mi perfil","id":"Unduh profil saya","ur":"میرا پروفائل ڈاؤن لوڈ کریں"},"Mijn profiel wissen":{"en":"Erase my profile","ar":"حذف ملفي الشخصي","fr":"Effacer mon profil","de":"Mein Profil löschen","tr":"Profilimi sil","es":"Borrar mi perfil","id":"Hapus profil saya","ur":"میرا پروفائل مٹائیں"},"Al je eigen voortgang en voorkeuren wissen?":{"en":"Erase all your own progress and preferences?","ar":"هل تريد حذف كل تقدمك وتفضيلاتك؟","fr":"Effacer toute votre progression et vos préférences ?","de":"Deinen gesamten Fortschritt und deine Einstellungen löschen?","tr":"Tüm ilerlemeniz ve tercihleriniz silinsin mi?","es":"¿Borrar todo tu progreso y tus preferencias?","id":"Hapus semua progres dan preferensi Anda?","ur":"اپنی تمام پیش رفت اور ترجیحات مٹائیں؟"},"Mijn vastenplanning":{"en":"My fasting plan","ar":"خطة صيامي","fr":"Mon calendrier de jeûne","de":"Mein Fastenplan","tr":"Oruç planım","es":"Mi plan de ayuno","id":"Rencana puasa saya","ur":"میرے روزوں کا منصوبہ"},"Dag plannen":{"en":"Plan a day","ar":"إضافة يوم","fr":"Planifier un jour","de":"Tag planen","tr":"Gün planla","es":"Planificar un día","id":"Jadwalkan hari","ur":"دن شامل کریں"},"Dag verwijderen":{"en":"Remove day","ar":"إزالة اليوم","fr":"Retirer le jour","de":"Tag entfernen","tr":"Günü kaldır","es":"Quitar día","id":"Hapus hari","ur":"دن ہٹائیں"},"Logboek goede daden starten":{"en":"Start good deeds log","ar":"بدء سجل الأعمال الصالحة","fr":"Commencer le journal des bonnes actions","de":"Tagebuch für gute Taten starten","tr":"İyilik günlüğünü başlat","es":"Iniciar diario de buenas acciones","id":"Mulai catatan kebaikan","ur":"نیک اعمال کا ریکارڈ شروع کریں"},"Logboek goede daden pauzeren":{"en":"Pause good deeds log","ar":"إيقاف سجل الأعمال الصالحة مؤقتًا","fr":"Suspendre le journal des bonnes actions","de":"Tagebuch für gute Taten pausieren","tr":"İyilik günlüğünü duraklat","es":"Pausar diario de buenas acciones","id":"Jeda catatan kebaikan","ur":"نیک اعمال کا ریکارڈ روکیں"},"Mijn maanddoel":{"en":"My monthly goal","ar":"هدفي الشهري","fr":"Mon objectif mensuel","de":"Mein Monatsziel","tr":"Aylık hedefim","es":"Mi objetivo mensual","id":"Target bulanan saya","ur":"میرا ماہانہ ہدف"},"Goede daden vandaag":{"en":"Good deeds today","ar":"الأعمال الصالحة اليوم","fr":"Bonnes actions du jour","de":"Gute Taten heute","tr":"Bugünkü iyilikler","es":"Buenas acciones de hoy","id":"Kebaikan hari ini","ur":"آج کے نیک اعمال"},"Goede daden deze maand":{"en":"Good deeds this month","ar":"الأعمال الصالحة هذا الشهر","fr":"Bonnes actions du mois","de":"Gute Taten diesen Monat","tr":"Bu ayki iyilikler","es":"Buenas acciones de este mes","id":"Kebaikan bulan ini","ur":"اس ماہ کے نیک اعمال"},"Herinnering uitzetten":{"en":"Turn off reminder","ar":"إيقاف التذكير","fr":"Désactiver le rappel","de":"Erinnerung ausschalten","tr":"Hatırlatmayı kapat","es":"Desactivar recordatorio","id":"Matikan pengingat","ur":"یاد دہانی بند کریں"},"Herinnering op dit scherm":{"en":"Reminder on this screen","ar":"تذكير على هذه الشاشة","fr":"Rappel sur cet écran","de":"Erinnerung auf diesem Bildschirm","tr":"Bu ekranda hatırlat","es":"Recordatorio en esta pantalla","id":"Pengingat di layar ini","ur":"اس اسکرین پر یاد دہانی"},"Je hebt vandaag nog geen goede daad genoteerd.":{"en":"You have not recorded a good deed today.","ar":"لم تسجل عملًا صالحًا اليوم.","fr":"Vous n’avez pas encore noté de bonne action aujourd’hui.","de":"Du hast heute noch keine gute Tat eingetragen.","tr":"Bugün henüz bir iyilik kaydetmediniz.","es":"Aún no has anotado ninguna buena acción hoy.","id":"Anda belum mencatat kebaikan hari ini.","ur":"آپ نے آج کوئی نیک عمل درج نہیں کیا۔"},"Logboek goede daden wissen":{"en":"Erase good deeds log","ar":"حذف سجل الأعمال الصالحة","fr":"Effacer le journal des bonnes actions","de":"Tagebuch für gute Taten löschen","tr":"İyilik günlüğünü sil","es":"Borrar diario de buenas acciones","id":"Hapus catatan kebaikan","ur":"نیک اعمال کا ریکارڈ مٹائیں"},"Logboek goede daden wissen?":{"en":"Erase the good deeds log?","ar":"هل تريد حذف سجل الأعمال الصالحة؟","fr":"Effacer le journal des bonnes actions ?","de":"Tagebuch für gute Taten löschen?","tr":"İyilik günlüğü silinsin mi?","es":"¿Borrar el diario de buenas acciones?","id":"Hapus catatan kebaikan?","ur":"نیک اعمال کا ریکارڈ مٹائیں؟"},"Eerste vers":{"en":"First verse","ar":"الآية الأولى","fr":"Premier verset","de":"Erster Vers","tr":"İlk ayet","es":"Primera aleya","id":"Ayat pertama","ur":"پہلی آیت"},"Laatste vers":{"en":"Last verse","ar":"الآية الأخيرة","fr":"Dernier verset","de":"Letzter Vers","tr":"Son ayet","es":"Última aleya","id":"Ayat terakhir","ur":"آخری آیت"},"Herhalingen per vers":{"en":"Repetitions per verse","ar":"التكرار لكل آية","fr":"Répétitions par verset","de":"Wiederholungen pro Vers","tr":"Ayet başına tekrar","es":"Repeticiones por aleya","id":"Pengulangan per ayat","ur":"ہر آیت کی تکرار"},"Pauze in seconden":{"en":"Pause in seconds","ar":"مدة التوقف بالثواني","fr":"Pause en secondes","de":"Pause in Sekunden","tr":"Saniye cinsinden duraklama","es":"Pausa en segundos","id":"Jeda dalam detik","ur":"وقفہ سیکنڈ میں"},"Oefenen op dit apparaat":{"en":"Practice on this device","ar":"التدريب على هذا الجهاز","fr":"S’entraîner sur cet appareil","de":"Auf diesem Gerät üben","tr":"Bu cihazda alıştırma yap","es":"Practicar en este dispositivo","id":"Berlatih di perangkat ini","ur":"اس آلے پر مشق کریں"},"Audio niet beschikbaar":{"en":"Audio unavailable","ar":"الصوت غير متاح","fr":"Audio indisponible","de":"Audio nicht verfügbar","tr":"Ses kullanılamıyor","es":"Audio no disponible","id":"Audio tidak tersedia","ur":"آڈیو دستیاب نہیں"},"Je favorieten staan in je eigen profiel.":{"en":"Your favorites are saved in your profile.","ar":"تُحفظ المفضلة في ملفك الشخصي.","fr":"Vos favoris sont enregistrés dans votre profil.","de":"Deine Favoriten werden in deinem Profil gespeichert.","tr":"Favorilerin kendi profilinde saklanır.","es":"Tus favoritos se guardan en tu perfil.","id":"Favoritmu tersimpan di profilmu.","ur":"آپ کی پسندیدہ احادیث آپ کے اپنے پروفائل میں محفوظ ہوتی ہیں۔"},"Je kunt tot 90 dagen geschiedenis bewaren in je profiel. De teller op nul zetten bewaart je geschiedenis.":{"en":"You can keep up to 90 days of history in your profile. Resetting the counter keeps your history.","ar":"يمكنك الاحتفاظ بسجل يصل إلى 90 يومًا في ملفك الشخصي. يبقى السجل عند تصفير العداد.","fr":"Votre profil peut conserver jusqu’à 90 jours d’historique. Remettre le compteur à zéro conserve cet historique.","de":"Du kannst bis zu 90 Tage Verlauf in deinem Profil speichern. Der Verlauf bleibt beim Zurücksetzen des Zählers erhalten.","tr":"Profilinde 90 güne kadar geçmiş kaydı tutabilirsin. Sayacı sıfırladığında geçmişin korunur.","es":"Puedes guardar hasta 90 días de historial en tu perfil. Al reiniciar el contador se conserva el historial.","id":"Kamu dapat menyimpan riwayat hingga 90 hari di profilmu. Riwayat tetap tersimpan saat penghitung diatur ulang.","ur":"آپ اپنے پروفائل میں 90 دن تک کا ریکارڈ محفوظ رکھ سکتے ہیں۔ گنتی صفر کرنے پر ریکارڈ برقرار رہتا ہے۔"},"Reciteur en opname":{"en":"Reciter and recording","ar":"القارئ والتسجيل","fr":"Récitateur et enregistrement","de":"Rezitator und Aufnahme","tr":"Kâri ve kayıt","es":"Recitador y grabación","id":"Qari dan rekaman","ur":"قاری اور ریکارڈنگ"},"Tijd op vrijdag":{"en":"Friday time","ar":"وقت يوم الجمعة","fr":"Heure le vendredi","de":"Uhrzeit am Freitag","tr":"Cuma saati","es":"Hora del viernes","id":"Waktu hari Jumat","ur":"جمعے کا وقت"},"Al-Kahf automatisch afspelen":{"en":"Play Al-Kahf automatically","ar":"تشغيل سورة الكهف تلقائيًا","fr":"Lire Al-Kahf automatiquement","de":"Al-Kahf automatisch abspielen","tr":"Kehf Suresini otomatik oynat","es":"Reproducir Al-Kahf automáticamente","id":"Putar Al-Kahf secara otomatis","ur":"سورۃ الکہف خود بخود چلائیں"},"Volgende recitatie":{"en":"Next recitation","ar":"التلاوة القادمة","fr":"Prochaine récitation","de":"Nächste Rezitation","tr":"Sonraki tilavet","es":"Próxima recitación","id":"Tilawah berikutnya","ur":"اگلی تلاوت"},"Nu afspelen":{"en":"Play now","ar":"تشغيل الآن","fr":"Lire maintenant","de":"Jetzt abspielen","tr":"Şimdi oynat","es":"Reproducir ahora","id":"Putar sekarang","ur":"ابھی چلائیں"},"Soera Al-Kahf":{"en":"Surah Al-Kahf","ar":"سورة الكهف","fr":"Sourate Al-Kahf","de":"Sure Al-Kahf","tr":"Kehf Suresi","es":"Sura Al-Kahf","id":"Surah Al-Kahf","ur":"سورۃ الکہف"},"Al-Kahf speelt":{"en":"Al-Kahf is playing","ar":"تُتلى سورة الكهف","fr":"Lecture d’Al-Kahf en cours","de":"Al-Kahf wird abgespielt","tr":"Kehf Suresi oynatılıyor","es":"Se está reproduciendo Al-Kahf","id":"Al-Kahf sedang diputar","ur":"سورۃ الکہف چل رہی ہے"},"Al-Kahf beëindigd":{"en":"Al-Kahf ended","ar":"انتهت تلاوة الكهف","fr":"Lecture d’Al-Kahf terminée","de":"Al-Kahf beendet","tr":"Kehf Suresi sona erdi","es":"Al-Kahf ha terminado","id":"Pemutaran Al-Kahf selesai","ur":"سورۃ الکہف کی تلاوت ختم ہوئی"},"Al-Kahf gestopt":{"en":"Al-Kahf stopped","ar":"توقفت تلاوة الكهف","fr":"Lecture d’Al-Kahf arrêtée","de":"Al-Kahf gestoppt","tr":"Kehf Suresi durduruldu","es":"Al-Kahf se ha detenido","id":"Al-Kahf dihentikan","ur":"سورۃ الکہف روک دی گئی"},"Adhan of wekroep heeft voorrang":{"en":"The adhan or wake-up call takes priority","ar":"الأولوية للأذان أو نداء الإيقاظ","fr":"Priorité à l’adhan ou au réveil","de":"Gebets- oder Weckruf hat Vorrang","tr":"Ezan veya uyandırma çağrısı öncelikli","es":"El adhan o la llamada para despertar tiene prioridad","id":"Azan atau panggilan bangun diutamakan","ur":"اذان یا جگانے کی آواز کو ترجیح حاصل ہے"},"Al-Kahf aangevraagd":{"en":"Al-Kahf playback requested","ar":"طُلب تشغيل سورة الكهف","fr":"Lecture d’Al-Kahf demandée","de":"Wiedergabe von Al-Kahf angefordert","tr":"Kehf Suresi oynatma isteği gönderildi","es":"Se solicitó reproducir Al-Kahf","id":"Pemutaran Al-Kahf diminta","ur":"سورۃ الکہف چلانے کی درخواست بھیجی گئی"},"Licht herstellen na (minuten, 0 = uit)":{"en":"Restore lights after (minutes, 0 = off)","ar":"استعادة الإضاءة بعد (بالدقائق، 0 للتعطيل)","fr":"Rétablir l’éclairage après (minutes, 0 = désactivé)","de":"Licht wiederherstellen nach (Minuten, 0 = aus)","tr":"Işıkları geri yükleme süresi (dakika, 0 = kapalı)","es":"Restaurar las luces tras (minutos, 0 = desactivado)","id":"Pulihkan lampu setelah (menit, 0 = nonaktif)","ur":"روشنیاں بحال کرنے کا وقفہ (منٹ، 0 = بند)"},"Overgang voor geschikte scènes (seconden)":{"en":"Transition for supported scenes (seconds)","ar":"مدة الانتقال للمشاهد المدعومة (ثوانٍ)","fr":"Transition pour les scènes compatibles (secondes)","de":"Übergang für unterstützte Szenen (Sekunden)","tr":"Desteklenen sahnelerde geçiş (saniye)","es":"Transición para escenas compatibles (segundos)","id":"Transisi untuk adegan yang mendukung (detik)","ur":"مطابقت رکھنے والے مناظر کی تبدیلی (سیکنڈ)"},"Handmatige lichtwijzigingen blijven behouden.":{"en":"Manual light changes are preserved.","ar":"تُحفظ تعديلات الإضاءة اليدوية.","fr":"Les réglages manuels de l’éclairage sont conservés.","de":"Manuelle Lichtänderungen bleiben erhalten.","tr":"Elle yapılan ışık değişiklikleri korunur.","es":"Se conservan los cambios manuales de iluminación.","id":"Perubahan lampu manual dipertahankan.","ur":"روشنی کی دستی تبدیلیاں برقرار رہتی ہیں۔"},"Betrokken lampen":{"en":"Lights affected","ar":"المصابيح المعنية","fr":"Lampes concernées","de":"Betroffene Lampen","tr":"İlgili lambalar","es":"Luces afectadas","id":"Lampu terkait","ur":"متعلقہ لائٹس"},"Vrijstellingsperioden":{"en":"Exemption periods","ar":"فترات الإعفاء","fr":"Périodes de dispense","de":"Befreiungszeiträume","tr":"Muafiyet dönemleri","es":"Períodos de exención","id":"Periode pengecualian","ur":"استثنا کی مدتیں"},"Begindatum":{"en":"Start date","ar":"تاريخ البدء","fr":"Date de début","de":"Startdatum","tr":"Başlangıç tarihi","es":"Fecha de inicio","id":"Tanggal mulai","ur":"آغاز کی تاریخ"},"Einddatum":{"en":"End date","ar":"تاريخ الانتهاء","fr":"Date de fin","de":"Enddatum","tr":"Bitiş tarihi","es":"Fecha de fin","id":"Tanggal akhir","ur":"اختتام کی تاریخ"},"Periode toevoegen":{"en":"Add period","ar":"إضافة فترة","fr":"Ajouter une période","de":"Zeitraum hinzufügen","tr":"Dönem ekle","es":"Añadir período","id":"Tambah periode","ur":"مدت شامل کریں"},"Periode verwijderen":{"en":"Remove period","ar":"حذف الفترة","fr":"Supprimer la période","de":"Zeitraum entfernen","tr":"Dönemi kaldır","es":"Eliminar período","id":"Hapus periode","ur":"مدت حذف کریں"},"Huishoudwekker buiten Ramadan":{"en":"Household wake-up outside Ramadan","ar":"منبه المنزل خارج رمضان","fr":"Réveil du foyer hors Ramadan","de":"Haushaltswecker außerhalb des Ramadan","tr":"Ramazan dışında ev alarmı","es":"Despertador del hogar fuera de Ramadán","id":"Alarm rumah di luar Ramadan","ur":"رمضان کے علاوہ گھر کا الارم"},"Wekdatum":{"en":"Wake-up date","ar":"تاريخ التنبيه","fr":"Date du réveil","de":"Weckdatum","tr":"Alarm tarihi","es":"Fecha del despertador","id":"Tanggal alarm","ur":"الارم کی تاریخ"},"Wekdatum toevoegen":{"en":"Add wake-up date","ar":"إضافة تاريخ للتنبيه","fr":"Ajouter une date de réveil","de":"Weckdatum hinzufügen","tr":"Alarm tarihi ekle","es":"Añadir fecha de alarma","id":"Tambah tanggal alarm","ur":"الارم کی تاریخ شامل کریں"},"Wekdatum verwijderen":{"en":"Remove wake-up date","ar":"حذف تاريخ التنبيه","fr":"Supprimer la date de réveil","de":"Weckdatum entfernen","tr":"Alarm tarihini kaldır","es":"Eliminar fecha de alarma","id":"Hapus tanggal alarm","ur":"الارم کی تاریخ حذف کریں"},"Wekbron (optioneel bij TTS)":{"en":"Wake-up audio (optional with TTS)","ar":"مصدر صوت التنبيه (اختياري مع النطق الآلي)","fr":"Audio du réveil (facultatif avec la synthèse vocale)","de":"Weckton (optional mit Sprachausgabe)","tr":"Uyandırma kaydı (sesli okumada isteğe bağlı)","es":"Audio de alarma (opcional con voz sintética)","id":"Audio alarm (opsional dengan sintesis suara)","ur":"الارم کی آواز (مصنوعی آواز کے ساتھ اختیاری)"},"Wekker op gekozen datums":{"en":"Wake up on selected dates","ar":"التنبيه في التواريخ المختارة","fr":"Réveil aux dates choisies","de":"Wecker an ausgewählten Tagen","tr":"Seçilen tarihlerde alarm","es":"Alarma en las fechas elegidas","id":"Alarm pada tanggal pilihan","ur":"منتخب تاریخوں پر الارم"},"Geen passende Fajr in de geladen kalender":{"en":"No matching Fajr in the loaded calendar","ar":"لا يوجد وقت فجر مطابق في التقويم المحمّل","fr":"Aucun Fajr correspondant dans le calendrier chargé","de":"Keine passende Fajr-Zeit im geladenen Kalender","tr":"Yüklenen takvimde uygun sabah vakti yok","es":"No hay un Fajr coincidente en el calendario cargado","id":"Tidak ada waktu Subuh yang cocok di kalender yang dimuat","ur":"لوڈ شدہ کیلنڈر میں موزوں وقتِ فجر دستیاب نہیں"},"Speakers of speakergroep":{"en":"Speakers or speaker group","ar":"مكبرات الصوت أو مجموعة مكبرات الصوت","fr":"Enceintes ou groupe d’enceintes","de":"Lautsprecher oder Lautsprechergruppe","tr":"Hoparlörler veya hoparlör grubu","es":"Altavoces o grupo de altavoces","id":"Speaker atau grup speaker","ur":"اسپیکر یا اسپیکر گروپ"},"Groep":{"en":"Group","ar":"مجموعة","fr":"Groupe","de":"Gruppe","tr":"Grup","es":"Grupo","id":"Grup","ur":"گروپ"},"Afspeellijsten en favorieten":{"en":"Playlists and favorites","ar":"قوائم التشغيل والمفضلة","fr":"Listes de lecture et favoris","de":"Wiedergabelisten und Favoriten","tr":"Çalma listeleri ve favoriler","es":"Listas de reproducción y favoritos","id":"Daftar putar dan favorit","ur":"پلے لسٹس اور پسندیدہ"},"Lijst":{"en":"List","ar":"القائمة","fr":"Liste","de":"Liste","tr":"Liste","es":"Lista","id":"Daftar","ur":"فہرست"},"Nieuwe afspeellijst":{"en":"New playlist","ar":"قائمة تشغيل جديدة","fr":"Nouvelle liste de lecture","de":"Neue Wiedergabeliste","tr":"Yeni çalma listesi","es":"Nueva lista de reproducción","id":"Daftar putar baru","ur":"نئی پلے لسٹ"},"Lijst maken":{"en":"Create list","ar":"إنشاء قائمة","fr":"Créer une liste","de":"Liste erstellen","tr":"Liste oluştur","es":"Crear lista","id":"Buat daftar","ur":"فہرست بنائیں"},"Voeg gekozen opname toe":{"en":"Add selected recording","ar":"أضف التسجيل المحدد","fr":"Ajouter l’enregistrement choisi","de":"Ausgewählte Aufnahme hinzufügen","tr":"Seçilen kaydı ekle","es":"Añadir la grabación seleccionada","id":"Tambahkan rekaman terpilih","ur":"منتخب ریکارڈنگ شامل کریں"},"Opnamen":{"en":"Recordings","ar":"التسجيلات","fr":"Enregistrements","de":"Aufnahmen","tr":"Kayıtlar","es":"Grabaciones","id":"Rekaman","ur":"ریکارڈنگز"},"Omhoog":{"en":"Move up","ar":"تحريك لأعلى","fr":"Monter","de":"Nach oben","tr":"Yukarı taşı","es":"Subir","id":"Naikkan","ur":"اوپر کریں"},"Omlaag":{"en":"Move down","ar":"تحريك لأسفل","fr":"Descendre","de":"Nach unten","tr":"Aşağı taşı","es":"Bajar","id":"Turunkan","ur":"نیچے کریں"},"Verwijder opname":{"en":"Remove recording","ar":"إزالة التسجيل","fr":"Retirer l’enregistrement","de":"Aufnahme entfernen","tr":"Kaydı kaldır","es":"Quitar grabación","id":"Hapus rekaman","ur":"ریکارڈنگ ہٹائیں"},"Luisterplek bewaren":{"en":"Save listening position","ar":"حفظ موضع الاستماع","fr":"Mémoriser la position","de":"Hörposition speichern","tr":"Dinleme konumunu kaydet","es":"Guardar posición de escucha","id":"Simpan posisi dengar","ur":"سننے کی جگہ محفوظ کریں"},"Lijst afspelen of hervatten":{"en":"Play or resume list","ar":"تشغيل القائمة أو استئنافها","fr":"Lire ou reprendre la liste","de":"Liste abspielen oder fortsetzen","tr":"Listeyi oynat veya sürdür","es":"Reproducir o reanudar lista","id":"Putar atau lanjutkan daftar","ur":"فہرست چلائیں یا جاری رکھیں"},"Verwijder lege lijst":{"en":"Delete empty list","ar":"حذف القائمة الفارغة","fr":"Supprimer la liste vide","de":"Leere Liste löschen","tr":"Boş listeyi sil","es":"Eliminar lista vacía","id":"Hapus daftar kosong","ur":"خالی فہرست حذف کریں"},"Opname niet beschikbaar":{"en":"Recording unavailable","ar":"التسجيل غير متاح","fr":"Enregistrement indisponible","de":"Aufnahme nicht verfügbar","tr":"Kayıt kullanılamıyor","es":"Grabación no disponible","id":"Rekaman tidak tersedia","ur":"ریکارڈنگ دستیاب نہیں"},"Kies een unieke lijstnaam":{"en":"Choose a unique list name","ar":"اختر اسماً فريداً للقائمة","fr":"Choisissez un nom de liste unique","de":"Einen eindeutigen Listennamen wählen","tr":"Benzersiz bir liste adı seçin","es":"Elige un nombre de lista único","id":"Pilih nama daftar yang unik","ur":"فہرست کے لیے منفرد نام چنیں"},"Opname staat al in deze lijst":{"en":"Recording is already in this list","ar":"التسجيل موجود في هذه القائمة","fr":"Cet enregistrement figure déjà dans la liste","de":"Aufnahme bereits in dieser Liste","tr":"Kayıt zaten bu listede","es":"La grabación ya está en esta lista","id":"Rekaman sudah ada di daftar ini","ur":"ریکارڈنگ اس فہرست میں پہلے ہی موجود ہے"},"Speel eerst deze opname af":{"en":"Play this recording first","ar":"شغّل هذا التسجيل أولاً","fr":"Lisez d’abord cet enregistrement","de":"Diese Aufnahme zuerst abspielen","tr":"Önce bu kaydı oynatın","es":"Reproduce primero esta grabación","id":"Putar rekaman ini dahulu","ur":"پہلے یہ ریکارڈنگ چلائیں"},"Luisterplek opgeslagen":{"en":"Listening position saved","ar":"تم حفظ موضع الاستماع","fr":"Position d’écoute enregistrée","de":"Hörposition gespeichert","tr":"Dinleme konumu kaydedildi","es":"Posición guardada","id":"Posisi dengar disimpan","ur":"سننے کی جگہ محفوظ ہو گئی"},"Lijst opgeslagen":{"en":"List saved","ar":"تم حفظ القائمة","fr":"Liste enregistrée","de":"Liste gespeichert","tr":"Liste kaydedildi","es":"Lista guardada","id":"Daftar disimpan","ur":"فہرست محفوظ ہو گئی"},"Deze uitgang hervat vanaf het begin van de opname":{"en":"This output resumes at the start of the recording","ar":"يستأنف هذا المخرج من بداية التسجيل","fr":"Cette sortie reprend au début de l’enregistrement","de":"Dieser Ausgang setzt am Anfang der Aufnahme fort","tr":"Bu çıkış kaydın başından devam eder","es":"Esta salida reanuda desde el principio de la grabación","id":"Perangkat ini melanjutkan dari awal rekaman","ur":"یہ آؤٹ پٹ ریکارڈنگ کے شروع سے چلتا ہے"},"Mijn Ramadan":{"en":"My Ramadan","ar":"رمضاني","fr":"Mon Ramadan","de":"Mein Ramadan","tr":"Ramazanım","es":"Mi Ramadán","id":"Ramadan saya","ur":"میرا رمضان"},"Komende Ramadan":{"en":"Upcoming Ramadan","ar":"رمضان القادم","fr":"Ramadan à venir","de":"Kommender Ramadan","tr":"Gelecek Ramazan","es":"Próximo Ramadán","id":"Ramadan mendatang","ur":"آنے والا رمضان"},"Vorige Ramadan":{"en":"Previous Ramadan","ar":"رمضان الماضي","fr":"Ramadan précédent","de":"Vergangener Ramadan","tr":"Geçen Ramazan","es":"Ramadán anterior","id":"Ramadan sebelumnya","ur":"گزشتہ رمضان"},"Markeer de dagen die je zelf wilt bijhouden.":{"en":"Mark the days you want to track.","ar":"حدّد الأيام التي تودّ تسجيلها.","fr":"Marquez les jours que vous souhaitez suivre.","de":"Markiere die Tage, die du festhalten möchtest.","tr":"Takip etmek istediğin günleri işaretle.","es":"Marca los días que quieras registrar.","id":"Tandai hari yang ingin Anda catat.","ur":"جن دنوں کا ریکارڈ رکھنا چاہیں انہیں نشان زد کریں۔"},"Eigen suhoor-opname":{"en":"My suhoor recording","ar":"تسجيل السحور الخاص بي","fr":"Mon enregistrement pour le suhoor","de":"Eigene Suhur-Aufnahme","tr":"Kendi sahur kaydım","es":"Mi grabación para el suhoor","id":"Rekaman sahur saya","ur":"میری سحری کی ریکارڈنگ"},"Kies een audiobestand of neem maximaal 60 seconden op.":{"en":"Choose an audio file or record up to 60 seconds.","ar":"اختر ملفاً صوتياً أو سجّل حتى 60 ثانية.","fr":"Choisissez un fichier audio ou enregistrez jusqu’à 60 secondes.","de":"Wähle eine Audiodatei oder nimm bis zu 60 Sekunden auf.","tr":"Bir ses dosyası seçin veya en çok 60 saniye kaydedin.","es":"Elige un archivo de audio o graba hasta 60 segundos.","id":"Pilih berkas audio atau rekam hingga 60 detik.","ur":"آڈیو فائل منتخب کریں یا 60 سیکنڈ تک ریکارڈ کریں۔"},"Microfoon starten":{"en":"Start microphone","ar":"تشغيل الميكروفون","fr":"Activer le micro","de":"Mikrofon starten","tr":"Mikrofonu başlat","es":"Activar micrófono","id":"Mulai mikrofon","ur":"مائیک شروع کریں"},"Opname afronden":{"en":"Finish recording","ar":"إنهاء التسجيل","fr":"Terminer l’enregistrement","de":"Aufnahme beenden","tr":"Kaydı bitir","es":"Finalizar grabación","id":"Selesaikan rekaman","ur":"ریکارڈنگ ختم کریں"},"Opgeslagen opname beluisteren":{"en":"Preview saved recording","ar":"الاستماع إلى التسجيل المحفوظ","fr":"Écouter l’enregistrement sauvegardé","de":"Gespeicherte Aufnahme anhören","tr":"Kaydedilen sesi dinle","es":"Escuchar la grabación guardada","id":"Dengarkan rekaman tersimpan","ur":"محفوظ ریکارڈنگ سنیں"},"Gebruik als wekroep":{"en":"Use as wake-up call","ar":"استخدامه للتنبيه","fr":"Utiliser comme réveil","de":"Als Weckruf verwenden","tr":"Uyandırma sesi olarak kullan","es":"Usar como despertador","id":"Gunakan sebagai panggilan bangun","ur":"بیداری کی آواز بنائیں"},"Opgeslagen opname verwijderen":{"en":"Delete saved recording","ar":"حذف التسجيل المحفوظ","fr":"Supprimer l’enregistrement sauvegardé","de":"Gespeicherte Aufnahme löschen","tr":"Kaydedilen sesi sil","es":"Eliminar grabación guardada","id":"Hapus rekaman tersimpan","ur":"محفوظ ریکارڈنگ حذف کریں"},"Kies een audiobestand tot 8 MB.":{"en":"Choose an audio file up to 8 MB.","ar":"اختر ملفاً صوتياً بحجم 8 ميغابايت أو أقل.","fr":"Choisissez un fichier audio de 8 Mo maximum.","de":"Wähle eine Audiodatei bis 8 MB.","tr":"En çok 8 MB boyutunda bir ses dosyası seçin.","es":"Elige un archivo de audio de hasta 8 MB.","id":"Pilih berkas audio maksimal 8 MB.","ur":"8 ایم بی تک کی آڈیو فائل چنیں۔"},"Kies een opname van maximaal 60 seconden":{"en":"Choose a recording up to 60 seconds long","ar":"اختر تسجيلاً لا يزيد على 60 ثانية","fr":"Choisissez un enregistrement de 60 secondes maximum","de":"Wähle eine Aufnahme von höchstens 60 Sekunden","tr":"En çok 60 saniyelik bir kayıt seçin","es":"Elige una grabación de hasta 60 segundos","id":"Pilih rekaman berdurasi maksimal 60 detik","ur":"60 سیکنڈ تک کی ریکارڈنگ چنیں"},"Beluister de opname en sla haar op als wekroep.":{"en":"Preview the recording, then save it as your wake-up call.","ar":"استمع إلى التسجيل ثم احفظه للتنبيه.","fr":"Écoutez l’enregistrement puis sauvegardez-le comme réveil.","de":"Höre die Aufnahme an und speichere sie als Weckruf.","tr":"Kaydı dinleyip uyandırma sesi olarak kaydedin.","es":"Escucha la grabación y guárdala como despertador.","id":"Dengarkan rekaman lalu simpan sebagai panggilan bangun.","ur":"ریکارڈنگ سن کر بیداری کی آواز کے طور پر محفوظ کریں۔"},"Dit audiobestand kan niet worden gelezen.":{"en":"This audio file could not be read.","ar":"تعذّرت قراءة الملف الصوتي.","fr":"Impossible de lire ce fichier audio.","de":"Diese Audiodatei kann nicht gelesen werden.","tr":"Bu ses dosyası okunamadı.","es":"No se ha podido leer el archivo de audio.","id":"Berkas audio ini tidak dapat dibaca.","ur":"یہ آڈیو فائل پڑھی نہیں جا سکی۔"},"Microfoon neemt op.":{"en":"Microphone is recording.","ar":"الميكروفون يسجّل.","fr":"Enregistrement en cours.","de":"Mikrofon nimmt auf.","tr":"Mikrofon kayıt yapıyor.","es":"El micrófono está grabando.","id":"Mikrofon sedang merekam.","ur":"مائیک ریکارڈ کر رہا ہے۔"},"Deze opgeslagen wekroep verwijderen?":{"en":"Delete this saved wake-up call?","ar":"هل تريد حذف تنبيه الاستيقاظ المحفوظ؟","fr":"Supprimer ce réveil enregistré ?","de":"Diesen gespeicherten Weckruf löschen?","tr":"Kaydedilen bu uyandırma sesi silinsin mi?","es":"¿Eliminar la grabación de este despertador?","id":"Hapus panggilan bangun yang disimpan ini?","ur":"کیا یہ محفوظ بیداری کی آواز حذف کریں؟"},"Microfoon niet beschikbaar. Kies een audiobestand.":{"en":"Microphone unavailable. Choose an audio file.","ar":"الميكروفون غير متاح. اختر ملفاً صوتياً.","fr":"Micro indisponible. Choisissez un fichier audio.","de":"Mikrofon nicht verfügbar. Wähle eine Audiodatei.","tr":"Mikrofon kullanılamıyor. Bir ses dosyası seçin.","es":"Micrófono no disponible. Elige un archivo de audio.","id":"Mikrofon tidak tersedia. Pilih berkas audio.","ur":"مائیک دستیاب نہیں۔ آڈیو فائل منتخب کریں۔"},"De opname kon niet worden verwerkt.":{"en":"The recording could not be processed.","ar":"تعذرت معالجة التسجيل.","fr":"Impossible de traiter l’enregistrement.","de":"Die Aufnahme konnte nicht verarbeitet werden.","tr":"Kayıt işlenemedi.","es":"No se pudo procesar la grabación.","id":"Rekaman tidak dapat diproses.","ur":"ریکارڈنگ پر کارروائی نہ ہو سکی۔"},"Aanbidding":{"en":"Worship","ar":"العبادة","fr":"Adoration","de":"Gottesdienst","tr":"İbadet","es":"Adoración","id":"Ibadah","ur":"عبادت"},"Module-instellingen":{"en":"Module settings","ar":"إعدادات الوحدات","fr":"Réglages des modules","de":"Moduleinstellungen","tr":"Modül ayarları","es":"Ajustes de módulos","id":"Pengaturan modul","ur":"ماڈیول کی ترتیبات"},"Gezinsprofielen":{"en":"Family profiles","ar":"ملفات الأسرة","fr":"Profils familiaux","de":"Familienprofile","tr":"Aile profilleri","es":"Perfiles familiares","id":"Profil keluarga","ur":"خاندانی پروفائل"},"Gezinsprofiel":{"en":"Family profile","ar":"ملف الأسرة","fr":"Profil familial","de":"Familienprofil","tr":"Aile profili","es":"Perfil familiar","id":"Profil keluarga","ur":"خاندانی پروفائل"},"Gezinslid toevoegen":{"en":"Add family member","ar":"إضافة فرد للأسرة","fr":"Ajouter un membre","de":"Familienmitglied hinzufügen","tr":"Aile üyesi ekle","es":"Añadir familiar","id":"Tambah anggota keluarga","ur":"گھر کا فرد شامل کریں"},"Gezinscompetitie":{"en":"Family challenge","ar":"تحدي الأسرة","fr":"Défi familial","de":"Familienwettbewerb","tr":"Aile yarışması","es":"Reto familiar","id":"Tantangan keluarga","ur":"خاندانی مقابلہ"},"Hadith-bibliotheek":{"en":"Hadith library","ar":"مكتبة الحديث","fr":"Bibliothèque de hadiths","de":"Hadith-Bibliothek","tr":"Hadis kütüphanesi","es":"Biblioteca de hadices","id":"Pustaka hadis","ur":"حدیث لائبریری"},"Alle beschikbare speakers":{"en":"All available speakers","ar":"جميع مكبرات الصوت المتاحة","fr":"Toutes les enceintes disponibles","de":"Alle verfügbaren Lautsprecher","tr":"Tüm kullanılabilir hoparlörler","es":"Todos los altavoces disponibles","id":"Semua pengeras suara yang tersedia","ur":"تمام دستیاب اسپیکر"},"Eigen wekgeluid":{"en":"Custom alarm sound","ar":"صوت منبه مخصص","fr":"Son de réveil personnel","de":"Eigener Weckton","tr":"Özel alarm sesi","es":"Sonido de alarma propio","id":"Suara alarm khusus","ur":"اپنی الارم آواز"},"Gebruik als wekker":{"en":"Use as alarm","ar":"استخدمه كمنبه","fr":"Utiliser comme réveil","de":"Als Wecker verwenden","tr":"Alarm olarak kullan","es":"Usar como alarma","id":"Gunakan sebagai alarm","ur":"بطور الارم استعمال کریں"},"Iqama tonen":{"en":"Show iqama","ar":"إظهار الإقامة","fr":"Afficher l’iqama","de":"Iqama anzeigen","tr":"Kameti göster","es":"Mostrar la iqama","id":"Tampilkan ikamah","ur":"اقامت دکھائیں"},"Vertaling niet beschikbaar":{"en":"Translation unavailable","ar":"الترجمة غير متاحة","fr":"Traduction indisponible","de":"Übersetzung nicht verfügbar","tr":"Çeviri kullanılamıyor","es":"Traducción no disponible","id":"Terjemahan tidak tersedia","ur":"ترجمہ دستیاب نہیں"},"Vertaling laden…":{"en":"Loading translation…","ar":"جار تحميل الترجمة…","fr":"Chargement de la traduction…","de":"Übersetzung wird geladen…","tr":"Çeviri yükleniyor…","es":"Cargando traducción…","id":"Memuat terjemahan…","ur":"ترجمہ لوڈ ہو رہا ہے…"},"In de naam van Allah.":{"en":"In the name of Allah.","ar":"بِسْمِ اللَّهِ","fr":"Au nom d’Allah.","de":"Im Namen Allahs.","tr":"Allah’ın adıyla.","es":"En el nombre de Alá.","id":"Dengan nama Allah.","ur":"اللہ کے نام سے۔"},"Alle lof aan Allah die ons weer tot leven bracht nadat Hij ons liet sterven; tot Hem is de opstanding.":{"en":"All praise is due to Allah who gave us life after causing us to die, and to Him is the resurrection.","ar":"الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ","fr":"Louange à Allah qui nous a rendu la vie après nous avoir fait mourir. C’est vers Lui que nous ressusciterons.","de":"Alles Lob gebührt Allah, der uns nach dem Sterben wieder lebendig machte. Zu Ihm ist die Auferstehung.","tr":"Bizi öldürdükten sonra dirilten Allah’a hamdolsun. Diriliş O’nadır.","es":"Alabado sea Alá, que nos dio vida después de hacernos morir. A Él volveremos en la resurrección.","id":"Segala puji bagi Allah yang menghidupkan kami setelah mematikan kami. Kepada-Nya kami dibangkitkan.","ur":"تمام تعریف اللہ کے لیے ہے جس نے ہمیں موت دینے کے بعد زندہ کیا اور اسی کی طرف اٹھ کر جانا ہے۔"},"Mijn Heer, vermeerder mijn kennis.":{"en":"My Lord, increase me in knowledge.","ar":"رَبِّ زِدْنِي عِلْمًا","fr":"Seigneur, accrois mon savoir.","de":"Mein Herr, mehre mein Wissen.","tr":"Rabbim, ilmimi artır.","es":"Señor mío, aumenta mi conocimiento.","id":"Ya Tuhanku, tambahkanlah ilmu kepadaku.","ur":"اے میرے رب، میرے علم میں اضافہ فرما۔"},"Zoeken op onderwerp, bronnen en favorieten":{"en":"Search topics, sources and favorites","ar":"البحث حسب الموضوع والمصدر والمفضلة","fr":"Recherche par sujet, source et favoris","de":"Suche nach Thema, Quelle und Favoriten","tr":"Konu, kaynak ve favori arama","es":"Búsqueda por tema, fuente y favoritos","id":"Cari topik, sumber, dan favorit","ur":"موضوع، ماخذ اور پسندیدہ تلاش کریں"},"Vrijwillige registratie en een lokaal scorebord":{"en":"Voluntary entries and a local scoreboard","ar":"تسجيل اختياري ولوحة نتائج محلية","fr":"Inscription volontaire et classement local","de":"Freiwillige Einträge und lokale Rangliste","tr":"İsteğe bağlı kayıt ve yerel puan tablosu","es":"Registro voluntario y clasificación local","id":"Pencatatan sukarela dan papan skor lokal","ur":"اختیاری اندراج اور مقامی اسکور بورڈ"},"Kies eerst een speaker of speakergroep voor deze wekker":{"en":"Choose a speaker or speaker group for this alarm first","ar":"اختر أولاً مكبّر صوت أو مجموعة مكبّرات لهذا المنبّه","fr":"Choisissez d’abord une enceinte ou un groupe pour ce réveil","de":"Wähle zuerst einen Lautsprecher oder eine Gruppe für diesen Wecker","tr":"Önce bu alarm için bir hoparlör veya hoparlör grubu seçin","es":"Primero elige un altavoz o un grupo para esta alarma","id":"Pilih dahulu speaker atau grup speaker untuk alarm ini","ur":"پہلے اس الارم کے لیے اسپیکر یا اسپیکر گروپ منتخب کریں"},"Algemeen":{"en":"General","ar":"عام","fr":"Général","de":"Allgemein","tr":"Genel","es":"General","id":"Umum","ur":"عمومی"},"Lezen":{"en":"Reading","ar":"القراءة","fr":"Lecture","de":"Lesen","tr":"Okuma","es":"Lectura","id":"Bacaan","ur":"مطالعہ"},"Wanddisplay":{"en":"Wall display","ar":"شاشة الحائط","fr":"Écran mural","de":"Wandanzeige","tr":"Duvar ekranı","es":"Pantalla de pared","id":"Layar dinding","ur":"دیواری ڈسپلے"},"NoorHub Manager openen":{"en":"Open NoorHub Manager","ar":"فتح NoorHub Manager","fr":"Ouvrir NoorHub Manager","de":"NoorHub Manager öffnen","tr":"NoorHub Manager’ı aç","es":"Abrir NoorHub Manager","id":"Buka NoorHub Manager","ur":"NoorHub Manager کھولیں"},"Terug naar NoorHub":{"en":"Back to NoorHub","ar":"العودة إلى NoorHub","fr":"Retour à NoorHub","de":"Zurück zu NoorHub","tr":"NoorHub’a dön","es":"Volver a NoorHub","id":"Kembali ke NoorHub","ur":"NoorHub پر واپس جائیں"},"Beheerder vereist":{"en":"Administrator required","ar":"يلزم حساب مسؤول","fr":"Compte administrateur requis","de":"Administratorkonto erforderlich","tr":"Yönetici hesabı gerekli","es":"Se requiere una cuenta de administrador","id":"Memerlukan akun administrator","ur":"منتظم کا اکاؤنٹ درکار ہے"},"Manager laden…":{"en":"Loading Manager…","ar":"جارٍ تحميل المدير…","fr":"Chargement du gestionnaire…","de":"Manager wird geladen…","tr":"Yönetici yükleniyor…","es":"Cargando el gestor…","id":"Memuat pengelola…","ur":"مینیجر لوڈ ہو رہا ہے…"},"NoorHub Manager is niet geïnstalleerd.":{"en":"NoorHub Manager is not installed.","ar":"لم يتم تثبيت NoorHub Manager.","fr":"NoorHub Manager n’est pas installé.","de":"NoorHub Manager ist nicht installiert.","tr":"NoorHub Manager yüklü değil.","es":"NoorHub Manager no está instalado.","id":"NoorHub Manager belum terpasang.","ur":"NoorHub Manager نصب نہیں ہے۔"},"Kies een installatie":{"en":"Choose an installation","ar":"اختر تثبيتًا","fr":"Choisir une installation","de":"Installation auswählen","tr":"Bir kurulum seçin","es":"Elegir una instalación","id":"Pilih instalasi","ur":"ایک تنصیب منتخب کریں"},"Start NoorHub Manager in Home Assistant.":{"en":"Start NoorHub Manager in Home Assistant.","ar":"شغّل NoorHub Manager في Home Assistant.","fr":"Démarrez NoorHub Manager dans Home Assistant.","de":"Starte NoorHub Manager in Home Assistant.","tr":"NoorHub Manager’ı Home Assistant içinde başlatın.","es":"Inicia NoorHub Manager en Home Assistant.","id":"Jalankan NoorHub Manager di Home Assistant.","ur":"Home Assistant میں NoorHub Manager شروع کریں۔"},"Manager is niet bereikbaar.":{"en":"Manager is unavailable.","ar":"المدير غير متاح.","fr":"Le gestionnaire est indisponible.","de":"Manager ist nicht erreichbar.","tr":"Yöneticiye ulaşılamıyor.","es":"El gestor no está disponible.","id":"Pengelola tidak dapat diakses.","ur":"مینیجر دستیاب نہیں ہے۔"},"Manager vereist Home Assistant Supervisor.":{"en":"Manager requires Home Assistant Supervisor.","ar":"يتطلب المدير Home Assistant Supervisor.","fr":"Le gestionnaire nécessite Home Assistant Supervisor.","de":"Manager benötigt Home Assistant Supervisor.","tr":"Yönetici için Home Assistant Supervisor gerekir.","es":"El gestor requiere Home Assistant Supervisor.","id":"Pengelola memerlukan Home Assistant Supervisor.","ur":"مینیجر کے لیے Home Assistant Supervisor درکار ہے۔"},"Geen geldig nachtvenster met Fajr en wektijd beschikbaar.":{"en":"No night with both a valid Fajr and alarm time is available.","ar":"لا تتوفر فترة ليلية بوقت فجر وموعد تنبيه صالحين.","fr":"Aucune nuit avec des horaires valides pour le Fajr et le réveil.","de":"Keine Nacht mit gültiger Fajr- und Weckzeit verfügbar.","tr":"Geçerli sabah namazı ve alarm saati olan bir gece bulunamadı.","es":"No hay una noche con horarios válidos de Fajr y alarma.","id":"Belum ada malam dengan waktu Subuh dan alarm yang valid.","ur":"فجر اور الارم کے درست اوقات والی رات دستیاب نہیں ہے۔"},"Alle TV-blokkades opheffen":{"en":"Release all TV restrictions","ar":"إلغاء جميع قيود التلفاز","fr":"Lever toutes les restrictions TV","de":"Alle TV-Sperren aufheben","tr":"Tüm TV kısıtlamalarını kaldır","es":"Quitar todas las restricciones de TV","id":"Hapus semua pembatasan TV","ur":"ٹی وی کی تمام پابندیاں ختم کریں"},"Uitschakelopdracht verzonden":{"en":"Power-off command sent","ar":"تم إرسال أمر إيقاف التشغيل","fr":"Commande d’arrêt envoyée","de":"Ausschaltbefehl gesendet","tr":"Kapatma komutu gönderildi","es":"Orden de apagado enviada","id":"Perintah mematikan telah dikirim","ur":"بند کرنے کا حکم بھیج دیا گیا"},"Uitschakelen mislukt":{"en":"Power-off failed","ar":"تعذر إيقاف التشغيل","fr":"Échec de l’arrêt","de":"Ausschalten fehlgeschlagen","tr":"Kapatılamadı","es":"No se pudo apagar","id":"Gagal mematikan","ur":"بند کرنے میں ناکامی"},"TV niet bereikbaar":{"en":"TV unreachable","ar":"يتعذر الاتصال بالتلفاز","fr":"Téléviseur inaccessible","de":"Fernseher nicht erreichbar","tr":"TV’ye ulaşılamıyor","es":"TV inaccesible","id":"TV tidak dapat dijangkau","ur":"ٹی وی تک رسائی نہیں"},"Uitschakelen niet ondersteund":{"en":"Power-off unsupported","ar":"إيقاف التشغيل غير مدعوم","fr":"Arrêt non pris en charge","de":"Ausschalten nicht unterstützt","tr":"Kapatma desteklenmiyor","es":"Apagado no compatible","id":"Mematikan tidak didukung","ur":"بند کرنے کی سہولت دستیاب نہیں"},"Herinneringsdatum (gregoriaans)":{"en":"Reminder date (Gregorian)","ar":"تاريخ التذكير (ميلادي)","fr":"Date du rappel (grégorienne)","de":"Erinnerungsdatum (gregorianisch)","tr":"Hatırlatma tarihi (Miladi)","es":"Fecha del recordatorio (gregoriana)","id":"Tanggal pengingat (Masehi)","ur":"یاد دہانی کی تاریخ (عیسوی)"},"Herinnering opslaan":{"en":"Save reminder","ar":"حفظ التذكير","fr":"Enregistrer le rappel","de":"Erinnerung speichern","tr":"Hatırlatmayı kaydet","es":"Guardar recordatorio","id":"Simpan pengingat","ur":"یاد دہانی محفوظ کریں"},"Herinnering verwijderen":{"en":"Remove reminder","ar":"حذف التذكير","fr":"Supprimer le rappel","de":"Erinnerung entfernen","tr":"Hatırlatmayı sil","es":"Eliminar recordatorio","id":"Hapus pengingat","ur":"یاد دہانی حذف کریں"},"Tijd voor je Zakat-controle":{"en":"Time for your Zakat review","ar":"حان موعد مراجعة زكاتك","fr":"C’est le moment de revoir votre zakat","de":"Zeit für deine Zakat-Prüfung","tr":"Zekâtını gözden geçirme zamanı","es":"Es hora de revisar tu zakat","id":"Saatnya meninjau zakat Anda","ur":"اپنی زکوٰۃ کا جائزہ لینے کا وقت ہے"},"Herhalen":{"en":"Repeat","ar":"تكرار","fr":"Répéter","de":"Wiederholen","tr":"Tekrarla","es":"Repetir","id":"Ulangi","ur":"دہرائیں"},"Per vers":{"en":"Per verse","ar":"لكل آية","fr":"Par verset","de":"Pro Vers","tr":"Ayet başına","es":"Por aleya","id":"Per ayat","ur":"ہر آیت"},"Hele versbereik":{"en":"Whole passage","ar":"كامل المقطع","fr":"Tout le passage","de":"Ganzer Abschnitt","tr":"Tüm bölüm","es":"Pasaje completo","id":"Seluruh bagian","ur":"پورا حصہ"},"Aantal herhalingen":{"en":"Repetitions","ar":"عدد التكرارات","fr":"Nombre de répétitions","de":"Wiederholungen","tr":"Tekrar sayısı","es":"Repeticiones","id":"Jumlah pengulangan","ur":"تکرار کی تعداد"},"Gebedstermen":{"en":"Prayer terms","ar":"مصطلحات الصلاة","fr":"Vocabulaire de la prière","de":"Gebetsbegriffe","tr":"Namaz terimleri","es":"Términos de la oración","id":"Istilah salat","ur":"نماز کی اصطلاحات"},"Adhan is de oproep tot het gebed. Iqama kondigt de start van het gezamenlijke gebed aan.":{"en":"Adhan is the call to prayer. Iqama announces the start of the congregational prayer.","ar":"الأذان نداء للصلاة، والإقامة إعلان بدء صلاة الجماعة.","fr":"L’adhan est l’appel à la prière. L’iqama annonce le début de la prière en commun.","de":"Der Adhan ruft zum Gebet. Die Iqama kündigt den Beginn des Gemeinschaftsgebets an.","tr":"Ezan namaza çağrıdır. Kamet cemaatle namazın başlayacağını bildirir.","es":"El adhan llama a la oración. La iqama anuncia el inicio de la oración en congregación.","id":"Azan adalah panggilan salat. Ikamah menandai dimulainya salat berjemaah.","ur":"اذان نماز کی پکار ہے۔ اقامت جماعت شروع ہونے کا اعلان ہے۔"},"Koranbegrippen":{"en":"Quran terms","ar":"مصطلحات القرآن","fr":"Vocabulaire du Coran","de":"Koranbegriffe","tr":"Kur’an terimleri","es":"Términos del Corán","id":"Istilah Al-Qur’an","ur":"قرآنی اصطلاحات"},"Een soera is een hoofdstuk van de Koran. Een ayah is een vers binnen dat hoofdstuk.":{"en":"A surah is a chapter of the Quran. An ayah is a verse within that chapter.","ar":"السورة جزء من القرآن يتكون من آيات، والآية جزء من السورة.","fr":"Une sourate est un chapitre du Coran. Une ayah est un verset de ce chapitre.","de":"Eine Sure ist ein Kapitel des Korans. Eine Aya ist ein Vers darin.","tr":"Sure Kur’an’ın bir bölümüdür. Ayet o surenin bir parçasıdır.","es":"Una sura es un capítulo del Corán. Una aleya es un versículo de ese capítulo.","id":"Surah adalah bab dalam Al-Qur’an. Ayat adalah bagian dari surah tersebut.","ur":"سورۃ قرآن کا ایک باب ہے۔ آیت اس باب کا ایک حصہ ہے۔"},"Vastentermen":{"en":"Fasting terms","ar":"مصطلحات الصيام","fr":"Vocabulaire du jeûne","de":"Fastenbegriffe","tr":"Oruç terimleri","es":"Términos del ayuno","id":"Istilah puasa","ur":"روزے کی اصطلاحات"},"Suhoor is de maaltijd vóór de dageraad. Iftar is de maaltijd waarmee je het vasten verbreekt.":{"en":"Suhoor is the meal before dawn. Iftar is the meal that breaks the fast.","ar":"السحور وجبة قبل الفجر، والإفطار وجبة إنهاء الصيام.","fr":"Le suhoor est le repas avant l’aube. L’iftar est le repas de rupture du jeûne.","de":"Suhur ist die Mahlzeit vor der Morgendämmerung. Iftar ist das Fastenbrechen.","tr":"Sahur tan ağarmadan önceki öğündür. İftar orucun açıldığı öğündür.","es":"El suhur es la comida antes del alba. El iftar es la comida con la que se rompe el ayuno.","id":"Sahur adalah makan sebelum fajar. Iftar adalah makan untuk berbuka puasa.","ur":"سحری فجر سے پہلے کا کھانا ہے۔ افطار وہ کھانا ہے جس سے روزہ کھولا جاتا ہے۔"},"Begrippen bij het lezen":{"en":"Reading terms","ar":"مصطلحات القراءة","fr":"Vocabulaire de lecture","de":"Begriffe zum Lesen","tr":"Okuma terimleri","es":"Términos de lectura","id":"Istilah bacaan","ur":"مطالعے کی اصطلاحات"},"Een hadith is een overlevering. Dua betekent smeekbede. Dhikr betekent het gedenken van Allah.":{"en":"A hadith is a narration. Dua means supplication. Dhikr means remembrance of Allah.","ar":"الحديث رواية، والدعاء طلب من الله، والذِّكر تذكّر الله.","fr":"Un hadith est un récit transmis. Dua signifie invocation. Dhikr signifie évocation d’Allah.","de":"Ein Hadith ist eine Überlieferung. Dua bedeutet Bittgebet. Dhikr bedeutet Gedenken an Allah.","tr":"Hadis bir rivayettir. Dua Allah’a yakarıştır. Zikir Allah’ı anmaktır.","es":"Un hadiz es una narración transmitida. Dua significa súplica. Dhikr significa recordar a Alá.","id":"Hadis adalah riwayat. Doa berarti permohonan. Zikir berarti mengingat Allah.","ur":"حدیث ایک روایت ہے۔ دعا اللہ سے مانگنے اور ذکر اللہ کو یاد کرنے کو کہتے ہیں۔"},"Bezittingen":{"en":"Assets","ar":"الممتلكات","fr":"Actifs","de":"Vermögen","tr":"Varlıklar","es":"Bienes","id":"Aset","ur":"اثاثے"},"Netto grondslag":{"en":"Net amount","ar":"المبلغ الصافي","fr":"Montant net","de":"Nettobetrag","tr":"Net tutar","es":"Importe neto","id":"Jumlah bersih","ur":"خالص رقم"},"Projectinformatie bij IHH Nederland":{"en":"Project information from IHH Nederland","ar":"معلومات المشروع لدى IHH Nederland","fr":"Informations du projet chez IHH Nederland","de":"Projektinformationen bei IHH Nederland","tr":"IHH Nederland proje bilgileri","es":"Información del proyecto en IHH Nederland","id":"Informasi proyek di IHH Nederland","ur":"IHH Nederland کی جانب سے منصوبے کی معلومات"},"Kennispaden":{"en":"Learning paths","ar":"مسارات التعلّم","fr":"Parcours d’apprentissage","de":"Lernpfade","tr":"Öğrenme yolları","es":"Rutas de aprendizaje","id":"Jalur belajar","ur":"سیکھنے کے راستے"},"Kennispaden openen":{"en":"Open learning paths","ar":"فتح مسارات التعلّم","fr":"Ouvrir les parcours","de":"Lernpfade öffnen","tr":"Öğrenme yollarını aç","es":"Abrir rutas de aprendizaje","id":"Buka jalur belajar","ur":"سیکھنے کے راستے کھولیں"},"Sunnah en gedrag met bronvermeldingen":{"en":"Sunnah and conduct with sources","ar":"السنّة والسلوك مع المصادر","fr":"Sunna et comportement avec sources","de":"Sunna und Verhalten mit Quellen","tr":"Kaynaklarıyla sünnet ve davranış","es":"Sunna y conducta con fuentes","id":"Sunah dan perilaku beserta sumber","ur":"حوالوں کے ساتھ سنت اور آداب"},"Leerpad":{"en":"Learning path","ar":"مسار التعلّم","fr":"Parcours","de":"Lernpfad","tr":"Öğrenme yolu","es":"Ruta de aprendizaje","id":"Jalur belajar","ur":"سیکھنے کا راستہ"},"Les":{"en":"Lesson","ar":"درس","fr":"Leçon","de":"Lektion","tr":"Ders","es":"Lección","id":"Pelajaran","ur":"سبق"},"Dagelijkse Sunnah":{"en":"Everyday Sunnah","ar":"السنّة في الحياة اليومية","fr":"Sunna au quotidien","de":"Sunna im Alltag","tr":"Günlük sünnet","es":"Sunna cotidiana","id":"Sunah sehari-hari","ur":"روزمرہ کی سنت"},"Ustaad-review in afwachting":{"en":"Awaiting Ustaad review","ar":"بانتظار مراجعة الأستاذ","fr":"En attente de relecture par un oustadh","de":"Prüfung durch einen Ustaad ausstehend","tr":"Üstat incelemesi bekleniyor","es":"Pendiente de revisión por un ustad","id":"Menunggu tinjauan ustaz","ur":"استاد کی جانچ باقی ہے"},"Home Assistant-back-up":{"en":"Home Assistant backup","ar":"نسخة Home Assistant الاحتياطية","fr":"Sauvegarde Home Assistant","de":"Home-Assistant-Backup","tr":"Home Assistant yedeği","es":"Copia de Home Assistant","id":"Cadangan Home Assistant","ur":"ہوم اسسٹنٹ بیک اپ"},"Back-up maken met mijn HA-instellingen":{"en":"Back up using my HA settings","ar":"إنشاء نسخة وفق إعداداتي في HA","fr":"Sauvegarder avec mes réglages HA","de":"Sicherung mit meinen HA-Einstellungen erstellen","tr":"HA ayarlarımla yedekle","es":"Crear copia con mis ajustes de HA","id":"Cadangkan dengan pengaturan HA saya","ur":"میری HA ترتیبات سے بیک اپ بنائیں"},"Back-ups beheren":{"en":"Manage backups","ar":"إدارة النسخ الاحتياطية","fr":"Gérer les sauvegardes","de":"Sicherungen verwalten","tr":"Yedekleri yönet","es":"Gestionar copias","id":"Kelola cadangan","ur":"بیک اپ کا انتظام کریں"},"Laatste geslaagde back-up":{"en":"Last successful backup","ar":"آخر نسخة احتياطية ناجحة","fr":"Dernière sauvegarde réussie","de":"Letzte erfolgreiche Sicherung","tr":"Son başarılı yedekleme","es":"Última copia correcta","id":"Cadangan terakhir yang berhasil","ur":"آخری کامیاب بیک اپ"},"Back-up aangevraagd. Volg de voortgang in Home Assistant.":{"en":"Backup requested. Follow its progress in Home Assistant.","ar":"طُلِبت النسخة الاحتياطية. تابع التقدم في Home Assistant.","fr":"Sauvegarde demandée. Suivez sa progression dans Home Assistant.","de":"Sicherung angefordert. Den Fortschritt siehst du in Home Assistant.","tr":"Yedekleme istendi. İlerlemeyi Home Assistant üzerinden izleyin.","es":"Copia solicitada. Sigue su progreso en Home Assistant.","id":"Pencadangan diminta. Pantau di Home Assistant.","ur":"بیک اپ کی درخواست بھیج دی گئی۔ پیش رفت ہوم اسسٹنٹ میں دیکھیں۔"},"Controleer de back-upinstellingen in Home Assistant.":{"en":"Check your backup settings in Home Assistant.","ar":"تحقّق من إعدادات النسخ الاحتياطي في Home Assistant.","fr":"Vérifiez les réglages de sauvegarde dans Home Assistant.","de":"Prüfe die Sicherungseinstellungen in Home Assistant.","tr":"Home Assistant yedekleme ayarlarını kontrol edin.","es":"Revisa los ajustes de copia en Home Assistant.","id":"Periksa pengaturan cadangan di Home Assistant.","ur":"ہوم اسسٹنٹ میں بیک اپ کی ترتیبات دیکھیں۔"},"Zoek in beide leespaden":{"en":"Search both learning paths","ar":"ابحث في كلا المسارين","fr":"Rechercher dans les deux parcours","de":"Beide Lernpfade durchsuchen","tr":"Her iki öğrenme yolunda ara","es":"Buscar en ambas rutas","id":"Cari di kedua jalur belajar","ur":"دونوں تعلیمی راستوں میں تلاش کریں"},"Wekgeluid beluisteren":{"en":"Preview alarm sound","ar":"استمع إلى صوت المنبه","fr":"Écouter la sonnerie","de":"Weckton anhören","tr":"Alarm sesini dinle","es":"Escuchar el sonido de la alarma","id":"Dengarkan bunyi alarm","ur":"الارم کی آواز سنیں"},"Wekgeluid wordt afgespeeld":{"en":"Playing alarm sound","ar":"جارٍ تشغيل صوت المنبه","fr":"Lecture de la sonnerie","de":"Weckton wird abgespielt","tr":"Alarm sesi çalınıyor","es":"Reproduciendo el sonido de la alarma","id":"Bunyi alarm sedang diputar","ur":"الارم کی آواز چل رہی ہے"},"Dit wekgeluid kan niet worden afgespeeld.":{"en":"This alarm sound could not be played.","ar":"تعذّر تشغيل صوت المنبه هذا.","fr":"Impossible de lire cette sonnerie.","de":"Dieser Weckton kann nicht abgespielt werden.","tr":"Bu alarm sesi çalınamadı.","es":"No se pudo reproducir este sonido de alarma.","id":"Bunyi alarm ini tidak dapat diputar.","ur":"الارم کی یہ آواز نہیں چل سکی۔"},"Zichtbare IHHNL-projecten":{"en":"Visible IHHNL projects","ar":"مشاريع IHHNL الظاهرة","fr":"Projets IHHNL visibles","de":"Sichtbare IHHNL-Projekte","tr":"Görünen IHHNL projeleri","es":"Proyectos de IHHNL visibles","id":"Proyek IHHNL yang ditampilkan","ur":"دکھائی دینے والے IHHNL منصوبے"},"Onbekend project":{"en":"Unknown project","ar":"مشروع غير معروف","fr":"Projet inconnu","de":"Unbekanntes Projekt","tr":"Bilinmeyen proje","es":"Proyecto desconocido","id":"Proyek tidak dikenal","ur":"نامعلوم منصوبہ"},"Adhan-afspeellijsten samenstellen":{"en":"Build your adhan playlists","ar":"أنشئ قوائم تشغيل الأذان","fr":"Composer les listes de lecture de l’adhan","de":"Adhan-Wiedergabelisten erstellen","tr":"Ezan çalma listelerini oluştur","es":"Crea tus listas de reproducción del adhan","id":"Susun daftar putar azan","ur":"اذان کی پلے لسٹ بنائیں"},"Beluister een opname en voeg haar toe aan Fajr of aan de overige gebeden. Bij elk gebed kiest NoorHub één opname uit de bijbehorende lijst. Je kunt opnamen onderaan verwijderen.":{"en":"Preview a recording and add it to Fajr or the other prayers. For each prayer, NoorHub picks one recording from its list. You can remove recordings below.","ar":"استمع إلى تسجيل ثم أضفه إلى الفجر أو إلى بقية الصلوات. يختار NoorHub لكل صلاة تسجيلاً من قائمتها. يمكنك حذف التسجيلات أدناه.","fr":"Écoutez un enregistrement et ajoutez-le au Fajr ou aux autres prières. Pour chaque prière, NoorHub choisit un enregistrement de sa liste. Vous pouvez retirer des enregistrements ci-dessous.","de":"Höre eine Aufnahme an und füge sie Fajr oder den übrigen Gebeten hinzu. Für jedes Gebet wählt NoorHub eine Aufnahme aus der zugehörigen Liste. Unten kannst du Aufnahmen entfernen.","tr":"Bir kaydı dinleyip sabah namazına veya diğer namazlara ekleyin. NoorHub her namaz için ilgili listeden bir kayıt seçer. Aşağıdan kayıtları kaldırabilirsiniz.","es":"Escucha una grabación y añádela al Fajr o a las demás oraciones. Para cada oración, NoorHub elige una grabación de su lista. Puedes quitar grabaciones más abajo.","id":"Dengarkan rekaman lalu tambahkan ke Subuh atau salat lainnya. Untuk setiap salat, NoorHub memilih satu rekaman dari daftar terkait. Anda dapat menghapus rekaman di bawah.","ur":"ریکارڈنگ سن کر فجر یا باقی نمازوں کی فہرست میں شامل کریں۔ ہر نماز کے لیے NoorHub متعلقہ فہرست سے ایک ریکارڈنگ منتخب کرتا ہے۔ نیچے سے ریکارڈنگ ہٹا سکتے ہیں۔"},"Afspeellijst voor Fajr":{"en":"Fajr playlist","ar":"قائمة تشغيل الفجر","fr":"Liste de lecture du Fajr","de":"Wiedergabeliste für Fajr","tr":"Sabah ezanı listesi","es":"Lista del Fajr","id":"Daftar putar Subuh","ur":"فجر کی پلے لسٹ"},"Afspeellijst voor de overige gebeden":{"en":"Playlist for the other prayers","ar":"قائمة تشغيل بقية الصلوات","fr":"Liste de lecture des autres prières","de":"Wiedergabeliste für die übrigen Gebete","tr":"Diğer namazların ezan listesi","es":"Lista de las demás oraciones","id":"Daftar putar untuk salat lainnya","ur":"باقی نمازوں کی پلے لسٹ"},"Deze afspeellijst is leeg.":{"en":"This playlist is empty.","ar":"قائمة التشغيل فارغة.","fr":"Cette liste de lecture est vide.","de":"Diese Wiedergabeliste ist leer.","tr":"Bu çalma listesi boş.","es":"Esta lista está vacía.","id":"Daftar putar ini kosong.","ur":"یہ پلے لسٹ خالی ہے۔"},"Speakergroep":{"en":"Speaker group","ar":"مجموعة مكبرات الصوت","fr":"Groupe d’enceintes","de":"Lautsprechergruppe","tr":"Hoparlör grubu","es":"Grupo de altavoces","id":"Grup speaker","ur":"اسپیکر گروپ"},"Volume per speaker":{"en":"Volume per speaker","ar":"مستوى الصوت لكل مكبر","fr":"Volume par enceinte","de":"Lautstärke pro Lautsprecher","tr":"Hoparlör başına ses düzeyi","es":"Volumen por altavoz","id":"Volume per speaker","ur":"فی اسپیکر آواز کی سطح"},"Geen volumeregeling":{"en":"No volume control","ar":"لا يوجد تحكم في الصوت","fr":"Volume non réglable","de":"Keine Lautstärkeregelung","tr":"Ses düzeyi ayarlanamıyor","es":"Sin control de volumen","id":"Volume tidak dapat diatur","ur":"آواز کی سطح تبدیل نہیں ہو سکتی"},"Alleen voor deze groep. Laat leeg om het getoonde volume te volgen.":{"en":"Only for this group. Leave blank to use the volume shown.","ar":"لهذه المجموعة فقط. اترك الحقل فارغًا لاستخدام مستوى الصوت المعروض.","fr":"Uniquement pour ce groupe. Laissez vide pour utiliser le volume affiché.","de":"Nur für diese Gruppe. Leer lassen, um die angezeigte Lautstärke zu übernehmen.","tr":"Yalnızca bu grup için. Gösterilen ses düzeyini kullanmak için boş bırakın.","es":"Solo para este grupo. Deja en blanco para usar el volumen indicado.","id":"Hanya untuk grup ini. Kosongkan untuk menggunakan volume yang ditampilkan.","ur":"صرف اس گروپ کے لیے۔ دکھائی گئی سطح استعمال کرنے کے لیے خالی چھوڑیں۔"},"Home Assistant meldt geen bereikbare groepsleden.":{"en":"Home Assistant reports no available group members.","ar":"لا توجد أجهزة متاحة في هذه المجموعة حسب Home Assistant.","fr":"Home Assistant ne signale aucun membre disponible.","de":"Home Assistant meldet keine erreichbaren Gruppenmitglieder.","tr":"Home Assistant erişilebilir grup üyesi bildirmiyor.","es":"Home Assistant no indica miembros disponibles en el grupo.","id":"Home Assistant tidak melaporkan anggota grup yang tersedia.","ur":"Home Assistant کے مطابق گروپ کا کوئی رکن دستیاب نہیں ہے۔"},"7 hoofdcategorieën":{"en":"7 main categories","ar":"٧ فئات رئيسية","fr":"7 catégories principales","de":"7 Hauptkategorien","tr":"7 ana kategori","es":"7 categorías principales","id":"7 kategori utama","ur":"۷ مرکزی زمرے"},"Aan favorieten toevoegen":{"en":"Add to favorites","ar":"أضف إلى المفضلة","fr":"Ajouter aux favoris","de":"Zu Favoriten hinzufügen","tr":"Favorilere ekle","es":"Añadir a favoritos","id":"Tambahkan ke favorit","ur":"پسندیدہ میں شامل کریں"},"Alle categorieën":{"en":"All categories","ar":"كل الفئات","fr":"Toutes les catégories","de":"Alle Kategorien","tr":"Tüm kategoriler","es":"Todas las categorías","id":"Semua kategori","ur":"تمام زمرے"},"Bibliotheek niet beschikbaar":{"en":"Library unavailable","ar":"المكتبة غير متاحة","fr":"Bibliothèque indisponible","de":"Bibliothek nicht verfügbar","tr":"Kütüphane kullanılamıyor","es":"Biblioteca no disponible","id":"Perpustakaan tidak tersedia","ur":"کتب خانہ دستیاب نہیں"},"Blader door de zeven categorieën aan het water.":{"en":"Explore the seven categories by the water.","ar":"تصفّح الفئات السبع على ضفاف الماء.","fr":"Parcourez les sept catégories au bord de l’eau.","de":"Durchstöbere die sieben Kategorien am Wasser.","tr":"Su kenarındaki yedi kategoriyi keşfet.","es":"Explora las siete categorías junto al agua.","id":"Jelajahi tujuh kategori di tepi air.","ur":"پانی کے کنارے سات زمرے دیکھیں۔"},"Blader per onderwerp door de teksten.":{"en":"Browse texts by topic.","ar":"تصفّح النصوص حسب الموضوع.","fr":"Parcourez les textes par thème.","de":"Lies die Texte nach Themen.","tr":"Metinleri konuya göre incele.","es":"Consulta los textos por tema.","id":"Telusuri teks menurut topik.","ur":"موضوع کے لحاظ سے متون پڑھیں۔"},"Categorie":{"en":"Category","ar":"الفئة","fr":"Catégorie","de":"Kategorie","tr":"Kategori","es":"Categoría","id":"Kategori","ur":"زمرہ"},"Categorieën":{"en":"Categories","ar":"الفئات","fr":"Catégories","de":"Kategorien","tr":"Kategoriler","es":"Categorías","id":"Kategori","ur":"زمرے"},"Daʿwa":{"en":"Daʿwah","ar":"الدعوة","fr":"Daʿwa","de":"Daʿwa","tr":"Davet","es":"Daʿwa","id":"Dakwah","ur":"دعوت"},"De boekenkast":{"en":"The bookcase","ar":"خزانة الكتب","fr":"Les rayonnages","de":"Das Bücherregal","tr":"Kitaplık","es":"La estantería","id":"Rak buku","ur":"کتابوں کی الماری"},"De studiezaal":{"en":"The study hall","ar":"قاعة المطالعة","fr":"La salle de lecture","de":"Der Lesesaal","tr":"Okuma salonu","es":"La sala de lectura","id":"Ruang baca","ur":"مطالعہ گاہ"},"Deugden":{"en":"Virtues","ar":"الفضائل","fr":"Vertus","de":"Tugenden","tr":"Faziletler","es":"Virtudes","id":"Keutamaan","ur":"فضائل"},"Filters":{"en":"Filters","ar":"عوامل التصفية","fr":"Filtres","de":"Filter","tr":"Filtreler","es":"Filtros","id":"Filter","ur":"فلٹر"},"Fiqh":{"en":"Fiqh","ar":"الفقه","fr":"Fiqh","de":"Fiqh","tr":"Fıkıh","es":"Fiqh","id":"Fikih","ur":"فقہ"},"Geen favorieten in deze selectie":{"en":"No favorites in this selection","ar":"لا مفضلات في هذا الاختيار","fr":"Aucun favori dans cette sélection","de":"Keine Favoriten in dieser Auswahl","tr":"Bu seçimde favori yok","es":"No hay favoritos en esta selección","id":"Tidak ada favorit dalam pilihan ini","ur":"اس انتخاب میں کوئی پسندیدہ حدیث نہیں"},"Geen resultaten":{"en":"No results","ar":"لا توجد نتائج","fr":"Aucun résultat","de":"Keine Ergebnisse","tr":"Sonuç yok","es":"Sin resultados","id":"Tidak ada hasil","ur":"کوئی نتیجہ نہیں"},"Geloof":{"en":"Faith","ar":"العقيدة","fr":"Foi","de":"Glaube","tr":"İman","es":"Fe","id":"Akidah","ur":"عقیدہ"},"Gezin":{"en":"Family","ar":"الأسرة","fr":"Famille","de":"Familie","tr":"Aile","es":"Familia","id":"Keluarga","ur":"خاندان"},"Hadith":{"en":"Hadith","ar":"الحديث","fr":"Hadith","de":"Hadith","tr":"Hadis","es":"Hadiz","id":"Hadis","ur":"حدیث"},"Inclusief overige Arabische teksten":{"en":"Include remaining Arabic texts","ar":"تضمين بقية النصوص العربية","fr":"Inclure les autres textes arabes","de":"Weitere arabische Texte einbeziehen","tr":"Diğer Arapça metinleri dahil et","es":"Incluir los demás textos árabes","id":"Sertakan teks Arab lainnya","ur":"باقی عربی متون بھی شامل کریں"},"Inhoudsopgave":{"en":"Contents","ar":"الفهرس","fr":"Sommaire","de":"Inhalt","tr":"İçindekiler","es":"Índice","id":"Daftar isi","ur":"فہرست"},"Kies een boek en lees verder vanaf je leesplek.":{"en":"Choose a book and pick up where you left off.","ar":"اختر كتابًا وتابع القراءة من حيث توقفت.","fr":"Choisissez un livre et reprenez votre lecture.","de":"Wähle ein Buch und lies an deiner letzten Stelle weiter.","tr":"Bir kitap seç ve kaldığın yerden devam et.","es":"Elige un libro y sigue leyendo donde lo dejaste.","id":"Pilih buku dan lanjutkan dari bacaan terakhir.","ur":"کتاب منتخب کریں اور جہاں چھوڑا تھا وہیں سے پڑھیں۔"},"Kies een ster of open de lijst met categorieën.":{"en":"Choose a star or open the category list.","ar":"اختر نجمة أو افتح قائمة الفئات.","fr":"Choisissez une étoile ou ouvrez la liste des catégories.","de":"Wähle einen Stern oder öffne die Kategorienliste.","tr":"Bir yıldız seç veya kategori listesini aç.","es":"Elige una estrella o abre la lista de categorías.","id":"Pilih bintang atau buka daftar kategori.","ur":"ستارہ منتخب کریں یا زمروں کی فہرست کھولیں۔"},"Laden…":{"en":"Loading…","ar":"جارٍ التحميل…","fr":"Chargement…","de":"Wird geladen…","tr":"Yükleniyor…","es":"Cargando…","id":"Memuat…","ur":"لوڈ ہو رہا ہے…"},"Lezen per onderwerp":{"en":"Read by topic","ar":"القراءة حسب الموضوع","fr":"Lecture par thème","de":"Nach Thema lesen","tr":"Konuya göre oku","es":"Leer por tema","id":"Baca menurut topik","ur":"موضوع کے لحاظ سے پڑھیں"},"Lijstweergave":{"en":"List view","ar":"عرض القائمة","fr":"Vue en liste","de":"Listenansicht","tr":"Liste görünümü","es":"Vista de lista","id":"Tampilan daftar","ur":"فہرست"},"Meer categorieën":{"en":"More categories","ar":"المزيد من الفئات","fr":"Plus de catégories","de":"Mehr Kategorien","tr":"Diğer kategoriler","es":"Más categorías","id":"Kategori lainnya","ur":"مزید زمرے"},"Mijn boekenplank":{"en":"My bookshelf","ar":"رف كتبي","fr":"Mon étagère","de":"Mein Bücherregal","tr":"Kitaplığım","es":"Mi estantería","id":"Rak buku saya","ur":"میری کتابیں"},"Mijn leesplek":{"en":"My reading spot","ar":"موضع قراءتي","fr":"Ma lecture","de":"Meine Lesestelle","tr":"Kaldığım yer","es":"Mi punto de lectura","id":"Bacaan saya","ur":"میرا مطالعہ"},"Minder":{"en":"Less","ar":"أقل","fr":"Moins","de":"Weniger","tr":"Daha az","es":"Menos","id":"Lebih sedikit","ur":"کم"},"Minder onderwerpen":{"en":"Fewer topics","ar":"مواضيع أقل","fr":"Moins de thèmes","de":"Weniger Themen","tr":"Daha az konu","es":"Menos temas","id":"Lebih sedikit topik","ur":"کم موضوعات"},"Naar de bibliotheek":{"en":"Go to library","ar":"إلى المكتبة","fr":"Aller à la bibliothèque","de":"Zur Bibliothek","tr":"Kütüphaneye git","es":"Ir a la biblioteca","id":"Ke perpustakaan","ur":"کتب خانے میں جائیں"},"Ontdek een hadieth":{"en":"Discover a hadith","ar":"اكتشف حديثًا","fr":"Découvrir un hadith","de":"Hadith entdecken","tr":"Bir hadis keşfet","es":"Descubre un hadiz","id":"Temukan hadis","ur":"حدیث پڑھیں"},"Open een poort om een onderwerp te verkennen.":{"en":"Open a gate to explore a topic.","ar":"افتح بابًا لاستكشاف موضوع.","fr":"Ouvrez une porte pour explorer un thème.","de":"Öffne ein Tor, um ein Thema zu entdecken.","tr":"Bir konuyu keşfetmek için bir kapı aç.","es":"Abre una puerta para explorar un tema.","id":"Buka gerbang untuk menjelajahi topik.","ur":"موضوع دیکھنے کے لیے دروازہ کھولیں۔"},"Sterrenatlas":{"en":"Star atlas","ar":"أطلس النجوم","fr":"Atlas des étoiles","de":"Sternenatlas","tr":"Yıldız atlası","es":"Atlas estelar","id":"Atlas bintang","ur":"ستاروں کا نقشہ"},"Terug":{"en":"Back","ar":"رجوع","fr":"Retour","de":"Zurück","tr":"Geri","es":"Volver","id":"Kembali","ur":"واپس"},"Terug naar de bibliotheek":{"en":"Back to library","ar":"العودة إلى المكتبة","fr":"Retour à la bibliothèque","de":"Zurück zur Bibliothek","tr":"Kütüphaneye dön","es":"Volver a la biblioteca","id":"Kembali ke perpustakaan","ur":"کتب خانے میں واپس جائیں"},"Tuin aan het water":{"en":"Waterside garden","ar":"حديقة على ضفاف الماء","fr":"Jardin au bord de l’eau","de":"Garten am Wasser","tr":"Su kenarında bahçe","es":"Jardín junto al agua","id":"Taman di tepi air","ur":"پانی کے کنارے باغ"},"Uit favorieten halen":{"en":"Remove from favorites","ar":"إزالة من المفضلة","fr":"Retirer des favoris","de":"Aus Favoriten entfernen","tr":"Favorilerden çıkar","es":"Quitar de favoritos","id":"Hapus dari favorit","ur":"پسندیدہ سے ہٹائیں"},"Uitgelicht":{"en":"Featured","ar":"مختارات","fr":"À découvrir","de":"Empfohlen","tr":"Öne çıkanlar","es":"Destacados","id":"Pilihan","ur":"منتخب"},"Verder":{"en":"Continue","ar":"متابعة","fr":"Continuer","de":"Weiter","tr":"Devam","es":"Continuar","id":"Lanjutkan","ur":"آگے"},"Verder in dit onderwerp":{"en":"Continue this topic","ar":"متابعة هذا الموضوع","fr":"Poursuivre ce thème","de":"Weiter im Thema","tr":"Konuya devam et","es":"Seguir con este tema","id":"Lanjutkan topik ini","ur":"اسی موضوع میں آگے بڑھیں"},"Verdieping":{"en":"Explore further","ar":"المزيد","fr":"Approfondir","de":"Vertiefen","tr":"Ayrıntılar","es":"Profundizar","id":"Pelajari lebih lanjut","ur":"مزید تفصیل"},"Verken een categorie":{"en":"Explore a category","ar":"استكشف فئة","fr":"Explorer une catégorie","de":"Kategorie erkunden","tr":"Kategori keşfet","es":"Explora una categoría","id":"Jelajahi kategori","ur":"زمرہ دیکھیں"},"Verkennen":{"en":"Explore","ar":"استكشف","fr":"Explorer","de":"Entdecken","tr":"Keşfet","es":"Explorar","id":"Jelajahi","ur":"دیکھیں"},"Verras me met 10":{"en":"Surprise me with 10","ar":"اختر لي ١٠ أحاديث","fr":"Surprenez-moi avec 10 hadiths","de":"10 zufällige Hadithe","tr":"Rastgele 10 hadis","es":"Sorpréndeme con 10","id":"Pilih 10 hadis acak","ur":"۱۰ احادیث دکھائیں"},"Volgende categorie":{"en":"Next category","ar":"الفئة التالية","fr":"Catégorie suivante","de":"Nächste Kategorie","tr":"Sonraki kategori","es":"Categoría siguiente","id":"Kategori berikutnya","ur":"اگلا زمرہ"},"Volgende hadieth":{"en":"Next hadith","ar":"الحديث التالي","fr":"Hadith suivant","de":"Nächster Hadith","tr":"Sonraki hadis","es":"Siguiente hadiz","id":"Hadis berikutnya","ur":"اگلی حدیث"},"Volgende pagina":{"en":"Next page","ar":"الصفحة التالية","fr":"Page suivante","de":"Nächste Seite","tr":"Sonraki sayfa","es":"Página siguiente","id":"Halaman berikutnya","ur":"اگلا صفحہ"},"Vorige categorie":{"en":"Previous category","ar":"الفئة السابقة","fr":"Catégorie précédente","de":"Vorige Kategorie","tr":"Önceki kategori","es":"Categoría anterior","id":"Kategori sebelumnya","ur":"پچھلا زمرہ"},"Vorige hadieth":{"en":"Previous hadith","ar":"الحديث السابق","fr":"Hadith précédent","de":"Voriger Hadith","tr":"Önceki hadis","es":"Hadiz anterior","id":"Hadis sebelumnya","ur":"پچھلی حدیث"},"Vorige pagina":{"en":"Previous page","ar":"الصفحة السابقة","fr":"Page précédente","de":"Vorige Seite","tr":"Önceki sayfa","es":"Página anterior","id":"Halaman sebelumnya","ur":"پچھلا صفحہ"},"Willekeurige 10":{"en":"10 at random","ar":"١٠ عشوائية","fr":"10 au hasard","de":"10 zufällige","tr":"Rastgele 10","es":"10 al azar","id":"10 acak","ur":"۱۰ بے ترتیب"},"Wissen":{"en":"Clear","ar":"مسح","fr":"Effacer","de":"Löschen","tr":"Temizle","es":"Borrar","id":"Hapus","ur":"صاف کریں"},"Zeven poorten":{"en":"Seven gates","ar":"سبعة أبواب","fr":"Sept portes","de":"Sieben Tore","tr":"Yedi kapı","es":"Siete puertas","id":"Tujuh gerbang","ur":"سات دروازے"},"Zoek op onderwerp, tekst of nummer":{"en":"Search by topic, text or number","ar":"ابحث بالموضوع أو النص أو الرقم","fr":"Chercher par thème, texte ou numéro","de":"Thema, Text oder Nummer suchen","tr":"Konu, metin veya numara ara","es":"Buscar por tema, texto o número","id":"Cari topik, teks atau nomor","ur":"موضوع، متن یا نمبر تلاش کریں"},"Zoekresultaten":{"en":"Search results","ar":"نتائج البحث","fr":"Résultats de recherche","de":"Suchergebnisse","tr":"Arama sonuçları","es":"Resultados","id":"Hasil pencarian","ur":"تلاش کے نتائج"},"hadieth":{"en":"hadith","ar":"حديث","fr":"hadiths","de":"Hadithe","tr":"hadis","es":"hadices","id":"hadis","ur":"احادیث"},"onderwerpen":{"en":"topics","ar":"مواضيع","fr":"thèmes","de":"Themen","tr":"konu","es":"temas","id":"topik","ur":"موضوعات"},"subcategorieën":{"en":"subcategories","ar":"فئات فرعية","fr":"sous-catégories","de":"Unterkategorien","tr":"alt kategori","es":"subcategorías","id":"subkategori","ur":"ذیلی زمرے"},"Speakers voor de adhan":{"en":"Adhan speakers","ar":"مكبرات صوت الأذان","fr":"Enceintes pour l’adhan","de":"Lautsprecher für den Adhan","tr":"Ezan hoparlörleri","es":"Altavoces para el adhan","id":"Speaker untuk azan","ur":"اذان کے اسپیکر"},"Vink de speakers aan voor Fajr en de overige gebeden. Een speakergroep speelt op alle leden.":{"en":"Select the speakers for Fajr and the other prayers. A speaker group plays on all its members.","ar":"حدّد مكبرات الصوت للفجر وبقية الصلوات. تعمل مجموعة مكبرات الصوت على جميع أجهزتها.","fr":"Cochez les enceintes pour le Fajr et les autres prières. Un groupe diffuse sur toutes ses enceintes.","de":"Wähle die Lautsprecher für Fajr und die übrigen Gebete. Eine Gruppe spielt auf allen enthaltenen Lautsprechern.","tr":"Sabah ve diğer namazlar için hoparlörleri seçin. Bir grup tüm üyelerinde çalar.","es":"Selecciona los altavoces para el Fajr y las demás oraciones. Un grupo reproduce en todos sus altavoces.","id":"Pilih speaker untuk Subuh dan salat lainnya. Grup memutar audio pada semua anggotanya.","ur":"فجر اور باقی نمازوں کے لیے اسپیکر منتخب کریں۔ ایک گروپ میں شامل تمام اسپیکروں پر آواز چلے گی۔"},"Uitgang in de Koranspeler kiezen":{"en":"Choose the output in the Quran player","ar":"اختر مخرج الصوت في مشغّل القرآن","fr":"Choisir la sortie dans le lecteur du Coran","de":"Ausgabe im Koranplayer wählen","tr":"Çıkışı Kur’an oynatıcısında seç","es":"Elegir la salida en el reproductor del Corán","id":"Pilih keluaran di pemutar Al-Qur’an","ur":"قرآن پلیئر میں آڈیو آؤٹ پٹ منتخب کریں"},"Kies welke televisies bij Family Focus verschijnen.":{"en":"Choose which TVs appear in Family Focus.","ar":"اختر أجهزة التلفزيون التي تظهر في تركيز الأسرة.","fr":"Choisissez les téléviseurs affichés dans Family Focus.","de":"Wähle die Fernseher für Family Focus.","tr":"Family Focus’ta görünecek televizyonları seçin.","es":"Elige qué televisores aparecen en Family Focus.","id":"Pilih TV yang ditampilkan di Family Focus.","ur":"فیملی فوکس میں دکھائے جانے والے ٹی وی منتخب کریں۔"},"Kies welke speakers en groepen bij de module-instellingen verschijnen.":{"en":"Choose which speakers and groups appear in module settings.","ar":"اختر مكبرات الصوت والمجموعات التي تظهر في إعدادات الوحدات.","fr":"Choisissez les enceintes et groupes affichés dans les réglages des modules.","de":"Wähle die Lautsprecher und Gruppen für die Moduleinstellungen.","tr":"Modül ayarlarında görünecek hoparlör ve grupları seçin.","es":"Elige los altavoces y grupos que aparecen en los ajustes de los módulos.","id":"Pilih speaker dan grup yang muncul di pengaturan modul.","ur":"ماڈیول کی ترتیبات میں دکھائے جانے والے اسپیکر اور گروپ منتخب کریں۔"},"Kies de speakers voor deze module. Een speakergroep speelt op alle leden.":{"en":"Choose speakers for this module. A group plays on all its members.","ar":"اختر مكبرات الصوت لهذه الوحدة. تشغّل المجموعة الصوت على جميع أعضائها.","fr":"Choisissez les enceintes de ce module. Un groupe diffuse sur tous ses membres.","de":"Wähle die Lautsprecher für dieses Modul. Eine Gruppe spielt auf allen Mitgliedern.","tr":"Bu modülün hoparlörlerini seçin. Bir grup tüm üyelerinde çalar.","es":"Elige los altavoces del módulo. Un grupo reproduce en todos sus miembros.","id":"Pilih speaker untuk modul ini. Grup memutar audio pada semua anggotanya.","ur":"اس ماڈیول کے اسپیکر منتخب کریں۔ گروپ اپنے تمام اسپیکروں پر آواز چلاتا ہے۔"},"Kies speakers in de algemene instellingen.":{"en":"Choose speakers in general settings.","ar":"اختر مكبرات الصوت في الإعدادات العامة.","fr":"Choisissez des enceintes dans les réglages généraux.","de":"Wähle Lautsprecher in den allgemeinen Einstellungen.","tr":"Genel ayarlarda hoparlör seçin.","es":"Elige altavoces en los ajustes generales.","id":"Pilih speaker di pengaturan umum.","ur":"عمومی ترتیبات میں اسپیکر منتخب کریں۔"},"Updates":{"en":"Updates","ar":"التحديثات","fr":"Mises à jour","de":"Updates","tr":"Güncellemeler","es":"Actualizaciones","id":"Pembaruan","ur":"اپ ڈیٹس"},"Automatisch controleren":{"en":"Check automatically","ar":"التحقق تلقائيًا","fr":"Vérifier automatiquement","de":"Automatisch prüfen","tr":"Otomatik denetle","es":"Comprobar automáticamente","id":"Periksa otomatis","ur":"خودکار جانچ"},"Controleren op updates":{"en":"Check for updates","ar":"التحقق من التحديثات","fr":"Rechercher des mises à jour","de":"Nach Updates suchen","tr":"Güncellemeleri denetle","es":"Buscar actualizaciones","id":"Periksa pembaruan","ur":"اپ ڈیٹس چیک کریں"},"Update installeren":{"en":"Install update","ar":"تثبيت التحديث","fr":"Installer la mise à jour","de":"Update installieren","tr":"Güncellemeyi yükle","es":"Instalar actualización","id":"Pasang pembaruan","ur":"اپ ڈیٹ انسٹال کریں"},"Geteste versie bevestigen":{"en":"Confirm tested version","ar":"تأكيد الإصدار المختبر","fr":"Confirmer la version testée","de":"Getestete Version bestätigen","tr":"Test edilen sürümü onayla","es":"Confirmar versión probada","id":"Konfirmasi versi teruji","ur":"آزمودہ ورژن کی تصدیق کریں"},"Vorige versie herstellen":{"en":"Restore previous version","ar":"استعادة الإصدار السابق","fr":"Restaurer la version précédente","de":"Vorherige Version wiederherstellen","tr":"Önceki sürümü geri yükle","es":"Restaurar versión anterior","id":"Pulihkan versi sebelumnya","ur":"پچھلا ورژن بحال کریں"},"Herstart Home Assistant en controleer de nieuwe versie.":{"en":"Restart Home Assistant and check the new version.","ar":"أعد تشغيل Home Assistant وتحقق من الإصدار الجديد.","fr":"Redémarrez Home Assistant et vérifiez la nouvelle version.","de":"Starte Home Assistant neu und prüfe die neue Version.","tr":"Home Assistant’ı yeniden başlatıp yeni sürümü kontrol edin.","es":"Reinicia Home Assistant y comprueba la nueva versión.","id":"Mulai ulang Home Assistant dan periksa versi baru.","ur":"ہوم اسسٹنٹ دوبارہ شروع کریں اور نیا ورژن چیک کریں۔"},"Wacht op de volgende uitrolstap":{"en":"Waiting for the next rollout stage","ar":"بانتظار مرحلة النشر التالية","fr":"En attente de la prochaine phase de déploiement","de":"Warten auf die nächste Verteilungsstufe","tr":"Sonraki dağıtım aşaması bekleniyor","es":"Esperando la siguiente fase de despliegue","id":"Menunggu tahap peluncuran berikutnya","ur":"اگلے مرحلے کا انتظار ہے"},"Uitrol gepauzeerd":{"en":"Rollout paused","ar":"تم إيقاف النشر مؤقتًا","fr":"Déploiement en pause","de":"Verteilung pausiert","tr":"Dağıtım duraklatıldı","es":"Despliegue en pausa","id":"Peluncuran dijeda","ur":"اجرا عارضی طور پر روک دیا گیا"},"Controle mislukt":{"en":"Check failed","ar":"فشل التحقق","fr":"Échec de la vérification","de":"Prüfung fehlgeschlagen","tr":"Denetim başarısız","es":"Error de comprobación","id":"Pemeriksaan gagal","ur":"جانچ ناکام ہوئی"},"Geen stabiele versie gepubliceerd":{"en":"No stable release published","ar":"لم يُنشر إصدار مستقر","fr":"Aucune version stable publiée","de":"Keine stabile Version veröffentlicht","tr":"Kararlı sürüm yayımlanmadı","es":"No hay versión estable publicada","id":"Belum ada versi stabil","ur":"مستحکم ورژن ابھی جاری نہیں ہوا"},"Nog niet gecontroleerd":{"en":"Not checked yet","ar":"لم يتم التحقق بعد","fr":"Pas encore vérifié","de":"Noch nicht geprüft","tr":"Henüz denetlenmedi","es":"Aún sin comprobar","id":"Belum diperiksa","ur":"ابھی جانچ نہیں ہوئی"},"Deze versie installeren?":{"en":"Install this version?","ar":"هل تريد تثبيت هذا الإصدار؟","fr":"Installer cette version ?","de":"Diese Version installieren?","tr":"Bu sürüm yüklensin mi?","es":"¿Instalar esta versión?","id":"Pasang versi ini?","ur":"یہ ورژن انسٹال کریں؟"},"Vorige versie herstellen?":{"en":"Restore the previous version?","ar":"هل تريد استعادة الإصدار السابق؟","fr":"Restaurer la version précédente ?","de":"Vorherige Version wiederherstellen?","tr":"Önceki sürüm geri yüklensin mi?","es":"¿Restaurar la versión anterior?","id":"Pulihkan versi sebelumnya?","ur":"پچھلا ورژن بحال کریں؟"},"Weekplanning":{"en":"Weekly schedule","ar":"الجدول الأسبوعي","fr":"Planning hebdomadaire","de":"Wochenplan","tr":"Haftalık plan","es":"Horario semanal","id":"Jadwal mingguan","ur":"ہفتہ وار شیڈول"},"Hele soera":{"en":"Full surah","ar":"سورة كاملة","fr":"Sourate entière","de":"Ganze Sure","tr":"Tam sure","es":"Sura completa","id":"Surah lengkap","ur":"مکمل سورہ"},"Versbereik":{"en":"Verse range","ar":"نطاق الآيات","fr":"Plage de versets","de":"Versbereich","tr":"Ayet aralığı","es":"Intervalo de aleyas","id":"Rentang ayat","ur":"آیات کی حد"},"Eén vers":{"en":"Single verse","ar":"آية واحدة","fr":"Un verset","de":"Ein Vers","tr":"Tek ayet","es":"Una aleya","id":"Satu ayat","ur":"ایک آیت"},"Modulerechten":{"en":"Module permissions","ar":"صلاحيات الوحدات","fr":"Autorisations des modules","de":"Modulberechtigungen","tr":"Modül izinleri","es":"Permisos de módulos","id":"Izin modul","ur":"ماڈیول کی اجازتیں"},"Kies welke modules dit profiel zelf aan en uit mag zetten. De beheerinstellingen blijven afgeschermd.":{"en":"Choose which modules this profile can turn on and off. Admin settings stay protected.","ar":"اختر الوحدات التي يمكن لهذا الملف تشغيلها وإيقافها. تظل إعدادات المشرف محمية.","fr":"Choisissez les modules que ce profil peut activer et désactiver. Les paramètres administrateur restent protégés.","de":"Wähle die Module, die dieses Profil selbst ein- und ausschalten darf. Die Verwaltungseinstellungen bleiben geschützt.","tr":"Bu profilin açıp kapatabileceği modülleri seçin. Yönetici ayarları korumalı kalır.","es":"Elige qué módulos puede activar y desactivar este perfil. Los ajustes del administrador siguen protegidos.","id":"Pilih modul yang boleh diaktifkan dan dinonaktifkan profil ini. Pengaturan admin tetap terlindungi.","ur":"وہ ماڈیول منتخب کریں جنہیں یہ پروفائل خود فعال اور غیر فعال کر سکتا ہے۔ منتظم کی ترتیبات محفوظ رہیں گی۔"},"Deze speaker is al ingepland op dit tijdstip.":{"en":"This speaker is already scheduled at this time.","ar":"مكبر الصوت محجوز بالفعل في هذا الوقت.","fr":"Cette enceinte est déjà programmée à cette heure.","de":"Dieser Lautsprecher ist zu dieser Zeit bereits eingeplant.","tr":"Bu hoparlör için aynı saatte başka bir plan var.","es":"Este altavoz ya está programado a esa hora.","id":"Speaker ini sudah dijadwalkan pada waktu tersebut.","ur":"یہ اسپیکر اس وقت پہلے سے طے ہے۔"},"Plan een hele soera, een versbereik of één vers op een speaker of groep.":{"en":"Schedule a full surah, a verse range or a single verse on a speaker or group.","ar":"حدّد موعد تشغيل سورة كاملة أو مجموعة آيات أو آية واحدة على مكبر صوت أو مجموعة.","fr":"Programmez une sourate entière, une plage de versets ou un verset sur une enceinte ou un groupe.","de":"Plane eine ganze Sure, einen Versbereich oder einen einzelnen Vers für einen Lautsprecher oder eine Gruppe.","tr":"Bir hoparlör veya grup için tam sure, ayet aralığı veya tek ayet planlayın.","es":"Programa una sura completa, un intervalo de aleyas o una aleya en un altavoz o grupo.","id":"Jadwalkan satu surah lengkap, rentang ayat, atau satu ayat di speaker atau grup.","ur":"اسپیکر یا گروپ پر مکمل سورہ، چند مسلسل آیات یا ایک آیت چلانے کا وقت مقرر کریں۔"},"Weekdagen":{"en":"Days of the week","ar":"أيام الأسبوع","fr":"Jours de la semaine","de":"Wochentage","tr":"Haftanın günleri","es":"Días de la semana","id":"Hari dalam seminggu","ur":"ہفتے کے دن"},"Regel toevoegen":{"en":"Add schedule entry","ar":"إضافة موعد","fr":"Ajouter un créneau","de":"Eintrag hinzufügen","tr":"Kayıt ekle","es":"Añadir horario","id":"Tambah jadwal","ur":"نیا وقت شامل کریں"},"Kies minstens één weekdag.":{"en":"Select at least one day.","ar":"اختر يومًا واحدًا على الأقل.","fr":"Choisissez au moins un jour.","de":"Wähle mindestens einen Tag.","tr":"En az bir gün seçin.","es":"Selecciona al menos un día.","id":"Pilih setidaknya satu hari.","ur":"کم از کم ایک دن منتخب کریں۔"},"Kies een speaker of groep":{"en":"Choose a speaker or group","ar":"اختر مكبر صوت أو مجموعة","fr":"Choisir une enceinte ou un groupe","de":"Lautsprecher oder Gruppe wählen","tr":"Hoparlör veya grup seçin","es":"Elige un altavoz o grupo","id":"Pilih speaker atau grup","ur":"اسپیکر یا گروپ منتخب کریں"},"Ingeschakeld":{"en":"Enabled","ar":"مفعّل","fr":"Activé","de":"Aktiviert","tr":"Etkin","es":"Activado","id":"Aktif","ur":"فعال"},"Bron voor gebedstijden":{"en":"Prayer time source","ar":"مصدر أوقات الصلاة","fr":"Source des horaires de prière","de":"Quelle für Gebetszeiten","tr":"Namaz vakti kaynağı","es":"Fuente de los horarios de oración","id":"Sumber waktu salat","ur":"نماز کے اوقات کا ذریعہ"},"Kies een bron voor gebedstijden in Instellingen.":{"en":"Select a prayer time source in Settings.","ar":"اختر مصدر أوقات الصلاة في الإعدادات.","fr":"Choisissez une source dans les paramètres.","de":"Wähle in den Einstellungen eine Quelle für die Gebetszeiten.","tr":"Ayarlardan namaz vakti kaynağını seçin.","es":"Selecciona en Ajustes una fuente de horarios de oración.","id":"Pilih sumber waktu salat di Pengaturan.","ur":"ترتیبات میں نماز کے اوقات کا ذریعہ منتخب کریں۔"},"Vul de eigen Jumu’ah-tijd in.":{"en":"Enter your local Jumu’ah time.","ar":"أدخل وقت صلاة الجمعة المحلي.","fr":"Indiquez l’heure locale du vendredi.","de":"Trage die örtliche Freitagsgebetszeit ein.","tr":"Yerel cuma namazı saatini girin.","es":"Introduce la hora local de la oración del viernes.","id":"Masukkan waktu salat Jumat setempat.","ur":"اپنے علاقے میں جمعہ کا وقت درج کریں۔"},"Fard":{"en":"Fard","ar":"فرض","fr":"Fard","de":"Fard","tr":"Farz","es":"Fard","id":"Fardu","ur":"فرض"},"Sunnah":{"en":"Sunnah","ar":"سنة","fr":"Sunna","de":"Sunna","tr":"Sünnet","es":"Sunna","id":"Sunah","ur":"سنت"},"Sunnah vóór":{"en":"Sunnah before","ar":"السنة قبل الفرض","fr":"Sunna avant","de":"Sunna davor","tr":"Önceki sünnet","es":"Sunna antes","id":"Sunah sebelum","ur":"پہلے کی سنت"},"Sunnah na":{"en":"Sunnah after","ar":"السنة بعد الفرض","fr":"Sunna après","de":"Sunna danach","tr":"Sonraki sünnet","es":"Sunna después","id":"Sunah sesudah","ur":"بعد کی سنت"},"Registreren voor":{"en":"Recording for","ar":"التسجيل باسم","fr":"Suivi pour","de":"Eintragen für","tr":"Kayıt yapılan kişi","es":"Registrar para","id":"Mencatat untuk","ur":"اندراج برائے"},"Rakaat per gebed":{"en":"Rakʿahs per prayer","ar":"الركعات لكل صلاة","fr":"Rakʿats par prière","de":"Rakʿa je Gebet","tr":"Namaz başına rekât","es":"Rakaat por oración","id":"Rakaat per salat","ur":"ہر نماز کی رکعتیں"},"Actief gezinsprofiel":{"en":"Active family profile","ar":"ملف الأسرة النشط","fr":"Profil familial actif","de":"Aktives Familienprofil","tr":"Etkin aile profili","es":"Perfil familiar activo","id":"Profil keluarga aktif","ur":"فعال خاندانی پروفائل"},"Nieuw gezinslid":{"en":"New family member","ar":"فرد جديد في الأسرة","fr":"Nouveau membre de la famille","de":"Neues Familienmitglied","tr":"Yeni aile üyesi","es":"Nuevo miembro de la familia","id":"Anggota keluarga baru","ur":"خاندان کا نیا فرد"},"Registratie voor de gezinscompetitie":{"en":"Record points for the family competition","ar":"تسجيل نقاط المسابقة العائلية","fr":"Enregistrer les points du défi familial","de":"Punkte für den Familienwettbewerb erfassen","tr":"Aile yarışması için puan kaydı","es":"Registrar puntos para la competición familiar","id":"Catat poin kompetisi keluarga","ur":"خاندانی مقابلے کے لیے پوائنٹ درج کریں"},"Voeg een tweede gezinslid toe om punten bij te houden.":{"en":"Add a second family member to start scoring.","ar":"أضف فردًا ثانيًا لتسجيل النقاط.","fr":"Ajoutez un deuxième membre pour compter les points.","de":"Füge ein zweites Familienmitglied hinzu, um Punkte zu sammeln.","tr":"Puan kaydı için ikinci aile üyesini ekleyin.","es":"Añade un segundo miembro para registrar puntos.","id":"Tambahkan anggota kedua untuk mencatat poin.","ur":"پوائنٹ درج کرنے کے لیے خاندان کا دوسرا فرد شامل کریں۔"},"Bij inschakelen wordt de module Gezinscompetitie actief.":{"en":"Turning this on enables Family Competition.","ar":"يؤدي التشغيل إلى تفعيل المسابقة العائلية.","fr":"Activer cette option lance le défi familial.","de":"Beim Einschalten wird der Familienwettbewerb aktiviert.","tr":"Açınca aile yarışması etkinleşir.","es":"Al activarlo se habilita la competición familiar.","id":"Mengaktifkan ini juga mengaktifkan kompetisi keluarga.","ur":"اسے فعال کرنے سے خاندانی مقابلہ شروع ہوتا ہے۔"},"Houd punten bij via de modulekaarten en toon het scorebord.":{"en":"Track points on the cards and display the scoreboard.","ar":"سجّل النقاط على البطاقات واعرض لوحة النتائج.","fr":"Comptez les points sur les cartes et affichez le classement.","de":"Erfasse Punkte auf den Karten und zeige die Rangliste an.","tr":"Kartlarda puanları kaydedip sıralamayı gösterin.","es":"Registra puntos en las tarjetas y muestra la clasificación.","id":"Catat poin pada kartu dan tampilkan papan skor.","ur":"کارڈز پر پوائنٹ درج کریں اور اسکور بورڈ دکھائیں۔"},"Elk vinkje is één punt. Alle vijf gebeden geregistreerd geeft twee bonuspunten. Vijf keer Fard geeft nog drie bonuspunten. Andere registraties en aansluitende Ramadandagen tellen elk voor één punt.":{"en":"Each check earns one point. Mark all five prayers for two extra points. Mark all five Fard prayers for three more. Other entries and consecutive Ramadan days each earn one point.","ar":"لكل علامة نقطة. تسجيل الصلوات الخمس يمنح نقطتين إضافيتين، وتسجيل الفرائض الخمس يمنح ثلاث نقاط أخرى. لكل تسجيل آخر ولكل يوم رمضان متتالٍ نقطة.","fr":"Chaque case vaut un point. Cochez les cinq prières pour deux points de plus, et les cinq Fard pour trois de plus. Les autres entrées et les jours de Ramadan consécutifs valent un point chacun.","de":"Jedes Häkchen zählt einen Punkt. Alle fünf Gebete bringen zwei zusätzliche Punkte, alle fünf Fard drei weitere. Andere Einträge und aufeinanderfolgende Ramadantage zählen je einen Punkt.","tr":"Her işaret bir puandır. Beş namazın tamamı iki, beş farzın tamamı ayrıca üç puan kazandırır. Diğer kayıtlar ve art arda Ramazan günleri birer puandır.","es":"Cada marca vale un punto. Las cinco oraciones dan dos puntos extra y los cinco Fard otros tres. Cada registro adicional y cada día consecutivo de Ramadán vale un punto.","id":"Setiap centang bernilai satu poin. Lima salat memberi dua poin tambahan, dan kelima fardu memberi tiga lagi. Catatan lain dan hari Ramadan berturut-turut masing-masing satu poin.","ur":"ہر نشان کا ایک پوائنٹ ہے۔ پانچوں نمازوں پر دو اضافی پوائنٹ اور پانچوں فرض پر مزید تین ملتے ہیں۔ دیگر اندراجات اور رمضان کے متواتر دنوں کا ایک ایک پوائنٹ ہے۔"},"Letterweergave volgens de Arabische spelling":{"en":"Arabic spelling in Latin letters","ar":"نقل حروف الرسم العربي","fr":"Transcription des lettres arabes","de":"Umschrift der arabischen Schreibweise","tr":"Arap harflerinin Latin yazımı","es":"Transcripción de la grafía árabe","id":"Alih aksara sesuai ejaan Arab","ur":"عربی املا کی حرفی نقل"},"Lees de Arabische tekst ook in Latijnse letters, onder meer in Ayah of the Day, Hifz, Dua en Dhikr.":{"en":"Read Arabic in Latin letters in Ayah of the Day, Hifz, Dua and Dhikr, among other cards.","ar":"اقرأ النص العربي بالحروف اللاتينية في آية اليوم والحفظ والدعاء والذكر وغيرها.","fr":"Lisez aussi en lettres latines dans le verset du jour, Hifz, Dua et Dhikr, entre autres.","de":"Lies Arabisch auch in lateinischer Schrift, etwa im Tagesvers, in Hifz, Dua und Dhikr.","tr":"Günün Ayeti, Hıfz, Dua ve Zikir gibi kartlarda Arapçayı Latin harfleriyle de okuyun.","es":"Lee el árabe en letras latinas en la aleya del día, Hifz, Dua y Dhikr, entre otras tarjetas.","id":"Baca teks Arab dalam huruf Latin antara lain pada Ayat Hari Ini, Hifz, Doa dan Zikir.","ur":"آیتِ امروز، حفظ، دعا، ذکر اور دیگر کارڈز پر عربی متن لاطینی حروف میں بھی پڑھیں۔"},"Uitspraak niet beschikbaar":{"en":"Pronunciation unavailable","ar":"النطق غير متاح","fr":"Prononciation indisponible","de":"Aussprache nicht verfügbar","tr":"Okunuş mevcut değil","es":"Pronunciación no disponible","id":"Pelafalan tidak tersedia","ur":"تلفظ دستیاب نہیں"},"Nieuwe melding":{"en":"New report","ar":"بلاغ جديد","fr":"Nouveau signalement","de":"Neue Meldung","tr":"Yeni bildirim","es":"Nuevo aviso","id":"Laporan baru","ur":"نئی رپورٹ"},"Mijn meldingen":{"en":"My reports","ar":"بلاغاتي","fr":"Mes signalements","de":"Meine Meldungen","tr":"Bildirimlerim","es":"Mis avisos","id":"Laporan saya","ur":"میری رپورٹس"},"Soort melding":{"en":"Report type","ar":"نوع البلاغ","fr":"Type de signalement","de":"Meldungsart","tr":"Bildirim türü","es":"Tipo de aviso","id":"Jenis laporan","ur":"رپورٹ کی قسم"},"Bug":{"en":"Bug","ar":"خلل","fr":"Anomalie","de":"Fehler","tr":"Hata","es":"Error","id":"Bug","ur":"خرابی"},"Verbetering":{"en":"Suggestion","ar":"اقتراح تحسين","fr":"Amélioration","de":"Verbesserung","tr":"Öneri","es":"Mejora","id":"Saran","ur":"تجویز"},"Onderdeel":{"en":"Module","ar":"القسم","fr":"Module","de":"Bereich","tr":"Bölüm","es":"Módulo","id":"Modul","ur":"حصہ"},"Onderwerp":{"en":"Subject","ar":"الموضوع","fr":"Objet","de":"Betreff","tr":"Konu","es":"Asunto","id":"Subjek","ur":"عنوان"},"Beschrijving":{"en":"Description","ar":"الوصف","fr":"Description","de":"Beschreibung","tr":"Açıklama","es":"Descripción","id":"Deskripsi","ur":"تفصیل"},"NoorHub Support ontvangt je tekst, het onderdeel en je NoorHub-versie.":{"en":"NoorHub Support receives your text, module and NoorHub version.","ar":"يتلقى دعم NoorHub نصك والقسم وإصدار NoorHub.","fr":"Le support NoorHub reçoit votre texte, le module et la version de NoorHub.","de":"NoorHub Support erhält deinen Text, den Bereich und die NoorHub-Version.","tr":"NoorHub Destek metninizi, bölümü ve NoorHub sürümünüzü alır.","es":"Soporte de NoorHub recibe tu texto, el módulo y la versión de NoorHub.","id":"Dukungan NoorHub menerima teks, modul dan versi NoorHub Anda.","ur":"نورہب سپورٹ کو آپ کا متن، ماڈیول اور نورہب ورژن ملتا ہے۔"},"Melding versturen":{"en":"Send report","ar":"إرسال البلاغ","fr":"Envoyer le signalement","de":"Meldung senden","tr":"Bildirimi gönder","es":"Enviar aviso","id":"Kirim laporan","ur":"رپورٹ بھیجیں"},"Melding ontvangen":{"en":"Report received","ar":"تم استلام البلاغ","fr":"Signalement reçu","de":"Meldung eingegangen","tr":"Bildirim alındı","es":"Aviso recibido","id":"Laporan diterima","ur":"رپورٹ موصول ہوئی"},"Demomeldingen blijven in deze browser.":{"en":"Demo reports stay in this browser.","ar":"تبقى البلاغات التجريبية في هذا المتصفح.","fr":"Les signalements de démonstration restent dans ce navigateur.","de":"Demomeldungen bleiben in diesem Browser.","tr":"Demo bildirimleri bu tarayıcıda kalır.","es":"Los avisos de prueba se guardan en este navegador.","id":"Laporan demo tetap di peramban ini.","ur":"ڈیمو رپورٹس اسی براؤزر میں رہتی ہیں۔"},"Even geduld…":{"en":"Please wait…","ar":"يرجى الانتظار…","fr":"Un instant…","de":"Bitte warten…","tr":"Lütfen bekleyin…","es":"Espera un momento…","id":"Mohon tunggu…","ur":"انتظار کریں…"},"Nog geen meldingen":{"en":"No reports yet","ar":"لا توجد بلاغات بعد","fr":"Aucun signalement","de":"Noch keine Meldungen","tr":"Henüz bildirim yok","es":"Aún no hay avisos","id":"Belum ada laporan","ur":"ابھی کوئی رپورٹ نہیں"},"Open":{"en":"Open","ar":"مفتوح","fr":"Ouvert","de":"Offen","tr":"Açık","es":"Abierto","id":"Terbuka","ur":"کھلی"},"Beantwoord":{"en":"Answered","ar":"تم الرد","fr":"Répondu","de":"Beantwortet","tr":"Yanıtlandı","es":"Respondido","id":"Dijawab","ur":"جواب دیا گیا"},"Afgehandeld":{"en":"Closed","ar":"مغلق","fr":"Clôturé","de":"Abgeschlossen","tr":"Kapatıldı","es":"Cerrado","id":"Ditutup","ur":"بند"},"Melder":{"en":"Reporter","ar":"مقدّم البلاغ","fr":"Auteur du signalement","de":"Meldende Person","tr":"Bildiren","es":"Informante","id":"Pelapor","ur":"رپورٹ کنندہ"},"NoorHub Support":{"en":"NoorHub Support","ar":"دعم NoorHub","fr":"Support NoorHub","de":"NoorHub Support","tr":"NoorHub Destek","es":"Soporte de NoorHub","id":"Dukungan NoorHub","ur":"نورہب سپورٹ"},"Aanvulling":{"en":"Follow-up","ar":"تعقيب","fr":"Complément","de":"Ergänzung","tr":"Ek bilgi","es":"Ampliación","id":"Tambahan","ur":"مزید تفصیل"},"Antwoord":{"en":"Reply","ar":"الرد","fr":"Réponse","de":"Antwort","tr":"Yanıt","es":"Respuesta","id":"Jawaban","ur":"جواب"},"Versturen":{"en":"Send","ar":"إرسال","fr":"Envoyer","de":"Senden","tr":"Gönder","es":"Enviar","id":"Kirim","ur":"بھیجیں"},"Te veel verzoeken. Probeer het later opnieuw.":{"en":"Too many requests. Try again later.","ar":"طلبات كثيرة. حاول لاحقًا.","fr":"Trop de demandes. Réessayez plus tard.","de":"Zu viele Anfragen. Versuche es später erneut.","tr":"Çok fazla istek. Daha sonra tekrar deneyin.","es":"Demasiadas solicitudes. Inténtalo más tarde.","id":"Terlalu banyak permintaan. Coba lagi nanti.","ur":"بہت زیادہ درخواستیں ہیں۔ بعد میں کوشش کریں۔"},"Controleer de ingevulde velden.":{"en":"Check the form fields.","ar":"تحقق من الحقول.","fr":"Vérifiez les champs.","de":"Überprüfe die Eingaben.","tr":"Alanları kontrol edin.","es":"Revisa los campos.","id":"Periksa isian formulir.","ur":"درج شدہ معلومات دیکھیں۔"},"Deze melding is niet meer beschikbaar.":{"en":"This report is no longer available.","ar":"هذا البلاغ لم يعد متاحًا.","fr":"Ce signalement est indisponible.","de":"Diese Meldung ist nicht mehr verfügbar.","tr":"Bu bildirime artık erişilemiyor.","es":"Este aviso ya no está disponible.","id":"Laporan ini tidak lagi tersedia.","ur":"یہ رپورٹ اب دستیاب نہیں۔"},"Deze melding is afgehandeld.":{"en":"This report is closed.","ar":"تم إغلاق هذا البلاغ.","fr":"Ce signalement est clôturé.","de":"Diese Meldung ist abgeschlossen.","tr":"Bu bildirim kapatıldı.","es":"Este aviso está cerrado.","id":"Laporan ini sudah ditutup.","ur":"یہ رپورٹ بند ہو چکی ہے۔"},"Verbinding met het meldpunt mislukt. Probeer opnieuw.":{"en":"Could not reach support. Try again.","ar":"تعذّر الاتصال بالدعم. حاول مجددًا.","fr":"Connexion au support impossible. Réessayez.","de":"Verbindung zum Support fehlgeschlagen. Versuche es erneut.","tr":"Desteğe bağlanılamadı. Tekrar deneyin.","es":"No se pudo contactar con soporte. Inténtalo de nuevo.","id":"Gagal terhubung ke dukungan. Coba lagi.","ur":"سپورٹ سے رابطہ نہیں ہو سکا۔ دوبارہ کوشش کریں۔"},"Rustige dubbele piep":{"en":"Gentle double beep","ar":"صفير مزدوج هادئ","fr":"Double bip doux","de":"Sanfter Doppelton","tr":"Hafif çift bip","es":"Doble pitido suave","id":"Bip ganda lembut","ur":"دو ہلکی بیپ"},"Oplopend volume":{"en":"Gradually louder beeps","ar":"صفير يعلو تدريجيًا","fr":"Bips de plus en plus forts","de":"Lauter werdendes Piepen","tr":"Sesi artan bip","es":"Pitidos de volumen creciente","id":"Bip makin keras","ur":"بتدریج بڑھتی بیپ"},"Klassieke wekkerbel":{"en":"Classic alarm bell","ar":"جرس منبه تقليدي","fr":"Sonnerie de réveil classique","de":"Klassische Weckerglocke","tr":"Klasik çalar saat","es":"Timbre de despertador clásico","id":"Bel jam klasik","ur":"روایتی الارم کی گھنٹی"},"Korte piep":{"en":"Short beep","ar":"صفير قصير","fr":"Bip court","de":"Kurzer Piepton","tr":"Kısa bip","es":"Pitido corto","id":"Bip pendek","ur":"مختصر بیپ"},"Digitale wekker":{"en":"Digital alarm clock","ar":"منبه رقمي","fr":"Réveil numérique","de":"Digitalwecker","tr":"Dijital çalar saat","es":"Despertador digital","id":"Jam alarm digital","ur":"ڈیجیٹل الارم"},"Lage zoemer":{"en":"Low buzzer","ar":"طنين منخفض","fr":"Vibreur grave","de":"Tiefer Summer","tr":"Kalın zil sesi","es":"Zumbador grave","id":"Dengung rendah","ur":"دھیمی بھنبھناہٹ"},"Snelle wekkerbel":{"en":"Rapid alarm bell","ar":"جرس منبه سريع","fr":"Sonnerie de réveil rapide","de":"Schnelle Weckerglocke","tr":"Hızlı çalar saat","es":"Timbre rápido","id":"Bel cepat","ur":"تیز گھنٹی"},"Drievoudige piep":{"en":"Triple beep","ar":"ثلاث صافرات","fr":"Triple bip","de":"Dreifacher Piepton","tr":"Üçlü bip","es":"Triple pitido","id":"Bip tiga kali","ur":"تین بیپ"},"Onderbroken zoemer":{"en":"Intermittent buzzer","ar":"طنين متقطع","fr":"Vibreur intermittent","de":"Unterbrochener Summer","tr":"Kesik zil sesi","es":"Zumbador intermitente","id":"Dengung terputus-putus","ur":"وقفے وقفے سے بزر"},"Lange piep":{"en":"Long beep","ar":"صفير طويل","fr":"Bip long","de":"Langer Piepton","tr":"Uzun bip","es":"Pitido largo","id":"Bip panjang","ur":"لمبی بیپ"},"Gebedstijden van je moskee, inclusief iqama als die beschikbaar is.":{"en":"Prayer times from your mosque, including iqama when available.","ar":"مواقيت الصلاة من مسجدك مع أوقات الإقامة عند توفرها.","fr":"Horaires de votre mosquée, avec l’iqama si disponible.","de":"Gebetszeiten deiner Moschee mit Iqama, falls verfügbar.","tr":"Varsa ikamet saatleri de dahil olmak üzere caminizin namaz vakitleri.","es":"Horarios de tu mezquita con la iqama cuando esté disponible.","id":"Waktu salat masjid Anda, termasuk ikamah jika tersedia.","ur":"آپ کی مسجد کے اوقات نماز، اگر دستیاب ہوں تو اقامت سمیت۔"},"Gebedstijden op basis van je locatie en rekenmethode.":{"en":"Prayer times based on your location and calculation method.","ar":"مواقيت الصلاة حسب موقعك وطريقة الحساب.","fr":"Horaires selon votre position et la méthode de calcul.","de":"Gebetszeiten anhand von Standort und Berechnungsmethode.","tr":"Konumunuza ve hesaplama yöntemine göre namaz vakitleri.","es":"Horarios según tu ubicación y el método de cálculo.","id":"Waktu salat berdasarkan lokasi dan metode perhitungan Anda.","ur":"آپ کے مقام اور حساب کے طریقے کے مطابق اوقات نماز۔"},"Download MAWAQIT via HACS en herstart Home Assistant. Voeg daarna de integratie toe.":{"en":"Download MAWAQIT through HACS and restart Home Assistant. Then add the integration.","ar":"نزّل MAWAQIT عبر HACS وأعد تشغيل Home Assistant ثم أضف التكامل.","fr":"Téléchargez MAWAQIT via HACS et redémarrez Home Assistant. Ajoutez ensuite l’intégration.","de":"Lade MAWAQIT über HACS herunter und starte Home Assistant neu. Füge dann die Integration hinzu.","tr":"HACS üzerinden MAWAQIT’i indirin ve Home Assistant’ı yeniden başlatın. Ardından entegrasyonu ekleyin.","es":"Descarga MAWAQIT con HACS y reinicia Home Assistant. Después añade la integración.","id":"Unduh MAWAQIT melalui HACS dan mulai ulang Home Assistant. Lalu tambahkan integrasi.","ur":"HACS سے MAWAQIT ڈاؤن لوڈ کر کے Home Assistant دوبارہ شروع کریں۔ پھر انضمام شامل کریں۔"},"Zonder HACS":{"en":"Without HACS","ar":"بدون HACS","fr":"Sans HACS","de":"Ohne HACS","tr":"HACS olmadan","es":"Sin HACS","id":"Tanpa HACS","ur":"HACS کے بغیر"},"Integratie toevoegen":{"en":"Add integration","ar":"إضافة التكامل","fr":"Ajouter l’intégration","de":"Integration hinzufügen","tr":"Entegrasyon ekle","es":"Añadir integración","id":"Tambahkan integrasi","ur":"انضمام شامل کریں"},"Kies één bron. Na installatie kun je de lijst vernieuwen.":{"en":"Choose one source. Refresh the list after installation.","ar":"اختر مصدرًا واحدًا. يمكنك تحديث القائمة بعد التثبيت.","fr":"Choisissez une source. Actualisez la liste après l’installation.","de":"Wähle eine Quelle. Aktualisiere die Liste nach der Installation.","tr":"Bir kaynak seçin. Kurulumdan sonra listeyi yenileyebilirsiniz.","es":"Elige una fuente. Actualiza la lista después de instalar.","id":"Pilih satu sumber. Segarkan daftar setelah pemasangan.","ur":"ایک ذریعہ منتخب کریں۔ تنصیب کے بعد فہرست تازہ کریں۔"},"Nieuw antwoord":{"en":"New reply","ar":"رد جديد","fr":"Nouvelle réponse","de":"Neue Antwort","tr":"Yeni yanıt","es":"Nueva respuesta","id":"Balasan baru","ur":"نیا جواب"},"Ongelezen":{"en":"Unread","ar":"غير مقروء","fr":"Non lus","de":"Ungelesen","tr":"Okunmamış","es":"Sin leer","id":"Belum dibaca","ur":"غیر پڑھے ہوئے"},"Nieuw bericht":{"en":"New message","ar":"رسالة جديدة","fr":"Nouveau message","de":"Neue Nachricht","tr":"Yeni mesaj","es":"Mensaje nuevo","id":"Pesan baru","ur":"نیا پیغام"},"Berichten":{"en":"Messages","ar":"الرسائل","fr":"Messages","de":"Nachrichten","tr":"Mesajlar","es":"Mensajes","id":"Pesan","ur":"پیغامات"},"Gebruiksstatistieken delen":{"en":"Share usage statistics","ar":"مشاركة إحصاءات الاستخدام","fr":"Partager les statistiques d’utilisation","de":"Nutzungsstatistiken teilen","tr":"Kullanım istatistiklerini paylaş","es":"Compartir estadísticas de uso","id":"Bagikan statistik penggunaan","ur":"استعمال کے اعداد و شمار شیئر کریں"},"Vrijwillig. NoorHub meldt met een willekeurige installatiecode dagelijks gebruik en verwijdering, ook als die binnen 24 uur plaatsvindt. Geen account- of gebedsgegevens. Uitschakelen wist de meting.":{"en":"Optional. NoorHub reports daily use and removal with a random installation code, including removal within 24 hours. No account or prayer data. Turning this off deletes the record.","ar":"اختياري. يرسل نورهب رمز تثبيت عشوائيًا مع الاستخدام اليومي وإزالة التثبيت، بما في ذلك الإزالة خلال 24 ساعة. لا تُرسل بيانات الحساب أو الصلاة. يؤدي التعطيل إلى حذف السجل.","fr":"Facultatif. Un identifiant aléatoire signale l’usage quotidien et la suppression, y compris dans les 24 h. Aucune donnée de compte ou de prière. La désactivation efface les données.","de":"Freiwillig. Mit einer zufälligen Installationskennung meldet NoorHub die tägliche Nutzung und die Entfernung, auch innerhalb von 24 Stunden. Keine Konto- oder Gebetsdaten. Deaktivieren löscht die Messung.","tr":"İsteğe bağlıdır. Rastgele kurulum koduyla günlük kullanım ve 24 saat içinde olanlar dahil kaldırma bildirilir. Hesap veya namaz verileri gönderilmez. Kapatmak kaydı siler.","es":"Opcional. Un código aleatorio indica uso diario y desinstalación, incluso en las primeras 24 h. Sin datos de cuenta ni de oración. Al desactivarlo se borra el registro.","id":"Opsional. Kode instalasi acak melaporkan penggunaan harian dan penghapusan, termasuk dalam 24 jam. Tanpa data akun atau salat. Menonaktifkannya menghapus catatan.","ur":"اختیاری۔ ایک بے ترتیب کوڈ سے روزانہ استعمال اور تنصیب ہٹانے کی اطلاع ملتی ہے، بشمول پہلے 24 گھنٹے۔ اکاؤنٹ یا نماز کا ڈیٹا نہیں بھیجا جاتا۔ بند کرنے سے ریکارڈ مٹ جاتا ہے۔"},"Verbinding mislukt. NoorHub probeert het later opnieuw.":{"en":"Connection failed. NoorHub will try again later.","ar":"تعذر الاتصال. سيحاول نورهب مرة أخرى لاحقًا.","fr":"Échec de la connexion. NoorHub réessaiera plus tard.","de":"Verbindung fehlgeschlagen. NoorHub versucht es später erneut.","tr":"Bağlantı kurulamadı. NoorHub daha sonra tekrar deneyecek.","es":"Error de conexión. NoorHub volverá a intentarlo más tarde.","id":"Koneksi gagal. NoorHub akan mencoba lagi nanti.","ur":"رابطہ ناکام ہوا۔ نورہب بعد میں دوبارہ کوشش کرے گا۔"},"Sluiten":{"en":"Close","ar":"إغلاق","fr":"Fermer","de":"Schließen","tr":"Kapat","es":"Cerrar","id":"Tutup","ur":"بند کریں"},"Centraal meldpunt":{"en":"Support centre","ar":"مركز الدعم","fr":"Centre d’assistance","de":"Supportzentrum","tr":"Destek merkezi","es":"Centro de ayuda","id":"Pusat bantuan","ur":"مرکزِ معاونت"},"Help NoorHub verbeteren":{"en":"Help improve NoorHub","ar":"ساهم في تحسين نورهب","fr":"Aidez-nous à améliorer NoorHub","de":"Hilf mit, NoorHub zu verbessern","tr":"NoorHub’ı geliştirmemize yardımcı olun","es":"Ayuda a mejorar NoorHub","id":"Bantu tingkatkan NoorHub","ur":"نورہب کو بہتر بنانے میں مدد کریں"},"Met deze cijfers zien we of mensen NoorHub na de installatie blijven gebruiken.":{"en":"These figures help us see whether people keep using NoorHub after installing it.","ar":"تساعدنا هذه الإحصاءات على معرفة ما إذا كان الناس يواصلون استخدام نورهب بعد تثبيته.","fr":"Ces statistiques nous aident à savoir si les utilisateurs continuent à utiliser NoorHub après l’installation.","de":"Diese Zahlen zeigen uns, ob NoorHub nach der Installation weiter genutzt wird.","tr":"Bu veriler, kurulumdan sonra NoorHub’ın kullanılmaya devam edilip edilmediğini anlamamıza yardımcı olur.","es":"Estas cifras nos ayudan a saber si la gente sigue usando NoorHub después de instalarlo.","id":"Angka ini membantu kami melihat apakah orang tetap menggunakan NoorHub setelah memasangnya.","ur":"ان اعداد و شمار سے ہمیں معلوم ہوتا ہے کہ آیا لوگ تنصیب کے بعد بھی نورہب استعمال کرتے ہیں۔"},"Ja, delen":{"en":"Yes, share","ar":"نعم، أوافق على المشاركة","fr":"Oui, partager","de":"Ja, teilen","tr":"Evet, paylaş","es":"Sí, compartir","id":"Ya, bagikan","ur":"ہاں، شیئر کریں"},"Niet delen":{"en":"Don’t share","ar":"عدم المشاركة","fr":"Ne pas partager","de":"Nicht teilen","tr":"Paylaşma","es":"No compartir","id":"Jangan bagikan","ur":"شیئر نہ کریں"},"Je kunt je keuze altijd wijzigen via Instellingen → Algemeen.":{"en":"You can change your choice at any time in Settings → General.","ar":"يمكنك تغيير اختيارك في أي وقت من الإعدادات ← عام.","fr":"Vous pouvez modifier votre choix à tout moment dans Paramètres → Général.","de":"Du kannst deine Auswahl jederzeit unter Einstellungen → Allgemein ändern.","tr":"Seçiminizi istediğiniz zaman Ayarlar → Genel bölümünden değiştirebilirsiniz.","es":"Puedes cambiar tu elección en cualquier momento en Ajustes → General.","id":"Anda dapat mengubah pilihan kapan saja di Pengaturan → Umum.","ur":"آپ کسی بھی وقت ترتیبات ← عمومی میں اپنا انتخاب تبدیل کر سکتے ہیں۔"},"Gezinsleden":{"en":"Family members","ar":"أفراد الأسرة","fr":"Membres de la famille","de":"Familienmitglieder","tr":"Aile üyeleri","es":"Miembros de la familia","id":"Anggota keluarga","ur":"گھر کے افراد"},"Geef je profiel een naam en voeg eventueel gezinsleden toe. Deze profielen horen bij jouw Home Assistant-account.":{"en":"Name your profile and add family members if you like. These profiles belong to your Home Assistant account.","ar":"اختر اسمًا لملفك وأضف أفراد أسرتك إن أردت. ترتبط هذه الملفات بحسابك في Home Assistant.","fr":"Donnez un nom à votre profil et ajoutez des membres de votre famille si vous le souhaitez. Ces profils sont liés à votre compte Home Assistant.","de":"Benenne dein Profil und füge bei Bedarf Familienmitglieder hinzu. Diese Profile gehören zu deinem Home Assistant-Konto.","tr":"Profilinize bir ad verin ve isterseniz aile üyelerini ekleyin. Bu profiller Home Assistant hesabınıza bağlıdır.","es":"Ponle un nombre a tu perfil y añade familiares si quieres. Estos perfiles pertenecen a tu cuenta de Home Assistant.","id":"Beri nama profil Anda dan tambahkan anggota keluarga jika diinginkan. Profil ini terhubung ke akun Home Assistant Anda.","ur":"اپنے پروفائل کو نام دیں اور اگر چاہیں تو گھر کے افراد کو شامل کریں۔ یہ پروفائلز آپ کے Home Assistant اکاؤنٹ سے منسلک ہیں۔"},"Naam":{"en":"Name","ar":"الاسم","fr":"Nom","de":"Name","tr":"Ad","es":"Nombre","id":"Nama","ur":"نام"},"Opslaan":{"en":"Save","ar":"حفظ","fr":"Enregistrer","de":"Speichern","tr":"Kaydet","es":"Guardar","id":"Simpan","ur":"محفوظ کریں"},"Naam wijzigen":{"en":"Rename","ar":"تغيير الاسم","fr":"Renommer","de":"Umbenennen","tr":"Adı değiştir","es":"Cambiar nombre","id":"Ubah nama","ur":"نام تبدیل کریں"},"Mijn profiel":{"en":"My profile","ar":"ملفي الشخصي","fr":"Mon profil","de":"Mein Profil","tr":"Profilim","es":"Mi perfil","id":"Profil saya","ur":"میرا پروفائل"},"Deze naam is al in gebruik":{"en":"This name is already in use","ar":"هذا الاسم مستخدم بالفعل","fr":"Ce nom est déjà utilisé","de":"Dieser Name wird bereits verwendet","tr":"Bu ad zaten kullanılıyor","es":"Este nombre ya está en uso","id":"Nama ini sudah digunakan","ur":"یہ نام پہلے سے استعمال ہو رہا ہے"},"Ongeldige naam":{"en":"Invalid name","ar":"اسم غير صالح","fr":"Nom incorrect","de":"Ungültiger Name","tr":"Geçersiz ad","es":"Nombre no válido","id":"Nama tidak valid","ur":"غلط نام"},"Maximaal 16 profielen":{"en":"Up to 16 profiles","ar":"حتى 16 ملفًا شخصيًا","fr":"16 profils maximum","de":"Maximal 16 Profile","tr":"En fazla 16 profil","es":"16 perfiles como máximo","id":"Maksimal 16 profil","ur":"زیادہ سے زیادہ 16 پروفائلز"},"Drie livezenders met de huidige en volgende recitaties van Assabile":{"en":"Three live stations with current and upcoming recitations from Assabile","ar":"ثلاث إذاعات مباشرة مع التلاوات الحالية والقادمة من السبيل","fr":"Trois stations en direct avec les récitations en cours et à venir sur Assabile","de":"Drei Live-Sender mit aktuellen und kommenden Rezitationen von Assabile","tr":"Assabile’den mevcut ve sonraki tilavetleri gösteren üç canlı yayın","es":"Tres emisoras en directo con las recitaciones actuales y próximas de Assabile","id":"Tiga stasiun langsung dengan tilawah saat ini dan berikutnya dari Assabile","ur":"السبیل کے تین براہ راست چینل اور موجودہ و اگلی تلاوتیں"},"Nu live":{"en":"Live now","ar":"مباشر الآن","fr":"En direct","de":"Jetzt live","tr":"Şu anda canlı","es":"En directo","id":"Sedang siaran","ur":"براہ راست"},"Luister live":{"en":"Listen live","ar":"استمع مباشرة","fr":"Écouter en direct","de":"Live hören","tr":"Canlı dinle","es":"Escuchar en directo","id":"Dengarkan langsung","ur":"براہ راست سنیں"},"Je luistert":{"en":"Listening","ar":"تستمع الآن","fr":"À l’écoute","de":"Du hörst","tr":"Dinliyorsunuz","es":"Escuchando","id":"Sedang mendengarkan","ur":"آپ سن رہے ہیں"},"Hierna":{"en":"Up next","ar":"التالي","fr":"À suivre","de":"Als Nächstes","tr":"Sırada","es":"A continuación","id":"Berikutnya","ur":"اس کے بعد"},"Geen liveprogramma":{"en":"Schedule unavailable","ar":"جدول البث غير متاح","fr":"Programme indisponible","de":"Programm nicht verfügbar","tr":"Program kullanılamıyor","es":"Programación no disponible","id":"Jadwal tidak tersedia","ur":"شیڈول دستیاب نہیں"},"Bij hervatten luister je weer live.":{"en":"When you resume, you rejoin the live broadcast.","ar":"عند الاستئناف تعود إلى البث المباشر.","fr":"À la reprise, vous rejoignez le direct.","de":"Beim Fortsetzen hörst du wieder live.","tr":"Devam ettiğinizde canlı yayına dönersiniz.","es":"Al reanudar, volverás al directo.","id":"Saat melanjutkan, Anda kembali ke siaran langsung.","ur":"دوبارہ چلانے پر براہ راست نشریات سنیں گے۔"},"Speaker niet beschikbaar":{"en":"Speaker unavailable","ar":"مكبر الصوت غير متاح","fr":"Enceinte indisponible","de":"Lautsprecher nicht verfügbar","tr":"Hoparlör kullanılamıyor","es":"Altavoz no disponible","id":"Speaker tidak tersedia","ur":"اسپیکر دستیاب نہیں"},"Controleer de speaker.":{"en":"Check the speaker.","ar":"تحقق من مكبر الصوت.","fr":"Vérifiez l’enceinte.","de":"Prüfe den Lautsprecher.","tr":"Hoparlörü kontrol edin.","es":"Comprueba el altavoz.","id":"Periksa speaker.","ur":"اسپیکر چیک کریں۔"},"Deze speaker kan niet live instappen. Kies een andere uitgang.":{"en":"This speaker cannot seek to the live position. Choose another output.","ar":"لا يدعم هذا الجهاز الانتقال إلى موضع البث المباشر. اختر جهازًا آخر.","fr":"Cette enceinte ne peut pas rejoindre le direct. Choisissez une autre sortie.","de":"Dieser Lautsprecher kann nicht zur Live-Position springen. Wähle eine andere Ausgabe.","tr":"Bu hoparlör canlı konuma geçemiyor. Başka bir çıkış seçin.","es":"Este altavoz no puede saltar al directo. Elige otra salida.","id":"Speaker ini tidak dapat melompat ke posisi siaran langsung. Pilih keluaran lain.","ur":"یہ اسپیکر براہ راست مقام پر نہیں جا سکتا۔ دوسرا آلہ منتخب کریں۔"},"Interactieve demo":{"en":"Interactive demo","ar":"عرض تفاعلي","fr":"Démo interactive","de":"Interaktive Demo","tr":"Etkileşimli demo","es":"Demo interactiva","id":"Demo interaktif","ur":"انٹرایکٹو ڈیمو"},"Ontwikkeling":{"en":"Development","ar":"تطوير","fr":"Développement","de":"Entwicklung","tr":"Geliştirme","es":"Desarrollo","id":"Pengembangan","ur":"ترقی"},"Vroege updates":{"en":"Earlier updates","ar":"تحديثات مبكرة","fr":"Mises à jour anticipées","de":"Frühere Updates","tr":"Erken güncellemeler","es":"Actualizaciones anticipadas","id":"Pembaruan lebih awal","ur":"قبل از وقت اپ ڈیٹس"},"Stabiel":{"en":"Stable","ar":"مستقر","fr":"Stable","de":"Stabil","tr":"Kararlı","es":"Estable","id":"Stabil","ur":"مستحکم"},"Licentie activeren":{"en":"Activate license","ar":"تفعيل الترخيص","fr":"Activer la licence","de":"Lizenz aktivieren","tr":"Lisansı etkinleştir","es":"Activar licencia","id":"Aktifkan lisensi","ur":"لائسنس فعال کریں"},"Gedeelde voortgang overnemen":{"en":"Import shared progress","ar":"استيراد التقدم المشترك","fr":"Importer la progression partagée","de":"Geteilten Fortschritt übernehmen","tr":"Paylaşılan ilerlemeyi içe aktar","es":"Importar el progreso compartido","id":"Impor progres bersama","ur":"مشترکہ پیش رفت درآمد کریں"},"Menu inklappen":{"en":"Collapse menu","ar":"طي القائمة","fr":"Réduire le menu","de":"Menü einklappen","tr":"Menüyü daralt","es":"Contraer menú","id":"Ciutkan menu","ur":"مینو سمیٹیں"},"Menu uitklappen":{"en":"Expand menu","ar":"توسيع القائمة","fr":"Développer le menu","de":"Menü ausklappen","tr":"Menüyü genişlet","es":"Expandir menú","id":"Perluas menu","ur":"مینو پھیلائیں"},"Schermbeveiliging":{"en":"Screen saver","ar":"شاشة التوقف","fr":"Économiseur d’écran","de":"Bildschirmschoner","tr":"Ekran koruyucu","es":"Salvapantallas","id":"Screensaver","ur":"اسکرین سیور"},"Toon de aftelklok na een periode zonder bediening op dit scherm.":{"en":"Show the countdown when this screen is idle.","ar":"اعرض العد التنازلي عند عدم استخدام هذه الشاشة.","fr":"Afficher le compte à rebours après une période d’inactivité sur cet écran.","de":"Den Countdown anzeigen, wenn dieser Bildschirm nicht bedient wird.","tr":"Bu ekran bir süre kullanılmadığında geri sayımı göster.","es":"Mostrar la cuenta atrás tras un periodo de inactividad en esta pantalla.","id":"Tampilkan hitung mundur saat layar ini tidak digunakan.","ur":"کچھ دیر تک یہ اسکرین استعمال نہ ہونے پر الٹی گنتی دکھائیں۔"},"Wachttijd in minuten":{"en":"Idle time in minutes","ar":"مدة الانتظار بالدقائق","fr":"Délai en minutes","de":"Wartezeit in Minuten","tr":"Bekleme süresi (dakika)","es":"Tiempo de espera en minutos","id":"Waktu tunggu dalam menit","ur":"انتظار کا وقت منٹوں میں"},"De laatste 60 seconden vóór elk gebed verschijnt de klok altijd. Tik om terug te gaan.":{"en":"The clock always appears 60 seconds before each prayer. Tap to return.","ar":"تظهر الساعة دائمًا قبل كل صلاة بـ 60 ثانية. اضغط للعودة.","fr":"L’horloge s’affiche toujours 60 secondes avant chaque prière. Touchez l’écran pour revenir.","de":"Die Uhr erscheint immer 60 Sekunden vor jedem Gebet. Zum Zurückkehren tippen.","tr":"Saat her namazdan 60 saniye önce her zaman görünür. Geri dönmek için dokunun.","es":"El reloj siempre aparece 60 segundos antes de cada oración. Toca para volver.","id":"Jam selalu muncul 60 detik sebelum setiap salat. Ketuk untuk kembali.","ur":"ہر نماز سے 60 سیکنڈ پہلے گھڑی ہمیشہ ظاہر ہوتی ہے۔ واپس جانے کے لیے اسکرین کو چھوئیں۔"},"Aftelklok bekijken":{"en":"Preview countdown","ar":"معاينة العد التنازلي","fr":"Aperçu du compte à rebours","de":"Countdown anzeigen","tr":"Geri sayımı önizle","es":"Ver cuenta atrás","id":"Pratinjau hitung mundur","ur":"الٹی گنتی کا پیش منظر"},"Home Assistant-zijbalk":{"en":"Home Assistant sidebar","ar":"الشريط الجانبي لـ Home Assistant","fr":"Barre latérale Home Assistant","de":"Home Assistant-Seitenleiste","tr":"Home Assistant kenar çubuğu","es":"Barra lateral de Home Assistant","id":"Bilah samping Home Assistant","ur":"Home Assistant کا سائیڈ بار"},"Home Assistant-zijbalk verbergen":{"en":"Hide Home Assistant sidebar","ar":"إخفاء الشريط الجانبي لـ Home Assistant","fr":"Masquer la barre latérale Home Assistant","de":"Home Assistant-Seitenleiste ausblenden","tr":"Home Assistant kenar çubuğunu gizle","es":"Ocultar la barra lateral de Home Assistant","id":"Sembunyikan bilah samping Home Assistant","ur":"Home Assistant کا سائیڈ بار چھپائیں"},"Home Assistant-zijbalk tonen":{"en":"Show Home Assistant sidebar","ar":"إظهار الشريط الجانبي لـ Home Assistant","fr":"Afficher la barre latérale Home Assistant","de":"Home Assistant-Seitenleiste einblenden","tr":"Home Assistant kenar çubuğunu göster","es":"Mostrar la barra lateral de Home Assistant","id":"Tampilkan bilah samping Home Assistant","ur":"Home Assistant کا سائیڈ بار دکھائیں"},"Bekijk live":{"en":"Watch live","ar":"شاهد البث المباشر","fr":"Regarder en direct","de":"Live ansehen","tr":"Canlı izle","es":"Ver en directo","id":"Tonton langsung","ur":"براہ راست دیکھیں"},"Fotocredits":{"en":"Photo credits","ar":"حقوق الصور","fr":"Crédits photos","de":"Bildnachweise","tr":"Fotoğraf kaynakları","es":"Créditos de las fotos","id":"Kredit foto","ur":"تصویری کریڈٹ"},"Uitgesneden voor NoorHub":{"en":"Cropped for NoorHub","ar":"قُصّت لصالح NoorHub","fr":"Recadrée pour NoorHub","de":"Für NoorHub zugeschnitten","tr":"NoorHub için kırpıldı","es":"Recortada para NoorHub","id":"Dipotong untuk NoorHub","ur":"NoorHub کے لیے تراشی گئی"},"Uitzending starten":{"en":"Start playback","ar":"بدء البث","fr":"Démarrer la diffusion","de":"Übertragung starten","tr":"Yayını başlat","es":"Iniciar la transmisión","id":"Mulai siaran","ur":"نشریات شروع کریں"},"In de kaart":{"en":"In the card","ar":"داخل البطاقة","fr":"Dans la carte","de":"In der Karte","tr":"Kart içinde","es":"En la tarjeta","id":"Di dalam kartu","ur":"کارڈ میں"},"Uitzending laden…":{"en":"Loading broadcast…","ar":"جارٍ تحميل البث…","fr":"Chargement de la diffusion…","de":"Übertragung wird geladen…","tr":"Yayın yükleniyor…","es":"Cargando la transmisión…","id":"Memuat siaran…","ur":"نشریات لوڈ ہو رہی ہیں…"},"De uitzending is tijdelijk niet beschikbaar.":{"en":"The broadcast is temporarily unavailable.","ar":"البث غير متاح مؤقتًا.","fr":"La diffusion est temporairement indisponible.","de":"Die Übertragung ist vorübergehend nicht verfügbar.","tr":"Yayın geçici olarak kullanılamıyor.","es":"La transmisión no está disponible temporalmente.","id":"Siaran sementara tidak tersedia.","ur":"نشریات عارضی طور پر دستیاب نہیں ہیں۔"},"Live kijken kan in NoorHub op Home Assistant.":{"en":"Watch live in NoorHub on Home Assistant.","ar":"شاهد البث المباشر في NoorHub على Home Assistant.","fr":"Regardez le direct dans NoorHub sur Home Assistant.","de":"In NoorHub auf Home Assistant kannst du live zusehen.","tr":"Home Assistant üzerinde NoorHub ile canlı izleyebilirsiniz.","es":"Mira la transmisión en directo en NoorHub en Home Assistant.","id":"Tonton siaran langsung di NoorHub pada Home Assistant.","ur":"Home Assistant پر NoorHub میں براہ راست دیکھیں۔"},"Profielicoon kiezen":{"en":"Choose avatar","ar":"اختر صورة الملف","fr":"Choisir un avatar","de":"Profilbild wählen","tr":"Avatar seç","es":"Elegir avatar","id":"Pilih avatar","ur":"اوتار منتخب کریں"},"Profiel activeren":{"en":"Activate profile","ar":"تفعيل الملف","fr":"Activer le profil","de":"Profil aktivieren","tr":"Profili etkinleştir","es":"Activar perfil","id":"Aktifkan profil","ur":"پروفائل فعال کریں"},"Profiel wisselen":{"en":"Switch profile","ar":"تبديل الملف","fr":"Changer de profil","de":"Profil wechseln","tr":"Profil değiştir","es":"Cambiar perfil","id":"Ganti profil","ur":"پروفائل بدلیں"},"Overzicht aanpassen":{"en":"Customize overview","ar":"تخصيص النظرة العامة","fr":"Personnaliser l’aperçu","de":"Übersicht anpassen","tr":"Genel bakışı özelleştir","es":"Personalizar resumen","id":"Atur ringkasan","ur":"جائزہ اپنی مرضی کے مطابق بنائیں"},"Je kiest een profiel op dit apparaat. Alle wekkers en weekplanningen blijven actief.":{"en":"Choose a profile on this device. All alarms and weekly schedules stay active.","ar":"اختر ملفًا على هذا الجهاز. تبقى جميع المنبهات والجداول الأسبوعية نشطة.","fr":"Choisissez un profil sur cet appareil. Toutes les alarmes et programmations hebdomadaires restent actives.","de":"Wähle ein Profil auf diesem Gerät. Alle Wecker und Wochenpläne bleiben aktiv.","tr":"Bu cihazda bir profil seçin. Tüm alarmlar ve haftalık planlar etkin kalır.","es":"Elige un perfil en este dispositivo. Todas las alarmas y los horarios semanales siguen activos.","id":"Pilih profil di perangkat ini. Semua alarm dan jadwal mingguan tetap aktif.","ur":"اس آلے پر پروفائل منتخب کریں۔ تمام الارم اور ہفتہ وار شیڈول فعال رہیں گے۔"},"Herinnering in kalender":{"en":"Calendar reminder","ar":"تذكير في التقويم","fr":"Rappel dans le calendrier","de":"Kalendererinnerung","tr":"Takvim hatırlatması","es":"Aviso en el calendario","id":"Pengingat kalender","ur":"کیلنڈر میں یاد دہانی"},"Sleep de kaarten aan de stippen of gebruik de pijlen. Automatiseringen blijven ongewijzigd.":{"en":"Drag cards by the dots or use the arrows. Automations stay the same.","ar":"اسحب البطاقات من النقاط أو استخدم الأسهم. لن تتغير الأتمتة.","fr":"Faites glisser les cartes par les points ou utilisez les flèches. Les automatisations restent inchangées.","de":"Ziehe die Karten an den Punkten oder nutze die Pfeile. Automatisierungen bleiben unverändert.","tr":"Kartları noktalardan sürükleyin veya okları kullanın. Otomasyonlar değişmez.","es":"Arrastra las tarjetas desde los puntos o usa las flechas. Las automatizaciones no cambian.","id":"Seret kartu pada titik-titik atau gunakan panah. Otomatisasi tidak berubah.","ur":"کارڈز کو نقطوں سے گھسیٹیں یا تیر استعمال کریں۔ خودکار ترتیبات نہیں بدلیں گی۔"},"Bovenaan je overzicht":{"en":"At the top of your overview","ar":"أعلى صفحة النظرة العامة","fr":"En haut de votre aperçu","de":"Oben in deiner Übersicht","tr":"Genel bakışın üst kısmında","es":"En la parte superior de tu resumen","id":"Di bagian atas ringkasan Anda","ur":"جائزے کے اوپر"},"Volgend gebed, klok en datum":{"en":"Next prayer, clock and date","ar":"الصلاة القادمة والساعة والتاريخ","fr":"Prochaine prière, horloge et date","de":"Nächstes Gebet, Uhrzeit und Datum","tr":"Sonraki namaz, saat ve tarih","es":"Próxima oración, reloj y fecha","id":"Salat berikutnya, jam dan tanggal","ur":"اگلی نماز، گھڑی اور تاریخ"},"Klok en datum":{"en":"Clock and date","ar":"الساعة والتاريخ","fr":"Horloge et date","de":"Uhrzeit und Datum","tr":"Saat ve tarih","es":"Reloj y fecha","id":"Jam dan tanggal","ur":"گھڑی اور تاریخ"},"Op je overzicht":{"en":"On your overview","ar":"في نظرتك العامة","fr":"Sur votre aperçu","de":"In deiner Übersicht","tr":"Genel bakışında","es":"En tu resumen","id":"Di ringkasan Anda","ur":"آپ کے جائزے میں"},"Andere modules":{"en":"Other modules","ar":"وحدات أخرى","fr":"Autres modules","de":"Weitere Module","tr":"Diğer modüller","es":"Otros módulos","id":"Modul lain","ur":"دیگر ماڈیولز"},"Profiel beheren":{"en":"Manage profile","ar":"إدارة الملف","fr":"Gérer le profil","de":"Profil verwalten","tr":"Profili yönet","es":"Gestionar perfil","id":"Kelola profil","ur":"پروفائل کا انتظام"},"Beheerder":{"en":"Administrator","ar":"المشرف","fr":"Administrateur","de":"Administrator","tr":"Yönetici","es":"Administrador","id":"Administrator","ur":"منتظم"},"Beheercode instellen":{"en":"Set admin PIN","ar":"تعيين رمز المشرف","fr":"Créer le code admin","de":"Admin-PIN festlegen","tr":"Yönetici PIN’i belirle","es":"Crear PIN de administración","id":"Buat PIN admin","ur":"منتظم کا پن بنائیں"},"Beheer ontgrendelen":{"en":"Unlock admin controls","ar":"فتح أدوات المشرف","fr":"Déverrouiller la gestion","de":"Verwaltung entsperren","tr":"Yönetimi aç","es":"Desbloquear administración","id":"Buka akses admin","ur":"انتظام کھولیں"},"Beheer vergrendelen":{"en":"Lock admin controls","ar":"قفل أدوات المشرف","fr":"Verrouiller la gestion","de":"Verwaltung sperren","tr":"Yönetimi kilitle","es":"Bloquear administración","id":"Kunci akses admin","ur":"انتظام مقفل کریں"},"Beheercode":{"en":"Admin PIN","ar":"رمز المشرف","fr":"Code admin","de":"Admin-PIN","tr":"Yönetici PIN’i","es":"PIN de administración","id":"PIN admin","ur":"منتظم کا پن"},"Herhaal beheercode":{"en":"Repeat admin PIN","ar":"كرر رمز المشرف","fr":"Répéter le code","de":"Admin-PIN wiederholen","tr":"PIN’i tekrarla","es":"Repetir PIN","id":"Ulangi PIN admin","ur":"پن دوبارہ لکھیں"},"De codes verschillen":{"en":"The PINs do not match","ar":"الرمزان مختلفان","fr":"Les codes diffèrent","de":"PINs stimmen nicht überein","tr":"PIN’ler eşleşmiyor","es":"Los PIN no coinciden","id":"PIN berbeda","ur":"پن مختلف ہیں"},"Gebruik 4 tot 12 cijfers":{"en":"Use 4 to 12 digits","ar":"استخدم من 4 إلى 12 رقمًا","fr":"Utilisez 4 à 12 chiffres","de":"4 bis 12 Ziffern eingeben","tr":"4 ila 12 rakam girin","es":"Usa de 4 a 12 dígitos","id":"Gunakan 4 hingga 12 digit","ur":"4 سے 12 ہندسے استعمال کریں"},"Beheer vergrendelt na 10 minuten of bij een profielwissel.":{"en":"Admin controls lock after 10 minutes or when you switch profiles.","ar":"تُقفل الإدارة بعد 10 دقائق أو عند تبديل الملف.","fr":"La gestion se verrouille après 10 minutes ou au changement de profil.","de":"Die Verwaltung wird nach 10 Minuten oder beim Profilwechsel gesperrt.","tr":"Yönetim 10 dakika sonra veya profil değişiminde kilitlenir.","es":"La administración se bloquea tras 10 minutos o al cambiar de perfil.","id":"Akses admin terkunci setelah 10 menit atau saat profil berganti.","ur":"انتظام 10 منٹ بعد یا پروفائل بدلنے پر مقفل ہو جاتا ہے۔"},"Automatiseringen inrichten":{"en":"Set up automations","ar":"إعداد الأتمتة","fr":"Configurer les automatisations","de":"Automationen einrichten","tr":"Otomasyonları ayarla","es":"Configurar automatizaciones","id":"Atur otomasi","ur":"خودکاری ترتیب دیں"},"Koranwekker":{"en":"Quran alarm","ar":"منبّه القرآن","fr":"Réveil coranique","de":"Koranwecker","tr":"Kur’an alarmı","es":"Despertador coránico","id":"Alarm Al-Qur’an","ur":"قرآنی الارم"},"Word wakker met een reeks verzen en optionele volumeopbouw":{"en":"Wake up to a range of verses with an optional volume fade-in","ar":"استيقظ على تلاوة مجموعة آيات مع خيار رفع الصوت تدريجيًا","fr":"Réveillez-vous avec une suite de versets et une montée progressive du volume en option","de":"Mit mehreren Versen und auf Wunsch langsam steigender Lautstärke aufwachen","tr":"Bir dizi ayetle uyanın. İsterseniz ses kademeli olarak artsın.","es":"Despiértate con una serie de aleyas y un aumento opcional del volumen","id":"Bangun dengan rangkaian ayat dan pilihan volume yang meningkat perlahan","ur":"آیات کی تلاوت سے بیدار ہوں اور چاہیں تو آواز بتدریج بڑھائیں"},"Smeekbeden met bron en eigen favorieten":{"en":"Supplications with sources and personal favorites","ar":"أدعية مع مصادرها ومفضلاتك الشخصية","fr":"Invocations avec sources et favoris personnels","de":"Bittgebete mit Quellen und persönlichen Favoriten","tr":"Kaynakları ve kişisel favorileriyle dualar","es":"Súplicas con fuentes y favoritos personales","id":"Doa dengan sumber dan favorit pribadi","ur":"دعائیں مع حوالہ جات اور ذاتی پسندیدہ دعائیں"},"Persoonlijke wekspeaker":{"en":"Personal alarm speaker","ar":"مكبّر صوت المنبّه الشخصي","fr":"Enceinte personnelle du réveil","de":"Persönlicher Wecklautsprecher","tr":"Kişisel alarm hoparlörü","es":"Altavoz personal del despertador","id":"Speaker alarm pribadi","ur":"ذاتی الارم اسپیکر"},"Niet toegewezen":{"en":"Unassigned","ar":"غير معيّن","fr":"Non attribué","de":"Nicht zugewiesen","tr":"Atanmadı","es":"Sin asignar","id":"Belum ditetapkan","ur":"مقرر نہیں"},"De toegewezen speaker is niet beschikbaar.":{"en":"The assigned speaker is unavailable.","ar":"مكبّر الصوت المعيّن غير متاح.","fr":"L’enceinte attribuée est indisponible.","de":"Der zugewiesene Lautsprecher ist nicht verfügbar.","tr":"Atanan hoparlör kullanılamıyor.","es":"El altavoz asignado no está disponible.","id":"Speaker yang ditetapkan tidak tersedia.","ur":"مقرر کردہ اسپیکر دستیاب نہیں ہے۔"},"Laat een beheerder eerst een persoonlijke speaker toewijzen":{"en":"Ask an administrator to assign your speaker first","ar":"اطلب من المشرف تعيين مكبّر صوت شخصي أولاً","fr":"Demandez à un administrateur de vous attribuer une enceinte","de":"Bitte die Verwaltung um einen persönlichen Lautsprecher","tr":"Önce yöneticiden bir hoparlör atamasını isteyin","es":"Pide a un administrador que te asigne un altavoz","id":"Minta admin menetapkan speaker pribadi dahulu","ur":"پہلے منتظم سے ذاتی اسپیکر مقرر کروائیں"},"Speelduur (seconden)":{"en":"Playback time (seconds)","ar":"مدة التشغيل (ثوانٍ)","fr":"Durée de lecture (secondes)","de":"Spieldauer (Sekunden)","tr":"Çalma süresi (saniye)","es":"Duración (segundos)","id":"Durasi putar (detik)","ur":"دورانیہ (سیکنڈ)"},"Beginvolume (%)":{"en":"Starting volume (%)","ar":"الصوت الأولي (%)","fr":"Volume initial (%)","de":"Anfangslautstärke (%)","tr":"Başlangıç ses düzeyi (%)","es":"Volumen inicial (%)","id":"Volume awal (%)","ur":"ابتدائی آواز (%)"},"Eindvolume (%)":{"en":"Final volume (%)","ar":"الصوت النهائي (%)","fr":"Volume final (%)","de":"Endlautstärke (%)","tr":"Son ses düzeyi (%)","es":"Volumen final (%)","id":"Volume akhir (%)","ur":"آخری آواز (%)"},"Opbouwtijd (seconden)":{"en":"Rise time (seconds)","ar":"مدة الارتفاع (ثوانٍ)","fr":"Durée de montée (secondes)","de":"Anstiegszeit (Sekunden)","tr":"Artış süresi (saniye)","es":"Tiempo de subida (segundos)","id":"Waktu kenaikan (detik)","ur":"آواز بڑھنے کا وقت (سیکنڈ)"},"Volume geleidelijk verhogen":{"en":"Gradually raise volume","ar":"رفع الصوت تدريجيًا","fr":"Augmenter progressivement le volume","de":"Lautstärke langsam erhöhen","tr":"Sesi kademeli artır","es":"Subir el volumen gradualmente","id":"Naikkan volume perlahan","ur":"آواز بتدریج بڑھائیں"},"Het vers wordt herhaald tot de speelduur voorbij is.":{"en":"The verse repeats until playback time ends.","ar":"تتكرر الآية حتى انتهاء المدة.","fr":"Le verset se répète pendant la durée choisie.","de":"Der Vers wird für die gewählte Dauer wiederholt.","tr":"Ayet süre dolana kadar tekrarlanır.","es":"La aleya se repite hasta terminar el tiempo elegido.","id":"Ayat diulang sampai durasi habis.","ur":"مقررہ وقت تک آیت دہرائی جاتی ہے۔"},"Kies een hoger eindvolume en een opbouwtijd binnen de speelduur":{"en":"Choose a higher final volume and a rise time within playback time","ar":"اختر صوتًا نهائيًا أعلى ووقت ارتفاع ضمن مدة التشغيل","fr":"Choisissez un volume final plus élevé et une montée dans la durée de lecture","de":"Wähle eine höhere Endlautstärke und eine Anstiegszeit innerhalb der Spieldauer","tr":"Daha yüksek bir son ses düzeyi ve çalma süresini aşmayan bir artış süresi seçin","es":"Elige un volumen final mayor y un tiempo de subida dentro de la duración","id":"Pilih volume akhir lebih tinggi dan waktu kenaikan dalam durasi putar","ur":"آخری آواز زیادہ اور بڑھنے کا وقت دورانیے کے اندر رکھیں"},"TV-schermtijd":{"en":"TV screen time","ar":"وقت التلفاز","fr":"Temps d’écran TV","de":"Fernsehzeit","tr":"TV ekran süresi","es":"Tiempo de televisión","id":"Waktu layar TV","ur":"ٹی وی کا وقت"},"Een persoonlijke tv-code en een dagelijks kijktegoed per gezinslid":{"en":"A personal TV PIN and daily viewing allowance for each family member","ar":"رمز خاص ورصيد يومي لكل فرد من الأسرة","fr":"Un code TV et une durée quotidienne par membre de la famille","de":"Eigener TV-Code und tägliche Fernsehzeit pro Familienmitglied","tr":"Her aile üyesine özel TV kodu ve günlük süre","es":"Un código y un límite diario por familiar","id":"PIN TV pribadi dan batas harian per anggota keluarga","ur":"ہر فرد کے لیے الگ ٹی وی کوڈ اور روزانہ وقت"},"Schermtijd instellen":{"en":"Set screen time","ar":"ضبط وقت الشاشة","fr":"Régler le temps d’écran","de":"Bildschirmzeit einstellen","tr":"Ekran süresini ayarla","es":"Configurar tiempo de pantalla","id":"Atur waktu layar","ur":"اسکرین کا وقت مقرر کریں"},"Schermtijd bewaken":{"en":"Enforce screen time","ar":"تفعيل حد المشاهدة","fr":"Limiter le temps d’écran","de":"Bildschirmzeit begrenzen","tr":"Ekran süresini sınırla","es":"Limitar tiempo de pantalla","id":"Batasi waktu layar","ur":"وقت کی حد لاگو کریں"},"Minuten per dag":{"en":"Minutes per day","ar":"دقائق يوميًا","fr":"Minutes par jour","de":"Minuten pro Tag","tr":"Günlük dakika","es":"Minutos al día","id":"Menit per hari","ur":"روزانہ منٹ"},"Persoonlijke tv-code":{"en":"Personal TV PIN","ar":"رمز التلفاز الشخصي","fr":"Code TV personnel","de":"Persönlicher TV-Code","tr":"Kişisel TV kodu","es":"Código personal de TV","id":"PIN TV pribadi","ur":"ذاتی ٹی وی کوڈ"},"Tv vrijgeven":{"en":"Unlock TV","ar":"فتح التلفاز","fr":"Déverrouiller la TV","de":"TV freigeben","tr":"TV kilidini aç","es":"Desbloquear TV","id":"Buka kunci TV","ur":"ٹی وی کھولیں"},"Kijken beëindigen":{"en":"End session","ar":"إنهاء المشاهدة","fr":"Terminer la séance","de":"Fernsehen beenden","tr":"İzlemeyi bitir","es":"Finalizar sesión","id":"Akhiri sesi","ur":"دیکھنا ختم کریں"},"Vandaag over":{"en":"Left today","ar":"المتبقي اليوم","fr":"Reste aujourd’hui","de":"Heute übrig","tr":"Bugün kalan","es":"Queda hoy","id":"Sisa hari ini","ur":"آج باقی"},"Leeg laten om te behouden":{"en":"Leave blank to keep","ar":"اتركه فارغًا للإبقاء عليه","fr":"Laisser vide pour conserver","de":"Zum Behalten leer lassen","tr":"Korumak için boş bırakın","es":"Dejar en blanco para mantener","id":"Kosongkan agar tetap sama","ur":"برقرار رکھنے کے لیے خالی چھوڑیں"},"Televisie vergrendeld":{"en":"TV locked","ar":"التلفاز مقفل","fr":"TV verrouillée","de":"TV gesperrt","tr":"TV kilitli","es":"TV bloqueada","id":"TV terkunci","ur":"ٹی وی بند ہے"},"Televisie niet bereikbaar":{"en":"TV unavailable","ar":"التلفاز غير متاح","fr":"TV indisponible","de":"TV nicht erreichbar","tr":"TV kullanılamıyor","es":"TV no disponible","id":"TV tidak tersedia","ur":"ٹی وی دستیاب نہیں"},"Kijktijd loopt":{"en":"Viewing time in use","ar":"وقت المشاهدة جارٍ","fr":"Séance en cours","de":"Fernsehzeit läuft","tr":"İzleme süresi işliyor","es":"Tiempo en curso","id":"Waktu berjalan","ur":"وقت جاری ہے"},"Zet de tv binnen twee minuten aan":{"en":"Turn on the TV within two minutes","ar":"شغّل التلفاز خلال دقيقتين","fr":"Allumez la TV dans les deux minutes","de":"TV innerhalb von zwei Minuten einschalten","tr":"TV’yi iki dakika içinde açın","es":"Enciende la TV en dos minutos","id":"Nyalakan TV dalam dua menit","ur":"دو منٹ میں ٹی وی چلائیں"},"Gebruik in de demo alleen verzonnen codes.":{"en":"Only use fictional codes in the demo.","ar":"استخدم رموزًا وهمية فقط في العرض.","fr":"Utilisez uniquement des codes fictifs dans la démo.","de":"In der Demo nur erfundene Codes verwenden.","tr":"Demoda yalnızca deneme kodları kullanın.","es":"Usa códigos ficticios en la demo.","id":"Gunakan kode fiktif dalam demo.","ur":"ڈیمو میں صرف فرضی کوڈ استعمال کریں۔"},"Bij inschakelen of opslaan stopt een lopende kijksessie. Gebruik voor elk gezinslid een andere tv-code van 4 tot 8 cijfers.":{"en":"Enabling or saving ends the current session. Assign each family member a unique 4–8 digit PIN.","ar":"ينتهي العرض عند التفعيل أو الحفظ. خصص لكل فرد رمزًا مختلفًا من 4 إلى 8 أرقام.","fr":"L’activation ou l’enregistrement arrête la séance. Utilisez un code unique de 4 à 8 chiffres par personne.","de":"Aktivieren oder Speichern beendet die Sitzung. Jede Person braucht einen eigenen Code mit 4 bis 8 Ziffern.","tr":"Etkinleştirme veya kaydetme oturumu bitirir. Her kişiye farklı 4–8 haneli kod verin.","es":"Al activar o guardar termina la sesión. Usa códigos distintos de 4 a 8 cifras.","id":"Mengaktifkan atau menyimpan mengakhiri sesi. Gunakan PIN unik 4–8 digit untuk tiap orang.","ur":"فعال یا محفوظ کرنے پر سیشن ختم ہوتا ہے۔ ہر فرد کو 4 سے 8 ہندسوں کا الگ کوڈ دیں۔"},"Keuze opslaan en doorgaan":{"en":"Save choice and continue","ar":"حفظ الاختيار والمتابعة","fr":"Enregistrer et continuer","de":"Auswahl speichern und weiter","tr":"Seçimi kaydet ve devam et","es":"Guardar y continuar","id":"Simpan pilihan dan lanjutkan","ur":"انتخاب محفوظ کریں اور آگے بڑھیں"},"Delen staat bij de eerste installatie aangevinkt. Kies ‘Niet delen’ om dit uit te zetten.":{"en":"Sharing is selected during first setup. Select “Do not share” to turn it off.","ar":"المشاركة محددة عند الإعداد الأول. اختر عدم المشاركة لإيقافها.","fr":"Le partage est présélectionné à la première installation. Choisissez de ne pas partager pour le désactiver.","de":"Beim ersten Einrichten ist Teilen vorausgewählt. Zum Ausschalten „Nicht teilen“ wählen.","tr":"İlk kurulumda paylaşım seçilidir. Kapatmak için paylaşmamayı seçin.","es":"Al instalar por primera vez, compartir está seleccionado. Elige no compartir para desactivarlo.","id":"Berbagi dipilih saat pemasangan pertama. Pilih untuk tidak berbagi jika ingin mematikannya.","ur":"پہلی تنصیب میں شیئر کرنا منتخب ہے۔ اسے بند کرنے کے لیے شیئر نہ کرنے کا انتخاب کریں۔"},"Roze hijab":{"en":"Pink hijab","ar":"حجاب وردي","fr":"Hijab rose","de":"Rosa Hijab","tr":"Pembe başörtüsü","es":"Hiyab rosa","id":"Hijab merah muda","ur":"گلابی حجاب"},"Blauwe kufi":{"en":"Blue kufi","ar":"طاقية زرقاء","fr":"Koufi bleu","de":"Blaue Kufi","tr":"Mavi takke","es":"Kufi azul","id":"Kopiah biru","ur":"نیلی ٹوپی"},"Ramadanlantaarn":{"en":"Ramadan lantern","ar":"فانوس رمضان","fr":"Lanterne du Ramadan","de":"Ramadanlaterne","tr":"Ramazan feneri","es":"Farol de Ramadán","id":"Lentera Ramadan","ur":"رمضان کی لالٹین"},"Kaäba":{"en":"Kaaba","ar":"الكعبة","fr":"Kaaba","de":"Kaaba","tr":"Kâbe","es":"Kaaba","id":"Ka'bah","ur":"کعبہ"},"Turquoise hijab":{"en":"Turquoise hijab","ar":"حجاب فيروزي","fr":"Hijab turquoise","de":"Türkiser Hijab","tr":"Turkuaz başörtüsü","es":"Hiyab turquesa","id":"Hijab toska","ur":"فیروزی حجاب"},"Groene kufi":{"en":"Green kufi","ar":"طاقية خضراء","fr":"Koufi vert","de":"Grüne Kufi","tr":"Yeşil takke","es":"Kufi verde","id":"Kopiah hijau","ur":"سبز ٹوپی"},"Maansikkel":{"en":"Crescent moon","ar":"هلال","fr":"Croissant de lune","de":"Mondsichel","tr":"Hilal","es":"Luna creciente","id":"Bulan sabit","ur":"ہلال"},"Gebedskleed":{"en":"Prayer rug","ar":"سجادة صلاة","fr":"Tapis de prière","de":"Gebetsteppich","tr":"Seccade","es":"Alfombra de oración","id":"Sajadah","ur":"جائے نماز"},"Paarse hijab":{"en":"Purple hijab","ar":"حجاب بنفسجي","fr":"Hijab violet","de":"Violetter Hijab","tr":"Mor başörtüsü","es":"Hiyab morado","id":"Hijab ungu","ur":"جامنی حجاب"},"Rode kufi":{"en":"Red kufi","ar":"طاقية حمراء","fr":"Koufi rouge","de":"Rote Kufi","tr":"Kırmızı takke","es":"Kufi rojo","id":"Kopiah merah","ur":"سرخ ٹوپی"},"Koranstandaard":{"en":"Quran stand","ar":"حامل المصحف","fr":"Porte-Coran","de":"Koranständer","tr":"Rahle","es":"Atril del Corán","id":"Rehal Al-Qur'an","ur":"قرآن کی رحل"},"Dadelpalm":{"en":"Date palm","ar":"نخلة","fr":"Palmier dattier","de":"Dattelpalme","tr":"Hurma ağacı","es":"Palmera datilera","id":"Pohon kurma","ur":"کھجور کا درخت"},"Gouden hijab":{"en":"Golden hijab","ar":"حجاب ذهبي","fr":"Hijab doré","de":"Goldener Hijab","tr":"Altın renkli başörtüsü","es":"Hiyab dorado","id":"Hijab emas","ur":"سنہری حجاب"},"Paarse kufi":{"en":"Purple kufi","ar":"طاقية بنفسجية","fr":"Koufi violet","de":"Violette Kufi","tr":"Mor takke","es":"Kufi morado","id":"Kopiah ungu","ur":"جامنی ٹوپی"},"Gebedskralen":{"en":"Prayer beads","ar":"مسبحة","fr":"Chapelet","de":"Gebetskette","tr":"Tesbih","es":"Rosario","id":"Tasbih","ur":"تسبیح"},"Gouden koepel":{"en":"Golden dome","ar":"قبة ذهبية","fr":"Dôme doré","de":"Goldene Kuppel","tr":"Altın kubbe","es":"Cúpula dorada","id":"Kubah emas","ur":"سنہری گنبد"},"Achtpuntige ster":{"en":"Eight-pointed star","ar":"نجمة ثمانية","fr":"Étoile à huit branches","de":"Achtzackiger Stern","tr":"Sekiz köşeli yıldız","es":"Estrella de ocho puntas","id":"Bintang segi delapan","ur":"آٹھ کونوں والا ستارہ"},"Gebedsnis":{"en":"Prayer niche","ar":"محراب","fr":"Mihrab","de":"Gebetsnische","tr":"Mihrap","es":"Mihrab","id":"Mihrab","ur":"محراب"},"Roos van de tuin":{"en":"Garden rose","ar":"وردة الحديقة","fr":"Rose du jardin","de":"Gartenrose","tr":"Bahçe gülü","es":"Rosa del jardín","id":"Mawar taman","ur":"باغ کا گلاب"},"Bloemenhijab":{"en":"Floral hijab","ar":"حجاب مزهر","fr":"Hijab fleuri","de":"Geblümter Hijab","tr":"Çiçekli başörtüsü","es":"Hiyab floral","id":"Hijab bunga","ur":"پھولوں والا حجاب"},"Witte tulband":{"en":"White turban","ar":"عمامة بيضاء","fr":"Turban blanc","de":"Weißer Turban","tr":"Beyaz sarık","es":"Turbante blanco","id":"Serban putih","ur":"سفید عمامہ"},"Woestijnduin":{"en":"Desert dune","ar":"كثيب رملي","fr":"Dune du désert","de":"Wüstendüne","tr":"Kum tepesi","es":"Duna del desierto","id":"Gumuk pasir","ur":"ریت کا ٹیلہ"},"Smaragden Koran":{"en":"Emerald Quran","ar":"مصحف زمردي","fr":"Coran émeraude","de":"Smaragdgrüner Koran","tr":"Zümrüt yeşili Kur’an","es":"Corán esmeralda","id":"Al-Qur'an hijau zamrud","ur":"زمردی قرآن"},"Witte duif":{"en":"White dove","ar":"حمامة بيضاء","fr":"Colombe blanche","de":"Weiße Taube","tr":"Beyaz güvercin","es":"Paloma blanca","id":"Merpati putih","ur":"سفید کبوتر"},"Nachtblauwe hijab":{"en":"Midnight blue hijab","ar":"حجاب أزرق داكن","fr":"Hijab bleu nuit","de":"Nachtblauer Hijab","tr":"Lacivert başörtüsü","es":"Hiyab azul noche","id":"Hijab biru tua","ur":"گہرا نیلا حجاب"},"Fez":{"en":"Fez","ar":"طربوش","fr":"Fez","de":"Fes","tr":"Fes","es":"Fez","id":"Peci fez","ur":"ترکی ٹوپی"},"Minaret":{"en":"Minaret","ar":"مئذنة","fr":"Minaret","de":"Minarett","tr":"Minare","es":"Minarete","id":"Menara masjid","ur":"مینار"},"Olijftak":{"en":"Olive branch","ar":"غصن زيتون","fr":"Branche d’olivier","de":"Olivenzweig","tr":"Zeytin dalı","es":"Rama de olivo","id":"Ranting zaitun","ur":"زیتون کی شاخ"},"Qibla-kompas":{"en":"Qibla compass","ar":"بوصلة القبلة","fr":"Boussole de la qibla","de":"Qibla-Kompass","tr":"Kıble pusulası","es":"Brújula de la alquibla","id":"Kompas kiblat","ur":"قبلہ نما"},"Witte hijab":{"en":"White hijab","ar":"حجاب أبيض","fr":"Hijab blanc","de":"Weißer Hijab","tr":"Beyaz başörtüsü","es":"Hiyab blanco","id":"Hijab putih","ur":"سفید حجاب"},"Groene tulband":{"en":"Green turban","ar":"عمامة خضراء","fr":"Turban vert","de":"Grüner Turban","tr":"Yeşil sarık","es":"Turbante verde","id":"Serban hijau","ur":"سبز عمامہ"},"Rozenwater":{"en":"Rose water","ar":"ماء الورد","fr":"Eau de rose","de":"Rosenwasser","tr":"Gül suyu","es":"Agua de rosas","id":"Air mawar","ur":"عرق گلاب"},"Vijg":{"en":"Fig","ar":"تين","fr":"Figue","de":"Feige","tr":"İncir","es":"Higo","id":"Buah tin","ur":"انجیر"},"Eid-cadeau":{"en":"Eid gift","ar":"هدية العيد","fr":"Cadeau de l’Aïd","de":"Festgeschenk","tr":"Bayram hediyesi","es":"Regalo del Eid","id":"Hadiah Lebaran","ur":"عید کا تحفہ"},"Oranje hijab":{"en":"Orange hijab","ar":"حجاب برتقالي","fr":"Hijab orange","de":"Oranger Hijab","tr":"Turuncu başörtüsü","es":"Hiyab naranja","id":"Hijab jingga","ur":"نارنجی حجاب"},"Gouden tulband":{"en":"Golden turban","ar":"عمامة ذهبية","fr":"Turban doré","de":"Goldener Turban","tr":"Altın renkli sarık","es":"Turbante dorado","id":"Serban emas","ur":"سنہری عمامہ"},"Maannacht":{"en":"Moonlit night","ar":"ليلة مقمرة","fr":"Nuit de lune","de":"Mondnacht","tr":"Mehtaplı gece","es":"Noche de luna","id":"Malam terang bulan","ur":"چاندنی رات"},"Mozaïek":{"en":"Mosaic","ar":"فسيفساء","fr":"Mosaïque","de":"Mosaik","tr":"Mozaik","es":"Mosaico","id":"Mozaik","ur":"موزیک"},"Kat met kufi":{"en":"Cat in a kufi","ar":"قط بطاقية","fr":"Chat avec un koufi","de":"Katze mit Kufi","tr":"Takkeli kedi","es":"Gato con kufi","id":"Kucing berkopiah","ur":"ٹوپی والی بلی"},"Quran Journey":{"en":"Quran Journey","ar":"رحلة القرآن","fr":"Parcours du Coran","de":"Koranreise","tr":"Kur’an Yolculuğu","es":"Viaje por el Corán","id":"Perjalanan Al-Qur’an","ur":"قرآن کا سفر"},"Jouw leesplan":{"en":"Your reading plan","ar":"خطة قراءتك","fr":"Votre programme de lecture","de":"Dein Leseplan","tr":"Okuma planın","es":"Tu plan de lectura","id":"Rencana bacaanmu","ur":"آپ کا مطالعے کا منصوبہ"},"Leesplan maken":{"en":"Create reading plan","ar":"إنشاء خطة قراءة","fr":"Créer un programme","de":"Leseplan erstellen","tr":"Okuma planı oluştur","es":"Crear plan de lectura","id":"Buat rencana bacaan","ur":"مطالعے کا منصوبہ بنائیں"},"Plan Ramadan":{"en":"Plan for Ramadan","ar":"خطط لرمضان","fr":"Préparer le Ramadan","de":"Ramadan planen","tr":"Ramazan’ı planla","es":"Planificar Ramadán","id":"Rencanakan Ramadan","ur":"رمضان کی منصوبہ بندی"},"Leesplan opslaan":{"en":"Save reading plan","ar":"حفظ خطة القراءة","fr":"Enregistrer le programme","de":"Leseplan speichern","tr":"Okuma planını kaydet","es":"Guardar plan","id":"Simpan rencana","ur":"منصوبہ محفوظ کریں"},"Hele Koran":{"en":"Entire Quran","ar":"القرآن كاملاً","fr":"Coran entier","de":"Gesamter Koran","tr":"Kur’an’ın tamamı","es":"Corán completo","id":"Seluruh Al-Qur’an","ur":"مکمل قرآن"},"Eerste 15 juz":{"en":"First 15 juz","ar":"أول ١٥ جزءًا","fr":"15 premiers juz","de":"Erste 15 Dschuz","tr":"İlk 15 cüz","es":"Primeros 15 juz","id":"15 juz pertama","ur":"پہلے ۱۵ پارے"},"Laatste 15 juz":{"en":"Last 15 juz","ar":"آخر ١٥ جزءًا","fr":"15 derniers juz","de":"Letzte 15 Dschuz","tr":"Son 15 cüz","es":"Últimos 15 juz","id":"15 juz terakhir","ur":"آخری ۱۵ پارے"},"Twee keer de Koran":{"en":"Entire Quran twice","ar":"ختم القرآن مرتين","fr":"Deux lectures du Coran","de":"Koran zweimal lesen","tr":"Kur’an’ı iki kez oku","es":"Corán completo dos veces","id":"Baca Al-Qur’an dua kali","ur":"دو مرتبہ مکمل قرآن"},"Gekozen soera’s":{"en":"Selected surahs","ar":"سور مختارة","fr":"Sourates choisies","de":"Ausgewählte Suren","tr":"Seçilen sureler","es":"Suras elegidas","id":"Surah pilihan","ur":"منتخب سورتیں"},"Eigen versbereik":{"en":"Custom verse range","ar":"نطاق آيات مخصص","fr":"Passage personnalisé","de":"Eigener Versbereich","tr":"Ayet aralığı","es":"Intervalo de aleyas","id":"Rentang ayat","ur":"منتخب آیات"},"Aantal leesdagen":{"en":"Reading days","ar":"عدد أيام القراءة","fr":"Nombre de jours","de":"Lesetage","tr":"Okuma günü sayısı","es":"Días de lectura","id":"Hari membaca","ur":"مطالعے کے دن"},"Hoe verdeel je de dag?":{"en":"When would you like to read?","ar":"متى تريد القراءة؟","fr":"Quand souhaitez-vous lire ?","de":"Wann möchtest du lesen?","tr":"Ne zaman okumak istersin?","es":"¿Cuándo quieres leer?","id":"Kapan ingin membaca?","ur":"آپ کب پڑھنا چاہتے ہیں؟"},"Eén leesmoment":{"en":"Once a day","ar":"مرة في اليوم","fr":"Une fois par jour","de":"Einmal am Tag","tr":"Günde bir kez","es":"Una vez al día","id":"Sekali sehari","ur":"دن میں ایک بار"},"Bij de vijf gebeden":{"en":"At the five prayers","ar":"عند الصلوات الخمس","fr":"Aux cinq prières","de":"Zu den fünf Gebeten","tr":"Beş vakit namazda","es":"En las cinco oraciones","id":"Lima waktu salat","ur":"پانچ نمازوں کے وقت"},"Voor en na Fajr":{"en":"Before and after Fajr","ar":"قبل الفجر وبعده","fr":"Avant et après le Fajr","de":"Vor und nach Fajr","tr":"Sabah namazından önce ve sonra","es":"Antes y después de Fajr","id":"Sebelum dan sesudah Subuh","ur":"فجر سے پہلے اور بعد"},"Voor en na iftar":{"en":"Before and after iftar","ar":"قبل الإفطار وبعده","fr":"Avant et après l’iftar","de":"Vor und nach Iftar","tr":"İftardan önce ve sonra","es":"Antes y después del iftar","id":"Sebelum dan sesudah berbuka","ur":"افطار سے پہلے اور بعد"},"Eigen tijden":{"en":"Custom times","ar":"أوقات مخصصة","fr":"Horaires personnalisés","de":"Eigene Zeiten","tr":"Özel saatler","es":"Horarios propios","id":"Atur waktu","ur":"منتخب اوقات"},"Begin met lezen":{"en":"Start reading","ar":"ابدأ القراءة","fr":"Commencer la lecture","de":"Lesen beginnen","tr":"Okumaya başla","es":"Empezar a leer","id":"Mulai membaca","ur":"پڑھنا شروع کریں"},"Verder lezen":{"en":"Continue reading","ar":"متابعة القراءة","fr":"Continuer la lecture","de":"Weiterlesen","tr":"Okumaya devam et","es":"Seguir leyendo","id":"Lanjutkan membaca","ur":"پڑھنا جاری رکھیں"},"Hele planning":{"en":"Full schedule","ar":"الجدول الكامل","fr":"Programme complet","de":"Gesamter Zeitplan","tr":"Tüm plan","es":"Calendario completo","id":"Jadwal lengkap","ur":"مکمل شیڈول"},"Plan wijzigen":{"en":"Edit plan","ar":"تعديل الخطة","fr":"Modifier le programme","de":"Plan bearbeiten","tr":"Planı düzenle","es":"Editar plan","id":"Ubah rencana","ur":"منصوبہ تبدیل کریں"},"Herinner mij via Berichten in NoorHub":{"en":"Remind me in my NoorHub inbox","ar":"ذكّرني في رسائل نور هب","fr":"Me rappeler dans ma messagerie NoorHub","de":"Über NoorHub-Nachrichten erinnern","tr":"NoorHub mesajlarında hatırlat","es":"Recordarme en el buzón de NoorHub","id":"Ingatkan melalui pesan NoorHub","ur":"نورہب کے پیغامات میں یاد دلائیں"},"Deel mijn percentage en vandaag gelezen met het gezin":{"en":"Share my percentage and whether I read today with my family","ar":"شارك النسبة وهل قرأت اليوم مع عائلتي","fr":"Partager mon pourcentage et mon activité du jour avec ma famille","de":"Prozent und heutige Leseaktivität mit der Familie teilen","tr":"Yüzdemi ve bugün okuyup okumadığımı ailemle paylaş","es":"Compartir mi porcentaje y si leí hoy con mi familia","id":"Bagikan persentase dan apakah saya membaca hari ini dengan keluarga","ur":"میری پیش رفت اور آج کی پڑھائی گھر والوں کو دکھائیں"},"Toon mijn voortgang op Wall Display":{"en":"Show my progress on Wall Display","ar":"اعرض تقدمي على شاشة الحائط","fr":"Afficher ma progression sur Wall Display","de":"Fortschritt auf dem Wanddisplay zeigen","tr":"İlerlememi duvar ekranında göster","es":"Mostrar progreso en Wall Display","id":"Tampilkan kemajuan pada Wall Display","ur":"وال ڈسپلے پر میری پیش رفت دکھائیں"},"Gelezen en verder":{"en":"Mark as read and continue","ar":"تمت القراءة والمتابعة","fr":"Marquer comme lu et continuer","de":"Gelesen und weiter","tr":"Okudum ve devam et","es":"Marcar como leído y continuar","id":"Sudah dibaca, lanjutkan","ur":"پڑھ لیا، آگے بڑھیں"},"Vandaag oefenen":{"en":"Today’s practice","ar":"تدريب اليوم","fr":"Exercice du jour","de":"Heute üben","tr":"Bugünkü alıştırma","es":"Práctica de hoy","id":"Latihan hari ini","ur":"آج کی مشق"},"Verder oefenen":{"en":"Continue practice","ar":"متابعة التدريب","fr":"Reprendre","de":"Weiterüben","tr":"Devam et","es":"Seguir practicando","id":"Lanjutkan latihan","ur":"مشق جاری رکھیں"},"Nieuwe passage":{"en":"New passage","ar":"مقطع جديد","fr":"Nouveau passage","de":"Neuer Abschnitt","tr":"Yeni bölüm","es":"Nuevo pasaje","id":"Bagian baru","ur":"نیا حصہ"},"Te herhalen":{"en":"Due for review","ar":"للمراجعة","fr":"À réviser","de":"Zur Wiederholung","tr":"Tekrar edilecek","es":"Para repasar","id":"Perlu diulang","ur":"دہرائیں"},"Herhaallijst":{"en":"Review list","ar":"قائمة المراجعة","fr":"Liste de révision","de":"Wiederholungsliste","tr":"Tekrar listesi","es":"Lista de repaso","id":"Daftar pengulangan","ur":"دہرائی کی فہرست"},"Volgende herhaling":{"en":"Next review","ar":"المراجعة القادمة","fr":"Prochaine révision","de":"Nächste Wiederholung","tr":"Sonraki tekrar","es":"Próximo repaso","id":"Pengulangan berikutnya","ur":"اگلی دہرائی"},"Voortgang bewaren op dit profiel":{"en":"Save progress to this profile","ar":"حفظ التقدم في هذا الملف الشخصي","fr":"Enregistrer la progression dans ce profil","de":"Fortschritt in diesem Profil speichern","tr":"İlerlemeyi bu profile kaydet","es":"Guardar el progreso en este perfil","id":"Simpan kemajuan di profil ini","ur":"اس پروفائل میں پیش رفت محفوظ کریں"},"Leerdoel en sessies":{"en":"Goal and sessions","ar":"الهدف والجلسات","fr":"Objectif et séances","de":"Lernziel und Übungen","tr":"Hedef ve oturumlar","es":"Objetivo y sesiones","id":"Target dan sesi","ur":"ہدف اور نشستیں"},"Luisteren":{"en":"Listen","ar":"الاستماع","fr":"Écouter","de":"Zuhören","tr":"Dinle","es":"Escuchar","id":"Dengarkan","ur":"سنیں"},"Meelezen":{"en":"Read along","ar":"القراءة مع التلاوة","fr":"Suivre le texte","de":"Mitlesen","tr":"Birlikte oku","es":"Seguir la lectura","id":"Ikuti bacaan","ur":"ساتھ پڑھیں"},"Uit het hoofd":{"en":"From memory","ar":"عن ظهر قلب","fr":"De mémoire","de":"Auswendig","tr":"Ezberden","es":"De memoria","id":"Dari hafalan","ur":"زبانی"},"Controleren":{"en":"Check","ar":"التحقق","fr":"Vérifier","de":"Prüfen","tr":"Kontrol et","es":"Comprobar","id":"Periksa","ur":"جانچیں"},"Luister naar de gekozen verzen.":{"en":"Listen to the selected verses.","ar":"استمع إلى الآيات المختارة.","fr":"Écoutez les versets sélectionnés.","de":"Höre dir die gewählten Verse an.","tr":"Seçtiğin ayetleri dinle.","es":"Escucha las aleyas elegidas.","id":"Dengarkan ayat yang dipilih.","ur":"منتخب آیات سنیں۔"},"Lees mee en herhaal elk vers.":{"en":"Read along and repeat each verse.","ar":"تابع القراءة وكرّر كل آية.","fr":"Suivez le texte et répétez chaque verset.","de":"Lies mit und wiederhole jeden Vers.","tr":"Birlikte oku ve her ayeti tekrarla.","es":"Sigue la lectura y repite cada aleya.","id":"Ikuti bacaan dan ulangi setiap ayat.","ur":"ساتھ پڑھیں اور ہر آیت دہرائیں۔"},"Reciteer de hele passage zonder mee te lezen.":{"en":"Recite the entire passage from memory.","ar":"اتل المقطع كاملاً من حفظك.","fr":"Récitez tout le passage de mémoire.","de":"Trage den ganzen Abschnitt auswendig vor.","tr":"Bölümün tamamını ezberden oku.","es":"Recita todo el pasaje de memoria.","id":"Bacakan seluruh bagian dari hafalan.","ur":"پورا حصہ زبانی پڑھیں۔"},"Vergelijk je recitatie vers voor vers.":{"en":"Check your recitation verse by verse.","ar":"راجع تلاوتك آيةً آيةً.","fr":"Vérifiez votre récitation verset par verset.","de":"Prüfe deine Rezitation Vers für Vers.","tr":"Okuyuşunu ayet ayet kontrol et.","es":"Comprueba tu recitación aleya por aleya.","id":"Periksa bacaanmu ayat demi ayat.","ur":"اپنی تلاوت آیت بہ آیت جانچیں۔"},"Vorig vers":{"en":"Previous verse","ar":"الآية السابقة","fr":"Verset précédent","de":"Vorheriger Vers","tr":"Önceki ayet","es":"Aleya anterior","id":"Ayat sebelumnya","ur":"پچھلی آیت"},"Volgend vers":{"en":"Next verse","ar":"الآية التالية","fr":"Verset suivant","de":"Nächster Vers","tr":"Sonraki ayet","es":"Siguiente aleya","id":"Ayat berikutnya","ur":"اگلی آیت"},"Hoe ging het zonder mee te lezen?":{"en":"How did you do from memory?","ar":"كيف كانت تلاوتك من الحفظ؟","fr":"Comment s’est passée la récitation de mémoire ?","de":"Wie lief es auswendig?","tr":"Ezberden okumak nasıl geçti?","es":"¿Cómo te fue de memoria?","id":"Bagaimana hafalanmu?","ur":"زبانی تلاوت کیسی رہی؟"},"Nog oefenen":{"en":"Practise again","ar":"أتدرّب مجددًا","fr":"Encore à travailler","de":"Noch üben","tr":"Tekrar çalış","es":"Practicar más","id":"Latih lagi","ur":"مزید مشق"},"Gelukt":{"en":"I remembered it","ar":"أتقنته","fr":"Réussi","de":"Geschafft","tr":"Başardım","es":"Lo logré","id":"Berhasil","ur":"کامیاب"},"Oefensessie afgerond":{"en":"Practice complete","ar":"اكتمل التدريب","fr":"Séance terminée","de":"Übung beendet","tr":"Çalışma tamamlandı","es":"Práctica terminada","id":"Latihan selesai","ur":"مشق مکمل"},"Niet opgeslagen":{"en":"Not saved","ar":"لم يُحفظ","fr":"Non enregistré","de":"Nicht gespeichert","tr":"Kaydedilmedi","es":"Sin guardar","id":"Tidak disimpan","ur":"محفوظ نہیں کیا گیا"},"Bewaar een oefensessie om hier een passage te zien.":{"en":"Save a practice session to see a passage here.","ar":"احفظ جلسة تدريب لتظهر هنا المقاطع.","fr":"Enregistrez une séance pour voir un passage ici.","de":"Speichere eine Übung, um hier einen Abschnitt zu sehen.","tr":"Burada bir bölüm görmek için bir çalışma kaydet.","es":"Guarda una sesión para ver aquí un pasaje.","id":"Simpan sesi latihan untuk melihat bagian di sini.","ur":"یہاں حصہ دیکھنے کے لیے مشق محفوظ کریں۔"},"Verwijderen":{"en":"Remove","ar":"إزالة","fr":"Retirer","de":"Entfernen","tr":"Kaldır","es":"Eliminar","id":"Hapus","ur":"ہٹائیں"},"Passage uit je herhaallijst verwijderen?":{"en":"Remove this passage from your review list?","ar":"هل تريد إزالة المقطع من قائمة المراجعة؟","fr":"Retirer ce passage de la liste de révision ?","de":"Abschnitt aus der Wiederholungsliste entfernen?","tr":"Bu bölüm tekrar listesinden kaldırılsın mı?","es":"¿Quitar este pasaje de tu lista de repaso?","id":"Hapus bagian ini dari daftar pengulangan?","ur":"یہ حصہ دہرائی کی فہرست سے ہٹائیں؟"},"Oefenplek wissen":{"en":"Clear saved position","ar":"مسح موضع التدريب","fr":"Effacer la position enregistrée","de":"Übungsposition löschen","tr":"Alıştırma konumunu sil","es":"Borrar posición guardada","id":"Hapus posisi latihan","ur":"مشق کا محفوظ مقام مٹائیں"},"Alleen de oefenplek wissen? Je herhaallijst blijft bewaard.":{"en":"Clear only the saved position? Your review list will be kept.","ar":"هل تريد مسح موضع التدريب فقط؟ ستبقى قائمة المراجعة محفوظة.","fr":"Effacer uniquement la position enregistrée ? La liste de révision sera conservée.","de":"Nur die Übungsposition löschen? Deine Wiederholungsliste bleibt erhalten.","tr":"Yalnızca alıştırma konumu silinsin mi? Tekrar listen korunacak.","es":"¿Borrar solo la posición guardada? Se conservará tu lista de repaso.","id":"Hapus posisi latihan saja? Daftar ulasan akan tetap tersimpan.","ur":"صرف مشق کا محفوظ مقام مٹائیں؟ دہرائی کی فہرست محفوظ رہے گی۔"},"Opnamerechten nog niet bevestigd":{"en":"Recording rights not yet confirmed","ar":"لم يتم تأكيد حقوق التسجيل بعد","fr":"Droits d’enregistrement à confirmer","de":"Aufnahmerechte noch nicht bestätigt","tr":"Kayıt hakları henüz doğrulanmadı","es":"Derechos de grabación pendientes de confirmación","id":"Hak rekaman belum dikonfirmasi","ur":"ریکارڈنگ کے حقوق کی ابھی تصدیق نہیں ہوئی"},"Eén vers op een speaker":{"en":"One verse on a speaker","ar":"آية واحدة عبر مكبر الصوت","fr":"Un verset sur une enceinte","de":"Ein Vers über einen Lautsprecher","tr":"Hoparlörde tek ayet","es":"Una aleya en un altavoz","id":"Satu ayat di pengeras suara","ur":"اسپیکر پر ایک آیت"},"Speel dit vers af":{"en":"Play this verse","ar":"تشغيل هذه الآية","fr":"Écouter ce verset","de":"Diesen Vers abspielen","tr":"Bu ayeti çal","es":"Reproducir esta aleya","id":"Putar ayat ini","ur":"یہ آیت چلائیں"},"Stop op speaker":{"en":"Stop on speaker","ar":"إيقاف التشغيل على مكبر الصوت","fr":"Arrêter sur l’enceinte","de":"Auf Lautsprecher stoppen","tr":"Hoparlörde durdur","es":"Detener en el altavoz","id":"Hentikan di pengeras suara","ur":"اسپیکر پر روکیں"},"Update geïnstalleerd":{"en":"Update installed","ar":"تم تثبيت التحديث","fr":"Mise à jour installée","de":"Update installiert","tr":"Güncelleme yüklendi","es":"Actualización instalada","id":"Pembaruan terpasang","ur":"اپ ڈیٹ انسٹال ہو گئی"},"Installatie mislukt. Controleer opnieuw op updates.":{"en":"Installation failed. Check for updates again.","ar":"تعذّر التثبيت. تحقّق من التحديثات مجددًا.","fr":"Échec de l’installation. Recherchez à nouveau les mises à jour.","de":"Installation fehlgeschlagen. Suche erneut nach Updates.","tr":"Yükleme başarısız oldu. Güncellemeleri tekrar kontrol edin.","es":"La instalación falló. Vuelve a buscar actualizaciones.","id":"Instalasi gagal. Periksa pembaruan lagi.","ur":"انسٹالیشن ناکام رہی۔ دوبارہ اپ ڈیٹس چیک کریں۔"},"Modulegebruik delen":{"en":"Share module usage","ar":"مشاركة استخدام الوحدات","fr":"Partager l’utilisation des modules","de":"Modulnutzung teilen","tr":"Modül kullanımını paylaş","es":"Compartir uso de módulos","id":"Bagikan penggunaan modul","ur":"ماڈیول کا استعمال شیئر کریں"},"Bij deelname staat dit aan. Je kunt het uitzetten. Na afloop van de dag delen we welke modules bij de eigenaar aanstonden en welke die heeft gebruikt. Geen inhoud, account of tijdstippen. Eerdere totalen blijven bestaan.":{"en":"On when sharing statistics. You can turn it off. After each day we share which modules the owner enabled and used. No content, account or times. Past totals remain.","ar":"مفعّل عند مشاركة الإحصاءات ويمكن إيقافه. بعد انتهاء اليوم نشارك الوحدات المفعّلة لدى المالك والتي استخدمها دون محتوى أو حساب أو أوقات. تبقى المجاميع السابقة.","fr":"Activé avec le partage des statistiques. Vous pouvez le désactiver. Après chaque journée, nous partageons les modules activés et utilisés par le propriétaire, sans contenu, compte ni horaires. Les totaux antérieurs restent.","de":"Beim Teilen von Statistiken aktiv, jederzeit abschaltbar. Nach Tagesende teilen wir, welche Module beim Eigentümer aktiviert waren und welche er genutzt hat. Ohne Inhalte, Konto oder Uhrzeiten. Bisherige Summen bleiben erhalten.","tr":"İstatistik paylaşırken açıktır. Kapatabilirsiniz. Gün sonunda sahibin etkinleştirdiği ve kullandığı modüller paylaşılır. İçerik, hesap ve saat bilgisi gönderilmez. Önceki toplamlar korunur.","es":"Activado al compartir estadísticas. Puedes desactivarlo. Al terminar el día compartimos qué módulos habilitó y usó el propietario, sin contenido, cuenta ni horarios. Se conservan los totales anteriores.","id":"Aktif saat berbagi statistik dan bisa dimatikan. Setelah hari berakhir, kami membagikan modul yang diaktifkan dan digunakan pemilik, tanpa isi, akun, atau jam. Total sebelumnya tetap disimpan.","ur":"اعدادوشمار شیئر کرنے پر یہ فعال ہے۔ آپ اسے بند کر سکتے ہیں۔ دن کے بعد مالک کے فعال اور استعمال کردہ ماڈیولز شیئر ہوتے ہیں۔ مواد، اکاؤنٹ یا وقت نہیں بھیجا جاتا۔ پچھلے مجموعے برقرار رہتے ہیں۔"},"Wat is er nieuw?":{"en":"What’s new?","ar":"ما الجديد؟","fr":"Quoi de neuf ?","de":"Was ist neu?","tr":"Neler yeni?","es":"¿Qué hay de nuevo?","id":"Apa yang baru?","ur":"کیا نیا ہے؟"},"De daglimiet begint om 06:00 uur opnieuw. Tot die tijd telt kijken na middernacht mee voor de vorige dag.":{"en":"The daily limit resets at 06:00. Viewing between midnight and 06:00 counts towards the previous day.","ar":"يتجدد الحد اليومي عند الساعة 06:00. حتى ذلك الوقت تُحسب المشاهدة بعد منتصف الليل ضمن اليوم السابق.","fr":"Le quota est renouvelé à 06:00. Avant cette heure, le temps après minuit compte pour la veille.","de":"Das Tageslimit wird um 06:00 Uhr zurückgesetzt. Bis dahin zählt die Zeit nach Mitternacht zum Vortag.","tr":"Günlük sınır 06:00’da yenilenir. O saate kadar gece yarısından sonraki süre önceki güne sayılır.","es":"El límite diario se reinicia a las 06:00. Hasta entonces, el tiempo tras la medianoche cuenta para el día anterior.","id":"Batas harian diatur ulang pukul 06:00. Sebelumnya, waktu menonton setelah tengah malam dihitung untuk hari sebelumnya.","ur":"روزانہ کی حد صبح 06:00 بجے دوبارہ شروع ہوتی ہے۔ اس وقت تک آدھی رات کے بعد کا وقت پچھلے دن میں شمار ہوتا ہے۔"},"Nieuw dagtegoed om 06:00":{"en":"Daily reset at 06:00","ar":"يتجدد الرصيد اليومي عند 06:00","fr":"Renouvellement à 06:00","de":"Neues Zeitbudget um 06:00 Uhr","tr":"Günlük süre 06:00’da yenilenir","es":"El tiempo se renueva a las 06:00","id":"Waktu diperbarui pukul 06:00","ur":"صبح 06:00 بجے نیا وقت ملے گا"},"Filmavond":{"en":"Movie night","ar":"ليلة الأفلام","fr":"Soirée cinéma","de":"Filmabend","tr":"Film gecesi","es":"Noche de cine","id":"Malam film","ur":"فلم کی شام"},"Filmavond actief":{"en":"Movie night in progress","ar":"ليلة الأفلام جارية","fr":"Soirée cinéma en cours","de":"Filmabend läuft","tr":"Film gecesi etkin","es":"Noche de cine en curso","id":"Malam film berlangsung","ur":"فلم کی شام جاری ہے"},"Filmavond beëindigen":{"en":"End movie night","ar":"إنهاء ليلة الأفلام","fr":"Terminer la soirée cinéma","de":"Filmabend beenden","tr":"Film gecesini bitir","es":"Terminar la noche de cine","id":"Akhiri malam film","ur":"فلم کی شام ختم کریں"},"Tot 06:00":{"en":"Until 06:00","ar":"حتى 06:00","fr":"Jusqu’à 06:00","de":"Bis 06:00 Uhr","tr":"06:00’ya kadar","es":"Hasta las 06:00","id":"Hingga 06:00","ur":"صبح 06:00 تک"},"Tv ontgrendelen":{"en":"Unlock TV","ar":"فتح التلفاز","fr":"Déverrouiller la TV","de":"TV entsperren","tr":"TV kilidini aç","es":"Desbloquear TV","id":"Buka kunci TV","ur":"ٹی وی کا تالا کھولیں"},"Samen kijken zonder persoonlijk tegoed te gebruiken. De tv vergrendelt bij uitzetten, uiterlijk om 06:00.":{"en":"Watch together without using anyone’s allowance. The TV locks when switched off or at 06:00, whichever comes first.","ar":"شاهدوا معًا دون استخدام الرصيد الشخصي. يُقفل التلفاز عند إطفائه أو عند الساعة 06:00 كحد أقصى.","fr":"Regardez ensemble sans utiliser les quotas individuels. La TV se verrouille à l’arrêt ou au plus tard à 06:00.","de":"Gemeinsam schauen, ohne die persönliche Zeit zu verbrauchen. Der Fernseher wird beim Ausschalten oder spätestens um 06:00 Uhr gesperrt.","tr":"Kişisel süreyi kullanmadan birlikte izleyin. TV kapatılınca veya en geç 06:00’da kilitlenir.","es":"Ved la tele juntos sin gastar tiempo personal. Se bloquea al apagarla o como muy tarde a las 06:00.","id":"Tonton bersama tanpa mengurangi jatah pribadi. TV terkunci saat dimatikan atau paling lambat pukul 06:00.","ur":"ذاتی وقت استعمال کیے بغیر اکٹھے دیکھیں۔ ٹی وی بند کرنے پر یا زیادہ سے زیادہ صبح 06:00 بجے مقفل ہو جائے گا۔"},"Gezinsquiz":{"en":"Family quiz","ar":"مسابقة العائلة","fr":"Quiz familial","de":"Familienquiz","tr":"Aile yarışması","es":"Concurso familiar","id":"Kuis keluarga","ur":"خاندانی کوئز"},"Speel alleen of samen met je gezin":{"en":"Play on your own or with your family","ar":"العب بمفردك أو مع عائلتك","fr":"Jouez seul ou en famille","de":"Allein oder mit der Familie spielen","tr":"Tek başına veya ailenle oyna","es":"Juega a solas o en familia","id":"Bermain sendiri atau bersama keluarga","ur":"اکیلے یا گھر والوں کے ساتھ کھیلیں"},"Houd punten bij en toon het scorebord in de zijbalk.":{"en":"Track points and show the leaderboard in the sidebar.","ar":"سجّل النقاط وأظهر لوحة الترتيب في الشريط الجانبي.","fr":"Enregistrer les points et afficher le classement dans la barre latérale.","de":"Punkte erfassen und Rangliste in der Seitenleiste anzeigen.","tr":"Puanları takip et ve sıralamayı kenar çubuğunda göster.","es":"Registra puntos y muestra la clasificación en la barra lateral.","id":"Catat poin dan tampilkan peringkat di bilah sisi.","ur":"پوائنٹس درج کریں اور سائیڈ بار میں اسکور بورڈ دکھائیں۔"},"Schakelt de gekozen tv’s uit, ook als iemand ze weer aanzet.":{"en":"Turns off the selected TVs, even if someone turns them back on.","ar":"يطفئ أجهزة التلفاز المحددة حتى لو أعاد أحد تشغيلها.","fr":"Éteint les téléviseurs sélectionnés, même si on les rallume.","de":"Schaltet die gewählten Fernseher auch nach erneutem Einschalten aus.","tr":"Seçili TV’leri tekrar açılsalar bile kapatır.","es":"Apaga los televisores seleccionados aunque alguien vuelva a encenderlos.","id":"Mematikan TV terpilih meskipun dinyalakan kembali.","ur":"منتخب ٹی وی بند کر دیتا ہے، چاہے کوئی انہیں دوبارہ چلا دے۔"},"Uur":{"en":"Hour","ar":"الساعة","fr":"Heure","de":"Stunde","tr":"Saat","es":"Hora","id":"Jam","ur":"گھنٹہ"},"Minuut":{"en":"Minute","ar":"الدقيقة","fr":"Minute","de":"Minute","tr":"Dakika","es":"Minuto","id":"Menit","ur":"منٹ"},"Wekker":{"en":"Alarm","ar":"المنبه","fr":"Réveil","de":"Wecker","tr":"Alarm","es":"Alarma","id":"Alarm","ur":"الارم"},"Toevoegen aan lijst":{"en":"Add to playlist","ar":"إضافة إلى قائمة التشغيل","fr":"Ajouter à une liste","de":"Zur Playlist hinzufügen","tr":"Listeye ekle","es":"Añadir a lista","id":"Tambahkan ke daftar","ur":"فہرست میں شامل کریں"},"Afspeellijsten":{"en":"Playlists","ar":"قوائم التشغيل","fr":"Listes de lecture","de":"Wiedergabelisten","tr":"Çalma listeleri","es":"Listas de reproducción","id":"Daftar putar","ur":"پلے لسٹس"},"Adhkar":{"en":"Adhkar","ar":"الأذكار","fr":"Adhkar","de":"Adhkar","tr":"Zikirler","es":"Adhkar","id":"Zikir","ur":"اذکار"},"Adhkar per moment en thema met persoonlijke voortgang":{"en":"Adhkar by time and topic with personal progress","ar":"الأذكار حسب الوقت والموضوع مع متابعة التقدم","fr":"Adhkar par moment et par thème avec suivi personnel","de":"Adhkar nach Zeit und Thema mit persönlichem Fortschritt","tr":"Zamana ve konuya göre zikirler ve kişisel ilerleme","es":"Adhkar por momento y tema con progreso personal","id":"Zikir menurut waktu dan tema beserta kemajuan pribadi","ur":"وقت اور موضوع کے مطابق اذکار اور ذاتی پیش رفت"},"Zoek adhkar":{"en":"Search adhkar","ar":"البحث في الأذكار","fr":"Rechercher des adhkar","de":"Adhkar suchen","tr":"Zikir ara","es":"Buscar adhkar","id":"Cari zikir","ur":"اذکار تلاش کریں"},"Bijvoorbeeld: ochtend, verdriet, reizen, alhamdulillah…":{"en":"Try morning, grief, travel, alhamdulillah…","ar":"مثل الصباح أو الحزن أو السفر أو الحمد لله…","fr":"Matin, tristesse, voyage, alhamdulillah…","de":"Morgen, Trauer, Reisen, alhamdulillah…","tr":"Sabah, üzüntü, yolculuk, elhamdülillah…","es":"Mañana, tristeza, viaje, alhamdulillah…","id":"Pagi, kesedihan, bepergian, alhamdulillah…","ur":"مثلاً صبح، غم، سفر، الحمد للہ…"},"Dagelijks":{"en":"Daily","ar":"يوميًا","fr":"Quotidien","de":"Täglich","tr":"Günlük","es":"A diario","id":"Harian","ur":"روزانہ"},"Bescherming":{"en":"Protection","ar":"الحماية","fr":"Protection","de":"Schutz","tr":"Korunma","es":"Protección","id":"Perlindungan","ur":"حفاظت"},"Eten":{"en":"Food","ar":"الطعام","fr":"Repas","de":"Essen","tr":"Yemek","es":"Comida","id":"Makanan","ur":"کھانا"},"Reizen":{"en":"Travel","ar":"السفر","fr":"Voyages","de":"Reisen","tr":"Yolculuk","es":"Viajes","id":"Perjalanan","ur":"سفر"},"Natuur":{"en":"Nature","ar":"الطبيعة","fr":"Nature","de":"Natur","tr":"Doğa","es":"Naturaleza","id":"Alam","ur":"فطرت"},"Samen":{"en":"Together","ar":"معًا","fr":"Ensemble","de":"Gemeinsam","tr":"Birlikte","es":"Juntos","id":"Bersama","ur":"مل کر"},"Hadj":{"en":"Hajj","ar":"الحج","fr":"Hajj","de":"Hadsch","tr":"Hac","es":"Hayy","id":"Haji","ur":"حج"},"Zoeken":{"en":"Search","ar":"بحث","fr":"Rechercher","de":"Suchen","tr":"Ara","es":"Buscar","id":"Cari","ur":"تلاش"},"Alles":{"en":"All","ar":"الكل","fr":"Tout","de":"Alle","tr":"Tümü","es":"Todo","id":"Semua","ur":"تمام"},"Ververs":{"en":"Shuffle","ar":"تحديث","fr":"Renouveler","de":"Neu mischen","tr":"Yenile","es":"Renovar","id":"Acak","ur":"تبدیل کریں"},"10 willekeurige hadiths":{"en":"10 random hadiths","ar":"١٠ أحاديث عشوائية","fr":"10 hadiths au hasard","de":"10 zufällige Hadithe","tr":"Rastgele 10 hadis","es":"10 hadices al azar","id":"10 hadis acak","ur":"۱۰ بے ترتیب احادیث"},"Alleen in mijn taal":{"en":"My language only","ar":"بلغتي فقط","fr":"Dans ma langue uniquement","de":"Nur meine Sprache","tr":"Yalnızca benim dilimde","es":"Solo en mi idioma","id":"Hanya bahasa saya","ur":"صرف میری زبان میں"},"Mijn gebeden":{"en":"My prayers","ar":"صلواتي","fr":"Mes prières","de":"Meine Gebete","tr":"Namazlarım","es":"Mis oraciones","id":"Salat saya","ur":"میری نمازیں"},"Ook gedaan":{"en":"Also completed","ar":"أعمال أخرى","fr":"Autres activités","de":"Auch erledigt","tr":"Diğer yaptıklarım","es":"También realizado","id":"Juga dilakukan","ur":"دیگر اعمال"},"Meer activiteiten":{"en":"More activities","ar":"المزيد من الأنشطة","fr":"Plus d’activités","de":"Weitere Aktivitäten","tr":"Diğer etkinlikler","es":"Más actividades","id":"Aktivitas lainnya","ur":"مزید سرگرمیاں"},"Automatisch meegeteld":{"en":"Counted automatically","ar":"احتُسب تلقائيًا","fr":"Compté automatiquement","de":"Automatisch gezählt","tr":"Otomatik sayıldı","es":"Contado automáticamente","id":"Dihitung otomatis","ur":"خودکار طور پر شمار ہوا"},"Willekeurige selectie":{"en":"Random selection","ar":"اختيار عشوائي","fr":"Sélection aléatoire","de":"Zufallsauswahl","tr":"Rastgele seçim","es":"Selección aleatoria","id":"Pilihan acak","ur":"بے ترتیب انتخاب"},"Alle hadith":{"en":"All hadiths","ar":"كل الأحاديث","fr":"Tous les hadiths","de":"Alle Hadithe","tr":"Tüm hadisler","es":"Todos los hadices","id":"Semua hadis","ur":"تمام احادیث"},"Verversen":{"en":"Refresh","ar":"تحديث","fr":"Actualiser","de":"Aktualisieren","tr":"Yenile","es":"Actualizar","id":"Muat ulang","ur":"تازہ کریں"},"De beheerder zet modules met een slotje aan of uit. Via het tandwiel pas je je eigen instellingen aan.":{"en":"The administrator turns modules with a lock on or off. Use the gear to change your own settings.","ar":"يشغّل المشرف الوحدات التي تحمل رمز القفل أو يوقفها. استخدم رمز الترس لتغيير إعداداتك الشخصية.","fr":"L’administrateur active ou désactive les modules avec un cadenas. La roue dentée donne accès à vos réglages personnels.","de":"Module mit Schloss schaltet die Verwaltung ein oder aus. Über das Zahnrad änderst du deine eigenen Einstellungen.","tr":"Kilit simgeli modülleri yönetici açıp kapatır. Kendi ayarlarını dişli simgesinden değiştirebilirsin.","es":"El administrador activa o desactiva los módulos con candado. Usa el engranaje para cambiar tus ajustes personales.","id":"Admin mengaktifkan atau menonaktifkan modul bertanda gembok. Gunakan ikon roda gigi untuk mengubah pengaturan pribadi.","ur":"تالے کے نشان والے ماڈیول منتظم فعال یا غیر فعال کرتا ہے۔ اپنی ترتیبات بدلنے کے لیے گیئر کا نشان استعمال کریں۔"},"Alle wijzigingen bekijken":{"en":"View all changes","ar":"عرض كل التغييرات","fr":"Voir toutes les modifications","de":"Alle Änderungen anzeigen","tr":"Tüm değişiklikleri göster","es":"Ver todos los cambios","id":"Lihat semua perubahan","ur":"تمام تبدیلیاں دیکھیں"},"Wijziging":{"en":"Change","ar":"تغيير","fr":"Modification","de":"Änderung","tr":"Değişiklik","es":"Cambio","id":"Perubahan","ur":"تبدیلی"},"t/m":{"en":"through","ar":"إلى","fr":"à","de":"bis","tr":"ile","es":"a","id":"sampai","ur":"تک"},"Het versbereik wordt op volgorde herhaald tot de speelduur voorbij is.":{"en":"The verses repeat in order until the alarm duration ends.","ar":"تتكرر الآيات بالترتيب حتى انتهاء مدة المنبّه.","fr":"Les versets se répètent dans l’ordre jusqu’à la fin de la durée définie.","de":"Die Verse werden bis zum Ende der Weckdauer der Reihe nach wiederholt.","tr":"Ayetler alarm süresi bitene kadar sırayla tekrarlanır.","es":"Las aleyas se repiten en orden hasta que termine la alarma.","id":"Ayat diulang secara berurutan sampai waktu alarm berakhir.","ur":"الارم کا وقت ختم ہونے تک آیات ترتیب سے دہرائی جاتی ہیں۔"},"Hoofdstuk":{"en":"Chapter","ar":"الفصل","fr":"Chapitre","de":"Kapitel","tr":"Bölüm","es":"Capítulo","id":"Bab","ur":"باب"},"Alle hoofdstukken":{"en":"All chapters","ar":"كل الفصول","fr":"Tous les chapitres","de":"Alle Kapitel","tr":"Tüm bölümler","es":"Todos los capítulos","id":"Semua bab","ur":"تمام ابواب"},"Geen passende resultaten":{"en":"No matching results","ar":"لا توجد نتائج مطابقة","fr":"Aucun résultat correspondant","de":"Keine passenden Ergebnisse","tr":"Eşleşen sonuç yok","es":"No hay coincidencias","id":"Tidak ada hasil yang cocok","ur":"کوئی نتیجہ نہیں ملا"},"Terug naar de lijst":{"en":"Back to the list","ar":"العودة إلى القائمة","fr":"Retour à la liste","de":"Zurück zur Liste","tr":"Listeye dön","es":"Volver a la lista","id":"Kembali ke daftar","ur":"فہرست پر واپس"},"Ochtend en avond":{"en":"Morning and evening","ar":"الصباح والمساء","fr":"Matin et soir","de":"Morgens und abends","tr":"Sabah ve akşam","es":"Mañana y tarde","id":"Pagi dan petang","ur":"صبح و شام"},"Lofprijzing":{"en":"Praise","ar":"التسبيح","fr":"Louange","de":"Lobpreis","tr":"Tesbih","es":"Alabanza","id":"Pujian","ur":"تسبیح"},"Ochtend, avond, gebed, lofprijzing…":{"en":"Morning, evening, prayer, praise…","ar":"الصباح، المساء، الصلاة، التسبيح…","fr":"Matin, soir, prière, louange…","de":"Morgen, Abend, Gebet, Lobpreis…","tr":"Sabah, akşam, namaz, tesbih…","es":"Mañana, tarde, oración, alabanza…","id":"Pagi, petang, salat, pujian…","ur":"صبح، شام، نماز، تسبیح…"},"Controleer de verbinding met Home Assistant.":{"en":"Check the connection to Home Assistant.","ar":"تحقق من الاتصال بـ Home Assistant.","fr":"Vérifiez la connexion à Home Assistant.","de":"Prüfe die Verbindung zu Home Assistant.","tr":"Home Assistant bağlantısını kontrol edin.","es":"Comprueba la conexión con Home Assistant.","id":"Periksa koneksi ke Home Assistant.","ur":"Home Assistant سے کنکشن چیک کریں۔"},"Wijzigingen":{"en":"Changes","ar":"التغييرات","fr":"Modifications","de":"Änderungen","tr":"Değişiklikler","es":"Cambios","id":"Perubahan","ur":"تبدیلیاں"},"Vorige versie":{"en":"Previous version","ar":"الإصدار السابق","fr":"Version précédente","de":"Vorherige Version","tr":"Önceki sürüm","es":"Versión anterior","id":"Versi sebelumnya","ur":"پچھلا ورژن"},"Er is geen toelichting bij deze versie.":{"en":"No release notes are available for this version.","ar":"لا توجد ملاحظات لهذا الإصدار.","fr":"Aucune note pour cette version.","de":"Für diese Version gibt es keine Hinweise.","tr":"Bu sürüm için açıklama yok.","es":"No hay notas para esta versión.","id":"Tidak ada catatan untuk versi ini.","ur":"اس ورژن کی تفصیل دستیاب نہیں ہے۔"},"Je hoort de volledige reeks.":{"en":"You will hear the full sequence.","ar":"ستسمع المقطع كاملاً.","fr":"Vous entendrez toute la séquence.","de":"Du hörst die gesamte Abfolge.","tr":"Tüm diziyi dinleyeceksiniz.","es":"Escucharás la secuencia completa.","id":"Anda akan mendengar seluruh rangkaian.","ur":"آپ پوری ترتیب سنیں گے۔"},"Met audio":{"en":"With audio","ar":"مع صوت","fr":"Avec audio","de":"Mit Audio","tr":"Sesli","es":"Con audio","id":"Dengan audio","ur":"آڈیو کے ساتھ"},"Tijdvoorbeeld":{"en":"Time preview","ar":"معاينة الوقت","fr":"Aperçu de l’heure","de":"Zeitvorschau","tr":"Saat önizlemesi","es":"Vista previa de la hora","id":"Pratinjau waktu","ur":"وقت کا پیش منظر"},"Sleep de zon of maan om de tijd te verkennen":{"en":"Drag the sun or moon to explore the day","ar":"اسحب الشمس أو القمر لاستعراض أوقات اليوم","fr":"Faites glisser le soleil ou la lune pour parcourir la journée","de":"Ziehe Sonne oder Mond, um den Tagesverlauf zu erkunden","tr":"Günün akışını görmek için güneşi veya ayı sürükleyin","es":"Arrastra el sol o la luna para recorrer el día","id":"Geser matahari atau bulan untuk menjelajahi waktu dalam sehari","ur":"دن کے مختلف اوقات دیکھنے کے لیے سورج یا چاند کو کھینچیں"},"Terug naar nu":{"en":"Back to now","ar":"العودة إلى الآن","fr":"Revenir à maintenant","de":"Zurück zu jetzt","tr":"Şimdiye dön","es":"Volver al presente","id":"Kembali ke sekarang","ur":"موجودہ وقت پر واپس جائیں"},"Gebedstijd":{"en":"Prayer time","ar":"وقت الصلاة","fr":"Heure de prière","de":"Gebetszeit","tr":"Namaz vakti","es":"Hora de oración","id":"Waktu salat","ur":"نماز کا وقت"},"morgen":{"en":"tomorrow","ar":"غدًا","fr":"demain","de":"morgen","tr":"yarın","es":"mañana","id":"besok","ur":"کل"},"Zonsopkomst":{"en":"Sunrise","ar":"الشروق","fr":"Lever du soleil","de":"Sonnenaufgang","tr":"Güneşin doğuşu","es":"Amanecer","id":"Matahari terbit","ur":"طلوع آفتاب"},"Home Assistant reageert niet. NoorHub probeert opnieuw verbinding te maken.":{"en":"Home Assistant is not responding. NoorHub is reconnecting.","ar":"لا يستجيب Home Assistant. يحاول NoorHub إعادة الاتصال.","fr":"Home Assistant ne répond pas. NoorHub tente de se reconnecter.","de":"Home Assistant antwortet nicht. NoorHub verbindet sich erneut.","tr":"Home Assistant yanıt vermiyor. NoorHub yeniden bağlanmaya çalışıyor.","es":"Home Assistant no responde. NoorHub intenta volver a conectarse.","id":"Home Assistant tidak merespons. NoorHub mencoba menyambung kembali.","ur":"Home Assistant جواب نہیں دے رہا۔ NoorHub دوبارہ جڑنے کی کوشش کر رہا ہے۔"},"Uitzending opnieuw verbinden…":{"en":"Reconnecting to broadcast…","ar":"جارٍ إعادة الاتصال بالبث…","fr":"Reconnexion à la diffusion…","de":"Übertragung wird neu verbunden…","tr":"Yayına yeniden bağlanılıyor…","es":"Reconectando con la transmisión…","id":"Menyambung kembali ke siaran…","ur":"نشریات سے دوبارہ جڑ رہے ہیں…"},"Geen toegang":{"en":"Access denied","ar":"الوصول مرفوض","fr":"Accès refusé","de":"Kein Zugriff","tr":"Erişim reddedildi","es":"Acceso denegado","id":"Akses ditolak","ur":"رسائی نہیں ہے"},"Ramadan Mubarak":{"en":"Ramadan Mubarak","ar":"رمضان مبارك","fr":"Ramadan Moubarak","de":"Ramadan Mubarak","tr":"Hayırlı Ramazanlar","es":"Ramadán Mubarak","id":"Ramadan Mubarak","ur":"رمضان مبارک"},"Iftar over":{"en":"Iftar in","ar":"بقي على الإفطار","fr":"Iftar dans","de":"Iftar in","tr":"İftara kalan","es":"Iftar en","id":"Berbuka dalam","ur":"افطار تک"},"Iftar Mubarak":{"en":"Iftar Mubarak","ar":"إفطار مبارك","fr":"Iftar Moubarak","de":"Iftar Mubarak","tr":"Hayırlı iftarlar","es":"Iftar Mubarak","id":"Selamat berbuka","ur":"افطار مبارک"},"Elke dag":{"en":"Every day","ar":"كل يوم","fr":"Tous les jours","de":"Täglich","tr":"Her gün","es":"Cada día","id":"Setiap hari","ur":"ہر روز"},"Ramadan wekker":{"en":"Ramadan alarm","ar":"منبه رمضان","fr":"Réveil du Ramadan","de":"Ramadan-Wecker","tr":"Ramazan alarmı","es":"Alarma de Ramadán","id":"Alarm Ramadan","ur":"رمضان کا الارم"},"Elke dag van Ramadan":{"en":"Every day of Ramadan","ar":"كل يوم من رمضان","fr":"Chaque jour du Ramadan","de":"Jeden Tag im Ramadan","tr":"Ramazan boyunca her gün","es":"Todos los días de Ramadán","id":"Setiap hari selama Ramadan","ur":"رمضان کے ہر دن"},"Eerste vastendag":{"en":"First day of fasting","ar":"أول يوم صيام","fr":"Premier jour de jeûne","de":"Erster Fastentag","tr":"İlk oruç günü","es":"Primer día de ayuno","id":"Hari pertama puasa","ur":"روزے کا پہلا دن"},"vóór Fajr":{"en":"before Fajr","ar":"قبل الفجر","fr":"avant Fajr","de":"vor Fajr","tr":"sabah namazından önce","es":"antes del Fajr","id":"sebelum Subuh","ur":"فجر سے پہلے"},"Kies eerst speakers.":{"en":"Select speakers first.","ar":"اختر مكبرات الصوت أولًا.","fr":"Sélectionnez d’abord des enceintes.","de":"Wähle zuerst Lautsprecher aus.","tr":"Önce hoparlör seçin.","es":"Selecciona primero los altavoces.","id":"Pilih speaker terlebih dahulu.","ur":"پہلے اسپیکر منتخب کریں۔"},"Activiteiten":{"en":"Activities","ar":"الأنشطة","fr":"Activités","de":"Aktivitäten","tr":"Etkinlikler","es":"Actividades","id":"Aktivitas","ur":"سرگرمیاں"},"Samen actief":{"en":"Active together","ar":"نشاط العائلة","fr":"Ensemble","de":"Gemeinsam aktiv","tr":"Birlikte aktif","es":"En familia","id":"Aktif bersama","ur":"مل کر سرگرم"},"Mijn punten":{"en":"My points","ar":"نقاطي","fr":"Mes points","de":"Meine Punkte","tr":"Puanlarım","es":"Mis puntos","id":"Poin saya","ur":"میرے پوائنٹس"},"Doe mee":{"en":"Join in","ar":"شارك","fr":"Participer","de":"Mitmachen","tr":"Sen de katıl","es":"Participar","id":"Ikut","ur":"شامل ہوں"},"Andere activiteiten":{"en":"Other activities","ar":"أنشطة أخرى","fr":"Autres activités","de":"Weitere Aktivitäten","tr":"Diğer etkinlikler","es":"Otras actividades","id":"Aktivitas lainnya","ur":"دیگر سرگرمیاں"},"Periode":{"en":"Period","ar":"الفترة","fr":"Période","de":"Zeitraum","tr":"Dönem","es":"Periodo","id":"Periode","ur":"مدت"},"Week":{"en":"Week","ar":"الأسبوع","fr":"Semaine","de":"Woche","tr":"Hafta","es":"Semana","id":"Pekan","ur":"ہفتہ"},"Maand":{"en":"Month","ar":"الشهر","fr":"Mois","de":"Monat","tr":"Ay","es":"Mes","id":"Bulan","ur":"مہینہ"},"Totaal":{"en":"Total","ar":"الإجمالي","fr":"Total","de":"Gesamt","tr":"Toplam","es":"Total","id":"Total","ur":"مجموعہ"},"Vandaag":{"en":"Today","ar":"اليوم","fr":"Aujourd’hui","de":"Heute","tr":"Bugün","es":"Hoy","id":"Hari ini","ur":"آج"},"Gisteren":{"en":"Yesterday","ar":"أمس","fr":"Hier","de":"Gestern","tr":"Dün","es":"Ayer","id":"Kemarin","ur":"کل"},"Alle registraties":{"en":"All entries","ar":"جميع التسجيلات","fr":"Toutes les activités","de":"Alle Einträge","tr":"Tüm kayıtlar","es":"Todos los registros","id":"Semua catatan","ur":"تمام اندراجات"},"Bonus":{"en":"Bonus","ar":"مكافأة","fr":"Bonus","de":"Bonus","tr":"Bonus","es":"Bonificación","id":"Bonus","ur":"بونس"},"Stand na deze dag":{"en":"Total through this day","ar":"المجموع حتى هذا اليوم","fr":"Total à cette date","de":"Stand am Tagesende","tr":"Gün sonu toplamı","es":"Total hasta este día","id":"Total hingga hari ini","ur":"اس دن تک کل پوائنٹس"},"Datum onbekend":{"en":"Unknown date","ar":"التاريخ غير معروف","fr":"Date inconnue","de":"Datum unbekannt","tr":"Tarih bilinmiyor","es":"Fecha desconocida","id":"Tanggal tidak diketahui","ur":"تاریخ معلوم نہیں"},"Nog geen punten in deze periode.":{"en":"No points yet for this period.","ar":"لا توجد نقاط في هذه الفترة بعد.","fr":"Aucun point pour cette période.","de":"Noch keine Punkte in diesem Zeitraum.","tr":"Bu dönemde henüz puan yok.","es":"Aún no hay puntos en este periodo.","id":"Belum ada poin dalam periode ini.","ur":"اس مدت میں ابھی کوئی پوائنٹ نہیں۔"},"Meer dagen tonen":{"en":"Show more days","ar":"عرض المزيد من الأيام","fr":"Afficher plus de jours","de":"Weitere Tage anzeigen","tr":"Daha fazla gün göster","es":"Mostrar más días","id":"Tampilkan hari lainnya","ur":"مزید دن دکھائیں"},"Sunnah gevast":{"en":"Voluntary fast","ar":"صيام السنة","fr":"Jeûne surérogatoire","de":"Freiwilliges Fasten","tr":"Sünnet orucu","es":"Ayuno voluntario","id":"Puasa sunah","ur":"سنت روزہ"},"Ramadan gevast":{"en":"Ramadan fast","ar":"صيام رمضان","fr":"Jeûne du Ramadan","de":"Fasten im Ramadan","tr":"Ramazan orucu","es":"Ayuno de Ramadán","id":"Puasa Ramadan","ur":"رمضان کا روزہ"},"Tahajjud gebeden":{"en":"Prayed Tahajjud","ar":"صلاة التهجد","fr":"Prière de tahajjud","de":"Tahajjud gebetet","tr":"Teheccüd namazı","es":"Oración de taháyyud","id":"Salat tahajud","ur":"نماز تہجد"},"Koran gelezen":{"en":"Read Quran","ar":"قراءة القرآن","fr":"Lecture du Coran","de":"Koran gelesen","tr":"Kur’an okuma","es":"Lectura del Corán","id":"Membaca Al-Qur’an","ur":"تلاوت قرآن"},"Koran beluisterd":{"en":"Listened to Quran","ar":"الاستماع للقرآن","fr":"Écoute du Coran","de":"Koran gehört","tr":"Kur’an dinleme","es":"Escucha del Corán","id":"Mendengarkan Al-Qur’an","ur":"قرآن سنا"},"NoorHub Live bekeken":{"en":"Watched NoorHub Live","ar":"مشاهدة NoorHub Live","fr":"Visionnage de NoorHub Live","de":"NoorHub Live angesehen","tr":"NoorHub Live izleme","es":"NoorHub Live visto","id":"Menonton NoorHub Live","ur":"NoorHub Live دیکھا"},"Hadith gelezen":{"en":"Read a hadith","ar":"قراءة حديث","fr":"Lecture d’un hadith","de":"Hadith gelesen","tr":"Hadis okuma","es":"Lectura de un hadiz","id":"Membaca hadis","ur":"حدیث پڑھی"},"Dhikr":{"en":"Dhikr","ar":"ذكر","fr":"Dhikr","de":"Dhikr","tr":"Zikir","es":"Dhikr","id":"Zikir","ur":"ذکر"},"Dua":{"en":"Dua","ar":"دعاء","fr":"Invocation","de":"Dua","tr":"Dua","es":"Súplica","id":"Doa","ur":"دعا"},"Sierah":{"en":"Sirah","ar":"السيرة","fr":"Sîra","de":"Sira","tr":"Siyer","es":"Sira","id":"Sirah","ur":"سیرت"},"Kennisles":{"en":"Lesson","ar":"درس","fr":"Leçon","de":"Lerneinheit","tr":"Ders","es":"Lección","id":"Pelajaran","ur":"سبق"},"Al-Kahf beluisterd":{"en":"Listened to Al-Kahf","ar":"الاستماع لسورة الكهف","fr":"Écoute d’Al-Kahf","de":"Al-Kahf gehört","tr":"Kehf suresini dinleme","es":"Escucha de Al-Kahf","id":"Mendengarkan Al-Kahfi","ur":"سورۃ الکہف سنی"},"Khutbah bijgewoond":{"en":"Attended the khutbah","ar":"حضور الخطبة","fr":"Présence au sermon","de":"Predigt besucht","tr":"Hutbe dinleme","es":"Asistencia al sermón","id":"Menghadiri khotbah","ur":"خطبہ سنا"},"Andere aanbidding":{"en":"Other worship","ar":"عبادة أخرى","fr":"Autre acte d’adoration","de":"Andere Andacht","tr":"Diğer ibadet","es":"Otro acto de adoración","id":"Ibadah lain","ur":"دوسری عبادت"},"Samen Koran lezen":{"en":"Reading Quran together","ar":"قراءة القرآن معًا","fr":"Lecture du Coran en famille","de":"Gemeinsam Koran lesen","tr":"Birlikte Kur’an okuma","es":"Lectura del Corán en familia","id":"Membaca Al-Qur’an bersama","ur":"مل کر قرآن پڑھنا"},"Leesdoel van vandaag":{"en":"Today’s reading goal","ar":"هدف القراءة اليوم","fr":"Objectif de lecture du jour","de":"Heutiges Leseziel","tr":"Bugünün okuma hedefi","es":"Meta de lectura de hoy","id":"Target bacaan hari ini","ur":"آج کی تلاوت کا ہدف"},"Hifz uit het hoofd":{"en":"Recited from memory","ar":"التسميع عن ظهر قلب","fr":"Récitation de mémoire","de":"Auswendig vorgetragen","tr":"Ezberden okuma","es":"Recitación de memoria","id":"Setoran hafalan","ur":"زبانی تلاوت"},"Dhikrdoel bereikt":{"en":"Dhikr goal reached","ar":"تحقيق هدف الذكر","fr":"Objectif de dhikr atteint","de":"Dhikr-Ziel erreicht","tr":"Zikir hedefine ulaşıldı","es":"Meta de dhikr alcanzada","id":"Target zikir tercapai","ur":"ذکر کا ہدف مکمل"},"Adhkarsessie afgerond":{"en":"Completed an adhkar session","ar":"إكمال جلسة الأذكار","fr":"Séance d’adhkar terminée","de":"Adhkar-Einheit abgeschlossen","tr":"Zikir oturumu tamamlandı","es":"Sesión de adhkar completada","id":"Sesi zikir selesai","ur":"اذکار کی نشست مکمل"},"Koran gelezen en geoefend met Hifz":{"en":"Quran reading and Hifz practice","ar":"قراءة القرآن ومراجعة الحفظ","fr":"Lecture du Coran et mémorisation","de":"Koran gelesen und Hifz geübt","tr":"Kur’an okuma ve ezber çalışması","es":"Lectura y memorización del Corán","id":"Membaca dan menghafal Al-Qur’an","ur":"تلاوت اور حفظ کی مشق"},"Hadith, Sierah en kennisles":{"en":"Hadith, Sirah and a lesson","ar":"حديث وسيرة ودرس","fr":"Hadith, sîra et leçon","de":"Hadith, Sira und Lerneinheit","tr":"Hadis, siyer ve ders","es":"Hadiz, sira y lección","id":"Hadis, sirah dan pelajaran","ur":"حدیث، سیرت اور سبق"},"Leesreeks":{"en":"Reading streak","ar":"أيام القراءة المتتالية","fr":"Jours de lecture consécutifs","de":"Leseserie","tr":"Okuma serisi","es":"Racha de lectura","id":"Hari membaca berturut-turut","ur":"تلاوت کا تسلسل"},"Koran, radio & Live":{"en":"Quran, radio & Live","ar":"القرآن والراديو والبث المباشر","fr":"Coran, radio et direct","de":"Koran, Radio und Live","tr":"Kur’an, radyo ve canlı yayın","es":"Corán, radio y directo","id":"Al-Qur’an, radio dan siaran langsung","ur":"قرآن، ریڈیو اور براہ راست نشریات"},"Eerdere luisterbonus":{"en":"Past listening bonus","ar":"مكافأة استماع سابقة","fr":"Ancien bonus d’écoute","de":"Früherer Hörbonus","tr":"Önceki dinleme bonusu","es":"Bonificación de escucha anterior","id":"Bonus mendengarkan terdahulu","ur":"سننے کا سابقہ بونس"},"Eerdere radiobonus":{"en":"Past radio bonus","ar":"مكافأة راديو سابقة","fr":"Ancien bonus radio","de":"Früherer Radiobonus","tr":"Önceki radyo bonusu","es":"Bonificación de radio anterior","id":"Bonus radio terdahulu","ur":"ریڈیو کا سابقہ بونس"},"Eerdere Live-bonus":{"en":"Past Live bonus","ar":"مكافأة بث مباشر سابقة","fr":"Ancien bonus du direct","de":"Früherer Live-Bonus","tr":"Önceki canlı yayın bonusu","es":"Bonificación anterior de directo","id":"Bonus siaran langsung terdahulu","ur":"براہ راست نشریات کا سابقہ بونس"},"Wudu-oefening":{"en":"Wudu practice","ar":"تدريب الوضوء","fr":"Exercice d’ablutions","de":"Wudu-Übung","tr":"Abdest alıştırması","es":"Práctica de ablución","id":"Latihan wudu","ur":"وضو کی مشق"},"Gebedsoefening":{"en":"Prayer practice","ar":"تدريب الصلاة","fr":"Exercice de prière","de":"Gebetsübung","tr":"Namaz alıştırması","es":"Práctica de oración","id":"Latihan salat","ur":"نماز کی مشق"},"Gebedsbonus":{"en":"Prayer bonus","ar":"مكافأة الصلاة","fr":"Bonus de prière","de":"Gebetsbonus","tr":"Namaz bonusu","es":"Bonificación de oración","id":"Bonus salat","ur":"نماز کا بونس"},"Maandag / donderdag":{"en":"Monday / Thursday","ar":"الاثنين / الخميس","fr":"Lundi / jeudi","de":"Montag / Donnerstag","tr":"Pazartesi / perşembe","es":"Lunes / jueves","id":"Senin / Kamis","ur":"پیر / جمعرات"},"Ramadanreeks":{"en":"Ramadan fasting streak","ar":"أيام صيام رمضان المتتالية","fr":"Jeûnes consécutifs du Ramadan","de":"Fastenserie im Ramadan","tr":"Ardışık Ramazan oruçları","es":"Días de ayuno consecutivos en Ramadán","id":"Puasa Ramadan berturut-turut","ur":"رمضان کے مسلسل روزے"},"Gezinstotaal":{"en":"Family total","ar":"مجموع العائلة","fr":"Total familial","de":"Familienpunkte","tr":"Aile toplamı","es":"Total familiar","id":"Total keluarga","ur":"خاندان کا مجموعہ"},"Vasten":{"en":"Fasting","ar":"الصيام","fr":"Jeûne","de":"Fasten","tr":"Oruç","es":"Ayuno","id":"Puasa","ur":"روزہ"},"Je gezin ziet het klassement en zeven dagen lang per persoon de dagscore en maximaal twee activiteiten per dag.":{"en":"Your family sees the rankings and, for seven days, each person’s daily score and up to two activities per day.","ar":"ترى أسرتك الترتيب ونقاط كل فرد ونشاطين على الأكثر يوميًا لمدة سبعة أيام.","fr":"Votre famille voit le classement et, pendant sept jours, le score quotidien et jusqu’à deux activités par personne et par jour.","de":"Deine Familie sieht die Rangliste und sieben Tage lang pro Person die Tagespunkte und bis zu zwei Aktivitäten pro Tag.","tr":"Ailen sıralamayı ve yedi gün boyunca kişi başına günlük puanı ve günde en fazla iki etkinliği görür.","es":"Tu familia ve la clasificación y, durante siete días, los puntos diarios y hasta dos actividades al día por persona.","id":"Keluarga melihat peringkat serta skor harian dan hingga dua aktivitas per orang per hari selama tujuh hari.","ur":"گھر والے درجہ بندی اور سات دن تک ہر فرد کے روزانہ پوائنٹس اور روزانہ زیادہ سے زیادہ دو سرگرمیاں دیکھ سکتے ہیں۔"},"De biografie van de profeet Mohammed ﷺ in 33 lessen":{"en":"The life of the Prophet Muhammad ﷺ in 33 lessons","ar":"سيرة النبي محمد ﷺ في 33 درسًا","fr":"La vie du prophète Muhammad ﷺ en 33 leçons","de":"Das Leben des Propheten Muhammad ﷺ in 33 Lektionen","tr":"33 derste Hz. Muhammed’in ﷺ hayatı","es":"La vida del profeta Muhammad ﷺ en 33 lecciones","id":"Kehidupan Nabi Muhammad ﷺ dalam 33 pelajaran","ur":"نبی محمد ﷺ کی سیرت کے 33 اسباق"},"De Sierah-lessen zijn niet beschikbaar.":{"en":"The Sirah lessons are unavailable.","ar":"دروس السيرة غير متاحة.","fr":"Les leçons de Sîra sont indisponibles.","de":"Die Sira-Lektionen sind nicht verfügbar.","tr":"Siyer dersleri kullanılamıyor.","es":"Las lecciones de Sira no están disponibles.","id":"Pelajaran Sirah tidak tersedia.","ur":"سیرت کے اسباق دستیاب نہیں ہیں۔"},"Het leven van de profeet Mohammed ﷺ":{"en":"The life of the Prophet Muhammad ﷺ","ar":"حياة النبي محمد ﷺ","fr":"La vie du prophète Muhammad ﷺ","de":"Das Leben des Propheten Muhammad ﷺ","tr":"Hz. Muhammed’in ﷺ hayatı","es":"La vida del profeta Muhammad ﷺ","id":"Kehidupan Nabi Muhammad ﷺ","ur":"نبی محمد ﷺ کی سیرت"},"Gelezen lessen":{"en":"Lessons read","ar":"الدروس المقروءة","fr":"Leçons lues","de":"Gelesene Lektionen","tr":"Okunan dersler","es":"Lecciones leídas","id":"Pelajaran yang sudah dibaca","ur":"پڑھے گئے اسباق"},"Kennisvraag":{"en":"Knowledge check","ar":"اختبر معلوماتك","fr":"Question de connaissance","de":"Wissensfrage","tr":"Bilgi sorusu","es":"Pregunta de repaso","id":"Uji pemahaman","ur":"معلوماتی سوال"},"Bekijk het antwoord":{"en":"Show answer","ar":"عرض الإجابة","fr":"Voir la réponse","de":"Antwort anzeigen","tr":"Cevabı göster","es":"Ver respuesta","id":"Lihat jawaban","ur":"جواب دیکھیں"},"Denk verder":{"en":"Reflect on this","ar":"للتأمل","fr":"Pour approfondir","de":"Zum Nachdenken","tr":"Düşünelim","es":"Para reflexionar","id":"Mari renungkan","ur":"غور و فکر"},"Bekijk de uitleg":{"en":"Show explanation","ar":"عرض الشرح","fr":"Voir l’explication","de":"Erklärung anzeigen","tr":"Açıklamayı göster","es":"Ver explicación","id":"Lihat penjelasan","ur":"وضاحت دیکھیں"},"Verwijder uit favorieten":{"en":"Remove from favorites","ar":"إزالة من المفضلة","fr":"Retirer des favoris","de":"Aus Favoriten entfernen","tr":"Favorilerden çıkar","es":"Quitar de favoritos","id":"Hapus dari favorit","ur":"پسندیدہ سے ہٹائیں"},"Bewaar als favoriet":{"en":"Add to favorites","ar":"إضافة إلى المفضلة","fr":"Ajouter aux favoris","de":"Zu Favoriten hinzufügen","tr":"Favorilere ekle","es":"Añadir a favoritos","id":"Tambahkan ke favorit","ur":"پسندیدہ میں شامل کریں"},"Passage":{"en":"Passage","ar":"المقطع","fr":"Passage","de":"Abschnitt","tr":"Bölüm","es":"Pasaje","id":"Bagian","ur":"اقتباس"},"Bronnen bij deze passage":{"en":"Sources for this passage","ar":"مصادر هذا المقطع","fr":"Sources de ce passage","de":"Quellen zu diesem Abschnitt","tr":"Bu bölümün kaynakları","es":"Fuentes de este pasaje","id":"Sumber bagian ini","ur":"اس اقتباس کے حوالے"},"Markeer als ongelezen":{"en":"Mark as unread","ar":"تحديد كغير مقروء","fr":"Marquer comme non lue","de":"Als ungelesen markieren","tr":"Okunmadı olarak işaretle","es":"Marcar como no leída","id":"Tandai belum dibaca","ur":"غیر مطالعہ شدہ قرار دیں"},"Markeer als gelezen":{"en":"Mark as read","ar":"تحديد كمقروء","fr":"Marquer comme lue","de":"Als gelesen markieren","tr":"Okundu olarak işaretle","es":"Marcar como leída","id":"Tandai sudah dibaca","ur":"پڑھا ہوا قرار دیں"},"Naar lesoverzicht":{"en":"All lessons","ar":"فهرس الدروس","fr":"Liste des leçons","de":"Zur Übersicht","tr":"Ders listesi","es":"Lista de lecciones","id":"Daftar pelajaran","ur":"اسباق کی فہرست"},"Vorige passage":{"en":"Previous passage","ar":"المقطع السابق","fr":"Passage précédent","de":"Voriger Abschnitt","tr":"Önceki bölüm","es":"Pasaje anterior","id":"Bagian sebelumnya","ur":"پچھلا اقتباس"},"Volgende passage":{"en":"Next passage","ar":"المقطع التالي","fr":"Passage suivant","de":"Nächster Abschnitt","tr":"Sonraki bölüm","es":"Siguiente pasaje","id":"Bagian berikutnya","ur":"اگلا اقتباس"},"Gelezen":{"en":"Read","ar":"مقروء","fr":"Lues","de":"Gelesen","tr":"Okunanlar","es":"Leídas","id":"Sudah dibaca","ur":"پڑھے گئے"},"Favoriet":{"en":"Favorite","ar":"مفضّل","fr":"Favori","de":"Favorit","tr":"Favori","es":"Favorito","id":"Favorit","ur":"پسندیدہ"},"Je was bij les":{"en":"Last lesson","ar":"آخر درس قرأته","fr":"Dernière leçon","de":"Zuletzt gelesen · Lektion","tr":"Son okuduğun ders","es":"Última lección","id":"Pelajaran terakhir","ur":"آخری سبق"},"Les van de dag":{"en":"Lesson of the day","ar":"درس اليوم","fr":"Leçon du jour","de":"Lektion des Tages","tr":"Günün dersi","es":"Lección del día","id":"Pelajaran hari ini","ur":"آج کا سبق"},"Lees de dagles":{"en":"Read today’s lesson","ar":"اقرأ درس اليوم","fr":"Lire la leçon du jour","de":"Heutige Lektion lesen","tr":"Günün dersini oku","es":"Leer la lección de hoy","id":"Baca pelajaran hari ini","ur":"آج کا سبق پڑھیں"},"Zoek op onderwerp":{"en":"Search by topic","ar":"ابحث حسب الموضوع","fr":"Rechercher par thème","de":"Nach Thema suchen","tr":"Konuya göre ara","es":"Buscar por tema","id":"Cari berdasarkan topik","ur":"موضوع تلاش کریں"},"Bijvoorbeeld Mekka, Medina of de hidjra":{"en":"Try Mecca, Medina or the Hijra","ar":"مثل مكة أو المدينة أو الهجرة","fr":"La Mecque, Médine ou l’hégire","de":"Zum Beispiel Mekka, Medina oder Hidschra","tr":"Örneğin Mekke, Medine veya hicret","es":"La Meca, Medina o la hégira","id":"Misalnya Makkah, Madinah atau hijrah","ur":"مثلاً مکہ، مدینہ یا ہجرت"},"Alle lessen":{"en":"All lessons","ar":"كل الدروس","fr":"Toutes les leçons","de":"Alle Lektionen","tr":"Tüm dersler","es":"Todas las lecciones","id":"Semua pelajaran","ur":"تمام اسباق"},"Lessen in chronologische volgorde":{"en":"Lessons in chronological order","ar":"الدروس بالترتيب الزمني","fr":"Leçons par ordre chronologique","de":"Lektionen in zeitlicher Reihenfolge","tr":"Kronolojik sırayla dersler","es":"Lecciones en orden cronológico","id":"Pelajaran sesuai urutan waktu","ur":"تاریخی ترتیب سے اسباق"},"Geen lessen gevonden.":{"en":"No lessons found.","ar":"لم يُعثر على دروس.","fr":"Aucune leçon trouvée.","de":"Keine Lektionen gefunden.","tr":"Ders bulunamadı.","es":"No se encontraron lecciones.","id":"Pelajaran tidak ditemukan.","ur":"کوئی سبق نہیں ملا۔"},"Verder lezen over de Sierah":{"en":"Further reading on the Sirah","ar":"للمزيد عن السيرة","fr":"Pour en savoir plus sur la Sîra","de":"Mehr zur Sira","tr":"Siyer hakkında daha fazla bilgi","es":"Más sobre la sira","id":"Bacaan tambahan tentang sirah","ur":"سیرت کے مزید مطالعے کے لیے"},"Uitgebreide concepteditie":{"en":"Extended draft","ar":"مسودة موسعة","fr":"Version provisoire enrichie","de":"Erweiterter Entwurf","tr":"Genişletilmiş taslak","es":"Borrador ampliado","id":"Draf yang diperluas","ur":"توسیع شدہ مسودہ"},"Home Assistant herstarten":{"en":"Restart Home Assistant","ar":"إعادة تشغيل Home Assistant","fr":"Redémarrer Home Assistant","de":"Home Assistant neu starten","tr":"Home Assistant’ı yeniden başlat","es":"Reiniciar Home Assistant","id":"Mulai ulang Home Assistant","ur":"Home Assistant دوبارہ شروع کریں"},"Home Assistant nu herstarten? Automatiseringen worden kort onderbroken.":{"en":"Restart Home Assistant now? Automations will pause briefly.","ar":"هل تريد إعادة تشغيل Home Assistant الآن؟ ستتوقف الأتمتة لفترة وجيزة.","fr":"Redémarrer Home Assistant maintenant ? Les automatisations seront brièvement interrompues.","de":"Home Assistant jetzt neu starten? Automatisierungen werden kurz unterbrochen.","tr":"Home Assistant şimdi yeniden başlatılsın mı? Otomasyonlar kısa süreliğine duracak.","es":"¿Reiniciar Home Assistant ahora? Las automatizaciones se interrumpirán brevemente.","id":"Mulai ulang Home Assistant sekarang? Otomasi akan berhenti sebentar.","ur":"کیا ابھی Home Assistant دوبارہ شروع کریں؟ خودکار کام تھوڑی دیر کے لیے رک جائیں گے۔"},"Blij met NoorHub?":{"en":"Love NoorHub?","ar":"هل أعجبك NoorHub؟","fr":"NoorHub vous plaît ?","de":"Dir gefällt NoorHub?","tr":"NoorHub’ı beğendiniz mi?","es":"¿Te gusta NoorHub?","id":"Suka NoorHub?","ur":"کیا آپ کو NoorHub پسند ہے؟"},"Help meer moslimgezinnen NoorHub te ontdekken.":{"en":"Help more Muslim families discover NoorHub.","ar":"ساعد المزيد من الأُسر المسلمة على اكتشاف NoorHub.","fr":"Aidez d’autres familles musulmanes à découvrir NoorHub.","de":"Hilf weiteren muslimischen Familien, NoorHub zu entdecken.","tr":"Daha fazla Müslüman ailenin NoorHub’ı keşfetmesine yardımcı olun.","es":"Ayuda a más familias musulmanas a descubrir NoorHub.","id":"Bantu lebih banyak keluarga Muslim mengenal NoorHub.","ur":"مزید مسلمان گھرانوں تک NoorHub پہنچانے میں ہماری مدد کریں۔"},"Geef ons een ster op GitHub!":{"en":"Give us a star on GitHub!","ar":"امنحنا نجمة على GitHub!","fr":"Donnez-nous une étoile sur GitHub !","de":"Gib uns einen Stern auf GitHub!","tr":"GitHub’da bize bir yıldız verin!","es":"¡Danos una estrella en GitHub!","id":"Beri kami bintang di GitHub!","ur":"GitHub پر ہمیں ایک ستارہ دیں!"},"Meld een bug of verbetering":{"en":"Report a bug or suggest an improvement","ar":"أبلغ عن خلل أو اقترح تحسينًا","fr":"Signaler un bug ou proposer une amélioration","de":"Fehler melden oder Verbesserung vorschlagen","tr":"Hata bildirin veya iyileştirme önerin","es":"Informar de un error o sugerir una mejora","id":"Laporkan bug atau usulkan perbaikan","ur":"خرابی کی اطلاع دیں یا بہتری تجویز کریں"},"Klassiek":{"en":"Classic","ar":"كلاسيكي","fr":"Classique","de":"Klassisch","tr":"Klasik","es":"Clásico","id":"Klasik","ur":"روایتی"},"Lijnkunst":{"en":"Line art","ar":"فن الخطوط","fr":"Dessin au trait","de":"Linienkunst","tr":"Çizgi sanatı","es":"Dibujo lineal","id":"Seni garis","ur":"خطی فن"},"Licht en schaduw":{"en":"Light and shadow","ar":"الضوء والظل","fr":"Ombre et lumière","de":"Licht und Schatten","tr":"Işık ve gölge","es":"Luz y sombra","id":"Cahaya dan bayangan","ur":"روشنی اور سایہ"},"Uitvergroot":{"en":"Close-up","ar":"عن قرب","fr":"Gros plan","de":"Nahaufnahme","tr":"Yakın plan","es":"Primer plano","id":"Tampilan dekat","ur":"قریبی منظر"},"Arabische namen":{"en":"Arabic names","ar":"أسماء عربية","fr":"Noms arabes","de":"Arabische Namen","tr":"Arapça adlar","es":"Nombres árabes","id":"Nama Arab","ur":"عربی نام"},"Goudwerk":{"en":"Goldwork","ar":"زخرفة ذهبية","fr":"Dorures","de":"Goldverzierung","tr":"Altın süsleme","es":"Dorado","id":"Hiasan emas","ur":"سنہری نقش و نگار"},"Zonneboog":{"en":"Sun arc","ar":"قوس الشمس","fr":"Courbe solaire","de":"Sonnenbogen","tr":"Güneş yayı","es":"Arco solar","id":"Busur matahari","ur":"سورج کی قوس"},"Zendervensters":{"en":"Station windows","ar":"نوافذ المحطات","fr":"Fenêtres des stations","de":"Senderfenster","tr":"İstasyon pencereleri","es":"Ventanas de emisoras","id":"Jendela stasiun","ur":"اسٹیشن کی جھلکیاں"},"Moduleheaders":{"en":"Module headers","ar":"ترويسات الوحدات","fr":"En-têtes des modules","de":"Modulkopfzeilen","tr":"Modül başlıkları","es":"Encabezados de módulos","id":"Header modul","ur":"ماڈیول کے عنوانات"},"Kaartweergave":{"en":"Card layout","ar":"عرض البطاقة","fr":"Affichage de la carte","de":"Kartenansicht","tr":"Kart görünümü","es":"Vista de la tarjeta","id":"Tampilan kartu","ur":"کارڈ کا انداز"},"Eén stijl voor alle modules van dit profiel.":{"en":"One style for every module in this profile.","ar":"نمط واحد لجميع وحدات هذا الملف الشخصي.","fr":"Un seul style pour tous les modules de ce profil.","de":"Ein Stil für alle Module dieses Profils.","tr":"Bu profildeki tüm modüller için tek stil.","es":"Un estilo para todos los módulos de este perfil.","id":"Satu gaya untuk semua modul di profil ini.","ur":"اس پروفائل کے تمام ماڈیول کے لیے ایک انداز۔"},"Voorbeeld bekijken is gratis. Opslaan kan met Plus of Family.":{"en":"Preview for free. Save with Plus or Family.","ar":"المعاينة مجانية. يتطلب الحفظ اشتراك Plus أو Family.","fr":"Aperçu gratuit. Enregistrez avec Plus ou Family.","de":"Kostenlose Vorschau. Speichern mit Plus oder Family.","tr":"Önizleme ücretsiz. Kaydetmek için Plus veya Family gerekir.","es":"Vista previa gratuita. Guarda con Plus o Family.","id":"Pratinjau gratis. Simpan dengan Plus atau Family.","ur":"پیش نظارہ مفت ہے۔ محفوظ کرنے کے لیے Plus یا Family درکار ہے۔"},"Deze weergave vereist Plus of Family.":{"en":"This layout requires Plus or Family.","ar":"يتطلب هذا العرض اشتراك Plus أو Family.","fr":"Cet affichage nécessite Plus ou Family.","de":"Diese Ansicht erfordert Plus oder Family.","tr":"Bu görünüm için Plus veya Family gerekir.","es":"Esta vista requiere Plus o Family.","id":"Tampilan ini memerlukan Plus atau Family.","ur":"اس انداز کے لیے Plus یا Family درکار ہے۔"},"Maan boven de stad":{"en":"Moon over the city","ar":"القمر فوق المدينة","fr":"Lune sur la ville","de":"Mond über der Stadt","tr":"Şehrin üzerinde ay","es":"Luna sobre la ciudad","id":"Bulan di atas kota","ur":"شہر کے اوپر چاند"},"Maanwiel":{"en":"Moon wheel","ar":"عجلة القمر","fr":"Roue lunaire","de":"Mondrad","tr":"Ay çarkı","es":"Rueda lunar","id":"Roda bulan","ur":"قمری پہیہ"},"5 extra headerstijlen":{"en":"5 additional header styles","ar":"5 أنماط إضافية للترويسات","fr":"5 styles d’en-tête supplémentaires","de":"5 zusätzliche Kopfzeilenstile","tr":"5 ek başlık stili","es":"5 estilos de encabezado adicionales","id":"5 gaya header tambahan","ur":"ہیڈر کے 5 اضافی انداز"},"Voorbeeld":{"en":"Preview","ar":"معاينة","fr":"Aperçu","de":"Vorschau","tr":"Önizleme","es":"Vista previa","id":"Pratinjau","ur":"پیش منظر"},"Kies een Plus-weergave voor een voorbeeld. Klassiek blijft actief.":{"en":"Select a Plus layout to preview it. Classic stays active.","ar":"اختر تصميمًا من Plus لمعاينته. يظل التصميم الكلاسيكي مفعّلًا.","fr":"Sélectionnez un affichage Plus pour en voir un aperçu. L’affichage classique reste actif.","de":"Wähle eine Plus-Ansicht für die Vorschau. Die klassische Ansicht bleibt aktiv.","tr":"Önizleme için bir Plus görünümü seçin. Klasik görünüm etkin kalır.","es":"Elige un diseño Plus para ver una vista previa. El diseño clásico sigue activo.","id":"Pilih tampilan Plus untuk melihat pratinjau. Tampilan klasik tetap aktif.","ur":"پیش منظر کے لیے Plus کا کوئی انداز منتخب کریں۔ کلاسیکی انداز فعال رہے گا۔"},"De maan boven de stad verandert mee met de gekozen datum.":{"en":"The moon above the city changes with the selected date.","ar":"يتغيّر القمر فوق المدينة حسب التاريخ المحدد.","fr":"La lune au-dessus de la ville change selon la date choisie.","de":"Der Mond über der Stadt verändert sich mit dem gewählten Datum.","tr":"Şehrin üzerindeki ay seçtiğiniz tarihe göre değişir.","es":"La luna sobre la ciudad cambia según la fecha seleccionada.","id":"Bulan di atas kota berubah sesuai tanggal yang dipilih.","ur":"شہر کے اوپر چاند منتخب تاریخ کے ساتھ بدلتا ہے۔"},"De dagen staan in een cirkel rond de maan. De agenda toont bijzondere dagen.":{"en":"The days form a circle around the moon. The agenda highlights special dates.","ar":"تنتظم الأيام في دائرة حول القمر، ويعرض الجدول المناسبات المميزة.","fr":"Les jours entourent la lune. L’agenda présente les dates importantes.","de":"Die Tage bilden einen Kreis um den Mond. Die Übersicht zeigt besondere Tage.","tr":"Günler ayın etrafında bir çember oluşturur. Ajandada özel günler gösterilir.","es":"Los días rodean la luna. La agenda destaca las fechas especiales.","id":"Hari-hari tersusun melingkari bulan. Agenda menampilkan tanggal istimewa.","ur":"دن چاند کے گرد دائرے میں نظر آتے ہیں۔ فہرست میں خاص دن دکھائے جاتے ہیں۔"},"Met Plus kun je de zon of maan langs de boog slepen om de gebedstijden te verkennen.":{"en":"With Plus, drag the sun or moon along the arc to explore prayer times.","ar":"مع Plus، يمكنك سحب الشمس أو القمر على طول القوس لاستكشاف أوقات الصلاة.","fr":"Avec Plus, faites glisser le soleil ou la lune sur l’arc pour explorer les horaires de prière.","de":"Mit Plus kannst du Sonne oder Mond über den Bogen ziehen, um die Gebetszeiten zu erkunden.","tr":"Plus ile namaz vakitlerini görmek için güneşi veya ayı yay boyunca sürükleyebilirsiniz.","es":"Con Plus, desliza el sol o la luna por el arco para explorar los horarios de oración.","id":"Dengan Plus, geser matahari atau bulan di sepanjang lengkungan untuk melihat waktu salat.","ur":"Plus کے ساتھ نماز کے اوقات دیکھنے کے لیے سورج یا چاند کو قوس پر گھسیٹیں۔"},"Elke zender heeft een eigen landschap. De golfvorm toont de voortgang van de recitatie.":{"en":"Each station has its own landscape. The waveform shows how far the recitation has progressed.","ar":"لكل محطة مشهدها الخاص. يوضّح شكل الموجة مدى تقدّم التلاوة.","fr":"Chaque station a son propre paysage. La forme d’onde indique la progression de la récitation.","de":"Jeder Sender hat seine eigene Landschaft. Die Wellenform zeigt den Fortschritt der Rezitation.","tr":"Her istasyonun kendi manzarası vardır. Dalga biçimi tilavetin ilerleyişini gösterir.","es":"Cada emisora tiene su propio paisaje. La onda muestra el progreso de la recitación.","id":"Setiap stasiun memiliki pemandangan tersendiri. Gelombang suara menunjukkan kemajuan tilawah.","ur":"ہر اسٹیشن کا اپنا منظر ہے۔ صوتی لہر تلاوت کی پیش رفت دکھاتی ہے۔"},"Moduleweergaven":{"en":"Module layouts","ar":"طرق عرض الوحدات","fr":"Affichage des modules","de":"Modulansichten","tr":"Modül görünümleri","es":"Diseños de los módulos","id":"Tampilan modul","ur":"ماڈیول کے انداز"},"Je keuze wordt direct opgeslagen voor dit profiel.":{"en":"Your choice is saved immediately for this profile.","ar":"يُحفظ اختيارك فورًا لهذا الملف الشخصي.","fr":"Votre choix est enregistré immédiatement pour ce profil.","de":"Deine Auswahl wird sofort für dieses Profil gespeichert.","tr":"Seçiminiz bu profil için hemen kaydedilir.","es":"Tu elección se guarda de inmediato para este perfil.","id":"Pilihan Anda langsung disimpan untuk profil ini.","ur":"آپ کا انتخاب اس پروفائل کے لیے فوراً محفوظ ہو جاتا ہے۔"},"De olijfroute":{"en":"Olive trail","ar":"درب الزيتون","fr":"Le sentier des oliviers","de":"Der Olivenweg","tr":"Zeytin yolu","es":"La ruta de los olivos","id":"Jalur zaitun","ur":"زیتون کی راہ"},"Reciteur Al-Kahf":{"en":"Al-Kahf reciter","ar":"قارئ سورة الكهف","fr":"Récitateur d’Al-Kahf","de":"Rezitator von Al-Kahf","tr":"Kehf suresini okuyan","es":"Recitador de Al-Kahf","id":"Qari Al-Kahfi","ur":"سورۃ الکہف کے قاری"},"Tik op Al-Kahf of Jumu’ah om de datum van dat moment te zien.":{"en":"Tap Al-Kahf or Jumu’ah to see its date.","ar":"اضغط على الكهف أو الجمعة لعرض التاريخ.","fr":"Touchez Al-Kahf ou la prière du vendredi pour afficher la date.","de":"Tippe auf Al-Kahf oder das Freitagsgebet, um das Datum zu sehen.","tr":"Tarihi görmek için Kehf veya Cuma üzerine dokun.","es":"Toca Al-Kahf o la oración del viernes para ver su fecha.","id":"Ketuk Al-Kahfi atau salat Jumat untuk melihat tanggalnya.","ur":"تاریخ دیکھنے کے لیے الکہف یا جمعہ پر ٹیپ کریں۔"},"Gebedsplek":{"en":"Prayer space","ar":"مكان الصلاة","fr":"Espace de prière","de":"Gebetsplatz","tr":"Namaz alanı","es":"Espacio de oración","id":"Tempat salat","ur":"نماز کی جگہ"},"Mijn Tahajjud":{"en":"My Tahajjud","ar":"تهجدي","fr":"Mon tahajjud","de":"Mein Tahajjud","tr":"Teheccüdüm","es":"Mi tahajjud","id":"Tahajud saya","ur":"میرا تہجد"},"Tahajjud":{"en":"Tahajjud","ar":"التهجد","fr":"Tahajjud","de":"Tahajjud","tr":"Teheccüd","es":"Tahajjud","id":"Tahajud","ur":"تہجد"},"Wudu":{"en":"Wudu","ar":"الوضوء","fr":"Ablutions","de":"Gebetswaschung","tr":"Abdest","es":"Ablución","id":"Wudu","ur":"وضو"},"Mijn indeling":{"en":"My schedule","ar":"جدولي","fr":"Mon programme","de":"Mein Ablauf","tr":"Programım","es":"Mi horario","id":"Jadwal saya","ur":"میرا منصوبہ"},"Weekritme":{"en":"Weekly schedule","ar":"الجدول الأسبوعي","fr":"Rythme hebdomadaire","de":"Wochenplan","tr":"Haftalık plan","es":"Horario semanal","id":"Jadwal mingguan","ur":"ہفتہ وار معمول"},"Werkdagen":{"en":"Weekdays","ar":"أيام العمل","fr":"En semaine","de":"Mo. bis Fr.","tr":"Hafta içi","es":"Entre semana","id":"Hari kerja","ur":"پیر تا جمعہ"},"Weekend":{"en":"Weekend","ar":"عطلة نهاية الأسبوع","fr":"Week-end","de":"Wochenende","tr":"Hafta sonu","es":"Fin de semana","id":"Akhir pekan","ur":"ہفتے کا اختتام"},"Rustweergave":{"en":"Quiet view","ar":"وضع السكينة","fr":"Mode calme","de":"Ruheansicht","tr":"Sade görünüm","es":"Vista tranquila","id":"Tampilan tenang","ur":"پرسکون منظر"},"Voorstel":{"en":"Suggestion","ar":"اقتراح","fr":"Suggestion","de":"Vorschlag","tr":"Öneri","es":"Propuesta","id":"Saran","ur":"تجویز"},"Pas na opslaan geldt dit weekritme.":{"en":"This schedule takes effect when you save it.","ar":"يُطبّق هذا الجدول بعد حفظه.","fr":"Ce programme prend effet après enregistrement.","de":"Dieser Wochenplan gilt erst nach dem Speichern.","tr":"Bu plan kaydedildikten sonra geçerli olur.","es":"Este horario se aplica al guardarlo.","id":"Jadwal ini berlaku setelah disimpan.","ur":"یہ معمول محفوظ کرنے کے بعد لاگو ہوگا۔"},"Kies minimaal één weekdag.":{"en":"Select at least one day.","ar":"اختر يومًا واحدًا على الأقل.","fr":"Sélectionnez au moins un jour.","de":"Wähle mindestens einen Tag aus.","tr":"En az bir gün seçin.","es":"Elige al menos un día.","id":"Pilih minimal satu hari.","ur":"کم از کم ایک دن منتخب کریں۔"},"Kies een geldige tijd":{"en":"Choose a valid time","ar":"اختر وقتًا صحيحًا","fr":"Choisissez une heure valide","de":"Wähle eine gültige Uhrzeit","tr":"Geçerli bir saat seçin","es":"Elige una hora válida","id":"Pilih waktu yang valid","ur":"درست وقت منتخب کریں"},"Ongeldige nachtindeling":{"en":"Invalid night schedule","ar":"جدول الليل غير صالح","fr":"Programme de nuit invalide","de":"Ungültiger Nachtplan","tr":"Geçersiz gece planı","es":"Horario nocturno no válido","id":"Jadwal malam tidak valid","ur":"رات کا منصوبہ درست نہیں"},"Geen passende nacht bekend. De hele indeling moet binnen het laatste derde vallen.":{"en":"No matching night found. The full schedule must fit in the last third of the night.","ar":"لم نجد ليلة مناسبة. يجب أن يكون الجدول كله ضمن الثلث الأخير من الليل.","fr":"Aucune nuit ne convient. Tout le programme doit tenir dans le dernier tiers de la nuit.","de":"Keine passende Nacht gefunden. Der gesamte Ablauf muss im letzten Nachtdrittel liegen.","tr":"Uygun gece bulunamadı. Tüm plan gecenin son üçte birine sığmalı.","es":"No se encontró una noche adecuada. Todo el plan debe caber en el último tercio de la noche.","id":"Belum ada malam yang cocok. Seluruh jadwal harus berada dalam sepertiga malam terakhir.","ur":"کوئی موزوں رات نہیں ملی۔ پورا منصوبہ رات کے آخری تہائی حصے میں ہونا چاہیے۔"},"Weekritme verwijderen":{"en":"Remove weekly schedule","ar":"حذف الجدول الأسبوعي","fr":"Supprimer le programme hebdomadaire","de":"Wochenplan entfernen","tr":"Haftalık planı kaldır","es":"Eliminar horario semanal","id":"Hapus jadwal mingguan","ur":"ہفتہ وار معمول حذف کریں"},"Hiermee gaat ook de wekker uit.":{"en":"This also turns off the alarm.","ar":"سيؤدي هذا أيضًا إلى إيقاف المنبه.","fr":"Le réveil sera également désactivé.","de":"Dabei wird auch der Wecker ausgeschaltet.","tr":"Bu işlem alarmı da kapatır.","es":"Esto también desactiva la alarma.","id":"Alarm juga akan dinonaktifkan.","ur":"اس سے الارم بھی بند ہو جائے گا۔"},"15 gratis modules voor dagelijks gebruik":{"en":"15 free modules for everyday use","ar":"15 وحدة مجانية للاستخدام اليومي","fr":"15 modules gratuits au quotidien","de":"15 kostenlose Module für den Alltag","tr":"Günlük kullanım için 15 ücretsiz modül","es":"15 módulos gratuitos para el día a día","id":"15 modul gratis untuk sehari-hari","ur":"روزمرہ استعمال کے لیے 15 مفت ماڈیول"},"23 modules · Basic plus 8 extra voor één profiel":{"en":"23 modules · Basic plus 8 more for one profile","ar":"23 وحدة · Basic و8 وحدات إضافية لملف واحد","fr":"23 modules · Basic et 8 modules de plus pour un profil","de":"23 Module · Basic und 8 weitere für ein Profil","tr":"23 modül · Basic ve bir profil için 8 ek modül","es":"23 módulos · Basic y 8 más para un perfil","id":"23 modul · Basic dan 8 modul tambahan untuk satu profil","ur":"23 ماڈیول · Basic کے ساتھ ایک پروفائل کے لیے 8 اضافی ماڈیول"},"29 modules · Plus voor alle profielen en 6 extra modules":{"en":"29 modules · Plus for every profile and 6 more modules","ar":"29 وحدة · Plus لجميع الملفات و6 وحدات إضافية","fr":"29 modules · Plus pour tous les profils et 6 modules de plus","de":"29 Module · Plus für alle Profile und 6 weitere Module","tr":"29 modül · Tüm profillere Plus ve 6 ek modül","es":"29 módulos · Plus para todos los perfiles y 6 módulos más","id":"29 modul · Plus untuk semua profil dan 6 modul tambahan","ur":"29 ماڈیول · تمام پروفائلز کے لیے Plus اور 6 اضافی ماڈیول"},"Kies dit profiel voor Plus":{"en":"Use Plus with this profile","ar":"اختيار هذا الملف لاشتراك Plus","fr":"Attribuer Plus à ce profil","de":"Plus diesem Profil zuweisen","tr":"Plus için bu profili seç","es":"Asignar Plus a este perfil","id":"Pilih profil ini untuk Plus","ur":"Plus کے لیے یہ پروفائل منتخب کریں"},"Eerder gratis functies blijven beschikbaar op deze installatie.":{"en":"Previously free features remain available on this installation.","ar":"تظلّ المزايا المجانية السابقة متاحة على هذا التثبيت.","fr":"Les fonctions auparavant gratuites restent accessibles sur cette installation.","de":"Bisher kostenlose Funktionen bleiben auf dieser Installation verfügbar.","tr":"Önceden ücretsiz olan özellikler bu kurulumda kullanılabilir.","es":"Las funciones que eran gratuitas siguen disponibles en esta instalación.","id":"Fitur yang sebelumnya gratis tetap tersedia pada instalasi ini.","ur":"اس تنصیب پر پہلے سے مفت سہولتیں دستیاب رہیں گی۔"},"Weekdoel voor het gezin":{"en":"Family goal for the week","ar":"هدف الأسرة الأسبوعي","fr":"Objectif familial de la semaine","de":"Wochenziel der Familie","tr":"Haftalık aile hedefi","es":"Objetivo semanal familiar","id":"Target mingguan keluarga","ur":"خاندان کا ہفتہ وار ہدف"},"Proefles":{"en":"Sample lesson","ar":"درس تجريبي","fr":"Leçon découverte","de":"Probelektion","tr":"Örnek ders","es":"Lección de muestra","id":"Contoh pelajaran","ur":"نمونہ سبق"},"Alleen de beheerder kan het Plus-profiel wijzigen.":{"en":"Only the administrator can change the Plus profile.","ar":"يمكن للمشرف وحده تغيير ملف Plus.","fr":"Seul l’administrateur peut changer le profil Plus.","de":"Nur die Verwaltung kann das Plus-Profil ändern.","tr":"Plus profilini yalnızca yönetici değiştirebilir.","es":"Solo el administrador puede cambiar el perfil Plus.","id":"Hanya admin yang dapat mengubah profil Plus.","ur":"صرف منتظم ہی Plus پروفائل تبدیل کر سکتا ہے۔"},"Voor deze functie is Plus of Family nodig":{"en":"This feature requires Plus or Family","ar":"تتطلب هذه الميزة Plus أو Family","fr":"Cette fonction nécessite Plus ou Family","de":"Diese Funktion erfordert Plus oder Family","tr":"Bu özellik için Plus veya Family gerekir","es":"Esta función requiere Plus o Family","id":"Fitur ini memerlukan Plus atau Family","ur":"یہ سہولت Plus یا Family میں دستیاب ہے"},"Automatisch activeren":{"en":"Automatic activation","ar":"التفعيل التلقائي","fr":"Activation automatique","de":"Automatische Aktivierung","tr":"Otomatik etkinleştirme","es":"Activación automática","id":"Aktivasi otomatis","ur":"خودکار فعالیت"},"Automatische activering is ingeschakeld.":{"en":"Automatic activation is enabled.","ar":"التفعيل التلقائي مفعّل.","fr":"L’activation automatique est active.","de":"Automatische Aktivierung ist eingeschaltet.","tr":"Otomatik etkinleştirme açık.","es":"La activación automática está habilitada.","id":"Aktivasi otomatis aktif.","ur":"خودکار فعالیت جاری ہے۔"},"De koppeling wordt gecontroleerd.":{"en":"Checking your connection.","ar":"جار التحقق من الربط.","fr":"Vérification de la liaison.","de":"Verknüpfung wird geprüft.","tr":"Bağlantı kontrol ediliyor.","es":"Verificando la conexión.","id":"Memeriksa koneksi.","ur":"ربط کی جانچ ہو رہی ہے۔"},"De licentiedienst is niet bereikbaar. NoorHub probeert het opnieuw.":{"en":"The licence service is unavailable. NoorHub will retry.","ar":"خدمة الترخيص غير متاحة. سيعيد NoorHub المحاولة.","fr":"Service indisponible. NoorHub réessaiera.","de":"Lizenzdienst nicht erreichbar. NoorHub versucht es erneut.","tr":"Lisans hizmetine ulaşılamıyor. NoorHub tekrar deneyecek.","es":"Servicio no disponible. NoorHub lo reintentará.","id":"Layanan lisensi tidak tersedia. NoorHub akan mencoba lagi.","ur":"لائسنس سروس دستیاب نہیں۔ NoorHub دوبارہ کوشش کرے گا۔"},"Dit account of deze installatie is al anders gekoppeld.":{"en":"This account or installation is already linked elsewhere.","ar":"الحساب أو التثبيت مرتبط بجهة أخرى.","fr":"Ce compte ou cette installation est déjà associé ailleurs.","de":"Dieses Konto oder diese Installation ist bereits anders verknüpft.","tr":"Bu hesap veya kurulum başka bir yere bağlı.","es":"Esta cuenta o instalación ya tiene otro vínculo.","id":"Akun atau instalasi ini sudah terhubung di tempat lain.","ur":"اکاؤنٹ یا تنصیب پہلے سے کہیں اور منسلک ہے۔"},"Dit stopt de automatische activering op dit apparaat. Je abonnement loopt door.":{"en":"This stops automatic activation on this device. Your subscription continues.","ar":"سيتوقف التفعيل التلقائي على هذا الجهاز. سيستمر الاشتراك.","fr":"L’activation automatique sera arrêtée sur cet appareil. Votre abonnement continue.","de":"Die automatische Aktivierung endet auf diesem Gerät. Dein Abo läuft weiter.","tr":"Bu cihazda otomatik etkinleştirme durur. Aboneliğin devam eder.","es":"La activación automática se detendrá en este dispositivo. Tu suscripción continúa.","id":"Aktivasi otomatis berhenti di perangkat ini. Langganan tetap berjalan.","ur":"اس آلے پر خودکار فعالیت رک جائے گی۔ رکنیت جاری رہے گی۔"},"Geen betaalde periode gevonden. NoorHub blijft controleren.":{"en":"No paid period found. NoorHub will keep checking.","ar":"لا توجد فترة مدفوعة. سيواصل NoorHub التحقق.","fr":"Aucune période payée. NoorHub continuera à vérifier.","de":"Kein bezahlter Zeitraum gefunden. NoorHub prüft weiter.","tr":"Ödenmiş dönem yok. NoorHub kontrol etmeye devam edecek.","es":"No hay período pagado. NoorHub seguirá comprobándolo.","id":"Belum ada periode berbayar. NoorHub akan terus memeriksa.","ur":"کوئی ادا شدہ مدت نہیں ملی۔ NoorHub جانچ جاری رکھے گا۔"},"Gekoppeld · Wachten op betaling":{"en":"Connected · Awaiting payment","ar":"تم الربط · في انتظار الدفع","fr":"Compte associé · Paiement en attente","de":"Verknüpft · Zahlung ausstehend","tr":"Bağlandı · Ödeme bekleniyor","es":"Vinculado · Pago pendiente","id":"Terhubung · Menunggu pembayaran","ur":"ربط قائم ہے · ادائیگی کا انتظار ہے"},"Handmatig activeren":{"en":"Activate manually","ar":"تفعيل يدوي","fr":"Activation manuelle","de":"Manuell aktivieren","tr":"Elle etkinleştir","es":"Activar manualmente","id":"Aktivasi manual","ur":"دستی طور پر فعال کریں"},"Koppel je winkelaccount één keer. NoorHub stuurt je installatie-ID naar de licentiedienst en haalt na betaling en bij elke verlenging je licentie op.":{"en":"Link your store account once. NoorHub sends your installation ID to the licensing service to retrieve your licence after payment and each renewal.","ar":"اربط حساب المتجر مرة واحدة. يرسل NoorHub معرّف التثبيت إلى خدمة الترخيص ويجلب الرخصة بعد الدفع وعند كل تجديد.","fr":"Associez votre compte une fois. NoorHub envoie votre identifiant d’installation au service de licences pour récupérer la licence après paiement et à chaque renouvellement.","de":"Verknüpfe dein Konto einmal. NoorHub sendet die Installations-ID an den Lizenzdienst und ruft die Lizenz nach der Zahlung und jeder Verlängerung ab.","tr":"Mağaza hesabını bir kez bağla. NoorHub, kurulum kimliğini lisans hizmetine gönderir ve ödeme sonrası ve her yenilemede lisansı alır.","es":"Vincula tu cuenta una vez. NoorHub envía el identificador de instalación al servicio de licencias y obtiene la licencia tras el pago y cada renovación.","id":"Hubungkan akun toko sekali. NoorHub mengirim ID instalasi ke layanan lisensi dan mengambil lisensi setelah pembayaran serta setiap perpanjangan.","ur":"اپنا اکاؤنٹ ایک بار جوڑیں۔ NoorHub تنصیب کی شناخت لائسنس سروس کو بھیجتا ہے اور ادائیگی اور ہر تجدید کے بعد لائسنس حاصل کرتا ہے۔"},"Koppeling stoppen":{"en":"Disconnect","ar":"إلغاء الربط","fr":"Dissocier","de":"Verknüpfung trennen","tr":"Bağlantıyı kes","es":"Desvincular","id":"Putuskan koneksi","ur":"ربط ختم کریں"},"Koppellink verlopen":{"en":"Link expired","ar":"انتهت صلاحية الرابط","fr":"Lien expiré","de":"Link abgelaufen","tr":"Bağlantının süresi doldu","es":"Enlace caducado","id":"Tautan kedaluwarsa","ur":"لنک کی مدت ختم ہو گئی"},"Noormarket koppelen":{"en":"Connect Noormarket","ar":"ربط Noormarket","fr":"Associer Noormarket","de":"Noormarket verbinden","tr":"Noormarket’i bağla","es":"Vincular Noormarket","id":"Hubungkan Noormarket","ur":"Noormarket جوڑیں"},"Nu controleren":{"en":"Check now","ar":"تحقق الآن","fr":"Vérifier maintenant","de":"Jetzt prüfen","tr":"Şimdi kontrol et","es":"Comprobar ahora","id":"Periksa sekarang","ur":"ابھی جانچیں"},"Open Noormarket en bevestig binnen 30 minuten dezelfde herkenningscode. Gebruik bij het afrekenen hetzelfde account.":{"en":"Open Noormarket and confirm the matching reference within 30 minutes. Use the same account at checkout.","ar":"افتح Noormarket وأكّد تطابق الرمز خلال 30 دقيقة. ادفع بالحساب نفسه.","fr":"Ouvrez Noormarket et confirmez la même référence sous 30 minutes. Payez avec ce même compte.","de":"Öffne Noormarket und bestätige dieselbe Kennung innerhalb von 30 Minuten. Bezahle mit demselben Konto.","tr":"Noormarket’i aç ve aynı referansı 30 dakika içinde onayla. Ödeme için aynı hesabı kullan.","es":"Abre Noormarket y confirma la misma referencia en 30 minutos. Paga con la misma cuenta.","id":"Buka Noormarket dan konfirmasikan kode yang sama dalam 30 menit. Bayar dengan akun yang sama.","ur":"Noormarket کھول کر 30 منٹ کے اندر اسی کوڈ کی تصدیق کریں۔ اسی اکاؤنٹ سے ادائیگی کریں۔"},"Open Noormarket ↗":{"en":"Open Noormarket ↗","ar":"فتح Noormarket ↗","fr":"Ouvrir Noormarket ↗","de":"Noormarket öffnen ↗","tr":"Noormarket’i aç ↗","es":"Abrir Noormarket ↗","id":"Buka Noormarket ↗","ur":"Noormarket کھولیں ↗"},"Dadeloase":{"en":"Date palm oasis","ar":"واحة النخيل","fr":"Oasis de dattiers","de":"Datteloase","tr":"Hurma vahası","es":"Oasis de palmeras","id":"Oasis kurma","ur":"کھجوروں کا نخلستان"},"Vaste weekdagen":{"en":"Regular weekdays","ar":"أيام أسبوعية ثابتة","fr":"Jours fixes","de":"Feste Wochentage","tr":"Sabit günler","es":"Días fijos","id":"Hari rutin","ur":"ہفتے کے مقررہ دن"},"Vastenagenda":{"en":"Fasting agenda","ar":"جدول الصيام","fr":"Agenda de jeûne","de":"Fastenkalender","tr":"Oruç takvimi","es":"Agenda de ayuno","id":"Agenda puasa","ur":"روزوں کا شیڈول"},"Witte dagen":{"en":"White days","ar":"الأيام البيض","fr":"Jours blancs","de":"Weiße Tage","tr":"Eyyâm-ı bîd","es":"Días blancos","id":"Ayyamul Bidh","ur":"ایامِ بیض"},"Dag van ‘Arafah":{"en":"Day of Arafah","ar":"يوم عرفة","fr":"Jour de Arafat","de":"Tag von Arafat","tr":"Arefe günü","es":"Día de Arafat","id":"Hari Arafah","ur":"یوم عرفہ"},"‘Ashura":{"en":"Ashura","ar":"عاشوراء","fr":"Achoura","de":"Aschura","tr":"Aşure","es":"Ashura","id":"Asyura","ur":"عاشورہ"},"Umm al-Qura":{"en":"Umm al-Qura","ar":"أم القرى","fr":"Umm al-Qura","de":"Umm al-Qura","tr":"Ümmü’l-Kurâ","es":"Umm al-Qura","id":"Ummul Qura","ur":"ام القریٰ"},"Iftar":{"en":"Iftar","ar":"الإفطار","fr":"Iftar","de":"Iftar","tr":"İftar","es":"Iftar","id":"Berbuka","ur":"افطار"},"Tot iftar":{"en":"Until iftar","ar":"حتى الإفطار","fr":"Avant l’iftar","de":"Bis zum Iftar","tr":"İftara kalan süre","es":"Hasta el iftar","id":"Menuju waktu berbuka","ur":"افطار تک"},"Tot Fajr":{"en":"Until Fajr","ar":"حتى الفجر","fr":"Avant le Fajr","de":"Bis zum Fajr","tr":"Sabah namazına kalan süre","es":"Hasta el Fajr","id":"Menuju Subuh","ur":"فجر تک"},"Vastenduur":{"en":"Fast duration","ar":"مدة الصيام","fr":"Durée du jeûne","de":"Fastendauer","tr":"Oruç süresi","es":"Duración del ayuno","id":"Durasi puasa","ur":"روزے کا دورانیہ"},"Gepland":{"en":"Planned","ar":"مجدول","fr":"Planifié","de":"Geplant","tr":"Planlandı","es":"Planificado","id":"Terjadwal","ur":"طے شدہ"},"Kies een andere dag voor vrijwillig vasten":{"en":"Choose another day for a voluntary fast","ar":"اختر يوماً آخر لصيام التطوع","fr":"Choisissez un autre jour pour le jeûne volontaire","de":"Wähle einen anderen Tag für das freiwillige Fasten","tr":"Nafile oruç için başka bir gün seçin","es":"Elige otro día para el ayuno voluntario","id":"Pilih hari lain untuk puasa sunah","ur":"نفلی روزے کے لیے کوئی اور دن منتخب کریں"},"Op een geplande vastendag verschijnt automatisch de zandloper tot iftar.":{"en":"On a planned fasting day the hourglass automatically counts down to iftar.","ar":"في يوم الصيام المحدد تظهر الساعة الرملية تلقائيًا للعد التنازلي للإفطار.","fr":"Le jour de jeûne prévu, le sablier affiche automatiquement le temps restant avant l’iftar.","de":"An geplanten Fastentagen zeigt die Sanduhr automatisch die Zeit bis zum Iftar an.","tr":"Planlanan oruç gününde kum saati iftara kalan süreyi otomatik olarak gösterir.","es":"El día de ayuno previsto, el reloj de arena muestra automáticamente el tiempo hasta el iftar.","id":"Pada hari puasa terjadwal, jam pasir otomatis menghitung mundur waktu berbuka.","ur":"روزے کے طے شدہ دن ریت کی گھڑی خود بخود افطار تک کا وقت دکھاتی ہے۔"},"Vier weken":{"en":"Four weeks","ar":"أربعة أسابيع","fr":"Quatre semaines","de":"Vier Wochen","tr":"Dört hafta","es":"Cuatro semanas","id":"Empat minggu","ur":"چار ہفتے"},"Wektijd verstreken":{"en":"Alarm time has passed","ar":"مضى وقت المنبه","fr":"Heure de réveil passée","de":"Weckzeit vorbei","tr":"Alarm saati geçti","es":"Ya pasó la alarma","id":"Waktu alarm sudah lewat","ur":"الارم کا وقت گزر گیا"},"Nog geen vastendagen gepland.":{"en":"No fasts planned yet.","ar":"لم يتم تحديد أيام للصيام بعد.","fr":"Aucun jour de jeûne prévu.","de":"Noch keine Fastentage geplant.","tr":"Henüz oruç günü planlanmadı.","es":"Aún no hay ayunos previstos.","id":"Belum ada jadwal puasa.","ur":"ابھی روزے کا کوئی دن طے نہیں ہے۔"},"Kies je vastendag":{"en":"Choose a fasting day","ar":"اختر يوم الصيام","fr":"Choisir un jour de jeûne","de":"Fastentag wählen","tr":"Oruç günü seçin","es":"Elige un día de ayuno","id":"Pilih hari puasa","ur":"روزے کا دن چنیں"},"Vandaag geregistreerd":{"en":"Logged today","ar":"تم تسجيل اليوم","fr":"Enregistré aujourd’hui","de":"Heute eingetragen","tr":"Bugün kaydedildi","es":"Registrado hoy","id":"Dicatat hari ini","ur":"آج درج کیا گیا"},"Samen plannen":{"en":"Plan together","ar":"جدولة معًا","fr":"Planifier ensemble","de":"Zusammen planen","tr":"Birlikte planla","es":"Planificar juntos","id":"Jadwalkan sekaligus","ur":"ایک ساتھ طے کریں"},"Zet eerst de wekker voor deze dag uit.":{"en":"Turn off the alarm for this day first.","ar":"أوقف منبه هذا اليوم أولاً.","fr":"Désactivez d’abord le réveil de ce jour.","de":"Schalte zuerst den Wecker für diesen Tag aus.","tr":"Önce bu günün alarmını kapatın.","es":"Desactiva primero la alarma de este día.","id":"Matikan dahulu alarm untuk hari ini.","ur":"پہلے اس دن کا الارم بند کریں۔"},"Mijn indeling en Weekritme":{"en":"My routine and weekly schedule","ar":"ترتيبي وجدولي الأسبوعي","fr":"Ma routine et mon rythme hebdomadaire","de":"Mein Ablauf und Wochenrhythmus","tr":"Planım ve haftalık düzenim","es":"Mi rutina y ritmo semanal","id":"Rutinitas dan jadwal mingguan saya","ur":"میرا معمول اور ہفتہ وار شیڈول"},"Verlicht manuscript":{"en":"Illuminated manuscript","ar":"مخطوطة مُذهّبة","fr":"Manuscrit enluminé","de":"Illuminierte Handschrift","tr":"Tezhipli el yazması","es":"Manuscrito iluminado","id":"Manuskrip beriluminasi","ur":"سنہرا مخطوطہ"},"Als je Woord voor woord opent, ontvangt Quran.com het soera- en versnummer en de taal van de woorduitleg.":{"en":"When you open Word by word, Quran.com receives the surah and verse numbers and the language for the word meanings.","ar":"عند فتح «كلمة بكلمة» يتلقى Quran.com رقم السورة والآية ولغة معاني الكلمات.","fr":"À l’ouverture de Mot à mot, Quran.com reçoit les numéros de sourate et de verset et la langue des définitions.","de":"Wenn du Wort für Wort öffnest, erhält Quran.com die Nummern von Sure und Vers sowie die Sprache der Worterklärungen.","tr":"Kelime kelime bölümünü açtığınızda sure ve ayet numaraları ile kelime anlamlarının dili Quran.com’a iletilir.","es":"Al abrir Palabra por palabra, Quran.com recibe los números de sura y aleya y el idioma de los significados.","id":"Saat Anda membuka Kata per kata, Quran.com menerima nomor surah dan ayat serta bahasa arti kata.","ur":"لفظ بہ لفظ کھولنے پر Quran.com کو سورہ اور آیت کے نمبر اور معانی کی زبان موصول ہوتی ہے۔"},"Vergroot de tekst in Leesstand of ontdek de uitspraak en betekenis per woord.":{"en":"Enlarge the text in reading mode or explore each word’s pronunciation and meaning.","ar":"كبّر النص في وضع القراءة أو تعرّف على نطق كل كلمة ومعناها.","fr":"Agrandissez le texte en mode lecture ou découvrez la prononciation et le sens de chaque mot.","de":"Vergrößere den Text im Lesemodus oder entdecke Aussprache und Bedeutung einzelner Wörter.","tr":"Okuma modunda metni büyütün veya her kelimenin okunuşunu ve anlamını inceleyin.","es":"Amplía el texto en el modo de lectura o explora la pronunciación y el significado de cada palabra.","id":"Perbesar teks dalam mode baca atau pelajari pelafalan dan arti setiap kata.","ur":"مطالعے کے دوران متن بڑا کریں یا ہر لفظ کا تلفظ اور معنی دیکھیں۔"},"Leesstand":{"en":"Reading mode","ar":"وضع القراءة","fr":"Mode lecture","de":"Lesemodus","tr":"Okuma modu","es":"Modo de lectura","id":"Mode baca","ur":"مطالعے کا انداز"},"Woord voor woord":{"en":"Word by word","ar":"كلمة بكلمة","fr":"Mot à mot","de":"Wort für Wort","tr":"Kelime kelime","es":"Palabra por palabra","id":"Kata per kata","ur":"لفظ بہ لفظ"},"Fonetisch":{"en":"Transliteration","ar":"النقل الصوتي","fr":"Translittération","de":"Umschrift","tr":"Okunuş","es":"Transliteración","id":"Transliterasi","ur":"تلفظ"},"Kleinere tekst":{"en":"Smaller text","ar":"تصغير النص","fr":"Réduire le texte","de":"Kleinerer Text","tr":"Metni küçült","es":"Reducir texto","id":"Perkecil teks","ur":"متن چھوٹا کریں"},"Grotere tekst":{"en":"Larger text","ar":"تكبير النص","fr":"Agrandir le texte","de":"Größerer Text","tr":"Metni büyüt","es":"Ampliar texto","id":"Perbesar teks","ur":"متن بڑا کریں"},"Vorig woord":{"en":"Previous word","ar":"الكلمة السابقة","fr":"Mot précédent","de":"Vorheriges Wort","tr":"Önceki kelime","es":"Palabra anterior","id":"Kata sebelumnya","ur":"پچھلا لفظ"},"Volgend woord":{"en":"Next word","ar":"الكلمة التالية","fr":"Mot suivant","de":"Nächstes Wort","tr":"Sonraki kelime","es":"Palabra siguiente","id":"Kata berikutnya","ur":"اگلا لفظ"},"Woordbetekenissen laden…":{"en":"Loading word meanings…","ar":"جارٍ تحميل معاني الكلمات…","fr":"Chargement du sens des mots…","de":"Wortbedeutungen werden geladen…","tr":"Kelime anlamları yükleniyor…","es":"Cargando el significado de las palabras…","id":"Memuat arti kata…","ur":"الفاظ کے معنی لوڈ ہو رہے ہیں…"},"Woordbetekenissen zijn nu niet beschikbaar.":{"en":"Word meanings are currently unavailable.","ar":"معاني الكلمات غير متاحة حاليًا.","fr":"Le sens des mots est indisponible pour le moment.","de":"Die Wortbedeutungen sind derzeit nicht verfügbar.","tr":"Kelime anlamları şu anda kullanılamıyor.","es":"Los significados de las palabras no están disponibles en este momento.","id":"Arti kata saat ini tidak tersedia.","ur":"الفاظ کے معنی فی الحال دستیاب نہیں ہیں۔"},"Door de madrassa":{"en":"Through the madrasa","ar":"جولة في المدرسة","fr":"À travers la madrasa","de":"Durch die Madrasa","tr":"Medresede yolculuk","es":"Recorrido por la madrasa","id":"Menjelajahi madrasah","ur":"مدرسے کی سیر"},"Verzenketting":{"en":"Verse chain","ar":"سلسلة الآيات","fr":"Chaîne de versets","de":"Verskette","tr":"Ayet zinciri","es":"Cadena de aleyas","id":"Rangkaian ayat","ur":"آیات کی زنجیر"},"Eerste woord":{"en":"First word","ar":"الكلمة الأولى","fr":"Premier mot","de":"Erstes Wort","tr":"İlk kelime","es":"Primera palabra","id":"Kata pertama","ur":"پہلا لفظ"},"Welke ayah volgt?":{"en":"Which verse comes next?","ar":"ما الآية التالية؟","fr":"Quel verset vient ensuite ?","de":"Welcher Vers folgt?","tr":"Sırada hangi ayet var?","es":"¿Qué aleya viene a continuación?","id":"Ayat mana yang berikutnya?","ur":"اگلی آیت کون سی ہے؟"},"Hint verbergen":{"en":"Hide hint","ar":"إخفاء التلميح","fr":"Masquer l’indice","de":"Hinweis ausblenden","tr":"İpucunu gizle","es":"Ocultar pista","id":"Sembunyikan petunjuk","ur":"اشارہ چھپائیں"},"Controleer vers":{"en":"Check verse","ar":"تحقق من الآية","fr":"Vérifier le verset","de":"Vers prüfen","tr":"Ayeti kontrol et","es":"Comprobar aleya","id":"Periksa ayat","ur":"آیت چیک کریں"},"Alle overgangen geoefend":{"en":"All transitions practised","ar":"اكتمل التدريب على الربط بين الآيات","fr":"Tous les enchaînements ont été travaillés","de":"Alle Übergänge geübt","tr":"Tüm geçişler çalışıldı","es":"Has practicado todas las transiciones","id":"Semua sambungan ayat sudah dilatih","ur":"تمام آیات ملانے کی مشق مکمل ہوئی"},"Kies minstens twee verzen voor de verzenketting.":{"en":"Choose at least two verses for the verse chain.","ar":"اختر آيتين على الأقل لسلسلة الآيات.","fr":"Choisissez au moins deux versets pour la chaîne.","de":"Wähle mindestens zwei Verse für die Verskette.","tr":"Ayet zinciri için en az iki ayet seç.","es":"Elige al menos dos aleyas para la cadena.","id":"Pilih minimal dua ayat untuk rangkaian ayat.","ur":"آیات کی زنجیر کے لیے کم از کم دو آیات منتخب کریں۔"},"Kies een poort en oefen de overgang tussen twee verzen met de verzenketting.":{"en":"Choose a gate and practise linking two verses with the verse chain.","ar":"اختر بوابة وتدرّب على الربط بين آيتين باستخدام سلسلة الآيات.","fr":"Choisissez une porte et entraînez-vous à enchaîner deux versets avec la chaîne de versets.","de":"Wähle ein Tor und übe mit der Verskette den Übergang zwischen zwei Versen.","tr":"Bir kapı seç ve ayet zinciriyle iki ayet arasındaki geçişi çalış.","es":"Elige una puerta y practica el enlace entre dos aleyas con la cadena de aleyas.","id":"Pilih gerbang dan berlatih menyambung dua ayat dengan rangkaian ayat.","ur":"ایک دروازہ چنیں اور آیات کی زنجیر کے ذریعے دو آیات ملانے کی مشق کریں۔"},"Het luistervenster":{"en":"Listening window","ar":"نافذة الاستماع","fr":"Fenêtre d’écoute","de":"Hörfenster","tr":"Dinleme penceresi","es":"Ventana de escucha","id":"Jendela tilawah","ur":"سماعت کی کھڑکی"},"Luistervenster met luisterroute":{"en":"Listening window with listening route","ar":"نافذة الاستماع مع مسار التلاوة","fr":"Fenêtre d’écoute avec parcours","de":"Hörfenster mit Hörroute","tr":"Dinleme rotalı pencere","es":"Ventana con ruta de escucha","id":"Jendela dengan rute tilawah","ur":"راستے کے ساتھ سماعت کی کھڑکی"},"De open mushaf":{"en":"Open mushaf","ar":"المصحف المفتوح","fr":"Le moushaf ouvert","de":"Offener Mushaf","tr":"Açık Mushaf","es":"El musaf abierto","id":"Mushaf terbuka","ur":"کھلا مصحف"},"Luisterroute":{"en":"Listening route","ar":"مسار الاستماع","fr":"Parcours d’écoute","de":"Hörroute","tr":"Dinleme rotası","es":"Ruta de escucha","id":"Rute tilawah","ur":"سماعت کا راستہ"},"Bewaar plek":{"en":"Save position","ar":"احفظ الموضع","fr":"Marquer la position","de":"Stelle merken","tr":"Konumu kaydet","es":"Guardar posición","id":"Simpan posisi","ur":"مقام محفوظ کریں"},"Bewaar luisterplekken en lees mee in de open mushaf.":{"en":"Save listening positions and read along in the open mushaf.","ar":"احفظ مواضع الاستماع وتابع القراءة في المصحف المفتوح.","fr":"Marquez vos positions et suivez la lecture dans le moushaf ouvert.","de":"Merke dir Hörstellen und lies im offenen Mushaf mit.","tr":"Dinleme konumlarını kaydet ve açık Mushaftan takip et.","es":"Guarda posiciones y sigue la lectura en el musaf abierto.","id":"Simpan posisi dan ikuti bacaan di mushaf terbuka.","ur":"سماعت کے مقامات محفوظ کریں اور کھلے مصحف میں ساتھ پڑھیں۔"},"Zet je afspeellijst op een route en kies waar je wilt stoppen.":{"en":"Turn your playlist into a route and choose where to stop.","ar":"اعرض قائمة التشغيل على مسار واختر موضع التوقف.","fr":"Transformez votre liste de lecture en parcours et choisissez où vous arrêter.","de":"Zeige deine Wiedergabeliste als Route und wähle, wo sie enden soll.","tr":"Çalma listeni rotada göster ve nerede duracağını seç.","es":"Convierte tu lista en una ruta y elige dónde parar.","id":"Jadikan daftar putar sebagai rute dan pilih di mana berhenti.","ur":"اپنی فہرست کو راستے کی شکل میں دیکھیں اور رکنے کی جگہ چنیں۔"},"Versnummer":{"en":"Verse number","ar":"رقم الآية","fr":"Numéro du verset","de":"Versnummer","tr":"Ayet numarası","es":"Número de aleya","id":"Nomor ayat","ur":"آیت نمبر"},"Speel per vers":{"en":"Play verse by verse","ar":"تشغيل آية بآية","fr":"Écouter verset par verset","de":"Vers für Vers abspielen","tr":"Ayet ayet oynat","es":"Reproducir aleya por aleya","id":"Putar per ayat","ur":"آیت بہ آیت سنیں"},"Herhaal vers":{"en":"Repeat verse","ar":"كرّر الآية","fr":"Répéter le verset","de":"Vers wiederholen","tr":"Ayeti tekrarla","es":"Repetir aleya","id":"Ulangi ayat","ur":"آیت دہرائیں"},"Blader zelf door de verzen bij deze opname of speaker.":{"en":"Follow the verses manually for this recording or speaker.","ar":"تنقّل بين الآيات يدويًا مع هذا التسجيل أو مكبّر الصوت.","fr":"Pour cet enregistrement ou cette enceinte, passez vous-même d’un verset à l’autre.","de":"Blättere bei dieser Aufnahme oder diesem Lautsprecher selbst durch die Verse.","tr":"Bu kayıt veya hoparlör için ayetleri elle takip et.","es":"Pasa de aleya manualmente con esta grabación o altavoz.","id":"Pindah ayat secara manual untuk rekaman atau speaker ini.","ur":"اس ریکارڈنگ یا اسپیکر پر آیتیں خود بدلیں۔"},"Stop na deze opname":{"en":"Stop after this recording","ar":"توقّف بعد هذا التسجيل","fr":"Arrêter après cet enregistrement","de":"Nach dieser Aufnahme stoppen","tr":"Bu kayıttan sonra dur","es":"Parar tras esta grabación","id":"Berhenti setelah rekaman ini","ur":"اس ریکارڈنگ کے بعد رکیں"},"Verwijder eerst een luisterplek.":{"en":"Remove a saved position first.","ar":"احذف موضعًا محفوظًا أولًا.","fr":"Supprimez d’abord une position enregistrée.","de":"Lösche zuerst eine gespeicherte Stelle.","tr":"Önce bir kayıtlı konumu sil.","es":"Elimina primero una posición guardada.","id":"Hapus dulu satu posisi tersimpan.","ur":"پہلے کوئی محفوظ مقام حذف کریں۔"},"Resterend":{"en":"Remaining","ar":"المتبقي","fr":"Temps restant","de":"Verbleibend","tr":"Kalan","es":"Restante","id":"Tersisa","ur":"باقی"},"Voeg de eerste opname toe om de route te starten.":{"en":"Add the first recording to start your route.","ar":"أضف أول تسجيل لبدء المسار.","fr":"Ajoutez un premier enregistrement pour démarrer le parcours.","de":"Füge die erste Aufnahme hinzu, um die Route zu starten.","tr":"Rotayı başlatmak için ilk kaydı ekle.","es":"Añade la primera grabación para comenzar la ruta.","id":"Tambahkan rekaman pertama untuk memulai rute.","ur":"راستہ شروع کرنے کے لیے پہلی ریکارڈنگ شامل کریں۔"},"De tijdwaaier":{"en":"Time fan","ar":"مروحة الوقت","fr":"L’éventail du temps","de":"Zeitfächer","tr":"Zaman yelpazesi","es":"Abanico de tiempo","id":"Kipas waktu","ur":"وقت کا پنکھا"},"Kies je leestijd en tempo om de duur van je leesplan te schatten.":{"en":"Choose your reading time and pace to estimate the length of your plan.","ar":"اختر وقت القراءة وسرعتها لتقدير مدة خطتك.","fr":"Choisissez votre temps de lecture et votre rythme pour estimer la durée du programme.","de":"Wähle Lesezeit und Tempo, um die Dauer deines Leseplans zu schätzen.","tr":"Planının süresini tahmin etmek için okuma süreni ve hızını seç.","es":"Elige tu tiempo y ritmo de lectura para estimar la duración del plan.","id":"Pilih waktu dan kecepatan membaca untuk memperkirakan durasi rencanamu.","ur":"منصوبے کی مدت کا اندازہ لگانے کے لیے پڑھنے کا وقت اور رفتار چنیں۔"},"Voor {0}":{"en":"For {0}","ar":"لـ {0}","fr":"Pour {0}","de":"Für {0}","tr":"{0} için","es":"Para {0}","id":"Untuk {0}","ur":"{0} کے لیے"},"Hoeveel tijd heb je?":{"en":"How much time do you have?","ar":"كم من الوقت لديك؟","fr":"De combien de temps disposez-vous ?","de":"Wie viel Zeit hast du?","tr":"Ne kadar vaktin var?","es":"¿Cuánto tiempo tienes?","id":"Berapa waktu yang kamu punya?","ur":"آپ کے پاس کتنا وقت ہے؟"},"min per dag":{"en":"min per day","ar":"دقيقة يوميًا","fr":"min par jour","de":"Min. pro Tag","tr":"dk / gün","es":"min al día","id":"menit per hari","ur":"منٹ روزانہ"},"min":{"en":"min","ar":"د","fr":"min","de":"Min.","tr":"dk","es":"min","id":"mnt","ur":"منٹ"},"Mijn leestempo":{"en":"My reading pace","ar":"سرعة قراءتي","fr":"Mon rythme de lecture","de":"Mein Lesetempo","tr":"Okuma hızım","es":"Mi ritmo de lectura","id":"Kecepatan membacaku","ur":"میری پڑھنے کی رفتار"},"{0} min per pagina":{"en":"{0} min per page","ar":"{0} د لكل صفحة","fr":"{0} min par page","de":"{0} Min. pro Seite","tr":"Sayfa başına {0} dk","es":"{0} min por página","id":"{0} menit per halaman","ur":"فی صفحہ {0} منٹ"},"Ongeveer {0} pagina’s per dag":{"en":"About {0} pages a day","ar":"حوالي {0} صفحة يوميًا","fr":"Environ {0} pages par jour","de":"Etwa {0} Seiten pro Tag","tr":"Günde yaklaşık {0} sayfa","es":"Unas {0} páginas al día","id":"Sekitar {0} halaman per hari","ur":"روزانہ تقریباً {0} صفحات"},"De hele Koran in {0} dagen":{"en":"The entire Quran in {0} days","ar":"القرآن كاملًا في {0} يومًا","fr":"Le Coran en entier en {0} jours","de":"Der ganze Koran in {0} Tagen","tr":"Kur’an’ın tamamı {0} günde","es":"Todo el Corán en {0} días","id":"Seluruh Al-Qur’an dalam {0} hari","ur":"مکمل قرآن {0} دنوں میں"},"Bekijk mijn plan":{"en":"View my plan","ar":"عرض خطتي","fr":"Voir mon programme","de":"Meinen Plan ansehen","tr":"Planımı gör","es":"Ver mi plan","id":"Lihat rencanaku","ur":"میرا منصوبہ دیکھیں"},"Lantaarnnacht":{"en":"Lantern night","ar":"ليلة الفوانيس","fr":"Nuit des lanternes","de":"Laternennacht","tr":"Fener gecesi","es":"Noche de faroles","id":"Malam lentera","ur":"فانوسوں کی رات"},"Avondlandschap":{"en":"Evening landscape","ar":"منظر المساء","fr":"Paysage du soir","de":"Abendlandschaft","tr":"Akşam manzarası","es":"Paisaje al atardecer","id":"Pemandangan senja","ur":"شام کا منظر"},"Kies Basic voor een rustige kaart. Je keuze geldt alleen voor dit profiel.":{"en":"Choose Basic for a simpler card. Your choice applies only to this profile.","ar":"اختر Basic لبطاقة أبسط. يسري اختيارك على هذا الملف الشخصي فقط.","fr":"Choisissez Basic pour une carte sobre. Ce choix s’applique uniquement à ce profil.","de":"Wähle Basic für eine schlichte Karte. Deine Auswahl gilt nur für dieses Profil.","tr":"Sade bir kart için Basic’i seç. Seçimin yalnızca bu profil için geçerlidir.","es":"Elige Basic para ver una tarjeta sencilla. Tu elección solo se aplica a este perfil.","id":"Pilih Basic untuk tampilan kartu yang lebih sederhana. Pilihan ini hanya berlaku untuk profil ini.","ur":"سادہ کارڈ کے لیے Basic منتخب کریں۔ یہ انتخاب صرف اسی پروفائل پر لاگو ہوگا۔"},"Inbegrepen weergaven kun je direct kiezen. Bekijk de andere stijlen gratis als voorbeeld.":{"en":"Select any included view or preview the other styles for free.","ar":"يمكنك اختيار طرق العرض المشمولة مباشرة ومعاينة الأنماط الأخرى مجانًا.","fr":"Choisissez une vue incluse ou prévisualisez gratuitement les autres styles.","de":"Wähle eine enthaltene Ansicht oder sieh dir die anderen Stile kostenlos in der Vorschau an.","tr":"Dahil olan görünümleri seçebilir, diğer stilleri ücretsiz önizleyebilirsin.","es":"Elige una vista incluida o prueba gratis la vista previa de los demás estilos.","id":"Pilih tampilan yang disertakan atau lihat pratinjau gaya lain secara gratis.","ur":"شامل کردہ انداز براہ راست منتخب کریں یا دوسرے انداز کا مفت پیش منظر دیکھیں۔"},"Gepauzeerd voor de adhan. Het afspelen gaat automatisch verder.":{"en":"Paused for the adhan. Playback will resume automatically.","ar":"توقف التشغيل مؤقتًا للأذان. سيُستأنف تلقائيًا.","fr":"Lecture en pause pour l’adhan. Elle reprendra automatiquement.","de":"Für den Adhan pausiert. Die Wiedergabe wird automatisch fortgesetzt.","tr":"Ezan için duraklatıldı. Oynatma otomatik olarak devam edecek.","es":"En pausa por el adhan. La reproducción se reanudará automáticamente.","id":"Dijeda untuk azan. Pemutaran akan dilanjutkan secara otomatis.","ur":"اذان کے لیے روکا گیا ہے۔ پلے بیک خود بخود دوبارہ شروع ہو جائے گا۔"},"Tik op Afspelen om verder te luisteren.":{"en":"Tap Play to keep listening.","ar":"اضغط على تشغيل لمتابعة الاستماع.","fr":"Appuyez sur Lecture pour continuer à écouter.","de":"Tippe auf Abspielen, um weiterzuhören.","tr":"Dinlemeye devam etmek için Oynat’a dokun.","es":"Toca Reproducir para seguir escuchando.","id":"Ketuk Putar untuk melanjutkan mendengarkan.","ur":"سننا جاری رکھنے کے لیے چلائیں پر ٹیپ کریں۔"},"Mawaqit, adhan, iqama en volgend gebed":{"en":"Mawaqit, adhan, iqama and next prayer","ar":"مواقيت الأذان والإقامة والصلاة القادمة","fr":"Mawaqit, adhan, iqama et prochaine prière","de":"Mawaqit, Adhan, Iqama und nächstes Gebet","tr":"Mawaqit, ezan, kamet ve sonraki namaz","es":"Mawaqit, adhan, iqama y próxima oración","id":"Mawaqit, azan, ikamah dan salat berikutnya","ur":"مواقیت، اذان، اقامت اور اگلی نماز"},"Suhoor, iftar en een instelbare suhoorwekker":{"en":"Suhoor, iftar and a configurable suhoor alarm","ar":"السحور والإفطار ومنبّه سحور قابل للضبط","fr":"Suhoor, iftar et réveil de suhoor réglable","de":"Suhoor, Iftar und ein einstellbarer Suhoor-Wecker","tr":"Sahur, iftar ve ayarlanabilir sahur alarmı","es":"Suhoor, iftar y alarma de suhoor configurable","id":"Sahur, iftar, dan alarm sahur yang dapat diatur","ur":"سحری، افطار اور قابلِ ترتیب سحری الارم"},"Bestaande recitatiekaart, reciteurs en speakers":{"en":"Recitation card, reciters and speakers","ar":"بطاقة التلاوة والقراء ومكبرات الصوت","fr":"Carte de récitation, récitants et enceintes","de":"Rezitationskarte, Rezitatoren und Lautsprecher","tr":"Tilavet kartı, kâriler ve hoparlörler","es":"Tarjeta de recitación, recitadores y altavoces","id":"Kartu tilawah, qari dan speaker","ur":"تلاوت کارڈ، قاری اور اسپیکرز"},"Hadithkaart met uitleg en bron":{"en":"Hadith card with explanation and source","ar":"بطاقة حديث مع شرح ومصدر","fr":"Hadith avec explication et source","de":"Hadith mit Erklärung und Quelle","tr":"Açıklamalı ve kaynaklı hadis kartı","es":"Hadiz con explicación y fuente","id":"Kartu hadis dengan penjelasan dan sumber","ur":"حدیث، تشریح اور حوالہ"},"TV handmatig of tijdens gebed blokkeren":{"en":"Lock TV manually or during prayer","ar":"حظر التلفاز يدويًا أو أثناء الصلاة","fr":"Bloquer la TV manuellement ou pendant la prière","de":"TV manuell oder beim Gebet sperren","tr":"TV’yi elle veya namazda engelle","es":"Bloquear TV manualmente o durante oración","id":"Blokir TV manual atau saat salat","ur":"ٹی وی دستی یا نماز کے وقت لاک"},"Hijri en Gregoriaans met dagdetails en lokale maandstart":{"en":"Hijri and Gregorian dates with day details and local month start","ar":"تقويمان هجري وميلادي مع تفاصيل اليوم وبداية الشهر المحلية","fr":"Calendriers hégirien et grégorien avec détails du jour et début local du mois","de":"Hidschra- und gregorianischer Kalender mit Tagesdetails und lokalem Monatsbeginn","tr":"Hicri ve miladi takvim, gün ayrıntıları ve yerel ay başlangıcı","es":"Calendarios hiyri y gregoriano con detalle del día e inicio local del mes","id":"Kalender Hijriah dan Masehi dengan detail hari dan awal bulan setempat","ur":"ہجری اور عیسوی کیلنڈر، دن کی تفصیل اور مقامی آغازِ ماہ"},"Lokale teller met doel en reset":{"en":"Local counter with goal and reset","ar":"عداد محلي مع هدف وإعادة تعيين","fr":"Compteur local avec objectif et remise à zéro","de":"Lokaler Zähler mit Ziel und Reset","tr":"Hedef ve sıfırlamalı yerel sayaç","es":"Contador local con objetivo y reinicio","id":"Penghitung lokal dengan target dan reset","ur":"مقامی کاؤنٹر، ہدف اور ری سیٹ"},"Vrijwillige dagregistratie per gezinsprofiel":{"en":"Optional daily tracking for each family profile","ar":"تسجيل يومي اختياري لكل ملف عائلي","fr":"Suivi quotidien facultatif pour chaque profil familial","de":"Freiwilliger Tagesverlauf pro Familienprofil","tr":"Her aile profili için isteğe bağlı günlük kayıt","es":"Registro diario opcional por perfil familiar","id":"Catatan harian opsional untuk tiap profil keluarga","ur":"خاندان کے ہر پروفائل کے لیے اختیاری روزانہ ریکارڈ"},"Kleine selectie dua's met bron":{"en":"Small selection of duas with sources","ar":"مجموعة صغيرة من الأدعية مع المصادر","fr":"Petite sélection de douas sourcées","de":"Kleine Auswahl an Duas mit Quellen","tr":"Kaynaklı küçük dua seçkisi","es":"Pequeña selección de duas con fuentes","id":"Pilihan doa dengan sumber","ur":"حوالوں کے ساتھ چند دعائیں"},"Laatste derde van de nacht en optionele wekker":{"en":"Last third of the night and optional alarm","ar":"الثلث الأخير من الليل ومنبّه اختياري","fr":"Dernier tiers de la nuit et réveil facultatif","de":"Letztes Nachtdrittel und optionaler Wecker","tr":"Gecenin son üçte biri ve isteğe bağlı alarm","es":"Último tercio de la noche y alarma opcional","id":"Sepertiga malam terakhir dan alarm opsional","ur":"رات کا آخری تہائی حصہ اور اختیاری الارم"},"Een geselecteerde lichtscene bij adhan":{"en":"Selected lighting scene at adhan","ar":"مشهد إضاءة محدد عند الأذان","fr":"Éclairage sélectionné à l’adhan","de":"Ausgewählte Lichtszene beim Adhan","tr":"Ezanda seçilen ışık sahnesi","es":"Escena de iluminación al adhan","id":"Adegan lampu terpilih saat azan","ur":"اذان پر منتخب روشنی"},"Luister, reciteer uit het hoofd en plan je volgende herhaling":{"en":"Listen, recite from memory and schedule your next review","ar":"استمع ورتّل من الذاكرة وحدّد موعد المراجعة التالية","fr":"Écoutez, récitez de mémoire et planifiez votre prochaine révision","de":"Hören, auswendig rezitieren und die nächste Wiederholung planen","tr":"Dinle, ezberden oku ve sonraki tekrarını planla","es":"Escucha, recita de memoria y programa tu próximo repaso","id":"Dengarkan, baca dari hafalan, lalu jadwalkan pengulangan berikutnya","ur":"سنیں، زبانی پڑھیں اور اگلی دہرائی کا وقت مقرر کریں"},"Arabisch leren met uitspraak en voortgang per profiel":{"en":"Learn Arabic with audio and individual progress","ar":"تعلّم العربية مع النطق ومتابعة التقدم لكل ملف","fr":"Apprendre l’arabe avec prononciation et suivi par profil","de":"Arabisch lernen mit Aussprache und Fortschritt pro Profil","tr":"Sesli Arapça dersleri ve profil bazında ilerleme","es":"Aprende árabe con pronunciación y progreso por perfil","id":"Belajar bahasa Arab dengan pelafalan dan progres per profil","ur":"تلفظ کے ساتھ عربی سیکھیں اور ہر پروفائل کی پیش رفت دیکھیں"},"Vrijdagtijd en link naar Koranrecitatie":{"en":"Friday prayer time and recitation link","ar":"وقت الجمعة ورابط التلاوة","fr":"Horaire du vendredi et lien de récitation","de":"Freitagsgebetszeit und Rezitationslink","tr":"Cuma vakti ve tilavet bağlantısı","es":"Hora del viernes y enlace de recitación","id":"Waktu Jumat dan tautan tilawah","ur":"جمعہ کا وقت اور تلاوت کا لنک"},"Vastenindicaties voor witte dagen, maandag, donderdag, Arafah en Ashura":{"en":"Fasting guidance for white days, Mondays, Thursdays, Arafah and Ashura","ar":"إرشادات الصيام للأيام البيض والاثنين والخميس وعرفة وعاشوراء","fr":"Indications de jeûne pour les jours blancs, les lundis et jeudis, Arafat et Achoura","de":"Fastenhinweise für weiße Tage, Montag, Donnerstag, Arafat und Aschura","tr":"Beyaz günler, pazartesi, perşembe, Arefe ve Aşure için oruç bilgileri","es":"Orientación de ayuno para días blancos, lunes, jueves, Arafat y Ashura","id":"Panduan puasa hari putih, Senin, Kamis, Arafah, dan Asyura","ur":"ایامِ بیض، پیر، جمعرات، عرفہ اور عاشورا کے روزوں کی رہنمائی"},"Indicatieve 2,5%-berekening met eigen nisab":{"en":"Indicative 2.5% calculation with your nisab","ar":"حساب تقديري ٢٫٥٪ حسب نصابك","fr":"Calcul indicatif de 2,5 % avec votre nisab","de":"Unverbindliche 2,5-%-Berechnung mit eigenem Nisab","tr":"Kendi nisabınızla tahmini %2,5 hesap","es":"Cálculo orientativo del 2,5 % con tu nisab","id":"Perhitungan perkiraan 2,5% dengan nisab Anda","ur":"اپنے نصاب کے مطابق تخمینی ۲٫۵٪ حساب"},"Rustige tabletweergave binnen NoorHub":{"en":"Calm tablet display within NoorHub","ar":"عرض هادئ للجهاز اللوحي داخل NoorHub","fr":"Affichage tablette épuré dans NoorHub","de":"Ruhige Tablet-Ansicht in NoorHub","tr":"NoorHub içinde sade tablet ekranı","es":"Vista tranquila para tableta en NoorHub","id":"Tampilan tablet tenang di NoorHub","ur":"NoorHub میں سادہ ٹیبلٹ ڈسپلے"},"Bestaande Koranverskaart met audio":{"en":"Quran verse card with audio","ar":"بطاقة آية قرآنية مع صوت","fr":"Carte de verset avec audio","de":"Koranverskarte mit Audio","tr":"Sesli ayet kartı","es":"Tarjeta de aleya con audio","id":"Kartu ayat dengan audio","ur":"قرآنی آیت کارڈ بمع آڈیو"},"Configuratie, modules en systeemstatus":{"en":"Setup, modules and system status","ar":"الإعداد والوحدات وحالة النظام","fr":"Configuration, modules et état du système","de":"Einrichtung, Module und Systemstatus","tr":"Kurulum, modüller ve sistem durumu","es":"Configuración, módulos y estado del sistema","id":"Konfigurasi, modul dan status sistem","ur":"ترتیب، ماڈیولز اور نظام کی حالت"},"Een lokaal islamitisch smart-home dashboard. Kies zelf wat je gebruikt.":{"en":"A local Islamic smart home dashboard. Choose what you use.","ar":"لوحة منزل ذكي إسلامية محلية. اختر ما تستخدمه.","fr":"Un tableau islamique local. Choisissez vos fonctions.","de":"Ein lokales islamisches Smart-Home-Dashboard. Wähle deine Funktionen.","tr":"Yerel İslami akıllı ev paneli. Kullanacağınız işlevleri seçin.","es":"Un panel islámico local. Elige las funciones que utilizas.","id":"Dasbor rumah pintar Islami lokal. Pilih fitur yang digunakan.","ur":"مقامی اسلامی اسمارٹ ہوم ڈیش بورڈ۔ اپنے فیچرز منتخب کریں۔"},"Controleer de gebedskalender, de adhan en de speakers bij Instellingen.":{"en":"Check the prayer calendar, adhan and speakers in Settings.","ar":"راجع تقويم الصلاة والأذان ومكبرات الصوت في الإعدادات.","fr":"Vérifiez le calendrier des prières, l’adhan et les enceintes dans les paramètres.","de":"Prüfe Gebetskalender, Adhan und Lautsprecher in den Einstellungen.","tr":"Ayarlardan namaz takvimini, ezanı ve hoparlörleri kontrol edin.","es":"Revisa el calendario de oración, el adhan y los altavoces en Ajustes.","id":"Periksa kalender salat, azan, dan speaker di Pengaturan.","ur":"ترتیبات میں نماز کا تقویم، اذان اور اسپیکر دیکھیں۔"},"Je instellingen zijn lokaal opgeslagen. Je kunt ze altijd wijzigen via Instellingen.":{"en":"Your settings are stored locally. Change them any time in Settings.","ar":"إعداداتك محفوظة محليًا. يمكنك تعديلها في الإعدادات.","fr":"Vos paramètres sont locaux. Modifiez-les à tout moment dans Paramètres.","de":"Deine Einstellungen bleiben lokal und können jederzeit geändert werden.","tr":"Ayarlarınız yerel saklanır. Ayarlar’dan değiştirebilirsiniz.","es":"Tus ajustes se guardan localmente. Puedes cambiarlos cuando quieras.","id":"Pengaturan disimpan lokal. Ubah kapan saja di Pengaturan.","ur":"ترتیبات مقامی محفوظ ہیں۔ انہیں کسی بھی وقت ترتیبات میں بدلیں۔"},"Je kunt afronden zonder moskee of speakers. Functies met ontbrekende instellingen blijven onbruikbaar totdat je ze koppelt.":{"en":"You can finish without a mosque or speakers. Unconfigured features remain unavailable until connected.","ar":"يمكنك الإنهاء دون مسجد أو مكبرات صوت. تبقى الميزات غير المضبوطة غير متاحة حتى الربط.","fr":"Vous pouvez terminer sans mosquée ni enceintes. Les fonctions non configurées restent indisponibles.","de":"Du kannst ohne Moschee oder Lautsprecher abschließen. Nicht eingerichtete Funktionen bleiben unverfügbar.","tr":"Cami veya hoparlör olmadan bitirebilirsiniz. Ayarlanmayan işlevler bağlanana kadar kullanılamaz.","es":"Puedes terminar sin mezquita ni altavoces. Las funciones sin configurar no estarán disponibles.","id":"Selesaikan tanpa masjid atau speaker. Fitur belum terhubung tetap tidak tersedia.","ur":"مسجد یا اسپیکرز کے بغیر مکمل کر سکتے ہیں۔ غیر ترتیب شدہ فیچرز منسلک ہونے تک دستیاب نہیں۔"},"Kies zelf wat je ziet. Vergrendelde modules horen bij een hoger abonnement. Uitschakelen stopt ook nieuwe automatische acties. Control Center blijft altijd beschikbaar.":{"en":"Choose what you see. Locked modules need a higher plan. Disabling also stops new automatic actions. Control Center is always available.","ar":"اختر ما يظهر. الوحدات المقفلة تحتاج باقة أعلى. التعطيل يوقف الإجراءات التلقائية الجديدة. مركز التحكم متاح دائمًا.","fr":"Choisissez les modules visibles. Les modules verrouillés nécessitent une offre supérieure. La désactivation arrête les nouvelles actions automatiques. Le centre de contrôle reste disponible.","de":"Wähle die sichtbaren Module. Gesperrte Module brauchen ein höheres Abo. Deaktivieren stoppt neue automatische Aktionen. Das Kontrollzentrum bleibt verfügbar.","tr":"Görünen modülleri seçin. Kilitli modüller üst paket gerektirir. Kapatmak yeni otomatik işlemleri durdurur. Kontrol merkezi her zaman kullanılabilir.","es":"Elige módulos visibles. Los bloqueados requieren un plan superior. Desactivar detiene nuevas acciones automáticas. El centro de control sigue disponible.","id":"Pilih modul yang terlihat. Modul terkunci perlu paket lebih tinggi. Menonaktifkan menghentikan tindakan otomatis baru. Pusat kontrol selalu tersedia.","ur":"نظر آنے والے ماڈیولز منتخب کریں۔ مقفل ماڈیولز کے لیے اعلیٰ پیکیج چاہیے۔ بند کرنے سے نئے خودکار اعمال رک جاتے ہیں۔ کنٹرول سینٹر ہمیشہ دستیاب ہے۔"},"Voorgestelde prijzen per huishouden, inclusief btw. NoorHub voert geen betalingen uit.":{"en":"Proposed prices per household in euros, including VAT. NoorHub does not process payments.","ar":"الأسعار المقترحة لكل أسرة باليورو شاملة الضريبة. لا يعالج NoorHub المدفوعات.","fr":"Tarifs indicatifs par foyer, en euros TTC. NoorHub ne traite aucun paiement.","de":"Preisvorschläge pro Haushalt in Euro inklusive MwSt. NoorHub verarbeitet keine Zahlungen.","tr":"Hane başına KDV dahil önerilen avro fiyatları. NoorHub ödeme almaz.","es":"Precios orientativos por hogar en euros con IVA. NoorHub no procesa pagos.","id":"Usulan harga per rumah tangga dalam euro termasuk PPN. NoorHub tidak memproses pembayaran.","ur":"فی گھر مجوزہ قیمتیں یورو میں ٹیکس سمیت ہیں۔ NoorHub ادائیگیاں وصول نہیں کرتا۔"},"Plus alle functies uit het lagere pakket.":{"en":"Plus all features from the lower plan.","ar":"وجميع ميزات الباقة الأدنى.","fr":"Et toutes les fonctions de l’offre inférieure.","de":"Plus alle Funktionen des kleineren Pakets.","tr":"Alt paketin tüm işlevleri dahil.","es":"Más todas las funciones del plan inferior.","id":"Ditambah semua fitur paket di bawahnya.","ur":"اور نچلے پیکیج کی تمام خصوصیات۔"},"Je kunt in deze offline demo vrij wisselen tussen Basic, Plus en Family. Er wordt geen abonnement afgesloten en geen echte licentie verstrekt. Nieuwe modules zet je zelf aan via Modules.":{"en":"Switch freely between Basic, Plus and Family in this offline demo. No real subscription or license is issued. Enable new modules under Modules.","ar":"بدّل بين Basic وPlus وFamily في العرض دون اتصال. لا اشتراك أو ترخيص حقيقي. فعّل الوحدات الجديدة من الوحدات.","fr":"Passez librement de Basic à Plus et Family. Aucun abonnement ni licence réelle. Activez les nouveaux modules dans Modules.","de":"Wechsle frei zwischen Basic, Plus und Family. Kein echtes Abo oder Lizenz. Neue Module unter Module aktivieren.","tr":"Demoda Basic, Plus ve Family arasında geçiş yapın. Gerçek abonelik veya lisans yok. Yeni modülleri Modüller’den açın.","es":"Cambia entre Basic, Plus y Family en la demo. No se crea ninguna suscripción ni licencia real. Activa los nuevos módulos en Módulos.","id":"Beralih bebas antara Basic, Plus dan Family. Tidak ada langganan atau lisensi nyata. Aktifkan modul baru di Modul.","ur":"آف لائن ڈیمو میں Basic، Plus اور Family بدلیں۔ حقیقی رکنیت یا لائسنس جاری نہیں ہوتا۔ نئے ماڈیولز ماڈیولز میں فعال کریں۔"},"NoorHub gebruikt de kalender uit de officiële MAWAQIT-integratie. Log daar eenmalig in en kies je moskee.":{"en":"NoorHub uses the official MAWAQIT integration calendar. Sign in there once and select your mosque.","ar":"يستخدم NoorHub تقويم تكامل MAWAQIT الرسمي. سجل الدخول مرة واحدة واختر مسجدك.","fr":"NoorHub utilise le calendrier MAWAQIT officiel. Connectez-vous une fois et choisissez votre mosquée.","de":"NoorHub nutzt den offiziellen MAWAQIT-Kalender. Dort einmal anmelden und Moschee auswählen.","tr":"NoorHub resmi MAWAQIT takvimini kullanır. Bir kez giriş yapıp caminizi seçin.","es":"NoorHub usa el calendario oficial MAWAQIT. Inicia sesión una vez y elige tu mezquita.","id":"NoorHub memakai kalender integrasi MAWAQIT resmi. Masuk sekali dan pilih masjid Anda.","ur":"NoorHub سرکاری MAWAQIT کیلنڈر استعمال کرتا ہے۔ وہاں ایک بار لاگ ان کرکے مسجد منتخب کریں۔"},"Selecteer uitsluitend speakers die je wilt gebruiken. Kies bij voorkeur een bestaande groep in plaats van losse groepsleden.":{"en":"Select only speakers you want to use. Prefer an existing group over individual group members.","ar":"اختر مكبرات الصوت التي تريد استخدامها فقط. يفضل اختيار مجموعة موجودة بدل أعضائها منفردين.","fr":"Sélectionnez uniquement les enceintes voulues. Préférez un groupe existant à ses membres individuels.","de":"Nur gewünschte Lautsprecher wählen. Vorhandene Gruppe statt einzelner Mitglieder bevorzugen.","tr":"Yalnız kullanacağınız hoparlörleri seçin. Tek tek üyeler yerine mevcut grubu tercih edin.","es":"Elige solo los altavoces deseados. Prefiere un grupo existente a sus miembros individuales.","id":"Pilih hanya speaker yang diinginkan. Utamakan grup yang sudah ada.","ur":"صرف مطلوبہ اسپیکرز منتخب کریں۔ الگ ممبران کی بجائے موجودہ گروپ ترجیح دیں۔"},"Geen geschikte media players gevonden. Voeg Google Cast toe in Home Assistant.":{"en":"No suitable media players found. Add Google Cast in Home Assistant.","ar":"لم يتم العثور على مشغلات مناسبة. أضف Google Cast في Home Assistant.","fr":"Aucun lecteur compatible. Ajoutez Google Cast dans Home Assistant.","de":"Keine passenden Mediaplayer gefunden. Google Cast in Home Assistant hinzufügen.","tr":"Uygun medya oynatıcı bulunamadı. Home Assistant’a Google Cast ekleyin.","es":"No hay reproductores compatibles. Añade Google Cast en Home Assistant.","id":"Tidak ada pemutar yang sesuai. Tambahkan Google Cast di Home Assistant.","ur":"موزوں میڈیا پلیئر نہیں ملے۔ Home Assistant میں Google Cast شامل کریں۔"},"Bekijk direct hoe je thema eruitziet. Sla je keuze op voor alle apparaten.":{"en":"Preview your theme instantly. Save your choice for all devices.","ar":"عاين سمتك فورًا. احفظ اختيارك لجميع الأجهزة.","fr":"Prévisualisez votre thème en direct. Enregistrez votre choix pour tous vos appareils.","de":"Sie sehen Ihr Thema sofort in der Vorschau. Speichern Sie Ihre Auswahl für alle Geräte.","tr":"Temanızı anında önizleyin. Seçiminizi tüm cihazlar için kaydedin.","es":"Previsualiza tu tema al instante. Guarda tu elección para todos los dispositivos.","id":"Lihat pratinjau tema secara langsung. Simpan pilihan untuk semua perangkat.","ur":"اپنے تھیم کا پیش منظر فوراً دیکھیں۔ اپنا انتخاب سبھی آلات کے لیے محفوظ کریں۔"},"Vier exclusieve, lokaal opgeslagen ontwerpen. Ook met Basic kun je ze vrijblijvend bekijken.":{"en":"Three exclusive locally stored designs. Preview freely with Basic.","ar":"ثلاثة تصاميم حصرية محلية. يمكنك معاينتها مع Basic.","fr":"Trois designs exclusifs locaux. Aperçu gratuit avec Basic.","de":"Drei exklusive lokale Designs. Vorschau auch mit Basic.","tr":"Yerelde saklanan üç özel tasarım. Basic ile önizleyin.","es":"Tres diseños exclusivos locales. Vista previa con Basic.","id":"Tiga desain eksklusif lokal. Pratinjau dengan Basic.","ur":"تین مقامی خصوصی ڈیزائن۔ Basic میں بھی پیش منظر۔"},"Je bekijkt een exclusief thema als voorbeeld. Opslaan kan met Plus of Family.":{"en":"You are previewing an exclusive theme. Save with Plus or Family.","ar":"أنت تعاين سمة حصرية. الحفظ مع Plus أو Family.","fr":"Aperçu d’un thème exclusif. Enregistrement avec Plus ou Family.","de":"Exklusives Thema in der Vorschau. Speichern mit Plus oder Family.","tr":"Özel tema önizlemesi. Plus veya Family ile kaydedin.","es":"Vista previa de tema exclusivo. Guarda con Plus o Family.","id":"Pratinjau tema eksklusif. Simpan dengan Plus atau Family.","ur":"خصوصی تھیم کا پیش منظر۔ Plus یا Family میں محفوظ کریں۔"},"Automatisch volgt je apparaat. Zon volgt de lokale zonsondergang en zonsopkomst. Zonder zongegevens volgt Zon je apparaat.":{"en":"Automatic follows the tablet, phone or browser's light/dark preference.","ar":"يتبع الوضع التلقائي تفضيل الجهاز الفاتح أو الداكن.","fr":"Le mode automatique suit la préférence claire ou sombre de l’appareil.","de":"Automatisch folgt dem Hell-/Dunkelmodus des Geräts.","tr":"Otomatik, cihazın açık/koyu tercihini izler.","es":"Automático sigue la preferencia clara u oscura del dispositivo.","id":"Otomatis mengikuti preferensi terang/gelap perangkat.","ur":"خودکار موڈ آلے کی روشن یا تاریک ترجیح پر چلتا ہے۔"},"Tekstkleuren worden automatisch aangepast voor leesbaarheid. Bij een standaardthema maakt een eigen kleur het palet 'Eigen kleuren'. Bij een Signature-thema blijven de decoraties behouden.":{"en":"Text colors adjust automatically for readability. Customizing a standard theme creates a custom palette; Signature decorations stay intact.","ar":"تتغير ألوان النص تلقائيًا للوضوح. تخصيص سمة عادية ينشئ ألوانًا خاصة؛ تبقى زخارف Signature.","fr":"Les couleurs du texte s’ajustent automatiquement. Personnaliser un thème standard crée une palette ; les décors Signature sont conservés.","de":"Textfarben passen sich automatisch an. Eigene Farben erzeugen ein eigenes Palettenthema; Signature-Dekor bleibt erhalten.","tr":"Metin renkleri okunabilirlik için ayarlanır. Standart tema değişince özel palet oluşur; Signature süsleri korunur.","es":"Los colores de texto se ajustan automáticamente. Cambiar tema estándar crea paleta propia; la decoración Signature se conserva.","id":"Warna teks menyesuaikan otomatis. Mengubah tema standar membuat palet khusus; dekorasi Signature tetap.","ur":"متن کے رنگ خود بدلتے ہیں۔ معیاری تھیم بدلنے سے ذاتی پیلیٹ بنتا ہے؛ Signature سجاوٹ برقرار رہتی ہے۔"},"Nachtblauw, maan & lantaarns":{"en":"Midnight blue, moon & lanterns","ar":"أزرق ليلي وهلال وفوانيس","fr":"Bleu nuit, lune et lanternes","de":"Nachtblau, Mond & Laternen","tr":"Gece mavisi, ay ve fenerler","es":"Azul noche, luna y faroles","id":"Biru malam, bulan & lentera","ur":"رات کا نیلا، چاند اور لالٹینیں"},"Zwart & goud":{"en":"Black & gold","ar":"أسود وذهبي","fr":"Noir et or","de":"Schwarz & Gold","tr":"Siyah ve altın","es":"Negro y oro","id":"Hitam & emas","ur":"سیاہ اور سونا"},"Groen & koper":{"en":"Green & copper","ar":"أخضر ونحاسي","fr":"Vert et cuivre","de":"Grün & Kupfer","tr":"Yeşil ve bakır","es":"Verde y cobre","id":"Hijau & tembaga","ur":"سبز اور تانبا"},"Gebruik de kioskmodus van je tablet of browser voor permanente weergave.":{"en":"Use your tablet or browser kiosk mode for permanent display.","ar":"استخدم وضع الكشك للعرض الدائم.","fr":"Utilisez le mode kiosque pour un affichage permanent.","de":"Für Daueranzeige den Kioskmodus verwenden.","tr":"Sürekli ekran için kiosk modunu kullanın.","es":"Usa el modo quiosco para mostrar de forma permanente.","id":"Gunakan mode kios untuk tampilan permanen.","ur":"مستقل ڈسپلے کے لیے کیوسک موڈ استعمال کریں۔"},"Speelt eenmaal per gebed, alleen na inschakelen":{"en":"Plays once per prayer, only when enabled","ar":"يعمل مرة لكل صلاة بعد التفعيل","fr":"Une fois par prière, seulement si activé","de":"Einmal pro Gebet, nur wenn aktiviert","tr":"Etkinleştirildiğinde namaz başına bir kez","es":"Una vez por oración, solo si está activado","id":"Sekali per salat, hanya jika aktif","ur":"فعال ہونے پر ہر نماز میں ایک بار"},"Direct uit bij inschakelen. Geen polling.":{"en":"Turns off immediately on power-on. No polling.","ar":"إيقاف فوري عند التشغيل. دون فحص دوري.","fr":"Éteint dès l’allumage. Sans interrogation périodique.","de":"Sofort aus beim Einschalten. Keine Abfrageintervalle.","tr":"Açılınca hemen kapanır. Periyodik sorgu yok.","es":"Apaga inmediatamente al encender. Sin sondeo periódico.","id":"Mati segera saat dinyalakan. Tanpa polling.","ur":"آن ہوتے ہی بند۔ وقفے وقفے سے چیک نہیں۔"},"Internetblokkering volgt later; TV wordt nooit automatisch aangezet.":{"en":"Internet blocking is planned; TV is never switched on automatically.","ar":"حظر الإنترنت لاحقًا؛ لا يتم تشغيل التلفاز تلقائيًا.","fr":"Blocage Internet prévu ; la TV ne s’allume jamais automatiquement.","de":"Internetsperre folgt später; TV wird nie automatisch eingeschaltet.","tr":"İnternet engeli daha sonra; TV otomatik açılmaz.","es":"Bloqueo de Internet pendiente; la TV nunca se enciende automáticamente.","id":"Pemblokiran internet menyusul; TV tidak pernah dinyalakan otomatis.","ur":"انٹرنیٹ بلاک بعد میں؛ ٹی وی خودکار آن نہیں ہوگا۔"},"Bron: gekozen MAWAQIT-moskee. Religieuze dagen kunnen lokaal afwijken.":{"en":"Source: selected MAWAQIT mosque. Religious dates may vary locally.","ar":"المصدر: مسجد MAWAQIT المختار. قد تختلف الأيام الدينية محليًا.","fr":"Source : mosquée MAWAQIT choisie. Les dates religieuses peuvent varier localement.","de":"Quelle: gewählte MAWAQIT-Moschee. Religiöse Tage können lokal abweichen.","tr":"Kaynak: seçilen MAWAQIT camisi. Dini günler yerel olarak değişebilir.","es":"Fuente: mezquita MAWAQIT seleccionada. Las fechas pueden variar localmente.","id":"Sumber: masjid MAWAQIT terpilih. Tanggal keagamaan dapat berbeda setempat.","ur":"ماخذ: منتخب MAWAQIT مسجد۔ مذہبی تاریخیں مقامی طور پر مختلف ہو سکتی ہیں۔"},"Indicatieve maandweergave (29 of 30 dagen); 13, 14 en 15 gemarkeerd.":{"en":"Indicative month view (29 or 30 days); 13, 14 and 15 highlighted.","ar":"عرض شهري تقريبي (٢٩ أو ٣٠ يومًا)؛ تمييز ١٣ و١٤ و١٥.","fr":"Mois indicatif (29 ou 30 jours) ; 13, 14 et 15 en évidence.","de":"Ungefähre Monatsansicht (29 oder 30 Tage); 13, 14 und 15 markiert.","tr":"Tahmini ay görünümü (29 veya 30 gün); 13, 14 ve 15 işaretli.","es":"Vista mensual orientativa (29 o 30 días); 13, 14 y 15 marcados.","id":"Tampilan bulan perkiraan (29 atau 30 hari); 13, 14 dan 15 ditandai.","ur":"تخمینی مہینہ (۲۹ یا ۳۰ دن)؛ ۱۳، ۱۴، ۱۵ نمایاں۔"},"Vrijwillig persoonlijk overzicht met één gedeeld profiel. Geen ranglijst.":{"en":"Optional tracking with one shared profile. No rankings.","ar":"متابعة اختيارية بملف مشترك واحد من دون ترتيب.","fr":"Suivi facultatif avec un profil partagé. Aucun classement.","de":"Freiwilliger Überblick mit einem gemeinsamen Profil. Keine Rangliste.","tr":"Tek bir ortak profille isteğe bağlı takip. Sıralama yok.","es":"Registro opcional con un perfil compartido. Sin clasificación.","id":"Catatan opsional dengan satu profil bersama. Tanpa peringkat.","ur":"ایک مشترکہ پروفائل کے ساتھ اختیاری ریکارڈ۔ کوئی درجہ بندی نہیں۔"},"Kleine bibliotheek zonder audio.":{"en":"Small library without audio.","ar":"مكتبة صغيرة دون صوت.","fr":"Petite bibliothèque sans audio.","de":"Kleine Bibliothek ohne Audio.","tr":"Ses kaydı içermeyen küçük kitaplık.","es":"Biblioteca breve sin audio.","id":"Pustaka ringkas tanpa audio.","ur":"آڈیو کے بغیر مختصر لائبریری۔"},"Eenmalig op de berekende starttijd":{"en":"Once at the calculated start time","ar":"مرة واحدة عند وقت البدء المحسوب","fr":"Une fois à l’heure calculée","de":"Einmal zur berechneten Startzeit","tr":"Hesaplanan başlangıçta bir kez","es":"Una vez a la hora calculada","id":"Sekali pada waktu mulai yang dihitung","ur":"حساب شدہ وقت پر ایک بار"},"Activeert de gekozen Home Assistant-scène bij adhan":{"en":"Activates the selected Home Assistant scene at adhan","ar":"يفعّل مشهد Home Assistant المختار عند الأذان","fr":"Active la scène Home Assistant choisie à l’adhan","de":"Aktiviert die gewählte HA-Szene beim Adhan","tr":"Ezanda seçili HA sahnesini etkinleştirir","es":"Activa la escena HA elegida al adhan","id":"Aktifkan adegan HA terpilih saat azan","ur":"اذان پر منتخب Home Assistant منظر فعال کرتا ہے"},"Eén scène zonder automatisch herstel.":{"en":"One scene without automatic restoration.","ar":"مشهد واحد دون استعادة تلقائية.","fr":"Une scène sans restauration automatique.","de":"Eine Szene ohne automatische Wiederherstellung.","tr":"Tek sahne, otomatik geri yükleme yok.","es":"Una escena sin restauración automática.","id":"Satu adegan tanpa pemulihan otomatis.","ur":"ایک منظر، خودکار بحالی کے بغیر۔"},"Volg je voortgang en leerdoel. Verzen worden niet automatisch herhaald.":{"en":"Track progress and learning goals. Verses do not repeat automatically.","ar":"تابع التقدم وهدف الحفظ. لا تتكرر الآيات تلقائيًا.","fr":"Suivez vos progrès et votre objectif. Les versets ne sont pas répétés automatiquement.","de":"Fortschritt und Lernziel im Blick. Verse werden nicht automatisch wiederholt.","tr":"Hedefinizi ve ilerlemenizi takip edin. Ayetler otomatik tekrarlanmaz.","es":"Sigue tu progreso y tu objetivo. Las aleyas no se repiten automáticamente.","id":"Pantau kemajuan dan target belajar. Ayat tidak diulang otomatis.","ur":"اپنا ہدف اور پیش رفت دیکھیں۔ آیات خودکار طور پر نہیں دہرائی جاتیں۔"},"Lokale oefenkaart; geen kindaccounts, geluid of verhalen.":{"en":"Local practice card; no child accounts, audio or stories.","ar":"بطاقة تدريب محلية؛ لا حسابات أطفال أو صوت أو قصص.","fr":"Exercice local ; pas de compte enfant, audio ni histoires.","de":"Lokale Übung; keine Kinderkonten, Audio oder Geschichten.","tr":"Yerel alıştırma; çocuk hesabı, ses veya hikâye yok.","es":"Ejercicio local; sin cuentas infantiles, audio ni historias.","id":"Latihan lokal; tanpa akun anak, suara atau cerita.","ur":"مقامی مشق؛ بچوں کے اکاؤنٹس، آواز یا کہانیاں نہیں۔"},"Moskee publiceert geen komende tijd":{"en":"Mosque has no upcoming time published","ar":"المسجد لم ينشر موعدًا قادمًا","fr":"La mosquée n’a pas publié le prochain horaire","de":"Moschee hat keine kommende Zeit veröffentlicht","tr":"Cami yaklaşan vakti yayımlamadı","es":"La mezquita no publica próximo horario","id":"Masjid belum menerbitkan waktu berikutnya","ur":"مسجد نے اگلا وقت شائع نہیں کیا"},"Vrijdag: neem tijd voor recitatie van Soera Al-Kahf en salawat.":{"en":"Friday: make time for Surah Al-Kahf and salawat.","ar":"الجمعة: خصص وقتًا لتلاوة سورة الكهف والصلاة على النبي.","fr":"Vendredi : prenez le temps de réciter Al-Kahf et les salawat.","de":"Freitag: Zeit für Sure Al-Kahf und Salawat nehmen.","tr":"Cuma: Kehf suresi ve salavata zaman ayırın.","es":"Viernes: dedica tiempo a la sura Al-Kahf y salawat.","id":"Jumat: luangkan waktu membaca Al-Kahf dan selawat.","ur":"جمعہ: سورۃ الکہف اور درود کے لیے وقت نکالیں۔"},"Geen automatische herinnering in deze release.":{"en":"No automatic reminder in this release.","ar":"لا تذكير تلقائي في هذا الإصدار.","fr":"Pas de rappel automatique dans cette version.","de":"Keine automatische Erinnerung in dieser Version.","tr":"Bu sürümde otomatik hatırlatma yok.","es":"Sin recordatorio automático en esta versión.","id":"Tanpa pengingat otomatis di rilis ini.","ur":"اس ورژن میں خودکار یاد دہانی نہیں۔"},"Maandag, donderdag en de witte dagen (13, 14, 15).":{"en":"Monday, Thursday and the white days (13, 14, 15).","ar":"الاثنين والخميس والأيام البيض (١٣، ١٤، ١٥).","fr":"Lundi, jeudi et jours blancs (13, 14, 15).","de":"Montag, Donnerstag und weiße Tage (13, 14, 15).","tr":"Pazartesi, perşembe ve beyaz günler (13, 14, 15).","es":"Lunes, jueves y días blancos (13, 14, 15).","id":"Senin, Kamis dan hari putih (13, 14, 15).","ur":"پیر، جمعرات اور ایام بیض (۱۳، ۱۴، ۱۵)۔"},"Niet automatisch vasten adviseren op Eid of de dagen van Tashriq. Controleer lokaal de islamitische datum.":{"en":"No automatic fasting recommendation on Eid or Tashriq days. Check the local Islamic date.","ar":"لا توصية تلقائية بالصيام في العيد أو أيام التشريق. تحقق من التاريخ المحلي.","fr":"Pas de recommandation automatique de jeûne à l’Aïd ou durant Tashriq. Vérifiez la date locale.","de":"Keine automatische Fastenempfehlung an Eid oder Taschriq. Lokales Datum prüfen.","tr":"Bayram ve teşrik günlerinde otomatik oruç önerisi yok. Yerel hicri tarihi kontrol edin.","es":"Sin recomendación automática en Eid o Tashriq. Comprueba la fecha local.","id":"Tanpa anjuran otomatis saat Id atau hari Tasyrik. Periksa tanggal setempat.","ur":"عید یا ایام تشریق میں خودکار روزے کی سفارش نہیں۔ مقامی ہجری تاریخ چیک کریں۔"},"Eenvoudige rekenhulp, geen religieus of financieel oordeel. Controleer nisab, hawl, bezittingen en aftrekposten bij een deskundige. Bedragen worden niet opgeslagen.":{"en":"Simple calculator, not a religious or financial ruling. Check nisab, hawl, assets and deductions with an expert. Amounts are not stored.","ar":"حاسبة مبسطة وليست فتوى أو حكمًا ماليًا. تحقق من النصاب والحول والأموال والخصومات مع مختص. لا تحفظ المبالغ.","fr":"Calcul simple, pas d’avis religieux ni financier. Vérifiez nisab, hawl, biens et déductions avec un spécialiste. Montants non stockés.","de":"Einfache Rechenhilfe, kein religiöses oder finanzielles Urteil. Nisab, Hawl, Vermögen und Abzüge fachlich prüfen. Beträge werden nicht gespeichert.","tr":"Basit hesaplayıcı; dini veya mali hüküm değildir. Nisap, havl, varlık ve kesintileri uzmana danışın. Tutarlar saklanmaz.","es":"Calculadora simple, no dictamen religioso o financiero. Consulta nisab, hawl, bienes y deducciones con un experto. No se guardan importes.","id":"Kalkulator sederhana, bukan fatwa atau keputusan keuangan. Periksa nisab, haul, aset dan potongan dengan ahli. Nominal tidak disimpan.","ur":"سادہ حساب، مذہبی یا مالی فیصلہ نہیں۔ نصاب، حول، اثاثے اور کٹوتی ماہر سے چیک کریں۔ رقم محفوظ نہیں ہوتی۔"},"Selecteer eerst één of meerdere speakers.":{"en":"Select one or more speakers first.","ar":"اختر مكبر صوت واحدًا أو أكثر أولًا.","fr":"Sélectionnez d’abord une ou plusieurs enceintes.","de":"Zuerst einen oder mehrere Lautsprecher wählen.","tr":"Önce bir veya daha fazla hoparlör seçin.","es":"Selecciona uno o más altavoces primero.","id":"Pilih satu atau beberapa speaker dahulu.","ur":"پہلے ایک یا زیادہ اسپیکرز منتخب کریں۔"},"Gebruik voor synchroon multiroom een bestaande Cast-groep; NoorHub maakt geen Google-groepen aan.":{"en":"Use an existing Cast group for synchronized multiroom; NoorHub does not create Google groups.","ar":"استخدم مجموعة Cast موجودة للصوت المتزامن؛ لا ينشئ NoorHub مجموعات Google.","fr":"Utilisez un groupe Cast existant pour le multiroom synchronisé ; NoorHub ne crée pas de groupes Google.","de":"Für synchrones Multiroom eine bestehende Cast-Gruppe nutzen; NoorHub erstellt keine Google-Gruppen.","tr":"Senkron çoklu oda için mevcut Cast grubunu kullanın; NoorHub Google grubu oluşturmaz.","es":"Usa un grupo Cast existente para multiroom sincronizado; NoorHub no crea grupos Google.","id":"Gunakan grup Cast yang ada untuk multiroom sinkron; NoorHub tidak membuat grup Google.","ur":"ہم آہنگ ملٹی روم کے لیے موجودہ Cast گروپ استعمال کریں؛ NoorHub گوگل گروپ نہیں بناتا۔"},"Alleen gebruiken op één Home Assistant-installatie":{"en":"Use on one Home Assistant installation only","ar":"استخدمه في تثبيت Home Assistant واحد فقط","fr":"Utiliser sur une seule installation Home Assistant","de":"Nur auf einer Home Assistant-Installation verwenden","tr":"Yalnız tek Home Assistant kurulumunda kullanın","es":"Usar en una sola instalación Home Assistant","id":"Gunakan hanya di satu instalasi Home Assistant","ur":"صرف ایک Home Assistant تنصیب پر استعمال کریں"},"Optioneel. Bij leeg veld gebruikt NoorHub de gekozen Arabische TTS.":{"en":"Optional. If blank, NoorHub uses the selected Arabic TTS.","ar":"اختياري. إن كان فارغًا يستخدم NoorHub تحويل النص إلى كلام بالعربية المختار.","fr":"Facultatif. Si vide, NoorHub utilise le TTS arabe choisi.","de":"Optional. Leer verwendet NoorHub die gewählte arabische TTS.","tr":"İsteğe bağlı. Boşsa seçilen Arapça TTS kullanılır.","es":"Opcional. Si está vacío, NoorHub usa el TTS árabe elegido.","id":"Opsional. Jika kosong, NoorHub memakai TTS Arab terpilih.","ur":"اختیاری۔ خالی ہو تو NoorHub منتخب عربی TTS استعمال کرتا ہے۔"},"Eenmaal bij het laatste derde":{"en":"Once at the last third","ar":"مرة عند الثلث الأخير","fr":"Une fois au dernier tiers","de":"Einmal zum letzten Drittel","tr":"Son üçte birde bir kez","es":"Una vez en el último tercio","id":"Sekali pada sepertiga terakhir","ur":"آخری تہائی پر ایک بار"},"TTS moet taalcode ar ondersteunen. Er wordt geen Arabische opname meegeleverd.":{"en":"TTS must support Arabic (ar). No Arabic recording is bundled.","ar":"يجب أن يدعم TTS اللغة العربية (ar). لا يوجد تسجيل عربي مرفق.","fr":"Le TTS doit prendre en charge l’arabe (ar). Aucun enregistrement arabe inclus.","de":"TTS muss Arabisch (ar) unterstützen. Keine arabische Aufnahme enthalten.","tr":"TTS Arapçayı (ar) desteklemeli. Arapça kayıt dahil değil.","es":"TTS debe admitir árabe (ar). No se incluye grabación árabe.","id":"TTS harus mendukung bahasa Arab (ar). Rekaman Arab tidak disertakan.","ur":"TTS عربی (ar) کی حمایت کرے۔ عربی ریکارڈنگ شامل نہیں۔"},"Adhan tot iqama plus ingestelde tijd":{"en":"Adhan to iqama plus configured time","ar":"من الأذان إلى الإقامة زائد الوقت المحدد","fr":"De l’adhan à l’iqama plus la durée réglée","de":"Adhan bis Iqama plus eingestellte Zeit","tr":"Ezan ile kamet arası ve ek süre","es":"Del adhan a iqama más tiempo configurado","id":"Azan hingga ikamah plus waktu tambahan","ur":"اذان سے اقامت تک جمع مقررہ وقت"},"Koppel eerst je MAWAQIT-moskee om echte gebedstijden te tonen.":{"en":"Connect your MAWAQIT mosque to show real prayer times.","ar":"اربط مسجد MAWAQIT لعرض أوقات الصلاة الحقيقية.","fr":"Connectez votre mosquée MAWAQIT pour les horaires réels.","de":"MAWAQIT-Moschee verbinden, um echte Gebetszeiten anzuzeigen.","tr":"Gerçek namaz vakitleri için MAWAQIT caminizi bağlayın.","es":"Conecta tu mezquita MAWAQIT para ver horarios reales.","id":"Hubungkan masjid MAWAQIT untuk waktu salat nyata.","ur":"حقیقی اوقات کے لیے MAWAQIT مسجد جوڑیں۔"},"Geavanceerd: Hijri-sensoren (automatisch gekoppeld indien mogelijk)":{"en":"Advanced: Hijri sensors (linked automatically when possible)","ar":"متقدم: مستشعرات هجري (ربط تلقائي إن أمكن)","fr":"Avancé : capteurs hégiriens (liaison automatique si possible)","de":"Erweitert: Hidschra-Sensoren (wenn möglich automatisch verknüpft)","tr":"Gelişmiş: Hicri sensörler (mümkünse otomatik bağlantı)","es":"Avanzado: sensores hégira (enlace automático si es posible)","id":"Lanjutan: sensor Hijriah (terhubung otomatis jika memungkinkan)","ur":"اعلیٰ: ہجری سینسرز (ممکن ہو تو خودکار ربط)"},"Betalen is hier niet mogelijk. Vraag NoorHub om een licentie voor deze installatie.":{"en":"Payments are unavailable here. Contact NoorHub for a licence for this installation.","ar":"الدفع غير متاح هنا. اطلب من NoorHub ترخيصًا لهذا التثبيت.","fr":"Le paiement est indisponible ici. Demandez à NoorHub une licence pour cette installation.","de":"Hier sind keine Zahlungen möglich. Frage NoorHub nach einer Lizenz für diese Installation.","tr":"Burada ödeme yapılamaz. Bu kurulum için NoorHub’dan lisans isteyin.","es":"No puedes pagar aquí. Pide a NoorHub una licencia para esta instalación.","id":"Pembayaran tidak tersedia di sini. Hubungi NoorHub untuk lisensi instalasi ini.","ur":"یہاں ادائیگی دستیاب نہیں۔ اس تنصیب کے لیے NoorHub سے لائسنس طلب کریں۔"},"De publieke licentiesleutel ontbreekt. Basic blijft beschikbaar. Zie de installatiehandleiding.":{"en":"The public licence key is missing. Basic remains available. See the installation guide.","ar":"مفتاح الترخيص العام غير موجود. يظل Basic متاحًا. راجع دليل التثبيت.","fr":"La clé publique de licence manque. Basic reste disponible. Consultez le guide d’installation.","de":"Der öffentliche Lizenzschlüssel fehlt. Basic bleibt verfügbar. Siehe Installationsanleitung.","tr":"Genel lisans anahtarı eksik. Basic kullanılabilir. Kurulum kılavuzuna bakın.","es":"Falta la clave pública de licencia. Basic sigue disponible. Consulta la guía de instalación.","id":"Kunci publik lisensi belum tersedia. Basic tetap tersedia. Lihat panduan instalasi.","ur":"لائسنس کی عوامی کلید موجود نہیں۔ Basic دستیاب ہے۔ تنصیب کی ہدایات دیکھیں۔"},"Bij afloop blijven je gratis functies en opgeslagen gegevens behouden. Betaalde modules moeten na een nieuwe activering zo nodig opnieuw worden aangezet.":{"en":"When a license expires, free features and saved data remain. Paid modules may need to be enabled again after renewal.","ar":"عند انتهاء الترخيص تبقى الميزات المجانية والبيانات. قد يلزم تفعيل الوحدات المدفوعة مجددًا بعد التجديد.","fr":"À expiration, fonctions gratuites et données restent disponibles. Réactivez les modules payants après renouvellement si nécessaire.","de":"Bei Ablauf bleiben freie Funktionen und Daten erhalten. Bezahlmodule nach Verlängerung ggf. erneut einschalten.","tr":"Süre bitince ücretsiz işlevler ve veriler kalır. Yenilemeden sonra ücretli modülleri yeniden açmak gerekebilir.","es":"Al caducar se conservan funciones gratuitas y datos. Puede ser necesario reactivar módulos de pago tras renovar.","id":"Saat kedaluwarsa fitur gratis dan data tetap ada. Aktifkan kembali modul berbayar setelah perpanjangan jika perlu.","ur":"ختم ہونے پر مفت فیچرز اور محفوظ ڈیٹا برقرار۔ تجدید پر بامعاوضہ ماڈیولز دوبارہ فعال کرنا پڑ سکتا ہے۔"},"Gebruik het instellingenpaneel.":{"en":"Use the settings panel.","ar":"استخدم لوحة الإعدادات.","fr":"Utilisez les paramètres.","de":"Einstellungen verwenden.","tr":"Ayarlar panelini kullanın.","es":"Usa el panel de ajustes.","id":"Gunakan panel pengaturan.","ur":"ترتیبات کا پینل استعمال کریں۔"},"Kies eerst Arabische audio of TTS.":{"en":"Choose Arabic audio or TTS first.","ar":"اختر الصوت العربي أو TTS أولًا.","fr":"Choisissez d’abord l’audio ou le TTS arabe.","de":"Zuerst arabisches Audio oder TTS wählen.","tr":"Önce Arapça ses veya TTS seçin.","es":"Elige primero audio árabe o TTS.","id":"Pilih audio Arab atau TTS dahulu.","ur":"پہلے عربی آڈیو یا TTS منتخب کریں۔"},"Waarde buiten het toegestane bereik":{"en":"Value outside allowed range","ar":"القيمة خارج النطاق المسموح","fr":"Valeur hors limites","de":"Wert außerhalb des zulässigen Bereichs","tr":"Değer izin verilen aralık dışında","es":"Valor fuera del intervalo permitido","id":"Nilai di luar rentang yang diizinkan","ur":"قیمت مجاز حد سے باہر"},"Volledig scherm niet beschikbaar in deze browser.":{"en":"Full screen unavailable in this browser.","ar":"ملء الشاشة غير متاح في هذا المتصفح.","fr":"Plein écran indisponible dans ce navigateur.","de":"Vollbild in diesem Browser nicht verfügbar.","tr":"Bu tarayıcıda tam ekran kullanılamıyor.","es":"Pantalla completa no disponible en este navegador.","id":"Layar penuh tidak tersedia di browser ini.","ur":"اس براؤزر میں مکمل اسکرین دستیاب نہیں۔"},"Betaalde modules worden uitgeschakeld. Doorgaan naar Basic?":{"en":"Paid modules will be disabled. Continue to Basic?","ar":"سيتم تعطيل الوحدات المدفوعة. المتابعة إلى Basic؟","fr":"Les modules payants seront désactivés. Revenir à Basic ?","de":"Bezahlmodule werden deaktiviert. Zu Basic wechseln?","tr":"Ücretli modüller kapatılacak. Basic’e geçilsin mi?","es":"Se desactivarán módulos de pago. ¿Volver a Basic?","id":"Modul berbayar dinonaktifkan. Lanjut ke Basic?","ur":"بامعاوضہ ماڈیول بند ہوں گے۔ Basic پر جائیں؟"},"Niet bereikbaar":{"en":"Unavailable","ar":"غير متاح","fr":"Indisponible","de":"Nicht erreichbar","tr":"Erişilemiyor","es":"No disponible","id":"Tidak tersedia","ur":"دستیاب نہیں"},"niet bereikbaar":{"en":"unavailable","ar":"غير متاح","fr":"indisponible","de":"nicht erreichbar","tr":"erişilemiyor","es":"no disponible","id":"tidak tersedia","ur":"دستیاب نہیں"},"ontbreekt":{"en":"missing","ar":"مفقود","fr":"manquant","de":"fehlt","tr":"eksik","es":"falta","id":"tidak ada","ur":"موجود نہیں"},"groep":{"en":"group","ar":"مجموعة","fr":"groupe","de":"Gruppe","tr":"grup","es":"grupo","id":"grup","ur":"گروپ"},"niet beschikbaar":{"en":"unavailable","ar":"غير متاح","fr":"indisponible","de":"nicht verfügbar","tr":"kullanılamıyor","es":"no disponible","id":"tidak tersedia","ur":"دستیاب نہیں"},"idle":{"en":"idle","ar":"خامل","fr":"inactif","de":"inaktiv","tr":"boşta","es":"inactivo","id":"diam","ur":"غیر فعال"},"playing":{"en":"playing","ar":"قيد التشغيل","fr":"en lecture","de":"wird abgespielt","tr":"çalıyor","es":"reproduciendo","id":"memutar","ur":"چل رہا ہے"},"paused":{"en":"paused","ar":"متوقف مؤقتًا","fr":"en pause","de":"pausiert","tr":"duraklatıldı","es":"en pausa","id":"dijeda","ur":"وقفہ"},"off":{"en":"off","ar":"متوقف","fr":"éteint","de":"aus","tr":"kapalı","es":"apagado","id":"mati","ur":"بند"},"on":{"en":"on","ar":"مفعّل","fr":"allumé","de":"ein","tr":"açık","es":"encendido","id":"menyala","ur":"آن"},"unavailable":{"en":"unavailable","ar":"غير متاح","fr":"indisponible","de":"nicht verfügbar","tr":"kullanılamıyor","es":"no disponible","id":"tidak tersedia","ur":"دستیاب نہیں"},"unknown":{"en":"unknown","ar":"غير معروف","fr":"inconnu","de":"unbekannt","tr":"bilinmiyor","es":"desconocido","id":"tidak diketahui","ur":"نامعلوم"},"Geen Home Assistant-verbinding":{"en":"No Home Assistant connection","ar":"لا اتصال بـ Home Assistant","fr":"Pas de connexion Home Assistant","de":"Keine Home Assistant-Verbindung","tr":"Home Assistant bağlantısı yok","es":"Sin conexión a Home Assistant","id":"Tidak ada koneksi Home Assistant","ur":"Home Assistant سے رابطہ نہیں"},"Module uitgeschakeld":{"en":"Module disabled","ar":"الوحدة معطلة","fr":"Module désactivé","de":"Modul deaktiviert","tr":"Modül kapalı","es":"Módulo desactivado","id":"Modul dinonaktifkan","ur":"ماڈیول بند"},"Onbekende instelling":{"en":"Unknown setting","ar":"إعداد غير معروف","fr":"Paramètre inconnu","de":"Unbekannte Einstellung","tr":"Bilinmeyen ayar","es":"Ajuste desconocido","id":"Pengaturan tidak dikenal","ur":"نامعلوم ترتیب"},"Ongeldige taal":{"en":"Invalid language","ar":"لغة غير صالحة","fr":"Langue invalide","de":"Ungültige Sprache","tr":"Geçersiz dil","es":"Idioma no válido","id":"Bahasa tidak valid","ur":"غلط زبان"},"Ongeldige valuta":{"en":"Invalid currency","ar":"عملة غير صالحة","fr":"Devise invalide","de":"Ungültige Währung","tr":"Geçersiz para birimi","es":"Moneda no válida","id":"Mata uang tidak valid","ur":"غلط کرنسی"},"Geldbedragen worden niet omgerekend. Gebruik één valuta voor alle velden.":{"en":"Amounts are not converted. Use one currency for every field.","ar":"لا يتم تحويل المبالغ. استخدم عملة واحدة لكل الحقول.","fr":"Les montants ne sont pas convertis. Utilisez une seule devise.","de":"Beträge werden nicht umgerechnet. Eine Währung für alle Felder verwenden.","tr":"Tutarlar dönüştürülmez. Tüm alanlarda tek para birimi kullanın.","es":"Los importes no se convierten. Usa una moneda para todos los campos.","id":"Nominal tidak dikonversi. Gunakan satu mata uang untuk semua kolom.","ur":"رقم تبدیل نہیں ہوتی۔ تمام خانوں میں ایک ہی کرنسی استعمال کریں۔"},"Nederlands":{"en":"Dutch","ar":"الهولندية","fr":"néerlandais","de":"Niederländisch","tr":"Hollandaca","es":"neerlandés","id":"Belanda","ur":"ڈچ"},"Vrede zij met jullie.":{"en":"Peace be upon you.","ar":"السَّلَامُ عَلَيْكُمْ","fr":"Que la paix soit sur vous.","de":"Friede sei mit euch.","tr":"Selam üzerinize olsun.","es":"La paz sea con vosotros.","id":"Semoga keselamatan atas kalian.","ur":"آپ پر سلامتی ہو۔"},"Een persoonlijk leesplan voor Ramadan of het hele jaar":{"en":"A personal Quran reading plan for Ramadan or any time of year","ar":"خطة شخصية لقراءة القرآن في رمضان أو طوال العام","fr":"Un programme personnel de lecture pour le Ramadan ou toute l’année","de":"Dein Leseplan für Ramadan oder das ganze Jahr","tr":"Ramazan veya tüm yıl için kişisel okuma planı","es":"Un plan de lectura personal para Ramadán o todo el año","id":"Rencana membaca pribadi untuk Ramadan atau sepanjang tahun","ur":"رمضان یا پورے سال کے لیے ذاتی مطالعے کا منصوبہ"},"Geen Nederlandse hadieth beschikbaar.":{"en":"No Dutch hadith available.","ar":"لا يتوفر حديث باللغة الهولندية.","fr":"Aucun hadith en néerlandais.","de":"Kein niederländischer Hadith verfügbar.","tr":"Felemenkçe hadis yok.","es":"No hay hadices en neerlandés.","id":"Hadis berbahasa Belanda tidak tersedia.","ur":"ڈچ زبان میں حدیث دستیاب نہیں۔"},"Nederlands Islamitisch Centrum":{"en":"Dutch Islamic Centre","ar":"المركز الإسلامي الهولندي","fr":"Centre islamique néerlandais","de":"Niederländisches Islamisches Zentrum","tr":"Hollanda İslam Merkezi","es":"Centro Islámico Neerlandés","id":"Pusat Islam Belanda","ur":"ڈچ اسلامی مرکز"},"Koran 20:114":{"en":"Quran 20:114","ar":"القرآن ٢٠:١١٤","fr":"Coran 20:114","de":"Koran 20:114","tr":"Kur’an 20:114","es":"Corán 20:114","id":"Al-Qur’an 20:114","ur":"قرآن ۲۰:۱۱۴"},"De recitatie kon hier niet worden afgespeeld.":{"en":"The recitation could not be played here.","ar":"تعذر تشغيل التلاوة هنا.","fr":"Lecture de la récitation impossible ici.","de":"Rezitation hier nicht abspielbar.","tr":"Tilavet burada oynatılamadı.","es":"No se pudo reproducir aquí la recitación.","id":"Tilawah tidak dapat diputar di sini.","ur":"یہاں تلاوت نہیں چل سکی۔"},"Deze speaker geeft geen afspeelpositie door.":{"en":"This speaker does not report playback position.","ar":"لا يعرض هذا المكبر موضع التشغيل.","fr":"Cette enceinte n’indique pas la position de lecture.","de":"Dieser Lautsprecher meldet keine Wiedergabeposition.","tr":"Bu hoparlör oynatma konumunu bildirmiyor.","es":"Este altavoz no indica la posición de reproducción.","id":"Speaker ini tidak melaporkan posisi pemutaran.","ur":"یہ اسپیکر پلے بیک کی پوزیشن نہیں بتاتا۔"},"Deze speaker is momenteel niet beschikbaar.":{"en":"This speaker is currently unavailable.","ar":"مكبر الصوت غير متاح حاليًا.","fr":"Enceinte momentanément indisponible.","de":"Dieser Lautsprecher ist derzeit nicht verfügbar.","tr":"Bu hoparlör şu an kullanılamıyor.","es":"Este altavoz no está disponible ahora.","id":"Speaker ini sedang tidak tersedia.","ur":"یہ اسپیکر ابھی دستیاب نہیں۔"},"Geen afspeelbevestiging ontvangen. Controleer de speaker.":{"en":"No playback confirmation received. Check the speaker.","ar":"لم يتم تأكيد التشغيل. تحقق من مكبر الصوت.","fr":"Lecture non confirmée. Vérifiez l’enceinte.","de":"Wiedergabe nicht bestätigt. Lautsprecher prüfen.","tr":"Oynatma onaylanmadı. Hoparlörü kontrol edin.","es":"Reproducción sin confirmar. Comprueba el altavoz.","id":"Pemutaran belum dikonfirmasi. Periksa speaker.","ur":"پلے بیک کی تصدیق نہیں ہوئی۔ اسپیکر چیک کریں۔"},"Afspelen op deze speaker is mislukt.":{"en":"Playback on this speaker failed.","ar":"تعذر التشغيل على هذا المكبر.","fr":"Échec de la lecture sur cette enceinte.","de":"Wiedergabe auf diesem Lautsprecher fehlgeschlagen.","tr":"Bu hoparlörde oynatılamadı.","es":"No se pudo reproducir en este altavoz.","id":"Gagal memutar di speaker ini.","ur":"اس اسپیکر پر نہیں چل سکا۔"},"De recitatie kon niet worden afgespeeld. Probeer opnieuw.":{"en":"Could not play recitation. Try again.","ar":"تعذر تشغيل التلاوة. حاول مجددًا.","fr":"Lecture impossible. Réessayez.","de":"Rezitation nicht abspielbar. Erneut versuchen.","tr":"Tilavet oynatılamadı. Tekrar deneyin.","es":"No se pudo reproducir la recitación. Inténtalo de nuevo.","id":"Tilawah gagal diputar. Coba lagi.","ur":"تلاوت نہیں چل سکی۔ دوبارہ کوشش کریں۔"},"Nog geen MAWAQIT-kalender geselecteerd":{"en":"No MAWAQIT calendar selected yet","ar":"لم يتم اختيار تقويم MAWAQIT بعد","fr":"Aucun calendrier MAWAQIT sélectionné","de":"Noch kein MAWAQIT-Kalender gewählt","tr":"Henüz MAWAQIT takvimi seçilmedi","es":"Aún no has elegido un calendario de MAWAQIT","id":"Kalender MAWAQIT belum dipilih","ur":"ابھی MAWAQIT کیلنڈر منتخب نہیں کیا گیا"},"Kies een voorbeeldmoskee":{"en":"Choose a sample mosque","ar":"اختر مسجدًا تجريبيًا","fr":"Choisir une mosquée fictive","de":"Beispielmoschee wählen","tr":"Örnek cami seçin","es":"Elige una mezquita de ejemplo","id":"Pilih masjid contoh","ur":"نمونے کی مسجد منتخب کریں"},"Kaart kon niet worden geladen:":{"en":"Could not load card:","ar":"تعذر تحميل البطاقة:","fr":"Chargement de la carte impossible :","de":"Karte konnte nicht geladen werden:","tr":"Kart yüklenemedi:","es":"No se pudo cargar la tarjeta:","id":"Kartu gagal dimuat:","ur":"کارڈ لوڈ نہیں ہوا:"},"Verbinding:":{"en":"Connection:","ar":"الاتصال:","fr":"Connexion :","de":"Verbindung:","tr":"Bağlantı:","es":"Conexión:","id":"Koneksi:","ur":"کنکشن:"},"Demo: geen echte audio-opdracht":{"en":"Demo: no real audio command","ar":"عرض تجريبي بلا أمر صوتي فعلي","fr":"Démo sans commande audio réelle","de":"Demo ohne echten Audiobefehl","tr":"Demo gerçek ses komutu göndermez","es":"Demo sin órdenes de audio reales","id":"Demo tanpa perintah audio sungguhan","ur":"ڈیمو میں اصل آڈیو کمانڈ نہیں بھیجی جاتی"},"Voor dit decoratieve thema is Plus of Family vereist":{"en":"This decorative theme requires Plus or Family","ar":"يتطلب هذا المظهر Plus أو Family","fr":"Ce thème nécessite Plus ou Family","de":"Dieses Design erfordert Plus oder Family","tr":"Bu tema için Plus veya Family gerekir","es":"Este tema requiere Plus o Family","id":"Tema ini memerlukan Plus atau Family","ur":"اس تھیم کے لیے Plus یا Family درکار ہے"},"Voor dit decoratieve thema is NoorHub Plus of Family vereist":{"en":"This decorative theme requires NoorHub Plus or Family","ar":"يتطلب هذا المظهر NoorHub Plus أو Family","fr":"Ce thème nécessite NoorHub Plus ou Family","de":"Dieses Design erfordert NoorHub Plus oder Family","tr":"Bu tema için NoorHub Plus veya Family gerekir","es":"Este tema requiere NoorHub Plus o Family","id":"Tema ini memerlukan NoorHub Plus atau Family","ur":"اس تھیم کے لیے NoorHub Plus یا Family درکار ہے"},"Hoger abonnement vereist":{"en":"Higher plan required","ar":"يلزم اشتراك أعلى","fr":"Formule supérieure requise","de":"Höherer Tarif erforderlich","tr":"Üst paket gerekli","es":"Se necesita un plan superior","id":"Perlu paket lebih tinggi","ur":"اعلیٰ پیکیج درکار ہے"},"Voor deze module is een hoger NoorHub-abonnement vereist":{"en":"This module requires a higher NoorHub plan","ar":"تتطلب هذه الوحدة اشتراك NoorHub أعلى","fr":"Ce module nécessite une formule NoorHub supérieure","de":"Dieses Modul erfordert einen höheren NoorHub-Tarif","tr":"Bu modül için üst NoorHub paketi gerekir","es":"Este módulo requiere un plan superior de NoorHub","id":"Modul ini memerlukan paket NoorHub yang lebih tinggi","ur":"اس ماڈیول کے لیے NoorHub کا اعلیٰ پیکیج درکار ہے"},"Voor deze functie is een hoger NoorHub-abonnement vereist":{"en":"This feature requires a higher NoorHub plan","ar":"تتطلب هذه الميزة اشتراك NoorHub أعلى","fr":"Cette fonction nécessite une formule NoorHub supérieure","de":"Diese Funktion erfordert einen höheren NoorHub-Tarif","tr":"Bu özellik için üst NoorHub paketi gerekir","es":"Esta función requiere un plan superior de NoorHub","id":"Fitur ini memerlukan paket NoorHub yang lebih tinggi","ur":"اس سہولت کے لیے NoorHub کا اعلیٰ پیکیج درکار ہے"},"Ongeldige licentie":{"en":"Invalid license","ar":"ترخيص غير صالح","fr":"Licence non valide","de":"Ungültige Lizenz","tr":"Lisans geçersiz","es":"Licencia no válida","id":"Lisensi tidak valid","ur":"لائسنس درست نہیں"},"Licentie is verlopen":{"en":"License expired","ar":"انتهى الترخيص","fr":"Licence expirée","de":"Lizenz abgelaufen","tr":"Lisans süresi doldu","es":"Licencia caducada","id":"Lisensi kedaluwarsa","ur":"لائسنس ختم ہو گیا"},"Module is uitgeschakeld":{"en":"Module is disabled","ar":"الوحدة معطلة","fr":"Module désactivé","de":"Modul deaktiviert","tr":"Modül devre dışı","es":"Módulo desactivado","id":"Modul dinonaktifkan","ur":"ماڈیول بند ہے"},"Ongeldig volume":{"en":"Invalid volume","ar":"مستوى الصوت غير صالح","fr":"Volume non valide","de":"Ungültige Lautstärke","tr":"Ses düzeyi geçersiz","es":"Volumen no válido","id":"Volume tidak valid","ur":"آواز کی سطح درست نہیں"},"Ongeldige instellingen":{"en":"Invalid settings","ar":"إعدادات غير صالحة","fr":"Réglages non valides","de":"Ungültige Einstellungen","tr":"Ayarlar geçersiz","es":"Ajustes no válidos","id":"Pengaturan tidak valid","ur":"ترتیبات درست نہیں"},"Ongeldige modules":{"en":"Invalid modules","ar":"وحدات غير صالحة","fr":"Modules non valides","de":"Ungültige Module","tr":"Modüller geçersiz","es":"Módulos no válidos","id":"Modul tidak valid","ur":"ماڈیول درست نہیں"},"Ongeldige speakers":{"en":"Invalid speakers","ar":"مكبرات غير صالحة","fr":"Enceintes non valides","de":"Ungültige Lautsprecher","tr":"Hoparlörler geçersiz","es":"Altavoces no válidos","id":"Speaker tidak valid","ur":"اسپیکر درست نہیں"},"Gebruik een geldige audio-URL of MAWAQIT media-ID":{"en":"Use a valid audio URL or MAWAQIT media ID","ar":"استخدم رابطًا صوتيًا صالحًا أو معرّف وسائط MAWAQIT","fr":"Utilisez une URL audio ou un identifiant média MAWAQIT valide","de":"Gültige Audio-URL oder MAWAQIT-Medien-ID verwenden","tr":"Geçerli bir ses bağlantısı veya MAWAQIT medya kimliği kullanın","es":"Usa una URL de audio o un ID de contenido de MAWAQIT válido","id":"Gunakan URL audio atau ID media MAWAQIT yang valid","ur":"درست آڈیو لنک یا MAWAQIT میڈیا آئی ڈی استعمال کریں"},"NoorHub is nog niet gestart":{"en":"NoorHub has not started yet","ar":"لم يبدأ NoorHub بعد","fr":"NoorHub n’a pas encore démarré","de":"NoorHub wurde noch nicht gestartet","tr":"NoorHub henüz başlamadı","es":"NoorHub aún no se ha iniciado","id":"NoorHub belum dimulai","ur":"NoorHub ابھی شروع نہیں ہوا"},"Voorbeeldmoskee (demo)":{"en":"Sample mosque (demo)","ar":"مسجد تجريبي","fr":"Mosquée fictive (démo)","de":"Beispielmoschee (Demo)","tr":"Örnek cami (demo)","es":"Mezquita de ejemplo (demo)","id":"Masjid contoh (demo)","ur":"نمونہ مسجد (ڈیمو)"},"Hele huis (demo)":{"en":"Whole home (demo)","ar":"المنزل كله (تجريبي)","fr":"Toute la maison (démo)","de":"Ganzes Haus (Demo)","tr":"Tüm ev (demo)","es":"Toda la casa (demo)","id":"Seluruh rumah (demo)","ur":"پورا گھر (ڈیمو)"},"Woonkamer (demo)":{"en":"Living room (demo)","ar":"غرفة المعيشة (تجريبي)","fr":"Salon (démo)","de":"Wohnzimmer (Demo)","tr":"Oturma odası (demo)","es":"Salón (demo)","id":"Ruang tamu (demo)","ur":"بیٹھک (ڈیمو)"},"Slaapkamer (demo)":{"en":"Bedroom (demo)","ar":"غرفة النوم (تجريبي)","fr":"Chambre (démo)","de":"Schlafzimmer (Demo)","tr":"Yatak odası (demo)","es":"Dormitorio (demo)","id":"Kamar tidur (demo)","ur":"خواب گاہ (ڈیمو)"},"Televisie (demo)":{"en":"TV (demo)","ar":"التلفاز (تجريبي)","fr":"Télévision (démo)","de":"Fernseher (Demo)","tr":"TV (demo)","es":"Televisor (demo)","id":"TV (demo)","ur":"ٹی وی (ڈیمو)"},"Gebedslicht (demo)":{"en":"Prayer light (demo)","ar":"إضاءة الصلاة (تجريبي)","fr":"Éclairage de prière (démo)","de":"Gebetslicht (Demo)","tr":"Namaz ışığı (demo)","es":"Luz de oración (demo)","id":"Lampu salat (demo)","ur":"نماز کی روشنی (ڈیمو)"},"Arabische TTS (demo)":{"en":"Arabic TTS (demo)","ar":"صوت عربي آلي (تجريبي)","fr":"Voix arabe de synthèse (démo)","de":"Arabische Sprachausgabe (Demo)","tr":"Arapça seslendirme (demo)","es":"Voz sintética árabe (demo)","id":"Suara sintetis bahasa Arab (demo)","ur":"عربی مصنوعی آواز (ڈیمو)"},"Drie teksten met bronvermelding. De controle van rechten, vertaling en audio is nog niet afgerond.":{"en":"Three texts with sources. Rights, translations and audio are still under review.","ar":"ثلاثة نصوص بمصادرها. الحقوق والترجمات والصوت قيد المراجعة.","fr":"Trois textes sourcés. Les droits, les traductions et les enregistrements restent à vérifier.","de":"Drei Texte mit Quellen. Rechte, Übersetzungen und Tonaufnahmen werden noch geprüft.","tr":"Kaynaklarıyla üç metin. Haklar, çeviriler ve sesler inceleniyor.","es":"Tres textos con fuentes. Los derechos, traducciones y audios siguen en revisión.","id":"Tiga teks bersumber. Hak penggunaan, terjemahan dan audio masih ditinjau.","ur":"حوالوں کے ساتھ تین متن۔ حقوق، تراجم اور آڈیو کا جائزہ جاری ہے۔"},"Geschiedenis wissen?":{"en":"Clear history?","ar":"هل تريد مسح السجل؟","fr":"Effacer l’historique ?","de":"Verlauf löschen?","tr":"Geçmiş silinsin mi?","es":"¿Borrar historial?","id":"Hapus riwayat?","ur":"تاریخچہ صاف کریں؟"},"Steun een goed doel of geef tijd en aandacht.":{"en":"Support a charity or give your time and attention.","ar":"ادعم جهة خيرية أو تبرع بوقتك واهتمامك.","fr":"Soutenez une association ou offrez du temps et de l’attention.","de":"Unterstütze eine Hilfsorganisation oder schenke Zeit und Aufmerksamkeit.","tr":"Bir hayır kurumunu destekleyin veya zaman ve ilgi ayırın.","es":"Apoya una causa solidaria o dedica tiempo y atención.","id":"Dukung lembaga amal atau berikan waktu dan perhatian.","ur":"کسی فلاحی ادارے کی مدد کریں یا وقت اور توجہ دیں۔"},"Water · voedsel · onderwijs · noodhulp":{"en":"Water · food · education · emergency aid","ar":"ماء · غذاء · تعليم · إغاثة عاجلة","fr":"Eau · alimentation · éducation · aide d’urgence","de":"Wasser · Nahrung · Bildung · Nothilfe","tr":"Su · gıda · eğitim · acil yardım","es":"Agua · alimentos · educación · ayuda de emergencia","id":"Air · pangan · pendidikan · bantuan darurat","ur":"پانی · خوراک · تعلیم · ہنگامی امداد"},"Kies je project op de officiële donatiepagina.":{"en":"Choose your project on the official donation page.","ar":"اختر مشروعك في صفحة التبرع الرسمية.","fr":"Choisissez votre projet sur la page officielle de don.","de":"Wähle dein Projekt auf der offiziellen Spendenseite.","tr":"Resmî bağış sayfasından projenizi seçin.","es":"Elige tu proyecto en la página oficial de donaciones.","id":"Pilih proyek di halaman donasi resmi.","ur":"عطیات کے سرکاری صفحے پر اپنا منصوبہ منتخب کریں۔"},"Je verlaat NoorHub. IHHNL verzorgt de donatie; NoorHub verwerkt geen betaling en bevestigt geen donatie.":{"en":"You are leaving NoorHub. IHHNL handles donations; NoorHub neither processes nor confirms payment.","ar":"ستغادر NoorHub. تتولى IHHNL التبرع. لا يعالج NoorHub الدفع ولا يؤكده.","fr":"Vous quittez NoorHub. IHHNL gère le don. NoorHub ne traite ni ne confirme le paiement.","de":"Du verlässt NoorHub. IHHNL betreut die Spende. NoorHub bearbeitet oder bestätigt keine Zahlung.","tr":"NoorHub’dan ayrılıyorsunuz. Bağışı IHHNL yönetir. NoorHub ödeme almaz veya onaylamaz.","es":"Sales de NoorHub. IHHNL gestiona la donación. NoorHub no procesa ni confirma el pago.","id":"Anda akan keluar dari NoorHub. IHHNL mengelola donasi. NoorHub tidak memproses atau mengonfirmasi pembayaran.","ur":"آپ NoorHub سے باہر جا رہے ہیں۔ عطیات IHHNL سنبھالتا ہے۔ NoorHub ادائیگی وصول یا تصدیق نہیں کرتا۔"},"Persoonlijke doelen en het goededadenlog volgen na veilige profielscheiding. Er is geen betaalintegratie of partnerschap.":{"en":"Personal goals and the good-deeds log require secure profile isolation. There is no payment integration or partnership.","ar":"تتطلب الأهداف الشخصية وسجل الأعمال الصالحة فصلًا آمنًا للملفات. لا يوجد ربط بالدفع أو شراكة.","fr":"Les objectifs et le journal des bonnes actions nécessitent des profils isolés. Aucun paiement intégré ni partenariat.","de":"Persönliche Ziele und das Tagebuch guter Taten erfordern sicher getrennte Profile. Keine Zahlungsanbindung oder Partnerschaft.","tr":"Kişisel hedefler ve iyilik kaydı için profiller güvenle ayrılmalıdır. Ödeme bağlantısı veya ortaklık yoktur.","es":"Las metas y el registro de buenas obras requieren perfiles aislados. No hay pagos integrados ni colaboración comercial.","id":"Target pribadi dan catatan amal perlu pemisahan profil yang aman. Tidak ada integrasi pembayaran atau kemitraan.","ur":"ذاتی اہداف اور نیکیوں کے ریکارڈ کے لیے پروفائل محفوظ طور پر الگ ہونا ضروری ہیں۔ ادائیگی کا انضمام یا شراکت نہیں ہے۔"},"Televisies":{"en":"Televisions","ar":"أجهزة التلفاز","fr":"Téléviseurs","de":"Fernseher","tr":"Televizyonlar","es":"Televisores","id":"Televisi","ur":"ٹی وی"},"Scènemodus":{"en":"Scene mode","ar":"وضع المشاهد","fr":"Mode de scène","de":"Szenenmodus","tr":"Sahne modu","es":"Modo de escena","id":"Mode adegan","ur":"منظر کا موڈ"},"Eén scène voor alle gebeden":{"en":"One scene for all prayers","ar":"مشهد واحد لجميع الصلوات","fr":"Une scène pour toutes les prières","de":"Eine Szene für alle Gebete","tr":"Tüm namazlar için tek sahne","es":"Una escena para todas las oraciones","id":"Satu adegan untuk semua salat","ur":"تمام نمازوں کے لیے ایک منظر"},"Afzonderlijke scènes per gebed":{"en":"Separate scenes per prayer","ar":"مشهد مستقل لكل صلاة","fr":"Une scène par prière","de":"Eigene Szene je Gebet","tr":"Her namaza ayrı sahne","es":"Una escena por oración","id":"Adegan berbeda untuk tiap salat","ur":"ہر نماز کے لیے الگ منظر"},"Geen scène":{"en":"No scene","ar":"بلا مشهد","fr":"Aucune scène","de":"Keine Szene","tr":"Sahne yok","es":"Sin escena","id":"Tanpa adegan","ur":"کوئی منظر نہیں"},"Scène testen":{"en":"Test scene","ar":"اختبار المشهد","fr":"Tester la scène","de":"Szene testen","tr":"Sahneyi dene","es":"Probar escena","id":"Uji adegan","ur":"منظر آزمائیں"},"Minuten na start laatste derde":{"en":"Minutes after start of last third","ar":"الدقائق بعد بداية الثلث الأخير","fr":"Minutes après le début du dernier tiers","de":"Minuten nach Beginn des letzten Drittels","tr":"Son üçte birlik dilimin başlangıcından sonraki dakika","es":"Minutos desde el inicio del último tercio","id":"Menit setelah awal sepertiga terakhir","ur":"آخری تہائی شروع ہونے کے بعد منٹ"},"Volgende wektijd:":{"en":"Next wake time:","ar":"موعد التنبيه التالي:","fr":"Prochain réveil :","de":"Nächste Weckzeit:","tr":"Sonraki alarm:","es":"Próxima alarma:","id":"Alarm berikutnya:","ur":"اگلے الارم کا وقت:"},"Alleen bij een bekende Fajr na de wektijd.":{"en":"Only when a known Fajr follows the wake time.","ar":"فقط إذا كان وقت الفجر معروفًا وبعد المنبه.","fr":"Seulement si l’heure du Fajr est connue et suit le réveil.","de":"Nur wenn Fajr bekannt ist und nach der Weckzeit liegt.","tr":"Yalnızca fecrin saati belliyse ve alarmdan sonraysa.","es":"Solo si se conoce la hora de Fajr y es posterior a la alarma.","id":"Hanya jika waktu Subuh diketahui dan setelah alarm.","ur":"صرف جب فجر کا وقت معلوم ہو اور الارم کے بعد ہو۔"},"Eenmalig op de ingestelde wektijd":{"en":"Once at the configured wake time","ar":"مرة واحدة في وقت المنبه المحدد","fr":"Une fois à l’heure prévue","de":"Einmal zur eingestellten Weckzeit","tr":"Ayarlanan saatte bir kez","es":"Una vez a la hora indicada","id":"Sekali pada waktu alarm yang diatur","ur":"مقررہ وقت پر ایک بار"},"Gebedscirkel":{"en":"Prayer circle","ar":"دائرة الصلاة","fr":"Cercle de prière","de":"Gebetskreis","tr":"Namaz çemberi","es":"Círculo de oración","id":"Lingkaran salat","ur":"نماز کا دائرہ"},"Fajr-adhan testen":{"en":"Test Fajr adhan","ar":"اختبار أذان الفجر","fr":"Tester l’adhan du Fajr","de":"Fajr-Adhan testen","tr":"Sabah ezanını dene","es":"Probar el adhan de Fajr","id":"Uji azan Subuh","ur":"فجر کی اذان آزمائیں"},"Fajr-favorieten":{"en":"Fajr favorites","ar":"مفضلة الفجر","fr":"Favoris du Fajr","de":"Fajr-Favoriten","tr":"Sabah ezanı favorileri","es":"Favoritos de Fajr","id":"Favorit Subuh","ur":"پسندیدہ فجر کی اذانیں"},"Overige adhan-favorieten":{"en":"Other adhan favorites","ar":"مفضلة الأذان لبقية الصلوات","fr":"Favoris des autres adhans","de":"Andere Adhan-Favoriten","tr":"Diğer ezan favorileri","es":"Otros adhan favoritos","id":"Favorit azan lainnya","ur":"دیگر پسندیدہ اذانیں"},"Bij meerdere favorieten wordt per gebed willekeurig één gekozen. Zonder favorieten wordt uitsluitend de bijbehorende standaardbron gebruikt.":{"en":"When several favorites are set, one is selected randomly per prayer. Without favorites, only the matching default source is used.","ar":"عند وجود عدة مفضلات يُختار أحدها عشوائيًا لكل صلاة. دون مفضلات يُستخدم المصدر الافتراضي المناسب فقط.","fr":"Un favori est tiré au sort à chaque prière. Sans favori, seule la source par défaut correspondante est utilisée.","de":"Bei mehreren Favoriten wird je Gebet einer ausgelost. Ohne Favoriten gilt nur die passende Standardquelle.","tr":"Her namazda favoriler arasından rastgele seçim yapılır. Favori yoksa yalnızca uygun varsayılan kaynak kullanılır.","es":"Con varios favoritos, se elige uno al azar por oración. Sin favoritos solo se usa la fuente predeterminada correspondiente.","id":"Satu favorit dipilih secara acak tiap salat. Tanpa favorit, hanya sumber bawaan yang sesuai yang digunakan.","ur":"ہر نماز کے لیے پسندیدہ اذانوں میں سے ایک اتفاقی طور پر منتخب ہوتی ہے۔ کوئی پسندیدہ نہ ہو تو صرف متعلقہ طے شدہ ذریعہ استعمال ہوگا۔"},"Beluisteren":{"en":"Preview","ar":"استماع","fr":"Écouter","de":"Anhören","tr":"Dinle","es":"Escuchar","id":"Dengarkan","ur":"سنیں"},"Nog geen favorieten.":{"en":"No favorites yet.","ar":"لا توجد مفضلات بعد.","fr":"Aucun favori pour le moment.","de":"Noch keine Favoriten.","tr":"Henüz favori yok.","es":"Aún no hay favoritos.","id":"Belum ada favorit.","ur":"ابھی کوئی پسندیدہ نہیں۔"},"Audio-URL of media-ID":{"en":"Audio URL or media ID","ar":"رابط الصوت أو معرّف الوسائط","fr":"URL audio ou identifiant média","de":"Audio-URL oder Medien-ID","tr":"Ses bağlantısı veya medya kimliği","es":"URL de audio o ID de contenido","id":"URL audio atau ID media","ur":"آڈیو لنک یا میڈیا آئی ڈی"},"Naam adhan":{"en":"Adhan name","ar":"اسم الأذان","fr":"Nom de l’adhan","de":"Name des Adhans","tr":"Ezan adı","es":"Nombre del adhan","id":"Nama azan","ur":"اذان کا نام"},"Vul naam en audiobron in.":{"en":"Enter a name and audio source.","ar":"أدخل الاسم ومصدر الصوت.","fr":"Saisissez un nom et une source audio.","de":"Namen und Audioquelle eingeben.","tr":"Ad ve ses kaynağı girin.","es":"Introduce un nombre y una fuente de audio.","id":"Masukkan nama dan sumber audio.","ur":"نام اور آڈیو کا ذریعہ درج کریں۔"},"Lokale broncollectie: Arabisch en Nederlands.":{"en":"Local source collection: Arabic and Dutch.","ar":"مجموعة محلية بالعربية والهولندية.","fr":"Sources locales en arabe et en néerlandais.","de":"Lokale Quellen auf Arabisch und Niederländisch.","tr":"Yerel kaynaklar Arapça ve Felemenkçe.","es":"Fuentes locales en árabe y neerlandés.","id":"Sumber lokal berbahasa Arab dan Belanda.","ur":"مقامی ذرائع عربی اور ڈچ زبانوں میں ہیں۔"},"Zoekthema’s zijn trefwoordfilters, geen religieuze classificatie.":{"en":"Topics are keyword filters, not religious classifications.","ar":"الموضوعات مرشحات بالكلمات المفتاحية ولا تمثل تصنيفًا دينيًا.","fr":"Les thèmes filtrent par mots-clés sans valeur de classification religieuse.","de":"Themen filtern nach Stichwörtern und enthalten keine religiöse Einordnung.","tr":"Konular anahtar sözcük süzgecidir ve dinî sınıflandırma içermez.","es":"Los temas filtran por palabras clave sin clasificar religiosamente.","id":"Topik menyaring kata kunci tanpa klasifikasi agama.","ur":"موضوعات صرف کلیدی الفاظ سے تلاش کے لیے ہیں، دینی درجہ بندی کے لیے نہیں۔"},"Bron ontbreekt; verwijderen":{"en":"Source missing; remove","ar":"المصدر مفقود، احذف","fr":"Source manquante · supprimer","de":"Quelle fehlt · entfernen","tr":"Kaynak eksik · kaldır","es":"Falta la fuente · eliminar","id":"Sumber hilang · hapus","ur":"ذریعہ غائب ہے · ہٹائیں"},"Bibliotheek laden…":{"en":"Loading library…","ar":"جارٍ تحميل المكتبة…","fr":"Chargement de la bibliothèque…","de":"Bibliothek wird geladen…","tr":"Kütüphane yükleniyor…","es":"Cargando biblioteca…","id":"Memuat pustaka…","ur":"لائبریری لوڈ ہو رہی ہے…"},"Bron niet beschikbaar. Probeer opnieuw.":{"en":"Source unavailable. Try again.","ar":"المصدر غير متاح. حاول مجددًا.","fr":"Source indisponible. Réessayez.","de":"Quelle nicht verfügbar. Erneut versuchen.","tr":"Kaynak kullanılamıyor. Tekrar deneyin.","es":"Fuente no disponible. Inténtalo de nuevo.","id":"Sumber tidak tersedia. Coba lagi.","ur":"ذریعہ دستیاب نہیں۔ دوبارہ کوشش کریں۔"},"Lees in je eigen tempo. Begin vandaag of plan vooruit voor Ramadan.":{"en":"Read at your own pace. Start today or plan ahead for Ramadan.","ar":"اقرأ بالوتيرة التي تناسبك. ابدأ اليوم أو خطط لرمضان.","fr":"Lisez à votre rythme. Commencez aujourd’hui ou préparez le Ramadan.","de":"Lies in deinem Tempo. Starte heute oder plane für Ramadan.","tr":"Kendi hızınızda okuyun. Bugün başlayın veya Ramazan için plan yapın.","es":"Lee a tu ritmo. Empieza hoy o prepara el Ramadán.","id":"Baca sesuai kemampuan. Mulai hari ini atau rencanakan untuk Ramadan.","ur":"اپنی رفتار سے پڑھیں۔ آج شروع کریں یا رمضان کا منصوبہ بنائیں۔"},"30, 60, 90 of 365 dagen, of kies zelf. Je kunt ook een paar soera’s lezen.":{"en":"Choose 30, 60, 90 or 365 days, or set your own pace. You can also pick a few surahs.","ar":"اختر 30 أو 60 أو 90 أو 365 يومًا أو حدد وتيرتك. يمكنك أيضًا اختيار بعض السور.","fr":"Choisissez 30, 60, 90 ou 365 jours, votre propre rythme ou quelques sourates.","de":"Wähle 30, 60, 90 oder 365 Tage, dein eigenes Tempo oder einzelne Suren.","tr":"30, 60, 90 veya 365 gün seçin ya da kendi hızınızı belirleyin. Birkaç sure de seçebilirsiniz.","es":"Elige 30, 60, 90 o 365 días, tu ritmo o algunas suras.","id":"Pilih 30, 60, 90 atau 365 hari, atur sendiri, atau pilih beberapa surah.","ur":"30، 60، 90 یا 365 دن منتخب کریں یا اپنی رفتار مقرر کریں۔ چند سورتیں بھی منتخب کر سکتے ہیں۔"},"Plan je Koranlezing voor Ramadan met één juz per dag.":{"en":"Plan one juz a day for Ramadan.","ar":"خطط لقراءة جزء يوميًا في رمضان.","fr":"Prévoyez un juz par jour pendant le Ramadan.","de":"Plane im Ramadan täglich einen Dschuz.","tr":"Ramazan için günde bir cüz planlayın.","es":"Planifica un yuz al día en Ramadán.","id":"Rencanakan satu juz per hari selama Ramadan.","ur":"رمضان میں روزانہ ایک پارے کا منصوبہ بنائیں۔"},"Maak je leesplan":{"en":"Create your reading plan","ar":"أنشئ خطة القراءة","fr":"Créer un programme de lecture","de":"Leseplan erstellen","tr":"Okuma planı oluştur","es":"Crear plan de lectura","id":"Buat rencana baca","ur":"مطالعے کا منصوبہ بنائیں"},"Mijn leesplan":{"en":"My reading plan","ar":"خطة قراءتي","fr":"Mon programme de lecture","de":"Mein Leseplan","tr":"Okuma planım","es":"Mi plan de lectura","id":"Rencana baca saya","ur":"میرا مطالعے کا منصوبہ"},"Ramadanplan maken":{"en":"Plan for Ramadan","ar":"خطة رمضان","fr":"Planifier le Ramadan","de":"Ramadan planen","tr":"Ramazan planı oluştur","es":"Plan para Ramadán","id":"Rencana Ramadan","ur":"رمضان کا منصوبہ"},"Startmoment":{"en":"Starting point","ar":"وقت البدء","fr":"Début","de":"Beginn","tr":"Başlangıç","es":"Inicio","id":"Waktu mulai","ur":"آغاز کا وقت"},"Eigen startdatum":{"en":"Custom start date","ar":"تاريخ بدء مخصص","fr":"Date de début personnalisée","de":"Eigenes Startdatum","tr":"Özel başlangıç tarihi","es":"Fecha de inicio personalizada","id":"Tanggal mulai pilihan","ur":"آغاز کی اپنی تاریخ"},"Wat wil je lezen?":{"en":"What would you like to read?","ar":"ماذا تريد أن تقرأ؟","fr":"Que souhaitez-vous lire ?","de":"Was möchtest du lesen?","tr":"Ne okumak istersiniz?","es":"¿Qué quieres leer?","id":"Apa yang ingin dibaca?","ur":"آپ کیا پڑھنا چاہتے ہیں؟"},"Eén soera per dag, in Koranvolgorde":{"en":"One surah a day, in Quran order","ar":"سورة كل يوم بترتيب المصحف","fr":"Une sourate par jour dans l’ordre du Coran","de":"Täglich eine Sure in Koranreihenfolge","tr":"Kur’an sırasıyla günde bir sure","es":"Una sura al día en el orden del Corán","id":"Satu surah per hari sesuai urutan Al-Qur’an","ur":"قرآنی ترتیب سے روز ایک سورت"},"Snel kiezen":{"en":"Quick picks","ar":"اختيار سريع","fr":"Choix rapide","de":"Schnellauswahl","tr":"Hızlı seçim","es":"Selección rápida","id":"Pilihan cepat","ur":"فوری انتخاب"},"Quran Studio per vers":{"en":"Quran Studio by verse","ar":"Quran Studio آية بآية","fr":"Quran Studio par verset","de":"Quran Studio versweise","tr":"Ayet ayet Quran Studio","es":"Quran Studio por aleya","id":"Quran Studio per ayat","ur":"Quran Studio آیت بہ آیت"},"Je bladwijzer en verzen blijven bij je profiel. Herinneringen blijven op deze installatie.":{"en":"Your bookmark and selected verses stay in your profile. Reminders stay on this installation.","ar":"تُحفظ العلامة والآيات في ملفك. تبقى التذكيرات على هذا النظام.","fr":"Le marque-page et les versets restent dans votre profil. Les rappels restent sur cette installation.","de":"Lesezeichen und Verse bleiben im Profil. Erinnerungen bleiben auf dieser Installation.","tr":"Yer imi ve ayetler profilinizde kalır. Hatırlatmalar bu kurulumda kalır.","es":"El marcador y las aleyas se guardan en tu perfil. Los avisos quedan en esta instalación.","id":"Penanda dan ayat tersimpan di profil. Pengingat tetap di instalasi ini.","ur":"بک مارک اور آیات آپ کے پروفائل میں محفوظ ہیں۔ یاد دہانیاں اسی تنصیب پر رہتی ہیں۔"},"Je kunt op ieder moment lezen. De tijd wordt gebruikt voor herinneringen.":{"en":"Read at any time. The time is used for reminders.","ar":"اقرأ في أي وقت. يُستخدم الوقت للتذكير.","fr":"Lisez à tout moment. L’heure sert aux rappels.","de":"Lies jederzeit. Die Uhrzeit gilt für Erinnerungen.","tr":"İstediğiniz zaman okuyun. Saat hatırlatma içindir.","es":"Lee cuando quieras. La hora se usa para los avisos.","id":"Baca kapan saja. Waktu dipakai untuk pengingat.","ur":"کسی بھی وقت پڑھیں۔ وقت یاد دہانی کے لیے ہے۔"},"Volgt de gebedstijden van vandaag. Zonder actuele tijden zijn er geen tijdmeldingen.":{"en":"Uses today’s prayer times. No scheduled reminders without current times.","ar":"يعتمد على مواقيت اليوم. دونها لا تُجدول التذكيرات.","fr":"Les rappels suivent les prières du jour et nécessitent des horaires à jour.","de":"Erinnerungen richten sich nach den heutigen Gebetszeiten und setzen aktuelle Zeiten voraus.","tr":"Bugünkü namaz vakitlerini kullanır. Güncel vakitler yoksa hatırlatma yapılmaz.","es":"Usa los horarios de oración de hoy. Sin horarios actuales no se programan avisos.","id":"Mengikuti waktu salat hari ini. Tanpa jadwal terkini, pengingat tidak dijadwalkan.","ur":"آج کے اوقات نماز استعمال ہوتے ہیں۔ تازہ اوقات کے بغیر یاد دہانی مقرر نہیں ہوتی۔"},"Lezen en luisteren":{"en":"Read and listen","ar":"القراءة والاستماع","fr":"Lire et écouter","de":"Lesen und hören","tr":"Oku ve dinle","es":"Leer y escuchar","id":"Baca dan dengarkan","ur":"پڑھیں اور سنیں"},"▶ Luisteren":{"en":"▶ Listen","ar":"▶ استمع","fr":"▶ Écouter","de":"▶ Anhören","tr":"▶ Dinle","es":"▶ Escuchar","id":"▶ Dengarkan","ur":"▶ سنیں"},"■ Stoppen":{"en":"■ Stop","ar":"■ إيقاف","fr":"■ Arrêter","de":"■ Stoppen","tr":"■ Durdur","es":"■ Detener","id":"■ Berhenti","ur":"■ روکیں"},"Dagdoel":{"en":"Daily goal","ar":"الهدف اليومي","fr":"Objectif du jour","de":"Tagesziel","tr":"Günlük hedef","es":"Objetivo diario","id":"Target harian","ur":"روزانہ ہدف"},"Je ligt op schema":{"en":"You’re on track","ar":"أنت على المسار الصحيح","fr":"Vous suivez le programme","de":"Du liegst im Plan","tr":"Plana uygunsunuz","es":"Vas al día","id":"Sesuai rencana","ur":"آپ منصوبے کے مطابق چل رہے ہیں"},"Dagdoel bereikt":{"en":"Daily goal reached","ar":"تحقق الهدف اليومي","fr":"Objectif du jour atteint","de":"Tagesziel erreicht","tr":"Günlük hedefe ulaştınız","es":"Objetivo diario alcanzado","id":"Target harian tercapai","ur":"روزانہ ہدف مکمل"},"Gezinsvoortgang":{"en":"Family progress","ar":"تقدم الأسرة","fr":"Progression familiale","de":"Familienfortschritt","tr":"Aile ilerlemesi","es":"Progreso familiar","id":"Kemajuan keluarga","ur":"خاندان کی پیش رفت"},"Vandaag gelezen":{"en":"Read today","ar":"قراءة اليوم","fr":"Lu aujourd’hui","de":"Heute gelesen","tr":"Bugün okunan","es":"Leído hoy","id":"Dibaca hari ini","ur":"آج پڑھا گیا"},"Nog niet begonnen":{"en":"Not started","ar":"لم تبدأ بعد","fr":"Pas encore commencé","de":"Noch nicht begonnen","tr":"Henüz başlamadı","es":"Sin empezar","id":"Belum dimulai","ur":"ابھی شروع نہیں ہوا"},"Geen lezing gemarkeerd vandaag":{"en":"Nothing marked as read today","ar":"لم تُسجل قراءة اليوم","fr":"Aucune lecture marquée aujourd’hui","de":"Heute keine Lesung markiert","tr":"Bugün okuma işaretlenmedi","es":"Sin lecturas marcadas hoy","id":"Belum ada bacaan ditandai hari ini","ur":"آج کوئی مطالعہ درج نہیں ہوا"},"Leesplan aanpassen":{"en":"Edit reading plan","ar":"تعديل خطة القراءة","fr":"Modifier le programme de lecture","de":"Leseplan ändern","tr":"Okuma planını düzenle","es":"Editar plan de lectura","id":"Edit rencana baca","ur":"مطالعے کا منصوبہ بدلیں"},"Nieuw plan":{"en":"New plan","ar":"خطة جديدة","fr":"Nouveau programme","de":"Neuer Plan","tr":"Yeni plan","es":"Nuevo plan","id":"Rencana baru","ur":"نیا منصوبہ"},"Leesplan":{"en":"Reading plan","ar":"خطة القراءة","fr":"Programme de lecture","de":"Leseplan","tr":"Okuma planı","es":"Plan de lectura","id":"Rencana baca","ur":"مطالعے کا منصوبہ"},"Bladwijzer":{"en":"Bookmark","ar":"علامة القراءة","fr":"Marque-page","de":"Lesezeichen","tr":"Yer imi","es":"Marcador","id":"Penanda","ur":"بک مارک"},"Oefen in Hifz":{"en":"Practise in Hifz","ar":"تدرّب في الحفظ","fr":"S’entraîner dans Hifz","de":"In Hifz üben","tr":"Hıfz ile çalış","es":"Practicar en Hifz","id":"Berlatih di Hifz","ur":"حفظ میں مشق کریں"},"Gemiste verzen":{"en":"Missed verses","ar":"الآيات الفائتة","fr":"Versets à rattraper","de":"Verpasste Verse","tr":"Kaçırılan ayetler","es":"Aleyas pendientes","id":"Ayat terlewat","ur":"رہ جانے والی آیات"},"Inhalen of opnieuw verdelen":{"en":"Catch up or adjust schedule","ar":"استدراك أو تعديل الجدول","fr":"Rattraper ou réorganiser","de":"Nachholen oder Plan anpassen","tr":"Telafi et veya takvimi değiştir","es":"Recuperar o ajustar el plan","id":"Susul atau atur ulang jadwal","ur":"تلافی کریں یا شیڈول بدلیں"},"Inhalen":{"en":"Catch up","ar":"استدراك","fr":"Rattraper","de":"Nachholen","tr":"Telafi et","es":"Recuperar","id":"Susul","ur":"تلافی کریں"},"Inhaalmoment":{"en":"Catch-up session","ar":"جلسة استدراك","fr":"Séance de rattrapage","de":"Nachholtermin","tr":"Telafi oturumu","es":"Sesión de recuperación","id":"Sesi susulan","ur":"تلافی کی نشست"},"Alle gelezen verzen blijven meetellen. Kies hoe je verder wilt gaan.":{"en":"All verses read so far still count. Choose how to continue.","ar":"تبقى الآيات المقروءة محسوبة. اختر كيف تتابع.","fr":"Tous les versets lus restent comptés. Choisissez la suite.","de":"Alle gelesenen Verse zählen weiter. Wähle, wie du fortfahren möchtest.","tr":"Okuduğunuz tüm ayetler sayılır. Nasıl devam edeceğinizi seçin.","es":"Las aleyas leídas siguen contando. Elige cómo continuar.","id":"Semua ayat yang dibaca tetap dihitung. Pilih cara melanjutkan.","ur":"پڑھی ہوئی آیات شمار رہیں گی۔ آگے کا طریقہ منتخب کریں۔"},"Voeg een extra inhaalmoment toe":{"en":"Add a catch-up session","ar":"إضافة جلسة استدراك","fr":"Ajouter une séance de rattrapage","de":"Nachholtermin hinzufügen","tr":"Telafi oturumu ekle","es":"Añadir sesión de recuperación","id":"Tambah sesi susulan","ur":"تلافی کی نشست شامل کریں"},"Oorspronkelijke planning aanhouden":{"en":"Keep original schedule","ar":"الاحتفاظ بالجدول الأصلي","fr":"Garder le calendrier initial","de":"Zeitplan beibehalten","tr":"İlk planı koru","es":"Mantener el plan original","id":"Pertahankan jadwal awal","ur":"اصل شیڈول برقرار رکھیں"},"Einddatum aanpassen":{"en":"Change end date","ar":"تعديل تاريخ الانتهاء","fr":"Modifier la date de fin","de":"Enddatum ändern","tr":"Bitiş tarihini değiştir","es":"Cambiar fecha final","id":"Ubah tanggal selesai","ur":"اختتامی تاریخ بدلیں"},"Plan en voorkeuren wijzigen":{"en":"Edit plan and preferences","ar":"تعديل الخطة والتفضيلات","fr":"Modifier le programme et les préférences","de":"Plan und Einstellungen ändern","tr":"Plan ve tercihleri düzenle","es":"Editar plan y preferencias","id":"Edit rencana dan preferensi","ur":"منصوبہ اور ترجیحات بدلیں"},"Plan verwijderen":{"en":"Delete plan","ar":"حذف الخطة","fr":"Supprimer le programme","de":"Plan löschen","tr":"Planı sil","es":"Eliminar plan","id":"Hapus rencana","ur":"منصوبہ حذف کریں"},"Mijlpaal bereikt":{"en":"Milestone reached","ar":"تحققت مرحلة مهمة","fr":"Étape franchie","de":"Meilenstein erreicht","tr":"Aşama tamamlandı","es":"Hito alcanzado","id":"Tahap tercapai","ur":"سنگ میل عبور کیا"},"Terug naar mijn plan":{"en":"Back to my plan","ar":"العودة إلى خطتي","fr":"Retour à mon programme","de":"Zurück zu meinem Plan","tr":"Planıma dön","es":"Volver a mi plan","id":"Kembali ke rencana saya","ur":"میرے منصوبے پر واپس جائیں"},"Leesdoel bereikt":{"en":"Reading goal reached","ar":"تحقق هدف القراءة","fr":"Objectif de lecture atteint","de":"Leseziel erreicht","tr":"Okuma hedefine ulaştınız","es":"Objetivo de lectura alcanzado","id":"Target baca tercapai","ur":"مطالعے کا ہدف مکمل"},"Doel bereikt!":{"en":"Goal reached!","ar":"تحقق الهدف!","fr":"Objectif atteint !","de":"Ziel erreicht!","tr":"Hedefe ulaştınız!","es":"¡Objetivo alcanzado!","id":"Target tercapai!","ur":"ہدف مکمل!"},"Je hebt je leesplan voltooid.":{"en":"You’ve completed your reading plan.","ar":"أكملت خطة القراءة.","fr":"Vous avez terminé votre programme de lecture.","de":"Du hast deinen Leseplan abgeschlossen.","tr":"Okuma planınızı tamamladınız.","es":"Has completado el plan de lectura.","id":"Rencana baca selesai.","ur":"آپ نے مطالعے کا منصوبہ مکمل کر لیا۔"},"Je bekijkt het plan vooraf. Afvinken kan vanaf de startdatum.":{"en":"You’re previewing the plan. Mark as read from the start date.","ar":"هذه معاينة للخطة. يمكنك تسجيل القراءة من تاريخ البدء.","fr":"Aperçu du programme. Vous pourrez marquer les lectures dès la date de début.","de":"Planvorschau. Ab dem Startdatum kannst du Gelesenes markieren.","tr":"Plan önizlemesi. Başlangıç tarihinden itibaren okuduklarınızı işaretleyebilirsiniz.","es":"Vista previa del plan. Podrás marcar lecturas desde la fecha de inicio.","id":"Pratinjau rencana. Tandai bacaan sejak tanggal mulai.","ur":"یہ منصوبے کا پیش منظر ہے۔ آغاز کی تاریخ سے مطالعہ درج کر سکتے ہیں۔"}};
const PATTERNS={"Nog {0} min tot +¼ punt":{"en":"{0} min until the next ¼ point","ar":"بقيت {0} د للحصول على ربع نقطة أخرى","fr":"Encore {0} min pour le prochain quart de point","de":"Noch {0} Min. bis zum nächsten Viertelpunkt","tr":"Sonraki ¼ puana {0} dk kaldı","es":"Faltan {0} min para el siguiente ¼ de punto","id":"{0} menit lagi untuk ¼ poin berikutnya","ur":"اگلے چوتھائی پوائنٹ تک {0} منٹ باقی ہیں"},"STAP {0} VAN {1}":{"en":"STEP {0} OF {1}","ar":"الخطوة {0} من {1}","fr":"ÉTAPE {0} SUR {1}","de":"SCHRITT {0} VON {1}","tr":"ADIM {0} / {1}","es":"PASO {0} DE {1}","id":"LANGKAH {0} DARI {1}","ur":"مرحلہ {0} از {1}"},"{0} van de 20 modules beschikbaar":{"en":"{0} of 20 modules available","ar":"{0} من ٢٠ وحدة متاحة","fr":"{0} modules sur 20 disponibles","de":"{0} von 20 Modulen verfügbar","tr":"20 modülden {0} tanesi kullanılabilir","es":"{0} de 20 módulos disponibles","id":"{0} dari 20 modul tersedia","ur":"۲۰ میں سے {0} ماڈیول دستیاب"},"{0} modules":{"en":"{0} modules","ar":"{0} وحدات","fr":"{0} modules","de":"{0} Module","tr":"{0} modül","es":"{0} módulos","id":"{0} modul","ur":"{0} ماڈیولز"},"{0} van 5 geregistreerd vandaag":{"en":"{0} of 5 recorded today","ar":"{0} من ٥ مسجلة اليوم","fr":"{0} sur 5 enregistrées aujourd’hui","de":"{0} von 5 heute erfasst","tr":"Bugün 5 namazdan {0} kaydedildi","es":"{0} de 5 registradas hoy","id":"{0} dari 5 tercatat hari ini","ur":"آج ۵ میں سے {0} درج"},"{0} geselecteerde audio-uitgangen":{"en":"{0} selected audio outputs","ar":"{0} مخارج صوتية مختارة","fr":"{0} sorties audio sélectionnées","de":"{0} gewählte Audioausgänge","tr":"{0} seçili ses çıkışı","es":"{0} salidas de audio seleccionadas","id":"{0} keluaran audio terpilih","ur":"{0} منتخب آڈیو آؤٹ پٹس"},"Eenmalig Arabisch · {0} minuten vóór Fajr":{"en":"One-time Arabic call · {0} minutes before Fajr","ar":"نداء عربي مرة واحدة · {0} دقيقة قبل الفجر","fr":"Appel arabe unique · {0} min avant Fajr","de":"Einmalig auf Arabisch · {0} Min. vor Fajr","tr":"Tek Arapça çağrı · Sabah vaktinden {0} dk önce","es":"Aviso árabe único · {0} min antes de Fajr","id":"Panggilan Arab sekali · {0} menit sebelum Subuh","ur":"ایک بار عربی آواز · فجر سے {0} منٹ پہلے"},"Adhan tot iqama + {0} min; zonder iqama vanaf adhan":{"en":"Adhan to iqama + {0} min; from adhan if no iqama","ar":"الأذان حتى الإقامة + {0} دقيقة؛ من الأذان إن غابت الإقامة","fr":"Adhan à iqama + {0} min ; dès adhan sans iqama","de":"Adhan bis Iqama + {0} Min.; ohne Iqama ab Adhan","tr":"Ezandan kamete + {0} dk; kamet yoksa ezandan itibaren","es":"Adhan a iqama + {0} min; desde adhan si no hay iqama","id":"Azan hingga ikamah + {0} menit; dari azan jika tanpa ikamah","ur":"اذان سے اقامت + {0} منٹ؛ اقامت نہ ہو تو اذان سے"},"Audio: {0} uitgang(en)":{"en":"Audio: {0} output(s)","ar":"الصوت: {0} مخرج","fr":"Audio : {0} sortie(s)","de":"Audio: {0} Ausgang/Ausgänge","tr":"Ses: {0} çıkış","es":"Audio: {0} salida(s)","id":"Audio: {0} keluaran","ur":"آڈیو: {0} آؤٹ پٹس"},"Audio: {0} gekozen":{"en":"Audio: {0} selected","ar":"الصوت: {0} مختارة","fr":"Audio : {0} sélectionnée(s)","de":"Audio: {0} gewählt","tr":"Ses: {0} seçildi","es":"Audio: {0} seleccionadas","id":"Audio: {0} dipilih","ur":"آڈیو: {0} منتخب"},"Modules: {0}/{1} beschikbaar":{"en":"Modules: {0}/{1} available","ar":"الوحدات: {0}/{1} متاحة","fr":"Modules : {0}/{1} disponibles","de":"Module: {0}/{1} verfügbar","tr":"Modüller: {0}/{1} kullanılabilir","es":"Módulos: {0}/{1} disponibles","id":"Modul: {0}/{1} tersedia","ur":"ماڈیولز: {0}/{1} دستیاب"},"{0}/20 beschikbaar":{"en":"{0}/20 available","ar":"{0}/٢٠ متاحة","fr":"{0}/20 disponibles","de":"{0}/20 verfügbar","tr":"{0}/20 kullanılabilir","es":"{0}/20 disponibles","id":"{0}/20 tersedia","ur":"{0}/۲۰ دستیاب"},"Abonnement: {0}":{"en":"Plan: {0}","ar":"الباقة: {0}","fr":"Offre : {0}","de":"Abo: {0}","tr":"Paket: {0}","es":"Plan: {0}","id":"Paket: {0}","ur":"پیکیج: {0}"},"Licentie geldig tot {0}":{"en":"License valid until {0}","ar":"الترخيص صالح حتى {0}","fr":"Licence valide jusqu’au {0}","de":"Lizenz gültig bis {0}","tr":"Lisans geçerlilik: {0}","es":"Licencia válida hasta {0}","id":"Lisensi berlaku hingga {0}","ur":"لائسنس {0} تک درست"},"Versie {0}":{"en":"Version {0}","ar":"الإصدار {0}","fr":"Version {0}","de":"Version {0}","tr":"Sürüm {0}","es":"Versión {0}","id":"Versi {0}","ur":"ورژن {0}"},"Automatisch ({0})":{"en":"Automatic ({0})","ar":"تلقائي ({0})","fr":"Automatique ({0})","de":"Automatisch ({0})","tr":"Otomatik ({0})","es":"Automático ({0})","id":"Otomatis ({0})","ur":"خودکار ({0})"},"Adhan {0}":{"en":"Adhan {0}","ar":"الأذان {0}","fr":"Adhan {0}","de":"Adhan {0}","tr":"Ezan {0}","es":"Adhan {0}","id":"Azan {0}","ur":"اذان {0}"},"Iqama {0}":{"en":"Iqama {0}","ar":"الإقامة {0}","fr":"Iqama {0}","de":"Iqama {0}","tr":"Kamet {0}","es":"Iqama {0}","id":"Ikamah {0}","ur":"اقامت {0}"},"Zonsopkomst {0}":{"en":"Sunrise {0}","ar":"الشروق {0}","fr":"Lever du soleil {0}","de":"Sonnenaufgang {0}","tr":"Güneş {0}","es":"Amanecer {0}","id":"Terbit matahari {0}","ur":"طلوع آفتاب {0}"},"{0} soera’s beschikbaar":{"en":"{0} surahs available","ar":"{0} سورة متاحة","fr":"{0} sourates disponibles","de":"{0} Suren verfügbar","tr":"{0} sure mevcut","es":"{0} suras disponibles","id":"{0} surah tersedia","ur":"{0} سورتیں دستیاب"},"{0} opnamen per hizb":{"en":"{0} hizb recordings","ar":"{0} تسجيلات للأحزاب","fr":"{0} enregistrements par hizb","de":"{0} Hizb-Aufnahmen","tr":"{0} hizb kaydı","es":"{0} grabaciones por hizb","id":"{0} rekaman hizb","ur":"{0} حزب ریکارڈنگز"},"{0} van de {1} modules beschikbaar":{"en":"{0} of {1} modules available","ar":"{0} من {1} وحدة متاحة","fr":"{0} modules sur {1} disponibles","de":"{0} von {1} Modulen verfügbar","tr":"{1} modülden {0} tanesi kullanılabilir","es":"{0} de {1} módulos disponibles","id":"{0} dari {1} modul tersedia","ur":"{1} میں سے {0} ماڈیول دستیاب"},"{0}/{1} beschikbaar":{"en":"{0}/{1} available","ar":"{0}/{1} متاحة","fr":"{0}/{1} disponibles","de":"{0}/{1} verfügbar","tr":"{0}/{1} kullanılabilir","es":"{0}/{1} disponibles","id":"{0}/{1} tersedia","ur":"{0}/{1} دستیاب"},"Over {0}":{"en":"In {0}","ar":"بعد {0}","fr":"Dans {0}","de":"In {0}","tr":"{0} sonra","es":"En {0}","id":"Dalam {0}","ur":"{0} میں"},"Daarna {0} om {1}":{"en":"Then {0} at {1}","ar":"ثم {0} الساعة {1}","fr":"Ensuite {0} à {1}","de":"Danach {0} um {1}","tr":"Ardından {0} {1} saatinde","es":"Después, {0} a las {1}","id":"Kemudian {0} pukul {1}","ur":"پھر {0} بوقت {1}"},"{0} min vóór Fajr":{"en":"{0} min before Fajr","ar":"قبل الفجر بـ {0} دقيقة","fr":"{0} min avant Fajr","de":"{0} Min. vor Fajr","tr":"Sabah namazından {0} dk önce","es":"{0} min antes del Fajr","id":"{0} menit sebelum Subuh","ur":"فجر سے {0} منٹ پہلے"},"{0} lessen · {1} passages · Nederlands":{"en":"{0} lessons · {1} passages · English","ar":"{0} درسًا · {1} مقطعًا · العربية","fr":"{0} leçons · {1} passages · Français","de":"{0} Lektionen · {1} Abschnitte · Deutsch","tr":"{0} ders · {1} bölüm · Türkçe","es":"{0} lecciones · {1} pasajes · Español","id":"{0} pelajaran · {1} bagian · Bahasa Indonesia","ur":"{0} اسباق · {1} اقتباسات · اردو"}};
/* END NOORHUB LOCALE DATA */
const LISTENING_RULE='¼ punt per 15 minuten · geen daglimiet';
const LANGS={nl:'Nederlands',en:'English',ar:'العربية',fr:'Français',de:'Deutsch',tr:'Türkçe',es:'Español',id:'Bahasa Indonesia',ur:'اردو'};
const RTL=new Set(['ar','ur']);
const CURRENCIES=['EUR','USD','GBP','CAD','AUD','CHF','SEK','NOK','DKK','TRY','SAR','AED','QAR','KWD','MAD','DZD','EGP','IDR','MYR','PKR','INR','BDT','ZAR'];
const regexEscape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const templatePatterns=Object.entries(PATTERNS).map(([source,entry])=>[new RegExp('^'+source.split(/(\{\d+\})/).map(x=>/^\{\d+\}$/.test(x)?'(.+?)':regexEscape(x)).join('')+'$'),entry]);
// Keep Dutch as the stable source catalog; English is the fallback for incomplete locale packs.
function tr(text,lang='nl',depth=0){
 if(typeof text!=='string'||lang==='nl'||depth>3)return text;
 let v=text.trim();if(!v)return text;
 function find(s){const hit=TEXTS[s];return hit&&(hit[lang]||hit.en);}
 let translated=find(v);
 if(!translated){for(const [re,entry] of templatePatterns){const match=v.match(re);if(match){translated=(entry[lang]||entry.en).replace(/\{(\d+)\}/g,(_,n)=>tr(match[Number(n)+1],lang,depth+1));break;}}}
 if(!translated){
  // Numbered headings, composite status/description labels and prayer selections.
  const heading=v.match(/^(\d+ · )(.*)$/);if(heading){let tail=tr(heading[2],lang,depth+1);if(tail!==heading[2])translated=heading[1]+tail;}
  if(!translated&&v.includes(' · ')){translated=v.split(' · ').map(s=>tr(s,lang,depth+1)).join(' · ');}
  if(!translated&&v.startsWith('✓ '))translated='✓ '+tr(v.slice(2),lang,depth+1);
  if(!translated){const prefix=['Gebedskalender:','Kalender:','Laatst gelezen:','Scène:','Verbinding:','Kaart kon niet worden geladen:'];for(const p of prefix)if(v.startsWith(p+' ')){translated=(find(p)||p)+' '+tr(v.slice(p.length+1),lang,depth+1);break;}}
  if(!translated){const match=v.match(/^(\d+|[\d/]+) (beschikbaar)$/);if(match)translated=match[1]+' '+tr(match[2],lang,depth+1);}
 }
 return translated===undefined?text:text.replace(v,translated);
}
const SOURCE_NOTICE='Broninhoud: Nederlands. Vertalingen in andere talen zijn nog niet opgenomen; Arabische brontekst blijft behouden waar beschikbaar.';
// Translate only display text; never element values, entity IDs, raw content or URLs.
function localizeTree(root,lang){if(lang==='nl'||!root)return;
 const skip='style,script,textarea,code,[data-i18n-skip],[lang="ar"],[lang="nl"],.arabic';
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 for(let n=walker.nextNode();n;n=walker.nextNode())if(!n.parentElement?.closest(skip)){const t=tr(n.data,lang);if(t!==n.data)n.data=t;}
 if(root.querySelectorAll)for(const e of root.querySelectorAll('[aria-label],[placeholder],[title]')){if(e.closest(skip))continue;for(const a of ['aria-label','placeholder','title'])if(e.hasAttribute(a)){let t=e.getAttribute(a),out=tr(t,lang);if(t!==out)e.setAttribute(a,out);}}
}
function chooseLocale(setting,haLanguage){const code=String(setting&&setting!=='auto'?setting:haLanguage||navigator.language||'en').toLowerCase().split(/[-_]/)[0];return Object.hasOwn(LANGS,code)?code:'en';}
// Cards can use the shared locale and timezone without hard-coded Groningen settings.
window.NoorHubI18n={language:'nl',timezone:'Europe/Amsterdam',tr:(s)=>tr(s,window.NoorHubI18n.language)};

const CONNECTION_MESSAGE='Home Assistant reageert niet. NoorHub probeert opnieuw verbinding te maken.';
// Give the first automatic read retry (2 s) time to finish on a mounted dashboard.
const CONNECTION_NOTICE_DELAY=4000;
const PRAYERS=['fajr','dhuhr','asr','maghrib','isha'];
const LABEL={fajr:'Fajr',shuruq:'Shoeroeq',dhuhr:'Dhuhr',asr:'Asr',maghrib:'Maghrib',isha:'Isha',jumua:"Jumu’ah",'start of the last third':'Laatste derde'};
const DHIKR=wallCatalog.dhikr;
const VERSE_CHAPTERS=["Al-Fatihah", "Al-Baqarah", "Ali ’Imran", "An-Nisa", "Al-Ma’idah", "Al-An’am", "Al-A’raf", "Al-Anfal", "At-Tawbah", "Yunus", "Hud", "Yusuf", "Ar-Ra’d", "Ibrahim", "Al-Hijr", "An-Nahl", "Al-Isra", "Al-Kahf", "Maryam", "Taha", "Al-Anbya", "Al-Hajj", "Al-Mu’minun", "An-Nur", "Al-Furqan", "Ash-Shu’ara", "An-Naml", "Al-Qasas", "Al-’Ankabut", "Ar-Rum", "Luqman", "As-Sajdah", "Al-Ahzab", "Saba", "Fatir", "Ya-Sin", "As-Saffat", "Sad", "Az-Zumar", "Ghafir", "Fussilat", "Ash-Shuraa", "Az-Zukhruf", "Ad-Dukhan", "Al-Jathiyah", "Al-Ahqaf", "Muhammad", "Al-Fath", "Al-Hujurat", "Qaf", "Adh-Dhariyat", "At-Tur", "An-Najm", "Al-Qamar", "Ar-Rahman", "Al-Waqi’ah", "Al-Hadid", "Al-Mujadila", "Al-Hashr", "Al-Mumtahanah", "As-Saf", "Al-Jumu’ah", "Al-Munafiqun", "At-Taghabun", "At-Talaq", "At-Tahrim", "Al-Mulk", "Al-Qalam", "Al-Haqqah", "Al-Ma’arij", "Nuh", "Al-Jinn", "Al-Muzzammil", "Al-Muddaththir", "Al-Qiyamah", "Al-Insan", "Al-Mursalat", "An-Naba", "An-Nazi’at", "’Abasa", "At-Takwir", "Al-Infitar", "Al-Mutaffifin", "Al-Inshiqaq", "Al-Buruj", "At-Tariq", "Al-A’la", "Al-Ghashiyah", "Al-Fajr", "Al-Balad", "Ash-Shams", "Al-Layl", "Ad-Duhaa", "Ash-Sharh", "At-Tin", "Al-’Alaq", "Al-Qadr", "Al-Bayyinah", "Az-Zalzalah", "Al-’Adiyat", "Al-Qari’ah", "At-Takathur", "Al-’Asr", "Al-Humazah", "Al-Fil", "Quraysh", "Al-Ma’un", "Al-Kawthar", "Al-Kafirun", "An-Nasr", "Al-Masad", "Al-Ikhlas", "Al-Falaq", "An-Nas"];
// Every new card style gets a per-profile Basic option, both here and at the gear.
// The optional third field preserves an existing illustration for entitled profiles.
const DISPLAY_CARDS={
 1:['prayer_layout',{sky:'Zonneboog'}],
 2:['ramadan_layout',{lanterns:'Lantaarnnacht'},'lanterns'],
 3:['quran_layout',{window:'Het luistervenster',route:'Luistervenster met luisterroute'}],
 4:['daily_hadith_layout',{lake:'Avondlandschap'},'lake'],
 6:['calendar_layout',{city:'Maan boven de stad',wheel:'Maanwiel'}],
 10:['tahajjud_layout',{sanctuary:'Gebedsplek'}],
 12:['hifz_layout',{madrassa:'Door de madrassa'}],
 14:['jumua_layout',{olive:'De olijfroute'}],
 15:['fasting_layout',{oasis:'Dadeloase'}],
 19:['ayah_layout',{manuscript:'Verlicht manuscript'}],
 24:['hadith_layout',{gates:'Zeven poorten',desk:'De studiezaal',atlas:'Sterrenatlas',shelf:'De boekenkast',garden:'Tuin aan het water'}],
 26:['radio_layout',{windows:'Zendervensters'}],
 29:['journey_layout',{fan:'De tijdwaaier'}]
};
const DISPLAY_MODULES=Object.fromEntries(Object.entries(DISPLAY_CARDS).map(([id,[key]])=>[id,key]));
const VISUAL_DEFAULTS=Object.fromEntries(Object.values(DISPLAY_CARDS).map(([key,,value])=>[key,value??'classic']));
const INCLUDED_LAYOUTS=new Set(['daily_hadith_layout']);
const DISPLAY_OPTIONS={
 module_banner:{classic:'Klassiek',line:'Lijnkunst',light:'Licht en schaduw',detail:'Uitvergroot',arabic:'Arabische namen',gold:'Goudwerk'},
 ...Object.fromEntries(Object.values(DISPLAY_CARDS).map(([key,styles])=>[key,{classic:'Basic · Klassiek',...styles}]))
};
const CARD_MOTION={off:'Uit',calm:'Rustig',lively:'Levendig'};
const PLANNER_PREVIEWS={ramadan_layout:'lanterns',hifz_layout:'madrassa',tahajjud_layout:'sanctuary',fasting_layout:'oasis',journey_layout:'fan'};
const LAYOUT_HINTS={
 classic:"Voorbeeld bekijken is gratis. Opslaan kan met Plus of Family.",
 sanctuary:"Mijn indeling en Weekritme",
 oasis:"Op een geplande vastendag verschijnt automatisch de zandloper tot iftar.",
 window:"Bewaar luisterplekken en lees mee in de open mushaf.",
 route:"Zet je afspeellijst op een route en kies waar je wilt stoppen.",
 fan:"Kies je leestijd en tempo om de duur van je leesplan te schatten.",
 madrassa:"Kies een poort en oefen de overgang tussen twee verzen met de verzenketting.",
 manuscript:"Vergroot de tekst in Leesstand of ontdek de uitspraak en betekenis per woord.",
 olive:"Tik op Al-Kahf of Jumu’ah om de datum van dat moment te zien.",
 gates:"Open een poort om een onderwerp te verkennen.",
 desk:"Blader per onderwerp door de teksten.",
 atlas:"Kies een ster of open de lijst met categorieën.",
 shelf:"Kies een boek en lees verder vanaf je leesplek.",
 garden:"Blader door de zeven categorieën aan het water.",
 city:"De maan boven de stad verandert mee met de gekozen datum.",
 wheel:"De dagen staan in een cirkel rond de maan. De agenda toont bijzondere dagen.",
 sky:"Met Plus kun je de zon of maan langs de boog slepen om de gebedstijden te verkennen.",
 windows:"Elke zender heeft een eigen landschap. De golfvorm toont de voortgang van de recitatie."
};
const SETTINGS_MODULES=new Set([5,7,9,11,16,17,20,23,27,28,...Object.keys(DISPLAY_CARDS).map(Number)]);
const GIVING_PROJECTS=[
 {id:'water',name:'Water',icon:'💧',slug:'water-projecten',text:'Help met toegang tot schoon drinkwater.'},
 {id:'food',name:'Voedsel',icon:'🌾',slug:'voedsel-projecten',text:'Bekijk de mogelijkheden voor voedselhulp.'},
 {id:'education',name:'Onderwijs',icon:'📖',slug:'onderwijs-projecten',text:'Bekijk projecten voor onderwijs.'},
 {id:'relief',name:'Noodhulp',icon:'⛑️',slug:'noodhulp-projecten',text:'Bekijk waar noodhulp nodig is.'}
];
const MODULE_CATEGORIES=['Gebed','Koran','Kennis','Huis & gezin','Systeem'];
// Each plate is drawn edge to edge in a 360 × 88 banner. The active theme
// supplies the ink, the ground and (for Signature) the architectural backdrop.
const MODULE_BANNERS={
 29:{wash:'M96 94Q205 46 267 78Q314 61 372 38V94Z',lines:'M82 89Q184 57 267 77Q324 52 364 57M183 21Q235 20 267 48Q312 21 351 22L344 57Q312 59 267 77Q220 56 190 58ZM267 48V77M188 29Q238 35 260 51M345 30Q311 32 275 51M207 80L328 60',frame:[58,44,106]},
 // The final three values frame the theme artwork (horizontal %, vertical %, height %).
 1: {wash:'M0 94Q155 84 225 33T375 0V94Z',lines:'M-8 90Q143 84 213 33T370-6M-8 99Q154 92 224 41T370 4M142 92Q200 77 251 50T371 22',frame:[80,88,148]}, // Prayer Journey: a rising horizon
 2: {wash:'M134 0H366V83Q274 34 134 0Z',lines:'M125-4Q272 15 371 89M154-4Q291 13 370 69M197-4Q306 10 367 48M248-2Q321 5 367 28',frame:[16,14,132]}, // Ramadan: a canopy
 3: {wash:'M14 91L163 51 228 68 366 7V91Z',lines:'M6 87L162 45 226 62 367 0M16 95L163 54 227 71 367 10M91 96L164 74 226 88 372 27',frame:[92,84,122]}, // Quran Studio: folded leaves
 4: {wash:'M128 95L228-5H278L177 95ZM251 95L349-5H367V20L293 95Z',lines:'M95 93L195-7M125 95L227-7M139 95L241-7M177 95L279-7M238 95L340-7M254 95L356-7M135-5L236 96M207-5L308 96M281-5L382 96',frame:[33,35,162]}, // Hadith: woven diagonals
 5: {wash:'M113 88V52H193V31H273V12H369V92Z',lines:'M95 90V46H177V25H257V5H366M109 91V55H191V34H271V14H366M167 92V64H239V46H307V29H366',frame:[60,96,138]}, // Family Focus: terraces
 6: {wash:'M202-4A82 82 0 0 0 344 93H370V-4Z',lines:'M170-5A96 96 0 0 0 307 97M194-4A83 83 0 0 0 339 91M219-5A66 66 0 0 0 363 71M245-5A52 52 0 0 0 366 51',frame:[21,2,172]}, // Calendar: lunar arcs
 7: {wash:'M83 94Q210 12 365 71V96Z',lines:'M50 95Q198 0 369 59M68 97Q208 8 369 65M92 96Q219 21 370 75M121 95Q226 36 370 85',frame:[76,55,118]}, // Dhikr: repeated ripples
 8: {wash:'M120 95L184 31 230 76 312-6H369V94Z',lines:'M89 95L182 2 230 49 291-12M107 96L184 19 230 65 302-7M126 96L185 37 230 82 319-7M169 96L186 79 207 99M267 96L368-5',frame:[42,75,147]}, // Family Salah: linked chevrons
 9: {wash:'M98 92Q187 88 239 34Q283 80 372 71V95Z',lines:'M64 89Q178 96 239 22Q284 75 372 60M91 91Q189 93 239 33Q289 84 372 71M126 93Q196 91 239 46Q289 93 372 82',frame:[69,23,156]}, // Dua: a vaulted span
 10:{wash:'M110-6Q237 23 369 82V-6Z',lines:'M71-5Q236 21 368 93M109-6Q252 23 369 80M161-7Q271 20 369 61M219-7Q288 11 369 37',frame:[6,19,183]}, // Tahajjud: receding night arcs
 11:{wash:'M114 94L329-5H367V12Z',lines:'M40 95L280-4M83 98L309-4M121 96L334-4M161 96L359-4M212 96L367 20M270 96L369 49',frame:[95,2,136]}, // Atmosphere: shafts of light
 12:{wash:'M88 96L207 43 257 51 366 24V94Z',lines:'M63 93L207 28 257 36 369 6M77 94L207 38 257 46 369 17M98 95L207 49 257 57 369 30M129 96L207 63 257 71 369 43',frame:[37,90,120]}, // Hifz: stacked folios
 30:{wash:'M96 94L163 38L210 74L297 9L369 54V94Z',lines:'M82 94L162 28L210 63L296 0L376 48M109 94L164 48L210 84L297 20L376 68M230 94L297 43L366 85',frame:'M117 94L165 58L214 94M256 94L297 64L338 94'},
 13:{wash:'M117 93V66H178V34H235V53H295V12H367V94Z',lines:'M95 90V60H167V28H244V47H286V6H366M116 94V67H177V36H235V55H296V15H367M177 68H235V93M297 54H367M318 16V52',frame:[84,46,142]}, // Kids: building blocks
 14:{wash:'M98 94V70Q102 51 137 29Q171 51 175 70Q178 44 221 15Q264 44 268 70Q273 36 324-3Q358 25 372 41V94Z',lines:'M97 94V74Q100 55 137 30Q172 52 175 74Q177 43 221 14Q266 43 268 74Q270 37 324-3Q355 21 369 40M185 92V74Q188 50 221 27Q254 50 258 74V92M278 92V71Q281 44 324 11Q356 37 369 52',frame:[64,92,155]}, // Jumu'ah: arcade
 15:{wash:'M101 93Q191 26 269 52T370 40V94Z',lines:'M75 91Q175 13 261 39T372 24M95 94Q189 21 267 47T372 34M122 95Q199 34 274 60T370 46',frame:[18,72,134]}, // fasting: changing horizons
 16:{wash:'M111 93L218-6 279 48 341-6H370V94Z',lines:'M85 94L217-28 280 30 339-22M105 95L218-9 280 46 340-9M121 96L218 7 280 63 345 3 370 26M171 96L218 53 273 99',frame:[50,36,175]}, // Zakat: balanced facets
 17:{wash:'M108 94V31H223V-5H370V94Z',lines:'M86 89V17H211V-5M109 94V30H232V-5M110 57H270V-5M173 30V56M233 23H370M270 57H370M311 24V93',frame:[94,60,130]}, // Wall Display: tiled grid
 19:{wash:'M161 94A143 143 0 0 1 371 40V94Z',lines:'M127 96A169 169 0 0 1 371 20M151 94A148 148 0 0 1 371 35M175 94A126 126 0 0 1 371 52M203 95A103 103 0 0 1 371 68',frame:[88,12,164]}, // daily verse: sunrise
 20:{wash:'M102 91H205V56H247V26H325V-4H370V91Z',lines:'M89 85H197V48H239V18H317V-4M110 94H209V59H252V29H329V-4M207 74H281V44H369M254 15H303V-5',frame:[45,98,124]}, // Control Center: routed channels
 22:{wash:'M80 94L179 56 216 20 280 35 366-5V94Z',lines:'M62 88L174 44 211 8 279 22 367-18M74 94L180 55 215 19 280 33 368-7M99 95L185 66 219 32 281 46 368 7M180 94L210 74 237 51',frame:[73,45,158]}, // learning paths: branching ridges
 23:{wash:'M97 94Q179 70 232 24Q269-8 327-4Q249 14 227 67Q218 84 206 95Z',lines:'M65 95Q158 77 225 18Q257-10 317-6M90 95Q174 72 232 27Q271-5 327-3M199 96Q215 77 225 56Q254 3 347-3M235 96Q244 63 278 37Q310 14 367 9',frame:[12,64,160]}, // Sadaqah: widening streams
 24:{wash:'M113 95L168-4H213L161 95ZM244 95L282-5H316L278 95Z',lines:'M99 96L156-5M110 96L168-5M164 95L215-5M175 95L225-5M220 95L262-5M245 96L284-5M279 96L318-5M294 96L333-5M329 96L369-4',frame:[55,15,144]}, // Hadith library: slanted shelving
 28:{wash:'M92 94Q212 62 335 78V94Z',lines:'M68 85Q201 49 364 64M109 90Q254 63 370 79M222 11H325V64H222ZM251 76H296M273 64V76M275 20A17 17 0 1 0 276 20M275 26V37L285 44',frame:[51,19,123]},
 27:{wash:'M96 94Q197 51 358 59V94Z',lines:'M72 83Q183 32 358 51M120 87Q256 43 370 65M241 51A32 32 0 1 1 305 51A32 32 0 1 1 241 51M273 27V51L290 59M235 28L251 9M295 9L310 28M228 40L207 33M319 40L345 28',frame:[54,32,115]},
 26:{wash:'M96 94Q135 12 169 53T250 48T369 60V94Z',lines:'M60 45H144L153 31 163 66 175 19 186 70 199 9 210 83 221 28 233 62 242 45H266Q297 47 318 24M302 0Q369 41 305 88M278 10Q337 43 279 81',frame:[54,21,164]},
 live:{wash:'M96 94Q174 90 221 42Q266 86 367 65V94Z',lines:'M82 89Q171 84 221 40Q266 82 366 60M130 94Q184 86 221 51Q264 86 355 76M244 14A34 34 0 0 1 244 66M259 5A47 47 0 0 1 259 76M275-4A60 60 0 0 1 275 85M291-12A74 74 0 0 1 291 94',frame:[72,63,143]}, // NoorHub Live: broadcast waves
 32:{wash:'M96 93Q155 41 231 75Q296 38 368 48V94Z',lines:'M70 87Q151 34 232 69Q304 24 370 39M87 92Q157 50 231 78Q310 42 367 50M232 69V88M136 56L179 22L199 37L227 13L276 47M287 38A15 15 0 1 1 317 32',frame:[64,47,146]},
 31:{wash:'M96 94Q132 38 187 53T285 44Q320 23 370 29V94Z',lines:'M68 90Q122 13 187 40T285 31Q322 9 370 16M86 92Q127 24 187 47T285 38Q322 16 370 23M102 95Q133 49 187 61T285 52Q322 30 370 37',frame:[54,51,121]},
 25:{wash:'M88 94L178 74 219 44 256 49 316 10 370 0V94Z',lines:'M62 94L166 65 211 31 253 36 310-2M87 95L178 75 218 45 256 50 315 11 370 1M142 96L186 85 225 58 260 63 322 23 371 13',frame:[36,60,130]} // family scores: rising terraces
};
function moduleBannerRules(){
 return Object.entries(MODULE_BANNERS).map(([id,{wash,lines,frame:[x,y,height]}])=>{
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 88" preserveAspectRatio="none"><defs><linearGradient id="ink" gradientUnits="userSpaceOnUse" x1="20" x2="260"><stop stop-color="white" stop-opacity=".04"/><stop offset=".48" stop-color="white" stop-opacity=".25"/><stop offset="1" stop-color="white"/></linearGradient></defs><path fill="url(#ink)" opacity=".29" d="${wash}"/><path fill="none" stroke="url(#ink)" stroke-width="1.25" vector-effect="non-scaling-stroke" d="${lines}"/></svg>`;
  return `.module-head[data-banner="${id}"]{--plate:url("data:image/svg+xml,${encodeURIComponent(svg)}");--frame-x:${x}%;--frame-y:${y}%;--frame-height:${height}%}`;
 }).join('\n');
}
const ICONS=['','◷','☾','♫','❝','◉','▦','◎','✓','✧','☽','☀','▤','✎','◈','◐','€','▣','','❧','⚙','','❖','♡','▤','✦','◉','◴','▤','◫','?','✧','✒'];
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const attr=esc;
const by=(d,group,id)=>d.catalog[group]?.find(e=>e.id===id);
const stateOK=e=>e&&!['unknown','unavailable'].includes(e.state);
const CARD_FILES={1:['mawaqit-gebedstijden-card','mawaqit-gebedstijden-card.js'],3:['assabile-koran-card','assabile-koran-card-v6.js'],4:['hadeeth-dag-card','hadeeth-dag-card-v2.js'],19:['koran-vers-dag-card','koran-vers-dag-card-v4.js']};
// Generated offline with qrcode (37x37, four-module quiet zone). No external QR service.
// Apply the embedded layout across shadow roots, including cards registered by an older open tab.
// The labels below are navigation filters, not new classifications of the source texts.
const ADHKAR_TOPICS=[
 ['all','Alles'],['daily','Ochtend en avond',/morning|evening/i],
 ['prayer','Na het gebed',/after completing the prayer/i],['bedtime','Voor het slapengaan',/sleeping/i],
 ['praise','Lofprijzing',/Lofprijzing/]
];
const searchStyle=`
 .topic-search{margin-block:10px 14px;min-width:0}
 .topic-search .search-box{display:flex;align-items:center;gap:8px;padding:5px 6px 5px 12px;border-radius:14px;border:1px solid var(--nh-card-line,#517260);box-shadow:0 4px 14px #0000000a}
 .topic-search .search-box svg{flex:none;color:var(--nh-card-accent-ink,#c49051)}
 .topic-search .search-box input[type=search]{flex:1;min-width:0;width:100%;padding:4px;border:0;background:transparent;color:inherit;font:inherit;min-height:38px}
 .topic-search .search-box button,.topic-search .topics button{border:1px solid var(--nh-card-line,#517260);border-radius:24px;padding:7px 12px;min-height:36px;font:inherit;font-size:13px;font-weight:500;cursor:pointer;color:inherit;background:transparent}
 .topic-search .topics{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}
 .topic-search .search-box button,.topic-search .topics button[aria-pressed=true]{background:var(--nh-action,#166049);color:var(--nh-on-action,white);border-color:transparent;font-weight:650}
 .topic-search .search-box button{border-radius:12px;padding-inline:16px;min-height:40px}
 .topic-search .topics button:hover{border-color:var(--nh-card-accent-ink)}
`;
function searchBox(language,topics,topic,query,mode){
 const adhkar=mode==='adhkar',t=key=>esc(tr(key,language));
 const placeholder=adhkar?'Ochtend, avond, gebed, lofprijzing…':'Onderwerp of trefwoord';
 return `<section class="topic-search" role="search">
  <div class="search-box"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg>
  <input type="search" ${adhkar?'data-source-query="adhkar"':'id="query"'} maxlength="160" value="${attr(query)}" aria-label="${t(adhkar?'Zoek adhkar':'Zoek hadith')}" placeholder="${t(placeholder)}">
  <button type="button" data-action="topic_search">${t('Zoeken')}</button></div>
  <div class="topics" role="group" aria-label="${t('Zoekthema')}">${topics.map(([id,label])=>`<button type="button" data-action="topic_filter" data-value="${id}" aria-pressed="${topic===id}">${t(label)}</button>`).join('')}</div>
 </section>`;
}
const embeddedRules=`
 ${searchStyle}
 :host([data-module-body]) ha-card{background:transparent;border:0;box-shadow:none;border-radius:0}
 :host([data-module-body]) main{padding:0}
 [data-phonetic]{display:block;white-space:normal;overflow-wrap:anywhere;line-height:1.6;text-align:start;unicode-bidi:isolate}
 [data-phonetic] small{display:block;font-size:.86em}
 :host([data-module-body]) header h1,:host([data-module-body]) header>span[lang=ar],:host(assabile-koran-card[data-module-body]) header{display:none}
 :host(koran-vers-dag-card[data-reading-card]) label:has(#output){display:none}
 :host([data-reading-card]) :is(button#play,button#another){background:var(--nh-action);border-color:var(--nh-action);color:var(--nh-on-action)}
 :host([data-reading-card]) :is(button#play,button#another):hover{background:var(--nh-primary-hover);color:var(--nh-on-primary-hover)}
 :host([data-reading-card]) :where(ha-card,h1,h2,blockquote,.portrait,button,input,select,textarea){font-family:inherit}
 :host([data-reading-card]) :where(.arabic,.verse-arabic,header>span[lang=ar]){font-family:var(--nh-arabic-font)}
 :host(noorhub-hadith-library) section>h2:first-child{display:none}
 :host(noorhub-hadith-library) section{padding:0;border:0;box-shadow:none;background:transparent}

 :host([data-module-body]) :is(button,input:not([type=checkbox],[type=radio],[type=range]),select,textarea):not(header *){border-radius:12px;min-height:44px;font-family:inherit;max-width:100%}
 :host([data-module-body]) button:is(#play,#another,[aria-pressed=true]):not(header *){background:var(--nh-action);color:var(--nh-on-action);border-color:var(--nh-action)}
 :host([data-module-body]) button:is(#play,#another,[aria-pressed=true]):hover{background:var(--nh-primary-hover);color:var(--nh-on-primary-hover)}
 :host([data-module-body]) button:is(#pause,#stop){background:var(--nh-card-soft);color:var(--nh-control-ink);border-color:var(--nh-card-line)}
 :host([data-module-body]) :is(button,input,select):focus-visible{outline:2px solid var(--nh-control-ink);outline-offset:3px}
`;
const embeddedLayout=typeof CSSStyleSheet !== 'undefined' && CSSStyleSheet.prototype.replaceSync ? new CSSStyleSheet() : null;
embeddedLayout?.replaceSync(embeddedRules);
function styleEmbeddedCard(element,{body=true,reading=false}={}){
 element.toggleAttribute('data-module-body',body);
 element.toggleAttribute('data-reading-card',reading);
 const shadow=element.shadowRoot;
 if(embeddedLayout && 'adoptedStyleSheets' in shadow)shadow.adoptedStyleSheets=[...shadow.adoptedStyleSheets,embeddedLayout];
 else {const style=document.createElement('style');style.textContent=embeddedRules;shadow.append(style);}
}
const LIVE_CHANNELS=[
 {name:'Makkah Live',mosque:'Masjid al-Haram',image:new URL('./live/makkah.webp',import.meta.url).href,stream:'quran'},
 {name:'Madinah Live',mosque:'Masjid an-Nabawi',image:new URL('./live/madinah.webp',import.meta.url).href,stream:'sunna'},
];
const BRAND_MARK=new URL('./noorhub-mark.png',import.meta.url).href;
// Separate silhouettes keep destinations distinguishable with the labels hidden.
const RELEASE_ICONS={
 "Casten":'M3 9V5a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v14H14M3 12a8 8 0 0 1 8 8M3 16a4 4 0 0 1 4 4M3 20h.1',
 "Quran Studio":'M3 10v4M7 6v12M11 3v18M15 7v10M19 5v14M23 11v2',
 "Ayah of the Day":'M12 3l2.9 5.9 6.5 1-4.7 4.5 1.1 6.5L12 18l-5.8 2.9 1.1-6.5L2.6 10l6.5-1z',
 "Koranwekker":'M4 13a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 9v4l3 2M2 6l4-4M18 2l4 4M7 19l-2 3M17 19l2 3',
 "Ramadan Command Center":'M4 13a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 9v4l3 2M2 6l4-4M18 2l4 4M7 19l-2 3M17 19l2 3',
 "Tijd kiezen":'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v5l4 2',
 "Tasbih & Dhikr":'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 9v6M9 12h6',
 "Adhkar":'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M15 15l6 6',
 "Dua Library":'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14',
 "Hadith-bibliotheek":'M4 3h5v18H4zM10 3h4v18h-4zM15 5l4-1 3 16-4 1z',
 "Versie en installatie":'M3 4h18v16H3zM3 15h18M7 8h5',
 "NoorHub Live":'M5 8a6 6 0 0 0 0 8M2 5a10 10 0 0 0 0 14M19 8a6 6 0 0 1 0 8M22 5a10 10 0 0 1 0 14M10 8l6 4-6 4z'
};
const MENU_ITEMS=[
 ['home','Overzicht','<path d="M3 10 12 3l9 7v10H15v-7H9v7H3z"/>'],
 ['prayer','Aanbidding','<path d="M3 20h18M5 20v-9h14v9M6 11c0-4 4-5 6-8 2 3 6 4 6 8M10 20v-4a2 2 0 0 1 4 0v4"/>'],
 ['calendar','Islamitische kalender','<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 15h2m4 0h2"/>'],
 ['quran','Koran','<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>'],
 ['knowledge','Kennis','<path d="M9 17c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8zM10 21h4"/>'],
 ['family','Huis & gezin','<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1a7 5 0 0 1 14 0v1M16 5a3 3 0 0 1 0 6m2 3q4 1 4 6"/>'],
 ['competition','Gezinscompetitie','<path d="M7 3h10v5a5 5 0 0 1-10 0zM7 5H3q0 6 5 6m9-6h4q0 6-5 6m-4 2v6m-5 2h10"/>'],
 ['modules','Modules','<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'],
 ['subscription','Abonnement','<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>'],
 ['appearance','Uiterlijk','<path d="M12 3a9 9 0 0 0 0 18c4 0 0-5 4-5 3 0 5-1 5-5 0-5-5-8-9-8Z"/><path stroke-width="2.8" d="M7 12h.01M10 8h.01M15 8.5h.01"/>'],
 ['settings','Instellingen','<circle cx="12" cy="12" r="3"/><path d="m10 2-.6 2.5L7 5.9 4.5 5 2.5 9l2 1.6v2.8L2.5 15l2 4 2.5-.9 2.4 1.4L10 22h4l.6-2.5 2.4-1.4 2.5.9 2-4-2-1.6v-2.8l2-1.6-2-4-2.5.9-2.4-1.4L14 2z"/>'],
 ['wall','Wall Display','<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4m-4 0h8"/>']
];
const CSS=`
.jq.jq-box.jq-ramadan{margin-top:14px;border:3px double var(--nh-accent);padding:0 16px 16px;border-radius:22px;background:linear-gradient(180deg,color-mix(in srgb,var(--nh-accent) 14%,transparent),transparent 95px),var(--nh-card-soft)}
.jq-ramadan>svg{color:var(--nh-card-accent-ink);max-width:380px;margin:auto}
[data-sierah]{container-type:inline-size}
[data-sierah] [hidden]{display:none!important}
.si-intro{padding:16px;border:1px solid var(--nh-card-line);border-radius:16px;background:linear-gradient(125deg,var(--nh-card-soft),color-mix(in srgb,var(--nh-accent) 15%,var(--nh-card)))}
.si-intro>strong,.si-reader h3{display:block;color:var(--nh-card-text);font:500 clamp(21px,5.5cqw,28px)/1.2 Georgia,serif;letter-spacing:-.02em;margin:0 0 7px}
.si-progress,.si-pick,.si-list button,.si-filters{display:flex;align-items:center;gap:12px}
.si-progress{font-size:12px;color:var(--nh-card-accent-ink);margin-top:16px}
.si-progress progress{width:0;flex:1;height:8px;accent-color:currentColor;border:0;border-radius:8px;overflow:hidden}
.si-progress progress::-webkit-progress-bar{background:var(--nh-card-line)}
.si-progress progress::-webkit-progress-value{background:var(--nh-card-accent-ink)}
.si-pick{justify-content:space-between;margin:16px 0}
.si-pick small,.si-list small{display:block;font-size:12px;color:var(--nh-card-muted)}
.si-pick{flex-wrap:wrap}
.si-pick>span{flex:1 1 11rem}
.si-pick .btn{white-space:normal;max-width:100%}
[data-sierah]{overflow-wrap:anywhere}
[data-sierah][dir=rtl] :is(.si-intro>strong,h3,.si-text){font-family:inherit;letter-spacing:normal;line-height:1.9}
[data-sierah][dir=rtl] .si-status{transform:scaleX(-1)}
.si-more{font-size:14px;margin-top:16px}
.module-card [data-sierah] .si-more a{color:var(--nh-card-accent-ink)}
.si-sources ul{padding-inline-start:1.3em}
.si-sources li+li{margin-block-start:12px}
.si-sources a[hreflang]{display:block;width:fit-content;padding-block:4px}
.si-search{display:grid;gap:6px;margin:18px 0 12px;font-size:13px}
.si-search input{font-size:15px;min-width:0;width:100%;min-height:44px;background:var(--nh-card-soft);color:var(--nh-card-text);border:1px solid var(--nh-card-line);border-radius:12px;padding:10px 12px}
.si-filters{border-radius:14px;padding:4px;gap:3px;background:var(--nh-card-soft)}
.si-filters button,.si-list button{border:0;background:transparent;color:inherit;font:inherit;min-height:44px}
.si-filters button{flex:1;min-width:0;font-size:13px;font-weight:600;border-radius:10px;padding:6px 3px}
.module-card [data-sierah] .btn.primary,.si-filters [aria-pressed=true]{background:var(--nh-action);color:var(--nh-on-action);border-color:var(--nh-action)}
.module-card [data-sierah] .si-star[aria-pressed=true],.module-card [data-sierah] .si-sources a{color:var(--nh-card-accent-ink)}
.si-list{list-style:none;padding:0;margin:10px 0 0;max-height:clamp(280px,48vh,490px);overflow-y:auto;scrollbar-color:var(--nh-card-line) transparent}
.si-list li+li{border-top:1px solid var(--nh-card-line)}
.si-list button{padding:12px 6px;width:100%;text-align:start;border-radius:10px;line-height:1.45}
.si-list button:hover,.si-list button:focus-visible{background:var(--nh-card-soft)}
.si-list button:focus-visible{outline-offset:-2px}
.si-number,.si-status,.si-reader .si-star{color:var(--nh-card-accent-ink)}
.si-number{display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:50%;border:1px solid var(--nh-card-line);background:var(--nh-card-soft);font-weight:600;font-size:13px}
.si-status{margin-inline-start:auto;font-size:22px}
.si-reader{margin:14px auto 0;max-width:70ch}
.si-reader .row.split{flex-wrap:nowrap}
.si-reader .si-star{font-size:24px;padding:0;width:44px;min-width:44px}
.si-reader h3{margin-top:12px}
.si-text{font-size:17px;line-height:1.7}
.si-text p{margin-block:0.85em}
.si-sources a,.si-quiz,.si-text{overflow-wrap:anywhere}
.si-quiz summary{min-height:44px;align-content:center;cursor:pointer}
.si-quiz .si-reflection{margin-top:12px;padding-top:14px;border-top:1px solid var(--nh-card-line)}
.si-quiz p{margin:8px 0}
.si-sources,.si-quiz{border:1px solid var(--nh-card-line);padding:12px 14px;border-radius:12px;margin:14px 0}
.si-quiz{background:var(--nh-card-soft)}
.si-quiz h4{margin:0;color:var(--nh-card-accent-ink)}
.si-actions{margin-top:10px}
.si-actions .btn{flex:1;min-width:115px;white-space:normal}
.si-edition{display:block;margin-top:16px;font-size:12px;color:var(--nh-card-muted)}
@container(max-width:340px){.si-pick{align-items:stretch;flex-direction:column;gap:6px}.si-filters button{font-size:12px}}
.competition{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,332px),1fr));gap:18px;align-items:start}
.competition .card{min-width:0;overflow-wrap:anywhere}
.periods,.checks,.prayer-score,.podium{display:grid;gap:6px}
.periods{grid-template-columns:repeat(4,1fr)}
.competition .btn{min-width:0;padding:10px 6px;white-space:normal}
.competition .card button.btn[aria-pressed=true]{background:var(--nh-action);color:var(--nh-on-action);border-color:var(--nh-action)}
.podium{grid-template-columns:repeat(3,minmax(0,1fr));align-items:end;margin:18px 0}
.place{border-radius:16px 16px 5px 5px;text-align:center;padding:12px 4px;background:linear-gradient(155deg,#eef2f5,#b9c9d8);color:#25384b}
.place.p3{background:linear-gradient(150deg,#ffe3cb,#d3a184);color:#512914;padding-block:7px}
.place strong{display:block;font:700 29px Georgia,serif}
.place.p1{padding-block:24px;background:linear-gradient(150deg,var(--nh-scene-ridge),var(--nh-scene-bg));color:var(--nh-side-text)}
.place.p1 strong{display:flex;align-items:center;justify-content:center;gap:4px}
.nh-cup{width:min(40%,38px);height:auto;color:var(--nh-scene-accent);overflow:visible}
.nh-cup .nh-spark{opacity:0;transform-box:fill-box;transform-origin:center;fill:var(--nh-side-text);animation:var(--nh-card-animation,nh-spark calc(3s * var(--nh-fx-pace)) ease-in-out infinite var(--nh-fx-state,running))}
@keyframes nh-spark{0%,55%,100%{opacity:0;transform:rotate(-25deg) scale(.24)}76%{opacity:var(--nh-fx-peak);transform:rotate(25deg) scale(1.18)}}
.place small,.place b{display:block;color:inherit;font-size:14px}
.place .nh-person-icon{display:inline-flex;width:42px;height:42px;margin:6px auto}
.rank{border-bottom:1px solid var(--nh-card-line);padding:10px;border-radius:8px}
.rank.me{outline:2px solid var(--nh-card-accent-ink);outline-offset:-2px}
.rank summary,.rank>div,.checks button{display:flex;align-items:center;justify-content:space-between;gap:9px}
.rank summary{cursor:pointer}.rank summary span{flex:1}.rank>div{padding:5px 12px;font-size:14px}
.day-register svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}
.day-register .score-head,.score-auto,.score-total,.score-choice,.more-scores{display:flex;align-items:center;gap:8px}
.score-head{margin-bottom:20px;padding-bottom:14px;border-bottom:1px solid var(--nh-card-line)}
.score-head h3{margin:0}.score-head .nh-person-icon{width:38px;height:38px;flex-shrink:0}
.score-total{margin-inline-start:auto;border-radius:22px;border:1px solid var(--nh-card-line);color:var(--nh-card-accent-ink);padding:6px 10px;white-space:nowrap}
.score-day{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:15px 0}
.score-day button,.more-scores{background:none;color:inherit;cursor:pointer;font:inherit;border:0;min-height:44px;padding:2px;min-width:0}
.score-day button{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:12px;overflow-wrap:anywhere}
.score-disc{width:min(48px,100%);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,var(--nh-card) 58%,transparent 60%),conic-gradient(var(--nh-card-accent-ink) var(--filled),var(--nh-card-line) 0)}
.score-day button[aria-pressed=true],.more-scores,.auto-list strong,.score-auto b{color:var(--nh-card-accent-ink);font-weight:650}
.score-day button[aria-pressed=true] .score-disc{outline:2px solid currentColor;outline-offset:2px}
.score-focus{background:var(--nh-card-soft);border-radius:16px;border:1px solid var(--nh-card-line);padding:14px;margin-bottom:12px}
.prayer-score,.day-register .checks{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:10px 0 0}
.score-choice,.day-register .checks button.btn{position:relative;cursor:pointer;justify-content:center;min-height:46px;gap:6px;border-radius:12px}
.score-choice{border:1px solid var(--nh-card-line);background:var(--nh-card);font-weight:600}
.score-choice.primary{background:var(--nh-action);color:var(--nh-on-action)}
.score-choice.marked,.day-register .checks button.btn[aria-pressed=true]{color:var(--nh-card-text);border-color:var(--nh-card-accent-ink);background:color-mix(in srgb,var(--nh-card-accent-ink) 18%,var(--nh-card))}
.score-choice input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;margin:0}
.score-choice:focus-within{outline:2px solid var(--nh-card-accent-ink);outline-offset:2px}
.more-scores{font-size:13px}.auto-list{margin-top:16px;padding-top:14px;border-top:1px solid var(--nh-card-line)}
.score-auto{padding:9px 0;border-bottom:1px solid var(--nh-card-line)}.score-auto b{margin-inline-start:auto;white-space:nowrap}
.day-register [hidden]{display:none!important}
.score-history{font-variant-numeric:tabular-nums}
.score-history .score-head,.history-total,.score-history summary,.score-history li,.history-balance,.history-legacy{display:flex;align-items:center;gap:10px}
.score-history .score-head{flex-wrap:wrap;margin-bottom:14px}
.score-history .score-head>div{flex:1 1 112px}
.score-history .score-head select{width:auto;max-width:100%;margin-inline-start:auto;min-height:44px;padding-inline:10px;color:var(--nh-card-text);border:1px solid var(--nh-card-line);border-radius:12px;background:var(--nh-card-soft)}
.history-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;padding:4px;background:var(--nh-card-soft);border-radius:14px;margin-bottom:14px}
.history-tabs button,.history-join{min-height:44px;border:0;border-radius:11px;background:none;color:inherit;font:inherit;font-size:14px;cursor:pointer}
.history-tabs [aria-pressed=true]{color:var(--nh-on-action);background:var(--nh-action);font-weight:650}
.history-person,.history-name{display:flex;align-items:center;gap:10px}
.history-person{align-items:flex-start;padding:11px 0}
.history-person+.history-person{border-block-start:1px dashed var(--nh-card-line)}
.history-person .nh-person-icon{flex:none;width:36px;height:36px}
.history-person>div{flex:1;min-width:0}
.history-person small{font-size:14px;margin-top:3px}
.history-name b{font-size:14px}
.history-join{padding:7px 12px;color:var(--nh-card-accent-ink);background:var(--nh-card-soft);text-align:start;font-weight:650;margin-top:8px}
.history-join:hover{box-shadow:inset 0 0 0 1px currentColor}
.score-history small{display:block;color:var(--nh-card-muted);font-size:12px;line-height:1.45}
.score-history svg[viewBox="0 0 24 24"]{width:18px;height:18px;flex-shrink:0;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.score-history b{margin-inline-start:auto;white-space:nowrap}
.history-total{flex-wrap:wrap;padding:16px;border:1px solid var(--nh-card-line);border-radius:16px;background:linear-gradient(115deg,var(--nh-card-soft),color-mix(in srgb,var(--nh-accent) 13%,var(--nh-card)));color:var(--nh-card-accent-ink);gap:4px 10px;margin-bottom:10px}
.history-total strong{font-size:28px;line-height:1.25;letter-spacing:-.03em}
.history-total svg[viewBox]{width:24px;height:24px}
.history-total small{flex-basis:100%}
.score-history details{border-bottom:1px solid var(--nh-card-line);padding:0;margin:0}
.score-history summary{cursor:pointer;min-height:52px;font-weight:650;list-style:none;padding:8px 0}
.score-history summary::-webkit-details-marker{display:none}
.score-history summary svg{transition:transform .18s ease}
.score-history:dir(rtl) summary svg{transform:rotate(180deg)}
.score-history details[open] summary svg{transform:rotate(90deg)}
.score-history summary b,.score-history .history-bonus svg,.history-legacy b{color:var(--nh-card-accent-ink)}
.score-history ul{list-style:none;padding:0;margin:0 0 8px}
.score-history li,.history-legacy{font-size:14px;padding-block:9px}
.score-history li svg[viewBox]{width:28px;height:28px;padding:5px;border-radius:50%;background:var(--nh-card-soft);color:var(--nh-card-primary-ink)}
.score-history li.history-bonus svg{color:var(--nh-card-accent-ink);background:color-mix(in srgb,var(--nh-accent) 14%,var(--nh-card))}
.history-balance{padding:10px 0 16px;border-block-start:1px dashed var(--nh-card-line);color:var(--nh-card-muted);font-size:13px}
.score-history .btn{width:100%;margin-top:14px;min-height:44px}
@media(prefers-reduced-motion:reduce){.score-history summary svg{transition:none}}
.checks{margin:16px 0;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr))}
.checks button{text-align:start}
.score-bubble{position:relative;margin:18px 0;padding:16px 18px;border-radius:18px;background:linear-gradient(120deg,var(--nh-scene-shade),var(--nh-scene-bg));color:var(--nh-side-text);box-shadow:0 6px 16px var(--nh-shadow);animation:tip-in .22s ease-out}
.score-bubble:before{content:'';position:absolute;inset-inline-start:25px;top:-7px;border:8px solid transparent;border-bottom-color:var(--nh-scene-shade);border-top:0}
.score-bubble strong{color:var(--nh-scene-accent)}.score-bubble p{margin:8px 0 12px;color:var(--nh-scene-muted);padding-inline-end:15px}
.score-bubble .btn{color:var(--nh-scene-on-accent);background:var(--nh-scene-accent);padding:7px 12px;border:1px solid var(--nh-scene-accent)}
.score-bubble .btn+.btn{color:white;background:transparent;border-color:#fff6}
.tip-close{position:absolute;top:3px;inset-inline-end:5px;width:40px;height:40px;font-size:23px;background:transparent;border:none;color:white;cursor:pointer}
@keyframes tip-in{from{opacity:0;transform:translateY(6px)}}
@media(prefers-reduced-motion:reduce){.score-bubble{animation:none}}
.bonus-list{list-style:none;padding:0;margin:10px 0}
.bonus-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--nh-card-line);font-size:14px}
.bonus-row b{white-space:nowrap}

${customElements.get('noorhub-family-quiz')?.rankingCSS||''}
[data-quiz-board]{--quiz-active:var(--nh-card-primary-ink);--quiz-ink:var(--nh-card);border-top:1px solid var(--nh-card-line);margin-top:16px}
[data-quiz-board] table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}
[data-quiz-board] th,[data-quiz-board] td{padding:9px 4px;vertical-align:middle;border-bottom:1px solid var(--nh-card-line);text-align:end}
[data-quiz-board] thead th{white-space:nowrap}
[data-quiz-board] th:first-child{text-align:start}
[data-quiz-board] td{font-weight:750;width:16%}
[data-quiz-board] thead th,[data-quiz-board] small{font-size:12px;color:var(--nh-card-muted)}
[data-quiz-board] .rank-player{display:grid;grid-template-columns:16px 31px minmax(0,1fr);align-items:center;gap:6px;overflow-wrap:anywhere}
[data-quiz-board] .nh-person-icon{width:31px;height:31px}
[data-quiz-board] .leader{background:color-mix(in srgb,var(--nh-card-primary-ink) 9%,transparent)}
[data-quiz-board] small{display:block;font-weight:400}
${ProfileUI.styles}
${RecitationPlayer.style}
[data-radio-mini]:not([hidden]){display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border:1px solid var(--line);border-radius:12px;background:var(--soft);margin-bottom:14px}
.radio-classic{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.radio-classic article{display:flex;flex-direction:column;min-width:0;gap:12px;border:1px solid var(--nh-card-line);border-radius:16px;padding:16px;overflow-wrap:anywhere}
.radio-classic .on-air{background:var(--nh-card-note);border-color:var(--nh-card-accent-ink)}
.classic-band{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap}
.classic-band span{background:var(--nh-card-soft);color:var(--nh-card-primary-ink);padding:3px 9px;border-radius:20px;font-size:.8em}
.classic-now{display:grid;gap:4px;padding:12px;background:var(--nh-card-soft);border-radius:10px}
.classic-now [data-radio-title]{font-size:1.16em;font-weight:700}
.classic-now [data-radio-voice],.radio-classic li{font-size:.92em}
.radio-classic small{text-transform:uppercase;letter-spacing:.045em;font-size:.76em;font-weight:650;color:var(--nh-card-primary-ink)}
.radio-classic ol{margin:0;padding:0;list-style:none;display:grid;gap:7px}
.radio-classic li{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:8px;align-items:baseline}
.radio-classic li bdi:last-child{grid-column:2;color:var(--nh-card-muted)}
.radio-classic time{font-variant-numeric:tabular-nums;color:var(--nh-card-muted)}
[data-radio-layout=classic] .radio-tools{border-top:0;margin:0 0 12px}
@container(max-width:680px){.radio-classic{grid-template-columns:1fr}}
[data-radio-root],.layout-sample[data-layout="radio_layout"]{container-type:inline-size;color:var(--nh-card-text);--radio-ink:var(--nh-card-accent-ink);--radio-pad:clamp(12px,1.65cqw,20px)}
.radio-dial{display:grid;gap:12px;grid-template-columns:repeat(3,minmax(0,1fr))}
.radio-dial article{--radio-surface:var(--nh-card-soft);display:flex;flex-direction:column;overflow:hidden;overflow-wrap:anywhere;min-width:0;background:var(--radio-surface);border:1px solid var(--nh-card-line);border-radius:16px;padding-bottom:var(--radio-pad)}
.radio-dial article.on-air{--radio-surface:color-mix(in srgb,var(--nh-accent) 9%,var(--nh-card));border-color:var(--radio-ink)}
.radio-window{position:relative;height:clamp(110px,17cqw,220px);isolation:isolate;display:flex;justify-content:space-between;align-items:flex-start;gap:4px;padding:12px;color:white}
.radio-land{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.radio-window [data-radio-status],.radio-window span{font-size:10px;font-weight:700;letter-spacing:.07em;padding:4px 8px;line-height:1.35;color:white;background:var(--nh-scene-shade);border-radius:22px;text-transform:uppercase}
.radio-window span{font-size:11px;direction:ltr}
.has-guide [data-radio-status]::before{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;background:#a7f3c6;box-shadow:0 0 0 3px #a7f3c625;margin-inline:1px 7px;vertical-align:1px}
.radio-now{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:5px;padding:15px var(--radio-pad) 8px;flex:1}
.radio-band,.radio-dial [data-radio-next]{color:var(--radio-ink);font-size:10.5px;line-height:1.45;font-weight:700;text-transform:uppercase;letter-spacing:.055em}
.radio-band{max-width:100%}
.radio-now [data-radio-title]{font:normal clamp(23px,3.8cqw,32px)/1.15 Georgia,serif}
.radio-now [data-radio-voice]{font-size:13px;line-height:1.4}
.radio-signal{position:relative;margin:4px var(--radio-pad) 12px}
/* Motion variables also reach cards with their own shadow root. */
/* The same pace, intensity and viewport state apply inside the illustrated cards. */
:host{--nh-fx-pace:1.8;--nh-fx-peak:.58}
:host([data-nh-motion=lively]){--nh-fx-pace:1;--nh-fx-peak:.94}
:host([data-nh-motion=calm]),:host([data-nh-motion=lively]){--nh-device-motion:running}
.layout-sample,.banner-sample{--nh-card-animation:none;--nh-extra-animation:none}
[data-fx-paused]{--nh-fx-state:paused}
:host([data-nh-motion=off]){--nh-card-animation:none;--nh-card-transition:none}
:host(:not([data-nh-motion=lively])){--nh-extra-animation:none;--nh-glow-display:none;--nh-water-duration:7.8s}
:host([data-nh-motion=off]) :is(.module-card,.layout-sample,.nh-clock,.jq,.score-bubble,.score-history),
:host([data-nh-motion=off]) :is(.module-card,.layout-sample,.nh-clock,.jq,.score-history,.nh-cal,.radio-dial) *,
:host([data-nh-motion=off]) :is(.module-card,.layout-sample,.jq) *::before,
:host([data-nh-motion=off]) :is(.module-card,.layout-sample,.jq) *::after{animation:none!important;transition:none!important}
.motion-options{display:flex;align-items:center;justify-content:space-between;gap:12px 24px;flex-wrap:wrap;margin-bottom:16px}
.motion-options h3{margin:0 0 4px}
.motion-options p{margin:0;line-height:1.45}
.motion-options .theme-mode{flex:1 1 305px;max-width:440px}
.motion-options .theme-mode .btn{min-width:min(100%,74px);min-height:44px;overflow-wrap:anywhere;padding-inline:8px}
.motion-options .btn[aria-pressed=true]{font-weight:700;box-shadow:inset 0 0 0 2px var(--nh-primary),inset 0 0 0 3px var(--nh-on-primary)}
.motion-options [data-motion-note]{width:100%;padding:12px;border-radius:12px;background:var(--nh-card-soft)}
.motion-options [data-motion-note] label{display:flex;flex-wrap:nowrap;gap:10px;cursor:pointer;min-height:44px}
.motion-options [data-allow-motion]{flex:none;width:20px;height:20px;accent-color:var(--nh-card-primary-ink)}
.radio-dial [data-radio-next]{margin:0 var(--radio-pad) 8px;color:var(--nh-card-muted)}
.radio-dial ol{margin:0 var(--radio-pad);padding:0;list-style:none;display:grid;gap:9px}
.radio-dial li{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:10px;align-items:baseline;font-size:12px;line-height:1.45}
.radio-dial time{font-variant-numeric:tabular-nums;color:var(--radio-ink)}
.radio-dial li bdi:first-of-type{font-weight:650}
.radio-dial li bdi:last-of-type{grid-column:2;color:var(--nh-card-muted)}
[data-radio-message]:empty{display:none}
.radio-tools,.radio-caption{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 6%;font-size:13px}
.radio-tools{border-top:1px solid var(--nh-card-line);padding-block:10px;margin-top:16px}
.radio-tools label{display:flex;align-items:center;gap:10px;flex:1;min-width:min(100%,210px);font-weight:600}
.radio-tools span{display:flex;color:var(--nh-card-muted)}
.radio-tools label select{width:100%;min-width:0;flex:1;padding:8px;border-radius:10px;background:var(--nh-card-soft);color:inherit;border:1px solid var(--nh-card-line)}
.radio-tools input[type=range]{width:100%;height:44px;margin:0;padding:0;min-width:0;accent-color:var(--radio-ink);background:transparent;border:0}
.radio-tools input::-webkit-slider-runnable-track{height:5px;border-radius:4px;background:linear-gradient(to right,var(--radio-ink) var(--radio-level),var(--nh-card-line) var(--radio-level))}
.radio-tools input:dir(rtl)::-webkit-slider-runnable-track{background:linear-gradient(to left,var(--radio-ink) var(--radio-level),var(--nh-card-line) var(--radio-level))}
.radio-tools input::-webkit-slider-thumb{margin-top:-5px}
.radio-tools output{min-width:4ch;font-size:13px;font-variant-numeric:tabular-nums;text-align:right}
.radio-caption,.radio-caption small,.radio-caption a{color:var(--nh-card-muted);font-size:12px}
@container (max-width:620px){
 .radio-dial{grid-template-columns:1fr;gap:10px}
 .radio-dial article{display:grid;grid-template-columns:28% minmax(0,1fr);grid-template-rows:auto auto 1fr;padding:0}
 .radio-window{grid-row:1/4;height:auto;min-height:110px;padding:8px 4px;justify-content:center;text-align:center}
 .radio-window span,.radio-dial [data-radio-next]{display:none}
 .radio-window [data-radio-status]{font-size:9px;padding:4px 6px}
 .radio-now{padding-block:12px 3px;gap:3px}
 .radio-band{font-size:10px;max-width:100%}
 .radio-now [data-radio-title]{font-size:clamp(20px,5.8cqw,26px)}
 .radio-now [data-radio-voice]{font-size:12px}
 .radio-signal{margin-block:4px 8px}
 .radio-dial ol{grid-template-columns:repeat(2,minmax(0,1fr));align-content:start;margin-bottom:12px}
 .radio-dial li{display:flex;flex-direction:column;font-size:11px}
 .radio-tools{margin-top:12px;padding-block:6px;row-gap:0}
}

.cal-upcoming{margin-top:22px;container-type:inline-size}
.cal-occasions{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:14px 0}
.cal-occasion{min-width:0;display:grid;gap:6px;align-content:start;padding:16px;border:1px solid var(--nh-line);border-radius:14px;text-align:start;color:inherit;font:inherit;background:var(--nh-card);cursor:pointer;overflow-wrap:anywhere}
.cal-occasion:first-child,.cal-occasion[aria-pressed=true]{background:color-mix(in srgb,var(--nh-accent) 15%,var(--nh-card));border-color:var(--nh-accent)}
.cal-occasion:is(:hover,:focus-visible){outline:2px solid var(--nh-accent);outline-offset:1px}
.cal-remaining{display:flex;flex-wrap:wrap;align-items:baseline;gap:5px 9px;margin-bottom:3px}
.cal-remaining strong{font-size:1.35em;line-height:1.2}
.cal-remaining bdi{font-variant-numeric:tabular-nums;font-weight:650}
.cal-occasion time{color:var(--nh-muted);font-size:.92em}
.cal-occasion>bdi{font-size:.93em;font-weight:600}
@container (max-width:900px){.cal-occasions{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container (max-width:650px){.cal-occasions{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.cal-occasion{padding:10px;font-size:.94em}}
@container (max-width:275px){.cal-occasions{grid-template-columns:1fr}}

.card[data-module]{border-block-start:3px solid var(--nh-accent);background-image:linear-gradient(125deg,color-mix(in srgb,var(--nh-accent) 9%,transparent),transparent 45%)}
.giving-projects{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem;margin-block:.8rem}.giving-projects button{display:flex;align-items:center;gap:.55rem;justify-content:flex-start;padding:.6rem;border:1px solid var(--nh-card-line);border-radius:12px;background:var(--nh-card-soft);color:var(--nh-card-text)}.giving-projects button[aria-pressed=true]{border-color:var(--nh-card-primary-ink);box-shadow:inset 0 0 0 1px var(--nh-card-primary-ink)}.giving-projects button span:first-child{font-size:1.45rem}

.nh-calendar{display:grid;gap:12px;min-width:0}.nh-calendar h4,.nh-calendar h5{margin:0 0 6px}
.nh-calendar .quote{margin-block:8px}.nh-calendar .quote p,.nh-calendar [role=status] p{margin-block:6px}
.nh-calendar details{margin-block:4px}.nh-calendar form button{justify-self:start}
.nh-calendar a{overflow-wrap:anywhere}
/* Calendar scenes share the active card palette. */
.classic-month{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center}
.classic-month>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.8rem}
.classic-month .calendar-day{position:relative;display:grid;justify-items:center;min-width:0;min-height:44px;padding:4px 1px}
.classic-month .calendar-day small{font-size:.72rem}.classic-month .calendar-day[aria-current=date]{border-color:var(--nh-primary)}
.classic-month .calendar-day[aria-pressed=true]{color:var(--nh-on-primary);background:var(--nh-primary)}
.classic-month .calendar-day>span{position:absolute;inset-block-start:0;inset-inline-end:3px}
.nh-calendar{container-type:inline-size}
.nh-calendar>.row .btn[aria-pressed=true]{background:var(--nh-action);color:var(--nh-on-action)}
.nh-cal{--paper:var(--nh-card);--ink:var(--nh-card-text);--sub:var(--nh-card-muted);--gold:var(--nh-card-accent-ink);--wash:var(--nh-card-soft);--line:var(--nh-card-line);--sun:var(--nh-scene-accent);--green:var(--nh-card-primary-ink);--serif:Georgia,'Times New Roman',serif;--night-ink:var(--nh-scene-shade);color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:20px;overflow:hidden}
.nh-cal *,.nh-cal{box-sizing:border-box}
.nh-cal button{font:inherit;color:inherit;position:relative;cursor:pointer;margin:0;padding:0;display:inline-flex;align-items:center;justify-content:center;min-width:0;border:0;background:transparent;gap:6px;touch-action:manipulation;transition:background .16s,opacity .16s,box-shadow .16s}
.nh-cal button:not(:disabled):hover{box-shadow:inset 0 0 0 1.5px currentColor}
.nh-cal button:disabled{opacity:.35;cursor:default}
.nh-cal svg{display:block;flex:none}
.nh-cal .nh-banner{position:relative;overflow:hidden;isolation:isolate;color:var(--nh-side-text);background:var(--night-ink);display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:6px;padding:20px 4%;min-height:158px}
.nh-cal .nh-art{width:100%;height:100%;position:absolute;inset:0;z-index:-1;overflow:hidden}
.nh-cal .nh-art svg{width:100%;height:100%;position:absolute;inset:0}
.nh-cal h2,.nh-cal h3,.nh-cal p{margin:0;color:inherit}
.nh-cal h2{font:normal clamp(27px,4cqw,38px)/1.1 var(--serif);letter-spacing:-.03em}
.nh-cal h3{font-size:16px;font-weight:650;line-height:1.26}
.nh-cal .nh-k{font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;display:flex;align-items:center;gap:7px;color:var(--gold)}
.nh-banner .nh-k{color:var(--sun)}
.nh-cal .nh-byline{font-size:13px;font-weight:500}
.nh-cal .nh-controls{display:flex;align-items:center;gap:6px}
.nh-cal .nh-step,.nh-cal .nh-today,.nh-cal .nh-pill{border-radius:11px;border:1px solid var(--line);min-height:35px;font-size:12px;padding:6px 12px;font-weight:600}
.nh-cal .nh-step{width:35px;padding:3px}
.nh-cal .nh-bar{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap}
.nh-cal .nh-datehead{display:grid;gap:3px}
.nh-cal .nh-meta{font-size:12px;color:var(--sub)}
.nh-cal .nh-in{padding:16px clamp(12px,3cqw,30px)}
.nh-cal .nh-month{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-top:8px;align-items:center}
.nh-cal .nh-dow{text-align:center;color:var(--sub);padding:3px 0;font-size:12px;font-weight:600}
.nh-cal .nh-dow.nh-fri{color:var(--gold);font-weight:750}
.nh-cal .nh-day{height:48px;display:flex;align-items:center;justify-content:center;border-radius:13px;gap:6px}
.nh-cal .nh-day strong{font-size:16px;line-height:1.15;font-weight:600}
.nh-cal .nh-day small{font-size:11px;color:var(--sub);line-height:1.1}
.nh-cal .nh-day[aria-pressed=true],.nh-cal .nh-pill[aria-pressed=true]{background:var(--gold);color:var(--paper);box-shadow:0 3px 10px color-mix(in srgb,var(--gold) 19%,transparent)}
.nh-cal .nh-day[aria-pressed=true] small{color:inherit}
.nh-cal .nh-day i{display:block;width:5px;height:5px;background:var(--green);border-radius:50%;position:absolute;bottom:5px}
.nh-cal .nh-day.nh-fri i{background:var(--gold);transform:rotate(45deg);border-radius:1px}
.nh-cal .nh-day[aria-pressed=true] i{background:currentColor}
.nh-cal .nh-day.nh-fri:not([aria-pressed=true]){background:var(--wash);color:var(--gold)}
.nh-cal .nh-day[aria-current=date]:not([aria-pressed=true]){box-shadow:inset 0 0 0 1px var(--gold)}
.nh-cal .nh-event{display:flex;flex-wrap:wrap;align-items:center;gap:12px;border-top:1px solid var(--line);padding:13px 3%;background:var(--wash)}
.nh-cal .nh-event-detail{flex:1;min-width:0;display:grid;justify-content:start;justify-items:start;gap:3px;text-align:start;border-radius:8px;overflow-wrap:anywhere}
.nh-cal .nh-event-detail strong{font-size:16px;font-weight:650;line-height:1.26}
.nh-cal .nh-bell{border-radius:50%;border:1px solid var(--line);width:38px;height:38px;color:var(--gold);background:var(--paper);flex:none}
.nh-cal .nh-bell[aria-pressed=true]{background:var(--gold);color:var(--paper)}
.nh-cal .nh-bell[aria-disabled=true]{opacity:.55}
.nh-calendar .nh-bell[aria-expanded=true]{outline:2px solid currentColor;outline-offset:2px}
.nh-fast-options:not([hidden]){display:grid;flex:1 0 100%;min-width:0;gap:7px;line-height:1.45;text-align:start;padding:14px;border:1px solid var(--nh-card-line);border-radius:14px;background:var(--nh-card-soft);color:var(--nh-card-text);overflow-wrap:anywhere}
.nh-fast-dates{display:flex;flex-wrap:wrap;gap:4px 8px;font-size:.86rem}.nh-fast-dates bdi{background:var(--nh-card);border:1px solid var(--nh-card-line);border-radius:8px;padding:3px 6px}
.nh-calendar .nh-fast-options small{color:var(--nh-card-muted)}
.nh-fast-options>div{display:flex;gap:8px;flex-wrap:wrap}
.nh-calendar .nh-fast-options button{flex:1 1 144px;min-height:44px;min-width:0;padding:9px;border-radius:12px;background:var(--nh-card);color:var(--nh-card-text);border:1px solid var(--nh-card-line);font-weight:600;white-space:normal}
.nh-calendar .nh-fast-options [data-cal-action=white-plan]{background:var(--nh-action);color:var(--nh-on-action);border-color:var(--nh-action)}
@media(pointer:coarse){.nh-cal .nh-bell:before{content:"";position:absolute;inset:-4px}}
.nh-cal .nh-symbol{display:inline-grid;place-items:center;flex:none;color:var(--gold);width:38px;height:38px;border:1px solid var(--gold);border-radius:50% 50% 12px 12px}
.nh-cal .nh-spark{animation:nh-shimmer 2.6s ease-in-out infinite alternate}
.nh-cal .nh-spark:nth-child(3n){animation-duration:3.3s}
.nh-cal .nh-wheel-stars{transform-origin:250px 250px;animation:nh-starlight 135s linear infinite}
:host([data-nh-motion=calm]) .nh-cal .nh-spark{animation-duration:4.8s}
:host([data-nh-motion=calm]) .nh-city .nh-spark:not(:nth-child(8n+1)),
:host([data-nh-motion=calm]) .nh-orbit .nh-spark{animation:none;opacity:.62}
:host([data-nh-motion=calm]) .nh-cal .nh-wheel-stars{animation-duration:280s}
.layout-sample .nh-cal :is(.nh-spark,.nh-wheel-stars){animation:none}
@keyframes nh-shimmer{from{opacity:.19}to{opacity:1}}
@keyframes nh-starlight{to{transform:rotate(360deg)}}
.nh-cal .nh-glow{position:absolute;width:69px;aspect-ratio:1;border-radius:50%;top:14%;right:19%;box-shadow:0 0 25px color-mix(in srgb,var(--nh-scene-glow) 28%,transparent),0 0 90px color-mix(in srgb,var(--sun) 36%,transparent);overflow:hidden;background:radial-gradient(circle at 60% 41%,var(--nh-side-text),var(--nh-scene-glow) 58%,var(--sun))}
.nh-glow:after{content:'';position:absolute;inset:-1px auto -1px -1px;background:var(--night-ink);opacity:.94;width:var(--shadow);border-radius:0 100% 100% 0}
.nh-glow.nh-waning{transform:scaleX(-1)}
.nh-cal .nh-banner.nh-night{background:linear-gradient(112deg,var(--night-ink) 5%,var(--nh-scene-bg) 60%,var(--nh-scene-light))}
.nh-city .nh-night .nh-art{background:radial-gradient(ellipse at 74% 112%,var(--sun) 0%,transparent 68%)}
.nh-city .nh-in{padding-bottom:12px}
.nh-orbit .nh-in{display:grid;grid-template-columns:1.4fr 1fr;gap:12px;align-items:center;padding:24px}
.nh-orbit .nh-wheel{position:relative;display:grid;place-items:center;aspect-ratio:1;width:min(100%,520px);justify-self:center;isolation:isolate}
.nh-orbit .nh-wheel .nh-core{display:flex;flex-direction:column;align-items:center;gap:7px;padding-top:5px}
.nh-cal .nh-core .nh-glow{position:relative;inset:auto;width:clamp(34px,6cqw,64px);margin-bottom:5px}
.nh-orbit .nh-wheel .nh-day{position:absolute;transform:translate(-50%,-50%);height:8.7%;width:8.7%;border-radius:50%;display:grid}
.nh-orbit .nh-wheel .nh-day strong{font-size:clamp(11px,1.9cqw,16px)}
.nh-orbit .nh-notes{display:flex;flex-direction:column;gap:18px;padding:16px}
.nh-cal .nh-agenda{display:flex;flex-direction:column}
.nh-cal .nh-row{display:flex;justify-content:flex-start;padding:12px 6px;gap:13px;text-align:left;width:100%;border-radius:9px}
.nh-cal .nh-row+.nh-row{border-top:1px solid var(--line)}
.nh-cal .nh-row .nh-number{display:grid;place-items:center;font-size:17px;font-weight:600;color:var(--gold);background:var(--wash);width:42px;height:42px;border-radius:12px}
.nh-cal .nh-row>span:nth-child(2){flex:1;display:grid;gap:3px}
.nh-cal .nh-row b{font-size:14px}
.nh-cal .nh-day[aria-pressed=true]{background:var(--nh-action);color:var(--nh-on-action)}
.nh-cal .nh-day.nh-planned i{height:6px;width:10px;border-radius:4px;transform:none}
.nh-cal .nh-controls .btn{background:transparent;color:inherit;min-height:35px;border:1px solid var(--line);border-radius:11px;padding:5px 12px;font-size:12px}
.nh-cal .nh-banner>*:not(.nh-art){text-shadow:0 1px 5px var(--night-ink);max-width:62%}
.nh-cal .nh-banner .nh-k{color:var(--sun)}
.nh-cal .nh-core{max-width:53%;text-align:center}
.nh-cal .nh-core h2{font-size:clamp(16px,3.3cqw,30px)}
.nh-cal.nh-orbit{background:radial-gradient(ellipse at 26% 50%,var(--nh-scene-bg),var(--night-ink) 86%);--ink:var(--nh-side-text);--line:var(--nh-scene-light);--gold:var(--sun);--sub:var(--nh-scene-muted);--paper:var(--night-ink);--wash:var(--nh-scene-wash);--green:var(--nh-scene-glow)}
.nh-cal.nh-orbit .nh-day[aria-pressed=true],.nh-cal.nh-orbit .nh-bell[aria-pressed=true]{background:var(--gold);color:var(--nh-scene-on-accent)}
.nh-cal .nh-wheel .nh-day i{left:50%;translate:-50% 0;bottom:9%;width:4px;height:4px}
.nh-cal .nh-wheel .nh-day.nh-planned i{width:24%}
.nh-cal .nh-day:focus-visible,.nh-cal button:focus-visible{outline:2px solid currentColor;outline-offset:1px}
.nh-cal .nh-event{border-radius:0}
.nh-cal .nh-controls:dir(rtl) svg,.nh-cal .nh-row:dir(rtl)>svg{transform:scaleX(-1)}
.nh-cal .nh-banner .nh-art svg:first-child{mask-image:linear-gradient(90deg,transparent 30%,#000 55%)}
.nh-cal .nh-banner .nh-art:dir(rtl){transform:scaleX(-1)}
@container(max-width:740px){
 .nh-orbit .nh-in{grid-template-columns:minmax(0,1fr);padding:10px;gap:4px}
 .nh-orbit .nh-notes{padding:9px;gap:10px}
 .nh-cal .nh-core h2{font-size:clamp(16px,5.4cqw,27px)}
 .nh-orbit .nh-wheel .nh-day strong{font-size:clamp(11px,3.5cqw,16px)}
}
@container(max-width:510px){
 .nh-cal .nh-day{flex-direction:column;gap:1px;height:50px;border-radius:9px}
 .nh-cal .nh-day i{bottom:3px}
 .nh-cal .nh-month{gap:2px}
 .nh-cal .nh-dow{font-size:10px;overflow:hidden;white-space:nowrap}
 .nh-cal .nh-in{padding:10px 6px}
 .nh-cal .nh-banner .nh-glow{width:47px;right:11%;top:10%}
 .nh-cal .nh-banner h2{font-size:23px}
 .nh-cal .nh-banner .nh-art svg:last-child{width:160%;left:-56%;mask-image:linear-gradient(90deg,transparent 35%,#000 73%)}
 .nh-cal .nh-banner .nh-k{letter-spacing:.07em;font-size:10px}
 .nh-cal .nh-banner .nh-byline{font-size:12px}
 .nh-cal .nh-wheel .nh-day i{height:3px;width:3px;bottom:6%}
 .nh-cal .nh-event{gap:8px}
 .nh-cal .nh-wheel .nh-core{gap:3px}
}
@media(prefers-reduced-motion:reduce){.nh-cal button{transition:none}}


.adhan-library{margin-top:12px;min-width:0}.adhan-library details{margin:8px 0}.adhan-library summary{cursor:pointer;font-weight:600;margin-bottom:8px}.adhan-library input{box-sizing:border-box;width:100%;margin-bottom:8px}.adhan-choices{display:grid;gap:6px;max-height:320px;overflow:auto}.adhan-choice{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:8px;border:1px solid var(--nh-card-line);border-radius:8px}.adhan-choice small{display:block}.adhan-library [hidden],.adhan-player[hidden]{display:none!important}.adhan-library button{white-space:normal}.adhan-library h4{margin:10px 0 6px}.adhan-player{margin-block:10px}.adhan-player audio{max-width:100%;width:320px}
.note input[id^="fav-"]{width:100%;margin-bottom:8px;box-sizing:border-box}.note h4{margin:0 0 8px}

.sadaqah-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}.sadaqah-links a.btn{display:inline-flex;text-decoration:none;justify-content:center;white-space:normal;max-width:100%}.sadaqah-links svg{display:block;width:min(180px,100%);height:auto;margin:10px auto;background:#fff}.sadaqah-links details summary{cursor:pointer;margin-top:8px}
[data-dua-id][hidden],[data-dua-empty][hidden]{display:none!important}
.plan-shop{container-type:inline-size;overflow-wrap:anywhere}
.plan-shop .plan-head,.plan-switch,.plan-terms,.plan-title,.plan-kicker,.plan-footer{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.plan-head,.plan-title,.plan-switch{justify-content:space-between}
.plan-shop .plan-head{padding:16px 20px}
.plan-shop .plan-head h2{margin:4px 0;font-size:clamp(20px,4cqi,26px)}
.plan-head p,.plan-shop .note,.plan-shop details p{margin:6px 0}
.plan-switch{margin:18px 0 14px;gap:8px}
.plan-terms{gap:4px;padding:4px;background:var(--nh-soft);border:1px solid var(--nh-line);border-radius:24px;max-width:100%}
.plan-terms button{background:transparent;color:inherit;font:inherit;font-size:14px;font-weight:650;border:0;border-radius:20px;min-height:40px;padding:8px 16px;cursor:pointer;flex:1}
.plan-terms [aria-pressed=true]{color:var(--nh-on-primary);background:var(--nh-primary);box-shadow:0 2px 6px #0001}
.plan-saving,.plan-badge{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;line-height:1.35;padding:6px 10px;border-radius:18px}
.plan-saving{color:var(--nh-scene-on-accent);background:var(--nh-scene-accent);border:1px solid var(--nh-accent)}
.plan-badge{color:var(--nh-text);background:var(--nh-soft);border:1px solid var(--nh-line)}
.plan-price{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;margin:15px 0 7px;font-size:clamp(24px,4.2cqi,32px);font-weight:770;line-height:1.2;font-variant-numeric:tabular-nums}
.plan-price small,.plan-shop .plan-caption,.plan-shop .plan-footnote{font-size:13px;font-weight:500;line-height:1.5;color:var(--nh-muted)}
.plan-caption{margin:0 0 12px}
.plan-shop .grid.plan-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;gap:14px}
.plan-shop .plan-grid .plan-option{display:flex;flex-direction:column;min-width:0;padding:clamp(14px,2.1cqi,24px);border:1px solid var(--nh-line);border-radius:22px;position:relative;background:linear-gradient(155deg,color-mix(in srgb,var(--plan-accent) 9%,transparent),transparent 42%),var(--nh-card);scroll-margin-block:22px}
.plan-option{--plan-accent:var(--nh-primary)}
.plan-option[data-plan=plus]{--plan-accent:var(--nh-accent)}
.plan-option[data-plan=family]{--plan-accent:var(--nh-card-primary-ink)}
.plan-shop .plan-option.is-target{border-color:var(--nh-primary);box-shadow:0 0 0 2px var(--nh-primary),0 10px 24px #0001}
.plan-shop .plan-option:focus-visible,.plan-shop button:focus-visible,.nh-billing :focus-visible,.module-upgrade:focus-visible{outline:3px solid var(--nh-primary);outline-offset:3px}
.plan-title{gap:8px}
.plan-kicker{flex-wrap:nowrap;gap:9px}
.plan-kicker svg{width:38px;height:44px;color:var(--nh-text);flex-shrink:0}
.plan-kicker h3{margin:0;font-size:21px}
.plan-list{list-style:none;padding:0 0 14px;margin:0;font-size:14px}
.plan-list li{display:flex;gap:9px;align-items:baseline;margin-block:7px;line-height:1.45}
.plan-list li:before{content:'✓';color:var(--nh-text);font-weight:700}
.plan-list li.selected{font-weight:750;text-decoration:underline;text-decoration-color:var(--nh-card-accent-ink);text-underline-offset:4px}
.plan-shop .plan-option details{margin-bottom:14px;font-size:13px}
.plan-option summary{cursor:pointer;font-weight:650;padding-block:6px}
.plan-shop .plan-option .btn,.plan-shop .plan-option .plan-current{margin-block-start:auto;width:100%;min-height:46px;white-space:normal;line-height:1.4;padding:12px;justify-content:center;text-align:center;border-radius:14px}
.plan-current{color:var(--nh-text);background:var(--nh-soft);font-weight:650;font-size:14px}
.plan-shop .plan-footnote{margin:14px 0}
.plan-shop .plan-footer{margin:18px 0}
.plan-shop .plan-state{margin:12px 0}
.plan-shop .plan-state h3{margin:0}
.plan-shop .plan-features{display:flex;flex-wrap:wrap;gap:6px;margin-block:16px}
.plan-welcome .plan-kicker{justify-content:center}
.plan-welcome .plan-features{justify-content:center}
.plan-shop .plan-welcome{text-align:center;padding:clamp(16px,5cqi,42px);border-radius:24px;background:radial-gradient(ellipse at top,color-mix(in srgb,var(--nh-accent) 21%,transparent),transparent 67%),var(--nh-card)}
.plan-welcome img{width:64px;height:64px}
.plan-welcome h2{margin:10px 0}
.plan-welcome p{margin:10px auto;max-width:48ch;line-height:1.6}
.plan-welcome .plan-footer{justify-content:center}
.module-row.plan-locked{flex-wrap:wrap;gap:8px;padding-block:10px}
.plan-locked>.toggle{padding:0}
.plan-locked .module-links{display:flex;flex-wrap:wrap;gap:8px;align-items:center;flex-basis:100%}
.plan-locked .module-links .btn{min-height:38px;white-space:normal;line-height:1.35;padding:8px 13px}
.plan-locked .btn.module-upgrade{display:inline-flex;align-items:center;gap:7px;border-radius:20px;font-size:13px;font-weight:650;background:var(--nh-soft);color:var(--nh-text);border-color:var(--nh-line)}
.module-upgrade svg{flex:none}
.plan-locked .btn.module-upgrade:hover{border-color:var(--nh-primary)}
dialog.nh-billing{width:min(420px,calc(100vw - 28px));max-width:none;max-height:88dvh;border:1px solid var(--nh-line);border-radius:24px;padding:0;color:var(--nh-text);background:var(--nh-card);box-shadow:0 24px 84px #0004;overflow:auto;overflow-wrap:anywhere;font:inherit}
.nh-billing::backdrop{background:var(--nh-scrim,#071d1abd);backdrop-filter:blur(4px)}
.nh-billing header{display:flex;align-items:center;gap:10px;padding:18px 22px;background:linear-gradient(115deg,var(--nh-scene-shade),var(--nh-scene-bg));color:var(--nh-side-text);font-size:19px;font-weight:700}
.nh-billing img{width:40px;height:40px}
.nh-billing .billing-body{padding:20px;font-size:14px;line-height:1.5}
.nh-billing h2{font-size:20px;line-height:1.3;margin:0 0 10px}
.nh-billing .billing-consent{display:flex;align-items:flex-start;gap:12px;padding:12px;background:var(--nh-soft);border-radius:14px;margin-block:16px;cursor:pointer}
.nh-billing input[type=checkbox]{width:21px;height:21px;flex:none;margin:1px 0;accent-color:var(--nh-primary)}
.nh-billing .btn{display:block;width:100%;text-align:center;min-height:46px;padding:12px;line-height:1.4;white-space:normal;text-decoration:none}
.nh-billing .btn+.btn{margin-top:8px}
.nh-billing .btn[disabled]{opacity:.6;cursor:not-allowed}
@container(max-width:725px){
 .plan-shop .grid.plan-grid{grid-template-columns:minmax(0,1fr)}
 .plan-option.is-target{order:-1}
 .plan-shop .plan-option{padding:18px}
 .plan-switch{justify-content:center}
 .plan-terms{width:100%;border-radius:19px}
 .plan-terms button{padding-inline:6px}
}
.plan-locked .module-links{flex-direction:column;align-items:flex-start;gap:4px}
.plan-locked .module-links .btn[data-action=planner_preview],.plan-locked .module-links summary{cursor:pointer;background:transparent;color:inherit;box-shadow:none;border:0;text-decoration:underline;text-underline-offset:3px;font-size:13px;font-weight:500;min-height:32px;padding:7px 4px;line-height:1.35}
.plan-locked .module-links details{width:100%;min-width:0;overflow-wrap:anywhere}
.plan-locked .module-links details[open]{margin-block-end:6px}
.plan-locked .module-links .module-upgrade{min-height:42px}
.plan-locked .module-upgrade:hover{background:var(--nh-card)}

.nh-billing .billing-address{display:block;font-weight:650}
.nh-billing input[type=email]{display:block;width:100%;margin-top:5px;border:1px solid var(--nh-line);border-radius:11px;padding:12px;background:var(--nh-card);color:var(--nh-text);font:inherit;font-weight:400}
.plan-trial{padding:10px 12px;border-radius:12px;background:var(--nh-soft);color:inherit;font-size:14px;line-height:1.55;margin-bottom:12px}
.plan-trial strong{display:block}
.plan-reminder{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 16px}
.plan-reminder .btn{min-height:42px}
.plan-shop .plan-head+.note{margin-block:14px}
.nh-billing p{margin-block:10px}
.nh-billing .billing-consent{margin:12px 0}
.nh-billing .billing-start{border:0;padding:0;min-width:0;margin:12px 0}
.billing-start legend{font-weight:700;padding:0}
.billing-start label{display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:12px;min-height:44px;padding:10px;margin-top:8px;cursor:pointer}
.billing-start label:has(:checked){background:var(--nh-soft);border-color:var(--green)}
.billing-start input[type=radio]{flex:none;width:18px;height:18px;min-height:0;margin:0;accent-color:var(--green)}
.billing-start small{display:block;color:inherit;margin-top:3px;overflow-wrap:anywhere}


:host{display:block;color:var(--nh-text,#233c34);--green:var(--nh-primary-ink,#18483b);--green-dark:var(--nh-sidebar,#10372e);--gold:var(--nh-accent,#bf9c56);--soft:var(--nh-soft,#f4f3ec);--line:var(--nh-line,#e2e7df);--nh-arabic-font:'Noto Naskh Arabic','Arial',sans-serif;font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif;line-height:1.45;box-sizing:border-box}*{box-sizing:border-box}button,input,select{font:inherit}button{cursor:pointer}button:disabled{cursor:not-allowed;opacity:.5}button:focus-visible,input:focus-visible,select:focus-visible,a:focus-visible{outline:3px solid var(--nh-accent-ink,#b88d48);outline-offset:3px}a{color:var(--green)}
.shell{min-height:100%;background:var(--nh-bg,#f5f6f1);display:grid;grid-template-columns:224px minmax(0,1fr)}
.sidebar{min-width:0;background:var(--green-dark);color:var(--nh-side-text,#eaf1ea);padding:24px 16px;position:sticky;top:0;align-self:start;min-height:100vh;display:flex;flex-direction:column;gap:22px}
.sidebar-head{display:flex;align-items:center;gap:4px}
.sidebar-head .brand{flex:1;min-width:0}
.sidebar-head.with-ha .brand{gap:5px;padding-inline:0}
.sidebar-head.with-ha .wordmark{font-size:18px}
.sidebar-head.with-ha small{font-size:9px;letter-spacing:0}
.sidebar-head.with-ha .mark{width:34px;height:34px;padding:4px}
.ha-sidebar-button{display:grid;place-items:center;flex:none;width:44px;height:44px;padding:0;border:1px solid color-mix(in srgb,currentColor 20%,transparent);border-radius:12px;background:color-mix(in srgb,currentColor 6%,transparent);color:var(--nh-side-text,#fff)}
.ha-sidebar-button svg{width:21px;height:21px}
.ha-sidebar-button[aria-expanded="true"] rect+path{fill:currentColor;stroke:none}
.ha-sidebar-button:is(:hover,:focus-visible){background:var(--nh-side-active,#315c4d);color:var(--nh-side-accent,#e8c67f);outline-color:currentColor}
@media(width>850px){.menu-compact .sidebar-head{flex-direction:column;gap:6px}}
@media(max-width:850px){.sidebar-head{flex:none}.shell:not(.menu-compact) .sidebar-head .brand{flex:none}.sidebar-head.with-ha{justify-content:space-between}}
.brand{display:flex;align-items:center;gap:8px;min-height:48px;padding:4px;border:0;border-radius:14px;background:none;color:inherit;text-align:start}
.brand:hover,.brand:focus-visible{background:var(--nh-side-active,#315c4d)}
.brand:focus-visible,.nav button:focus-visible{outline-color:var(--nh-side-accent,#e8c67f);outline-offset:1px}
.mark{flex:none;width:42px;height:42px;padding:5px;background:#f7f3e9;border-radius:12px}
.wordmark{font-size:22px;font-weight:650;line-height:1.25;letter-spacing:-.7px}
.brand small{display:block;color:var(--nh-side-muted,#c2d5cb);font-size:10px;font-weight:500;letter-spacing:.25px;margin-top:3px}
.menu-arrow{flex:none;width:16px;height:16px;margin-inline-start:auto;border:1px solid var(--nh-side-accent,#e8c67f);border-radius:50%;background:var(--nh-side-active,#315c4d);color:var(--nh-side-accent,#e8c67f);padding:1px;transition:transform .2s}
.brand:is(:hover,:focus-visible) .menu-arrow{background:var(--nh-side-accent,#e8c67f);color:var(--green-dark)}
.nav{display:grid;gap:6px}
.nav button{display:flex;align-items:center;gap:12px;background:none;border:0;text-align:start;color:var(--nh-side-muted,#c2d5cb);border-radius:10px;padding:12px 14px;min-height:44px}
.nav button.active{background:var(--nh-side-active,#315c4d);color:var(--nh-side-text,#fff)}
.nav button:hover{background:var(--nh-side-active,#2a5144)}
.nav svg{width:20px;height:20px;flex:none}

.menu-compact .wordmark,.menu-compact .nav button span{display:none}
.menu-compact .sidebar-head .brand{position:relative;flex:none;width:44px;min-height:44px;justify-content:center;padding:0}
.menu-compact .brand .mark{width:34px;height:34px;border-radius:10px;padding:4px}
.menu-compact .menu-arrow{position:absolute;inset-inline-end:0;bottom:0;background:var(--nh-side-accent,#e8c67f);color:var(--green-dark);box-shadow:0 0 0 2px var(--green-dark)}
.menu-compact .nav{gap:3px}
.menu-compact .nav button{flex:none;justify-content:center;width:44px;min-height:44px;padding:0}
.menu-compact .nav button.active{color:var(--nh-side-accent,#e8c67f)}
@media(width>850px){
 .shell{transition:grid-template-columns .2s ease}
 .sidebar{overflow:clip}
 .shell:not(.menu-compact) .sidebar>*{min-width:192px}
 .menu-compact{grid-template-columns:52px minmax(0,1fr)}
 .menu-compact .sidebar{padding:16px 4px;gap:16px}
 :host([dir="ltr"]) .menu-compact .menu-arrow,:host([dir="rtl"]) .shell:not(.menu-compact) .menu-arrow{transform:rotate(180deg)}
}
.main{min-width:0;padding:28px clamp(16px,3vw,45px) 48px;max-width:1600px;width:100%;margin:auto}.top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:24px}.eyebrow{font-size:10px;letter-spacing:2px;text-transform:uppercase;font-weight:750;color:var(--nh-muted,#788b7f)}.top h1{font-size:clamp(23px,3vw,34px);line-height:1.16;letter-spacing:-1.1px;margin:0}.tag{padding:7px 10px;border:1px solid var(--nh-line,#d5e0d4);background:var(--nh-soft,#e8eee6);color:var(--nh-primary-ink,#436751);font-size:11px;font-weight:650;border-radius:20px;white-space:nowrap}.hero{background:linear-gradient(120deg,var(--nh-sidebar,#143c31),var(--nh-hero-end,#295b47));border-radius:20px;color:var(--nh-side-text,#fff);padding:clamp(20px,3vw,32px);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:18px;align-items:center;position:relative;overflow:hidden;margin-bottom:20px}.hero:after{content:'';position:absolute;right:-60px;top:-150px;width:350px;height:350px;border:1px solid var(--nh-hero-ring,#d0b77d30);border-radius:50%;box-shadow:0 0 0 25px var(--nh-hero-ring-faint,#d0b77d12),0 0 0 50px var(--nh-hero-ring-faint,#d0b77d12);pointer-events:none}.hero .eyebrow{color:var(--nh-hero-accent,#d8bf83)}.hero h2{font-size:clamp(27px,4vw,48px);font-weight:550;margin:8px 0 3px;letter-spacing:-1.8px;line-height:1.05}.hero p{margin:8px 0;color:var(--nh-hero-muted,#d1e4d7);font-size:14px}.hero .clock{font-size:clamp(25px,4vw,46px);font-variant-numeric:tabular-nums;letter-spacing:-1px;z-index:1;text-align:right}.hero .date{font-size:12px;color:var(--nh-hero-muted,#d1e4d7);text-align:right}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start}.card{background:var(--nh-card,#ffffff);border:1px solid var(--line);border-radius:16px;padding:20px;min-width:0;overflow:hidden;box-shadow:0 2px 6px var(--nh-shadow,#193c2910)}.card.full{grid-column:1/-1}.cardhead{display:flex;align-items:center;gap:10px;margin-bottom:15px}.cardhead .sym{width:35px;height:35px;border-radius:10px;background:var(--nh-soft,#edf2eb);color:var(--green);font-size:20px;display:grid;place-items:center;flex:none}.cardhead h3{margin:0;font-size:16px;letter-spacing:-.3px}.cardhead small{display:block;color:var(--nh-muted,#77887c);font-size:11px}.section-title{margin:24px 0 12px;font-size:16px;letter-spacing:-.2px}.muted{color:var(--nh-muted,#718379);font-size:13px}.note{border-left:3px solid var(--nh-accent,#b99b62);background:var(--nh-note,#fbf8ef);color:var(--nh-note-text,#685d43);padding:11px 13px;border-radius:6px;margin:12px 0;font-size:13px}.warn{border-left-color:var(--nh-warning,#bd8151)}.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.split{justify-content:space-between}.vstack{display:grid;gap:12px}.btn{border:1px solid var(--nh-line,#d9e3d8);background:var(--nh-card,#fff);color:var(--green);padding:10px 15px;border-radius:10px;min-height:44px;font-weight:600;font-size:13px}.btn:hover{background:var(--nh-soft,#edf3ed)}.btn.primary{background:var(--nh-primary);color:var(--nh-on-primary,#ffffff);border-color:var(--nh-primary)}.btn.primary:hover{background:var(--nh-primary-hover,#28604c)}.btn.small{padding:7px 11px;min-height:36px;font-size:12px}.btn.danger{color:var(--nh-danger,#974c37)}.btn.selected{background:var(--nh-soft,#dcece0);border-color:var(--nh-primary-ink,#76a486)}.field{display:grid;gap:6px;margin-bottom:12px;min-width:0}.field label{font-size:12px;font-weight:650;color:var(--nh-text,#3d5a48)}.field input,.field select{background:var(--nh-soft,#f8faf6);border:1px solid var(--nh-line,#dce5da);color:var(--nh-text,#203a2e);padding:10px 12px;border-radius:8px;min-height:44px;width:100%;min-width:0}.field small{color:var(--nh-muted,#75877a);font-size:11px}.toggle{display:flex;gap:12px;justify-content:space-between;align-items:center;border-bottom:1px solid var(--nh-line,#edf0e9);padding:12px 0;min-height:52px}.toggle:last-child{border-bottom:0}.toggle strong{font-size:14px;font-weight:650}.toggle small{display:block;color:var(--nh-muted,#728376);font-size:12px;line-height:1.4;margin-top:3px}.switch{width:44px;height:26px;flex:none;border:0;border-radius:20px;background:var(--nh-switch-off,#c9d2c8);position:relative;padding:0}.switch:after{content:'';position:absolute;top:3px;left:3px;height:20px;width:20px;border-radius:50%;background:#ffffff;box-shadow:0 1px 3px var(--nh-shadow,#0002);transition:transform .15s}.switch[aria-checked=true]{background:var(--nh-primary,#327359)}.switch[aria-checked=true]:after{transform:translateX(18px)}.status{font-size:11px;color:var(--nh-primary-ink,#66806d);display:inline-block}.status.bad{color:var(--nh-warning,#97633b)}.status.off{color:var(--nh-muted,#7d8c82)}.stats{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:10px;margin:0 0 20px}.stat{background:var(--nh-card,#ffffff);border:1px solid var(--line);border-radius:12px;padding:14px}.stat strong{display:block;font-size:24px;color:var(--green);letter-spacing:-.7px}.stat small{color:var(--nh-muted,#75887a);font-size:11px}.big{font-size:clamp(28px,5vw,43px);font-weight:550;color:var(--green);font-variant-numeric:tabular-nums;letter-spacing:-1px}.prayers{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}.prayers th,.prayers td{text-align:left;padding:9px 5px;border-bottom:1px solid var(--nh-line,#edf0e9)}.prayers th{font-size:11px;color:var(--nh-muted,#77887c);font-weight:600}.prayers tr:last-child td{border-bottom:0}.arabic{font-family:var(--nh-arabic-font);font-size:26px;line-height:1.8;direction:rtl;text-align:right;color:var(--green);margin:7px 0}.quote{padding:13px;background:var(--nh-soft,#f6f8f2);border-radius:12px}.checklist{display:grid;gap:8px;max-height:270px;overflow:auto;padding:3px}.checklist label{display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--nh-line,#e4eae0);border-radius:8px;min-height:44px;font-size:13px}.checklist input{width:18px;height:18px;accent-color:var(--green)}.checklist small{display:block;color:var(--nh-muted,#718379)}.toolbar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}.toolbar button.active{background:var(--nh-primary);color:var(--nh-on-primary,#fff)}.wizard{max-width:950px;margin:auto}.steps{display:flex;gap:6px;margin-bottom:18px}.steps span{flex:1;background:var(--nh-line,#e3e9e0);height:5px;border-radius:10px}.steps span.done{background:var(--nh-primary,#65977a)}.wizard h2{font-size:22px;margin:3px 0 10px}.wizard .card{padding:24px}.toast{position:sticky;bottom:12px;padding:12px 16px;background:var(--nh-sidebar,#1a4939);color:var(--nh-side-text,#fff);box-shadow:0 3px 12px var(--nh-shadow,#0003);border-radius:12px;margin-top:12px;z-index:3;font-size:13px;display:none}.toast.show{display:block}.toast.error{background:var(--nh-error-bg,#9e4b36)}.log{font-size:12px;max-height:250px;overflow:auto}.log p{border-bottom:1px solid var(--nh-line,#edf0e9);padding:7px 0;margin:0}.wall .hero{min-height:220px}.wall .hero .clock{font-size:clamp(48px,10vw,110px)}.wall .prayers{font-size:clamp(16px,2.4vw,29px)}.wall .prayers td{padding:14px}.wall .hero h2{font-size:clamp(40px,7vw,80px)}.legacy{min-height:60px}.legacy>*{display:block;max-width:100%}.progress{height:8px;background:var(--nh-line,#e8ede7);border-radius:10px;overflow:hidden;margin:12px 0}.progress span{display:block;height:100%;background:var(--nh-primary,#438165);border-radius:10px}.busy{opacity:.55;pointer-events:none}.empty{padding:35px;text-align:center;color:var(--nh-muted,#788b7f)}.pill{display:inline-flex;font-size:11px;border:1px solid var(--nh-line,#dce6da);padding:3px 7px;border-radius:20px;color:var(--nh-muted,#657b6a)}.dategrid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}.dategrid div{padding:8px 2px;border-radius:7px;background:var(--nh-soft,#f0f3ed);font-size:11px}.dategrid div.today{background:var(--nh-primary,#22513f);color:var(--nh-on-primary,#ffffff)}.dategrid div.fast{border:1px solid var(--nh-side-accent,#bfa165)}.settings-grid>[data-updates]{grid-column:1/-1}.settings-grid>.card{min-width:0;align-self:stretch}.settings-grid pre{overflow:auto;max-width:100%}.pagefoot{color:var(--nh-muted,#8a998e);font-size:12px;line-height:1.6;margin-top:24px;padding-top:14px;border-top:1px solid var(--nh-line);text-align:center;overflow-wrap:anywhere}
.pagefoot strong{font-weight:600}.pagefoot bdi{white-space:nowrap}
.pagefoot .info{display:flex;justify-content:center;flex-wrap:wrap;column-gap:9px}
.pagefoot .info span+span::before{content:'·';margin-inline-end:9px}
@media(max-width:640px){.pagefoot .info{flex-direction:column}.pagefoot .info span+span::before{content:none}}.visually-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media(max-width:850px){.shell{grid-template-columns:minmax(0,1fr)}.sidebar{min-width:0;position:relative;min-height:auto;padding:13px 15px;gap:12px}
 .brand{align-self:flex-start;gap:10px;padding:4px}
 .brand .mark{width:36px;height:36px}
 .wordmark{font-size:20px}
 .menu-arrow{transform:rotate(90deg)}
 .menu-compact .sidebar{flex-direction:row;align-items:center;padding:4px;gap:8px}
 .menu-compact .brand{align-self:center}
 .menu-compact .menu-arrow{transform:rotate(-90deg)}
 .menu-compact .nav button:focus-visible{outline-offset:-3px}
 .nav{display:flex;min-width:0;max-width:100%;overflow-x:auto;gap:4px}.nav button{white-space:nowrap;padding:9px 12px;font-size:12px;min-height:44px}.nav svg{width:18px;height:18px}.main{padding:19px 14px 35px}.top{margin-bottom:16px}}@media(max-width:590px){.grid{grid-template-columns:minmax(0,1fr)}.card{padding:16px}.hero{grid-template-columns:1fr}.hero .clock,.hero .date{text-align:left}.hero .clock{font-size:30px}.stats{gap:6px}.stat{padding:10px}.stat strong{font-size:20px}.stat small{font-size:10px}.top{align-items:flex-start}.tag{font-size:10px}.wizard .card{padding:17px}}@media(prefers-reduced-motion:reduce){*{transition:none!important}}
:host{background:var(--nh-bg);color-scheme:var(--nh-scheme,light)}
.card,.stat{--nh-text:var(--nh-card-text);--nh-muted:var(--nh-card-muted);--nh-primary-ink:var(--nh-card-primary-ink);--nh-accent-ink:var(--nh-card-accent-ink);--nh-line:var(--nh-card-line);--nh-soft:var(--nh-card-soft);--nh-note:var(--nh-card-note);--nh-note-text:var(--nh-card-note-text);--green:var(--nh-card-primary-ink);--line:var(--nh-card-line);color:var(--nh-card-text)}
.btn:not(.primary){background:var(--nh-soft);color:var(--nh-primary-ink)}.btn:not(.primary):hover{background:var(--nh-line)}.btn.selected{background:var(--nh-soft);border-color:var(--nh-primary-ink)}.btn.danger{color:var(--nh-danger)}.btn.primary{color:var(--nh-on-primary);border-color:var(--nh-primary)}.btn.primary:hover{background:var(--nh-primary-hover);color:var(--nh-on-primary-hover)}
.btn:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible{outline-color:var(--nh-accent-ink)}.switch{background:var(--nh-switch-off)}.switch[aria-checked=true]{background:var(--nh-primary)}.switch[aria-checked=true]:after{background:var(--nh-on-primary)}.toast.error{color:#fff}.toolbar button.active,.dategrid div.today{color:var(--nh-on-primary)}
.theme-presets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.theme-choice{min-width:0;padding:10px;border:1px solid var(--nh-line);border-radius:12px;background:var(--nh-soft);text-align:left;color:var(--nh-text);min-height:84px}.theme-choice[aria-pressed=true]{border:2px solid var(--nh-primary-ink);padding:9px}.theme-choice span.label{font-size:12px;font-weight:650;display:block;margin-top:8px}.theme-swatches{display:flex;height:22px;border-radius:6px;overflow:hidden;border:1px solid var(--nh-line)}.theme-swatches i{flex:1}.theme-editor .field{margin-bottom:0}.theme-colors{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.color-control{display:flex;align-items:center;gap:8px;border:1px solid var(--nh-line);border-radius:9px;padding:7px;min-width:0;background:var(--nh-soft)}.color-control input[type=color]{width:46px;height:40px;padding:3px;min-height:40px;flex:none;cursor:pointer;background:var(--nh-card);border:1px solid var(--nh-line)}.color-control code{font-size:12px;white-space:nowrap;color:var(--nh-text)}.theme-preview .hero{margin:0 0 12px;min-height:150px}.theme-preview .hero h2{font-size:clamp(23px,3vw,34px)}.theme-preview .card{box-shadow:none;padding:14px}.theme-preview .prayers th,.theme-preview .prayers td{padding:8px 4px}.theme-preview .muted{margin:8px 0}.theme-preview .big{font-size:30px}.theme-actions{margin-top:16px}.theme-preview .sample-progress{width:63%}.theme-preview .preview-highlight{color:var(--nh-card-accent-ink)}.theme-preview .theme-label{margin-bottom:12px}.theme-mode{display:flex;gap:6px;flex-wrap:wrap}.theme-mode .btn{flex:1;min-width:90px}.theme-mode .btn[aria-pressed=true]{background:var(--nh-primary);border-color:var(--nh-primary);color:var(--nh-on-primary)}.theme-draft-status{font-size:12px;color:var(--nh-muted);min-height:20px}.theme-layout{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}@media(max-width:950px){.theme-layout{grid-template-columns:minmax(0,1fr)}}@media(max-width:420px){.theme-presets{grid-template-columns:repeat(2,minmax(0,1fr))}.theme-colors{grid-template-columns:minmax(0,1fr)}}
/* Decorative overlays are optional, local vector art. No external assets. */
:host([data-nh-decoration="ramadan"]){--nh-ornament:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20640%20220%22%20fill%3D%22none%22%3E%3Cg%20stroke%3D%22%23e8cb81%22%20stroke-width%3D%221.5%22%3E%3Cpath%20d%3D%22M8%20220V115Q8%2070%2048%2046Q92%2020%20100%203Q108%2020%20152%2046Q192%2070%20192%20115V220M18%20220V115Q18%2076%2056%2052Q92%2030%20100%2016Q108%2030%20144%2052Q182%2076%20182%20115V220%22%2F%3E%3Cpath%20d%3D%22M480%200v38m-14%203h28l-5%2012h-18zm5%2012-8%209v35l17%2015%2017-15V62l-8-9M463%2068h34m-25%200v29m16-29v29m-8%2015v8M578%200v62m-11%200h22l-5%209h-12zm5%209-7%208v29l13%2011%2013-11V79l-7-8M565%2083h26m-19%200v25m12-25v25%22%2F%3E%3Cpath%20d%3D%22M264%2014l5%2012%2013%204-13%204-5%2012-4-12-13-4%2013-4zM434%20134l4%2010%2011%204-11%204-4%2010-4-10-11-4%2011-4zM315%20166l3%208%208%203-8%203-3%208-3-8-8-3%208-3z%22%2F%3E%3Ccircle%20cx%3D%22208%22%20cy%3D%2230%22%20r%3D%222%22%2F%3E%3Ccircle%20cx%3D%22405%22%20cy%3D%2234%22%20r%3D%222%22%2F%3E%3Ccircle%20cx%3D%22530%22%20cy%3D%22155%22%20r%3D%222%22%2F%3E%3C%2Fg%3E%3Cpath%20fill%3D%22%23e8cb81%22%20d%3D%22M370%2040a47%2047%200%201%200%2042%2070%2045%2045%200%200%201-42-70z%22%2F%3E%3C%2Fsvg%3E");--nh-pattern:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2284%22%20height%3D%2284%22%20viewBox%3D%220%200%2084%2084%22%3E%3Cg%20opacity%3D%22.12%22%20fill%3D%22none%22%20stroke%3D%22%23c6a45e%22%20stroke-width%3D%22.65%22%3E%3Cpath%20d%3D%22M42%2014l8%2020%2020%208-20%208-8%2020-8-20-20-8%2020-8zM28%2028h28v28H28zM0%200l14%2014m70%200L70%200m14%2084L70%2070M0%2084l14-14%22%2F%3E%3Ccircle%20cx%3D%2242%22%20cy%3D%2242%22%20r%3D%225%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E");}
:host([data-nh-decoration="makkah"]){--nh-ornament:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20640%20220%22%20fill%3D%22none%22%3E%3Cg%20stroke%3D%22%23d5b66d%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%2013H640M0%2019H640M0%20200H640M0%20206H640%22%2F%3E%3Cpath%20d%3D%22M0%2032l18%2013L36%2032l18%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%22%2F%3E%3Cpath%20d%3D%22M428%20194V99Q428%2068%20462%2048L495%2027l33%2021q34%2020%2034%2051v95M439%20194V100Q439%2076%20468%2057l27-18%2027%2018q29%2019%2029%2043v94%22%2F%3E%3Cpath%20d%3D%22M65%20194V93Q65%2067%2095%2049l30-20%2030%2020q30%2018%2030%2044v101M75%20194V94Q75%2075%20101%2058l24-16%2024%2016q26%2017%2026%2036v100%22%2F%3E%3Cpath%20d%3D%22M245%20180v-69l76-28%2076%2028v69l-76%2021z%22%20fill%3D%22%2313110e%22%2F%3E%3Cpath%20d%3D%22M245%20111l76%2025%2076-25M321%20136v65M245%20124l76%2025%2076-25M245%20132l76%2025%2076-25%22%2F%3E%3Cpath%20fill%3D%22%23d5b66d%22%20d%3D%22M340%20161l18-6v26l-18%206z%22%2F%3E%3Cpath%20d%3D%22M250%20104l70-25%2072%2026M0%20190H640%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E");--nh-pattern:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2284%22%20height%3D%2284%22%20viewBox%3D%220%200%2084%2084%22%3E%3Cg%20opacity%3D%22.12%22%20fill%3D%22none%22%20stroke%3D%22%23bfa15c%22%20stroke-width%3D%22.65%22%3E%3Cpath%20d%3D%22M42%2014l8%2020%2020%208-20%208-8%2020-8-20-20-8%2020-8zM28%2028h28v28H28zM0%200l14%2014m70%200L70%200m14%2084L70%2070M0%2084l14-14%22%2F%3E%3Ccircle%20cx%3D%2242%22%20cy%3D%2242%22%20r%3D%225%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E");}
:host([data-nh-decoration="madinah"]){--nh-ornament:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20640%20220%22%20fill%3D%22none%22%3E%3Cg%20stroke%3D%22%23c6a77a%22%20stroke-width%3D%221.6%22%3E%3Cpath%20d%3D%22M0%20198H640M0%20208H640M74%20198v-49q0-24%2025-42%2025%2018%2025%2042v49m9%200v-49q0-24%2025-42%2025%2018%2025%2042v49m295%200v-49q0-24%2025-42%2025%2018%2025%2042v49m9%200v-49q0-24%2025-42%2025%2018%2025%2042v49%22%2F%3E%3Cpath%20d%3D%22M208%20198V147h224v51M250%20147v-15c0-23%2023-38%2070-67%2047%2029%2070%2044%2070%2067v15%22%20fill%3D%22%232b8060%22%2F%3E%3Cpath%20d%3D%22M320%2065V46m-4-6a6%206%200%201%200%208%207%206%206%200%200%201-8-7zM274%20145V124q0-16%2046-53M366%20145V124q0-16-46-53M320%2075v70M305%20198v-28l15-14%2015%2014v28%22%2F%3E%3Cpath%20d%3D%22M207%20147V79l-5-7%209-6V42l-4-6%207-7%207%207-4%206v24l9%206-5%207v68m-16-53h18M419%20147V79l-5-7%209-6V42l-4-6%207-7%207%207-4%206v24l9%206-5%207v68m-16-53h18M214%2029V19M426%2029V19%22%2F%3E%3Cpath%20d%3D%22M26%20198V125l-8-8%2012-13V72l-5-6%208-11%208%2011-5%206v32l12%2013-8%208v73m-16-45h18M599%20198V125l-8-8%2012-13V72l-5-6%208-11%208%2011-5%206v32l12%2013-8%208v73m-16-45h18%22%2F%3E%3Cpath%20d%3D%22M0%20214H640%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E");--nh-pattern:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2284%22%20height%3D%2284%22%20viewBox%3D%220%200%2084%2084%22%3E%3Cg%20opacity%3D%22.12%22%20fill%3D%22none%22%20stroke%3D%22%23b59165%22%20stroke-width%3D%22.65%22%3E%3Cpath%20d%3D%22M42%2014l8%2020%2020%208-20%208-8%2020-8-20-20-8%2020-8zM28%2028h28v28H28zM0%200l14%2014m70%200L70%200m14%2084L70%2070M0%2084l14-14%22%2F%3E%3Ccircle%20cx%3D%2242%22%20cy%3D%2242%22%20r%3D%225%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E");}
 :host([data-nh-decoration=hijaz]){--nh-pattern:repeating-radial-gradient(ellipse at 60% 180%,transparent 0 22px,#b88a5214 23px 24px)}
 :host([data-nh-decoration=hijaz]) .shell{font-family:NHManrope,system-ui,sans-serif}
 :host([data-nh-decoration=hijaz]) :is(h1,h2,.hero .clock,.hero h3){font-family:NHFraunces,Georgia,serif;font-weight:400}
 :host([data-nh-decoration=hijaz]) .module-card{--banner:var(--nh-sidebar);--banner-ink:var(--nh-side-text);--caption:var(--nh-side-muted);--trim:1px solid var(--nh-accent);--glyph:var(--nh-card);--glyph-ink:var(--nh-card-text);border-radius:18px}
 :host([data-nh-decoration=hijaz]) .shell .hero{background:linear-gradient(90deg,var(--nh-sidebar),transparent 90%),var(--nh-ornament) center right/cover;color:var(--nh-side-text)}
 :host([data-nh-decoration=hijaz]) .shell .hero:after{display:none}
 :host([data-nh-decoration=hijaz]) .shell .module-head:before{mask-image:linear-gradient(90deg,transparent 10%,black 98%);opacity:.48}
 :host([data-nh-decoration=hijaz]) .premium-art{background-size:cover}
 :host([data-nh-decoration]:not([data-nh-decoration="none"])) .shell{background-image:var(--nh-pattern);background-size:84px 84px}
 :host([data-nh-decoration]:not([data-nh-decoration="none"])) .hero:after{inset:0;width:100%;height:100%;border:0;border-radius:0;box-shadow:none;background-image:var(--nh-ornament);background-repeat:no-repeat;background-size:auto 100%;background-position:center;opacity:.29;z-index:0}
 :host([data-nh-decoration]:not([data-nh-decoration="none"])) .hero>div{position:relative;z-index:1}
 :host([data-nh-decoration]:not([data-nh-decoration="none"])) .card:not(.theme-editor):not(.theme-preview){border-top:2px solid var(--nh-accent);}
 :host([data-nh-decoration]:not([data-nh-decoration="none"])) .sidebar{background-image:linear-gradient(var(--nh-sidebar) 74%,transparent),var(--nh-pattern);background-size:auto,84px 84px;background-blend-mode:normal,soft-light}
 .premium-heading{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:22px}.premium-choice{position:relative;min-height:132px;padding:8px;display:flex;flex-direction:column;justify-content:space-between;gap:4px}.premium-choice[aria-pressed=true]{padding:7px}.premium-art{display:block;width:100%;height:74px;border-radius:8px;background-size:cover;background-position:center;overflow:hidden}.premium-choice .label{margin-top:0;font-size:13px}.premium-choice small{display:block;color:var(--nh-muted);font-size:10px;font-weight:600}.premium-choice .label-row{display:flex;justify-content:space-between;align-items:center;gap:4px;flex-wrap:wrap}.premium-choice .lock{font-size:11px;border:1px solid var(--nh-line);border-radius:8px;padding:2px 6px;white-space:nowrap}.premium-note{margin-top:12px}.theme-presets.premium-presets{grid-template-columns:repeat(3,minmax(0,1fr))}@media(max-width:470px){.theme-presets.premium-presets{grid-template-columns:1fr}.premium-choice{min-height:110px}.premium-art{height:74px}}

:host([dir="rtl"]) .prayers td,:host([dir="rtl"]) .prayers th{text-align:start}
:host([dir="rtl"]) .hero .clock,:host([dir="rtl"]) .hero .date{text-align:end}
:host([dir="rtl"]) .note{border-left:0;border-inline-start:3px solid var(--nh-accent)}
:host([dir="rtl"]) .wordmark,:host([dir="rtl"]) .top h1,:host([dir="rtl"]) .hero h2,:host([dir="rtl"]) .eyebrow{letter-spacing:normal}
:host([dir="rtl"]) .shell{font-family:system-ui,'Noto Sans Arabic','Segoe UI',Tahoma,sans-serif}
:host([dir="rtl"]) .switch:after{left:auto;right:3px}
:host([dir="rtl"]) .switch[aria-checked=true]:after{transform:translateX(-18px)}
:host([dir="rtl"]) .arabic{direction:rtl}
:host([dir="rtl"]) [data-live="clock"],:host([dir="rtl"]) [data-live$="-count"],:host([dir="rtl"]) [data-time],:host([dir="rtl"]) [data-iqama]{direction:ltr;unicode-bidi:isolate}
.language-choice{display:grid;gap:5px;min-width:0}.language-choice label{font-size:12px;font-weight:650}.language-choice select{width:100%;min-width:0;border:1px solid var(--nh-line);border-radius:8px;padding:8px;background:var(--nh-card);color:var(--nh-text);font:inherit;min-height:40px}.sidebar .language-choice{margin-inline:6px;color:var(--nh-side-text)}.sidebar .language-choice select{background:var(--nh-side-active);color:var(--nh-side-text);border-color:var(--nh-side-muted)}.source-notice{margin:8px 0;font-size:12px}.source-text{direction:ltr;text-align:start;unicode-bidi:isolate}.card h3,.toggle strong,.toggle small,.nav button,.tag{overflow-wrap:anywhere}.tag{white-space:normal}.nav button{line-height:1.3}.theme-choice .label{overflow-wrap:anywhere}
.module-gear{display:grid;place-items:center;flex:none;margin-inline-start:auto;width:40px;height:40px;border:1px solid currentColor;border-radius:50%;background:transparent;color:inherit;font:18px/1 system-ui}.module-gear:hover{background:color-mix(in srgb,currentColor 14%,transparent)}.module-gear:focus-visible{outline:2px solid currentColor;outline-offset:2px}

.noorhub-live{container-type:inline-size;margin-bottom:16px}
noorhub-module-grid>.noorhub-live{margin-bottom:0}
.noorhub-live .broadcast{width:24px;height:24px}
.live-options{display:flex;flex-wrap:wrap;gap:8px;min-width:0;margin:0 0 16px;padding:0;border:0}
.live-options legend{font-weight:650;margin-bottom:8px;padding:0}
.live-options label{display:flex;align-items:center;gap:9px;min-height:44px;padding:9px 14px;cursor:pointer;border:1px solid var(--nh-card-line);border-radius:12px}
.live-options input{margin:0;accent-color:var(--nh-card-primary-ink)}
.live-options label:has(:checked){background:var(--nh-card-soft);border-color:var(--nh-card-primary-ink)}
.live-credit{margin-top:10px;font-size:12px}
.live-credit summary{cursor:pointer;color:var(--nh-muted);width:fit-content;margin-inline-start:auto}
.live-credit p{margin:6px 0}
.live-tile{position:relative;min-width:0;isolation:isolate;border-radius:16px;overflow:hidden}
.live-tile .noorhub-live-channel{height:100%}
.noorhub-live:has([name="live-start"][value="card"]:checked,.nh-inline) .live-tile{width:100%;aspect-ratio:16/9;min-height:170px}
.noorhub-live:has([name="live-start"][value="card"]:checked,.nh-inline) .noorhub-live-channel{min-height:0;gap:8px}
.live-tile:has(.nh-inline) .noorhub-live-channel{visibility:hidden}
.live-tile:focus-within{outline:2px solid var(--nh-card-primary-ink);outline-offset:2px}
.live-channels{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.noorhub-live-channel{width:100%;text-align:start;border:0;isolation:isolate;position:relative;overflow:hidden;border-radius:16px;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:36px;padding:clamp(16px,2.4cqi,26px);background:var(--nh-scene-shade);color:#fff;text-decoration:none;min-height:clamp(190px,26cqi,290px)}
.noorhub-live-channel img,.noorhub-live-channel::before{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
.noorhub-live-channel::before{content:'';background:linear-gradient(180deg,transparent 24%,var(--nh-scrim) 73%,var(--nh-scene-shade) 100%);z-index:-1}
.live-pill{display:flex;align-items:center;gap:7px;letter-spacing:1.5px;font:700 10px/1.2 system-ui;background:var(--nh-scrim);border:1px solid #ffffff50;border-radius:40px;padding:6px 10px}
.live-pill::before{content:'';border-radius:50%;width:7px;height:7px;background:#ff7468}
.live-title{display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px}
.live-title strong{display:block;color:white;font:500 clamp(23px,3.8cqi,37px)/1.12 Georgia,serif}
.live-title small{display:block;font-size:13px;color:var(--nh-scene-glow);margin-top:6px}
.live-play{flex:none;display:grid;place-items:center;width:46px;height:46px;color:var(--nh-on-action);background:var(--nh-action);border-radius:50%;box-shadow:0 0 0 4px #ffffff66,0 5px 16px #0005}
.noorhub-live-channel:is(:hover,:focus-visible) .live-play{color:var(--nh-on-primary-hover);background:var(--nh-primary-hover);box-shadow:0 0 0 6px color-mix(in srgb,var(--nh-accent) 60%,transparent)}
@container(max-width:579px){.live-channels{grid-template-columns:minmax(0,1fr);gap:12px}.noorhub-live-channel{min-height:174px}.live-play{width:40px;height:40px}}
.module-options{max-width:60rem}.module-options>.btn{margin-bottom:1rem}.module-row{display:flex;align-items:center;gap:8px}.module-row>:first-child{flex:1;min-width:0}.module-lock{display:inline-flex;color:var(--nh-muted);flex:none}.module-row .toggle>div{min-width:0;overflow-wrap:anywhere}
.module-row>.toggle{border-bottom:0}.module-row+.module-row{border-top:1px solid var(--nh-line,#edf0e9)}.module-row>.module-gear{width:36px;height:36px}
@media (min-width:591px){
 noorhub-module-grid[data-packed]{display:block;position:relative;height:var(--packed-height)}
 noorhub-module-grid[data-packed]>.card{position:absolute;inset-block-start:var(--tile-top,0px);inset-inline-start:0;width:calc((100% - var(--module-gap))/2);box-sizing:border-box}
 noorhub-module-grid[data-packed]>.card[data-second-column]{inset-inline-start:auto;inset-inline-end:0}
 noorhub-module-grid[data-packed]>.card.full{width:100%}
}
noorhub-module-grid.grid{--module-gap:16px;gap:var(--module-gap)}
.module-card{--module-pad:20px;min-width:0;padding:var(--module-pad);border-radius:16px;overflow-wrap:anywhere;align-self:start}
.module-card>.module-head{display:flex;align-items:center;gap:12px;min-height:72px;margin:calc(-1 * var(--module-pad)) calc(-1 * var(--module-pad)) 16px;padding:12px var(--module-pad);
  border-radius:inherit;border-end-start-radius:0;border-end-end-radius:0;border-bottom:1px solid var(--nh-card-line);background:var(--nh-card-soft);color:var(--nh-card-text)}
.module-head>.sym{flex:none;display:grid;place-items:center;width:40px;height:40px;border:1px solid var(--nh-card-line);border-radius:12px;background:var(--nh-card);color:var(--nh-card-primary-ink);font:500 24px/1 system-ui}
${moduleBannerRules()}
.module-head{position:relative;isolation:isolate;overflow:hidden;--plate-ink:var(--nh-card-primary-ink);--plate-opacity:.32}
.module-head>div{min-width:0}
.module-card>.module-head[data-art]::before{display:none}
.module-card>.module-head[data-art]::after,
:host .module-card>.module-head[data-banner="9"][data-art]::before{
 inset-inline-start:auto;width:min(100%,46rem);background:var(--module-scene,none) 69% center/cover no-repeat;
 opacity:1;mask-image:linear-gradient(to right,transparent 11%,black 58%);pointer-events:none
}
.module-card>.module-head[data-banner="9"][data-art]::after{z-index:-2}
:host .module-card>.module-head[data-banner="9"][data-art]::before{
 display:block;z-index:-1;background-image:var(--nh-dua-light,none);opacity:0;
 animation:var(--nh-card-animation,nh-dua-pulse calc(4s * var(--nh-fx-pace)) ease-in-out infinite var(--nh-fx-state,running))
}
@keyframes nh-dua-pulse{0%,100%{opacity:0}50%{opacity:var(--nh-fx-peak)}}
.module-head[data-art]>div{max-width:52%;overflow-wrap:anywhere}
.module-head[data-art] h3,.module-head[data-art] small{text-shadow:0 0 3px var(--banner,var(--nh-card-soft))}
.module-head[data-art] .banner-ar{margin-inline:0;margin-left:auto;margin-right:auto;font:500 clamp(20px,3vw,32px)/1.2 "Traditional Arabic","Times New Roman",serif;color:var(--glyph-ink,var(--nh-card-accent-ink));text-align:center;overflow-wrap:anywhere}
.module-head[data-art=arabic]::after{background-position:52% center}
.module-head[data-art] .banner-ar+.module-gear,.module-head[data-art] .banner-ar+.nh-cast-toggle{margin-inline-start:0}
.module-head[data-art]>.nh-cast-toggle{background:var(--banner,var(--nh-card-soft))}
.theme-side{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;min-width:0}
.module-views{scroll-margin-block-start:18px}
.module-views>.cardhead{flex-wrap:wrap;margin-bottom:8px}
.module-views>.cardhead h3{margin-inline-end:auto;overflow-wrap:anywhere}
.module-views>.muted{margin:0 0 14px;line-height:1.5}
.module-views .display-options{margin:0;border-bottom:none;padding:14px 0}
.module-views .display-options:last-child{padding-bottom:0}
.module-views .display-choices{margin:9px 0 0}
.module-views .display-choices .btn{min-width:0;max-width:100%;padding-inline:12px}
.module-views .layout-footer small{line-height:1.5}
.module-views>.btn{margin-top:4px}
.theme-editor .btn.module-views-jump{display:none}
@media(max-width:950px){.theme-editor .btn.module-views-jump{display:inline-flex;align-items:center;gap:8px;min-height:44px}}
.display-options{margin:0 0 18px;padding:12px 0 16px;border-block:1px solid var(--nh-card-line)}
.display-options h4,.display-options p{margin:0}
.wall-controls,.display-options .banner-sample{margin-top:12px;padding:0;overflow:hidden}
.wall-controls>.module-head,.display-options .banner-sample>.module-head{margin:0;border-radius:inherit}
.display-choices{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.display-choices .btn{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;white-space:normal}
.display-choices .btn[aria-pressed=true]{color:var(--nh-on-action);background:var(--nh-action)}
.display-choices .btn[aria-pressed=true]::before{content:'✓'}
.display-choices small{color:inherit;font-weight:650}
.display-choices .btn[aria-expanded=true]{outline:2px solid var(--nh-action);outline-offset:1px}
.display-choices .btn svg{width:18px;height:18px;flex-shrink:0;fill:none;stroke:currentColor;stroke-width:1.75}
.display-choices .btn span,.layout-preview strong{overflow-wrap:anywhere;min-width:0}
.layout-preview{margin:14px 0;padding-top:10px;border-top:1px solid var(--nh-card-line)}
.layout-preview figcaption{margin-bottom:10px}
details.layout-preview{margin:4px 0 0;padding:0;border:0;min-width:0}
details.layout-preview>summary{cursor:pointer;min-height:44px;padding-block:12px;color:var(--nh-card-muted);font-size:13px;font-weight:600;overflow-wrap:anywhere}
details.layout-preview>summary:focus-visible{outline:2px solid var(--nh-action);outline-offset:1px}
.layout-preview>.layout-card{--module-pad:12px;padding:var(--module-pad);overflow:hidden;box-shadow:none}
.layout-preview>.layout-card>.module-head{min-height:60px;margin-bottom:12px}
.layout-preview>.layout-card:has(.pj-sky){padding:0}
.layout-preview>.layout-card:has(.pj-sky)>.module-head{margin:0;border-end-start-radius:0;border-end-end-radius:0}
.layout-preview>.layout-card .layout-sample>.pj-sky{border-radius:0;border:0}
.layout-sample .prayers{table-layout:fixed;overflow-wrap:anywhere}
.layout-sample .prayers :is(td,th){padding:7px 4px}
.layout-sample .prayers [data-time],.layout-sample .prayers [data-iqama]{direction:ltr;unicode-bidi:isolate}
.layout-sample .classic-month .calendar-day{min-height:38px;max-width:100%;padding:3px 0}
.layout-sample .radio-classic .btn{min-width:0;white-space:normal}
.layout-sample .radio-classic article{padding:12px;gap:8px}
.layout-footer small{flex:1 1 270px}
.layout-sample{pointer-events:none;user-select:none;min-width:0}
.layout-sample>.pj-sky{margin:0;border-radius:16px;border:1px solid var(--nh-card-line);overflow:hidden}
.layout-sample .nh-controls{display:none}
.layout-sample .radio-window [data-radio-status]::before{display:none}
@media(max-width:540px){.module-card>.module-head[data-art]{gap:7px}.module-head[data-art]>.banner-ar{font-size:21px}}

.module-head::after,.module-head::before{content:"";position:absolute;inset:0;pointer-events:none}
.module-head::before{z-index:-2;background:linear-gradient(90deg,transparent 22%,color-mix(in srgb,var(--plate-ink) 10%,transparent))}
.module-head::after{z-index:-1;background:var(--plate-ink);opacity:var(--plate-opacity);mask:var(--plate,none) center/100% 100% no-repeat}
.module-head>.module-gear{background:var(--banner,var(--nh-card-soft))}
.module-head>.module-gear:hover{background:color-mix(in srgb,var(--banner,var(--nh-card-soft)) 86%,currentColor)}
:host([dir=rtl]) .module-head::before,:host([dir=rtl]) .module-head::after{transform:scaleX(-1)}
.family-settings fieldset{margin:0;padding:0;border:0;min-width:0}.family-settings legend{font-weight:600}.family-members{list-style:none;padding:0;margin:.5rem 0}.family-members li{border-block-end:1px solid var(--nh-card-line);display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:.5rem;padding:.65rem 0}.family-person{display:inline-flex;align-items:center;gap:.5rem;overflow-wrap:anywhere;min-width:0}.family-edit summary{cursor:pointer;color:var(--nh-card-accent-ink);font-size:.875rem}.prayers caption{text-align:start;padding-block:.4rem;font-size:.85em}.prayers .prayer-check{text-align:center}.prayer-check label{display:inline-grid;place-items:center;min-height:32px;min-width:32px}.prayer-check input{width:1.1em;height:1.1em;accent-color:var(--green)}.family-settings form{display:flex;align-items:end;flex-wrap:wrap;gap:.5rem;padding-block:.65rem}.family-settings form label{display:grid;gap:.3rem;min-width:0}.family-settings [data-family-add]{margin-block:.5rem 1rem}
.tv-budgets{display:flex;flex-direction:column;gap:7px;min-width:0;container:tvbudget / inline-size;color:var(--nh-card-text)}
.tv-budgets .tv-title{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;order:-2}
.tv-budgets .tv-style{display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:6px 12px;border-radius:22px;border:1px solid var(--nh-card-line);background:var(--nh-card-soft);color:var(--nh-card-primary-ink);font:inherit;font-weight:600;font-size:13px;cursor:pointer}
.tv-budgets .tv-style svg{width:18px;height:18px}
.tv-person{--tv-track:var(--nh-card-line);--tv-ink:var(--nh-card-primary-ink);display:grid;grid-template-columns:auto minmax(0,1fr) max-content;gap:15px;align-items:center;padding:11px 15px;border-radius:18px;position:relative;isolation:isolate;background:var(--nh-card-soft);color:var(--nh-card-text);overflow:hidden}
.tv-person [data-i18n-skip]{overflow-wrap:anywhere;font-weight:650;font-size:16px;line-height:1.25}
.tv-person .tv-portrait{display:grid;place-items:center;width:53px;height:53px;border-radius:50%;background:conic-gradient(var(--tv-ink) var(--tv-pct),var(--tv-track) 0)}
.tv-person .nh-person-icon{width:43px;height:43px;box-shadow:0 0 0 2px var(--nh-card-soft)}
.tv-person .tv-who{display:flex;align-items:center;gap:4px 10px;flex-wrap:wrap}
.tv-person small{display:block;color:var(--nh-card-muted);font-size:12px;line-height:1.45}
.tv-person .tv-time{text-align:end;font-variant-numeric:tabular-nums}
.tv-person .tv-time b{font-size:20px;letter-spacing:-.03em;line-height:1.2}
.tv-person progress{width:100%;height:6px;display:block;margin-top:8px;appearance:none;border:0;border-radius:10px;overflow:hidden;background:var(--tv-track);color:var(--tv-ink)}
.tv-person progress::-webkit-progress-bar{background:var(--tv-track)}
.tv-person progress::-webkit-progress-value{background:var(--tv-ink);border-radius:8px}
.tv-person progress::-moz-progress-bar{background:var(--tv-ink);border-radius:8px}
.tv-person[data-tv-counting]{order:-1;--tv-ink:var(--nh-scene-accent);--tv-track:var(--nh-scene-light);padding:21px 18px;gap:18px;background:radial-gradient(ellipse at 92% -45%,var(--nh-scene-ridge),transparent 68%),linear-gradient(120deg,var(--nh-scene-bg),var(--nh-scene-dusk));color:var(--nh-side-text)}
.tv-person[data-tv-counting]::before,.tv-person[data-tv-counting]::after{content:"";position:absolute;z-index:-1;width:245px;height:245px;border:1px solid var(--nh-scene-accent);inset-inline-end:-40px;top:-129px;opacity:.15;border-radius:45% 45% 44% 24%;transform:rotate(45deg);box-shadow:0 0 0 9px var(--nh-scene-shadow),0 0 0 10px var(--nh-scene-accent)}
.tv-person[data-tv-counting]::after{inset-inline-end:-7px;top:-96px;width:180px;height:180px}
.tv-person[data-tv-counting] small{color:var(--nh-scene-muted)}
.tv-person[data-tv-counting] .tv-portrait::after{content:"";position:absolute;inset:-1px;pointer-events:none;border:2px solid var(--tv-ink);border-radius:50%;opacity:0;animation:var(--nh-card-animation,nh-viewer calc(2.4s * var(--nh-fx-pace)) ease-out infinite var(--nh-fx-state,running))}
@keyframes nh-viewer{0%{opacity:0;transform:scale(1)}18%{opacity:var(--nh-fx-peak)}90%,100%{opacity:0;transform:scale(1.26)}}
.tv-person[data-tv-counting] .tv-portrait{position:relative;width:78px;height:78px;box-shadow:0 0 0 6px var(--nh-hero-ring-faint)}
.tv-person[data-tv-counting] .nh-person-icon{width:64px;height:64px;box-shadow:0 0 0 3px var(--nh-scene-bg)}
.tv-person[data-tv-counting] .tv-who{align-items:flex-start;flex-direction:column-reverse}
.tv-person[data-tv-counting] bdi{font-size:23px}
.tv-person[data-tv-counting] .tv-time b{font-size:32px;font-weight:600}
.tv-person[data-tv-counting] .tv-who small{display:inline-flex;align-items:center;gap:6px;color:var(--nh-scene-accent);font-weight:650}
.tv-person .tv-who svg{width:14px;height:14px;flex-shrink:0;fill:currentColor}
@container tvbudget (max-width:405px){
 .tv-person,.tv-person[data-tv-counting]{gap:10px;padding:12px 10px}
 .tv-person .tv-portrait{width:46px;height:46px}
 .tv-person .nh-person-icon{width:36px;height:36px}
 .tv-person[data-tv-counting] .tv-portrait{width:55px;height:55px}
 .tv-person[data-tv-counting] .nh-person-icon{width:43px;height:43px}
 .tv-person[data-tv-counting] .tv-time b{font-size:23px}
 .tv-person[data-tv-counting] bdi{font-size:18px}
 .tv-person .tv-time b{font-size:17px}
 .tv-person small{font-size:11px}
}
@container tvbudget (max-width:265px){
 .tv-person,.tv-person[data-tv-counting]{grid-template-columns:auto minmax(0,1fr)}
 .tv-person .tv-time{grid-column:2;display:flex;gap:5px;flex-wrap:wrap;align-items:center}
}
.screen-state{padding:16px;border:1px solid var(--nh-card-line);border-radius:14px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;background:var(--nh-card-soft)}
.quiz-invite{display:grid;justify-items:center;gap:14px;padding:20px;text-align:center;border-radius:16px;background:radial-gradient(ellipse at 50% 0%,var(--nh-card-note),transparent 80%),var(--nh-card-soft)}
.quiz-invite svg{width:64px;color:var(--nh-card-accent-ink)}
.quiz-invite .btn.primary{background:var(--nh-action);color:var(--nh-on-action);border-color:var(--nh-action);width:min(100%,320px);min-height:48px}
.tv-movie{background:var(--nh-card-soft);border:1px solid var(--nh-card-line);border-radius:14px;padding:12px 14px}
.tv-movie summary{color:var(--nh-card-text);cursor:pointer;display:flex;align-items:center;min-height:36px;font-weight:650;flex-wrap:wrap;gap:4px}
.tv-movie summary span{margin-inline-start:auto;display:inline-flex;align-items:center;padding:5px 10px 5px 4px;background:var(--nh-card-note);border-radius:16px;font-size:.81em}
.tv-movie summary span svg{width:16px;margin-inline-end:4px}
.tv-movie[open] summary{margin-bottom:10px}
.tv-movie summary:focus-visible{outline:2px solid var(--nh-card-accent-ink);outline-offset:3px;border-radius:8px}
.tv-movie summary svg{width:22px;vertical-align:middle;margin-inline:4px 8px;color:var(--nh-card-accent-ink)}
.tv-movie form{margin-top:12px}
.movie-times{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(88px,100%),1fr));gap:7px}
.movie-times label{position:relative;margin:0;cursor:pointer}
.movie-times input{position:absolute;opacity:0;width:1px;height:1px}
.movie-times span{display:grid;place-items:center;min-height:44px;text-align:center;border-radius:12px;border:1px solid var(--nh-card-line);background:var(--nh-card);font-size:.92em}
.movie-times input:checked+span{background:var(--nh-action);color:var(--nh-on-action);border-color:var(--nh-action);font-weight:650}
.movie-times input:focus-visible+span{outline:2px solid var(--nh-control-ink);outline-offset:2px}
.screen-state strong,.screen-state b{display:block;margin-top:3px}
.screen-state small{font-size:12px;color:var(--nh-card-muted)}
.screen-state b{font-size:clamp(23px,3vw,34px);line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-.03em}
.screen-person{border:1px solid var(--nh-card-line);border-radius:14px;min-width:0;padding:12px 16px}
.screen-person legend{font-weight:650;max-width:100%;overflow-wrap:anywhere}
.screen-person .grid{grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr))}
[data-screen-config] [role=alert]:empty,[data-tv-watch] [role=alert]:empty{display:none}
[data-screen-code]{align-items:end}
[data-screen-code] label{flex:1;min-width:130px}
[data-screen-code] input{letter-spacing:.28em}
.week-shortcut{display:flex;justify-content:flex-end;margin-bottom:8px}
.week-shortcut button{display:inline-flex;align-items:center;gap:8px;cursor:pointer}
.week-shortcut svg{width:18px;height:18px;flex-shrink:0}
[data-verse-form] [hidden]{display:none}
[data-verse-form]{container-type:inline-size}
[data-verse-form] .fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
[data-verse-form] .fields>label{grid-column:1/-1;min-width:0}
[data-verse-form] .fields:has([name=endVerse]:enabled) label:has(input){grid-column:auto}
[data-verse-form] fieldset{min-width:0;margin:0;padding:10px 12px 12px}
[data-verse-form] .day-tag{padding:7px 10px;cursor:pointer;border:1px solid var(--nh-card-line);border-radius:11px}
[data-verse-form] .plan-layout{display:grid;align-items:center;gap:14px}
@container(min-width:660px){
 [data-verse-form] .plan-layout{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:24px}
 [data-verse-form] .fields>label:has([name=mode],[name=chapter]){grid-column:auto}
 [data-verse-form] .plan-layout>.field{text-align:center}
}
[data-verse-form] select{width:100%;max-width:100%}
.verse-rules{list-style:none;padding:0}.verse-rules li{padding-block:.7rem;border-block-end:1px solid var(--nh-card-line)}[data-verse-form]{display:grid;gap:12px}[data-verse-form] fieldset{border:1px solid var(--nh-card-line);border-radius:8px}[data-verse-form] label{display:grid;gap:4px}[data-verse-form] label:has(input[type=checkbox]){display:inline-flex;align-items:center;gap:5px}
.top>div:first-child,.stat{min-width:0;overflow-wrap:anywhere}
.family-settings form label.field{margin:0;font-size:13px;font-weight:600}
.family-settings form label.field input{font-size:15px;font-weight:400}
.wizard .family-settings>p{line-height:1.55}
.wizard .family-settings fieldset{padding:14px 16px;border:1px solid var(--nh-line);border-radius:14px}
.wizard .family-settings legend{padding-inline:6px}
.wizard .family-members{margin:0}
.wizard .family-members li:last-child{border-bottom:0}
.wizard .family-edit{max-width:100%}
.wizard .family-person{min-height:36px}
.wizard .family-person input{width:18px;height:18px;flex-shrink:0;accent-color:var(--nh-primary)}
.wizard .family-settings form label{flex:1 1 200px}
.wizard .family-settings form input{width:100%;min-width:0}
.wizard .family-settings .toggle{border-top:1px solid var(--nh-line)}
.usage-setup fieldset{margin:18px 0 0;padding:16px;min-width:0;border:1px solid var(--nh-line);border-radius:14px}
.usage-setup legend{padding-inline:6px;font-weight:650;font-size:16px}
.usage-setup p{line-height:1.55;margin:6px 0 14px}
.usage-setup #usage-description,.usage-setup .usage-help{color:var(--nh-muted);font-size:14px}
.usage-setup .usage-help{margin:14px 0 0}
.usage-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:10px}
.usage-options label{display:flex;align-items:center;gap:12px;min-height:50px;margin:0;padding:12px 14px;border:1px solid var(--nh-line);border-radius:10px;font-size:15px;cursor:pointer}
.usage-options label:has(:checked){background:color-mix(in srgb,var(--nh-primary) 8%,transparent);border-color:var(--nh-card-primary-ink,var(--green))}
.usage-options input{flex:none;width:18px;height:18px;margin:0;accent-color:var(--nh-primary)}
.usage-options label:focus-within{outline:2px solid currentColor;outline-offset:2px}
.clock-options{margin:6px 0 15px;padding-bottom:14px;border-bottom:1px solid var(--nh-card-line)}
.clock-options p{font-size:12px;margin:10px 0}
.clock-options [hidden]{display:none}
.top .top-tools{display:flex;align-items:center;gap:8px;flex:none}
.nh-cast-toggle{display:inline-flex;align-items:center;justify-content:center;gap:.45rem;background:var(--nh-card,transparent);color:var(--nh-card-text,currentColor);border:1px solid var(--nh-card-line,currentColor);min-width:44px;min-height:44px;font:600 .9rem/1.2 system-ui;border-radius:22px;padding:8px 14px;cursor:pointer}
.nh-cast-toggle:hover,.nh-cast-toggle:focus-visible{outline:2px solid currentColor;outline-offset:1px}
.nh-cast-toggle.casting{background:var(--nh-action);color:var(--nh-on-action);box-shadow:0 0 0 2px var(--nh-accent)}
.module-head>.nh-cast-toggle{margin-inline-start:auto;color:inherit;background:transparent;border-color:currentColor}
.module-head>.nh-cast-toggle+.module-gear{margin-inline-start:0}
.nh-cast-toggle.small{padding:7px}.nh-cast-toggle.small span{display:none}
@media(max-width:850px){.top .nh-cast-toggle span{display:none}.top .nh-cast-toggle{padding:7px}}
@media(max-width:420px){.noorhub-live .module-head{gap:7px}.noorhub-live .module-head>.sym{display:none}.top .top-tools{gap:4px}}
.top .inbox-actions{display:flex;align-items:center;gap:12px;flex-shrink:0}
${Mailbox.css}
${QuranJourney.css}
@media(max-width:590px){.top .inbox-actions{flex-direction:column-reverse;align-items:end;gap:7px}.top .inbox-actions .tag{white-space:normal;max-width:110px;text-align:end}}
[data-prayer-setup]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px;margin:12px 0 18px}
[data-prayer-setup] section{border:1px solid var(--nh-line);border-radius:14px;padding:16px;min-width:0}
[data-prayer-setup] h3{margin:0 0 6px}
[data-prayer-setup] .btn{display:inline-flex;align-items:center;text-decoration:none}
[data-device-menu] .checklist{grid-template-columns:minmax(0,1fr);max-height:none;overflow:visible}
[data-device-menu] .checklist label{display:grid;grid-template-columns:18px minmax(0,1fr);min-width:0;overflow-wrap:anywhere}
[data-device-menu] .checklist input{margin:0}
[data-device-menu] .checklist small{margin-top:2px;unicode-bidi:isolate}
.device-level{display:flex;align-items:center;gap:6px;padding-inline-start:clamp(0px,5vw,28px);min-width:0;font-size:13px}
.device-level .btn{display:grid;place-items:center;flex:0 0 40px;width:40px;height:40px;min-width:0;padding:0;border-radius:50%}
.device-level .btn:disabled{opacity:.5}
@media(max-width:480px){.device-level{padding-inline-start:0}}
.device-level input[type=range]{flex:1;min-width:0;width:100%;height:40px;padding:0;border:0;background:transparent;cursor:pointer}
.device-level output{min-width:5ch;text-align:end;font-variant-numeric:tabular-nums}
#kahf-results{max-height:15rem;overflow:auto;overscroll-behavior:contain}
#kahf-results:not([hidden]){display:grid;gap:4px}
#kahf-results .btn{width:100%;text-align:start;justify-content:flex-start;min-height:44px;white-space:normal;overflow-wrap:anywhere}
.field[hidden],.btn[hidden]{display:none}
.group-tag{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--nh-card-line);color:var(--nh-card-accent-ink);padding:3px 8px;border-radius:20px;margin-inline-start:7px;vertical-align:middle;font-size:12px;font-style:normal;font-weight:600;line-height:1.35}
.group-tag svg{width:15px;height:15px}
.group-levels{flex:1 0 100%;min-width:0;padding:0 10px 0 24px;box-sizing:border-box}
.group-levels summary{display:list-item;cursor:pointer;min-height:42px;padding:10px 0;color:var(--nh-card-accent-ink);font-weight:600;box-sizing:border-box}
.group-levels[open]{background:var(--nh-card-soft);border-radius:12px;padding:0 14px 10px}
.group-levels p{margin:0 0 10px;font-size:13px;color:var(--nh-card-muted)}
.group-levels label{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;padding:6px 0;border-top:1px solid var(--nh-card-line)}
.group-levels label>span{min-width:0;overflow-wrap:anywhere}
.group-levels label>input{flex:none}
.group-levels input::placeholder{color:var(--nh-card-muted);opacity:1}
.adhan-speaker-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:9px 0;border-block-start:1px solid var(--nh-card-line)}
.adhan-speaker-row>label:first-child{display:flex;align-items:center;gap:8px;flex:1 1 11rem;min-width:0}.adhan-speaker-row small{display:block;overflow-wrap:anywhere;color:var(--nh-card-muted)}.adhan-speaker-row input[type=number]{width:5em}.adhan-speaker-row>label:nth-child(2){display:grid;gap:3px}
.module-head h3{margin:0;color:inherit;font-size:1.04rem;line-height:1.25}.module-head small{display:block;color:var(--nh-card-muted);margin-top:3px}.module-card>.legacy{margin:0}
:host .module-card[data-module="4"]:has(noorhub-daily-hadith:not([data-classic])){padding:0;overflow:hidden;border-radius:18px;border-top:2px solid var(--nh-accent)}
.module-card[data-module="4"]:has(noorhub-daily-hadith:not([data-classic]))>.module-head{display:none}
:host .module-card[data-module="24"]:has(noorhub-hadith-views){padding:0;border:none;background:none;box-shadow:none}
.module-card[data-module="24"]:has(noorhub-hadith-views)>.module-head{display:none}
:host([data-nh-decoration=makkah]) .module-card{border-radius:6px;border-color:color-mix(in srgb,var(--nh-card-line) 60%,#b09759);background:linear-gradient(135deg,color-mix(in srgb,var(--nh-card) 95%,#a59158),var(--nh-card) 60%);--banner:#25241f;--banner-ink:#fff4d8;--caption:#decfae;--trim:4px double #c2a467;--glyph:#38352c;--glyph-ink:#efcf82;--glyph-shape:4px}
:host([data-nh-decoration=madinah]) .module-card{border-radius:26px 26px 16px 16px;border-color:color-mix(in srgb,var(--nh-card-line) 65%,#41806a);background:linear-gradient(180deg,color-mix(in srgb,var(--nh-card) 93%,#398469),var(--nh-card) 12rem);--banner:#18483c;--banner-ink:#f6f7e7;--caption:#d1e4d7;--trim:2px solid #aeb688;--glyph:#285b4c;--glyph-ink:#ebedc4;--glyph-shape:50% 50% 8px 8px}
:host([data-nh-decoration=ramadan]) .module-card{border-radius:18px;border-color:color-mix(in srgb,var(--nh-card-line) 65%,#5176a3);background:radial-gradient(ellipse at 100% 0%,color-mix(in srgb,var(--nh-card) 87%,#386795),var(--nh-card) 18rem);--banner:#07172f;--banner-ink:#fff5da;--caption:#c9def8;--trim:2px solid #cdaa68;--glyph:#133457;--glyph-ink:#f4d28a;--glyph-shape:50%}
:host(:not([data-nh-decoration=none])) .module-card>.module-head{background-color:var(--banner);color:var(--banner-ink);border-bottom:var(--trim);--plate-ink:var(--glyph-ink);--plate-opacity:.46}
:host(:not([data-nh-decoration=none])) .module-head::before{inset-inline-start:auto;width:min(100%,42rem);background-image:var(--nh-ornament);background-size:auto var(--frame-height);background-position:var(--frame-x) var(--frame-y);background-repeat:no-repeat;mask-image:linear-gradient(90deg,transparent 18%,#000 85%);opacity:.69}
:host(:not([data-nh-decoration=none])) .module-head>.sym{background:var(--glyph);color:var(--glyph-ink);border:1px solid currentColor;border-radius:var(--glyph-shape)}
:host(:not([data-nh-decoration=none])) .module-head small{color:var(--caption)}
@media(max-width:590px){.module-card{--module-pad:14px}.module-card>.module-head{min-height:64px}}
[data-night-window]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(158px,100%),1fr));gap:4px 16px;margin-block:0 6px}
[data-night-window] dt{font-size:.84em;color:var(--nh-card-muted);grid-row:1}
[data-night-window] dd{margin:0;font-size:.95em;font-weight:600;grid-row:2}
.module-card:has([data-night-window]){container-type:inline-size}
@container(max-width:530px){
 [data-night-window]{grid-template-columns:1fr}
 [data-night-window] :is(dd,dt){grid-row:auto}
 [data-night-window] dd:not(:last-child){margin-block-end:6px}
}
.module-card .verse-wake{border:1px solid var(--nh-card-line);border-radius:16px;background:var(--nh-card-soft);margin-block-start:16px;padding:14px}
.module-card .alarm-layout .verse-wake{margin-block:14px}
.module-card .verse-wake .wake-relative{font-size:clamp(17px,2vw,22px);line-height:1.28;max-width:80%;letter-spacing:-.02em}
.module-card .verse-wake .wake-at{font-variant-numeric:tabular-nums}
.module-card .verse-wake .muted{margin-block:6px 12px}
.module-card .verse-wake h3{margin:0;padding-top:12px;border-top:1px solid var(--nh-card-line);font-size:1rem}
.module-card .verse-wake .wake-curve{margin-block:6px}
${searchStyle}
${PrayerSky.css}
${Tahajjud.css}
${FastingPlanner.css}
${OliveRoute.css}
${RamadanNight.css}
#connection:not([hidden]){position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;
 padding:8px 14px;background:var(--nh-card,#172f27);color:var(--nh-card-text,#fff);border-bottom:1px solid var(--nh-card-line,#426153)}
#connection .btn{min-height:36px;padding:5px 12px}
#screen.connecting{min-height:100vh;min-height:100dvh;background:var(--nh-bg,#102a24);color:var(--nh-text,#f4f8f6);padding:clamp(20px,7vw,72px);max-width:none}
#screen.connecting .connection-card{max-width:480px;margin:auto;background:var(--nh-card,#1b3d33);color:var(--nh-card-text,#fff);border:1px solid var(--nh-card-line,#476557);border-top:2px solid var(--nh-accent,#e2bf79);padding:24px;border-radius:18px}
#screen.connecting .connection-card h2{color:inherit;margin:0;font-size:1.2rem}
#screen.connecting .connection-card button{background:var(--nh-action,#f1d49a);color:var(--nh-on-action,#142e26)}
.module-card .dhikr-dial{margin-bottom:14px}
.module-card>[data-action=open_dua_sources]{display:flex;justify-content:center;margin-block:12px;width:100%}
[data-preview-controls]{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
[data-preview-controls] progress{flex:1;min-width:80px;height:7px;accent-color:var(--nh-primary);border-radius:5px}
[data-preview-controls] [role=status]:empty{display:none}
[data-verse-alarm] [data-wake-mode]:not([hidden]){min-width:0}
.module-card [data-verse-alarm] [type=submit]{min-height:48px}
[data-verse-alarm]{container-type:inline-size}
.wake-sections{display:grid;align-items:start;gap:14px}
.wake-sections>div{display:grid;gap:14px;min-width:0}
.wake-sections>div>label:has([type=checkbox]){min-height:44px;display:flex;align-items:center;gap:8px}
.wake-sections>div>label.field,.wake-sections>div .grid,.wake-sections>div>fieldset{margin-block:0}
@container(min-width:740px){.wake-sections{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:24px}}
.module-card .verse-wake :is(.wake-at,.wake-curve),.dhikr-dial .dhikr-phrase{color:var(--nh-card-accent-ink)}
.module-card [data-verse-alarm] [type=submit].btn.primary{background:var(--nh-action);color:var(--nh-on-action);border-color:var(--nh-action)}
.module-card .wake-time .btn:active{background:var(--nh-action);color:var(--nh-on-action)}
.module-card :is([data-verse-alarm],[data-verse-form]) .day-tag:has(:checked){background:var(--nh-card-note);border-color:var(--nh-card-accent-ink)}
.module-card :is([data-verse-alarm],[data-verse-form]) .day-tag{min-height:44px}
.module-card :is([data-verse-alarm],[data-verse-form]) .day-tag input{accent-color:var(--nh-action)}
.module-card [data-preview-controls] progress{accent-color:var(--nh-action)}
.module-card [data-preview-controls] progress::-webkit-progress-bar{background:var(--nh-card-line);border-radius:8px}
.module-card [data-preview-controls] progress::-webkit-progress-value{background:var(--nh-action);border-radius:8px}
.module-card [data-speaker-route]{padding-bottom:10px;margin-bottom:16px;border-bottom:1px solid var(--nh-card-line)}
.module-card [data-speaker-route] [data-transport].btn.small{font-size:12px;padding:8px 10px}
.module-card [data-speaker-route] .adhan-speaker-row:has(:checked){background:var(--nh-card-note)}
/* Shared controls for the panel and module editors. Keep the existing banners. */
.settings-grid,.module-options,.module-card{--control-radius:12px;--control-gap:12px}
.module-options{margin-inline:auto}
.settings-grid>.card{border-radius:16px;padding:clamp(14px,2vw,20px)}
.github-community{border-block-start:1px solid var(--nh-card-line);margin-block-start:16px;padding-block-start:16px;overflow-wrap:anywhere}
.github-community p{margin:4px 0 12px;line-height:1.55}
.github-community .github-star{display:inline-flex;align-items:center;gap:8px;max-width:100%;text-decoration:none;white-space:normal;line-height:1.5}
.github-star svg{flex:none;width:18px;height:18px}
.github-star span,.settings-grid [data-action=feedback_open]{text-wrap:balance}
:is(.settings-grid,.module-card) :is(.row,.grid){row-gap:var(--control-gap)}
:is(.settings-grid,.module-card) :is(.quote,.note,.stat){border-radius:var(--control-radius);line-height:1.55}
:is(.settings-grid,.module-card) :is(.toggle,.module-row){min-height:54px;padding-block:10px;gap:12px}
:is(.settings-grid,.module-card) :is(.toggle,.module-row)+:is(.toggle,.module-row){border-block-start:1px solid var(--nh-card-line)}
.module-card :is(.field,.row,.grid)>*{min-width:0}
.module-card>:is(.quote,.row,.note,.grid,form,details,.alarm-layout)+:is(.row,.quote,.grid,form,details,.note,.alarm-layout){margin-block-start:14px}
:is(.settings-grid,.module-card) :is(input:not([type]),input:is([type=text],[type=number],[type=date],[type=url],[type=time],[type=search]),select,textarea){
 border:1px solid var(--nh-card-line);border-radius:var(--control-radius);min-height:44px;max-width:100%;font-family:inherit;color:var(--nh-card-text,var(--ink));background-color:var(--nh-card)}
:is(.settings-grid,.module-card) :is(input[type=checkbox],input[type=radio],input[type=range]){accent-color:var(--nh-action)}
:is(.module-options,.settings-grid) fieldset{min-width:0;border:1px solid var(--nh-card-line);border-radius:14px;padding:14px;margin:12px 0}
:is(.module-options,.settings-grid) legend{font-weight:650;padding-inline:6px;max-width:100%}
.module-options .module-card>.field,.module-options .module-card>label{margin-block:14px}
.module-options .module-card>details{border-block-start:1px solid var(--nh-card-line);padding-block:12px}
:is(.module-card,.settings-grid) summary{cursor:pointer;line-height:1.5;font-weight:600}
:is(.module-card,.settings-grid,.module-options) .btn{
 max-width:100%;white-space:normal;overflow-wrap:anywhere;line-height:1.3;border-radius:var(--control-radius);
 min-height:44px;touch-action:manipulation;transition:box-shadow .16s,background-color .16s,border-color .16s}
:is(.module-card,.settings-grid) .btn.small{min-height:38px}
:is(.module-card,.settings-grid,.module-options) .btn:not(.primary,.danger,[aria-pressed=true]){
 background:var(--nh-card-soft);color:var(--nh-control-ink);border-color:var(--nh-card-line)}
:is(.module-card,.settings-grid,.module-options) .btn:not(.primary,.danger):hover{border-color:var(--nh-control-ink)}
:is(.module-card,.settings-grid,.module-options) .btn:is(.primary,[aria-pressed=true]):hover{color:var(--nh-on-primary-hover);background:var(--nh-primary-hover)}
:is(.module-card,.settings-grid,.module-options) :is(.btn,input,select,textarea,summary,.dhikr-ring):focus-visible{
 outline:3px solid var(--nh-control-ink);outline-offset:3px}
:is(.module-card,.settings-grid) .btn:is([data-transport=play],[data-transport=stop],.wake-open){
 display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:10px 16px;min-height:46px;font-weight:650}
:is(.module-card,.settings-grid) .btn:is([data-transport=play],.wake-open):not(:disabled){
 background:linear-gradient(120deg,var(--nh-action),color-mix(in srgb,var(--nh-action) 93%,var(--nh-accent)));
 color:var(--nh-on-action);border-color:var(--nh-action);box-shadow:0 4px 10px color-mix(in srgb,var(--nh-action) 17%,transparent)}
:is(.module-card,.settings-grid) .btn:is([data-transport=play],.wake-open):not(:disabled):hover{
 background:var(--nh-primary-hover);color:var(--nh-on-primary-hover)}
.btn:is([data-transport=play],[data-transport=stop])::before{content:"";flex:none;width:.9em;height:.9em;background:currentColor;border-radius:2px}
.btn[data-transport=play]::before{clip-path:polygon(10% 0,100% 50%,10% 100%)}
.btn.wake-open::before{content:"";flex:none;width:20px;height:20px;background:currentColor;mask:center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' stroke='black' fill='none' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='12' cy='13' r='8'/%3E%3Cpath d='M12 9v4l3 2M2 6l4-4M18 2l4 4M5 22l2-3M19 22l-2-3'/%3E%3C/svg%3E")}
.module-card .wake-open{width:100%;margin-block-start:10px}
/* Keep drifting light at the illustrated edge, away from text and inputs. */
.nh-motes{pointer-events:none;position:absolute;inset:0 2% 0 auto;width:46%;color:var(--nh-scene-accent)}
.jq-fan-top .nh-motes{color:var(--nh-card-accent-ink)}
.module-head .nh-motes{inset-inline:38% 12%;width:auto;color:var(--glyph-ink,var(--nh-card-accent-ink));z-index:0}
.nh-motes::before,.nh-motes::after{
 content:"";position:absolute;inset:0;opacity:0;
 background:
  radial-gradient(circle at 15% 43%,currentColor 1.1px,transparent 2px),
  radial-gradient(circle at 29% 78%,currentColor 1.5px,transparent 2.4px),
  radial-gradient(circle at 29% 78%,currentColor 0,transparent 5px),
  radial-gradient(circle at 46% 18%,currentColor 1px,transparent 2px),
  radial-gradient(circle at 58% 59%,currentColor 1.4px,transparent 2.4px),
  radial-gradient(circle at 71% 34%,currentColor 1.5px,transparent 2.3px),
  radial-gradient(circle at 71% 34%,currentColor 0,transparent 5px),
  radial-gradient(circle at 87% 68%,currentColor 1px,transparent 2px),
  radial-gradient(circle at 76% 88%,currentColor 1.3px,transparent 2px);
 animation:var(--nh-card-animation,nh-drift calc(5.2s * var(--nh-fx-pace)) ease-in-out -2s infinite alternate var(--nh-fx-state,running))
}
.nh-motes::after{
 inset:6% 3% 6% 0;
 animation:var(--nh-extra-animation,nh-float 6.8s ease-in-out -3s infinite alternate var(--nh-fx-state,running))
}
@keyframes nh-float{from{opacity:.64;transform:translate(1%,7%) rotate(180deg)}to{opacity:.24;transform:translate(-5%,-8%) rotate(174deg)}}
@keyframes nh-drift{0%{opacity:.17;transform:translate(-3%,7%)}52%{opacity:var(--nh-fx-peak);transform:translate(1%,0)}100%{opacity:.32;transform:translate(-1%,-11%)}}
.dua-shelf,.remembrance{display:grid;gap:14px;min-width:0}
[data-source-results]{display:grid;gap:12px;min-width:0}
[data-source-results] .arabic,.remembrance .arabic{color:var(--nh-card-text)}
[data-source-results] button[aria-pressed=true]{background:var(--nh-card-accent-ink);color:var(--nh-card);opacity:1}
.dua-shelf .row .btn,[data-source-results=adhkar] .row .btn{min-height:36px;border-radius:20px;padding:7px 12px;font-size:.88rem}
.dua-shelf select,.dua-shelf input,[data-source-results=adhkar] select{width:100%;min-width:0;max-width:100%}
.dua-shelf article,.remembrance article,[data-source-results=adhkar] article{overflow-wrap:anywhere;line-height:1.55}
.dua-titles{display:grid;gap:6px}
.dua-titles button{display:grid;grid-template-columns:1fr auto;align-items:center;text-align:start;padding:12px 14px;gap:3px 12px;cursor:pointer;background:var(--nh-card-soft);color:var(--nh-card-text);border:1px solid var(--nh-card-line);border-radius:11px;font:inherit}
.dua-titles small{grid-column:1;overflow-wrap:anywhere}
.dua-titles b{grid-column:2;grid-row:1/3;color:var(--nh-card-accent-ink);font-size:20px}
.dua-titles strong{overflow-wrap:anywhere;line-height:1.34}
.dua-titles button:hover,.adhkar-moments button:hover{border-color:var(--nh-card-accent-ink)}
.dua-titles b:dir(rtl){transform:rotate(180deg)}
.adhkar-moments{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.adhkar-moments button{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:4px 11px;text-align:start;min-width:0;padding:16px 12px;border:1px solid var(--nh-card-line);border-radius:16px;font:inherit;cursor:pointer;color:var(--nh-card-text);background:linear-gradient(125deg,var(--nh-card-soft),var(--nh-card))}
.adhkar-moments button[aria-pressed=true]{border-color:var(--nh-card-accent-ink);box-shadow:inset 0 0 0 1px var(--nh-card-accent-ink)}
.adhkar-moments svg{width:26px;height:26px;color:var(--nh-card-accent-ink);grid-row:span 2}
.adhkar-moments strong,.adhkar-moments small{overflow-wrap:anywhere}
.adhkar-moments progress,.remembrance>progress{accent-color:var(--nh-card-primary-ink);display:block;height:6px;width:100%;grid-column:1/-1;margin-top:8px}
.remembrance+.topic-search{border-top:1px solid var(--nh-card-line);padding-block-start:18px;margin-block-start:20px}
.adhkar-moments progress[data-breathe],.remembrance [data-session-count]{
 border-radius:12px;animation:var(--nh-card-animation,nh-breathe calc(3s * var(--nh-fx-pace)) ease-in-out infinite alternate var(--nh-fx-state,running))
}
@keyframes nh-breathe{from{box-shadow:0 0 0 transparent}to{box-shadow:0 0 11px 3px color-mix(in srgb,var(--nh-card-accent-ink) calc(48% * var(--nh-fx-peak)),transparent)}}
.remembrance [data-session-count]{color:var(--nh-card-accent-ink);font-size:1.22rem}
@container(max-width:410px){.adhkar-moments button{grid-template-columns:1fr;padding:12px}.adhkar-moments svg{grid-row:auto}}

[data-verse-toggle] span{display:flex;align-items:center;width:40px;height:22px;border:2px solid currentColor;border-radius:20px;padding:2px}
[data-verse-toggle] span::after{content:"";width:14px;height:14px;background:currentColor;border-radius:50%}
[data-verse-toggle][aria-checked=true] span{justify-content:flex-end;background:var(--nh-on-action);border-color:var(--nh-on-action)}
[data-verse-toggle][aria-checked=true] span::after{background:var(--nh-action)}
.verse-range{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:end;min-width:0}
.verse-range>span{padding-block-end:12px}
.verse-range input,.verse-range label{width:100%;min-width:0}
.module-card .wake-time-grid[hidden],.module-card [data-wake-mode][hidden]{display:none}
.module-card .wake-time input[type=time]{background:transparent;border:0}
.module-card :is(.btn,.dhikr-ring):disabled{opacity:.55;cursor:not-allowed}
.dhikr-dial{display:grid;justify-items:center;gap:12px;text-align:center;padding:18px 12px;border-radius:16px;background:radial-gradient(ellipse at 50% 40%,color-mix(in srgb,var(--nh-accent) 15%,transparent),transparent 74%),var(--nh-card-soft)}
.dhikr-phrase{font:400 2.15rem/1.6 var(--nh-arabic-font);color:var(--nh-control-ink)}
.dhikr-dial [data-phonetic]{text-align:center}
.dhikr-dial :is(.dhikr-select,label,.field){width:min(100%,260px);margin:0}
.dhikr-dial :is(input,select){text-align:center}
.dhikr-dial .row{justify-content:center;margin:0}
.dhikr-ring{position:relative;display:grid;justify-items:center;align-content:center;isolation:isolate;width:min(100%,246px);aspect-ratio:1;border:1px solid var(--nh-card-line);border-radius:50%;margin-block:6px;padding:0;touch-action:manipulation;user-select:none;cursor:pointer;line-height:1;color:var(--nh-card-text);
 --lamp:var(--nh-action);--rim:var(--nh-card-line);
 --glow:color-mix(in srgb,var(--lamp) calc(25% + 70% * var(--level)),transparent);
 background:radial-gradient(circle at 44% 34%,color-mix(in srgb,var(--lamp) 22%,var(--nh-card-soft)),var(--nh-card) 69%);
 box-shadow:0 9px 22px color-mix(in srgb,var(--nh-card-text) 10%,transparent),inset 0 0 0 5px var(--nh-card),inset 0 0 0 6px var(--rim)}
.dhikr-ring::before{position:absolute;content:"";inset:13%;border:1px solid var(--rim);border-radius:50%;box-shadow:inset 0 0 24px color-mix(in srgb,var(--lamp) calc(17% * var(--level)),transparent)}
.dhikr-beads{position:absolute;inset:0;pointer-events:none}
.dhikr-beads i{position:absolute;top:50%;left:50%;width:var(--bead-size);aspect-ratio:1;transform:translate(-50%,-50%) rotate(var(--angle)) translateY(var(--radius));border-radius:50%}
.dhikr-beads i::after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 32% 26%,color-mix(in srgb,var(--nh-card-muted) 32%,var(--nh-card)),var(--nh-card-soft) 70%);box-shadow:0 1px 3px var(--rim),inset 0 0 0 1px var(--rim)}
.dhikr-beads .lit::after{--light:color-mix(in srgb,var(--lamp) calc(48% + 52% * var(--level)),var(--nh-card));
 background:radial-gradient(circle at 30% 25%,color-mix(in srgb,white calc(23% + 65% * var(--level)),var(--light)),var(--light) 55%,var(--nh-card-accent-ink));
 box-shadow:0 0 calc(2px + 11px * var(--level)) var(--glow);filter:brightness(calc(.82 + .48 * var(--level)))}
.dhikr-number{font:normal clamp(40px,6vw,65px)/1.02 Georgia,serif;font-variant-numeric:tabular-nums}
.dhikr-target{font-size:15px;letter-spacing:1px;color:var(--nh-card-muted);margin-block:4px 12px;direction:ltr}
.dhikr-tap{font-size:14px;font-weight:600;letter-spacing:2px}
.dhikr-ring:active .dhikr-number{text-shadow:0 0 18px var(--glow)}
@media(prefers-reduced-motion:no-preference){.dhikr-ring:active{transform:scale(.986)}}
@media(max-width:500px){.module-options fieldset{padding:10px}.module-card .wake-time-grid{grid-template-columns:45px minmax(0,1fr) 45px}.dhikr-dial{padding-inline:6px}}
`;

const THEME_KEYS=['primary','accent','light_bg','light_card','dark_bg','dark_card'];
const THEME_PALETTES={
 emerald:{name:'Emerald',colors:['#18483b','#bf9c56','#f5f6f1','#ffffff','#101c18','#192c25']},
 ocean:{name:'Ocean',colors:['#235982','#58a9bc','#eef4f8','#ffffff','#0c1928','#182c40']},
 sand:{name:'Desert Sand',colors:['#805c35','#b58549','#f8f1e5','#fffdf7','#241e18','#352b22']},
 rose:{name:'Rose',colors:['#86435e','#c17a8e','#faf0f3','#fffbfc','#271922','#382530']},
 slate:{name:'Slate',colors:['#42536a','#91a3b8','#f0f3f7','#ffffff','#151a23','#232a36']},
 lavender:{name:'Lavender',colors:['#66529b','#ae94db','#f5f1fb','#fffcff','#1e192c','#2e2540']}
};
const PREMIUM_THEMES={"ramadan":{"name":"Ramadan Nights","description":"Nachtblauw, maan & lantaarns","colors":["#25345b","#d9b970","#f3f1e8","#fffdf7","#11182b","#202c46"],"art":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20640%20220%22%20fill%3D%22none%22%3E%3Cg%20stroke%3D%22%23e8cb81%22%20stroke-width%3D%221.5%22%3E%3Cpath%20d%3D%22M8%20220V115Q8%2070%2048%2046Q92%2020%20100%203Q108%2020%20152%2046Q192%2070%20192%20115V220M18%20220V115Q18%2076%2056%2052Q92%2030%20100%2016Q108%2030%20144%2052Q182%2076%20182%20115V220%22%2F%3E%3Cpath%20d%3D%22M480%200v38m-14%203h28l-5%2012h-18zm5%2012-8%209v35l17%2015%2017-15V62l-8-9M463%2068h34m-25%200v29m16-29v29m-8%2015v8M578%200v62m-11%200h22l-5%209h-12zm5%209-7%208v29l13%2011%2013-11V79l-7-8M565%2083h26m-19%200v25m12-25v25%22%2F%3E%3Cpath%20d%3D%22M264%2014l5%2012%2013%204-13%204-5%2012-4-12-13-4%2013-4zM434%20134l4%2010%2011%204-11%204-4%2010-4-10-11-4%2011-4zM315%20166l3%208%208%203-8%203-3%208-3-8-8-3%208-3z%22%2F%3E%3Ccircle%20cx%3D%22208%22%20cy%3D%2230%22%20r%3D%222%22%2F%3E%3Ccircle%20cx%3D%22405%22%20cy%3D%2234%22%20r%3D%222%22%2F%3E%3Ccircle%20cx%3D%22530%22%20cy%3D%22155%22%20r%3D%222%22%2F%3E%3C%2Fg%3E%3Cpath%20fill%3D%22%23e8cb81%22%20d%3D%22M370%2040a47%2047%200%201%200%2042%2070%2045%2045%200%200%201-42-70z%22%2F%3E%3C%2Fsvg%3E","premium":true},"makkah":{"name":"Makkah Gold","description":"Zwart, goud & geometrie","colors":["#26231d","#b99b51","#f4f0e5","#fffdf6","#11110f","#22211e"],"art":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20640%20220%22%20fill%3D%22none%22%3E%3Cg%20stroke%3D%22%23d5b66d%22%20stroke-width%3D%221.4%22%3E%3Cpath%20d%3D%22M0%2013H640M0%2019H640M0%20200H640M0%20206H640%22%2F%3E%3Cpath%20d%3D%22M0%2032l18%2013L36%2032l18%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%2018%2013%2018-13%22%2F%3E%3Cpath%20d%3D%22M428%20194V99Q428%2068%20462%2048L495%2027l33%2021q34%2020%2034%2051v95M439%20194V100Q439%2076%20468%2057l27-18%2027%2018q29%2019%2029%2043v94%22%2F%3E%3Cpath%20d%3D%22M65%20194V93Q65%2067%2095%2049l30-20%2030%2020q30%2018%2030%2044v101M75%20194V94Q75%2075%20101%2058l24-16%2024%2016q26%2017%2026%2036v100%22%2F%3E%3Cpath%20d%3D%22M245%20180v-69l76-28%2076%2028v69l-76%2021z%22%20fill%3D%22%2313110e%22%2F%3E%3Cpath%20d%3D%22M245%20111l76%2025%2076-25M321%20136v65M245%20124l76%2025%2076-25M245%20132l76%2025%2076-25%22%2F%3E%3Cpath%20fill%3D%22%23d5b66d%22%20d%3D%22M340%20161l18-6v26l-18%206z%22%2F%3E%3Cpath%20d%3D%22M250%20104l70-25%2072%2026M0%20190H640%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E","premium":true},"madinah":{"name":"Madinah Serenity","description":"Groene koepel & koper","colors":["#205b43","#b68b5c","#eef3eb","#fcfdf8","#101e19","#1c3429"],"art":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20640%20220%22%20fill%3D%22none%22%3E%3Cg%20stroke%3D%22%23c6a77a%22%20stroke-width%3D%221.6%22%3E%3Cpath%20d%3D%22M0%20198H640M0%20208H640M74%20198v-49q0-24%2025-42%2025%2018%2025%2042v49m9%200v-49q0-24%2025-42%2025%2018%2025%2042v49m295%200v-49q0-24%2025-42%2025%2018%2025%2042v49m9%200v-49q0-24%2025-42%2025%2018%2025%2042v49%22%2F%3E%3Cpath%20d%3D%22M208%20198V147h224v51M250%20147v-15c0-23%2023-38%2070-67%2047%2029%2070%2044%2070%2067v15%22%20fill%3D%22%232b8060%22%2F%3E%3Cpath%20d%3D%22M320%2065V46m-4-6a6%206%200%201%200%208%207%206%206%200%200%201-8-7zM274%20145V124q0-16%2046-53M366%20145V124q0-16-46-53M320%2075v70M305%20198v-28l15-14%2015%2014v28%22%2F%3E%3Cpath%20d%3D%22M207%20147V79l-5-7%209-6V42l-4-6%207-7%207%207-4%206v24l9%206-5%207v68m-16-53h18M419%20147V79l-5-7%209-6V42l-4-6%207-7%207%207-4%206v24l9%206-5%207v68m-16-53h18M214%2029V19M426%2029V19%22%2F%3E%3Cpath%20d%3D%22M26%20198V125l-8-8%2012-13V72l-5-6%208-11%208%2011-5%206v32l12%2013-8%208v73m-16-45h18M599%20198V125l-8-8%2012-13V72l-5-6%208-11%208%2011-5%206v32l12%2013-8%208v73m-16-45h18%22%2F%3E%3Cpath%20d%3D%22M0%20214H640%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E","premium":true}};
const DisplayBoard=customElements.get('noorhub-wall-board');
PREMIUM_THEMES.hijaz={name:'Hijaz Sands',description:'Duinen, ivoor en zacht brons',colors:['#704323','#b88a52','#f5ebdd','#fffaf1','#1e1714','#30241e'],art:DisplayBoard.studio.scene('hijaz',false)};
Object.assign(THEME_PALETTES,PREMIUM_THEMES);
const isPremium=id=>Object.hasOwn(PREMIUM_THEMES,id);
const THEME_DEFAULT={preset:'emerald',mode:'light',...Object.fromEntries(THEME_KEYS.map((k,i)=>[k,THEME_PALETTES.emerald.colors[i]]))};
function cleanTheme(raw){const t={...THEME_DEFAULT};if(!raw||typeof raw!=='object')return t;if(raw.preset==='custom'||Object.hasOwn(THEME_PALETTES,raw.preset))t.preset=raw.preset;if(['light','dark','auto','sun'].includes(raw.mode))t.mode=raw.mode;for(const k of THEME_KEYS)if(typeof raw[k]==='string'&&/^#[a-fA-F0-9]{6}$/.test(raw[k]))t[k]=raw[k].toLowerCase();return t;}
function themeColors(t){return (t.preset==='custom'||isPremium(t.preset))?Object.fromEntries(THEME_KEYS.map(k=>[k,t[k]])):Object.fromEntries(THEME_KEYS.map((k,i)=>[k,THEME_PALETTES[t.preset].colors[i]]));}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hex=arr=>'#'+arr.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('');
const blend=(a,b,t)=>hex(rgb(a).map((x,i)=>x*(1-t)+rgb(b)[i]*t));
const lum=h=>rgb(h).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
const onColor=bg=>contrast('#ffffff',bg)>=contrast('#101010',bg)?'#ffffff':'#101010';
function readable(fg,bg){if(contrast(fg,bg)>=4.5)return fg;const end=contrast('#ffffff',bg)>=contrast('#000000',bg)?'#ffffff':'#000000';for(let i=1;i<=20;i++){const c=blend(fg,end,i/20);if(contrast(c,bg)>=4.5)return c;}return end;}
function palette(t,systemDark){const c=themeColors(t),dark=t.mode==='dark'||(['auto','sun'].includes(t.mode)&&systemDark),bg=dark?c.dark_bg:c.light_bg,card=dark?c.dark_card:c.light_card;
 const surface=base=>{const text=readable(dark?'#edf0ef':'#233c34',base),candidate=blend(base,text,.045),soft=contrast(text,candidate)>=4.5?candidate:base,line=blend(base,text,.16),note=blend(base,c.accent,.09);return {text,muted:readable(blend(text,base,.33),base),soft,line,'primary-ink':readable(c.primary,base),'accent-ink':readable(c.accent,base),note,'note-text':readable(text,note)};};
 const page=surface(bg),inside=surface(card);let sidebar=blend(c.primary,'#07110f',.42);while(contrast('#ffffff',sidebar)<7)sidebar=blend(sidebar,'#07110f',.12);const sideText='#ffffff',heroCandidate=blend(sidebar,c.primary,.24),heroEnd=contrast(sideText,heroCandidate)>=5.5?heroCandidate:sidebar,hover=blend(c.primary,onColor(c.primary),.08),sideActive=blend(sidebar,sideText,.12);
 const v={...page,scheme:dark?'dark':'light',bg,card,primary:c.primary,accent:c.accent,sidebar,'side-text':sideText,'side-muted':readable(blend(sideText,sidebar,.24),sidebar),'side-active':sideActive,'side-accent':readable(c.accent,sidebar),'hero-end':heroEnd,'hero-muted':readable(sideText,heroEnd),'hero-accent':readable(c.accent,heroEnd),'hero-ring':c.accent+'38','hero-ring-faint':c.accent+'16','on-primary':readable(onColor(c.primary),c.primary),'on-accent':readable(onColor(c.accent),c.accent),'primary-hover':hover,'on-primary-hover':readable(onColor(hover),hover),'switch-off':blend(card,inside.text,.33),shadow:dark?'#00000030':'#172c2210',warning:readable('#a66a30',card),danger:readable('#ad443d',card),'error-bg':'#9e382f','card-tint':blend(card,c.primary,.07),'legacy-radius':'16px'};
 const accentAction=contrast(c.primary,card)<2&&contrast(c.accent,card)>contrast(c.primary,card);
 v.action=accentAction?c.accent:c.primary;
 v['on-action']=v[accentAction?'on-accent':'on-primary'];
 v['control-ink']=readable(blend(inside['primary-ink'],inside.text,.55),inside.soft);
 v['card-note-accent']=readable(c.accent,inside.note);
 // Calendar and goal artwork share a night sky. Keep labels readable even on the lighter agenda rows.
 const sky=dark?blend(heroEnd,sidebar,.65):heroEnd;
 const wash=blend(sky,sideText,.045);
 const accent=readable(blend(c.accent,sideText,.16),wash);
 v['scene-bg']=sky;
 v['scene-wash']=wash;
 v['scene-muted']=readable(blend(sideText,sky,.21),wash);
 v['scene-accent']=accent;
 v['scene-on-accent']=readable(onColor(accent),accent);
 v['scene-shade']=blend(sky,'#000000',.35);
 v.scrim=v['scene-shade']+'d9';
 v['scene-ridge']=blend(sky,accent,.37);
 v['scene-haze']=blend(sky,accent,.6);
 v['scene-dusk']=blend(sky,'#000000',.18);
 v['scene-shadow']=blend(sky,'#000000',.53);
 v['scene-light']=blend(sky,accent,.24);
 v['scene-tone']=blend(sky,c.primary,.48);
 v['scene-glow']=blend(accent,sideText,.55);
 for(const [k,val] of Object.entries(inside))v['card-'+k]=val;
 if(t.preset==='hijaz'){
  const fg=dark?'#f9eedc':'#392b22',muted=dark?'#d4bea4':'#6a5342';
  Object.assign(v,{text:readable(fg,bg),muted:readable(muted,bg),'card-text':readable(fg,card),'card-muted':readable(muted,card),
    sidebar:dark?'#261c17':'#ead7bd','side-text':fg,'side-muted':muted,'side-active':dark?'#493529':'#fffaef','side-accent':dark?'#eac18b':'#704323',
    'hero-muted':muted,'hero-accent':dark?'#eac18b':'#704323','hero-end':dark?'#261c17':'#ead7bd',
    ornament:'url("'+DisplayBoard.studio.scene('hijaz',dark)+'")'});
  if(dark&&c.primary==='#704323')Object.assign(v,{action:'#eac18b','on-action':'#302016',accent:'#d6a368','on-accent':'#302016'});
 }
 return v;
}

// Pack dashboard cards in reading order without detaching focused controls or media players.
class NoorHubModuleGrid extends HTMLElement {
 connectedCallback(){
  this.wide=window.matchMedia('(min-width:591px)');
  this.wide.addEventListener('change',this.pack);
  this.sizes=new ResizeObserver(this.schedule);
  for(const card of this.children)this.sizes.observe(card,{box:'border-box'});
  // The panel packs once the cards and expanded editors are in place.
  this.toggleAttribute('data-packed',this.wide.matches);
 }
 disconnectedCallback(){
  this.sizes?.disconnect();
  this.wide?.removeEventListener('change',this.pack);
  cancelAnimationFrame(this.frame);
 }
 schedule=()=>{
  cancelAnimationFrame(this.frame);
  this.frame=requestAnimationFrame(this.pack);
 };
 pack=()=>{
  if(!this.isConnected)return;
  this.toggleAttribute('data-packed',this.wide.matches);
  if(!this.wide.matches)return;
  const heights=[0,0],gap=parseFloat(getComputedStyle(this).columnGap);
  const cards=Array.from(this.children,card=>[card,card.getBoundingClientRect().height]);
  for(const [card,height] of cards){
   const full=card.classList.contains('full');
   const column=!full && heights[1]<heights[0]?1:0;
   const top=full?Math.max(...heights):heights[column];
   card.toggleAttribute('data-second-column',column===1);
   card.style.setProperty('--tile-top',top+'px');
   heights[column]=top+height+gap;
   if(full)heights[1]=heights[0];
  }
  this.style.setProperty('--packed-height',Math.max(0,Math.max(...heights)-gap)+'px');
 };
}
if(!customElements.get('noorhub-module-grid'))customElements.define('noorhub-module-grid',NoorHubModuleGrid);

// Each open dashboard controls its own players. An adhan never requests
// microphone access, reports listening activity or sends commands to other apps.
class AdhanPause {
 constructor(host){
  this.host=host;
  this.saved=new Map();
  this.last=0;
  document.addEventListener('visibilitychange',this.wake);
  window.addEventListener('pageshow',this.wake);
 }
 connect(connection){
  if(this.connection===connection)return;
  this.unsubscribe?.();
  this.unsubscribe=null;
  this.connection=connection;
  if(!connection?.subscribeMessage)return;
  connection.subscribeMessage(event=>{
   if(this.connection===connection)this.start(event.started_at,event.now);
  },{type:'noorhub/adhan_pause'}).then(stop=>{
   if(this.connection===connection)this.unsubscribe=stop;
   else stop();
  }).catch(()=>{}); // The next dashboard read also carries the original start.
 }
 get active(){return !!this.until;}
 sources(){
  const p=this.host,media=new Set(p.shadowRoot.querySelectorAll('audio'));
  for(const card of p.cards.values()){
   if(card.ui?.audio)media.add(card.ui.audio);
   if(card.practice?.audio)media.add(card.practice.audio);
  }
  for(const widget of p.duaPlayer.widgets.values())media.add(widget.ui.audio);
  for(const voice of p.shadowRoot.querySelectorAll('noorhub-suhoor-voice')){
   const audio=voice.shadowRoot?.querySelector('audio');
   if(audio)media.add(audio);
  }
  if(p.journey?.audio)media.add(p.journey.audio);
  if(p.kidsCourse?.audio)media.add(p.kidsCourse.audio);
  if(p.demoAlarmPlayer)media.add(p.demoAlarmPlayer);
  return media;
 }
 start(stamp,serverNow){
  const at=Date.parse(stamp),now=Date.parse(serverNow)||Date.now();
  if(!this.host.isConnected||!Number.isFinite(at)||at<=this.last||at>now+5000)return;
  this.last=at;
  const remaining=300000-Math.max(0,now-at);
  if(remaining<=0)return;
  this.until=Date.now()+remaining;
  this.host.livePlayer.pauseForAdhan();
  this.host.radio.pauseForAdhan();
  for(const audio of this.sources())this.pause(audio);
  // An idle screen has nothing to resume. Leave its controls alone.
  if(this.saved.size||this.host.livePlayer.adhanChannel||this.host.radio.adhanStation)this.wake();
  else this.reset();
 }
 pause(audio){
  if(!this.active||audio.paused||audio.ended||audio.error)return;
  if(!this.saved.has(audio)){
   const controller=new AbortController();
   this.saved.set(audio,{src:audio.src,controller});
   const cancel=()=>{controller.abort();this.saved.delete(audio);};
   for(const event of ['emptied','ended','error','play','seeking'])
    audio.addEventListener(event,cancel,{signal:controller.signal});
  }
  audio.pause();
 }
 wake=()=>{
  if(!this.active)return;
  clearTimeout(this.timer);
  const remaining=this.until-Date.now();
  if(remaining>0){this.timer=setTimeout(this.wake,remaining);return;}
  this.until=0;
  const current=this.sources(),p=this.host;
  for(const [audio,{src,controller}] of this.saved){
   controller.abort();
   if(!current.has(audio)||!src||audio.src!==src||!audio.paused||audio.ended||audio.error)continue;
   audio.play().then(()=>p.trackListening(audio,'listen')).catch(error=>{
    if(error.name!=='AbortError'&&p.isConnected)p.toast('Tik op Afspelen om verder te luisteren.',true);
   });
  }
  this.saved.clear();
  p.livePlayer.resumeAfterAdhan();
  p.radio.resumeAfterAdhan();
 };
 reset(){
  clearTimeout(this.timer);
  this.until=0;
  for(const entry of this.saved.values())entry.controller.abort();
  this.saved.clear();
  if(this.host.radio.adhanStation)this.host.radio.cancel();
 }
 destroy(){
  this.connect(null);
  this.reset();
  document.removeEventListener('visibilitychange',this.wake);
  window.removeEventListener('pageshow',this.wake);
 }
}

class NoorHubPanel extends HTMLElement {
 get audioPlayer(){return RecitationPlayer;}
 constructor(){super();this.attachShadow({mode:'open'});this.page='home';this.calendarView={};this.radio=new RadioPlayer(this,key=>tr(key,this.locale));this.listening=new Listening(this,key=>tr(key,this.locale),esc,VERSE_CHAPTERS);this.tvCast=new TvCast(this,LIVE_CHANNELS);this.livePlayer=new LivePlayer(this,LIVE_CHANNELS,key=>tr(key,this.locale));this.duaPlayer=new DuaPlayer(this,RecitationPlayer,key=>tr(key,this.locale));this.profilesUI=new ProfileUI(this,key=>tr(key,this.locale),esc);this.step=0;this.data=null;this.cards=new Map();this.cardObservers=[];this.locale='nl';this.busy=false;this.demo=false;this.themeDraft=null;this.themeMedia=null;this.duaQuery='';this.duaFilter='all';this.dhikrPeriod=7;this.resetZakat();}
 set hass(value){const previous=this._hass;this._hass=value;this.listenFamily();
  if(previous?.dockedSidebar!==value?.dockedSidebar)this.syncHaSidebar();
  if(!this.demo&&this.cards?.has(3)&&(this.data?.quran_players||[]).some(id=>{
   const changed=target=>previous?.states?.[target]!==value?.states?.[target];
   if(changed(id))return true;
   const attrs=value?.states?.[id]?.attributes;
   const members=attrs?.group_members||attrs?.entity_id;
   return Array.isArray(members)&&members.some(changed);
  }))this.refreshQuranState();
  if(this.isConnected&&!this.data&&!this.loading&&!this.readFailed)this.load();this.updateCards();}
 connectedCallback(){
  this.adhanPause=new AdhanPause(this);
  this.listening.mount();
  this.kidsCourse=new KidsCourse(this);
  this.journey=new QuranJourney(this,VERSE_CHAPTERS,calendarContext,ramadanMonth,tafsirSource,fetchTafsir,localizeTree,tr);
  this.prayerClock=new PrayerClock(this,'noorhub-clock-'+(this.demo?'demo':this._hass?.user?.id||'local'),()=>this.updatePrayerClock());
  this.menuKey='noorhub-compact-menu-'+(this.demo?'demo':this._hass?.user?.id||'local');
  try{this.menuCompact=localStorage.getItem(this.menuKey)==='1';}catch{this.menuCompact=false;}
  this.shadowRoot.innerHTML=`<style>${CSS}${this.goals.css}${Listening.css}</style><div id="connection" role="status" hidden></div><div class="main connecting" id="screen"><p>NOORHUB · Laden…</p></div><div class="toast" role="status" id="toast"></div>`;this.shadowRoot.addEventListener('click',this.handleClick);this.shadowRoot.addEventListener('click',this.calendarClick);this.shadowRoot.addEventListener('submit',this.calendarSubmit);this.listenFamily();this.shadowRoot.addEventListener('submit',this.submitVerse);this.shadowRoot.addEventListener('submit',this.submitFamily);this.shadowRoot.addEventListener('change',this.handleChange);this.shadowRoot.addEventListener('input',this.handleInput);this.shadowRoot.addEventListener('keydown',this.kahfKeydown);this.motionMedia=window.matchMedia('(prefers-reduced-motion: reduce)');this.motionMedia.addEventListener('change',this.syncMotion);this.themeMedia=window.matchMedia('(prefers-color-scheme: dark)');this.themeMedia.addEventListener('change',this.themeSystemChange);this.clockTimer=setInterval(()=>this.updateLive(),1000);this.poll=setInterval(()=>this.load(true),30000);this.mailbox=new Mailbox(this,(action,data)=>this.demo?this.demoFeedback(action,data):this._hass.callWS({type:'noorhub/feedback',action,data}),key=>tr(key,this.locale));this.shadowRoot.addEventListener('click',this.usageVisit);this.shadowRoot.addEventListener('click',this.moduleVisit,true);if(this._hass||this.demo)this.load();}
 disconnectedCallback(){this.listening.unmount();this.kidsCourse?.close();this.pauseConnectionChecks();this.radio.connectionLost();this.adhanPause?.destroy();this.resetBillingUI();this.goals.close();this.duaPlayer.reset();clearTimeout(this.retryRead);this.cancelRead?.();this.journey?.destroy();this.profilesUI.close();this.tvCast.reset();this.livePlayer.close();this.prayerClock?.destroy();this.radio.stop();this.mailbox?.stop();this.shadowRoot.removeEventListener('click',this.usageVisit);this.shadowRoot.removeEventListener('click',this.moduleVisit,true);this.stopDemoAlarm();this.motionMedia?.removeEventListener('change',this.syncMotion);this.themeMedia?.removeEventListener('change',this.themeSystemChange);clearInterval(this.clockTimer);clearInterval(this.poll);clearTimeout(this.familyTimer);clearTimeout(this.toastTimer);this.shadowRoot.removeEventListener('click',this.handleClick);this.shadowRoot.removeEventListener('click',this.calendarClick);this.shadowRoot.removeEventListener('submit',this.calendarSubmit);this.unsubscribeFamily?.();this.unsubscribeFamily=null;this.familyConnection=null;this.shadowRoot.removeEventListener('submit',this.submitVerse);this.shadowRoot.removeEventListener('submit',this.submitFamily);this.shadowRoot.removeEventListener('change',this.handleChange);this.shadowRoot.removeEventListener('input',this.handleInput);this.shadowRoot.removeEventListener('keydown',this.kahfKeydown);this.clearCards();}
 clearCards(){this.kidsCourse?.close();this.oliveRoute.destroy();this.previewResize?.disconnect();this.previewResize=null;this.bannerObserver?.disconnect();this.ramadanNight?.destroy();this.ramadanNight=null;this.prayerSky?.destroy();this.prayerSky=null;this.scoreReading=null;for(const o of this.cardObservers)o.disconnect();this.cardObservers=[];this.cards.clear();this.hadithLibrary=null;}
 syncProfile(){
  const member=this.data?.household?.active;
  if(!member||member===this.visibleMember)return;
  const previous=this.visibleMember;
  this.goals.close();this.goals.selected={};this.goals.filter="";this.goals.expanded={};
  this.visibleMember=this.member=member;
  try{localStorage.setItem('noorhub-profile-'+(this._hass?.user?.id||'demo'),member);}catch{}
  const clockKey='noorhub-clock-'+(this.demo?'demo':this._hass?.user?.id||'local')+(member==='self'?'':'-'+member);
  if(this.prayerClock&&this.prayerClock.key!==clockKey){
   this.prayerClock.destroy();
   this.prayerClock=new PrayerClock(this,clockKey,()=>this.updatePrayerClock());
  }
  if(!previous)return;
  this.adhanPause?.reset();
  this.listening.close();
  this.listening.shared=null;
  this.profilesUI.reading=this.profilesUI.lastReading=this.profilesUI.demoLast=null;
  this.radio.cancel();
  this.resetBillingUI();
  this.kidsCourse?.close();this.journey?.close();this.profilesUI.close();this.tvCast.reset();this.livePlayer.close(false);this.quizPeriod='week';
  this.shadowRoot.querySelector('noorhub-family-quiz')?.remove();
  this.resetZakat();this.guideState={};this.sierahOpen=false;this.sierahFilter='all';this.sierahQuery='';this.adhkarPeriod=null;
  this.themeDraft=null;this.calendarView={};this.verseEdit=null;this.verseBefore=null;
  this.ayahBeforeSettings=this.resumeAyah=this.studioAyah=null;
  this.modulePosition=null;
  this.shadowRoot.querySelector('noorhub-feedback[data-installed]')?.remove();
  this.duaPlayer.reset();this.duaQuery='';this.duaFilter='all';this.sourceReaders={};this.adhkarPeriod=null;this.showAdhkarPrayers=false;this.liveSettingsOpen=false;
  if(this.page==='module_settings')this.page=this.moduleReturn||'modules';
 }
 async selectMember(member){
  if(this.busy||this.loading||!Object.hasOwn(this.data.household.members,member)){this.render();return;}
  const old=this.member;
  this.member=member;
  this.busy=true;
  try{this.data=await this.request('select_profile',null);this.syncLocale();this.render();}
  catch(e){this.member=old;this.render();this.toast(e.message,true);}
  finally{this.busy=false;}
 }
 syncLocale(){this.tvTimeReceived=Date.now();this.syncProfile();const nextLocale=chooseLocale(this.data?.settings?.language,this._hass?.language);if(this.locale!==nextLocale)this.sierahQuery='';this.locale=nextLocale;this.setAttribute('lang',this.locale);this.setAttribute('dir',RTL.has(this.locale)?'rtl':'ltr');window.NoorHubI18n.language=this.locale;window.NoorHubI18n.timezone=this.data?.timezone||'Europe/Amsterdam';if(this.demo){document.documentElement.lang=this.locale;document.documentElement.dir=RTL.has(this.locale)?'rtl':'ltr';}}
 profilePreferences(){const p=this.data.personal||{};
  return this.toggle('Fonetische weergave','Lees de Arabische tekst ook in Latijnse letters, onder meer in Ayah of the Day, Hifz, Dua en Dhikr.','pref:phonetic',!!p.phonetic)
   +(this.data.legacy_available?this.button('Gedeelde voortgang overnemen','claim_legacy'):'');}
 privateProfileTools(){
  const data=this.data;
  const record={schema:2,household_preferences:data.household?.preferences||{},household_scores:data.household?.own_scores||data.household?.today_scores||{},personal:data.personal,source_marks:data.source_marks||{},adhkar_sessions:data.adhkar_sessions||{},sierah_marks:data.sierah_marks||{},sierah_bookmark:data.sierah_bookmark??null};
  const json=encodeURIComponent(JSON.stringify(record,null,2));
  return `<details><summary>Mijn privégegevens beheren</summary><div class="vstack"><a href="data:application/json;charset=utf-8,${attr(json)}" download="noorhub-profiel.json">Mijn profiel downloaden</a>${this.button('Mijn profiel wissen','erase_profile')}</div></details>`;
 }
 pastDays(count,day){const time=Date.parse(day+'T00:00:00Z');return Array.from({length:count},(_,i)=>new Date(time-i*86400000).toISOString().slice(0,10));}
 languageChoice(where){const value=this.data.settings.language||'auto';return `<div class="language-choice"><label for="language-${where}">Taal</label><select id="language-${where}" data-field="language" data-i18n-skip><option value="auto" ${value==='auto'?'selected':''}>${esc(tr('Automatisch (apparaat)',this.locale))}</option>${Object.entries(LANGS).map(([id,name])=>`<option value="${id}" ${value===id?'selected':''}>${esc(name)}</option>`).join('')}</select></div>`;}
 now(){return new Date();}
 time(value){const d=new Date(value||NaN);return isNaN(d)?'—':new Intl.DateTimeFormat(this.locale,{hour:'2-digit',minute:'2-digit',hourCycle:'h23',calendar:'gregory',timeZone:this.data?.timezone||'Europe/Amsterdam'}).format(d);}
 localDay(value){const date=new Date(value||NaN);return isNaN(date)?'':new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:this.data?.timezone||'Europe/Amsterdam'}).format(date);}
 date(value){return new Intl.DateTimeFormat(this.locale,{weekday:'long',day:'numeric',month:'long',calendar:'gregory',timeZone:this.data?.timezone||'Europe/Amsterdam'}).format(value);}
 next(names=PRAYERS){return this.data.events.find(e=>names.includes(e.name)&&Date.parse(e.start)>=this.now().getTime());}
 today(name){return this.data.events.find(e=>e.name===name&&this.localDay(e.start)===this.localDay(this.now()));}
 upcoming(name){return this.next([name]);}
 delta(value){const sec=Math.max(0,Math.ceil((Date.parse(value)-this.now().getTime())/1000));if(!value||!Number.isFinite(sec))return '—';return `${String(Math.floor(sec/3600)).padStart(2,'0')}:${String(Math.floor(sec%3600/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;}
 entitled(id){return !!this.data.license?.allowed_modules.includes(id);}
 enabled(id){
  if(id===28)return this.entitled(id)&&!!this.data.screen_time?.visible&&(this.data.screen_time.enabled||this.profilesUI.admin&&this.data.settings.modules.includes(id));
  return this.entitled(id)&&this.data.settings.modules.includes(id);}
 goals=new LearningGoals(this,tr);
 banners=new ModuleBanners();
 nightPlanner=new Tahajjud(this,tr,esc);
 fastingPlanner=new FastingPlanner(this,tr,esc);
 oliveRoute=new OliveRoute(this,tr,esc);
 paidVisuals(license=this.data?.license){
  return ['plus','family'].includes(license?.plan)&&!['expired','invalid','basic'].includes(license.status);
 }
 visual(key,data=this.data){
  const value=data.settings[key]??VISUAL_DEFAULTS[key];
  return (this.paidVisuals(data.license)||INCLUDED_LAYOUTS.has(key))&&Object.hasOwn(DISPLAY_OPTIONS[key],value)?value:'classic';
 }
 classicVisuals(){return {module_banner:'classic',...VISUAL_DEFAULTS};}
 limitVisuals(data){
  if(!this.paidVisuals(data.license))data.settings.card_motion='off';
  for(const key of Object.keys(DISPLAY_OPTIONS))data.settings[key]=this.visual(key,data);
 }
 validateVisuals(patch,license){
  if(Object.hasOwn(patch,'card_motion')){
   if(!this.paidVisuals(license))throw Error(tr('Voor deze functie is Plus of Family nodig',this.locale));
   if(!Object.hasOwn(CARD_MOTION,patch.card_motion))throw Error(tr('Ongeldige weergave',this.locale));
  }
  if(Object.hasOwn(patch,'tahajjud_plan')){
   const plan=patch.tahajjud_plan;
   if(!plan||typeof plan!=='object'||Array.isArray(plan)||Object.keys(plan).length&&(!this.paidVisuals(license)||!Tahajjud.valid(plan)))throw Error(tr('Ongeldige nachtindeling',this.locale));
  }
  for(const [key,options] of Object.entries(DISPLAY_OPTIONS)){
   if(Object.hasOwn(patch,key)&&(!Object.hasOwn(options,patch[key])||!this.paidVisuals(license)&&!INCLUDED_LAYOUTS.has(key)&&patch[key]!=='classic'))throw Error(tr('Deze weergave vereist Plus of Family.',this.locale));
  }
 }
 moduleViews(){
  const paid=this.paidVisuals();
  const intro=paid?'Kies Basic voor een rustige kaart. Je keuze geldt alleen voor dit profiel.':'Inbegrepen weergaven kun je direct kiezen. Bekijk de andere stijlen gratis als voorbeeld.';
  const modules=Object.keys(DISPLAY_MODULES).map(id=>this.module(Number(id))).filter(Boolean);
  if(!modules.length)return '';
  return `<section class="card module-views" id="module-views" tabindex="-1" aria-labelledby="module-views-title" data-i18n-skip>
   <div class="cardhead"><h3 id="module-views-title">${esc(tr('Moduleweergaven',this.locale))}</h3>${paid?'<span class="tag">Plus &amp; Family</span>':''}</div>
   <p class="muted">${esc(tr(intro,this.locale))}</p>
   ${modules.map(([id,name])=>this.visualOptions(DISPLAY_MODULES[id],name)).join('')}
   ${!paid&&this.profilesUI.admin?this.button(tr('Bekijk abonnementen',this.locale),'page','subscription','small'):''}
  </section>`;
 }
 visualOptions(key,moduleTitle=''){
  const header=key==='module_banner',included=INCLUDED_LAYOUTS.has(key),paid=this.paidVisuals();
  const editable=paid||included;
  const current=header?this.bannerDraft:this.visual(key);
  const title=moduleTitle||(header?'Moduleheaders':'Kaartweergave');
  const previewId=moduleTitle?'layout-preview-'+key:'layout-preview';
  const samples=!header&&!editable;
  const choices=Object.entries(DISPLAY_OPTIONS[key]).map(([value,label])=>{
   const locked=!editable&&(value!=='classic'||Object.hasOwn(PLANNER_PREVIEWS,key));
   if(samples&&locked)return `<button type="button" class="btn" data-action="visual_preview" data-display="${key}" data-value="${value}"
     aria-expanded="false" aria-controls="${previewId}" aria-label="${esc(tr('Voorbeeld',this.locale))} · ${esc(tr(label,this.locale))} · Plus">
     <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.5"/></svg>
     <span>${esc(tr(label,this.locale))}</span>${moduleTitle?'':'<small>Plus</small>'}</button>`;
   return `<button type="button" class="btn" data-action="visual_choice" data-display="${key}" data-value="${value}" aria-pressed="${current===value}">
    <span>${esc(tr(label,this.locale))}</span>${locked?'<small>Plus</small>':''}</button>`;
  }).join('');
  return `<section class="display-options" data-i18n-skip>
   <div class="row split"><h4>${esc(tr(title,this.locale))}</h4>${included?`<span class="tag">${esc(tr('Inbegrepen',this.locale))}</span>`:moduleTitle&&(paid||!Object.hasOwn(PLANNER_PREVIEWS,key))?'':'<span class="tag">Plus &amp; Family</span>'}</div>
   ${header?`<div class="card module-card banner-sample" aria-hidden="true">${this.moduleHeading(3,'Quran Studio',tr('Koran',this.locale),ICONS[3],'')}</div>`:''}
   <div class="display-choices" role="group" aria-label="${esc(tr(title,this.locale))}">${choices}</div>
   ${header?`<p class="muted">${esc(tr('Eén stijl voor alle modules van dit profiel.',this.locale))}</p>`:''}
   ${editable&&!header?this.selectedLayoutPreview(key,current,previewId,!!moduleTitle):''}
   ${samples?`<figure id="${previewId}" class="layout-preview" hidden>
    <figcaption class="row split"><strong role="status"></strong>${this.button(tr('Sluiten',this.locale),'visual_close','','small')}</figcaption>
    <div class="layout-sample" data-layout="${key}" inert></div>
   </figure>`:''}
   ${editable?'':`<div class="row split layout-footer"><small aria-live="polite">${moduleTitle?'':esc(tr(header?'Voorbeeld bekijken is gratis. Opslaan kan met Plus of Family.':'Kies een Plus-weergave voor een voorbeeld. Klassiek blijft actief.',this.locale))}</small>${!moduleTitle&&this.profilesUI.admin?this.button(tr('Bekijk abonnementen',this.locale),'page','subscription','small'):''}</div>`}
  </section>`;
 }
 selectedLayoutPreview(key,value,id,withHeader){
  const caption=tr(key==='calendar_layout'?'Voorbeeld':'Voorbeelddata',this.locale);
  const label=tr(DISPLAY_OPTIONS[key][value],this.locale);
  const sample=`<div class="layout-sample" data-layout="${key}" inert></div>`;
  let body=sample;
  if(withHeader&&(key!=='hadith_layout'||value==='classic')&&value!=='lake'&&value!=='lanterns'){
   const [number,name,category]=this.data.modules.find(([n])=>DISPLAY_MODULES[n]===key);
   const header=this.moduleHeading(number,tr(name,this.locale),tr(category,this.locale),ICONS[number],'');
   body=`<div class="card module-card layout-card" inert>${header}${sample}</div>`;
  }
  return `<details class="layout-preview" id="${id}" data-selected-layout="${value}" open>
   <summary>${esc(caption)} · ${esc(label)}</summary>${body}
  </details>`;
 }
 async mountLibrary(node,layout,preview=false,fallback=false){
  if(!preview&&!fallback&&layout!==this.visual('hadith_layout'))return;
  const load=async file=>{
   if(this.demo&&window.NOORHUB_DEMO_LOAD)await window.NOORHUB_DEMO_LOAD(file);
   else await import(`./cards/${file}?v=${encodeURIComponent(this.data.version)}`);
  };
  if(this.demo&&!window.NOORHUB_HADITH_EXPORT)await load('hadeeth-dag-card-v2.js');
  if(!customElements.get('noorhub-hadith-library'))await load('hadith-library.js');
  if(layout!=='classic'&&!customElements.get('noorhub-hadith-views'))await load('hadith-views.js');
  if(!node.isConnected||node.firstElementChild||preview&&node.closest('[hidden]'))return;
  if(preview){
   const current=node.closest('details')?.dataset.selectedLayout||
    node.closest('.display-options')?.querySelector('[aria-expanded=true]')?.dataset.value;
   if(current!==layout)return;
  }
  const classic=layout==='classic';
  const library=document.createElement(classic?'noorhub-hadith-library':'noorhub-hadith-views');
  Object.assign(library,{preview,layout,phonetic:this.data.personal.phonetic});
  if(classic){
   styleEmbeddedCard(library);
   library.searchBox=topics=>searchBox(this.locale,topics,'all','','hadith');
  }
  if(!preview){
   this.hadithLibrary=library;
   library.onToggle=id=>this.change('hadith_favorite',id,false);
   library.onRead=(id,read)=>this.change('hadith_read',{id,read},false);
   library.favorites=this.data.personal.hadith_favorites||[];
   library.readHistory=this.data.personal.hadith_read||[];
   if(!classic){
    const header=node.closest('.module-card')?.querySelector('.module-head');
    const gear=header?.querySelector('.module-gear');
    if(gear){gear.slot='gear';library.append(gear)}
    library.onFallback=()=>{
     if(gear){gear.removeAttribute('slot');header.append(gear)}
     library.remove();
     this.mountLibrary(node,'classic',false,true);
    };
   }
  }
  node.append(library);
 }
 async dailyPreview(sample,value){
  const host=document.createElement('div');
  sample.replaceChildren(host);
  try{
   const tag=await this.loadCardClass(4);
   if(!host.isConnected)return;
   const card=document.createElement(tag);
   styleEmbeddedCard(card,{body:true,reading:true});
   card.lang=this.locale;
   card.dir=RTL.has(this.locale)?'rtl':'ltr';
   card.setConfig({language:this.locale,classic:value==='classic',preview:true});
   host.append(card);
  }catch{host.textContent=tr('Vertaling niet beschikbaar',this.locale);}
 }
 async readingPreview(sample,value,View){
  const lang=this.locale,host=document.createElement('div');
  sample.replaceChildren(host);
  try{
   const tag=await this.loadCardClass(19);
   if(!host.isConnected)return;
   const reading=await customElements.get(tag).journeyReading(0,lang,false);
   if(host.isConnected)View.preview(host,value,reading,key=>tr(key,lang));
  }catch{host.textContent=tr('Vertaling niet beschikbaar',lang);}
 }
 renderLayoutSample(sample,value){
  // A sample has no live player, planner, prayer clock or writable controls.
  const key=sample.dataset.layout;
  if(key==='calendar_layout'){
   sample.innerHTML=calendarMarkup(this,calendarContext(this),false,value);
   for(const node of sample.querySelectorAll('[data-cal-action]'))delete node.dataset.calAction;
  }else if(key==='hadith_layout')this.mountLibrary(sample,value,true);
  else if(key==='daily_hadith_layout')this.dailyPreview(sample,value);
  else if(key==='ramadan_layout')this.ramadanSample=RamadanNight.preview(sample,value,this,blend,key=>esc(tr(key,this.locale)));
  else if(key==='ayah_layout')this.readingPreview(sample,value,AyahManuscript);
  else if(key==='quran_layout')this.readingPreview(sample,value,StudioWindow);
  else if(key==='journey_layout')sample.innerHTML=this.journey.preview(value);
  else if(key==='hifz_layout')this.readingPreview(sample,value,HifzMadrassa);
  else if(key==='radio_layout')this.radio.preview(sample,value);
  else if(key==='jumua_layout'){
   sample.innerHTML=value==='olive'?this.oliveRoute.markup(true):this.oliveRoute.classicPreview();
  }
  else if(key==='fasting_layout'){
   sample.innerHTML=this.fastingPlanner.preview(value);
  }
  else if(key==='tahajjud_layout'){
   sample.innerHTML=value==='sanctuary'?this.nightPlanner.markup(true):
    '<dl data-night-window><dt>'+esc(tr('Start laatste derde van de nacht (Mawaqit)',this.locale))+'</dt><dd>02:07</dd><dt>Fajr</dt><dd>06:54</dd></dl><small>Europe/Amsterdam</small><p>'+esc(tr('Wekker',this.locale))+' — · —</p>';
  }
  else if(key==='prayer_layout'){
   sample.innerHTML=this.prayerTable(value,true);
   this.previewResize=PrayerSky.preview(sample,this,tr,LABEL);
  }
 }
 offersLayout(key){
  return this.page==='appearance'?Object.values(DISPLAY_MODULES).includes(key):
   this.page==='module_settings'&&DISPLAY_MODULES[this.settingsModule]===key;
 }
 toggleLayoutPreview(button){
  const section=button.closest('.display-options'),figure=section?.querySelector('.layout-preview');
  if(!figure||this.paidVisuals())return;
  const sample=figure.querySelector('.layout-sample'),key=sample.dataset.layout;
  if(!this.offersLayout(key))return;
  const previous=section.querySelector('[aria-expanded="true"]');
  const hint=section.querySelector('.layout-footer small');
  // The other samples can stay open while the sun arc tracks its own width.
  if(key==='prayer_layout'){
   this.previewResize?.disconnect();
   this.previewResize=null;
  }
  sample.replaceChildren();
  previous?.setAttribute('aria-expanded','false');
  figure.hidden=true;
  section.onkeydown=null;
  if(button===previous||button.dataset.action!=='visual_preview'){
   hint.textContent=this.page==='appearance'?'':tr('Kies een Plus-weergave voor een voorbeeld. Klassiek blijft actief.',this.locale);
   if(button.dataset.action==='visual_close')previous?.focus({preventScroll:true});
   return;
  }
  const value=button.dataset.value;
  if(!Object.hasOwn(DISPLAY_OPTIONS[key],value))return;
  // Only render inside this inert sample. Leave the live card, drafts and saved settings alone.
  const title=tr(DISPLAY_OPTIONS[key][value],this.locale);
  hint.textContent=tr(LAYOUT_HINTS[value],this.locale);
  figure.querySelector('strong').textContent=tr(key==='calendar_layout'?'Voorbeeld':'Voorbeelddata',this.locale)+' · '+title;
  figure.hidden=false;
  button.setAttribute('aria-expanded','true');
  this.renderLayoutSample(sample,value);
  section.onkeydown=event=>{
   if(event.key!=='Escape')return;
   event.stopPropagation();
   this.toggleLayoutPreview(figure.querySelector('[data-action="visual_close"]'));
  };
 }
 async chooseVisual(key,value){
  if(!Object.hasOwn(DISPLAY_OPTIONS,key)||!Object.hasOwn(DISPLAY_OPTIONS[key],value))return;
  if(key==='module_banner'&&this.page==='appearance'&&this.themeDraft){
   this.bannerDraft=value;
   this.render();
  }else if((this.paidVisuals()||INCLUDED_LAYOUTS.has(key))&&this.offersLayout(key)){
   if(this.visual(key)!==value)await this.change('configure',{[key]:value});
   else{
    const preview=this.shadowRoot.querySelector(`[data-layout="${key}"]`)?.closest('details.layout-preview');
    if(preview)preview.open=true;
   }
  }
  this.shadowRoot.querySelector(`[data-display="${key}"][data-value="${value}"]`)?.focus({preventScroll:true});
 }
 themeAllowed(id){return (id!=='custom'&&!isPremium(id))||!!this.data.license?.allowed_themes?.includes(id);}
 themeForPlan(raw,allowed){let t=cleanTheme(raw);if(!allowed.includes(t.preset))t={...THEME_DEFAULT,mode:t.mode};return {...t,...themeColors(t)};}
 validPlanTheme(t,allowed){if(!allowed.includes(t.preset))return false;const colors=themeColors(t);return allowed.includes('custom')||THEME_KEYS.every(k=>typeof t[k]==='string'&&t[k].toLowerCase()===colors[k]);}
 planName(plan){return this.data.license?.plans[plan]?.name||'Basic';}
 module(id){return this.data.modules.find(m=>m[0]===id);}
 alarmTargets(kind){return this.speakerIds(kind);}
 wakeLine(key){
  return `<p class="muted">Wekker <span data-live="${key}"></span> · <span data-live="${key}-count"></span></p>`;
 }
 nightPreview(edit=false){
  const night=this.data.tahajjud_window;
  if(!night)return '<p class="muted" data-night-missing>Geen geldig nachtvenster met Fajr en wektijd beschikbaar.</p>';
  const when=iso=>esc(this.date(new Date(iso))+' · '+this.time(iso));
  const preview=edit?`<dt>${esc(tr(this.data.settings.tahajjud_enabled?'Volgende wektijd:':'Wekmoment',this.locale))}</dt><dd><strong>${when(night.wake)}</strong></dd>`:'';
  return `<dl data-night-window><dt>Start laatste derde van de nacht (Mawaqit)</dt><dd>${when(night.start)}</dd><dt>Fajr</dt><dd>${when(night.fajr)}</dd>${preview}</dl><small>${esc(this.data.timezone)}</small>`
   +(edit?'':this.wakeLine('tahajjud-wake'));
 }
 status(id){const d=this.data,s=d.settings;const calendar=d.fresh;if(!this.entitled(id))return ['Abonnement: '+this.planName(d.license.required_plan[id]),'off'];if(!this.enabled(id))return ['Uit','off'];if([1,2,10,14,17].includes(id)&&!calendar)return ['Moskee instellen','bad'];if(id===5&&!s.tvs.some(id=>stateOK(by(d,'tvs',id))))return ['TV selecteren','bad'];if(id===11&&!this.hasScene())return ['Scène selecteren','bad'];if(id===2||id===10){const kind=id===2?'suhoor':'tahajjud';if(s[kind+'_enabled']&&!this.alarmTargets(kind).length)return ['Audio instellen','bad'];}return ['Beschikbaar',''];}
 async request(action,value){
  if(action==='family_score'&&this.data?.household?.competition_round)value={round:this.data.household.competition_round,...value};
  if(!this.member){try{this.member=localStorage.getItem('noorhub-profile-'+(this._hass?.user?.id||'demo'))||'self';}catch{this.member='self';}}
  if(this.demo)return this.mock(action,value);
  if(!this._hass)throw Error('Geen Home Assistant-verbinding');
  return this._hass.callWS(action==='get'?{type:'noorhub/get',profile:this.member||'self'}:{type:'noorhub/change',action,value,profile:this.member||'self'});
 }
 dashboardKey(){
  const d=this.data;
  return JSON.stringify([d.license?.plan,
   d.license?.status, d.license?.expires_at, d.license?.automatic,
   d.settings.modules,
   d.settings.language,
   d.settings.iqama_visible,
   d.settings.currency,
   d.settings.calendar,
   d.fresh,
   d.events,
   d.usage_enabled,
   d.usage_modules,
   d.household?.admin,
   d.household?.pin_set,d.household?.pin_offer,d.household?.initial_pin_required,d.household?.start_pin_ready,d.household?.pin_states,
   d.household?.pin_recovery,
   d.household?.admins,d.household?.pin_admins,
   d.household?.ha_users,
   d.household?.ha_pending,
   d.household?.ha_inactive,
   d.household?.linked,
   d.household?.wake_speakers,
   d.household?.wake_speaker,
   d.screen_time?.visible,
   d.screen_time?.enabled,
   d.screen_time?.unlocked,
   d.screen_time?.watching,
   Object.entries(d.screen_time?.limits||{}).map(([id,v])=>[id,v.minutes,v.counting,v.counting?null:v.remaining]),
   d.screen_time?.movie,d.screen_time?.movie_admin,d.screen_time?.movie_ready,
   d.screen_time?.reset_at,
   d.screen_time?.blocked,
   d.screen_time?.available,
   d.screen_time?.problem,
   d.installed_news?.version,
   d.verse_ringing,
   d.household?.competition,d.household?.competition_round,
   d.learning_goals,d.household?.challenges,this.page==="settings"?d.household?.alarm_overview:null,
   d.household?.week_goal,d.household?.plus_member,d.license?.installation_plan,d.household?.quiz_board,this.page==="competition"?d.household?.standings:null,
   d.household?.journeys,
   d.personal?.journey?.rev,d.personal?.kids_course?.rev,d.personal?.kids_path?.rev,d.personal?.planned_fasts,d.personal?.fast_reminders,
   d.personal?.fasting,d.household?.preferences?.alarm,
   d.household?.members,
   d.household?.active,
   d.household?.house_active,
   d.household?.home_modules,d.household?.module_permissions,
   d.household?.avatars,d.household?.statuses,d.household?.status_auto,d.household?.shared_drops,d.household?.woman,d.household?.women,d.household?.private_pin_set,d.household?.relief_day,
   d.household?.preferences?.overview,d.household?.preferences?.overview_header,
   d.settings.theme,
   ...Object.keys(DISPLAY_OPTIONS).map(key=>this.visual(key)),
   d.settings.wall_layout,d.settings.wall_display,d.settings.wall_share,
   d.settings.suhoor_enabled,d.settings.suhoor_minutes,
   d.settings.suhoor_program?.enabled,d.settings.suhoor_program?.relative,d.settings.suhoor_program?.time,
   d.household?.today_scores,
   this.page==='competition'?[d.household?.score_history,d.household?.family_activity]:null,
   d.sierah_marks,d.sierah_bookmark,
   d.personal?.phonetic,
   this.localDay(d.now),this.page==='prayer'?d.friday:null,
   d.tahajjud_window,d.settings.tahajjud_plan,d.settings.tahajjud_enabled,d.household?.wake_speaker,
   d.tv_results,
   d.personal?.zakat_reminder,
   d.settings.kahf_track,
   d.settings.kahf_time,
   d.settings.kahf_enabled,this.page==='wizard'&&this.step===1?d.catalog.calendars.map(c=>[c.id,c.name]):null]);
 }
 activePlayback(){
  const live=this.livePlayer.session,radio=this.radio;
  const channel=live?.played&&!live.paused&&!live.blocked&&!live.video.paused&&!live.video.ended
   ?this.livePlayer.current?.stream:null;
  const station=!radio.device&&radio.audio&&!radio.audio.paused&&!radio.audio.ended&&!radio.adhanStation
   ?radio.playing:null;
  if((station||channel)&&this.member)return {member:this.member,station,channel};
 }
 restorePlayback(){
  const saved=this.pendingPlayback;
  this.pendingPlayback=null;
  if(!saved||saved.member!==this.data.household?.active||this.page==='wizard')return;
  if(saved.channel)this.livePlayer.open(saved.channel);
  if(saved.station&&this.enabled(26))this.radio.rejoin(saved.station);
 }
 connectionLost(){
  this.cancelProbe();
  clearTimeout(this.retryRead);
  this.cancelRead?.();
  this.radio.connectionLost();
  this.livePlayer.connectionLost();
  if(this.onProfileRevoked)this.shadowRoot.getElementById('screen').hidden=true;
  this.scheduleConnectionNotice();
  this.updatePrayerClock();
  this.prayerSky?.update();
 }
 cancelProbe(){
  clearTimeout(this.probeTimer);
  this.probeTimer=null;
 }
 checkConnection(){
  // A slow NoorHub response alone is not evidence that the shared HA socket died.
  const connection=this._hass?.connection;
  if(this.demo||document.hidden||this.probeTimer||!connection?.connected||
     !connection.ping||!connection.reconnect||navigator.onLine===false)return;
  const timer=this.probeTimer=setTimeout(()=>{
   if(this.probeTimer!==timer)return;
   this.cancelProbe();
   if(this.isConnected&&!document.hidden&&navigator.onLine!==false&&
      this._hass?.connected!==false&&this._hass?.connection===connection&&connection.connected)
    connection.reconnect(true);
  },15000);
  Promise.resolve().then(()=>connection.ping()).then(()=>{
   if(this.probeTimer===timer)this.cancelProbe();
  }).catch(()=>{}); // A disconnect or a newer successful read also cancels the probe.
 }
 clearConnectionNotice(){
  clearTimeout(this.noticeTimer);
  this.noticeTimer=null;
  const bar=this.shadowRoot.getElementById('connection');
  if(bar&&!bar.hidden)bar.hidden=true;
 }
 pauseConnectionChecks(){
  // Timers queued before suspension say nothing about the socket after wake.
  this.cancelProbe();
  this.clearConnectionNotice();
 }
 scheduleConnectionNotice(){
  if(document.hidden||this.noticeTimer!=null||!this.isConnected)return;
  const bar=this.shadowRoot.getElementById('connection');
  if(!bar.hidden)return this.connectionNotice();
  this.noticeTimer=setTimeout(()=>{
   this.noticeTimer=null;
   if(this.isConnected&&!document.hidden&&this.data)this.connectionNotice();
  },CONNECTION_NOTICE_DELAY);
 }
 connectionNotice(){
  const bar=this.shadowRoot.getElementById('connection');
  const offline=this._hass?.connected===false||this.loading&&!this.readFailed;
  const message=tr(CONNECTION_MESSAGE,this.locale);
  bar.hidden=false;
  bar.innerHTML=`<span>${esc(message)}</span>${offline?'':`<button class="btn" data-action="retry">${esc(tr('Opnieuw proberen',this.locale))}</button>`}`;
 }
 resumeDashboard(){
  // Resume reads only. A change (including audio, an alarm or a score)
  // must never be resubmitted because a browser tab became visible.
  if(this.demo||!this.isConnected)return;
  if(this._hass?.connected===false){this.scheduleConnectionNotice();return;}
  if(this.readFailed)this.scheduleConnectionNotice();
  if(this.busy){this.refreshFamily();return;}
  this.cancelRead?.();
  this.load(true);
 }
 async load(silent=false){
  if(this.loading||this.busy||!this.isConnected||!this.demo&&this._hass?.connected===false)return;
  clearTimeout(this.retryRead);
  const first=!this.data;
  const before=first?'':this.dashboardKey();
  this.loading=true;
  let cancel,timer,timedOut=false;
  const limit=new Promise((_,reject)=>{
   cancel=()=>{clearTimeout(timer);this.cancelRead=null;this.loading=false;reject(Error('Afgebroken'));};
   timer=setTimeout(()=>{timedOut=true;reject(Error('Home Assistant reageert nog niet.'));},15000);
  });
  this.cancelRead=cancel;
  try{
   const data=await Promise.race([this.request('get'),limit]);
   if(this.cancelRead!==cancel||!this.isConnected)return;
   this.cancelProbe();
   this.data=data;
    this.listenFamily();
   if(this.onProfileRevoked)this.shadowRoot.getElementById('screen').hidden=false;
   if(!first&&!this.demo)this.adhanPause.start(data.adhan_started_at,data.now);
   this.syncLocale();
   this.applyTheme();
   const changed=before!==this.dashboardKey();
   if(first){
    this.page=this.data.sierah_review?'knowledge':(this.data.settings.wizard_done||!this.profilesUI.admin)?(this.startPage||'home'):'wizard';
    this.render();
    this.restorePlayback();
    if(!this.demo)this.adhanPause.start(data.adhan_started_at,data.now);
    this.refreshMailbox();this.usageVisit();
   }else{
    this.mailbox.updateMailbox();this.updateLive();this.updateCards();
    if(changed)this.themeDraft=null;
    if(!silent||changed)this.render();
    else this.syncRinging();
   }
   this.readFailed=false;this.readRetries=0;
   this.clearConnectionNotice();
  }catch(e){
   if(this.cancelRead!==cancel||!this.isConnected)return;
   if(timedOut)this.checkConnection();
   this.readFailed=true;
   // A closed HA WebSocket can reject with a plain object. Only retry
   // reads, with a bounded delay, then leave recovery to the normal poll.
   const revoked=['unauthorized','invalid_auth','invalid_profile','access'].includes(e?.code);
   if(revoked){
    this.clearConnectionNotice();
    this.shadowRoot.querySelector('noorhub-family-quiz')?.remove();
    this.pendingPlayback=null;
    this.adhanPause.reset();
    this.resetBillingUI();
    this.livePlayer.close(false);
    this.radio.cancel();this.listening.disconnect();
    this.clearCards();
    this.data=null;
    if(this.onProfileRevoked){this.onProfileRevoked();return;}
   }
   const message=tr(revoked?'Geen toegang':CONNECTION_MESSAGE,this.locale);
   const failures=this.readRetries=(this.readRetries||0)+1;
   if(!this.demo&&!revoked&&failures<=3&&!document.hidden){
    this.retryRead=setTimeout(()=>{if(!document.hidden)this.load(true);},[2000,5000,10000][failures-1]);
   }
   if(!this.data||!this.shadowRoot.querySelector('.shell')){
    this.data=null;
    const screen=this.shadowRoot.getElementById('screen');
    this.clearConnectionNotice();
    screen.className='main connecting';
    screen.innerHTML=`<div class="connection-card" role="status"><h2>NoorHub</h2><p>${esc(message)}</p><button class="btn primary" data-action="retry">${esc(tr('Opnieuw proberen',this.locale))}</button></div>`;
   }else this.scheduleConnectionNotice();
  }finally{
   clearTimeout(timer);
   if(this.cancelRead===cancel){this.cancelRead=null;this.loading=false;}
  }
 }
 async change(action,value,rerender=true){if(this.busy)return;this.busy=true;try{const previous=this.data;
  const beforeDhikr=previous?.personal?.dhikr,oldReading=previous?.personal?.journey;
  this.data=await this.request(action,value);
  if(action==='profile_unlock'&&previous?.household?.initial_pin_required&&!this.data.settings.wizard_done)this.page='wizard';
  const family=this.data.household,day=this.localDay(this.now());
  if(this.demo&&family?.status_auto&&!family.statuses?.[family.active]){
   const code=action==='dhikr'&&value===1?'dhikr':action==='adhkar_step'&&value?.action==='count'?'adhkar':
    action==='hifz_review'||action==='hifz_done'&&value>0?'hifz':'';
   if(code)this.profilesUI.demoLast={member:family.active,at:Date.now(),code};
  }
  if(family?.competition&&family.active===previous?.household?.active&&family.competition_round===previous.household.competition_round){
   let event,milestone,enabled=true;
   if(action==='hifz_review'&&value.result==='remembered')milestone='hifz_recall';
   if(action==='hifz_review'||action==='hifz_done'&&value>0)event='hifz';
   if(action==='journey'&&value.plan?.readDay===day){
    const count=q=>(q?.done||[]).reduce((n,[a,b])=>n+b-a,0);
    if(count(value.plan)>count(oldReading)){
     event='read';
     const state=this.journey.state;
     if(state&&!state.upcoming&&state.elapsed<state.q.days&&state.current.length&&state.current.every(i=>state.done.has(i)))milestone='reading_goal';
    }
   }
   if(action==='dhikr'&&value>0||action==='adhkar_step'&&value.action==='count')event='dhikr';
   if(action==='dhikr'&&value===1&&beforeDhikr+1===this.data.personal.dhikr_goal)milestone='dhikr_goal';
   if(action==='adhkar_step'&&value.action==='next'&&this.data.adhkar_sessions?.[value.period]?.done){
    event='dhikr';milestone='adhkar_done';
   }
   if(action==='guide_position'&&value.done){
    if(value.ref.startsWith('wudu/'))event='wudu_lesson';
    if(value.ref.startsWith('salah/'))event='salah_lesson';
   }
   if(action==='set_source_mark'&&value.field==='learned'&&value.enabled)event='dua';
   if(action==='knowledge_read'&&value.read)event='lesson';
   if(action==='dua_learned'&&this.data.personal.dua_learned?.includes(value))event='dua';
   if(action==='sierah_mark'&&value.kind==='read'&&value.enabled)event='sierah';
   if(action==='ramadan_day'&&value.day===day){event='ramadan';enabled=value.enabled;}
   if(action==='fasting'){event='fast';enabled=!!this.data.personal.fasting?.[day];}
   const marks=family.today_scores?.[day]||{};
   if(event&&(Object.hasOwn(marks,event)!==enabled||milestone&&!Object.hasOwn(marks,milestone))){
    try{this.data=await this.request('family_score',{day,event,enabled,automatic:true,...(milestone?{milestone}:{})});}
    catch{this.toast('Activiteit opgeslagen. Controleer je punten in Gezinscompetitie.',true);}
   }
  }
  if(action==='family_score'&&['fast','ramadan'].includes(value.event)&&family?.competition){
   const marked=!!this.data.personal.fasting?.[day];
   if(marked!==value.enabled&&(this.enabled(2)||this.enabled(15))){
    try{this.data=this.enabled(2)?await this.request('ramadan_day',{day,enabled:value.enabled}):await this.request('fasting',null);}
    catch{this.toast('Controleer je persoonlijke vastenkalender.',true);}
   }
  }
  if(action==='erase_profile')this.resetZakat();this.syncLocale();this.applyTheme();if(rerender)this.render();else{this.updateLive();this.updateCards();}if(!['kids_lesson','dhikr','sierah_bookmark','sierah_mark','hifz_range','hifz_review','hifz_forget','hifz_clear_position','hifz_play','hifz_stop'].includes(action))this.toast(action==='configure'?'Instellingen opgeslagen':action==='test'?'Testopdracht verzonden':action==='refresh'?'Gebedskalender bijgewerkt':'Opdracht verwerkt');return true;}catch(e){this.toast(typeof e?.message==='string'?e.message:typeof e==='string'?e:'Controleer de verbinding met Home Assistant.',true);if(!['hifz_play','hifz_stop'].includes(action))this.render();return false;}finally{this.busy=false;}}
 toast(text,error=false){let el=this.shadowRoot.querySelector('#toast');if(!el)return;el.textContent=tr(text,this.locale);el.className='toast show'+(error?' error':'');clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>el.className='toast',4500);}
 button(text,action,value='',style=''){
  const transport=/^(Stop|Stop speakers)$/.test(text)?'stop':/^(Nu afspelen|Testgeluid afspelen|Beluisteren|Op speakers|Wekker testen|Adhan testen|Fajr-adhan testen)$/.test(text)?'play':'';
  return `<button${transport?' data-transport="'+transport+'"':''} class="btn ${style}" data-action="${attr(action)}" data-value="${attr(value)}">${esc(text)}</button>`;}
 toggle(title,subtitle,key,checked,disabled=false){
  if(key==='kahf_enabled'&&this.data.license?.house_audio===false)return '<p class="muted">'+esc(tr(title,this.locale))+' · Plus / Family</p>';
  if(key==='tahajjud_enabled'&&this.data.license?.personal_alarm===false)return '<p class="muted">'+esc(tr(title,this.locale))+' · Family</p>';
  if(!this.profilesUI.admin&&(key==='adhan_enabled'||key==='kahf_enabled'||key==='family_competition'))return '';
  if(['suhoor_enabled','tahajjud_enabled'].includes(key)&&this.profilesUI.limited&&!this.data.household?.wake_speaker)disabled=true;
  return `<div class="toggle"><div><strong>${esc(title)}</strong>${subtitle?`<small>${esc(subtitle)}</small>`:''}</div><button class="switch" role="switch" aria-label="${attr(title)}" aria-checked="${checked}" data-action="toggle" data-value="${attr(key)}" ${disabled?'disabled':''}></button></div>`;}
 field(key,label,value,opts={}){
  if(opts.type==='time')return `<div class="field"><span>${esc(label)}</span><noorhub-time role="group" aria-label="${attr(tr(label,this.locale))}" data-suggested="${key==='jumua_time'?attr(this.time(this.upcoming('jumua')?.start)):''}"><input type="time" data-field="${attr(key)}" id="f-${attr(key)}" value="${attr(value)}"></noorhub-time></div>`;
  return `<div class="field"><label for="f-${attr(key)}">${esc(label)}</label><input id="f-${attr(key)}" data-field="${attr(key)}" type="${opts.type||'text'}" value="${attr(value)}" ${opts.min!==undefined?`min="${opts.min}" max="${opts.max}" step="${opts.step||1}"`:''} ${opts.placeholder?`placeholder="${attr(opts.placeholder)}"`:''}>${opts.hint?`<small>${esc(opts.hint)}</small>`:''}</div>`;}
 select(key,label,items,value,blank='Niet ingesteld'){return `<div class="field"><label for="f-${attr(key)}">${esc(label)}</label><select data-field="${attr(key)}" id="f-${attr(key)}">${blank!==null?`<option value="">${esc(blank)}</option>`:''}${items.map(e=>`<option value="${attr(e.id)}" ${e.id===value?'selected':''}>${esc(e.name)}${e.state&&['unavailable','unknown'].includes(e.state)?' · niet bereikbaar':''}</option>`).join('')}${value&&!items.some(e=>e.id===value)?`<option value="${attr(value)}" selected>${esc(value)} · ontbreekt</option>`:''}</select></div>`;}
 moduleGear(id,icon='⚙'){const name=this.module(id)?.[1];return this.profilesUI.canEdit(id)&&SETTINGS_MODULES.has(id)?`<button class="module-gear" type="button" data-action="module_settings" data-value="${id}" aria-label="${attr(tr('Instellingen',this.locale)+' · '+tr(name,this.locale))}" title="${attr(tr('Instellingen',this.locale))}">${icon}</button>`:'';}
 moduleHeader(id,withSettings=false){
  const [,name,category]=this.module(id);
  return this.moduleHeading(id,name,category,ICONS[id],withSettings?this.moduleGear(id):'');
 }
 moduleHeading(id,name,category,icon,gear){
  const style=this.page==='appearance'?this.bannerDraft:this.visual('module_banner');
  const label=this.banners.label(id);
  const upgraded=style!=='classic'&&!!label;
  const symbol=upgraded?'':`<span class="sym" aria-hidden="true">${icon}</span>`;
  const arabic=style==='arabic'?`<bdi class="banner-ar" lang="ar" dir="rtl" data-i18n-skip aria-hidden="true">${label}</bdi>`:'';
  return `<header class="cardhead module-head" data-banner="${id}"${upgraded?` data-art="${style}"`:''}>${id===9?'<span class="nh-motes" aria-hidden="true"></span>':''}${symbol}<div><h3>${esc(name)}</h3><small>${esc(category)}</small></div>${arabic}${gear}</header>`;
 }
 card(id,body,wide=false){return `<article class="card module-card ${wide?'full':''}" data-module="${id}">${this.moduleHeader(id,true)}${body}</article>`;}
 nav(){
  return MENU_ITEMS.map(([page,label,icon])=>{
   if(page==='competition'&&(!this.enabled(25)||!this.data.household?.competition))return '';
   if(page==='wall'&&!this.enabled(17))return '';
   const active=this.page===page;
   return `<button data-action="page" data-value="${page}" aria-label="${label}"${active?' class="active" aria-current="page"':''}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>
    <span>${label}</span>
   </button>`;
  }).join('');
 }
 showHaSidebarButton(){return this.demo?this.haSidebarPreview:!!this._hass;}
 syncHaSidebar(){
  const button=this.shadowRoot.querySelector('.ha-sidebar-button');
  if(!button)return;
  const open=this._hass?.dockedSidebar!=='always_hidden';
  const narrow=this.haOverlay;
  if(narrow)button.removeAttribute('aria-expanded');
  else button.setAttribute('aria-expanded',String(open));
  button.title=tr(narrow?'Home Assistant-zijbalk':open?'Home Assistant-zijbalk verbergen':'Home Assistant-zijbalk tonen',this.locale);
  button.setAttribute('aria-label',button.title);
 }
 toggleHaSidebar(event){
  const hass=this._hass;
  const layout=event.composedPath().find(node=>node.localName==='home-assistant-main');
  if(!layout||!hass||!this.showHaSidebarButton())return;
  this.haOverlay=!!(layout.narrow||hass.kioskMode||hass.auth?.external?.config?.hasSidebar);
  if(this.haOverlay){
   this.syncHaSidebar();
   this.dispatchEvent(new CustomEvent('hass-toggle-menu',{bubbles:true,composed:true}));
   return;
  }
  const dock=hass.dockedSidebar==='always_hidden'?'docked':'always_hidden';
  this.dispatchEvent(new CustomEvent('hass-dock-sidebar',{detail:{dock},bubbles:true,composed:true}));
 }
 syncMenu(){
  this.syncHaSidebar();
  const shell=this.shadowRoot.querySelector('.shell'),button=shell.querySelector('.brand');
  shell.classList.toggle('menu-compact',this.menuCompact);
  button.title=tr(this.menuCompact?'Menu uitklappen':'Menu inklappen',this.locale);
  button.setAttribute('aria-label','NoorHub · '+button.title);
  button.setAttribute('aria-expanded',String(!this.menuCompact));
  for(const item of shell.querySelectorAll('.nav button[data-action=page]')){
   if(this.menuCompact)item.title=item.getAttribute('aria-label');
   else item.removeAttribute('title');
  }
 }
 render(){if(!this.data||!this.isConnected)return;
  if(!this.demo&&this.data.household?.initial_pin_required){
   this.shadowRoot.getElementById('screen').replaceChildren();
   this.profilesUI.unlock();return;
  }
  if(this.profilesUI.dialog?.hasAttribute('data-initial-pin'))this.profilesUI.close();
  this.listening.close();
  this.stopDemoAlarm();
  this.observeBilling();
  const openEditors=new Set(Array.from(this.shadowRoot.querySelectorAll('details[data-editor][open]'),el=>el.dataset.editor));
  const foldedLayouts=new Map(Array.from(this.shadowRoot.querySelectorAll('details[data-selected-layout]:not([open])'),
   el=>[el.id,el.dataset.selectedLayout]));
  const d=this.data,s=d.settings;this.stopAdhan();this.clearCards();this.syncLocale();let page=this.page;if(page==='competition'&&(!this.enabled(25)||!d.household?.competition))page=this.page='home';if(page==='wizard'&&!this.profilesUI.admin)page=this.page='settings';if(page==='appearance'){if(!this.themeDraft){this.themeDraft=cleanTheme(s.theme);this.bannerDraft=this.visual('module_banner');}}else this.themeDraft=null;this.applyTheme();if(page==='module_settings'&&(!this.settingsModule||!this.enabled(this.settingsModule)||!this.profilesUI.canEdit(this.settingsModule)))page=this.page='modules';if(page==='wall'&&!this.enabled(17)){page=this.page='home';}let title={competition:'Gezinscompetitie',home:'Overzicht',prayer:'Aanbidding',calendar:'Islamitische kalender',quran:'Koran',knowledge:'Kennis',family:'Huis & gezin',modules:'Modules',subscription:'Abonnement',appearance:'Uiterlijk',settings:'Instellingen',module_settings:'Module-instellingen',wall:'Wall Display',wizard:'Welkom bij NoorHub'}[page]||'Overzicht';let body=page==='competition'?this.competitionPage():page==='wizard'?this.wizard():page==='modules'?this.modules():page==='subscription'?this.subscription():page==='appearance'?this.appearance():page==='calendar'?(this.enabled(6)?this.moduleCard(6):this.button('Modules','page','modules')):page==='module_settings'?this.moduleSettingsPage():page==='settings'?this.settings():page==='wall'?this.wall():this.dashboard(page);
  const screen=this.shadowRoot.getElementById('screen');
  // The mobile menu scrolls independently of the page. Keep its signed
  // offset (negative in RTL) when the dashboard replaces the navigation.
  const menuOffset=screen.querySelector('#main-nav')?.scrollLeft;
  // Keep the scroll range intact while the old cards are replaced. This also
  // works when Home Assistant owns the scroll container outside our shadow root.
  if(screen.dataset.page===page)screen.style.minHeight=screen.offsetHeight+'px';
  try{
   screen.dataset.page=page;
   screen.className='';
   // Start with the correct width so a refresh never animates the menu.
   screen.innerHTML=`<div class="shell${this.menuCompact?' menu-compact':''}"><aside class="sidebar">
  <div class="sidebar-head${this.showHaSidebarButton()?' with-ha':''}">
  <button type="button" class="brand" data-action="toggle_menu" aria-controls="main-nav">
   <img class="mark" src="${BRAND_MARK}" alt="" width="42" height="42">
   <span class="wordmark">NoorHub<small>Islamic smart home</small></span>
   <svg class="menu-arrow" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12.5 4-6 6 6 6"/></svg>
  </button>
  ${this.showHaSidebarButton()?`<button type="button" class="ha-sidebar-button" data-action="ha_sidebar">
   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">
    <rect x="2" y="4" width="20" height="16" rx="3"/><path d="M3 7q0-2 2-2h4v14H5q-2 0-2-2z" stroke="none"/><path d="M9 4v16"/>
   </svg>
  </button>`:''}
  ${this.profilesUI.trigger()}
  </div>
  <nav class="nav" id="main-nav">${this.nav()}</nav></aside><main class="main ${page==='wall'?'wall':''}"><header class="top"><div><div class="overview-title"><h1>${esc(title)}</h1>${page==='home'&&d.household?this.profilesUI.gear():''}</div></div><div class="inbox-actions">${this.demo||!d.fresh?'<span class="tag">'+tr(this.demo?'Voorbeelddata':'Configuratie nodig',this.locale)+'</span>':''}<div class="top-tools"><div class="nh-listening" data-i18n-skip hidden></div>${this.tvCast.button()}${Mailbox.button}</div></div></header><div data-ringing hidden></div>${this.profilesUI.admin&&d.household?.active!=='self'?`<div class="note row split"><strong>Beheer · <bdi data-i18n-skip>${esc(this.profilesUI.name(d.household.active))}</bdi></strong>${this.profilesUI.tools()}</div>`:''}<aside data-radio-mini data-i18n-skip hidden><bdi></bdi><button type="button" class="btn small"></button></aside>${this.demo?'<div class="note">Offline demonstratie. Gebedstijden zijn fictief; er worden geen echte apparaten bediend.</div>':''}${this.journey.banner()}${this.trialReminder()}${body}${this.pageFooter()}</main></div>`;for(const el of this.shadowRoot.querySelectorAll('details[data-editor]'))el.open=openEditors.has(el.dataset.editor);
   localizeTree(screen,this.locale);
   const animatedCards=screen.querySelectorAll('.module-card,.competition .podium');
   if(animatedCards.length){
    const viewport=new IntersectionObserver(entries=>{
     for(const {target,isIntersecting} of entries){
      if(!target.isConnected||target.hasAttribute('data-fx-paused')===!isIntersecting)continue;
      target.toggleAttribute('data-fx-paused',!isIntersecting);
      const head=target.querySelector(':scope > .module-head[data-art]');
      if(head)this.paintBanner(head);
     }
    });
    this.cardObservers.push(viewport);
    animatedCards.forEach(card=>viewport.observe(card));
   }
   this.syncRinging();
   const welcome=screen.querySelector('.plan-welcome');
   if(welcome&&!this.planWelcome.shown){
    this.planWelcome.shown=true;welcome.focus({preventScroll:true});welcome.scrollIntoView({block:'start'});
   }
   for(const node of screen.querySelectorAll('.module-head[data-art]')){
    this.bannerObserver??=new ResizeObserver(rows=>{for(const {target} of rows)if(target.isConnected)this.paintBanner(target);});
    this.paintBanner(node);
    this.bannerObserver.observe(node);
   }
   this.livePlayer.restoreInline();
   this.syncMenu();this.goals.bind();this.profilesUI.wire();this.journey.bind();this.kidsCourse.bind();bindScreen(this,key=>esc(tr(key,this.locale)));
   this.nightPlanner.bind(screen.querySelector('[data-tj-live]'));
   this.fastingPlanner.bind(screen.querySelector('[data-sf-live]'));
   bindStartScreen(this);
   this.mailbox.updateMailbox();this.speakerSignature=null;this.refreshSpeakerControls();
   this.duaPlayer.bind();this.mountCards();
  const sky=this.shadowRoot.querySelector('[data-module="1"] .pj-sky');
  if(sky)this.prayerSky=new PrayerSky(sky,this,tr,LABEL,PRAYERS);
  for(const preview of screen.querySelectorAll('details[data-selected-layout]')){
   const value=preview.dataset.selectedLayout;
   preview.open=foldedLayouts.get(preview.id)!==value;
   this.renderLayoutSample(preview.querySelector('.layout-sample'),value);
  }
  const night=this.shadowRoot.querySelector('.module-card.rc[data-module="2"]');
  if(night)this.ramadanNight=new RamadanNight(night,this,blend);
  this.updateLive();this.updateThemeStatus();this.filterDuas();
   screen.querySelector('noorhub-module-grid')?.pack();
   if(menuOffset)screen.querySelector('#main-nav').scrollLeft=menuOffset;
  }finally{
   screen.style.removeProperty('min-height');
  }
 }
 hero(){const next=this.next();if(!this.enabled(1)&&this.page!=='wall')return `<section class="hero"><div><div class="eyebrow">NOORHUB</div><h2>Assalāmu ʿalaykum</h2><p data-live="hijri">${this.enabled(6)?esc(this.hijriText()):''}</p></div><div><div class="clock" data-live="clock">${this.time(this.now())}</div><div class="date" data-live="date">${esc(this.date(this.now()))}</div></div></section>`;return `<section class="hero"><div><div class="eyebrow">VOLGEND GEBED</div><h2 data-live="next-name">${esc(LABEL[next?.name]||'Kies je moskee')}</h2><p><span data-live="next-time">${this.time(next?.start)}</span> · <span data-live="next-count">${this.delta(next?.start)}</span></p><p data-live="hijri">${esc(this.hijriText())}</p></div><div><div class="clock" data-live="clock">${this.time(this.now())}</div><div class="date" data-live="date">${esc(this.date(this.now()))}</div></div></section>`;}
 hijriText(){const c=calendarContext(this),h=c.date(c.today);if(!h)return tr('Islamitische datum nog niet beschikbaar',this.locale);
  return hijriLabel(h,this.locale);}


 adhanCatalog(){
  const rows=this.data.adhan_catalog||[];
  return `<section class="note adhan-library"><h4>Assabile-adhancatalogus</h4>
   <p class="muted">Kies Fajr alleen voor een opname met ‘As-salatu khayrun min an-nawm’.</p>
   <label for="adhan-search">Zoek adhan</label>
   <input id="adhan-search" data-adhan-search type="search" placeholder="Naam adhan">
   <div class="adhan-choices">${rows.map(row=>{
    const time=Number.isFinite(row.duration)?`${Math.floor(row.duration/60)}:${String(row.duration%60).padStart(2,'0')}`:'';
    const name=tr(row.name,this.locale);
    const places=[['مكة','Makkah Mecca Mekka'],['المدينة','Madinah Medina'],['الأقصى','Al-Aqsa Jerusalem Al-Quds']];
    const aliases=places.filter(([place])=>row.location.includes(place)).map(([,aliases])=>aliases);
    return `<div class="adhan-choice" data-adhan-id="${attr(row.id)}" data-adhan-name="${attr([name,row.location,...aliases].join(' ').toLocaleLowerCase())}">
     <div><strong data-i18n-skip>${esc(name)}</strong><small class="muted" dir="auto" data-i18n-skip>${esc([row.location,time].filter(Boolean).join(' · '))}</small>${window.NoorHubReading.html(this.data.personal.phonetic,row.location)}</div>
     <div class="row"><button class="btn small" data-action="adhan_listen" data-value="${attr(row.id)}">Beluisteren</button>
     ${!this.demo?this.button('Op speakers','adhan_catalog_preview',row.id,'small'):''}
     ${['fajr','adhan'].map(kind=>{
      const {label,saved}=this.adhanAssignment(row,kind);
      return `<button class="btn ${saved?'selected':'small'}" aria-pressed="${saved}" data-adhan-list="${kind}" data-action="adhan_catalog_toggle" data-value="${attr(row.id)}">${esc(label)}</button>`;
     }).join('')}</div></div>`;
   }).join('')}</div>
   <p data-adhan-empty ${rows.length?'hidden':''} class="muted">Geen passende adhan gevonden.</p>
   ${this.adhanPlayer()}
   <div class="row"><a href="https://www.assabile.com/adhan-call-prayer" target="_blank" rel="noopener noreferrer">Bron en opnamen</a>
   ${!this.demo?this.button('Stop speakers','run','adhan_stop','small'):''}</div></section>`;
 }
 adhanPlayer(){return `<div class="row adhan-player" hidden><span data-adhan-playing aria-live="polite" data-i18n-skip></span>
    <audio data-adhan-audio controls preload="none"></audio>${this.button('Stop','adhan_stop','','small')}
   </div><p data-adhan-status role="status" class="muted"></p>`;}
 adhanAssignment(row,kind){
  const saved=this.data.settings[kind+'_favorites'].some(item=>item.url===row.url);
  const other=this.data.settings[(kind==='fajr'?'adhan':'fajr')+'_favorites'].some(item=>item.url===row.url);
  const labels=kind==='fajr'
   ?['Toevoegen aan Fajr','Verwijderen uit Fajr','Verplaatsen naar Fajr']
   :['Toevoegen aan overige gebeden','Verwijderen uit overige gebeden','Verplaatsen naar overige gebeden'];
  return {label:labels[saved?1:other?2:0],saved};
 }
 adhanFavoriteRows(kind){
  return this.data.settings[kind+'_favorites'].map((entry,index)=>{
   const row=this.data.adhan_catalog?.find(row=>row.url===entry.url);
   const play=row?this.button('Beluisteren','adhan_listen',row.id,'small'):
    this.button('Beluisteren','adhan_preview',kind+':'+index,'small');
   return `<div class="row split"><span data-i18n-skip>${esc(tr(entry.name,this.locale))}</span>
    <div class="row">${play}${this.button('Verwijderen','adhan_remove',kind+':'+index,'small')}</div></div>`;
  }).join('')||'<p class="muted">Deze afspeellijst is leeg.</p>';
 }
 adhanFavorites(kind){
  const title=kind==='fajr'?'Afspeellijst voor Fajr':'Afspeellijst voor de overige gebeden';
  return `<section class="note adhan-library" data-adhan-kind="${kind}"><h4>${title}</h4>
   <p class="muted">${kind==='fajr'?'Alleen Fajr':'Dhuhr · Asr · Maghrib · Isha'}</p>
   <div data-adhan-favorites="${kind}">${this.adhanFavoriteRows(kind)}</div>
   <details data-own-adhan="${kind}"><summary>Eigen audio toevoegen</summary>
    <p class="muted">Gebruik alleen een opname die bij dit adhantype hoort en die je mag gebruiken.</p>
    <label for="fav-name-${kind}">Naam</label><input id="fav-name-${kind}" maxlength="80" placeholder="Naam adhan">
    <label for="fav-url-${kind}">Audio-URL of media-ID</label><input id="fav-url-${kind}" maxlength="1000" placeholder="https://…">
    <div class="row">${this.button('Favoriet toevoegen','adhan_add',kind,'small')}</div>
   </details></section>`;
 }
 updateAdhanLists(){
  const rows=new Map((this.data.adhan_catalog||[]).map(row=>[row.id,row]));
  for(const button of this.shadowRoot.querySelectorAll('[data-adhan-list]')){
   const row=rows.get(button.dataset.value);
   if(!row)continue;
   const {label,saved}=this.adhanAssignment(row,button.dataset.adhanList);
   button.textContent=tr(label,this.locale);
   button.setAttribute('aria-pressed',String(saved));
   button.classList.toggle('selected',saved);
   button.classList.toggle('small',!saved);
  }
  for(const list of this.shadowRoot.querySelectorAll('[data-adhan-favorites]')){
   list.innerHTML=this.adhanFavoriteRows(list.dataset.adhanFavorites);
   localizeTree(list,this.locale);
  }
 }
 async listenAdhan(id){
  const row=this.data.adhan_catalog?.find(row=>row.id===id);
  const player=this.shadowRoot.querySelector('[data-adhan-audio]');
  if(!row||!player)return;
  const status=this.shadowRoot.querySelector('[data-adhan-status]');
  const unavailable=()=>{status.textContent=tr('Deze opname kan niet worden afgespeeld.',this.locale);};
  player.onerror=unavailable;
  status.textContent='';
  this.shadowRoot.querySelector('[data-adhan-playing]').textContent=tr(row.name,this.locale);
  player.closest('.adhan-player').hidden=false;
  player._transport??=RecitationPlayer.preview(player,key=>tr(key,this.locale));
  player.src=row.url;
  player.volume=Math.max(0,Math.min(1,this.data.settings.audio_volume/100));
  try{await player.play();}
  catch(error){if(error.name!=='AbortError'&&player.src===row.url)unavailable();}
 }
 stopAdhan(){
  const player=this.shadowRoot.querySelector('[data-adhan-audio]');
  if(!player)return;
  player.onerror=null;
  player.pause();
  player.removeAttribute('src');
  player.load();
  player.closest('.adhan-player').hidden=true;
  this.shadowRoot.querySelector('[data-adhan-status]').textContent='';
 }
 prayerTable(layout=this.visual('prayer_layout'),preview=false){
  const iqama=this.data.settings.iqama_visible&&!this.data.settings.calendar?.startsWith('ipt:');
  const sourceNotice=!preview&&!this.prayerSourceCurrent(this.now().getTime())&&!this.demo?`<p class="note" role="status">${esc(tr(this.data.settings.calendar?'Geen tijd beschikbaar':'Bron voor gebedstijden',this.locale))} · ${esc(tr('Instellingen',this.locale))}</p>`:'';
  if(layout==='sky')return PrayerSky.markup(iqama,LABEL)+sourceNotice;
  const rows=['fajr','shuruq','dhuhr','asr','maghrib','isha'].map(name=>
   `<tr data-prayer-row="${name}"><th scope="row">${esc(LABEL[name])}</th><td data-time="${name}"></td>${iqama?`<td data-iqama="${name}"></td>`:''}</tr>`).join('');
  return sourceNotice+`<table class="prayers"><thead><tr><th>Gebed</th><th>Adhan</th>${iqama?'<th>Iqama</th>':''}</tr></thead><tbody>${rows}</tbody></table>`;
 }
 rakaatOverview(lesson){
  if(!lesson.rawatib)return '';
  const rows=Object.entries(lesson.prayers).map(([name,prayer])=>{
   const [before,after]=lesson.rawatib[name];
   return `<tr><th scope="row">${esc(name)}</th><td>${esc(before)}</td><td><strong>${prayer.units}</strong></td><td>${esc(after)}</td></tr>`;
  }).join('');
  return `<section data-rakaat lang="nl" dir="ltr" data-i18n-skip><h4>Rakaat per gebed</h4>
   <div style="overflow-x:auto"><table style="width:100%;text-align:start"><caption>Dagelijkse gebeden zonder reisverkorting</caption>
   <thead><tr><th scope="col">Gebed</th><th scope="col">Aanbevolen vóór</th><th scope="col">Verplicht (fard)</th><th scope="col">Aanbevolen na</th></tr></thead><tbody>${rows}</tbody></table></div>
   <small>Een streepje betekent dat hier geen vast aantal wordt vermeld. Benadrukt betekent sterk aanbevolen.</small>
   <p><strong>Witr na Isha</strong> · ${esc(lesson.witr.form)}</p>
   <details><summary>Bronnen voor dit overzicht en witr</summary>${lesson.sources.map(source=>`<p><a href="${attr(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.label)}</a></p>`).join('')}</details></section>`;
 }
 ritualGuide(kind){
  const prayer=kind==='salah';
  const lesson=(prayer?this.data.salahLessons:this.data.wuduLessons)?.general;
  if(!lesson)return '';
  this.guideState??={};
  if(!this.guideState[kind]){
   const saved=this.data.guide_positions?.[kind],parts=saved?.ref.split('/')||[];
   const name=prayer&&parts[1]==='general'?[...Object.keys(lesson.prayers),'Witr'].find(n=>n.toLowerCase()===parts[2]):null;
   const route=prayer?(name==='Witr'?lesson.witr:lesson.prayers[name]):lesson;
   const found=saved?.ref && route ? route.steps.findIndex(s=>s.ref===saved.ref) : -1;
   this.guideState[kind]={index:found<0?0:saved.done?route.steps.length:found,prayer:name};
  }
  const state=this.guideState[kind];
  const title=prayer?'Gebed · stap voor stap':'Wudu · stap voor stap';
  let body='';
  const prayers=lesson.prayers;
  const route=prayer?(state.prayer==='Witr'?lesson.witr:prayers[state.prayer]):lesson;
  if(prayer)body+=this.rakaatOverview(lesson)+`<p>Kies het gebed dat je zelfstandig wilt oefenen.</p><div class="row">${Object.entries(prayers).map(([key,row])=>this.button(key+' · '+row.units+' rakaat','salah_prayer',key,key===state.prayer?'selected':'small')).join('')}${lesson.witr?this.button('Witr · stap voor stap','salah_prayer','Witr',state.prayer==='Witr'?'selected':'small'):''}</div>`;
  if(route){
   const index=state.index,step=route.steps[index];
   const unit=step?.part?`<p>${esc(step.part)}</p>`:step?.unit?`<p>${esc(state.prayer)} · Rakaat ${step.unit} van ${route.units}</p>`:'';
   const links=lesson.sources.map(source=>`<a href="${attr(source.url)}" target="_blank" rel="noopener noreferrer" data-i18n-skip>${esc(source.label)}</a>`).join(' · ');
   body+=`<div aria-live="polite">${step?`<div lang="nl" dir="ltr" data-i18n-skip>${unit}<h4>${index+1} / ${route.steps.length} · ${esc(step.title)}</h4><p>${esc(step.text)}</p></div>`:'<p>Je hebt alle stappen gelezen.</p>'}</div><div class="row">
    ${index?this.button('Vorige',kind+'_step',index-1):''}
    ${step?this.button(index+1===route.steps.length?'Afronden':'Volgende',kind+'_step',index+1,'primary'):this.button('Opnieuw',kind+'_step',0)}
    </div><p><small>${links}</small></p>`;
  }
  return `<section class="card" data-${kind}><h3>${title}</h3><p class="note">Nederlandse conceptles voor inhoudelijke beoordeling</p>${body}</section>`;
 }
 sierahLibrary(){
  const locale=this.locale, label=key=>tr(key,locale), edition=Sierah.edition(locale);
  const lessons=Sierah.lessons(this.data.sierah_lessons||[],locale);
  if(!lessons?.length)return '<p class="muted">'+esc(label('De Sierah-lessen zijn niet beschikbaar.'))+'</p>';
  const passages=lessons.flatMap((lesson,i)=>lesson.passages.map((passage,j)=>({lesson,passage,i,j})));
  const index=passages.findIndex(row=>row.passage.id===this.data.sierah_bookmark);
  const current=passages[index];
  const open=(name,id,style='')=>this.button(name,'sierah_read',id,style);
  const {favorites=[],read=[]}=this.data.sierah_marks||{};
  const done=lessons.filter(lesson=>read.includes(lesson.id)).length;
  const intro=`<div class="si-intro">
    <strong>${label('Het leven van de profeet Mohammed ﷺ')}</strong>
    <small>${label(`${lessons.length} lessen · ${passages.length} passages · Nederlands`)}</small>
    <div class="si-progress"><progress value="${done}" max="${lessons.length}" aria-label="${label('Gelezen lessen')}"></progress><b><bdi>${done} / ${lessons.length}</bdi> · ${label('Gelezen')}</b></div>
   </div>`;
  let body;
  if(this.sierahOpen && current){
   const {lesson,passage,i,j}=current;
   const question=(item,heading,summary)=>`<h4>${heading}</h4>
    <p>${esc(item.question)}</p>
    <details><summary>${summary}</summary><p>${esc(item.answer)}</p></details>`;
   const quiz=j===lesson.passages.length-1 && lesson.quiz
    ? `<div class="si-quiz">${question(lesson.quiz,label('Kennisvraag'),label('Bekijk het antwoord'))}
        ${lesson.reflection?`<section class="si-reflection">${question(lesson.reflection,label('Denk verder'),label('Bekijk de uitleg'))}</section>`:''}
       </div>`:'';
   const sources=passage.sources.map(source=>`<li>
      <a data-original href="${attr(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.label)} <bdi>(${source.languages})</bdi></a>
      ${source.localUrl?`<a hreflang="${locale}" href="${attr(source.localUrl)}" target="_blank" rel="noopener noreferrer">${esc(edition.language)} · <bdi>${esc(source.provider)}</bdi></a>`:''}
    </li>`).join('');
   const favorite=favorites.includes(lesson.id),completed=read.includes(lesson.id);
   const star=favorite?label('Verwijder uit favorieten'):label('Bewaar als favoriet');
   body=`<div class="si-reader" data-sierah-passage="${attr(passage.id)}">
     <div class="row split"><span class="muted">${label('Les')} ${i+1} · ${esc(lesson.title)}</span>
      <button type="button" class="btn si-star" aria-label="${star}" title="${star}" aria-pressed="${favorite}" data-action="sierah_favorites" data-value="${attr(lesson.id)}">${favorite?'★':'☆'}</button>
     </div>
     <small>${label('Passage')} <bdi>${j+1} / ${lesson.passages.length}</bdi></small>
     <h3 tabindex="-1">${esc(passage.title)}</h3><div class="si-text">${passage.text.split('\n\n').map(part=>'<p>'+esc(part)+'</p>').join('\n')}</div>
     <details class="si-sources"><summary>${label('Bronnen bij deze passage')} (${passage.sources.length})</summary><ul>${sources}</ul></details>
     ${quiz}
     <div class="row si-actions">${this.button(completed?label('Markeer als ongelezen'):label('Markeer als gelezen'),'sierah_completed',lesson.id,completed?'selected':'')}
      ${this.button(label('Naar lesoverzicht'),'sierah_index')}</div>
     <div class="row si-actions">${index>0?open(label('Vorige passage'),passages[index-1].passage.id):''}
      ${index+1<passages.length?open(label('Volgende passage'),passages[index+1].passage.id,'primary'):''}</div>
    </div>`;
  }else{
   const day=Math.floor(Date.parse(this.localDay(this.now())+'T00:00:00Z')/86400000);
   const daily=lessons[(day%lessons.length+lessons.length)%lessons.length];
   const query=Sierah.search(this.sierahQuery||'',locale);
   const filter=this.sierahFilter||'all';
   let matches=0;
   const list=lessons.map((lesson,i)=>{
    const terms=Sierah.search([lesson.title,lesson.period,lesson.quiz?.question,lesson.quiz?.answer,lesson.reflection?.question,lesson.reflection?.answer,...lesson.passages.flatMap(p=>[p.title,p.text,...p.sources.map(s=>s.label)])].join(' '),locale);
    const eligible=filter==='all'||(filter==='favorites'?favorites:read).includes(lesson.id);
    const match=eligible&&terms.includes(query);
    if(match)matches++;
    const completed=read.includes(lesson.id),favorite=favorites.includes(lesson.id);
    return `<li data-sierah-row data-terms="${attr(terms)}" data-eligible="${eligible}" ${match?'':'hidden'}>
     <button type="button" data-action="sierah_read" data-value="${attr(lesson.passages[0].id)}" aria-label="${attr(lesson.title)}" aria-describedby="si-period-${i}">
      <span class="si-number">${String(i+1).padStart(2,'0')}</span>
      <span><strong>${esc(lesson.title)}</strong><small id="si-period-${i}">${esc(lesson.period)}${completed?' · '+label('Gelezen'):''}${favorite?' · '+label('Favoriet'):''}</small></span>
      <span class="si-status" aria-hidden="true">${favorite?'★':completed?'✓':'›'}</span>
     </button></li>`;
   }).join('');
   const resume=current?`<div class="si-pick"><span><small>${label('Je was bij les')} ${current.i+1}</small><strong>${esc(current.passage.title)}</strong></span>${open(label('Verder lezen'),current.passage.id,'primary')}</div>`:'';
   body=`${resume}<div class="si-pick"><span><small>${label('Les van de dag')}</small><strong>${esc(daily.title)}</strong></span>${open(label('Lees de dagles'),daily.passages[0].id,current?'':'primary')}</div>
    <label class="si-search">${label('Zoek op onderwerp')}<input type="search" data-sierah-search placeholder="${label('Bijvoorbeeld Mekka, Medina of de hidjra')}" value="${attr(this.sierahQuery||'')}"></label>
    <div class="si-filters">${[['all','Alle lessen'],['favorites','Favorieten'],['read','Gelezen']].map(([key,name])=>`<button type="button" data-action="sierah_filter" data-value="${key}" aria-pressed="${filter===key}">${label(name)}</button>`).join('')}</div>
    <ol class="si-list" aria-label="${label('Lessen in chronologische volgorde')}">${list}</ol><p data-sierah-empty ${matches?'hidden':''}>${label('Geen lessen gevonden.')}</p>`;
  }
  return `<section lang="${locale}" dir="${RTL.has(locale)?'rtl':'ltr'}" data-i18n-skip data-sierah>${intro}${body}
    <div class="si-more">${label('Verder lezen over de Sierah')} · <a href="${attr(edition.reading.url)}" hreflang="${locale}" target="_blank" rel="noopener noreferrer">${esc(edition.reading.title)}</a></div>
    <small class="si-edition">${this.data.sierah_review?label('Uitgebreide concepteditie')+' · ':''}${esc(edition.notice)}</small></section>`;
 }
 noorHubLive(){
  const icon='<svg class="broadcast" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M8 8a6 6 0 0 0 0 8m8-8a6 6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/></svg>';
  const settings=attr(tr('Instellingen',this.locale)+' · NoorHub Live');
  const gear=`<button class="module-gear" type="button" data-action="live_settings" aria-label="${settings}" title="${settings}" aria-controls="live-options" aria-expanded="${!!this.liveSettingsOpen}">⚙</button>`;
  const inline=this.livePlayer.startInline;
  return `<section class="card module-card full noorhub-live" aria-label="NoorHub Live">
   ${this.moduleHeading('live','NoorHub Live','Koran',icon,this.tvCast.button(true)+gear)}
   <div id="live-options" ${this.liveSettingsOpen?'':'hidden'}>
    <fieldset class="live-options">
     <legend>Uitzending starten</legend>
     <label><input type="radio" name="live-start" value="card" ${inline?'checked':''}> <span>In de kaart</span></label>
     <label><input type="radio" name="live-start" value="fullscreen" ${inline?'':'checked'}> <span>Volledig scherm</span></label>
    </fieldset>
   </div>
   <div class="live-channels">${LIVE_CHANNELS.map(channel=>`
    <div class="live-tile"><button type="button" class="noorhub-live-channel" data-action="live_video" data-value="${channel.stream}" ${inline?'':'aria-haspopup="dialog"'} aria-label="${attr(tr('Bekijk live',this.locale))} · ${channel.name}">
     <img src="${attr(channel.image)}" alt="">
     <span class="live-pill" aria-hidden="true" data-i18n-skip>LIVE</span>
     <span class="live-title"><span data-i18n-skip><strong>${channel.name}</strong><small>${channel.mosque}</small></span>
      <span class="live-play" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg></span>
     </span>
    </button></div>`).join('')}</div>
    <details class="live-credit"><summary>Fotocredits</summary>
    <p>Makkah · <a href="https://commons.wikimedia.org/wiki/File:Masjid_al-Haram.JPG" target="_blank" rel="noopener noreferrer">Zainichi Kaikokujin, Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a> · Uitgesneden voor NoorHub</p>
    <p>Madinah · <a href="https://commons.wikimedia.org/wiki/File:Green_Dome,_Masjid_Al_Nabawi.jpg" target="_blank" rel="noopener noreferrer">Wadie Al-Houh, Wikimedia Commons</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0</a> · Uitgesneden voor NoorHub</p>
    </details>
  </section>`;
 }
 overviewTop(){
  const d=this.data,visible=this.profilesUI.overviewHeader;
  const stats=[];
  if(visible.includes('modules'))stats.push(`<div class="stat"><strong>${d.settings.modules.length}/${d.license.allowed_modules.length}</strong><small>Modules ingeschakeld</small></div>`);
  if(visible.includes('audio'))stats.push(`<div class="stat"><strong><span data-output-count>${this.availableSpeakers().length}</span></strong><small>Audio-uitgangen</small></div>`);
  if(visible.includes('focus'))stats.push(`<div class="stat"><strong data-live="focus">${d.focus?'Actief':'Uit'}</strong><small>TV-gebedsrust</small></div>`);
  return (visible.includes('hero')?this.hero():'')+(stats.length?`<div class="stats">${stats.join('')}</div>`:'');
 }
 dashboard(page){
  const category={prayer:'Gebed',quran:'Koran',knowledge:'Kennis',family:'Huis & gezin'}[page];
  const ids=page==='home'?this.profilesUI.overviewOrder:this.data.modules
   .filter(([id,,group])=>group===category&&this.enabled(id)&&![20,17,6].includes(id)&&id!==25)
   .map(([id])=>id);
  const cards=ids.map(id=>id==='live'?this.noorHubLive():this.moduleCard(id)).join('');
  const empty=page==='quran'?'':page==='home'?'<div class="card full empty">'+this.button('Overzicht aanpassen','profile_overview')+'</div>':'<div class="card full empty">Geen modules actief in deze categorie.</div>';
  const d=this.data;
  return (page==='family'?this.goals.section('shared'):page==='knowledge'?this.goals.section('personal'):'')
   +(page==='knowledge'?this.ritualGuide('wudu')+this.ritualGuide('salah'):'')
   +(page==='home'?this.overviewTop()+this.goals.compact():'')
   +(page==='prayer'&&this.enabled(1)&&this.visual('prayer_layout')==='classic'?this.hero():'')
   +(!d.settings.calendar&&!d.household?.linked&&['home','prayer'].includes(page)?`<div class="note">Kies een bron voor gebedstijden in Instellingen. ${this.button('Instellen','page','settings','small')}</div>`:'')
   +`${page==='quran'?this.noorHubLive():''}<noorhub-module-grid class="grid">${cards||empty}</noorhub-module-grid>`;
 }
 sourceLibrary(mode){
  if(!(this.demo?window.NOORHUB_DUA_PACK:this.data.dua_pack))return '';
  this.sourceReaders??={};
  const state=this.sourceReaders[mode]??={open:true};
  const adhkar=mode==='adhkar';
  if(this.demo&&window.NOORHUB_DUA_PACK!==this.sourcePack){
   this.sourcePack=window.NOORHUB_DUA_PACK;this.sourceIndex=null;
  }
  if(!this.sourcePack){
   if(!state.open)return this.button('Opnieuw proberen','open_dua_sources',mode,'small');
   if(!this.loadingSources){
    this.loadingSources=this.loadSourcePack().catch(()=>{
     for(const reader of Object.values(this.sourceReaders))reader.open=false;
    }).finally(()=>{
     this.loadingSources=null;
     if(this.isConnected&&this.shadowRoot.querySelector('[data-source-loading]'))this.render();
    });
   }
   return '<p role="status" data-source-loading>…</p>';
  }
  const results=`<div data-i18n-skip data-source-results="${mode}">${this.sourceResults(mode)}</div>`;
  if(adhkar)return searchBox(this.locale,ADHKAR_TOPICS,state.topic||'all',state.query||'','adhkar')+results;
  return `<section class="dua-shelf"><label class="field">${esc(tr('Zoek dua',this.locale))}
   <input type="search" data-source-query="dua" maxlength="160" value="${attr(state.query||'')}" placeholder="${attr(tr('Onderwerp of trefwoord',this.locale))}"></label>${results}</section>`;
 }
 sourceResults(mode){
  const state=this.sourceReaders[mode];
  const normalize=text=>text.normalize('NFKD').replace(/\p{M}/gu,'').replace(/ـ/g,'').toLowerCase();
  if(!this.sourceIndex){
   this.sourceIndex=new Map();
   const stepText=step=>[step.text,step.arabic,...(step.items||[]).flatMap(({dua})=>[dua.arabic,dua.translation,dua.transliteration]),...(step.steps||[]).map(stepText)].join(' ');
   for(const row of this.sourcePack.entries){
    const text=[row.title,row.chapter,row.chapterNl,row.source,row.reference,...row.variations.flatMap(v=>[v.condition,v.label,...v.steps.map(stepText)])].join(' ');
    this.sourceIndex.set(row.id,normalize(text));
   }
  }
  const terms=normalize(state.query||'').trim().split(/\s+/).filter(Boolean);
  const marks=this.data.source_marks||{};
  const filter=state.filter||'all';
  const choices=[['favorites','Favorieten'],['learned','Geleerd']];
  if(mode==='dua')choices.unshift(['all','Alle dua’s']);
  const audioOnly=!!(state.audioOnly&&this.duaPlayer.links);
  const filters=choices.map(([key,label])=>{
   const selected=filter===key&&(key!=='all'||!audioOnly);
   return `<button type="button" class="btn ${selected?'selected':''}" aria-pressed="${selected}" data-action="source_filter" data-mode="${mode}" data-value="${key}">${esc(tr(label,this.locale))}</button>`;
  }).join('');
  const adhkar=mode==='adhkar',t=label=>esc(tr(label,this.locale));
  const topic=adhkar?ADHKAR_TOPICS.find(([id])=>id===state.topic)?.[2]:null;
  const pool=this.sourcePack.entries.filter(row=>row.adhkar===adhkar&&(!topic||topic.test(row.chapter)));
  if(!adhkar)pool.sort((a,b)=>Number(b.source==='QuranEnc')-Number(a.source==='QuranEnc'));
  const chapters=[...new Map(pool.map(r=>[r.chapter,this.locale==='nl'&&r.chapterNl||r.chapter])).entries()];
  const chapterMenu=`<label class="field">${t('Hoofdstuk')}<select data-source-chapter="${mode}"><option value="">${t('Alle hoofdstukken')} (${chapters.length})</option>${chapters.map(([key,title])=>`<option value="${attr(key)}" ${state.chapter===key?'selected':''}>${esc(title)}</option>`).join('')}</select></label>`;
  const audio=this.duaPlayer.links?`<button type="button" class="btn ${audioOnly?'selected':''}" aria-pressed="${audioOnly}" data-action="source_audio" data-mode="${mode}">${t('Met audio')}</button>`:'';
  const toolbar=`<div class="row">${filters}${audio}</div>`+(adhkar?'':chapterMenu);
  const entries=pool.filter(row=>(!audioOnly||this.duaPlayer.hasAudio(row))&&(!state.chapter||row.chapter===state.chapter)&&(filter==='all'||marks[filter]?.includes(row.id))&&terms.every(term=>this.sourceIndex.get(row.id).includes(term)));
  const total=`<small role="status">${entries.length} / ${pool.length}</small>`;
  if(!entries.length)return toolbar+total+'<p>'+t('Geen passende resultaten')+'</p>';
  const selected=entries.find(row=>row.id===state.id)||(adhkar?entries[0]:null);
  if(!selected){
   const size=6,start=Math.min(state.offset||0,Math.floor((entries.length-1)/size)*size);
   const titles=entries.slice(start,start+size).map(r=>`<button type="button" data-action="dua_read" data-value="${attr(r.id)}">
    <strong lang="${r.language==='nl'?'nl':'en'}">${esc(r.title)}</strong><small>${esc(this.locale==='nl'&&r.chapterNl||r.chapter)} · ${esc(r.reference)}</small><b aria-hidden="true">${marks.favorites?.includes(r.id)?'★':'›'}</b></button>`).join('');
   const page=(label,next)=>`<button type="button" class="btn small" data-action="dua_page" data-value="${next}" ${next<0||next>=entries.length?'disabled':''}>${t(label)}</button>`;
   return toolbar+`<div class="row split">${total}<small>${start+1}–${Math.min(start+size,entries.length)}</small></div><div class="dua-titles">${titles}</div>`+
    (entries.length>size?`<div class="row split">${page('Vorige',start-size)}${page('Volgende',start+size)}</div>`:'');
  }
  const options=[...new Set(entries.map(row=>row.source))].map(source=>{
   const rows=entries.filter(row=>row.source===source);
   return `<optgroup label="${attr(source)} (${rows.length})">${rows.map(row=>`<option value="${attr(row.id)}" ${row.id===selected.id?'selected':''}>${esc(row.title)}</option>`).join('')}</optgroup>`;
  }).join('');
  const variations=selected.variations.map(v=>`<section>${v.label?`<h5>${esc(v.label)}</h5>`:''}${v.condition?`<p>${esc(v.condition)}</p>`:''}${v.steps.map(step=>this.sourceStep(step,selected.id)).join('')}</section>`).join('');
  let credit;
  if(selected.source==='OpenDua')credit=`<a href="https://opendua.org/licence/data">OpenDua · Ihsan Labs / Human Development Fund</a> · v${esc(this.sourcePack.openVersion)} · Hisn al-Muslim · Sa'id ibn Ali ibn Wahf al-Qahtani · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>`;
  else if(selected.source==='Masnun Dua')credit='<a href="https://github.com/islamicapi/masnun-dua">Masnun Dua · IslamicAPI</a>';
  else if(selected.source==='QuranEnc')credit='<a href="https://quranenc.com/en/browse/dutch_center">QuranEnc · Nederlands Islamitisch Centrum · v2.0.10</a>';
  else if(/^(bukhari|muslim)-[0-9]+$/.test(selected.id))credit=`<a href="https://sunnah.com/${selected.id.replace('-',':')}">Sunnah.com · ${esc(selected.reference)}</a>`;
  else credit=esc(selected.source);
  const buttons=[['favorites','Favoriet toevoegen','Favoriet verwijderen'],['learned','Markeer als geleerd','Geleerd · ongedaan maken']].map(([field,add,remove])=>{
   const active=marks[field]?.includes(selected.id)===true;
   return `<button class="btn ${active?'selected':''}" aria-pressed="${active}" data-action="source_mark" data-field-name="${field}" data-value="${attr(selected.id)}">${esc(tr(active?remove:add,this.locale))}</button>`;
  }).join('');
  const language=selected.language==='nl'?'nl':'en';
  const selector=adhkar?`${toolbar}${total}<label class="field">${t('Zoek adhkar')}<select data-source-reader="adhkar">${options}</select></label>`:this.button('Terug naar de lijst','dua_back','','small');
  return `${selector}<div class="row">${buttons}</div><article lang="${language}" dir="ltr">${adhkar?'':`<h4>${esc(selected.title)}</h4>`}<small>${esc(selected.chapter)} · ${language.toUpperCase()}</small>${variations}<p>${esc(selected.reference)}</p><small>${credit}</small></article>`;
 }
 sourceStep(step,entry){
  const arabic=text=>text?`<p class="arabic" dir="rtl" lang="ar">${esc(text)}</p>`:'';
  if(step.type==='repeat')return `<section><b>× ${esc(step.times)}</b>${step.steps.map(s=>this.sourceStep(s,entry)).join('')}</section>`;
  if(step.type!=='recitation')return `<aside><b>${esc(step.type)}</b>${arabic(step.arabic)}${window.NoorHubReading.html(this.data.personal?.phonetic,step.arabic,step.transliteration)}<p>${esc(step.text)}</p></aside>`;
  const player=this.duaPlayer.marker(entry,step);
  const caption=player&&step.wholeRecording?`<small>${esc(tr('Je hoort de volledige reeks.',this.locale))}</small>`:'';
  return (step.speaker?`<b>${esc(step.speaker)}</b>`:'')+step.items.map(({dua,times})=>`<div>${times?`<b>× ${esc(times)}</b>`:''}${arabic(dua.arabic)}${window.NoorHubReading.html(this.data.personal?.phonetic,dua.arabic,dua.transliteration)}<p style="white-space:pre-line">${esc(dua.translation)}</p></div>`).join('')+caption+player;
 }
 async loadSourcePack(){
   if(!this.sourcePack){
    if(this.demo)this.sourcePack=window.NOORHUB_DUA_PACK;
    else{
     const response=await fetch('/noorhub-static/dua-sources.json');
     if(!response.ok)throw Error('OpenDua · Masnun Dua ('+response.status+')');
     this.sourcePack=await response.json();
    }
   }
   if(!this.sourcePack?.entries?.length)throw Error('OpenDua · Masnun Dua: ∅');
 }
 adhkarSession(){
  const routes=this.data.adhkar_routes||{};
  const prayers=['fajr','dhuhr','asr','maghrib','isha'].filter(key=>routes[key]?.length);
  const titles={morning:'Ochtendadhkar',evening:'Avondadhkar',bedtime:'Voor het slapengaan',fajr:'Fajr',dhuhr:'Dhuhr',asr:'Asr',maghrib:'Maghrib',isha:'Isha'};
  const period=this.adhkarPeriod;
  const shapes={
   morning:'M3 19h18M6 16a6 6 0 1 1 12 0M12 2v3M2 9l2 1m16 0 2-1M12 16V9m-3 3 3-3 3 3',
   evening:'M3 19h18M6 16a6 6 0 1 1 12 0M12 2v3M2 9l2 1m16 0 2-1M12 9v7m-3-3 3 3 3-3',
   bedtime:'M20 15a9 9 0 0 1-11-12 9 9 0 1 0 11 12M18 3v6m-3-3h6',
   prayer:'M4 20v-9q0-4 8-8 8 4 8 8v9zM9 20v-5q3-5 6 0v5M2 20h20'
  };
  const tab=key=>{
   const prayer=key==='prayer',route=routes[key]||[],saved=this.data.adhkar_sessions?.[key];
   const progress=saved?.done?route.length:Math.max(0,route.findIndex(r=>r.id===saved?.id));
   const hint=prayer?prayers.map(k=>titles[k]).join(' · '):saved?.done?tr('Sessie afgerond',this.locale):
    (saved?tr('Hervatten',this.locale)+' · ':'')+progress+' / '+route.length;
   return `<button type="button" data-action="${prayer?'adhkar_prayers':'adhkar_open'}" data-value="${key}" aria-pressed="${prayer?!!this.showAdhkarPrayers:period===key}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${shapes[key]}"/></svg>
    <strong>${esc(tr(prayer?'Na het gebed':titles[key],this.locale))}</strong><small>${esc(hint)}</small>
    ${prayer?'':`<progress ${!saved?.done&&(!period||period===key)?'data-breathe':''} value="${progress}" max="${route.length}" aria-label="${attr(tr(titles[key],this.locale))}"></progress>`}</button>`;
  };
  let tabs=['morning','evening','bedtime'].filter(key=>routes[key]?.length).map(tab).join('');
  if(prayers.length)tabs+=tab('prayer');
  if(!tabs)return '';
  const prayerTabs=this.showAdhkarPrayers?`<div class="row">${prayers.map(key=>this.button(titles[key],'adhkar_open',key,period===key?'selected':'small')).join('')}</div>`:'';
  let body='';
  if(period&&routes[period]?.length&&this.sourcePack){
   const route=routes[period],state=this.data.adhkar_sessions?.[period];
   const index=route.findIndex(row=>row.id===(state?.id||route[0].id));
   const item=route[index],entry=this.sourcePack.entries.find(row=>row.id===(item?.entry||item?.id));
   const variation=entry?.variations[item?.variant];
   if(state?.done||!variation){
    body=`<p>${esc(tr(state?.done?'Sessie afgerond':'Tekst niet beschikbaar',this.locale))}</p>${this.button('Nieuwe sessie','adhkar_step','restart')}`;
   }else{
    const count=Math.min(state?.count||0,item.target);
    const action=(label,step,disabled)=>`<button class="btn" data-action="adhkar_step" data-value="${step}" ${disabled?'disabled':''}>${esc(tr(label,this.locale))}</button>`;
    const steps=variation.steps.flatMap(step=>{
     if(!item.text||step.type!=='recitation')return [step];
     const items=step.items.filter(i=>i.dua.id===item.text);
     return items.length?[{...step,items,wholeRecording:step.items.length>items.length}]:[];
    });
    const counter=item.target?`<p role="status"><span>Herhalingen</span> <strong data-session-count>${count} / ${item.target}</strong></p>`:'';
    body=`<h4>${esc(tr(titles[period],this.locale))} · ${index+1} / ${route.length}</h4>
     <article data-i18n-skip lang="en" dir="ltr">${steps.map(step=>this.sourceStep(step,entry.id)).join('')}<small>${esc(entry.reference)} · <a href="https://opendua.org/">OpenDua</a> · <a href="https://opendua.org/licence/data">CC BY 4.0</a></small></article>
     ${counter}<div class="row">
     ${item.target?action('− 1','undo',count===0)+action('+ 1','count',count>=item.target):''}${action(index+1===route.length?'Afronden':'Volgende','next',count<item.target)}
     ${this.button('Pauzeren','adhkar_pause')}</div>`;
   }
  }
  return `<section class="remembrance" data-adhkar-session><div class="adhkar-moments">${tabs}</div>${prayerTabs}${body}</section>`;
 }
 async openSourceLibrary(mode){
  this.sourceReaders??={};
  this.sourceReaders[mode]={open:true};
  this.render();
  try{
   await this.loadSourcePack();
  }catch(error){this.sourcePack=null;this.sourceReaders[mode].open=false;this.toast(error.message,true);}
  this.render();
 }
 duaLibrary(){const p=this.data.personal,l=this.data.learning||{},duas=l.duas||[],learned=p.dua_learned||[],fav=p.dua_favorites||[];const row=d=>`<div class="quote" data-dua-id="${attr(d.id)}" data-dua-search="${attr([d.title,d.arabic,d.nl,...d.keywords,...d.topics,d.source].join(' ').toLocaleLowerCase())}" data-dua-favorite="${fav.includes(d.id)}" data-dua-learned="${learned.includes(d.id)}"><strong>${esc(d.title)}</strong>${d.id===l.dua_daily?'<span class="pill" style="margin-inline-start:8px">Dua van vandaag</span>':''}<div class="arabic" lang="ar" dir="rtl">${esc(d.arabic)}</div>${window.NoorHubReading.html(p.phonetic,d.arabic,d.transliteration)}<div lang="${attr(this.locale)}" dir="auto" class="source-text" data-i18n-skip>${esc(this.locale==="nl"?d.nl:(TEXTS[d.nl]?.[this.locale]||tr("Vertaling niet beschikbaar",this.locale)))}</div><small class="muted" data-i18n-skip>${esc(d.source)}</small><div class="row" style="margin-top:8px">${this.button(fav.includes(d.id)?'Favoriet verwijderen':'Favoriet toevoegen','personal:dua_favorite',d.id,fav.includes(d.id)?'selected':'small')}${this.button(learned.includes(d.id)?'Geleerd · ongedaan maken':'Markeer als geleerd','personal:dua_learned',d.id,learned.includes(d.id)?'selected':'small')}</div>${this.duaPlayer.marker(d.id)||'<small class="muted">Audio nog niet beschikbaar</small>'}</div>`;
 const ordered=[...duas].sort((a,b)=>Number(b.id===l.dua_daily)-Number(a.id===l.dua_daily));
 return `<p class="muted">Voortgang voor je eigen profiel.</p><div class="row">${this.button(p.dua_daily_unlearned?'Dagselectie: nog te leren':'Dagselectie: alle dua’s','dua_daily_mode',String(!p.dua_daily_unlearned),p.dua_daily_unlearned?'selected':'small')}</div>${l.dua_all_learned?'<p class="note">Alles geleerd! Herhaal de dua van vandaag.</p>':''}<div class="row split"><strong>${learned.length} / ${duas.length}</strong><span class="muted">Geleerd</span></div><div class="progress"><span style="width:${duas.length?learned.length/duas.length*100:0}%"></span></div><div class="field"><label for="dua-search">Zoek dua</label><input id="dua-search" data-dua-search-input type="search" value="${attr(this.duaQuery)}" placeholder="Onderwerp of trefwoord"></div><div class="row">${[['all','Alle dua’s'],['favorites','Favorieten'],['unlearned','Nog te leren'],['learned','Geleerd']].map(([key,label])=>this.button(label,'dua_filter',key,this.duaFilter===key?'selected':'small')).join('')}</div><div class="vstack" style="margin-top:12px">${ordered.map(row).join('')}</div><p data-dua-empty class="muted" hidden>Geen passende dua gevonden.</p><p class="muted">Drie teksten met bronvermelding. De controle van rechten, vertaling en audio is nog niet afgerond.</p>`;}
 filterDuas(){const q=this.duaQuery.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);let count=0;for(const row of this.shadowRoot.querySelectorAll('[data-dua-id]')){const match=q.every(x=>row.dataset.duaSearch.includes(x))&&(this.duaFilter==='all'||this.duaFilter==='favorites'&&row.dataset.duaFavorite==='true'||this.duaFilter==='learned'&&row.dataset.duaLearned==='true'||this.duaFilter==='unlearned'&&row.dataset.duaLearned==='false');row.hidden=!match;if(match)count++;}const empty=this.shadowRoot.querySelector('[data-dua-empty]');if(empty)empty.hidden=!!count;}
 dhikrHistory(){const p=this.data.personal,items=Object.entries(p.dhikr_history||{}) .sort((a,b)=>b[0].localeCompare(a[0])).filter(([day])=>{const end=Date.parse((this.data.learning?.day||this.localDay(this.now()))+'T00:00:00Z');const delta=(end-Date.parse(day+'T00:00:00Z'))/86400000;return delta>=0&&delta<this.dhikrPeriod;});return `<div class="row">${[7,30,90].map(days=>this.button(String(days)+' dagen','dhikr_period',days,this.dhikrPeriod===days?'selected':'small')).join('')}</div><p class="muted">Getelde herhalingen in gekozen periode: <strong>${items.reduce((sum,[,n])=>sum+n,0)}</strong></p><p class="muted">Je kunt tot 90 dagen geschiedenis bewaren in je profiel. De teller op nul zetten bewaart je geschiedenis.</p>${this.button(p.dhikr_history_enabled?'Geschiedenis stoppen':'Geschiedenis bijhouden','learning_history',String(!p.dhikr_history_enabled))}<div class="vstack">${items.map(([day,n])=>`<div class="row split"><span data-i18n-skip>${esc(day)}</span><strong>${esc(n)}</strong></div>`).join('')||'<p class="muted">Nog geen geschiedenis.</p>'}</div>${this.button('Geschiedenis wissen','learning_clear','dhikr_history_clear','small')}`;}
 donationCard(language,frequency,title){
  const {url,svg}=donationCode(language,frequency);
  return `<div class="quote"><a class="btn primary" href="${attr(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a><details><summary>QR-code tonen</summary>${svg}<small class="muted" data-i18n-skip dir="ltr">${esc(url)}</small></details></div>`;
 }
 fastAlarm(){
  const {settings:s,catalog,fast_wake}=this.data,today=this.localDay(this.now());
  const dates=(s.fast_alarm_dates||[]).filter(day=>day>=today);
  return `<details data-editor="fast-alarm"><summary>Huishoudwekker buiten Ramadan</summary>
   <label>Wekdatum <input type="date" data-fast-alarm-date min="${today}" value="${today}"></label>
   ${this.button('Wekdatum toevoegen','fast_alarm_add')}
   ${dates.map(day=>`<p><time>${esc(day)}</time> ${this.button('Wekdatum verwijderen','fast_alarm_remove',day,'small')}</p>`).join('')}
   ${this.field('fast_alarm_minutes','Minuten vóór Fajr',s.fast_alarm_minutes,{type:'number',min:1,max:180})}
   ${this.field('fast_alarm_url','Bestaande wekbron',s.fast_alarm_url)}
   ${this.toggle('Wekker op gekozen datums',this.data.timezone,'fast_alarm_enabled',s.fast_alarm_enabled,!dates.length||!s.fast_alarm_speaker||!(s.fast_alarm_url||s.tts))}
   ${fast_wake?esc(this.date(new Date(fast_wake))+' · '+this.time(fast_wake)):s.fast_alarm_enabled?'<p>Geen passende Fajr in de geladen kalender</p>':''}
   ${s.fast_alarm_speaker&&(s.fast_alarm_url||s.tts)?this.button('Wekker testen','run','fast_wake'):''}
   </details>`;
 }
 fastingPlan(){
  const today=this.localDay(this.now()), future=new Date(Date.parse(today+'T12:00:00Z')+365*86400000).toISOString().slice(0,10);
  const days=(this.data.personal.planned_fasts||[]).filter(day=>day>=today);
  const c=calendarContext(this);
  const initial=canSuggestFast(today,c,this.data.personal)?today:'';
  return `<section><label>Mijn vastenplanning <input type="date" data-fast-date required min="${today}" max="${future}" value="${initial}"></label>
    ${this.button('Dag plannen','fast_add')}${days.map(day=>`<p><time>${esc(day)}</time> ${this.data.personal.fast_reminders?.includes(day)&&canSuggestFast(day,c,this.data.personal)?'<span class="pill">Herinnering in kalender</span>':''} ${this.button('Dag verwijderen','fast_remove',day,'small')}</p>`).join('')}</section>`;
 }
 givingProjects(){
  const enabled=this.data.settings.sadaqah_projects;
  return GIVING_PROJECTS.filter(project=>!Array.isArray(enabled)||enabled.includes(project.id));
 }
 sadaqah(){
  const projects=this.givingProjects(),selected=projects.find(p=>p.id===this.donationProject)||projects[0];
  const choices=projects.map(p=>`<button type="button" data-action="sadaqah_project" data-value="${p.id}" aria-pressed="${p===selected}"><span aria-hidden="true">${p.icon}</span><span>${esc(tr(p.name,this.locale))}</span></button>`).join('');
  const project=selected?`<div class="giving-projects">${choices}</div><p aria-live="polite">${esc(tr(selected.text,this.locale))}</p><p><a data-project-source href="https://ihhnl.org/project/${selected.slug}/" hreflang="nl" target="_blank" rel="noopener noreferrer">${esc(tr('Projectinformatie bij IHH Nederland',this.locale))} (NL)</a></p>`:'';
  return `<p>Steun een goed doel of geef tijd en aandacht.</p><div class="quote"><strong>IHH Nederland</strong>${project}<div class="sadaqah-links">${this.donationCard(this.locale,'once','Eenmalig doneren')}${this.donationCard(this.locale,'month','Maandelijks doneren')}</div><p class="muted">Je verlaat NoorHub. IHHNL verzorgt de donatie; NoorHub verwerkt geen betaling en bevestigt geen donatie.</p><a href="https://ihhnl.org/" target="_blank" rel="noopener noreferrer" data-i18n-skip>ihhnl.org</a></div>`;
 }
 quizScoreCard(){
  const board=this.data.household.quiz_board;
  if(!this.enabled(30)||!board)return '';
  const quiz=customElements.get('noorhub-family-quiz');
  return `<section data-quiz-board data-i18n-skip lang="nl"><h3>Quizranglijst</h3>
   ${quiz.rankingTable(this.quizProfiles(),board,p=>this.profilesUI.avatar(p.id),this.quizPeriod)}</section>`;
 }
 quizDemoSave=async result=>{
  const board=await window.noorhubDemoQuiz.save(result);
  this.refreshFamily();
  return board;
 };
 quizProfiles(){
  const family=this.data.household;
  const ids=family.linked?[family.active]:Object.keys(family.members);
  return ids.map(id=>({id,name:this.profilesUI.name(id),avatar:family.avatars?.[id]}));
 }
 moduleCard(id){const d=this.data,s=d.settings,p=d.personal;let body='';let wide=false;switch(id){
 case 1:wide=this.page==='home'||this.visual('prayer_layout')==='sky';body=this.prayerTable()+this.toggle('Automatische adhan','','adhan_enabled',s.adhan_enabled);break;
 case 2:{
  const context=calendarContext(this),season=ramadanWindow(context);
  return season?this.ramadanCard(season,context.date(season.start).year):'';
 }
 case 29:body=this.journey.card();break;
 case 28:body=screenCard(this,false,esc,key=>esc(tr(key,this.locale)));break;
 case 27:body=this.profilesUI.verseCard(false,VERSE_CHAPTERS,alarmSounds);break;
 case 26:wide=true;body=this.radio.markup(this.visual('radio_layout'));break;
 case 3:case 4:case 19:body=`${id===3?this.scheduleShortcut():''}${id===3&&this.studioAyah?`<div class="legacy" data-legacy="119" tabindex="-1" data-verse="${attr(this.studioAyah)}"></div>`:''}<div class="legacy" data-legacy="${id}"><p class="muted">Kaart laden…</p></div>`;break;
 case 32:body=this.sierahLibrary();break;
 case 22:body='<div data-legacy="22"></div>';break;
 case 24:body='<div data-legacy="24"></div>';break;
 case 25:return '';
 case 5:if(!this.profilesUI.admin){body='<span class="pill" data-live="focus-detail">'+(d.focus?'TV-blokkade actief':'TV-blokkade uit')+'</span>';break;}body=`<span class="pill" data-live="focus-detail">${d.focus?'TV-blokkade actief':'TV-blokkade uit'}</span>${this.focusRelease()}${this.tvChoices()}${this.toggle('TV blokkeren','Direct uit bij inschakelen. Geen polling.','tv_manual',s.tv_manual)}${this.toggle('Automatisch rond gebed','Adhan tot iqama + '+s.prayer_minutes+' min; zonder iqama vanaf adhan','tv_prayer',s.tv_prayer)}<p class="muted">Internetblokkering volgt later; TV wordt nooit automatisch aangezet.</p>`;break;
 case 6:wide=true;body='<div data-cal-root></div>';break;
 case 7:body=this.dhikrDial();break;
 case 31:body=this.adhkarSession()+(this.adhkarPeriod?'':this.sourceLibrary('adhkar'));break;
 case 9:body=this.sourceLibrary('dua')+((this.demo?window.NOORHUB_DUA_PACK:d.dua_pack)?'<details data-editor="daily-duas"><summary>Dagelijkse selectie · 3 dua’s</summary>'+this.duaLibrary()+'</details>':this.duaLibrary());break;
 case 23:body=this.sadaqah();break;
 case 10:body=this.visual('tahajjud_layout')==='sanctuary'?this.nightPlanner.markup():this.nightPreview();break;
 case 11:if(!this.profilesUI.admin){body='<span class="pill">'+(s.scene_enabled?'Ingeschakeld':'Uit')+'</span>';break;}body=`${this.sceneChoices()}${this.scenePolicy()}${this.toggle('Lichtscène bij gebed','Activeert de gekozen Home Assistant-scène bij adhan','scene_enabled',s.scene_enabled)}${this.button('Scène kiezen','module_settings',11,'small')}`;break;
 case 12:body='<div class="legacy" data-legacy="112"></div>';break;
 case 30:body=(this.demo?window.noorhubFamilyQuiz?.length:d.has_family_quiz)?
  `<div class="quiz-invite"><svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 9h20v12c0 18-20 18-20 0zM22 14H11q0 15 14 15m17-15h11q0 15-14 15M32 35v11m-10 5h20m-16-5h12M13 38v8m-4-4h8m34-5v8m-4-4h8"/></svg>
   <strong>Speel alleen of samen met je gezin</strong>
   ${this.button('Speel de gezinsquiz','family_quiz','','primary')}</div>`+this.quizScoreCard():'<p class="muted">Er zijn geen quizvragen beschikbaar.</p>';break;
 case 13:body=this.kidsCourse.card();break;
 case 14:body=this.fridayCard();break;
 case 15:body=this.visual('fasting_layout')==='oasis'?this.fastingPlanner.markup():
  `<div style="margin-bottom:12px"><span class="pill" data-cal-fasting data-i18n-skip></span></div>${d.household?.competition?'':this.button(p.fasting?.[this.localDay(this.now())]?'✓ Vandaag geregistreerd':'Vandaag vasten registreren','personal:fasting','',p.fasting?.[this.localDay(this.now())]?'selected':'primary')}${this.fastingPlan()}${this.wakeLine('fast-wake')}`;break;
 case 16:body=`${this.zakatReminder()}${this.select('currency','Valuta',CURRENCIES.map(id=>({id,name:id})),s.currency||'EUR',null)}<p class="muted">Geldbedragen worden niet omgerekend. Gebruik één valuta voor alle velden.</p><div class="grid">${[['cash','Spaargeld'],['gold','Goud/zilverwaarde'],['other','Overige relevante bezittingen'],['debt','Direct aftrekbare schuld'],['nisab','Eigen nisab']].map(([k,l])=>this.field('zakat_'+k,l,this.zakat[k]??'',{type:'number',min:0,max:1000000000,step:1/this.zakatScale()})).join('')}</div><div data-zakat-summary aria-live="polite">${this.zakatSummary()}</div><p class="muted">Eenvoudige rekenhulp, geen religieus of financieel oordeel. Controleer nisab, hawl, bezittingen en aftrekposten bij een deskundige. Bedragen worden niet opgeslagen.</p>`;break;
 default:body='<p>Gebruik het instellingenpaneel.</p>';
 }return this.card(id,body,wide);}
 resetZakat(){this.zakat={cash:0,gold:0,other:0,debt:0,nisab:0};}
 zakatReminder(edit=false){
  const day=this.data.personal.zakat_reminder||'';
  if(edit)return '<label>Herinneringsdatum (gregoriaans)<input type="date" data-zakat-day value="'+attr(day)+'"></label>'+this.button('Herinnering opslaan','zakat_save','')+(day?this.button('Herinnering verwijderen','zakat_clear',''):'');
  if(!day)return '';
  return '<p role="status" data-zakat-due '+(day>this.localDay(this.now())?'hidden':'')+'><strong>'+esc(tr('Tijd voor je Zakat-controle',this.locale))+'</strong> · '+esc(day)+'</p>';
 }
 zakatFormat(){return new Intl.NumberFormat(this.locale,{style:'currency',currency:this.data.settings.currency||'EUR'});}
 zakatScale(){return 10**this.zakatFormat().resolvedOptions().maximumFractionDigits;}
 zakatSummary(){
  const z=this.zakat, money=this.zakatFormat(), scale=this.zakatScale();
  const result=text=>'<div class="big" id="zakat-result">'+esc(text)+'</div>';
  if(Object.values(z).some(value=>value===null))return result(tr('Waarde buiten het toegestane bereik',this.locale));
  const units=key=>Math.round(z[key]*scale);
  const assets=units('cash')+units('gold')+units('other');
  const net=Math.max(0,assets-units('debt')), threshold=units('nisab');
  const values=[['Bezittingen',assets],['Direct aftrekbare schuld',units('debt')],['Netto grondslag',net],['Eigen nisab',threshold]];
  const rows=values.map(([label,amount])=>'<dt>'+esc(tr(label,this.locale))+'</dt><dd>'+esc(money.format(amount/scale))+'</dd>').join('');
  return '<dl>'+rows+'</dl><span class="muted">'+esc(tr('Indicatieve zakat (2,5%)',this.locale))+'</span>'+
   result(threshold?money.format((net>=threshold?Math.round(net/40):0)/scale):tr('Voer nisab in',this.locale));
 }
 moduleRow([id,name,,,description]){
  const admin=this.profilesUI.admin;
  const managed=this.profilesUI.managed(id);
  const title=managed?tr('Beheerder vereist',this.locale):'';
  const lock=managed?`<span class="module-lock" role="img" aria-label="${attr(title)}" title="${attr(title)}"><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg></span>`:'';
  let content,action='';
  if(id===25&&this.entitled(25)){
   const state=this.data.household?.competition?'Ingeschakeld':'Uit';
   content=`<div class="toggle"><div><strong>${esc(name)}</strong><small>${esc(tr(state,this.locale))}</small></div></div>`;
   if(admin)action=this.button('Gezinsprofielen','family_settings','','small');
  }else{
   const active=this.enabled(id),missingTV=id===28&&!this.data.screen_time?.visible;
   // Limited snapshots omit the shared TV and scene configuration. Show the
   // switch state instead of asking the profile to configure those devices.
   const status=managed&&this.entitled(id)?(active?'Ingeschakeld':'Uit'):
    missingTV&&this.entitled(id)?'TV selecteren':this.status(id)[0];
   content=this.toggle(name,description+' · '+status,'module:'+id,active,managed||id===20||missingTV||!this.entitled(id));
   if(this.page==='modules'&&active)action=this.moduleGear(id);
   if(this.page==='modules'&&!this.entitled(id)&&Object.hasOwn(PLANNER_PREVIEWS,DISPLAY_MODULES[id]))
    action=this.button('Voorbeeld','planner_preview',DISPLAY_MODULES[id],'small');
  }
  let sample='';
  if(!this.entitled(id)&&id===32){
   const lesson=Sierah.lessons(this.data.sierah_sample||[],this.locale)?.[0];
   if(lesson)sample='<h4>'+esc(lesson.title)+'</h4>'+lesson.passages.map(p=>'<strong>'+esc(p.title)+'</strong><p>'+esc(p.text)+'</p><small>'+p.sources.map(s=>esc(s.label||s.title||s.url||'')).join(' · ')+'</small>').join('');
  }
  if(!this.entitled(id)&&id===22)sample='<div data-legacy="22" data-sample></div>';
  if(sample)sample='<details data-editor="lesson-'+id+'"><summary>'+esc(tr('Proefles',this.locale))+' · '+esc(tr(name,this.locale))+'</summary>'+sample+'</details>';
  if(this.page==='modules'&&!this.entitled(id)){
   const upgrade=this.upgradeButton(id);
   if(upgrade||sample||action)return `<div class="module-row plan-locked" data-module-row="${id}">${content}${lock}<div class="module-links">${upgrade}${action}${sample}</div></div>`;
  }
  return `<div class="module-row" data-module-row="${id}">${content}${lock}${action}</div>`+sample;
 }
 modules(){
  const help=this.profilesUI.admin?
   'Kies zelf wat je ziet. Vergrendelde modules horen bij een hoger abonnement. Uitschakelen stopt ook nieuwe automatische acties. Control Center blijft altijd beschikbaar.':
   'De beheerder zet modules met een slotje aan of uit. Via het tandwiel pas je je eigen instellingen aan.';
  const groups=MODULE_CATEGORIES.map(category=>{
   const rows=this.data.modules.filter(row=>row[2]===category).map(row=>this.moduleRow(row));
   return `<section class="card"><h3 style="margin:0 0 4px">${esc(category)}</h3>${rows.join('')}</section>`;
  });
  return `<p class="muted">${esc(tr(help,this.locale))}</p><div class="note row split"><span>Jouw abonnement: <strong>${esc(this.planName(this.data.license.plan))}</strong> · ${this.data.license.allowed_modules.length}/${this.data.modules.length} beschikbaar</span>${this.button('Bekijk abonnementen','page','subscription','small')}</div><div class="grid">${groups.join('')}</div>`;
 }
 billingWords(){
  const text={
 "nl": [
  "per maand",
  "per jaar",
  "Automatische verlenging voor hetzelfde bedrag per gekozen periode. Na het eerste jaar kun je met maximaal één maand opzegtermijn stoppen. Te veel betaald jaargeld krijg je naar rato terug.",
  "Ik ga akkoord met vooruitbetaling en automatische verlenging via Mollie. NoorHub stuurt mijn installatie-ID en pakketkeuze naar de licentiedienst. Doorgaan?",
  "Veilig betalen via Mollie",
  "Opzeggen",
  "De automatische verlenging stoppen?",
  "Verlenging gestopt",
  "Betaling in behandeling",
  "Actief",
  "Controleer de betaalstatus",
  "Nu controleren",
  "Kies Plus of Family in NoorHub bij Abonnement. Na betaling via Mollie wordt je licentie automatisch geactiveerd.",
  "Verwijder de licentie uit je winkelwagen. Je sluit deze af in NoorHub.",
  "Open NoorHub",
  "Sluiten",
  "Machtiging in behandeling",
  "Inclusief btw"
 ],
 "en": [
  "per month",
  "per year",
  "Renews automatically for the same amount each period. After the first year, cancel with up to one month’s notice and a pro rata refund of unused annual fees.",
  "I agree to prepayment and automatic renewal via Mollie. NoorHub sends my installation ID and plan to its licensing service. Continue?",
  "Pay securely via Mollie",
  "Cancel subscription",
  "Stop automatic renewal?",
  "Renewal stopped",
  "Payment pending",
  "Active",
  "Check payment status",
  "Check now",
  "Choose Plus or Family under Subscription in NoorHub. Your licence activates automatically after payment via Mollie.",
  "Remove the licence from your cart and subscribe in NoorHub.",
  "Open NoorHub",
  "Close",
  "Mandate pending",
  "VAT included"
 ],
 "de": [
  "pro Monat",
  "pro Jahr",
  "Automatische Verlängerung zum gleichen Preis je Zeitraum. Nach dem ersten Jahr gilt eine Kündigungsfrist von maximal einem Monat mit anteiliger Erstattung des Jahresbeitrags.",
  "Ich stimme der Vorauszahlung und automatischen Verlängerung über Mollie zu. NoorHub sendet Installations-ID und Tarif an den Lizenzdienst. Fortfahren?",
  "Sicher mit Mollie bezahlen",
  "Kündigen",
  "Automatische Verlängerung beenden?",
  "Verlängerung beendet",
  "Zahlung ausstehend",
  "Aktiv",
  "Zahlungsstatus prüfen",
  "Jetzt prüfen",
  "Wähle Plus oder Family unter Abonnement in NoorHub. Nach der Zahlung über Mollie wird deine Lizenz automatisch aktiviert.",
  "Entferne die Lizenz aus dem Warenkorb und buche sie in NoorHub.",
  "NoorHub öffnen",
  "Schließen",
  "Mandat ausstehend",
  "Inkl. MwSt."
 ],
 "fr": [
  "par mois",
  "par an",
  "Renouvellement automatique au même tarif par période. Après la première année, résiliation avec un préavis maximal d’un mois et remboursement au prorata du montant annuel.",
  "J’accepte le paiement anticipé et le renouvellement automatique via Mollie. NoorHub transmet mon identifiant d’installation et ma formule au service de licences. Continuer ?",
  "Payer avec Mollie",
  "Résilier",
  "Arrêter le renouvellement automatique ?",
  "Renouvellement arrêté",
  "Paiement en attente",
  "Actif",
  "Vérifier le paiement",
  "Actualiser",
  "Choisissez Plus ou Family dans Abonnement sur NoorHub. Activation automatique après paiement via Mollie.",
  "Retirez la licence du panier et abonnez-vous dans NoorHub.",
  "Ouvrir NoorHub",
  "Fermer",
  "Mandat en attente",
  "TTC"
 ],
 "es": [
  "al mes",
  "al año",
  "Renovación automática por el mismo importe cada período. Tras el primer año, cancelación con un máximo de un mes de preaviso y reembolso proporcional de la cuota anual.",
  "Acepto el pago por adelantado y la renovación automática mediante Mollie. NoorHub envía el identificador de instalación y el plan al servicio de licencias. ¿Continuar?",
  "Pagar con Mollie",
  "Cancelar suscripción",
  "¿Detener la renovación automática?",
  "Renovación detenida",
  "Pago pendiente",
  "Activo",
  "Revisar el pago",
  "Actualizar",
  "Elige Plus o Family en Suscripción en NoorHub. Activación automática tras el pago mediante Mollie.",
  "Quita la licencia del carrito y suscríbete desde NoorHub.",
  "Abrir NoorHub",
  "Cerrar",
  "Mandato pendiente",
  "IVA incluido"
 ],
 "tr": [
  "aylık",
  "yıllık",
  "Her dönem aynı tutarla otomatik yenilenir. İlk yıldan sonra en fazla bir ay önceden bildirerek iptal edebilirsiniz. Yıllık ücretin kullanılmayan kısmı iade edilir.",
  "Mollie ile peşin ödemeyi ve otomatik yenilemeyi kabul ediyorum. NoorHub kurulum kimliğimi ve planımı lisans hizmetine gönderir. Devam edilsin mi?",
  "Mollie ile öde",
  "Aboneliği iptal et",
  "Otomatik yenileme durdurulsun mu?",
  "Yenileme durduruldu",
  "Ödeme bekleniyor",
  "Etkin",
  "Ödemeyi kontrol et",
  "Şimdi kontrol et",
  "NoorHub içinde Abonelik bölümünden Plus veya Family seçin. Mollie ile ödemeden sonra lisans otomatik etkinleşir.",
  "Lisansı sepetten kaldırıp NoorHub içinde abone olun.",
  "NoorHub’ı aç",
  "Kapat",
  "Yetki bekleniyor",
  "KDV dahil"
 ],
 "id": [
  "per bulan",
  "per tahun",
  "Diperpanjang otomatis dengan harga yang sama setiap periode. Setelah tahun pertama, pembatalan dengan pemberitahuan maksimal satu bulan dan pengembalian biaya tahunan secara proporsional.",
  "Saya setuju membayar di muka dan memperpanjang otomatis melalui Mollie. NoorHub mengirim ID instalasi dan paket ke layanan lisensi. Lanjutkan?",
  "Bayar melalui Mollie",
  "Batalkan langganan",
  "Hentikan perpanjangan otomatis?",
  "Perpanjangan dihentikan",
  "Menunggu pembayaran",
  "Aktif",
  "Periksa pembayaran",
  "Periksa sekarang",
  "Pilih Plus atau Family di bagian Langganan di NoorHub. Lisensi aktif otomatis setelah pembayaran melalui Mollie.",
  "Hapus lisensi dari keranjang dan berlangganan melalui NoorHub.",
  "Buka NoorHub",
  "Tutup",
  "Menunggu persetujuan",
  "Termasuk PPN"
 ],
 "ar": [
  "شهريًا",
  "سنويًا",
  "تجديد تلقائي بنفس المبلغ لكل فترة. بعد السنة الأولى يمكنك الإلغاء بإشعار لا يتجاوز شهرًا واسترداد الجزء المتبقي من الرسوم السنوية بالتناسب.",
  "أوافق على الدفع المسبق والتجديد التلقائي عبر Mollie. يرسل NoorHub معرّف التثبيت والباقة إلى خدمة الترخيص. هل تريد المتابعة؟",
  "الدفع بأمان عبر Mollie",
  "إلغاء الاشتراك",
  "هل تريد إيقاف التجديد التلقائي؟",
  "تم إيقاف التجديد",
  "بانتظار الدفع",
  "نشط",
  "تحقق من الدفع",
  "تحقق الآن",
  "اختر Plus أو Family ضمن الاشتراك في NoorHub. يُفعّل الترخيص تلقائيًا بعد الدفع عبر Mollie.",
  "أزل الترخيص من السلة واشترك من داخل NoorHub.",
  "افتح NoorHub",
  "إغلاق",
  "بانتظار التفويض",
  "شامل الضريبة"
 ],
 "ur": [
  "ماہانہ",
  "سالانہ",
  "ہر مدت میں اسی رقم پر خودکار تجدید ہوگی۔ پہلے سال کے بعد زیادہ سے زیادہ ایک ماہ کے نوٹس پر منسوخی اور باقی سالانہ رقم کی تناسب سے واپسی ہوگی۔",
  "میں Mollie کے ذریعے پیشگی ادائیگی اور خودکار تجدید پر رضامند ہوں۔ NoorHub انسٹالیشن آئی ڈی اور پیکج لائسنس سروس کو بھیجتا ہے۔ آگے بڑھیں؟",
  "Mollie کے ذریعے ادائیگی",
  "رکنیت منسوخ کریں",
  "خودکار تجدید روک دیں؟",
  "تجدید روک دی گئی",
  "ادائیگی کا انتظار ہے",
  "فعال",
  "ادائیگی دیکھیں",
  "ابھی چیک کریں",
  "NoorHub میں رکنیت کے تحت Plus یا Family منتخب کریں۔ Mollie سے ادائیگی کے بعد لائسنس خود فعال ہو جائے گا۔",
  "لائسنس ٹوکری سے نکالیں اور NoorHub سے رکنیت لیں۔",
  "NoorHub کھولیں",
  "بند کریں",
  "اجازت کا انتظار ہے",
  "ٹیکس سمیت"
 ]
};
  return text[this.locale?.split('-')[0]]||text.en;
 }
 billingOffer(tier,term){
  if(!['plus','family'].includes(tier)||!['month','year'].includes(term))throw Error('plan');
  const cents=(tier==='plus'?499:899)*(term==='month'?1:10);
  const title=tier==='plus'?'Plus':'Family',w=this.billingWords();
  const money=new Intl.NumberFormat(this.locale,{style:'currency',currency:'EUR'}).format(cents/100);
  return {money,trialConsent:'trial-v1:'+tier+':'+term+':1:'+cents,title:title+' · '+money+' '+w[term==='month'?0:1],consent:'renew-v1:'+tier+':'+term+':'+cents};
 }
 trialAvailable(l){
  const s=l.automatic;
  return !!s&&(s.state==='waiting'?s.trial===true:this.canPurchase(l)&&!s.trialUsed);
 }
 billingStartChoice(offer){
  const labels={
   nl:['Hoe wil je starten?','Eerst een proefmaand','Daarna','Direct starten zonder proefmaand'],
   en:['How would you like to start?','Start with a trial month','Then','Start now without a trial'],
   ar:['كيف تريد البدء؟','ابدأ بشهر تجريبي','ثم','ابدأ الآن بدون فترة تجريبية'],
   fr:['Comment souhaitez-vous commencer ?','Un mois d’essai','Puis','Commencer sans essai'],
   de:['Wie möchtest du starten?','Mit einem Probemonat','Danach','Sofort ohne Probemonat starten'],
   tr:['Nasıl başlamak istersin?','Bir aylık deneme','Sonrasında','Deneme olmadan hemen başla'],
   es:['¿Cómo quieres empezar?','Un mes de prueba','Después','Empezar ahora sin prueba'],
   id:['Bagaimana Anda ingin memulai?','Coba satu bulan','Selanjutnya','Mulai sekarang tanpa uji coba'],
   ur:['آپ کیسے شروع کرنا چاہتے ہیں؟','پہلے ایک ماہ کی آزمائش','اس کے بعد','بغیر آزمائش کے ابھی شروع کریں']
  };
  const [legend,trial,after,regular]=labels[this.locale?.split('-')[0]]||labels.en;
  const cent=new Intl.NumberFormat(this.locale,{style:'currency',currency:'EUR'}).format(.01);
  const price='<bdi>'+esc(offer.title)+'</bdi>';
  return `<fieldset class="billing-start"><legend>${esc(legend)}</legend>
    <label><input type="radio" name="billing-start" value="trial" autocomplete="off" required>
     <span>${esc(trial)} · <bdi>${esc(cent)} · iDEAL</bdi><small>${esc(after)} · ${price}</small></span></label>
    <label><input type="radio" name="billing-start" value="regular" autocomplete="off" required>
     <span>${esc(regular)}<small>${price}</small></span></label>
   </fieldset>`;
 }
 trialDate(offset=0){
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Amsterdam',calendar:'gregory',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const [y,m,d]=today.split('-').map(Number);
  if(offset)return new Date(Date.UTC(y,m-1,d+offset)).toISOString().slice(0,10);
  return new Date(Date.UTC(y,m,Math.min(d,new Date(Date.UTC(y,m+1,0)).getUTCDate()))).toISOString().slice(0,10);
 }
 trialNote(offer,end){
  const date=new Intl.DateTimeFormat(this.locale,{dateStyle:'long',timeZone:'UTC',calendar:'gregory'}).format(new Date(end||this.trialDate()));
  const price=new Intl.NumberFormat(this.locale,{style:'currency',currency:'EUR'}).format(.01);
  const title=end?'Proefmaand':'Eén proefmaand voor '+price+' via iDEAL';
  return `<div class="plan-trial"><strong>${esc(tr(title,this.locale))}</strong>${esc(tr(end?'Eerste incasso':'Eerste incasso bij betaling vandaag',this.locale))} · <bdi>${esc(date)}</bdi> · <bdi>${esc(offer.title)}</bdi>. ${esc(tr('Stop vóór die datum om de incasso te voorkomen.',this.locale))}</div>`;
 }
 trialReminder(){
  const l=this.data.license,s=l?.automatic;
  if(!s?.trialEnd||!this.billingOwner(l)||!s.renewing||s.cancelled||s.state!=='active'||this.page==='wall'||this.page==='subscription'||
     s.trialEnd>this.trialDate(7)||s.trialEnd<this.trialDate(1))return '';
  return `<aside class="note plan-reminder" role="status">${this.trialNote(this.billingOffer(s.tier,s.term),s.trialEnd)}${this.button('Abonnement','page','subscription','primary')}</aside>`;
 }
 marketplacePlans(){
  const system=this.data.system;
  return !!system?.marketplace||system?.status==='marketplace';
 }
 billingOwner(l){
  return !this.demo&&this.marketplacePlans()&&this.profilesUI.admin&&this.data.household?.active==='self'&&l.billing_owner===true&&!!l.automatic;
 }
 canPurchase(l){
  const sync=l.automatic;
  return this.billingOwner(l)&&(l.installation_plan||l.plan)==='basic'&&l.status!=='active'&&
   !sync.review&&(!sync.provider||sync.provider==='mollie')&&(sync.state==='off'||sync.state==='idle'||sync.closed===true);
 }
 upgradeTier(id){
  const l=this.data.license,tier=l.required_plan?.[id];
  if(this.entitled(id)||!['plus','family'].includes(tier))return '';
  // Plus may already belong to another profile. Never sell the same entitlement twice.
  if(tier==='plus'&&l.installation_plan==='plus')return '';
  return tier;
 }
 upgradeButton(id){
  const tier=this.upgradeTier(id),l=this.data.license;
  if(!tier)return '';
  const unlock=this.canPurchase(l)||this.demo&&this.profilesUI.admin;
  const label=tr((unlock?'Ontgrendel met ':'Bekijk ')+l.plans[tier].name,this.locale);
  const title=tr(this.module(id)[1],this.locale);
  return `<button type="button" class="btn module-upgrade" data-action="plan_for_module" data-value="${id}" aria-label="${attr(label+' · '+title)}"><svg width="16" height="16" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 14v3"/></svg>${esc(label)}</button>`;
 }
 planMark(id){
  const art={
   basic:'<path d="M8 32h24M12 32a8 8 0 0 1 16 0M20 17v3m-9 0 2 2m16-2-2 2"/>',
   plus:'<path d="M21 15a10 10 0 1 0 9 14 10 10 0 0 1-9-14Z"/><path d="m28 12 1.5 4 3.5 1-3.5 1.5L28 22l-1.5-3.5L23 17l3.5-1Z" fill="var(--nh-card-accent-ink)" stroke="none"/>',
   family:'<circle cx="20" cy="19" r="4"/><circle cx="11" cy="24" r="2.5"/><circle cx="29" cy="24" r="2.5"/><path d="M13 34c0-12 14-12 14 0M6 33q1-6 7-4m14 0q6-2 7 4"/>'
  };
  return `<svg aria-hidden="true" viewBox="0 0 40 46" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 42V23Q2 12 20 2q18 10 18 21v19Z" fill="var(--plan-accent)" fill-opacity=".12" stroke="var(--plan-accent)"/>${art[id]}</svg>`;
 }
 planCards(l){
  const w=this.billingWords(),year=this.planTerm==='year',term=year?'year':'month';
  const canBuy=this.canPurchase(l),current=l.installation_plan||l.plan;
  const target=this.planModule?this.upgradeTier(this.planModule):'';
  const t=key=>esc(tr(key,this.locale));
  const options=[['month','Maandelijks'],['year','Jaarlijks']].map(([value,label])=>
    `<button type="button" data-action="plan_term" data-value="${value}" aria-pressed="${term===value}">${t(label)}</button>`).join('');
  const cards=['basic','plus','family'].map(id=>{
   const plan=l.plans[id],isCurrent=id===current,chosen=id===target;
   const offer=id==='basic'?null:this.billingOffer(id,term);
   const price=offer?`<bdi>${esc(offer.money)}</bdi> <small>${esc(w[year?1:0])}</small>`:t('Gratis');
   const description={basic:'15 gratis modules voor dagelijks gebruik',plus:'23 modules · Basic plus 8 extra voor één profiel',family:'29 modules · Plus voor alle profielen en 6 extra modules'}[id];
   const modules=plan.modules.filter(m=>l.required_plan[m]===id);
   const highlights={basic:[1,3,17],plus:[10,12,29],family:[25,13,28]}[id].filter(m=>modules.includes(m));
   if(chosen&&!highlights.includes(this.planModule))highlights.unshift(this.planModule);
   const list=ids=>ids.map(m=>`<li class="${m===this.planModule?'selected':''}">${t(this.module(m)?.[1])}</li>`).join('');
   let action='';
   if(this.demo&&this.profilesUI.admin)action=this.button(id===l.plan?'Huidige demo':'Probeer '+plan.name,'demo_plan',id,id===l.plan?'small':'primary');
   else if(isCurrent)action=`<span class="plan-current">✓ ${t('Jouw pakket')}</span>`;
   else if(id!=='basic'&&canBuy)action=this.button(tr('Upgrade naar '+plan.name,this.locale),'billing',id+'-'+term,'primary');
   else if(id==='basic'||id==='plus'&&current==='family')action=`<span class="plan-current">${t('Inbegrepen')}</span>`;
   return `<section data-plan="${id}" tabindex="-1" aria-labelledby="plan-${id}" class="card plan-option${chosen?' is-target':''}">
    <div class="plan-title"><div class="plan-kicker">${this.planMark(id)}<h3 id="plan-${id}">${esc(plan.name)}</h3></div>${chosen?'<span class="plan-badge">'+t('Jouw keuze')+'</span>':''}</div>
    <div class="plan-price">${price}</div><p class="plan-caption">${t(description)}</p>
    ${offer&&canBuy&&this.trialAvailable(l)?'<div class="plan-trial">'+t('Proefmaand')+' · '+esc(new Intl.NumberFormat(this.locale,{style:'currency',currency:'EUR'}).format(.01))+' · iDEAL</div>':''}
    <ul class="plan-list">${list(highlights)}</ul>
    <details data-editor="plan-${id}"><summary>${t('Alles in '+plan.name)}</summary>
     <ul class="plan-list">${list(modules.filter(m=>!highlights.includes(m)))}
     <li>${t(id==='basic'?'6 standaardthema’s':'Eigen kleuren en 3 Signature-thema’s')}</li>
     ${id==='basic'?'':`<li>${t('5 extra headerstijlen')}</li><li>${t('Kaartweergave')} · ${t('Islamitische kalender')}, Prayer Journey, Live Quran Radio</li><li>${t('Plus alle functies uit het lagere pakket.')}</li>`}</ul>
    </details>
    ${action}</section>`;
  }).join('');
  return `<div class="plan-switch"><div class="plan-terms" role="group" aria-label="${t('Betaalperiode')}">${options}</div>
   <span class="plan-saving">✦ ${t('Bespaar 2 maanden bij jaarbetaling')}</span></div>
   <div class="grid plan-grid">${cards}</div>
   <p class="plan-footnote">${esc(w[17])}${canBuy?' · '+esc(w[2]):''}</p>`;
 }
 billingPanel(l){
  const s=l.automatic,w=this.billingWords();
  if(this.billingOwner(l)&&s.provider==='mollie'&&s.closed&&s.review)
   return `<section class="card plan-state"><p role="status">${esc(w[10])}</p>${this.button(w[11],'license_sync')}</section>`;
  if(this.billingOwner(l)&&s.closed&&s.paymentFailed)return '<p class="note" role="status">'+esc(tr('Betaling niet gelukt. Basic blijft beschikbaar.',this.locale))+'</p>';
  if(!this.billingOwner(l)||s.provider!=='mollie'||s.closed||s.state==='idle')return '';
  const active=s.state==='active';
  const status=s.offline||s.review?w[10]:s.cancelled?w[7]:active?(s.renewing?w[9]:w[16]):s.state==='waiting'?w[8]:w[10];
  const retry=s.state==='waiting'&&!s.review&&!s.cancelled&&l.status!=='active';
  return `<section class="card plan-state"><h3>${esc(this.billingOffer(s.tier,s.term).title)}</h3><p role="status">${esc(status)}</p>
   ${s.trialEnd&&s.renewing&&!s.cancelled?this.trialNote(this.billingOffer(s.tier,s.term),s.trialEnd):''}
   <div class="row" style="flex-wrap:wrap">${retry?this.button(tr('Betaling hervatten',this.locale),'billing',s.tier+'-'+s.term,'primary'):''}
   ${this.button(w[11],'license_sync')}
   ${!s.cancelled&&(active||s.renewing)?this.button(w[5],'billing','cancel'):''}</div></section>`;
 }
 billingAllowed(v){
  const l=this.data.license,s=l.automatic;
  if(this.page!=='subscription'||!this.billingOwner(l))return false;
  if(v==='cancel')return s.provider==='mollie'&&!s.closed&&!s.cancelled&&(s.state==='active'||s.renewing);
  if(!/^(plus|family)-(month|year)$/.test(v))return false;
  if(this.canPurchase(l))return v.endsWith('-'+(this.planTerm||'month'));
  return s.provider==='mollie'&&s.state==='waiting'&&!s.review&&!s.cancelled&&!s.closed&&l.status!=='active'&&v===s.tier+'-'+s.term;
 }
 billingDialog(title,content){
  const dialog=document.createElement('dialog');
  dialog.className='nh-billing';
  dialog.dir=RTL.has(this.locale)?'rtl':'ltr';
  dialog.setAttribute('aria-labelledby','billing-title');
  dialog.innerHTML=`<header><img src="${attr(BRAND_MARK)}" alt="">NoorHub</header>
   <div class="billing-body"><h2 id="billing-title">${esc(title)}</h2>${content}</div>`;
  this.shadowRoot.append(dialog);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.showModal();
  return dialog;
 }
 billingAction(v){
  if(this.busy||!this.billingAllowed(v)||this.shadowRoot.querySelector('dialog.nh-billing[open]'))return;
  const w=this.billingWords(),cancel=v==='cancel',s=this.data.license.automatic;
  const [tier,term]=cancel?[s.tier,s.term]:v.split('-');
  const offer=this.billingOffer(tier,term),{title,consent}=offer;
  const eligible=!cancel&&this.trialAvailable(this.data.license);
  const contact=!cancel&&s.state!=='waiting';
  const choose=eligible&&contact;
  const dialog=this.billingDialog(cancel?w[6]:tr('Bevestig je abonnement',this.locale),
   `${choose?this.billingStartChoice(offer):'<strong>'+esc(title)+'</strong>'}
    ${eligible?'<div data-trial-note'+(choose?' hidden':'')+'>'+this.trialNote(offer)+'</div>':''}
    ${cancel?'':`<p>${esc(w[17])} · ${esc(w[2])}</p>
     ${contact?`<label class="billing-address">${esc(tr('E-mailadres voor betaalberichten',this.locale))}
      <input type="email" dir="ltr" required maxlength="254" autocomplete="email" placeholder="naam@example.com"></label>
     <label class="billing-consent"><input type="checkbox" data-return autocomplete="off"><span>${esc(tr('Stuur me één terugkomherinnering als mijn betaling mislukt.',this.locale))}</span></label>`:''}
     <label class="billing-consent"><input type="checkbox" data-consent autocomplete="off"><span>${esc(w[3])}</span></label>`}
    <button type="button" class="btn primary" data-accept ${cancel?'':'disabled'}>${esc(cancel?w[5]:tr('Doorgaan naar Mollie',this.locale))}</button>
    <button type="button" class="btn" data-dismiss>${esc(tr('Annuleren',this.locale))}</button>`);
  dialog.dataset.value=v;
  const accept=dialog.querySelector('[data-accept]'),consentBox=dialog.querySelector('[data-consent]');
  const email=dialog.querySelector('[type=email]');
  const options=choose?Array.from(dialog.querySelectorAll('input[name=billing-start]')):[];
  if(choose){
   consentBox.disabled=true;
   for(const option of options)option.onchange=()=>{
    dialog.querySelector('[data-trial-note]').hidden=option.value!=='trial';
    consentBox.checked=false;
    consentBox.disabled=false;
    accept.disabled=true;
   };
  }
  if(consentBox)consentBox.onchange=()=>{accept.disabled=consentBox.disabled||!consentBox.checked;};
  dialog.querySelector('[data-dismiss]').onclick=()=>dialog.close();
  if(cancel)dialog.querySelector('[data-dismiss]').focus();
  accept.onclick=async()=>{
   if(!dialog.open||accept.disabled||this.busy||!this.billingAllowed(v)||!cancel&&!consentBox.checked)return;
   if(email&&!email.reportValidity())return;
   const before=this.data.license;
   if(!cancel&&(eligible!==this.trialAvailable(before)||contact!==(before.automatic.state!=='waiting')))return dialog.close();
   const selected=options.find(option=>option.checked);
   if(choose&&(!selected||!['trial','regular'].includes(selected.value)))return;
   const trial=choose?selected.value==='trial':eligible;
   if(cancel&&(before.automatic.tier!==tier||before.automatic.term!==term))return dialog.close();
   accept.disabled=true;
   for(const option of options)option.disabled=true;
   if(consentBox)consentBox.disabled=true;
   const dismiss=dialog.querySelector('[data-dismiss]');
   dismiss.textContent=w[15];
   if(!cancel)accept.textContent=tr('Betaling voorbereiden…',this.locale);
   this.busy=true;
   // Do not let an earlier background poll replace the checkout response.
   this.cancelRead?.();
   try{
    const body=cancel?{op:'cancel'}:{op:'prepare',tier,term,consent:trial?offer.trialConsent:consent};
    if(contact)body.contact={email:email.value.trim(),language:this.locale,comeBack:dialog.querySelector('[data-return]').checked};
    const {snapshot,url}=await this.request('billing',body);
    if(!this.isConnected||!this.data||!this.billingOwner(this.data.license)||this.data.license.installation_id!==before.installation_id)return;
    const l=snapshot.license,sync=l.automatic;
    if(!cancel)this.checkoutSeen={tier,term,allowed:[...before.allowed_modules]};
    this.data=snapshot;
    const open=dialog.open;
    dialog.close();
    this.render();
    if(cancel||!open||this.page!=='subscription'||!this.billingOwner(l)||sync.provider!=='mollie'||sync.state!=='waiting'||
       sync.tier!==tier||sync.term!==term||sync.review||sync.closed||sync.cancelled)return;
    if(!!sync.trial!==trial||typeof url!=='string'||!/^https:\/\/(?:www\.|checkout\.)?mollie\.com\//.test(url))return this.toast(w[10],true);
    const ready=this.billingDialog(title,`<p>${esc(tr('Keer na betaling terug naar NoorHub. We controleren de betaling automatisch.',this.locale))}</p>
     <a class="btn primary" target="_blank" rel="noopener noreferrer">${esc(w[4])} ↗</a>
     <button type="button" class="btn">${esc(w[15])}</button>`);
    const link=ready.querySelector('a');
    link.href=url;
    link.onclick=()=>setTimeout(()=>ready.close(),100);
    ready.querySelector('button').onclick=()=>ready.close();
    link.focus();
   }catch{
    dialog.close();
    this.toast(w[10],true);
    this.loadAfterBilling=true;
   }finally{
    this.busy=false;
    if(this.loadAfterBilling){this.loadAfterBilling=false;this.load(true);}
   }
  };
 }
 resetBillingUI(){
  this.shadowRoot.querySelector('dialog.nh-billing[open]')?.close();
  this.checkoutSeen=this.planWelcome=this.planTerm=this.planModule=null;
 }
 observeBilling(){
  const l=this.data.license,s=l?.automatic;
  const owner=l&&this.billingOwner(l);
  const waiting=owner&&s.provider==='mollie'&&s.state==='waiting'&&!s.closed&&!s.cancelled;
  const active=owner&&s.provider==='mollie'&&s.state==='active'&&!s.review&&l.status==='active'&&
   (l.installation_plan||l.plan)===s.tier;
  const dialog=this.shadowRoot.querySelector('dialog.nh-billing[open]');
  if(dialog&&(!owner||this.page!=='subscription'||(dialog.querySelector('a')?!waiting:!this.billingAllowed(dialog.dataset.value))))dialog.close();
  if(this.page!=='subscription'){this.planModule=null;this.planTerm=null;this.planWelcome=null;}
  if(!active||s.cancelled||s.tier!==this.planWelcome?.tier)this.planWelcome=null;
  if(waiting){
   this.checkoutSeen={tier:s.tier,term:s.term,allowed:[...l.allowed_modules]};
   this.planTerm??=s.term;
   return;
  }
  const paid=this.checkoutSeen;
  this.checkoutSeen=null;
  if(!active||!paid||s.cancelled||s.tier!==paid.tier||s.term!==paid.term)return;
  this.planWelcome={tier:s.tier,modules:l.allowed_modules.filter(m=>!paid.allowed.includes(m))};
  this.planModule=null;
  this.planTerm=s.term;
 }
 welcomePanel(l){
  const {tier,modules}=this.planWelcome;
  const t=key=>esc(tr(key,this.locale));
  const names=modules.map(m=>'<span class="plan-badge">'+t(this.module(m)?.[1])+'</span>').join('');
  return `<div class="plan-shop"><section class="card plan-welcome" tabindex="-1">
   <img src="${attr(BRAND_MARK)}" alt=""><h2>${t('Welkom bij NoorHub '+l.plans[tier].name+'!')}</h2>
    ${l.automatic.trialEnd?this.trialNote(this.billingOffer(tier,l.automatic.term),l.automatic.trialEnd):''}
   <p role="status">${t('Je abonnement is actief. Kies zelf welke modules je inschakelt.')}</p>
   ${tier==='plus'?'<p>'+t('Bij Gezinsprofielen kies je wie Plus gebruikt.')+'</p>':''}
   ${names?'<div class="plan-features">'+names+'</div>':''}
   <div class="plan-footer">${this.button('Naar modulebeheer','page','modules','primary')}
    ${this.button('Abonnement','dismiss_welcome')}</div>
  </section></div>`;
 }
 automaticLicense(l){
  const sync=l.automatic;
  if(this.demo||!this.profilesUI.admin||!this.marketplacePlans()||!sync)return '';
  if(sync.provider==='mollie')return '';
  const link=sync.state==='pending'&&/^\d{10}-[a-f0-9]{64}$/.test(sync.challenge||'')?sync.challenge:'';
  const start=['off','expired','conflict'].includes(sync.state);
  const state={off:'Heb je al een licentie gekocht bij Noormarket? Koppel dan je winkelaccount. NoorHub stuurt je installatie-ID naar de licentiedienst en haalt je bestaande licentie en verlengingen op.',
   pending:link?'Open Noormarket met het account van je eerdere aankoop en bevestig binnen 30 minuten dezelfde herkenningscode.':'De koppeling wordt gecontroleerd.',
   waiting:'Gekoppeld · Wachten op betaling',active:'Automatische activering is ingeschakeld.',
   inactive:'Geen betaalde periode gevonden. NoorHub blijft controleren.',
   expired:'Koppellink verlopen',conflict:'Dit account of deze installatie is al anders gekoppeld.'};
  const url='https://shop.noorhubhome.com/apps/noorhub?lang='+encodeURIComponent(this.locale)+'&link='+link;
  return `<details><summary>Noormarket · bestaande licentie</summary><section class="card" style="margin-top:16px"><h3>Automatisch activeren</h3>
   <div role="status"><p>${esc(state[sync.state])}</p>
   ${sync.offline?'<p class="note">De licentiedienst is niet bereikbaar. NoorHub probeert het opnieuw.</p>':''}</div>
   <div class="row" style="flex-wrap:wrap">
   ${start?this.button('Noormarket koppelen','license_connect','','primary'):''}
   ${link?`<strong dir="ltr" style="letter-spacing:.1em">${esc(link.slice(-8).toUpperCase())}</strong>
    <a class="btn primary" data-activation-link href="${attr(url)}" target="_blank" rel="noopener noreferrer">Open Noormarket ↗</a>`:''}
   ${!start?this.button('Nu controleren','license_sync'):''}
   ${sync.state!=='off'?this.button('Koppeling stoppen','license_disconnect'):""}
   </div></section></details>`;
 }
 activationHelp(l){
  if(!this.data?.system?.marketplace&&this.data?.system?.status!=='marketplace')return `<p class="muted">Betalen is hier niet mogelijk. Vraag NoorHub om een licentie voor deze installatie.</p>`;
  // Do not include an installation identifier in either outgoing link.
  return `<p class="muted"><a href="https://github.com/jelle2503/noorhub-ha#plans-and-activation" target="_blank" rel="noopener noreferrer">Basic · Plus · Family ↗</a> · <a href="https://shop.noorhubhome.com/apps/noorhub" target="_blank" rel="noopener noreferrer">Eerdere aankoop bij Noormarket ↗</a></p>`;
 }
 subscription(){
  const l=this.data.license,admin=this.profilesUI.admin;
  if(!l?.plans||!l.required_plan)return '<section class="card"><h3>NoorHub '+esc(this.planName(l.plan))+'</h3></section>';
  if(this.planWelcome&&this.billingOwner(l))return this.welcomePanel(l);
  const t=key=>esc(tr(key,this.locale));
  const status={basic:'Gratis basispakket',active:'Licentie actief',expired:'Licentie verlopen — Basic actief',invalid:'Ongeldige licentie — Basic actief',demo:'Gesimuleerd abonnement'}[l.status]||'Basic';
  const date=l.expires_at?new Intl.DateTimeFormat(this.locale,{dateStyle:'long',timeStyle:'short',calendar:'gregory',timeZone:this.data.timezone}).format(new Date(l.expires_at)):'';
  const plan=l.installation_plan||l.plan;
  const manual=admin&&!this.demo&&l.automatic?.provider!=='mollie';
  return `<div class="plan-shop">
   <section class="card plan-head"><div><div class="eyebrow">${t('JOUW ABONNEMENT')}</div>
    <h2>NoorHub ${esc(this.planName(plan))}</h2><p class="muted">${t(status)} · ${l.allowed_modules.length} van de ${this.data.modules.length} modules beschikbaar</p>
    ${date?`<p>Licentie geldig tot ${esc(date)}</p>`:''}</div><span class="tag">${esc(this.releaseLabel())}</span>
   </section>
   ${l.previous_access?'<p class="note">'+t('Eerder gratis functies blijven beschikbaar op deze installatie.')+'</p>':''}
   ${plan==='plus'&&l.plan==='basic'?'<p class="note">'+t('Plus is toegewezen aan een ander profiel.')+'</p>':''}
   ${!this.demo&&!this.billingOwner(l)&&(!admin||this.marketplacePlans())?'<p class="note">'+t('Alleen de eigenaar kan een abonnement afsluiten met ontgrendeld beheer.')+'</p>':''}
   ${this.planModule&&plan==='plus'&&this.upgradeTier(this.planModule)==='family'?'<p class="note">'+t('Je hebt al Plus. Overstappen naar Family kan na afloop van je abonnement.')+'</p>':''}
   ${this.billingPanel(l)}
   ${this.planCards(l)}
   ${this.demo?'<div class="note">Je kunt in deze offline demo vrij wisselen tussen Basic, Plus en Family. Er wordt geen abonnement afgesloten en geen echte licentie verstrekt. Nieuwe modules zet je zelf aan via Modules.</div>':''}
   ${this.automaticLicense(l)}
   ${manual?this.manualLicense(l):''}
   <div class="plan-footer">${this.button('Naar modulebeheer','page','modules')}</div>
  </div>`;
 }
 manualLicense(l){
  return `<section class="card" style="margin-top:16px">${l.automatic?'<details><summary>Handmatig activeren</summary>':''}<h3>Licentie activeren</h3>${this.activationHelp(l)}<div class="field"><label for="install-id">Installatie-ID</label><input id="install-id" readonly value="${attr(l.installation_id)}"></div>${!l.issuer_ready?'<div class="note">De publieke licentiesleutel ontbreekt. Basic blijft beschikbaar. Zie de installatiehandleiding.</div>':''}<div class="field"><label for="license-code">Ondertekende licentiecode</label><textarea id="license-code" rows="4" style="width:100%;border:1px solid var(--line);border-radius:8px;padding:10px;font:inherit" maxlength="4096" placeholder="Plak je licentiecode hier" autocomplete="off" spellcheck="false"></textarea></div><div class="row">${this.button('Licentie activeren','activate_license','','primary')}${this.button('Terug naar Basic','remove_license')}</div><p class="muted">Bij afloop blijven je gratis functies en opgeslagen gegevens behouden. Betaalde modules moeten na een nieuwe activering zo nodig opnieuw worden aangezet.</p>${l.automatic?'</details>':''}</section>`;
 }
 // HA delivers live state changes between catalog polls. Use the same inventory for every picker.
 availableSpeakers(all=false){
  const menu=this.data.settings.speaker_menu,states=this._hass?.states;
  const rows=[];
  for(const row of this.data.catalog.speakers){
   if(!all&&menu!=null&&!menu.includes(row.id))continue;
   const live=states?states[row.id]:row;
   if(!stateOK(live)||live.attributes?.restored)continue;
   const attrs=live.attributes||{};
   const members=attrs.group_members?.length?attrs.group_members:(attrs.entity_id??row.group);
   const group=Array.isArray(members)?members.filter(id=>typeof id==='string'&&id.startsWith('media_player.')):[];
   const name=attrs.friendly_name||row.name||row.id;
   const volume_supported=attrs.supported_features==null?row.volume_supported:!!(attrs.supported_features&4);
   const is_group=!!(row.is_group||attrs.is_group||['group','universal_group'].includes(attrs.player_type)||attrs.mass_player_type==='group');
   rows.push({...row,name,group,is_group,volume_supported,state:live.state});
  }
  return rows.sort((a,b)=>a.name.localeCompare(b.name,this.locale));
 }
 speakerIds(route){
  if(route==='tahajjud')return this.profilesUI.speakers.filter(row=>row.id===this.data.household?.wake_speaker).map(row=>row.id);
  const s=this.data.settings,cfg=s.multiroom||{};
  const source=route==='fast_alarm'?(this.data.household?.preferences?.alarm||{}):s;
  const ids=['adhan','quran'].includes(route)?(cfg[route]||[]):(source[route+'_speakers']||[]);
  const selected=new Set(ids);
  return this.availableSpeakers().filter(row=>selected.has(row.id)||(row.area&&selected.has('area:'+row.area))).map(row=>row.id);
 }
 speakerLevel(route,row){
  const s=this.data.settings,cfg=s.multiroom||{},personal=this.data.household?.preferences?.alarm||{};
  const levels=route==='fast_alarm'?personal.fast_alarm_volumes:cfg[route+'_volumes'];
  const shared=['adhan','quran'].includes(route)?cfg.volumes:null;
  return {value:levels?.[row.id],fallback:levels?.['area:'+row.area]??shared?.[row.id]??shared?.['area:'+row.area]??
    (route==='fast_alarm'?(personal.fast_alarm_volume??25):s[route+'_volume']??s.audio_volume)};
 }
 scheduleShortcut(){
  const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h1m3 0h1m3 0h1m-9 3h1m3 0h1"/></svg>';
  const label=icon+'<span>Weekplanning</span>';
  return `<div class="week-shortcut"><button class="btn small" type="button" data-action="week_planner" data-value="3">${label}</button></div>`;
 }
 scheduleReference(row){
  const [chapter,start]=row.verse.split(':').map(Number);
  const last=row.mode==='chapter'?this.data.verse_counts[chapter-1]:row.end_verse;
  return last>start?row.verse+'–'+last:row.verse;
 }
 scheduleVoices(mode,chapter){
  return mode==='chapter'?customElements.get(CARD_FILES[3][0]).chapterReciters(chapter,this.data.quran_recordings):Object.entries(this.data.verse_reciters||{});
 }
 updateScheduleFields(form,changed){
  const {mode,chapter,verse,endVerse,reciter}=form.elements;
  const full=mode.value==='chapter',range=mode.value==='range';
  const max=this.data.verse_counts[Number(chapter.value)-1];
  verse.disabled=verse.parentElement.hidden=full;
  endVerse.disabled=endVerse.parentElement.hidden=!range;
  verse.max=endVerse.max=max;
  if(changed===chapter){
   verse.value='1';
   endVerse.value=max;
  }
  endVerse.min=verse.value||'1';
  if(changed===verse)return;
  const current=reciter.value,kind=full?'chapter':'verse';
  form.dataset[reciter.dataset.kind]=current;
  const voices=this.scheduleVoices(mode.value,Number(chapter.value));
  const preferred=form.dataset[kind]||(full?'/mishary-rashid-alafasy':'Alafasy_128kbps');
  reciter.dataset.kind=kind;
  reciter.replaceChildren(...voices.map(([id,name])=>new Option(name,id)));
  if(voices.some(([id])=>id===preferred))reciter.value=preferred;
  else reciter.insertBefore(new Option(tr('Reciteur',this.locale),'',true,true),reciter.firstChild);
 }
 versePlanner(){
  if(this.data.license?.advanced_audio===false)return '<p class="note">'+esc(tr('Voor deze functie is Plus of Family nodig',this.locale))+'</p>';
  const rules=this.data.settings.verse_schedule||[],speakers=this.availableSpeakers();
  const weekdays=Array.from({length:7},(_,i)=>new Intl.DateTimeFormat(this.locale,{weekday:'short',timeZone:'UTC'}).format(Date.UTC(2024,0,1+i)));
  const items=rules.map(row=>{
   const chapter=Number(row.verse.split(':')[0]);
   const name=this.scheduleVoices(row.mode,chapter).find(([id])=>id===row.reciter)?.[1];
   return `<li data-verse-rule="${attr(row.id)}"><strong>${esc(row.days.map(i=>weekdays[i]).join(', '))} · ${esc(row.time)}</strong>
    <div>${esc(VERSE_CHAPTERS[chapter-1])} ${row.mode==='chapter'?'<span>Hele soera</span>':`<bdi dir="ltr">${esc(this.scheduleReference(row))}</bdi>`} · ${esc(name||tr('Opname niet beschikbaar',this.locale))}</div>
    <small data-verse-destination>${esc(this.verseDestination(row,speakers))}</small>
    <div class="row">${this.button('Bewerken','verse_edit',row.id,'small')}${this.button('Verwijderen','verse_delete',row.id,'small')}</div></li>`;
  }).join('');
  const body=`<h3><span>Weekplanning</span> · <bdi>${esc(this.profilesUI.name(this.data.household.active))}</bdi></h3><p>Plan een hele soera, een versbereik of één vers op een speaker of groep.</p>
   <ul class="verse-rules">${items}</ul>`;
  if(!this.verseEdit)return body+this.button('Regel toevoegen','verse_edit');
  const row=this.verseEdit,[chapter,verse]=row.verse.split(':').map(Number),max=this.data.verse_counts[chapter-1];
  const mode=row.mode==='chapter'?'chapter':row.end_verse?'range':'single';
  const option=(value,label,current)=>`<option value="${attr(value)}" ${String(value)===String(current)?'selected':''}>${esc(label)}</option>`;
  return body+`<form data-verse-form>
   <div class="plan-layout"><div class="fields">
    <label>Afspelen<select name="mode">${[['chapter','Hele soera'],['range','Versbereik'],['single','Eén vers']].map(([value,label])=>option(value,label,mode)).join('')}</select></label>
    <label>Soera<select name="chapter">${VERSE_CHAPTERS.map((name,i)=>option(i+1,(i+1)+'. '+name,chapter)).join('')}</select></label>
    <label ${mode==='chapter'?'hidden':''}>Eerste vers<input name="verse" type="number" step="1" min="1" max="${max}" required value="${verse}" ${mode==='chapter'?'disabled':''}></label>
    <label ${mode==='range'?'':'hidden'}>Laatste vers<input name="endVerse" type="number" step="1" min="${verse}" max="${max}" required value="${row.end_verse||max}" ${mode==='range'?'':'disabled'}></label>
    <label>Reciteur<select name="reciter" data-kind="${mode==='chapter'?'chapter':'verse'}" required>${this.scheduleVoices(mode,chapter).map(([id,name])=>option(id,name,row.reciter)).join('')}</select></label>
    <label>Afspelen op<select name="speaker" required>${option('','Kies een speaker of groep',row.speaker)}${speakers.map(s=>option(s.id,s.name,row.speaker)).join('')}</select></label>
   </div>
   <div class="field">Tijdstip<noorhub-time><input type="time" required name="time" value="${attr(row.time)}"></noorhub-time></div></div>
   <fieldset><legend>Weekdagen</legend><div class="row">${weekdays.map((day,i)=>`<label class="day-tag"><input type="checkbox" name="weekday" value="${i}" ${row.days.includes(i)?'checked':''}> ${esc(day)}</label>`).join('')}</div></fieldset>
   <label><input type="checkbox" name="enabled" ${row.enabled?'checked':''}> Ingeschakeld</label>
   <div class="row"><button class="btn primary" type="submit">Opslaan</button>${this.button('Annuleren','verse_cancel')}</div></form>`;
 }
 submitVerse=async event=>{
  const form=event.target;if(!form.matches('[data-verse-form]'))return;
  event.preventDefault();if(this.busy||!this.verseEdit)return;
  const values=new FormData(form),days=values.getAll('weekday').map(Number);
  if(!days.length){this.toast('Kies minstens één weekdag.',true);form.elements.weekday[0].focus();return;}
  const after={id:this.verseEdit.id,days,enabled:values.has('enabled'),time:values.get('time'),verse:values.get('chapter')+':'+Number(values.get('verse')||1),reciter:values.get('reciter'),speaker:values.get('speaker')};
  if(values.get('mode')==='chapter')after.mode='chapter';
  if(values.get('mode')==='range')after.end_verse=Number(values.get('endVerse'));
  this.verseEdit=after;
  if(await this.change('verse_schedule',{before:this.verseBefore,after},false)){this.verseEdit=null;this.render();}
 };
 speakerGroupTag(row){
  if(!row?.is_group&&!row?.group?.some(id=>id!==row.id))return '';
  return `<span class="group-tag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="1" y="3" width="9" height="18" rx="2"/><rect x="14" y="3" width="9" height="18" rx="2"/><path d="M5 8h1m12 0h1"/><circle cx="5.5" cy="15" r="2"/><circle cx="18.5" cy="15" r="2"/></svg>${esc(tr('Speakergroep',this.locale))}</span>`;
 }
 speakerGroupLevels(route,row,level,inventory){
  if(this.data.license?.house_audio===false)return '';
  if(!row.group.length&&!row.is_group)return '';
  // Resolve nested groups once. Linked speakers can list themselves and their peers.
  const rooms=new Set(),visited=new Set();
  const visit=id=>{
   if(visited.has(id))return;
   visited.add(id);
   const item=inventory.get(id);
   if(!item)return;
   const children=item.group.filter(key=>!item.is_group||key!==id);
   if(!children.length){if(!item.is_group)rooms.add(id);return;}
   if(children.includes(id)){for(const key of children)rooms.add(key);return;}
   for(const key of children)visit(key);
  };
  visit(row.id);
  if(!row.is_group&&rooms.size===1&&rooms.has(row.id))return '';
  const members=[...inventory.values()].filter(r=>rooms.has(r.id));
  const cfg=this.data.settings.multiroom||{};
  const levels=route==='fast_alarm'?this.data.household?.preferences?.alarm?.fast_alarm_volumes:cfg[route+'_volumes'];
  const shared=['adhan','quran'].includes(route)?cfg.volumes:null;
  const groupValue=level.value??level.fallback;
  const label=tr('Volume per speaker',this.locale);
  const fields=members.map(member=>{
   const id=member.id,area='area:'+member.area;
   const value=levels?.[row.id+'/'+id];
   const fallback=levels?.[id]??shared?.[id]??levels?.[area]??shared?.[area]??groupValue;
   const name=attr(tr('Volume (%)',this.locale)+' · '+row.name+' · '+member.name);
   return `<label><span>${esc(member.name)}<small dir="ltr">${esc(id)}</small></span>${member.volume_supported===false?
    '<small>'+esc(tr('Geen volumeregeling',this.locale))+'</small>':
    `<input type="number" step="1" min="0" max="100" inputmode="numeric" aria-label="${name}" data-volume-group="${attr(row.id)}" data-member-volume="${attr(id)}" value="${value??''}" placeholder="${fallback}">`}</label>`;
  }).join('');
  return `<details class="group-levels" data-volume-members="${attr(row.id)}">
   <summary>${esc(label)} · ${members.length}</summary>
   <p>${esc(tr(members.length?'Alleen voor deze groep. Laat leeg om het getoonde volume te volgen.':'Home Assistant meldt geen bereikbare groepsleden.',this.locale))}</p>${fields}</details>`;
 }
 speakerRows(route){
  const selected=new Set(this.speakerIds(route));
  const rows=this.availableSpeakers();
  const inventory=new Map(this.availableSpeakers(true).map(r=>[r.id,r]));
  return `<section data-speaker-route="${attr(route)}"><h4>${route==='adhan'?'Speakers voor de adhan':'Speakers'}</h4>
   <p class="muted">${route==='adhan'?'Vink de speakers aan voor Fajr en de overige gebeden. Een speakergroep speelt op alle leden.':'Kies de speakers voor deze module. Een speakergroep speelt op alle leden.'}</p>`+
   '<div data-speaker-items>'+rows.map(row=>{
    const level=this.speakerLevel(route,row),name=row.name,id=row.id;
    return `<div class="adhan-speaker-row"><label><input type="checkbox" data-speaker-target="${attr(id)}" ${selected.has(id)?'checked':''}><span><strong>${esc(name)}</strong>${this.speakerGroupTag(row)}<small dir="ltr">${esc(id)}</small></span></label>
     <label ${this.data.license?.house_audio===false?'hidden':''}><span>Volume (%)</span><input type="number" min="0" max="100" step="1" ${this.data.license?.house_audio===false?'disabled':''} data-speaker-volume="${attr(id)}" aria-label="${attr(tr('Volume (%)',this.locale)+' · '+name)}" value="${level.value??''}" placeholder="${level.fallback}" ${row.volume_supported===false&&!row.group?.length?'disabled':''}></label>
     <button class="btn small" data-transport="play" data-action="module_speaker_test" data-value="${attr(id)}" aria-label="${attr(tr('Testgeluid afspelen',this.locale)+' · '+name)}" ${['unknown','unavailable'].includes(row.state)?'disabled':''}>Testgeluid afspelen</button>
     ${this.speakerGroupLevels(route,row,level,inventory)}</div>`;
   }).join('')+(rows.length?'':'<p>Kies speakers in de algemene instellingen.</p>')+'</div>'+
   (this.demo?'<output role="status" data-demo-alarm-status></output>':'')+'</section>';
 }
 verseDestination(rule,speakers){
  const speaker=speakers.find(row=>row.id===rule.speaker);
  return (speaker?.name||tr('Niet bereikbaar',this.locale))+' · '+tr(rule.enabled?'Aan':'Uit',this.locale);
 }
 refreshSpeakerControls(){
  const root=this.shadowRoot;
  const controls=root.querySelector('[data-device-menu="speakers"],[data-speaker-route],[data-output-count],[data-verse-form],.verse-rules,[data-value="kahf_enabled"]');
  if(!controls)return;
  const {settings,household}=this.data;
  const inventory=this.availableSpeakers(true);
  const signature=JSON.stringify([inventory.map(r=>[r.id,r.name,r.volume_supported,r.group,r.area,r.is_group,
   r.group.length?this.volumeTargets(r.id):null]),
   settings.speaker_menu,settings.multiroom,settings.suhoor_speakers,settings.tahajjud_speakers,
   settings.kahf_speakers,settings.verse_schedule,household?.preferences?.alarm]);
  if(signature===this.speakerSignature){
   for(const slider of root.querySelectorAll('[data-device-volume]'))this.syncDeviceVolume(slider);
   return;
  }
  this.speakerSignature=signature;
  const available=this.availableSpeakers();
  for(const count of root.querySelectorAll('[data-output-count]'))count.textContent=available.length;
  const menu=root.querySelector('[data-device-menu="speakers"]');
  if(menu)this.replaceSpeakerItems(menu,'.checklist',this.deviceMenu('speakers'));
  for(const section of root.querySelectorAll('[data-speaker-route]')){
   if(section.hasAttribute('data-personal-speaker'))continue;
   this.replaceSpeakerItems(section,'[data-speaker-items]',this.speakerRows(section.dataset.speakerRoute));
  }
  const select=root.querySelector('[data-verse-form] [name="speaker"]');
  if(select){
   let current=select.value;
   const before=this.verseBefore;
   const saved=before&&settings.verse_schedule.find(r=>r.id===before.id);
   if(saved&&saved.speaker!==before.speaker){
    const sameRule=['days','time','reciter','verse','mode','end_verse'].every(key=>JSON.stringify(before[key])===JSON.stringify(saved[key]));
    if(sameRule&&(saved.enabled===before.enabled||!saved.speaker&&!saved.enabled)){
     if(current===before.speaker)current=saved.speaker;
     this.verseBefore=saved;
    }
   }
   select.replaceChildren(new Option(tr('Kies een speaker of groep',this.locale),''),
    ...available.map(row=>new Option(row.name,row.id)));
   select.value=available.some(row=>row.id===current)?current:'';
  }
  for(const li of root.querySelectorAll('[data-verse-rule]')){
   const rule=settings.verse_schedule.find(r=>r.id===li.dataset.verseRule);
   if(rule)li.querySelector('[data-verse-destination]').textContent=this.verseDestination(rule,available);
  }
  const alarmAction=root.querySelector('[data-alarm-date-action]');
  if(alarmAction){
   const hasSpeaker=this.profilesUI.limited?this.profilesUI.speakers.some(r=>r.id===this.data.household.wake_speaker):this.speakerIds('fast_alarm').length>0;
   if(hasSpeaker!==!!alarmAction.querySelector('button')||!alarmAction.firstChild){
    alarmAction.innerHTML=hasSpeaker?this.button('Wekdatum toevoegen','profile_date','add'):
     '<p class="muted">Kies eerst een speaker of speakergroep voor deze wekker</p>';
    localizeTree(alarmAction,this.locale);
   }
  }
  const hasKahf=this.speakerIds('kahf').length>0;
  const play=root.querySelector('[data-value="kahf_play"]');
  if(play)play.hidden=!hasKahf;
  const enabled=root.querySelector('[data-value="kahf_enabled"]');
  if(enabled)enabled.disabled=!hasKahf&&!settings.kahf_enabled;
  const hasAdhan=this.speakerIds('adhan').length>0;
  for(const button of root.querySelectorAll('[data-action="adhan_catalog_preview"],[data-value="adhan_stop"]'))button.hidden=!hasAdhan;
 }
 replaceSpeakerItems(section,selector,markup){
  const template=document.createElement('template');
  template.innerHTML=markup;
  const items=template.content.querySelector(selector);
  localizeTree(items,this.locale);
  const current=section.querySelector(selector);
  const opened=new Set([...current.querySelectorAll('[data-volume-members][open]')].map(d=>d.dataset.volumeMembers));
  for(const d of items.querySelectorAll('[data-volume-members]'))d.open=opened.has(d.dataset.volumeMembers);
  if(current.isEqualNode(items))return;
  // A new inventory must not commit an unfinished volume edit or close another form.
  const active=this.shadowRoot.activeElement;
  const key=active&&current.contains(active)&&['speakerVolume','memberVolume','speakerTarget','menuDevice'].find(k=>active.dataset[k]);
  const successor=key&&Array.from(items.querySelectorAll('input')).find(input=>
   input.dataset[key]===active.dataset[key]&&input.dataset.volumeGroup===active.dataset.volumeGroup);
  if(key==='speakerVolume'||key==='memberVolume'){
   if(successor&&!successor.disabled){
    // Leave the input attached. Replacing a focused number field fires a change
    // event in Chromium and saves a half-typed volume.
    const row=active.closest('.adhan-speaker-row'),next=successor.closest('.adhan-speaker-row');
    active.placeholder=successor.placeholder;
    active.setAttribute('aria-label',successor.getAttribute('aria-label'));
    row.querySelector('label').replaceWith(next.querySelector('label'));
    row.querySelector('button').replaceWith(next.querySelector('button'));
    const group=row.querySelector('details'),fresh=next.querySelector('details');
    if(key==='memberVolume'){
     row.querySelector('[data-speaker-volume]').replaceWith(next.querySelector('[data-speaker-volume]'));
     const label=active.closest('label'),after=successor.closest('label');
     label.querySelector('span').replaceWith(after.querySelector('span'));
     for(const child of [...group.children])if(child!==label)child.remove();
     while(fresh.firstElementChild!==after)label.before(fresh.firstElementChild);
     while(fresh.lastElementChild!==after)label.after(fresh.lastElementChild);
    }else{
     group?.remove();
     if(fresh)row.append(fresh);
    }
    for(const sibling of Array.from(current.children))if(sibling!==row)sibling.remove();
    while(items.firstElementChild!==next)row.before(items.firstElementChild);
    while(items.lastElementChild!==next)row.after(items.lastElementChild);
    return;
   }
   active.addEventListener('change',event=>event.stopPropagation(),{once:true});
  }
  current.replaceWith(items);
  if(successor)successor.focus({preventScroll:true});
 }
 deviceVolume(id,name){
  const state=this.speakerVolumeState(id);
  if(!state)return '<small class="device-level">Geen volumeregeling</small>';
  const percent=state.volume_level==null?null:Math.round(state.volume_level*100);
  const test=attr(tr('Testgeluid afspelen',this.locale)+' · '+name);
  return `<div class="device-level"><span>Volume</span><input type="range" min="0" max="100" step="1" value="${percent??0}" data-device-volume="${attr(id)}" aria-label="${attr(tr('Volume',this.locale)+' · '+name)}"><output dir="ltr">${percent==null?'—':percent+'%'}</output>
   <button type="button" class="btn" data-action="device_volume_test" data-value="${attr(id)}" aria-label="${test}" title="${test}"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg></button></div>`;
 }
 syncDeviceVolume(slider){
  if(slider.dataset.editing||slider.pendingVolume)return;
  const state=this.speakerVolumeState(slider.dataset.deviceVolume);
  slider.disabled=!state;
  slider.value=Math.round((state?.volume_level??0)*100);
  slider.nextElementSibling.textContent=state?.volume_level==null?'—':slider.value+'%';
 }
 deviceMenu(kind){
  const {settings:s,catalog}=this.data,tv=kind==='tvs',menu=s[tv?'tv_menu':'speaker_menu'],devices=tv?catalog.tvs:this.availableSpeakers(true);
  const rows=new Map(devices.map(r=>[r.id,r.name])),groups=new Map(tv?[]:devices.map(r=>[r.id,this.speakerGroupTag(r)]));
  if(tv)for(const id of menu||[])if(!rows.has(id))rows.set(id,id);
  return `<section class="card" data-device-menu="${kind}"><h3>${tv?'Televisies':'Speakers'}</h3><p>${tv?'Kies welke televisies bij Family Focus en TV-schermtijd verschijnen.':'Kies welke speakers en groepen bij de module-instellingen verschijnen.'}</p><div class="checklist">`+
   [...rows].map(([id,name])=>{
    const visible=menu==null||menu.includes(id);
    const label=`<label><input type="checkbox" data-menu-device="${attr(id)}" ${visible?'checked':''}><span>${esc(name)}${groups.get(id)||''}<small dir="ltr">${esc(id)}</small></span></label>`;
    return tv?label:`<div>${label}${visible?this.deviceVolume(id,name):''}</div>`;
   }).join('')+
   (rows.size?'':tv?'<p>Nog geen TV gekoppeld</p>':'<p>Er zijn nog geen speakers gevonden in Home Assistant.</p>')+'</div></section>';
 }
 prayerSourceChoice(){
  const s=this.data.settings;
  const rows=this.data.catalog.calendars.map(c=>({...c,name:(c.id.startsWith('ipt:')?'Islamic Prayer Times':'MAWAQIT')+' · '+c.name}));
  if(s.calendar&&!rows.some(c=>c.id===s.calendar))rows.push({id:s.calendar,name:(s.calendar.startsWith('ipt:')?'Islamic Prayer Times':'MAWAQIT')+' · '+tr('Geen tijd beschikbaar',this.locale)});
  return this.select('calendar','Bron voor gebedstijden',rows,s.calendar);
 }
 calendarSettings(showSource=true){return (showSource?this.prayerSourceChoice():'')+this.button('Tijden vernieuwen','run','refresh','small')+`<p class="muted">${this.data.fresh?tr('Gebedstijden geladen',this.locale):esc(this.data.error)}</p>`;}

 bannerMotion(node){
  const mode=this.dataset.nhMotion||'off';
  if(mode==='off'||node.closest('[data-fx-paused],.layout-sample'))return 'off';
  if(node.dataset.banner==='26'){
   const radio=this.radio,a=radio?.audio;
   const local=radio?.playing&&!radio.adhanStation&&!radio.manualPause&&a?.readyState>=2&&
    !a.paused&&!a.ended&&!a.muted&&a.volume>0&&!a.error&&!a.seeking;
   if(this.adhanPause?.active||!local&&!this.data?.listening?.some(
     r=>r.own&&r.route==='radio'&&this.listening.canGlow(r)))return 'off';
  }
  if(node.dataset.banner==='28'){
   const tv=this.data?.screen_time;
   if(!tv?.watching||tv.movie||tv.blocked||!tv.available||!tv.enabled||
      !(tv.seconds>(Date.now()-this.tvTimeReceived)/1000))return 'off';
  }
  return mode;
 }
 paintBanner(node){
  const mode=this.bannerMotion(node);
  this.banners.paint(node,mode);
  node._nhMotion=mode;
 }
 refreshActivityBanners(){
  // Reuse the existing player and countdown tick. No extra timers or HA reads.
  for(const node of this.shadowRoot.querySelectorAll('.module-head[data-art]:is([data-banner="26"],[data-banner="28"])')){
   if(node._nhMotion!==this.bannerMotion(node))this.paintBanner(node);
  }
 }
 get motionPreference(){
  if(!this.paidVisuals())return 'off';
  const choice=this.data?.settings?.card_motion;
  return Object.hasOwn(CARD_MOTION,choice)?choice:'calm';
 }
 // Local consent only. Keep the system preference as the default on shared tablets.
 get motionDeviceKey(){
  const user=this.demo?'demo':this._hass?.user?.id||'local';
  return 'noorhub-card-motion:'+JSON.stringify([user,this.data?.household?.active||this.member||'self']);
 }
 get motionAllowedHere(){
  if(!this.motionMedia?.matches)return false;
  const key=this.motionDeviceKey;
  if(this.motionFallback?.has(key))return this.motionFallback.get(key);
  try{return localStorage.getItem(key)==='allow';}catch{return false;}
 }
 setMotionAllowedHere(allow){
  if(!this.motionMedia?.matches||this.motionPreference==='off')return;
  const key=this.motionDeviceKey;
  try{
   if(allow)localStorage.setItem(key,'allow');else localStorage.removeItem(key);
   this.motionFallback?.delete(key);
  }catch{
   (this.motionFallback??=new Map()).set(key,allow);
  }
  this.syncMotion();
 }
 syncMotion=()=>{
  const choice=this.motionPreference,allow=this.motionAllowedHere;
  const effective=this.motionMedia?.matches&&!allow?'off':choice;
  if(this.dataset.nhMotion!==effective){
   this.dataset.nhMotion=effective;
   if(effective==='off')this.listening.stopPlus();
   this.oliveRoute.syncMotion();
   this.prayerSky?.paint();
   this.ramadanNight?.sync();
   for(const node of this.shadowRoot.querySelectorAll('.module-head[data-art]'))this.paintBanner(node);
  }
  const options=this.shadowRoot.querySelector('.motion-options[data-motion-controls]');
  if(!options)return;
  options.querySelectorAll('[data-action=card_motion]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===choice)));
  const note=options.querySelector('[data-motion-note]');
  note.hidden=choice==='off'||!this.motionMedia?.matches;
  note.querySelector('p').hidden=allow;
  note.querySelector('input').checked=allow;
 };
 motionOptions(){
  if(!this.paidVisuals())return `<section class="card motion-options">
    <div><h3 id="motion-title">Animaties</h3><p class="muted">Voor deze functie is Plus of Family nodig</p></div>
   </section>`;
  const choice=this.motionPreference;
  return `<section class="card motion-options" data-motion-controls>
    <div><h3 id="motion-title">Animaties</h3><p class="muted">Je keuze geldt meteen voor alle kaarten van dit profiel.</p></div>
    <div class="theme-mode" role="group" aria-labelledby="motion-title">
     ${Object.entries(CARD_MOTION).map(([id,label])=>`<button type="button" class="btn" data-action="card_motion" data-value="${id}" aria-pressed="${choice===id}">${label}</button>`).join('')}
    </div>
    <div data-motion-note ${choice!=='off'&&this.motionMedia?.matches?'':'hidden'}>
     <p class="muted" role="status" ${this.motionAllowedHere?'hidden':''}>Dit apparaat staat op minder beweging. Je kaarten blijven hier stil.</p>
     <label class="row"><input type="checkbox" data-allow-motion ${this.motionAllowedHere?'checked':''}><span>Kaartanimaties voor dit profiel toch toestaan op dit apparaat</span></label>
    </div>
   </section>`;
 }
 sunData(){
  const state=this._hass?.states?.['sun.sun']?.state;
  return {sunDark:['above_horizon','below_horizon'].includes(state)?state==='below_horizon':undefined,
   sun:this.data.fresh?[this.today('shuruq')?.start,this.today('maghrib')?.start]:[]};
 }
 solarMode(){return DisplayBoard.solarDark(this.sunData(),this.now(),!!this.themeMedia?.matches);}
 themeSystemChange=()=>{this.applyTheme();this.updateThemeStatus();};
 applyTheme(){if(!this.data)return;const preview=this.page==='appearance'&&this.themeDraft;let t=cleanTheme(preview?this.themeDraft:this.data.settings.theme);if(!this.themeAllowed(t.preset)&&(!preview||t.preset==='custom'))t={...THEME_DEFAULT,mode:t.mode};this.clockStyle=t.preset;this.dataset.nhDecoration=isPremium(t.preset)?t.preset:'none';if(t.preset==='hijaz')DisplayBoard.studio.loadFonts();
  const v=palette(t,t.mode==='sun'?(this.lastSolar=this.solarMode()):!!this.themeMedia?.matches);for(const [k,val] of Object.entries(v))this.style.setProperty('--nh-'+k,val);this.ramadanNight?.theme(this,blend);
  this.syncMotion();
  this.banners.palette(t.preset,v,blend);
  if(this.ramadanSample?.root.isConnected)this.ramadanSample.theme(this,blend);
  else this.ramadanSample=null;
  this.previewResize?.paint();
  for(const node of this.shadowRoot.querySelectorAll('.module-head[data-art]'))this.paintBanner(node);
 }
 updateThemeStatus(){const t=this.themeDraft;if(!t)return;const el=this.shadowRoot.querySelector('#theme-draft-status');if(el){const changed=this.bannerDraft!==this.visual('module_banner')||JSON.stringify(cleanTheme(t))!==JSON.stringify(cleanTheme(this.data.settings.theme));el.textContent=tr((changed?'Niet-opgeslagen wijzigingen · ':'Opgeslagen · ')+(t.mode==='sun'?DisplayBoard.studio.sunName(this.locale):t.mode==='auto'?'Automatisch ('+(this.themeMedia?.matches?'donker':'licht')+')':t.mode==='dark'?'Donker':'Licht'),this.locale);}}
 appearance(){const views=this.moduleViews(),t=this.themeDraft,c=themeColors(t),names={primary:'Hoofdkleur',accent:'Accentkleur',light_bg:'Lichte achtergrond',light_card:'Lichte kaarten',dark_bg:'Donkere achtergrond',dark_card:'Donkere kaarten'};const choices=Object.entries(THEME_PALETTES).filter(([id])=>!isPremium(id));if(this.themeAllowed('custom'))choices.push(['custom',{name:'Eigen kleuren',colors:THEME_KEYS.map(k=>t[k])}]);
 return `${this.motionOptions()}<div class="grid theme-layout"><section class="card theme-editor"><div class="cardhead"><div class="sym">◐</div><div><h3>Maak NoorHub van jou</h3><small>Alle kaarten, modules en het wanddisplay</small></div></div><p class="muted">Bekijk direct hoe je thema eruitziet. Sla je keuze op voor alle apparaten.</p>${views?`<button type="button" class="btn small module-views-jump" data-action="module_views" aria-controls="module-views"><span>Moduleweergaven</span><span aria-hidden="true">↓</span></button>`:''}<h4 class="section-title">1 · Kies een kleurenpalet</h4><div class="theme-presets">${choices.map(([id,item])=>`<button class="theme-choice" data-action="theme_preset" data-value="${id}" aria-pressed="${id===t.preset}"><span class="theme-swatches">${item.colors.slice(0,4).map(color=>`<i style="background:${color}"></i>`).join('')}</span><span class="label">${esc(item.name)}</span></button>`).join('')}</div><div class="premium-heading"><h4 class="section-title" style="margin:0">Signature collectie</h4><span class="tag">PLUS &amp; FAMILY</span></div><p class="muted">Drie exclusieve, lokaal opgeslagen ontwerpen. Ook met Basic kun je ze vrijblijvend bekijken.</p><div class="theme-presets premium-presets">${Object.entries(PREMIUM_THEMES).map(([id,item])=>`<button class="theme-choice premium-choice" data-action="theme_preset" data-value="${id}" aria-pressed="${id===t.preset}"><span class="premium-art" style="background-color:${item.colors[0]};background-image:url('${item.art}')"></span><span class="label-row"><span class="label">${esc(item.name)}</span><span class="lock">${this.themeAllowed(id)?'Inbegrepen':'Plus'}</span></span><small>${esc(item.description)}</small></button>`).join('')}</div>${!this.themeAllowed(t.preset)?`<div class="note premium-note">Je bekijkt een exclusief thema als voorbeeld. Opslaan kan met Plus of Family. ${this.button('Bekijk abonnementen','page','subscription','small')}</div>`:''}<h4 class="section-title">2 · Weergave</h4><div class="theme-mode">${[['light','Licht'],['dark','Donker'],['auto','Automatisch'],['sun',DisplayBoard.studio.sunName(this.locale)]].map(([id,label])=>`<button class="btn" data-action="theme_mode" data-value="${id}" aria-pressed="${t.mode===id}">${label}</button>`).join('')}</div><p class="muted">Automatisch volgt de lichte of donkere voorkeur van de tablet, telefoon of browser.</p><h4 class="section-title">3 · Eigen kleuren</h4>${this.themeAllowed('custom')?`<div class="theme-colors">${THEME_KEYS.map(k=>`<div class="field"><label for="theme-${k}">${names[k]}</label><div class="color-control"><input type="color" id="theme-${k}" data-theme-color="${k}" value="${c[k]}"><code data-theme-label="${k}">${c[k]}</code></div></div>`).join('')}</div><p class="muted">Tekstkleuren worden automatisch aangepast voor leesbaarheid. Bij een standaardthema maakt een eigen kleur het palet 'Eigen kleuren'. Bij een Signature-thema blijven de decoraties behouden.</p>`:`<div class="note custom-color-lock"><div class="row split"><strong>Plus</strong>${this.button('Bekijk abonnementen','page','subscription','small')}</div><p>Eigen kleuren zijn beschikbaar met Plus en Family.</p></div>`}${this.visualOptions('module_banner')}<div class="row theme-actions">${this.themeAllowed(t.preset)&&(this.bannerDraft==='classic'||this.paidVisuals())?this.button('Thema opslaan','theme_save','','primary'):'<button class="btn primary" disabled>Thema opslaan</button>'}${this.button('Standaard herstellen','theme_reset')}${this.button('Annuleren','theme_cancel')}</div><p id="theme-draft-status" class="theme-draft-status" aria-live="polite"></p></section><div class="theme-side">${views}<section class="card theme-preview"><div class="cardhead"><div class="sym">▣</div><div><h3>Live voorvertoning</h3><small>Voorbeelddata · geen apparaatbediening</small></div></div><div class="hero"><div><div class="eyebrow">NOORHUB · VOLGEND GEBED</div><h2>Maghrib</h2><p>Adhan 17:55 · Iqama 18:05</p></div><div class="clock">17:42</div></div>${views&&this.paidVisuals()?'':`<div class="card module-card">${this.moduleHeader(1)}<div class="big">00:13</div><p class="muted">Nog tot Maghrib</p><table class="prayers"><thead><tr><th>Gebed</th><th>Adhan</th><th>Iqama</th></tr></thead><tbody><tr><td>Asr</td><td>15:35</td><td>15:45</td></tr><tr class="preview-highlight"><td>Maghrib</td><td>17:55</td><td>18:05</td></tr><tr><td>Isha</td><td>19:20</td><td>19:30</td></tr></tbody></table><div class="progress"><span class="sample-progress"></span></div><div class="row"><span class="pill">Gebed</span><span class="pill">Mawaqit</span></div></div>`}<div class="card module-card" style="margin-top:12px">${this.moduleHeader(19)}<div class="quote"><p class="arabic" lang="ar">السَّلَامُ عَلَيْكُمْ</p>${window.NoorHubReading.html(this.data.personal.phonetic,'السَّلَامُ عَلَيْكُمْ','As-salāmu ʿalaykum')}<p>Vrede zij met jullie.</p></div></div></section></div></div>`;
 }
 themeColor(el){const k=el.dataset.themeColor;if(!this.themeAllowed('custom')||!this.themeDraft||!THEME_KEYS.includes(k)||!/^#[0-9a-fA-F]{6}$/.test(el.value))return;const t=this.themeDraft;this.themeDraft={...t,...themeColors(t),preset:isPremium(t.preset)?t.preset:'custom',[k]:el.value.toLowerCase()};this.applyTheme();const label=this.shadowRoot.querySelector(`[data-theme-label="${k}"]`);if(label)label.textContent=el.value;for(const b of this.shadowRoot.querySelectorAll('[data-action="theme_preset"]'))b.setAttribute('aria-pressed',String(b.dataset.value===this.themeDraft.preset));const swatches=this.shadowRoot.querySelector('[data-action="theme_preset"][data-value="custom"] .theme-swatches');if(swatches)Array.from(swatches.children).forEach((n,i)=>n.style.background=this.themeDraft[THEME_KEYS[i]]);this.updateThemeStatus();}

 diagnosticCard(){
  const d=this.data, sys=d.system || {};
  const statuses=['available','up_to_date','pending_operator_test','manager_not_available','manager_status_stale','manager_status_unreadable'];
  const report={
   schema:1,
   environment:this.demo?'demo':'home_assistant',
   noorhub_version:/^\d+\.\d+\.\d+$/.test(d.version)?d.version:null,
   manager_status:statuses.includes(sys.status)?sys.status:'unknown',
   channel:['beta','stable'].includes(sys.channel)?sys.channel:null,
   calendar_status:!d.settings.calendar?'unconfigured':d.fresh?'ready':'no_current_data'
  };
  const json=JSON.stringify(report,null,2);
  return `<section class="card"><h3>Diagnose</h3><details><summary>Diagnosebestand bekijken</summary><pre data-i18n-skip dir="ltr">${esc(json)}</pre><a class="btn" href="data:application/json;charset=utf-8,${attr(encodeURIComponent(json))}" download="noorhub-diagnose.json">Diagnosebestand opslaan</a></details></section>`;
 }
 applyUpdateState(state,fromInbox=false){
  if(this.demo||!this.profilesUI.admin||!this._hass?.user?.is_admin)return;
  // Share only the public status with the dashboard, never feed settings.
  const {channel,status,latest_version,installed_version,checked_at,pending,release_notes}=state;
  this.data.system={...this.data.system,marketplace:!!state.marketplace,update_entity:state.update_entity,channel,status,latest_version,installed_version,checked_at,release_notes,pending:!!pending};
  if(fromInbox)this.shadowRoot.querySelector('noorhub-updates')?.display?.(state);
  this.mailbox.updateMailbox();
 }
 attachUpdates(){
  const view=this.shadowRoot.querySelector('noorhub-updates');
  if(!view||!this._hass)return;
  view.onUpdateState??=state=>this.applyUpdateState(state);
  if(customElements.get('noorhub-updates')){view.hass=this._hass;return;}
  if(view.dataset.loading)return;
  view.dataset.loading='true';
  import('./manager.js').then(()=>{if(view.isConnected)view.hass=this._hass;}).catch(()=>{view.textContent=tr('Controle mislukt',this.locale)});
 }
 pageFooter(){
  const {license,version}=this.data;
  const label=this.releaseLabel();
  const channel=label==='NoorHub'?'':' · '+esc(label);
  const notices=['Geen commerciële release','Instellingen blijven lokaal'];
  if(!this.demo)notices.unshift('Lokale Home Assistant-installatie');
  return `<footer class="pagefoot" data-i18n-skip>
   <div><strong><bdi>NoorHub ${esc(this.planName(license.plan))}</bdi></strong> · <bdi>v${esc(version)}</bdi>${channel}</div>
   <div class="info">${notices.map(text=>'<span>'+esc(tr(text,this.locale))+'</span>').join('')}</div>
  </footer>`;
 }
 releaseLabel(){
  if(this.demo)return tr('Interactieve demo',this.locale);
  if(this.data?.system?.marketplace||this.data?.system?.status==='marketplace')return 'Home Assistant Marketplace';
  const channel=this.data?.system?.channel;
  return tr(channel==='beta'?'Vroege updates':channel==='stable'?'Stabiel':'NoorHub',this.locale);
 }
 systemCard(){return `<section class="card" data-updates>${this.demo?'<h3>Updates</h3><p class="muted">Geen automatische installatie of live updatefeed in de demo.</p>':'<noorhub-updates></noorhub-updates>'}</section>`;}

 focusRelease(){
  const s=this.data.settings;
  return this.profilesUI.admin&&(s.tv_manual||s.tv_prayer)?this.button('Alle TV-blokkades opheffen','focus_release',''):'';
 }
 tvResult(id){
  const text={sent:'Uitschakelopdracht verzonden',failed:'Uitschakelen mislukt',unavailable:'TV niet bereikbaar',unsupported:'Uitschakelen niet ondersteund'}[this.data.tv_results?.[id]];
  return text?' · '+esc(tr(text,this.locale)):'';
 }
 tvChoices(){const d=this.data,s=d.settings,items=[...d.catalog.tvs,...s.tvs.filter(id=>!by(d,'tvs',id)).map(id=>({id,name:id,state:'unavailable'}))].filter(row=>s.tv_menu==null||s.tv_menu.includes(row.id));return `<fieldset><legend>Televisies</legend>${items.length?items.map(e=>`<label class="check"><input type="checkbox" data-tv="${attr(e.id)}" ${s.tvs.includes(e.id)?'checked':''}><span>${esc(e.name)} <small>${esc(e.state||'—')}${this.tvResult(e.id)}</small></span></label>`).join(''):'<p class="muted">Nog geen TV gekoppeld</p>'}</fieldset>`;}
 hasScene(){const s=this.data.settings;return s.scene_mode==='per_prayer'?Object.values(s.prayer_scenes).some(Boolean):!!s.scene;}
 ramadanProgress(){
  const c=calendarContext(this), today=c.date(c.today);
  if(!today)return '';
  const previous=this.ramadanPrevious??(today.month>9);
  const month=ramadanMonth(c,previous);
  if(!month)return '';
  const entries=this.data.personal.fasting||{}, first=shift(c.today,-365);
  const dateLabel=new Intl.DateTimeFormat(this.locale,{dateStyle:'long',timeZone:'UTC'});
  return `<details data-editor="ramadan-progress"><summary>Mijn Ramadan</summary>
   <h4>Ramadan ${esc(month.year)}</h4>
   ${today.month===9?'':this.button(previous?'Komende Ramadan':'Vorige Ramadan','ramadan_view',previous?'next':'previous','small')}
   <p>${esc(c.anchor?.source||c.localSource||c.method)} · <span>Controleer voorlopige datums bij je moskee.</span></p>
   <div class="row" data-ramadan-month>${month.days.map((day,i)=>{
    const marked=!!entries[day],current=day===c.today;
    return `<button class="btn small ${marked?'selected':''}" data-action="ramadan_day" data-value="${day}" aria-pressed="${marked}"
      ${current?'aria-current="date"':''} aria-label="${attr(dateLabel.format(new Date(day+'T12:00:00Z')))}" title="${attr(day)}"
      ${day>c.today||day<first?'disabled':''}>${i+1}${marked?' ✓':''}</button>`;
   }).join('')}</div>
   <small>Markeer de dagen die je zelf wilt bijhouden.</small></details>`;
 }
 kahfSchedule(){
  const next=this.data.friday?.next?.play;
  return next?`<span>Volgende recitatie</span> · ${esc(this.date(new Date(next)))} · ${esc(this.time(next))} (${esc(this.data.timezone)})`:'';
 }
 async toggleKahfSetting(button){
  const card=button.closest('[data-settings-module="14"],[data-module="14"]');
  if(!card)return;
  if(!await this.change('configure',{kahf_enabled:!this.data.settings.kahf_enabled},false)||!card.isConnected)return;
  button.setAttribute('aria-checked',String(this.data.settings.kahf_enabled));
  // Keep the dashboard cards mounted while the personal layout settles.
  if(card.querySelector('[data-olive-live]')){
   this.oliveRoute.update();
   return;
  }
  const upcoming=card.querySelector('[data-kahf-time]');
  if(upcoming){
   const next=this.data.friday?.next?.play;
   upcoming.textContent=next?this.date(new Date(next))+' · '+this.time(next):'';
   upcoming.toggleAttribute('data-kahf-next',!!next);
   upcoming.hidden=!next;
   return;
  }
  const schedule=card.querySelector('[data-kahf-schedule]');
  // Keep the bottom scroll limit stable, including when a translated date wraps.
  schedule.style.minHeight=schedule.getBoundingClientRect().height+'px';
  schedule.innerHTML=this.kahfSchedule();
  schedule.toggleAttribute('data-kahf-next',!!this.data.friday?.next?.play);
  localizeTree(schedule,this.locale);
  card.querySelector('[data-kahf-status]').textContent=tr(this.data.friday?.status||'',this.locale);
 }
 fridayCard(edit=false){
  const {settings:s,friday,timezone}=this.data;
  const recordings=this.data.kahf_recordings||[];
  const targets=this.speakerIds('kahf');
  const rec=recordings.find(r=>r.id===s.kahf_track);
  const service=this.upcoming('jumua');
  const next=friday?.next?.play;
  if(!edit&&this.visual('jumua_layout')==='olive'){
   return this.oliveRoute.markup()+this.toggle('Al-Kahf automatisch afspelen',timezone,'kahf_enabled',s.kahf_enabled,!targets.length&&!s.kahf_enabled);
  }
  if(!edit){
   const reciter=rec?.reciter?`<p data-kahf-reciter><span class="muted">Reciteur</span> · <bdi data-i18n-skip>${esc(rec.reciter)}</bdi></p>`:'';
   return '<span class="muted">Volgende Jumu’ah</span><div class="big" data-live="jumua">'+esc(s.jumua_time||this.time(service?.start))+'</div>'+this.toggle('Al-Kahf automatisch afspelen',timezone,'kahf_enabled',s.kahf_enabled,!targets.length)+reciter+'<p data-kahf-time '+(next?'data-kahf-next':'hidden')+'>'+(next?esc(this.date(new Date(next))+' · '+this.time(next)):'')+'</p>';
  }
  return `<span class="muted">Volgende Jumu’ah</span><div class="big" data-live="jumua">${esc(s.jumua_time||this.time(service?.start))}</div>
   <p>${service?esc(this.date(new Date(service.start))):(s.calendar?.startsWith('ipt:')?'Vul de eigen Jumu’ah-tijd in.':'Moskee publiceert geen komende tijd')}</p><h4>Soera Al-Kahf</h4>
   ${this.field('kahf_time','Tijd op vrijdag',s.kahf_time,{type:'time'})}
   <div class="field"><label for="kahf-search">Zoek reciteur</label>
    <input id="kahf-search" type="search" data-kahf-search placeholder="Naam van reciteur" autocomplete="off" aria-controls="kahf-results">
    <small role="status" data-kahf-result-count hidden></small>
    <div id="kahf-results" hidden></div></div>
   ${this.select('kahf_track','Reciteur en opname',recordings.map(r=>({id:r.id,name:this.kahfLabel(r)})),s.kahf_track,null)}
   ${rec?`<p><a href="${attr(rec.source)}" target="_blank" rel="noopener noreferrer">${esc(rec.reciter)} · ${esc(rec.style||'Al-Kahf')}</a>
    ${rec.license_url?` · <a href="${attr(rec.license_url)}" target="_blank" rel="noopener noreferrer">${esc(rec.license)}</a>`:''}</p>`:''}
   ${this.speakerRows('kahf')}
   ${this.toggle('Al-Kahf automatisch afspelen',timezone,'kahf_enabled',s.kahf_enabled,!targets.length&&!s.kahf_enabled)}
   <p data-kahf-schedule ${next?'data-kahf-next':''} aria-live="polite">${this.kahfSchedule()}</p>
   <div class="row">${this.button('Nu afspelen','run','kahf_play','primary')}${friday?.session?this.button('Stop','run','kahf_stop'):''}</div>
   <p role="status" data-kahf-status>${esc(friday?.status||'')}</p>
   ${this.enabled(3)?this.button('Koran-speler openen','page','quran'):''}`;
 }
 scenePolicy(){
  const {settings:s,catalog,scene_result}=this.data;
  const ids=s.scene_mode==='shared'?[s.scene]:Object.values(s.prayer_scenes||{});
  const transitions=ids.some(id=>catalog.scenes.find(row=>row.id===id)?.transition);
  return this.field('scene_restore_minutes','Licht herstellen na (minuten, 0 = uit)',s.scene_restore_minutes,{type:'number',min:0,max:180})
   +(transitions?this.field('scene_transition','Overgang voor geschikte scènes (seconden)',s.scene_transition,{type:'number',min:0,max:120}):'')
   +'<p class="muted">Handmatige lichtwijzigingen blijven behouden.</p>'
   +(scene_result?'<p role="status"><span>Betrokken lampen</span> · '+esc(scene_result)+'</p>':'');
 }
 sceneChoices(){const d=this.data,s=d.settings;return this.select('scene_mode','Scènemodus',[{id:'shared',name:'Eén scène voor alle gebeden'},{id:'per_prayer',name:'Afzonderlijke scènes per gebed'}],s.scene_mode,null)+(s.scene_mode==='shared'?this.select('scene','Lichtscène bij adhan',d.catalog.scenes,s.scene)+((s.scene&&this.enabled(11))?this.button('Scène testen','scene_test','fajr','small'):''):['fajr','dhuhr','asr','maghrib','isha'].map(n=>this.select('scene_for_'+n,LABEL[n],d.catalog.scenes,s.prayer_scenes[n]||'','Geen scène')+((s.prayer_scenes[n]&&this.enabled(11))?this.button('Scène testen','scene_test',n,'small'):'')).join(''));}
 familySettings(wizard=false){
  const family=this.data.household;if(!family)return '';
  const members=Object.entries(family.members).filter(([id])=>!family.linked||id===family.active);
  const rows=members.map(([id,name])=>`<li data-family-row="${attr(id)}">${this.profilesUI.edit(id)}<label class="family-person">
    ${family.linked?'':`<input type="radio" name="family-profile" data-family-picker value="${attr(id)}" ${id===family.active?'checked':''}>`}
    <strong dir="auto" data-i18n-skip>${esc(id==='self'&&name==='Mijn profiel'?tr(name,this.locale):name)}</strong></label>${this.profilesUI.accountOrigin(id)}
    ${!wizard&&this.profilesUI.admin?`<label class="profile-woman"><input type="checkbox" data-profile-woman="${attr(id)}" ${family.women?.[id]?'checked':''}>Vrouw</label>`:''}
    ${this.profilesUI.admin||id===family.active?`<details class="family-edit"><summary>Naam wijzigen</summary><form data-family-rename="${attr(id)}">
    <label class="field">Naam<input name="name" required maxlength="45" value="${attr(name)}"></label><button class="btn small" type="submit">Opslaan</button></form></details>`:''}${this.profilesUI.manage(id)}</li>`).join('');
  const hint=members.length<2?'Voeg een tweede gezinslid toe om punten bij te houden.':'Je gezin ziet het klassement en zeven dagen lang per persoon de dagscore en maximaal twee activiteiten per dag.';
  const heading=wizard
   ? (family.ha_pending?'':'<p>Geef je profiel een naam en voeg eventueel gezinsleden toe.</p>')
   : '<h3>Gezinsprofielen</h3>';
  return `<section class="family-settings${wizard?'':' card'}" data-family-settings>${heading}${this.profilesUI.admin&&family.active!=='self'?'':this.profilesUI.tools()}
   ${this.profilesUI.recoveryButton()}
   ${this.profilesUI.accountNotice()}
   ${wizard?'':this.profilesUI.statusControl()+this.profilesUI.managers()}
   ${!family.pin_set&&family.can_unlock&&!family.ha_pending?'<p class="muted">Stel eerst een beheercode in om gezinsleden toe te voegen.</p>':''}
   <fieldset><legend>Actief gezinsprofiel</legend><ul class="family-members">${rows}</ul></fieldset>
   ${this.profilesUI.admin&&family.pin_set&&members.length<16?`<div class="family-create">${this.profilesUI.newAvatar()}<form data-family-add><label class="field">Nieuw gezinslid<input name="name" data-family-name required maxlength="45" autocomplete="off"></label>
   <button class="btn" type="submit">Gezinslid toevoegen</button></form></div>`:''}
   ${wizard?'':this.goals.pointSetting()}
   ${!this.profilesUI.admin||!this.entitled(25)?'':this.toggle('Registratie voor de gezinscompetitie',hint,'family_competition',family.competition,members.length<2||!this.entitled(25))}
   ${wizard?'':this.profilesUI.competitionResetButton()}</section>`;
 }
 submitFamily=async event=>{
  const form=event.target;
  if(!form.matches('[data-family-add],[data-family-rename]'))return;
  event.preventDefault();if(this.busy)return;
  const name=form.elements.name.value.trim();if(!name){form.elements.name.focus();return;}
  const add=form.hasAttribute('data-family-add');
  const saved=await this.change(add?'family_add':'family_name',add?this.profilesUI.addValue(form,name):{member:form.dataset.familyRename,name});
  if(saved&&add)this.shadowRoot.querySelector('[data-family-name]')?.focus();
 };
 refreshFamily(){
  clearTimeout(this.familyTimer);
  if(!this.isConnected)return;
  if(this.loading||this.busy){this.familyTimer=setTimeout(()=>this.refreshFamily(),120);return;}
  this.load(true);
 }
 // Update the stop buttons independently. Replacing #screen for an adhan
 // would disconnect the very audio elements we need to resume.
 syncRinging(){
  const d=this.data,row=this.shadowRoot.querySelector('[data-ringing]');
  if(!row)return;
  const key=JSON.stringify([d.verse_ringing,d.ringing,this.locale]);
  if(row.dataset.state===key)return;
  row.dataset.state=key;
  row.innerHTML=d.verse_ringing||d.ringing?.length?`<div class="note row"><strong>${d.verse_ringing?'Koranwekker':'NoorHub'}</strong>${d.verse_ringing?this.button('Stop','verse_alarm_stop','','primary'):''}${(d.ringing||[]).map(route=>this.button('Stop · '+({suhoor:'Suhoor',tahajjud:'Tahajjud',adhan:'Adhan',fast_wake:'Sunnah'})[route],'run',route+'_stop')).join('')}</div>`:'';
  row.hidden=!row.firstElementChild;
  localizeTree(row,this.locale);
 }
 listenFamily(){
  const connection=this.isConnected&&this._hass?.connection;
  if(!this.demo)this.adhanPause?.connect(connection);
  if(!this.demo&&this.data?.listening)this.listening.connect(connection);
  if(connection===this.familyConnection)return;
  this.unsubscribeFamily?.();this.unsubscribeFamily=null;this.familyConnection=connection;
  connection?.subscribeEvents?.(()=>this.refreshFamily(),'noorhub_family_changed').then(stop=>{
   if(this.isConnected&&this.familyConnection===connection)this.unsubscribeFamily=stop;
   else stop();
  }).catch(()=>{});
 }
 trackListening(media,event){
  if(event==='listen'&&this.adhanPause?.active){this.adhanPause.pause(media);return;}
  const f=this.data?.household,day=this.localDay(this.now());
  if(!f?.competition)return;
  this.scoreMedia??=new WeakSet();
  if(this.scoreMedia.has(media))return;
  this.scoreMedia.add(media);
  const round=f.competition_round??0,key=f.active+'/'+day+'/'+round;
  if(this.mediaProgress?.key!==key)this.mediaProgress={key,seconds:f.today_scores?.[day]?.media_seconds||0,last:performance.now()};
  const progress=this.mediaProgress;
  let previous=media.currentTime;
  const timer=setInterval(async()=>{
   const current=this.data?.household,now=performance.now(),saved=current?.today_scores?.[day]?.media_seconds||0;
   if(!this.isConnected||!current?.competition||current.active!==f.active||media.paused||media.ended){
    clearInterval(timer);this.scoreMedia.delete(media);return;
   }
   if(progress!==this.mediaProgress||this.localDay(this.now())!==day||(current.competition_round??0)!==round){
    clearInterval(timer);this.scoreMedia.delete(media);this.trackListening(media,event);return;
   }
   const moved=media.currentTime-previous;previous=media.currentTime;
   const elapsed=Math.min(moved,1.25,Math.max(0,(now-progress.last)/1000));
   if(media.readyState<2||media.muted||media.volume===0||!(moved>0)||moved>4||event==='live'&&document.hidden)return;
   progress.last=now;
   progress.seconds=Math.max(saved,progress.seconds)+elapsed;
   const seconds=60*Math.floor(progress.seconds/60);
   // A missing progress acknowledgement must not block dashboard reads,
   // access checks or user controls. Send only one cumulative total at a time.
   if(seconds<=saved||progress.pending||this.busy||this.loading||this._hass?.connected===false)return;
   const snapshot=this.data;
   progress.pending=true;
   try{
    const updated=await this.request('family_score',{day,event,enabled:true,seconds});
    if(this.isConnected&&!this.busy&&!this.loading&&this.data===snapshot&&this.data?.household?.active===f.active){
     this.data.household=updated.household;
     if(this.page==='competition')this.render();
    }
   }catch{ /* Retry the same cumulative total on the next active interval. */ }
   finally{progress.pending=false;}
  },1000);
 }
 scoreTips(){
  const f=this.data.household,day=this.localDay(this.now()),marks=f.today_scores?.[day]||{};
  const tips=[];
  const offer=(key,id,message,button='Naar activiteit')=>{
   if(!Object.hasOwn(marks,key)&&(typeof id!=='number'||this.enabled(id)))tips.push({id,message,button});
  };
  if([1,4].includes(new Date(day+'T12:00Z').getUTCDay())&&!('ramadan' in marks))offer('fast','fast','Vandaag sunnah gevast? Registreer je vastendag voor 3 punten.','Naar vasten');
  if('read' in marks)offer('hifz',12,'Oefen ook met Hifz Academy en maak de Korancombinatie af voor 2 extra punten.');

  offer('read',29,'Markeer je gelezen verzen in Quran Journey. Haal het leesdoel van vandaag voor 2 extra punten.');
  offer('hadith',4,'Neem 20 seconden voor de hadith van vandaag. Houd de tekst in beeld voor 1 punt.','Lees de hadith');
  offer('dhikr_goal',7,'Bereik je persoonlijke dhikrdoel voor 2 bonuspunten.');
  offer('hifz_recall',12,'Herhaal een vers uit het hoofd en geef aan dat je het wist. Dat levert 2 bonuspunten op.');
  offer('listen',3,'Quran Studio · '+LISTENING_RULE);
  offer('read',19,'Neem 20 seconden voor het vers van vandaag. Houd de tekst in beeld voor 1 punt.','Lees het vers');
  offer('dua',9,'Leer een dua en markeer die als geleerd voor 1 punt.');
  offer('lesson',22,'Rond een les in Kennispaden af en markeer die als gelezen voor 1 punt.');
  if(this.data.wuduLessons?.general)offer('wudu_lesson','wudu','Rond de hele wudu-oefening af voor 1 punt.');
  if(this.data.salahLessons?.general)offer('salah_lesson','salah','Doorloop een gebedsles tot de laatste stap voor 1 punt.');
  if(this.data.adhkar_routes?.morning?.length)offer('adhkar_done',31,'Maak een adhkarsessie helemaal af voor 2 extra punten.');
  offer('radio',26,'Live Quran Radio · '+LISTENING_RULE);
  offer('live','live','NoorHub Live · '+LISTENING_RULE);
  if(this.data.sierah_lessons?.length)offer('sierah',32,'Lees een Sierah-les en markeer die als gelezen voor 1 punt.');
  if(this.enabled(30)&&(this.demo?window.noorhubFamilyQuiz?.length:this.data.has_family_quiz))offer('quiz',30,'Daag een gezinslid uit voor de quiz. Jullie behaalde punten tellen mee.','Naar de quiz');
  offer('sadaqah',23,'Heb je tijd, aandacht of geld gegeven? Registreer Sadaqah zelf voor 1 punt.','Bekijk Sadaqah');
  return tips;
 }
 scoreBubble(){
  const tips=this.scoreTips();
  if(!tips.length)return '<p>Alle tips van vandaag zijn voltooid.</p>';
  const owner=this.data.household.active;
  if(this.tipOwner!==owner){this.tipOwner=owner;this.tipIndex=0;this.tipHidden=false;}
  if(this.tipHidden)return this.button('Toon puntentip','tip_show','','small');
  const index=(this.tipIndex||0)%tips.length,tip=tips[index];
  return `<aside class="score-bubble"><button class="tip-close" data-action="tip_close" aria-label="Tip sluiten">×</button>
    <strong>✦ Puntentip · ${index+1} / ${tips.length}</strong><p aria-live="polite">${esc(tr(tip.message,this.locale))}</p>
    <div class="row">${this.button(tip.button,'tip_open',tip.id,'small')}${tips.length>1?this.button('Andere tip','tip_next','','small'):''}</div></aside>`;
 }
 openScoreTip(target){
  if(target==='fast'){
   if(this.shadowRoot.querySelector('#extra-scores')?.hidden)this.shadowRoot.querySelector('[data-action=more_scores]')?.click();
   this.shadowRoot.querySelector('.checks [data-value=fast]')?.focus();return;
  }
  const id=Number(target),group=this.module(id)?.[2];
  this.page=target==='live'?'quran':({'Gebed':'prayer','Koran':'quran','Huis & gezin':'family'}[group]||'knowledge');
  this.render();
  const selector=id?'[data-module="'+id+'"]':target==='live'?'.noorhub-live':'[data-'+target+']';
  const card=this.shadowRoot.querySelector(selector);
  if(!card)return;
  card.tabIndex=-1;card.focus({preventScroll:true});card.scrollIntoView({block:'center'});
  if(id===4||id===19)this.beginScoreReading(id);
 }
 beginScoreReading(id){
  const f=this.data?.household,day=this.localDay(this.now()),event=id===19||id===119?'read':'hadith';
  if(event==='read')this.profilesUI.verseOpened(id);
  if(!f?.competition||Object.hasOwn(f.today_scores?.[day]||{},event))return;
  this.scoreReading={id,event,owner:f.active,round:f.competition_round,day,seconds:0,stamp:performance.now()};
 }
 scoreReadingTick(){
  const r=this.scoreReading;if(!r)return;
  const f=this.data.household;
  if(!f?.competition||r.owner!==f.active||r.round!==f.competition_round||r.day!==this.localDay(this.now())||Object.hasOwn(f.today_scores?.[r.day]||{},r.event)){this.scoreReading=null;return;}
  const item=r.id===24?this.hadithLibrary:this.cards.get(r.id);
  const text=item?.shadowRoot?.querySelector('#text');
  const clock=performance.now(),delta=clock-r.stamp;r.stamp=clock;
  if(document.hidden||!document.hasFocus()||!text?.textContent?.trim()||!text.isConnected||delta>2000)return;
  const box=text.getBoundingClientRect();
  if(!box.height||!box.width||Math.min(innerHeight,box.bottom)-Math.max(0,box.top)<Math.min(60,box.height*.7))return;
  const x=box.left+box.width/2,y=(Math.max(0,box.top)+Math.min(innerHeight,box.bottom))/2;
  if(this.shadowRoot.elementFromPoint(x,y)!==item)return;
  if(r.text&&r.text!==text.textContent)r.seconds=0;
  r.text=text.textContent;r.seconds+=delta/1000;
  if(r.seconds>=20&&!this.busy&&!this.loading){
   this.scoreReading=null;
   this.change('family_score',{day:r.day,event:r.event,enabled:true,automatic:true},false).then(ok=>{if(ok)this.toast('Gezinscompetitie · +1 punt voor je leesmoment');});
  }
 }
 familyActivity(rows,{labels,earned,fmt,t}){
  const f=this.data.household;
  // A shortcut opens the relevant activity. Only the normal completion rules earn points.
  const quizAvailable=this.demo?window.noorhubFamilyQuiz?.length:this.data.has_family_quiz;
  const destinations={read:[29,19],hifz:[12],dhikr:[7],hadith:[4],dua:[9],lesson:[22],sierah:[32],
   quiz:quizAvailable?[30]:[],
   media_seconds:[3,26],listen:[3],radio:[26]};
  const entries=Object.entries(rows).filter(([id])=>Object.hasOwn(f.members,id));
  entries.sort(([a],[b])=>Number(a===f.active)-Number(b===f.active));
  return entries.map(([id,{points,activities}])=>{
   const name=esc(this.profilesUI.name(id));
   let invite='';
   if(id!==f.active){
    for(const key of activities){
     if(earned[key])continue;
     const target=destinations[key]?.find(n=>this.enabled(n));
     if(!target)continue;
     invite=`<button type="button" class="history-join" data-action="tip_open" data-value="${target}">
      ${t('Doe mee')} · ${t(this.module(target)[1])}</button>`;
     break;
    }
   }
   const category={prayer:'Gebed',fasting:'Vasten'};
   const examples=activities.map(key=>t(category[key]||labels[key]||'Andere activiteiten')).join(' · ');
   return `<div class="history-person" data-history-person="${attr(id)}">
    ${this.profilesUI.avatar(id)}<div><div class="history-name"><strong dir="auto">${name}</strong><b dir="ltr">+${fmt(points)}</b></div>
    <small>${examples||t('Andere activiteiten')}</small>${invite}</div>
   </div>`;
  }).join('');
 }
 scoreHistory({mine,day,period,periods,startKey,range,labels,bonuses,auto,shape,earned}){
  const f=this.data.household,fmt=n=>n.toLocaleString(this.locale)+' pt',t=key=>esc(tr(key,this.locale));
  const personal=this.historyOwner===f.active;
  const history=(personal?f.score_history:f.family_activity)||{};
  if(!personal)startKey=shift(day,-6);
  const dates=Object.keys(history).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>=startKey&&d<=day&&Object.keys(history[d]).length).sort().reverse();
  const scope=[f.active,day,personal?period:'family'].join('/');
  const previous=this.shadowRoot.querySelector('[data-history-scope]');
  const same=previous?.dataset.historyScope===scope;
  const limit=same?Number(previous.dataset.limit):7;
  const open=new Map(same?[...previous.querySelectorAll('[data-history-day]')].map(el=>[el.dataset.historyDay,el.open]):[]);
  const dateFormat=new Intl.DateTimeFormat(this.locale,{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const bonusKeys=new Set([...Object.keys(bonuses),'prayer_bonus','ramadan_bonus','fast_bonus','listen_focus','radio_focus','live_focus']);
  const undated=personal?(mine.parts.quiz||0)-dates.reduce((sum,d)=>sum+(history[d].quiz||0),0):0;
  const sumDay=parts=>Object.values(parts).reduce((sum,value)=>sum+(personal?value:value.points),0);
  const total=personal?mine.total:dates.reduce((sum,d)=>sum+sumDay(history[d]),0);
  let balance=total;
  const groups=dates.slice(0,limit).map((stamp,index)=>{
   const parts=history[stamp],raw=f.own_scores?.[stamp]||{};
   const points=sumDay(parts);
   const cumulative=balance;
   balance-=points;
   const title=stamp===day?t('Vandaag'):stamp===shift(day,-1)?t('Gisteren'):dateFormat.format(new Date(stamp+'T12:00Z'));
   const items=!personal?this.familyActivity(parts,{labels,earned,fmt,t}):Object.entries(parts).sort(([a],[b])=>Number(bonusKeys.has(a))-Number(bonusKeys.has(b))).map(([key,n])=>{
    const bonus=bonusKeys.has(key),automatic=key==='media_seconds'||key==='quiz'||(stamp===day&&auto.has(key));
    let detail=bonus?t('Bonus'):automatic?t('Automatisch meegeteld'):'';
    if(key==='fard'||key==='sunnah'){
     detail=PRAYERS.filter(name=>{
      const mark=raw[name];
      return typeof mark==='number'?key==='fard'||mark>0:mark?.[key];
     }).map(name=>t(LABEL[name])).join(' · ');
    }
    return `<li data-history-event="${attr(key)}" class="${bonus?'history-bonus':''}">
      ${shape(bonus?'star':automatic?'auto':'check')}
      <span>${t(labels[key]||'Andere aanbidding')}${detail?`<small>${detail}</small>`:''}</span>
      <b dir="ltr">+${fmt(n)}</b></li>`;
   }).join('');
   return `<details data-history-day="${stamp}" ${(open.get(stamp)??index===0)?'open':''}>
    <summary><time datetime="${stamp}">${title}</time><b dir="ltr">+${fmt(points)}</b>${shape('arrow')}</summary>
    ${personal?`<ul>${items}</ul>`:items}
    ${undated>0||dates.length<2?'':`<div class="history-balance"><span>${t('Stand na deze dag')}</span><b data-history-balance>${fmt(cumulative)}</b></div>`}
   </details>`;
  }).join('');
  return `<section class="card score-history" data-history-scope="${attr(scope)}" data-limit="${limit}" data-i18n-skip>
   <div class="score-head"><div><h3>${t('Activiteiten')}</h3>${personal?`<span dir="auto">${mine.name}</span>`:''}</div>
    ${personal?`<select data-history-period aria-label="${t('Periode')}">${Object.entries(periods).map(([k,label])=>`<option value="${k}" ${k===period?'selected':''}>${t(label)}</option>`).join('')}</select>`:''}
   </div>
   <div class="history-tabs" role="group" aria-label="${t('Activiteiten')}">
    <button type="button" data-action="history_view" data-value="family" aria-pressed="${!personal}">${t('Samen actief')}</button>
    <button type="button" data-action="history_view" data-value="personal" aria-pressed="${personal}">${t('Mijn punten')}</button>
   </div>
   <div class="history-total">${shape('star')}<strong data-history-total>${fmt(total)}</strong><small>${personal?t(range):t('Gezinstotaal')+' · '+t('Afgelopen zeven dagen')}</small></div>
   ${undated>0?`<div class="history-legacy"><span>${t('Gezinsquiz')}<small>${t('Datum onbekend')}</small></span><b dir="ltr">+${fmt(undated)}</b></div>`:''}
   ${groups||(!total?`<p class="muted">${t('Nog geen punten in deze periode.')}</p>`:'')}
   ${dates.length>limit?`<button type="button" class="btn" data-action="history_more">${t('Meer dagen tonen')}</button>`:''}
  </section>`;
 }
 familyGoal(f){
  if(!f?.competition||!f.week_goal||this.data.license?.plan!=='family')return '';
  const total=Object.values(f.standings||{}).reduce((sum,periods)=>sum+Object.values(periods.week||{}).reduce((a,b)=>a+b,0),0);
  const title=esc(tr('Weekdoel voor het gezin',this.locale));
  return `<section class="note"><strong>${title}</strong> · <bdi>${total} / ${Number(f.week_goal)} pt</bdi> ${total>=f.week_goal?'✓':''}<progress style="width:100%" value="${total}" max="${Number(f.week_goal)}" aria-label="${title}"></progress></section>`;
 }
 competitionPage(){
  const f=this.data.household;
  if(!this.enabled(25)||!f?.competition)return '<section class="card"><h3>Gezinscompetitie</h3><p>Voeg minstens twee profielen toe en laat de beheerder registratie inschakelen.</p>'+this.button('Gezinsprofielen','family_settings')+'</section>';
  const periods={day:'Dag',week:'Week',month:'Maand',all:'Totaal'},period=this.scorePeriod||'week';
  const day=this.localDay(this.now()),date=new Date(day+'T12:00Z'),weekday=date.getUTCDay();
  if(period==='week')date.setUTCDate(date.getUTCDate()-(weekday+6)%7);
  if(period==='month')date.setUTCDate(1);
  const formatted=d=>d.toLocaleDateString(this.locale,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const start=formatted(date),startKey=period==='all'?'':date.toISOString().slice(0,10);
  if(period==='week')date.setUTCDate(date.getUTCDate()+6);
  if(period==='month')date.setUTCMonth(date.getUTCMonth()+1,0);
  const range=period==='all'?'Alle registraties':period==='day'?start:start+' – '+formatted(date);
  const activities={fast:'Sunnah gevast',ramadan:'Ramadan gevast',tahajjud:'Tahajjud gebeden',read:'Koran gelezen',listen:'Koran beluisterd',hifz:'Hifz Academy',live:'NoorHub Live bekeken',radio:'Live Quran Radio',hadith:'Hadith gelezen',dhikr:'Dhikr',dua:'Dua',sierah:'Sierah',lesson:'Kennisles',sadaqah:'Sadaqah',kahf:'Al-Kahf beluisterd',khutbah:'Khutbah bijgewoond',other:'Andere aanbidding'};
  const bonuses={family_read:'Samen Koran lezen',reading_goal:'Leesdoel van vandaag',hifz_recall:'Hifz uit het hoofd',dhikr_goal:'Dhikrdoel bereikt',adhkar_done:'Adhkarsessie afgerond',quran_mix:'Koran gelezen en geoefend met Hifz',study_mix:'Hadith, Sierah en kennisles',reading_streak:'Leesreeks'};
  const labels={day_points:'Dagpunten',daily_credit:'Dagpunten',fard:'Fard',sunnah:'Sunnah',...activities,...bonuses,media_seconds:'Koran, radio & Live',listen_focus:'Eerdere luisterbonus',radio_focus:'Eerdere radiobonus',live_focus:'Eerdere Live-bonus',wudu_lesson:'Wudu-oefening',salah_lesson:'Gebedsoefening',quiz:'Gezinsquiz',prayer_bonus:'Gebedsbonus',fast_bonus:'Maandag / donderdag',ramadan_bonus:'Ramadanreeks'};
  const rows=Object.keys(f.members).map(id=>{
   const parts=f.standings?.[id]?.[period]||{};
   return {id,name:esc(this.profilesUI.name(id)),parts,total:Object.values(parts).reduce((a,b)=>a+b,0)};
  }).sort((a,b)=>b.total-a.total);
  rows.forEach((r,i)=>r.rank=r.total?rows.findIndex(x=>x.total===r.total)+1:0);
  const mine=rows.find(r=>r.id===f.active),ahead=rows.filter(r=>r.total>mine.total).pop();
  const cup=`<svg class="nh-cup" viewBox="0 0 36 36" aria-hidden="true">
    <path d="M9 8H3Q3 18 13 18M26 8H32Q32 17 22 18" fill="none" stroke="currentColor" stroke-width="2.4"/>
    <path d="M8 5H27Q27 20 19 22V27L25 29V31H10V29L16 27V22Q8 20 8 5" fill="currentColor"/>
    <path d="M12 8Q12 15 16 17" stroke="var(--nh-side-text)" stroke-width="1.6" stroke-linecap="round" fill="none"/>
    <path class="nh-spark" d="M27 0L28.6 5.4 34 7 28.6 8.6 27 14 25.4 8.6 20 7 25.4 5.4Z"/>
   </svg>`;
  const podium=[2,1,3].map(rank=>{
   const winners=rows.filter(r=>r.rank===rank);
   return `<div class="place p${rank}"><strong>${rank===1&&winners.length?cup:''}${rank}</strong>${winners.map(r=>'<div>'+this.profilesUI.avatar(r.id)+'<b dir="auto" data-i18n-skip>'+r.name+'</b></div>').join('')||'—'}<small>${winners.length?winners[0].total.toLocaleString(this.locale)+' pt':''}</small></div>`;
  }).join('');
  const table=rows.map(r=>`<details data-editor="rank-${attr(r.id)}" class="rank${r===mine?' me':''}"><summary data-status-rank="${attr(r.id)}"><b>${r.rank||'–'}</b><span dir="auto" data-i18n-skip>${r.name}</span>${this.profilesUI.statusButton(r.id)}<b>${r.total.toLocaleString(this.locale)} pt</b></summary>
   ${Object.entries(labels).filter(([key])=>r.parts[key]).map(([key,label])=>'<div><span>'+esc(tr(label,this.locale))+'</span><b>+'+r.parts[key].toLocaleString(this.locale)+'</b></div>').join('')||'<small>Nog geen punten</small>'}</details>`).join('');
  const today=f.today_scores?.[day]||{},earned=f.standings?.[f.active]?.day||{};
  const listened=Math.floor((today.media_seconds||0)/60),towardNext=listened%15;
  const readers=rows.filter(r=>f.standings?.[r.id]?.day?.read).length;
  const bonusRows=Object.entries(bonuses).map(([key,title])=>{
   const points=earned[key]||0;
   return `<li class="bonus-row" data-bonus="${key}"><span>${points?'✓ ':''}${esc(tr(title,this.locale))}</span><b>${points?'+'+points:key==='reading_streak'?'1–3':'2'} pt</b></li>`;
  }).join('');
  const bonusTotal=Object.keys(bonuses).reduce((sum,k)=>sum+(earned[k]||0),0);
  const paths={check:'M5 12l5 5L20 6',plus:'M5 12h14M12 5v14',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',rise:'M2 17h20M6 17a6 6 0 0 1 12 0M12 2v6m-3-3 3-3 3 3M5 10 3 8m16 2 2-2M5 21h14',set:'M2 17h20M6 17a6 6 0 0 1 12 0M12 2v6m-3-3 3 3 3-3M5 10 3 8m16 2 2-2M5 21h14',asr:'M3 19h18M5 15a7 7 0 0 1 14 0M12 2v2M5 7 3 5m16 2 2-2',moon:'M20 15a9 9 0 0 1-11-12 9 9 0 1 0 11 12z',auto:'m12 2-9 12h7l-1 8 11-13h-8z',arrow:'m9 6 6 6-6 6'};
  const shape=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
  const marks=PRAYERS.map(key=>{
   const value=today[key];
   return typeof value==='number'?{fard:true,sunnah:value>0}:value||{};
  });
  const selected=this.dayPrayer,chosen=selected?.day===day&&selected.owner===f.active?selected.key:
   PRAYERS.find((key,i)=>!marks[i].fard)||PRAYERS[4];
  const prayers=PRAYERS.map((key,i)=>{
   const count=Number(!!marks[i].fard)+Number(!!marks[i].sunnah);
   return `<button type="button" data-action="pick_prayer" data-value="${key}" aria-pressed="${key===chosen}" aria-label="${attr(tr(LABEL[key],this.locale))} · ${count}/2">
    <span class="score-disc" style="--filled:${50*count}%">${shape(['rise','sun','asr','set','moon'][i])}</span>${esc(LABEL[key])}</button>`;
  }).join('');
  const marksForPrayer=marks[PRAYERS.indexOf(chosen)];
  const choices=['fard','sunnah'].map(kind=>{
   const on=!!marksForPrayer[kind];
   return `<label class="score-choice${on?' marked':kind==='fard'?' primary':''}">
    <input type="checkbox" data-prayer-mark="${kind}" data-prayer="${chosen}" data-score-day="${day}" ${on?'checked':''}>
    ${shape(on?'check':'plus')}${kind==='fard'?'Fard':'Sunnah'}</label>`;
  }).join('');
  const auto=new Set(f.automatic_scores?.day===day?f.automatic_scores.events:[]);
  const automatic=Object.entries(earned).filter(([key,points])=>points&&labels[key]&&(
   auto.has(key)||Object.hasOwn(bonuses,key)||['quiz','media_seconds','daily_credit','prayer_bonus','ramadan_bonus','fast_bonus','wudu_lesson','salah_lesson'].includes(key)
  )).map(([key,points])=>`<div class="score-auto" data-score-auto="${key}">${shape('auto')}<span>${esc(tr(labels[key],this.locale))}</span><b>+${points.toLocaleString(this.locale)} pt</b></div>`).join('');
  const buttons=keys=>keys.map(key=>{
   const on=Object.hasOwn(today,key),bonus=key==='fast'&&[1,4].includes(weekday);
   return `<button class="btn" aria-pressed="${on}" data-action="family_score" data-value="${key}" data-day="${day}">${shape(on?'check':'plus')}<span>${esc(tr(activities[key],this.locale))}</span>${bonus?'<b>+3</b>':''}</button>`;
  }).join('');
  const shortcuts=['tahajjud','sadaqah'];
  const rest=Object.keys(activities).filter(key=>![...shortcuts,'listen','live','radio'].includes(key)&&(weekday===5||!['kahf','khutbah'].includes(key)));
  const total=Object.values(earned).reduce((a,b)=>a+b,0).toLocaleString(this.locale);
  const expanded=this.moreScores===f.active;
  const decorated=this.visual('module_banner')!=='classic';
  return this.goals.section("shared")+`<div class="competition"><section class="card${decorated?' module-card':''}">${decorated?this.moduleHeader(25):''}<div class="periods">${Object.entries(periods).map(([k,label])=>'<button class="btn" data-action="score_period" data-value="'+k+'" aria-pressed="'+(period===k)+'">'+esc(tr(label,this.locale))+'</button>').join('')}</div>
  ${this.goals.shared?.enabled?'':this.familyGoal(f)}
  <p class="muted">${range}</p><div class="podium">${podium}</div>
  <p aria-live="polite"><b data-i18n-skip>${mine.name}</b> · ${ahead?(ahead.total-mine.total).toLocaleString(this.locale)+' pt tot de volgende plek':mine.total?'Op de eerste plaats!':'Pak het eerste punt!'}</p>
  <div data-score-tip>${this.scoreBubble()}</div>
  ${table}<p class="muted">Tik op een naam voor de punten per activiteit.</p>
  ${this.profilesUI.competitionResetButton()}
  <h3>Samen Koran lezen · ${readers} van ${rows.length} lezers</h3>
  <div class="progress"><span style="width:${100*readers/rows.length}%"></span></div>
  <p>${readers>=2?'Doel gehaald! Elke lezer krijgt vandaag 2 extra punten.':readers?'Nog één lezer nodig. Dan krijgt elke lezer 2 extra punten.':'Lees vandaag met minstens twee gezinsleden. Elke lezer krijgt 2 extra punten.'}</p>
  ${!earned.read&&this.enabled(29)?this.button('Open Quran Journey','tip_open',29,'small'):''}
  <h3>Dagbonussen · +${bonusTotal} pt</h3>
  <ul class="bonus-list">${bonusRows}</ul>
  <p class="muted">Lees drie dagen achter elkaar voor 1 extra punt per dag. Vanaf de zevende dag krijg je 3 extra punten per leesdag. Elke bonus telt maximaal één keer per dag.</p>
  <details data-editor="rules"><summary>Hoe verdien je punten?</summary><p>Elk vinkje telt één keer per dag. Vijf gebeden met een vinkje geven 2 extra punten. Vijf keer Fard geeft nog eens 3 punten. Sunnah-vasten op maandag en donderdag geeft 2 extra punten. Elke aansluitende Ramadandag geeft 1 extra punt. Je quizscore telt rechtstreeks mee. Tik op de tekst van een hadith of dagvers en houd die 20 seconden in beeld voor een leespunt. Een afgeronde wudu- of gebedsles telt als oefening, los van het gebed zelf. <span>${esc(tr("Koran, radio & Live",this.locale))} · ${esc(tr(LISTENING_RULE,this.locale))}.</span> Een gelezen deel in Quran Journey of een Hifz-herhaling telt ook automatisch. Je kunt deze registraties hier corrigeren.</p><p>De week begint op maandag. Bij een gelijke score deel je de plaats. Dit zijn spelpunten voor jullie gezin.</p></details></section>
  <section class="card day-register">
  <div class="score-head">${this.profilesUI.avatar(f.active)}<div><h3>Vandaag registreren</h3><span data-i18n-skip dir="auto">${mine.name}</span></div><b class="score-total" aria-live="polite">${shape('star')}${total} pt</b></div>
  ${this.profilesUI.statusControl()}
  ${f.relief_day?`<div class="status-private"><strong>Voor jou</strong><div class="row">${[7,9,31,22].filter(id=>this.enabled(id)).map(id=>this.button(this.module(id)[1],'tip_open',id,'small')).join('')}</div></div>`:`
  <div class="row split"><strong>Mijn gebeden</strong><small>${marks.filter(x=>x.fard).length} / 5 Fard</small></div>
  <div class="score-day">${prayers}</div>
  <div class="score-focus"><div class="row split"><strong>${esc(LABEL[chosen])}</strong><small>+1 pt</small></div><div class="prayer-score">${choices}</div></div>`}
  <div class="row split"><strong>Ook gedaan</strong><button class="more-scores" data-action="more_scores" aria-expanded="${expanded}" aria-controls="extra-scores">${expanded?'Sluiten':'Meer activiteiten'} ${shape('arrow')}</button></div>
  <div class="checks">${buttons(shortcuts)}</div>
  <div id="extra-scores" ${expanded?'':'hidden'}><div class="checks">${buttons(rest)}</div></div>
  ${automatic?'<div class="auto-list"><strong>Automatisch meegeteld</strong>'+automatic+'</div>':''}
  <div class="listening-points" data-i18n-skip>
   <div class="row split"><strong>${esc(tr('Koran, radio & Live',this.locale))}</strong><span>${listened.toLocaleString(this.locale)} ${esc(tr('min',this.locale))} · ${(earned.media_seconds||0).toLocaleString(this.locale)} pt</span></div>
   <div class="progress" aria-hidden="true"><span style="width:${100*towardNext/15}%"></span></div>
   <small>${esc(tr('Nog '+(15-towardNext)+' min tot +¼ punt',this.locale))}</small>
   <p class="muted">${esc(tr(LISTENING_RULE,this.locale))}</p>
  </div>
  ${this.enabled(12)?`<details data-editor="score-hifz"><summary>Hifz · oefensessies (${this.data.personal.hifz_done})</summary>${this.hifzControls()}</details>`:''}
  ${this.enabled(2)?this.ramadanProgress():''}
  ${this.enabled(30)&& (this.demo?window.noorhubFamilyQuiz?.length:this.data.has_family_quiz)?this.button('Speel de gezinsquiz','family_quiz','','primary'):''}</section>
  ${this.scoreHistory({mine,day,period,periods,startKey,range,labels,bonuses,auto,shape,earned})}</div>`;
 }
 hifzControls(){return `<div class="row">${this.button('− sessie','personal:hifz_done',-1)}${this.button('+ sessie','personal:hifz_done',1)}${this.button('Reset','personal:hifz_done',0)}</div>`;}
 dhikrDial(){
  const p=this.data.personal,goal=p.dhikr_goal,count=p.dhikr,segments=Math.min(66,goal),lit=Math.floor(count*segments/goal);
  const id=this.data.household?.preferences?.dhikr||'tasbih',phrase=DHIKR[id]||DHIKR.tasbih;
  const beads=Array.from({length:segments},(_,i)=>`<i class="${i<lit?'lit':''}" style="--angle:${360*i/segments}deg"></i>`).join('');
  return `<section class="dhikr-dial">
   <div class="dhikr-phrase" lang="ar" dir="rtl">${esc(phrase[0])}</div>
   ${window.NoorHubReading.html(p.phonetic,phrase[0],phrase[1])}
   <label class="dhikr-select"><span class="visually-hidden">Dhikr kiezen</span><select data-dhikr-choice>${Object.entries(DHIKR).map(([k,r])=>'<option value="'+k+'" '+(k===id?'selected':'')+'>'+esc(r[1])+'</option>').join('')}</select></label>
   <button type="button" class="dhikr-ring" data-action="personal:dhikr" data-value="1" style="--level:${Math.min(1,count/goal)};--bead-size:${Math.min(5.8,218/segments)}%;--radius:-${4170/Math.min(5.8,218/segments)}%">
    <span aria-hidden="true" class="dhikr-beads">${beads}</span>
    <span class="dhikr-number" aria-live="polite">${count}</span>
    <span class="dhikr-target">/ ${goal}</span><span class="dhikr-tap">+ 1</span>
   </button>
   ${this.field('dhikr_goal','Persoonlijk doel',goal,{type:'number',min:1,max:1000})}
  </section>`;
 }
 async countDhikr(el){
  const step=Number(el.dataset.value),before=this.data.personal.dhikr,goal=this.data.personal.dhikr_goal;
  if(!await this.change('dhikr',step,false)||!el.isConnected)return;
  if(step===1&&before+1>=goal||this.data.personal.dhikr_history_enabled){
   const focused=this.shadowRoot.activeElement===el;
   this.render();
   if(focused)this.shadowRoot.querySelector('.dhikr-dial [data-value="'+step+'"]')?.focus({preventScroll:true});
   return;
  }
  const dial=el.closest('.dhikr-dial'),count=this.data.personal.dhikr,beads=dial.querySelectorAll('.dhikr-beads i');
  dial.querySelector('.dhikr-number').textContent=count;
  dial.querySelector('.dhikr-ring').style.setProperty('--level',Math.min(1,count/goal));
  beads.forEach((b,i)=>b.classList.toggle('lit',i<Math.floor(count*beads.length/goal)));
 }
 dhikrPractice(){
  const id=this.data.household?.preferences?.dhikr||'tasbih';
  const phrase=DHIKR[id];
  return '<div class="quote"><strong lang="ar" dir="rtl">'+phrase[0]+'</strong>'+window.NoorHubReading.html(this.data.personal.phonetic,phrase[0],phrase[1])+'<label>Dhikr kiezen<select data-dhikr-choice>'+Object.entries(DHIKR).map(([k,r])=>'<option value="'+k+'" '+(k===id?'selected':'')+'>'+r[1]+'</option>').join('')+'</select></label></div>';
 }
 stopDemoAlarm(){
  const player=this.demoAlarmPlayer;
  if(!player)return;
  this.demoAlarmPlayer=null;
  player.onended=player.onerror=null;
  player.pause();
  player.removeAttribute('src');
  player.load();
  const status=this.shadowRoot.querySelector('[data-demo-alarm-status]');
  if(status)status.textContent='';
 }
 async previewDemoAlarm(kind,entity,route,liveVolume){
  if(!this.demo||!['suhoor','tahajjud','fast_alarm','speaker_test'].includes(kind))return;
  this.stopDemoAlarm();
  const config=kind==='fast_alarm'?{fast_alarm_url:'alarm:03',fast_alarm_volume:25,...this.data.household?.preferences?.alarm}:this.data.settings;
  const speaker=kind==='speaker_test'?this.data.catalog.speakers.find(row=>row.id===entity):null;
  const url=speaker?'test':config[kind+'_url']||'alarm:01', player=new Audio();
  const status=this.shadowRoot.querySelector('[data-demo-alarm-status]');
  const announce=key=>{if(status)status.textContent=tr(key,this.locale);};
  this.demoAlarmPlayer=player;
  const failed=()=>{
   if(this.demoAlarmPlayer!==player)return;
   this.stopDemoAlarm();announce('Dit wekgeluid kan niet worden afgespeeld.');
  };
  try{
   let src=window.NOORHUB_DEMO_ALARMS?.[url];
   if(!src&&url.startsWith('media-source://media_source/local/noorhub-voice/')){
    const response=kind==='suhoor'?await this.request('suhoor_voice_read'):await this.request('alarm_voice',{kind,op:'read'});
    if(this.demoAlarmPlayer!==player)return;
    if(response.audio)src='data:audio/wav;base64,'+response.audio;
   }else if(!src&&/^https:\/\//i.test(url)){src=url;}
   if(!src){failed();return;}
   const row=speaker||this.data.catalog.speakers.find(r=>this.speakerIds(kind).includes(r.id));
   const level=row&&liveVolume==null?this.speakerLevel(route||kind,row):null;
   player.volume=Math.max(0,Math.min(1,liveVolume??(level?.value??level?.fallback??config[kind+'_volume']??25)/100));
   player.onended=()=>{if(this.demoAlarmPlayer===player)this.stopDemoAlarm();};
   player.onerror=failed;
   player.src=src;await player.play();
   if(this.demoAlarmPlayer===player)announce(speaker?'Testgeluid afspelen':'Wekgeluid wordt afgespeeld');
  }catch{failed();}
 }
 alarmForm(kind){
  const personal=kind==='fast_alarm',config=this.data.household?.preferences?.alarm||{};
  const paused=personal?(this.data.household?.preferences?.paused_alarm_dates||[]).filter(day=>day>=this.localDay(this.now())):[];
  const pausedHint=paused.length?`<p class="note">${esc(tr('Uit',this.locale))} · ${paused.map(esc).join(', ')}</p>`:'';
  const dates=personal?pausedHint+('<label>Wekdatum<input type="date" data-personal-date min="'+this.localDay(this.now())+'"></label><div data-alarm-date-action></div>'+(config.fast_alarm_dates||[]).map(d=>'<p>'+esc(d)+' '+this.button('Wekdatum verwijderen','profile_date',d)+'</p>').join('')):'';
  const speakers=kind==='tahajjud'||this.profilesUI.limited?'':this.speakerRows(kind);
  return `<div data-alarm-form="${kind}" class="alarm-layout">${speakers}${dates}${this.profilesUI.verseCard(true,VERSE_CHAPTERS,alarmSounds,kind)}</div>`;
 }
 alarmChange(kind,patch){return kind==='fast_alarm'?this.change('family_alarm',patch):this.change('configure',patch);}
 moduleOptions(id){
  const d=this.data,s=d.settings,p=d.personal;
  // The Friday card layout is personal. Its audio and time settings are shared.
  if(!this.profilesUI.canEdit(id)||(id===14&&!this.profilesUI.admin))return '';
  if(id===1&&!this.profilesUI.admin)return (this.demo||d.household?.linked?'':this.button('Stop speakers','run','adhan_stop','small'))
    +(!s.calendar?.startsWith('ipt:')?this.toggle('Iqama tonen','','iqama_visible',s.iqama_visible):'')
    +(d.household?.linked?'':this.button('Vernieuwen','run','refresh','small'));
  switch(id){
   case 29:return this.journey.card(true);
   case 28:return screenCard(this,true,esc,key=>esc(tr(key,this.locale)));
  case 27:return this.profilesUI.verseCard(true,VERSE_CHAPTERS,alarmSounds);
   case 1:return this.toggle('Automatische adhan','Alleen gebruiken op één Home Assistant-installatie','adhan_enabled',s.adhan_enabled)
    +(!s.calendar?.startsWith('ipt:')?this.toggle('Iqama tonen','','iqama_visible',s.iqama_visible):'')+this.speakerRows('adhan')
    +this.button('Adhan testen','run','adhan','small')+this.button('Fajr-adhan testen','run','fajr','small')
    +'<h4>Adhan-afspeellijsten samenstellen</h4><p>Beluister een opname en voeg haar toe aan Fajr of aan de overige gebeden. Bij elk gebed kiest NoorHub één opname uit de bijbehorende lijst. Je kunt opnamen onderaan verwijderen.</p>'+this.adhanCatalog()+this.adhanFavorites('fajr')+this.adhanFavorites('adhan');
   case 2:return this.alarmForm('suhoor')+(this.demo?'':this.button('Wekker testen','run','suhoor')+this.button('Stop','run','suhoor_stop'))
    +(d.household?.competition?'':this.ramadanProgress())+this.journey.mini();
   case 3:return this.versePlanner();
   case 5:return this.focusRelease()+this.tvChoices()+this.toggle('TV blokkeren','Statusgestuurd','tv_manual',s.tv_manual)+this.toggle('TV blokkeren rond gebed','Adhan tot iqama plus ingestelde tijd','tv_prayer',s.tv_prayer)+this.field('prayer_minutes','Minuten extra gebedsrust',s.prayer_minutes,{type:'number',min:0,max:30});
   case 26:return '';
   case 6:return this.profilesUI.admin?this.calendarSettings(false)+'<div data-cal-root data-settings-only></div>':'';
   case 7:return this.dhikrPractice()+`<div class="row"><strong class="dhikr-current">${p.dhikr} / ${p.dhikr_goal}</strong>${this.button('− 1','personal:dhikr',-1)}${this.button('Reset','personal:dhikr',0)}</div>`+this.field('dhikr_goal','Persoonlijk doel',p.dhikr_goal,{type:'number',min:1,max:1000})+'<details><summary>Lokale geschiedenis</summary>'+this.dhikrHistory()+'</details>';
   case 9:return this.button(p.dua_daily_unlearned?'Dagselectie: nog te leren':'Dagselectie: alle dua’s','dua_daily_mode',String(!p.dua_daily_unlearned));
   case 10:return this.nightPreview(true)+this.alarmForm('tahajjud')+(this.demo||!this.speakerIds('tahajjud').length?'':this.button('Wekker testen','run','tahajjud')+this.button('Stop','run','tahajjud_stop'));
   case 11:return this.sceneChoices()+this.scenePolicy()+this.toggle('Scène automatisch activeren','Optionele actie','scene_enabled',s.scene_enabled);
   case 14:return this.field('jumua_time','Eigen Jumu’ah-tijd (leeg voor MAWAQIT)',s.jumua_time,{type:'time'})+this.fridayCard(true);
   case 15:return this.alarmForm('fast_alarm')+(d.fast_playing?this.button('Stop','run','fast_wake_stop'):'')+(this.profilesUI.admin&&!this.profilesUI.limited&&s.fast_alarm_dates?.some(day=>day>=this.localDay(this.now()))?this.fastAlarm():'');
   case 16:return this.select('currency','Valuta',CURRENCIES.map(id=>({id,name:id})),s.currency,null)+this.zakatReminder(true);
   case 17:return '<p class="muted">'+(this.locale==='nl'?'Deze indeling is voor het hele gezin. Wijzigingen verschijnen ook op de wandtablet.':'This layout is shared with the family and appears on the wall tablet.')+'</p><noorhub-wall-board data-edit-layout></noorhub-wall-board>'+(this.profilesUI.admin&&!this.demo&&this._hass?.user?.is_owner?' <a class="btn" href="#tablet">'+(this.locale==='nl'?'Wandtablet koppelen':'Pair wall tablet')+'</a>':'');
   case 19:return this.select('ayah_reciter','Reciteur',Object.entries(d.verse_reciters).map(([id,name])=>({id,name})),p.ayah_reciter||'Alafasy_128kbps',null)
     +this.select('tafsir_source','Tafsirbron',tafsirOptions(this.locale,tr('Automatisch op basis van taal',this.locale)),p.tafsir_source||'auto',null)
     +'<p class="muted">De uitleg wordt pas opgehaald als je Tafsir uitvouwt. De gekozen bron ontvangt dan het soera- en versnummer.</p>'
     +(this.visual('ayah_layout')==='manuscript'?'<p class="muted">Als je Woord voor woord opent, ontvangt Quran.com het soera- en versnummer en de taal van de woorduitleg.</p>':'');
   case 20:return `<p>Versie ${esc(d.version)} · ${esc(d.timezone)}</p><p>Kalender: ${d.fresh?'beschikbaar':esc(d.error)}</p><p>Laatst gelezen: ${d.updated?this.time(d.updated):'—'}</p><p>Audio: <span data-output-count>${this.availableSpeakers().length}</span> gekozen</p>${this.button('Installatiewizard','wizard','','small')}${this.button('Vernieuwen','run','refresh','small')}<h4>Laatste acties</h4><div class="log">${d.log.map(x=>`<p>${this.time(x.at)} · ${esc(x.text)}</p>`).join('')||'<p>Geen acties geregistreerd.</p>'}</div>`;
   case 23:return '<fieldset><legend>'+esc(tr('Zichtbare IHHNL-projecten',this.locale))+'</legend>'+GIVING_PROJECTS.map(p=>'<label class="row"><input type="checkbox" data-giving-project="'+p.id+'" '+(this.givingProjects().includes(p)?'checked':'')+'> '+esc(tr(p.name,this.locale))+'</label>').join('')+'</fieldset>';
   default:return '';
  }
 }
 moduleVisit=event=>{
  if(this.demo||!event.isTrusted||document.hidden||!this.isConnected||!this.data?.usage_enabled||
     !this.data.usage_modules||!this.data.usage_owner||!this._hass?.user?.is_owner||!this.profilesUI.admin)return;
  // A deliberate module control, not a render, automated action or passive view.
  const path=event.composedPath();
  const control=path.find(el=>el.matches?.('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),summary,[role="button"],[role="switch"]'));
  if(!control||control.dataset?.action==='module_settings')return;
  const page=control.dataset?.action==='page'?control.dataset.value:'';
  const id=page==='wall'?17:page==='settings'?20:Number(path.find(el=>el.matches?.('article.module-card[data-module]'))?.dataset.module);
  if(!Number.isInteger(id)||!this.enabled(id))return;
  // Suppress repeated UI calls. The installation enforces one count across devices.
  const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Amsterdam'}).format(Date.now());
  if(this.moduleVisitDay!==day){this.moduleVisitDay=day;this.moduleVisits=new Set();}
  const seen=this.moduleVisits;
  if(seen.has(id))return;
  seen.add(id);
  this._hass.callWS({type:'noorhub/usage',hit:id}).then(r=>{if(!r.modules)seen.delete(id)}).catch(()=>seen.delete(id));
 };
 usageVisit=()=>{
  if(this.demo||this.data?.household?.linked||this.busy||!this.isConnected||document.hidden||!(this.data?.usage_enabled||this.data?.usage_pending))return;
  if(Date.now()<(this.nextUsageCheck||0))return;
  this.nextUsageCheck=Date.now()+900000;
  this._hass.callWS({type:'noorhub/usage'}).catch(()=>{});
 };
 canChooseUsage(){
  return this.demo||this._hass?.user?.is_owner===true&&this.data?.usage_owner!==false;
 }
 usageChoice(wizard=false){
  if(!this.canChooseUsage())return '';
  const description='Vrijwillig. NoorHub meldt met een willekeurige installatiecode dagelijks gebruik en verwijdering, ook als die binnen 24 uur plaatsvindt. Geen account- of gebedsgegevens. Uitschakelen wist de meting.';
  const enabled=!!this.data.usage_enabled;
  const moduleTitle="Modulegebruik delen";
  const moduleNote="Bij deelname staat dit aan. Je kunt het uitzetten. Na afloop van de dag delen we welke modules bij de eigenaar aanstonden en welke die heeft gebruikt. Geen inhoud, account of tijdstippen. Eerdere totalen blijven bestaan.";
  const modules=this.moduleDraft??(!enabled||this.data.usage_modules!==false);
  if(!wizard)return this.toggle('Gebruiksstatistieken delen',description,'usage_enabled',enabled)+
    (enabled&&!this.demo?this.toggle(moduleTitle,moduleNote,'usage_modules',modules):'');
  const choice=this.usageDraft??(this.data.usage_chosen||this.data.usage_pending?enabled:true);
  return `<div class="usage-setup">
   <p>Met deze cijfers zien we of mensen NoorHub na de installatie blijven gebruiken.</p>
   <fieldset aria-describedby="usage-description">
    <legend>Gebruiksstatistieken delen</legend>
    <p id="usage-description">${description}</p>
    <div class="usage-options">
     <label><input type="radio" name="usage" value="yes" autocomplete="off" ${choice?'checked':''}><span>Ja, delen</span></label>
     <label><input type="radio" name="usage" value="no" autocomplete="off" ${choice?'':'checked'}><span>Niet delen</span></label>
    </div>
   </fieldset>
   ${this.demo?'':`<div data-share-modules ${choice?'':'hidden'}><label><input type="checkbox" name="module_share" ${modules?'checked':''}> ${esc(moduleTitle)}</label><p class="usage-help">${esc(moduleNote)}</p></div>`}
   ${!this.data.usage_chosen?'<p class="usage-help">Delen staat bij de eerste installatie aangevinkt. Kies ‘Niet delen’ om dit uit te zetten.</p>':''}
   <p class="usage-help">Je kunt je keuze altijd wijzigen via Instellingen → Algemeen.</p>
  </div>`;
 }
 async saveUsage(enabled,modules=enabled?this.data.usage_enabled?this.data.usage_modules!==false:true:false){
  if(!this.canChooseUsage()||this.busy)return false;
  if(this.data.usage_chosen&&enabled===!!this.data.usage_enabled&&(!enabled||modules===this.data.usage_modules))return true;
  this.busy=true;
  try{
   if(this.demo){
    this.data=await this.mock('usage',enabled);
    this.toast('Offline demonstratie.');
   }else{
    const result=await this._hass.callWS({type:'noorhub/usage',enabled,modules:enabled&&modules});
    this.data.usage_modules=result.modules===true;
    this.moduleDraft=undefined;this.moduleVisits?.clear();
    this.data.usage_enabled=result.enabled;
    this.data.usage_chosen=true;
    this.data.usage_pending=!result.enabled&&!result.sent;
    if(!result.sent)this.toast('Verbinding mislukt. NoorHub probeert het later opnieuw.',true);
   }
   return !!this.data.usage_enabled===enabled;
  }catch{
   this.toast('Controle mislukt',true);
   return false;
  }finally{this.busy=false;}
 }
 installedNews(){
  const news=this.data?.installed_news;
  return news?.version===this.data?.version?news:null;
 }
 async checkInstalledNews(){
  const news=this.installedNews();
  if(!news?.unread||this.demo||this.claimingNews||document.hidden||!this.isConnected||
     this.data.household?.house_active===false||['wizard','wall'].includes(this.page)||
     this.shadowRoot.querySelector('noorhub-feedback,dialog[open]'))return;
  const member=this.data.household?.active;
  const key=member+'/'+news.version;
  if(this.lastNewsCheck===key)return;
  this.claimingNews=true;
  this.lastNewsCheck=key;
  try{
   const first=await this.request('claim_news',news.version);
   if(first===true&&this.isConnected&&this.data.household?.active===member&&this.installedNews()?.version===news.version){
    this.showInstalledNews();
   }
  }catch{ /* Keep the list available in Settings even if acknowledgement fails. */ }
  finally{this.claimingNews=false;}
 }
 showInstalledNews(opener){
  const news=this.installedNews()||(opener&&this.data.version?{version:this.data.version,notes:{}}:null);
  if(!news||this.shadowRoot.querySelector('noorhub-feedback[data-installed]'))return;
  const dialog=document.createElement('noorhub-feedback');
  dialog.dataset.installed='true';
  this.shadowRoot.append(dialog);
  dialog.openInstalled({opener,history:!!opener,version:news.version,locale:this.locale,translateLabel:key=>tr(key,this.locale),
   planName:this.planName(this.data.license.plan),releaseArt:PREMIUM_THEMES[this.clockStyle]?.art,
   releaseLink:title=>this.releaseLink(title)},news);
 }
 settings(){
  const s=this.data.settings;
  const changes=this.data.version?this.button('Wijzigingen','installed_changes','','small'):'';
  const support=`<section class="card">
   <h3>Centraal meldpunt</h3>${this.button('Meld een bug of verbetering','feedback_open')}
   <div class="github-community">
    <strong>Blij met NoorHub?</strong>
    <p class="muted" id="github-star-description">Help meer moslimgezinnen NoorHub te ontdekken.</p>
    <a class="btn github-star" href="https://github.com/jelle2503/noorhub-ha" target="_blank" rel="noopener noreferrer" aria-describedby="github-star-description">
     <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 2.5 15 8.7l6.9 1-5 4.9 1.2 6.9-6.1-3.3-6.1 3.3 1.2-6.9-5-4.9 6.9-1Z"/></svg>
     <span>Geef ons een ster op GitHub!</span>
    </a>
   </div>
  </section>`;
  if(!this.profilesUI.admin)return `<div class="grid settings-grid">${this.profilesUI.pinSettings(true)}<section class="card"><h3>Algemeen</h3>${this.languageChoice('settings')}${changes}${this.profilesUI.pinSettings()}${this.profilePreferences()}${this.prayerClock.settings()}${this.privateProfileTools()}</section>${this.familySettings()}${support}</div>`;
  return `<div class="grid settings-grid">${this.profilesUI.pinSettings(true)}${this.goals.alarmSection()}<section class="card"><h3>Algemeen</h3>${this.languageChoice('settings')}${changes}${this.prayerSourceChoice()}${this.field('name','Naam van je NoorHub',s.name)}${this.profilesUI.pinSettings()}${this.profilePreferences()}${this.prayerClock.settings()}${this.usageChoice()}${this.privateProfileTools()}${this.button('Installatiewizard','wizard','','small')}<div data-start-screen></div></section>${this.familySettings()}${this.deviceMenu('speakers')}${this.deviceMenu('tvs')}${this.systemCard()}${this.diagnosticCard()}${support}</div>`;
 }
 prayerSetup(){
  const sources=this.data.catalog.calendars;
  const link=(href,label)=>'<a class="btn small" href="'+attr(href)+'" target="_blank" rel="noopener noreferrer">'+esc(tr(label,this.locale))+' ↗</a>';
  const providers=[['mawaqit','MAWAQIT','Gebedstijden van je moskee, inclusief iqama als die beschikbaar is.'],
                   ['islamic_prayer_times','Islamic Prayer Times','Gebedstijden op basis van je locatie en rekenmethode.']];
  const cards=providers.map(([domain,title,description])=>{
   const mosque=domain==='mawaqit';
   const found=sources.some(row=>row.id.startsWith('ipt:')===!mosque);
   const configure='https://my.home-assistant.io/redirect/config_flow_start/?domain='+domain;
   const install=mosque?'<p>'+esc(tr('Download MAWAQIT via HACS en herstart Home Assistant. Voeg daarna de integratie toe.',this.locale))+'</p><div class="row">'+
    link('https://my.home-assistant.io/redirect/hacs_repository/?owner=mawaqit&repository=home-assistant&category=integration','HACS')+
    link('https://github.com/mawaqit/home-assistant#installation','Zonder HACS')+'</div>':'';
   return '<section data-provider="'+domain+'"><h3>'+title+'</h3><p class="muted">'+esc(tr(description,this.locale))+'</p>'+
    (found?'<span class="pill">'+esc(tr('Beschikbaar',this.locale))+'</span>':install+'<p>'+link(configure,'Integratie toevoegen')+'</p>')+'</section>';
  }).join('');
  return '<div data-prayer-setup>'+cards+'</div><p>'+esc(tr('Kies één bron. Na installatie kun je de lijst vernieuwen.',this.locale))+'</p>'+
   this.prayerSourceChoice()+'<div class="row">'+this.button('Vernieuwen','refresh_sources','','small')+
   (this.data.settings.calendar?this.calendarSettings(false):'')+'</div>';
 }
 wizardSteps(){
  const s=this.data.settings;
  const steps=[
   ['Welkom',()=>`<p>Een lokaal islamitisch smart-home dashboard. Kies zelf wat je gebruikt.</p>${this.languageChoice('wizard')}${this.profilePreferences()}${this.field('name','Naam van je NoorHub',s.name)}<div class="note">${esc(this.data.system?.hardware?.machine||"—")} · ${esc(this.data.system?.hardware?.arch||"—")}</div><div class="note">Controleer de gebedskalender, de adhan en de speakers bij Instellingen.</div>`],
   ['Gebedstijden',()=>this.prayerSetup()],
   ['Kies je speakers',()=>`<p>Kies speakers in de algemene instellingen.</p>${this.button('Instellingen','page','settings')}`],
   ['Kies je modules',()=>this.modules()]
  ];
  if(this.data.household)steps.push(['Gezinsleden',()=>this.familySettings(true)]);
  if(this.canChooseUsage())steps.push(['Help NoorHub verbeteren',()=>this.usageChoice(true)]);
  steps.push(['Afronden',()=>`<p>Je instellingen zijn lokaal opgeslagen. Je kunt ze altijd wijzigen via Instellingen.</p><div class="vstack"><div>Gebedskalender: ${s.calendar?esc(by(this.data,'calendars',s.calendar)?.name||s.calendar):'Nog niet gekozen'}</div><div>Audio: <span data-output-count>${this.availableSpeakers().length}</span> uitgang(en)</div><div>Modules: ${s.modules.length}/${this.data.license.allowed_modules.length} beschikbaar</div></div><div data-start-screen></div><p class="note">Je kunt afronden zonder moskee of speakers. Functies met ontbrekende instellingen blijven onbruikbaar totdat je ze koppelt.</p>`]);
  return steps;
 }
 wizard(){
  const steps=this.wizardSteps();
  this.step=Math.min(this.step,steps.length-1);
  const [title,content]=steps[this.step];
  return `<div class="wizard"><div class="steps">${steps.map((_,i)=>`<span class="${i<=this.step?'done':''}"></span>`).join('')}</div>
   <section class="card"><div class="eyebrow">STAP ${this.step+1} VAN ${steps.length}</div><h2 tabindex="-1">${title}</h2>${content()}
    <div class="row split" style="margin-top:20px">
     ${this.step?this.button('Vorige','step',-1):this.button('Later instellen','finish','')}
     ${this.step===steps.length-1?this.button('Open NoorHub','finish','','primary'):this.button(title==='Help NoorHub verbeteren'?'Keuze opslaan en doorgaan':'Volgende','step',1,'primary')}
    </div>
   </section></div>`;
 }
 async wizardStep(direction){
  if(this.busy)return;
  // A name typed just before Next must not be silently lost.
  const family=this.shadowRoot.querySelector('.wizard [data-family-settings]');
  if(family&&direction>0){
   const edits=[...family.querySelectorAll('[data-family-rename]')].filter(form=>form.elements.name.value!==form.elements.name.defaultValue);
   const add=family.querySelector('[data-family-add]');
   const name=add?.elements.name.value.trim();
   for(const form of edits){
    if(!form.reportValidity())return;
    if(!await this.change('family_name',{member:form.dataset.familyRename,name:form.elements.name.value.trim()},false))return;
   }
   if(name&&!await this.change('family_add',this.profilesUI.addValue(add,name),false))return;
   if(!family.isConnected)return;
  }
  const controls=this.shadowRoot.querySelector('.usage-setup');
  if(controls&&direction>0){
   const share=controls.querySelector('input[value=yes]').checked;
   for(const el of this.shadowRoot.querySelectorAll('.wizard input,.wizard button'))el.disabled=true;
   if(!await this.saveUsage(share,controls.querySelector('[name=module_share]')?.checked??false)){this.render();return;}
   if(!controls.isConnected)return;
  }
  if(direction>0&&controls)this.usageDraft=undefined;
  this.step=Math.max(0,Math.min(this.wizardSteps().length-1,this.step+direction));
  this.render();
  const heading=this.shadowRoot.querySelector('.wizard h2');
  heading?.focus({preventScroll:true});
  if(heading?.getBoundingClientRect().top<0)heading.closest('.wizard').scrollIntoView({block:'start'});
 }

 wall(){
  const controls=this.visual('module_banner')==='classic'
   ?'<div class="row" style="justify-content:flex-end">'+this.moduleGear(17)+'</div>'
   :`<div class="card module-card wall-controls">${this.moduleHeader(17,true)}</div>`;
  return controls+'<noorhub-wall-board></noorhub-wall-board>';
 }
 updateWall(board=this.shadowRoot.querySelector('#screen noorhub-wall-board'),television=false){
  const d=this.data;
  if(!board)return;
  // Time and sun may advance without a websocket snapshot (especially at dawn).
  const stamp=Math.floor(+this.now()/1000);
  if(board.source===d&&board.wallStamp===stamp)return;
  board.wallStamp=stamp;
  const openEditor=!board.source&&board.hasAttribute('data-edit-layout');board.source=d;
  const now=this.now(),day=this.localDay(now),available=Object.entries(d.wall_modules||{}).filter(([,id])=>this.enabled(id)).map(([kind])=>kind);
  const prayers=d.events.filter(e=>PRAYERS.includes(e.name)&&this.localDay(new Date(e.start))===day);
  const duas=d.learning?.duas||[],ordinal=Math.floor(Date.parse(day+'T00:00:00Z')/86400000)+719163;
  const c=calendarContext(this),s=d.settings,weekday=(new Date(day+'T12:00Z').getUTCDay()+6)%7;
  const iqama=s.iqama_visible&&d.fresh?d.events.filter(e=>PRAYERS.includes(e.name)&&Date.parse(e.iqama)>=+now)
   .sort((a,b)=>Date.parse(a.iqama)-Date.parse(b.iqama))[0]:null;
  const verse_plan=(s.verse_schedule||[]).filter(rule=>rule.enabled&&rule.days.includes(weekday))
   .map(row=>({verse:this.scheduleReference(row),time:row.time})).sort((a,b)=>a.time.localeCompare(b.time));
  const theme=cleanTheme(s.theme);const state={layout:d.settings.wall_layout,ramadanVisible:!!ramadanWindow(c),available,language:this.locale,timezone:d.timezone,date:day,theme:{...theme,...themeColors(theme)},
   phonetic:!!d.personal.phonetic,values:{prayers:d.fresh?prayers:[],next:d.fresh?this.next():null,countdown:d.fresh?this.next():null,hijri:c.date(day),
   sunrise:d.fresh?this.today('shuruq')?.start:null,iqama:iqama?{name:iqama.name,start:iqama.iqama}:null,
   iftar_countdown:{season:d.ramadan,start:d.fresh&&d.ramadan?d.events.find(e=>e.name==='maghrib'&&Date.parse(e.start)>=+now&&c.date(this.localDay(e.start))?.month===9)?.start:null},
   suhoor_wake:d.suhoor_wake,tahajjud_wake:s.tahajjud_enabled?d.tahajjud_wake:null,kahf:d.friday?.next?.play,
   journey:d.personal.journey?.wall?QuranJourney.summary(d.personal.journey,d.verse_counts):null,focus:d.focus,verse_plan,ramadan:{fajr:this.upcoming('fajr')?.start,maghrib:this.upcoming('maghrib')?.start},
   friday:d.settings.jumua_time||this.upcoming('jumua')?.start,night:this.upcoming('start of the last third')?.start,dua:duas.length?duas[ordinal%duas.length]:null}};
  if(television){
   if(!state.ramadanVisible)state.available=available.filter(kind=>d.wall_modules[kind]!==2);
   board.configure(tvState(state));return;
  }
  const family=d.household||{},active=family.active,alarm=family.preferences?.verse_alarm;
  if(!this.enabled(6))state.values.hijri=null;
  const people=Object.entries(family.members||{}).map(([id,name])=>{
   const user={name};
   if(family.competition&&this.enabled(25))user.points=Object.fromEntries(Object.entries(family.standings?.[id]||{}).map(([period,parts])=>[period,Object.values(parts).reduce((a,b)=>a+b,0)]));
   return user;
  });
  const mine=Object.keys(family.members||{}).indexOf(active);
  if(mine>0)people.unshift(...people.splice(mine,1));
  Object.assign(state,{display:s.wall_display,share:s.wall_share,allowed:d.license.allowed_themes,modules:s.modules});
  Object.assign(state.values,this.sunData(),{sky:d.wall_sky,people,adhan:s.adhan_enabled,fast_wake:d.fast_wake,
   verse_wake:alarm?.enabled?{time:alarm.time,days:alarm.days}:null});
  board.clockNow=()=>this.now();board.panel=this;board.translateWall=k=>tr(k,this.locale);
  board.saveDesign=(wall_display,wall_share)=>this.change('configure',{wall_display,wall_share},false);
  board.configure(state,layout=>this.change('configure',{wall_layout:layout},false));
  if(openEditor)board.studio.open();
 }

 async loadCardClass(id){
  const [tag,file]=CARD_FILES[id];
  const load=async file=>{
   if(this.demo&&window.NOORHUB_DEMO_LOAD)await window.NOORHUB_DEMO_LOAD(file);
   else await import(`./cards/${file}?v=${encodeURIComponent(this.data.version)}`);
  };
  if(!customElements.get(tag))await load(file);
  if(id===4){
   if(!customElements.get('noorhub-hadith-library'))await load('hadith-library.js');
   if(!customElements.get('noorhub-daily-hadith'))await load('hadeeth-language.js');
   return 'noorhub-daily-hadith';
  }
  return tag;
 }
 async mountCards(){
  const recorders=this.shadowRoot.querySelectorAll('noorhub-suhoor-voice');
  if(recorders.length){
   if(!customElements.get('noorhub-suhoor-voice')){
    if(this.demo&&window.NOORHUB_DEMO_LOAD)await window.NOORHUB_DEMO_LOAD('suhoor-voice.js');
    else await import('./cards/suhoor-voice.js');
   }
      for(const recorder of recorders)if(recorder.isConnected){
     const kind=recorder.dataset.kind||'suhoor',ramadan=kind==='suhoor';
     const recording=ramadan?this.data.suhoor_voice:this.data.alarm_recordings?.[kind];
     const updateOwn=async(op,audio)=>{
      const ok=ramadan?await this.change(op==='delete'?'suhoor_voice_delete':'suhoor_voice_save',audio||true,false):await this.change('alarm_voice',{kind,op,...(audio?{audio}:{})},false);
      if(!ok||!recorder.isConnected)return;
      recorder.configure({...recorder.options,saved:(ramadan?this.data.suhoor_voice:this.data.alarm_recordings?.[kind])?.url});
      recorder.shadowRoot.querySelector('details').open=true;
      const form=recorder.closest('form');
      if(op==='delete')form.elements.enabled.checked=false;
      form.querySelector('[role=alert]').textContent='';
     };
     recorder.configure({Player:RecitationPlayer,saved:recording?.url,label:ramadan?'Eigen suhoor-opname':'Eigen wekgeluid',translate:key=>tr(key,this.locale),
      read:()=>ramadan?this.request('suhoor_voice_read'):this.request('alarm_voice',{kind,op:'read'}),
      save:audio=>recorder.closest('[data-verse-alarm]')?updateOwn('save',audio):ramadan?this.change('suhoor_voice_save',audio):this.change('alarm_voice',{kind,op:'save',audio}),
      remove:()=>recorder.closest('[data-verse-alarm]')?updateOwn('delete'):ramadan?this.change('suhoor_voice_delete',true):this.change('alarm_voice',{kind,op:'delete'})});
   }
  }
  const nodes=this.shadowRoot.querySelectorAll('[data-legacy]');for(const node of nodes){let id=Number(node.dataset.legacy);if(node.hidden||this.cards.has(id))continue;if(id===24||id===22){if(this.demo&&window.NOORHUB_DEMO_LOAD&&!window.NOORHUB_HADITH_EXPORT)await window.NOORHUB_DEMO_LOAD('hadeeth-dag-card-v2.js');if(!customElements.get('noorhub-hadith-library')){if(this.demo&&window.NOORHUB_DEMO_LOAD)await window.NOORHUB_DEMO_LOAD('hadith-library.js');else await import(`./cards/hadith-library.js?v=${encodeURIComponent(this.data.version)}`);}if(!node.isConnected||node.firstElementChild)continue;
    if(id===22){const course=document.createElement('noorhub-study-paths');course.phonetic=this.data.personal.phonetic;course.sample=node.hasAttribute('data-sample');course.paths=course.sample?{sunnah:(this.data.learning.study_paths.sunnah||[]).slice(0,1)}:this.data.learning.study_paths;course.personal=this.data.personal;course.change=(action,value)=>this.change(action,value,false);node.append(course);continue;}
    await this.mountLibrary(node,this.visual('hadith_layout'));continue;}try{const tag=await this.loadCardClass(id===119||id===112?19:id);if(!node.isConnected)continue;
let element=document.createElement(tag);if([3,4,19,112,119].includes(id))styleEmbeddedCard(element,{body:[3,4,19].includes(id)||id===112&&this.visual('hifz_layout')==='madrassa',reading:true});
if(id===4&&this.visual('daily_hadith_layout')==='lake'){
 const gear=node.closest('.module-card')?.querySelector('.module-head .module-gear');
 if(gear){gear.slot='gear';element.append(gear);}
}
const trackListening=audio=>this.trackListening(audio,'listen');
const recitation={RecitationPlayer,RecitationLibrary,trackListening,translate:text=>tr(text,this.locale)};
const verseLibrary={
 ...recitation,
 library:()=>{
  const {ayah_library,ayah_favorites:tracks=[]}=this.data.personal;
  return ayah_library||{revision:0,open:'',lists:[{name:'',tracks,cursor:tracks[0]||'',seconds:0}]};
 },
 saveLibrary:data=>this.change('ayah_library',data,false)
};
const tafsir={tafsirSource,fetchTafsir};
element.setConfig(id===112?{tafsir,language:this.locale,phonetic:this.data.personal.phonetic,title:tr('Vandaag oefenen',this.locale),
 practice:new HifzAcademy({
  Madrassa:this.visual('hifz_layout')==='madrassa'?HifzMadrassa:null,
  RecitationPlayer,trackListening,
  reciters:Object.entries(this.data.hifz_reciters),
  playing:()=>this.data.hifz_playing,
  profile:()=>this.data.personal, today:()=>this.localDay(this.now()), counts:this.data.verse_counts,
  translate:key=>tr(key,this.locale), save:async (action,value)=>{
   if(!element.isConnected)return false;
   return this.change(action,value,false);
  }
 })}:id===19||id===119?{tafsir,language:this.locale,phonetic:this.data.personal.phonetic,...verseLibrary,
   manuscript:id===19&&this.visual('ayah_layout')==='manuscript'?AyahManuscript:null,
   reciters:id===19?this.data.verse_reciters:undefined,reciter:id===19?this.data.personal.ayah_reciter:undefined,
   tafsirChoice:id===19?this.data.personal.tafsir_source:'auto',verse:id===119?node.dataset.verse:this.resumeAyah,title:id===119?tr('Vers in Quran Studio',this.locale):undefined}:id===4?{language:this.locale,phonetic:this.data.personal.phonetic,classic:this.visual('daily_hadith_layout')==='classic',
   favorites:this.data.personal.hadith_favorites,onToggle:key=>this.change('hadith_favorite',key,false)}:id===3?{...this.quranConfig(),...recitation,
    studio:this.visual('quran_layout')==='classic'?null:{
     View:StudioWindow,layout:this.visual('quran_layout'),counts:this.data.verse_counts,voices:this.data.hifz_reciters,
     clip:HifzAcademy.clipFor,theme:this.clockStyle,
     read:async(index,roman)=>{
      const tag=await this.loadCardClass(19);
      return customElements.get(tag).journeyReading(index,this.locale,roman);
     }
    },phonetic:this.data.personal.phonetic,recordings:this.data.quran_recordings,library:()=>this.data.personal.recitation_library,saveLibrary:value=>this.change('recitation_library',value,false)}:id===1?{mosque:by(this.data,'calendars',this.data.settings.calendar)?.name||'NoorHub'}:{});element.setAttribute('dir',RTL.has(this.locale)?'rtl':'ltr');element.setAttribute('lang',this.locale);node.replaceChildren(element);this.cards.set(id,element);if(id===19)this.resumeAyah=null;if(id===119)node.focus();this.updateCards();
 if(element.shadowRoot){const lang=this.locale;const sr=element.shadowRoot;if([19,112,119].includes(id)){for(const key of ['text','reference','explanation','benefits','tafsirBody']){const item=sr.getElementById(key);if(item){item.setAttribute('lang',this.locale);item.setAttribute('dir',RTL.has(this.locale)?'rtl':'ltr');item.setAttribute('data-i18n-skip','');}}}if(lang!=='nl'){localizeTree(sr,lang);const observer=new MutationObserver(records=>{if(records.some(r=>r.type==='childList'||r.type==='characterData'))localizeTree(sr,lang);});observer.observe(sr,{childList:true,characterData:true,subtree:true});this.cardObservers.push(observer);}}
}catch(e){node.textContent=tr('Kaart kon niet worden geladen: '+(e.message||e),this.locale);}}}
 async refreshQuranState(){
  if(this.quranStateBusy){this.quranStateDirty=true;return;}
  this.quranStateBusy=true;
  try{
   do{this.quranStateDirty=false;const state=await this._hass.callWS({type:'noorhub/quran_state'});
    if(this.isConnected&&this.data){this.data.quran_state=state;this.cards.get(3)?.refresh();}
   }while(this.quranStateDirty&&this.isConnected);
  }catch{ /* The regular panel refresh retries when Home Assistant reconnects. */ }
  finally{this.quranStateBusy=false;}
 }
 volumeTargets(entity){
  const states=this._hass?.states||{},attrs=states[entity]?.attributes;
  if(!attrs||!stateOK(states[entity]))return [];
  if(attrs.supported_features&4)return [entity];
  const members=attrs.group_members||attrs.entity_id;
  if(!Array.isArray(members))return [];
  return [...new Set(members)].filter(id=>typeof id==='string'&&id.startsWith('media_player.')&&
   stateOK(states[id])&&!states[id].attributes.restored&&(states[id].attributes.supported_features&4));
 }
 refreshMailbox=()=>this.mailbox?.refreshMailbox();
 async setSpeakerVolume(entity,level){
    if(!this.availableSpeakers().some(row=>row.id===entity))return;
    const states=this._hass.states;
    // Use native group volume first. Only fall back to listed, volume-capable
    // members of the chosen group when it has no volume control of its own.
    const targets=this.volumeTargets(entity);
    if(!targets.length)return;
    if(!this.demo){
     await this.listening.send('audio_level',{speaker:entity,level});
     return;
    }
    const updated={...states};
    for(const id of targets)updated[id]={...states[id],attributes:{...states[id].attributes,volume_level:level}};
    this.hass={...this._hass,states:updated};
 }
 speakerVolumeState(entity){
    const ids=this.volumeTargets(entity);
    if(!ids.length)return null;
    const levels=ids.map(id=>this._hass.states[id].attributes.volume_level).filter(Number.isFinite);
    return {volume_level:levels.length?levels.reduce((a,b)=>a+b,0)/levels.length:null};
 }
 quranConfig(){
  return {trackListening:audio=>this.trackListening(audio,'listen'),getSpeakers:()=>this.availableSpeakers().map(row=>row.id),
   remoteVolume:(entity,level)=>this.setSpeakerVolume(entity,level),
   remoteSeek:(speaker,seconds)=>{
    const session=this.data.listening?.find(r=>r.speaker===speaker&&r.route==='quran'&&r.own);
    if(!session?.token)throw Error(this.listening.words[4]);
    return this.listening.send('audio_control',{speaker,seconds,token:session.token,op:'seek'});
   },
   volumeState:entity=>this.speakerVolumeState(entity),
   remotePlayback:async(action,entity,url)=>{
    if(this.demo){
      if(action==='quran_play'){this.demoRecitation=url;this.demoQuranSpeaker=entity;}
      if(action==='quran_stop')this.demoRecitation=null;
      this.demoPaused=action==='quran_pause';
    }else{
     this.data=await this.request(action,action==='quran_play'?{url,speaker:entity}:entity);
     this.listening.tick();
    }
   },remoteState:entity=>{
    if(this.demo)return entity===this.demoQuranSpeaker&&this.demoRecitation?
      {state:this.demoPaused?'paused':'playing',attributes:{media_content_id:this.demoRecitation,supported_features:1|4096|16384}}:null;
    const state=this.data.quran_state;
    if(state?.outputs||this.data.listening){
     const ha=this._hass?.states?.[entity];
     return state?.outputs?.[entity]||{state:stateOK(ha)?'idle':'unavailable',attributes:{supported_features:0}};
    }
    return (state?.players||this.data.quran_players)?.includes(entity)&&state?.state!=='idle'?state:null;
   }};
 }
 updateCards(){this.attachUpdates();if(!this.data)return;this.duaPlayer.update();this.refreshSpeakerControls();const course=this.shadowRoot.querySelector('noorhub-study-paths');if(course)course.personal=this.data.personal;if(!this.cards.size&&!this.hadithLibrary)return;const favorites=this.data.personal.hadith_favorites||[];
  if(this.hadithLibrary){
   this.hadithLibrary.favorites=favorites;
   this.hadithLibrary.readHistory=this.data.personal.hadith_read||[];
  }
  const dailyHadith=this.cards.get(4);
  if(dailyHadith)dailyHadith.favorites=favorites;
  const s=this.data.settings;let base=this._hass||{states:{}};let states={...(base.states||{})};const visibleSpeakers=new Set(this.availableSpeakers().map(row=>row.id));for(let id of Object.keys(states))if(id.startsWith('media_player.')&&!visibleSpeakers.has(id))delete states[id];for(let n of ['fajr','dhuhr','asr','maghrib','isha','shuruq']){let ev=this.today(n)||this.upcoming(n);states[n==='shuruq'?'sensor.shurouq_time':`sensor.${n}_adhan`]={state:ev?.start||'unknown',attributes:{}};states[`sensor.${n}_iqama`]={state:ev?.iqama||'unknown',attributes:{}};}let next=this.next();states['sensor.next_salat_name']={state:next?.name||'unknown',attributes:{}};states['sensor.next_salat_time']={state:next?.start||'unknown',attributes:{}};states['sensor.jumua_adhan']={state:this.upcoming('jumua')?.start||'unknown',attributes:{}};for(let [part,name] of [['month','maand'],['day','dag'],['year','jaar']])states[`sensor.stichting_moskee_en_islamitisch_centrum_groningen_hijri_${name}`]={state:this.data.hijri[part]||'unknown',attributes:{}};const facade={...base,states,noorhubSpeakers:visibleSpeakers,callService:this.demo?async()=>this.toast('Demo: geen echte audio-opdracht'):base.callService?.bind(base),callWS:base.callWS?.bind(base)};for(const element of this.cards.values())try{element.collections?.render();element.hass=facade;element.practice?.updateSpeakers();}catch(e){console.warn('NoorHub card',e);}}

 refreshCalendar(force=false,focus=null){
  this.fastingPlanner.tick();
  const node=this.shadowRoot.querySelector('[data-cal-root]');
  const planner=this.shadowRoot.querySelector('[data-cal-fasting]');
  if(!node&&!planner)return;
  const c=calendarContext(this);
  const signature=JSON.stringify([c.today,c.nightDate,c.fresh,this.data.updated,this.data.hijri,this.data.local_hijri,c.method,c.anchor,c.settings,this.data.personal?.planned_fasts,this.data.personal?.fast_reminders,this.data.personal?.fasting?.[shift(c.today,-1)],this.data.personal?.fasting?.[c.today]]);
  if(planner&&(force||planner.dataset.snapshot!==signature)){
   const h=c.date(c.today), entries=canSuggestFast(c.today,c,this.data.personal)?dayEntries(c.today,c).filter(entry=>entry.fasting):[];
   const name=entry=>entry.title[this.locale==='nl'?0:1];
   const status=!h?'Hijri-datum ontbreekt':fastBlocked(h)?'Geen vrijwillige vastenindicatie vandaag':
     entries.length?entries.map(name).join(' · '):'Geen standaard vastenindicatie vandaag';
   planner.textContent=tr(status,this.locale);
   planner.dataset.snapshot=signature;
  }
  if(!node)return;
  if(!force&&node.dataset.snapshot===signature){tickDates(node,this.now(),this.locale);return;}
  const active=this.shadowRoot.activeElement;
  if(!force&&node.contains(active)&&active.matches('input:not([type=checkbox])'))return;
  if(!force&&node.contains(active)){
   const {calAction,calValue,calField}=active.dataset;
   if(calAction||calField)focus={actionName:calAction,field:calField,value:calValue??active.value};
  }
  node.innerHTML=calendarMarkup(this,c,node.hasAttribute('data-settings-only'));
  tickDates(node,this.now(),this.locale);
  node.dataset.snapshot=signature;
  if(focus){
   const controls=node.querySelectorAll(focus.field?'[data-cal-field]':'[data-cal-action]');
   const target=[...controls].find(el=>focus.field
    ? el.dataset.calField===focus.field&&(focus.value==null||el.value===focus.value)
    : el.dataset.calAction===focus.actionName&&(focus.value==null||el.dataset.calValue===focus.value));
   (target||node.querySelector('#cal-date'))?.focus({preventScroll:true});
  }
 }
 calendarClick=async e=>{
  const button=e.target.closest('button[data-cal-action]');
  if(!button||button.disabled)return;
  try{await changeCalendar(this,button);}catch{this.calendarStorageError();}
 };
 calendarSubmit=async e=>{
  if(!e.target.matches('[data-cal-anchor]'))return;
  e.preventDefault();
  try{await submitCalendarAnchor(this,e.target);}catch{this.calendarStorageError();}
 };
 calendarStorageError(){
  this.refreshCalendar(true);
  this.toast(this.locale==='nl'?'Kalenderinstelling kon niet lokaal worden opgeslagen.':'Could not save this calendar preference on this device.',true);
 }
 ramadanCard({day,start},year){
  const s=this.data.settings;
  const active=!!s.suhoor_enabled&&s.suhoor_program?.enabled!==false;
  const t=key=>esc(tr(key,this.locale));
  const timing=s.suhoor_program?.relative===false?esc(s.suhoor_program.time):t(s.suhoor_minutes+' min vóór Fajr');
  const label=day?'':new Intl.DateTimeFormat(this.locale,{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(start+'T12:00Z'));
  const classic=this.visual('ramadan_layout')==='classic';
  const banner=classic||this.visual('module_banner')!=='classic'?this.moduleHeader(2,true):'';
  const night=RamadanNight.markup({day,year,start:{key:start,label:esc(label)},active,timing,t,banner,classic,
   gear:this.moduleGear(2,RamadanNight.gear),canEdit:this.profilesUI.canEdit(2)});
  if(classic)return `<article class="card module-card" data-module="2">${banner}<div class="rc rc-basic">${night}</div></article>`;
  return `<article class="card module-card rc" data-module="2">${banner}${night}</article>`;
 }
 async toggleRamadanAlarm(){
  if(this.busy||!this.enabled(2)||!this.profilesUI.canEdit(2)||!ramadanWindow(calendarContext(this)))return;
  const s=this.data.settings,program=s.suhoor_program;
  const enabled=!(s.suhoor_enabled&&program?.enabled!==false);
  const speakers=this.profilesUI.limited?this.profilesUI.speakers.filter(row=>row.id===this.data.household?.wake_speaker):this.speakerIds('suhoor');
  if(enabled&&(!speakers.length||!s.suhoor_url)){
   await this.openModuleSettings(2);
   this.toast(!speakers.length?'Kies eerst speakers.':'Wekgeluid',true);
   return;
  }
  const patch={suhoor_enabled:enabled};
  if(program?.time)patch.suhoor_program={...program,enabled,days:[0,1,2,3,4,5,6]};
  await this.alarmChange('suhoor',patch);
  this.shadowRoot.querySelector('[data-ramadan-toggle]')?.focus({preventScroll:true});
 }
 ramadanAlarmLabel(){
  const {settings:s,suhoor_wake:wake}=this.data;
  if(!s.suhoor_enabled||s.suhoor_program?.enabled===false)return 'Uit';
  const now=this.now().getTime();
  return wake&&Date.parse(wake)>=now&&this.prayerSourceCurrent(now)?this.time(wake):'Aan';
 }
 prayerSourceCurrent(now){
  const d=this.data;
  // Don't leave a stale timer or sun position on screen after source loss.
  return d.fresh&&(this.demo||this._hass?.connected!==false)
    &&(this.demo||!d.updated||now-Date.parse(d.updated)<35*60000);
 }
 updatePrayerClock(preview=false){
  const d=this.data;
  if(!d||!this.prayerClock)return false;
  const now=this.now().getTime();
  const current=this.prayerSourceCurrent(now);
  const event=current&&d.events.find(e=>PRAYERS.includes(e.name)&&Date.parse(e.start)>now);
  return this.prayerClock.update(event,now,()=>{
   const style=this.clockStyle;
   return {
    style,theme:THEME_PALETTES[style]?.name||tr('Eigen kleuren',this.locale),
    name:tr(LABEL[event.name],this.locale),time:this.time(event.start),
    adhan:tr('Adhan',this.locale),close:tr('Sluiten',this.locale)
   };
  },preview);
 }
 updateLive(){if(!this.data)return;this.goals.remind();this.updatePrayerClock();
  tickScreen(this);this.refreshActivityBanners();
  if((this.themeDraft||this.data.settings.theme)?.mode==='sun'&&this.lastSolar!==this.solarMode())this.applyTheme();
  const currentDay=this.localDay(this.now());
  if(this.lastPanelDay&&this.lastPanelDay!==currentDay&&!this.loading&&!this.busy){
   this.lastPanelDay=currentDay;this.journey.cachedDay=null;this.load();return;
  }
  this.lastPanelDay??=currentDay;
  this.profilesUI.activityTick();this.profilesUI.syncStatuses();this.scoreReadingTick();this.journey?.reminderTick();this.radio.tick();this.duaPlayer.tick();this.listening.tick();this.checkInstalledNews();this.attachUpdates();this.updateWall();this.tvCast.refreshTV();this.refreshCalendar();
  const d=this.data,next=this.next(),ramadan=this.shadowRoot.querySelector('[data-ramadan-toggle]');
  const fasting=ramadan&&this.shadowRoot.querySelector('[data-ramadan-day]')&&this.prayerSourceCurrent(this.now().getTime());
  const fajr=fasting?this.today('fajr'):null,iftar=fasting?this.today('maghrib'):null;
  const untilIftar=Date.parse(iftar?.start)-this.now().getTime();
  const nightWake=d.household?.house_active!==false&&d.settings.tahajjud_enabled&&(d.settings.tahajjud_plan?.days||d.settings.tahajjud_program?.enabled!==false)&&this.speakerIds('tahajjud').length?d.tahajjud_window?.wake:null;
  const countdown=at=>at&&Date.parse(at)<this.now().getTime()?'Voorbij':this.delta(at);
  let values={'ramadan-alarm':ramadan?this.ramadanAlarmLabel():'','next-name':LABEL[next?.name]||'Geen tijd beschikbaar','next-time':this.time(next?.start),'next-count':this.delta(next?.start),clock:this.time(this.now()),date:this.date(this.now()),hijri:this.enabled(6)||this.enabled(1)||this.page==='wall'?this.hijriText():'',focus:d.focus?'Actief':'Uit','focus-detail':d.focus?'TV-blokkade actief':'TV-blokkade uit',fajr:this.time(fajr?.start),iftar:this.time(iftar?.start),
   'iftar-label':!Number.isFinite(untilIftar)?'Geen tijd beschikbaar':untilIftar>0?'Iftar over':'Iftar Mubarak',
   'iftar-count':untilIftar>0?this.delta(iftar.start):'',
   'tahajjud-wake':this.time(nightWake),'tahajjud-wake-count':countdown(nightWake),
   'fast-wake':this.time(d.fast_wake),'fast-wake-count':countdown(d.fast_wake),jumua:d.settings.jumua_time||this.time(this.upcoming('jumua')?.start)};const due=this.shadowRoot.querySelector('[data-zakat-due]');if(due)due.hidden=d.personal.zakat_reminder>this.localDay(this.now());for(let el of this.shadowRoot.querySelectorAll('[data-live]'))el.textContent=tr(values[el.dataset.live]??'',this.locale);
  this.prayerSky?.update();
  this.oliveRoute.update();
  const validTimes=this.prayerSourceCurrent(this.now().getTime());
  for(const row of this.shadowRoot.querySelectorAll('tr[data-prayer-row]')){
   if(row.closest('.pj-sky,.layout-sample'))continue;
   const event=validTimes?this.today(row.dataset.prayerRow):null;
   row.querySelector('[data-time]').textContent=this.time(event?.start);
   const iqama=row.querySelector('[data-iqama]');
   if(iqama)iqama.textContent=this.time(event?.iqama);
  }
 }
 handleClick=async event=>{
  const period=event.target.closest('[data-quiz-board] button[data-quiz-period]');
  if(period){
   this.quizPeriod=period.dataset.quizPeriod;
   customElements.get('noorhub-family-quiz').showPeriod(period.closest('[data-quiz-ranking]'),this.quizProfiles(),
    this.data.household.quiz_board,p=>this.profilesUI.avatar(p.id),this.quizPeriod);
   return;
  }
  const reading=event.composedPath().find(node=>node.id==='text'||node.id==='arabic');
  const source=Number(event.target.closest('[data-module]')?.dataset.module);
  if(reading&&[4,19,24].includes(source))this.beginScoreReading(source);
  if(event.composedPath().some(node=>node.dataset?.hadithId)&&source===24)this.beginScoreReading(24);
  if(reading&&source===3&&event.composedPath().some(node=>node.dataset?.legacy==='119'))this.beginScoreReading(119);
  const el=event.target.closest('button[data-action]');if(!el||el.disabled)return;let a=el.dataset.action,v=el.dataset.value;
  if(a==='device_volume_test'){
   const slider=el.closest('.device-level').querySelector('[data-device-volume]');
   el.disabled=true;
   try{
    if(slider.pendingVolume)await slider.pendingVolume;
    if(!el.isConnected||slider.disabled||!this.availableSpeakers().some(row=>row.id===v))return;
    if(this.demo)await this.previewDemoAlarm('speaker_test',v,null,slider.valueAsNumber/100);
    else await this.request(a,v);
   }catch(error){this.toast(error?.message||'Speaker niet beschikbaar',true);}
   finally{el.disabled=false;}
   return;
  }
  if(a==='plan_for_module'&&this.page==='modules'){
   const id=Number(v);
   if(!this.module(id)||!this.upgradeTier(id))return;
   this.planModule=id;this.page='subscription';this.render();
   const target=this.shadowRoot.querySelector('.plan-option.is-target');
   target?.focus({preventScroll:true});
   this.shadowRoot.querySelector('.plan-switch')?.scrollIntoView({block:'start'});
   return;
  }
  if(a==='plan_term'&&this.page==='subscription'&&['month','year'].includes(v)){
   this.planTerm=v;this.render();
   this.shadowRoot.querySelector(`[data-action=plan_term][data-value="${v}"]`)?.focus({preventScroll:true});
   return;
  }
  if(a==='dismiss_welcome'){this.planWelcome=null;this.render();return;}
  if(a==='olive_focus'){this.oliveRoute.update(el);return;}
  if(a==='card_motion'){
   if(this.paidVisuals()&&Object.hasOwn(CARD_MOTION,v)&&v!==this.motionPreference)await this.change('configure',{card_motion:v},false);
   return;
  }
  if(a==='planner_preview'&&this.page==='modules'&&!this.paidVisuals()&&Object.hasOwn(PLANNER_PREVIEWS,v)){
   this.page='appearance';this.render();
   const button=this.shadowRoot.querySelector(`[data-action=visual_preview][data-display="${v}"][data-value="${PLANNER_PREVIEWS[v]}"]`);
   if(button){
    this.toggleLayoutPreview(button);
    button.focus({preventScroll:true});
    button.closest('.display-options').scrollIntoView({block:'start'});
   }
   return;
  }
  if(a==='module_views'&&this.page==='appearance'){
   const views=this.shadowRoot.getElementById('module-views');
   views.focus({preventScroll:true});
   views.scrollIntoView({block:'start'});
   return;
  }
  if(a==='visual_preview'||a==='visual_close'){this.toggleLayoutPreview(el);return;}
  if(a==='night_reset'&&this.page==='module_settings'&&this.settingsModule===10){
   await this.change('configure',{tahajjud_plan:{}});return;
  }
  if(a==='visual_choice'){
   if(v==='classic'&&el.dataset.display!=='module_banner'&&!this.paidVisuals()&&!INCLUDED_LAYOUTS.has(el.dataset.display))this.toggleLayoutPreview(el);
   else await this.chooseVisual(el.dataset.display,v);
   return;
  }
  if(a==='ramadan_alarm'){await this.toggleRamadanAlarm();return;}
  if(a==='tip_open'){this.openScoreTip(v);return;}
  if(['tip_close','tip_show','tip_next'].includes(a)){
   this.tipHidden=a==='tip_close';
   if(a==='tip_next')this.tipIndex++;
   const slot=this.shadowRoot.querySelector('[data-score-tip]');
   slot.innerHTML=this.scoreBubble();
   slot.querySelector(a==='tip_next'?'[data-action=tip_next]':'button')?.focus({preventScroll:true});return;
  }
  if(a==='personal:dhikr'&&el.closest('.dhikr-dial')){await this.countDhikr(el);return;}
  if(a==='screen_lock'||a==='screen_demo'&&this.demo){await this.change(a,null);return;}
  if(a==='assign_start'){this.profilesUI.unlock(v);return;}
  if(a==='pin_later'){await this.profilesUI.deferPin();return;}
  if(a==='profile_unlock'){this.profilesUI.unlock();return;}
  if(a==='profile_recovery'){this.profilesUI.recovery();return;}
  if(['profile_manage','profile_edit','profile_lock','verse_alarm_stop'].includes(a)){await this.change(a,v);return;}
  if(a==='profile_status_read')event.preventDefault();
  if(['personal_pin','profile_status','profile_status_read','profile_relief','profile_avatar','profile_new_avatar','profile_switch','profile_overview'].includes(a)){this.profilesUI.show(a,v,el);return;}
  if(a==='tv_cast'){this.tvCast.open(this.livePlayer.current?.stream);return;}
  if(a==='live_settings'){
   this.liveSettingsOpen=!this.liveSettingsOpen;
   el.setAttribute('aria-expanded',String(this.liveSettingsOpen));
   this.shadowRoot.getElementById('live-options').hidden=!this.liveSettingsOpen;
   return;
  }
  if(a==='live_video'){this.livePlayer.open(v);return;}
  if(a==='toggle'&&v==='kahf_enabled'&&el.closest('[data-settings-module="14"],[data-module="14"]')){
   await this.toggleKahfSetting(el);
   return;
  }
  if(a==='toggle'&&v==='clock_idle'){
   this.prayerClock.save(!this.prayerClock.enabled);
   el.setAttribute('aria-checked',String(this.prayerClock.enabled));
   this.shadowRoot.querySelector('[data-clock-delay]').hidden=!this.prayerClock.enabled;
   return;
  }
  if(a==='clock_preview'){
   if(!this.updatePrayerClock(true))this.toast('Geen tijd beschikbaar');
   return;
  }
  if(a==='ha_sidebar'){this.toggleHaSidebar(event);return;}
  if(a==='toggle_menu'){
   // Keep the dashboard mounted so folding never resets a form or interrupts audio.
   this.menuCompact=!this.menuCompact;
   this.syncMenu();
   try{localStorage.setItem(this.menuKey,this.menuCompact?'1':'0');}catch{/* In-memory state still works. */}
   return;
  }
  if(a==='kahf_choose'){
   if(await this.change('configure',{kahf_track:v}))this.shadowRoot.querySelector('[data-field=kahf_track]')?.focus({preventScroll:true});
   return;
  }if(a==='verse_edit'){
   this.verseBefore=this.data.settings.verse_schedule.find(r=>r.id===v)||null;
   this.verseEdit=this.verseBefore||{id:Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''),days:[],time:'07:00',verse:'1:1',reciter:'Alafasy_128kbps',speaker:'',enabled:true};
   this.render();this.shadowRoot.querySelector('[data-verse-form] [name=mode]')?.focus();return;
  }if(a==='verse_cancel'){event.preventDefault();this.verseEdit=null;this.render();return;}
  if(a==='verse_delete'){const before=this.data.settings.verse_schedule.find(r=>r.id===v);if(!before||this.busy)return;this.verseEdit=null;await this.change('verse_schedule',{before,after:null});return;}
  if(a==='module_speaker_test'){const route=el.closest('[data-speaker-route]').dataset.speakerRoute;if(this.demo)await this.previewDemoAlarm('speaker_test',v,route);else await this.change(a,{route,id:v});return;}if(a==='demo_alarm_play'){await this.previewDemoAlarm(v);return;}if(a==='demo_alarm_stop'){this.stopDemoAlarm();return;}
  if(a==='module_back'){this.closeModuleSettings();return;}
  if(a==='module_settings'||a==='week_planner'){this.verseEdit=null;await this.openModuleSettings(Number(v),a);return;}
 if(a==='sadaqah_project'){this.donationProject=v;this.render();return;}
 if(a==='installed_changes'){this.showInstalledNews(el);return;}
 if(a==='feedback_open'||a==='inbox_open'){
  const dialog=document.createElement('noorhub-feedback');
  this.shadowRoot.append(dialog);
  dialog.open({opener:el,inbox:a==='inbox_open',demo:this.demo,version:this.data.version,locale:this.locale,
   translateLabel:key=>tr(key,this.locale),modules:this.data.modules.filter(row=>this.enabled(row[0])).map(row=>row[1]),
   planName:this.planName(this.data.license.plan),releaseArt:PREMIUM_THEMES[this.clockStyle]?.art,
   releaseLink:title=>this.releaseLink(title),
   mailbox:this.mailbox,reading:this.journey.reminder,openReading:()=>this.journey.openReminder(),
   request:(action,data)=>this.mailbox.feedbackRequest(action,data)});
  return;
 }
 if(a==='family_settings'){this.page='settings';this.render();this.shadowRoot.querySelector('[data-family-settings] input')?.focus();return;}
 if(a==='week_goal'&&this.profilesUI.admin){await this.change('family_week_goal',Number(v));return;}
 if(a==='family_competition_reset'){this.profilesUI.resetCompetition();return;}
 if(a==='toggle'&&v==='family_competition'&&this.profilesUI.admin){await this.change('family_competition',!this.data.household.competition);return;}
 if(a==='pick_prayer'&&PRAYERS.includes(v)){
   this.dayPrayer={key:v,day:this.localDay(this.now()),owner:this.data.household.active};
   this.render();this.shadowRoot.querySelector('[data-action=pick_prayer][aria-pressed=true]')?.focus({preventScroll:true});return;
  }
  if(a==='more_scores'){
   this.moreScores=this.moreScores===this.data.household.active?null:this.data.household.active;
   el.setAttribute('aria-expanded',String(!!this.moreScores));el.firstChild.textContent=tr(this.moreScores?'Sluiten':'Meer activiteiten',this.locale);
   this.shadowRoot.querySelector('#extra-scores').hidden=!this.moreScores;return;
  }
 if(a==='score_period'){this.scorePeriod=v;this.render();return;}
 if(a==='history_view'){
  this.historyOwner=v==='personal'?this.data.household.active:null;
  this.render();
  this.shadowRoot.querySelector('.history-tabs [aria-pressed=true]')?.focus({preventScroll:true});return;
 }
 if(a==='history_more'){
  const history=el.closest('[data-history-scope]'),limit=Number(history.dataset.limit);
  history.dataset.limit=limit+7;
  this.render();
  this.shadowRoot.querySelectorAll('[data-history-day] summary')[limit]?.focus();
  return;
 }
 if(a==='family_score'){if(el.dataset.day&&el.dataset.day!==this.localDay(this.now())){this.refreshFamily();return;}const f=this.data.household,day=this.localDay(this.now());await this.change(a,{event:v,day,enabled:!Object.hasOwn(f.today_scores?.[day]||{},v)});return;}
 if(a==='profile_date'){const today=this.localDay(this.now()),dates=new Set((this.data.household.preferences.alarm?.fast_alarm_dates||[]).filter(day=>day>=today));if(v==='add'){if(!this.speakerIds('fast_alarm').length)return;const field=el.closest('[data-alarm-form]').querySelector('[data-personal-date]');if(!field.value||!field.reportValidity())return;dates.add(field.value);}else dates.delete(v);await this.alarmChange('fast_alarm',{fast_alarm_dates:[...dates].sort()});return;}
 if(a==='family_quiz'&&this.enabled(30)){
  const member=this.visibleMember;
  try{
   const Quiz=customElements.get('noorhub-family-quiz');
   const language=['nl','en','ar','de','fr','id','es','tr','ur'].includes(this.locale)?this.locale:'en';
   const loadLanguage=async language=>{
    if(!this.isConnected||member!==this.visibleMember||!this.enabled(30))throw Error('Profile changed');
    if(this.demo)return {...await Quiz.offlineEdition(language,window.noorhubFamilyQuiz),
     quiz_board:this.data.household.competition?window.noorhubDemoQuiz.board():null};
    const result=await this._hass.callWS({type:'noorhub/kids',action:'quiz',value:{language}});
    if(member!==this.visibleMember||!this.enabled(30))throw Error('Profile changed');
    return {...result,language:result.language||'nl'};
   };
   const quiz=await loadLanguage(language);
   const rows=quiz.quiz;
   if(!this.isConnected||member!==this.visibleMember||!this.enabled(30)||this.shadowRoot.querySelector('noorhub-family-quiz'))return;
   if(!rows?.length){this.toast('Er zijn geen quizvragen beschikbaar.',true);return;}
   const game=document.createElement('noorhub-family-quiz');this.shadowRoot.append(game);
   const saveRound=this.demo?this.quizDemoSave:async value=>(await this._hass.callWS({type:'noorhub/kids',action:'quiz_result',value})).quiz_board;
   const refreshBoard=this.demo?window.noorhubDemoQuiz.board:async()=>(await this._hass.callWS({type:'noorhub/kids',action:'quiz_board'})).quiz_board;
   const live=this.demo?null:async value=>{
    if(!this.isConnected||member!==this.visibleMember||!this.enabled(30))throw {code:'unauthorized'};
    if(this._hass?.connected===false)throw Error('offline');
    return this._hass.callWS({type:'noorhub/kids',action:'quiz_live',value:{...value,profile:member}});
   };
   game.open({rows,language:quiz.language,ui:quiz.ui,loadLanguage,profiles:this.quizProfiles(),board:quiz.quiz_board,saveRound,refreshBoard,live,online:!this.demo});
  }catch{this.toast('De gezinsquiz kon niet worden geopend.',true);}
  return;
 }
 if(a==='salah_prayer'||a==='wudu_step'||a==='salah_step'){
  const [kind,action]=a.split('_'),state=this.guideState[kind];
  if(action==='prayer'){state.prayer=v;state.index=0;}
  else state.index=Number(v);
  const lessons=kind==='wudu'?this.data.wuduLessons:this.data.salahLessons;
  const guide=lessons.general;
  const route=kind==='wudu'?guide:state.prayer==='Witr'?guide?.witr:guide?.prayers[state.prayer];
  if(route?.steps.length){
   const done=state.index===route.steps.length,ref=route.steps[done?state.index-1:state.index]?.ref;
   if(ref&&!await this.change('guide_position',{ref,done},false)){delete this.guideState[kind];this.render();return;}
  }
  this.render();
  const heading=this.shadowRoot.querySelector('[data-'+kind+'] [aria-live]');
  if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
  return;}
 if(a==='sierah_filter'){
  this.sierahFilter=v;this.render();
  this.shadowRoot.querySelector('.si-filters [aria-pressed=true]')?.focus({preventScroll:true});return;
 }
 if(a==='sierah_favorites'||a==='sierah_completed'){
  const kind=a==='sierah_favorites'?'favorites':'read';
  await this.change('sierah_mark',{kind,id:v,enabled:!this.data.sierah_marks?.[kind]?.includes(v)});return;
 }if(a==='sierah_read'){
  if(await this.change('sierah_bookmark',v,false)){
   this.sierahOpen=true;this.render();
   const heading=this.shadowRoot.querySelector('[data-sierah-passage] h3');
   heading?.focus({preventScroll:true});
   heading?.scrollIntoView({block:'nearest'});
  }
  return;
 }if(a==='sierah_index'){
  this.sierahOpen=false;this.render();
  this.shadowRoot.querySelector('[data-sierah] .si-pick button')?.focus();return;
 }if(a==='adhkar_prayers'){this.showAdhkarPrayers=!this.showAdhkarPrayers;this.render();return;}if(a==='adhkar_open'){try{await this.loadSourcePack();this.adhkarPeriod=v;this.render();}catch(error){this.toast(error.message,true);}return;}
 if(a==='adhkar_pause'){this.adhkarPeriod=null;this.render();return;}
 if(a==='adhkar_step'){if(this.busy)return;for(const button of el.closest('[data-adhkar-session]').querySelectorAll('[data-action=adhkar_step]'))button.disabled=true;const period=this.adhkarPeriod,revision=this.data.adhkar_sessions?.[period]?.revision||0;if(await this.change('adhkar_step',{period,revision,action:v})===false)await this.load();return;}
 if(a==='topic_filter'||a==='topic_search'){
  const state=this.sourceReaders.adhkar;
  const box=el.closest('.topic-search');
  if(a==='topic_filter'){
   state.topic=v;state.chapter='';
   for(const button of box.querySelectorAll('[data-value]'))button.setAttribute('aria-pressed',String(button===el));
  }
  state.query=box.querySelector('input').value;
  const results=this.shadowRoot.querySelector('[data-source-results=adhkar]');
  if(results){results.innerHTML=this.sourceResults('adhkar');this.duaPlayer.bind();}
  return;
 }
 if(a==='dua_read'||a==='dua_back'||a==='dua_page'){
  const state=this.sourceReaders.dua;
  state.id=a==='dua_read'?v:'';
  if(a==='dua_page')state.offset=Number(v);
  const target=this.shadowRoot.querySelector('[data-source-results=dua]');
  target.innerHTML=this.sourceResults('dua');this.duaPlayer.bind();
  target.querySelector('[data-action=dua_back],.dua-titles button')?.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest'});return;
 }
 if(a==='source_mark'){await this.change('set_source_mark',{id:v,field:el.dataset.fieldName,enabled:el.getAttribute('aria-pressed')!=='true'});return;}if(a==='source_filter'||a==='source_audio'){
  const mode=el.dataset.mode,reader=this.sourceReaders[mode];
  if(a==='source_audio')reader.audioOnly=!reader.audioOnly;
  else{
   reader.filter=reader.filter===v?'all':v;
   if(v==='all')reader.audioOnly=false;
  }
  Object.assign(reader,{offset:0,id:''});
  const target=this.shadowRoot.querySelector('[data-source-results="'+mode+'"]');
  target.innerHTML=this.sourceResults(mode);this.duaPlayer.bind();
  target.querySelector('[data-action="'+a+'"]'+(a==='source_filter'?'[data-value="'+v+'"]':''))?.focus({preventScroll:true});
  return;
 }if(a==='open_dua_sources'){await this.openSourceLibrary(v);return;}if(a==='toggle'&&v.startsWith('pref:')){const key=v.slice(5);await this.change(key,!this.data.personal[key]);return;}
 if(a==='fast_alarm_add'||a==='fast_alarm_remove'){
  const field=this.shadowRoot.querySelector('[data-fast-alarm-date]');
  if(a==='fast_alarm_add'&&!field.reportValidity())return;
  await this.change('fast_alarm_day',{day:a==='fast_alarm_add'?field.value:v,enabled:a==='fast_alarm_add'});return;
 }
 if(a==='fast_add'||a==='fast_remove'){const field=this.shadowRoot.querySelector('[data-fast-date]');if(a==='fast_add'&&!field.reportValidity())return;await this.change('fast_plan',{day:a==='fast_add'?field.value:v,enabled:a==='fast_add'});return;}
 if(a==='zakat_save'||a==='zakat_clear'){
  const input=this.shadowRoot.querySelector('[data-zakat-day]');
  if(a==='zakat_save'&&(!input.value||!input.reportValidity())){input.focus();return;}
  await this.change('zakat_reminder',a==='zakat_save'?input.value:null);return;
 }
 if(a==='focus_release'){await this.change('configure',{tv_manual:false,tv_prayer:false});return;}
  if(a==='erase_profile'){
   if(!window.confirm(tr('Al je eigen voortgang en voorkeuren wissen?',this.locale)))return;
   if(this.data.household?.private_pin_set)this.profilesUI.show('personal_pin','erase');
   else await this.change('erase_profile',true);
   return;
  }
 if(a==='claim_legacy'){if(window.confirm(tr('De gedeelde voortgang aan dit account koppelen?',this.locale)))await this.change('claim_legacy',true);return;}if(a==='ramadan_view'){this.ramadanPrevious=v==='previous';this.render();return;}if(a==='ramadan_day'){await this.change('ramadan_day',{day:v,enabled:!this.data.personal.fasting?.[v]});return;}if(a==='retry'){this.load(true);return;}if(!this.data)return;if(a==='page'){if(v==='settings')this.settingsModule=null;if(v==='wall'&&!this.enabled(17))return;this.page=v;this.render();return;}if(a==='theme_preset'&&this.themeDraft){if(v==='custom'&&!this.themeAllowed(v))return;if(v==='custom'||Object.hasOwn(THEME_PALETTES,v)){const t=this.themeDraft;this.themeDraft=v==='custom'?{...t,...themeColors(t),preset:'custom'}:{...t,preset:v,...Object.fromEntries(THEME_KEYS.map((k,i)=>[k,THEME_PALETTES[v].colors[i]]))};this.render();}return;}if(a==='theme_mode'&&this.themeDraft){if(['light','dark','auto','sun'].includes(v)){this.themeDraft={...this.themeDraft,mode:v};this.render();}return;}if(a==='theme_reset'){this.bannerDraft='classic';this.themeDraft={...THEME_DEFAULT};this.render();return;}if(a==='theme_cancel'){this.bannerDraft=this.visual('module_banner');this.themeDraft=cleanTheme(this.data.settings.theme);this.render();this.toast('Niet-opgeslagen wijzigingen geannuleerd');return;}if(a==='theme_save'&&this.themeDraft){if(!this.themeAllowed(this.themeDraft.preset)){this.toast('Dit thema vereist Plus of Family.',true);return;}if(this.bannerDraft!=='classic'&&!this.paidVisuals())return;
  const patch={theme:cleanTheme(this.themeDraft)};
  if(this.paidVisuals())patch.module_banner=this.bannerDraft;
  if(await this.change('configure',patch,false)){this.bannerDraft=this.visual('module_banner');this.themeDraft=cleanTheme(this.data.settings.theme);this.render();}return;}if(a==='billing'){await this.billingAction(v);return;}if(['license_connect','license_disconnect','license_sync'].includes(a)&&!this.demo&&this.profilesUI.admin){
   if(a==='license_disconnect'&&!window.confirm(tr('Dit stopt de automatische activering op dit apparaat. Je abonnement loopt door.',this.locale)))return;
   this.change(a,null);return;
  }if(a==='demo_plan'&&this.demo){this.change('demo_plan',v);return;}if(a==='activate_license'&&!this.demo){let token=this.shadowRoot.querySelector('#license-code').value.trim();if(!token){this.toast('Vul eerst een licentiecode in.',true);return;}this.change('license_apply',token);return;}if(a==='remove_license'&&!this.demo){if(confirm(tr('Betaalde modules worden uitgeschakeld. Doorgaan naar Basic?',this.locale)))this.change('license_remove',null);return;}if(a==='refresh_sources'){await this.load();return;}if(a==='wizard'){this.usageDraft=undefined;this.moduleDraft=undefined;this.step=0;this.page='wizard';this.render();return;}
 if(a==='step'){await this.wizardStep(Number(v));return;}
 if(a==='finish'){if(await this.change('configure',{wizard_done:true},false)&&this.data.settings.wizard_done){this.page='home';this.render();}return;}
 if(a==='toggle'&&v==='usage_modules'){
   if(this.busy||!this.data.usage_enabled)return;
   el.disabled=true;
   await this.saveUsage(true,!this.data.usage_modules);
   this.render();return;
  }
 if(a==='toggle'&&v==='usage_enabled'){
   if(this.busy)return;
   el.disabled=true;
   await this.saveUsage(!this.data.usage_enabled);
   this.render();
   return;
  }
 if(a==='toggle'){if(v.startsWith('module:')){let id=Number(v.split(':')[1]);
  if(this.profilesUI.managed(id)||id===20||id===25||(id===28&&!this.data.screen_time?.visible))return;
  if(!this.entitled(id)){this.toast('Voor deze module is een hoger abonnement nodig.',true);return;}if(id===28&&this.data.screen_time?.enabled){this.openModuleSettings(28);return;}let modules=new Set(this.data.settings.modules);modules.has(id)?modules.delete(id):modules.add(id);this.change('configure',{modules:[...modules]});}else{let newValue=!this.data.settings[v];const needTV=['tv_manual','tv_prayer'].includes(v)&&!this.data.settings.tvs.length,needScene=v==='scene_enabled'&&!this.hasScene();if(newValue&&(needTV||needScene)){this.toast('Selecteer eerst het apparaat via Instellingen.',true);return;}if(newValue&&['adhan_enabled','suhoor_enabled','tahajjud_enabled'].includes(v)&&!this.speakerIds(v.replace('_enabled','')).length){this.toast('Selecteer eerst speakers.',true);return;}this.change('configure',{[v]:newValue});}return;}if(a==='dua_daily_mode'){this.change('dua_daily_unlearned',v==='true');return;}if(a==='dhikr_period'){this.dhikrPeriod=Number(v);this.render();return;}if(a==='dua_filter'){this.duaFilter=v;this.render();return;}if(a==='learning_history'){this.change('dhikr_history_enabled',v==='true');return;}if(a==='learning_clear'){if(confirm(tr('Geschiedenis wissen?',this.locale)))this.change(v,true);return;}if(a==='adhan_listen'){if(this.enabled(1))this.listenAdhan(v);return;}
if(a==='adhan_stop'){this.stopAdhan();return;}
if(a==='adhan_catalog_toggle'){
 if(this.enabled(1)&&await this.change(a,{id:v,kind:el.dataset.adhanList},false))this.updateAdhanLists();
 return;
}
if(a==='adhan_catalog_preview'){if(this.enabled(1)){this.stopAdhan();this.change(a,v,false);}return;}
if(a==='adhan_add'){if(!['fajr','adhan'].includes(v))return;const name=this.shadowRoot.querySelector('#fav-name-'+v).value.trim(),url=this.shadowRoot.querySelector('#fav-url-'+v).value.trim();if(!name||!url){this.toast('Vul naam en audiobron in.',true);return;}this.change('configure',{[v+'_favorites']:[...this.data.settings[v+'_favorites'],{name,url}]});return;}if(a==='adhan_remove'||a==='adhan_preview'){const [kind,indexText]=v.split(':'),index=Number(indexText);if(!['fajr','adhan'].includes(kind)||!Number.isInteger(index))return;const list=this.data.settings[kind+'_favorites'];if(index<0||index>=list.length)return;if(a==='adhan_remove'){if(await this.change('configure',{[kind+'_favorites']:list.filter((_,i)=>i!==index)},false))this.updateAdhanLists();}else this.change('adhan_preview',{kind,index});return;}if(a==='scene_test'){this.change('scene_test',v);return;}if(a==='run'){this.change(v,null);return;}if(a.startsWith('personal:')){let k=a.split(':')[1];this.change(k,['dhikr','hifz_done'].includes(k)?Number(v):v);return;}if(a==='legacy'){let node=this.shadowRoot.querySelector('[data-legacy="'+v+'"]');node.hidden=!node.hidden;if(!node.hidden&&!node.children.length)this.mountCards();return;}if(a==='fullscreen'){try{if(document.fullscreenElement)await document.exitFullscreen();else await this.requestFullscreen();}catch(e){this.toast('Volledig scherm niet beschikbaar in deze browser.',true);}return;}};
 moduleSettingsPage(){
  const id=this.settingsModule;if(!this.enabled(id)||!SETTINGS_MODULES.has(id))return this.button('Modules','page','modules');
  return `<div class="module-options">${this.button('Terug','module_back','','small')}<article class="card module-card" tabindex="-1" data-settings-module="${id}">${this.moduleHeader(id)}${DISPLAY_MODULES[id]?this.visualOptions(DISPLAY_MODULES[id]):''}${this.moduleOptions(id)}</article></div>`;
 }
 releaseLink(title){
  // Limit release cards to local navigation. Names from the notes never
  // become selectors, URLs or Home Assistant service calls.
  if(!title)return;
  const modules=this.data.modules;
  const module=modules.find(([,name])=>name===title);
  let page,selector;
  if(module){
   const [id,,group]=module;
   if(!this.enabled(id)||id===17||id===20||id===25&&!this.data.household?.competition)return;
   page=({6:'calendar',25:'competition'})[id]||({'Gebed':'prayer','Koran':'quran','Huis & gezin':'family','Kennis':'knowledge'})[group];
   if(![6,25].includes(id))selector='[data-module="'+id+'"]';
  }else if(title==='Casten'){page='home';selector='.top .nh-cast-toggle';}
  else if(title==='Modules per profiel')page='modules';
  else if(title==='Versie en installatie'){page='home';selector='footer.pagefoot';}
  else if(title==='Tijd kiezen')page='settings';
  else if(title==='NoorHub Live'){page='quran';selector='.noorhub-live';}
  else if(title==='Wijzigingen')page='settings';
  else if(title==='OpenDua'&&this.enabled(9)){page='knowledge';selector='[data-module="9"]';}
  else return;
  const icon=Object.hasOwn(RELEASE_ICONS,title)?`<path d="${RELEASE_ICONS[title]}"/>`:MENU_ITEMS.find(([key])=>key===page)?.[2];
  if(!icon)return;
  return {icon,open:()=>{
   this.page=page;this.settingsModule=null;this.render();
   requestAnimationFrame(()=>{
    const target=this.shadowRoot.querySelector(selector||'.top h1');
    if(!target)return;
    if(!target.matches('button'))target.tabIndex=-1;
    target.focus({preventScroll:true});target.scrollIntoView({block:'start'});
   });
  }};
 }
 rememberModulePosition(id,action){
  const selector='[data-action="'+action+'"][data-value="'+id+'"]';
  const button=this.shadowRoot.querySelector(selector);
  const anchor=button?.closest('.module-card,.module-row')||button;
  // HA may own the scrolling pane outside one or more shadow roots.
  const panes=[];
  for(let el=this;el;el=el.assignedSlot||el.parentElement||el.getRootNode().host){
   if(el===document.scrollingElement||el.scrollTop||
      (el.scrollHeight>el.clientHeight&&/^(auto|scroll|overlay)$/.test(getComputedStyle(el).overflowY)))
    panes.push({el,top:el.scrollTop});
  }
  this.modulePosition={selector,panes,top:anchor?.getBoundingClientRect().top};
 }
 closeModuleSettings(){
  const saved=this.modulePosition;
  this.modulePosition=null;
  this.resumeAyah=this.ayahBeforeSettings;
  this.ayahBeforeSettings=null;
  this.page=this.moduleReturn||'modules';
  this.render();
  if(!saved||!this.isConnected||this.page!==this.moduleReturn)return;
  const button=this.shadowRoot.querySelector(saved.selector);
  const anchor=button?.closest('.module-card,.module-row')||button;
  button?.focus({preventScroll:true});
  for(const {el,top} of saved.panes)el.scrollTop=top;
  if(!anchor||saved.top==null||!saved.panes.length)return;

  // Cards above this one can finish mounting after render. Follow their
  // height changes briefly, never correcting a user's next scroll.
  const controller=new AbortController();
  const stop=()=>{
   observer.disconnect();
   clearTimeout(timer);
   controller.abort();
  };
  const align=()=>{
   if(!anchor.isConnected||!this.isConnected){stop();return;}
   let delta=anchor.getBoundingClientRect().top-saved.top;
   for(const {el} of saved.panes){
    if(Math.abs(delta)<1)break;
    const before=el.scrollTop;
    el.scrollTop=before+delta;
    delta-=el.scrollTop-before;
   }
  };
  const observer=new ResizeObserver(align);
  const timer=setTimeout(stop,1200);
  for(const event of ['pointerdown','touchstart','wheel','keydown'])
   window.addEventListener(event,stop,{capture:true,passive:true,signal:controller.signal});
  observer.observe(this.shadowRoot.getElementById('screen'));
  align();
 }
 async openModuleSettings(id,action='module_settings'){
  if(id===3&&this.profilesUI.canEdit(id)){
   const page=this.page;
   try{await this.loadCardClass(id);}
   catch{this.toast('Opname niet beschikbaar',true);return;}
   if(this.page!==page)return;
  }
  if(!this.profilesUI.canEdit(id)||!this.enabled(id)||!SETTINGS_MODULES.has(id))return;
  this.rememberModulePosition(id,action);
  this.ayahBeforeSettings=id===19?this.cards.get(19)?.verseId():null;
  this.moduleReturn=this.page;this.settingsModule=id;this.page='module_settings';this.render();
  this.shadowRoot.querySelector('[data-settings-module]')?.focus();
 }

 handleChange=async event=>{const el=event.target;if(!this.data)return;
  if(el.matches('[data-allow-motion]')){this.setMotionAllowedHere(el.checked);return;}
  if(el.dataset.deviceVolume){
   delete el.dataset.editing;
   const request=el.pendingVolume=this.setSpeakerVolume(el.dataset.deviceVolume,el.valueAsNumber/100);
   try{await request;}
   catch{
    if(el.pendingVolume===request){
     delete el.pendingVolume;
     this.syncDeviceVolume(el);
     this.toast('Speaker niet beschikbaar',true);
    }
   }finally{if(el.pendingVolume===request)delete el.pendingVolume;}
   return;
  }
  if(el.hasAttribute('data-history-period')){
   this.scorePeriod=el.value;this.render();
   this.shadowRoot.querySelector('[data-history-period]')?.focus({preventScroll:true});return;
  }
  if(el.dataset.sourceChapter){
   const mode=el.dataset.sourceChapter;Object.assign(this.sourceReaders[mode],{chapter:el.value,offset:0,id:''});
   this.shadowRoot.querySelector('[data-source-results="'+mode+'"]').innerHTML=this.sourceResults(mode);this.duaPlayer.bind();return;
  }
  if(el.name==='live-start'){
   this.livePlayer.startInline=el.value==='card';
   for(const button of this.shadowRoot.querySelectorAll('.noorhub-live-channel')){
    if(this.livePlayer.startInline)button.removeAttribute('aria-haspopup');
    else button.setAttribute('aria-haspopup','dialog');
   }
   return;
  }
  if(['tafsir_source','ayah_reciter'].includes(el.dataset.field)){
   const key=el.dataset.field;
   if(this.busy||!await this.change(key,el.value,false)){
    el.value=this.data.personal[key]||(key==='ayah_reciter'?'Alafasy_128kbps':'auto');
   }
   return;
  }
  if(el.dataset.field==='clock_delay'){
   this.prayerClock.save(this.prayerClock.enabled,Number(el.value));
   return;
  }
  if(el.name==='module_share'&&el.closest('.usage-setup')){this.moduleDraft=el.checked;return;}
  if(el.name==='usage'&&el.closest('.usage-setup')){
   this.usageDraft=el.value==='yes';
   const extra=el.closest('.usage-setup').querySelector('[data-share-modules]');
   if(extra)extra.hidden=!this.usageDraft;
   return;
  }if(el.dataset.prayerMark){
   if(this.busy){el.checked=!el.checked;return;}
   el.disabled=true;await this.change('family_score',{day:el.dataset.scoreDay,event:el.dataset.prayer,kind:el.dataset.prayerMark,enabled:el.checked});return;
  }if(['chapter','mode','verse'].includes(el.name)&&el.form?.matches('[data-verse-form]')){
   this.updateScheduleFields(el.form,el);return;
  }if(el.dataset.menuDevice){
   if(this.busy){this.render();return;}
   await this.change(el.closest('[data-device-menu]').dataset.deviceMenu==='tvs'?'tv_menu':'speaker_menu',{id:el.dataset.menuDevice,enabled:el.checked});return;
  }if(el.dataset.speakerTarget||el.dataset.speakerVolume||el.dataset.memberVolume){
   if(this.busy||!el.reportValidity()){this.render();return;}
   const patch=el.dataset.speakerTarget?{id:el.dataset.speakerTarget,enabled:el.checked}:
    {id:el.dataset.memberVolume||el.dataset.speakerVolume,volume:el.value===''?null:el.valueAsNumber};
   if(el.dataset.memberVolume)patch.group=el.dataset.volumeGroup;
   const route=el.closest('[data-speaker-route]').dataset.speakerRoute;
   const editing=!!el.closest('[data-alarm-form]')||!!el.closest('.adhan-speaker-row:has(details)');
   el.disabled=true;
   try{
    if(await this.change('module_speaker',{route,...patch},!editing)&&editing)this.refreshSpeakerControls();
   }finally{el.disabled=false;}
   return;
  }if(el.dataset.givingProject){const ids=new Set(this.givingProjects().map(p=>p.id));if(el.checked)ids.add(el.dataset.givingProject);else ids.delete(el.dataset.givingProject);await this.change('configure',{sadaqah_projects:[...ids]});return;}if(el.hasAttribute('data-family-picker')){
  if(this.page==='wizard'&&this.profilesUI.admin&&this.data.household.pin_set)await this.change('profile_edit',el.value);
  else await this.selectMember(el.value);return;}
 if(el.hasAttribute('data-dhikr-choice')){await this.change('family_dhikr',el.value);return;}

 if(el.dataset.sound){this.stopDemoAlarm();if(el.value)await this.alarmChange(el.dataset.sound,{[el.dataset.sound+'_url']:el.value});else el.closest('[data-alarm-form]').querySelector('[data-field$="_url"]').focus();return;}
 if(el.hasAttribute('data-profile-woman')){
  el.disabled=true;
  try{if(!await this.change('family_woman',{member:el.dataset.profileWoman,enabled:el.checked}))el.checked=!el.checked;}
  finally{el.disabled=false;}
  return;
 }
 if(el.closest('[data-alarm-form="fast_alarm"]')&&el.dataset.field){if(!el.reportValidity())return;await this.alarmChange('fast_alarm',{[el.dataset.field]:el.type==='number'?Number(el.value):el.value});return;}
if(el.dataset.calField){try{await changeCalendarField(this,el);}catch{this.calendarStorageError();}return;}if(el.dataset.sourceReader){this.sourceReaders[el.dataset.sourceReader].id=el.value;this.render();this.shadowRoot.querySelector('[data-source-reader='+el.dataset.sourceReader+']')?.focus();return;}if(el.dataset.themeColor){this.themeColor(el);return;}if(el.dataset.tv){let values=new Set(this.data.settings.tvs);el.checked?values.add(el.dataset.tv):values.delete(el.dataset.tv);this.change('configure',{tvs:[...values]});return;}const k=el.dataset.field;if(!k||k.startsWith('zakat_'))return;let v=el.type==='number'?Number(el.value):el.value;if(el.type==='number'&&!el.checkValidity()){this.toast('Waarde buiten het toegestane bereik',true);return;}if(k.startsWith('scene_for_')){const prayer=k.slice(10);this.change('configure',{prayer_scenes:{...this.data.settings.prayer_scenes,[prayer]:v}});return;}if(k==='currency'&&v!==this.data.settings.currency)this.resetZakat();if(k==='dhikr_goal'||k==='hifz_goal'){this.change(k,v);return;}this.change('configure',{[k]:v});};
 kahfLabel(row){return row.style?row.reciter+' · '+row.style:row.reciter;}
 filterKahf(input){
  const normalize=text=>text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const query=normalize(input.value);
  const results=this.shadowRoot.getElementById('kahf-results');
  const status=this.shadowRoot.querySelector('[data-kahf-result-count]');
  const select=this.shadowRoot.querySelector('[data-field=kahf_track]');
  select.closest('.field').hidden=!!query;
  results.replaceChildren();
  status.hidden=results.hidden=!query;
  if(!query)return;
  const terms=query.split(' ');
  for(const row of this.data.kahf_recordings){
   const label=this.kahfLabel(row);
   const fullName=normalize(label+' '+row.id);
   if(!terms.every(term=>fullName.includes(term)))continue;
   const button=document.createElement('button');
   button.type='button';
   button.className='btn';
   button.dataset.action='kahf_choose';
   button.dataset.value=row.id;
   button.textContent=label;
   results.append(button);
  }
  results.scrollTop=0;
  const count=results.childElementCount;
  status.textContent=count?tr('Reciteur en opname',this.locale)+' · '+count:tr('Geen reciteurs gevonden',this.locale);
  results.hidden=!count;
 }
 kahfKeydown=event=>{
  if(!event.target.hasAttribute('data-kahf-search')||event.isComposing)return;
  const results=this.shadowRoot.getElementById('kahf-results');
  if(event.key==='Enter'&&results.childElementCount===1){
   event.preventDefault();
   results.firstElementChild.click();
  }else if(event.key==='ArrowDown'&&results.childElementCount){
   event.preventDefault();
   results.firstElementChild.focus();
  }
 };
 handleInput=event=>{
 if(event.target.dataset.deviceVolume){
  event.target.dataset.editing='1';
  event.target.nextElementSibling.textContent=event.target.value+'%';
  return;
 }
 if(event.target.hasAttribute('data-kahf-search')){
  this.filterKahf(event.target);
  return;
 }if(event.target.hasAttribute('data-sierah-search')){
  this.sierahQuery=event.target.value;
  const section=event.target.closest('[data-sierah]');
  const query=Sierah.search(this.sierahQuery,this.locale);
  let matches=0;
  for(const row of section.querySelectorAll('[data-sierah-row]')){
   row.hidden=row.dataset.eligible!=='true'||!row.dataset.terms.includes(query);
   if(!row.hidden)matches++;
  }
  section.querySelector('[data-sierah-empty]').hidden=matches>0;
  return;
 }const mode=event.target.dataset.sourceQuery;if(mode){Object.assign(this.sourceReaders[mode],{query:event.target.value,offset:0,id:''});const target=this.shadowRoot.querySelector('[data-source-results="'+mode+'"]');if(target){target.innerHTML=this.sourceResults(mode);this.duaPlayer.bind();}return;}if(event.target.dataset.themeColor){this.themeColor(event.target);return;}if(event.target.hasAttribute('data-adhan-search')){const box=event.target.closest('.adhan-library'),q=event.target.value.trim().toLocaleLowerCase();let count=0;for(const row of box.querySelectorAll('[data-adhan-id]')){row.hidden=!row.dataset.adhanName.includes(q);if(!row.hidden)count++;}box.querySelector('[data-adhan-empty]').hidden=!!count;return;}if(event.target.hasAttribute('data-dua-search-input')){this.duaQuery=event.target.value;this.filterDuas();return;}const key=event.target.dataset.field;if(key?.startsWith('zakat_')){const input=event.target;this.zakat[key.slice(6)]=input.validity.valid?Number(input.value):null;const summary=this.shadowRoot.querySelector('[data-zakat-summary]');if(summary)summary.innerHTML=this.zakatSummary();}};
}
const moduleVersion=new URL(import.meta.url).searchParams.get('v');
const panelTag=moduleVersion?'noorhub-panel-'+moduleVersion.replaceAll('.','-'):'noorhub-panel';
if(!customElements.get(panelTag))customElements.define(panelTag,NoorHubPanel);
})();
