import { expect, test } from '@playwright/test';
import { NOW, openApp, row, tab } from './helpers';

/** Urutan kebiasaan (PRD 8.12) dan gerak halus (PRD 8.13). Data acuan: 3 kebiasaan. */
const names = (page: import('@playwright/test').Page) =>
  page.locator('#todayList .row .name').allTextContents();

test('urutan bawaan mengikuti data, menu urutan memuat lima pilihan', async ({ page }) => {
  await openApp(page, NOW);
  expect(await names(page)).toEqual(['Belajar 30 menit', 'Olahraga ringan', 'Minum air']);
  await page.getByRole('button', { name: 'Urutkan' }).click();
  await expect(page.getByRole('menuitemradio')).toHaveText([
    'Urutanku',
    'Nama A–Z',
    'Streak tertinggi',
    'Skor tertinggi',
    'Belum selesai dulu',
  ]);
});

test('Nama A-Z mengubah Hari ini dan Statistik, dan diingat setelah muat ulang', async ({
  page,
}) => {
  await openApp(page, NOW);
  await page.getByRole('button', { name: 'Urutkan' }).click();
  await page.getByRole('menuitemradio', { name: 'Nama A–Z' }).click();
  expect(await names(page)).toEqual(['Belajar 30 menit', 'Minum air', 'Olahraga ringan']);
  await tab(page, 'stats');
  await expect(page.locator('.hcard h2')).toHaveText([
    'Belajar 30 menit',
    'Minum air',
    'Olahraga ringan',
  ]);
  await page.reload();
  await expect(page.locator('#todayList .row').first()).toBeVisible();
  expect(await names(page)).toEqual(['Belajar 30 menit', 'Minum air', 'Olahraga ringan']);
});

test('Streak tertinggi menaruh yang terpanjang di atas', async ({ page }) => {
  await openApp(page, NOW);
  await page.getByRole('button', { name: 'Urutkan' }).click();
  await page.getByRole('menuitemradio', { name: 'Streak tertinggi' }).click();
  expect((await names(page))[0]).toBe('Belajar 30 menit');
});

test('Escape menutup menu', async ({ page }) => {
  await openApp(page, NOW);
  await page.getByRole('button', { name: 'Urutkan' }).click();
  await expect(page.getByRole('menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
});

test('atur urutan sendiri: panah memindahkan dan urutan tersimpan', async ({ page }) => {
  await openApp(page, NOW);
  await page.getByRole('button', { name: 'Urutkan' }).click();
  await page.getByRole('menuitem', { name: 'Atur urutan sendiri' }).click();
  await expect(page.getByText('Seret untuk mengatur urutan')).toBeVisible();
  await expect(page.locator('.check')).toHaveCount(0);
  const grip = page.locator('[data-grip]').nth(2);
  await grip.focus();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  expect(await names(page)).toEqual(['Minum air', 'Belajar 30 menit', 'Olahraga ringan']);
  await page.getByRole('button', { name: 'Selesai', exact: true }).click();
  await expect(page.locator('.check').first()).toBeVisible();
  await page.reload();
  await expect(page.locator('#todayList .row').first()).toBeVisible();
  expect(await names(page)).toEqual(['Minum air', 'Belajar 30 menit', 'Olahraga ringan']);
  await tab(page, 'stats');
  await expect(page.locator('.hcard h2').first()).toHaveText('Minum air');
});

test('seret dengan pointer memindahkan baris', async ({ page }) => {
  await openApp(page, NOW);
  await page.getByRole('button', { name: 'Urutkan' }).click();
  await page.getByRole('menuitem', { name: 'Atur urutan sendiri' }).click();
  const first = await page.locator('[data-grip]').first().boundingBox();
  const last = await page.locator('[data-grip]').last().boundingBox();
  await page.mouse.move(first!.x + first!.width / 2, first!.y + first!.height / 2);
  await page.mouse.down();
  await page.mouse.move(last!.x + last!.width / 2, last!.y + last!.height + 20, { steps: 8 });
  await page.mouse.up();
  await expect
    .poll(() => names(page))
    .toEqual(['Olahraga ringan', 'Minum air', 'Belajar 30 menit']);
});

test('mencentang memberi animasi pop, dan gerak mati bila dikurangi', async ({ page }) => {
  await openApp(page, NOW);
  const chk = row(page, 'Olahraga ringan').locator('.check');
  await chk.click();
  await expect(row(page, 'Olahraga ringan').locator('.check.pop')).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const dur = await page.evaluate(
    () => getComputedStyle(document.querySelector('.check')!).transitionDuration,
  );
  expect(dur).toBe('0s');
});

test('tombol bagikan di Statistik berupa ikon dengan nama aksesibel', async ({ page }) => {
  await openApp(page, NOW);
  await tab(page, 'stats');
  const btn = page.getByRole('button', { name: 'Bagikan streak: Belajar 30 menit' });
  await expect(btn).toHaveText('');
  await expect(btn.locator('svg')).toHaveCount(1);
});
