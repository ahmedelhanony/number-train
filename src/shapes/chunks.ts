/** 21. Division in chunks: the pile gets smaller, how many times is written at the side. Owner: SHAPES. */
import { clamp, finish, g, INK, line, num, numW, PALE, rect, row, sum, text } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 344, PILE = 64, HEAD = 44;
export function chunks(s: ShapeStates['chunks'], ctx: ShapeCtx): ShapeOut {
  const t = s.taken, n = t.length, rh = clamp((294 - HEAD) / (2 * n + 1), 22.5, 36), z = Math.min(30, rh * 0.95), H = HEAD + rh * Math.max(5, 2 * n + 1) + 4, items: Prim[] = [];
  const head = row([String(s.start), '/', String(s.divisor)], (W + PILE + 20) / 2, HEAD / 2, 32, ctx); items.push(...head.items);
  const box = H - HEAD - 6, need = t.map(() => 24), left = s.start - sum(t.map((c) => c.amount)), k = (box - 0) / Math.max(1, s.start); let y = HEAD + 2;
  const tall = t.map((c, i) => Math.max(c.amount * k, need[i]!)), rest = left > 0 ? Math.max(left * k, 14) : 0, fit = Math.min(1, box / Math.max(1, sum(tall) + rest));
  items.push(rect(16, HEAD, PILE - 12, box + 4, 8, COLOR.white, COLOR.line, 2.5));
  t.forEach((c, i) => { const h = tall[i]! * fit; items.push(g([rect(0, -h / 2 + 1, PILE - 16, h - 2, 6, i % 2 ? PALE.sunset : PALE.sun, INK, 2)], { id: `chunk:${i}`, x: 4, y: y + h / 2, born: [18, y + h / 2] })); y += h; });
  items.push(g([rect(0, 0, PILE - 16, Math.max(0, rest * fit), 6, COLOR.nile, left > 0 ? INK : '', 2)], { id: 'rest:0', x: 18, y }));
  const cx = PILE + 100, sx = W - 62, ly = (r: number) => HEAD + rh * (r + 0.5) + 2;
  items.push(g([num(s.start, 0, 0, z, ctx)], { id: 'left:0', x: cx, y: ly(0) }), line(W - 122, HEAD, W - 122, HEAD + rh * (2 * n + 1), COLOR.line, 2.5, { dash: [2, 7] }));
  let now = s.start;
  t.forEach((c, i) => {
    now -= c.amount; const aw = numW(c.amount, z, ctx);
    items.push(g([num(c.amount, 0, 0, z, ctx, '#B8471B'), text('−', -aw / 2 - z * 0.42, 0, z, '#B8471B'), line(-58, rh / 2, 58, rh / 2, INK, 2.5)], { id: `amount:${i}`, x: cx, y: ly(2 * i + 1) }));
    items.push(g([...row(['*', String(c.times)], 0, 0, z, ctx, { gap: 0.12, fill: () => COLOR.nile }).items], { id: `times:${i}`, x: sx, y: ly(2 * i + 1) }), g([num(now, 0, 0, z, ctx)], { id: `left:${i + 1}`, x: cx, y: ly(2 * i + 2) }));
  });
  if (s.total !== undefined) { const v = s.total, bh = Math.min(38, rh * 0.98), tz = clamp(bh * 0.86, 20, 30), bw = v === null ? 58 : numW(v, tz, ctx) + 22; items.push(g([rect(-bw / 2, -bh / 2, bw, bh, 10, v === null ? COLOR.white : COLOR.sun, v === null ? COLOR.nile : INK, 3, v === null ? { dash: [6, 5] } : {}), ...(v === null ? [] : [num(v, 0, 0, tz, ctx)])], { id: 'total:0', x: sx, y: Math.min(H - bh / 2 - 2, ly(2 * n) + 5) })); }
  return finish(W, H, items, ['chunk', 'times'], { left });
}
