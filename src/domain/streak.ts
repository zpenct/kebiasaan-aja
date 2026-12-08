import { addDays, dkey, parseKey } from './dates';
import { isDone, isDue } from './habit';
import type { Habit } from './types';

const MAX_DAYS = 3660;

/**
 * Streak (PRD 8.2): mundur dari hari ini. Hari tidak dijadwalkan dilewati.
 * Hari dijadwalkan yang selesai menambah satu. Hari dijadwalkan yang belum selesai
 * memutus streak, kecuali hari ini.
 */
export function streak(h: Habit, todayDate: Date): number {
  const todayKey = dkey(todayDate);
  let n = 0;
  let d = todayDate;
  for (let i = 0; i < MAX_DAYS; i++) {
    const k = dkey(d);
    if (isDue(h, k)) {
      if (isDone(h, k)) n++;
      else if (k !== todayKey) break;
    }
    d = addDays(d, -1);
  }
  return n;
}

/** Streak terpanjang (PRD 8.3): dari entri pertama sampai hari ini, tanpa pengecualian hari ini. */
export function bestStreak(h: Habit, todayDate: Date): number {
  const keys = Object.keys(h.done).sort();
  if (!keys.length) return 0;
  let best = 0;
  let run = 0;
  let d = parseKey(keys[0]);
  while (d <= todayDate) {
    const k = dkey(d);
    if (isDue(h, k)) {
      if (isDone(h, k)) {
        run++;
        if (run > best) best = run;
      } else run = 0;
    }
    d = addDays(d, 1);
  }
  return best;
}
