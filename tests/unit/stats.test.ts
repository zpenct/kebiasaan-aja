import { describe, expect, it } from 'vitest';
import {
  firstDoneDate,
  firstDoneKey,
  hasRecords,
  motivation,
  periodKeys,
  periodStat,
  reachedMilestones,
  totalDone,
} from '../../src/domain/stats';
import { mk } from './helpers';

const t = new Date(2026, 11, 7); // 7 Des 2026

describe('periodKeys', () => {
  it('minggu: 7 kunci dari 6 hari lalu sampai hari ini', () => {
    const k = periodKeys('minggu', t);
    expect(k).toHaveLength(7);
    expect(k[0]).toBe('2026-12-01');
    expect(k[6]).toBe('2026-12-07');
  });
  it('bulan: tanggal 1 sampai hari ini', () => {
    const k = periodKeys('bulan', t);
    expect(k).toHaveLength(7);
    expect(k[0]).toBe('2026-12-01');
  });
  it('tahun: 1 Januari sampai hari ini (341 kunci)', () => {
    const k = periodKeys('tahun', t);
    expect(k).toHaveLength(341);
    expect(k[0]).toBe('2026-01-01');
    expect(k[340]).toBe('2026-12-07');
  });
  it('semua: 12 bulan kalender terakhir, semua hari dalam bulan', () => {
    const k = periodKeys('semua', t);
    expect(k[0]).toBe('2026-01-01');
    expect(k[k.length - 1]).toBe('2026-12-31');
    expect(k).toHaveLength(365);
    const k2 = periodKeys('semua', new Date(2026, 5, 15));
    expect(k2[0]).toBe('2025-07-01');
    expect(k2[k2.length - 1]).toBe('2026-06-30');
  });
});

describe('periodStat', () => {
  it('2 dari 3 = 67', () => {
    const h = mk({ done: { '2026-12-01': true, '2026-12-02': true } });
    expect(periodStat(h, ['2026-12-01', '2026-12-02', '2026-12-03'], t)).toEqual({
      due: 3,
      hit: 2,
      rate: 67,
    });
  });
  it('tanpa hari dijadwalkan = 0', () => {
    const h = mk({ days: [0] }); // Minggu saja
    expect(periodStat(h, ['2026-12-07'], t)).toEqual({ due: 0, hit: 0, rate: 0 });
  });
  it('hari setelah hari ini diabaikan', () => {
    const h = mk({ done: { '2026-12-08': true } });
    expect(periodStat(h, ['2026-12-07', '2026-12-08'], t)).toEqual({ due: 1, hit: 0, rate: 0 });
  });
  it('hari tidak dijadwalkan tidak dihitung walau ada entri', () => {
    const h = mk({ days: [1], done: { '2026-12-06': true } }); // 6 Des Minggu
    expect(periodStat(h, ['2026-12-06', '2026-12-07'], t)).toEqual({ due: 1, hit: 0, rate: 0 });
  });
});

describe('motivation', () => {
  it('batas skor', () => {
    expect(motivation(0, false)).toMatch(/^Belum ada catatan/);
    expect(motivation(0, true)).toMatch(/^Belum ada yang tercentang/);
    expect(motivation(1, true)).toMatch(/^Awal yang bagus/);
    expect(motivation(49, true)).toMatch(/^Awal yang bagus/);
    expect(motivation(50, true)).toMatch(/^Sudah lebih dari separuh/);
    expect(motivation(79, true)).toMatch(/^Sudah lebih dari separuh/);
    expect(motivation(80, true)).toMatch(/^Luar biasa/);
  });
  it('teks persis sama dengan PRD 8.7', () => {
    expect(motivation(90, true)).toBe(
      'Luar biasa. Konsistensimu sudah terlihat jelas di periode ini.',
    );
    expect(motivation(60, true)).toBe('Sudah lebih dari separuh jalan. Pertahankan ritmenya.');
    expect(motivation(20, true)).toBe('Awal yang bagus. Setiap centang tetap berarti.');
    expect(motivation(0, true)).toBe(
      'Belum ada yang tercentang. Satu centang hari ini sudah cukup untuk mulai.',
    );
    expect(motivation(0, false)).toBe(
      'Belum ada catatan di periode ini. Mulai dari satu kebiasaan kecil hari ini.',
    );
  });
});

describe('milestones', () => {
  it('total 9, 10, 49, 50', () => {
    expect(reachedMilestones(9)).toEqual({ reached: [], next: { n: 10, label: '10 catatan' } });
    expect(reachedMilestones(10).reached.map((m) => m.n)).toEqual([10]);
    expect(reachedMilestones(10).next?.n).toBe(50);
    expect(reachedMilestones(49).next?.n).toBe(50);
    expect(reachedMilestones(50).reached.map((m) => m.n)).toEqual([10, 50]);
    expect(reachedMilestones(50).next?.n).toBe(100);
  });
  it('semua tercapai: tanpa berikutnya', () => {
    const r = reachedMilestones(1000);
    expect(r.reached).toHaveLength(5);
    expect(r.next).toBeNull();
    expect(r.reached[4].label).toBe('1.000 catatan');
  });
});

describe('hitungan dengan arsip', () => {
  const a = mk({ id: 'a', done: { '2026-12-01': true, '2026-12-02': true } });
  const b = mk({ id: 'b', archivedAt: '2026-12-05', done: { '2026-12-01': true } });
  it('totalDone memasukkan kebiasaan arsip', () => {
    expect(totalDone([a, b], t)).toBe(3);
    expect(totalDone([a], t)).toBe(2);
  });
  it('memulihkan tidak mengubah totalDone', () => {
    const restored = { ...b };
    delete restored.archivedAt;
    expect(totalDone([a, restored], t)).toBe(totalDone([a, b], t));
  });
  it('totalDone tidak menghitung entri masa depan dan nilai di bawah target', () => {
    const c = mk({
      type: 'num',
      target: 8,
      targetType: 'min',
      done: { '2026-12-01': 5, '2026-12-02': 8, '2026-12-20': 9 },
    });
    expect(totalDone([c], t)).toBe(1);
  });
  it('hasRecords dan firstDone', () => {
    expect(hasRecords([a], ['2026-12-01'], t)).toBe(true);
    expect(hasRecords([a], ['2026-12-03'], t)).toBe(false);
    expect(hasRecords([a], ['2026-12-08'], t)).toBe(false);
    expect(firstDoneKey([a, b])).toBe('2026-12-01');
    expect(firstDoneKey([mk()])).toBeNull();
    expect(firstDoneDate([a])?.getDate()).toBe(1);
    expect(firstDoneDate([mk()])).toBeNull();
  });
});
