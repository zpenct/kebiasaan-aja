import { dkey, parseKey, today } from './dates';
import type { Habit } from './types';

export function isDue(h: Habit, k: string): boolean {
  return h.days.includes(parseKey(k).getDay());
}

/** Ya/tidak: ada entri = selesai. Terukur: nilai harus memenuhi target. */
export function isDone(h: Habit, k: string): boolean {
  const v = h.done[k];
  if (!v) return false;
  if (h.type === 'num') {
    if (typeof v !== 'number') return false;
    const target = h.target ?? 0;
    return h.targetType === 'max' ? v <= target : v >= target;
  }
  return true;
}

/** Jumlah nilai terukur dari kunci yang ada, sampai hari ini (satu desimal). */
export function sumVal(h: Habit, keys: string[], todayKey: string = dkey(today())): number {
  let s = 0;
  for (const k of keys) {
    const v = h.done[k];
    if (k <= todayKey && typeof v === 'number') s += v;
  }
  return Math.round(s * 10) / 10;
}

/** Jumlah hari yang `isDone`, sampai hari ini. */
export function countDone(h: Habit, keys: string[], todayKey: string = dkey(today())): number {
  let n = 0;
  for (const k of keys) if (k <= todayKey && isDone(h, k)) n++;
  return n;
}

export function activeHabits(habits: Habit[]): Habit[] {
  return habits.filter((h) => !h.archivedAt);
}

export function archivedHabits(habits: Habit[]): Habit[] {
  return habits.filter((h) => !!h.archivedAt);
}

export type HabitPatch = Partial<
  Pick<Habit, 'name' | 'color' | 'icon' | 'time' | 'days' | 'unit' | 'target' | 'targetType'>
>;

/**
 * Ubah kebiasaan. Hanya field yang boleh diubah (PRD 8.9) yang diterima.
 * `id`, `type`, `done`, dan `archivedAt` tidak pernah berubah. Untuk jenis `yes`,
 * `unit`, `target`, dan `targetType` diabaikan.
 */
export function applyEdit(h: Habit, patch: HabitPatch): Habit {
  const next: Habit = { ...h, days: [...h.days], done: { ...h.done } };
  if (patch.name !== undefined) next.name = patch.name;
  if (patch.color !== undefined) next.color = patch.color;
  if (patch.icon !== undefined) next.icon = patch.icon;
  if (patch.time !== undefined) next.time = patch.time;
  if (patch.days !== undefined) next.days = [...patch.days].sort((a, b) => a - b);
  if (h.type === 'num') {
    if (patch.unit !== undefined) next.unit = patch.unit;
    if (patch.target !== undefined) next.target = patch.target;
    if (patch.targetType !== undefined) next.targetType = patch.targetType;
  }
  return next;
}

export function archiveHabit(h: Habit, todayDate: Date): Habit {
  return { ...h, archivedAt: dkey(todayDate) };
}

export function restoreHabit(h: Habit): Habit {
  const next: Habit = { ...h };
  delete next.archivedAt;
  return next;
}
