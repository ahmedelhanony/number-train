/** one question per lesson: tools/browser.sh node evidence/world-add-a/shots.mjs <type per lesson...> */
import { BASE, phone } from '../../tools/browser.mjs';
const list = process.argv.slice(2).map((x) => x.split(':'));
await phone(async (page) => {
  page.setDefaultTimeout(30_000);
  for (const [id, type, level = '2'] of list) {
    await page.goto(`${BASE}/preview/widgets.html?lesson=${id}&sheet=1&level=${level}`); await page.waitForSelector('figure');
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(250);
    await page.locator('figure').filter({ hasText: `${type} L` }).first().screenshot({ path: `/tmp/shot-${id}.png` });
  }
}, { w: 420, h: 700, scale: 1, touch: false });
