import { describe, expect, it } from 'vitest';
import {
  activeHabits,
  applyEdit,
  archiveHabit,
  archivedHabits,
  countDone,
  isDone,
  isDue,
  restoreHabit,
  sumVal,
} from '../../src/domain/habit';
import { mk } from './helpers';

describe('isDue / isDone', () => {
  it('isDue mengikuti hari dalam jadwal', () => {
    const h = mk({ days: [1, 3, 5] }); // Sen, Rab, Jum
    expect(isDue(h, '2026-12-07')).toBe(true); // Senin
    expect(isDue(h, '2026-12-06')).toBe(false); // Minggu
  });
  it('ya/tidak: entri true = selesai', () => {
    const h = mk({ done: { '2026-12-07': true } });
    expect(isDone(h, '2026-12-07')).toBe(true);
    expect(isDone(h, '2026-12-06')).toBe(false);
  });
  it('terukur min target 8', () => {
    const h = mk({
      type: 'num',
      target: 8,
      targetType: 'min',
      done: { a: 7, b: 8, c: 9 } as never,
    });
    expect(isDone(h, 'a')).toBe(false);
    expect(isDone(h, 'b')).toBe(true);
    expect(isDone(h, 'c')).toBe(true);
  });
  it('terukur max target 8', () => {
    const h = mk({
      type: 'num',
      target: 8,
      targetType: 'max',
      done: { a: 8, b: 9, c: 0 } as never,
    });
    expect(isDone(h, 'a')).toBe(true);
    expect(isDone(h, 'b')).toBe(false);
    expect(isDone(h, 'c')).toBe(false); // nilai 0 = belum, meski max
  });
  it('terukur dengan nilai bukan angka dianggap belum', () => {
    const h = mk({ type: 'num', target: 8, targetType: 'min', done: { a: true } });
    expect(isDone(h, 'a')).toBe(false);
  });
});

describe('sumVal / countDone', () => {
  const h = mk({
    type: 'num',
    target: 8,
    targetType: 'min',
    done: { '2026-12-05': 8, '2026-12-06': 4.25, '2026-12-09': 10 },
  });
  const keys = ['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-09'];
  it('sumVal menjumlahkan sampai hari ini, satu desimal', () => {
    expect(sumVal(h, keys, '2026-12-07')).toBe(12.3);
  });
  it('entri di masa depan tidak dihitung', () => {
    expect(sumVal(h, keys, '2026-12-07')).toBeLessThan(sumVal(h, keys, '2026-12-31'));
    expect(countDone(h, keys, '2026-12-07')).toBe(1);
    expect(countDone(h, keys, '2026-12-31')).toBe(2);
  });
  it('tanpa todayKey memakai hari ini sungguhan', () => {
    const far = mk({
      type: 'num',
      target: 1,
      targetType: 'min',
      done: { '2020-01-01': 3, '2099-01-01': 5 },
    });
    expect(sumVal(far, ['2020-01-01', '2099-01-01'])).toBe(3);
    expect(countDone(far, ['2020-01-01', '2099-01-01'])).toBe(1);
  });
});

describe('ubah dan arsip', () => {
  const base = mk({ done: { '2026-12-01': true }, days: [1, 3] });
  it('applyEdit tidak mengubah jenis dan tidak menyentuh done', () => {
    const next = applyEdit(base, { type: 'num', name: 'Baru', id: 'x', done: {} } as never);
    expect(next.type).toBe('yes');
    expect(next.id).toBe('h1');
    expect(next.name).toBe('Baru');
    expect(next.done).toEqual({ '2026-12-01': true });
  });
  it('applyEdit tidak mengubah objek asli', () => {
    applyEdit(base, { name: 'Lain', days: [6, 0] });
    expect(base.name).toBe('Tes');
    expect(base.days).toEqual([1, 3]);
  });
  it('untuk jenis yes, unit/target/targetType diabaikan', () => {
    const next = applyEdit(base, { unit: 'x', target: 5, targetType: 'max' });
    expect(next.unit).toBeUndefined();
    expect(next.target).toBeUndefined();
    expect(next.targetType).toBeUndefined();
  });
  it('untuk jenis num, unit/target/targetType diterima', () => {
    const num = mk({ type: 'num', unit: 'gelas', target: 8, targetType: 'min' });
    const next = applyEdit(num, {
      unit: 'km',
      target: 5,
      targetType: 'max',
      color: '#3F6FB5',
      icon: 'run',
      time: '',
    });
    expect([next.unit, next.target, next.targetType, next.color, next.icon, next.time]).toEqual([
      'km',
      5,
      'max',
      '#3F6FB5',
      'run',
      '',
    ]);
  });
  it('setelah days berubah, isDue mengikuti jadwal baru dan done lama tetap', () => {
    const next = applyEdit(base, { days: [6, 0] });
    expect(next.days).toEqual([0, 6]);
    expect(isDue(next, '2026-12-01')).toBe(false); // Selasa
    expect(isDue(next, '2026-12-06')).toBe(true); // Minggu
    expect(next.done['2026-12-01']).toBe(true);
  });
  it('archiveHabit lalu restoreHabit mengembalikan objek semula', () => {
    const arch = archiveHabit(base, new Date(2026, 11, 7));
    expect(arch.archivedAt).toBe('2026-12-07');
    expect(restoreHabit(arch)).toEqual(base);
    expect('archivedAt' in restoreHabit(arch)).toBe(false);
  });
  it('activeHabits dan archivedHabits memisahkan berdasarkan archivedAt', () => {
    const a = mk({ id: 'a' });
    const b = mk({ id: 'b', archivedAt: '2026-12-01' });
    expect(activeHabits([a, b]).map((h) => h.id)).toEqual(['a']);
    expect(archivedHabits([a, b]).map((h) => h.id)).toEqual(['b']);
  });
});
