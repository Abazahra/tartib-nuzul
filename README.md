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
