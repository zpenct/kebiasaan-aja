import fs from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { tab } from './helpers';
import { compare, TOLERANCE } from './compare-images';

/**
 * Regresi visual Wrapped (v1.1). Acuan dibuat dari implementasi (belum ada prototipe):
 * design/screens/08-wrapped-ajakan.png dan design/screens/wrapped/*.png.
 * Gerak dimatikan (reduced motion) agar tiap layar tampil pada keadaan akhirnya.
 * Buat ulang dengan UPDATE_REFS=1.
 */
const LOOP = fs.readFileSync('migrasi/kebiasaan-impor-dari-loop.json', 'utf8');
const DEC = new Date('2026-12-08T08:00:00+08:00');
const NAMES = [
  '01-pembuka',
  '02-total',
  '03-juara',
  '04-streak',
  '05-bulan',
  '06-hari',
  '07-kepribadian',
  '08-ringkasan',
];

test.use({ reducedMotion: 'reduce' });

async function boot(page: Page): Promise<void> {
  await page.clock.setFixedTime(DEC);
  await page.goto('/');
  await expect(page.locator('#todayList .row').first()).toBeVisible();
  await tab(page, 'settings');
  await page.locator('#importBox').fill(LOOP);
  page.once('dialog', (d) => void d.accept());
  await page.getByRole('button', { name: 'Impor data' }).click();
  await tab(page, 'today');
  await page.evaluate(() => document.fonts.ready);
}

test('kartu ajakan di Hari ini', async ({ page }) => {
  await boot(page);
  await page.waitForTimeout(300);
  compare(
    'wrapped-ajakan',
    await page.screenshot({ fullPage: true }),
    'design/screens/08-wrapped-ajakan.png',
    TOLERANCE,
  );
});

test('kartu Wrapped di Pengaturan', async ({ page }) => {
  await boot(page);
  await tab(page, 'settings');
  await page.waitForTimeout(300);
  compare(
    'wrapped-pengaturan',
    await page.screenshot({ fullPage: true }),
    'design/screens/09-wrapped-pengaturan.png',
    TOLERANCE,
  );
});

test('semua layar cerita (tampilan)', async ({ page }) => {
  await boot(page);
  await page.getByRole('button', { name: 'Buka Wrapped' }).click();
  for (const [i, name] of NAMES.entries()) {
    await page.waitForTimeout(250);
    compare(
      `wrapped-${name}`,
      await page.screenshot(),
      `design/screens/wrapped/${name}.png`,
      TOLERANCE,
    );
    if (i < NAMES.length - 1) await page.keyboard.press('ArrowRight');
  }
});

test('unduhan PNG 1080 x 1920 (font tertanam)', async ({ page }) => {
  await boot(page);
  await page.getByRole('button', { name: 'Buka Wrapped' }).click();
  for (const [i, name] of [
    [1, '02-total'],
    [7, '08-ringkasan'],
  ] as const) {
    for (let k = 0; k < i; k++) await page.keyboard.press('ArrowRight');
    const [dl] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Unduh layar ini' }).click(),
    ]);
    compare(
      `wrapped-unduh-${name}`,
      fs.readFileSync((await dl.path())!),
      `tests/e2e/baseline/wrapped-unduh-${name}.png`,
      TOLERANCE,
    );
    await page.keyboard.press('Home').catch(() => undefined);
    for (let k = 0; k < i; k++) await page.keyboard.press('ArrowLeft');
  }
});
