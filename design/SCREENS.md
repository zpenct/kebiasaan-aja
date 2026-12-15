# Spesifikasi layar: Kebiasaan Harian

Semua ukuran dalam px CSS pada lebar 390 px. Token dan nama kelas sesuai `tokens.css` dan `reference/index.html`. Screenshot acuan ada di `screens/` (rasio 2x, jadi ukuran di file dua kali lipat).

Data acuan untuk screenshot: tiga kebiasaan seed (lihat bagian 9 di bawah), tanggal Senin 7 Desember 2026.

## Layar 1: Hari ini

Acuan: `screens/01-hari-ini.png`

Urutan dari atas ke bawah:

1. **Header** (`.top`): padding 12px atas, 4px kiri, 16px bawah.
   - Eyebrow: "SENIN, 7 DESEMBER" (format `id-ID`, weekday dan tanggal, uppercase lewat CSS). 12px, `--muted`.
   - Judul: "Hari ini", 26px Manrope 700.
2. **Strip hari** (`.week`): grid 7 kolom, gap 6px, margin bawah 14px. Urutan Sel, Rab, Kam, Jum, Sab, Min, Sen (hari ini, paling kanan dan aktif).
3. **Kartu ringkasan** (`.card.summary`): padding 16px, radius 16.
   - "0/3": 28px Manrope 700.
   - "Tinggal 3 lagi.": 14px muted.
   - Bilah: tinggi 8px, radius pill, `--line`. Isi `--accent` dengan lebar sesuai proporsi.
4. **Daftar** (`ul.list`): gap 10px antar baris.
   - Baris: padding 12px 14px, radius 14, border 1px `--line`, latar `--surface`.
   - Bilah warna 4px di kiri, memanjang sepanjang baris.
   - Nama 14px 600. Meta 12px muted, dipisah " · ".
   - Centang 44px lingkaran, di kanan.
5. **Tab bar**: fixed bawah. Lihat DESIGN-SYSTEM.md bagian 7.11.

Status:

- Kosong (tanpa kebiasaan): satu baris teks "Belum ada kebiasaan. Ketuk Tambah untuk membuat yang pertama." dengan padding 16px 0, muted.
- Hari tanpa jadwal: ringkasan menampilkan "0/0" dan teks "Tidak ada kebiasaan terjadwal hari ini." Bilah 0%.
- Semua selesai: teks "Semua kebiasaan selesai.", bilah 100%.
- Baris tidak dijadwalkan: opacity 0.55, meta "Tidak dijadwalkan", tanpa kontrol.
- Kebiasaan terukur: kontrol numctl (langkah 1). Nilai kosong ditampilkan sebagai placeholder "0".

Teks meta baris (dipisah " · "):

- Pengingat: "Pengingat 07:00" bila ada waktu, atau "Tanpa pengingat".
- Target (terukur): "Min 8 gelas per hari" atau "Maks 8 gelas per hari" (satuan kosong: "Min 8 per hari").
- Streak: "Streak 5 hari".

Perilaku:

- Ketuk tanggal di strip: ubah tanggal yang dipilih, daftar dan ringkasan ikut berubah. Tidak ada pindah layar.
- Ketuk centang: toggle selesai untuk tanggal yang dipilih.
- Tombol + dan -: ubah nilai, minimum 0. Nilai 0 menghapus entri.
- Input angka: simpan saat `change`. Nilai negatif dianggap 0.
- Ketuk area nama dan meta baris (`.row-info`, tombol dengan tinggi minimal 44px): buka sheet Ubah kebiasaan (layar 6). Nama aksesibel tombol: teks tersembunyi (`.sr-only`) "Ubah kebiasaan: " di depan nama dan meta. Bukan `aria-label`, karena nama aksesibel harus memuat teks yang terlihat (WCAG 2.5.3, temuan axe). Berlaku juga untuk baris tidak dijadwalkan.
- Tombol tanggal di strip memakai `title` (mis. "Senin, 7 Desember"), bukan `aria-label`, dengan alasan yang sama.
- Banner pengingat (F-09, T5.1): bila ada kebiasaan yang waktunya sudah lewat dan belum dicentang, tampil kartu `.banner` (latar `--accent-soft`, border `--accent`, radius 14, padding 12px 14px) di atas strip hari: "Belum dicentang hari ini: {n} kebiasaan." dan tautan "Tutup" (teks `--ink`, bergaris bawah). "Tutup" menyembunyikannya sampai besok. Tanpa kebiasaan tertunda, area ini tidak ada dan tata letak sama dengan screenshot.
- Kebiasaan yang diarsipkan tidak muncul di daftar, ringkasan, maupun strip.

