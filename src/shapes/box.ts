/** 18. Area box: a big multiplication cut into easy ones, 1 x 2 up to 2 x 3. Owner: SHAPES. */
import { ask, finish, g, hitBox, INK, num, numFit, numW, PALE, range, rect, sum, text } from './kit';
import { COLOR, placeColor, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 344, HEAD = 42;
const TINT = [PALE.blue, PALE.green, PALE.sun, PALE.sunset, PALE.lilac, PALE.red];
const place = (v: number): number => String(v).length - 1;

export function box(s: ShapeStates['box'], ctx: ShapeCtx): ShapeOut {
  const C = s.across.length, R = s.down.length, side = Math.max(48, ...s.down.map((v) => numW(v ?? 0, 30, ctx) + 18)), room = W - side - 6;
  const need = range(C).map((c) => Math.max(66, numW(s.across[c] ?? 0, 30, ctx) + 14, ...range(R).map((r) => numW(s.cells[r]?.[c] ?? 0, 28, ctx) + 18)));
  const weight = s.across.map((v) => Math.max(1, v ?? 10) ** 0.4), spare = Math.max(0, room - sum(need)), wide = need.map((n, c) => n + (spare * weight[c]!) / sum(weight));
  const shrink = Math.min(1, room / sum(wide)), cw = wide.map((v) => v * shrink), tall = s.down.map((v) => Math.max(1, v ?? 10) ** 0.3);
  const area = R === 1 ? 112 : R === 2 ? 172 : 204, ch = tall.map((t) => (R === 1 ? area : 50 + ((area - 50 * R) * t) / sum(tall)));
  const x = (c: number) => side + 3 + sum(cw.slice(0, c)), y = (r: number) => HEAD + sum(ch.slice(0, r));
  const items: Prim[] = [], back: Prim[] = [], front: Prim[] = []; let filled = 0;
  const q = (cx: number, cy: number): Prim[] => [rect(cx - 20, cy - 19, 40, 38, 9, COLOR.white, COLOR.nile, 2.5, { dash: [5, 5] }), text(ask(ctx), cx, cy, 26, COLOR.nile)];
  s.across.forEach((v, c) => {
    items.push(g([...(v === null ? q(0, 0) : [num(v, 0, 0, numFit(v, cw[c]! - 8, 30, ctx), ctx, placeColor(place(v)))]), hitBox(-cw[c]! / 2, -HEAD / 2, cw[c]!, HEAD)], { id: `across:${c}`, x: x(c) + cw[c]! / 2, y: HEAD / 2, hit: `across-${c}` }));
    if (c) front.push(text('+', x(c), HEAD / 2, 24));
  });
  s.down.forEach((v, r) => {
    items.push(g([...(v === null ? q(0, 0) : [num(v, 0, 0, numFit(v, side - 8, 30, ctx), ctx, placeColor(place(v)))]), hitBox(-side / 2, -ch[r]! / 2, side, ch[r]!)], { id: `down:${r}`, x: side / 2, y: y(r) + ch[r]! / 2, hit: `down-${r}` }));
    if (r) front.push(text('+', side / 2, y(r), 24));
  });
  for (const r of range(R)) for (const c of range(C)) {
    const v = s.cells[r]?.[c] ?? null, on = s.glow?.[0] === r && s.glow[1] === c, cx = x(c) + cw[c]! / 2, cy = y(r) + ch[r]! / 2, bw = Math.min(cw[c]! - 16, 76); if (v !== null) filled++;
    (on ? front : back).unshift(g([rect(-cw[c]! / 2, -ch[r]! / 2, cw[c]!, ch[r]!, 3, on ? COLOR.sun : TINT[(r * 3 + c) % 6]!, INK, on ? 5 : 2.5)], { id: `part:${r}-${c}`, x: cx, y: cy }));
    front.push(g([v === null ? rect(-bw / 2, -20, bw, 40, 9, COLOR.white, COLOR.nile, 2.5, { dash: [6, 5] }) : num(v, 0, 0, numFit(v, cw[c]! - 8, 32, ctx), ctx), ...(s.touch ? [hitBox(-cw[c]! / 2, -ch[r]! / 2, cw[c]!, ch[r]!)] : [])],
      { id: `cell:${r}-${c}`, x: cx, y: cy, ...(s.touch ? { hit: `${r}-${c}` } : {}) }));
  }
  let h = HEAD + area + 4;
  if (s.total !== undefined) {
    const t = s.total, bw = t === null ? 110 : numW(t, 36, ctx) + 30, cx = side + 3 + room / 2;
    items.push(g([rect(-bw / 2, -24, bw, 48, 14, t === null ? COLOR.white : PALE.sun, t === null ? COLOR.nile : INK, 3, t === null ? { dash: [6, 5] } : {}), ...(t === null ? [] : [num(t, 0, 0, 36, ctx)]), ...(s.touch ? [hitBox(-bw / 2 - 6, -27, bw + 12, 54)] : [])], { id: 'total:0', x: cx, y: h + 34, ...(s.touch ? { hit: 'total' } : {}) }), text('=', side / 2 + 6, h + 34, 34));
    h += 62;
  }
  return finish(W, h, [...back, ...items, ...front], ['cell'], { filled });
}
