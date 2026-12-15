# PRD: Kebiasaan Harian (PWA)

- Versi: 1.1
- Status: siap dikerjakan (Fase 0 prototipe sudah selesai)
- Platform: Progressive Web App (PWA), dapat dipasang di layar utama dan bekerja offline
- Pemilik produk: Fayzul
- Referensi desain: `design/` (wajib dipakai untuk pixel-perfect)
- Pembagian kerja: `tasks/` (satu file per fase)

---

## 1. Ringkasan

Kebiasaan Harian adalah aplikasi pelacak kebiasaan yang menyimpan semua data di perangkat pengguna. Tidak ada akun, tidak ada server, dan tidak ada sinkronisasi di versi 1. Aplikasi dibuka dari browser atau dipasang di layar utama, lalu tetap bisa dipakai sepenuhnya tanpa internet.

Fokus produknya adalah progres yang terlihat. Pengguna harus bisa melihat seberapa jauh mereka sudah berjalan, dalam hitungan detik, untuk hari ini, minggu, bulan, dan tahun.

## 2. Keputusan utama

| Area | Keputusan | Alasan |
| --- | --- | --- |
| Platform | PWA, bukan aplikasi Android native | Bisa dipasang di Android dan iOS dari satu kode |
| Offline | Wajib. Seluruh aset (HTML, CSS, JS, font, ikon) di-precache oleh service worker | Aplikasi harus bisa dibuka tanpa jaringan |
| Penyimpanan | IndexedDB, bukan localStorage | Kapasitas lebih besar dan tidak terbatas pada string. Lebih tahan terhadap penghapusan oleh browser |
| Persistensi | Panggil `navigator.storage.persist()` saat startup | Mengurangi risiko data terhapus saat ruang penyimpanan kurang |
| Server | Tidak ada | Sesuai prinsip privasi |
| Font | Di-hosting sendiri dan dibundel di aplikasi | Google Fonts tidak bisa dimuat saat offline |
| Framework | Vanilla TypeScript dengan Vite. Tidak memakai React atau framework lain | Ukuran kecil, struktur DOM mengikuti prototipe, dan lebih mudah dicocokkan pixel-perfect |
| Tampilan | Mengikuti `design/` (kartu, Inter, Manrope, aksen hijau). Gaya buku catatan sempat dibuat dan tidak dipakai | Konsistensi dengan prototipe final |

## 3. Tujuan dan ukuran keberhasilan

Tujuan produk: membantu pengguna membangun kebiasaan harian dengan melihat progresnya sendiri.

Ukuran keberhasilan:

- **Retensi 30 hari:** persentase pengguna yang masih mencatat minimal satu kebiasaan di hari ke-30.
- **Kebiasaan aktif per pengguna:** rata-rata jumlah kebiasaan yang dicatat minimal tiga kali seminggu.
- **Layar utama tampil dalam 300 ms** pada perangkat kelas menengah (diukur dengan Lighthouse atau Performance API).

## 4. Pengguna dan masalah

- Pengguna yang ingin konsisten tetapi mudah lupa, atau merasa tidak melihat hasil dari usahanya.
- Masalah utama: progres tidak terlihat, sehingga motivasi turun setelah beberapa hari terlewat.
- Pengguna tidak ingin membuat akun atau mengirim data kebiasaan pribadi ke server.

## 5. Prinsip produk

1. **Data milik pengguna.** Semua data tersimpan di perangkat. Tidak ada akun, server, atau sinkronisasi di versi 1.
2. **Progres terlihat dalam hitungan detik.** Hari ini, minggu, bulan, dan tahun selalu bisa dilihat dari tab Statistik.
3. **Tenang dan tidak menghakimi.** Satu hari terlewat tidak menghapus pencapaian. Streak yang putus tidak menampilkan kata "gagal".
4. **Offline dulu.** Tidak ada fitur inti yang membutuhkan jaringan.

## 6. Ruang lingkup versi 1

### 6.1 Masuk

