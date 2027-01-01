# NoorHub · Türkçe

## Yenilikler · 1.0.11

- **Abonelikten ödeme** — Evdeki herkes Home Assistant’ta Abonelik bölümünü açabilir. NoorHub ödeme sayfasında tutarı ve yenilemeyi kontrol edin. Ödemeyi Mollie işler.
- **Başka cihazda ödeme** — Ödeme kartındaki QR kodunu telefonunuzla tarayın. Ödeme bağlantısı 15 dakika geçerlidir.
- **NoorHub hesabım** — Etkin Mollie aboneliğinde sistem sahibi Abonelik bölümünden mevcut Noormarket hesabını bağlayabilir. Kod on dakika geçerlidir. Cihazlar, ödemeler ve yenileme bu hesapta görünür.
- **Hesap bağlantısını kaldırma** — Sistem sahibi Abonelik bölümünde hesabın bağlantısını kaldırabilir. Otomatik yenileme değişmez.
- **Ortak aile ekranı** — Hazır ev setinde Karşılama ve Ayarlar, ekranın ortak olduğunu gösterir. Yönetimden çıkınca yönetim yeniden kilitlenir.
- **Birden fazla kişisel cihaz** — Yönetimden telefon ve tableti aynı profille eşleştirin. Kişisel PIN belirlenince onaylı her cihazda Özel alan ve TV süreniz açılır. Yönetim için ayrıca izin gerekir.
- **Yeniden başlatma sonrası** — Mini Bilgisayar yeniden başlarken Home Assistant uygulaması NoorHub ve profiliniz hazır olana kadar bekler. Pano kendiliğinden geri gelir.
- **Güncelleme sonrası Wall Display** — Tablet aynı profilin ekran koruyucusunu geri yükleyebilir. Oynatma, önizleme veya kaydedilmemiş giriş varsa NoorHub yenilemeyi bekletir.
- **Modül kullanımı** — Kullanımı paylaşıyorsanız mevcut kurulumlarda da tüm profiller varsayılan olarak sayılır. Her modül kurulum başına günde bir kez, ad veya profil kodu olmadan sayılır. Kapalı paylaşım kapalı kalır.
- **Tüm kullanıcıları say** — Sistem sahibi Ad ve gizlilik bölümünde veya kurulum sihirbazında bu seçeneği kapatıp yalnız kendi kullanımını sayabilir. Gönderilmemiş ortak raporlar silinir. Önceki toplamlar korunur.
- **Mobil test uygulamasını eşleştirme** — Bu güncelleme ayrı sunulan Android ve iOS NoorHub test uygulamasını destekler. Evde ilk etkinleştirmede karşılama kartını, ek cihaz için QR kodunu veya bağlantıyı kullanın.
- **Cihaz bağlantısını kaldırma** — Test uygulamasında Ayarlar → Kişisel bölümünden telefonunuzu ayırın. Sabit aile tableti ve son kurtarma cihazı korunur.
- **Cihaz rolünü değiştirme** — Yönetici ortak ve kişisel kullanım arasında geçiş yaptığında test uygulaması bağlanınca yeni bir pano açar. Özel pencereler kapanır, eşleştirme korunur.
- **Uygulama kilidi** — Test uygulamasında Kişisel bölümünden cihaz kilidinizi etkinleştirin. Uygulama değiştirdikten sonra kilidi yeniden açın. Bu işlem yönetim erişimi vermez.
- **Şarjdaki aile tableti** — Test uygulamasında Kişisel bölümünden yerel aile ekranının şarj sırasında açık kalmasını seçebilirsiniz. Pilde normal ekran ayarları geçerlidir.
- **Yeniden bağlanma** — Test uygulaması evde kısa kesintilerden sonra otomatik bağlanır. Uzun kesintilerde sonraki denemeyi görür veya kendiniz yeniden denersiniz. Yerel aile ekranı saati göstermeyi sürdürür.
- **Namaz hatırlatıcısı** — Test uygulamasında Kişisel → Bildirimler bölümünden beş veya on dakika öncesini seçin. Varsayılan olarak kapalıdır. Yalnız uygulama açık ve vakitler güncelse çalışır.
- **Test uygulamasında abonelik** — Abonelik kartında paketinizi ve modülleri görün. Yalnız yetkili sistem sahibi yenilemeyi durdurabilir. Ödeme ve indirim kodları test uygulamasında yer almaz.

