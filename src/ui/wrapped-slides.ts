import { ICON_PATH } from '../domain/constants';
import { escapeHtml as esc } from '../domain/escape';
import {
  MONTH_NAMES,
  WEEKDAY_NAMES,
  WEEK_ORDER,
  type PersonaKey,
  type WrappedData,
} from '../domain/wrapped';

/** Warna Wrapped dibaca dari token (--wr-*) saat runtime. Canvas dan SVG tidak membaca var(). */
export type WrTokens = {
  bg: string;
  ink: string;
  soft: string;
  faint: string;
  c: [string, string, string, string, string, string];
};

export const W = 1080;
export const H = 1920;
const X = 96; // margin kiri
const CX = W / 2;

export type Slide = {
  id: string;
  /** Teks untuk pembaca layar dan nama berkas. */
  label: string;
  svg: string;
};

const FONT_D = 'font-family:Manrope,Inter,system-ui,sans-serif;font-weight:700';
const FONT_U = 'font-family:Inter,system-ui,sans-serif;font-weight:600';

const fmt = (n: number): string => n.toLocaleString('id-ID');

/** Pecah teks menjadi baris, tiap baris maksimal `max` karakter, di batas kata. */
export function wrapLines(text: string, max: number, maxLines = 3): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (cur && (cur + ' ' + w).length > max) {
      lines.push(cur);
      cur = w;
    } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].slice(0, Math.max(1, max - 1)) + '…';
    return kept;
  }
  return lines;
}

/** Ukuran font nama panjang: makin panjang makin kecil. */
function nameSize(len: number): number {
  if (len <= 10) return 150;
  if (len <= 16) return 112;
  if (len <= 24) return 86;
  if (len <= 36) return 66;
  return 52;
}

type Txt = {
  x?: number;
  y: number;
  size: number;
  fill: string;
  anchor?: 'start' | 'middle' | 'end';
  d?: string; // jeda animasi masuk
  display?: boolean;
  spacing?: number;
  extra?: string;
};

function text(s: string, o: Txt): string {
  const font = o.display ? FONT_D : FONT_U;
  const delay = o.d ? ` style="${font};--d:${o.d}"` : ` style="${font}"`;
  return (
    `<text class="${o.d ? 'wr-in' : ''}" x="${o.x ?? X}" y="${o.y}" font-size="${o.size}" ` +
    `fill="${o.fill}" text-anchor="${o.anchor ?? 'start'}"` +
    (o.spacing ? ` letter-spacing="${o.spacing}"` : '') +
    `${o.extra ? ' ' + o.extra : ''}${delay}>${esc(s)}</text>`
  );
}

function lines(ls: string[], o: Txt, lh: number): string {
  return ls.map((l, i) => text(l, { ...o, y: o.y + i * lh, d: o.d })).join('');
}

function frame(T: WrTokens, a: number, b: number, inner: string, year: number): string {
  const ca = T.c[a];
  const cb = T.c[b];
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="wr-svg" overflow="visible" preserveAspectRatio="xMidYMid meet">` +
    `<defs>` +
    `<radialGradient id="ga"><stop offset="0" stop-color="${ca}" stop-opacity="0.55"/><stop offset="1" stop-color="${ca}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="gb"><stop offset="0" stop-color="${cb}" stop-opacity="0.42"/><stop offset="1" stop-color="${cb}" stop-opacity="0"/></radialGradient>` +
    `</defs>` +
    `<rect x="-2000" y="-2000" width="${W + 4000}" height="${H + 4000}" fill="${T.bg}"/>` +
    `<circle class="wr-blob wr-b1" cx="140" cy="360" r="760" fill="url(#ga)"/>` +
    `<circle class="wr-blob wr-b2" cx="960" cy="1560" r="860" fill="url(#gb)"/>` +
    text(`WRAPPED ${year}`, { y: 226, size: 34, fill: T.soft, spacing: 8, d: '0s' }) +
    inner +
    text('Kebiasaan Harian', { y: 1800, size: 34, fill: T.soft, spacing: 1 }) +
    `</svg>`
  );
}

