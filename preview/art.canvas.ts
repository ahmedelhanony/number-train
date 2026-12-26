/** Paints a contact sheet through the film's canvas painter: npx tsx preview/art.canvas.ts <set> <file.png> [scale] */
import { writeFileSync } from 'node:fs';
import { createCanvas, GlobalFonts, Path2D } from '@napi-rs/canvas';
import { paint } from '../src/shapes/canvas';
import { SHEETS } from './art.sheets';

const [set = 'fennok', file = `/tmp/${set}.png`, scale = '1'] = process.argv.slice(2);
GlobalFonts.registerFromPath(new URL('../src/fonts/baloo-2-latin-700.ttf', import.meta.url).pathname, 'NT Num');
const s = SHEETS[set]!(), k = Number(scale), cv = createCanvas(Math.round(s.w * k), Math.round(s.h * k)), c = cv.getContext('2d');
c.scale(k, k);
paint(c as never, s.items, (d) => new Path2D(d));
writeFileSync(file, cv.toBuffer('image/png'));
console.log(file, cv.width, cv.height);
