import { chromium } from '@playwright/test';
const b = await chromium.launch();
const page = await (await b.newContext()).newPage();
await page.goto('http://localhost:4173/');
await page.waitForSelector('#todayList .row');
await page.waitForTimeout(500);
console.log(
  await page.evaluate(() => [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.status}`)),
);
console.log(
  await page.evaluate(
    () =>
      getComputedStyle(document.querySelector('h1')).fontFamily +
      ' / ' +
      getComputedStyle(document.querySelector('h1')).fontWeight,
  ),
);
await b.close();
