// The same optional control appears under General and at the end of setup.
const startScreenCopy = {
  nl: ['Startscherm','Wandtablet','Mijn account','Open NoorHub automatisch bij het starten van Home Assistant, op alle apparaten van dit account.','Instellen als standaard startscherm','NoorHub is het startscherm','Vorig startscherm herstellen','Zet eerst de module Wanddisplay aan.','Instelling niet beschikbaar. Controleer je verbinding en toegangsrechten.','Opnieuw proberen','Automatisch starten op Android','Open op de tablet Instellingen → Companion-app. Sta Home Assistant toe als start-app en kies die als standaard. Zet bij Overige instellingen Volledig scherm aan.','In de demo wordt alleen de keuze getoond.'],
  en: ['Home screen','Wall tablet','My account','Open NoorHub when Home Assistant starts on all devices using this account.','Set as default home screen','NoorHub is the home screen','Restore previous home screen','Enable Wall Display first.','Setting unavailable. Check your connection and permissions.','Retry','Start automatically on Android','Go to Settings → Companion app. Choose Home Assistant as your home app and enable Fullscreen under Other settings.','This demo only previews your choice.'],
  ar: ['الشاشة الرئيسية','الجهاز الجداري','حسابي','افتح NoorHub عند بدء Home Assistant على جميع أجهزة هذا الحساب.','تعيين كشاشة رئيسية افتراضية','NoorHub هو الشاشة الرئيسية','استعادة الشاشة الرئيسية السابقة','فعّل شاشة الحائط أولاً.','الإعداد غير متاح. تحقق من الاتصال والصلاحيات.','إعادة المحاولة','التشغيل التلقائي على أندرويد','في الإعدادات ← التطبيق المرافق، اختر Home Assistant كتطبيق رئيسي وفعّل ملء الشاشة ضمن الإعدادات الأخرى.','الاختيار للمعاينة فقط.'],
  fr: ['Écran d’accueil','Tablette murale','Mon compte','Ouvrir NoorHub au démarrage de Home Assistant sur tous les appareils de ce compte.','Définir comme écran d’accueil','NoorHub est l’écran d’accueil','Rétablir l’écran précédent','Activez d’abord l’affichage mural.','Réglage indisponible. Vérifiez la connexion et les droits.','Réessayer','Démarrage automatique sur Android','Dans Paramètres → Application compagnon, choisissez Home Assistant comme application d’accueil et activez Plein écran dans Autres paramètres.','Ce choix est simulé dans la démo.'],
  de: ['Startbildschirm','Wandtablet','Mein Konto','NoorHub beim Start von Home Assistant auf allen Geräten dieses Kontos öffnen.','Als Startbildschirm festlegen','NoorHub ist der Startbildschirm','Vorherigen Startbildschirm wiederherstellen','Zuerst die Wandanzeige aktivieren.','Einstellung nicht verfügbar. Verbindung und Rechte prüfen.','Erneut versuchen','Automatisch auf Android starten','Unter Einstellungen → Companion-App Home Assistant als Start-App wählen und unter Weitere Einstellungen den Vollbildmodus aktivieren.','In der Demo wird die Auswahl nur simuliert.'],
  tr: ['Ana ekran','Duvar tableti','Hesabım','Bu hesaba bağlı tüm cihazlarda Home Assistant açıldığında NoorHub açılsın.','Ana ekran olarak ayarla','Ana ekran NoorHub','Önceki ana ekranı geri yükle','Önce duvar ekranını etkinleştirin.','Ayar kullanılamıyor. Bağlantıyı ve izinleri kontrol edin.','Tekrar dene','Android’de otomatik başlat','Ayarlar → Yardımcı uygulama bölümünde Home Assistant’ı ana uygulama seçin ve Diğer ayarlarda tam ekranı açın.','Demoda seçim sadece önizlenir.'],
  es: ['Pantalla de inicio','Tableta de pared','Mi cuenta','Abrir NoorHub al iniciar Home Assistant en todos los dispositivos de esta cuenta.','Establecer como pantalla de inicio','NoorHub es la pantalla de inicio','Restaurar la pantalla anterior','Activa primero la pantalla de pared.','Ajuste no disponible. Revisa la conexión y los permisos.','Reintentar','Inicio automático en Android','En Ajustes → Aplicación complementaria, elige Home Assistant como aplicación de inicio y activa Pantalla completa en Otros ajustes.','La demo solo simula tu elección.'],
  id: ['Layar utama','Tablet dinding','Akun saya','Buka NoorHub saat Home Assistant dimulai di semua perangkat akun ini.','Jadikan layar utama','NoorHub adalah layar utama','Pulihkan layar utama sebelumnya','Aktifkan tampilan dinding dahulu.','Pengaturan tidak tersedia. Periksa koneksi dan izin.','Coba lagi','Mulai otomatis di Android','Di Setelan → Aplikasi pendamping, pilih Home Assistant sebagai aplikasi utama dan aktifkan Layar penuh di Setelan lainnya.','Pilihan ini hanya simulasi dalam demo.'],
  ur: ['ہوم اسکرین','وال ٹیبلٹ','میرا اکاؤنٹ','اس اکاؤنٹ کے تمام آلات پر Home Assistant شروع ہوتے ہی NoorHub کھولیں۔','ڈیفالٹ ہوم اسکرین بنائیں','NoorHub ہوم اسکرین ہے','پچھلی ہوم اسکرین بحال کریں','پہلے وال ڈسپلے فعال کریں۔','ترتیب دستیاب نہیں۔ کنکشن اور اجازتیں دیکھیں۔','دوبارہ کوشش کریں','اینڈرائیڈ پر خودکار آغاز','ترتیبات ← کمپینین ایپ میں Home Assistant کو ہوم ایپ بنائیں اور دیگر ترتیبات میں فل اسکرین فعال کریں۔','ڈیمو میں انتخاب صرف دکھایا جاتا ہے۔'],
};

