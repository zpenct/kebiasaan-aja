import { PALETTE } from '../domain/constants';
import { addDays, dkey } from '../domain/dates';
import type { DoneValue, Habit } from '../domain/types';
import { loadHabits, replaceAll } from './db';

const FLAG = 'seeded';

export type FlagStore = { get(): boolean; set(): void };

export const localFlag: FlagStore = {
  get() {
    try {
      return localStorage.getItem(FLAG) === '1';
    } catch {
      return false;
    }
  },
  set() {
    try {
      localStorage.setItem(FLAG, '1');
    } catch {
      /* abaikan */
    }
  },
};

/** Tiga kebiasaan contoh (design/SCREENS.md, "Data acuan"). Tanggal relatif terhadap hari ini. */
export function buildSeed(todayDate: Date): Habit[] {
  const yes = (offs: number[]): Record<string, DoneValue> =>
    Object.fromEntries(offs.map((o) => [dkey(addDays(todayDate, -o)), true as const]));
  const num = (pairs: [number, number][]): Record<string, DoneValue> =>
    Object.fromEntries(pairs.map(([o, v]) => [dkey(addDays(todayDate, -o)), v]));
  // Id berurutan dan lebih kecil dari 'h' + timestamp, supaya urutan di IndexedDB tetap stabil.
  return [
    {
      id: 'h1000000000001',
      name: 'Belajar 30 menit',
      icon: 'book',
      color: PALETTE[0],
      time: '07:00',
      days: [0, 1, 2, 3, 4, 5, 6],
      type: 'yes',
      done: yes([1, 2, 3, 4, 5, 7, 8, 9]),
    },
    {
      id: 'h1000000000002',
      name: 'Olahraga ringan',
      icon: 'run',
      color: PALETTE[2],
      time: '18:30',
      days: [1, 3, 5],
      type: 'yes',
      done: yes([2, 5, 7, 9, 12]),
    },
    {
      id: 'h1000000000003',
      name: 'Minum air',
      icon: 'drop',
      color: PALETTE[1],
      time: '',
      days: [0, 1, 2, 3, 4, 5, 6],
      type: 'num',
      unit: 'gelas',
      target: 8,
      targetType: 'min',
      done: num([
        [1, 6],
        [3, 8],
        [4, 5],
        [6, 9],
        [7, 8],
      ]),
    },
  ];
}

/**
 * Jalankan hanya jika store kosong dan flag belum ada. Mengembalikan daftar kebiasaan
 * yang harus dipakai aplikasi, dan `error` bila penyimpanan gagal.
 */
export async function seedIfEmpty(
  todayDate: Date,
  flag: FlagStore = localFlag,
): Promise<{ habits: Habit[]; error?: string }> {
  const existing = await loadHabits();
  if (existing.length > 0 || flag.get()) return { habits: existing };
  const seed = buildSeed(todayDate);
  const res = await replaceAll(seed);
  if (!res.ok) return { habits: seed, error: res.error };
  flag.set();
  return { habits: seed };
}
