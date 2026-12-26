/** 24. A number and its doors: one door for every factor, and behind it the pair that makes the number. Owner: SHAPES. */
import { clamp, disc, finish, g, hitBox, INK, num, numFit, numW, PALE, path, range, rect, row, text } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 344, HEAD = 62;
export const factors = (n: number): number[] => range(n).map((i) => i + 1).filter((d) => n % d === 0);
export function doors(s: ShapeStates['doors'], ctx: ShapeCtx): ShapeOut {
  const list = factors(s.n), k = list.length, cols = k <= 4 ? Math.max(1, k) : k <= 8 ? 4 : k <= 12 ? (k === 9 ? 5 : k <= 10 ? 5 : 4) : 5, rows = Math.ceil(k / cols);
  const dw = Math.min(88, (W - 24 - (cols - 1) * 8) / cols), dh = clamp((292 - HEAD - rows * 8) / rows, 66, 124), bodyW = Math.max(180, cols * dw + (cols - 1) * 8 + 24), x0 = (W - bodyW) / 2, nw = Math.max(74, numW(s.n, 38, ctx) + 32), H = HEAD + rows * (dh + 8) + 6;
  const items: Prim[] = [rect(x0, HEAD - 22, bodyW, H - HEAD + 20, 10, '#FFF8EA', INK, 3), path(`M${x0 - 4} ${HEAD - 18}L${W / 2} 3L${x0 + bodyW + 4} ${HEAD - 18}Z`, COLOR.nile, INK, 3), g([rect(-nw / 2, -23, nw, 46, 14, COLOR.white, INK, 3), num(s.n, 0, 0, 38, ctx)], { id: 'number:0', x: W / 2, y: 30 })];
  let open = 0;
  list.forEach((d, i) => {
    const ri = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, k - ri * cols), x = (W - inRow * dw - (inRow - 1) * 8) / 2 + c * (dw + 8), y = HEAD + 6 + ri * (dh + 8), wide = s.open.includes(d); if (wide) open++;
    const on = s.glow === d, z = numFit(Math.max(d, s.n / d), dw - 12, 32, ctx), mid = dh / 2;
    const face = wide ? [rect(0, 0, dw, dh, 8, on ? COLOR.sun : PALE.sun, INK, on ? 5 : 3), ...(dh < 88 ? row([String(d), '*', String(s.n / d)], dw / 2, mid, 27, ctx, { max: dw - 10, gap: 0.14 }).items : [num(d, dw / 2, mid - 25, z, ctx), text('×', dw / 2, mid, 22, COLOR.nile), num(s.n / d, dw / 2, mid + 25, z, ctx)])]
      : [rect(0, 0, dw, dh, 8, on ? COLOR.sun : COLOR.sunset, INK, on ? 5 : 3), rect(9, 9, dw - 18, dh * 0.36, 5, on ? '#FFE08F' : '#F69A73', INK, 1.8), rect(9, dh * 0.5, dw - 18, dh * 0.38, 5, on ? '#FFE08F' : '#F69A73', INK, 1.8), disc(dw - 12, dh * 0.47, 4.5, COLOR.sun, INK, 2)];
    items.push(g([...face, ...(s.touch ? [hitBox(-4, -4, dw + 8, dh + 8)] : [])], { id: `door:${d}`, x, y, ...(s.touch ? { hit: String(d), name: wide ? String(d) : 'door' } : {}) }));
  });
  return finish(W, H, items, ['door'], { open });
}
