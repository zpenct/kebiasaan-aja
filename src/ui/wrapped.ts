import { dkey, today } from '../domain/dates';
import { computeWrapped, wrappedAvailable } from '../domain/wrapped';
import { $, downloadBlob, esc } from './dom';
import { showError } from './notify';
import { state } from './state';
import { buildSlides, H, W, type Slide, type WrTokens } from './wrapped-slides';

const DISMISS_KEY = 'wrappedDismissed';
const FONT_FILES = [
  { family: 'Manrope', weight: 700, url: '/fonts/manrope-latin-700-normal.woff2' },
  { family: 'Inter', weight: 600, url: '/fonts/inter-latin-600-normal.woff2' },
];

// ---------- kartu ajakan di Hari ini ----------

function readDismissed(): string | null {
  try {
    return localStorage.getItem(DISMISS_KEY);
  } catch {
    return null;
  }
}

function writeDismissed(k: string): void {
  try {
    localStorage.setItem(DISMISS_KEY, k);
  } catch {
    /* kartu muncul lagi saat dibuka ulang */
  }
}

/** Kartu ajakan Wrapped. Hanya di Desember dan bila data cukup (PRD 8.10). */
export function renderWrappedCta(): void {
  const box = $('#wrappedCta');
  const t = today();
  if (!wrappedAvailable(state.habits, t) || readDismissed() === dkey(t)) {
    box.innerHTML = '';
    return;
  }
  box.innerHTML =
    `<section class="wr-cta" aria-label="Wrapped ${t.getFullYear()}">` +
    `<div class="wr-cta-text"><p class="wr-cta-eyebrow">WRAPPED ${t.getFullYear()}</p>` +
    `<p class="wr-cta-title">Lihat ceritamu tahun ini</p></div>` +
    `<div class="wr-cta-actions"><button class="btn" type="button" data-open-wrapped>Buka Wrapped</button>` +
    `<button class="link" type="button" data-dismiss-wrapped>Nanti</button></div></section>`;
}

/** Kartu di Pengaturan: Wrapped tetap bisa dibuka sepanjang Desember, walau kartu ajakan ditutup. */
export function renderWrappedSettings(): void {
  const box = $('#wrappedSettings');
  const t = today();
  if (!wrappedAvailable(state.habits, t)) {
    box.innerHTML = '';
    return;
  }
  box.innerHTML =
    `<div class="card"><h2 class="card-title">Wrapped ${t.getFullYear()}</h2>` +
    `<p class="note">Ringkasan setahun kebiasaanmu. Tersedia sepanjang Desember.</p>` +
    `<button class="btn ghost" type="button" data-open-wrapped>Buka Wrapped</button></div>`;
}

// ---------- token dan berkas ----------

function readTokens(): WrTokens {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string): string => cs.getPropertyValue(n).trim();
  return {
    bg: v('--wr-bg'),
    ink: v('--wr-ink'),
    soft: v('--wr-soft'),
    faint: v('--wr-faint'),
    c: [v('--wr-c1'), v('--wr-c2'), v('--wr-c3'), v('--wr-c4'), v('--wr-c5'), v('--wr-c6')],
  };
}

let fontCss: Promise<string> | null = null;

/** @font-face berisi data base64, supaya font ikut terbawa saat SVG dirender ke gambar. */
function embeddedFonts(): Promise<string> {
  fontCss ??= Promise.all(
    FONT_FILES.map(async (f) => {
      const buf = new Uint8Array(await (await fetch(f.url)).arrayBuffer());
      let bin = '';
      for (let i = 0; i < buf.length; i += 0x8000) {
        bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      }
      return `@font-face{font-family:'${f.family}';font-weight:${f.weight};src:url(data:font/woff2;base64,${btoa(bin)}) format('woff2')}`;
    }),
  ).then((r) => r.join(''));
  return fontCss;
}