function eyebrow(T: WrTokens, s: string, y = 560): string {
  return text(s, { y, size: 44, fill: T.soft, spacing: 6, d: '0.1s' });
}

function ring(
  cx: number,
  cy: number,
  r: number,
  p: number,
  stroke: number,
  color: string,
  track: string,
  d = '0.2s',
): string {
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(1, p)));
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${track}" stroke-width="${stroke}"/>` +
    `<circle class="wr-ring" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" ` +
    `stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" ` +
    `transform="rotate(-90 ${cx} ${cy})" style="--c:${c.toFixed(1)};--o:${off.toFixed(1)};--d:${d}"/>`
  );
}

/** Angka besar yang berhitung naik di layar (data-count). Nilai akhir tetap ada sebagai teks. */
function count(n: number, o: Txt, decimals = 0): string {
  const s = decimals ? n.toFixed(decimals) : fmt(n);
  return text(s, {
    ...o,
    display: true,
    extra: `data-count="${n}" data-dec="${decimals}"`,
  });
}

// ---------- layar ----------

function intro(T: WrTokens, w: WrappedData): Slide {
  const digits = String(w.year).split('');
  const dots = Array.from({ length: 14 }, (_, i) => {
    const x = 90 + ((i * 197) % 900);
    const y = 1500 + ((i * 131) % 260);
    const r = 6 + (i % 4) * 4;
    return `<circle class="wr-float" cx="${x}" cy="${y}" r="${r}" fill="${T.c[i % 6]}" style="--d:${(i * 0.23).toFixed(2)}s"/>`;
  }).join('');
  const orbit = [200, 300, 400]
    .map(
      (r, i) =>
        `<circle class="wr-spin" cx="${CX}" cy="1380" r="${r}" fill="none" stroke="${T.faint}" stroke-width="3" stroke-dasharray="${8 + i * 10} ${24 + i * 14}" style="--s:${18 + i * 8}s"/>`,
    )
    .join('');
  const inner =
    orbit +
    dots +
    eyebrow(T, 'KEBIASAAN HARIAN', 600) +
    digits
      .map((d, i) =>
        text(d, {
          x: 74 + i * 222,
          y: 960,
          size: 360,
          fill: T.ink,
          display: true,
          d: `${0.2 + i * 0.12}s`,
        }),
      )
      .join('') +
    lines(
      ['Setahun kebiasaanmu,', 'dirangkum.'],
      { y: 1090, size: 58, fill: T.c[0], d: '0.9s' },
      76,
    );
  return {
    id: 'pembuka',
    label: `Wrapped ${w.year}. Setahun kebiasaanmu, dirangkum.`,
    svg: frame(T, 0, 1, inner, w.year),
  };
}

function total(T: WrTokens, w: WrappedData): Slide {
  const p = w.kesempatan ? w.selesai / w.kesempatan : 0;
  const inner =
    eyebrow(T, 'TOTAL') +
    ring(CX, 930, 300, p, 46, T.c[1], T.faint) +
    count(w.selesai, { x: CX, y: 985, size: 250, fill: T.ink, anchor: 'middle', d: '0.2s' }) +
    text('hari selesai', { x: CX, y: 1075, size: 54, fill: T.soft, anchor: 'middle', d: '0.5s' }) +
    text(`dari ${fmt(w.kesempatan)} kesempatan · ${w.skor}%`, {
      x: CX,
      y: 1430,
      size: 50,
      fill: T.ink,
      anchor: 'middle',
      d: '0.9s',
    }) +
    text(`Kamu mencentang di ${fmt(w.hariAktif)} hari berbeda.`, {
      x: CX,
      y: 1510,
      size: 42,
      fill: T.soft,
      anchor: 'middle',
      d: '1.1s',
    });
  return {
    id: 'total',
    label: `Total ${w.selesai} hari selesai dari ${w.kesempatan} kesempatan, ${w.skor} persen. Kamu mencentang di ${w.hariAktif} hari berbeda.`,
    svg: frame(T, 1, 0, inner, w.year),
  };
}

