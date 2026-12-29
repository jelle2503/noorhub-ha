// Speaker names belong to the household. Only a locally unlocked manager receives pending IDs.
const languages=['nl','en','de','fr','es','tr','id','ar','ur'];
const words={
 connect:['Hoe verbind ik een speaker?','How do I connect a speaker?','Wie verbinde ich einen Lautsprecher?','Comment connecter une enceinte ?','¿Cómo conecto un altavoz?','Hoparlörü nasıl bağlarım?','Bagaimana cara menghubungkan speaker?','كيف أوصل مكبّر الصوت؟','اسپیکر کیسے جوڑیں؟'],
 start:[
  'Sluit één nieuwe NoorHub Compact aan. Wacht ongeveer twee minuten en kies op je telefoon het tijdelijke wifinetwerk dat begint met sendspinzero-speaker.',
  'Power on one new NoorHub Compact. Wait about two minutes, then select the temporary Wi-Fi network starting with sendspinzero-speaker on your phone.',
  'Schließe einen neuen NoorHub Compact an. Warte etwa zwei Minuten und wähle am Handy das temporäre WLAN, das mit sendspinzero-speaker beginnt.',
  'Branchez un seul NoorHub Compact. Attendez environ deux minutes et choisissez sur votre téléphone le réseau Wi-Fi temporaire commençant par sendspinzero-speaker.',
  'Enchufa un solo NoorHub Compact. Espera unos dos minutos y selecciona en tu teléfono la red wifi temporal que empieza por sendspinzero-speaker.',
  'Bir NoorHub Compact bağlayın. Yaklaşık iki dakika bekleyin ve telefonunuzdan sendspinzero-speaker ile başlayan geçici Wi-Fi ağını seçin.',
  'Nyalakan satu NoorHub Compact baru. Tunggu sekitar dua menit, lalu pilih jaringan Wi-Fi sementara yang diawali sendspinzero-speaker di ponsel.',
  'وصّل جهاز NoorHub Compact واحدًا بالكهرباء. انتظر دقيقتين تقريبًا ثم اختر من هاتفك شبكة واي فاي المؤقتة التي يبدأ اسمها بـ sendspinzero-speaker.',
  'ایک نیا NoorHub Compact بجلی سے جوڑیں۔ تقریباً دو منٹ بعد فون میں وہ عارضی وائی فائی نیٹ ورک منتخب کریں جس کا نام sendspinzero-speaker سے شروع ہوتا ہے۔'],
 wifi:[
  'Kies op de instelpagina je thuiswifi op 2,4 GHz en sla het wachtwoord op. Opent de pagina niet vanzelf? Typ op het tijdelijke netwerk dit adres in je browser.',
  'Choose your home 2.4 GHz Wi-Fi and save its password on the setup page. If it does not open, enter this address in your browser while on the temporary network.',
  'Wähle dein 2,4-GHz-Heimnetz und speichere das Passwort auf der Einrichtungsseite. Öffnet sie sich nicht? Gib diese Adresse im temporären WLAN im Browser ein.',
  'Sur la page de configuration, sélectionnez votre Wi-Fi domestique 2,4 GHz et enregistrez le mot de passe. Si elle ne s’ouvre pas, saisissez cette adresse sur le réseau temporaire.',
  'Elige tu wifi de casa de 2,4 GHz y guarda la contraseña. Si la página no se abre, escribe esta dirección en el navegador desde la red temporal.',
  'Kurulum sayfasında evinizin 2,4 GHz ağını seçin ve şifreyi kaydedin. Sayfa açılmazsa geçici ağdayken bu adresi tarayıcıya girin.',
  'Di halaman pengaturan, pilih Wi-Fi rumah 2,4 GHz dan simpan kata sandinya. Bila halaman tidak muncul, ketik alamat ini di peramban saat masih di jaringan sementara.',
  'اختر شبكة المنزل بتردد 2.4 غيغاهرتز في صفحة الإعداد واحفظ كلمة المرور. إذا لم تفتح الصفحة، أدخل هذا العنوان في المتصفح أثناء الاتصال بالشبكة المؤقتة.',
  'سیٹ اپ میں گھر کا 2.4 گیگاہرٹز وائی فائی منتخب کر کے پاس ورڈ محفوظ کریں۔ صفحہ نہ کھلے تو عارضی نیٹ ورک سے جڑے ہوئے براؤزر میں یہ پتہ درج کریں۔'],
 confirm:[
  'Ga terug naar je thuiswifi. Bevestig de koppeling in Music Assistant als daarom wordt gevraagd. Zodra de speaker in Home Assistant beschikbaar is, kun je hem hier een naam geven.',
  'Reconnect to home Wi-Fi. Confirm pairing in Music Assistant if asked. Once the speaker appears in Home Assistant you can name it here.',
  'Wechsle zurück ins Heimnetz. Bestätige bei Bedarf die Kopplung in Music Assistant. Sobald der Lautsprecher in Home Assistant verfügbar ist, kannst du ihn hier benennen.',
  'Reconnectez-vous au Wi-Fi domestique. Confirmez si nécessaire dans Music Assistant. Une fois l’enceinte disponible dans Home Assistant, donnez-lui un nom ici.',
  'Vuelve al wifi de casa. Confirma la vinculación en Music Assistant si te lo pide. Cuando aparezca en Home Assistant podrás darle un nombre aquí.',
  'Ev ağınıza geri dönün. İstenirse Music Assistant eşleştirmesini onaylayın. Hoparlör Home Assistant içinde göründüğünde burada ad verebilirsiniz.',
  'Kembali ke Wi-Fi rumah. Konfirmasi pemasangan di Music Assistant jika diminta. Setelah muncul di Home Assistant, beri nama speaker di sini.',
  'عد إلى شبكة المنزل وأكّد الاقتران في Music Assistant إذا طُلب ذلك. يمكنك تسمية المكبّر هنا بعد ظهوره في Home Assistant.',
  'گھر کے وائی فائی پر واپس آئیں۔ اگر Music Assistant تصدیق مانگے تو جوڑا بنانے کی تصدیق کریں۔ Home Assistant میں اسپیکر ظاہر ہونے پر یہاں نام دیں۔'],
 other:[
  'Andere speaker? Verbind hem via de app van de fabrikant en voeg hem zo nodig toe aan Home Assistant of Music Assistant.',
  'Other speaker? Connect it with its own app, then add it to Home Assistant or Music Assistant if needed.',
  'Anderer Lautsprecher? Verbinde ihn über die Hersteller-App und füge ihn bei Bedarf in Home Assistant oder Music Assistant hinzu.',
  'Autre enceinte ? Connectez-la dans l’application du fabricant, puis ajoutez-la si besoin à Home Assistant ou Music Assistant.',
  '¿Otro altavoz? Conéctalo con la app del fabricante y añádelo a Home Assistant o Music Assistant si hace falta.',
  'Başka bir hoparlör için üreticinin uygulamasını kullanın. Gerekirse Home Assistant veya Music Assistant uygulamasına ekleyin.',
  'Untuk speaker lain, gunakan aplikasi produsen lalu tambahkan ke Home Assistant atau Music Assistant bila perlu.',
  'لمكبّر آخر، استخدم تطبيق الشركة المصنّعة ثم أضفه إلى Home Assistant أو Music Assistant عند الحاجة.',
  'دیگر اسپیکروں کے لیے کمپنی کی ایپ استعمال کریں اور ضرورت کے مطابق Home Assistant یا Music Assistant میں شامل کریں۔'],
 one:['Speaker gevonden','Speaker found','Lautsprecher gefunden','Enceinte détectée','Altavoz encontrado','Hoparlör bulundu','Speaker ditemukan','تم العثور على مكبّر صوت','اسپیکر مل گیا'],
 many:['Speakers gevonden','Speakers found','Lautsprecher gefunden','Enceintes détectées','Altavoces encontrados','Hoparlörler bulundu','Beberapa speaker ditemukan','تم العثور على مكبّرات صوت','اسپیکر مل گئے'],
 help:['Geef elke speaker een kamernaam voor het hele gezin. Laat het veld leeg om de huidige naam te behouden.','Give each speaker a room name for everyone. Leave it blank to keep the current name.','Gib jedem Lautsprecher einen Raumnamen für alle. Leer lassen, um den bisherigen Namen zu behalten.','Donnez à chaque enceinte un nom de pièce pour toute la famille. Laissez le champ vide pour garder le nom actuel.','Asigna un nombre de habitación para toda la familia. Deja el campo en blanco para mantener el nombre actual.','Her hoparlöre aile için bir oda adı verin. Mevcut adı korumak için boş bırakın.','Beri nama ruangan untuk seluruh keluarga. Kosongkan untuk mempertahankan nama lama.','اختر اسم الغرفة لكل مكبّر ليظهر لجميع أفراد الأسرة. اترك الحقل فارغًا للاحتفاظ بالاسم الحالي.','ہر اسپیکر کو گھر والوں کے لیے کمرے کا نام دیں۔ موجودہ نام برقرار رکھنے کے لیے خانہ خالی چھوڑ دیں۔'],
 review:['Speakers benoemen','Name speakers','Lautsprecher benennen','Nommer les enceintes','Nombrar altavoces','Hoparlörlere ad ver','Beri nama speaker','تسمية مكبّرات الصوت','اسپیکرز کے نام رکھیں'],
 room:['Kamernaam','Room name','Raumname','Nom de la pièce','Nombre de la habitación','Oda adı','Nama ruangan','اسم الغرفة','کمرے کا نام'],
 example:['Bijv. Woonkamer','e.g. Living room','z. B. Wohnzimmer','Par ex. Salon','Ej. Sala de estar','Örn. Salon','Mis. Ruang tamu','مثل غرفة الجلوس','مثلاً بیٹھک'],
 test:['Testgeluid','Test sound','Testton','Son de test','Probar sonido','Test sesi','Uji suara','اختبار الصوت','آواز آزمائیں'],
 sent:['Testgeluid verstuurd','Test sound sent','Testton gesendet','Son envoyé','Sonido enviado','Test sesi gönderildi','Suara uji dikirim','تم إرسال صوت الاختبار','آزمائشی آواز بھیج دی گئی'],
 failed:['Testen lukt nu niet. Controleer of de speaker vrij is.','Cannot test now. Check if the speaker is available.','Test nicht möglich. Prüfe, ob der Lautsprecher frei ist.','Test impossible. Vérifiez la disponibilité de l’enceinte.','No se puede probar. Comprueba si el altavoz está libre.','Test yapılamıyor. Hoparlörün uygun olduğunu kontrol edin.','Uji gagal. Periksa apakah speaker tersedia.','تعذّر الاختبار. تأكد أن المكبّر متاح.','آزمائش ممکن نہیں۔ دیکھیں کہ اسپیکر دستیاب ہے۔'],
 show:['Ook tonen bij de afspeelopties','Also show in playback options','Auch bei der Wiedergabe anzeigen','Afficher aussi dans les options de lecture','Mostrar también al reproducir','Çalma seçeneklerinde de göster','Tampilkan juga di pilihan pemutaran','إظهار أيضًا في خيارات التشغيل','پلے بیک کے اختیارات میں بھی دکھائیں'],
 save:['Opslaan','Save','Speichern','Enregistrer','Guardar','Kaydet','Simpan','حفظ','محفوظ کریں'],
 later:['Later','Later','Später','Plus tard','Más tarde','Daha sonra','Nanti','لاحقًا','بعد میں'],
 unavailable:['Niet meer beschikbaar','No longer available','Nicht mehr verfügbar','Indisponible','Ya no está disponible','Artık kullanılamıyor','Tidak tersedia','غير متاح حاليًا','اب دستیاب نہیں'],
 error:['Opslaan is niet gelukt. Controleer de namen en probeer opnieuw.','Could not save. Check the names and try again.','Speichern fehlgeschlagen. Namen prüfen und erneut versuchen.','Échec de l’enregistrement. Vérifiez les noms et réessayez.','No se pudo guardar. Revisa los nombres e inténtalo de nuevo.','Kaydedilemedi. Adları kontrol edip tekrar deneyin.','Gagal menyimpan. Periksa nama dan coba lagi.','تعذّر الحفظ. تحقق من الأسماء وحاول مجددًا.','محفوظ نہیں ہوا۔ نام چیک کر کے دوبارہ کوشش کریں۔']
};
const style=`
.nh-speakers{width:min(468px,calc(100vw - 24px));max-width:none;max-height:min(86dvh,800px);background:var(--nh-card);color:var(--nh-text);border:1px solid var(--nh-line);border-radius:22px;padding:0;box-shadow:0 20px 70px #0004;font:inherit;overflow:auto;overscroll-behavior:contain}
.nh-speakers::backdrop{background:var(--nh-scrim,#071d1a96);backdrop-filter:blur(4px)}
.nh-speakers h2{color:inherit;line-height:1.24;font-size:21px;letter-spacing:-.03em;display:flex;align-items:center;gap:12px;padding:20px;margin:0;background:linear-gradient(125deg,var(--nh-soft),transparent);border-bottom:1px solid var(--nh-line)}
.nh-speakers h2:focus{outline:none}
.nh-speakers svg{color:var(--nh-action);flex:none;width:28px;height:34px}
.nh-speakers p{margin:16px 20px;font-size:14px;line-height:1.5}
.nh-speakers section{border:1px solid var(--nh-line);border-radius:16px;margin:12px 18px;padding:14px;display:grid;gap:10px;overflow-wrap:anywhere}
.nh-speakers section>div{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between}
.nh-speakers section strong{flex:1;min-width:min(100%,100px);font-size:15px}
.nh-speakers small{font-size:12px;display:block;font-weight:400;margin-top:3px}
.nh-speakers small:empty,.nh-speakers p:empty{display:none}
.nh-speakers label{min-width:0;font-size:13px;display:block}
.nh-speakers input[type=text]{display:block;width:100%;margin-top:5px;border:1px solid var(--nh-line);background:var(--nh-soft);color:inherit;font:inherit;font-size:16px;padding:12px;border-radius:10px;box-sizing:border-box}
.nh-speakers input[type=checkbox]{accent-color:var(--nh-action);margin-inline-end:7px;vertical-align:middle;width:19px;height:19px}
.nh-speakers .room-tip{font-size:13px;border:1px solid var(--nh-line);border-radius:1.2em;line-height:1.3;min-height:36px;background:var(--nh-soft);color:var(--nh-text);padding:5px 12px;width:fit-content;max-width:100%;overflow-wrap:anywhere;cursor:pointer}
.nh-speakers section button.btn::before{content:'▶';font-size:.77em;margin-inline-end:.65em}
.nh-speakers footer{position:sticky;bottom:0;display:grid;grid-template-columns:1fr 1.65fr;gap:10px;border-top:1px solid var(--nh-line);padding:14px 18px max(16px,env(safe-area-inset-bottom));background:var(--nh-card)}
.nh-speakers .btn{min-height:44px;white-space:normal;overflow-wrap:anywhere;line-height:1.35}
.nh-speakers .btn:not(.primary){color:var(--nh-text)}
.nh-speakers .btn.primary{background:var(--nh-action);color:var(--nh-on-action);border-color:var(--nh-action)}
.nh-speakers input::placeholder{color:var(--nh-muted);opacity:1}
.nh-speakers .btn:disabled,.nh-speakers .room-tip:disabled{opacity:.55}
`;
const providers={esphome:'ESPHome',music_assistant:'Music Assistant',mass:'Music Assistant',cast:'Google Cast',
 sonos:'Sonos',dlna_dmr:'DLNA',denonavr:'Denon',squeezebox:'Squeezebox',airplay:'AirPlay',sendspin:'Sendspin'};
