import {makeView,captureTab,canCapture} from './remote-view.js';
import {familyWizard, familyLabels} from './remote-family.js';
const remoteLabels={
 ...familyLabels,
 title:["NoorHub op afstand","Remote access","Fernzugriff","Accès à distance","Acceso remoto","Uzaktan erişim","Akses jarak jauh","الوصول عن بُعد","دور سے رسائی"],
 open:["Instellen en beheren","Set up and manage","Einrichten und verwalten","Configurer et gérer","Configurar y gestionar","Kur ve yönet","Atur dan kelola","الإعداد والإدارة","ترتیب اور انتظام"],
 help:["Hulp op afstand","Remote help","Fernhilfe","Assistance à distance","Asistencia remota","Uzaktan destek","Bantuan jarak jauh","المساعدة عن بُعد","دور سے مدد"],
 enable:["Tailscale inschakelen","Enable Tailscale","Tailscale aktivieren","Activer Tailscale","Activar Tailscale","Tailscale’i aç","Aktifkan Tailscale","تفعيل Tailscale","Tailscale فعال کریں"],
 off:["Uitgeschakeld","Off","Aus","Désactivé","Desactivado","Kapalı","Nonaktif","متوقف","غیر فعال"],
 pending:["Wachten op koppeling","Waiting for pairing","Warte auf Kopplung","En attente de connexion","Esperando conexión","Eşleştirme bekleniyor","Menunggu koneksi","بانتظار الربط","جوڑنے کا انتظار"],
 connected:["Privéadres beschikbaar","Private address ready","Private Adresse verfügbar","Adresse privée disponible","Dirección privada disponible","Özel adres hazır","Alamat pribadi tersedia","العنوان الخاص متاح","نجی پتہ دستیاب"],
 failed:["Controleer de app in Home Assistant en probeer opnieuw.","Check the app in Home Assistant and retry.","App in Home Assistant prüfen und erneut versuchen.","Vérifiez l’application dans Home Assistant et réessayez.","Revisa la aplicación en Home Assistant y vuelve a intentar.","Home Assistant uygulamasını kontrol edip tekrar deneyin.","Periksa aplikasi di Home Assistant dan coba lagi.","تحقق من التطبيق في Home Assistant وأعد المحاولة.","Home Assistant میں ایپ چیک کر کے دوبارہ کوشش کریں۔"],
 unsupported:["Voor automatische installatie is Home Assistant OS nodig.","Automatic setup requires Home Assistant OS.","Automatische Einrichtung erfordert Home Assistant OS.","L’installation automatique nécessite Home Assistant OS.","La instalación automática requiere Home Assistant OS.","Otomatik kurulum Home Assistant OS gerektirir.","Instalasi otomatis memerlukan Home Assistant OS.","يلزم Home Assistant OS للتثبيت التلقائي.","خودکار تنصیب کے لیے Home Assistant OS درکار ہے۔"],
 external:["Bestaande instellingen blijven intact. Beheer Tailscale in Home Assistant.","Existing settings are preserved. Manage Tailscale in Home Assistant.","Bestehende Einstellungen bleiben erhalten. Tailscale in Home Assistant verwalten.","Réglages préservés. Gérez Tailscale dans Home Assistant.","Ajustes conservados. Gestiona Tailscale en Home Assistant.","Mevcut ayarlar korundu. Tailscale’i Home Assistant’ta yönetin.","Pengaturan lama dipertahankan. Kelola Tailscale di Home Assistant.","تبقى الإعدادات الحالية كما هي. أدر Tailscale في Home Assistant.","موجودہ ترتیبات محفوظ ہیں۔ Home Assistant میں Tailscale کا انتظام کریں۔"],
 warning:["Tailscale installeren en automatisch starten? Gebruik alleen je eigen privénetwerk. Andere apparaten daarin kunnen ook andere diensten op deze computer bereiken. Controleer de toegangsregels.","Install and auto-start Tailscale? Use your own private network. Other devices on it can also reach other services on this computer. Check access rules.","Tailscale installieren und automatisch starten? Nur das eigene private Netz nutzen. Andere Geräte können weitere Dienste dieses Computers erreichen. Zugriffsregeln prüfen.","Installer et démarrer Tailscale automatiquement ? Utilisez votre réseau privé. Les autres appareils peuvent accéder à d’autres services de ce PC. Vérifiez les règles.","¿Instalar e iniciar Tailscale automáticamente? Usa tu red privada. Otros dispositivos pueden acceder a otros servicios del equipo. Revisa los permisos.","Tailscale kurulsun ve otomatik başlasın mı? Kendi özel ağınızı kullanın. Diğer cihazlar bilgisayarın diğer hizmetlerine erişebilir. İzinleri kontrol edin.","Pasang dan jalankan Tailscale otomatis? Gunakan jaringan pribadi sendiri. Perangkat lain dapat mengakses layanan lain di komputer ini. Periksa izin.","هل تريد تثبيت Tailscale وتشغيله تلقائيًا؟ استخدم شبكتك الخاصة فقط. قد تصل الأجهزة الأخرى إلى خدمات أخرى على هذا الحاسوب. راجع الصلاحيات.","Tailscale نصب اور خودکار شروع کریں؟ اپنا نجی نیٹ ورک استعمال کریں۔ دوسرے آلات اس کمپیوٹر کی دیگر خدمات تک بھی پہنچ سکتے ہیں۔ اجازتیں چیک کریں۔"],
 download:["Installeer Tailscale op je telefoon, sta VPN toe en log in.","Install Tailscale on your phone, allow VPN and sign in.","Tailscale auf dem Handy installieren, VPN zulassen und anmelden.","Installez Tailscale sur le téléphone, autorisez le VPN et connectez-vous.","Instala Tailscale en el móvil, permite la VPN e inicia sesión.","Telefona Tailscale yükleyin, VPN izni verin ve giriş yapın.","Pasang Tailscale di ponsel, izinkan VPN dan masuk.","ثبّت Tailscale على الهاتف واسمح باتصال VPN وسجّل الدخول.","فون پر Tailscale نصب کریں، VPN کی اجازت دیں اور لاگ ان کریں۔"],
 pair:["Scan met je camera en bevestig met hetzelfde account. Houd deze code privé.","Scan with your camera and confirm with the same account. Keep this code private.","Mit der Kamera scannen und mit demselben Konto bestätigen. Code geheim halten.","Scannez et confirmez avec le même compte. Gardez ce code confidentiel.","Escanea y confirma con la misma cuenta. Mantén el código privado.","Kamerayla tarayın ve aynı hesapla onaylayın. Kodu paylaşmayın.","Pindai dan konfirmasi dengan akun yang sama. Rahasiakan kode.","امسح بالكاميرا وأكّد بالحساب نفسه. لا تشارك الرمز.","کیمرے سے اسکین کر کے اسی اکاؤنٹ سے تصدیق کریں۔ کوڈ خفیہ رکھیں۔"],
 qr:["Koppelcode tonen","Show pairing code","Code anzeigen","Afficher le code","Mostrar código","Kodu göster","Tampilkan kode","عرض رمز الربط","کوڈ دکھائیں"],
 direct:["Direct koppelen","Pair here","Direkt koppeln","Connecter ici","Vincular aquí","Şimdi eşleştir","Hubungkan di sini","الربط هنا","یہیں جوڑیں"],
 test:["Verbinding testen","Test connection","Verbindung testen","Tester la connexion","Probar conexión","Bağlantıyı test et","Uji koneksi","اختبار الاتصال","کنکشن آزمائیں"],
 probe:["Zet wifi uit, laat Tailscale aan en scan met je telefoon. Gebruik dit adres alleen met Tailscale aan.","Turn off Wi-Fi, leave Tailscale on and scan with your phone. Use this address only with Tailscale on.","WLAN aus, Tailscale anlassen und mit dem Handy scannen. Adresse nur mit Tailscale nutzen.","Coupez le Wi-Fi et scannez avec le téléphone. Utilisez cette adresse uniquement avec Tailscale actif.","Desactiva el wifi y escanea con el móvil. Usa esta dirección solo con Tailscale activo.","Wi-Fi’yi kapatın ve telefonla tarayın. Adresi yalnızca Tailscale açıkken kullanın.","Matikan Wi-Fi dan pindai dengan ponsel. Gunakan alamat ini hanya saat Tailscale aktif.","أوقف الواي فاي وامسح بهاتفك. استخدم العنوان فقط عند تشغيل Tailscale.","وائی فائی بند کریں اور فون سے اسکین کریں۔ پتہ صرف Tailscale چلتے وقت استعمال کریں۔"],
 ok:["Verbinding via Tailscale bevestigd","Tailscale connection verified","Verbindung bestätigt","Connexion confirmée","Conexión confirmada","Bağlantı doğrulandı","Koneksi terverifikasi","تم تأكيد الاتصال","کنکشن کی تصدیق ہو گئی"],
 disable:["Uitschakelen en externe verbindingen verbreken","Disable and disconnect remote access","Fernzugriff ausschalten und trennen","Désactiver et déconnecter","Desactivar y desconectar","Kapat ve bağlantıyı kes","Matikan dan putuskan koneksi","إيقاف وفصل الاتصال","بند کریں اور رابطہ منقطع کریں"],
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

let live=null;
const controllers=new WeakMap();
function mount(panel){
 let root=panel.shadowRoot,lifetime,capture,cancelled=false,topDock=false;
 const app=document.querySelector('home-assistant'),connection=panel._hass?.connection;
 let holder,bar,net={},opened=false,share={mode:'off'},ticker,refresh,beat,busy=false,error=false,epoch=0,logs=false,qrTimer;
 const frames=new Map();
 const actor=panel._hass?.user?.id;
 const allowed=()=>panel.isConnected&&panel._hass?.user?.id===actor&&panel._hass.connection===connection&&panel.profilesUI.admin&&panel.data?.household?.active==='self';
 const call=(action,extra={})=>(app?.hass||panel._hass).callWS({type:'noorhub/remote',action,...extra});
 const label=k=>remoteLabels[k]?.[['nl','en','de','fr','es','tr','id','ar','ur'].indexOf(panel.locale)]||remoteLabels[k]?.[1]||k;
 const el=(parent,tag,text='',cls='')=>{
  const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e;
 };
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
 const family=familyWizard({getPanel:()=>panel,allowed,call,label,el,button,link,showCode,
  close:()=>{clearTimeout(qrTimer);opened=true;draw();},redraw:draw});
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
  if(!holder?.isConnected||!allowed())return;
  holder.replaceChildren();
  const top=el(holder,'div','','row split');
  el(top,'h3',label('title'));
  const box=el(holder,'div','','remote-steps');
  if(active())family.reset();
  if(family.visible){
   button(top,'finishFamily',family.close);
   if(busy)el(box,'strong','…').role='status';
   else family.draw(box,net);
   return;
  }
  if(!active()&&!busy)button(top,'family',()=>{family.open();request('status');},true);
  if(!opened){
   button(top,'open',()=>{opened=true;request('status');},true);
  }else{
   const state=el(box,'div','','row split');
   el(state,'strong',busy?'…':label(net.state||'off')).role='status';
   if(!busy)button(state,'retry',()=>request('status'));
   if(!busy&&['off','pending','connected'].includes(net.state)){
    el(box,'p',label('download'),'muted');
    const stores=el(box,'div','','row');
    link(stores,'Android','https://tailscale.com/download/android');
    link(stores,'iPhone','https://tailscale.com/download/ios');
    if(net.state==='off'){
     button(stores,'qr',()=>showCode(box,'https://tailscale.com/download','download','Tailscale')).textContent='QR · Tailscale';
     button(box,'enable',()=>{if(confirm(label('warning')))request('enable');},true);
    }
    if(net.state==='pending'){
     if(net.login)showCode(box,net.login,'pair','direct');
     else button(box,'qr',()=>request('pair'),true);
     link(box,'Home Assistant · Tailscale','/hassio/ingress/a0d7b954_tailscale');
    }
    if(net.state==='connected'){
     if(net.tested)el(box,'p','✓ '+label('ok')+' · '+new Date(net.tested*1000).toLocaleString());
     if(net.probe)showCode(box,net.probe,'probe','test');
     else{
      const actions=el(box,'div','','row');
      button(actions,'test',()=>request('test'),true);
      button(actions,'add',()=>showCode(box,net.url,'probe','title'));
      link(actions,'NoorHub',net.url);
     }
    }
    if(net.state!=='off')button(box,'disable',()=>{if(confirm(label('disable')+'?'))request('disable');});
   }
   if(['failed','external'].includes(net.state))link(box,'Home Assistant · Tailscale','/hassio/addon/a0d7b954_tailscale/info');
  }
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
 async function showCode(box,url,description,caption,invite=false){
  if(invite?!/^https:\/\/(?:login|console)\.tailscale\.com\/admin\/invite\/[a-zA-Z0-9._~-]{6,512}$/.test(url):
   url!=='https://tailscale.com/download'&&!/^https:\/\/login\.tailscale\.com\/a\/[a-zA-Z0-9_-]+$/.test(url)&&!/^https?:\/\/100\.\d+\.\d+\.\d+:\d+\/(?:noorhub|api\/noorhub\/remote_probe\/[a-zA-Z0-9_-]+)$/.test(url))return;
  box.querySelector('[data-code]')?.remove();
  const block=el(box,'div');block.dataset.code='';
  el(block,'p',label(description));
  try{
   const {qrcode}=await import('./remote-qr.js');
   if(!block.isConnected||!allowed())return;
   const code=qrcode(0,'M');code.addData(url);code.make();
   const n=code.getModuleCount(),canvas=el(block,'canvas');canvas.width=canvas.height=(n+8)*6;
   canvas.setAttribute('aria-label',label(caption));
   const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';
   for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(code.isDark(y,x))ctx.fillRect((x+4)*6,(y+4)*6,6,6);
  }catch{el(block,'p',label('failed'));}
  if(invite){
   const copy=button(block,'copyInvite',async()=>{
    try{await navigator.clipboard.writeText(url);copy.textContent=label('copied');}
    catch{
     if(!block.isConnected||!allowed())return;
     const field=el(block,'input');field.value=url;field.readOnly=true;field.select();
     field.setAttribute('aria-label',label('copyInvite'));
    }
   });
  }else link(block,label(caption),url);
  clearTimeout(qrTimer);
  qrTimer=setTimeout(()=>{block.remove();if(net.login===url||net.probe===url){delete net.login;delete net.probe;draw();}},1000*(invite?120:net.expires??120));
 }
 async function request(action,passive=false){
  if(!allowed()||busy)return;
  clearTimeout(refresh);
  const old=net;
  if(!passive){busy=true;error=false;draw();}
  try{
   const value=await call(action);
   if(!allowed()||!holder?.isConnected)return;
   net=value;
   busy=false;
   if(!passive||old.state!==net.state||old.login!==net.login||old.probe!==net.probe||old.tested!==net.tested)draw();
   if(net.probe||net.state==='pending')refresh=setTimeout(()=>{if(holder?.isConnected&&allowed())request('status',true);},3000);
  }catch{net={state:'failed'};busy=false;draw();}
  finally{busy=false;}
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
  family.reset();
  clearTimeout(refresh);clearTimeout(qrTimer);holder=null;net={};opened=false;
  controllers.delete(panel);
  if(active()&&!ongoing())change('stop');
 }
 function attach(next){
  panel=next;root=panel.shadowRoot;
  panel.activityEvents?.signal.addEventListener('abort',detach,{once:true});
 }
 function render(){
  holder=root.querySelector('[data-management] section[data-remote]');
  if(!allowed()){family.reset();clearTimeout(qrTimer);holder?.replaceChildren();if(active())change('stop');return;}
  if(!holder){family.reset();clearTimeout(qrTimer);clearTimeout(refresh);opened=false;net={};return;}
  draw();
  if(opened&&!busy&&!family.visible)request('status',true);
 }
 const api={attach,render,matches:p=>p._hass?.connection===connection&&p._hass?.user?.id===actor};
 attach(panel);
 return api;
}
export function bindRemoteAccess(panel){
 if(panel.demo)return;
 if(!controllers.has(panel)){
  if(live?.matches(panel)){live.attach(panel);controllers.set(panel,live);}
  else if(panel.shadowRoot.querySelector('section[data-remote]'))controllers.set(panel,mount(panel));
 }
 controllers.get(panel)?.render();
}
