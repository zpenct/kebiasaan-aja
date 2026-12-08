// Ambil screenshot untuk pemeriksaan visual manual: node scripts/shot.mjs <view> <out.png> [dark]
import { chromium } from '@playwright/test';
const [, , view = 'today', out = 'shot.png', scheme = 'light'] = process.argv;
const b = await chromium.launch();
const ctx = await b.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  locale: 'id-ID',
  timezoneId: 'Asia/Makassar',
  colorScheme: scheme,
});
const page = await ctx.newPage();
await page.clock.setFixedTime(new Date('2026-12-07T06:30:00+08:00'));
await page.goto('http://localhost:4173/');
await page.waitForSelector('#todayList .row');
await page.locator(`.tabs [data-view="${view}"]`).click();
await page.waitForTimeout(300);
await page.screenshot({ path: out, fullPage: true });
await b.close();
