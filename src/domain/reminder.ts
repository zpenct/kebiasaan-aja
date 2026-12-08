import { dkey } from './dates';
import { activeHabits, isDone, isDue } from './habit';
import type { Habit } from './types';

const pad = (n: number): string => String(n).padStart(2, '0');

/**
 * Kebiasaan aktif yang dijadwalkan hari ini, belum selesai, dan waktu pengingatnya
 * sudah lewat. Kebiasaan tanpa waktu tidak dihitung (PRD F-09).
 */
export function pendingReminders(habits: Habit[], now: Date): Habit[] {
  const k = dkey(now);
  const hhmm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  return activeHabits(habits).filter(
    (h) => h.time !== '' && h.time <= hhmm && isDue(h, k) && !isDone(h, k),
  );
}
