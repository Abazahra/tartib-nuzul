# Tartib Nuzul
Buka index.html atau jalankan python -m http.server 3000. Tidak perlu build. Penanda memakai localStorage per browser dan alamat situs.

## Katalog Supabase
Proyek Tartib Nuzul Qur’an sudah aktif. Jangan jalankan ulang migrasi pada proyek ini.

### Untuk instalasi baru
Gunakan proyek yang telah dipilih pemilik. Cek dahulu bahwa tabel public.tartib_surah belum ada. Jalankan berkas supabase/migrations lewat SQL Editor sekali. Hanya katalog yang bisa dibaca publik. Isikan URL proyek dan publishable key ke config.js. Jangan gunakan secret atau service_role. Pastikan Data API aktif dan public diekspos. Muat ulang dan cek label Katalog Supabase di bawah halaman. Jika koneksi gagal aplikasi memakai data.js.

## Catatan redaksi
114 surah, 86 Makkiyah dan 28 Madaniyah, total 6.236 ayat menurut lampiran. Hanya 12 entri mempunyai uraian khusus. Teks generik otomatis tidak dipakai. Urutan dan riwayat perlu pemeriksaan ahli beserta edisi, halaman dan nomor hadis sebelum publikasi. Perbarui data.js jika mengubah katalog daring agar salinan lokal tetap sesuai.

## Kandungan pokok surah
Kolom study dan salinan lokal study.js memakai nomor mushaf. Sebanyak 102 entri yang sebelumnya tanpa kajian kini dilengkapi ringkasan tematik dan ibrah. Dua belas uraian lama di kolom notes tetap utuh. Poin dan ibrah dari lampiran kedua dicocokkan dengan isi surah, termasuk Al-Ikhlas yang pada lampiran memiliki indeks berbeda. Ringkasan adalah bahan belajar dan perlu telaah pakar. Catatan pribadi disimpan hanya di localStorage berdasarkan nomor mushaf.

