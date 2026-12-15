# Fase 8: Lencana level (v1.2)

- Tujuan: tiap kebiasaan naik level menurut streak terbaik, dan kartu Bagikan berhias sesuai level.
- Prasyarat: Fase 0 sampai 7 selesai.
- Acuan: `PRD.md` 8.11 dan F-15, `design/SCREENS.md` (lencana level dan layar 5), `design/DESIGN-SYSTEM.md` 7.20 dan 10.1.

## T8.1 Logika

- Kerjakan: `src/domain/badge.ts` (murni): `BADGES` dan `badgeFor(bestStreak)`.
- Selesai jika: `tests/unit/badge.test.ts` lolos, termasuk batas 6/7, 20/21, 65/66, 99/100 dan nilai di luar jangkauan.

## T8.2 Tampilan

- Kerjakan: `src/ui/badge-art.ts` (medali SVG), baris lencana di Statistik, medali kecil di Hari ini, token `--bd-*`.
- Selesai jika: tidak ada nilai warna di komponen, tidak ada scroll horizontal di 360/390/430, axe 0 pelanggaran serius.

## T8.3 Kartu Bagikan

- Kerjakan: `src/ui/badge-card.ts` dan panggilannya di `drawCard`.
- Selesai jika: level 1 identik dengan kartu sebelumnya, level 2 sampai 5 makin mewah, dan unduhan PNG tetap 1080 x 1350.

## T8.4 Uji

- Kerjakan: `tests/e2e/badge.spec.ts`, perbarui acuan visual yang berubah (`UPDATE_REFS=1` dengan Chromium Playwright, bukan Chrome sistem).

## Checklist

- [ ] T8.1
- [ ] T8.2
- [ ] T8.3
- [ ] T8.4
