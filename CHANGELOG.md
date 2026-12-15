# Catatan rilis

## 1.3.0

- **Urutan:** ikon urut di Hari ini dan Statistik (Urutanku, Nama A–Z, Streak tertinggi, Skor tertinggi, Belum selesai dulu), pilihan diingat. "Atur urutan sendiri" dengan seret atau panah keyboard, tersimpan di data (`order`).
- **Statistik lebih ringkas:** ringkasan jadi cincin skor, tiga angka, dan batang tren; kartu kebiasaan memakai chip level, bilah tipis, dan satu baris angka.
- **Ikon:** Bagikan streak, Tutup, Batal, Unduh, Salin, dan Ubah lagi memakai ikon (nama aksesibel tetap).
- **Gerak halus:** tekan, centang, sheet, menu, cincin, dan batang. Mati dengan `prefers-reduced-motion`.
- **Pengingat lewat kalender:** berkas .ics kini memuat alarm (VALARM) tepat di waktu pengingat, dan catatan di Pengaturan menjelaskan caranya. Kartu Bagikan dirapikan (teks lebih kecil, scrim lebih terang, aura level 4 dan 5).
- Kartu Bagikan membuat PNG dengan `toDataURL` agar tidak tertunda saat browser sibuk.

## 1.2.0

### Lencana level

Aturan lengkap ada di `PRD.md` 8.11.

- Lima level per kebiasaan menurut streak terbaik: Pemula (0), Tunas (7), Pejuang (21), Mahir (66), Legenda (100). Level tidak turun bila streak putus.
- Statistik menampilkan level, sisa hari ke level berikutnya, dan bilah kemajuan. Hari ini menampilkan medali kecil mulai level 2.
- Kartu Bagikan berhias sesuai level: level 1 seperti biasa, lalu bingkai, medali, dan kilau yang makin mewah sampai bingkai holografik di Legenda.

### Bagikan

- Caption bawaan yang ikut terkirim lewat Web Share, dan tombol "Salin caption".

## 1.1.0 (Desember 2026)

### Wrapped

Ringkasan setahun bergaya story, hanya di bulan Desember. Aturan lengkap ada di `PRD.md` 8.10.

- Kartu ajakan di Hari ini (Desember, minimal 14 hari bercatatan). "Nanti" menyembunyikannya sampai besok.
- Cerita layar penuh dengan gerak: tahun, total hari selesai (cincin dan angka berhitung naik), juara, streak terbaik, bulan terbaik, hari favorit, total angka (bila ada kebiasaan terukur), kepribadian, dan ringkasan.
- Enam kepribadian dengan aturan berurutan dan deterministik (Si Maraton, Si Konsisten, Si Comeback, Si Sprinter, Pejuang Akhir Pekan, Si Pembangun).
- Kesempatan sebuah kebiasaan dihitung sejak catatan pertamanya, dan bulan berjalan baru dihitung mulai tanggal 15, agar skor adil bagi kebiasaan yang dibuat di tengah tahun.
- Tiap layar bisa diunduh sebagai PNG 1080 x 1920 (ukuran story). Layar terakhir punya "Bagikan" (Web Share) dan "Unduh semua". Gambar dibuat di perangkat dengan font tertanam.
- Ketuk kanan atau kiri untuk maju dan mundur, tahan untuk jeda, tombol Jeda dan Tutup, panah keyboard, dan Escape. Dengan `prefers-reduced-motion` semua gerak mati dan cerita tidak maju otomatis.
- Tidak ada Wrapped bulanan atau di luar Desember. Tidak ada perbandingan dengan pengguna lain, dan tidak ada data yang keluar dari perangkat.

### Perbaikan

- Warna bilah sistem Android (status bar) mengikuti mode gelap lewat dua `theme-color` yang bergantung pada `prefers-color-scheme`.
- Jarak 12 px antara kartu ringkasan dan kartu kebiasaan di Statistik.
- Konfigurasi `vercel.json` (CSP, cache, header keamanan) untuk deploy di Vercel.

## 1.0.0 (8 Desember 2026)

Rilis pertama Kebiasaan Harian, aplikasi web yang bisa dipasang (PWA). Semua data tersimpan di perangkat. Tidak ada akun, server, atau sinkronisasi.

### Fitur

