/** Contact sheets of the questions. tools/browser.sh node preview/widgets.shots.mjs <out-dir> <variant> [per-sheet=12] [set=samples,more,real] [extra query]  Owner: LESSON. */
import { mkdirSync } from 'node:fs';
import { BASE, phone } from '../tools/browser.mjs';
const [out = 'evidence/lesson', variant = 'ar-arab', per = '12', sets = 'samples,more', extra = ''] = process.argv.slice(2), n = Number(per), cols = n > 12 ? 6 : 4, w = cols * 389 + 28;
mkdirSync(out, { recursive: true });
await phone(async (page) => {
  page.setDefaultTimeout(60_000);
  for (const set of sets.split(',')) for (let from = 0, total = set === 'more' ? 20 : 52; from < total; from += n) {
    await page.goto(`${BASE}/preview/widgets.html?sheet=${set}&from=${from}&to=${from + n}&variant=${variant}${extra}`); await page.waitForSelector('figure'); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
    await page.screenshot({ path: `${out}/${set}-${variant}-${String(from).padStart(2, '0')}.png`, fullPage: true });
  }
}, { w, h: 900, scale: 1190 / w, touch: false });
