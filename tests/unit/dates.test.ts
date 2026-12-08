import { describe, expect, it } from 'vitest';
import { addDays, dkey, monthKeys, parseKey, today } from '../../src/domain/dates';

describe('dates', () => {
  it('dkey memakai tanggal lokal, bukan UTC', () => {
    expect(dkey(new Date(2026, 11, 7, 0, 30))).toBe('2026-12-07');
    expect(dkey(new Date(2026, 11, 7, 23, 59))).toBe('2026-12-07');
  });
  it('parseKey adalah kebalikan dkey', () => {
    const d = parseKey('2026-02-03');
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 1, 3, 0]);
  });
  it('addDays melewati pergantian bulan dan tahun', () => {
    expect(dkey(addDays(new Date(2026, 11, 1), -1))).toBe('2026-11-30');
    expect(dkey(addDays(new Date(2027, 0, 1), -1))).toBe('2026-12-31');
    expect(dkey(addDays(new Date(2026, 1, 28), 1))).toBe('2026-03-01');
  });
  it('addDays tidak mengubah tanggal asli', () => {
    const d = new Date(2026, 0, 10);
    addDays(d, 5);
    expect(dkey(d)).toBe('2026-01-10');
  });
  it('today jam 00:00 lokal', () => {
    const t = today();
    expect([t.getHours(), t.getMinutes(), t.getSeconds(), t.getMilliseconds()]).toEqual([
      0, 0, 0, 0,
    ]);
  });
  it('monthKeys menghasilkan semua hari bulan itu', () => {
    expect(monthKeys(new Date(2026, 11, 7))).toHaveLength(31);
    expect(monthKeys(new Date(2028, 1, 1))).toHaveLength(29);
    expect(monthKeys(new Date(2026, 1, 1))[27]).toBe('2026-02-28');
  });
});