- Kebiasaan ya/tidak dan kebiasaan terukur (satuan, target minimal atau maksimal).
- Jadwal hari per kebiasaan (Min sampai Sab) dan waktu pengingat sebagai catatan.
- Tab Hari ini dengan strip 7 hari, ringkasan, dan daftar kebiasaan.
- Tab Tambah untuk membuat kebiasaan, termasuk pemilih warna, ikon, dan jenis.
- Ubah kebiasaan yang sudah dibuat, arsipkan, pulihkan, dan hapus permanen dari daftar arsip (F-12, F-13).
- Tab Statistik: periode minggu, bulan, tahun, dan 12 bulan; skor, streak, KPI, grafik garis, heatmap, batang bulanan, ringkasan, dan pencapaian.
- Bagikan streak sebagai gambar 1080 x 1350 dengan latar foto dari kamera atau galeri, atau warna kebiasaan.
- Tab Pengaturan: ekspor, impor, dan hapus semua data.
- Pemasangan sebagai aplikasi (installable) dan dukungan offline penuh.
- Pengingat dalam aplikasi, serta ekspor jadwal ke berkas kalender (.ics).

### 6.1a Masuk di versi 1.1

- Wrapped tahunan, hanya terbuka di bulan Desember: cerita bergaya story dengan gerak, dengan kartu 1080 x 1920 yang bisa diunduh dan dibagikan (F-14, bagian 8.10).

### 6.1b Masuk di versi 1.2

- Lencana level per kebiasaan, naik menurut streak terbaik, tampil di Statistik dan Hari ini, dan menjadi hiasan kartu Bagikan (F-15, bagian 8.11).
- Caption bawaan saat Bagikan streak, dan tombol "Salin caption" (F-07).

### 6.1c Masuk di versi 1.3

- Urutan kebiasaan di Hari ini dan Statistik: menu urutan dan atur urutan sendiri dengan seret (F-16, bagian 8.12).
- Ringkasan Statistik dan kartu kebiasaan yang lebih ringkas, dengan cincin dan batang tren (F-17).
- Tombol bertulisan diganti ikon yang umum dikenal (Bagikan, Tutup, Batal, Unduh, Salin), dengan nama aksesibel tetap ada (F-17).
- Gerak halus saat menekan, mencentang, dan membuka sheet, mati bila `prefers-reduced-motion` (bagian 8.13).

### 6.2 Tidak masuk

- Akun, sinkronisasi cloud, dan berbagi antar pengguna.
- Aplikasi Android native, widget layar utama, dan Health Connect.
- Alarm sistem dan integrasi langsung ke Google Calendar API. Lihat bagian 11 untuk batasan platform.
- Notifikasi latar belakang yang berjalan saat aplikasi tertutup (memerlukan Web Push dan server).

## 7. Model data

Disimpan di IndexedDB, database `kebiasaan`, object store `habits` dengan keyPath `id`. Satu baris per kebiasaan.

```ts
type Habit = {
  id: string;            // 'h' + timestamp, unik
  name: string;          // 1..60 karakter
  icon?: 'check' | 'gym' | 'book' | 'code' | 'drop' | 'run';  // default 'check'
  color: string;         // salah satu dari 6 warna palet (lihat design/DESIGN-SYSTEM.md)
  time: string;          // 'HH:mm' atau '' (tanpa pengingat)
  days: number[];        // 0 = Min ... 6 = Sab. Minimal 1 hari
  type?: 'yes' | 'num';  // default 'yes'
  unit?: string;         // hanya untuk 'num', maks 16 karakter
  target?: number;       // hanya untuk 'num', > 0
  targetType?: 'min' | 'max';  // hanya untuk 'num'
  done: Record<string, true | number>;  // kunci 'YYYY-MM-DD' tanggal lokal
  archivedAt?: string;   // 'YYYY-MM-DD' tanggal lokal saat diarsipkan. Kosong = aktif
};

type Store = {
  schemaVersion: 1;
  habits: Habit[];
};
```

Aturan data:

- Tanggal selalu tanggal lokal perangkat, bukan UTC. Kunci `done` dibentuk dari tahun, bulan, dan hari lokal.
- Nilai `0` pada kebiasaan terukur menghapus entri `done` untuk hari itu.
- Entri `done` hanya ditulis untuk hari yang dijadwalkan. Input pada hari tidak dijadwalkan tetap diperbolehkan, tetapi tidak dihitung.
- `archivedAt` bersifat opsional, jadi `schemaVersion` tetap 1. Cadangan lama tanpa field ini tetap bisa diimpor dan semua kebiasaannya dianggap aktif.
- Ekspor menyertakan `schemaVersion`. Impor menolak data tanpa `schemaVersion` yang dikenal.

