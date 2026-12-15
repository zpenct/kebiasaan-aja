# Kebiasaan Harian: paket kerja

Paket ini berisi PRD, desain, dan task untuk membangun aplikasi PWA Kebiasaan Harian. Dokumen ditulis untuk dikerjakan oleh coding agent (Kiro) dan developer.

## Urutan membaca

1. `PRD.md`: apa yang dibangun, aturan logika, dan batasan platform.
2. `design/DESIGN-SYSTEM.md`: token, tipografi, komponen.
3. `design/SCREENS.md`: spesifikasi per layar dengan teks lengkap.
4. `design/screens/`: screenshot acuan pixel-perfect (390 px, 2x).
5. `design/reference/index.html`: prototipe final. Sumber untuk markup, SVG ikon, dan perilaku.
6. `tasks/`: kerjakan berurutan, fase 0 sampai 6. Fase 7 untuk Wrapped (v1.1), fase 8 untuk lencana level (v1.2), fase 9 untuk urutan dan tampilan ringkas (v1.3).

## Aturan untuk agent

- Jangan mengubah nilai desain di luar `design/tokens.css`. Bila ada yang tidak cocok dengan screenshot, screenshot yang menang, dan laporkan perbedaannya.
- Fungsi di `src/domain/` harus murni (tanpa DOM atau IndexedDB) dan punya unit test.
- Teks UI harus sama persis dengan `design/SCREENS.md`.
- Aturan streak mengikuti `PRD.md` bagian 8.2, bukan perilaku lama prototipe.
- Jangan memakai Google Fonts atau pihak ketiga saat runtime. Semua aset dibundel.
- Jangan membuat akun, server, atau sinkronisasi di v1 dan v1.1.

## Keputusan yang sudah diambil

| Keputusan | Sumber |
| --- | --- |
| PWA, bukan Android native | `PRD.md` bagian 2 |
| IndexedDB untuk data | `PRD.md` bagian 2 dan 7 |
| Vanilla TypeScript dengan Vite | `PRD.md` bagian 12 |
| Tampilan kartu, Inter dan Manrope, aksen hijau | `design/DESIGN-SYSTEM.md` |
| Streak melewati hari tidak dijadwalkan | `PRD.md` bagian 8.2 |
| Pengingat hanya saat aplikasi terbuka, ekspor .ics untuk kalender | `PRD.md` bagian 11 |
| Wrapped hanya di Desember, dihitung di perangkat, bisa diunduh sebagai PNG story | `PRD.md` bagian 8.10 |

## Menjalankan

```bash
npm install
npm run dev            # server pengembangan (service worker tidak aktif)
npm run build          # tsc + vite build, hasil di dist/
npm run preview        # sajikan dist/ di http://localhost:4173 (service worker aktif)
```

## Pengujian

```bash
npm run lint
npm run test:unit      # Vitest
npm run test:unit:tz   # Vitest di TZ=Asia/Makassar dan TZ=UTC
npx vitest run --coverage
npx playwright install chromium   # sekali saja
npm run test:e2e       # e2e di lebar 360, 390, 430; offline; axe-core; regresi visual
```

Regresi visual membandingkan dengan `design/screens/` (layar 01 sampai 05, dari prototipe) dan dengan acuan hasil implementasi (`design/screens/06-*`, `07-*`, `design/screens/dark/`, `tests/e2e/baseline/`). Wrapped punya acuan sendiri (`design/screens/08-wrapped-ajakan.png`, `design/screens/wrapped/`, `tests/e2e/baseline/wrapped-unduh-*`). Setelah mengubah tampilan dengan sengaja: `UPDATE_REFS=1 npx playwright test --project=visual`. Perintah ini tidak pernah menimpa `design/screens/01` sampai `05`.

## Deploy

Aplikasi adalah situs statis dan wajib disajikan lewat HTTPS agar service worker aktif.

- **Vercel:** impor repo, preset Vite. `vercel.json` sudah memuat CSP, cache, dan header keamanan (setara `public/_headers`, yang tidak dibaca Vercel). Bila mengubah salah satunya, ubah keduanya.
- **Netlify atau Cloudflare Pages:** build command `npm run build`, folder publikasi `dist`. `public/_headers` (CSP, cache, dan header keamanan) ikut tersalin ke `dist/`.
- **GitHub Pages:** sajikan di akar domain (domain khusus). Di sub-jalur seperti `/nama-repo/`, ubah `base` di `vite.config.ts` serta `start_url` dan `scope` manifest. Berkas `_headers` tidak dibaca di sini, jadi CSP tidak terpasang.
- Setelah deploy: buka URL di Chrome Android, pasang aplikasi, matikan jaringan, dan pastikan aplikasi tetap terbuka.

## Isi folder

```
kebiasaan-harian/
  README.md
  PRD.md
  design/
    DESIGN-SYSTEM.md
    SCREENS.md
    tokens.css
    tokens.json
    screens/            # 01 sampai 05, 390 px, 2x
    reference/index.html
  tasks/
    phase-0-bootstrap.md
    phase-1-data-logic.md
    phase-2-screens-core.md
    phase-3-statistik.md
    phase-4-bagikan.md
    phase-5-pengingat-integrasi.md
    phase-6-qa-rilis.md
    phase-7-wrapped.md
    phase-8-lencana.md
    phase-9-urutan-ringkas.md
```

## Catatan

- Screenshot dibuat dari prototipe dengan data acuan dan tanggal 7 Desember 2026. Bila tanggal berubah, tampilan heatmap dan streak akan berbeda, dan itu wajar.
- `design/reference/index.html` memakai Google Fonts untuk pratinjau. Aplikasi sebenarnya memakai font lokal di `public/fonts/` (T0.5) dan tidak memuat apa pun dari pihak ketiga.
- Struktur kode: `src/domain/` (logika murni, ada unit test), `src/storage/` (IndexedDB lewat `idb`), `src/ui/` (layar), `src/styles/`. Skrip bantu di `scripts/` (`make-icons.mjs` membuat ikon PNG).
