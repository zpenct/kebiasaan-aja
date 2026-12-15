# Design System: Kebiasaan Harian

Dokumen ini adalah sumber kebenaran visual. Kode harus memakai token dari `tokens.css`, tidak menulis ulang nilai hex atau ukuran di komponen. Bila ada yang tidak sesuai dengan screenshot di `screens/`, screenshot yang menang, lalu laporkan perbedaannya.

Referensi lengkap:

- `tokens.css`: token untuk CSS (light dan dark).
- `tokens.json`: token yang sama dalam format JSON.
- `SCREENS.md`: spesifikasi per layar, lengkap dengan teks.
- `screens/*.png`: screenshot 390 px, rasio 2x, dibuat dari `reference/index.html`.
- `reference/index.html`: prototipe final. Sumber untuk markup, SVG ikon, dan perilaku.

## 1. Prinsip visual

1. **Tenang.** Satu warna aksen, banyak ruang kosong, tidak ada efek bayangan.
2. **Progres jelas.** Warna kebiasaan menjadi kode visual untuk data (heatmap, grafik, bilah). Aksen hijau dipakai untuk status dan tombol.
3. **Sentuhan nyaman.** Semua target sentuh minimal 44 px.
4. **Konsisten dengan sistem.** Mode gelap otomatis, tanpa pilihan manual di v1.

## 2. Warna

### 2.1 Token dasar

| Token | Light | Dark | Dipakai untuk |
| --- | --- | --- | --- |
| `--bg` | `#F4F6F3` | `#0F1412` | Latar halaman, bagian dalam kartu, input |
| `--surface` | `#FFFFFF` | `#171F1B` | Kartu, baris kebiasaan, bar tab, sheet |
| `--ink` | `#16201B` | `#E8EFEA` | Teks utama, angka, centang aktif |
| `--muted` | `#65716B` | `#8C9A92` | Label, meta, teks sekunder, ikon tidak aktif |
| `--line` | `#E0E6E1` | `#26312C` | Border kartu, pemisah, track bilah, sel kosong heatmap |
| `--accent` | `#2F7D5B` | `#6FC29A` | Tombol utama, strip tanggal aktif, bilah progres, tab aktif, pencapaian |
| `--accent-soft` | `#DCEFE5` | `#1E3A2E` | Latar tanggal aktif, tab aktif, chip aktif, pencapaian |
| `--on-accent` | `#FFFFFF` | `#0F1412` | Teks di atas `--accent` |
| `--warn` | `#A35B1C` | `#E3A36A` | Pesan error, tombol hapus. Light digelapkan dari `#B8692A` agar kontras teks 12px minimal 4.5:1 (hasil audit axe, Fase 6) |

### 2.2 Palet kebiasaan

Enam warna untuk kebiasaan, dipilih di form Tambah. Warna ini sama di light dan dark, karena dipakai sebagai warna data.

| Token | Hex | Contoh pemakaian |
| --- | --- | --- |
| `--habit-1` | `#2F7D5B` | Bilah kiri baris, heatmap, grafik garis |
| `--habit-2` | `#3F6FB5` | |
| `--habit-3` | `#B8692A` | |
| `--habit-4` | `#8A4FB0` | |
| `--habit-5` | `#C0405A` | |
| `--habit-6` | `#2E8C8C` | |

Kebiasaan baru memakai `#2F7D5B` secara default.

### 2.3 Aturan kontras

- Teks biasa: minimal 4.5:1 terhadap latarnya.
- `--muted` di atas `--surface` light: `#65716B` terhadap `#FFFFFF` memenuhi 4.5:1. Jangan dipakai di atas `--accent-soft`.
- Warna kebiasaan di atas `--surface`: uji setiap warna. Bila di bawah 3:1 untuk elemen grafis, tambahkan tepi, bukan mengubah warna.

## 3. Tipografi

Font di-hosting sendiri: Inter (400, 500, 600) dan Manrope (600, 700), format woff2 di `public/fonts/`.

