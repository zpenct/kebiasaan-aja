import { describe, expect, it } from 'vitest';
import { addDays, dkey, parseKey } from '../../src/domain/dates';
import {
  computeWrapped,
  findComeback,
  bestRun,
  pickPersona,
  wrappedAvailable,
  wrappedYear,
} from '../../src/domain/wrapped';
import type { Habit } from '../../src/domain/types';
import { mk } from './helpers';

const DEC8 = new Date(2026, 11, 8); // Selasa
const range = (from: string, n: number, step = 1): string[] => {
  const out: string[] = [];
  for (let i = 0; i < n; i += 1) out.push(dkey(addDays(parseKey(from), i * step)));
  return out;
};
const doneKeys = (keys: string[]): Habit['done'] =>
  Object.fromEntries(keys.map((k) => [k, true as const]));

describe('wrappedYear dan wrappedAvailable', () => {
  it('hanya Desember', () => {
    expect(wrappedYear(new Date(2026, 11, 1))).toBe(2026);
    expect(wrappedYear(new Date(2026, 11, 31))).toBe(2026);
    expect(wrappedYear(new Date(2026, 10, 30))).toBeNull();
    expect(wrappedYear(new Date(2027, 0, 1))).toBeNull();
  });
  it('butuh minimal 14 hari aktif', () => {
    const few = mk({ done: doneKeys(range('2026-11-01', 13)) });
    const enough = mk({ done: doneKeys(range('2026-11-01', 14)) });
    expect(wrappedAvailable([few], DEC8)).toBe(false);
    expect(wrappedAvailable([enough], DEC8)).toBe(true);
    expect(wrappedAvailable([enough], new Date(2026, 10, 30))).toBe(false);
  });
  it('hari aktif dari semua kebiasaan digabung, termasuk arsip', () => {
    const a = mk({ id: 'a', done: doneKeys(range('2026-11-01', 7)) });
    const b = mk({ id: 'b', archivedAt: '2026-11-20', done: doneKeys(range('2026-11-08', 7)) });
    expect(wrappedAvailable([a, b], DEC8)).toBe(true);
  });
  it('catatan tahun lalu tidak dihitung', () => {
    const h = mk({ done: doneKeys(range('2025-11-01', 30)) });
    expect(wrappedAvailable([h], DEC8)).toBe(false);
  });
});

describe('bestRun', () => {
  it('melewati hari tidak dijadwalkan dan menyimpan tanggal awal dan akhir', () => {
    // Sen, Rab, Jum. Selesai semua selama dua minggu, lalu satu bolong.
    const h = mk({ days: [1, 3, 5] });
    const keys = range('2026-11-02', 30);
    const done = keys.filter((k) => k <= '2026-11-13' && h.days.includes(parseKey(k).getDay()));
    const r = bestRun({ ...h, done: doneKeys(done) }, keys);
    expect(r).toEqual({ n: 6, start: '2026-11-02', end: '2026-11-13' });
  });
  it('null bila tidak ada catatan', () => {
    expect(bestRun(mk(), range('2026-11-01', 10))).toBeNull();
  });
  it('seri: rangkaian pertama yang dipakai', () => {
    const keys = range('2026-11-01', 7);
    const r = bestRun(
      mk({ done: doneKeys(['2026-11-01', '2026-11-02', '2026-11-04', '2026-11-05']) }),
      keys,
    );
    expect(r).toEqual({ n: 2, start: '2026-11-01', end: '2026-11-02' });
  });
});

describe('findComeback', () => {
  it('jeda 14 hari disusul 7 hari aktif', () => {
    const keys = [...range('2026-06-01', 5), ...range('2026-07-01', 7)];
    expect(findComeback(keys)).toEqual({ gap: 25 });
  });
  it('jeda tanpa cukup hari aktif sesudahnya bukan comeback', () => {
    const keys = [...range('2026-06-01', 5), ...range('2026-07-01', 6)];
    expect(findComeback(keys)).toBeNull();
  });
  it('jeda pendek bukan comeback', () => {
    const keys = [...range('2026-06-01', 5), ...range('2026-06-15', 10)];
    expect(findComeback(keys)).toBeNull();
  });
  it('mengambil jeda terpanjang yang memenuhi syarat', () => {
    const keys = [...range('2026-03-01', 3), ...range('2026-04-01', 8), ...range('2026-07-01', 8)];
    expect(findComeback(keys)?.gap).toBe(
      Math.round((+parseKey('2026-07-01') - +parseKey('2026-04-08')) / 86400000) - 1,
    );
  });
});