## 8. Aturan logika

Semua aturan ini wajib diuji dengan unit test (lihat `tasks/phase-1-data-logic.md`).

### 8.1 Hari dijadwalkan dan selesai

- `isDue(h, k)`: `true` jika hari dari kunci `k` ada di `h.days`.
- `isDone(h, k)`:
  - Ya/tidak: `true` jika `h.done[k]` ada.
  - Terukur, aturan `min`: `true` jika nilai `>= target`.
  - Terukur, aturan `max`: `true` jika nilai `<= target`.
  - Nilai `0` atau tidak ada: `false`.

### 8.2 Streak

- Dihitung mundur dari hari ini.
- Hari yang tidak dijadwalkan dilewati dan tidak memutus streak.
- Hari dijadwalkan yang selesai menambah streak satu.
- Hari dijadwalkan yang belum selesai memutus streak, kecuali hari ini. Hari ini yang belum dicentang tidak memutus streak, karena pengguna masih punya waktu sepanjang hari.

Contoh: kebiasaan dijadwalkan Senin, Rabu, Jumat. Hari ini Rabu belum dicentang, Jumat dan Senin lalu selesai, Minggu tidak dijadwalkan. Streak = 2 (Senin dan Jumat), karena Rabu hari ini belum memutus.

**Catatan perbaikan:** prototipe versi awal memutus streak pada hari tidak dijadwalkan. Perilaku ini sudah diperbaiki di `design/reference/index.html` dan harus dipakai sebagai acuan.

### 8.3 Streak terpanjang

Sama dengan streak, tetapi berjalan dari tanggal entri pertama sampai hari ini, dan mengambil nilai terbesar.

### 8.4 Periode

| Periode | Rentang kunci |
| --- | --- |
| Minggu | 7 hari terakhir, termasuk hari ini |
| Bulan | Bulan berjalan, tanggal 1 sampai hari ini |
| Tahun | 1 Januari sampai hari ini |
| 12 bulan | 12 bulan kalender terakhir, termasuk bulan berjalan |

Hanya hari sampai hari ini yang dihitung. Hari setelah hari ini diabaikan.

### 8.5 Skor periode

- `due` = jumlah hari dijadwalkan dalam periode, sampai hari ini.
- `hit` = jumlah hari dijadwalkan yang `isDone`.
- `rate` = `round(hit / due * 100)`, atau `0` jika `due = 0`.

### 8.6 Total

- Total ya/tidak: jumlah hari yang `isDone`.
- Total terukur: jumlah nilai `done` dalam periode (dijumlahkan, satu desimal).

### 8.7 Ringkasan motivasi

| Skor periode | Teks |
| --- | --- |
| Tidak ada catatan | Belum ada catatan di periode ini. Mulai dari satu kebiasaan kecil hari ini. |
| 80 ke atas | Luar biasa. Konsistensimu sudah terlihat jelas di periode ini. |
| 50 sampai 79 | Sudah lebih dari separuh jalan. Pertahankan ritmenya. |
| 1 sampai 49 | Awal yang bagus. Setiap centang tetap berarti. |
| 0, tetapi ada catatan | Belum ada yang tercentang. Satu centang hari ini sudah cukup untuk mulai. |

### 8.8 Pencapaian

Berdasarkan total catatan selesai di semua kebiasaan: 10, 50, 100, 365, dan 1.000 catatan. Pencapaian yang sudah tercapai ditandai, dan satu pencapaian berikutnya ditampilkan sebagai "Berikutnya: X".

### 8.9 Ubah dan arsip

