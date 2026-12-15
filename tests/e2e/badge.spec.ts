import { expect, test, type Page } from '@playwright/test';
import fs from 'node:fs';
import { NOW, openApp, tab } from './helpers';

/**
 * Lencana level (PRD 8.11). Streak terbaik 3, 7, 21, 66, 100 hari untuk lima kebiasaan.
 * Tanggal dibekukan 7 Desember 2026. Hari terakhir yang dicatat adalah 6 Desember.
 */
const LEVELS: Array<[string, number, string]> = [
  ['Lv1', 3, 'Level 1 · Pemula'],
  ['Lv2', 7, 'Level 2 · Tunas'],
  ['Lv3', 21, 'Level 3 · Pejuang'],
  ['Lv4', 66, 'Level 4 · Mahir'],
  ['Lv5', 100, 'Level 5 · Legenda'],
];

function seed(): string {
  const habits = LEVELS.map(([name, n], i) => {
    const done: Record<string, boolean> = {};
    for (let k = 0; k < n; k++) {
      const d = new Date(Date.UTC(2026, 11, 6 - k));
      done[d.toISOString().slice(0, 10)] = true;
    }
    return {
      id: `bd-${i}`,
      name,
      color: ['#2F7D5B', '#3F6FB5', '#B8692A', '#8A4FB0', '#C0405A'][i],
      time: '',
      days: [0, 1, 2, 3, 4, 5, 6],
      done,
      type: 'yes',
      icon: 'book',
    };
  });
  return JSON.stringify({ schemaVersion: 1, habits });
}

async function load(page: Page): Promise<void> {
  await openApp(page, NOW);
  await tab(page, 'settings');
  await page.locator('#importBox').fill(seed());
  page.once('dialog', (d) => void d.accept());
  await page.getByRole('button', { name: 'Impor data' }).click();
  await tab(page, 'today');
  await expect(page.locator('#todayList .row')).toHaveCount(5);
}

test('Statistik menampilkan level dan sisa hari tiap kebiasaan', async ({ page }) => {
  await load(page);
  await tab(page, 'stats');
  const cards = page.locator('.hcard');
  const names = ['Pemula', 'Tunas', 'Pejuang', 'Mahir', 'Legenda'];
  for (let i = 0; i < names.length; i++) {
    await expect(cards.nth(i).locator('.bdchip')).toContainText(names[i]);
    await expect(cards.nth(i).locator('.bdchip .sr-only')).toContainText(`(level ${i + 1})`);
  }
  await expect(cards.nth(0).locator('.bdchip .sr-only')).toContainText('4 hari lagi ke Tunas');
  await expect(cards.nth(3).locator('.bdchip .sr-only')).toContainText('34 hari lagi ke Legenda');
  await expect(cards.nth(4).locator('.bdchip .sr-only')).toContainText('Level tertinggi');
});

test('Hari ini: medali kecil hanya mulai level 2', async ({ page }) => {
  await load(page);
  const rows = page.locator('#todayList .row');
  await expect(rows.nth(0).locator('.bd-mini')).toHaveCount(0);
  for (let i = 1; i < 5; i++) await expect(rows.nth(i).locator('.bd-mini')).toHaveCount(1);
  await expect(rows.nth(4).locator('.bd-mini .sr-only')).toHaveText(' (level Legenda)');
});

test('Bagikan: kartu tiap level terbentuk dan bisa diunduh', async ({ page }, info) => {
  await load(page);
  await tab(page, 'stats');
  for (let i = 0; i < LEVELS.length; i++) {
    await page.getByRole('button', { name: `Bagikan streak: ${LEVELS[i][0]}` }).click();
    await page.getByRole('button', { name: 'Tanpa foto, pakai warna kebiasaan' }).click();
    await page.waitForTimeout(300);
    const png = await page.locator('#shareCanvas').screenshot();
    expect(png.length).toBeGreaterThan(10_000);
    if (process.env.BADGE_OUT) {
      fs.mkdirSync(process.env.BADGE_OUT, { recursive: true });
      fs.writeFileSync(`${process.env.BADGE_OUT}/level-${i + 1}.png`, png);
    }
    await page.getByRole('button', { name: 'Tutup' }).first().click();
  }
  expect(info.errors).toHaveLength(0);
});
