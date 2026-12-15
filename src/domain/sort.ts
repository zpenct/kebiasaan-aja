import type { Habit } from './types';

/** Mode urutan daftar kebiasaan (PRD 8.12). */
export type SortMode = 'manual' | 'nama' | 'streak' | 'skor' | 'belum';

export const SORT_MODES: readonly SortMode[] = ['manual', 'nama', 'streak', 'skor', 'belum'];

export const SORT_LABEL: Record<SortMode, string> = {
  manual: 'Urutanku',
  nama: 'Nama A–Z',
  streak: 'Streak tertinggi',
  skor: 'Skor tertinggi',
  belum: 'Belum selesai dulu',
};

export function isSortMode(v: unknown): v is SortMode {
  return typeof v === 'string' && (SORT_MODES as readonly string[]).includes(v);
}

export interface SortMetrics {
  streak: (h: Habit) => number;
  score: (h: Habit) => number;
  /** true bila sudah selesai pada tanggal yang dipilih (untuk "belum selesai dulu") */
  done: (h: Habit) => boolean;
}

/**
 * Urutkan tanpa mengubah array asli. Semua mode stabil: seri jatuh ke urutan manual,
 * dan urutan manual sendiri jatuh ke posisi di data bila `order` kosong.
 */
export function sortHabits(habits: readonly Habit[], mode: SortMode, m: SortMetrics): Habit[] {
  const idx = new Map(habits.map((h, i) => [h.id, i]));
  const pos = (h: Habit): number => h.order ?? idx.get(h.id)!;
  const manual = (a: Habit, b: Habit): number => pos(a) - pos(b) || idx.get(a.id)! - idx.get(b.id)!;
  const by: Record<SortMode, (a: Habit, b: Habit) => number> = {
    manual,
    nama: (a, b) => a.name.localeCompare(b.name, 'id', { sensitivity: 'base' }) || manual(a, b),
    streak: (a, b) => m.streak(b) - m.streak(a) || manual(a, b),
    skor: (a, b) => m.score(b) - m.score(a) || manual(a, b),
    belum: (a, b) => Number(m.done(a)) - Number(m.done(b)) || manual(a, b),
  };
  return [...habits].sort(by[mode]);
}

/** Pindahkan satu item dan beri nomor urut baru 0..n-1. Mengembalikan hanya yang berubah. */
export function reorder(habits: readonly Habit[], id: string, toIndex: number): Habit[] {
  const list = [...habits];
  const from = list.findIndex((h) => h.id === id);
  if (from < 0) return [];
  const [item] = list.splice(from, 1);
  list.splice(Math.max(0, Math.min(list.length, toIndex)), 0, item);
  const changed: Habit[] = [];
  list.forEach((h, i) => {
    if (h.order !== i) changed.push({ ...h, order: i });
  });
  return changed;
}
