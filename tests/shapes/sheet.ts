/** Draws shapes through the canvas painter in Node on one sheet.  npx tsx tests/shapes/sheet.ts out.png "bed,wagon" ar-arab [columns] [scale] */
import { writeFileSync } from 'node:fs';
import { createCanvas, GlobalFonts, Path2D } from '@napi-rs/canvas';
import { drawShape } from '../../src/shapes';
import { paint, type Ctx2D } from '../../src/shapes/canvas';
import type { ShapeCtx } from '../../src/shapes/prims';
import type { ShapeName } from '../../src/shapes/states';
import { arrange, type Named } from './layout';
import { SAMPLES } from './samples';

const F = new URL('../../src/fonts/', import.meta.url).pathname;
for (const f of ['baloo-bhaijaan-2-arabic-700', 'baloo-bhaijaan-2-latin-700']) GlobalFonts.registerFromPath(`${F}${f}.ttf`, 'NT Num');
for (const f of ['cairo-arabic-600', 'cairo-latin-600']) GlobalFonts.registerFromPath(`${F}${f}.ttf`, 'NT Body');
export const ctxOf = (v: string): ShapeCtx => ({ lang: v.startsWith('en') ? 'en' : 'ar', digits: v.endsWith('arab') ? 'arab' : 'latn', time: 0, motion: true });

export function sheet(file: string, list: Named[], cols: number, k: number, plain = false): void {
  const { w, h, spots } = arrange(list, cols, k), cv = createCanvas(w, h), c = cv.getContext('2d'), cell = w / cols; c.fillStyle = '#E9F5F7'; c.fillRect(0, 0, w, h);
  for (const o of spots) {
    if (!plain) { c.fillStyle = '#7A4B2E'; c.font = '600 13px "NT Body"'; c.fillText(`${o.name}  ${Math.round(o.out.w)}x${Math.round(o.out.h)}  ${JSON.stringify(o.out.count).replace(/["{}]/g, '')}`.slice(0, Math.round(cell / 6.4)), o.x, o.y - 6); }
    c.save(); c.translate(o.x, o.y); c.scale(k, k); if (!plain) { c.strokeStyle = '#C6D8DF'; c.lineWidth = 1; c.strokeRect(0, 0, o.out.w, o.out.h); }
    paint(c as unknown as Ctx2D, o.out.items, (d) => new Path2D(d)); c.restore();
  }
  writeFileSync(file, cv.toBuffer('image/png'));
}
/** the samples of some shapes by name, "all" for every shape */
export const samples = (names: string, variant: string): Named[] => (names === 'all' ? (Object.keys(SAMPLES) as ShapeName[]) : (names.split(',') as ShapeName[])).flatMap((n) => SAMPLES[n].map((state, i) => ({ name: `${n} ${i}`, out: drawShape({ shape: n, state }, ctxOf(variant)) })));
if (process.argv[1]?.endsWith('sheet.ts')) {
  const [, , file = '/tmp/shapes/sheet.png', names = 'bed', variant = 'ar-arab', cols = '4', k = '0.8', plain] = process.argv;
  const list = samples(names, variant); sheet(file, list, Number(cols), Number(k), !!plain); console.log(file, list.length);
}