function champion(T: WrTokens, w: WrappedData): Slide | null {
  const j = w.juara;
  if (!j) return null;
  const col = j.color;
  const nl = wrapLines(j.name, 16, 3);
  const size = nameSize(Math.max(...nl.map((l) => l.length)));
  const rings = [230, 285, 340]
    .map(
      (r, i) =>
        `<circle class="wr-pulse" cx="${CX}" cy="900" r="${r}" fill="none" stroke="${col}" stroke-width="4" style="--d:${i * 0.5}s"/>`,
    )
    .join('');
  const inner =
    eyebrow(T, 'JUARA TAHUN INI', 500) +
    rings +
    `<circle class="wr-pop" cx="${CX}" cy="900" r="190" fill="${col}" style="--d:0.2s"/>` +
    `<g transform="translate(${CX - 110} ${900 - 110}) scale(9.17)">` +
    `<path class="wr-pop" style="--d:0.45s" d="${ICON_PATH[j.icon]}" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>` +
    lines(
      nl,
      { x: CX, y: 1330, size, fill: T.ink, anchor: 'middle', display: true, d: '0.6s' },
      size * 1.08,
    ) +
    text(`${j.rate}% dari ${fmt(j.due)} hari terjadwal`, {
      x: CX,
      y: 1330 + (nl.length - 1) * size * 1.08 + 100,
      size: 48,
      fill: T.soft,
      anchor: 'middle',
      d: '1s',
    });
  return {
    id: 'juara',
    label: `Juara tahun ini: ${j.name}. ${j.rate} persen dari ${j.due} hari terjadwal.`,
    svg: frame(T, 2, 3, inner, w.year),
  };
}

const SHORT_DATE = (k: string): string => {
  const [, m, d] = k.split('-').map(Number);
  return `${d} ${MONTH_NAMES[m - 1].slice(0, 3)}`;
};

function streak(T: WrTokens, w: WrappedData): Slide | null {
  const s = w.streakTerbaik;
  if (!s) return null;
  const shown = Math.min(s.n, 42);
  const cols = 7;
  const cell = 84;
  const gap = 14;
  const gx = (W - (cols * cell + (cols - 1) * gap)) / 2;
  const cells = Array.from({ length: shown }, (_, i) => {
    const x = gx + (i % cols) * (cell + gap);
    const y = 1090 + Math.floor(i / cols) * (cell + gap);
    return `<rect class="wr-pop" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="22" fill="${T.c[2]}" style="--d:${(0.9 + i * 0.03).toFixed(2)}s"/>`;
  }).join('');
  const inner =
    eyebrow(T, 'STREAK TERBAIK', 520) +
    count(s.n, { x: CX, y: 860, size: 340, fill: T.ink, anchor: 'middle', d: '0.2s' }) +
    text('hari berturut-turut', {
      x: CX,
      y: 950,
      size: 56,
      fill: T.c[2],
      anchor: 'middle',
      d: '0.6s',
    }) +
    text(`${s.name} · ${SHORT_DATE(s.start)} sampai ${SHORT_DATE(s.end)}`, {
      x: CX,
      y: 1030,
      size: 40,
      fill: T.soft,
      anchor: 'middle',
      d: '0.8s',
    }) +
    cells;
  return {
    id: 'streak',
    label: `Streak terbaik ${s.n} hari berturut-turut, ${s.name}, ${SHORT_DATE(s.start)} sampai ${SHORT_DATE(s.end)}.`,
    svg: frame(T, 2, 5, inner, w.year),
  };
}