describe('pickPersona (urutan aturan)', () => {
  const base = { streak: 5, skor: 50, comeback: false, bulanTerbaik: 50, akhirPekan: 0.2 };
  it('Maraton menang atas semua', () => {
    expect(pickPersona({ ...base, streak: 30, skor: 99, comeback: true }).key).toBe('maraton');
  });
  it('Konsisten pada skor 75', () => {
    expect(pickPersona({ ...base, skor: 75 }).key).toBe('konsisten');
    expect(pickPersona({ ...base, skor: 74 }).key).not.toBe('konsisten');
  });
  it('Comeback sebelum Sprinter', () => {
    expect(pickPersona({ ...base, comeback: true, bulanTerbaik: 90 }).key).toBe('comeback');
  });
  it('Sprinter: bulan terbaik 85 dan skor di bawah 60', () => {
    expect(pickPersona({ ...base, bulanTerbaik: 85, skor: 59 }).key).toBe('sprinter');
    expect(pickPersona({ ...base, bulanTerbaik: 85, skor: 60 }).key).toBe('pembangun');
  });
  it('Pejuang Akhir Pekan pada 40%', () => {
    expect(pickPersona({ ...base, akhirPekan: 0.4 }).key).toBe('akhirpekan');
    expect(pickPersona({ ...base, akhirPekan: 0.39 }).key).toBe('pembangun');
  });
  it('Pembangun sebagai cadangan', () => {
    expect(pickPersona(base).key).toBe('pembangun');
  });
});