| Peran | Font | Ukuran | Bobot | Catatan |
| --- | --- | --- | --- | --- |
| Eyebrow (tanggal) | Inter | 12px | 400 | Uppercase, letter-spacing 0.06em, warna `--muted` |
| Judul layar | Manrope | 26px | 700 | Letter-spacing -0.01em |
| Ringkasan hari ini | Manrope | 28px | 700 | Angka `0/3`, tabular-nums |
| Nama kebiasaan | Inter | 14px | 600 | |
| Meta baris | Inter | 12px | 400 | Warna `--muted` |
| Body, tombol | Inter | 14px | 400 / 600 | Tombol memakai 600 |
| Chip | Inter | 13px | 400 | Chip aktif tetap 400, warna `--ink` |
| Angka hari (strip) | Inter | 16px | 600 | |
| Label hari (strip) | Inter | 12px | 400 | Warna `--muted` |
| Angka KPI | Manrope | 20px | 700 | tabular-nums |
| Label KPI | Inter | 11px | 400 | Warna `--muted` |
| Angka ringkasan periode | Manrope | 34px | 700 | line-height 1 |
| Teks motivasi | Inter | 14px | 400 | |
| Judul kartu statistik | Manrope | 17px | 700 | Nama kebiasaan di header kartu |
| Judul kartu pengaturan | Manrope | 16px | 700 | "Data di perangkat ini", "Ekspor", dst |
| Judul sheet | Inter | 18px | 700 | Default h2, verifikasi di Fase 6 | |
| Label grafik | Inter | 22px (dalam viewBox 960) | 400 | Warna `--muted`. Ukuran SVG mengikuti lebar |

Aturan:

- Semua angka yang bisa berubah memakai `font-variant-numeric: tabular-nums`.
- Tidak ada teks di bawah 11px, kecuali label batang bulan (10px).

## 4. Spasi, radius, dan ukuran

### 4.1 Spasi

Skala: 2, 4, 6, 8, 10, 12, 14, 16, 24, 32 px. Pemakaian utama:

| Tempat | Nilai |
| --- | --- |
| Gutter layar | 16px (ditambah `env(safe-area-inset-*)`) |
| Padding `.app` | 8px atas, 120px bawah (ruang untuk tab bar) |
| Header layar | padding 12px atas, 4px kiri, 16px bawah |
| Jarak antar blok di stack | 10px |
| Strip hari ke ringkasan | margin-bottom 14px |
| Padding kartu | 16px |
| Padding baris kebiasaan | 12px vertikal, 14px horizontal |
| Gap dalam baris | 12px |
| Gap chip | 8px |
| Gap field | 6px, margin bawah field 16px |
| Gap bar tab | 4px, padding 8px 8px dan bawah `calc(10px + safe-area)` |

### 4.2 Radius

| Token | Nilai | Dipakai untuk |
| --- | --- | --- |
| `--r-4` | 4px | Sel heatmap, glyph kecil |
| `--r-6` | 6px | Track batang bulan |
| `--r-12` | 12px | Tanggal di strip, input, kpi, tab |
| `--r-14` | 14px | Tombol utama, baris kebiasaan |
| `--r-16` | 16px | Kartu, sheet canvas |
| `--r-pill` | 99px | Chip, badge, bilah progres, tombol ghost kecil |

### 4.3 Ukuran komponen

| Komponen | Ukuran |
| --- | --- |
| Lingkaran centang | 44 x 44, border 2px |
| Tombol + dan - | 36 x 36, lingkaran, border 1px |
| Input angka | 64 x 44, radius 12 |
| Swatch warna | 36 x 36, lingkaran, border 3px transparan, outline 1px |
| Bilah warna kebiasaan | lebar 4px, tinggi penuh baris, radius 4 |
| Dot warna (header statistik) | 10 x 10, lingkaran |
| Ikon tab | 22 x 22 |
| Ikon centang | 20 x 20 |
| Sel heatmap | rasio 1:1, gap 4px, 14 kolom (statistik) atau 7 kolom (minggu) |
| Batang bulanan | tinggi area 120px, 12 kolom, gap 4px |

## 5. Elevasi, border, dan garis

- Tidak ada bayangan kecuali cincin fokus dan cincin "hari ini" pada heatmap.
- Border 1px memakai `--line`. Kartu, baris, input, dan sheet memakai border ini.
- Kartu ringkasan statistik memakai border `--accent`.
- Cincin "hari ini" pada heatmap: `box-shadow: 0 0 0 2px var(--surface), 0 0 0 3px var(--ink)`.

