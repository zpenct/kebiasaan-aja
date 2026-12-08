# Fase 4: Bagikan streak

- Tujuan: pengguna membuat kartu streak 1080 x 1350 dari foto mereka sendiri, lalu membagikannya dari PWA.
- Prasyarat: Fase 1 dan 3 selesai.
- Kebiasaan yang diarsipkan tidak muncul sebagai chip di sheet ini (`PRD.md` 8.9).
- Acuan: `design/DESIGN-SYSTEM.md` bagian 9 dan 10 (kartu). `design/SCREENS.md` layar 5 (sheet).

## T4.1 Sheet dan tiga langkah

- Kerjakan: `src/ui/share.ts`. Sheet fixed dengan langkah Sumber, Edit, dan Hasil. Hanya satu langkah terlihat.
- Selesai jika: "Tutup" menutup sheet dan membuang foto dari memori (`URL.revokeObjectURL`).

## T4.2 Sumber foto

- Kerjakan: tiga tombol. "Ambil foto dengan kamera" memicu `<input type="file" accept="image/*" capture="environment">`. "Pilih dari galeri" memicu input tanpa `capture`. "Tanpa foto, pakai warna kebiasaan" langsung ke Edit.
- Selesai jika: setelah memilih berkas, langkah Edit tampil.

## T4.3 Muat dan perkecil foto

- Kerjakan: buat `Image` dari `URL.createObjectURL`. Bila sisi terpanjang lebih dari 2160 px, gambar ulang ke canvas kecil dulu, lalu pakai canvas itu sebagai sumber.
- Selesai jika: foto 12 MP tidak membuat tab macet di Android kelas menengah.

## T4.4 drawCard

- Kerjakan: fungsi `drawCard(ctx, habit, style, photo)` sesuai `design/DESIGN-SYSTEM.md` bagian 10. Gunakan koordinat yang sama persis.
- Urutan gambar: latar, scrim, label, kotak ikon, judul, tanggal, heatmap 16 minggu, legenda, statistik 2x2, footer.
- Heatmap: 16 kolom, mulai minggu yang berisi 7 hari sebelum hari ini. Hari setelah hari ini tidak digambar.
- Selesai jika: hasil cocok dengan `design/screens/05-bagikan-edit.png` (pratinjau) dengan toleransi 1 px.

## T4.5 Font di canvas

- Kerjakan: sebelum menggambar pertama, `await document.fonts.ready`. Pastikan `Inter` dan `Manrope` sudah dimuat (`document.fonts.load('700 92px Manrope')`).
- Selesai jika: kartu tidak memakai font fallback saat offline.

## T4.6 Gaya dan kebiasaan

- Kerjakan: chip "Gelap" dan "Terang". Chip nama kebiasaan dari daftar kebiasaan. Setiap perubahan menggambar ulang kartu.
- Selesai jika: pengguna bisa mengganti gaya dan kebiasaan tanpa mengambil foto ulang.

## T4.7 Bagikan dan unduh

- Kerjakan: di langkah Hasil, `canvas.toBlob(cb, 'image/png')`.
  - Tombol "Unduh PNG" selalu tampil dan memakai `<a download="streak-{nama}.png">`.
  - Tombol "Bagikan" tampil bila `navigator.canShare?.({ files: [file] })` true, dan memanggil `navigator.share({ files, title })`. Bila tidak didukung, tombol disembunyikan dan "Unduh PNG" mengisi lebar penuh.
  - Keduanya diletakkan tepat di bawah gambar hasil (lihat `design/SCREENS.md` layar 5, langkah Hasil).
  - Bila `navigator.share` ditolak dengan `AbortError` (pengguna menutup lembar), abaikan tanpa pesan error.
- Selesai jika: di Chrome Android, Bagikan membuka lembar bagikan sistem dan Unduh PNG juga berfungsi. Di desktop, Unduh berhasil dan tombol Bagikan tidak muncul.
- Nama berkas: hanya huruf, angka, dan tanda `-`. Ganti karakter lain dengan `-`.

## T4.8 Tampilan hasil

- Kerjakan: `<img>` pratinjau PNG dengan teks "Tahan gambar untuk menyimpan, lalu bagikan dari galeri.". Tombol "Ubah lagi" kembali ke Edit.
- Selesai jika: gambar pada lebar 390 px tidak melebihi lebar kontainer, dan tombol "Bagikan" serta "Unduh PNG" ada tepat di bawah gambar (T4.7).

## T4.9 Offline

- Kerjakan: semua langkah berjalan tanpa jaringan.
- Selesai jika: dalam mode pesawat, kartu bisa dibuat dan dibagikan.

## Checklist keluar fase

- [x] Kartu terlihat benar untuk gelap dan terang. Gelap dicocokkan dengan screenshot 05. Terang diperiksa lewat alur e2e, belum dibandingkan piksel.
- [ ] Foto dari kamera dan galeri berfungsi di Android. Galeri diuji dengan berkas buatan di Chromium. Kamera dan Android sungguhan belum diuji.
- [x] Tombol Bagikan (bila didukung) dan Unduh PNG tampil di bawah gambar hasil dan keduanya berfungsi. Web Share diuji dengan tiruan, belum di lembar bagikan Android sungguhan.
- [x] Font di kartu sama dengan halaman saat online dan offline.
