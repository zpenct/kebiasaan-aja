# Fase 1: Penyimpanan dan logika

- Tujuan: semua aturan di `PRD.md` bagian 7 dan 8 berjalan sebagai fungsi murni yang teruji, dan data tersimpan di IndexedDB.
- Prasyarat: Fase 0 selesai.
- Aturan utama: fungsi di `src/domain/` tidak boleh menyentuh DOM atau IndexedDB. Ini membuat unit test mudah.

## T1.1 Tipe data

- Kerjakan: tulis `src/domain/types.ts` dengan `Habit`, `DoneValue`, dan `Store` persis seperti `PRD.md` bagian 7, termasuk `archivedAt?: string`.
- Selesai jika: `tsc --noEmit` lolos.

## T1.2 Tanggal lokal

- Kerjakan: `src/domain/dates.ts` berisi `dkey(d: Date): string`, `parseKey(k: string): Date`, `addDays(d: Date, n: number): Date`, dan `today(): Date` (jam 00:00 lokal).
- Jangan memakai `toISOString()`. Itu UTC dan akan salah di zona Asia/Makassar (UTC+8) pada jam 00.00 sampai 08.00.
- Uji:
  - `dkey(new Date(2026, 11, 7, 0, 30))` = `"2026-12-07"`.
  - `addDays(new Date(2026, 11, 1), -1)` = 30 November 2026.
  - Pergantian bulan dan tahun: `addDays(new Date(2027, 0, 1), -1)` = 31 Desember 2026.

## T1.3 Jadwal dan selesai

- Kerjakan: `src/domain/habit.ts` berisi `isDue(h, k)` dan `isDone(h, k)` sesuai `PRD.md` 8.1.
- Uji:
  - Ya/tidak dengan entri `true` = selesai.
  - Terukur `min`, target 8: nilai 7 = belum, nilai 8 = selesai.
  - Terukur `max`, target 8: nilai 8 = selesai, nilai 9 = belum.
  - Nilai 0 = belum, meski `max`.
  - Hari tidak dijadwalkan: `isDue` false.

## T1.4 Total

- Kerjakan: `sumVal(h, keys)` menjumlahkan nilai terukur sampai hari ini. `countDone(h, keys)` menghitung hari yang `isDone`.
- Catatan: di prototipe, total memakai jumlah entri `done`. Perilaku ini diganti dengan `countDone` agar konsisten dengan PRD 8.6.
- Uji: entri di masa depan tidak dihitung.

## T1.5 Streak

- Kerjakan: `src/domain/streak.ts` berisi `streak(h, today)` sesuai `PRD.md` 8.2. Parameter `today` disuntikkan agar bisa diuji.
- Uji (kebiasaan dijadwalkan Sen, Rab, Jum; `today` = Rabu):
  - Rabu belum dicentang, Jumat dan Senin selesai, Minggu tidak dijadwalkan: streak = 2.
  - Rabu sudah dicentang, Senin selesai: streak = 2.
  - Rabu belum dicentang, Senin belum selesai: streak = 0.
  - Tanpa entri sama sekali: streak = 0.
  - Dijadwalkan setiap hari, 10 hari berturut-turut sampai kemarin, hari ini belum: streak = 10.

## T1.6 Streak terpanjang

- Kerjakan: `bestStreak(h, today)`. Berjalan dari entri pertama sampai `today`, dengan aturan yang sama tanpa pengecualian untuk hari ini.
- Uji: 3 hari selesai, 1 hari dijadwalkan belum, 5 hari selesai. Hasil = 5.

## T1.7 Periode

- Kerjakan: `src/domain/stats.ts` berisi `periodKeys(period, today)` dengan period `minggu | bulan | tahun | semua`.
  - `minggu`: 7 kunci, dari 6 hari lalu sampai hari ini.
  - `bulan`: dari tanggal 1 bulan ini sampai hari ini.
  - `tahun`: dari 1 Januari sampai hari ini.
  - `semua`: 12 bulan kalender terakhir, termasuk bulan ini (semua hari dalam bulan, bukan hanya sampai hari ini; hari setelah hari ini difilter saat dihitung).
- Uji: 7 Desember 2026, periode bulan = 7 kunci; tahun = 341 kunci (1 Jan sampai 7 Des).

## T1.8 Skor periode

- Kerjakan: `periodStat(h, keys, today)` mengembalikan `{ due, hit, rate }` sesuai `PRD.md` 8.5.
- Uji: `rate` dibulatkan dengan `Math.round`. 2 dari 3 = 67. Tanpa hari dijadwalkan = 0.

## T1.9 Ringkasan motivasi dan pencapaian