## Layar 1 (tambahan v1.3): bilah urutan

Di atas daftar kebiasaan: teks mode di kiri, ikon urut di kanan (menu sama dengan Statistik, ditambah "Atur urutan sendiri"). Dalam mode atur urutan: "Seret untuk mengatur urutan" dan tombol "Selesai"; tiap baris menampilkan pegangan (`aria-label="Geser: {nama}. Panah atas atau bawah untuk memindahkan"`) menggantikan centang.

## Layar 2: Statistik

Acuan: `screens/02-statistik.png`

1. **Header**: eyebrow tanggal, judul "Statistik".
2. **Chip periode** (`.chips`): gap 8px. Pilihan: Minggu, Bulan, Tahun, 12 bulan. Default Bulan.
3. **Kartu ringkasan** (`.summary-card`): border `--accent`, gap 12px.
   - Eyebrow: "Ringkasan bulan ini" (atau "minggu ini", "tahun ini", "12 bulan terakhir").
   - Baris angka: "{hit}" 34px Manrope, lalu "dari {due} kesempatan selesai · {rate}%" 13px muted.
   - Bilah skor.
   - Motivasi (lihat PRD bagian 8.7).
   - Dua kotak fakta: "Streak terpanjang saat ini (hari)" dan "Total catatan selesai".
   - "Perjalananmu dimulai {tanggal}." 12px muted (bila ada data).
   - Pencapaian (lihat PRD bagian 8.8).
4. **Kartu per kebiasaan** (`.hcard`), margin bawah 12px, berulang untuk tiap kebiasaan:
   - Header: dot warna, judul kebiasaan 17px Manrope 700, tombol "Bagikan streak".
   - KPI tiga kotak: "Skor periode" (persen), "Streak (hari)", dan "Total" atau "Total {satuan}" (terukur).
   - Grafik garis (lihat bagian 7.13 di DESIGN-SYSTEM.md). Muncul bila ada minimal 2 titik. Bila tidak, teks "Belum cukup data untuk grafik periode ini." 12px muted.
   - Visual periode:
     - Minggu: heatmap 7 kolom, 7 sel.
     - Bulan: heatmap 14 kolom, sel sesuai jumlah hari bulan.
     - Tahun: batang bulanan, 1 sampai bulan ini.
     - 12 bulan: batang bulanan, 12 bulan terakhir.
   - Legenda: "Belum", "Selesai", "Libur".

Teks motivasi, pencapaian, dan label dijelaskan di PRD bagian 8.

### Versi 1.3 (menggantikan butir kartu di atas)

Layar 2 tidak lagi dibandingkan dengan prototipe. Acuannya `tests/e2e/baseline/02-statistik.png`.

- **Bilah urutan** di bawah chip periode: teks mode (12px muted, mis. "Urutanku") di kiri, ikon urut (`aria-label="Urutkan"`) di kanan. Hanya tampil bila ada 2 kebiasaan atau lebih. Menu: "Urutanku", "Nama A–Z", "Streak tertinggi", "Skor tertinggi", "Belum selesai dulu".
- **Kartu ringkasan** (`.sumc`): eyebrow + lencana pencapaian terakhir; cincin skor 76px dengan persen; tiga angka "{hit}/{due} Selesai", "{n} Streak", "{n} Total"; batang tren (hari untuk Minggu dan Bulan, bulan untuk Tahun dan 12 bulan); motivasi 13px muted. Tidak ada lagi "Perjalananmu dimulai", "Berikutnya", dan kotak fakta.
- **Kartu kebiasaan**: header berisi dot, judul, chip level (ikon + nama) dan ikon bagikan (`aria-label="Bagikan streak: {nama}"`); bilah kemajuan level 4px; satu baris angka "{n}% Skor", "{n} Streak", "{n} Total"; grafik, visual periode, legenda. Sisa hari ke level berikutnya hanya untuk pembaca layar.

