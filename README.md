# Tartib Nuzul
Buka index.html atau jalankan python -m http.server 3000. Tidak perlu build. Penanda memakai localStorage per browser dan alamat situs.

## Katalog Supabase
Proyek Tartib Nuzul Qur’an sudah aktif. Jangan jalankan ulang migrasi pada proyek ini.

### Untuk instalasi baru
Gunakan proyek yang telah dipilih pemilik. Cek dahulu bahwa tabel public.tartib_surah belum ada. Jalankan berkas supabase/migrations lewat SQL Editor sekali. Hanya katalog yang bisa dibaca publik. Isikan URL proyek dan publishable key ke config.js. Jangan gunakan secret atau service_role. Pastikan Data API aktif dan public diekspos. Muat ulang dan cek label Katalog Supabase di bawah halaman. Jika koneksi gagal aplikasi memakai data.js.

## Catatan redaksi
114 surah, 86 Makkiyah dan 28 Madaniyah, total 6.236 ayat menurut lampiran. Hanya 12 entri mempunyai uraian khusus. Teks generik otomatis tidak dipakai. Urutan dan riwayat perlu pemeriksaan ahli beserta edisi, halaman dan nomor hadis sebelum publikasi. Perbarui data.js jika mengubah katalog daring agar salinan lokal tetap sesuai.
