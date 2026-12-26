/** 23. Small helper table: 1, 2, 5 and 10 times a number. Owner: SHAPES. */
import { finish, g, halo, hitBox, numW, PALE, rect, show, slot, text } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const TIMES = [1, 2, 5, 10], RH = 54, Z = 32;
export function helper(s: ShapeStates['helper'], ctx: ShapeCtx): ShapeOut {
  const d = s.divisor, cols = [numW(10, Z, ctx) + 16, 30, numW(d, Z, ctx) + 16, 30, Math.max(70, numW(d * 10, Z, ctx) + 26)], w = cols.reduce((a, b) => a + b, 0) + 20, items: Prim[] = [];
  const order = ctx.digits === 'arab' ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4], at: number[] = []; let x = 10; for (const c of order) { at[c] = x + cols[c]! / 2; x += cols[c]!; }
  TIMES.forEach((t, i) => {
    const y = 3 + RH * i, on = s.glow === t, known = s.shown.includes(t);
    if (on) items.push(g([halo(5, y + 2, w - 10, RH - 4, 12)], { id: `glow:${t}` })); else items.push(rect(5, y + 2, w - 10, RH - 4, 12, i % 2 ? COLOR.white : PALE.blue, COLOR.line, 2));
    items.push(g([
      text(show(t, ctx), at[0]!, 0, Z, COLOR.nile), text('×', at[1]!, 0, 26), text(show(d, ctx), at[2]!, 0, Z), text('=', at[3]!, 0, 26),
      known ? text(show(d * t, ctx), at[4]!, 0, Z) : slot(at[4]! - cols[4]! / 2 + 5, -20, cols[4]! - 10, 40), hitBox(5, -RH / 2, w - 10, RH),
    ], { id: `row:${t}`, y: y + RH / 2, hit: String(t), name: show(t, ctx) }));
  });
  return finish(w, RH * 4 + 6, items, ['row'], { shown: TIMES.filter((t) => s.shown.includes(t)).length });
}