/** Render satu layar ke PNG 1080 x 1920 di perangkat. */
export async function slideToPng(slide: Slide): Promise<Blob> {
  const css = await embeddedFonts();
  const svg = slide.svg
    .replace('<svg ', `<svg width="${W}" height="${H}" `)
    .replace('<defs>', `<defs><style>${css}</style>`);
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    canvas.getContext('2d')!.drawImage(img, 0, 0, W, H);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
    if (!blob) throw new Error('png');
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const slideFilename = (year: number, i: number, slide: Slide): string =>
  `wrapped-${year}-${String(i + 1).padStart(2, '0')}-${slide.id}.png`;

// ---------- cerita ----------

type Story = { slides: Slide[]; i: number; year: number; paused: boolean };
let story: Story | null = null;
let opener: HTMLElement | null = null;
let rafId = 0;
let holdTimer = 0;
let held = false;

const reduced = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = (): HTMLElement => $('#wrapped');

function renderBars(): void {
  if (!story) return;
  const auto = !reduced();
  $('#wrBars').innerHTML = story.slides
    .map((_, n) => {
      const cls = n < story!.i ? 'done' : n === story!.i ? (auto ? 'run' : 'done') : '';
      return `<span class="wr-seg"><i class="${cls}"></i></span>`;
    })
    .join('');
  const run = $('#wrBars').querySelector<HTMLElement>('i.run');
  run?.addEventListener('animationend', () => next(), { once: true });
}

function countUp(): void {
  cancelAnimationFrame(rafId);
  if (reduced()) return;
  const nodes = [...$('#wrSlide').querySelectorAll<SVGTextElement>('[data-count]')];
  if (!nodes.length) return;
  const targets = nodes.map((n) => ({
    n,
    to: Number(n.dataset.count),
    dec: Number(n.dataset.dec),
  }));
  const show = (p: number): void => {
    for (const t of targets) {
      t.n.textContent = (t.to * p).toLocaleString('id-ID', {
        minimumFractionDigits: t.dec,
        maximumFractionDigits: t.dec,
      });
    }
  };
  show(0);
  const delay = 250;
  const dur = 1500;
  const start = performance.now();
  const tick = (now: number): void => {
    const p = Math.min(1, Math.max(0, (now - start - delay) / dur));
    show(1 - Math.pow(1 - p, 3));
    if (p < 1) rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
}

function show(i: number): void {
  if (!story) return;
  story.i = Math.max(0, Math.min(story.slides.length - 1, i));
  const slide = story.slides[story.i];
  const last = story.i === story.slides.length - 1;
  $('#wrSlide').innerHTML =
    slide.svg + `<p class="sr-only" aria-live="polite">${esc(slide.label)}</p>`;
  $('#wrSlide').setAttribute('aria-label', `Layar ${story.i + 1} dari ${story.slides.length}`);
  $('#wrEnd').hidden = !last;
  $('#wrPrev').hidden = story.i === 0;
  root().classList.toggle('paused', story.paused);
  renderBars();
  countUp();
}

function next(): void {
  if (!story) return;
  if (story.i < story.slides.length - 1) show(story.i + 1);
}

function prev(): void {
  if (story && story.i > 0) show(story.i - 1);
}

function setPaused(p: boolean): void {
  if (!story) return;
  story.paused = p;
  root().classList.toggle('paused', p);
  const btn = $('#wrPause');
  btn.setAttribute('aria-label', p ? 'Putar' : 'Jeda');
  btn.setAttribute('aria-pressed', String(p));
}

export function openWrapped(from?: HTMLElement): void {
  const t = today();
  if (!wrappedAvailable(state.habits, t)) return;
  const data = computeWrapped(state.habits, t);
  const slides = buildSlides(data, readTokens());
  story = { slides, i: 0, year: data.year, paused: false };
  opener = from ?? null;
  $('#wrapped').setAttribute('aria-label', `Wrapped ${data.year}`);
  root().hidden = false;
  document.body.classList.add('wr-open');
  setPaused(false);
  show(0);
  $('#wrClose').focus();
}

export function closeWrapped(): void {
  cancelAnimationFrame(rafId);
  root().hidden = true;
  document.body.classList.remove('wr-open');
  $('#wrSlide').innerHTML = '';
  story = null;
  opener?.focus();
  opener = null;
}

async function saveCurrent(): Promise<void> {
  if (!story) return;
  const slide = story.slides[story.i];
  try {
    downloadBlob(await slideToPng(slide), slideFilename(story.year, story.i, slide));
  } catch {
    showError('Gambar tidak bisa dibuat di perangkat ini.');
  }
}

async function saveAll(): Promise<void> {
  if (!story) return;
  const btn = $<HTMLButtonElement>('#wrSaveAll');
  btn.disabled = true;
  try {
    for (const [n, slide] of story.slides.entries()) {
      downloadBlob(await slideToPng(slide), slideFilename(story.year, n, slide));
      await new Promise((r) => setTimeout(r, 250));
    }
  } catch {
    showError('Gambar tidak bisa dibuat di perangkat ini.');
  } finally {
    btn.disabled = false;
  }
}

async function shareAll(): Promise<void> {
  if (!story) return;
  const btn = $<HTMLButtonElement>('#wrShare');
  btn.disabled = true;
  try {
    const files = await Promise.all(
      story.slides.map(
        async (s, n) =>
          new File([await slideToPng(s)], slideFilename(story!.year, n, s), { type: 'image/png' }),
      ),
    );
    await navigator.share({ files, title: `Wrapped ${story.year}` });
  } catch (e) {
    if (!(e instanceof DOMException && e.name === 'AbortError')) {
      showError('Gagal membagikan. Coba unduh gambarnya.');
    }
  } finally {
    btn.disabled = false;
  }
}

function canShareFiles(): boolean {
  try {
    return !!navigator.canShare?.({
      files: [new File([''], 'a.png', { type: 'image/png' })],
    });
  } catch {
    return false;
  }
}

export function initWrapped(): void {
  $('#wrappedCta').addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const open = t.closest<HTMLElement>('[data-open-wrapped]');
    if (open) {
      openWrapped(open);
      return;
    }
    if (t.closest('[data-dismiss-wrapped]')) {
      writeDismissed(dkey(today()));
      renderWrappedCta();
    }
  });

  $('#wrappedSettings').addEventListener('click', (e) => {
    const open = (e.target as HTMLElement).closest<HTMLElement>('[data-open-wrapped]');
    if (open) openWrapped(open);
  });

  $('#wrClose').addEventListener('click', closeWrapped);
  $('#wrPause').addEventListener('click', () => story && setPaused(!story.paused));
  $('#wrSave').addEventListener('click', () => void saveCurrent());
  $('#wrSaveAll').addEventListener('click', () => void saveAll());
  $('#wrShare').addEventListener('click', () => void shareAll());
  $('#wrShare').hidden = !canShareFiles();

  // Ketuk kanan = maju, ketuk kiri = mundur. Tahan = jeda sementara.
  const stage = $('#wrStage');
  stage.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    held = false;
    holdTimer = window.setTimeout(() => {
      held = true;
      root().classList.add('paused');
    }, 220);
  });
  const release = (): void => {
    clearTimeout(holdTimer);
    if (held && story && !story.paused) root().classList.remove('paused');
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  $('#wrNext').addEventListener('click', () => {
    if (held) {
      held = false;
      return;
    }
    next();
  });
  $('#wrPrev').addEventListener('click', () => {
    if (held) {
      held = false;
      return;
    }
    prev();
  });

  document.addEventListener('keydown', (e) => {
    if (root().hidden || !story) return;
    if (e.key === 'Escape') closeWrapped();
    else if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') prev();
    else if (e.key === 'Tab') {
      const items = [...root().querySelectorAll<HTMLElement>('button:not(:disabled)')].filter(
        (b) => b.getClientRects().length > 0,
      );
      const first = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}
