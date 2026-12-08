# Fase 2: Layar inti (Hari ini, Tambah, Pengaturan)

- Tujuan: tiga layar utama bisa dipakai penuh, termasuk ubah dan arsip kebiasaan, sesuai `design/SCREENS.md` dan pixel-perfect terhadap `design/screens/`. Layar Ubah dan kartu arsip belum punya screenshot, jadi acuannya `design/SCREENS.md` layar 6 dan layar 4.
- Prasyarat: Fase 0 dan 1 selesai.
- Acuan: `design/SCREENS.md` untuk teks dan urutan. `design/DESIGN-SYSTEM.md` bagian 7 untuk komponen.

## T2.1 Layar Hari ini: header dan strip tanggal

- Kerjakan: `src/ui/today.ts`. Render eyebrow dengan `Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })`. Render 7 tombol `.day` (hari lalu ke hari ini).
- Selesai jika: tanggal yang dipilih ditandai `aria-pressed="true"`. Default hari ini.
- Pixel: lihat `design/SCREENS.md` layar 1 poin 1 dan 2.

## T2.2 Kartu ringkasan

- Kerjakan: angka "{selesai}/{jadwal}", teks status, dan bilah progres dengan variabel CSS `--p`.
- Teks: "Tinggal {n} lagi.", "Semua kebiasaan selesai.", "Tidak ada kebiasaan terjadwal hari ini."
- Selesai jika: untuk 0 jadwal, bilah 0%.

## T2.3 Baris kebiasaan

- Kerjakan: render `.row` dengan bilah warna, nama, dan meta (dipisah " · "). Urutan meta: pengingat, target (terukur), streak.
- Selesai jika: baris tidak dijadwalkan punya `.off` dan tidak punya kontrol.

## T2.4 Centang ya/tidak

- Kerjakan: tombol `.check` 44px. Klik toggle entri `done[sel]`. `aria-pressed` dan `aria-label` sesuai `design/SCREENS.md`.
- Selesai jika: perubahan langsung tersimpan ke IndexedDB dan tampilan diperbarui tanpa reload.

## T2.5 Kontrol angka terukur

- Kerjakan: `.numctl` dengan tombol `-`, input, dan `+`. Langkah 1. Minimum 0.
- Input: `inputmode="decimal"`. Simpan saat `change`. Nilai kosong atau negatif dianggap 0.
- Selesai jika: nilai 0 menghapus entri `done[sel]`.

## T2.6 Edit tanggal sebelumnya (F-02)

- Kerjakan: ketuk tanggal di strip mengubah `sel`. Semua kontrol di daftar langsung memakai tanggal itu.
- Selesai jika: mengisi tanggal kemarin, lalu kembali ke hari ini, data kemarin tetap ada.

## T2.7 Layar Tambah: field dasar

- Kerjakan: `src/ui/add.ts`. Input nama (maks 60), swatch warna (6), chip ikon (6), chip jenis, dan chip hari (7).
- Default: warna pertama, ikon Umum, jenis Ya / Tidak, semua hari aktif, waktu 07:00.
- Selesai jika: pilihan aktif ditandai dengan `aria-pressed`. Chip ikon memakai `ICON_LABEL`.

## T2.8 Layar Tambah: field terukur

- Kerjakan: saat jenis Terukur dipilih, muncul satuan (maks 16), target (angka desimal), dan aturan (Minimal / Maksimal).
- Selesai jika: field tersembunyi total saat Ya / Tidak, dan tidak ikut divalidasi.

## T2.9 Validasi dan simpan

- Kerjakan: submit mencek, berurutan: nama kosong, hari kosong, target tidak > 0 (untuk terukur). Pesan error sesuai `design/SCREENS.md` layar 3.
- Selesai jika: setelah berhasil, form direset dan layar pindah ke Hari ini. ID kebiasaan = `'h' + Date.now()`.

## T2.10 Layar Pengaturan: info dan ekspor

- Kerjakan: `src/ui/settings.ts`. Info: "{n} kebiasaan · {m} catatan selesai" (`n` aktif, `m` dari semua kebiasaan termasuk arsip; bila ada arsip tambah " · {k} diarsipkan"). Textarea readonly berisi JSON dari `exportStore`.
- Tombol "Salin data" dengan `navigator.clipboard.writeText`. Bila gagal, pilih teks dan ubah label.
- Tambahkan tombol "Unduh berkas" (`.json`) dengan `<a download>`. Ini berfungsi di PWA terpasang.

## T2.11 Impor

- Kerjakan: textarea impor dan tombol "Impor data". Tambahkan tombol "Pilih berkas" dengan `<input type="file" accept="application/json">`.
- Validasi lewat `parseStore`. Bila gagal, tampilkan pesan error dan jangan ubah data.
- Selesai jika: impor sukses mengganti data, lalu tampilan diperbarui.

