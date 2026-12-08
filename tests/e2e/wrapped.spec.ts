import { expect, test, type Page } from '@playwright/test';
import fs from 'node:fs';
import { NOW, noHorizontalScroll, openApp, tab } from './helpers';

const LOOP = fs.readFileSync('migrasi/kebiasaan-impor-dari-loop.json', 'utf8');
const DEC = new Date('2026-12-08T08:00:00+08:00');
const NOV = new Date('2026-11-30T08:00:00+08:00');

async function importLoop(page: Page): Promise<void> {
  await tab(page, 'settings');
  await page.locator('#importBox').fill(LOOP);
  page.once('dialog', (d) => void d.accept());
  await page.getByRole('button', { name: 'Impor data' }).click();
  await tab(page, 'today');
}

async function boot(page: Page, now: Date): Promise<void> {
  await page.clock.setFixedTime(now);
  await page.goto('/');
  await expect(page.locator('#todayList .row').first()).toBeVisible();
}

const cta = (page: Page) => page.locator('#wrappedCta .wr-cta');
const label = (page: Page) => page.locator('#wrSlide .sr-only');

test.describe('Wrapped: kapan tersedia', () => {
  test('data contoh di Desember belum cukup (kurang dari 14 hari aktif)', async ({ page }) => {
    await openApp(page, NOW);
    await expect(cta(page)).toHaveCount(0);
  });

  test('di luar Desember tidak ada kartu, walau data banyak', async ({ page }) => {
    await boot(page, NOV);
    await importLoop(page);
    await expect(cta(page)).toHaveCount(0);
  });

  test('di Desember dengan data cukup, kartu tampil dan tidak membuat layar melebar', async ({
    page,
  }) => {
    await boot(page, DEC);
    await importLoop(page);
    await expect(cta(page)).toBeVisible();
    await expect(cta(page)).toContainText('WRAPPED 2026');
    await expect(cta(page)).toContainText('Lihat ceritamu tahun ini');
    expect(await noHorizontalScroll(page)).toBe(true);
  });

  test('Nanti menyembunyikan kartu untuk hari itu dan bertahan setelah muat ulang', async ({
    page,
  }) => {
    await boot(page, DEC);
    await importLoop(page);
    await page.getByRole('button', { name: 'Nanti' }).click();
    await expect(cta(page)).toHaveCount(0);
    await page.reload();
    await expect(page.locator('#todayList .row').first()).toBeVisible();
    await expect(cta(page)).toHaveCount(0);
  });
});