function bars(
  T: WrTokens,
  values: (number | null)[],
  hi: number,
  labels: string[],
  color: string,
  x0: number,
  bw: number,
  gap: number,
  base: number,
  maxH: number,
): string {
  return values
    .map((v, i) => {
      const x = x0 + i * (bw + gap);
      const h = v === null ? 10 : Math.max(10, (v / 100) * maxH);
      const on = i === hi;
      const fill = on ? color : v === null ? T.faint : T.soft;
      const op = on ? 1 : v === null ? 1 : 0.38;
      return (
        `<rect class="wr-bar" x="${x}" y="${base - h}" width="${bw}" height="${h}" rx="${Math.min(14, bw / 2)}" fill="${fill}" fill-opacity="${op}" style="--d:${(0.3 + i * 0.06).toFixed(2)}s"/>` +
        text(labels[i], {
          x: x + bw / 2,
          y: base + 58,
          size: 34,
          fill: on ? T.ink : T.soft,
          anchor: 'middle',
        })
      );
    })
    .join('');
}

function monthSlide(T: WrTokens, w: WrappedData): Slide | null {
  const b = w.bulanTerbaik;
  if (!b) return null;
  const name = MONTH_NAMES[b.month];
  const size = name.length <= 6 ? 210 : name.length <= 8 ? 170 : 148;
  const worst = w.bulanTerlemah;
  const inner =
    eyebrow(T, 'BULAN TERBAIK', 520) +
    text(name, { x: CX, y: 720, size, fill: T.ink, anchor: 'middle', display: true, d: '0.2s' }) +
    text(`${b.rate}% hari selesai`, {
      x: CX,
      y: 810,
      size: 60,
      fill: T.c[3],
      anchor: 'middle',
      d: '0.5s',
    }) +
    bars(
      T,
      w.bulan,
      b.month,
      MONTH_NAMES.map((m) => m[0]),
      T.c[3],
      96,
      52,
      24,
      1450,
      520,
    ) +
    (worst
      ? text(`Paling pelan: ${MONTH_NAMES[worst.month]} (${worst.rate}%).`, {
          x: CX,
          y: 1620,
          size: 44,
          fill: T.soft,
          anchor: 'middle',
          d: '1.3s',
        })
      : '');
  return {
    id: 'bulan',
    label: `Bulan terbaik ${name}, ${b.rate} persen hari selesai.${worst ? ` Paling pelan ${MONTH_NAMES[worst.month]}, ${worst.rate} persen.` : ''}`,
    svg: frame(T, 3, 1, inner, w.year),
  };
}

function weekdaySlide(T: WrTokens, w: WrappedData): Slide | null {
  const f = w.hariFavorit;
  if (!f) return null;
  const vals = WEEK_ORDER.map((d) => w.perHari[d]);
  const max = Math.max(...vals, 1);
  const pct = vals.map((v) => Math.round((v / max) * 100));
  const hi = WEEK_ORDER.indexOf(f.day);
  const labels = WEEK_ORDER.map((d) => WEEKDAY_NAMES[d].slice(0, 3));
  const title = `Hari ${WEEKDAY_NAMES[f.day]}`;
  const inner =
    eyebrow(T, 'HARI FAVORIT', 520) +
    text(title, {
      x: CX,
      y: 710,
      size: title.length <= 9 ? 170 : 140,
      fill: T.ink,
      anchor: 'middle',
      display: true,
      d: '0.2s',
    }) +
    lines(
      [`${fmt(f.count)} catatan selesai,`, 'paling banyak dibanding hari lain.'],
      { x: CX, y: 800, size: 44, fill: T.c[5], anchor: 'middle', d: '0.5s' },
      60,
    ) +
    bars(T, pct, hi, labels, T.c[5], 94, 100, 32, 1450, 460);
  return {
    id: 'hari',
    label: `Hari favorit ${WEEKDAY_NAMES[f.day]}, ${f.count} catatan selesai, paling banyak dibanding hari lain.`,
    svg: frame(T, 5, 0, inner, w.year),
  };
}

