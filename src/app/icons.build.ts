/** Draws the icons of the home screen from src/art into public/icons: npx tsx src/app/icons.build.ts. Owner: APP. */
import { createCanvas, Path2D } from '@napi-rs/canvas';
import { mkdirSync, writeFileSync } from 'node:fs';
import { ICON_APP } from '../art';
import { paint, type Ctx2D } from '../shapes/canvas';

/** `room` is the free border that a phone may cut off, as a part of the side */
function icon(size: number, room: number): Buffer {
  const c = createCanvas(size, size), g = c.getContext('2d'), k = (size / 512) * (1 - 2 * room);
  g.fillStyle = '#0B5C8A'; g.fillRect(0, 0, size, size); g.translate(size * room, size * room); g.scale(k, k);
  paint(g as unknown as Ctx2D, ICON_APP, (d) => new Path2D(d)); return c.toBuffer('image/png');
}
mkdirSync('public/icons', { recursive: true });
for (const [name, size, room] of [['icon-192', 192, 0], ['icon-512', 512, 0], ['maskable-512', 512, 0.1], ['apple-180', 180, 0]] as const) writeFileSync(`public/icons/${name}.png`, icon(size, room));
