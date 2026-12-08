# Fase 0: Bootstrap dan shell PWA

- Tujuan: proyek berjalan, bisa dipasang, dan layar kosong bisa dibuka offline.
- Prasyarat: baca `PRD.md` bagian 2, 10, 12, dan `design/DESIGN-SYSTEM.md` bagian 2 dan 3.
- Hasil: `npm run build` lolos, dan `npm run preview` bisa dibuka offline di Chrome.

## T0.1 Buat proyek

- Kerjakan: `npm create vite@latest kebiasaan-harian -- --template vanilla-ts`. Aktifkan TypeScript strict.
- Selesai jika: `npm run dev` menampilkan halaman Vite default tanpa error di konsol.

## T0.2 Pasang vite-plugin-pwa

- Kerjakan: pasang `vite-plugin-pwa`. Pakai `registerType: 'autoUpdate'` dan `strategies: 'generateSW'`. `globPatterns` mencakup `**/*.{html,css,js,svg,png,woff2}`.
- Selesai jika: `npm run build` menghasilkan `sw.js` dan `manifest.webmanifest` di `dist/`.

## T0.3 Manifest

- Kerjakan: isi manifest dengan `name: "Kebiasaan Harian"`, `short_name: "Kebiasaan"`, `start_url: "/"`, `display: "standalone"`, `lang: "id"`, `background_color: "#F4F6F3"`, `theme_color: "#F4F6F3"`.
- Ikon: 192, 512, dan 512 maskable (`purpose: "maskable"`).
- Selesai jika: Chrome DevTools → Application → Manifest tidak menampilkan error, dan "Install" tersedia.

## T0.4 Ikon

- Kerjakan: buat `public/icons/icon-192.png`, `icon-512.png`, `icon-512-maskable.png` (dengan area aman 80%), dan `apple-touch-icon-180.png`.
- Gambar: kotak aksen `#2F7D5B`, centang putih (path `M5 12l5 5 9-10`, stroke 2.2 pada viewBox 24).
- Tambahkan di `index.html`: `<link rel="apple-touch-icon" href="/icons/apple-touch-icon-180.png">` dan `<meta name="theme-color" content="#F4F6F3">`.
- Selesai jika: ikon tampil di layar utama Android setelah dipasang.

## T0.5 Font yang di-hosting sendiri

- Kerjakan: unduh Inter (400, 500, 600) dan Manrope (600, 700) dalam format woff2 ke `public/fonts/`. Tulis `@font-face` dengan `font-display: swap` di `src/styles/fonts.css`.
- Jangan memakai Google Fonts. Tidak ada `<link>` ke fonts.googleapis.com.
- Selesai jika: di DevTools → Network dengan mode offline, font tetap dimuat dari service worker.

## T0.6 Token CSS

- Kerjakan: salin `design/tokens.css` ke `src/styles/tokens.css`. Impor di `main.ts` sebelum `app.css`.
- Jangan menulis ulang nilai hex di `app.css`. Semua warna dan ukuran memakai `var(--...)`.
- Selesai jika: `grep -R "#[0-9A-Fa-f]\{6\}" src/styles/app.css` hanya menemukan nol kecocokan.

## T0.7 Shell HTML

- Kerjakan: tulis markup dasar sesuai `design/reference/index.html`: `.app`, `header.top` dengan `#dateLabel` dan `#screenTitle`, empat `<section>` (`#v-today`, `#v-stats`, `#v-add`, `#v-settings`), dan `nav.tabs` dengan empat tombol `data-view`.
- Selesai jika: struktur DOM cocok dengan prototipe. Ikon tab memakai path di `design/DESIGN-SYSTEM.md` bagian 8.

## T0.8 Router tab

- Kerjakan: tiap tombol tab menampilkan section yang sesuai dan mengubah `aria-current="page"`. Judul layar berubah sesuai `TITLES`: "Hari ini", "Statistik", "Kebiasaan baru", "Pengaturan".
- Selesai jika: pindah tab menjaga scroll di atas (`window.scrollTo(0, 0)`).

## T0.9 Gutter dan safe area

- Kerjakan: `body` memakai `padding-left: max(16px, env(safe-area-inset-left, 0px))` dan versi kanannya. `.app` max-width 440px, dipusatkan.
- Tambahkan `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`.
- Selesai jika: di lebar 360, 390, dan 430 px tidak ada scroll horizontal.

## T0.10 Service worker dan offline

- Kerjakan: pastikan precache mencakup seluruh aset build. Tambahkan `navigateFallback: '/index.html'`.
- Selesai jika: setelah kunjungan pertama, matikan jaringan di DevTools dan muat ulang. Aplikasi tampil dan tab bisa dipakai.

## T0.11 Persistensi penyimpanan

- Kerjakan: di `main.ts`, panggil `navigator.storage.persist()` sekali saat startup. Simpan hasilnya di `console.info` untuk debugging.
- Selesai jika: panggilan tidak melempar error bila API tidak didukung.

## T0.12 Lint dan test kosong

- Kerjakan: pasang ESLint, Prettier, Vitest, dan Playwright. Tambahkan skrip `test:unit`, `test:e2e`, dan `lint` di `package.json`.
- Selesai jika: `npm run lint` dan `npm run test:unit` berjalan (boleh tanpa test) tanpa error.

## Checklist keluar fase

- [x] `npm run build` lolos.
- [ ] Install dari Chrome Android berhasil, ikon benar. Belum diuji di perangkat. Chrome desktop melaporkan nol galat installability (`tests/e2e/offline.spec.ts`).
- [x] Offline berfungsi setelah kunjungan pertama. (Playwright, `context.setOffline`.)
- [x] Tidak ada request ke domain pihak ketiga. (Diuji di `offline.spec.ts`.)
