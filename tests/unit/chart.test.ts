import { describe, expect, it } from 'vitest';
import { CHART_EMPTY, linePoints, renderLineChart } from '../../src/domain/chart';
import { escapeHtml } from '../../src/domain/escape';
import { mk } from './helpers';

const t = new Date(2026, 11, 7);
const keys = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'];

describe('linePoints', () => {
  it('ya/tidak: persen kumulatif', () => {
    const h = mk({ done: { '2026-12-01': true, '2026-12-03': true } });
    expect(linePoints(h, keys, t).map((p) => Math.round(p.v))).toEqual([100, 50, 67, 50]);
  });
  it('terukur: rata-rata nilai', () => {
    const h = mk({
      type: 'num',
      target: 8,
      targetType: 'min',
      done: { '2026-12-01': 8, '2026-12-02': 4 },
    });
    expect(linePoints(h, keys, t).map((p) => p.v)).toEqual([8, 6, 4, 3]);
  });
  it('hanya hari dijadwalkan dan sampai hari ini', () => {
    const h = mk({ days: [1] }); // Senin saja; 7 Des Senin
    expect(linePoints(h, ['2026-12-06', '2026-12-07', '2026-12-08'], t)).toHaveLength(1);
  });
});

describe('renderLineChart', () => {
  it('kurang dari dua titik: pesan, tanpa SVG', () => {
    const html = renderLineChart(mk(), ['2026-12-01'], t);
    expect(html).toContain(CHART_EMPTY);
    expect(html).not.toContain('<svg');
  });
  it('ya/tidak: SVG dengan caption persentase dan aria-label', () => {
    const h = mk({ name: 'A <b>', done: { '2026-12-01': true } });
    const html = renderLineChart(h, keys, t);
    expect(html).toContain('viewBox="0 0 960 260"');
    expect(html).toContain('aria-label="Grafik progres A &lt;b&gt;"');
    expect(html).toContain('Persentase hari selesai, dihitung kumulatif');
    expect(html).toContain('100%');
    expect(html).not.toContain('Target');
  });
  it('terukur: garis target dan caption rata-rata', () => {
    const h = mk({
      type: 'num',
      target: 8,
      targetType: 'min',
      unit: 'gelas',
      done: { '2026-12-01': 6, '2026-12-02': 9 },
    });
    const html = renderLineChart(h, keys, t);
    expect(html).toContain('Target 8');
    expect(html).toContain('lc-target');
    expect(html).toContain('Rata-rata nilai per hari dibanding target');
  });
});

describe('escapeHtml', () => {
  it('meloloskan karakter khusus', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;',
    );
  });
});
