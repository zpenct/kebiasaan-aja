import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { NOW, openApp, row, tab } from './helpers';

async function audit(page: Page, label: string): Promise<void> {
  const res = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const bad = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(
    bad.map(
      (v) =>
        `${label}: ${v.id} (${v.impact}) ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
    ),
  ).toEqual([]);
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`axe-core ${scheme}`, () => {
    test.use({ colorScheme: scheme });

    test('semua layar dan sheet', async ({ page }) => {
      await openApp(page, NOW);
      await audit(page, 'hari-ini');
      await page.locator('#week .day', { hasText: '6' }).click(); // Minggu: Olahraga tidak dijadwalkan
      await audit(page, 'hari-ini-baris-tidak-dijadwalkan');
      await page.locator('#week .day', { hasText: '7' }).click();
      await tab(page, 'stats');
      await audit(page, 'statistik-bulan');
      for (const p of ['Minggu', 'Tahun', '12 bulan']) {
        await page.getByRole('button', { name: p, exact: true }).click();
        await audit(page, `statistik-${p}`);
      }
      await tab(page, 'add');
      await audit(page, 'tambah');
      await page.locator('#add-type').getByRole('button', { name: 'Terukur' }).click();
      await page.getByRole('button', { name: 'Simpan kebiasaan' }).click();
      await audit(page, 'tambah-terukur-galat');
      await tab(page, 'settings');
      await page.locator('#importBox').fill('x');
      await page.locator('#importBtn').click();
      await audit(page, 'pengaturan');
      await tab(page, 'today');
      await row(page, 'Minum air').locator('.row-info').click();
      await audit(page, 'ubah');
      await page.getByRole('button', { name: 'Arsipkan kebiasaan' }).click();
      await tab(page, 'settings');
      await audit(page, 'pengaturan-arsip');
      await tab(page, 'stats');
      await page.getByRole('button', { name: 'Bagikan streak: Belajar 30 menit' }).click();
      await audit(page, 'bagikan-sumber');
      await page.getByRole('button', { name: 'Tanpa foto, pakai warna kebiasaan' }).click();
      await audit(page, 'bagikan-edit');
      await page.getByRole('button', { name: 'Selesai' }).click();
      await audit(page, 'bagikan-hasil');
    });

    test('Wrapped: kartu ajakan dan semua layar cerita', async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-12-08T08:00:00+08:00'));
      await page.goto('/');
      await expect(page.locator('#todayList .row').first()).toBeVisible();
      await tab(page, 'settings');
      await page
        .locator('#importBox')
        .fill(readFileSync('migrasi/kebiasaan-impor-dari-loop.json', 'utf8'));
      page.once('dialog', (d) => void d.accept());
      await page.getByRole('button', { name: 'Impor data' }).click();
      await tab(page, 'today');
      await audit(page, 'wrapped-ajakan');
      await page.getByRole('button', { name: 'Buka Wrapped' }).click();
      for (let i = 0; i < 8; i++) {
        await page.waitForTimeout(150);
        await audit(page, `wrapped-layar-${i + 1}`);
        await page.keyboard.press('ArrowRight');
      }
    });

    test('banner pengingat', async ({ page }) => {
      await openApp(page, new Date('2026-12-07T19:00:00+08:00'));
      await expect(page.locator('#reminder .banner')).toBeVisible();
      await audit(page, 'pengingat');
    });
  });
}

test('target sentuh minimal 44 px dan semua tombol ikon punya nama', async ({ page }) => {
  await openApp(page);
  const small = await page.evaluate(() => {
    const out: string[] = [];
    const sel = '.check, .row-info, .tabs button, .day, .btn, .chip, .swatch, .link, .ghost-sm';
    document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      const name = `${el.className}:${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 20)}`;
      if (r.height < 44 && !el.matches('.chip, .swatch, .ghost-sm'))
        out.push(`${name} ${Math.round(r.width)}x${Math.round(r.height)}`);
    });
    return out;
  });
  expect(small).toEqual([]);
  const unnamed = await page.evaluate(() =>
    [...document.querySelectorAll('button')]
      .filter((b) => !(b.textContent || '').trim() && !b.getAttribute('aria-label'))
      .map((b) => b.outerHTML.slice(0, 80)),
  );
  expect(unnamed).toEqual([]);
});