## Layar 3: Tambah

Acuan: `screens/03-tambah.png`

Urutan field, masing-masing dengan label 12px 600 muted:

1. **Nama kebiasaan**: input teks, maksimum 60 karakter. Placeholder "Misalnya: Membaca 10 halaman". Pesan error di bawah: "Nama kebiasaan belum diisi."
2. **Warna**: enam swatch 36px, aktif dengan border dan outline. Default warna pertama.
3. **Ikon**: enam chip dengan label Umum, Latihan, Belajar, Coding, Air, Lari. Default Umum. Chip aktif dengan `--accent-soft`.
4. **Jenis kebiasaan**: chip "Ya / Tidak" dan "Terukur". Default Ya / Tidak.
5. Bila Terukur dipilih, muncul tiga field:
   - **Satuan**: input teks, maksimum 16 karakter. Placeholder "Misalnya: halaman, km, gelas".
   - **Target per hari**: input angka desimal. Placeholder "Misalnya: 15". Error: "Isi target yang lebih dari 0."
   - **Aturan target**: chip "Minimal" dan "Maksimal". Default Minimal.
6. **Diulang pada**: tujuh chip Min, Sen, Sel, Rab, Kam, Jum, Sab. Default semua aktif. Error bila tidak ada yang aktif: "Pilih minimal satu hari."
7. **Pengingat**: input waktu, default "07:00".
8. **Tombol**: "Simpan kebiasaan", lebar 100%, gaya utama.

Perilaku:

- Simpan berhasil: kembali ke Hari ini dengan kebiasaan baru. Form direset untuk nama, satuan, dan target.
- Validasi dijalankan saat submit, bukan saat mengetik.

## Layar 4: Pengaturan

Acuan: `screens/04-pengaturan.png`

Kartu berjarak 10px: Data di perangkat ini, Ekspor, Impor, Kalender, Hapus semua. Kartu "Kebiasaan diarsipkan" (di bawah) muncul sebagai kartu kedua hanya bila ada kebiasaan yang diarsipkan, sehingga screenshot acuan tanpa arsip tetap berlaku.

1. **Data di perangkat ini**: judul 16px Manrope 700, teks "{n} kebiasaan · {m} catatan selesai". `n` = kebiasaan aktif, `m` = catatan selesai dari semua kebiasaan termasuk arsip. Bila ada arsip, tambahkan " · {k} diarsipkan". Catatan: "Tidak ada akun dan tidak ada server. Data hanya tersimpan di perangkat ini."
2. **Ekspor**: catatan "Salin cadangan dalam format JSON, lalu simpan di tempat yang aman." Textarea readonly berisi JSON. Tombol ghost "Salin data".
   - Dua tombol ghost sebaris: "Salin data" dan "Unduh berkas" (`.json`, nama `kebiasaan-harian-YYYY-MM-DD.json`). Berfungsi di PWA terpasang.
   - Setelah salin berhasil: label tombol "Tersalin". Gagal: "Pilih lalu salin manual" dan teks dipilih.
3. **Impor**: catatan "Tempel isi cadangan JSON. Data sekarang akan diganti." Textarea. Error: "Data tidak valid. Pastikan isinya hasil ekspor dari aplikasi ini." Dua tombol ghost sebaris: "Impor data" dan "Pilih berkas" (berkas `.json`, langsung diimpor setelah dipilih).
4. **Kalender** (T5.4, T5.6): catatan "Pengingat muncul saat aplikasi dibuka. Untuk pengingat di luar aplikasi, ekspor jadwal ke kalender lalu buka berkasnya." (teks ini menggantikan versi awal agar jelas cara mendapat alarm saat aplikasi tertutup). Tombol ghost "Ekspor ke kalender" mengunduh `kebiasaan-harian.ics` berisi satu kejadian berulang per kebiasaan aktif, dengan alarm (VALARM) tepat di waktu pengingat bagi kebiasaan yang punya waktu. Setelah diunduh tampil catatan kecil di bawah tombol. Tombol "Aktifkan notifikasi pengingat" hanya tampil di browser yang mendukung notifikasi terjadwal, dan izin diminta setelah diketuk. Bila belum ada kebiasaan: "Belum ada kebiasaan untuk diekspor."
5. **Hapus semua**: catatan "Semua kebiasaan dan riwayatnya akan hilang. Ekspor dulu bila perlu." Tombol bahaya "Hapus semua data".