## 6. Fokus dan interaksi

- Fokus: `outline: 2px solid var(--accent); outline-offset: 2px` untuk semua elemen interaktif.
- Tombol menggunakan `cursor: pointer`.
- Transisi hanya pada lebar bilah progres, `0.3s`. Nonaktif jika `prefers-reduced-motion`.
- Tidak ada animasi masuk untuk layar atau kartu.

## 7. Komponen

### 7.1 Strip tanggal (`.week`, `.day`)

- Grid 7 kolom, gap 6px, margin bawah 14px.
- Tiap tombol: padding 8px 0, radius 12, border 1px transparan, label 12px `--muted`, angka 16px 600 `--ink`.
- Aktif (`aria-pressed="true"`): latar `--accent-soft`, border `--accent`.
- Urutan: 6 hari lalu sampai hari ini, hari ini paling kanan.

### 7.2 Kartu (`.card`)

- Latar `--surface`, border 1px `--line`, radius 16, padding 16.
- Tidak ada bayangan.

### 7.3 Ringkasan hari ini (`.summary`)

- Kartu dengan gap 12px dan margin bawah 14px.
- Baris atas: angka `0/3` (28px Manrope 700) dan teks status (muted).
- Bilah: tinggi 8px, radius pill, track `--line`, isi `--accent`, lebar `var(--p)`.

### 7.4 Baris kebiasaan (`.row`)

- Flex, align center, gap 12px, padding 12px 14px, radius 14, latar `--surface`, border 1px `--line`.
- Anatomi: bilah warna (4px) | info (nama dan meta) | kontrol (centang atau numctl).
- Nama: 14px 600, `overflow-wrap: anywhere`. Meta: 12px muted.
- Tidak dijadwalkan: bilah warna `opacity: 0.55`, nama berwarna `--muted`, kontrol disembunyikan. (Awalnya seluruh baris `opacity: 0.55`, tetapi teksnya gagal kontras 4.5:1 pada audit Lighthouse.)
- Area info (`.row-info`): tombol tanpa gaya bawaan, rata kiri, tinggi minimal 44px, mengisi sisa lebar. Mengetuknya membuka sheet Ubah kebiasaan. Fokus memakai cincin standar (bagian 6).

### 7.5 Centang (`.check`)

- Lingkaran 44px, border 2px `--line`, latar transparan, ikon muted.
- Aktif (`aria-pressed="true"`): latar dan border `--accent`, ikon `--on-accent`, ikon centang 20px.
- `aria-label`: "Tandai selesai: {nama}" atau "Batalkan: {nama}".

### 7.6 Kontrol angka (`.numctl`)

- Flex, gap 6px. Urutan: tombol `-` (36px), input (64x44, radius 12, border 1px `--line`, bg `--bg`, 16px tabular-nums, text-align center), tombol `+` (36px).
- Input `inputmode="decimal"`.

### 7.7 Tombol

| Varian | Latar | Border | Teks | Radius |
| --- | --- | --- | --- | --- |
| Utama (`.btn`) | `--accent` | `--accent` | `--on-accent`, 14px 600 | 14 |
| Ghost (`.btn.ghost`) | transparan | `--accent` | `--accent` | 14 |
| Bahaya (`.btn.danger`) | transparan | `--warn` | `--warn` | 14 |
| Ghost kecil (`.ghost-sm`) | transparan | `--accent` | `--accent`, 13px 600 | pill, padding 6px 12px |
| Ghost kecil bahaya (`.ghost-sm.danger`) | transparan | `--warn` | `--warn`, 13px 600 | pill, padding 6px 12px |

Lebar tombol utama 100%, padding 14px 16px. Tombol berdampingan memakai `.row-actions` dengan gap 8px.

### 7.8 Field dan form

- Label: 12px 600 `--muted`, letter-spacing 0.02em.
- Input teks dan waktu: padding 12px 14px, radius 12, border 1px `--line`, bg `--bg`, lebar 100%.
- Textarea: min-height 110px, font mono 12px.
- Pesan error: 12px `--warn`, `min-height: 1em`.
- Field: flex column, gap 6px, margin bawah 16px.