- Kerjakan: `motivation(rate, hasData)` dan `reachedMilestones(total)` sesuai `PRD.md` 8.7 dan 8.8.
- Teks motivasi harus persis sama dengan PRD. Salin dari tabel, bukan dari ingatan.
- Uji: batas 0, 1, 49, 50, 79, 80. Pencapaian: total 9, 10, 49, 50.

## T1.10 Grafik garis (data)

- Kerjakan: `src/domain/chart.ts` berisi `linePoints(h, keys, today)`. Menghasilkan titik kumulatif per hari dijadwalkan. Nilai untuk ya/tidak = persen, untuk terukur = rata-rata.
- Catatan: rendering SVG ada di fase 3. Fase ini hanya data.
- Uji: kurang dari dua titik menghasilkan array kosong atau satu titik. Caller menampilkan pesan.

## T1.11 Penyimpanan IndexedDB

- Kerjakan: `src/storage/db.ts` memakai pustaka `idb`. Database `kebiasaan` versi 1, store `habits` keyPath `id`.
- API: `loadHabits(): Promise<Habit[]>`, `saveHabit(h)`, `deleteHabit(id)`, `replaceAll(habits)`, dan `clearAll()`.
- Selesai jika: operasi tulis membungkus `try/catch` dan mengembalikan error yang bisa ditampilkan ke pengguna.
- Uji (dengan `fake-indexeddb`): simpan, muat, hapus, ganti semua.

## T1.12 Data contoh (seed)

- Kerjakan: `src/storage/seed.ts` berisi tiga kebiasaan contoh (lihat `design/SCREENS.md` bagian "Data acuan"). Tanggal dihitung relatif terhadap hari ini.
- Jalankan hanya jika store kosong dan flag `seeded` di `localStorage` belum ada. Setelah itu, set flag.
- Uji: panggilan kedua tidak membuat data ganda.

## T1.13 Validasi impor

- Kerjakan: `src/domain/schema.ts` berisi `parseStore(json: string): Store | null`. Menolak JSON rusak, `schemaVersion` selain 1, `habits` bukan array, dan field wajib kosong (`id`, `name`, `days`, `done`). `archivedAt` opsional: bila ada, harus string `YYYY-MM-DD`, bila tidak maka ditolak.
- Uji: JSON valid dengan field tambahan tetap diterima (field diabaikan). JSON rusak mengembalikan `null` tanpa melempar error.

## T1.14 Ekspor

- Kerjakan: `exportStore(habits): string` menghasilkan JSON dengan `schemaVersion: 1`, indentasi 2 spasi.
- Uji: hasil impor dari ekspor menghasilkan data yang sama (round trip).

## T1.15 Ubah dan arsip (logika)

- Kerjakan: di `src/domain/habit.ts`, tambahkan fungsi murni sesuai `PRD.md` 8.9:
  - `activeHabits(habits)` dan `archivedHabits(habits)`: pisahkan berdasarkan `archivedAt`.
  - `applyEdit(h, patch)`: mengembalikan `Habit` baru (tanpa mengubah objek asli). Hanya menerima `name`, `color`, `icon`, `time`, `days`, `unit`, `target`, `targetType`. Mengabaikan `id`, `type`, `done`, dan `archivedAt`. Untuk jenis `yes`, `unit`, `target`, dan `targetType` diabaikan.
  - `archiveHabit(h, today)`: mengisi `archivedAt` dengan `dkey(today)`.
  - `restoreHabit(h)`: menghapus `archivedAt`.
- Uji:
  - `applyEdit` dengan `type: 'num'` pada kebiasaan ya/tidak tidak mengubah jenis.
  - `applyEdit` tidak menyentuh `done`.
  - `archiveHabit` lalu `restoreHabit` menghasilkan objek yang sama dengan semula.
  - Setelah `applyEdit` mengubah `days`, `isDue` mengikuti jadwal baru dan entri `done` lama tetap ada.

## T1.16 Hitungan dengan arsip

- Kerjakan: `totalDone(habits)` di `src/domain/stats.ts` menjumlahkan `countDone` dari semua kebiasaan, termasuk arsip, untuk pencapaian (`PRD.md` 8.8 dan 8.9). Fungsi periode (`periodStat`, ringkasan) dipanggil hanya dengan `activeHabits`.
- Uji: kebiasaan arsip tidak mengubah skor periode, tetapi tetap dihitung di `totalDone`. Memulihkan kebiasaan tidak mengubah `totalDone`.

## Checklist keluar fase

- [x] Semua unit test di atas lolos. (87 test.)
- [x] Uji zona waktu dijalankan dengan `TZ=Asia/Makassar` dan `TZ=UTC`. (`npm run test:unit:tz`.)
- [x] Tidak ada import DOM atau IndexedDB di `src/domain/`. (Dijaga aturan ESLint `no-restricted-globals` dan `no-restricted-imports`.)