- Aktif berarti `archivedAt` kosong. Diarsipkan berarti `archivedAt` berisi kunci tanggal lokal saat arsip dibuat.
- Bisa diubah: nama, warna, ikon, waktu pengingat, hari, dan untuk jenis terukur: satuan, target, serta aturan target.
- Tidak bisa diubah: `id`, jenis (ya/tidak atau terukur), dan riwayat `done`. Jenis dikunci karena nilai `done` berbeda bentuk (`true` atau angka).
- Perubahan jadwal, target, atau aturan target berlaku ke seluruh riwayat, karena skor dan streak dihitung ulang dari data. Tidak ada versi lama. Entri `done` tidak dihapus saat sebuah hari dikeluarkan dari jadwal, hanya tidak dihitung (lihat bagian 7).
- Arsip: kebiasaan hilang dari Hari ini, Statistik (ringkasan, kartu, skor, streak), pengingat dalam aplikasi, ekspor .ics, dan pilihan di sheet Bagikan. Data dan riwayatnya tetap ada di IndexedDB dan di ekspor JSON.
- Pencapaian (8.8) dan angka "catatan selesai" di Pengaturan dihitung dari semua kebiasaan, termasuk yang diarsipkan, agar mengarsipkan tidak menurunkan pencapaian.
- Pulihkan: `archivedAt` dihapus. Hari selama diarsipkan tetap kosong, sehingga streak bisa kembali ke 0 sesuai 8.2. Tidak ada pengecualian.
- Hapus permanen: hanya dari daftar arsip di Pengaturan, dengan dua ketukan. Tidak bisa dibatalkan, dan hanya menghapus kebiasaan itu.

### 8.10 Wrapped (v1.1)

Ringkasan setahun, dihitung dari semua kebiasaan, termasuk yang diarsipkan (sejalan dengan 8.9). Seluruhnya dihitung di perangkat dari data `done`. Tidak ada data yang dikirim ke mana pun.

**Kapan tersedia.** Hanya jika bulan lokal adalah Desember. Tahunnya adalah tahun berjalan, dihitung dari 1 Januari sampai hari ini. Di luar Desember tidak ada tombol dan tidak ada layar Wrapped. Di Desember, selain kartu ajakan di Hari ini (yang bisa ditutup per hari), ada kartu di Pengaturan yang selalu bisa membukanya. Tidak ada Wrapped bulanan atau 12 bulan.

**Syarat data.** Minimal 14 hari berbeda yang memiliki sedikitnya satu catatan selesai di tahun itu. Kurang dari itu, Wrapped tidak ditawarkan.

**Ukuran yang dihitung** (semuanya untuk tahun itu, sampai hari ini):

| Nama | Aturan |
| --- | --- |
| `hari selesai` | jumlah hari kebiasaan `isDone`, semua kebiasaan (sama dengan 8.6) |
| `kesempatan` dan `skor` | jumlah hari dijadwalkan dan `round(selesai / kesempatan * 100)` (8.5). Khusus Wrapped, kesempatan sebuah kebiasaan dihitung mulai tanggal catatan pertamanya (kebiasaan yang baru dibuat Juli tidak dihukum untuk Januari sampai Juni) |
| `hari aktif` | jumlah hari berbeda yang punya minimal satu catatan selesai |
| `juara` | kebiasaan dengan skor tertinggi di antara yang punya minimal 14 hari dijadwalkan. Seri: yang hari selesainya lebih banyak. Bila tidak ada yang memenuhi: yang hari selesainya terbanyak |
| `streak terbaik` | streak terpanjang satu kebiasaan dalam tahun itu (aturan 8.3, mulai 1 Januari), beserta tanggal awal dan akhir |
| `bulan terbaik` dan `terlemah` | skor gabungan per bulan, hanya bulan dengan minimal 7 hari dijadwalkan. Bulan berjalan baru dihitung mulai tanggal 15 (bulan yang baru separuh jadi tidak adil). Seri: bulan yang lebih awal. Terlemah kosong bila hanya satu bulan memenuhi |
| `hari favorit` | hari dalam minggu dengan catatan selesai terbanyak (semua kebiasaan). Seri: yang lebih awal dalam urutan Senin sampai Minggu |
| `total terukur` | untuk kebiasaan terukur dengan jumlah nilai terbesar di tahun itu (`sumVal`), bila lebih dari 0 |
| `comeback` | jeda terpanjang antar dua hari aktif berurutan. Dihitung comeback bila jeda 14 hari atau lebih dan setelahnya ada minimal 7 hari aktif |

**Kepribadian.** Dipilih dengan aturan berurutan, yang pertama terpenuhi yang dipakai. Aturan ini deterministik: data yang sama selalu menghasilkan kepribadian yang sama.