### 7.9 Chip (`.chip`)

- Padding 8px 12px, radius pill, border 1px `--line`, 13px, warna `--muted`.
- Aktif: latar `--accent-soft`, border `--accent`, warna `--ink`.
- Kelompok chip: flex wrap, gap 8px.
- Nonaktif (`disabled`): opacity 0.55, `cursor: not-allowed`, tanpa efek tekan. Chip yang terpilih tetap memakai gaya aktif.

### 7.10 Swatch warna

- 36px lingkaran, latar `--c`, border 3px transparan, outline 1px `--line` dengan offset 2px.
- Aktif: border 3px `--surface`, outline 2px `--ink`.

### 7.11 Tab bar (`.tabs`)

- Fixed bawah, lebar `min(440px, 100%)`, pusat horizontal.
- Grid 4 kolom, gap 4px, padding 8px 8px `calc(10px + env(safe-area-inset-bottom))`.
- Latar `--surface`, border atas 1px `--line`.
- Tiap tab: padding 8px 0, radius 12, flex column, gap 4px, 12px, warna `--muted`, ikon 22px.
- Aktif (`aria-current="page"`): warna `--accent`, latar `--accent-soft`.

### 7.12 Statistik

- Header kartu (`.hhead`): flex, align center, gap 10px, margin bawah 12px. Isi: dot warna (10px), judul 17px Manrope 700, tombol ghost kecil "Bagikan streak".
- KPI (`.kpis`): grid 3 kolom, gap 8px, margin bawah 14px. Tiap sel: latar `--bg`, radius 12, padding 10px. Angka 20px Manrope 700, label 11px `--muted`.
- Kartu ringkasan (`.summary-card`): kartu dengan border `--accent`, gap 12px.
  - Angka periode 34px Manrope, dengan teks "dari X kesempatan selesai · Y%" 13px muted.
  - Motivasi 14px.
  - Dua kotak fakta (`.facts`): grid 2 kolom, gap 8px, tiap kotak latar `--bg`, radius 12, padding 10px.
  - Pencapaian (`.milestones`): flex wrap, gap 6px. Badge radius pill, padding 4px 10px, 12px. Tercapai: latar `--accent-soft`, border `--accent`. Belum: border dashed `--line`, warna muted.
- Heatmap (`.heat`): grid 14 kolom (atau 7 untuk minggu), gap 4px, sel rasio 1:1, radius 4. Kosong: `--line`. Selesai: `--c`. Libur: outline dashed `--line` tanpa isi. Hari ini: cincin.
- Batang bulanan (`.months`): grid 12 kolom, gap 4px, tinggi 120px, align end. Track radius 6, latar `--bg`. Isi `--c` dengan radius 6px atas. Label 10px muted.
- Legenda (`.legend`): flex, gap 6px, 11px muted, kotak 10px radius 3. Teks: "Belum", "Selesai", "Libur".

### 7.13 Grafik garis (SVG)

- `viewBox="0 0 960 260"`, lebar 100%, tinggi otomatis.
- Margin: kiri 64, kanan 16, atas 16, bawah 44.
- Grid: 3 garis horizontal (0, setengah, maksimum) di `--line`, stroke 2.
- Label sumbu: 22px `--muted`, Inter, di kiri (anchor end, x = 54).
- Garis: stroke `--c` lebar 5, lingkar bulat.
- Area: `--c` dengan opacity 0.12.
- Titik terakhir: lingkaran r 9 `--c`.
- Label tanggal awal dan akhir di bawah: kiri (anchor start) dan kanan (anchor end), y = 252.
- Target (terukur): garis putus-putus 2px `--ink` dengan dash 10 8, label "Target {nilai}" di atas kanan.
- Caption di bawah: 12px `--muted`.

### 7.14 Sheet bagikan (`.sheet`)

- Fixed, inset 0, latar `--bg`, z-index 50, scroll vertikal. Padding 8px 0 32px, gutter 16px.
- Konten maksimal 440px, dipusatkan.
- Header: flex space-between, padding 8px 0 16px. Judul 18px, bobot 700 (default h2, verifikasi di Fase 6). Tombol "Tutup" dengan gaya `.link` (accent, 600).
- Canvas pratinjau dan hasil: lebar 100%, radius 16, border 1px `--line`.