Berkas ayat-*.js berisi 799 ayat unik untuk 350 poin. Rentang ayat dipisah tanda hubung dan kelompok terpisah menggunakan koma. Sumber [quran-json 3.1.2](https://cdn.jsdelivr.net/npm/quran-json@3.1.2/dist/quran_id.json) oleh Risan Bagja Pradana, terjemahan Indonesia Kementerian Agama RI melalui QuranEnc. Teks Arab utuh, penanda nomor catatan kaki terjemahan dihilangkan. Kumpulan ayat pilihan ini menggunakan [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Jika mengubah referensi, sertakan ayat yang dirujuk di berkas ayat dan perbarui kedua salinan study.

## Pola kajian untuk semua surah
Seluruh 114 surah kini memuat delapan bagian yang sama. Pada versi ini, riwayat.js menambahkan rujukan dan materi kajian ke data.js menurut nomor mushaf. Kolom notes di Supabase menyimpan gabungannya. Migrasi riwayat menjaga kunci dari 12 uraian awal. Aplikasi menggabungkan practice dengan lessons sebagai ibrah.

Filter Latar khusus menandai uraian tentang latar ayat atau peristiwa tertentu. Kategori ini bukan penilaian kesahihan. Saat memeriksa sumber, bedakan peristiwa pemicu, suasana turunnya ayat, tafsir sahabat, praktik membaca dan hubungan tematik. Munasabah mengikuti urutan situs. Tema Arab merupakan judul redaksi, bukan ayat.

Rujukan bernomor merangkum [Sahih al-Bukhari](https://github.com/fawazahmed0/hadith-api/blob/1/editions/eng-bukhari.min.json) dan [Jami’ at-Tirmidzi](https://github.com/fawazahmed0/hadith-api/blob/1/editions/eng-tirmidhi.min.json) dan ditautkan ke Sunnah.com. Harap periksa matan, jalur riwayat dan derajatnya dengan ahli sebelum mengutip ringkasan sebagai dasar pengajaran.

Jalankan `node tests/catalog.cjs` dari akar repositori untuk menguji kelengkapan data lokal.

## Nama, tema, dan kandungan
Setelah tema berharakat, bagian kesembilan yang ditambahkan pada tiap kajian menjelaskan nama surah dan mengajak pembaca menelusuri hubungan tematiknya. notes.nameStudy memuat origin (kaitan nama), reflection (tadabur redaksi), dan refs (ayat terkait menurut nomor mushaf). Tadabur tidak menetapkan satu-satunya alasan penamaan. Sebanyak 1.171 ayat unik disertakan dalam berkas ayat-*.js untuk seluruh pembahasan. Rujukan baru memakai sumber dan lisensi yang sama. Nama dan harakat masih dapat ditinjau oleh ahli bahasa dan tafsir.

## V10.8 (edisi kajian untuk peninjauan pengguna) — Jejak Wahyu

Arah studi: tarbiyah (iman, ilmu, akhlak), ibadah (penghambaan, zikir, salat,
tawakal), dan perjuangan (keteguhan, tanggung jawab, keadilan, rahmat dan
perdamaian) bukan tiga bab terpisah. Setiap kajian menghubungkan ketiganya
melalui kandungan ayat dan jembatan menuju tema berikutnya. Fath tidak
direduksi menjadi penguasaan wilayah; falah tidak baru muncul setelah Fathu
Makkah (lihat 87:14–15, 23:1–11 dan 59:9). QS 25:32 menjadi dasar pembacaan wahyu bertahap.

- `history.js` menyimpan lapisan lokal menurut nomor mushaf: enam fase,
  33 tonggak berbukti ayat/riwayat; dua puluh enam jembatan tematik awal sesuai urutan
  katalog; dan dua puluh lima draf kajian mendalam, mencakup 444 ayat: Al-‘Alaq
  (96:1–19), Al-Qalam (68:1–52), Al-Muzzammil (73:1–20), Al-Muddatsir
  (74:1–56), Al-Fatihah (1:1–7), Al-Masad (111:1–5), At-Takwir (81:1–29),
  Al-A‘la (87:1–19), Al-Lail (92:1–21), Al-Fajr (89:1–30),
  Adh-Dhuha (93:1–11), Asy-Syarh (94:1–8), Al-‘Ashr (103:1–3),
  Al-‘Adiyat (100:1–11), Al-Kautsar (108:1–3), At-Takatsur (102:1–8),
  Al-Ma‘un (107:1–7), Al-Kafirun (109:1–6), Al-Fil (105:1–5),
  Al-Falaq (113:1–5), An-Nas (114:1–6), Al-Ikhlas (112:1–4),
  An-Najm (53:1–62), ‘Abasa (80:1–42), dan Al-Qadr (97:1–5).
  Tonggak baru menghubungkan contoh amal Abu Bakar, pengajaran Al-A‘la
  sebelum kedatangan Nabi di Madinah, dan penggunaan Al-A‘la serta Al-Lail
  dalam pembinaan Madinah; semuanya dibedakan dari sebab turun.
  V10.4 menambahkan adzan di Madinah dan nasihat Salman kepada Abu Darda
  sebagai contoh penerapan tematik, bukan riwayat sebab turun.
  V10.5 menambahkan sedekah Abu Talha, pembagian kurban saat kesulitan,
  dan pengajaran tentang nikmat pada jamuan Ansar (bukan sebab turun ketiga surah).
  Ketiga kajian menandai ikhtilaf Makkiyah–Madaniyah; riwayat turunnya
  Al-Kautsar (Muslim 400a) dibedakan dari praktik pembacaan At-Takatsur (2958a).
  V10.6 menghubungkan pesan awal Madinah (at-Tirmidzi 2485), hubungan Asma
  dengan ibunya (Bukhari 3183), serta ingatan peristiwa gajah pada Hudaibiyah
  (Bukhari 2731–2732) dan Fathu Makkah (Muslim 1355a), bukan sebab turun.
  Ikhtilaf Makkiyah–Madaniyah Al-Ma‘un dan sifat retrospektif Al-Fil dicatat.
  V10.7 menambahkan kecintaan imam Quba kepada Al-Ikhlas (at-Tirmidzi 2901),
  kebiasaan membaca tiga surah sebelum tidur (Bukhari 5017, tanpa tanggal pasti),
  dan pembacaan surah perlindungan pada sakit terakhir Nabi (Bukhari 4439).
  Ikhtilaf periode ketiga surah dicatat; Muslim 814a adalah laporan nuzul
  tanpa tanggal kalender/lokasi, sedangkan at-Tirmidzi 3364–3365 tentang
  pertanyaan nasab Rabb dibahas sebagai riwayat daif menurut Darussalam,
  dengan catatan at-Tirmidzi mengunggulkan jalur mursal. Praktik ibadah tidak
  dianggap sebagai sebab turun; tidak ada dasar menuduh orang melakukan sihir.
  V10.8 menerangkan amanah wahyu dan sujud An-Najm (Bukhari 4862–4863, 1072;
  Muslim 177a), koreksi prioritas dakwah dan peran Ibn Ummi Maktum
  (at-Tirmidzi 3331, Bukhari 3925, 617), serta qiyam dan i‘tikaf hingga akhir
  hayat (Bukhari 1901, 2017, 2020, 2026). Ikhtilaf periode Al-Qadr dicatat,
  dibedakan malam turunnya Al-Qur’an dari waktu turunnya surah itu sendiri.
  Publikasi ini untuk peninjauan pengguna, bukan pengesahan akademik.
- `history-ui.js` menyediakan peta perjalanan dan alur tema yang terhubung
  ke kajian surah. Enam fase merupakan kerangka editorial, bukan urutan
  penanggalan mutlak. Tombol sejarah tidak mengubah pilihan filter pengguna.
- Untuk dua puluh lima surah tersebut, lapisan baru menggantikan tampilan keterangan waktu, sebab
  turun, dan hubungan tematik yang terlalu umum; data asal tetap utuh.
  Tidak ada migrasi database; materi sejarah sama pada mode Supabase dan lokal.
- Bagian kajian mendalam mencakup semua ayat secara kelompok, dengan rujukan
  langsung ke sumber digital dan tautan bacaan lengkap. Teks ayat yang telah
  ada dalam katalog tetap tersedia offline; tautan sumber eksternal perlu internet.
- Status: draf redaksi dengan pengecekan sumber digital, bukan pengesahan ahli.
  Asy-Syams masih berupa jembatan tema; 89 surah secara keseluruhan
  belum memiliki kajian sejarah mendalam V10.8.
  Belum dilakukan pemeriksaan silang edisi cetak, halaman kitab, seluruh jalur
  periwayatan, maupun kronologi seluruh kelompok ayat.

### Standar untuk setiap kajian berikutnya

1. Pisahkan nomor tartib nuzul surah dari kronologi kelompok ayat. Bila tanggal
   atau lokasi tidak terbukti, nyatakan terbuka. Catat ikhtilaf tanpa memaksakan
   satu kronologi.
2. Kaitkan situasi Rasulullah, sahabat, dan masyarakat hanya sejauh yang
   didukung sumber. Pisahkan sebab turun khusus, suasana, tafsir sahabat,
   peristiwa yang diceritakan kembali, praktik pembacaan, dan munasabah redaksi.
3. Kelompokkan seluruh ayat, jelaskan konteks, tafsir, bahasa, tarbiyah–ibadah–
   perjuangan dalam satu alur, dan keterbatasan kesimpulan. Tunjukkan tema
   sebelumnya dan berikutnya dengan rujukan, tanpa menyamakan kaitan tematik
   dengan kronologi pasti.
4. Rujukan dicatat dengan judul, bab/ayat atau nomor hadis, tautan, dan catatan
   kekuatan bukti. Untuk sumber kitab lengkap tambahkan edisi/jilid/halaman
   setelah diverifikasi langsung; jangan mengarang informasi bibliografis.
5. Telaah ahli sebelum dianggap edisi ilmiah final. Jangan mengisi kekosongan
   sejarah dengan narasi otomatis atau spekulasi.
6. Kembangkan fase awal berikutnya: Asy-Syams, Al-Buruj, At-Tin;
   kemudian lanjut per kelompok surah dan fase sejarah.

### Memperbarui perangkat yang masih V9

V10.8.1 adalah revisi teknis pembaruan PWA; kajian V10.8 tidak berubah. Jika
masih melihat V9, buka `perbarui.html` pada alamat aplikasi yang sama saat
online, lalu pilih **Perbarui sekarang**. Halaman pembaruan sengaja tidak
disimpan dalam cache sehingga dapat dijangkau dari versi lama. Service worker
baru menyelesaikan pengunduhan aset sebelum menerima perintah aktivasi. Setelah
status berhasil, pilih **Buka Tartib Nuzul**. Jika tidak berhasil, jangan hapus
data situs: penanda dan catatan pribadi tersimpan di localStorage, bukan cache
aset. Database Supabase dan isi kajian tidak diubah.

### Pengujian

Jalankan dari akar repositori:
```sh
node tests/catalog.cjs
node tests/history.cjs
node tests/history-ui.cjs
```

Uji tambahan pada Chromium dengan Playwright (jika browser tersedia):
```sh
CHROMIUM_PATH=/path/to/chromium node tests/history-browser.cjs
```
Uji browser memakai server lokal dan menyimulasikan respons Supabase; tidak
menyentuh basis data asli. Uji simulasi DOM bukan pengganti uji tata letak
dan service worker di browser nyata.

## V10.9 dan V10.10 — lanjutan Jejak Wahyu

- V10.9: Asy-Syams (15 ayat), penyucian jiwa dan amanah sosial; 183
  ringkasan rujukan berbahasa Indonesia, dengan tautan sumber masing-masing.
- V10.10: Al-Buruj (22 ayat) lengkap secara kelompok kajian, hubungan
  keteguhan iman dengan perlindungan korban, solidaritas sesudah hijrah,
  bacaan dalam ibadah rutin dan tanggung jawab setelah Fath. Riwayat Khabbab
  (Bukhari 3612), persaudaraan (Bukhari 3780), pencegahan kezaliman
  (Bukhari 6952) dan bacaan salat (Tirmidzi 307, hasan) tidak dijadikan
  penetapan sebab turun. Ayat 16:106 menjadi pengingat batas paksaan.
- Total: 27 draf kajian mendalam (481 ayat), 28 jembatan tema termasuk
  At-Tin sebagai calon kajian berikutnya, 6 fase, 37 tonggak, 195 rujukan
  dengan ringkasan makna Indonesia (bukan terjemahan lengkap).
- Katalog 114 surah dan data pribadi lokal dipertahankan. Uji otomatis
  meliputi pembaruan V9 dan V10.9 ke V10.10, termasuk saat jendela lama
  masih terbuka, penanda, catatan, pengecekan ulang dan pembacaan offline.
  Materi kajian masih memerlukan telaah ahli.

## V10.11 — At-Tin dan kesinambungan keadilan hingga Fath

- Pendalaman 8 ayat dalam lima kelompok: kesinambungan risalah, martabat
  penciptaan, ikhtilaf asfala safilin, iman dan amal saleh, serta hisab dan
  keadilan. Penafsiran usia renta tidak menjadi penilaian kualitas iman.
- Bukhari 767 (bacaan Isya ketika safar), Muslim 2564c (hati dan amal),
  Bukhari 2996 (pahala amal ketika berhalangan), QS 4:135 dan Bukhari 4304
  (keadilan tanpa standar ganda pada Fathu Makkah) menjadi jembatan
  pendidikan, bukan penetapan sebab turun. Rujukan baru 14, berbahasa
  Indonesia atau dengan ringkasan makna dalam bahasa Indonesia.
- Total 28 kajian mendalam (489 ayat), 29 jembatan tema termasuk Quraisy
  sebagai kajian berikutnya, 6 fase, 39 tonggak, 209 ringkasan rujukan.
- Versi lama dipertahankan dalam cadangan. Uji regresi mencakup 114 surah,
  catatan/penanda, mode offline, dan jalur pembaruan dari V9, V10.9, V10.10.
  Kajian tetap berupa draf untuk telaah ahli.

## V10.12 — Quraisy: tauhid, penghidupan, keamanan dan falah

- Pendalaman seluruh empat ayat: ilaf dan hubungan sosial, perjalanan niaga
  dan amanah, penghambaan kepada Rabb Ka‘bah, serta pangan dan rasa aman.
- Tafsir dan hadis dibedakan dari sebab turun; 18 rujukan baru dengan
  ringkasan Indonesia atau terjemahan yang ditautkan. Peristiwa Madinah
  dan Fath adalah jembatan penerapan, bukan asbabun nuzul surah.
- Memperluas tonggak persaudaraan Muhajirin–Ansar dengan ikhtiar ekonomi;
  menambah dua tonggak tentang doa kesejahteraan Madinah dan tauhid saat
  Fathu Makkah. Al-Hasyr 59:9 menghubungkan solidaritas dengan falah.
- Total 29 kajian mendalam (493 ayat), 30 jembatan tema termasuk
  Al-Qari’ah sebagai calon kajian berikutnya, 6 fase, 41 tonggak dan
  227 ringkasan rujukan. Katalog 114 surah tetap utuh.
- Cadangan V10.11; regresi pembaruan V9, V10.9, V10.10, V10.11,
  catatan, penanda, mode offline. Materi masih memerlukan telaah ahli.

## V10.13 — Al-Qari’ah: hisab, amal, akhlak dan rahmat

- Pendalaman 11 ayat dalam empat kelompok: pembukaan hari akhir,
  rapuhnya kekuatan dunia, berat timbangan, serta pertanggungjawaban dan
  tobat. Ukuran falah bukan angka pahala atau keberhasilan dunia saja.
- 23 rujukan baru, termasuk tafsir, Muslim 223 dan 1017a, Tirmidzi 2002,
  Bukhari 6406 dan 6463, Muslim 2581 serta 1218a. Terjemahan Indonesia
  ditautkan jika tersedia; seluruh rujukan disertai ringkasan Indonesia.
- Dua tonggak baru: kepedulian kepada kaum Mudhar dan amanah perlindungan
  hak pada Haji Wada; riwayat tersebut merupakan jembatan tematik,
  bukan sebab turun atau bukti pembacaan Al-Qari’ah. Tetap menekankan
  rahmat Allah, tobat, akhlak dan penghormatan hak sesama.
- Total 30 kajian mendalam (504 ayat), 31 jembatan termasuk Al-Qiyamah
  sebagai calon kajian berikutnya, 6 fase, 43 tonggak, 250 rujukan.
- Cadangan V10.12, katalog 114 surah, pembaruan dari V9, V10.9,
  V10.10, V10.11, V10.12, catatan/penanda dan mode offline.
  Draf kajian masih memerlukan telaah ahli.

### V10.14 — Al-Qiyamah (nuzul ke-31)
- Pendalaman seluruh 40 ayat dalam tujuh kelompok: muhasabah, pertanggungjawaban, menyimak wahyu, prioritas akhirat, keterbatasan hidup, salat, dan tujuan penciptaan; 31 dari 114 surah, 544 ayat.
- Bukhari 5, 4929 dan Muslim 448a adalah riwayat konteks khusus QS 75:16–19; bukan asbabun nuzul seluruh surah. Murajaah Ramadan, kejujuran Ka‘b bin Malik, dan penjagaan wahyu hingga akhir hayat dijelaskan sebagai kesinambungan tematik, bukan sebab turun.
- 286 rujukan dengan ringkasan Indonesia (36 baru); 46 tonggak dalam enam fase, 32 jembatan tematik hingga Al-Humazah. Sumber digital baru diperiksa; belum ditelaah ahli. Ringkasan bukan terjemahan lengkap.
- Katalog, catatan dan penanda dipertahankan. Cache rilis 10.14; validasi browser mencakup peralihan dari V9, V10.9–V10.13 termasuk offline dan jendela lama yang masih terbuka. Cadangan: `backup/v10.13-sebelum-v10.14`.

### V10.15 — Al-Humazah dan Al-Mursalat (nuzul ke-32 dan ke-33)
- Dua surah dengan 59 ayat (11 kelompok), total 33 dari 114 surah dan 603 ayat; 326 rujukan dengan ringkasan Indonesia (40 baru), 51 tonggak dalam 6 fase, 34 jembatan tema hingga Qaf.
- Al-Humazah: konteks celaan di Makkah, tak ada penetapan tunggal asbabun nuzul; adab lisan, harta, kehormatan dan pemenuhan hak. Al-Mursalat: riwayat penerimaan wahyu di Mina (Bukhari 1830, 4934), perbedaan tafsir awal dan ayat 48, pemanfaatan nikmat, hari keputusan, serta bacaan Magrib akhir risalah (Bukhari 763, 4429).
- Sumber baru diperiksa; ringkasan Indonesia bukan terjemahan lengkap seluruh kitab. Kajian belum ditelaah ahli. Hubungan sejarah kemudian dibedakan dari konteks turunnya wahyu.
- Katalog, penyimpanan catatan/penanda, dan mode offline tidak diubah; cache 10.15. Cadangan `backup/v10.14-sebelum-v10.15`. Validasi migrasi versi V9, V10.9–V10.14.
