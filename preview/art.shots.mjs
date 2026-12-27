/** Takes the SVG picture of every sheet and compares it with the canvas picture: tools/browser.sh node preview/art.shots.mjs [set ...] */
import { execFileSync } from 'node:child_process';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { BASE, phone } from '../tools/browser.mjs';

const sets = process.argv.length > 2 ? process.argv.slice(2) : ['fennok', 'riders', 'train', 'things', 'critters', 'avatars', 'decor', 'backdrops', 'backdrops-tablet', 'backdrops-small'];
const pixels = async (file) => { const img = await loadImage(file), c = createCanvas(img.width, img.height).getContext('2d'); c.drawImage(img, 0, 0); return { w: img.width, h: img.height, d: c.getImageData(0, 0, img.width, img.height).data }; };
await phone(async (page, shot) => {
  for (const set of sets) {
    const svg = `evidence/art/${set}.png`, canvas = `/tmp/art-canvas-${set}.png`;
    await page.goto(`${BASE}/preview/art.html?set=${set}`); await page.waitForSelector('svg'); await page.evaluate(() => document.fonts.ready);
    const size = await page.$eval('svg', (e) => ({ x: 0, y: 0, width: Math.round(e.viewBox.baseVal.width), height: Math.round(e.viewBox.baseVal.height) }));
    await shot(svg, { fullPage: true, clip: size });
    execFileSync('npx', ['tsx', 'preview/art.canvas.ts', set, canvas]);
    const a = await pixels(svg), b = await pixels(canvas); let sum = 0, far = 0;
    if (a.w !== b.w || a.h !== b.h) throw new Error(`${set}: sizes differ ${a.w}x${a.h} ${b.w}x${b.h}`);
    for (let i = 0; i < b.d.length; i += 4) { const v = (Math.abs(a.d[i] - b.d[i]) + Math.abs(a.d[i + 1] - b.d[i + 1]) + Math.abs(a.d[i + 2] - b.d[i + 2])) / 3; sum += v; if (v > 60) far++; }
    console.log(`${set}: ${a.w}x${a.h}, mean difference ${(sum / (b.d.length / 4)).toFixed(2)} of 255, clearly different pixels ${((far / (b.d.length / 4)) * 100).toFixed(2)}%`);
  }
}, { w: 1210, h: 900, scale: 1, touch: false });