Di bawah kartu terakhir: catatan 13px muted (T6.11) "Cadangkan data secara berkala: ekspor sekali seminggu dan simpan berkasnya di tempat lain. Di Safari iPhone, data situs bisa dihapus bila aplikasi lama tidak dibuka."

Catatan screenshot: `screens/04-pengaturan.png` dibuat sebelum tombol Unduh berkas, Pilih berkas, kartu Kalender, dan catatan cadangan ditambahkan. Bagian di atas kartu Kalender tetap dicocokkan di regresi visual.
   - Ketuk pertama: label berubah menjadi "Ketuk lagi untuk menghapus" selama 4 detik.
   - Ketuk kedua dalam 4 detik: hapus semua data, label kembali.

### Kartu tambahan di Pengaturan: Kebiasaan diarsipkan

Acuan: belum ada screenshot. Dibuat setelah implementasi (T6.3) sebagai `screens/07-pengaturan-arsip.png`. Kartu ini muncul hanya bila ada minimal satu kebiasaan diarsipkan, tepat di bawah kartu "Data di perangkat ini".

- Judul: "Kebiasaan diarsipkan", 16px Manrope 700.
- Catatan: "Tidak tampil di Hari ini dan Statistik. Riwayatnya tetap ada di ekspor." 12px muted.
- Daftar (gap 10px). Tiap item memakai gaya `.row` (DESIGN-SYSTEM 7.15), tanpa kontrol centang:
  - Bilah warna kebiasaan di kiri.
  - Nama 14px 600.
  - Meta 12px muted: "Diarsipkan 7 Des 2026 · 12 catatan selesai". Tanggal memakai `Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })`.
  - Baris tombol (`.row-actions`, gap 8px) di bawah meta: ghost kecil "Pulihkan" dan ghost kecil bahaya "Hapus permanen".
- Perilaku:
  - "Pulihkan": kebiasaan kembali aktif tanpa konfirmasi, hilang dari daftar ini, dan muncul lagi di Hari ini dan Statistik. Bila daftar jadi kosong, kartu ikut hilang.
  - "Hapus permanen": dua langkah. Ketuk pertama mengubah label menjadi "Ketuk lagi untuk menghapus" selama 4 detik. Ketuk kedua dalam 4 detik menghapus kebiasaan itu saja. Setelah 4 detik label kembali.
- `aria-label`: "Pulihkan: {nama}" dan "Hapus permanen: {nama}".

## Layar 5: Bagikan streak (sheet)

Acuan: `screens/05-bagikan-edit.png`

Sheet menutupi layar. Tiga langkah:

1. **Sumber**:
   - Teks: "Pilih foto sebagai latar. Kartu streak akan ditumpuk di atasnya."
   - Tombol utama "Ambil foto dengan kamera" (memicu input `capture="environment"`).
   - Tombol ghost "Pilih dari galeri".
   - Tombol ghost "Tanpa foto, pakai warna kebiasaan".
2. **Edit**:
   - Pratinjau canvas 1080 x 1350 ditampilkan lebar penuh (lihat DESIGN-SYSTEM.md bagian 10).
   - Label "Gaya" dan chip "Gelap" dan "Terang".
   - Label "Kebiasaan" dan chip nama kebiasaan.
   - Tombol ghost "Ganti foto", lalu tombol utama "Selesai".
3. **Hasil**:
   - Gambar PNG ditampilkan (foto dengan overlay kartu streak sudah menyatu di gambar).
   - Baris tombol: "Bagikan" (ikon share + teks), "Unduh" (ikon unduh, nama aksesibel "Unduh PNG"), dan "Salin" (ikon salin, nama aksesibel "Salin caption"; berubah jadi "Tersalin" selama 2 detik). "Ubah lagi" memakai ikon panah kembali.
   - Header sheet: "Tutup" (di sheet Ubah: "Batal") berupa ikon X dengan nama aksesibel yang sama.
   - Teks: "Tahan gambar untuk menyimpan, lalu bagikan dari galeri."
   - Tepat di bawah gambar, baris tombol (`.row-actions`, gap 8px, lebar penuh): tombol utama "Bagikan" dan tombol ghost "Unduh PNG". Keduanya sama lebar.
   - Tombol ghost "Ubah lagi" kembali ke langkah Edit.

