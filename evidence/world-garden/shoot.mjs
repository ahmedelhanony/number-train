import { BASE, phone } from '../../tools/browser.mjs';
const sheets = JSON.parse(process.argv[2]), w = 5 * 389 + 28;
await phone(async (page) => {
  page.setDefaultTimeout(60_000); page.on('pageerror', (e) => console.log('pageerror', e.message));
  for (const [name, query] of sheets) { await page.goto(`${BASE}/preview/world-garden.html?${query}`); await page.waitForSelector('figure'); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(700); await page.screenshot({ path: `evidence/world-garden/${name}.png`, fullPage: true }); }
}, { w, h: 900, scale: 1190 / w, touch: false });