## T2.12 Hapus semua data

- Kerjakan: dua langkah. Ketuk pertama mengubah label menjadi "Ketuk lagi untuk menghapus" selama 4 detik. Ketuk kedua dalam 4 detik menghapus semua.
- Selesai jika: setelah 4 detik, label kembali tanpa menghapus.

## T2.13 Empty state

- Kerjakan: tanpa kebiasaan, Hari ini menampilkan "Belum ada kebiasaan. Ketuk Tambah untuk membuat yang pertama.". Statistik menampilkan "Belum ada data untuk ditampilkan.".
- Selesai jika: layar tidak kosong total dan tidak error.

## T2.14 Form bersama Tambah dan Ubah

- Kerjakan: pindahkan field form Tambah (T2.7 sampai T2.9) ke `src/ui/habit-form.ts`, dipakai oleh `add.ts` dan `edit.ts`. Form menerima nilai awal dan mode (`add` atau `edit`). Mode `edit` mengunci chip jenis (`disabled`) dan menampilkan catatan "Jenis tidak bisa diubah setelah kebiasaan dibuat."
- Selesai jika: layar Tambah tetap cocok dengan `design/screens/03-tambah.png`, dan state Tambah dan Ubah tidak saling memengaruhi.

## T2.15 Sheet Ubah kebiasaan (F-12)

- Kerjakan: `src/ui/edit.ts`. Ubah `.row-info` di baris Hari ini menjadi tombol (`aria-label` "Ubah kebiasaan: {nama}") yang membuka sheet sesuai `design/SCREENS.md` layar 6 dan `design/DESIGN-SYSTEM.md` 7.16.
- Simpan memakai `applyEdit` (T1.15) lalu `saveHabit`. Validasi dan pesan error sama dengan T2.9.
- "Batal" menutup sheet tanpa menyimpan dan tanpa konfirmasi.
- Selesai jika: ubah nama, warna, hari, dan target (kebiasaan terukur) langsung terlihat di Hari ini tanpa reload, dan riwayat `done` tidak berubah.

## T2.16 Arsipkan kebiasaan (F-13)

- Kerjakan: tombol ghost "Arsipkan kebiasaan" di sheet Ubah memanggil `archiveHabit` (T1.15) lalu `saveHabit`, menutup sheet, dan memperbarui Hari ini. Tanpa konfirmasi, karena bisa dipulihkan.
- Selesai jika: kebiasaan hilang dari Hari ini dan ringkasan, dan datanya masih ada di IndexedDB dan di ekspor JSON (dengan `archivedAt` terisi).

## T2.17 Kartu "Kebiasaan diarsipkan" di Pengaturan

- Kerjakan: di `src/ui/settings.ts`, kartu sesuai `design/SCREENS.md` (kartu tambahan layar 4) dan `design/DESIGN-SYSTEM.md` 7.15. Tampil hanya bila ada arsip. Tombol "Pulihkan" memakai `restoreHabit`. Tombol "Hapus permanen" dua langkah selama 4 detik (pola T2.12), dan hanya menghapus kebiasaan itu lewat `deleteHabit`.
- Selesai jika: setelah pulihkan, kebiasaan kembali di Hari ini dan Statistik. Setelah arsip terakhir dipulihkan atau dihapus, kartu hilang. Setelah 4 detik tanpa ketukan kedua, label kembali dan data tidak terhapus.

## T2.18 Uji layar core

- Kerjakan: uji e2e Playwright untuk Hari ini (centang, nilai, ganti tanggal), Tambah (validasi dan simpan), Ubah (simpan, batal, jenis terkunci), arsip dan pulihkan, hapus permanen, dan Pengaturan (ekspor dan impor round trip, termasuk kebiasaan arsip).
- Selesai jika: lolos di lebar 390 px.

## Checklist keluar fase

- [x] Layar Hari ini, Tambah, Pengaturan cocok dengan screenshot di `design/screens/` pada lebar 390 px (toleransi 1 px). Selisih 0.9% sampai 2.5% piksel, alasannya di `tests/e2e/visual.spec.ts` (huruf judul, total catatan, tombol baru).
- [x] Teks sama persis dengan `design/SCREENS.md`. Satu pengecualian: `aria-label` baris diganti teks tersembunyi (lihat catatan di SCREENS.md layar 1).
- [x] Ubah, arsip, pulihkan, dan hapus permanen berfungsi (T2.15 sampai T2.17).
- [x] Tidak ada scroll horizontal di 360, 390, dan 430 px.
