# NoorHub · Bahasa Indonesia

## Yang baru di 1.0.11

- **Bayar melalui Langganan** — Setiap anggota keluarga dapat membuka Langganan di Home Assistant. Periksa jumlah dan perpanjangan di halaman pembayaran NoorHub. Mollie memproses pembayaran.
- **Bayar di perangkat lain** — Pindai kode QR pada kartu pembayaran dengan ponsel. Tautan berlaku 15 menit.
- **NoorHub Saya** — Jika langganan Mollie aktif, pemilik dapat menautkan akun Noormarket yang sudah ada melalui Langganan. Kode berlaku sepuluh menit. Lihat perangkat, pembayaran, dan perpanjangan di akun itu.
- **Lepaskan tautan akun** — Pemilik dapat melepas tautan akun di Langganan. Perpanjangan otomatis tetap berjalan seperti sebelumnya.
- **Layar keluarga bersama** — Di perangkat rumah yang telah disiapkan, halaman Selamat Datang dan Pengaturan menandai layar bersama. Pengelolaan terkunci lagi saat ditinggalkan.
- **Beberapa perangkat pribadi** — Di Pengelolaan, pasangkan ponsel dan tablet ke profil yang sama. Setelah PIN dibuat, tiap perangkat yang disetujui dapat membuka Pribadi dan waktu TV Anda. Pengelolaan memerlukan izin terpisah.
- **Pemulihan setelah mulai ulang** — Saat Komputer Mini dimulai ulang, aplikasi Home Assistant menunggu NoorHub dan profil Anda siap. Dasbor kembali secara otomatis.
- **Wall Display setelah pembaruan** — Tablet dapat memulihkan penghemat layar profil yang sama. NoorHub menunggu jika media sedang diputar, pratinjau terbuka, atau masukan belum disimpan.
- **Penggunaan modul** — Jika berbagi penggunaan aktif, semua profil dihitung secara bawaan, termasuk pada instalasi lama. Tiap modul dihitung sekali per instalasi per hari tanpa nama atau kode profil. Berbagi yang dinonaktifkan tetap nonaktif.
- **Hitung semua pengguna** — Pemilik dapat mematikannya di Nama dan privasi atau panduan penyiapan agar hanya penggunaan pemilik yang dihitung. Laporan bersama yang belum dikirim dihapus. Total sebelumnya dipertahankan.
- **Pasangkan aplikasi uji** — Pembaruan ini mendukung aplikasi uji NoorHub untuk Android dan iOS yang disediakan terpisah. Di rumah, gunakan kartu sambutan untuk aktivasi awal atau kode QR atau tautan untuk perangkat tambahan.
- **Lepaskan perangkat** — Di aplikasi uji, buka Pengaturan → Pribadi untuk melepas ponsel Anda. Tablet keluarga tetap dan perangkat pemulihan terakhir tetap terlindungi.
- **Ubah peran perangkat** — Saat pengelola beralih antara penggunaan bersama dan pribadi, aplikasi uji membuka dasbor baru saat terhubung. Jendela pribadi ditutup dan pemasangan tetap berlaku.
- **Kunci aplikasi** — Aktifkan kunci perangkat di bagian Pribadi pada aplikasi uji. Buka kembali setelah beralih aplikasi. Akses pengelolaan tetap memerlukan izin sendiri.
- **Tablet keluarga saat diisi daya** — Di bagian Pribadi aplikasi uji, pilih apakah layar keluarga lokal tetap menyala saat pengisian daya. Pengaturan biasa berlaku saat memakai baterai.
- **Hubungkan kembali** — Aplikasi uji pulih otomatis dari gangguan singkat di rumah. Jika gangguan berlanjut, lihat jadwal percobaan berikutnya atau coba lagi sendiri. Layar keluarga lokal tetap menampilkan jam.
- **Pengingat salat** — Di aplikasi uji, pilih lima atau sepuluh menit sebelumnya di Pribadi → Notifikasi. Pengingat ini awalnya nonaktif dan hanya bekerja saat aplikasi terbuka dengan jadwal salat terkini.
- **Langganan di aplikasi uji** — Kartu Langganan menampilkan paket dan modul. Hanya pemilik yang berwenang dapat menghentikan perpanjangan. Pembayaran dan kode diskon tidak tersedia di aplikasi uji.

## Instalasi

Sebagai administrator, buat cadangan terlebih dahulu. Instal NoorHub dari Marketplace, mulai ulang Home Assistant dan tambahkan NoorHub melalui Perangkat & layanan. Periksa waktu salat dan uji suara dengan volume rendah.

### Bagaimana cara memperbarui NoorHub?

Pembaruan yang tersedia muncul di kotak masuk pribadi Anda. Buat cadangan terlebih dahulu. Sebagai administrator, buka kunci pengelolaan NoorHub dan pasang pembaruan melalui Pesan atau Pengaturan. Konfirmasikan secara terpisah untuk memulai ulang Home Assistant.

## Paket langganan

Basic gratis. Plus dan Family berlaku untuk semua profil serumah.

### Basic · 17 modul gratis

- Waktu salat dan azan bersama
- Quran Studio dan Live Quran Radio
- 245 doa dan 85 zikir dalam delapan sesi
- Masjid Connect
- Mushaf

### Plus · 25 modul untuk semua profil

- Semua fitur Basic dan delapan modul tambahan
- Tahajjud dan Sunnah Fasting Planner
- Warna pilihan sendiri dan tema Signature
- 120 pelajaran dalam sembilan bahasa. Baca sumbernya, berlatih dan ulangi setelah satu dan tujuh hari.

### Family · 29 modul untuk semua profil

- Plus dan 4 modul keluarga tambahan
- Semua melihat waktu dan malam film.
- Kuis keluarga dengan 2.500 soal dalam sembilan bahasa