### 7.15 Baris arsip (`.row.archived`)

- Dipakai di kartu "Kebiasaan diarsipkan" di Pengaturan (SCREENS.md, kartu tambahan).
- Gaya dasar sama dengan `.row` (7.4): bilah warna 4px, padding 12px 14px, radius 14, border 1px `--line`. Latar `--bg` agar terbaca sebagai item di dalam kartu, bukan kartu di dalam kartu.
- Tanpa centang dan tanpa numctl. Isi: nama (14px 600), meta (12px muted), lalu `.row-actions` (gap 8px, margin-top 8px) berisi dua tombol ghost kecil.
- Tidak memakai opacity redup. Teksnya harus tetap terbaca penuh (aturan kontras bagian 2.3).

### 7.17 Banner (`.banner`)

- Flex, align center, gap 12px, padding 12px 14px, radius 14, latar `--accent-soft`, border 1px `--accent`. Teks 14px `--ink`. Tautan "Tutup" memakai `--ink` bergaris bawah (accent di atas accent-soft tidak mencapai kontras 4.5:1).
- Varian galat (`.banner.error`): latar `--surface`, border dan teks `--warn`. Role `alert`, hilang sendiri setelah 8 detik.

### 7.18 Utilitas

- `.sr-only`: teks hanya untuk pembaca layar (posisi absolut 1x1 px, `clip`).
- `.err.lazy`: pesan galat yang tidak memakan ruang saat kosong (`:empty` disembunyikan). Pesan galat nama tetap memesan ruang, sesuai screenshot 03.
- `.lc-target`: garis target grafik, stroke `--muted` lebar 2, dash 10 8 (mengikuti screenshot 02, bukan `--ink`).
- Tab aktif: label `--ink`, ikon `--accent`, latar `--accent-soft`. Tanggal aktif di strip: label `--ink`. Keduanya menggantikan teks `--accent`/`--muted` di atas `--accent-soft` yang gagal kontras 4.5:1.

### 7.16 Sheet Ubah kebiasaan

- Memakai `.sheet` (7.14), tetapi isinya field form dari layar 3 dan bukan canvas. Header: "Batal" (`.link`), judul 18px 700, placeholder 52px.
- Pemisah sebelum blok arsip: garis 1px `--line`, margin 24px 0.
- Catatan di bawah label field (mis. jenis terkunci): 12px `--muted`, margin-top 6px.

### 7.19 Wrapped (v1.1)

Layar cerita selalu gelap dan tidak mengikuti tema aplikasi. Semua warna datang dari token `--wr-*` (di `tokens.css`). SVG dan canvas tidak membaca `var()`, jadi `src/ui/wrapped.ts` membaca token lewat `getComputedStyle` lalu memasukkan nilainya ke SVG. Tidak ada nilai warna yang ditulis di kode.

| Token | Nilai | Peran |
| --- | --- | --- |
| `--wr-bg` | `#0B0F0D` | latar dasar |
| `--wr-ink` | `#FFFFFF` | teks utama |
| `--wr-soft` | `#B9C3BD` | teks sekunder dan eyebrow |
| `--wr-faint` | `#2A3430` | trek, garis halus |
| `--wr-c1` sampai `--wr-c6` | `#6FC29A`, `#7AA7F0`, `#F0A266`, `#C68BF0`, `#F06B88`, `#5FD0D0` | aksen per layar (hijau, biru, jingga, ungu, merah muda, tosca) |
| `--wr-dur-slide` | `6s` | lama satu layar |
| `--wr-dur-in` | `0.8s` | masuknya elemen |

Latar tiap layar: warna dasar, dua lingkaran gradien radial besar (aksen layar dan aksen pendamping) yang melayang pelan. Tipe: angka dan judul Manrope 700, sisanya Inter 600. Ukuran dalam satuan SVG (1080 lebar), mis. angka besar 250 sampai 360, judul 110 sampai 170, teks isi 40 sampai 60.

