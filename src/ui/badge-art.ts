import type { BadgeStatus } from '../domain/badge';

/** Simbol tiap level pada kotak 24 x 24. Dipakai oleh SVG (DOM) dan Path2D (kartu bagikan). */
export const BADGE_SYMBOL: Record<number, { d: string; fill: boolean }> = {
  1: { d: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', fill: false },
  2: { d: 'M12 20v-9M12 11C12 7 9 5 5 5c0 4 3 6 7 6M12 14c0-3 2-5 6-5 0 3-2 5-6 5', fill: false },
  3: { d: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z', fill: true },
  4: { d: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z', fill: true },
  5: { d: 'M3 18h18l-1.5-9-4.5 4-3-6-3 6-4.5-4z', fill: true },
};

/** Medali kecil untuk Hari ini dan Statistik. Warna dari token --bd-N. */
export function badgeSvg(level: BadgeStatus['level'], size = 20): string {
  const s = BADGE_SYMBOL[level];
  const col = `var(--bd-${level})`;
  const sym = s.fill
    ? `<path d="${s.d}" fill="${col}"/>`
    : `<path d="${s.d}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  return (
    `<svg class="bd-ico" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">` +
    `<circle cx="12" cy="12" r="11" fill="none" stroke="${col}" stroke-width="1.5"/>` +
    `<g transform="translate(4.8 4.8) scale(0.6)">${sym}</g></svg>`
  );
}
