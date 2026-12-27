import { BASE, phone } from '../tools/browser.mjs';
const w = 3 * 389 + 28;
await phone(async (page) => {
  page.setDefaultTimeout(40_000); page.on('pageerror', (e) => console.log('page error', e.message)); page.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 300)));
  for (const set of ['a-7,a-8', 'a-9,a-10', 'a-11,a-12']) {
    await page.goto(`${BASE}/preview/world-add-b.html?set=${set}`); await page.waitForSelector('figure'); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(1200);
    await page.screenshot({ path: `evidence/world-add-b/${set.replace(',', '+')}.png`, fullPage: true });
  }
}, { w, h: 900, scale: 1200 / w, touch: false });