Gerak (kelas di `app.css`, semuanya mati pada `prefers-reduced-motion`): `wr-in` (naik dan muncul), `wr-pop` (membal dari nol), `wr-bar` (tumbuh dari bawah), `wr-ring` (cincin terisi), `wr-draw` (garis tergambar), `wr-pulse` (cincin berdenyut), `wr-spin` (putar), `wr-float` (titik melayang), `wr-blob` (latar). Penundaan lewat `--d`. Angka berhitung naik lewat JavaScript (1,5 detik, ease-out), nilai akhir sudah ada di teks.

## 8. Ikon

Ikon kebiasaan: enam path SVG viewBox 24x24, stroke 2.2, round cap dan join, stroke `#FFFFFF` di atas kotak aksen. Sumber path: `ICON_PATH` di `reference/index.html`.

| Kunci | Label | Path |
| --- | --- | --- |
| `check` | Umum | `M5 12l5 5 9-10` |
| `gym` | Latihan | `M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12` |
| `book` | Belajar | `M4 4h7v16H4zM13 4h7v16h-7z` |
| `code` | Coding | `M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16` |
| `drop` | Air | `M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z` |
| `run` | Lari | `M13 4a2 2 0 1 0 .01 0M7 21l3-5 3 2 2-4 3 1M9 12l3-3 4 2` |

Ikon tab: garis 2px, round cap dan join, 22px, `currentColor`. Bentuknya ikut `reference/index.html`.

## 9. Ikon bagikan (kartu 1080 x 1350)

Kotak ikon di kartu: 104 x 104, radius 30, latar `--habit-*` kebiasaan, ikon 64 x 64 di dalamnya dengan offset 20px.

## 10. Kartu bagikan (canvas)

Ukuran: 1080 x 1350 px. Margin kiri-kanan M = 90 px.

