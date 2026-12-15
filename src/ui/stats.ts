import { MONTH_LABELS } from '../domain/constants';
import { dkey, monthKeys, today } from '../domain/dates';
import { renderLineChart } from '../domain/chart';
import { activeHabits, countDone, isDone, isDue, sumVal } from '../domain/habit';
import {
  hasRecords,
  motivation,
  periodKeys,
  periodStat,
  reachedMilestones,
  summaryTrend,
  totalDone,
} from '../domain/stats';
import { badgeFor } from '../domain/badge';
import { bestStreak, streak } from '../domain/streak';
import type { Habit, Period } from '../domain/types';
import { $, esc } from './dom';
import { badgeSvg } from './badge-art';
import { icon } from './icons';
import { sortBar, sorted } from './sort';
import { openShare } from './share';
import { state } from './state';

const PERIODS: [Period, string][] = [
  ['minggu', 'Minggu'],
  ['bulan', 'Bulan'],
  ['tahun', 'Tahun'],
  ['semua', '12 bulan'],
];
const EYEBROW: Record<Period, string> = {
  minggu: 'Ringkasan minggu ini',
  bulan: 'Ringkasan bulan ini',
  tahun: 'Ringkasan tahun ini',
  semua: 'Ringkasan 12 bulan terakhir',
};

function summaryCard(habits: Habit[], keys: string[], t: Date): string {
  let due = 0;
  let hit = 0;
  for (const h of habits) {
    const s = periodStat(h, keys, t);
    due += s.due;
    hit += s.hit;
  }
  const rate = due ? Math.round((hit / due) * 100) : 0;
  const bestNow = Math.max(0, ...habits.map((h) => streak(h, t)));
  const total = totalDone(state.habits, t);
  const { reached } = reachedMilestones(total);
  const last = reached[reached.length - 1];
  const trend = summaryTrend(habits, state.period, t);
  const bars = trend
    .map((b) => `<span${b.has ? '' : ' class="none"'} style="--h:${Math.max(b.rate, 6)}%"></span>`)
    .join('');
  return (
    `<section class="card sumc" aria-label="Ringkasan">` +
    `<div class="sumc-head"><p class="eyebrow">${EYEBROW[state.period]}</p>` +
    (last ? `<span class="badge on">${last.label}</span>` : '') +
    `</div>` +
    `<div class="sumc-main">` +
    `<div class="ring" role="img" aria-label="Skor periode ${rate}%">` +
    `<svg viewBox="0 0 40 40" aria-hidden="true"><circle class="ring-bg" cx="20" cy="20" r="16" pathLength="100"/>` +
    `<circle class="ring-fg" cx="20" cy="20" r="16" pathLength="100" style="--v:${rate}"/></svg>` +
    `<b>${rate}%</b></div>` +
    `<div class="sumc-nums">` +
    `<div><b>${hit}<small>/${due}</small></b><span>Selesai</span></div>` +
    `<div><b>${bestNow}</b><span>Streak</span></div>` +
    `<div><b>${total}</b><span>Total</span></div></div></div>` +
    `<div class="spark" role="img" aria-label="Tren skor semua kebiasaan">${bars}</div>` +
    `<p class="motto">${motivation(rate, hasRecords(habits, keys, t))}</p>` +
    `</section>`
  );
}