function numSlide(T: WrTokens, w: WrappedData): Slide | null {
  const t = w.totalTerukur;
  if (!t) return null;
  const dec = Number.isInteger(t.total) ? 0 : 1;
  const str = dec ? t.total.toFixed(1) : fmt(t.total);
  const size = str.length <= 4 ? 320 : str.length <= 6 ? 250 : 190;
  const spin = [330, 430]
    .map(
      (r, i) =>
        `<circle class="wr-spin" cx="${CX}" cy="900" r="${r}" fill="none" stroke="${T.c[4]}" stroke-opacity="0.5" stroke-width="4" stroke-dasharray="${14 + i * 12} ${30 + i * 18}" style="--s:${14 + i * 10}s"/>`,
    )
    .join('');
  const inner =
    eyebrow(T, 'TOTAL ANGKA') +
    spin +
    count(t.total, { x: CX, y: 960, size, fill: T.ink, anchor: 'middle', d: '0.2s' }, dec) +
    text(t.unit || 'kali', {
      x: CX,
      y: 1060,
      size: 64,
      fill: T.c[4],
      anchor: 'middle',
      d: '0.6s',
    }) +
    lines(
      wrapLines(t.name, 24, 2),
      { x: CX, y: 1500, size: 54, fill: T.soft, anchor: 'middle', d: '0.9s' },
      70,
    );
  return {
    id: 'angka',
    label: `Total angka ${str} ${t.unit}, ${t.name}.`,
    svg: frame(T, 4, 3, inner, w.year).replace('data-dec="0"', `data-dec="${dec}"`),
  };
}

const PERSONA_COLOR: Record<PersonaKey, number> = {
  maraton: 2,
  konsisten: 0,
  comeback: 4,
  sprinter: 3,
  akhirpekan: 1,
  pembangun: 5,
};

/** Motif geometris kepribadian dalam kotak 400 x 400 berpusat di (CX, 800). */
function motif(key: PersonaKey, color: string, T: WrTokens): string {
  const ox = CX - 200;
  const oy = 600;
  const draw = (d: string, delay: string, w = 22): string =>
    `<path class="wr-draw" d="${d}" pathLength="1" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" style="--d:${delay}"/>`;
  let g: string;
  switch (key) {
    case 'maraton':
      g = draw('M0 330 C 80 330 80 70 200 70 S 320 330 400 330', '0.3s');
      g += `<circle class="wr-pop" cx="400" cy="330" r="26" fill="${T.ink}" style="--d:1.4s"/>`;
      break;
    case 'konsisten':
      g = Array.from(
        { length: 7 },
        (_, i) =>
          `<circle class="wr-pop" cx="${28 + i * 57}" cy="200" r="24" fill="${color}" style="--d:${0.3 + i * 0.12}s"/>`,
      ).join('');
      g += draw('M20 290 H380', '1.2s', 12);
      break;
    case 'comeback':
      g =
        draw('M60 300 C 60 80 340 80 340 260', '0.3s') +
        draw('M340 260 L 290 215 M340 260 L 385 210', '1.4s');
      break;
    case 'sprinter':
      g =
        draw('M60 90 L 190 200 L 60 310', '0.3s') +
        draw('M190 90 L 320 200 L 190 310', '0.7s') +
        draw('M320 90 L 390 200 L 320 310', '1.1s', 14);
      break;
    case 'akhirpekan':
      g = [0, 1, 2, 3, 4, 5, 6]
        .map((_, i) => {
          const x = 12 + i * 56;
          const hh = i >= 5 ? 300 : 110 + i * 14;
          return `<rect class="wr-bar" x="${x}" y="${360 - hh}" width="40" height="${hh}" rx="14" fill="${i >= 5 ? color : T.soft}" fill-opacity="${i >= 5 ? 1 : 0.4}" style="--d:${(0.3 + i * 0.1).toFixed(2)}s"/>`;
        })
        .join('');
      break;
    default:
      g = [0, 1, 2, 3]
        .map((row) =>
          Array.from({ length: 4 - row }, (_, i) => {
            const x = 40 + row * 40 + i * 80;
            const y = 300 - row * 80;
            return `<rect class="wr-pop" x="${x}" y="${y}" width="68" height="68" rx="16" fill="${color}" fill-opacity="${1 - row * 0.15}" style="--d:${(0.3 + (row * 4 + i) * 0.1).toFixed(2)}s"/>`;
          }).join(''),
        )
        .join('');
  }
  return `<g transform="translate(${ox} ${oy})">${g}</g>`;
}

