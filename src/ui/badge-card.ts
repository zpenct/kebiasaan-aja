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

function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

// Posisi tetap (bukan acak) agar gambar selalu sama. Semuanya di pita tepi kartu.
const SPARKLES: [number, number, number][] = [
  [62, 70, 14],
  [1018, 236, 10],
  [44, 420, 9],
  [1036, 560, 13],
  [58, 760, 11],
  [1028, 900, 9],
  [40, 1010, 14],
  [1040, 1100, 10],
  [70, 1296, 12],
  [520, 40, 9],
  [300, 1308, 10],
  [760, 1300, 8],
  [180, 44, 8],
  [860, 48, 11],
  [36, 230, 8],
  [1044, 380, 8],
  [48, 600, 10],
  [1030, 720, 8],
  [56, 900, 8],
  [1038, 1230, 9],
  [420, 1316, 8],
  [650, 36, 8],
];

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
    const g = holoGradient(ctx, 0, 0, W, H, gold);
    ctx.shadowColor = color;
    ctx.shadowBlur = 30;
    outer(24, 8, g);
    ctx.shadowBlur = 0;
    outer(46, 2, g, 0.7);
  }
  if (b.level === 5) {
    const g = holoGradient(ctx, 0, 0, W, H, holo);
    ctx.shadowColor = holo[3];
    ctx.shadowBlur = 40;
    outer(22, 10, g);
    ctx.shadowBlur = 0;
    outer(46, 3, g, 0.75);
    outer(60, 1.5, g, 0.45);
  }

  // 2. Kilau di tepi
  if (b.level >= 4) {
    const n = b.level === 5 ? SPARKLES.length : 10;
    SPARKLES.slice(0, n).forEach(([x, y, r], i) => {
      sparkle(ctx, x, y, r, b.level === 5 ? holo[i % holo.length] : '#fff3c4');
    });
  }

  // 3. Medali di kanan bawah
  const cx = W - M - 70;
  const cy = 1225;
  const R = 70;
  if (b.level === 5) {
    // sinar di belakang medali
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 16; i++) {
      ctx.rotate((Math.PI * 2) / 16);
      const g = ctx.createLinearGradient(0, 0, 0, -190);
      g.addColorStop(0, holo[i % holo.length]);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-9, -R);
      ctx.lineTo(0, -190);
      ctx.lineTo(9, -R);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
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
    ctx.shadowBlur = 26;
  }
  ctx.lineWidth = b.level >= 4 ? 9 : b.level === 3 ? 7 : 5;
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
  ctx.translate(cx - 36, cy - 36);
  ctx.scale(3, 3);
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
  const tx = cx - R - 26;
  ctx.textAlign = 'right';
  ctx.fillStyle = ink.soft;
  ctx.font = `600 26px ${fonts.ui}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
  ctx.fillText(`LEVEL ${b.level}`, tx, cy - 8);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.fillStyle = ink.ink;
  ctx.font = `700 48px ${fonts.display}`;
  ctx.fillText(b.name, tx, cy + 44);
  ctx.textAlign = 'left';

  ctx.restore();
}