### Hanya di NoorHub

Di Home Assistant, buka NoorHub → Langganan dari profil mana pun. Pilih Plus atau Family bulanan atau tahunan. Periksa harga dan perpanjangan otomatis, lalu bayar melalui Mollie. Hanya pemilik Home Assistant yang dapat membatalkan setelah membuka kunci admin. Coba Plus atau Family selama 30 hari setelah verifikasi. Verifikasi iDEAL dikenakan €0,01. Periksa jumlah, tanggal debit pertama dan perpanjangan. Jika pembayaran tidak terbuka di aplikasi, salin tautan ke peramban. Pindai kode QR pada kartu pembayaran dengan ponsel. Tautan berlaku 15 menit. Pembayaran dan kode diskon tidak tersedia di aplikasi uji.

NoorHub mengaktifkan lisensi secara otomatis setelah pembayaran dikonfirmasi, termasuk saat perpanjangan. Anda tidak perlu memasukkan kode.

[Paket langganan](https://noorhubhome.com/id/#licenties)

## Semua modul

### Basic – termasuk

- **Perjalanan Salat** — Waktu salat, ikamah, hitung mundur, dan azan. Pilih favorit terpisah untuk Subuh dan salat lainnya.
- **Masjid Connect** — Temukan masjid, lihat jadwal hari ini, dan dengarkan siaran langsung. Pilih masjid per profil dan atur notifikasi serta pemutaran otomatis lewat ikon roda gigi. Di Masjid saya atur volume otomatis dan pemutaran speaker. Kosongkan agar volume tetap.
- **Radio Al-Qur'an Langsung** — Dengarkan tiga stasiun langsung dan lihat tilawah yang sedang dan akan diputar.
- **Mushaf** — Semua paket mendapat 13 edisi di Al-Qur’an. Balik halaman atau pilih surah. Pilih sembilan edisi Assabile di rak untuk halaman penuh dengan bingkai asli.
- **Studio Al-Qur'an** — Quran Studio memutar surah berikutnya dari qari yang sama.
- **99 Nama Allah** — Mulai Basic, cari nama, bunyi atau arti. Ayat tiap nama. Lima tampilan di ⚙. Favorit dan kartu belajar.
- **Hadis Harian** — Baca hadis harian dengan penjelasan dan rujukan sumber.
- **Kalender Islam** — Tanggal Hijriah dari MAWAQIT dan indikasi kalender; tanggal mendatang dapat berbeda menurut sumber dan wilayah.
- **Tasbih & Zikir** — Penghitung lokal dengan target pribadi dan riwayat opsional.
- **Adhkar** — Pilih dari 85 zikir dalam delapan sesi terpandu. Rekaman memerlukan koneksi internet.
- **Perpustakaan Doa** — Cari di antara 245 doa, periksa sumbernya, dan simpan favorit Anda.
- **Pengalaman Jumat** — Lihat waktu salat Jumat dan buka Al-Kahfi. Dengan Plus atau Family, Anda dapat menjadwalkan pemutaran tilawah otomatis.
- **Pusat Zakat** — Periksa tahun zakat secara cepat atau bertahap. Bandingkan nisab emas dan perak atau isi sendiri. Sembunyikan nominal. Data dihapus saat keluar.
- **Layar Dinding** — Pilih 11 tata letak dan hingga 67 widget per profil. Kontrol Live di pengaman layar. Ketuk untuk melihat tombol tutup. Salat berikutnya menampilkan jam dan menit di widget dan galeri. Di bawah satu jam hanya menit.
- **Ayat Hari Ini** — Kartu ayat Al-Qur'an dengan terjemahan dan tilawah.
- **Perpustakaan Hadis** — Cari berdasarkan topik, periksa sumber, dan simpan favorit.
- **Sedekah** — Pilih amal di taman sendiri atau bersama. Bunga harian tanpa nilai.

### Tambahan dengan Plus

- **Pusat Kendali Ramadan** — Ringkasan sahur dan iftar dengan alarm opsional yang dapat diatur.
- **Quran Journey** — Buat rencana membaca untuk Ramadan atau kapan saja sepanjang tahun.
- **Sirah** — Kisah hidup Nabi Muhammad ﷺ dalam 33 pelajaran.
- **Perencana Tahajud** — Atur alarm pada sepertiga malam terakhir, bahkan setelah 120 menit. Alarm hanya berbunyi sebelum Subuh.
- **Akademi Tahfiz** — Dengarkan, lafalkan dari hafalan, dan jadwalkan pengulangan berikutnya.
- **Perencana Puasa Sunah** — Rencanakan puasa sunah dan atur alarm sahur.
- **Alarm Al-Qur’an** — Bangun dengan ayat pilihan dan opsi volume yang naik bertahap.
- **Jalur Pembelajaran** — 120 pelajaran dalam sembilan bahasa. Baca sumbernya, berlatih dan ulangi setelah satu dan tujuh hari.

### Tambahan dengan Family

- **Waktu menonton TV** — Atur kode pribadi dan jatah waktu menonton harian untuk setiap anggota keluarga di TV yang kompatibel.
- **Kuis keluarga** — Kuis keluarga dengan 2.500 pertanyaan dalam sembilan bahasa.
- **NoorHub Kids** — NoorHub Kids menyediakan 155 pelajaran dan sepuluh ujian akhir. Terjemahan dan materi masih menunggu tinjauan independen.
- **Kompetisi Keluarga** — Pilih apakah ingin berpartisipasi dan lihat skor pada papan peringkat lokal.

[Panduan, koneksi dan lisensi](https://github.com/jelle2503/noorhub-ha#network-connections) · [NoorHub](https://noorhubhome.com/id/)
