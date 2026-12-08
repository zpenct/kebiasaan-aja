import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { NOW, openApp, row, tab } from './helpers';

/**
 * Regresi visual (T6.3, T6.4). Lebar 390, deviceScaleFactor 2, tanggal dibekukan
 * 7 Desember 2026 06.30 WITA, data acuan (design/SCREENS.md).
 *
 * - Layar 01 sampai 05 dibandingkan dengan design/screens/*.png (acuan dari prototipe).
 * - Layar 06, 07 dan semua versi gelap dibandingkan dengan acuan yang dibuat dari
 *   implementasi ini (design/screens/06-*, 07-*, dark/*). Buat ulang dengan UPDATE_REFS=1.
 *
 * Toleransi: maksimal 0.5% piksel berbeda untuk seluruh layar. Layar yang punya selisih
 * yang disengaja memakai toleransi sendiri, dengan alasan tertulis di `reason`.
 */
const UPDATE = process.env.UPDATE_REFS === '1';
const TOLERANCE = 0.005;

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

function compare(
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

type Shot = {
  name: string;
  ref: string; // acuan dari prototipe, bila ada
  own?: string; // acuan dari implementasi (gelap atau layar baru)
  prepare: (page: Page) => Promise<void>;
  fullPage: boolean;
  tolerance?: number;
  reason?: string;
  /** Bandingkan hanya sebagian atas halaman. 'min' = tinggi terkecil dari kedua gambar. */
  rows?: (page: Page) => Promise<number | 'min'>;
};

const SHOTS: Shot[] = [
  {
    name: '01-hari-ini',
    ref: 'design/screens/01-hari-ini.png',
    fullPage: true,
    prepare: async () => {},
    tolerance: 0.02,
    reason:
      'huruf judul: Manrope dibundel lokal, prototipe memakai berkas Google Fonts yang berbeda',
  },
  {
    name: '02-statistik',
    ref: 'design/screens/02-statistik.png',
    fullPage: true,
    prepare: async (p) => {
      await tab(p, 'stats');
    },
    rows: async () => 'min',
    tolerance: 0.04,
    reason:
      'total catatan memakai countDone (PRD 8.6), warna heatmap mengikuti warna kebiasaan, jarak 12 px antara kartu ringkasan dan kartu kebiasaan (prototipe tanpa jarak, atas permintaan pemilik)',
  },
  {
    name: '03-tambah',
    ref: 'design/screens/03-tambah.png',
    fullPage: true,
    prepare: async (p) => {
      await tab(p, 'add');
    },
    tolerance: 0.02,
    reason: 'huruf judul (lihat 01)',
  },
  {
    name: '04-pengaturan',
    ref: 'design/screens/04-pengaturan.png',
    fullPage: true,
    prepare: async (p) => {
      await tab(p, 'settings');
    },
    // hanya bagian di atas kartu Kalender, yang baru ditambahkan (T5.4, T5.6)
    rows: async (p) => {
      const box = await p
        .locator('#icsBtn')
        .locator('xpath=ancestor::div[contains(@class,"card")]')
        .boundingBox();
      return Math.round((box!.y + (await p.evaluate(() => window.scrollY))) * 2);
    },
    tolerance: 0.035,
    reason:
      'ditambah tombol Unduh berkas dan Pilih berkas (T2.10, T2.11); kartu Kalender di luar area banding',
  },
  {
    name: '05-bagikan-edit',
    ref: 'design/screens/05-bagikan-edit.png',
    fullPage: false,
    prepare: async (p) => {
      await tab(p, 'stats');
      await p.getByRole('button', { name: 'Bagikan streak: Belajar 30 menit' }).click();
      await p.getByRole('button', { name: 'Tanpa foto, pakai warna kebiasaan' }).click();
      await p.waitForTimeout(400);
    },
    tolerance: 0.02,
    reason: 'huruf (lihat 01)',
  },
  {
    name: '06-ubah-kebiasaan',
    ref: '',
    own: 'design/screens/06-ubah-kebiasaan.png',
    fullPage: false,
    prepare: async (p) => {
      await row(p, 'Minum air').locator('.row-info').click();
    },
  },
  {
    name: '07-pengaturan-arsip',
    ref: '',
    own: 'design/screens/07-pengaturan-arsip.png',
    fullPage: true,
    prepare: async (p) => {
      await row(p, 'Olahraga ringan').locator('.row-info').click();
      await p.getByRole('button', { name: 'Arsipkan kebiasaan' }).click();
      await tab(p, 'settings');
    },
  },
];

async function shoot(page: Page, shot: Shot): Promise<{ png: Buffer; rows?: number | 'min' }> {
  await openApp(page, NOW);
  await shot.prepare(page);
  await page.waitForTimeout(350);
  await page.evaluate(() => document.fonts.ready);
  const rows = shot.rows ? await shot.rows(page) : undefined;
  const png = await page.screenshot({ fullPage: shot.fullPage, animations: 'disabled' });
  return { png, rows };
}

test.describe('terang', () => {
  test.use({ colorScheme: 'light' });
  for (const shot of SHOTS) {
    test(shot.name, async ({ page }) => {
      const { png, rows } = await shoot(page, shot);
      if (shot.ref)
        compare(shot.name, png, shot.ref, shot.tolerance ?? TOLERANCE, shot.reason, rows);
      else compare(shot.name, png, shot.own!, TOLERANCE);
      // acuan implementasi sebagai pagar regresi untuk layar dengan perbedaan disengaja
      if (shot.ref)
        compare(`${shot.name}-impl`, png, `tests/e2e/baseline/${shot.name}.png`, TOLERANCE);
    });
  }
});

test.describe('gelap', () => {
  test.use({ colorScheme: 'dark' });
  for (const shot of SHOTS) {
    test(shot.name, async ({ page }) => {
      const { png } = await shoot(page, shot);
      compare(`dark-${shot.name}`, png, `design/screens/dark/${shot.name}.png`, TOLERANCE);
    });
  }
});
