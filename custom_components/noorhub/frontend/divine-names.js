// Traditional study sequence. Editorial glosses are approximations, not quotations.
// Field order: Arabic, transliteration, Dutch, Dutch explanation, EN, DE, FR, ES, TR, ID, UR, Arabic gloss, Quran reference, contextual reading only.
const names=[
 ["الرَّحْمَٰن","Ar-Raḥmān","De Barmhartige","Zijn barmhartigheid omvat de hele schepping. Denk aan de regen die dorre aarde weer tot leven brengt.","The Most Merciful","Der Allerbarmer","Le Tout Miséricordieux","El Misericordioso","Rahmân","Maha Pengasih","نہایت مہربان","واسع الرحمة التي تشمل الخلق","1:3",false],
 ["الرَّحِيم","Ar-Raḥīm","De Genadevolle","Wie na een fout bij Allah terugkomt, mag blijven hopen op Zijn genade.","The Merciful","Der Barmherzige","Le Très Miséricordieux","El Compasivo","Rahîm","Maha Penyayang","بہت رحم کرنے والا","الذي يرحم عباده","1:3",false],
 ["الْمَلِك","Al-Malik","De Koning","Alles wat iemand bezit of bestuurt, valt uiteindelijk onder Zijn heerschappij.","The King","Der König","Le Roi","El Rey","Mülkün sahibi","Maha Merajai","بادشاہ","صاحب الملك كله","59:23",false],
 ["الْقُدُّوس","Al-Quddūs","De Heilige","Allah is vrij van ieder gebrek. Deze Naam nodigt uit om Hem met eerbied te gedenken.","The Holy","Der Heilige","Le Saint","El Santo","Her kusurdan uzak","Maha Suci","نہایت پاک","المنزّه عن كل نقص","59:23",false],
 ["السَّلَام","As-Salām","De Bron van vrede","Bij de vredesgroet wensen we elkaar vrede. Bij Allah zoeken we haar oorsprong.","The Source of Peace","Der Ursprung des Friedens","La Source de paix","La Fuente de paz","Esenlik veren","Maha Pemberi Keselamatan","سلامتی دینے والا","السالم من كل عيب ومنه السلام","59:23",false],
 ["الْمُؤْمِن","Al-Muʾmin","De Schenker van veiligheid","Ook wanneer je je kwetsbaar voelt, kun je bij Allah geborgenheid zoeken.","The Giver of Security","Der Sicherheit Schenkende","Celui qui rassure","El que da seguridad","Güven veren","Maha Pemberi Keamanan","امن دینے والا","الذي يؤمّن عباده","59:23",false],
 ["الْمُهَيْمِن","Al-Muhaymin","De Waker","Niets in de schepping ontsnapt aan Zijn toezicht en zorg.","The Guardian","Der Wächter","Le Gardien","El Guardián","Gözetip koruyan","Maha Pemelihara","نگہبان","الرقيب على خلقه","59:23",false],
 ["الْعَزِيز","Al-ʿAzīz","De Almachtige","Niemand kan Allah overmeesteren. Bij Hem ligt de werkelijke macht en eer.","The Mighty","Der Allmächtige","Le Tout-Puissant","El Poderoso","İzzet sahibi","Maha Perkasa","غالب","الذي لا يُغلب","59:23",false],
 ["الْجَبَّار","Al-Jabbār","De Onweerstaanbare","Zijn wil is onweerstaanbaar. Bij Hem zoekt een gebroken hart herstel.","The Compeller","Der Bezwinger","Le Dominateur","El Dominador","Kudretiyle hükmeden","Maha Kuasa","زبردست قدرت والا","الذي يجبر الضعف ويقهر بقوته","59:23",false],
 ["الْمُتَكَبِّر","Al-Mutakabbir","De Verhevene in grootheid","Grootheid behoort Allah toe. Die gedachte helpt ons bescheiden te blijven.","The Supremely Great","Der Erhabene","Le Suprême","El Supremo","Büyüklük sahibi","Maha Megah","بڑائی والا","صاحب الكبرياء","59:23",false],
 ["الْخَالِق","Al-Khāliq","De Schepper","Van de kleinste kiem tot de sterrenhemel dankt al het geschapene zijn bestaan aan Hem.","The Creator","Der Schöpfer","Le Créateur","El Creador","Yaratan","Maha Pencipta","پیدا کرنے والا","الذي أوجد الخلق","59:24",false],
 ["الْبَارِئ","Al-Bāriʾ","De Voortbrenger","Allah brengt Zijn schepselen tot bestaan, elk met een eigen aard.","The Originator","Der Erschaffer","Celui qui donne existence","El Hacedor","Var eden","Maha Mengadakan","وجود بخشنے والا","الذي أوجد الخلق على ما قدّر","59:24",false],
 ["الْمُصَوِّر","Al-Muṣawwir","De Vormgever","Denk aan de verscheidenheid van gezichten en kleuren. Hij geeft elk schepsel zijn vorm.","The Fashioner","Der Gestalter","Celui qui façonne","El Formador","Şekil veren","Maha Pembentuk","صورت دینے والا","الذي أعطى كل مخلوق صورته","59:24",false],
 ["الْغَفَّار","Al-Ghaffār","De Steeds Vergevende","Ook wie opnieuw struikelt, kan opnieuw oprecht vergeving vragen.","The Oft-Forgiving","Der immer Vergebende","Celui qui pardonne sans cesse","El que perdona una y otra vez","Çok bağışlayan","Maha Pengampun","بار بار بخشنے والا","الكثير المغفرة","39:5",false],
 ["الْقَهَّار","Al-Qahhār","De Allesbedwingende","Hoe machtig een schepsel ook lijkt, het blijft onderworpen aan Allah.","The All-Subduing","Der Allbezwingende","Le Dominateur suprême","El Dominador absoluto","Her şeye galip","Maha Menundukkan","سب پر غالب","الذي خضع له كل شيء","13:16",false],
 ["الْوَهَّاب","Al-Wahhāb","De Schenker","Zijn gaven beginnen al voordat wij erom kunnen vragen. Denk aan je eerste ademhaling.","The Bestower","Der Schenkende","Le Grand Donateur","El Dador","Karşılıksız veren","Maha Pemberi","بہت عطا کرنے والا","كثير العطاء بلا عوض","3:8",false],
 ["الرَّزَّاق","Ar-Razzāq","De Voorziener","Een maaltijd bereikt je via vele handen. Uiteindelijk komt de voorziening van Allah.","The Provider","Der Versorger","Le Pourvoyeur","El Sustentador","Rızık veren","Maha Pemberi Rezeki","رزق دینے والا","الذي يرزق الخلائق","51:58",false],
 ["الْفَتَّاح","Al-Fattāḥ","De Opener","Allah kan uitkomst geven waar wij geen weg meer zien. Ook oordeelt Hij rechtvaardig.","The Opener","Der Öffnende","Celui qui ouvre","El que abre","Kapıları açan","Maha Pembuka","راستے کھولنے والا","الذي يفتح أبواب الخير ويحكم بالحق","34:26",false],
 ["الْعَلِيم","Al-ʿAlīm","De Alwetende","Hij kent wat je uitspreekt en de gedachte die je nog niet in woorden kunt vangen.","The All-Knowing","Der Allwissende","L’Omniscient","El Omnisciente","Her şeyi bilen","Maha Mengetahui","سب کچھ جاننے والا","الذي يعلم كل شيء","34:26",false],
 ["الْقَابِض","Al-Qābiḍ","Degene die beperkt","Allah kan de voorziening beperken. Lees deze Naam samen met Al-Bāsiṭ.","The Withholder","Der Zurückhaltende","Celui qui restreint","El que restringe","Daraltan","Maha Menyempitkan","تنگی کرنے والا","الذي يضيّق الرزق بحكمة","2:245",true],
 ["الْبَاسِط","Al-Bāsiṭ","Degene die verruimt","Hij kan ruimte geven na een periode van krapte. Deze Naam vormt een paar met Al-Qābiḍ.","The Expander","Der Erweiternde","Celui qui étend","El que amplía","Genişleten","Maha Melapangkan","کشادگی دینے والا","الذي يوسّع الرزق بحكمة","2:245",true],
 ["الْخَافِض","Al-Khāfiḍ","Degene die verlaagt","Een hoge positie is nooit vanzelfsprekend. Allah kan een rang verlagen of verheffen.","The One who lowers","Der Erniedrigende","Celui qui abaisse","El que rebaja","Alçaltan","Maha Merendahkan","پست کرنے والا","الذي يخفض من يشاء بحكمة","3:26",true],
 ["الرَّافِع","Ar-Rāfiʿ","Degene die verheft","Allah kan iemand in rang verheffen, ook als die persoon door mensen wordt vergeten.","The One who raises","Der Erhöhende","Celui qui élève","El que eleva","Yükselten","Maha Meninggikan","بلند کرنے والا","الذي يرفع من يشاء","58:11",true],
 ["الْمُعِزّ","Al-Muʿizz","De Schenker van eer","Echte eer is een gave van Allah. Zij hangt niet af van hoeveel mensen ons prijzen.","The Giver of Honour","Der Ehre Verleihende","Celui qui honore","El que honra","İzzet veren","Maha Memuliakan","عزت دینے والا","الذي يمنح العزّة","3:26",true],
 ["الْمُذِلّ","Al-Mudhill","Degene die eer ontneemt","Wie zich op macht beroemt, kan die eer verliezen. Lees ook de Naam Al-Muʿizz.","The One who humbles","Der Demütigende","Celui qui humilie","El que humilla","Zillete düşüren","Maha Menghinakan","ذلت دینے والا","الذي ينزع العزّة عمّن يشاء","3:26",true],
 ["السَّمِيع","As-Samīʿ","De Alhorende","Voor Allah is zelfs een zacht gefluister hoorbaar. Je hoeft je stem niet te verheffen in je dua.","The All-Hearing","Der Allhörende","Celui qui entend tout","El que todo lo oye","Her şeyi işiten","Maha Mendengar","سب کچھ سننے والا","الذي يسمع كل صوت","42:11",false],
 ["الْبَصِير","Al-Baṣīr","De Alziende","Een stille goede daad die geen mens opmerkt, is voor Allah zichtbaar.","The All-Seeing","Der Allsehende","Celui qui voit tout","El que todo lo ve","Her şeyi gören","Maha Melihat","سب کچھ دیکھنے والا","الذي يرى كل شيء","42:11",false],
 ["الْحَكَم","Al-Ḥakam","De Rechter","Waar wij vaak maar één kant van een verhaal kennen, kent Allah alle feiten en oordeelt Hij.","The Judge","Der Richter","Le Juge","El Juez","Hüküm veren","Maha Menetapkan Hukum","فیصلہ کرنے والا","الذي يحكم بين عباده","6:114",false],
 ["الْعَدْل","Al-ʿAdl","De Rechtvaardige","Allah doet niemand onrecht. Deze Naam nodigt ons uit ook eerlijk te zijn als dat moeilijk is.","The Just","Der Gerechte","Le Juste","El Justo","Mutlak adil","Maha Adil","انصاف والا","الذي لا يظلم أحدًا","4:40",true],
 ["اللَّطِيف","Al-Laṭīf","De Zachtmoedige","Hij kent de kleinste bijzonderheden van je situatie en kan je helpen langs wegen die je nauwelijks opmerkt.","The Subtle and Kind","Der Feinfühlige","Le Subtil, le Bienveillant","El Sutil y Bondadoso","Lütuf sahibi","Maha Lembut","باریک بین اور مہربان","الرفيق بعباده العليم بالدقائق","67:14",false],
 ["الْخَبِير","Al-Khabīr","De Alwetende van het verborgene","Hij kent ook de achtergronden en bedoelingen die voor anderen verborgen blijven.","The All-Aware","Der Allkundige","Le Parfaitement Informé","El Conocedor de lo oculto","Her şeyden haberdar","Maha Mengetahui Segalanya","ہر بات سے باخبر","العالم ببواطن الأمور","67:14",false],
 ["الْحَلِيم","Al-Ḥalīm","De Verdraagzame","Hij kan een misstap onbestraft laten en ons de gelegenheid geven om terug te keren.","The Forbearing","Der Nachsichtige","L’Indulgent","El Indulgente","Hilm sahibi","Maha Penyantun","بردبار","الذي لا يعجل بالعقوبة","2:225",false],
 ["الْعَظِيم","Al-ʿAẓīm","De Geweldige","In de buiging van het gebed gedenken we de grootheid van onze Heer met deze Naam.","The Magnificent","Der Gewaltige","L’Immense","El Inmenso","Azamet sahibi","Maha Agung","عظمت والا","صاحب العظمة","42:4",false],
 ["الْغَفُور","Al-Ghafūr","De Vergevingsgezinde","Allah kan zelfs grote zonden vergeven. Een berouwvol hart mag zich tot Hem wenden.","The Forgiving","Der Vergebende","Le Pardonneur","El Perdonador","Bağışlayıcı","Maha Pengampun","بخشنے والا","الذي يستر الذنب ويغفره","85:14",false],
 ["الشَّكُور","Ash-Shakūr","De Waarderende","Ook een kleine oprechte daad kan bij Allah een grote beloning krijgen.","The Appreciative","Der Belohnende","Le Reconnaissant","El Agradecido","İyiliği ödüllendiren","Maha Menghargai","قدر فرمانے والا","الذي يجزي على القليل كثيرًا","35:30",false],
 ["الْعَلِيّ","Al-ʿAliyy","De Allerhoogste","Allah is verheven boven Zijn schepping. Denk aan deze Naam wanneer je neerknielt.","The Most High","Der Allerhöchste","Le Très-Haut","El Altísimo","Yüce","Maha Tinggi","بلند و بالا","المتّصف بالعلوّ","42:4",false],
 ["الْكَبِير","Al-Kabīr","De Grote","Wat ons overweldigend groot lijkt, blijft klein vergeleken met de grootheid van Allah.","The Great","Der Große","Le Grand","El Grande","Büyük","Maha Besar","بہت بڑا","الذي له الكبرياء والعظمة","13:9",false],
 ["الْحَفِيظ","Al-Ḥafīẓ","De Bewaarder","Allah waakt over wat Hij geschapen heeft en kent elke daad die wij verrichten.","The Preserver","Der Bewahrer","Le Préservateur","El Preservador","Koruyup gözeten","Maha Menjaga","حفاظت کرنے والا","الذي يحفظ خلقه","11:57",false],
 ["الْمُقِيت","Al-Muqīt","De Onderhouder","Elk schepsel heeft nodig wat het in leven houdt. Allah schenkt die voeding en kracht.","The Sustainer","Der Ernährer","Le Nourricier","El Sustentador","Besleyip yaşatan","Maha Pemberi Kecukupan","روزی پہنچانے والا","الذي يوصل الأقوات إلى الخلق","4:85",false],
 ["الْحَسِيب","Al-Ḥasīb","De Afrekenaar","Allah kent de waarde van onze daden tot in detail. Bij Hem zoeken we ook voldoende steun.","The Reckoner","Der Abrechnende","Celui qui tient compte","El que pide cuentas","Hesaba çeken","Maha Membuat Perhitungan","حساب لینے والا","الذي يحاسب عباده ويكفيهم","4:86",false],
 ["الْجَلِيل","Al-Jalīl","De Majestueuze","Zijn majesteit verdient ontzag. Neem even de tijd om met aandacht tot Hem te spreken.","The Majestic","Der Majestätische","Le Majestueux","El Majestuoso","Celal sahibi","Maha Luhur","جلال والا","صاحب الجلال","55:78",true],
 ["الْكَرِيم","Al-Karīm","De Edelmoedige","Zijn vrijgevigheid reikt verder dan wat we verdienen of durven vragen.","The Generous","Der Großzügige","Le Généreux","El Generoso","Cömert","Maha Pemurah","کرم والا","كثير الخير والعطاء","82:6",false],
 ["الرَّقِيب","Ar-Raqīb","De Waakzame","Ook wanneer je alleen bent, weet Allah hoe je omgaat met wat je is toevertrouwd.","The Watchful","Der Wachsame","Le Vigilant","El Vigilante","Gözeten","Maha Mengawasi","نگرانی کرنے والا","المطّلع على أعمال العباد","4:1",false],
 ["الْمُجِيب","Al-Mujīb","Degene die antwoordt","Allah hoort de aanroeping van de smekende. Hoe en wanneer het antwoord komt, laten we aan Hem.","The Responsive","Der Erhörende","Celui qui répond","El que responde","Dualara karşılık veren","Maha Mengabulkan","دعا قبول کرنے والا","الذي يجيب الدعاء","11:61",false],
 ["الْوَاسِع","Al-Wāsiʿ","De Alomvattende","Zijn kennis en genade omvatten meer dan een mens zich kan voorstellen.","The All-Encompassing","Der Allumfassende","L’Immense","El que todo lo abarca","İlmi ve lütfu geniş","Maha Luas","وسعت والا","الذي وسع كل شيء علمًا ورحمة","2:115",false],
 ["الْحَكِيم","Al-Ḥakīm","De Alwijze","Allah handelt met wijsheid, ook wanneer wij het doel van een gebeurtenis nog niet begrijpen.","The All-Wise","Der Allweise","Le Sage","El Sabio","Hikmet sahibi","Maha Bijaksana","حکمت والا","الذي يضع الأمور في مواضعها","6:18",false],
 ["الْوَدُود","Al-Wadūd","De Liefdevolle","Deze Naam herinnert aan de liefde van Allah. Vraag Hem om liefde voor wat Hem behaagt.","The Most Loving","Der Liebevolle","Le Tout-Aimant","El Amoroso","Çok seven","Maha Mencintai","بہت محبت کرنے والا","الذي يحبّ عباده الصالحين","85:14",false],
 ["الْمَجِيد","Al-Majīd","De Glorierijke","Zijn lof en luister kennen geen grens. Deze Naam klinkt ook in de zegenbede in het gebed.","The Glorious","Der Glorreiche","Le Glorieux","El Glorioso","Şanı yüce","Maha Mulia","بزرگی والا","صاحب المجد العظيم","11:73",false],
 ["الْبَاعِث","Al-Bāʿith","Degene die opwekt","Allah zal de mensen na hun dood weer opwekken. Dat geeft gewicht aan onze keuzes van vandaag.","The Resurrector","Der Auferweckende","Celui qui ressuscite","El Resucitador","Dirilten","Maha Membangkitkan","دوبارہ اٹھانے والا","الذي يبعث الموتى","22:7",true],
 ["الشَّهِيد","Ash-Shahīd","De Getuige","Zelfs als geen mens een onrecht heeft gezien, is Allah er getuige van.","The Witness","Der Zeuge","Le Témoin","El Testigo","Her şeye şahit","Maha Menyaksikan","گواہ","الذي لا يغيب عنه شيء","4:166",false],
 ["الْحَقّ","Al-Ḥaqq","De Waarheid","Zijn bestaan is werkelijk en Zijn belofte is waar. Deze Naam nodigt uit tot oprechtheid.","The Truth","Die Wahrheit","La Vérité","La Verdad","Mutlak hak","Maha Benar","برحق","الثابت الذي لا شك في وجوده","22:6",false],
 ["الْوَكِيل","Al-Wakīl","De Vertrouwde","Doe wat binnen je vermogen ligt en vertrouw de uitkomst aan Allah toe.","The Trustee","Der Sachwalter","Le Garant","El Protector","Kendisine güvenilen","Maha Mengurus","کارساز","الذي تُفوّض إليه الأمور","6:102",false],
 ["الْقَوِيّ","Al-Qawiyy","De Sterke","Onze kracht raakt soms op. Zijn kracht kent geen zwakte of vermoeidheid.","The Strong","Der Starke","Le Fort","El Fuerte","Güçlü","Maha Kuat","قوت والا","تامّ القوة","22:74",false],
 ["الْمَتِين","Al-Matīn","De Onwrikbare","Zijn kracht blijft volmaakt en neemt door niets af.","The Firm","Der Unerschütterliche","L’Inébranlable","El Firme","Sarsılmaz güç sahibi","Maha Kokoh","نہایت مضبوط","شديد القوة الذي لا يضعف","51:58",false],
 ["الْوَلِيّ","Al-Waliyy","De Beschermende Vriend","Allah schenkt leiding en bescherming. Bij Hem mag je nabijheid en hulp zoeken.","The Protecting Friend","Der beschützende Freund","L’Allié protecteur","El Protector cercano","Dost ve koruyucu","Maha Melindungi","حامی و مددگار","الذي يتولّى عباده المؤمنين","42:28",false],
 ["الْحَمِيد","Al-Ḥamīd","De Lofwaardige","Hij verdient lof om wie Hij is en om wat Hij schenkt. Sta hier eens bij stil wanneer je alḥamdulillāh zegt.","The Praiseworthy","Der Lobenswerte","Le Digne de louange","El Digno de alabanza","Övgüye layık","Maha Terpuji","تعریف کے لائق","المستحقّ للحمد","42:28",false],
 ["الْمُحْصِي","Al-Muḥṣī","Degene die alles telt","Wat voor ons ontelbaar is, kent Allah tot in het kleinste detail.","The Enumerator","Der alles Zählende","Celui qui dénombre tout","El que todo lo enumera","Her şeyi sayan","Maha Menghitung","ہر چیز شمار کرنے والا","الذي أحصى كل شيء","36:12",true],
 ["الْمُبْدِئ","Al-Mubdiʾ","De Eerste Schepper","Allah brengt de schepping voor het eerst tot bestaan. Lees ook de volgende Naam, Al-Muʿīd.","The Originator","Der Urheber","L’Initiateur","El Iniciador","İlk yaratan","Maha Memulai","پہلی بار پیدا کرنے والا","الذي بدأ الخلق","85:13",true],
 ["الْمُعِيد","Al-Muʿīd","Degene die opnieuw schept","Wie de schepping de eerste keer voortbrengt, kan haar ook opnieuw tot leven brengen.","The Restorer","Der Wiedererschaffende","Celui qui renouvelle la création","El que vuelve a crear","Yeniden yaratan","Maha Mengembalikan","دوبارہ پیدا کرنے والا","الذي يعيد الخلق بعد الموت","85:13",true],
 ["الْمُحْيِي","Al-Muḥyī","De Gever van leven","Een sprietje groen na een lange droogte herinnert aan Degene die leven schenkt.","The Giver of Life","Der Lebensspender","Celui qui donne la vie","El que da vida","Hayat veren","Maha Menghidupkan","زندگی دینے والا","الذي يهب الحياة","30:50",false],
 ["الْمُمِيت","Al-Mumīt","Degene die doet sterven","Het einde van ons leven ligt bij Allah. Deze Naam nodigt uit de tijd die we hebben goed te benutten.","The One who causes death","Der den Tod bestimmt","Celui qui donne la mort","El que da la muerte","Ölümü veren","Maha Mematikan","موت دینے والا","الذي يقدّر الموت","30:40",true],
 ["الْحَيّ","Al-Ḥayy","De Levende","Zijn leven heeft geen begin of einde. Hij is nooit afhankelijk van rust of slaap.","The Ever-Living","Der Ewiglebende","Le Vivant","El Viviente","Daima diri","Maha Hidup","ہمیشہ زندہ","الذي لا يموت","2:255",false],
 ["الْقَيُّوم","Al-Qayyūm","De Instandhouder","Alles is van Hem afhankelijk, terwijl Hij zelf niets nodig heeft. Deze Naam staat naast Al-Ḥayy in het Troonvers.","The Self-Sustaining","Der alles Erhaltende","Celui qui subsiste par Lui-même","El Sustentador de todo","Her şeyi ayakta tutan","Maha Berdiri Sendiri","سب کو قائم رکھنے والا","القائم بنفسه المقيم لغيره","2:255",false],
 ["الْوَاجِد","Al-Wājid","Degene die niets ontbeert","Niets wat Hij wil, ontbreekt Hem. Onze eigen afhankelijkheid wordt duidelijk als we deze Naam overdenken.","The One who lacks nothing","Dem nichts fehlt","Celui à qui rien ne manque","Aquel a quien nada falta","Hiçbir eksiği olmayan","Yang Tak Kekurangan","جسے کوئی کمی نہیں","الذي لا يفتقر إلى شيء","35:15",true],
 ["الْمَاجِد","Al-Mājid","Degene vol luister","De lange ā onderscheidt deze uitspraak van Al-Majīd. Beide Namen wijzen op Zijn verheven eer.","The Noble","Der Edle","Le Très Noble","El Noble","Şeref sahibi","Maha Terhormat","شان والا","ذو المجد والكرم","11:73",true],
 ["الْوَاحِد","Al-Wāḥid","De Ene","In Zijn heerschappij heeft Allah geen deelgenoot. Onze aanbidding komt Hem alleen toe.","The One","Der Eine","L’Unique","El Uno","Bir olan","Maha Tunggal","ایک","الذي لا شريك له","13:16",false],
 ["الْأَحَد","Al-Aḥad","De Unieke","In het eerste vers van soera Al-Ikhlāṣ klinkt deze Naam. Niemand is gelijk aan Hem.","The Unique","Der Einzigartige","Le Seul","El Único","Eşi olmayan","Maha Esa","یکتا","الذي لا مثيل له","112:1",false],
 ["الصَّمَد","Aṣ-Ṣamad","De Onafhankelijke","Iedereen heeft Hem nodig en kan zich met een vraag tot Hem wenden. Hij heeft zelf niemand nodig.","The Eternal Refuge","Der Unabhängige","Le Refuge absolu","El Refugio eterno","Her şeyin muhtaç olduğu","Tempat Bergantung","بے نیاز","الذي تقصده الخلائق في حاجاتها","112:2",false],
 ["الْقَادِر","Al-Qādir","De Machtige","Allah is bij machte te doen wat Hij wil. Onze beperkingen gelden niet voor Hem.","The Capable","Der Mächtige","Le Puissant","El Capaz","Gücü yeten","Maha Mampu","قدرت والا","الذي يقدر على كل شيء","6:65",false],
 ["الْمُقْتَدِر","Al-Muqtadir","De Volkomen Machtige","Deze Naam benadrukt de volheid van Zijn macht over alles wat bestaat.","The All-Powerful","Der Allgewaltige","Le Tout-Puissant","El Omnipotente","Kudreti sonsuz","Maha Berkuasa","کامل قدرت والا","كامل القدرة","54:55",false],
 ["الْمُقَدِّم","Al-Muqaddim","Degene die voorrang geeft","Hij kan iets naar voren brengen of iemand voorrang geven. Lees deze Naam samen met Al-Muʾakhkhir.","The One who advances","Der Voranstellende","Celui qui avance","El que adelanta","Öne alan","Maha Mendahulukan","آگے کرنے والا","الذي يقدّم ما يشاء بحكمة","16:71",true],
 ["الْمُؤَخِّر","Al-Muʾakhkhir","Degene die uitstelt","Allah kan uitstellen wat wij graag meteen zouden zien. Wat later komt, is Hem niet ontgaan.","The One who delays","Der Aufschiebende","Celui qui retarde","El que aplaza","Geri bırakan","Maha Mengakhirkan","پیچھے کرنے والا","الذي يؤخّر ما يشاء بحكمة","16:61",true],
 ["الْأَوَّل","Al-Awwal","De Eerste","Vóór Hem was er niets. Zijn bestaan is niet afhankelijk van een begin in de tijd.","The First","Der Erste","Le Premier","El Primero","İlk","Maha Awal","سب سے پہلے","الذي ليس قبله شيء","57:3",false],
 ["الْآخِر","Al-Ākhir","De Laatste","Hij blijft wanneer alles wat wij kennen tot een einde komt.","The Last","Der Letzte","Le Dernier","El Último","Son","Maha Akhir","سب سے آخر","الذي ليس بعده شيء","57:3",false],
 ["الظَّاهِر","Aẓ-Ẓāhir","De Manifeste","De tekenen van Zijn macht zijn zichtbaar in de schepping. Lees de vier Namen samen in soera Al-Ḥadīd.","The Manifest","Der Offenbare","L’Apparent","El Manifiesto","Varlığı apaçık","Maha Nyata","ظاہر","الذي ليس فوقه شيء","57:3",false],
 ["الْبَاطِن","Al-Bāṭin","De Verborgene","Onze zintuigen kunnen Hem niet omvatten. Zelfs het meest verborgene is bij Hem bekend.","The Hidden","Der Verborgene","Le Caché","El Oculto","Zâtı gizli","Maha Tersembunyi","پوشیدہ","الذي ليس دونه شيء","57:3",false],
 ["الْوَالِي","Al-Wālī","De Bestuurder","De ordening van de schepping en al haar aangelegenheden vallen onder Zijn bestuur.","The Governor","Der Lenker","Le Gouverneur","El Gobernante","Kâinatı yöneten","Maha Memerintah","انتظام فرمانے والا","المدبّر لأمر الخلق","10:3",true],
 ["الْمُتَعَالِي","Al-Mutaʿālī","De Hoogverhevene","Allah is boven elke tekortkoming verheven. Onze beschrijvingen kunnen Zijn grootheid niet omvatten.","The Exalted","Der Hocherhabene","Le Très Élevé","El Exaltado","En yüce","Maha Tinggi","بلند مرتبہ","المتنزّه عن كل نقص وتعالى عن الشبيه","13:9",false],
 ["الْبَرّ","Al-Barr","De Weldoener","Zijn goedheid bereikt ons in talloze vormen. Welke alledaagse gunst merkte je vandaag op?","The Benevolent","Der Gütige","Le Bienfaisant","El Bondadoso","İyilik sahibi","Maha Baik","بہت احسان کرنے والا","كثير الإحسان","52:28",false],
 ["التَّوَّاب","At-Tawwāb","De Aanvaarder van berouw","Allah opent de weg om terug te keren en aanvaardt oprecht berouw.","The Accepter of Repentance","Der die Reue annimmt","Celui qui accepte le repentir","El que acepta el arrepentimiento","Tövbeleri kabul eden","Maha Penerima Tobat","توبہ قبول کرنے والا","الذي يوفّق للتوبة ويقبلها","2:37",false],
 ["الْمُنْتَقِم","Al-Muntaqim","Degene die vergeldt","Allah kan onrecht vergelden. Het uiteindelijke oordeel over mensen komt Hem toe.","The One who exacts justice","Der Vergeltende","Celui qui rétribue","El que retribuye","Adaletle karşılık veren","Maha Pemberi Balasan","بدلہ دینے والا","الذي يعاقب الظالمين بعدله","32:22",true],
 ["الْعَفُوّ","Al-ʿAfuww","De Kwijtscheldende","We kunnen Hem vragen onze misstappen uit te wissen. Welke fout van een ander kun jij loslaten?","The Pardoner","Der Verzeihende","Celui qui efface les fautes","El que borra las faltas","Affeden","Maha Pemaaf","معاف فرمانے والا","الذي يمحو السيئات","4:149",false],
 ["الرَّؤُوف","Ar-Raʾūf","De Zeer Milde","Zijn tederheid en mededogen geven hoop aan wie zich zwak en kwetsbaar voelt.","The Most Kind","Der Mitleidsvolle","Le Très Clément","El Muy Compasivo","Çok şefkatli","Maha Belas Kasih","نہایت شفیق","شديد الرأفة بعباده","9:117",false],
 ["مَالِكُ الْمُلْك","Mālik al-Mulk","De Bezitter van alle heerschappij","Gezag kan worden gegeven en weer worden weggenomen. De heerschappij behoort aan Allah.","Master of All Dominion","Herr aller Herrschaft","Maître de la souveraineté","Dueño de la soberanía","Mülkün mutlak sahibi","Pemilik Seluruh Kerajaan","بادشاہی کا مالک","الذي بيده كل سلطان","3:26",false],
 ["ذُو الْجَلَالِ وَالْإِكْرَام","Dhū al-Jalāli wa-l-Ikrām","De Bezitter van majesteit en eer","In deze Naam komen ontzag voor Zijn majesteit en dankbaarheid voor Zijn edelmoedigheid samen.","Lord of Majesty and Honour","Herr der Majestät und Ehre","Détenteur de la majesté et de la générosité","Señor de majestad y honor","Celal ve ikram sahibi","Pemilik Keagungan dan Kemuliaan","جلال اور اکرام والا","صاحب العظمة والفضل","55:27",false],
 ["الْمُقْسِط","Al-Muqsiṭ","De Rechtbrenger","Allah geeft ieder zijn recht. Dat herinnert ons eraan eerlijk te zijn, ook tegenover iemand die we niet mogen.","The Equitable","Der gerecht Handelnde","L’Équitable","El Equitativo","Adaleti sağlayan","Maha Adil","انصاف کرنے والا","الذي يقيم العدل","3:18",true],
 ["الْجَامِع","Al-Jāmiʿ","De Verzamelaar","Allah zal de mensen bijeenbrengen op de Dag van de Opstanding.","The Gatherer","Der Versammelnde","Celui qui rassemble","El Reunidor","Toplayan","Maha Mengumpulkan","جمع کرنے والا","الذي يجمع الخلق يوم القيامة","3:9",false],
 ["الْغَنِيّ","Al-Ghaniyy","De Zelfgenoegzame","Onze aanbidding voegt niets toe aan Zijn rijkdom. Wijzelf hebben Hem nodig.","The Self-Sufficient","Der Unbedürftige","Celui qui se suffit à Lui-même","El Autosuficiente","Hiçbir şeye muhtaç olmayan","Maha Kaya","بے نیاز","الذي لا يحتاج إلى أحد","35:15",false],
 ["الْمُغْنِي","Al-Mughnī","Degene die verrijkt","Allah kan voldoende schenken om onafhankelijk te worden van wat anderen bezitten.","The Enricher","Der reich Machende","Celui qui enrichit","El Enriquecedor","Zengin eden","Maha Pemberi Kekayaan","غنی کرنے والا","الذي يغني من يشاء","53:48",true],
 ["الْمَانِع","Al-Māniʿ","Degene die tegenhoudt","Allah kan iets tegenhouden waar wij naar verlangen. Wij kennen niet altijd de wijsheid daarachter.","The Preventer","Der Verhindernde","Celui qui empêche","El que impide","Engelleyen","Maha Mencegah","روکنے والا","الذي يمنع بحكمته","35:2",true],
 ["الضَّارّ","Aḍ-Ḍārr","Degene die tegenspoed toelaat","Lees deze Naam samen met An-Nāfiʿ. Ook in tegenspoed zoeken wij bij Allah bescherming.","The One who can bring adversity","Der Bedrängnis zulässt","Celui qui permet l’épreuve","El que permite la adversidad","Sıkıntıyı takdir eden","Yang Menetapkan Mudarat","تکلیف پر قادر","الذي لا يقع ضرر إلا بإذنه","10:107",true],
 ["النَّافِع","An-Nāfiʿ","De Schenker van baat","Wij gebruiken de middelen die we hebben en vragen Allah om er iets goeds uit voort te laten komen.","The Giver of Benefit","Der Nutzen Schenkende","Celui qui accorde le bien","El que da beneficio","Fayda veren","Maha Pemberi Manfaat","نفع دینے والا","الذي بيده النفع","10:107",true],
 ["النُّور","An-Nūr","Het Licht","Het Lichtvers in soera An-Nūr nodigt uit stil te staan bij het licht en de leiding van Allah.","The Light","Das Licht","La Lumière","La Luz","Nur","Maha Cahaya","نور","نور السماوات والأرض","24:35",false],
 ["الْهَادِي","Al-Hādī","De Gids","Wanneer we in Al-Fātiḥah om de rechte weg vragen, vragen we Allah om Zijn leiding.","The Guide","Der Rechtleitende","Le Guide","El Guía","Hidayet veren","Maha Pemberi Petunjuk","ہدایت دینے والا","الذي يرشد إلى الحق","25:31",false],
 ["الْبَدِيع","Al-Badīʿ","De Schepper zonder voorbeeld","Hij bracht de hemelen en de aarde voort zonder een eerder voorbeeld nodig te hebben.","The Incomparable Originator","Der unvergleichliche Schöpfer","Le Créateur sans modèle","El Creador sin modelo","Örneksiz yaratan","Maha Pencipta Tanpa Contoh","بے مثال پیدا کرنے والا","الذي أبدع الخلق بلا مثال سابق","2:117",false],
 ["الْبَاقِي","Al-Bāqī","De Blijvende","Alles wat we om ons heen zien, is vergankelijk. Allah blijft.","The Everlasting","Der Bleibende","L’Éternel","El Perdurable","Bâki olan","Maha Kekal","ہمیشہ باقی رہنے والا","الذي لا يزول","55:27",true],
 ["الْوَارِث","Al-Wārith","De Erfgenaam","Wat wij tijdelijk bezitten, blijft uiteindelijk aan Allah. Hoe zorg je voor wat je nu in handen hebt?","The Inheritor","Der Erbe","L’Héritier","El Heredero","Her şeyin vârisi","Maha Pewaris","وارث","الذي يبقى بعد فناء الخلق","15:23",true],
 ["الرَّشِيد","Ar-Rashīd","De Wijze Leidsman","Hij wijst de weg naar wat juist is. Vraag om inzicht wanneer je voor een moeilijke keuze staat.","The Guide to Right Conduct","Der Wegweiser","Le Guide vers la droiture","El Guía hacia la rectitud","Doğru yolu gösteren","Maha Pembimbing","درست راہ دکھانے والا","الذي يرشد إلى الصواب","18:10",true],
 ["الصَّبُور","Aṣ-Ṣabūr","De Geduldige","Allah overhaast Zijn oordeel niet. Die gedachte nodigt uit zelf geduld te oefenen wanneer iemand een fout maakt.","The Patient","Der Geduldige","Le Patient","El Paciente","Sabır sahibi","Maha Sabar","بہت صبر والا","الذي لا يعجل بعقوبة العاصي","16:61",true]
];
const words={
 title:{"nl":"99 Namen van Allah","en":"99 Names of Allah","de":"99 Namen Allahs","fr":"99 Noms d’Allah","es":"99 nombres de Allah","tr":"Allah’ın 99 ismi","id":"99 Nama Allah","ar":"أسماء الله الحسنى","ur":"اللہ کے ۹۹ نام"},
 intro:{"nl":"Ontdek de Namen, hun betekenis en bronnen","en":"Explore the Names, meanings and sources","de":"Namen, Bedeutungen und Quellen entdecken","fr":"Découvrir les Noms, leur sens et les sources","es":"Explora los nombres, significados y fuentes","tr":"İsimleri, anlamlarını ve kaynakları keşfet","id":"Pelajari nama, arti dan sumbernya","ar":"تعرّف على الأسماء ومعانيها ومصادرها","ur":"نام، معنی اور ماخذ جانیں"},
 gate:{"nl":"Lichtpoort","en":"Gate of light","de":"Lichttor","fr":"Porte de lumière","es":"Puerta de luz","tr":"Işık kapısı","id":"Gerbang cahaya","ar":"بوابة النور","ur":"روشنی کا دروازہ"},
 rose:{"nl":"Roosvenster","en":"Rose window","de":"Rosette","fr":"Rosace","es":"Rosetón","tr":"Gül pencere","id":"Jendela mawar","ar":"الوردة المزخرفة","ur":"گل نقش"},
 stars:{"nl":"Sterrenhemel","en":"Night sky","de":"Sternenhimmel","fr":"Ciel étoilé","es":"Cielo estrellado","tr":"Yıldızlı gökyüzü","id":"Langit berbintang","ar":"سماء النجوم","ur":"تاروں بھرا آسمان"},
 gallery:{"nl":"Namenbibliotheek","en":"Name gallery","de":"Namensgalerie","fr":"Galerie des Noms","es":"Galería de nombres","tr":"İsimler galerisi","id":"Galeri nama","ar":"معرض الأسماء","ur":"ناموں کی فہرست"},
 study:{"nl":"Leerkaarten","en":"Flashcards","de":"Lernkarten","fr":"Cartes mémoire","es":"Tarjetas de estudio","tr":"Çalışma kartları","id":"Kartu belajar","ar":"بطاقات التعلم","ur":"مطالعے کے کارڈ"},
 layout:{"nl":"Kaartweergave","en":"Card view","de":"Kartenansicht","fr":"Affichage","es":"Vista de la tarjeta","tr":"Kart görünümü","id":"Tampilan kartu","ar":"عرض البطاقة","ur":"کارڈ کا انداز"},
 all:{"nl":"Alle namen","en":"All names","de":"Alle Namen","fr":"Tous les noms","es":"Todos los nombres","tr":"Tüm isimler","id":"Semua nama","ar":"كل الأسماء","ur":"تمام نام"},
 saved:{"nl":"Favorieten","en":"Favourites","de":"Favoriten","fr":"Favoris","es":"Favoritos","tr":"Favoriler","id":"Favorit","ar":"المفضلة","ur":"پسندیدہ"},
 learned:{"nl":"Geleerd","en":"Learned","de":"Gelernt","fr":"Appris","es":"Aprendidos","tr":"Öğrendim","id":"Dipelajari","ar":"تم حفظها","ur":"یاد کر لیے"},
 mark:{"nl":"Deze ken ik","en":"I know this","de":"Kann ich","fr":"Je connais ce nom","es":"Ya lo sé","tr":"Bunu biliyorum","id":"Sudah hafal","ar":"حفظت هذا الاسم","ur":"یہ یاد ہے"},
 again:{"nl":"Nog oefenen","en":"Practise again","de":"Noch üben","fr":"À revoir","es":"Seguir practicando","tr":"Tekrar çalış","id":"Latih lagi","ar":"أراجع لاحقًا","ur":"دوبارہ مشق"},
 reveal:{"nl":"Toon betekenis","en":"Reveal meaning","de":"Bedeutung zeigen","fr":"Afficher le sens","es":"Ver significado","tr":"Anlamı göster","id":"Lihat arti","ar":"أظهر المعنى","ur":"معنی دکھائیں"},
 question:{"nl":"Weet je de betekenis?","en":"What does it mean?","de":"Was bedeutet der Name?","fr":"Que signifie ce Nom ?","es":"¿Qué significa?","tr":"Anlamını biliyor musun?","id":"Apa artinya?","ar":"ما معنى هذا الاسم؟","ur":"کیا آپ معنی جانتے ہیں؟"},
 search:{"nl":"Naam of betekenis zoeken","en":"Search names or meanings","de":"Name oder Bedeutung suchen","fr":"Nom ou sens","es":"Buscar nombre o significado","tr":"İsim veya anlam ara","id":"Cari nama atau arti","ar":"ابحث بالاسم أو المعنى","ur":"نام یا معنی تلاش کریں"},
 none:{"nl":"Geen namen gevonden","en":"No names found","de":"Keine Namen gefunden","fr":"Aucun nom trouvé","es":"Sin resultados","tr":"İsim bulunamadı","id":"Nama tidak ditemukan","ar":"لا توجد نتائج","ur":"کوئی نام نہیں ملا"},
 prev:{"nl":"Vorige","en":"Previous","de":"Zurück","fr":"Précédent","es":"Anterior","tr":"Önceki","id":"Sebelumnya","ar":"السابق","ur":"پچھلا"},
 next:{"nl":"Volgende","en":"Next","de":"Weiter","fr":"Suivant","es":"Siguiente","tr":"Sonraki","id":"Berikutnya","ar":"التالي","ur":"اگلا"},
 source:{"nl":"Bronnen en toelichting","en":"Sources and notes","de":"Quellen und Hinweise","fr":"Sources et notes","es":"Fuentes y notas","tr":"Kaynaklar ve notlar","id":"Sumber dan catatan","ar":"المصادر والتوضيح","ur":"حوالے اور وضاحت"},
 related:{"nl":"Ter verdieping","en":"For reflection","de":"Zur Vertiefung","fr":"Pour approfondir","es":"Para profundizar","tr":"Tefekkür için","id":"Untuk direnungkan","ar":"للتدبر","ur":"غور و فکر کے لیے"},
 quran:{"nl":"Koran","en":"Quran","de":"Koran","fr":"Coran","es":"Corán","tr":"Kur’an","id":"Al-Qur'an","ar":"القرآن","ur":"قرآن"},
 note:{"nl":"De hadith noemt het aantal. Dit is een gangbare leerreeks. Opsommingen verschillen en een vertaling benadert de betekenis.","en":"The hadith mentions the number. This is a traditional study list. Lists differ and translations approximate the meaning.","de":"Der Hadith nennt die Anzahl. Die Lernlisten unterscheiden sich. Übersetzungen geben den Sinn näherungsweise wieder.","fr":"Le hadith précise le nombre. Cette liste traditionnelle peut varier. Le sens traduit reste approximatif.","es":"El hadiz indica el número. Las listas tradicionales varían y la traducción es aproximada.","tr":"Hadis sayıyı bildirir. Geleneksel listeler değişebilir. Çeviri anlamı yaklaşık olarak aktarır.","id":"Hadis menyebut jumlahnya. Daftar tradisional beragam dan terjemahan hanya mendekati makna.","ar":"يذكر الحديث العدد. هذه قائمة تعليمية شائعة وقد تختلف القوائم والترجمة تقريب للمعنى.","ur":"حدیث میں تعداد ہے۔ روایتی فہرستوں میں فرق ہے اور ترجمہ مفہوم کی ایک کوشش ہے۔"},
 reflect:{"nl":"Om bij stil te staan","en":"Reflection","de":"Zum Nachdenken","fr":"Réflexion","es":"Para reflexionar","tr":"Tefekkür","id":"Renungan","ar":"للتأمل","ur":"غور و فکر"},
 prompt:{"nl":"Hoe zou je deze Naam in je eigen woorden uitleggen?","en":"How would you explain this Name in your own words?","de":"Wie würdest du diesen Namen erklären?","fr":"Comment expliquerais-tu ce Nom avec tes mots ?","es":"¿Cómo explicarías este nombre con tus palabras?","tr":"Bu ismi kendi sözlerinle nasıl açıklarsın?","id":"Bagaimana kamu menjelaskan nama ini dengan kata-katamu sendiri?","ar":"كيف تشرح هذا الاسم بكلماتك؟","ur":"آپ اس نام کو اپنے الفاظ میں کیسے سمجھائیں گے؟"},
 close:{"nl":"Sluiten","en":"Close","de":"Schließen","fr":"Fermer","es":"Cerrar","tr":"Kapat","id":"Tutup","ar":"إغلاق","ur":"بند کریں"},
 day:{"nl":"Naam van vandaag","en":"Name of the day","de":"Name des Tages","fr":"Nom du jour","es":"Nombre del día","tr":"Günün ismi","id":"Nama hari ini","ar":"اسم اليوم","ur":"آج کا نام"},
 favorite:{"nl":"Favoriet","en":"Favourite","de":"Favorit","fr":"Favori","es":"Favorito","tr":"Favori","id":"Favorit","ar":"مفضلة","ur":"پسندیدہ"},
 explain:{"nl":"Uitleg","en":"Explanation","de":"Erklärung","fr":"Explication","es":"Explicación","tr":"Açıklama","id":"Penjelasan","ar":"الشرح","ur":"وضاحت"}
};
export const namesCSS=`
:host([data-nh-names-bronze]) .module-head[data-banner="33"]:not([data-art])::before,
:host([data-nh-names-bronze]) .module-head[data-banner="33"]:not([data-art])::after{filter:grayscale(1) sepia(.5)}
.an{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;line-height:1.55;container-type:inline-size;overflow-wrap:anywhere;--an-ground:var(--nh-names-bg,var(--nh-art-bg));--an-ink:var(--nh-names-ink,var(--nh-art-ink));--an-gold:var(--nh-names-gold,var(--nh-art-gold));--an-edge:var(--nh-line);--an-surface:var(--nh-soft)}
.an [hidden]{display:none!important}.an h3,.an p{margin:0}.an a{color:var(--nh-primary-ink)}.an a:focus-visible,.an button:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.an button{font:inherit;font-weight:600;cursor:pointer;color:inherit;line-height:1.3}
.an-scene{position:relative;display:grid;place-items:center;isolation:isolate;overflow:hidden;border-radius:16px;aspect-ratio:1.88;color:var(--an-ink);background:radial-gradient(ellipse at 50% 50%,var(--nh-names-light,var(--nh-art-light)),var(--an-ground) 69%,var(--nh-names-shade,var(--nh-art-shade)))}
.an-scene[data-scene=gate]::before,.an-scene[data-scene=stars]::before{content:"";position:absolute;inset:0;background:var(--an-ground) var(--garden-img) center 72%/cover;background-blend-mode:luminosity;z-index:-3;opacity:.5}
.an-scene[data-scene=gate]::after{content:"";position:absolute;inset:0;z-index:-2;background:radial-gradient(ellipse 52% 64% at 50% 43%,var(--an-ground) 7%,color-mix(in srgb,var(--an-ground) 93%,transparent) 39%,transparent 86%)}
.an-art{position:absolute;inset:0;width:100%;height:100%;z-index:-1;color:color-mix(in srgb,var(--an-gold) 73%,var(--an-ink))}
.an-center{display:grid;justify-items:center;place-content:center;line-height:1.1;max-width:70%;text-align:center;gap:clamp(3px,1cqw,10px)}
.an-arabic{font-family:"Traditional Arabic","Noto Naskh Arabic","Geeza Pro","Segoe UI",Tahoma,serif!important;letter-spacing:normal!important;font-weight:500;white-space:nowrap;line-height:1.55}
.an-center .an-arabic{font-size:clamp(27px,11cqw,92px);color:var(--an-ink);text-shadow:0 2px 9px var(--an-ground)}
.an-center .an-latin{font:400 clamp(14px,4.2cqw,34px)/1.2 Georgia,serif;letter-spacing:.01em}
.an-scene[data-scene=rose] .an-art{transform:scaleX(1.25)}
.an-scene[data-scene=rose] .an-center{max-width:34%;grid-template-columns:minmax(0,1fr)}
.an-scene[data-scene=rose] .an-center .an-arabic{font-size:clamp(20px,7.6cqw,70px)}
.an-scene[data-scene=rose] .an-center.an-wide{max-width:31%;gap:2px}
.an-scene[data-scene=rose] .an-center.an-wide .an-latin{max-width:100%;text-wrap:balance;line-height:1.04}
.an-scene[data-scene=rose] .an-latin{font-size:clamp(13px,3.2cqw,27px)}
.an-center.an-wide .an-arabic{font-size:clamp(17px,5.6cqw,53px)}
.an-scene[data-scene=rose] .an-center.an-wide .an-arabic{font-size:clamp(14px,4cqw,33px);white-space:normal;line-height:1.38;text-wrap:balance}
.an-center.an-wide .an-latin{font-size:clamp(11px,2.4cqw,22px)}
.an-actions,.an-step,.an-top,.an-mark,.an-links,.an-tabs{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.an .an-top{justify-content:space-between;font-size:13px;color:var(--nh-muted)}
.an .an-actions{flex-wrap:nowrap;justify-content:space-between}
.an .an-step{flex-wrap:nowrap;gap:8px;font-variant-numeric:tabular-nums}
.an .btn{min-height:44px;padding:9px 13px;border-radius:12px;white-space:normal;overflow-wrap:anywhere;min-width:0;font-size:14px}
.an :is(.an-step,.an-mark) button,.an .an-fav{min-width:44px;min-height:44px;display:grid;place-items:center;border:1px solid var(--an-edge);background:transparent;border-radius:50%;padding:0}
.an .an-step button{font-size:22px}
.an .an-fav{font-size:22px;line-height:1;color:var(--nh-accent-ink)}
:host([dir=rtl]) .an-step button{transform:rotate(180deg)}
.an .an-fav[aria-pressed=true]{background:var(--an-surface);color:var(--nh-accent-ink)}
.an .an-text{display:grid;gap:8px;padding:1px 3px}
.an-text h3{font:400 clamp(23px,5cqw,32px)/1.2 Georgia,serif;color:var(--nh-text)}
.an .an-text p{font-size:16px;line-height:1.62}
.an .an-divider{height:4px;background:var(--an-surface);border-radius:8px;overflow:hidden}
.an-divider>span{display:block;background:var(--nh-primary-ink);height:100%;border-radius:8px}
.an .an-links{gap:9px 17px;font-size:13px}
.an .an-links a{text-decoration-thickness:1px;text-underline-offset:3px}
.an .an-mark{justify-content:space-between;font-size:13px}
.an .an-mark button{display:inline-flex;border-radius:13px;padding:10px 15px;gap:4px}
.an details{font-size:13px;border-top:1px solid var(--an-edge);padding-top:10px}
.an summary{font-weight:600;cursor:pointer;color:var(--nh-primary-ink);padding-block:3px}
.an details p{margin-block:8px}
.an .an-grid{display:grid;gap:7px;grid-template-columns:repeat(3,minmax(0,1fr))}
.an-grid button{background:linear-gradient(170deg,var(--nh-names-light,var(--nh-art-light)),var(--an-ground));color:var(--an-ink);border:1px solid var(--an-edge);border-radius:55% 55% 12px 12px / 40% 40% 12px 12px;display:grid;padding:12px 3px 9px;justify-items:center;gap:3px;grid-template-rows:auto 1fr auto;align-items:center}
.an-grid button[aria-pressed=true]{outline:2px solid var(--an-ink);outline-offset:1px;background:var(--nh-names-action,var(--nh-action));color:var(--nh-names-on-action,var(--nh-on-action))}
.an-grid .an-arabic{font-size:clamp(18px,4.8cqw,41px)}
.an-grid .an-wide .an-arabic{white-space:normal;font-size:clamp(16px,3.4cqw,33px)}
.an-grid .an-latin{font-size:clamp(11px,2.45cqw,17px)}
.an-grid small{font-size:11px;font-weight:400}
.an .an-library{max-height:345px;overscroll-behavior:contain;overflow-y:auto;scrollbar-width:thin}
.an-library button{display:grid;align-items:center;grid-template-columns:32px 1fr minmax(0,36%);gap:8px;text-align:start;width:100%;min-height:62px;padding:9px 6px;border:0;border-bottom:1px solid var(--an-edge);background:none}
.an-library button[aria-pressed=true],.an-library button:hover{background:var(--an-surface)}
.an-library small{display:block;font-weight:400;color:var(--nh-muted);margin-top:4px}
.an-library .an-arabic{white-space:normal;text-align:right;font-size:23px}
.an input{width:100%;min-width:0;font-size:16px}
.an .an-tabs button{font-size:13px;padding:8px 11px;flex:1}
.an-views{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,127px),1fr));gap:10px}
.an-views button{min-width:0;align-content:start;overflow-wrap:anywhere}
.an-views button>:first-child{min-height:0;max-height:120px;overflow:hidden}
.an-zoom{min-width:0}.an-zoom summary{cursor:pointer;min-height:44px;padding-block:12px}
.an-views button{width:100%;text-align:center;display:grid;gap:8px;border:1px solid var(--an-edge);border-radius:18px;padding:7px 7px 12px;background:transparent;container-type:inline-size}
.an-views button[aria-pressed=true]{outline:2px solid var(--nh-primary-ink);background:var(--an-surface)}
.an-views .an-grid{gap:3px}.an-views .an-grid span{background:var(--nh-names-bg,var(--nh-art-bg));color:var(--an-ink);border-radius:50% 50% 6px 6px;font-size:13px;overflow:hidden}
.an-views .an-grid{grid-auto-rows:minmax(28px,1fr);grid-template-columns:repeat(3,minmax(0,1fr))}
.an .an-study{text-align:center;display:grid;gap:14px;justify-items:center;padding:11px}
@container(max-width:425px){
 .an .an-scene{aspect-ratio:1.51}
 .an-scene[data-scene=rose] .an-art{transform:scaleX(1.34)}
 .an-scene[data-scene=rose] .an-center.an-wide{max-width:33%}
 .an-scene[data-scene=stars] .an-center.an-wide{max-width:36%;gap:2px}
 .an-scene[data-scene=stars] .an-center.an-wide .an-arabic{white-space:normal;line-height:1.35;text-wrap:balance}.an .an-actions{gap:6px}.an .an-step{gap:5px;font-size:13px}
 .an .btn{font-size:13px;padding-inline:9px}.an .an-step button,.an .an-fav{min-width:42px}
 .an .an-grid{gap:6px}.an .an-grid .an-arabic{white-space:normal}.an .an-text p{font-size:15px}
}
@container(max-width:315px){.an .an-actions{flex-wrap:wrap}.an:not([data-names-options]) .an-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
const views=['gate','rose','stars','gallery','study'];
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const wheel=(n,fn)=>seq(n,i=>`<g transform="rotate(${360*i/n})">${fn(i)}</g>`);
const turn=(x,y,n,art,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${n})">${art}</g>`;
const dot=(x,y,r,fill='currentColor')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="none"/>`;
const spark='<path d="M0 -8Q.9 -1 6 0Q.9 1 0 8Q-.9 1 -6 0Q-.9 -1 0 -8" fill="currentColor" stroke="none"/>';
const petal=`<path d="M0 0Q-16 -9 0 -27Q16 -9 0 0Z" fill="var(--an-ground)"/><path d="M0 -4Q-7 -10 0 -19Q7 -10 0 -4Z" fill="currentColor" opacity=".63"/>`;
const flower=wheel(8,()=>petal)+dot(0,0,6)+dot(0,0,3,'var(--an-ground)');
const arc=`<path d="M-50 30 Q-50 -9 0 -37Q50 -9 50 30" />`;
const lamp=(x,h,s)=>`<path d="M${x} 0v${h}"/>`+turn(x,h,s,`<path d="M0 0V10M-11 20Q-11 12 0 9Q11 12 11 20L14 23 10 27 9 47 12 50 0 61 -12 50 -9 47 -10 27 -14 23Z" fill="var(--an-ground)"/><path d="M-10 20H10M-10 26H10M-9 47H9M-12 50H12M0 61v9"/><path d="M-7 29L0 25 7 29V44L0 48 -7 44Z" fill="currentColor" opacity=".33"/>${dot(0,6,2)}${dot(0,68,2)}${turn(0,37,1,spark)}`);
const frond=`<path d="M0 0C14 -53 100 -36 66 -4C41 17 20 -28 58 -24M18 -25Q50 -51 78 -34T119 -47M76 -25Q96 -32 137 -14"/><g fill="currentColor" stroke="none"><path d="M6 -14Q-9 -27 4 -46Q17 -34 6 -14M86 -31Q83 -45 63 -50Q76 -34 86 -31M97 -24Q131 -39 135 -29Q116 -17 97 -24M120 -17Q135 -17 150 0Q130 0 120 -17"/></g>`+turn(48,-14,.51,flower)+turn(101,-35,.31,flower);
const gild=(x,y,g)=>turn(x,y,1,g)+turn(720-x,y,1,`<g transform="scale(-1 1)">${g}</g>`);
const arch=d=>`M${102+d} 380V205C${102+d} 99 230 ${76+d} 310 ${45+d}Q345 ${35+d} 360 ${15+d}Q375 ${35+d} 410 ${45+d}C490 ${76+d} ${618-d} 99 ${618-d} 205V380`;
const gate=()=>`<path fill="var(--an-ground)" fill-opacity=".72" fill-rule="evenodd" d="M0 0H720V380H0Z${arch(-9)}Z"/>
 <path d="${arch(-4)} ${arch(13)}" stroke-width="1.5"/><path d="${arch(4)}" stroke-dasharray=".1 8" stroke-linecap="round" stroke-width="3"/>
 ${gild(0,0,lamp(51,50,1.45)+lamp(122,18,.72)+turn(12,304,1.45,frond,-68)+turn(15,340,1.1,frond,-68)+turn(157,60,.76,frond,2))}
 ${turn(360,79,.87,flower)}${turn(360,310,1.4,spark)}<path d="M257 310H334M386 310H463"/>`;
const rose=()=>turn(360,190,1,`
 <g opacity=".44">${wheel(24,i=>`<path d="M-23 -190Q-44 -256 0 -327Q44 -256 23 -190M0 -203V-321"/>${turn(0,-232,.58,flower,i*6)}`)}</g>
 ${wheel(16,i=>`<path d="M0 -109Q-21 -146 -7 -176L0 -195 7 -176Q21 -146 0 -109" fill="${i%2?'var(--an-ground)':'currentColor'}" fill-opacity="${i%2?1:.24}"/><path d="M0 -129Q-13 -147 0 -175Q13 -147 0 -129" fill="var(--an-ground)"/>${turn(0,-154,.76,spark)}${dot(0,-181,2)}`)}
 ${[112,116,123,185,203,295].map(r=>`<circle r="${r}" ${r===116?'stroke-dasharray="1 5" stroke-width="3"':''}/>`).join('')}
 <circle r="110" fill="var(--an-ground)" fill-opacity=".8"/>
 ${turn(0,-86,.77,spark)}${turn(0,86,.77,spark)}`)+gild(0,0,turn(0,76,1,frond,-3)+turn(0,305,1,frond,25));
function sky(n){
 // A ring of 99 points with the selected position highlighted.
 const stars=seq(118,i=>turn((i*179+4)%720,(i*i*31+29)%343,.18+(i%6)/13,i%7?dot(0,0,2):spark));
 const horizon=seq(22,i=>`<path d="M${i*35} 381v-${28+i*43%49}q17 -34 34 0V381" fill="currentColor" opacity=".14"/>`);
 return `<g opacity=".7">${stars}</g>${horizon}
  ${turn(360,190,1,`<circle r="150" fill="var(--an-ground)" fill-opacity=".77"/><circle r="157"/><circle r="181" opacity=".4"/>
   ${wheel(99,i=>i===n-1?turn(0,-169,1.7,spark):dot(0,-169,i%3?1.6:3))}
   <path transform="translate(0 ${n===85||n===84?-20:0})" d="M-16 -112A22 22 0 1 0 15 -85A19 19 0 1 1 -16 -112" fill="currentColor"/>${turn(0,108,1,spark)}`)}
  ${gild(0,0,`<path d="M12 133L68 95L130 126L110 202L160 241L54 289L21 226L68 95"/>${[[12,133],[68,95],[130,126],[110,202],[160,241],[54,289],[21,226]].map(([x,y])=>turn(x,y,.9,spark)).join('')}`)}`;
}
function pageArt(){
 return `<rect x="22" y="21" width="676" height="338" rx="14"/><rect x="29" y="28" width="662" height="324" rx="11" stroke-dasharray="1 4"/>
 ${gild(0,0,turn(79,72,1.48,flower)+turn(69,320,1.8,flower)+turn(114,98,.92,frond)+turn(99,294,.92,frond,18)+turn(34,158,.85,frond,88))}
 ${turn(360,64,.77,flower)}<path d="M264 63H326M394 63H456"/>${turn(360,310,1.4,spark)}`;
}
function art(mode,n){
 const picture=mode==='rose'?rose():mode==='stars'?sky(n):mode==='study'?pageArt():gate();
 return `<svg class="an-art" aria-hidden="true" viewBox="0 0 720 380" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="1.28" stroke-linejoin="round">${picture}</svg>`;
}
const langIndex={nl:2,en:4,de:5,fr:6,es:7,tr:8,id:9,ar:11,ur:10};
function normalize(s){
 return s.normalize('NFKD').toLowerCase().replace(/[\p{M}ʿʾ’'\sـ-]/gu,'');
}
function numberOfDay(day){
 // Fixed first day avoids device-local offsets. No usage history or network query.
 return 1+((Math.floor(Date.parse(day)/86400000)%99)+99)%99;
}
export class DivineNames{
 constructor(panel){this.panel=panel;this.reset();}
 reset(){this.index=null;this.filter=null;this.show=false;}
 get p(){return this.panel.data.personal||{};}
 get lang(){return this.panel.locale||'nl';}
 get view(){return views.includes(this.p.names_view)?this.p.names_view:'gate';}
 get n(){return this.index||numberOfDay(this.panel.localDay(this.panel.now()));}
 wallName(day){
  const n=numberOfDay(day),row=names[n-1];
  return {number:n,arabic:row[0],latin:row[1],meaning:this.meaning(row)};
 }
 get stars(){return this.p.names_favorites||[];}
 get learned(){return this.p.names_learned||[];}
 t(k){return words[k][this.lang]||words[k].en;}
 meaning(row){return row[langIndex[this.lang]??4];}
 button(v,title,style='',pressed){
  return `<button type="button" class="btn ${style}" data-action="names" data-value="${v}"${pressed===undefined?'':` aria-pressed="${pressed}"`}>${this.t(title)}</button>`;
 }
 scene(mode,n,blind=false){
  const [ar,latin]=names[n-1];
  return `<div class="an-scene" data-scene="${mode}">${art(mode,n)}
    <div class="an-center ${n===85||n===84?'an-wide':''}">
     <bdi class="an-arabic" lang="ar" dir="rtl">${ar}</bdi>
     ${blind?'':`<bdi class="an-latin" dir="ltr">${latin}</bdi>`}
    </div></div>`;
 }
 gallery(preview=false){
  const first=preview?0:Math.floor((this.n-1)/9)*9;
  return `<div class="an-grid">${names.slice(first,first+9).map(([ar,latin],j)=>{
   const n=first+j+1;
   if(preview)return `<span class="an-arabic" lang="ar">${ar}</span>`;
   return `<button type="button" class="${n===85||n===84?'an-wide':''}" data-action="names" data-value="open-${n}" aria-pressed="${this.n===n}">
    <small>${String(n).padStart(2,'0')}${this.learned.includes(n)?' ✓':''}</small>
    <bdi class="an-arabic" lang="ar" dir="rtl">${ar}</bdi><bdi dir="ltr" class="an-latin">${latin}</bdi></button>`;
  }).join('')}</div>`;
 }
 settings(){
  return `<div data-names-options class="an" data-i18n-skip><h3>${this.t('layout')}</h3>
    <details class="an-zoom"><summary>${this.panel.menus.t('Voorbeeld')} · ${this.t(this.view)}</summary><div inert>${this.view==='gallery'?this.gallery(true):this.scene(this.view,[1,47,93,0,67][views.indexOf(this.view)],this.view==='study')}</div></details>
    <div class="an-views">${views.map((v,i)=>`<button type="button" data-action="names" data-value="view-${v}" aria-pressed="${this.view===v}">
     ${v==='gallery'?this.gallery(true):this.scene(v,[1,47,93,0,67][i],v==='study')}<span>${this.view===v?'✓ ':''}${this.t(v)}</span></button>`).join('')}</div></div>`;
 }
 library(){
  return `<div class="an-top"><strong>${this.t('all')} · 99</strong>${this.button('close','close')}</div>
    <input type="search" autocomplete="off" data-names-search aria-label="${this.t('search')}" placeholder="${this.t('search')}">
    <div class="an-tabs">${['all','saved','learned'].map(x=>this.button(x,x,x===this.filter?'primary':'',x===this.filter)).join('')}</div>
    <div class="an-library">${names.map((row,j)=>{
     const n=j+1,word=this.meaning(row);
     if(this.filter==='saved'&&!this.stars.includes(n)||this.filter==='learned'&&!this.learned.includes(n))return '';
     return `<button type="button" data-action="names" data-value="open-${n}" aria-pressed="${this.n===n}"><span>${n}</span>
       <span><bdi>${row[1]}</bdi>${this.stars.includes(n)?' ★':''}${this.learned.includes(n)?' ✓':''}<small>${word}</small></span><bdi class="an-arabic" dir="rtl" lang="ar">${row[0]}</bdi></button>`;
    }).join('')}<p data-empty hidden>${this.t('none')}</p></div>`;
 }
 search(input){
  const box=input.closest('[data-names]'),q=normalize(input.value);
  let count=0;
  for(const entry of box.querySelectorAll('.an-library button')){
   entry.hidden=!normalize(entry.textContent).includes(q);
   if(!entry.hidden)count++;
  }
  box.querySelector('[data-empty]').hidden=count>0;
 }
 reader(){
  const n=this.n,row=names[n-1],mode=this.view,blind=mode==='study'&&!this.show;
  const marked=this.stars.includes(n),known=this.learned.includes(n);
  const verse=row[12],contextual=row[13];
  const arrow=(v,ch)=>`<button type="button" data-action="names" data-value="${v}" aria-label="${this.t(v)}">${ch}</button>`;
  const scene=mode==='gallery'?this.gallery():this.scene(mode,n,blind);
  const explanation=this.lang==='nl'?`<p>${row[3]}</p>`:`<p>${this.t('prompt')}</p><details><summary>${this.t('explain')} · NL</summary><p dir="ltr" lang="nl">${row[3]}</p></details>`;
  const body=blind?`<div class="an-study"><strong>${this.t('question')}</strong>${this.button('reveal','reveal','primary')}</div>`:
    `<div class="an-text"><h3>${this.meaning(row)}</h3>${explanation}
      <div class="an-links"><a href="https://quran.com/${verse.replace(':','/')}" target="_blank" rel="noopener noreferrer">${contextual?this.t('related')+' · ':''}${this.t('quran')} <bdi>${verse}</bdi> ↗</a></div>
     </div>`;
  return `<div class="an-top"><span>${this.index?this.t(mode):this.t('day')}</span><span>${this.t('learned')} · <bdi>${this.learned.length} / 99</bdi></span></div>
    ${scene}
    <div class="an-actions"><div class="an-step">${arrow('prev','←')}<bdi>${String(n).padStart(2,'0')} / 99</bdi>${arrow('next','→')}</div>
      ${this.button('all','all')}<button type="button" class="an-fav" aria-label="${this.t('favorite')}" aria-pressed="${marked}" data-action="names" data-value="favorite">${marked?'★':'☆'}</button>
    </div>${body}
    <div class="an-divider"><span style="width:${this.learned.length/99*100}%"></span></div>
    <div class="an-mark">${blind?'':this.button('learn',known?'learned':'mark',known?'primary':'',known)}
    ${this.index?this.button('today','day'):''}${mode==='study'&&!blind?this.button('again','again'):''}</div>
    <details><summary>${this.t('source')}</summary><p>${this.t('note')}</p>
    <div class="an-links"><a href="https://quran.com/7/180" target="_blank" rel="noopener noreferrer">${this.t('quran')} <bdi>7:180</bdi> ↗</a>
    <a href="https://sunnah.com/bukhari:7392" target="_blank" rel="noopener noreferrer">Ṣaḥīḥ al-Bukhārī 7392 ↗</a>
    <a href="https://islamicapi.com/doc/asma-ul-husna/" target="_blank" rel="noopener noreferrer">IslamicAPI · Asmāʾ al-Ḥusnā ↗</a></div></details>`;
 }
 render(){
  return `<section class="an" data-names data-i18n-skip>${this.filter?this.library():this.reader()}</section>`;
 }
 async action(el,v){
  const options=el.closest('[data-names-options]');
  if(options){
   const view=v.slice(5);
   if(!v.startsWith('view-')||!views.includes(view))return;
   if(await this.panel.change('names_view',view,false)&&options.isConnected){
    this.show=false;
    options.outerHTML=this.settings();
    this.panel.shadowRoot.querySelector('[data-names-options] [aria-pressed=true]')?.focus({preventScroll:true});
   }
   return;
  }
  const box=el.closest('[data-names]');
  if(!box)return;
  const n=this.n;
  if(['all','saved','learned'].includes(v))this.filter=v;
  else if(v==='close')this.filter=null;
  else if(v==='reveal'||v==='again')this.show=v==='reveal';
  else if(v==='learn'||v==='favorite'){
   const action=v==='learn'?'names_learned':'names_favorites';
   if(!await this.panel.change(action,n,false)||!box.isConnected)return;
  }else{
   if(v==='today')this.index=null;
   else if(v==='prev'||v==='next'){
    const d=(this.view==='gallery'?9:1)*(v==='next'?1:-1);
    this.index=(n-1+d+99)%99+1;
   }else if(/^open-([1-9][0-9]?)$/.test(v))this.index=Number(v.slice(5));
   else return;
   this.show=false;this.filter=null;
  }
  box.innerHTML=this.filter?this.library():this.reader();
  if(this.filter)this.search(box.querySelector('input'));
  const focus=box.querySelector(`[data-value="${v}"]`)||box.querySelector('button');
  focus?.focus({preventScroll:true});
  if(v==='all')box.querySelector('input')?.focus({preventScroll:true});
 }
}
