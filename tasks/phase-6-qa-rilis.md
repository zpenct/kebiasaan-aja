# Fase 6: QA, uji visual, dan rilis

- Tujuan: aplikasi siap dipasang oleh pengguna, sesuai PRD dan pixel-perfect terhadap `design/`.
- Prasyarat: Fase 0 sampai 5 selesai.

## T6.1 Unit test logika

- Kerjakan: uji semua fungsi di `src/domain/` (fase 1). Jalankan dengan `TZ=Asia/Makassar` dan `TZ=UTC`.
- Selesai jika: cakupan `src/domain/` minimal 90% baris, dan semua test lolos di kedua zona waktu.

## T6.2 Test e2e di tiga lebar

- Kerjakan: Playwright, lebar 360, 390, dan 430 px. Skenario: centang hari ini, isi kemarin, tambah kebiasaan terukur, ubah kebiasaan, arsipkan lalu pulihkan, lihat statistik empat periode, bagikan (unduh), ekspor, impor, hapus semua.
- Selesai jika: lolos di ketiga lebar, tanpa scroll horizontal (`document.documentElement.scrollWidth <= clientWidth`).

## T6.3 Uji regresi visual

- Kerjakan: ambil screenshot dengan `deviceScaleFactor: 2`, lebar 390, dan bandingkan dengan `design/screens/`.
  - Hari ini, Statistik (Bulan), Tambah, Pengaturan, Bagikan (langkah Edit).
  - Ubah kebiasaan dan Pengaturan dengan satu kebiasaan diarsipkan belum punya acuan. Buat sebagai `design/screens/06-ubah-kebiasaan.png` dan `07-pengaturan-arsip.png` dari implementasi, setelah pemilik produk menyetujui tampilannya. Sejak itu keduanya menjadi acuan regresi.
  - Gunakan data acuan yang sama (`design/SCREENS.md`, bagian Data acuan) dan tanggal dibekukan dengan `page.clock.setFixedTime`.
- Toleransi: maksimal 1 px per sisi untuk tepi komponen, dan maksimal 0.5% piksel berbeda untuk seluruh layar.
- Selesai jika: semua layar lolos. Perbedaan dicatat dengan alasan.

## T6.4 Mode gelap

- Kerjakan: ulangi T6.3 dengan `colorScheme: 'dark'`. Buat screenshot acuan dark terpisah di `design/screens/dark/`.
- Selesai jika: warna sesuai `design/tokens.css` bagian dark.

## T6.5 Offline

- Kerjakan: uji dengan `context.setOffline(true)` setelah kunjungan pertama. Jalankan seluruh skenario e2e.
- Uji manual: mode pesawat di perangkat Android sungguhan, buka aplikasi terpasang.
- Selesai jika: semua fitur inti bekerja offline.

## T6.6 PWA audit

- Kerjakan: Lighthouse (kategori PWA dan Performance) di mode mobile.
- Selesai jika: installable, service worker aktif, manifest valid, dan Performance minimal 90.
- Catatan: layar utama tampil dalam 300 ms (PRD bagian 3) diukur dengan Performance API pada perangkat kelas menengah.

## T6.7 Aksesibilitas

- Kerjakan: axe-core di semua layar. Cek kontras, target sentuh 44 px, dan label ikon.
- Uji pembaca layar: TalkBack di Android untuk Hari ini dan Tambah.
- Selesai jika: tidak ada pelanggaran serius atau kritis dari axe-core.

## T6.8 Uji pengguna (dari PRD fase 0.7)

- Kerjakan: 5 pengguna menjalankan empat tugas: centang hari sebelumnya, buat kebiasaan terukur, bagikan streak, dan ubah lalu arsipkan sebuah kebiasaan.
- Catat temuan dan prioritaskan. Revisi berdasarkan temuan sebelum rilis.
- Selesai jika: keempat tugas bisa diselesaikan oleh minimal 4 dari 5 pengguna tanpa bantuan.

## T6.9 Revisi dari uji pengguna

- Kerjakan: perbaiki temuan prioritas tinggi. Perbarui `design/` bila ada perubahan visual, dan jelaskan di catatan rilis.
- Selesai jika: `design/` dan kode tetap sinkron.

## T6.10 Hosting HTTPS

- Kerjakan: deploy folder `dist/` ke hosting statis dengan HTTPS (Netlify, Cloudflare Pages, atau GitHub Pages).
- Selesai jika: URL produksi bisa dipasang dan offline berfungsi.

## T6.11 Catatan rilis dan panduan pengguna

- Kerjakan: tulis `CHANGELOG.md` dengan versi 1.0.0 dan batasan platform (PRD bagian 11). Tambahkan cara cadangan data di Pengaturan (ekspor berkala).
- Selesai jika: catatan rilis menyebut batasan Safari iOS soal penyimpanan.

## Checklist rilis

- [ ] T6.1 sampai T6.7 lolos. T6.1 sampai T6.4 dan T6.6 lolos. T6.5 dan T6.7 lolos otomatis, uji manual perangkat dan TalkBack belum dilakukan.
- [ ] Uji pengguna dilakukan dan temuan prioritas tinggi sudah diperbaiki. Belum: butuh 5 pengguna sungguhan. Protokol ada di `tests/USER-TEST.md`.
- [ ] Deploy HTTPS, install dan offline diuji di perangkat sungguhan. Belum: butuh akun hosting. Berkas `public/_headers` dan langkah deploy ada di README.
- [x] Catatan rilis tersedia. (`CHANGELOG.md`.)
