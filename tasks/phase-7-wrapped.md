# Fase 7: Wrapped (v1.1)

- Tujuan: ringkasan tahunan bergaya story, hanya di Desember, yang bisa diunduh dan dibagikan.
- Prasyarat: Fase 0 sampai 6 selesai.
- Acuan: `PRD.md` 8.10 dan F-14, `design/SCREENS.md` layar 7, `design/DESIGN-SYSTEM.md` 7.19.

## T7.1 Logika

- Kerjakan: `src/domain/wrapped.ts` (murni): `wrappedYear`, `wrappedAvailable`, `computeWrapped`, `bestRun`, `findComeback`, `pickPersona`.
- Selesai jika: unit test (`tests/unit/wrapped.test.ts`) lolos di `TZ=Asia/Makassar` dan `TZ=UTC`, termasuk setiap urutan aturan kepribadian, seri juara, bulan berjalan sebelum tanggal 15, dan data kosong.

## T7.2 Layar cerita

- Kerjakan: `src/ui/wrapped-slides.ts` (SVG per layar, murni string) dan `src/ui/wrapped.ts` (dialog, bilah kemajuan, ketuk, jeda, keyboard, hitung naik, fokus).
- Selesai jika: urutan layar, navigasi ketuk dan keyboard, jeda, maju otomatis 6 detik, Escape, perangkap fokus, dan reduced motion lolos di e2e (`tests/e2e/wrapped.spec.ts`).

## T7.3 Kartu ajakan

- Kerjakan: kartu di Hari ini, hanya Desember dan minimal 14 hari aktif, dengan "Nanti" per hari.
- Selesai jika: tidak tampil di luar Desember atau pada data contoh, tidak membuat layar melebar di 360 sampai 430 px.

## T7.4 Unduh dan bagikan

- Kerjakan: render SVG ke PNG 1080 x 1920 dengan font tertanam, "Unduh layar ini", "Unduh semua", dan "Bagikan" (Web Share berkas).
- Selesai jika: PNG berukuran tepat 1080 x 1920 dan sama dengan acuan (`tests/e2e/baseline/wrapped-unduh-*.png`), satu berkas per layar, Bagikan tersembunyi bila tidak didukung.

## T7.5 QA

- Kerjakan: axe-core (terang dan gelap) untuk kartu dan semua layar cerita, regresi visual dengan data impor Loop (`design/screens/wrapped/`), lint, tsc, build.
- Selesai jika: semua lolos. Acuan visual dibuat dari implementasi dan perlu disetujui pemilik produk.

## Checklist

- [x] T7.1 Logika
- [x] T7.2 Layar cerita
- [x] T7.3 Kartu ajakan
- [x] T7.4 Unduh dan bagikan
- [x] T7.5 QA otomatis
- [ ] Dicoba di Android sungguhan (gerak, Web Share, unduhan ke galeri)
- [ ] Diunggah sebagai story Instagram atau WhatsApp dan dilihat hasilnya
- [ ] Persetujuan pemilik produk atas desain dan aturan kepribadian
