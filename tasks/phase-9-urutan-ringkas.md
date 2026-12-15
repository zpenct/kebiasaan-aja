# Fase 9: Urutan, tampilan ringkas, ikon, gerak (v1.3)

- Prasyarat: Fase 0 sampai 8 selesai.
- Acuan: `PRD.md` 8.12, 8.13, F-16, F-17; `design/SCREENS.md` (layar 1, 2, 5); `design/DESIGN-SYSTEM.md` 10.2.

## T9.1 Logika urutan
- `src/domain/sort.ts`: `sortHabits`, `reorder`; `summaryTrend` di `src/domain/stats.ts`; field `order` di `Habit` dan skema impor.
- Selesai jika: `tests/unit/sort.test.ts` lolos.

## T9.2 Urutan di UI
- `src/ui/sort.ts` (menu, mode tersimpan), seret dan panah di `src/ui/today.ts`.
- Selesai jika: `tests/e2e/urutan.spec.ts` lolos.

## T9.3 Ringkasan ringkas dan ikon
- Ringkasan dan kartu kebiasaan baru di `src/ui/stats.ts`, `src/ui/icons.ts`, tombol ikon di `index.html`.
- Selesai jika: axe 0 pelanggaran serius, tidak ada scroll horizontal di 360/390/430.

## T9.4 Gerak halus
- Blok "Gerak halus" di `src/styles/app.css`, token gerak.
- Selesai jika: gerak mati dengan `prefers-reduced-motion`, dan tombol Bagikan tetap menghasilkan PNG dengan cepat.

## Checklist
- [ ] T9.1
- [ ] T9.2
- [ ] T9.3
- [ ] T9.4
