/** The real shell in its states, five phones in a row. tools/browser.sh node preview/shell.shots.mjs <out.png> [variant] [WxH]  Owner: LESSON. */
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { writeFileSync } from 'node:fs';
import { BASE, phone } from '../tools/browser.mjs';
import { audit } from './audit.mjs';
const [out = '/tmp/lesson/shell.png', variant = 'ar-arab', size = '375x667'] = process.argv.slice(2), [w, h] = size.split('x').map(Number), shots = [], notes = new Set();
await phone(async (page) => {
  page.setDefaultTimeout(8000);
  const tap = async (s, i = 0) => { const b = await page.locator(s).nth(i).boundingBox(); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(60); };
  const keys = async (v) => { for (const d of v) await tap(await page.evaluate(() => !!document.querySelector('.pad')) ? `.pad button:nth-of-type(${d === '0' ? 11 : d})` : `[data-key="${d}"]`); }, go = () => tap('.pad .go');
  const open = async (q) => { await page.goto(`${BASE}/preview/widgets.html?${q}&variant=${variant}`); try { await page.waitForSelector('[data-phase="open"] .q-stage'); } catch { await page.reload(); await page.waitForSelector('[data-phase="open"] .q-stage', { timeout: 20000 }); } await page.waitForTimeout(420); };
  const snap = async (name) => { shots.push([name, await page.screenshot({ type: 'png' })]); for (const x of await audit(page, { digits: variant.endsWith('arab') ? 'arab' : 'latn' })) notes.add(`${name}: ${x}`); };
  const ready = () => page.waitForSelector('[data-phase="open"]'), calm = () => page.waitForTimeout(500);
  await open('q=choose-number'); await snap('choose'); await tap('[data-choice="15"]'); await page.waitForTimeout(150); await snap('slip'); await ready(); await calm(); await tap('[data-choice="15"]'); await ready(); await calm(); await snap('first step'); await tap('[data-choice="15"]'); await page.waitForSelector('.q-solve'); await page.waitForTimeout(1700); await snap('solution');
  await page.waitForFunction(() => document.querySelector('.q-solve')?.dataset.solve === '2', null, { timeout: 30000 }); await page.waitForTimeout(500); await snap('solution end');
  await open('q=type-answer'); await keys('15'); await snap('typed'); await go(); await ready(); await calm(); await snap('hint 1'); await keys('13'); await go(); await page.waitForTimeout(200); await snap('right');
  await open('q=type-answer'); await tap('[data-pause]'); await page.waitForTimeout(300); await snap('pause');
  await open('more=15'); await keys('7'); await tap('.pad button:nth-of-type(13)'); await keys('2'); await snap('remainder');
  await open('q=written'); await keys('5'); await keys('1'); await keys('2'); await snap('written'); await keys('2'); await page.waitForTimeout(150); await snap('written slip');
  await open('more=10'); await keys('16'); await snap('612 / 6'); await open('more=12'); await snap('six digits'); await keys('1504420321040'); await snap('six digits later');
  await open('q=count-touch'); for (const i of [0, 1, 2, 3]) await tap(`[data-hit="${i}"]`); await calm(); await snap('counting'); for (const i of [4, 5, 6]) await tap(`[data-hit="${i}"]`); await page.waitForTimeout(1200); await tap('[data-choice="8"]'); await ready(); await calm(); await tap('[data-hit="0"]'); await snap('count again');
  await open('q=more-less'); await snap('more-less'); await open('q=story-picture'); await tap('[data-choice="5-2"]'); await page.waitForTimeout(200); await snap('garden right'); await open('q=put-in-basket'); for (let i = 0; i < 6; i++) await tap('.q-carry'); await calm(); await snap('basket');
}, { w, h, scale: 1 });
const each = 236, k = each / w, rows = Math.ceil(shots.length / 5), H = Math.round(h * k) + 22, c = createCanvas(5 * (each + 4), rows * H), g = c.getContext('2d'); g.fillStyle = '#23323d'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; g.font = '14px sans-serif';
for (const [i, [name, png]] of shots.entries()) { const x = (i % 5) * (each + 4), y = Math.floor(i / 5) * H; g.fillText(name, x + 4, y + 15); g.drawImage(await loadImage(png), x, y + 20, each, h * k); }
writeFileSync(out, c.toBuffer('image/png')); console.log([...notes].slice(0, 45).join('\n') || 'audit clean');