Perilaku tombol (tugas fase 4):

- "Unduh PNG" selalu tampil dan menyimpan berkas `streak-{nama}.png`.
- "Bagikan" memakai Web Share dengan berkas PNG dan hanya tampil bila `navigator.canShare({ files })` true. Bila tidak didukung, "Unduh PNG" mengisi lebar penuh.
- Caption bawaan (dikirim sebagai `text` di Web Share dan disalin oleh "Salin caption"), dengan `{nama}`, `{n}` = streak saat ini, `{url}` = `location.origin`:
  - Streak 2 hari atau lebih: "✨ Akhirnya {n} hari konsisten {nama}. Tiap centang kecil ternyata ada gunanya 💪"
  - Streak 0 atau 1: "🌱 Mulai {nama} dari hari ini. Satu centang kecil dulu, yang penting jalan 💪"
  - Baris kosong, lalu penutup: "🙌 Kalau kamu juga lagi bangun kebiasaan, coba Kebiasaan Harian. Ringan, rapi, dan privat: {url}"
  - Gagal menyalin: "Caption tidak bisa disalin di perangkat ini."
- Hiasan kartu mengikuti level lencana kebiasaan (PRD 8.11, DESIGN-SYSTEM 10.1). Level 1 tidak menambah apa pun.
- Bila pengguna menutup lembar bagikan sistem (`AbortError`), tidak ada pesan error.
- Screenshot `screens/05-bagikan-edit.png` hanya menunjukkan langkah Edit, jadi tidak terpengaruh.

Header sheet: tombol "Tutup" di kiri, judul "Bagikan streak" di tengah, placeholder 52px di kanan.

### Lencana level (v1.2)

Acuan teks untuk layar 1 dan 2. Belum ada screenshot acuan dari prototipe.

- **Statistik**, di tiap kartu kebiasaan, di bawah baris judul: medali, "Level {n} · {Nama}", dan "{sisa} hari lagi ke {NamaBerikut}" (atau "Level tertinggi" di level 5), disusul bilah kemajuan.
- **Hari ini**: medali kecil di akhir nama kebiasaan, hanya level 2 ke atas. Teks meta tidak berubah.

## Layar 6: Ubah kebiasaan (sheet)

Acuan: belum ada screenshot. Dibuat setelah implementasi (T6.3) sebagai `screens/06-ubah-kebiasaan.png`. Sheet memakai komponen yang sama dengan Bagikan streak (DESIGN-SYSTEM 7.14) dan field yang sama dengan layar 3.

Header: tombol "Batal" di kiri (gaya `.link`), judul "Ubah kebiasaan" di tengah, placeholder 52px di kanan.

Urutan field (semua terisi dengan nilai kebiasaan saat ini):

1. **Nama kebiasaan**: sama dengan layar 3, maksimum 60 karakter.
2. **Warna**: enam swatch, yang aktif sesuai warna kebiasaan.
3. **Ikon**: enam chip.
4. **Jenis kebiasaan**: chip "Ya / Tidak" dan "Terukur", yang sesuai terpilih. Kedua chip nonaktif (DESIGN-SYSTEM 7.9). Di bawahnya catatan 12px muted: "Jenis tidak bisa diubah setelah kebiasaan dibuat."
5. Untuk jenis Terukur, tampil **Satuan**, **Target per hari**, dan **Aturan target**, sama dengan layar 3. Untuk Ya / Tidak, field ini tidak ada.
6. **Diulang pada**: tujuh chip hari.
7. **Pengingat**: input waktu.
8. Catatan 12px muted: "Perubahan jadwal dan target berlaku juga untuk riwayat sebelumnya."
9. Tombol utama "Simpan perubahan", lebar 100%.
10. Pemisah garis 1px `--line`, margin 24px 0.
11. Catatan 12px muted: "Kebiasaan hilang dari Hari ini dan Statistik. Riwayatnya tetap tersimpan dan bisa dipulihkan dari Pengaturan."
12. Tombol ghost "Arsipkan kebiasaan", lebar 100%.

