# Fase 5: Pengingat dan integrasi terbatas

- Tujuan: pengingat yang bisa dilakukan di PWA, dan ekspor jadwal ke kalender. Tidak ada alarm sistem atau Google Calendar API di fase ini.
- Prasyarat: Fase 2 selesai.
- Kebiasaan yang diarsipkan tidak dihitung di banner pengingat (T5.1) dan tidak bisa diekspor ke .ics (T5.4). Gunakan `activeHabits`.
- Batasan: lihat `PRD.md` bagian 11. Notifikasi latar belakang butuh server (Web Push), dan itu di luar v1.

## T5.1 Pengingat dalam aplikasi (F-09)

- Kerjakan: `src/ui/reminder.ts`. Saat aplikasi dibuka, hitung kebiasaan yang dijadwalkan hari ini, belum selesai, dan waktu pengingatnya sudah lewat (atau tanpa waktu tidak dihitung).
- Tampilkan banner di bagian atas Hari ini: "Belum dicentang hari ini: {n} kebiasaan.". Ketuk banner membuka tab Hari ini (sudah di sana).
- Selesai jika: banner tidak muncul bila semua sudah selesai, atau bila sudah ditutup hari ini.

## T5.2 Tutup banner per hari

- Kerjakan: tombol "Tutup" menyimpan `reminderDismissed` = tanggal hari ini di `localStorage` dalam `try/catch`.
- Selesai jika: banner tidak muncul lagi pada hari yang sama, dan muncul lagi besok.
- Catatan: `localStorage` hanya untuk preferensi ini. Data kebiasaan tetap di IndexedDB.

## T5.3 Notifikasi opsional saat aplikasi terbuka

- Kerjakan: bila `'Notification' in window` dan `'showTrigger' in Notification.prototype` (atau fitur serupa yang didukung), pengguna bisa mengaktifkan pengingat dengan tombol di layar Tambah atau Pengaturan.
- Minta izin hanya setelah ketukan pengguna, tidak saat startup.
- Selesai jika: bila API tidak didukung (iOS, sebagian besar Android), tombolnya disembunyikan. Tidak ada error di konsol.

## T5.4 Ekspor kalender .ics (F-11)

- Kerjakan: `src/domain/ics.ts` berisi `habitToIcs(h, today): string`. Satu `VEVENT` per kebiasaan.
  - `DTSTART` = tanggal hari ini dengan jam dari `h.time`. Bila waktu kosong, pakai 07:00.
  - `RRULE:FREQ=WEEKLY;BYDAY=...` sesuai `h.days`. Kode: MO, TU, WE, TH, FR, SA, SU.
  - `SUMMARY` = nama kebiasaan. `UID` = `h.id + '@kebiasaan-harian'`.
  - Baris dibungkus sesuai RFC 5545 (maks 75 karakter, lanjutan dimulai spasi).
- Tombol "Ekspor ke kalender" di baris kebiasaan atau di layar Pengaturan.
- Selesai jika: berkas diunduh, lalu bisa diimpor ke Google Calendar dan muncul di hari yang benar.

## T5.5 Uji impor kalender

- Kerjakan: uji impor berkas `.ics` ke Google Calendar dan ke aplikasi Kalender Android.
- Selesai jika: pengulangan muncul di hari yang dijadwalkan, dan waktunya sama dengan pengingat di aplikasi.

## T5.6 Dokumentasi batasan di aplikasi

- Kerjakan: di Pengaturan, tambahkan catatan singkat: "Pengingat muncul saat aplikasi dibuka. Agar HP berbunyi saat aplikasi tertutup, ekspor jadwal ke kalender lalu buka berkasnya."
- Selesai jika: teks ada dan tidak mengklaim alarm atau notifikasi latar belakang.

## Checklist keluar fase

- [x] Banner pengingat berfungsi dan bisa ditutup per hari.
- [ ] File .ics valid dan lolos impor Google Calendar. Format divalidasi unit test (RFC 5545). Impor ke Google Calendar dan Kalender Android belum dicoba.
- [x] Tidak ada error bila Notification API tidak tersedia. (Tombol disembunyikan.)