| Urutan | Nama | Syarat | Kalimat |
| --- | --- | --- | --- |
| 1 | Si Maraton | streak terbaik 30 hari atau lebih | Napasmu panjang. Satu rangkaian yang tidak mau putus. |
| 2 | Si Konsisten | skor 75 atau lebih | Hari demi hari, kamu datang. Ritmemu stabil. |
| 3 | Si Comeback | ada comeback | Kamu pernah berhenti, lalu kembali dan bertahan. Itu yang paling sulit. |
| 4 | Si Sprinter | skor bulan terbaik 85 atau lebih, dan skor tahun di bawah 60 | Saat kamu fokus, hasilnya luar biasa. Tinggal diperpanjang napasnya. |
| 5 | Pejuang Akhir Pekan | Sabtu dan Minggu menyumbang 40% atau lebih dari hari selesai | Akhir pekan adalah waktumu. Hari kerja tinggal menyusul. |
| 6 | Si Pembangun | selain di atas | Fondasinya sudah ada. Tahun depan tinggal ditumpuk. |

**Teks.** Semua kalimat di layar ada di `design/SCREENS.md` layar 7 dan harus persis. Nada: hangat, tidak menghakimi. Tidak ada perbandingan dengan pengguna lain.

**Unduh.** Setiap layar cerita bisa diunduh sebagai PNG 1080 x 1920 (rasio story). Layar terakhir juga menyediakan Bagikan (Web Share berkas bila didukung) dan Unduh semua. Gambar dibuat di perangkat, memakai font yang dibundel.

**Gerak.** Layar cerita bergerak (hitung naik, cincin, batang tumbuh). Bila pengguna memilih `prefers-reduced-motion`, semua gerak dimatikan dan cerita tidak maju otomatis. Cerita bisa dijeda.

### 8.11 Lencana level (v1.2)

Tiap kebiasaan punya satu lencana, dihitung dari **streak terbaik** (8.3), jadi level tidak turun bila streak putus. Kebiasaan yang diarsipkan tetap menyimpan levelnya.

| Level | Nama | Streak terbaik minimal |
| --- | --- | --- |
| 1 | Pemula | 0 |
| 2 | Tunas | 7 |
| 3 | Pejuang | 21 |
| 4 | Mahir | 66 |
| 5 | Legenda | 100 |

- Sisa hari menuju level berikutnya = ambang level berikutnya dikurangi streak terbaik. Level 5 tidak punya level berikutnya.
- Kartu Bagikan level 1 tampil seperti kartu biasa. Level 2 sampai 5 menambah bingkai, medali, dan kilau yang makin mewah (`design/DESIGN-SYSTEM.md` 10.1).
- Tidak ada perbandingan dengan pengguna lain dan tidak ada data yang keluar dari perangkat.

### 8.12 Urutan kebiasaan (v1.3)

| Mode | Aturan |
| --- | --- |
| Urutanku (bawaan) | Menurut `order` yang diatur pengguna, lalu posisi di data bila `order` kosong |
| Nama A–Z | Abjad, tanpa membedakan huruf besar dan kecil |
| Streak tertinggi | Streak saat ini menurun |
| Skor tertinggi | Skor 30 hari (Hari ini) atau skor periode terpilih (Statistik), menurun |
| Belum selesai dulu | Yang belum selesai pada tanggal terpilih di atas |

- Semua mode stabil: seri jatuh ke urutan manual.
- Pilihan mode disimpan di perangkat (`localStorage`) dan berlaku di Hari ini dan Statistik. Ringkasan Statistik tidak terpengaruh.
- Atur urutan sendiri hanya di Hari ini. Memilihnya memindah mode ke Urutanku. Memindah satu baris memberi nomor `order` 0..n-1 ke kebiasaan aktif yang berubah, tersimpan di IndexedDB dan ikut ekspor.
- Di mode ini centang disembunyikan agar tidak tersentuh saat menyeret. Alternatif keyboard: panah atas dan bawah pada pegangan.

### 8.13 Gerak halus (v1.3)

Tekan tombol: mengecil 4%. Centang: membal ringan dan bergetar 8 ms bila didukung. Sheet naik 12 px. Menu urutan muncul dari pojok. Cincin, batang, dan bilah level tumbuh sekali saat tampil. Semua durasi dari token (`--dur-press`, `--dur-pop`, `--dur-fast`) dan mati bila gerak dikurangi.

## 9. Kebutuhan fungsional