Perilaku:

- Validasi saat submit, urutan dan pesan sama dengan layar 3 (nama, hari, target).
- "Simpan perubahan" berhasil: sheet menutup dan tampilan di belakangnya diperbarui.
- "Batal": sheet menutup tanpa menyimpan dan tanpa konfirmasi.
- "Arsipkan kebiasaan": langsung diarsipkan tanpa konfirmasi, karena bisa dipulihkan. Sheet menutup dan kebiasaan hilang dari Hari ini.
- Form ini tidak mengubah form Tambah (state keduanya terpisah).

## Layar 7: Wrapped (v1.1, hanya Desember)

Acuan: `screens/08-wrapped-ajakan.png`, `screens/09-wrapped-pengaturan.png`, dan `screens/wrapped/01-pembuka.png` sampai `08-ringkasan.png`. Dibuat dari implementasi dengan gerak dimatikan (reduced motion), karena belum ada prototipe.

Aturan hitung dan kepribadian ada di `PRD.md` 8.10. Warna dan gerak ada di `DESIGN-SYSTEM.md` 7.19.

### Kartu ajakan di Hari ini (`.wr-cta`)

Tampil di bawah banner pengingat, di atas strip hari. Hanya di Desember dan bila ada minimal 14 hari bercatatan di tahun itu. Latar gelap (token `--wr-*`) di mode terang maupun gelap, border `--wr-c1`.

- Eyebrow: "WRAPPED 2026" (tahun berjalan).
- Judul: "Lihat ceritamu tahun ini".
- Tombol utama: "Buka Wrapped". Tombol tautan: "Nanti" (menyembunyikan kartu sampai besok).

### Kartu di Pengaturan

Kartu pertama di Pengaturan, hanya di Desember dengan syarat data yang sama. Tidak terpengaruh "Nanti", supaya Wrapped selalu bisa dibuka lagi sepanjang Desember.

- Judul: "Wrapped 2026" (tahun berjalan).
- Catatan: "Ringkasan setahun kebiasaanmu. Tersedia sepanjang Desember."
- Tombol ghost: "Buka Wrapped".

### Cerita (layar penuh)

Dialog layar penuh, latar `--wr-bg`. Panggung berukuran rasio 9:16 (lebar `min(100vw, 100dvh * 9/16)`), tengah. Isi tiap layar adalah SVG 1080 x 1920. Bagian di luar rasio diisi latar yang sama.

Kontrol (HTML, di atas SVG):

- Bilah kemajuan: satu segmen per layar, tinggi 3px, di atas.
- Tombol ikon 44px di kanan atas: "Jeda" (berubah menjadi "Putar"), "Unduh layar ini", "Tutup".
- Ketuk 30% kiri: "Sebelumnya". Ketuk 70% kanan: "Berikutnya". Tahan: jeda sementara.
- Panah kiri dan kanan di keyboard, Escape menutup. Fokus tetap di dalam dialog, dan kembali ke tombol pembuka saat ditutup.
- Layar terakhir: dua tombol di bawah, "Bagikan" (hanya bila Web Share berkas didukung) dan "Unduh semua".
- Tiap layar maju otomatis setelah 6 detik (`--wr-dur-slide`). Layar terakhir tidak maju. Dengan reduced motion: tidak ada gerak dan tidak maju otomatis.

Setiap layar punya eyebrow di kiri atas ("WRAPPED 2026") dan "Kebiasaan Harian" di kaki. Zona aman story: tidak ada isi penting di 220 px teratas dan 250 px terbawah dari 1920.

