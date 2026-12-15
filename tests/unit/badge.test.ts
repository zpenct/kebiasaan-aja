import { describe, expect, it } from 'vitest';
import { badgeFor } from '../../src/domain/badge';

describe('badgeFor', () => {
  it.each([
    [0, 1, 'Pemula'],
    [6, 1, 'Pemula'],
    [7, 2, 'Tunas'],
    [20, 2, 'Tunas'],
    [21, 3, 'Pejuang'],
    [65, 3, 'Pejuang'],
    [66, 4, 'Mahir'],
    [99, 4, 'Mahir'],
    [100, 5, 'Legenda'],
    [400, 5, 'Legenda'],
  ])('streak terbaik %i -> level %i (%s)', (best, level, name) => {
    const b = badgeFor(best);
    expect(b.level).toBe(level);
    expect(b.name).toBe(name);
  });
  it('menghitung sisa hari dan kemajuan', () => {
    const b = badgeFor(14);
    expect(b.next?.name).toBe('Pejuang');
    expect(b.sisa).toBe(7);
    expect(b.pct).toBe(50);
  });
  it('level tertinggi tidak punya level berikutnya', () => {
    const b = badgeFor(120);
    expect(b.next).toBeNull();
    expect(b.sisa).toBe(0);
    expect(b.pct).toBe(100);
  });
  it('nilai negatif atau pecahan dianggap aman', () => {
    expect(badgeFor(-3).level).toBe(1);
    expect(badgeFor(6.9).level).toBe(1);
  });
});
