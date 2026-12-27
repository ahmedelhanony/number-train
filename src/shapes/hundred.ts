/** 10. Hundred board: 1 at the top left, a step down is ten more. Owner: SHAPES. */
import { ask, clamp, finish, g, hitBox, INK, line, num, PALE, range, rect, text } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const CW = 34.4;
export function hundred(s: ShapeStates['hundred'], ctx: ShapeCtx): ShapeOut {
  const a = clamp(s.rows?.[0] ?? 1, 1, 10), b = clamp(s.rows?.[1] ?? 10, a, 10), rows = b - a + 1, ch = clamp(290 / rows, 29, 44);
  const at = (v: number) => ({ x: 4 + (((v - 1) % 10) + 0.5) * CW, y: 4 + (Math.floor((v - 1) / 10) - a + 1.5) * ch }), top: Prim[] = [];
  const items: Prim[] = range(rows * 10).map((i) => {
    const v = (a - 1) * 10 + i + 1, hidden = s.hidden?.includes(v), glow = s.glow?.includes(v), tint = s.tint?.includes(v);
    if (glow || v === s.at) top.push(g([rect(-CW / 2, -ch / 2, CW, ch, 7, glow && !hidden ? COLOR.sun : 'none', v === s.at ? COLOR.nile : INK, 4), ...(glow && !hidden ? [num(v, 0, 0, 21, ctx)] : [])], { id: `${v === s.at ? 'at' : 'glow'}:${v === s.at ? 0 : v}`, ...at(v) }));
    return g([rect(-CW / 2, -ch / 2, CW, ch, 0, hidden ? COLOR.leaf : tint ? '#FFD9A8' : v % 10 === 0 ? PALE.sun : COLOR.white, COLOR.line, 1.5), ...(hidden ? [text(ask(ctx), 0, 0, 22, COLOR.white)] : glow ? [] : [num(v, 0, 0, 20.5, ctx)]), ...(s.touch ? [hitBox(-CW / 2, -ch / 2, CW, ch)] : [])],
      { id: `cell:${v}`, ...at(v), ...(s.touch ? { hit: String(v) } : {}) });
  });
  const h = rows * ch;
  return finish(CW * 10 + 8, h + 8, [...items, line(4 + CW * 5, 4, 4 + CW * 5, 4 + h, COLOR.nile, 2.5), rect(4, 4, CW * 10, h, 6, 'none', INK, 3), ...top], ['cell']);
}
