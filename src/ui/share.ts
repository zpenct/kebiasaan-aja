import { badgeFor } from '../domain/badge';
import { streakCaption } from '../domain/caption';
import { ICON_PATH } from '../domain/constants';
import { addDays, dkey, parseKey, today } from '../domain/dates';
import { activeHabits, countDone, isDone } from '../domain/habit';
import { periodStat } from '../domain/stats';
import { bestStreak, streak } from '../domain/streak';
import type { Habit, IconKey } from '../domain/types';
import { drawBadgeOverlay } from './badge-card';
import { $, bindEscape, downloadBlob, esc } from './dom';
import { showError } from './notify';
import { state } from './state';

const W = 1080;
const H = 1350;
const M = 90;
const MAX_PHOTO_SIDE = 2160;

export type CardStyle = 'gelap' | 'terang';
export type Photo = CanvasImageSource & { width: number; height: number };

// Warna kartu ditetapkan di design/DESIGN-SYSTEM.md bagian 10 (canvas tidak membaca var(--...)).
const CARD = {
  gelap: {
    ink: '#FFFFFF',
    soft: 'rgba(255,255,255,0.66)',
    empty: 'rgba(255,255,255,0.14)',
    scrim: [
      [0, 'rgba(8,11,10,0.38)'],
      [0.4, 'rgba(8,11,10,0.44)'],
      [1, 'rgba(8,11,10,0.76)'],
    ],
  },
  terang: {
    ink: '#16201B',
    soft: 'rgba(22,32,27,0.65)',
    empty: 'rgba(22,32,27,0.12)',
    scrim: [
      [0, 'rgba(255,255,255,0.55)'],
      [0.45, 'rgba(255,255,255,0.8)'],
      [1, 'rgba(255,255,255,0.94)'],
    ],
  },
} as const;
const GRADIENT_END = '#0E1311';
const FONT_UI = 'Inter, system-ui, sans-serif';
const FONT_DISPLAY = 'Manrope, Inter, system-ui, sans-serif';

const iconImages: Partial<Record<IconKey, HTMLImageElement>> = {};
function iconImage(key: IconKey): HTMLImageElement {
  if (!iconImages[key]) {
    const img = new Image();
    img.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON_PATH[key]}"/></svg>`,
      );
    iconImages[key] = img;
  }
  return iconImages[key]!;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fit(ctx: CanvasRenderingContext2D, text: string, maxW: number): string {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxW) t = t.slice(0, -1);
  return `${t}…`;
}

