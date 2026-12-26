/** Draws shapes through the canvas painter in Node on one sheet.  npx tsx tests/shapes/sheet.ts out.png "bed,wagon" ar-arab [columns] [scale] */
import { writeFileSync } from 'node:fs';
import { createCanvas, GlobalFonts, Path2D } from '@napi-rs/canvas';
import { drawShape } from '../../src/shapes';
import { paint, type Ctx2D } from '../../src/shapes/canvas';
import type { ShapeCtx, ShapeOut } from '../../src/shapes/prims';
import type { ShapeName } from '../../src/shapes/states';
import { SAMPLES } from './samples';

const F = new URL('../../src/fonts/', import.meta.url).pathname;
for (const f of ['baloo-bhaijaan-2-arabic-700', 'baloo-bhaijaan-2-latin-700']) GlobalFonts.registerFromPath(`${F}${f}.ttf`, 'NT Num');
for (const f of ['cairo-arabic-600', 'cairo-latin-600']) GlobalFonts.registerFromPath(`${F}${f}.ttf`, 'NT Body');
export const ctxOf = (v: string): ShapeCtx => ({ lang: v.startsWith('en') ? 'en' : 'ar', digits: v.endsWith('arab') ? 'arab' : 'latn', time: 0, motion: true });

export function sheet(file: string, list: { name: string; out: ShapeOut }[], cols: number, k: number): void {
  const cell = Math.round(366 * k), rows: { name: string; out: ShapeOut }[][] = []; for (let i = 0; i < list.length; i += cols) rows.push(list.slice(i, i + cols));
  const hs = rows.map((r) => Math.max(...r.map((o) => o.out.h)) * k + 26), H = hs.reduce((a, b) => a + b, 0), cv = createCanvas(cell * cols, Math.ceil(H)), c = cv.getContext('2d');
  c.fillStyle = '#E9F5F7'; c.fillRect(0, 0, cv.width, cv.height); let y = 0;
  rows.forEach((r, ri) => { r.forEach((o, i) => {
    c.save(); c.fillStyle = '#7A4B2E'; c.font = '600 13px "NT Body"'; c.fillText(`${o.name}  ${o.out.w}x${o.out.h}  ${JSON.stringify(o.out.count).replace(/["{}]/g, '')}`.slice(0, Math.round(cell / 6.4)), i * cell + 6, y + 14);
    c.translate(i * cell + 5, y + 20); c.scale(k, k); c.strokeStyle = '#C6D8DF'; c.lineWidth = 1; c.strokeRect(0, 0, o.out.w, o.out.h);
    paint(c as unknown as Ctx2D, o.out.items, (d) => new Path2D(d)); c.restore();
  }); y += hs[ri]!; });
  writeFileSync(file, cv.toBuffer('image/png'));
}
if (process.argv[1]?.endsWith('sheet.ts')) {
  const [, , file = '/tmp/shapes/sheet.png', names = 'bed', variant = 'ar-arab', cols = '4', k = '0.8'] = process.argv;
  const list = names.split(',').flatMap((n) => SAMPLES[n as ShapeName].map((state, i) => ({ name: `${n} ${i}`, out: drawShape({ shape: n, state }, ctxOf(variant)) })));
  sheet(file, list, Number(cols), Number(k)); console.log(file, list.length);
}