test.describe('Wrapped: kartu di Pengaturan', () => {
  test('tetap bisa dibuka setelah kartu ajakan ditutup dengan Nanti', async ({ page }) => {
    await boot(page, DEC);
    await importLoop(page);
    await page.getByRole('button', { name: 'Nanti' }).click();
    await expect(cta(page)).toHaveCount(0);
    await tab(page, 'settings');
    const card = page.locator('#wrappedSettings .card');
    await expect(card).toContainText('Wrapped 2026');
    await expect(card).toContainText('Ringkasan setahun kebiasaanmu. Tersedia sepanjang Desember.');
    expect(await noHorizontalScroll(page)).toBe(true);
    await card.getByRole('button', { name: 'Buka Wrapped' }).click();
    await expect(page.locator('#wrapped')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(card.getByRole('button', { name: 'Buka Wrapped' })).toBeFocused();
  });

  test('tidak tampil di luar Desember atau pada data contoh', async ({ page }) => {
    await openApp(page, NOW);
    await tab(page, 'settings');
    await expect(page.locator('#wrappedSettings .card')).toHaveCount(0);
    await page.goto('/');
    await boot(page, NOV);
    await importLoop(page);
    await tab(page, 'settings');
    await expect(page.locator('#wrappedSettings .card')).toHaveCount(0);
  });
});

test.describe('Wrapped: cerita', () => {
  test.beforeEach(async ({ page }) => {
    await boot(page, DEC);
    await importLoop(page);
    await page.getByRole('button', { name: 'Buka Wrapped' }).click();
    await expect(page.locator('#wrapped')).toBeVisible();
  });

  test('urutan layar, teks, dan navigasi ketuk', async ({ page }) => {
    await expect(label(page)).toHaveText('Wrapped 2026. Setahun kebiasaanmu, dirangkum.');
    await expect(page.locator('#wrBars .wr-seg')).toHaveCount(8);
    await expect(page.locator('#wrPrev')).toBeHidden();
    await page.locator('#wrNext').click({ position: { x: 20, y: 300 } });
    await expect(label(page)).toContainText('Total 89 hari selesai dari 135 kesempatan, 66 persen');
    await page.locator('#wrNext').click({ position: { x: 20, y: 300 } });
    await expect(label(page)).toContainText('Juara tahun ini: Study');
    await page.locator('#wrPrev').click({ position: { x: 20, y: 300 } });
    await expect(label(page)).toContainText('Total 89 hari');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(label(page)).toContainText('Streak terbaik');
    await page.keyboard.press('ArrowLeft');
    await expect(label(page)).toContainText('Juara tahun ini');
  });

  test('angka dan teks layar akhir, tombol bagikan dan unduh semua tampil', async ({ page }) => {
    for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowRight');
    await expect(label(page)).toContainText('Ringkasan 2026. 89 hari selesai');
    await expect(page.locator('#wrEnd')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Unduh semua' })).toBeVisible();
    // Tidak ada maju lagi dari layar terakhir
    await page.keyboard.press('ArrowRight');
    await expect(label(page)).toContainText('Ringkasan 2026');
  });

  test('Escape menutup dan fokus kembali ke tombol pembuka', async ({ page }) => {
    await page.keyboard.press('Escape');
    await expect(page.locator('#wrapped')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Buka Wrapped' })).toBeFocused();
  });

  test('Tutup menutup, dan Tab tidak keluar dari dialog', async ({ page }) => {
    for (let i = 0; i < 8; i++) await page.keyboard.press('Tab');
    const inside = await page.evaluate(() => !!document.activeElement?.closest('#wrapped'));
    expect(inside).toBe(true);
    await page.getByRole('button', { name: 'Tutup' }).click();
    await expect(page.locator('#wrapped')).toBeHidden();
  });

  test('Jeda menghentikan kemajuan otomatis, Putar melanjutkan', async ({ page }) => {
    const pause = page.getByRole('button', { name: 'Jeda' });
    await pause.click();
    await expect(page.getByRole('button', { name: 'Putar' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.locator('#wrapped')).toHaveClass(/paused/);
    const state = await page
      .locator('#wrBars i.run')
      .evaluate((e) => getComputedStyle(e).animationPlayState);
    expect(state).toBe('paused');
    await page.getByRole('button', { name: 'Putar' }).click();
    await expect(page.locator('#wrapped')).not.toHaveClass(/paused/);
  });

  test('maju otomatis setelah 6 detik', async ({ page }) => {
    await expect(label(page)).toContainText('Wrapped 2026');
    await expect(label(page)).toContainText('Total 89 hari', { timeout: 9000 });
  });

  test('unduh layar ini menghasilkan PNG 1080 x 1920 dengan nama berurutan', async ({ page }) => {
    await page.keyboard.press('ArrowRight');
    const [dl] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Unduh layar ini' }).click(),
    ]);
    expect(dl.suggestedFilename()).toBe('wrapped-2026-02-total.png');
    const buf = fs.readFileSync((await dl.path())!);
    expect(buf.subarray(1, 4).toString()).toBe('PNG');
    expect(buf.readUInt32BE(16)).toBe(1080);
    expect(buf.readUInt32BE(20)).toBe(1920);
    expect(buf.length).toBeGreaterThan(20_000);
  });

  test('Unduh semua menghasilkan satu PNG per layar', async ({ page }) => {
    for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowRight');
    const names: string[] = [];
    page.on('download', (d) => names.push(d.suggestedFilename()));
    await page.getByRole('button', { name: 'Unduh semua' }).click();
    await expect.poll(() => names.length, { timeout: 15000 }).toBe(8);
    expect(names[0]).toBe('wrapped-2026-01-pembuka.png');
    expect(names[7]).toBe('wrapped-2026-08-ringkasan.png');
  });
});

test.describe('Wrapped: Web Share dan gerak', () => {
  test('Bagikan memanggil share dengan semua gambar', async ({ page }) => {
    await page.addInitScript(() => {
      navigator.canShare = () => true;
      navigator.share = async (d) => {
        (window as unknown as { __s: unknown }).__s = { n: d?.files?.length, t: d?.title };
      };
    });
    await boot(page, DEC);
    await importLoop(page);
    await page.getByRole('button', { name: 'Buka Wrapped' }).click();
    for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowRight');
    await page.getByRole('button', { name: 'Bagikan', exact: true }).click();
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __s: unknown }).__s))
      .toEqual({ n: 8, t: 'Wrapped 2026' });
  });

  test('tanpa dukungan Web Share, tombol Bagikan tersembunyi', async ({ page }) => {
    await page.addInitScript(() => {
      navigator.canShare = () => false;
    });
    await boot(page, DEC);
    await importLoop(page);
    await page.getByRole('button', { name: 'Buka Wrapped' }).click();
    for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowRight');
    await expect(page.locator('#wrShare')).toBeHidden();
  });

  test('reduced motion: tanpa maju otomatis dan angka langsung final', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await boot(page, DEC);
    await importLoop(page);
    await page.getByRole('button', { name: 'Buka Wrapped' }).click();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#wrBars i.run')).toHaveCount(0);
    await expect(page.locator('#wrSlide [data-count]')).toHaveText('89');
    await page.waitForTimeout(7000);
    await expect(label(page)).toContainText('Total 89 hari');
  });
});