/** Gambar kartu streak 1080 x 1350 sesuai design/DESIGN-SYSTEM.md bagian 10. */
export function drawCard(
  ctx: CanvasRenderingContext2D,
  habit: Habit,
  style: CardStyle,
  photo: Photo | null,
  todayDate: Date = today(),
): void {
  const c = CARD[style];
  const accent = habit.color;
  ctx.clearRect(0, 0, W, H);

  // Latar: foto (cover, di tengah) atau gradasi warna kebiasaan
  if (photo) {
    const r = Math.max(W / photo.width, H / photo.height);
    const w = photo.width * r;
    const h = photo.height * r;
    ctx.drawImage(photo, (W - w) / 2, (H - h) / 2, w, h);
  } else {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, accent);
    g.addColorStop(1, GRADIENT_END);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  // Scrim agar teks selalu terbaca
  const scrim = ctx.createLinearGradient(0, 0, 0, H);
  for (const [stop, color] of c.scrim) scrim.addColorStop(stop, color);
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const hasSpacing = 'letterSpacing' in ctx;

  // Label nama kebiasaan dan kotak ikon
  ctx.fillStyle = accent;
  ctx.font = `600 28px ${FONT_UI}`;
  if (hasSpacing) ctx.letterSpacing = '4px';
  ctx.fillText(fit(ctx, habit.name.toUpperCase(), W - 2 * M - 130), M, 170);
  if (hasSpacing) ctx.letterSpacing = '0px';
  roundRect(ctx, W - M - 104, 84, 104, 104, 30);
  ctx.fill();
  const icon = iconImage(habit.icon ?? 'check');
  if (icon.complete) ctx.drawImage(icon, W - M - 104 + 20, 84 + 20, 64, 64);

  // Judul dan tanggal
  const cur = streak(habit, todayDate);
  ctx.fillStyle = c.ink;
  ctx.font = `700 80px ${FONT_DISPLAY}`;
  ctx.fillText(fit(ctx, cur > 0 ? `Streak ${cur} hari` : 'Mulai lagi hari ini', W - 2 * M), M, 300);
  ctx.fillStyle = c.soft;
  ctx.font = `400 30px ${FONT_UI}`;
  ctx.fillText(
    todayDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
    M,
    362,
  );

  // Heatmap 16 minggu (kolom = minggu, baris = Min..Sab). Hari setelah hari ini tidak digambar.
  const cols = 16;
  const gx = (W - 2 * M) / cols;
  const gy = 52;
  const cell = 46;
  const gridY = 430;
  const colStart = addDays(todayDate, -todayDate.getDay() - 7 * (cols - 1));
  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < 7; row++) {
      const d = addDays(colStart, col * 7 + row);
      if (d.getTime() > todayDate.getTime()) continue;
      ctx.fillStyle = isDone(habit, dkey(d)) ? accent : c.empty;
      roundRect(ctx, M + col * gx, gridY + row * gy, cell, cell, 10);
      ctx.fill();
    }
  }
  // Rentang tanggal dan legenda
  const short = (d: Date): string =>
    d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  const ly = gridY + 7 * gy;
  ctx.fillStyle = c.soft;
  ctx.font = `400 26px ${FONT_UI}`;
  ctx.fillText(`${short(colStart)} – ${short(todayDate)}`, M, ly + 38);
  // Legenda disusun dari kanan ke kiri dengan lebar teks terukur, supaya tidak saling tindih.
  const gap = 14;
  const sw = 24;
  const between = 32;
  let lx = W - M;
  ctx.textAlign = 'right';
  const legend = (label: string, fill: string): void => {
    ctx.fillStyle = c.soft;
    ctx.fillText(label, lx, ly + 38);
    lx -= ctx.measureText(label).width + gap + sw;
    ctx.fillStyle = fill;
    roundRect(ctx, lx, ly + 16, sw, sw, 6);
    ctx.fill();
    lx -= between;
  };
  legend('Selesai', accent);
  legend('Belum', c.empty);
  ctx.textAlign = 'left';

  // Statistik 2x2
  const keys = Object.keys(habit.done).sort();
  const total = countDone(habit, keys, dkey(todayDate));
  const last30 = Array.from({ length: 30 }, (_, i) => dkey(addDays(todayDate, -i)));
  const rate = periodStat(habit, last30, todayDate).rate;
  const stat = (x: number, y: number, label: string, value: string): void => {
    ctx.fillStyle = c.soft;
    ctx.font = `400 26px ${FONT_UI}`;
    ctx.fillText(label, x, y);
    ctx.fillStyle = c.ink;
    ctx.font = `700 68px ${FONT_DISPLAY}`;
    ctx.fillText(value, x, y + 72);
  };
  const c2 = W / 2 + 20;
  stat(M, 900, 'Total selesai', String(total));
  stat(c2, 900, 'Skor 30 hari', `${rate}%`);
  stat(M, 1030, 'Streak terpanjang', `${bestStreak(habit, todayDate)} hari`);
  stat(c2, 1030, 'Mulai sejak', keys.length ? short(parseKey(keys[0])) : '–');

  // Footer
  ctx.fillStyle = c.ink;
  ctx.font = `600 34px ${FONT_DISPLAY}`;
  ctx.fillText('Kebiasaan Harian', M, H - 86);
  ctx.fillStyle = c.soft;
  ctx.font = `400 24px ${FONT_UI}`;
  ctx.fillText(
    `${total} CATATAN · ${todayDate.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: '2-digit' })}`,
    M,
    H - 44,
  );

  // Lencana level (level 1 = kartu apa adanya)
  drawBadgeOverlay(
    ctx,
    badgeFor(bestStreak(habit, todayDate)),
    { style, ink: c.ink, soft: c.soft },
    { ui: FONT_UI, display: FONT_DISPLAY },
    { W, H, M },
  );
}

/** Nama berkas: hanya huruf, angka, dan tanda "-". */
export function shareFilename(name: string): string {
  return `streak-${name.replace(/[^A-Za-z0-9-]/g, '-')}.png`;
}

/** Perkecil foto: sisi terpanjang maksimal 2160 px, lalu pakai canvas sebagai sumber gambar. */
export async function loadPhoto(file: File): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(img.naturalWidth * scale));
    cv.height = Math.max(1, Math.round(img.naturalHeight * scale));
    cv.getContext('2d')!.drawImage(img, 0, 0, cv.width, cv.height);
    return cv;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function ensureFonts(): Promise<void> {
  try {
    await Promise.all([
      document.fonts.load('600 34px Inter'),
      document.fonts.load('400 36px Inter'),
      document.fonts.load('700 92px Manrope'),
      document.fonts.load('600 40px Manrope'),
    ]);
    await document.fonts.ready;
  } catch {
    /* pakai font cadangan */
  }
}

const S: { habit: string | null; style: CardStyle; photo: HTMLCanvasElement | null } = {
  habit: null,
  style: 'gelap',
  photo: null,
};
let resultUrl: string | null = null;
let resultFile: File | null = null;
let drawToken = 0;

const sheet = (): HTMLElement => $('#shareSheet');
const canvas = (): HTMLCanvasElement => $<HTMLCanvasElement>('#shareCanvas');

function showStep(name: 'Source' | 'Edit' | 'Result'): void {
  for (const s of ['Source', 'Edit', 'Result']) $(`#step${s}`).hidden = s !== name;
}

function currentHabit(): Habit | undefined {
  const habits = activeHabits(state.habits);
  return habits.find((h) => h.id === S.habit) ?? habits[0];
}

function revokeResult(): void {
  if (resultUrl) URL.revokeObjectURL(resultUrl);
  resultUrl = null;
  resultFile = null;
}

