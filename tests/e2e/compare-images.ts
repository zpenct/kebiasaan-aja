import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { expect } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

export const UPDATE = process.env.UPDATE_REFS === '1';
export const TOLERANCE = 0.005;

function decode(buf: Buffer): PNG {
  return PNG.sync.read(buf);
}

/** Acuan dari prototipe (design/screens/01 sampai 05) tidak pernah ditimpa oleh test. */
const PROTOTYPE_REF = /^design\/screens\/0[1-5]-[^/]+\.png$/;

/** Potong PNG ke `rows` baris teratas agar bagian yang sama bisa dibandingkan. */
function crop(png: PNG, rows: number): PNG {
  const out = new PNG({ width: png.width, height: rows });
  png.data.copy(out.data, 0, 0, png.width * rows * 4);
  return out;
}

export function compare(
  name: string,
  actual: Buffer,
  refPath: string,
  tolerance: number,
  reason?: string,
  rows?: number | 'min',
): void {
  if (UPDATE) {
    if (PROTOTYPE_REF.test(refPath)) return; // jangan pernah menulis ke acuan prototipe
    mkdirSync(dirname(refPath), { recursive: true });
    writeFileSync(refPath, actual);
    return;
  }
  expect(existsSync(refPath), `acuan belum ada: ${refPath}`).toBe(true);
  let a = decode(actual);
  let b = decode(readFileSync(refPath));
  if (rows && a.width === b.width) {
    const n = rows === 'min' ? Math.min(a.height, b.height) : Math.min(rows, a.height, b.height);
    a = crop(a, n);
    b = crop(b, n);
  }
  const sameSize = a.width === b.width && a.height === b.height;
  if (!sameSize) {
    mkdirSync('test-results/visual-diff', { recursive: true });
    writeFileSync(`test-results/visual-diff/${name}-actual.png`, actual);
  }
  expect(
    `${a.width}x${a.height}`,
    `ukuran ${name} berbeda dari acuan${reason ? ` (${reason})` : ''}`,
  ).toBe(`${b.width}x${b.height}`);
  const diff = new PNG({ width: a.width, height: a.height });
  const n = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.2 });
  const ratio = n / (a.width * a.height);
  if (ratio > 0) {
    mkdirSync('test-results/visual-diff', { recursive: true });
    writeFileSync(`test-results/visual-diff/${name}.png`, PNG.sync.write(diff));
  }
  console.log(
    `[visual] ${name}: ${(ratio * 100).toFixed(3)}% piksel berbeda (batas ${(tolerance * 100).toFixed(1)}%)${reason ? ` — ${reason}` : ''}`,
  );
  expect(
    ratio,
    `${name}: ${(ratio * 100).toFixed(3)}% piksel berbeda. ${reason ?? ''}`,
  ).toBeLessThanOrEqual(tolerance);
}
