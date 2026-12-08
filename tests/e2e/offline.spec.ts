import { expect, test } from '@playwright/test';
import { NOW, noHorizontalScroll, row, tab } from './helpers';

test('seluruh aplikasi berjalan offline setelah kunjungan pertama, tanpa pihak ketiga', async ({
  page,
  context,
}) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith('http://localhost:4173'))
      external.push(r.url());
  });

  await page.clock.setFixedTime(NOW);
  await page.goto('/');
  await expect(page.locator('#todayList .row')).toHaveCount(3);
  // tunggu service worker aktif dan mengendalikan halaman
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise<void>((res) =>
        navigator.serviceWorker.addEventListener('controllerchange', () => res()),
      );
    }
    return reg.active?.state;
  });
  const cached = await page.evaluate(async () => {
    const keys = await caches.keys();
    const urls: string[] = [];
    for (const k of keys)
      for (const r of await (await caches.open(k)).keys()) urls.push(new URL(r.url).pathname);
    return urls;
  });
  for (const f of [
    '/index.html',
    '/fonts/inter-latin-400-normal.woff2',
    '/fonts/manrope-latin-700-normal.woff2',
    '/icons/icon-192.png',
  ]) {
    expect(
      cached.some((u) => u === f),
      f,
    ).toBe(true);
  }
  expect(cached.some((u) => u.endsWith('.js'))).toBe(true);
  expect(cached.some((u) => u.endsWith('.css'))).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#todayList .row')).toHaveCount(3);

  // Hari ini
  await row(page, 'Belajar 30 menit').locator('.check').click();
  await expect(page.locator('#sumCount')).toHaveText('1/3');
  // Tambah
  await tab(page, 'add');
  await page.locator('#add-name').fill('Jalan pagi');
  await page.getByRole('button', { name: 'Simpan kebiasaan' }).click();
  await expect(row(page, 'Jalan pagi')).toBeVisible();
  // Statistik semua periode
  await tab(page, 'stats');
  for (const p of ['Minggu', 'Bulan', 'Tahun', '12 bulan']) {
    await page.getByRole('button', { name: p, exact: true }).click();
    await expect(page.locator('.hcard')).toHaveCount(4);
  }
  // Bagikan, dengan font dari service worker
  await page.getByRole('button', { name: 'Bagikan streak: Belajar 30 menit' }).click();
  await page.getByRole('button', { name: 'Tanpa foto, pakai warna kebiasaan' }).click();
  await page.getByRole('button', { name: 'Selesai' }).click();
  await expect(page.locator('#shareResult')).toBeVisible();
  const fonts = await page.evaluate(() =>
    [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`),
  );
  expect(fonts).toEqual(expect.arrayContaining(['Inter 400', 'Manrope 700']));
  await page.getByRole('button', { name: 'Tutup' }).click();
  // Pengaturan
  await tab(page, 'settings');
  await expect(page.locator('#storeInfo')).toContainText('4 kebiasaan');
  expect(await noHorizontalScroll(page)).toBe(true);

  expect(external).toEqual([]);
});

test('manifest dan ikon valid', async ({ page, request }) => {
  await page.goto('/');
  const res = await request.get('/manifest.webmanifest');
  expect(res.ok()).toBe(true);
  const m = await res.json();
  expect(m).toMatchObject({
    name: 'Kebiasaan Harian',
    short_name: 'Kebiasaan',
    display: 'standalone',
    lang: 'id',
    start_url: '/',
    background_color: '#F4F6F3',
    theme_color: '#F4F6F3',
  });
  const purposes = m.icons.map(
    (i: { sizes: string; purpose?: string }) => `${i.sizes}${i.purpose ? ':' + i.purpose : ''}`,
  );
  expect(purposes).toEqual(['192x192', '512x512', '512x512:maskable']);
  for (const i of m.icons) expect((await request.get(i.src)).ok()).toBe(true);
  expect((await request.get('/icons/apple-touch-icon-180.png')).ok()).toBe(true);
  expect(await page.locator('meta[name="theme-color"]').first().getAttribute('content')).toBe(
    '#F4F6F3',
  );
  expect(await page.locator('link[rel="apple-touch-icon"]').getAttribute('href')).toBe(
    '/icons/apple-touch-icon-180.png',
  );
  expect(await page.locator('link[href*="fonts.googleapis.com"]').count()).toBe(0);
});

test('dapat dipasang (installable) menurut Chrome', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  const cdp = await context.newCDPSession(page);
  const res = (await cdp.send('Page.getInstallabilityErrors')) as {
    installabilityErrors: unknown[];
  };
  expect(res.installabilityErrors).toEqual([]);
});

test('layar utama tampil cepat (CPU diperlambat 4x, kelas menengah)', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    const w = window as unknown as { __firstRow?: number };
    new MutationObserver((_m, obs) => {
      if (document.querySelector('#todayList .row')) {
        w.__firstRow = performance.now();
        obs.disconnect();
      }
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto('/');
  await expect(page.locator('#todayList .row')).toHaveCount(3);
  const first = await page.evaluate(() => (window as unknown as { __firstRow: number }).__firstRow);
  // kunjungan berikutnya: database sudah ada, service worker sudah aktif. Ambil yang tercepat
  // dari beberapa muat ulang, supaya tidak goyah saat test lain berjalan paralel.
  await page.evaluate(() => navigator.serviceWorker.ready);
  const times: number[] = [];
  for (let i = 0; i < 5; i++) {
    await page.reload();
    await expect(page.locator('#todayList .row')).toHaveCount(3);
    times.push(await page.evaluate(() => (window as unknown as { __firstRow: number }).__firstRow));
  }
  const t = Math.min(...times);
  console.log(
    `[perf] daftar kebiasaan tampil pada ${Math.round(first)} ms (pertama) dan ${Math.round(t)} ms (tercepat dari 5 muat ulang), CPU 4x`,
  );
  expect(t).toBeLessThan(300);
});
