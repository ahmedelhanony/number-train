/** A string of beads: patterns, and counting by tens. Left to right in every variant. Owner: SHAPES. */
import { ask, disc, finish, g, haloRound, hitBox, INK, path, range, rect, text } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 344;
/** colour and form together, so the pattern is clear without colour: red round, yellow square, blue triangle, green diamond, purple flower, white ring */
export const beadPic = (v: number): Prim[] => [
  [disc(0, 0, 13.5, '#E4574C', INK, 2.2)], [rect(-12.5, -12.5, 25, 25, 5, COLOR.sun, INK, 2.2)], [path('M0 -14.5L14 10.5H-14Z', '#5AA9DE', INK, 2.2)], [path('M0 -15.5L14 0L0 15.5L-14 0Z', '#58B07C', INK, 2.2)],
  [path('M0 -14C7 -14 7 -7 5 -5C7 -7 14 -7 14 0C14 7 7 7 5 5C7 7 7 14 0 14C-7 14 -7 7 -5 5C-7 7 -14 7 -14 0C-14 -7 -7 -7 -5 -5C-7 -7 -7 -14 0 -14Z', '#B58CCB', INK, 2.2)], [disc(0, 0, 13.5, COLOR.white, INK, 2.2), disc(0, 0, 5.5, COLOR.sunset, INK, 1.8)],
][((v % 6) + 6) % 6]!;
export function beads(s: ShapeStates['beads'], ctx: ShapeCtx): ShapeOut {
  const n = s.beads.length, per = n <= 10 ? Math.max(1, n) : 10, rows = Math.max(1, Math.ceil(n / per)), cell = Math.min(62, (W - 12) / per), rh = rows === 1 ? cell + 14 : Math.min(cell, 290 / rows), k = Math.min(cell, rh) / 32;
  const w = per * cell + 12, h = rows * rh + 6, x = (i: number) => 6 + ((i % per) + 0.5) * cell, y = (i: number) => 3 + (Math.floor(i / per) + 0.5) * rh;
  const items: Prim[] = range(rows).map((r) => path(`M2 ${y(r * per)}H${w - 2}`, 'none', '#A9713F', 4)), live: Prim[] = [];
  s.beads.forEach((v, i) => {
    const area = Math.min(cell, rh) / k, hit = s.touch ? { hit: String(i), name: String(i + 1) } : {};
    if (s.glow?.includes(i)) live.push(g([haloRound(0, 0, 18.5)], { id: `glow:${i}`, x: x(i), y: y(i), s: k * 0.9 }));
    const inner = v === null ? [disc(0, 0, 14, COLOR.white), path('M-14 0A14 14 0 1 0 14 0A14 14 0 1 0 -14 0', 'none', COLOR.nile, 2.6, { dash: [6, 5] }), text(ask(ctx), 0, 0, 20, COLOR.nile)]
      : s.tens ? [disc(0, 0, 13.5, [COLOR.nile, COLOR.sun][Math.floor(i / 10) % 2]!, INK, 2.2)] : beadPic(v);
    live.push(g([...inner, ...(s.touch ? [hitBox(-area / 2, -area / 2, area, area)] : [])], { id: `${v === null ? 'place' : 'bead'}:${i}`, x: x(i), y: y(i), s: k * 0.9, ...hit }));
  });
  return finish(w, h, [...items, ...live], ['bead', 'place']);
}
