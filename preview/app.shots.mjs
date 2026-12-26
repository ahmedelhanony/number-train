/**
 * Contact sheets of the app's screens with an audit of each picture.
 *   tools/browser.sh node preview/app.shots.mjs <sheet name> <size> <case> [<case> …]      case: screen[:state[:variant[:json]]]
 * Writes evidence/app/<sheet name>.png (at most 1200 px wide) and prints what the audit found.
 */
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { mkdirSync, writeFileSync } from 'node:fs';
import { phone, BASE } from '../tools/browser.mjs';
import { audit } from './audit.mjs';

const [sheet, size, ...cases] = process.argv.slice(2), [w, h] = size.split('x').map(Number), pictures = [];
await phone(async (page) => {
  for (const c of cases) {
    const [screen, state = 'mid', v = 'ar-arab', ...rest] = c.split(':'), json = rest.join(':'), [p, act] = json.split('@');
    await page.goto(`${BASE}/preview/app.html?screen=${screen}&state=${state}&v=${v}${p ? `&p=${encodeURIComponent(p)}` : ''}${process.env.Q ?? ''}`); await page.waitForSelector('[data-screen], .turn', { timeout: 20000 }); await page.waitForTimeout(700);
    if (act) for (const step of act.split('|')) { const [kind, sel, text] = step.split('~'); if (kind === 'fill') await page.fill(sel, text); else if (kind === 'wait') await page.waitForTimeout(Number(sel)); else await page.click(sel); await page.waitForTimeout(350); }
    const list = await audit(page, { digits: ['start', 'who', 'register', 'child', 'settings', 'parent-code', 'name-audio', 'start-point'].includes(screen) ? undefined : v === 'ar-arab' ? 'arab' : 'latn' });
    console.log(`${c}: ${list.length ? `\n  ${list.slice(0, 14).join('\n  ')}` : 'clean'}`);
    pictures.push([c, await page.screenshot()]);
  }
}, { w, h, scale: Number(process.env.SCALE ?? 1) });
const cols = Math.min(pictures.length, Math.max(1, Math.floor(1200 / Math.min(w, 390)))), k = Math.min(1, 1200 / cols / w - 0.01), cw = Math.round(w * k), ch = Math.round(h * k), rows = Math.ceil(pictures.length / cols);
const out = createCanvas(cols * (cw + 6), rows * (ch + 24)), g = out.getContext('2d'); g.fillStyle = '#888'; g.fillRect(0, 0, out.width, out.height); g.font = '14px sans-serif';
for (const [i, [name, png]] of pictures.entries()) { const x = (i % cols) * (cw + 6), y = Math.floor(i / cols) * (ch + 24); g.fillStyle = '#fff'; g.fillText(name.slice(0, 52), x + 4, y + 15); g.drawImage(await loadImage(png), x, y + 20, cw, ch); }
mkdirSync('evidence/app', { recursive: true }); writeFileSync(`evidence/app/${sheet}.png`, await out.encode('png'));
