import {makeView,captureTab,canCapture} from './remote-view.js';
const remoteLabels={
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

let live=null;
const controllers=new WeakMap();
function mount(panel){
 let root=panel.shadowRoot,lifetime,capture,cancelled=false,topDock=false;
 const app=document.querySelector('home-assistant'),connection=panel._hass?.connection;
 let holder,bar,net={},opened=false,share={mode:'off'},ticker,beat,busy=false,error=false,epoch=0,logs=false;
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
  if(!active()&&!panel._hass?.standalone){
   button(top,opened?'retry':'open',()=>{opened=true;request('status');},true);
   if(opened&&!busy){
    const members=panel.data.household.members||{};
    const status=el(box,'div','NoorHub Connect · '+(net.online?label('connected'):label('here')),'muted');
    status.setAttribute('role','status');
    if(net.room&&net.devices?.some(d=>d.away&&d.valid)&&!net.online){
     const details=el(box,'details');
     el(details,'summary','NoorHub Connect · ID');
     const code=el(details,'code',net.room);
     code.style.overflowWrap='anywhere';
    }
    if(location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname)){
     const url=new URL('/noorhub-static/app.html',location.origin).href;
     showCode(box,url,'steps','NoorHub');
     const row=el(box,'div','','row');
     const select=el(row,'select');select.setAttribute('aria-label',label('approve'));
     for(const [id,name] of Object.entries(members))select.append(new Option(name,id));
     if(!Object.hasOwn(members,'self'))select.prepend(new Option(panel._hass.user.name||'NoorHub','self'));
     const input=el(row,'input');input.inputMode='numeric';input.autocomplete='one-time-code';
     input.placeholder=label('pin');input.maxLength=8;input.setAttribute('aria-label',label('pin'));
     const choice=el(box,'label','','row'),away=el(choice,'input');away.type='checkbox';
     el(choice,'span',label('away'));
     button(box,'approve',()=>request('approve',{member:select.value,code:input.value,away:away.checked}),true);
    }else el(box,'p',label('secure'));
    for(const device of net.devices||[]){
     const row=el(box,'div','','row split');
     el(row,'span',(members[device.profile]||'NoorHub')+' · '+device.id.slice(-6)+' · '+label(!device.valid?'expired':device.away?'away':'here')+' · '+new Date(device.until*1000).toLocaleDateString());
     button(row,'revoke',()=>{if(confirm(label('revoke')+'?'))request('remove',{device:device.id});});
    }
   }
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
 async function showCode(box,url,description,caption){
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
  link(block,label(caption),url);
 }
 async function request(action,extra={}){
  if(!allowed()||busy)return;
  busy=true;error=false;
  try{
   const value=await call(action,extra);
   if(!allowed()||!holder?.isConnected)return;
   net=value;
  }catch{error=true;}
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
  holder=null;net={};opened=false;
  controllers.delete(panel);
  if(active()&&!ongoing())change('stop');
 }
 function attach(next){
  panel=next;root=panel.shadowRoot;
  panel.activityEvents?.signal.addEventListener('abort',detach,{once:true});
 }
 function render(){
  holder=root.querySelector('[data-management] section[data-remote]');
  if(!allowed()){holder?.replaceChildren();if(active())change('stop');return;}
  if(!holder){opened=false;net={};return;}
  if(opened&&holder.querySelector("[data-code]")&&!active())return;
  draw();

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
