/** Audits every screen of this area in one size and the three variants, and puts them on one sheet: tools/browser.sh node preview/app.matrix.mjs 375x667 */
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { writeFileSync } from 'node:fs';
import { phone, BASE } from '../tools/browser.mjs';
import { audit } from './audit.mjs';
const [size = '375x667', only = ''] = process.argv.slice(2), [w, h] = size.split('x').map(Number);
const F = "fill~.input~طفل|click~.foot .btn", G = `${F}|click~.pick button|click~.foot .btn`, A = `${G}|click~.round:last-child|click~.round:last-child|click~.foot .btn`, L = `${A}|click~.pick button`, N = `${L}|click~.foot .btn`, D = `${N}|click~.pick button|click~.foot .btn`;
const CASES = [['start', 'fresh'], ['who', 'mid'], ['who', 'early'], ['who', 'eight'], ['register', 'fresh', '', 'fill~.input~عمر'], ['register', 'fresh', '', F], ['register', 'fresh', '', G], ['register', 'fresh', '', A], ['register', 'fresh', '', N], ['register', 'fresh', '', D], ['register', 'fresh', '', `${D}|click~.pick button|click~.foot .btn`], ['child', 'mid'], ['name-audio', 'mid'], ['start-point', 'mid'], ['start-point', 'mid', '', 'click~.answers button|click~.foot .btn'], ['parent-code', 'mid'],
  ['train', 'early'], ['train', 'mid'], ['train', 'back'], ['train', 'late'], ['garden', 'garden'], ['garden', 'gardenlate'], ['garden', 'gardenlate', '', 'click~.g-path'], ['garden', 'gardenlate', '', 'click~.g-path|click~.g-nine button'], ['garden', 'gardenlate', '', 'click~.sun|wait~2500'], ['free', 'back'], ['free', 'back', '', 'click~.ops .tile:nth-child(3)'], ['free', 'late'], ['free', 'gardenlate'], ['secrets', 'back'], ['decor', 'late'], ['decor', 'gardenlate'], ['certificate', 'late', '{"stage":"d-4"}'], ['watch', 'mid', '{"lessonId":"a-3-3"}'], ['settings', 'mid'], ['problem', 'mid', '{"kind":"error"}'], ['problem', 'mid', '{"kind":"offline"}'], ['problem', 'fresh', '{"kind":"storage"}']].filter(([x]) => !only || only.split(',').includes(x));
const shots = []; let bad = 0;
await phone(async (page) => {
  for (const v of ['ar-arab', 'ar-latn', 'en-latn']) for (const [screen, state, p = '', act = ''] of CASES) {
    if (v !== 'ar-arab' && ['start', 'register', 'parent-code'].includes(screen) && !(v === 'en-latn' && act === D)) continue;
    await page.goto(`${BASE}/preview/app.html?screen=${screen}&state=${state}&v=${v}${p ? `&p=${encodeURIComponent(p)}` : ''}`); await page.waitForSelector('[data-screen], .turn', { timeout: 20000 }); await page.waitForTimeout(330);
    for (const step of (v === 'en-latn' ? act.replace(`${A}|click~.pick button`, `${A}|click~.pick button:nth-child(2)`) : act).split('|').filter(Boolean)) { const [kind, sel, text] = step.split('~'); if (kind === 'fill') await page.fill(sel, text); else if (kind === 'wait') await page.waitForTimeout(Number(sel)); else await page.click(sel, { timeout: 4000 }).catch(() => console.log(`   (nothing to touch: ${sel})`)); await page.waitForTimeout(300); }
    const list = await audit(page, { digits: ['start', 'who', 'register', 'child', 'settings', 'parent-code', 'name-audio', 'start-point', 'watch', 'problem'].includes(screen) ? undefined : v === 'ar-arab' ? 'arab' : 'latn' }); bad += list.length;
    if (list.length) console.log(`${v} ${screen}:${state} ${act.split('|').at(-1) ?? ''}\n  ${list.slice(0, 8).join('\n  ')}`);
    if (v !== 'ar-latn') shots.push([`${screen} ${state} ${v}`, await page.screenshot()]);
  }
}, { w, h, scale: 1 });
const cols = w > 600 ? 9 : 10, cw = Math.floor(1200 / cols) - 4, ch = Math.round((cw * h) / w), out = createCanvas(cols * (cw + 4), Math.ceil(shots.length / cols) * (ch + 4)), g = out.getContext('2d'); g.fillStyle = '#777'; g.fillRect(0, 0, out.width, out.height);
for (const [i, [, png]] of shots.entries()) g.drawImage(await loadImage(png), (i % cols) * (cw + 4), Math.floor(i / cols) * (ch + 4), cw, ch);
writeFileSync(`evidence/app/all-${size}.png`, await out.encode('png')); console.log(`${size}: ${shots.length} pictures, ${bad} findings`); process.exitCode = bad ? 1 : 0;
