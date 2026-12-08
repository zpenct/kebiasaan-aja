import { describe, expect, it } from 'vitest';
import { bestStreak, streak } from '../../src/domain/streak';
import { addDays, dkey } from '../../src/domain/dates';
import { mk, yesDone } from './helpers';

const wed = new Date(2026, 11, 9); // Rabu 9 Des 2026
const msw = [1, 3, 5]; // Sen, Rab, Jum
const at = (d: Date) => dkey(d);

describe('streak', () => {
  it('Rabu belum dicentang, Jumat dan Senin selesai, Minggu tidak dijadwalkan: 2', () => {
    const h = mk({
      days: msw,
      done: { [at(new Date(2026, 11, 4))]: true, [at(new Date(2026, 11, 7))]: true },
    });
    expect(streak(h, wed)).toBe(2);
  });
  it('Rabu sudah dicentang, Senin selesai: 2', () => {
    const h = mk({ days: msw, done: { [at(wed)]: true, [at(new Date(2026, 11, 7))]: true } });
    // Jumat 4 Des tidak selesai memutus setelah Senin
    expect(streak(h, wed)).toBe(2);
  });
  it('Rabu belum dicentang, Senin belum selesai: 0', () => {
    const h = mk({ days: msw, done: { [at(new Date(2026, 11, 4))]: true } });
    expect(streak(h, wed)).toBe(0);
  });
  it('tanpa entri: 0', () => {
    expect(streak(mk({ days: msw }), wed)).toBe(0);
    expect(streak(mk(), wed)).toBe(0);
  });
  it('setiap hari, 10 hari berturut-turut sampai kemarin, hari ini belum: 10', () => {
    const h = mk({ done: yesDone(wed, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) });
    expect(streak(h, wed)).toBe(10);
  });
  it('hari ini selesai menambah satu', () => {
    const h = mk({ done: yesDone(wed, [0, 1, 2]) });
    expect(streak(h, wed)).toBe(3);
  });
  it('terukur: nilai di bawah target memutus', () => {
    const h = mk({
      type: 'num',
      target: 8,
      targetType: 'min',
      done: { [at(addDays(wed, -1))]: 8, [at(addDays(wed, -2))]: 5, [at(addDays(wed, -3))]: 9 },
    });
    expect(streak(h, wed)).toBe(1);
  });
});

describe('bestStreak', () => {
  it('3 hari selesai, 1 hari dijadwalkan belum, 5 hari selesai: 5', () => {
    const t = new Date(2026, 11, 20);
    // offset: 0..4 selesai (5), 5 kosong, 6..8 selesai (3)
    const h = mk({ done: yesDone(t, [0, 1, 2, 3, 4, 6, 7, 8]) });
    expect(bestStreak(h, t)).toBe(5);
  });
  it('tanpa entri: 0', () => {
    expect(bestStreak(mk(), wed)).toBe(0);
  });
  it('hari tidak dijadwalkan tidak memutus', () => {
    // Sen 30 Nov, Rab 2 Des, Jum 4 Des, Sen 7 Des selesai. Minggu/Sabtu tidak dijadwalkan.
    const h = mk({
      days: msw,
      done: { '2026-11-30': true, '2026-12-02': true, '2026-12-04': true, '2026-12-07': true },
    });
    expect(bestStreak(h, new Date(2026, 11, 8))).toBe(4);
  });
  it('hari ini yang belum selesai tidak menurunkan hasil sebelumnya', () => {
    const h = mk({ done: yesDone(wed, [1, 2, 3]) });
    expect(bestStreak(h, wed)).toBe(3);
  });
});