## Kurulum

Yönetici olarak önce yedek alın. Marketplace üzerinden NoorHub’ı yükleyin, Home Assistant’ı yeniden başlatın ve Cihazlar ve hizmetler bölümünden NoorHub’ı ekleyin. Namaz vakitlerini kontrol edin ve sesi düşük seviyede deneyin.

### NoorHub’ı nasıl güncellerim?

Güncellemeleri kişisel gelen kutunuzda görebilirsiniz. Önce yedek alın. Yönetici olarak NoorHub yönetim kilidini açın ve güncellemeyi Mesajlar veya Ayarlar üzerinden yükleyin. Ardından Home Assistant’ın yeniden başlatılmasını ayrıca onaylayın.

## Abonelikler

Basic ücretsizdir. Plus ve Family tüm ev profillerini kapsar.

### Basic · 17 ücretsiz modül

- Namaz vakitleri ve ortak ezan
- Quran Studio ve Live Quran Radio
- 245 dua ve sekiz oturumda 85 zikir
- Masjid Connect
- Mushaf

### Plus · 25 modül, tüm profiller için

- Basic paketine ek sekiz modül
- Tahajjud ve Sunnah Fasting Planner
- Özel renkler ve Signature temaları
- Dokuz dilde 120 ders. Kaynağı okuyun, uygulayın ve bir ve yedi gün sonra tekrarlayın.

### Family · 29 modül, tüm profiller için

- Plus ve 4 ek aile modülü
- Süreler ve film gecesi herkese görünür.
- Dokuz dilde 2.500 soruluk aile yarışması

### Yalnızca NoorHub’da

Home Assistant’ta herhangi bir profilden NoorHub → Abonelik bölümünü açın. Aylık veya yıllık Plus ya da Family seçin. Fiyatı ve otomatik yenilemeyi kontrol edip Mollie ile ödeyin. Yalnızca Home Assistant sahibi yönetim kilidini açıp iptal edebilir. Doğrulamadan sonra Plus veya Family’yi 30 gün deneyin. iDEAL ile doğrulama 0,01 € tutar. Tutarı, ilk tahsilat tarihini ve yenilemeyi kontrol edin. Ödeme uygulamada açılmazsa bağlantıyı tarayıcınıza kopyalayın. Ödeme kartındaki QR kodunu telefonunuzla tarayın. Ödeme bağlantısı 15 dakika geçerlidir. Ödeme ve indirim kodları test uygulamasında yer almaz.

Ödeme onaylanınca NoorHub lisansınızı otomatik olarak etkinleştirir. Yenilemede de kod girmenize gerek yoktur.