const element=(parent,tag,text='',cls='')=>{
 const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el;
};
export class SpeakerSetup{
 constructor(panel){this.panel=panel;this.snoozed=new Map();}
 label(key){return words[key][languages.indexOf(this.panel.locale)]||words[key][1];}
 guide(esc){
  if(!this.panel.profilesUI.admin||this.panel._hass?.noorhubRemote)return '';
  const text=k=>esc(this.label(k));
  return '<details data-editor="speaker-guide" data-i18n-skip><summary>'+text('connect')+'</summary>'+
   '<ol style="padding-inline-start:1.5em;line-height:1.6"><li>'+text('start')+'</li><li>'+text('wifi')+
   ' <bdi dir="ltr">http://192.168.4.1/</bdi></li><li>'+text('confirm')+'</li></ol><p>'+text('other')+'</p></details>';
 }
 connect(connection){
  if(this.connection===connection)return;
  this.disconnect();
  this.connection=connection;
  if(!connection?.subscribeEvents||this.panel._hass?.standalone)return;
  const refresh=()=>{if(this.panel.isConnected&&!document.hidden)this.panel.refreshFamily();};
  connection.subscribeEvents(refresh,'noorhub_speakers_changed')?.then(stop=>{
   if(this.connection===connection)this.stop=stop;
   else stop();
  }).catch(()=>{});
 }
 disconnect(){
  this.close();this.stop?.();this.stop=null;this.connection=null;
 }
 close(){
  const d=this.dialog;if(!d)return;
  this.dialog=null;this.entries=[];this.appendRow=null;
  d.close();d.remove();
 }
 allowed(){
  const p=this.panel,f=p.data?.household;
  return !!(p.isConnected&&f?.active&&p.profilesUI.admin&&f.system_notices!==false&&Array.isArray(f.speaker_setup)&&
   !p._hass?.noorhubRemote&&p._hass?.connected!==false&&!f.initial_pin_required);
 }
 pending(){
  if(!this.allowed())return [];
  const p=this.panel, ids=new Set(p.data.household.speaker_setup);
  return p.availableSpeakers(true).filter(s=>ids.has(s.id)&&!s.is_group&&!s.is_tv&&!s.alias&&
   !s.group.some(id=>id!==s.id)&&!p.data.settings.speaker_aliases?.[s.id]);
 }
 get key(){return this.panel.deviceKey()+'-speaker-later-'+this.panel.data.household.active;}
 later(){
  const ids=this.entries.filter(e=>!e.input.disabled).map(e=>e.id);
  const server=Array.isArray(this.panel.data.household.speaker_deferred);
  const until=Date.now()+86400000;
  for(const entry of this.entries){
   this.snoozed.set(this.key+entry.id,until);
   try{localStorage.setItem(this.key+entry.id,String(until));}catch{}
  }
  this.close();
  if(server&&ids.length)this.panel.change('speaker_review',{defer:ids},false);
 }
 deferred(id){
  if(this.panel.data.household.speaker_deferred?.includes(id))return true;
  const key=this.key+id;
  if(!this.snoozed.has(key)){
   let value=0;
   try{value=Number(localStorage.getItem(key));}catch{}
   this.snoozed.set(key,value);
  }
  const left=this.snoozed.get(key)-Date.now();
  return left>0&&left<=86400000;
 }
 sync(){
  const p=this.panel, f=p.data?.household;
  if(!this.allowed()||this.dialog&&(this.actor!==this.key||this.locale!==p.locale)){
   this.close();return;
  }
  if(this.dialog){
   const available=this.pending(),current=new Set(available.map(s=>s.id));
   if(!p.busy){
    const shown=new Set(this.entries.map(e=>e.id));
    for(const row of available){
     if(!shown.has(row.id)&&!this.deferred(row.id)&&this.entries.length<200)this.appendRow(row);
    }
   }
   for(const e of this.entries){
    const stale=!current.has(e.id);
    if(e.input.disabled!==stale){
     e.input.disabled=stale;
     if(e.test)e.test.disabled=stale;
     if(e.tip)e.tip.disabled=stale;
     if(e.show)e.show.disabled=stale;
     e.status.textContent=stale?this.label('unavailable'):'';
    }
   }
   if(this.entries.every(e=>e.input.disabled))this.close();
   return;
  }
  const setupStep=p.page==='wizard'&&p.shadowRoot.querySelector('[data-device-menu="speakers"]');
  if(!f.speaker_setup.length||p.loading||p.busy||document.hidden||
     !setupStep&&(!p.data.settings.wizard_done||!['home','settings'].includes(p.page))||
     p.idleWall||p.adhanPause?.active||p.data.ringing?.length||
     p.data.verse_ringing||p.activePlayback()||navigator.mediaSession?.playbackState==='playing'||
     p.shadowRoot.activeElement?.matches('input,textarea,select,[contenteditable]')||
     p.shadowRoot.querySelector('dialog[open],noorhub-family-quiz,.plan-welcome,[data-settings-module]'))return;
  if(f.speaker_setup.every(id=>this.deferred(id)))return;
  const rows=this.pending().filter(r=>!this.deferred(r.id));
  if(rows.length)this.open(rows);
 }
 open(rows=this.pending()){
  if(!rows.length||this.dialog||!this.allowed())return;
  const p=this.panel,t=k=>this.label(k);
  this.actor=this.key;this.locale=p.locale;
  const d=this.dialog=element(p.shadowRoot,'dialog','','nh-speakers');
  d.dir=['ar','ur'].includes(p.locale)?'rtl':'ltr';
  d.setAttribute('aria-labelledby','speaker-discovery-title');
  element(d,'style',style);
  const title=element(d,'h2');
  const heading=element(title,'span',t(rows.length===1?'one':'many'));
  title.id='speaker-discovery-title';
  title.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 28 34" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="1.5" width="22" height="31" rx="6"/><circle cx="14" cy="21" r="6.5"/><circle cx="14" cy="8" r="2"/><circle cx="14" cy="21" r="2"/></svg>');
  title.tabIndex=-1;title.autofocus=true;
  element(d,'p',t('help'));
  const form=element(d,'form'),list=element(form,'div');
  this.entries=[];
  this.appendRow=row=>{
   const menu=p.data.settings.speaker_menu;
   const box=element(list,'section'),line=element(box,'div');
   const name=element(line,'strong',row.name);name.dir='auto';
   const source=/sendspin/i.test(row.name)?null:
    /sendspin/i.test(row.id)?'Sendspin':providers[row.platform];
   const sameName=p.data.catalog.speakers.some(s=>s.id!==row.id&&s.name===row.name);
   if(sameName||source){
    const extra=element(name,'small',sameName?row.id.replace(/^media_player\./,''):source);
    extra.dir='ltr';
   }
   const entry={id:row.id};
   const visible=menu==null||menu.includes(row.id);
   if(visible){
    const test=entry.test=element(line,'button',t('test'),'btn');
    test.type='button';test.setAttribute('aria-label',t('test')+' · '+row.name);
    test.onclick=async()=>{
     if(!this.allowed()||this.dialog!==d||this.actor!==this.key||test.disabled||p.busy)return;
     test.disabled=true;
     try{
      await p.request('device_volume_test',row.id);
      entry.status.textContent=t('sent');
     }catch{entry.status.textContent=t('failed');}
     finally{test.disabled=entry.input.disabled;}
    };
   }
   const field=element(box,'label',t('room'));
   const input=entry.input=element(field,'input');
   input.type='text';input.autocomplete='off';input.maxLength=48;input.dir='auto';
   input.placeholder=t('example');
   input.setAttribute('aria-label',t('room')+' · '+row.name);
   if(row.area_name&&row.area_name.length<=48&&row.area_name!==row.name){
    const tip=entry.tip=element(box,'button',row.area_name,'room-tip');
    tip.type='button';
    tip.onclick=()=>{input.value=row.area_name;input.focus();};
   }
   if(!visible){
    const label=element(box,'label');
    const show=entry.show=element(label,'input');show.type='checkbox';
    label.append(t('show'));
   }
   entry.status=element(box,'small');entry.status.setAttribute('role','status');
   this.entries.push(entry);
   if(this.entries.length===2)heading.textContent=t('many');
  };
  rows.slice(0,200).forEach(this.appendRow);
  const result=element(form,'p');result.setAttribute('role','alert');
  const footer=element(form,'footer');
  const later=element(footer,'button',t('later'),'btn');later.type='button';
  const save=element(footer,'button',t('save'),'btn primary');save.type='submit';
  later.onclick=()=>this.later();
  d.oncancel=e=>{e.preventDefault();if(!save.disabled)this.later();};
  form.onsubmit=async e=>{
   e.preventDefault();e.stopPropagation();
   if(p.busy||save.disabled||this.dialog!==d||!this.allowed()||this.actor!==this.key)return;
   const items=this.entries.filter(x=>!x.input.disabled).map(x=>({id:x.id,name:x.input.value.trim(),show:!!x.show?.checked}));
   if(!items.length)return;
   save.disabled=later.disabled=true;
   const ok=await p.change('speaker_review',items,false);
   if(this.dialog!==d)return;
   if(ok)this.close();
   else{
    result.textContent=t('error');save.disabled=later.disabled=false;
    p.refreshFamily();
   }
  };
  d.showModal();
 }
}