| ID | Kebutuhan | Kriteria terima |
| --- | --- | --- |
| F-01 | Centang hari ini | Kebiasaan ya/tidak bisa dicentang dan dibatalkan. Status tersimpan di IndexedDB dan tetap ada setelah aplikasi ditutup lalu dibuka lagi. |
| F-02 | Isi hari sebelumnya | Pengguna bisa mengisi atau mengubah status 7 hari terakhir dengan mengetuk tanggal di strip. |
| F-03 | Kebiasaan terukur | Nilai harian bisa diisi dengan tombol tambah atau kurang (langkah 1) atau input langsung. Status selesai mengikuti aturan target. |
| F-04 | Hari tidak dijadwalkan | Hari di luar jadwal tampil redup, tidak dihitung dalam skor, dan tidak memutus streak. Tombol centang disembunyikan. |
| F-05 | Statistik periode | Empat pilihan periode menampilkan skor, total, streak, KPI, dan grafik yang sesuai. |
| F-06 | Ikon kebiasaan | Pengguna memilih satu ikon dari enam pilihan saat membuat kebiasaan. Ikon tampil di kartu bagikan. |
| F-07 | Bagikan streak | Pengguna memilih foto dari kamera atau galeri, atau memakai latar warna. Kartu bisa dibagikan lewat Web Share, atau diunduh sebagai PNG bila Web Share tidak tersedia. |
| F-08 | Ekspor dan impor | Data bisa diunduh sebagai berkas JSON dan diimpor kembali. Impor data yang tidak valid ditolak tanpa mengubah data yang ada. |
| F-09 | Pengingat dalam aplikasi | Saat aplikasi dibuka pada atau setelah waktu pengingat, muncul ringkasan kebiasaan yang belum dicentang hari itu. Dapat ditutup per hari. |
| F-10 | Pasang dan offline | Aplikasi bisa dipasang di layar utama. Setelah kunjungan pertama, seluruh aplikasi bisa dibuka dan dipakai tanpa jaringan. |
| F-11 | Ekspor jadwal ke kalender | Setiap kebiasaan bisa diekspor sebagai berkas .ics dengan pengulangan sesuai hari yang dijadwalkan. |
| F-12 | Ubah kebiasaan | Mengetuk nama kebiasaan di Hari ini membuka sheet Ubah. Nama, warna, ikon, hari, waktu, dan (untuk terukur) satuan, target, aturan target bisa diubah dan tersimpan di IndexedDB. Validasi sama dengan Tambah. Jenis tidak bisa diubah. |
| F-13 | Arsip kebiasaan | Kebiasaan bisa diarsipkan dari sheet Ubah. Kebiasaan arsip tidak tampil di Hari ini dan Statistik, tetapi riwayatnya tersimpan. Di Pengaturan, pengguna bisa memulihkannya atau menghapusnya permanen. |
| F-16 | Urutan kebiasaan (v1.3) | Ikon urut di atas daftar membuka menu lima mode dan "Atur urutan sendiri" (8.12). |
| F-17 | Tampilan ringkas dan ikon (v1.3) | Ringkasan Statistik: cincin skor, tiga angka (Selesai, Streak, Total), batang tren, satu kalimat motivasi, dan satu lencana pencapaian terakhir. Kartu kebiasaan: chip level, bilah kemajuan tipis, satu baris angka, grafik, dan visual periode. Tombol Bagikan streak, Tutup, dan Batal berupa ikon. |
| F-15 | Lencana level (v1.2) | Tiap kebiasaan punya level 1 sampai 5 menurut streak terbaik (8.11). Statistik menampilkan level, sisa hari ke level berikutnya, dan bilah kemajuan. Hari ini menampilkan medali kecil mulai level 2. Kartu Bagikan memakai hiasan sesuai level. |
| F-14 | Wrapped (v1.1) | Di bulan Desember, kartu ajakan "Wrapped" tampil di Hari ini bila syarat data terpenuhi. Mengetuknya membuka cerita layar penuh sesuai 8.10. Tiap layar bisa diunduh sebagai PNG 1080 x 1920, dan layar terakhir bisa dibagikan. Di luar Desember tidak ada akses. Kartu di Pengaturan selalu bisa membukanya sepanjang Desember. |