describe('computeWrapped', () => {
  it('data kosong: semua nol dan tanpa juara', () => {
    const w = computeWrapped([mk()], DEC8);
    expect(w).toMatchObject({
      year: 2026,
      hariAktif: 0,
      selesai: 0,
      kesempatan: 0,
      skor: 0,
      juara: null,
      streakTerbaik: null,
      bulanTerbaik: null,
      hariFavorit: null,
      totalTerukur: null,
      comeback: null,
    });
    expect(w.persona.key).toBe('pembangun');
  });

  it('kesempatan dihitung sejak catatan pertama kebiasaan', () => {
    // 27 Juli sampai 8 Des = 135 hari, setiap hari dijadwalkan
    const h = mk({ done: doneKeys(range('2026-07-27', 90)) });
    const w = computeWrapped([h], DEC8);
    expect(w.kesempatan).toBe(135);
    expect(w.selesai).toBe(90);
    expect(w.skor).toBe(67);
    expect(w.bulan[0]).toBeNull(); // Januari: belum ada kebiasaan
    expect(w.bulan[6]).toBeNull(); // Juli: hanya 5 hari
    expect(w.bulan[7]).not.toBeNull();
  });

  it('juara: skor tertinggi di antara yang punya 14 hari dijadwalkan', () => {
    const a = mk({ id: 'a', name: 'A', done: doneKeys(range('2026-11-01', 20)) });
    const b = mk({ id: 'b', name: 'B', done: doneKeys(range('2026-11-27', 12)) });
    // B: 12 hari terjadwal sejak 27 Nov (belum 14) tapi skor 100%; A: 38 hari, skor 20/38
    const w = computeWrapped([a, b], DEC8);
    expect(w.juara?.name).toBe('A');
  });

  it('juara: seri skor dipecahkan oleh hari selesai terbanyak', () => {
    const a = mk({ id: 'a', name: 'A', done: doneKeys(range('2026-10-01', 69)) });
    const b = mk({ id: 'b', name: 'B', done: doneKeys(range('2026-11-24', 15)) });
    const w = computeWrapped([a, b], DEC8);
    expect(w.juara?.rate).toBe(100);
    expect(w.juara?.name).toBe('A');
  });

  it('juara: tanpa yang memenuhi 14 hari, pilih yang paling banyak selesai', () => {
    const a = mk({ id: 'a', name: 'A', done: doneKeys(range('2026-12-04', 3)) });
    const b = mk({ id: 'b', name: 'B', done: doneKeys(range('2026-12-05', 4)) });
    const w = computeWrapped([a, b], DEC8);
    expect(w.juara?.name).toBe('B');
  });

  it('streak terbaik memberi nama kebiasaan dan tanggal', () => {
    const a = mk({ id: 'a', name: 'A', done: doneKeys(range('2026-11-01', 5)) });
    const b = mk({ id: 'b', name: 'B', done: doneKeys(range('2026-11-10', 9)) });
    const w = computeWrapped([a, b], DEC8);
    expect(w.streakTerbaik).toEqual({ n: 9, start: '2026-11-10', end: '2026-11-18', name: 'B' });
  });

  it('bulan terbaik dan terlemah, seri memilih bulan lebih awal', () => {
    // Okt penuh, Nov separuh, Des (8 hari) tidak cukup? 8 >= 7 jadi dihitung
    const h = mk({
      done: doneKeys([
        ...range('2026-10-01', 31),
        ...range('2026-11-01', 15),
        ...range('2026-12-01', 8),
      ]),
    });
    const w = computeWrapped([h], DEC8);
    expect(w.bulanTerbaik).toEqual({ month: 9, rate: 100 });
    expect(w.bulanTerlemah).toEqual({ month: 10, rate: 50 });
  });

  it('bulan berjalan sebelum tanggal 15 tidak dihitung', () => {
    const h = mk({ done: doneKeys([...range('2026-11-01', 30), ...range('2026-12-01', 8)]) });
    const w = computeWrapped([h], DEC8);
    expect(w.bulan[11]).toBeNull();
    expect(w.bulanTerbaik).toEqual({ month: 10, rate: 100 });
    expect(w.bulanTerlemah).toBeNull();
  });

  it('bulan berjalan dihitung mulai tanggal 15', () => {
    const h = mk({ done: doneKeys([...range('2026-11-01', 30), ...range('2026-12-01', 5)]) });
    const w = computeWrapped([h], new Date(2026, 11, 15));
    expect(w.bulan[11]).toBe(33);
    expect(w.bulanTerlemah).toEqual({ month: 11, rate: 33 });
  });

  it('hari favorit dan pembagian akhir pekan', () => {
    // 3 Nov 2026 adalah Selasa. Centang tiap Selasa 6x.
    const tue = range('2026-11-03', 6, 7);
    const sat = range('2026-11-07', 2, 7);
    const w = computeWrapped([mk({ done: doneKeys([...tue, ...sat]) })], DEC8);
    expect(w.hariFavorit).toEqual({ day: 2, count: 6 });
    expect(w.perHari[6]).toBe(2);
  });

  it('hari favorit seri: Senin lebih dulu daripada Minggu', () => {
    const mon = ['2026-11-02', '2026-11-09'];
    const sun = ['2026-11-01', '2026-11-08'];
    const w = computeWrapped([mk({ done: doneKeys([...mon, ...sun]) })], DEC8);
    expect(w.hariFavorit?.day).toBe(1);
  });

  it('total terukur memilih kebiasaan dengan jumlah terbesar', () => {
    const a = mk({
      id: 'a',
      name: 'Air',
      type: 'num',
      unit: 'gelas',
      target: 8,
      targetType: 'min',
      done: { '2026-12-01': 8, '2026-12-02': 9 },
    });
    const b = mk({
      id: 'b',
      name: 'Lari',
      type: 'num',
      unit: 'km',
      target: 1,
      targetType: 'min',
      done: { '2026-12-01': 10, '2026-12-02': 10, '2026-12-03': 10 },
    });
    const w = computeWrapped([a, b], DEC8);
    expect(w.totalTerukur).toEqual({ name: 'Lari', unit: 'km', total: 30 });
  });

  it('arsip ikut dihitung', () => {
    const h = mk({ archivedAt: '2026-11-01', done: doneKeys(range('2026-10-01', 20)) });
    expect(computeWrapped([h], DEC8).selesai).toBe(20);
  });

  it('terukur yang gagal target tidak dihitung selesai', () => {
    const h = mk({
      type: 'num',
      target: 10,
      targetType: 'min',
      done: { '2026-12-01': 3, '2026-12-02': 12 },
    });
    expect(computeWrapped([h], DEC8).selesai).toBe(1);
  });

  it('data nyata Loop: kepribadian dan angka stabil', () => {
    const h = mk({ done: doneKeys(range('2026-07-27', 90)) });
    const a = computeWrapped([h], DEC8);
    const b = computeWrapped([h], DEC8);
    expect(a).toEqual(b);
    expect(a.persona.key).toBe('maraton'); // 90 hari beruntun
  });
});
