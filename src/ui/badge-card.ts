import type { BadgeStatus } from '../domain/badge';
import { BADGE_SYMBOL } from './badge-art';

/**
 * Hiasan lencana di kartu bagikan (design/DESIGN-SYSTEM.md bagian 10.1).
 * Level 1 = kartu apa adanya. Level 2 sampai 5 menambah bingkai, medali, dan kilau.
 * Canvas tidak membaca var(--...), jadi warna diambil dari token lewat getComputedStyle.
 */
export interface BadgeInk {
  style: 'gelap' | 'terang';
  ink: string;
  soft: string;
}
export interface BadgeFonts {
  ui: string;
  display: string;
}

export function readBadgeColors(): { level: string[]; holo: string[] } {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string): string => cs.getPropertyValue(n).trim();
  return {
    level: [1, 2, 3, 4, 5].map((i) => v(`--bd-${i}`)),
    holo: [1, 2, 3, 4, 5, 6].map((i) => v(`--wr-c${i}`)),
  };
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Aura: kabut warna lembut dari empat sudut kartu ke tengah, tanpa menyentuh isi kartu. */
function aura(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  colors: string[],
  alpha: number,
) {
  const corners: [number, number][] = [
    [0, 0],
    [W, 0],
    [W, H],
    [0, H],
  ];
  ctx.save();
  corners.forEach(([x, y], i) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, 520);
    g.addColorStop(0, colors[(i * 2) % colors.length]);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  });
  ctx.restore();
}

function holoGradient(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  colors: string[],
) {
  const g = ctx.createLinearGradient(x1, y1, x2, y2);
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  return g;
}

export function drawBadgeOverlay(
  ctx: CanvasRenderingContext2D,
  b: BadgeStatus,
  ink: BadgeInk,
  fonts: BadgeFonts,
  size: { W: number; H: number; M: number },
): void {
  if (b.level < 2) return;
  const { W, H, M } = size;
  const { level: lc, holo } = readBadgeColors();
  const color = lc[b.level - 1];
  const gold = [color, '#fff3c4', color];
  ctx.save();

  // 1. Bingkai
  const outer = (inset: number, width: number, stroke: string | CanvasGradient, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    rr(ctx, inset, inset, W - 2 * inset, H - 2 * inset, 40);
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
  if (b.level === 2) outer(26, 4, color, 0.85);
  if (b.level === 3) {
    outer(24, 6, color, 0.95);
    outer(44, 2, color, 0.5);
  }
  if (b.level === 4) {
    aura(ctx, W, H, [color, '#fff3c4', color], 0.3);
    outer(30, 3, holoGradient(ctx, 0, 0, W, H, gold), 0.9);
  }
  if (b.level === 5) {
    // Aura holografis lembut di tepi kartu, satu bingkai tipis; tanpa kilau agar lapang.
    aura(ctx, W, H, holo, 0.36);
    outer(30, 3, holoGradient(ctx, 0, 0, W, H, holo), 0.95);
  }

  // 3. Medali di kanan bawah
  const cx = W - M - 58;
  const cy = 1218;
  const R = 58;
  if (b.level >= 4) {
    // Halo lembut di belakang medali
    const halo = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 2.4);
    halo.addColorStop(0, b.level === 5 ? holo[3] : color);
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = halo;
    ctx.fillRect(cx - R * 2.4, cy - R * 2.4, R * 4.8, R * 4.8);
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = ink.style === 'gelap' ? 'rgba(8,11,10,0.78)' : 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();
  const ringFill: string | CanvasGradient =
    b.level === 5
      ? holoGradient(ctx, cx - R, cy - R, cx + R, cy + R, holo)
      : b.level === 4
        ? holoGradient(ctx, cx - R, cy - R, cx + R, cy + R, gold)
        : color;
  if (b.level >= 4) {
    ctx.shadowColor = b.level === 5 ? holo[3] : color;
    ctx.shadowBlur = 16;
  }
  ctx.lineWidth = b.level >= 4 ? 7 : b.level === 3 ? 6 : 5;
  ctx.strokeStyle = ringFill;
  ctx.beginPath();
  ctx.arc(cx, cy, R - 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  if (b.level >= 3) {
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(cx, cy, R - 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // simbol
  const sym = BADGE_SYMBOL[b.level];
  ctx.save();
  ctx.translate(cx - 28.8, cy - 28.8);
  ctx.scale(2.4, 2.4);
  const p = new Path2D(sym.d);
  if (sym.fill) {
    ctx.fillStyle = ringFill;
    ctx.fill(p);
  } else {
    ctx.strokeStyle = ringFill;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(p);
  }
  ctx.restore();

  // 4. Teks level di kiri medali
  const tx = cx - R - 22;
  ctx.textAlign = 'right';
  ctx.fillStyle = ink.soft;
  ctx.font = `600 22px ${fonts.ui}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
  ctx.fillText(`LEVEL ${b.level}`, tx, cy - 6);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.fillStyle = ink.ink;
  ctx.font = `700 38px ${fonts.display}`;
  ctx.fillText(b.name, tx, cy + 32);
  ctx.textAlign = 'left';

  ctx.restore();
}