export function bindStartScreen(panel) {
  const box=panel.shadowRoot.querySelector('[data-start-screen]');
  if (!box || !panel.profilesUI.admin) return;
  const [title,wall,mine,explain,set,active,restore,moduleOff,unavailable,retry,android,help,simulation]=
    startScreenCopy[panel.locale] || startScreenCopy.en;
  const actor=panel._hass?.user?.id;
  const current=()=>box.isConnected && panel._hass?.user?.id===actor && panel.profilesUI.admin;
  box.innerHTML=`<h3></h3><div class="field"><select hidden></select><strong style="overflow-wrap:anywhere" hidden></strong></div>
    <p class="muted"></p><p role="status" aria-live="polite"></p>
    <button class="btn" type="button" disabled style="max-width:100%;white-space:normal;overflow-wrap:anywhere">…</button>
    <details style="margin-top:8px"><summary style="cursor:pointer;padding:12px 0"></summary><p class="muted"></p></details>`;
  const el=key=>box.querySelector(key);
  const picker=el('select'),single=el('strong'),status=el('[role=status]'),button=el('button');
  el('h3').textContent=title;
  el('summary').textContent=android;
  el('details p').textContent=help;
  picker.setAttribute('aria-label',title);
  let accounts=[], action='status';
  function show() {
    const account=accounts.find(a=>a.id===picker.value);
    const enabled=account.enabled;
    el('p').textContent=panel.demo?simulation:explain;
    status.textContent=!account.available?moduleOff:enabled?'✓ '+active:'';
    status.hidden=!status.textContent;
    action=enabled?'restore':'set';
    button.textContent=enabled?restore:set;
    button.classList.toggle('primary',!enabled);
    button.disabled=!enabled && !account.available;
  }
  async function send() {
    if (!current()) return;
    const selected=picker.value;
    const writing=action!=='status';
    picker.disabled=button.disabled=true;
    box.setAttribute('aria-busy','true');
    const finish=panel.shadowRoot.querySelector('.wizard [data-action=finish]');
    if (writing && finish) finish.disabled=true;
    try {
      if (panel.demo) {
        if (writing) panel.demoStartScreen=action==='set';
        accounts=[{id:'demo',name:'Demo',enabled:!!panel.demoStartScreen,available:true}];
      } else {
        const request={type:'noorhub/start_screen',action};
        if (writing) request.user_id=selected;
        const result=await panel._hass.callWS(request);
        if (!current()) return;
        accounts=result.accounts;
      }
      const label=a=>(a.tablet?wall:mine)+(a.name?' · '+a.name:'');
      picker.replaceChildren(...accounts.map(a=>new Option(label(a),a.id)));
      if (accounts.some(a=>a.id===selected)) picker.value=selected;
      single.textContent=label(accounts[0]);
      single.hidden=accounts.length!==1;
      picker.hidden=!single.hidden;
      picker.disabled=false;
      show();
    } catch {
      if (!current()) return;
      action='status';
      picker.hidden=single.hidden=true;
      status.hidden=false;
      status.textContent=unavailable;
      button.textContent=retry;
      button.disabled=false;
    } finally {
      box.removeAttribute('aria-busy');
      if (writing && finish?.isConnected) finish.disabled=false;
    }
  }
  picker.onchange=event=>{event.stopPropagation();show();};
  button.onclick=()=>{if(!button.disabled)send();};
  send();
}