| Elemen | Posisi | Font | Warna |
| --- | --- | --- | --- |
| Label nama kebiasaan (uppercase, letter-spacing 5px) | x=M, y=170 | Inter 600 34px | warna kebiasaan |
| Kotak ikon | x=W-M-104, y=84, 104 x 104, radius 30 | | warna kebiasaan |
| Judul "Streak N hari" atau "Mulai lagi hari ini" | x=M, y=300 | Manrope 700 92px | ink (gelap: putih, terang: #16201B) |
| Tanggal | x=M, y=362 | Inter 400 36px | soft (66% ink) |
| Heatmap 16 minggu | mulai y=430, kolom gx=60, baris gy=52, sel 46 px, radius 10 | | kosong: 14% ink, selesai: warna kebiasaan |
| Rentang tanggal dan legenda | y=834 | Inter 400 30px | soft |
| Statistik kiri-atas "Total selesai" | x=M, y=920 (label), y=1012 (nilai) | label Inter 400 32px soft, nilai Manrope 700 96px ink | |
| Statistik kanan-atas "Skor 30 hari" | x=560, y=920 dan 1012 | | |
| Statistik kiri-bawah "Streak terpanjang" | x=M, y=1060 dan 1152 | | |
| Statistik kanan-bawah "Mulai sejak" | x=560, y=1060 dan 1152 | | |
| Footer "Kebiasaan Harian" | x=M, y=1260 | Manrope 600 40px | ink |
| Meta "N CATATAN · dd/mm/yy" | x=M, y=1306 | Inter 400 28px | soft |

Gaya:

- **Gelap:** ink putih, soft 66% putih, kosong 14% putih. Scrim gelap: atas 0.62, tengah 0.66, bawah 0.94 (warna #080B0A).
- **Terang:** ink #16201B, soft 65% ink, kosong 12% ink. Scrim putih: atas 0.55, 45% 0.8, bawah 0.94.
- **Latar tanpa foto:** gradasi linear dari warna kebiasaan (kiri atas) ke #0E1311 (kanan bawah).
- **Latar dengan foto:** cover (skala terbesar), diletakkan di tengah.

Catatan implementasi:

- Tunggu `document.fonts.ready` sebelum menggambar agar font sama dengan halaman.
- Perkecil foto dulu ke sisi terpanjang 2160 px.
- Gunakan `ctx.letterSpacing` hanya jika didukung (`'letterSpacing' in ctx`).
- Ekspor: `canvas.toBlob('image/png')`.

### 10.1 Hiasan lencana di kartu (v1.2)

Digambar paling akhir di atas kartu. Warna dari token `--bd-1` sampai `--bd-5` dan `--wr-c1` sampai `--wr-c6` (dibaca lewat `getComputedStyle`). Medali di kanan bawah: pusat (W-M-70, 1225), radius 70. Teks "LEVEL N" (Inter 600 26px, letter-spacing 4px, soft) dan nama level (Manrope 700 48px, ink) rata kanan di kiri medali.

| Level | Hiasan |
| --- | --- |
| 1 Pemula | Tidak ada. Kartu apa adanya. |
| 2 Tunas | Bingkai 4px di inset 26 (`--bd-2`), medali cincin tipis dengan simbol tunas. |
| 3 Pejuang | Bingkai ganda (6px di inset 24 dan 2px di inset 44, `--bd-3`), medali cincin tebal dengan simbol perisai. |
| 4 Mahir | Bingkai emas bergradasi 8px dengan cahaya, bingkai dalam tipis, 10 kilau, medali bercahaya dengan simbol bintang. |
| 5 Legenda | Bingkai holografik (gradasi `--wr-c1` sampai `--wr-c6`) 10px dengan cahaya, dua bingkai dalam, 22 kilau warna-warni, sinar di belakang medali, medali holografik dengan simbol mahkota. |

Posisi kilau tetap (bukan acak) supaya gambar selalu sama.

### 7.20 Lencana level (v1.2)

Token: `--bd-1` `#8C9A92` (Pemula), `--bd-2` `#6FC29A` (Tunas), `--bd-3` `#7AA7F0` (Pejuang), `--bd-4` `#F0C05A` (Mahir), `--bd-5` `#C68BF0` (Legenda). Sama di mode terang dan gelap.

- Medali: lingkaran 1.5px dengan simbol di tengah (kotak 24 x 24, jalur di `src/ui/badge-art.ts`, dipakai juga oleh canvas). Ikon, bukan teks, jadi tidak diuji kontras teks.
- Baris lencana di kartu Statistik (`.bdrow`): di bawah header kartu. Medali 32px, teks "Level N · Nama" 13px semibold, di bawahnya 12px muted "N hari lagi ke Nama" atau "Level tertinggi", lalu bilah 4px (trek `--line`, isi warna level).
- Medali kecil di Hari ini (`.bd-mini`): 16px, setelah nama kebiasaan, hanya level 2 ke atas. Teks tersembunyi untuk pembaca layar: "(level Nama)".

### 10.2 Ikon dan gerak (v1.3)

- Ikon garis 24 x 24, stroke 2, `currentColor`, jalur di `src/ui/icons.ts`: share, close, back, download, copy, check, sort, grip. Ikon selalu `aria-hidden`; tombol ikon wajib punya `aria-label`. Tombol ikon 44px (36px di dalam kartu dan banner).
- Token gerak: `--dur-press` 0.12s, `--dur-pop` 0.28s, `--dur-fast` 0.3s, `--ease-out`, `--ease-spring`, `--shadow-lift`. Semuanya 0s bila `prefers-reduced-motion`.
- Cincin skor: `.ring`, lingkar 4.5, dasar `--line`, isi `--accent`. Batang tren: `.spark`, 36px, batang `--accent`, hari tanpa jadwal `--line`.
- Jangan memakai animasi `animation` pada `main > section` : di Chromium ini membuat `canvas.toBlob` tertunda beberapa detik. Kartu Bagikan memakai `toDataURL` agar tidak bergantung pada waktu senggang.

## 11. Teks dan bahasa

- Bahasa: Indonesia. Format tanggal `id-ID`. Tanggal panjang: "Senin, 7 Desember".
- Tanpa emoji. Tanpa huruf kapital seluruhnya kecuali label eyebrow dan label kecil.
- Kalimat pendek. Pesan error menyebut apa yang harus diperbaiki.

## 12. Mode gelap

- Otomatis dari `prefers-color-scheme`. Atribut `data-theme` disediakan untuk pengujian, bukan untuk pengguna.
- Warna kebiasaan tidak berubah antara light dan dark.
- Uji setiap layar di kedua mode.

## 13. Lebar layar

- Uji wajib: 360, 390, dan 430 px.
- Tidak ada scroll horizontal di lebar apa pun.
- Di atas 440 px, konten tetap 440 px dan dipusatkan.
