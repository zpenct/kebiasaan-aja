import { expect, type Page } from '@playwright/test';

/** Senin 7 Desember 2026, jam 06.30 WITA (belum ada pengingat yang lewat). */
export const NOW = new Date('2026-12-07T06:30:00+08:00');

export async function openApp(page: Page, now: Date = NOW): Promise<void> {
  await page.clock.setFixedTime(now);
  await page.goto('/');
  await expect(page.locator('#todayList .row')).toHaveCount(3);
}

export const tab = (page: Page, view: 'today' | 'stats' | 'add' | 'settings') =>
  page.locator(`.tabs [data-view="${view}"]`).click();

export const row = (page: Page, name: string) => page.locator('#todayList .row', { hasText: name });

export async function noHorizontalScroll(page: Page): Promise<boolean> {
  return page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
}

/** Baca semua kebiasaan langsung dari IndexedDB. */
export async function readDb(page: Page): Promise<Array<Record<string, unknown>>> {
  return page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('kebiasaan');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const tx = req.result.transaction('habits', 'readonly');
          const all = tx.objectStore('habits').getAll();
          all.onsuccess = () => resolve(all.result as Array<Record<string, unknown>>);
          all.onerror = () => reject(all.error);
        };
      }),
  );
}