| # | Layar | Teks (persis) | Gerak |
| --- | --- | --- | --- |
| 1 | Pembuka | eyebrow "KEBIASAAN HARIAN", tahun besar (mis. "2026"), "Setahun kebiasaanmu," dan "dirangkum." | Angka tahun muncul satu per satu, orbit berputar, titik warna melayang naik |
| 2 | Total | eyebrow "TOTAL", angka "hari selesai", "dari N kesempatan · P%", "Kamu mencentang di N hari berbeda." | Cincin terisi, angka berhitung naik |
| 3 | Juara | eyebrow "JUARA TAHUN INI", ikon dan nama kebiasaan, "P% dari N hari terjadwal" | Lingkaran ikon muncul membal, cincin berdenyut |
| 4 | Streak | eyebrow "STREAK TERBAIK", angka, "hari berturut-turut", "{nama} · {tgl} sampai {tgl}" (mis. "Study · 27 Jul sampai 1 Agu") | Angka berhitung naik, kotak hari muncul beruntun (maks. 42) |
| 5 | Bulan | eyebrow "BULAN TERBAIK", nama bulan, "P% hari selesai", "Paling pelan: {Bulan} (P%)." (hanya bila ada bulan terlemah) | Batang 12 bulan tumbuh, bulan terbaik berwarna |
| 6 | Hari | eyebrow "HARI FAVORIT", "Hari {nama hari}", "N catatan selesai," dan "paling banyak dibanding hari lain." | Batang 7 hari tumbuh, hari favorit berwarna |
| 7 | Angka (hanya bila ada kebiasaan terukur) | eyebrow "TOTAL ANGKA", jumlah, satuan (kosong: "kali"), nama kebiasaan | Angka berhitung naik, cincin putus-putus berputar |
| 8 | Kepribadian | eyebrow "KEPRIBADIANMU", motif, nama, dan kalimat dari `PRD.md` 8.10 | Motif tergambar, cincin berdenyut, nama muncul terlambat |
| 9 | Ringkasan | eyebrow "RINGKASAN", "Itu ceritamu di {tahun}.", "N" + "hari selesai", "N" + "hari streak terbaik", nama juara + "juara tahun ini", batang skor 12 bulan, nama kepribadian, "Sampai bertemu tahun depan." | Angka muncul beruntun, batang tumbuh |

Layar 3, 4, 5, 6, dan 7 dilewati bila datanya tidak ada (lihat `PRD.md` 8.10). Nomor di tabel mengikuti urutan penuh. Nama berkas unduhan memakai nomor urut sebenarnya: `wrapped-{tahun}-{nn}-{id}.png`, id: `pembuka`, `total`, `juara`, `streak`, `bulan`, `hari`, `angka`, `kepribadian`, `ringkasan`.

### Unduh

PNG 1080 x 1920 dibuat di perangkat dari SVG yang sama dengan tampilan, dengan font Manrope 700 dan Inter 600 tertanam. "Unduh layar ini" mengunduh satu layar. "Unduh semua" mengunduh semuanya berurutan. "Bagikan" memanggil Web Share dengan semua gambar. Gagal membuat gambar: banner galat "Gambar tidak bisa dibuat di perangkat ini." Gagal membagikan: "Gagal membagikan. Coba unduh gambarnya."

## Navigasi

- Tab bar fixed. Tab aktif ditandai `aria-current="page"`.
- Urutan tab: Hari ini, Statistik, Tambah, Pengaturan.
- Pindah tab: scroll ke atas, judul layar diganti. Tidak ada animasi pindah.
- Tombol "Bagikan streak" di Statistik membuka sheet di atas tab bar. Tutup kembali ke Statistik.
- Mengetuk nama kebiasaan di Hari ini membuka sheet Ubah kebiasaan di atas tab bar. Tutup kembali ke Hari ini.

## Data acuan untuk screenshot

Kebiasaan seed pada prototipe, dengan tanggal relatif terhadap hari ini:

| Nama | Ikon | Warna | Jenis | Hari | Waktu | Catatan selesai (offset hari yang lalu) |
| --- | --- | --- | --- | --- | --- | --- |
| Belajar 30 menit | book | #2F7D5B | Ya / Tidak | Min sampai Sab | 07:00 | 1, 2, 3, 4, 5, 7, 8, 9 |
| Olahraga ringan | run | #B8692A | Ya / Tidak | Sen, Rab, Jum | 18:30 | 2, 5, 7, 9, 12 |
| Minum air | drop | #3F6FB5 | Terukur, min 8 gelas | Min sampai Sab | kosong | 1:6, 3:8, 4:5, 6:9, 7:8 |

Format `offset:nilai` untuk terukur.
