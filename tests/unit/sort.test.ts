import { describe, expect, it } from 'vitest';
import { reorder, sortHabits, type SortMetrics } from '../../src/domain/sort';
import { summaryTrend } from '../../src/domain/stats';
import { mk as mkHabit } from './helpers';

const names = (l: { name: string }[]) => l.map((h) => h.name);
const A = mkHabit({ id: 'a', name: 'Zumba' });
const B = mkHabit({ id: 'b', name: 'apel' });
const C = mkHabit({ id: 'c', name: 'Baca' });
const m: SortMetrics = {
  streak: (h) => ({ a: 2, b: 9, c: 2 })[h.id]!,
  score: (h) => ({ a: 50, b: 10, c: 90 })[h.id]!,
  done: (h) => h.id === 'b',
};

describe('sortHabits', () => {
  it('manual mengikuti order, lalu posisi di data', () => {
    expect(names(sortHabits([A, B, C], 'manual', m))).toEqual(['Zumba', 'apel', 'Baca']);
    expect(names(sortHabits([A, { ...B, order: -1 }, C], 'manual', m))).toEqual([
      'apel',
      'Zumba',
      'Baca',
    ]);
  });
  it('nama tidak peduli huruf besar dan kecil', () => {
    expect(names(sortHabits([A, B, C], 'nama', m))).toEqual(['apel', 'Baca', 'Zumba']);
  });
  it('streak dan skor menurun, seri ikut urutan manual', () => {
    expect(names(sortHabits([A, B, C], 'streak', m))).toEqual(['apel', 'Zumba', 'Baca']);
    expect(names(sortHabits([A, B, C], 'skor', m))).toEqual(['Baca', 'Zumba', 'apel']);
  });
  it('belum selesai dulu', () => {
    expect(names(sortHabits([A, B, C], 'belum', m))).toEqual(['Zumba', 'Baca', 'apel']);
  });
  it('tidak mengubah array asli', () => {
    const src = [A, B, C];
    sortHabits(src, 'nama', m);
    expect(names(src)).toEqual(['Zumba', 'apel', 'Baca']);
  });
});

describe('reorder', () => {
  it('memindahkan item dan memberi nomor baru', () => {
    const out = reorder([A, B, C], 'c', 0);
    expect(Object.fromEntries(out.map((h) => [h.id, h.order]))).toEqual({ c: 0, a: 1, b: 2 });
  });
  it('tidak mengembalikan yang tidak berubah', () => {
    expect(reorder([A, B, C], 'a', 0).map((h) => h.id)).toEqual(['a', 'b', 'c']);
    const ordered = [
      { ...A, order: 0 },
      { ...B, order: 1 },
    ];
    expect(reorder(ordered, 'a', 0)).toEqual([]);
  });
  it('id tidak dikenal tidak mengubah apa pun', () => {
    expect(reorder([A, B], 'x', 0)).toEqual([]);
  });
});

describe('summaryTrend', () => {
  const t = new Date(2026, 11, 7);
  it('satu batang per hari untuk minggu, per bulan untuk tahun', () => {
    expect(summaryTrend([A], 'minggu', t)).toHaveLength(7);
    expect(summaryTrend([A], 'tahun', t)).toHaveLength(12);
    expect(summaryTrend([A], 'semua', t)).toHaveLength(12);
    expect(summaryTrend([A], 'bulan', t)).toHaveLength(7);
  });
});
