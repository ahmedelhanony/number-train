/** The whole map in one long picture: tools/browser.sh node preview/app.map.mjs <width> <state> [from] [to] */
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { writeFileSync } from 'node:fs';
import { phone, BASE } from '../tools/browser.mjs';
const [w = '390', state = 'mid', v = 'ar-arab'] = process.argv.slice(2), H = 5600; let png;
await phone(async (page) => { await page.goto(`${BASE}/preview/app.html?screen=train&state=${state}&v=${v}`); await page.waitForSelector('.piece'); await page.waitForTimeout(900); png = await page.screenshot(); }, { w: Number(w), h: H, scale: 1 });
const img = await loadImage(png), cols = Number(w) > 500 ? 1 : 3, part = H / cols, out = createCanvas(cols * Number(w) + (cols - 1) * 8, part), g = out.getContext('2d');
for (let c = 0; c < cols; c++) g.drawImage(img, 0, c * part, Number(w), part, c * (Number(w) + 8), 0, Number(w), part);
writeFileSync(`evidence/app/map-${state}-${w}.png`, await out.encode('png'));
