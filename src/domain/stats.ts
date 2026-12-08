import { addDays, dkey, monthKeys, parseKey } from './dates';
import { countDone, isDone, isDue } from './habit';
import type { Habit, Period } from './types';

/** Kunci tanggal untuk periode (PRD 8.4). minggu/bulan/tahun berhenti di hari ini. */
export function periodKeys(period: Period, todayDate: Date): string[] {
  const todayKey = dkey(todayDate);
  if (period === 'minggu') {
    const out: string[] = [];
    for (let i = 6; i >= 0; i--) out.push(dkey(addDays(todayDate, -i)));
    return out;
  }
  if (period === 'bulan') {
    return monthKeys(todayDate).filter((k) => k <= todayKey);
  }
  if (period === 'tahun') {
    const out: string[] = [];
    for (let m = 0; m <= todayDate.getMonth(); m++) {
      out.push(...monthKeys(new Date(todayDate.getFullYear(), m, 1)));
    }
    return out.filter((k) => k <= todayKey);
  }
  // semua: 12 bulan kalender terakhir, semua hari dalam bulan
  const out: string[] = [];
  for (let i = 11; i >= 0; i--) {
    out.push(...monthKeys(new Date(todayDate.getFullYear(), todayDate.getMonth() - i, 1)));
  }
  return out;
}

export type PeriodStat = { due: number; hit: number; rate: number };

/** Skor periode (PRD 8.5). Hari setelah hari ini diabaikan. */
export function periodStat(h: Habit, keys: string[], todayDate: Date): PeriodStat {
  const todayKey = dkey(todayDate);
  let due = 0;
  let hit = 0;
  for (const k of keys) {
    if (k > todayKey) continue;
    if (isDue(h, k)) {
      due++;
      if (isDone(h, k)) hit++;
    }
  }
  return { due, hit, rate: due ? Math.round((hit / due) * 100) : 0 };
}

/** Ada catatan (entri `done` bernilai) di periode, sampai hari ini? */
export function hasRecords(habits: Habit[], keys: string[], todayDate: Date): boolean {
  const todayKey = dkey(todayDate);
  return habits.some((h) => keys.some((k) => k <= todayKey && !!h.done[k]));
}

/** Teks motivasi (PRD 8.7). */
export function motivation(rate: number, hasData: boolean): string {
  if (!hasData)
    return 'Belum ada catatan di periode ini. Mulai dari satu kebiasaan kecil hari ini.';
  if (rate >= 80) return 'Luar biasa. Konsistensimu sudah terlihat jelas di periode ini.';
  if (rate >= 50) return 'Sudah lebih dari separuh jalan. Pertahankan ritmenya.';
  if (rate > 0) return 'Awal yang bagus. Setiap centang tetap berarti.';
  return 'Belum ada yang tercentang. Satu centang hari ini sudah cukup untuk mulai.';
}

export type Milestone = { n: number; label: string };

export const MILESTONES: Milestone[] = [
  { n: 10, label: '10 catatan' },
  { n: 50, label: '50 catatan' },
  { n: 100, label: '100 catatan' },
  { n: 365, label: '365 catatan' },
  { n: 1000, label: '1.000 catatan' },
];

/** Pencapaian (PRD 8.8): yang sudah tercapai dan satu berikutnya. */
export function reachedMilestones(total: number): { reached: Milestone[]; next: Milestone | null } {
  return {
    reached: MILESTONES.filter((m) => total >= m.n),
    next: MILESTONES.find((m) => total < m.n) ?? null,
  };
}

/** Total catatan selesai dari semua kebiasaan, termasuk arsip (PRD 8.9). */
export function totalDone(habits: Habit[], todayDate: Date): number {
  const todayKey = dkey(todayDate);
  return habits.reduce((n, h) => n + countDone(h, Object.keys(h.done), todayKey), 0);
}

/** Kunci catatan paling awal di semua kebiasaan, atau null. */
export function firstDoneKey(habits: Habit[]): string | null {
  let min: string | null = null;
  for (const h of habits) {
    for (const k of Object.keys(h.done)) if (!min || k < min) min = k;
  }
  return min;
}

/** Tanggal paling awal sebagai Date, atau null. */
export function firstDoneDate(habits: Habit[]): Date | null {
  const k = firstDoneKey(habits);
  return k ? parseKey(k) : null;
}