export function openShare(id?: string): void {
  const habits = activeHabits(state.habits);
  if (!habits.length) return;
  S.habit = habits.some((h) => h.id === id) ? id! : habits[0].id;
  S.photo = null;
  revokeResult();
  showStep('Source');
  sheet().hidden = false;
  sheet().scrollTop = 0;
  $('#shareClose').focus();
}

function closeShare(): void {
  sheet().hidden = true;
  S.photo = null;
  revokeResult();
  $<HTMLImageElement>('#shareResult').removeAttribute('src');
}

function renderEditChips(): void {
  $('#shareHabit').innerHTML = activeHabits(state.habits)
    .map(
      (h) =>
        `<button type="button" class="chip" data-sh="${h.id}" aria-pressed="${h.id === S.habit}">${esc(h.name)}</button>`,
    )
    .join('');
  $('#shareStyle').innerHTML = (
    [
      ['gelap', 'Gelap'],
      ['terang', 'Terang'],
    ] as const
  )
    .map(
      ([k, l]) =>
        `<button type="button" class="chip" data-sstyle="${k}" aria-pressed="${S.style === k}">${l}</button>`,
    )
    .join('');
}

async function redraw(): Promise<void> {
  const token = ++drawToken;
  await ensureFonts();
  if (token !== drawToken) return;
  const h = currentHabit();
  if (!h) return;
  drawCard(canvas().getContext('2d')!, h, S.style, S.photo);
}

async function showEdit(): Promise<void> {
  showStep('Edit');
  renderEditChips();
  await redraw();
}

/**
 * PNG dari canvas secara sinkron. `toBlob` dijadwalkan di waktu senggang browser dan bisa tertunda
 * beberapa detik saat halaman sibuk, jadi dipakai `toDataURL` yang langsung selesai.
 */
function canvasPng(c: HTMLCanvasElement): Blob | null {
  try {
    const url = c.toDataURL('image/png');
    const bin = atob(url.slice(url.indexOf(',') + 1));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: 'image/png' });
  } catch {
    return null;
  }
}

async function showResult(): Promise<void> {
  await redraw();
  const h = currentHabit();
  if (!h) return;
  const blob = canvasPng(canvas());
  if (!blob) {
    showError('Gambar kartu tidak bisa dibuat di perangkat ini.');
    return;
  }
  revokeResult();
  resultFile = new File([blob], shareFilename(h.name), { type: 'image/png' });
  resultUrl = URL.createObjectURL(blob);
  $<HTMLImageElement>('#shareResult').src = resultUrl;
  const canShare = !!navigator.canShare?.({ files: [resultFile] });
  $('#shareNative').hidden = !canShare;
  showStep('Result');
}

function captionFor(h: Habit): string {
  return streakCaption(h.name, streak(h, today()), location.origin);
}

export function initShare(): void {
  $('#shareClose').addEventListener('click', closeShare);
  bindEscape(() => !sheet().hidden, closeShare);
  $('#srcCam').addEventListener('click', () => $<HTMLInputElement>('#camIn').click());
  $('#srcGal').addEventListener('click', () => $<HTMLInputElement>('#galIn').click());
  $('#srcNone').addEventListener('click', () => {
    S.photo = null;
    void showEdit();
  });
  for (const id of ['camIn', 'galIn']) {
    const input = $<HTMLInputElement>(`#${id}`);
    input.addEventListener('change', async () => {
      const f = input.files?.[0];
      input.value = '';
      if (!f) return;
      try {
        S.photo = await loadPhoto(f);
        await showEdit();
      } catch {
        showError('Foto tidak bisa dibuka. Coba foto lain.');
      }
    });
  }
  $('#shareHabit').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-sh]');
    if (!b) return;
    S.habit = b.dataset.sh!;
    renderEditChips();
    void redraw();
  });
  $('#shareStyle').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-sstyle]');
    if (!b) return;
    S.style = b.dataset.sstyle as CardStyle;
    renderEditChips();
    void redraw();
  });
  $('#shareRetake').addEventListener('click', () => showStep('Source'));
  $('#shareDone').addEventListener('click', () => void showResult());
  $('#shareBack').addEventListener('click', () => void showEdit());

  $('#shareDownload').addEventListener('click', () => {
    if (resultFile) downloadBlob(resultFile, resultFile.name);
  });
  $('#shareCopy').addEventListener('click', async () => {
    const h = currentHabit();
    if (!h) return;
    try {
      await navigator.clipboard.writeText(captionFor(h));
      const b = $('#shareCopy');
      const label = b.querySelector('span')!;
      label.textContent = 'Tersalin';
      b.classList.add('done');
      setTimeout(() => {
        label.textContent = 'Salin';
        b.classList.remove('done');
      }, 2000);
    } catch {
      showError('Caption tidak bisa disalin di perangkat ini.');
    }
  });
  $('#shareNative').addEventListener('click', async () => {
    const h = currentHabit();
    if (!resultFile || !h) return;
    try {
      await navigator.share({
        files: [resultFile],
        title: `Streak ${h.name}`,
        text: captionFor(h),
      });
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError')) {
        showError('Gagal membagikan. Coba unduh gambarnya.');
      }
    }
  });
}