## 10. Kebutuhan non-fungsional

- **Offline:** service worker meng-precache seluruh aset. Uji dengan mode pesawat di perangkat sungguhan.
- **Performa:** layar utama tampil dalam 300 ms pada perangkat kelas menengah. Tidak ada permintaan jaringan selama penggunaan biasa.
- **Responsif:** layout benar pada lebar 360, 390, dan 430 px tanpa scroll horizontal. Lihat `design/SCREENS.md`.
- **Mode gelap:** mengikuti `prefers-color-scheme`. Token dark ada di `design/tokens.css`.
- **Pixel-perfect:** tampilan harus sama dengan screenshot di `design/screens/` dengan toleransi 1 px per sisi, pada lebar 390 px dan rasio piksel 2x.
- **Aksesibilitas:**
  - Target sentuh minimal 44 x 44 px.
  - Kontras teks minimal 4.5:1 (teks biasa) dan 3:1 (teks besar dan elemen UI).
  - Semua tombol ikon punya `aria-label`.
  - Fokus terlihat dengan cincin 2 px warna aksen.
  - Animasi berhenti bila `prefers-reduced-motion` aktif.
- **Browser yang didukung:** Chrome Android 120 ke atas, Safari iOS 17 ke atas, Edge dan Chrome desktop versi terbaru.
- **Privasi:** tidak ada pelacakan, tidak ada iklan, tidak ada permintaan jaringan ke pihak ketiga selain font yang sudah dibundel.

## 11. Batasan platform PWA

Bagian ini mengoreksi rencana sebelumnya yang berbasis Android native. Keputusan berikut berlaku untuk PWA.

| Fitur | Status di PWA | Alternatif |
| --- | --- | --- |
| Alarm sistem (AlarmClock) | Tidak tersedia | Pengingat dalam aplikasi (F-09) |
| Google Calendar / Calendar Provider | Tidak tersedia langsung | Ekspor .ics (F-11), lalu impor manual ke kalender |
| Google Calendar API | Membutuhkan OAuth dan kemungkinan server | Di luar v1 |
| Widget layar utama | Tidak tersedia | Di luar v1 |
| Health Connect | Tidak tersedia | Di luar v1 |
| Notifikasi saat aplikasi tertutup | Tidak andal. Web Push memerlukan server | Di luar v1. Notifikasi saat aplikasi terbuka bersifat opsional, lihat `tasks/phase-5-pengingat-integrasi.md` |
| Unduh berkas | Tersedia di browser biasa dan PWA terpasang | Di dalam pratinjau artifact tidak berfungsi. Ini hanya masalah lingkungan pratinjau |
| Web Share dengan berkas | Tersedia di Chrome Android. Tidak selalu tersedia di iOS | Fallback unduh PNG |
| Penyimpanan | Safari iOS dapat menghapus data situs yang tidak dibuka dalam beberapa minggu | Pasang ke layar utama, panggil `storage.persist()`, dan ingatkan pengguna untuk ekspor berkala |

## 12. Arsitektur teknis

- **Bahasa:** TypeScript (mode strict).
- **Build:** Vite.
- **PWA:** `vite-plugin-pwa` dengan strategi `generateSW` dan `registerType: 'autoUpdate'`.
- **Penyimpanan:** IndexedDB melalui pustaka `idb`.
- **Tampilan:** HTML dan CSS biasa. Token di `design/tokens.css`. Tidak ada framework UI.
- **Unit test:** Vitest. Semua fungsi di bagian 8 diuji.
- **End-to-end test:** Playwright pada Chromium, dengan lebar 360, 390, dan 430 px.
- **Hosting:** statis dengan HTTPS (wajib untuk service worker). Contoh: Netlify, Cloudflare Pages, atau GitHub Pages.

### 12.1 Struktur repo yang diharapkan

