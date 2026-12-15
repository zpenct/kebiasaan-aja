# Kebiasaan Harian: instruksi untuk Claude Code

Ini aplikasi PWA pelacak kebiasaan. Data tersimpan di perangkat (IndexedDB), tanpa akun dan tanpa server. Bahasa UI: Indonesia.

## Baca dulu, berurutan

1. `PRD.md`: tujuan, aturan logika (bagian 8), dan batasan PWA (bagian 11).
2. `design/DESIGN-SYSTEM.md` dan `design/tokens.css`: satu-satunya sumber nilai warna, ukuran, dan font.
3. `design/SCREENS.md`: spesifikasi tiap layar dan teks persis.
4. `design/screens/*.png`: acuan pixel-perfect (390 px, 2x). Bila ragu, screenshot yang menang. Kecuali: layar Ubah kebiasaan dan kartu arsip di Pengaturan belum punya screenshot dan belum ada di prototipe. Untuk keduanya, `design/SCREENS.md` (layar 6 dan kartu tambahan di layar 4) adalah acuannya.
5. `design/reference/index.html`: prototipe final. Sumber markup, path ikon, dan perilaku.
6. `tasks/phase-0-bootstrap.md` sampai `phase-6-qa-rilis.md`: kerjakan berurutan. `phase-7-wrapped.md` untuk v1.1 (Wrapped), `phase-8-lencana.md` untuk v1.2 (lencana level), `phase-9-urutan-ringkas.md` untuk v1.3 (urutan, tampilan ringkas, ikon, gerak).
7. `migrasi/`: data migrasi dari Loop Habit Tracker. Dipakai untuk uji impor di Fase 2 dan 6, lihat `migrasi/LAPORAN-MIGRASI.md`.

## Aturan wajib

- Stack: Vite + TypeScript strict, tanpa framework UI. IndexedDB lewat `idb`. Unit test Vitest, e2e Playwright.
- Logika di `src/domain/` murni (tanpa DOM atau IndexedDB) dan punya unit test.
- Streak melewati hari tidak dijadwalkan dan hari ini yang belum dicentang tidak memutus streak (`PRD.md` 8.2). Jangan menyalin perilaku lama dari prototipe bila berbeda.
- Jangan menulis nilai warna, ukuran, atau font di komponen. Pakai `var(--...)` dari `tokens.css`.
- Font dibundel lokal. Jangan memuat Google Fonts atau pihak ketiga saat runtime. App harus jalan offline.
- Teks UI harus sama persis dengan `design/SCREENS.md`.
- Jangan menambah akun, server, sinkronisasi, atau fitur di luar v1 sampai v1.3 (`PRD.md` bagian 6.1, 6.1a, 6.1b, 6.1c, dan 6.2).
- Wrapped (v1.1): hanya Desember, tanpa perbandingan antar pengguna, dan semua warna dari token `--wr-*`. Layar ini dan kartu ajakan tidak punya prototipe: `design/SCREENS.md` layar 7 yang menjadi acuan.

## Mulai dari mana

Mulai dari `tasks/phase-0-bootstrap.md`, task T0.1. Setiap task punya kriteria selesai. Centang checklist fase sebelum lanjut ke fase berikutnya.
