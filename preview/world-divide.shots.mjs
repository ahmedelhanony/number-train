import { mkdirSync } from 'node:fs';
import { BASE, phone } from '../tools/browser.mjs';
const out = 'evidence/world-divide', w = 6 * 389 + 28;
mkdirSync(out, { recursive: true });
await phone(async (page) => {
  page.setDefaultTimeout(90_000);
  page.on('pageerror', (e) => console.log('page error', e.message));
  for (const set of ['d-1,d-2', 'd-3,d-4', 'd-5,d-6', 'd-7,s']) {
    await page.goto(`${BASE}/preview/world-divide.html?set=${set}`); await page.waitForSelector('figure'); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/${set.replace(',', '+')}.png`, fullPage: true });
  }
}, { w, h: 900, scale: 1200 / w, touch: false });
