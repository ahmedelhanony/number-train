/** Pictures of the preview page, and how far SVG in the browser and canvas in Node are apart.  tools/browser.sh node tests/shapes/shots.mjs */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { BASE, phone } from '../../tools/browser.mjs';

const out = process.argv[2] ?? 'evidence/shapes', cols = 4, k = 0.8, worst = [];
await phone(async (page) => {
  for (const variant of ['ar-arab', 'en-latn']) {
    await page.goto(`${BASE}/preview/shapes.html?sheet=all&variant=${variant}&cols=${cols}&k=${k}`); await page.waitForSelector('svg[data-shape]'); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(400);
    const spots = await page.$$eval('svg[data-shape]', (l) => l.map((s) => { const r = s.getBoundingClientRect(); return { name: s.dataset.shape, x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; }));
    const svg = await loadImage(await page.screenshot({ fullPage: true })), file = `/tmp/shapes/canvas-${variant}.png`;
    execFileSync('npx', ['tsx', 'tests/shapes/sheet.ts', file, 'all', variant, String(cols), String(k), 'plain']); const canvas = await loadImage(file);
    const read = (img) => { const c = createCanvas(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0); return x; }, A = read(svg), B = read(canvas), side = createCanvas(1180, 620), sc = side.getContext('2d'); let list = [];
    for (const s of spots) { const [x, y, w, h] = [s.x, s.y, Math.ceil(s.w), Math.ceil(s.h)], a = A.getImageData(x, y, w, h).data, b = B.getImageData(x, y, w, h).data; let far = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 180) far++; list.push({ ...s, far: (100 * far) / (w * h) }); }
    list.sort((p, q) => q.far - p.far); worst.push(`${variant}: ${spots.length} pictures, mean ${(list.reduce((n, s) => n + s.far, 0) / list.length).toFixed(3)}% of pixels differ, worst ${list.slice(0, 5).map((s) => `${s.name} ${s.far.toFixed(2)}%`).join(', ')}`);
    list.slice(0, 4).forEach((s, i) => { sc.drawImage(svg, s.x, s.y, s.w, s.h, i * 295, 0, s.w, s.h); sc.drawImage(canvas, s.x, s.y, s.w, s.h, i * 295, 310, s.w, s.h); }); writeFileSync(`/tmp/shapes/worst-${variant}.png`, side.toBuffer('image/png'));
    if (variant === 'ar-arab') writeFileSync('/tmp/shapes/svg.png', await page.screenshot({ fullPage: true }));
  }
}, { w: 1180, h: 900, scale: 1, touch: false });
await phone(async (page, shot) => {
  for (const s of ['longdiv', 'share', 'bar']) { await page.goto(`${BASE}/preview/shapes.html?shape=${s}`); await page.waitForSelector('svg'); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(200); await shot(`/tmp/shapes/phone-${s}.png`, { fullPage: true }); }
  await page.goto(`${BASE}/preview/shapes.html?shape=equation`); await page.locator('[data-hit="op-3"]').first().tap(); worst.push(`tap on a sign reports: ${await page.locator('[data-hit-seen]').innerText()}`);
  await page.goto(`${BASE}/preview/shapes.html?moves&ms=1200`); await page.waitForSelector('[data-move=ride] svg'); await page.locator('[data-move=ride]').tap(); await page.waitForTimeout(600); await shot('/tmp/shapes/phone-move.png');
}, { w: 390, h: 844, scale: 1 });
console.log(worst.join('\n')); writeFileSync(`${out}/svg-canvas.txt`, `${worst.join('\n')}\n`);