function heatmap(h: Habit, keys: string[], t: Date): string {
  const todayKey = dkey(t);
  const s = periodStat(h, keys, t);
  const cells = keys
    .map((k) => {
      const due = isDue(h, k);
      const cls = [
        due && isDone(h, k) ? 'on' : '',
        due ? '' : 'skip',
        k === todayKey ? 'today' : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `<span class="${cls}"></span>`;
    })
    .join('');
  return (
    `<div class="heat${state.period === 'minggu' ? ' week' : ''}" role="img" ` +
    `aria-label="Riwayat ${esc(h.name)}: ${s.hit} dari ${s.due} hari terjadwal selesai">${cells}</div>`
  );
}

function monthBars(h: Habit, t: Date): string {
  const first = state.period === 'tahun' ? 0 : t.getMonth() - 11;
  const count = state.period === 'tahun' ? t.getMonth() + 1 : 12;
  const parts: string[] = [];
  const bars = Array.from({ length: count }, (_, i) => {
    const month = new Date(t.getFullYear(), first + i, 1);
    const ps = periodStat(h, monthKeys(month), t);
    const label = MONTH_LABELS[month.getMonth()];
    parts.push(`${label} ${ps.rate}%`);
    return `<div class="mbar"><div class="mtrack"><span style="--h:${ps.rate}%"></span></div><small>${label}</small></div>`;
  }).join('');
  return `<div class="months" role="img" aria-label="Skor per bulan untuk ${esc(h.name)}: ${parts.join(', ')}">${bars}</div>`;
}

function badgeParts(h: Habit, t: Date): { chip: string; bar: string } {
  const b = badgeFor(bestStreak(h, t));
  const sub = b.next ? `${b.sisa} hari lagi ke ${b.next.name}` : 'Level tertinggi';
  return {
    chip:
      `<span class="bdchip" data-level="${b.level}" title="Level ${b.level} · ${b.name}">` +
      `${badgeSvg(b.level, 16)}<span>${b.name}</span><span class="sr-only"> (level ${b.level}). ${sub}</span></span>`,
    bar: `<div class="bdbar" data-level="${b.level}" style="--p:${b.pct}%" aria-hidden="true"><i></i></div>`,
  };
}

function habitCard(h: Habit, keys: string[], t: Date): string {
  const s = periodStat(h, keys, t);
  const isNum = h.type === 'num';
  const totalKpi = isNum
    ? `<div class="kpi"><b>${sumVal(h, keys, dkey(t))}</b><span>Total${h.unit ? ` ${esc(h.unit)}` : ''}</span></div>`
    : `<div class="kpi"><b>${countDone(h, keys, dkey(t))}</b><span>Total</span></div>`;
  const visual =
    state.period === 'minggu'
      ? heatmap(h, keys, t)
      : state.period === 'bulan'
        ? heatmap(h, monthKeys(t), t)
        : monthBars(h, t);
  const bd = badgeParts(h, t);
  return (
    `<article class="card hcard" style="--c:${h.color}">` +
    `<div class="hhead"><i aria-hidden="true"></i><h2>${esc(h.name)}</h2>${bd.chip}` +
    `<button class="icon-btn" type="button" data-share="${h.id}" aria-label="Bagikan streak: ${esc(h.name)}">${icon('share')}</button></div>` +
    `${bd.bar}` +
    `<div class="kpis"><div class="kpi"><b>${s.rate}%</b><span>Skor</span></div>` +
    `<div class="kpi"><b>${streak(h, t)}</b><span>Streak</span></div>${totalKpi}</div>` +
    `${renderLineChart(h, keys, t)}${visual}` +
    `<div class="legend"><span></span> Belum <span class="on"></span> Selesai <span class="skip"></span> Libur</div>` +
    `</article>`
  );
}

export function renderStats(): void {
  $('#periodTabs').innerHTML = PERIODS.map(
    ([k, l]) =>
      `<button type="button" class="chip" data-period="${k}" aria-pressed="${k === state.period}">${l}</button>`,
  ).join('');
  const box = $('#statsList');
  const habits = activeHabits(state.habits);
  if (!habits.length) {
    box.innerHTML = '<p class="muted">Belum ada data untuk ditampilkan.</p>';
    $('#statsBar').innerHTML = '';
    return;
  }
  const t = today();
  const keys = periodKeys(state.period, t);
  $('#statsBar').innerHTML = habits.length > 1 ? sortBar(false) : '';
  const ordered = sorted(habits, keys);
  box.innerHTML = summaryCard(habits, keys, t) + ordered.map((h) => habitCard(h, keys, t)).join('');
}

export function initStats(): void {
  $('#periodTabs').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-period]');
    if (!b) return;
    state.period = b.dataset.period as Period;
    renderStats();
    document.querySelector<HTMLElement>(`[data-period="${state.period}"]`)?.focus();
  });
  $('#statsList').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-share]');
    if (b) openShare(b.dataset.share!);
  });
}