```
kebiasaan-harian/
  index.html
  public/
    icons/              # 192, 512, 512 maskable, 180 (apple-touch)
    fonts/              # Inter 400/500/600, Manrope 600/700 (woff2)
  src/
    main.ts             # startup, storage.persist, render pertama
    styles/
      tokens.css        # salinan dari design/tokens.css
      app.css
    domain/             # murni, tanpa DOM
      dates.ts          # dkey, parseKey, addDays, today
      habit.ts          # isDue, isDone, sumVal
      streak.ts         # streak, bestStreak
      stats.ts          # periodKeys, periodStat, stats, motivation, milestones
      chart.ts          # lineChart (menghasilkan SVG string)
      schema.ts         # validasi impor
      wrapped.ts        # ukuran dan kepribadian Wrapped (8.10)
    storage/
      db.ts             # IndexedDB
    ui/
      today.ts
      habit-form.ts     # form bersama untuk Tambah dan Ubah
      add.ts
      edit.ts           # sheet Ubah kebiasaan dan tombol arsip
      stats.ts
      settings.ts
      share.ts          # sheet bagikan dan drawCard
      reminder.ts       # F-09 dan F-11
      wrapped.ts        # cerita Wrapped, kartu ajakan, dan unduhan (F-14)
      badge-art.ts      # simbol dan medali lencana (F-15)
      badge-card.ts     # hiasan lencana di kartu Bagikan (F-15)
  tests/
    unit/
    e2e/
  vite.config.ts
  package.json
```

## 13. Risiko dan mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Data hilang saat ganti perangkat atau browser | Tinggi | Ekspor JSON yang mudah ditemukan, pengingat ekspor berkala, dan pesan jelas saat impor |
| Penyimpanan dihapus browser | Tinggi | `storage.persist()`, dan dorong pengguna memasang aplikasi |
| Pengingat tidak muncul saat aplikasi tertutup | Sedang | Diakui sebagai batasan. Pengingat dalam aplikasi sebagai pengganti |
| Kartu bagikan berbeda di perangkat | Sedang | Font dibundel. Tunggu `document.fonts.ready` sebelum menggambar |
| Foto besar membuat tab macet | Sedang | Perkecil foto ke maksimal 2160 px sisi terpanjang sebelum digambar |
| Pixel tidak sama dengan desain | Sedang | Uji regresi visual terhadap `design/screens/` |

## 14. Pertanyaan terbuka

1. Apakah pengguna perlu mengedit riwayat lebih dari 7 hari di versi 1? Asumsi sementara: tidak.
2. ~~Apakah kebiasaan perlu diarsipkan atau diedit setelah dibuat?~~ Diputuskan: ya, masuk v1 (F-12, F-13, bagian 8.9), dikerjakan di Fase 2. Prototipe belum punya fitur ini. Desainnya ada di `design/SCREENS.md` layar 6 dan layar 4, tanpa screenshot acuan.
3. Apakah ekspor perlu format selain JSON, misalnya CSV? Asumsi sementara: tidak di v1.

## 15. Rencana kerja

Setiap fase punya file sendiri di `tasks/`. Urutan wajib diikuti, kecuali task yang tidak bergantung pada yang lain.

| Fase | File | Isi |
| --- | --- | --- |
| 0 | `tasks/phase-0-bootstrap.md` | Proyek, PWA, font, ikon, offline |
| 1 | `tasks/phase-1-data-logic.md` | Penyimpanan dan semua aturan logika |
| 2 | `tasks/phase-2-screens-core.md` | Hari ini, Tambah, Pengaturan, ubah dan arsip kebiasaan |
| 3 | `tasks/phase-3-statistik.md` | Statistik dan grafik |
| 4 | `tasks/phase-4-bagikan.md` | Bagikan streak |
| 5 | `tasks/phase-5-pengingat-integrasi.md` | Pengingat dalam aplikasi, ekspor .ics |
| 6 | `tasks/phase-6-qa-rilis.md` | QA, uji offline, uji visual, rilis |

## Lampiran A. Status prototipe

Prototipe final ada di `design/reference/index.html`. Status tugas Fase 0 lama (dari PRD 1.0):

- Selesai: arah visual, statistik periode dan grafik garis, bagikan streak dengan overlay, pemilih ikon di form Tambah, perbaikan streak untuk hari tidak dijadwalkan.
- Belum: uji prototipe di layar 360 dan 430 px, uji 5 pengguna, revisi dari temuan uji. Semua dipindah ke `tasks/phase-6-qa-rilis.md`.
- Belum ada di prototipe: ubah dan arsip kebiasaan (F-12, F-13). Desainnya ditulis di `design/SCREENS.md` layar 6 dan layar 4, dan screenshot acuannya dibuat setelah implementasi (T6.3).
