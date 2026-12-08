# Laporan migrasi: Loop Habit Tracker ke Kebiasaan Harian

- Sumber: `Loop_Habits_CSV_2026-11-30.zip` (ekspor Loop Habit Tracker, 30 November 2026)
- Hasil: `kebiasaan-impor-dari-loop.json` (format `schemaVersion: 1`, siap diimpor lewat tab Pengaturan → Impor)
- Diuji: impor berhasil di prototipe final, tanpa error. 2 kebiasaan, 89 catatan selesai.

## Isi ekspor

| Berkas | Isi | Dipakai? |
| --- | --- | --- |
| `Habits.csv` | Definisi 2 kebiasaan | Ya |
| `Checkmarks.csv` (root) | Riwayat semua kebiasaan, untuk kebiasaan Study saja | Dicek sebagai pembanding. Konsisten dengan folder Study |
| `001 Study/Checkmarks.csv` | Riwayat Study, 96 baris | Ya. Sumber utama |
| `Scores.csv` (root dan 001 Study) | Skor kekuatan kebiasaan dari Loop | Tidak. Aplikasi baru menghitung skornya sendiri dari aturan di PRD |
| `002 Ular Pasang/` | Riwayat Ular Pasang | **Tidak ada di zip** |

## Pemetaan

| Loop | Kebiasaan Harian | Catatan |
| --- | --- | --- |
| Study, YES_NO, warna `#1976D2` | Ya/tidak, ikon Belajar, warna `#3F6FB5` | Warna Loop tidak ada di palet 6 warna, jadi dipetakan ke yang terdekat. Ikon "book" adalah tebakan dari nama. Bisa diubah di aplikasi |
| Ular Pasang, NUMERICAL, satuan `x`, AT_LEAST 100 | Terukur, satuan `x`, target minimal 100, ikon Umum, warna `#B8692A` | Riwayat kosong, lihat bagian "Yang perlu dilengkapi" |
| Frekuensi 1/1 (setiap hari) | Jadwal Min sampai Sab | Semua kebiasaan dijadwalkan setiap hari |
| Archived: false | Ditampilkan | Tidak ada yang diarsipkan |
| Waktu pengingat | Kosong | Loop tidak mengekspor waktu |

### Riwayat Study

- Tanggal `YES_MANUAL` menjadi catatan selesai: 89 hari, dari 27 Juli 2026 sampai 30 November 2026.
- `NO` (7 hari) dan `UNKNOWN` (31 hari di file root) tidak dimigrasi. Di aplikasi baru, hari tanpa catatan dan hari "tidak" sama-sama belum selesai, jadi tidak ada informasi yang hilang untuk skor.
- Riwayat root dan riwayat folder Study identik untuk 89 hari selesai (dicek otomatis).

## Hasil uji impor

- Total catatan: 89 (Study), 0 (Ular Pasang).
- Study, periode 12 bulan (Jan sampai Des 2026): skor 26% (89 dari 342 hari). Cocok dengan hitungan manual.
- Study, streak saat ini: 0. Benar, karena 1 sampai 7 Desember belum tercatat dan hari ini (8 Desember) belum dicentang. Streak akan kembali menghitung dari hari ini saat dicentang.
- Tidak ada error di konsol.

## Yang perlu dilengkapi

1. **Riwayat Ular Pasang.** Folder `002 Ular Pasang` tidak ada di zip, jadi hanya definisinya yang masuk. Untuk melengkapi, ekspor ulang dari Loop lalu kirim zip-nya. Data akan dimigrasi ulang tanpa mengubah Study.
2. **Pertanyaan Loop "Trali man eip yo?".** Field ini tidak punya padanan di aplikasi baru, jadi tidak dimigrasi. Kalau masih diperlukan, bisa dimasukkan ke nama kebiasaan atau ke field catatan yang ditambahkan nanti.
3. **Kebiasaan yang diarsipkan atau frekuensi lain.** Tidak ada di data ini. Loop mendukung frekuensi seperti 3 kali per 7 hari, dan aplikasi baru belum mendukungnya. Skrip akan berhenti dan melaporkan bila menemukan frekuensi selain 1/1.

## Cara impor

1. Buka aplikasi, lalu tab Pengaturan.
2. Buka berkas `kebiasaan-impor-dari-loop.json`, salin isinya, lalu tempel di kolom Impor.
3. Tekan "Impor data". Perhatian: data yang sudah ada akan diganti. Ekspor data lama dulu bila sudah ada catatan di aplikasi.

## Skrip yang dipakai

Konversi dilakukan dengan Python membaca CSV dari zip. Langkahnya: baca `Habits.csv`, untuk setiap kebiasaan baca `Checkmarks.csv` di folder kebiasaannya, petakan warna ke palet terdekat, lalu tulis JSON. Semua langkah bisa diulang bila ada ekspor baru.
