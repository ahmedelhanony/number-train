/** 17. An array cut into two easy ones. Owner: SHAPES. */
import { lattice } from './array';
import { scissors } from './icons';
import { clamp, disc, finish, g, INK, line, num, range } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 344, SIDE = 46, TOP = 34;
export function cutArray(s: ShapeStates['cutArray'], ctx: ShapeCtx): ShapeOut {
  const cut = clamp(s.cut, 0, s.rows), open = clamp(s.apart ?? 0, 0, 1) * 30, show = s.show ?? 'both', real = cut > 0 && cut < s.rows;
  const l = lattice(s.rows, s.cols, W - SIDE - 24, 226, 44, 0), y = (r: number) => TOP + (r + 0.5) * l.cell + (r >= cut ? open : 0), items: Prim[] = []; let first = 0, second = 0;
  items.push(g([num(s.cols, 0, 0, 26, ctx), line(-l.w / 2 + 6, 17, l.w / 2 - 6, 17, COLOR.line, 3)], { id: 'cols:0', x: SIDE + l.w / 2, y: 13 }));
  const side = (id: string, a: number, b: number, c: string, faded: boolean): void => {
    if (b <= a) return; const y1 = y(a) - l.cell / 2 + 5, y2 = y(b - 1) + l.cell / 2 - 5;
    items.push(g([num(b - a, -16, 0, 28, ctx, c), line(4, y1 - (y1 + y2) / 2, 4, (y2 - y1) / 2, c, 4)], { id, x: SIDE - 14, y: (y1 + y2) / 2, ...(faded ? { o: 0.3 } : {}) }));
  };
  side('side:0', 0, cut, COLOR.nile, show === 'second'); side('side:1', cut, s.rows, '#B8471B', show === 'first');
  for (const r of range(s.rows)) for (const c of range(s.cols)) {
    const a = r < cut, faded = show === (a ? 'second' : 'first'); if (!faded) { if (a) first++; else second++; }
    items.push(g([disc(0, 0, 12.5, faded ? COLOR.white : a ? COLOR.nile : COLOR.sunset, faded ? COLOR.line : INK, faded ? 2.4 : 2)], { id: `dot:${r}-${c}`, x: SIDE + (c + 0.5) * l.cell, y: y(r), s: l.cell / 34 }));
  }
  const yy = TOP + cut * l.cell + open / 2;
  if (real) items.push(g([line(-6, 0, l.w + 6, 0, COLOR.sunset, 3, { dash: [8, 7] }), scissors(l.w + 6, 0)], { id: 'cut:0', x: SIDE, y: yy }));
  return finish(SIDE + l.w + 26, TOP + l.h + open + 4, items, ['dot'], { first, second });
}
