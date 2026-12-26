/** 5. A group that others join or leave, or two rows one to one. Owner: SHAPES. */
import { clamp, finish, g, line, PALE, path, range, rect } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';
import { bob, picture } from './things';

const W = 344;
const big = (dir: 1 | -1, x: number, y: number): Prim => g([path('M-13 0H9M1 -9L11 0L1 9', 'none', dir === 1 ? COLOR.sunset : COLOR.nile, 6)], { id: 'arrow:0', x, y, ...(dir === -1 ? { r: 180 } : {}) });

function pairs(s: ShapeStates['group'], ctx: ShapeCtx, n: number): ShapeOut {
  const p = s.pair!, most = Math.max(s.here, p.n, 1), gap = most > 5 ? 8 : 0, cell = Math.min(62, (W - 12 - gap) / most), k = (cell * 0.86) / 30;
  const x0 = (W - most * cell - gap) / 2, x = (i: number) => x0 + (i + 0.5) * cell + (i > 4 ? gap : 0), y1 = cell / 2 + 10, y2 = y1 + cell + 44, h = y2 + cell / 2 + 10;
  const items: Prim[] = [rect(2, 2, W - 4, cell + 16, 18, PALE.green), rect(2, y2 - cell / 2 - 8, W - 4, cell + 16, 18, PALE.sun)];
  if (s.joined) for (const i of range(Math.min(s.here, p.n))) items.push(g([line(x(i), y1 + cell * 0.46, x(i), y2 - cell * 0.46, COLOR.nile, 4, { dash: [2, 8] })], { id: `link:${i}` }));
  for (const i of range(n)) items.push(g(picture(s.kind, ctx, i), { id: `thing:${i}`, x: x(i), y: y1, s: k, r: bob(s.kind, ctx, i) }));
  for (const i of range(p.n)) items.push(g(picture(p.kind, ctx, i), { id: `pair:${i}`, x: x(i), y: y2, s: k, r: bob(p.kind, ctx, i) }));
  return finish(W, h, items, ['thing', 'pair', 'link'], { here: s.here });
}

export function group(s: ShapeStates['group'], ctx: ShapeCtx): ShapeOut {
  const coming = s.coming ?? 0, leaving = s.leaving ?? 0, gone = s.gone ?? 0, side = s.joined ? 0 : coming || leaving, n = s.here + coming + leaving;
  if (s.pair) return pairs(s, ctx, n);
  const main = s.joined ? n : s.here + gone + (side && leaving ? leaving : 0), rows = Math.max(1, Math.ceil(main / 5), side ? Math.ceil(side / 2) : 1);
  const per = side ? clamp(main, 3, 5) : 5, cell = Math.min(280 / rows, side ? (W - 74) / (per + 2) : 60), k = (cell * 0.88) / 30, h = Math.max(rows * cell + 20, 96);
  const mainW = cell * per + 12, x0 = side ? 2 : (W - mainW) / 2, sideW = cell * 2 + 8, sx = W - sideW - 2;
  const spot = (i: number) => ({ x: x0 + 6 + ((i % 5) + 0.5) * cell, y: h / 2 + (Math.floor(i / 5) + 0.5 - Math.max(1, Math.ceil(main / 5)) / 2) * cell });
  const away = (i: number) => ({ x: sx + 4 + ((i % 2) + 0.5) * cell, y: h / 2 + (Math.floor(i / 2) + 0.5 - Math.ceil(side / 2) / 2) * cell });
  const items: Prim[] = [g([rect(0, 2, mainW, h - 4, 20, PALE.green, COLOR.leaf, 2.5)], { id: 'field:0', x: x0 })];
  if (side) items.push(big(leaving ? 1 : -1, (x0 + mainW + sx) / 2, h / 2));
  const draw = (id: string, i: number, p: { x: number; y: number }, o?: number) => g(picture(s.kind, ctx, i), { id, ...p, s: k, r: bob(s.kind, ctx, i), ...(o ? { o } : {}) });
  for (const i of range(gone)) items.push(draw(`gone:${i}`, i, spot(s.here + i), 0.22));
  for (const i of range(s.here)) items.push(draw(`thing:${i}`, i, spot(i)));
  for (const i of range(coming + leaving)) items.push(draw(`thing:${s.here + i}`, s.here + i, s.joined ? spot(s.here + i) : away(i)));
  return finish(W, h, items, ['thing', 'gone'], { here: s.here, coming, leaving });
}