- Kebiasaan ya/tidak dan terukur (satuan, target minimal atau maksimal), dengan jadwal hari dan waktu pengingat.
- Hari ini: strip 7 hari, ringkasan, centang, kontrol angka, dan isi tanggal sebelumnya.
- Tambah, ubah, dan arsipkan kebiasaan. Kebiasaan arsip bisa dipulihkan atau dihapus permanen dari Pengaturan.
- Statistik untuk minggu, bulan, tahun, dan 12 bulan: skor, streak, total, grafik garis, heatmap, batang bulanan, dan pencapaian.
- Bagikan streak sebagai gambar 1080 x 1350 dari foto kamera atau galeri, atau warna kebiasaan. Tombol Bagikan (Web Share) dan Unduh PNG ada di bawah gambar hasil.
- Ekspor dan impor JSON, termasuk impor dari Loop Habit Tracker (`migrasi/`).
- Pengingat dalam aplikasi dan ekspor jadwal ke kalender (.ics).
- Mode gelap otomatis. Seluruh aplikasi, termasuk font, bekerja offline setelah kunjungan pertama.

### Batasan platform

Lihat `PRD.md` bagian 11.

- **Pengingat hanya muncul saat aplikasi dibuka.** Alarm sistem, notifikasi saat aplikasi tertutup (butuh Web Push dan server), dan integrasi langsung Google Calendar tidak ada di v1. Gunakan ekspor kalender (.ics) untuk pengingat di luar aplikasi.
- **Safari iOS dapat menghapus data situs** yang tidak dibuka dalam beberapa minggu. Pasang aplikasi ke layar utama (aplikasi meminta penyimpanan persisten), dan ekspor cadangan secara berkala dari Pengaturan.
- **Web Share dengan berkas** tersedia di Chrome Android dan tidak selalu di iOS. Bila tidak ada, tombol Bagikan disembunyikan dan gambar bisa diunduh.
- Notifikasi terjadwal hanya muncul di browser yang mendukungnya. Di browser lain tombolnya disembunyikan.
- Tidak ada widget layar utama dan tidak ada Health Connect.

### Perubahan dari prototipe dan dokumen desain

- Total catatan selesai memakai jumlah hari yang memenuhi target (`PRD.md` 8.6), bukan jumlah entri. Angkanya bisa lebih kecil dari screenshot prototipe (mis. 16, bukan 18, pada data acuan).
- Warna sel heatmap dan legenda "Selesai" mengikuti warna kebiasaan, bukan selalu hijau.
- Warna `--warn` mode terang digelapkan dari `#B8692A` ke `#A35B1C` agar teks galat mencapai kontras 4.5:1.
- Baris yang tidak dijadwalkan meredupkan bilah warna dan memakai teks `--muted`, tidak lagi meredupkan seluruh baris, agar kontras terjaga.
- Teks aktif di tab bar dan strip tanggal memakai `--ink` (kontras).
- Nama aksesibel area nama kebiasaan dan tombol tanggal disesuaikan dengan teks yang terlihat.
- Pengaturan mendapat tombol Unduh berkas dan Pilih berkas, kartu Kalender, dan catatan cadangan.
- Font judul memakai Manrope sesuai `design/DESIGN-SYSTEM.md`. Screenshot prototipe tampaknya dibuat dengan Inter sebagai pengganti, sehingga judul di screenshot sedikit lebih lebar.

### Kualitas

- 87 unit test (cakupan `src/domain/` 99.6% baris), lolos di `TZ=Asia/Makassar` dan `TZ=UTC`.
- 101 skenario e2e Playwright di lebar 360, 390, dan 430 px, termasuk offline, axe-core (terang dan gelap), regresi visual, dan waktu tampil.
- Lighthouse mobile: Performance 100, Accessibility 100, Best Practices 100, SEO 100.
- Daftar kebiasaan tampil dalam sekitar 170 ms pada kunjungan berulang dengan CPU diperlambat 4x. Kunjungan pertama sekitar 400 ms karena database dibuat.

### Belum diuji

- Pemasangan dan mode pesawat di perangkat Android sungguhan, kamera, lembar bagikan sistem, dan TalkBack.
- Impor `.ics` ke Google Calendar dan aplikasi Kalender Android.
- Uji 5 pengguna (protokol di `tests/USER-TEST.md`).