function persona(T: WrTokens, w: WrappedData): Slide {
  const p = w.persona;
  const ci = PERSONA_COLOR[p.key];
  const color = T.c[ci];
  const nl = wrapLines(p.name, 14, 2);
  const size = nl.length > 1 ? 110 : nameSize(p.name.length);
  const burst = [220, 290, 360]
    .map(
      (r, i) =>
        `<circle class="wr-pulse" cx="${CX}" cy="800" r="${r}" fill="none" stroke="${color}" stroke-width="3" style="--d:${i * 0.6}s"/>`,
    )
    .join('');
  const inner =
    eyebrow(T, 'KEPRIBADIANMU', 420) +
    burst +
    motif(p.key, color, T) +
    lines(
      nl,
      { x: CX, y: 1260, size, fill: T.ink, anchor: 'middle', display: true, d: '1.5s' },
      size * 1.08,
    ) +
    lines(
      wrapLines(p.line, 30, 3),
      {
        x: CX,
        y: 1260 + (nl.length - 1) * size * 1.08 + 90,
        size: 44,
        fill: T.soft,
        anchor: 'middle',
        d: '1.9s',
      },
      60,
    );
  return {
    id: 'kepribadian',
    label: `Kepribadianmu: ${p.name}. ${p.line}`,
    svg: frame(T, ci, (ci + 3) % 6, inner, w.year),
  };
}

function closing(T: WrTokens, w: WrappedData): Slide {
  const p = w.persona;
  const stat = (y: number, big: string, small: string, i: number): string =>
    text(big, { y, size: 96, fill: T.ink, display: true, d: `${0.4 + i * 0.2}s` }) +
    text(small, { y: y + 56, size: 40, fill: T.soft, d: `${0.5 + i * 0.2}s` });
  const stats =
    stat(740, fmt(w.selesai), 'hari selesai', 0) +
    stat(930, `${w.streakTerbaik?.n ?? 0}`, 'hari streak terbaik', 1) +
    stat(1120, w.juara ? w.juara.name.slice(0, 22) : '-', 'juara tahun ini', 2);
  const mini = w.bulan
    .map((v, i) => {
      const h = v === null ? 8 : Math.max(8, (v / 100) * 140);
      return `<rect class="wr-bar" x="${X + i * 74}" y="${1400 - h}" width="50" height="${h}" rx="12" fill="${v === null ? T.faint : T.c[0]}" fill-opacity="${v === null ? 1 : 0.85}" style="--d:${(1 + i * 0.05).toFixed(2)}s"/>`;
    })
    .join('');
  const inner =
    eyebrow(T, 'RINGKASAN', 440) +
    text(`Itu ceritamu di ${w.year}.`, {
      y: 530,
      size: 66,
      fill: T.c[0],
      display: true,
      d: '0.2s',
    }) +
    stats +
    mini +
    text(p.name, { y: 1590, size: 72, fill: T.ink, display: true, d: '1.6s' }) +
    text('Sampai bertemu tahun depan.', { y: 1665, size: 42, fill: T.soft, d: '1.8s' });
  return {
    id: 'ringkasan',
    label: `Ringkasan ${w.year}. ${w.selesai} hari selesai, streak terbaik ${w.streakTerbaik?.n ?? 0} hari. Kepribadian ${p.name}.`,
    svg: frame(T, 0, 3, inner, w.year),
  };
}

/** Semua layar cerita secara berurutan. Layar tanpa data dilewati. */
export function buildSlides(w: WrappedData, T: WrTokens): Slide[] {
  return [
    intro(T, w),
    total(T, w),
    champion(T, w),
    streak(T, w),
    monthSlide(T, w),
    weekdaySlide(T, w),
    numSlide(T, w),
    persona(T, w),
    closing(T, w),
  ].filter((s): s is Slide => s !== null);
}