[Abonelikler](https://noorhubhome.com/tr/#licenties)

## Tüm modüller

### Basic – dâhil

- **Namaz Yolculuğu** — Namaz vakitleri, kamet, geri sayım ve ezan. Sabah namazı ve diğer vakitler için ayrı favoriler.
- **Masjid Connect** — Camileri keşfedin, günlük programı görün ve canlı dinleyin. Her profil için cami seçin, bildirimleri ve otomatik dinlemeyi dişli simgesinden ayarlayın. Camim ayarlarında otomatik yayın ve hoparlör sesini seç. Boşsa ses değişmez.
- **Canlı Kur'an Radyosu** — Üç canlı istasyonu dinleyin; mevcut ve yaklaşan tilavetleri görün.
- **Mushaf** — Her pakette Kur’an altında 13 baskı var. Sayfa çevirin veya sureye gidin. Kitaplıktan dokuz Assabile baskısını tam sayfa ve özgün çerçeveyle aç.
- **Kur'an Stüdyosu** — Quran Studio aynı okuyucunun bir sonraki suresine geçer.
- **Allah’ın 99 ismi** — Basic’ten itibaren ad, okunuş veya anlamla ara. Her isme bir ayet. ⚙ ile beş görünüm. Favoriler ve öğrenme kartları.
- **Günün Hadisi** — Günün hadisini açıklaması ve kaynak bilgisiyle okuyun.
- **Hicri takvim** — MAWAQIT'ten hicri tarih ve takvim bilgileri; gelecek tarihler kaynağa ve bölgeye göre değişebilir.
- **Tesbih ve Zikir** — Kişisel hedef ve isteğe bağlı geçmiş içeren yerel sayaç.
- **Adhkar** — Sekiz rehberli oturumda 85 zikir arasından seçim yapın. Ses kayıtları için internet bağlantısı gerekir.
- **Dua Kütüphanesi** — 245 dua içinde arama yapın, kaynaklara bakın ve favorilerinizi kaydedin.
- **Cuma Deneyimi** — Cuma namazı vaktini görün ve Kehf suresini açın. Plus veya Family ile tilavetin otomatik olarak çalınmasını planlayabilirsiniz.
- **Zekât Merkezi** — Zekât yılını hızlı veya adım adım incele. Altın ve gümüş nisabını karşılaştır veya gir. Tutarları gizle. Çıkınca silinir.
- **Duvar Ekranı** — Her profil için 11 düzen ve 67’e kadar bileşen seçin. Ekran koruyucuda yayını yönetin. Kapatma için dokunun. Sıradaki namaz için araçta ve galeride saat ve dakika görünür. Bir saatten azsa sadece dakika gösterilir.
- **Günün Ayeti** — Çeviri ve tilavet içeren Kur'an ayeti kartı.
- **Hadis Kütüphanesi** — Konuya göre arayın, kaynakları inceleyin ve favorilerinizi kaydedin.
- **Sadaka** — Bahçede tek başına veya ailece bir iyilik seç. Günün çiçeği, tutar kaydedilmez.

### Plus ile ek özellikler

- **Ramazan Yönetim Merkezi** — Ayarlanabilir, isteğe bağlı uyandırma alarmıyla sahur ve iftar görünümü.
- **Quran Journey** — Ramazan veya yılın başka bir dönemi için bir okuma planı oluşturun.
- **Siyer** — Peygamber Efendimizin ﷺ hayatı 33 derste.
- **Teheccüd Planlayıcısı** — Son üçte birlik dilimde 120 dakikayı aşan alarm kurun. Yalnız fecrin girişinden önce çalar.
- **Hafızlık Akademisi** — Dinleyin, ezberden okuyun ve bir sonraki tekrarınızı planlayın.
- **Sünnet Oruç Planlayıcısı** — Nafile oruç günlerinizi planlayın ve sahur alarmı kurun.
- **Kur’an alarmı** — Seçtiğiniz ayetlerle uyanın. İsterseniz ses kademeli olarak yükselir.
- **Öğrenme Yolları** — Dokuz dilde 120 ders. Kaynağı okuyun, uygulayın ve bir ve yedi gün sonra tekrarlayın.

### Family ile ek özellikler

- **TV ekran süresi** — Uyumlu bir televizyonda her aile üyesine kişisel kod ve günlük izleme süresi verin.
- **Aile yarışması** — Dokuz dilde 2.500 soruluk aile bilgi yarışması.
- **NoorHub Kids** — NoorHub Kids 155 ders ve on bitirme sınavı sunar. Çeviriler ve dersler için bağımsız inceleme bekleniyor.
- **Aile Yarışması** — Katılıp katılmayacağınıza karar verin ve puanları yerel skor tablosunda görüntüleyin.

[Kılavuz, bağlantılar ve lisanslar](https://github.com/jelle2503/noorhub-ha#network-connections) · [NoorHub](https://noorhubhome.com/tr/)
