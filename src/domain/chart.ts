import { dkey, parseKey } from './dates';
import { escapeHtml } from './escape';
import { isDone, isDue } from './habit';
import type { Habit } from './types';

export type LinePoint = { k: string; v: number };

/**
 * Titik kumulatif per hari dijadwalkan. Ya/tidak: persen selesai. Terukur: rata-rata nilai.
 * Kurang dari dua titik: caller menampilkan pesan.
 */
export function linePoints(h: Habit, keys: string[], todayDate: Date): LinePoint[] {
  const todayKey = dkey(todayDate);
  const pts: LinePoint[] = [];
  let cnt = 0;
  let sum = 0;
  for (const k of keys) {
    if (k > todayKey || !isDue(h, k)) continue;
    cnt++;
    if (h.type === 'num') sum += Number(h.done[k]) || 0;
    else if (isDone(h, k)) sum++;
    pts.push({ k, v: h.type === 'num' ? sum / cnt : (sum / cnt) * 100 });
  }
  return pts;
}

export const CHART_EMPTY = 'Belum cukup data untuk grafik periode ini.';

const fmtShort = (k: string): string =>
  parseKey(k).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

/** Grafik garis sebagai string HTML (SVG viewBox 960x260) dengan caption. */
export function renderLineChart(h: Habit, keys: string[], todayDate: Date): string {
  const pts = linePoints(h, keys, todayDate);
  if (pts.length < 2) return `<p class="muted small">${CHART_EMPTY}</p>`;

  const VW = 960;
  const VH = 260;
  const pl = 64;
  const pr = 16;
  const pt = 16;
  const pb = 44;
  const isNum = h.type === 'num';
  const target = h.target ?? 0;
  const max = isNum ? Math.max(target * 1.2, ...pts.map((p) => p.v)) : 100;
  const x = (i: number): number => pl + (i / (pts.length - 1)) * (VW - pl - pr);
  const y = (v: number): number => pt + (1 - v / max) * (VH - pt - pb);
  const lab = (v: number): string =>
    isNum ? String(Math.round(v * 10) / 10) : `${Math.round(v)}%`;

  const line = pts
    .map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`)
    .join(' ');
  const last = pts[pts.length - 1];
  const area = `${line} L${x(pts.length - 1).toFixed(1)} ${y(0)} L${x(0).toFixed(1)} ${y(0)} Z`;
  const ticks = [0, max / 2, max]
    .map(
      (v) =>
        `<line class="lc-grid" x1="${pl}" x2="${VW - pr}" y1="${y(v)}" y2="${y(v)}"/>` +
        `<text class="lc-txt" x="${pl - 10}" y="${y(v) + 8}" text-anchor="end">${lab(v)}</text>`,
    )
    .join('');
  const targetLine = isNum
    ? `<line class="lc-target" x1="${pl}" x2="${VW - pr}" y1="${y(target)}" y2="${y(target)}"/>` +
      `<text class="lc-txt" x="${VW - pr}" y="${y(target) - 8}" text-anchor="end">Target ${target}</text>`
    : '';

  const svg =
    `<svg viewBox="0 0 ${VW} ${VH}" role="img" aria-label="Grafik progres ${escapeHtml(h.name)}">` +
    `${ticks}${targetLine}` +
    `<path d="${area}" fill="${h.color}" opacity="0.12"/>` +
    `<path d="${line}" fill="none" stroke="${h.color}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<circle cx="${x(pts.length - 1)}" cy="${y(last.v)}" r="9" fill="${h.color}"/>` +
    `<text class="lc-txt" x="${pl}" y="${VH - 8}">${fmtShort(pts[0].k)}</text>` +
    `<text class="lc-txt" x="${VW - pr}" y="${VH - 8}" text-anchor="end">${fmtShort(last.k)}</text>` +
    `</svg>`;
  const cap = isNum
    ? 'Rata-rata nilai per hari dibanding target'
    : 'Persentase hari selesai, dihitung kumulatif';
  return `<div class="lc-wrap">${svg}<p class="lc-cap">${cap}</p></div>`;
}
