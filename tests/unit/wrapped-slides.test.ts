import { describe, expect, it } from 'vitest';
import { addDays, dkey, parseKey } from '../../src/domain/dates';
import { computeWrapped, type WrappedData } from '../../src/domain/wrapped';
import { buildSlides, wrapLines, type WrTokens } from '../../src/ui/wrapped-slides';
import { mk } from './helpers';

const T: WrTokens = {
  bg: '#000000',
  ink: '#ffffff',
  soft: '#cccccc',
  faint: '#222222',
  c: ['#111111', '#222222', '#333333', '#444444', '#555555', '#666666'],
};
const DEC8 = new Date(2026, 11, 8);
const keys = (from: string, n: number): Record<string, true> =>
  Object.fromEntries(
    Array.from({ length: n }, (_, i) => [dkey(addDays(parseKey(from), i)), true as const]),
  );

describe('wrapLines', () => {
  it('memecah di batas kata dan membatasi jumlah baris', () => {
    expect(wrapLines('satu dua tiga empat lima', 9)).toEqual(['satu dua', 'tiga', 'empat…']);
    const ls = wrapLines('aaaa bbbb cccc dddd eeee ffff', 9, 2);
    expect(ls).toHaveLength(2);
    expect(ls[1].endsWith('…')).toBe(true);
  });
  it('kata sangat panjang tetap satu baris', () => {
    expect(wrapLines('x'.repeat(40), 10)).toEqual(['x'.repeat(40)]);
  });
  it('teks kosong', () => {
    expect(wrapLines('', 10)).toEqual([]);
  });
});

describe('buildSlides', () => {
  const full = (): WrappedData =>
    computeWrapped(
      [
        mk({ id: 'a', name: 'Study <b>', done: keys('2026-07-27', 90) }),
        mk({
          id: 'b',
          name: 'Air',
          type: 'num',
          unit: 'gelas',
          target: 8,
          targetType: 'min',
          done: { '2026-11-01': 9, '2026-11-02': 10 },
        }),
      ],
      DEC8,
    );

  it('sembilan layar bila semua data ada, dengan id unik', () => {
    const s = buildSlides(full(), T);
    expect(s.map((x) => x.id)).toEqual([
      'pembuka',
      'total',
      'juara',
      'streak',
      'bulan',
      'hari',
      'angka',
      'kepribadian',
      'ringkasan',
    ]);
    expect(new Set(s.map((x) => x.id)).size).toBe(s.length);
  });

  it('layar tanpa data dilewati', () => {
    const w = computeWrapped([mk({ done: keys('2026-12-01', 3) })], DEC8);
    const ids = buildSlides(w, T).map((x) => x.id);
    expect(ids).not.toContain('angka');
    expect(ids).not.toContain('bulan'); // Desember sebelum tanggal 15, tidak ada bulan lain
    expect(ids).toContain('juara');
    expect(ids.at(0)).toBe('pembuka');
    expect(ids.at(-1)).toBe('ringkasan');
  });

  it('data kosong tidak membuat NaN atau undefined', () => {
    const s = buildSlides(computeWrapped([mk()], DEC8), T);
    for (const x of s) {
      expect(x.svg).not.toMatch(/NaN|undefined|Infinity/);
      expect(x.svg.startsWith('<svg')).toBe(true);
      expect(x.svg.endsWith('</svg>')).toBe(true);
    }
  });

  it('nama kebiasaan diloloskan (tidak ada HTML mentah)', () => {
    const svg = buildSlides(full(), T).find((x) => x.id === 'juara')!.svg;
    expect(svg).toContain('Study &lt;b&gt;');
    expect(svg).not.toContain('<b>');
  });

  it('warna hanya dari token, tidak ada var() yang tak terbaca canvas', () => {
    for (const x of buildSlides(full(), T)) expect(x.svg).not.toContain('var(');
  });

  it('label pembaca layar memuat angka yang tampil', () => {
    const s = buildSlides(full(), T);
    expect(s.find((x) => x.id === 'total')!.label).toContain('92 hari selesai');
    expect(s.find((x) => x.id === 'streak')!.label).toContain('90 hari berturut-turut');
    expect(s.find((x) => x.id === 'angka')!.label).toContain('19 gelas');
  });

  it('nama panjang dipecah dan tidak melebihi 3 baris', () => {
    const w = computeWrapped(
      [
        mk({
          name: 'Membaca buku nonfiksi sebelum tidur setiap malam tanpa ponsel sama sekali',
          done: keys('2026-11-01', 20),
        }),
      ],
      DEC8,
    );
    const svg = buildSlides(w, T).find((x) => x.id === 'juara')!.svg;
    const texts = [...svg.matchAll(/>([^<]+)<\/text>/g)].map((m) => m[1]);
    const nameLines = texts.filter((t) => /Membaca|buku|nonfiksi|tidur|malam|ponsel|…/.test(t));
    expect(nameLines.length).toBeGreaterThan(1);
    expect(nameLines.length).toBeLessThanOrEqual(3);
    for (const l of nameLines) expect(l.length).toBeLessThanOrEqual(17);
  });
});
