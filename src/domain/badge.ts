/** Lencana level kebiasaan (PRD 8.11). Murni, tanpa DOM. Level dihitung dari streak terbaik. */
export interface Badge {
  level: 1 | 2 | 3 | 4 | 5;
  name: string;
  /** Streak terbaik minimal untuk level ini. */
  min: number;
}

export const BADGES: readonly Badge[] = [
  { level: 1, name: 'Pemula', min: 0 },
  { level: 2, name: 'Tunas', min: 7 },
  { level: 3, name: 'Pejuang', min: 21 },
  { level: 4, name: 'Mahir', min: 66 },
  { level: 5, name: 'Legenda', min: 100 },
];

export interface BadgeStatus extends Badge {
  /** Level berikutnya, atau null bila sudah di level tertinggi. */
  next: Badge | null;
  /** Sisa hari streak terbaik menuju level berikutnya (0 bila tertinggi). */
  sisa: number;
  /** Kemajuan 0..100 di dalam level ini. */
  pct: number;
}

export function badgeFor(bestStreak: number): BadgeStatus {
  const best = Math.max(0, Math.floor(bestStreak));
  let i = 0;
  for (let k = 0; k < BADGES.length; k++) if (best >= BADGES[k].min) i = k;
  const cur = BADGES[i];
  const next = BADGES[i + 1] ?? null;
  if (!next) return { ...cur, next: null, sisa: 0, pct: 100 };
  const span = next.min - cur.min;
  return {
    ...cur,
    next,
    sisa: next.min - best,
    pct: Math.round(((best - cur.min) / span) * 100),
  };
}
