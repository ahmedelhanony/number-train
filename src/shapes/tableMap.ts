/** 19. Map of the times table: how well every fact is known, by colour and by sign. Owner: SHAPES. */
import { disc, finish, g, hitBox, INK, num, PALE, path, range, rect } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 344, CH = 27;
const LOOK = { learning: PALE.sunset, slow: PALE.sun, solid: '#BFE3CD' } as const;
export function tableMap(s: ShapeStates['tableMap'], ctx: ShapeCtx): ShapeOut {
  const n = s.size, cw = (W - 6) / (n + 1), ch = Math.min(CH, 292 / (n + 1)), x = (i: number) => 3 + (i + 0.5) * cw, y = (i: number) => 3 + (i + 0.5) * ch, r = Math.min(cw, ch) * 0.27;
  const key = (a: number, b: number) => (a <= b ? `${a}x${b}` : `${b}x${a}`), items: Prim[] = [rect(3, 3, W - 6, ch * (n + 1), 6, PALE.steel)], top: Prim[] = [], count = { learning: 0, slow: 0, solid: 0 };
  for (const i of range(n)) items.push(num(i + 1, x(i + 1), y(0), 20, ctx), num(i + 1, x(0), y(i + 1), 20, ctx));
  for (const a of range(n)) for (const b of range(n)) {
    const k = key(a + 1, b + 1), st = s.done[k], on = s.glow === k; if (st) count[st]++;
    const mark: Prim[] = st === 'learning' ? [disc(0, 0, r, COLOR.white, COLOR.sunset, 2.6)]
      : st === 'slow' ? [disc(0, 0, r, COLOR.white, COLOR.nile, 2.4), path(`M0 ${-r}A${r} ${r} 0 0 1 0 ${r}Z`, COLOR.nile)]
        : st === 'solid' ? [disc(0, 0, r * 1.2, COLOR.leaf), path(`M${-r * 0.6} 0L${-r * 0.1} ${r * 0.5}L${r * 0.7} ${-r * 0.5}`, 'none', COLOR.white, 2.4)] : [];
    (on ? top : items).push(g([rect(-cw / 2, -ch / 2, cw, ch, 2, on ? COLOR.sun : st ? LOOK[st] : COLOR.white, on ? INK : COLOR.line, on ? 4 : 1.2), ...mark, ...(s.touch ? [hitBox(-cw / 2, -ch / 2, cw, ch)] : [])], { id: `cell:${a + 1}x${b + 1}`, x: x(b + 1), y: y(a + 1), ...(s.touch ? { hit: k } : {}) }));
  }
  return finish(W, ch * (n + 1) + 6, [...items, rect(3, 3, W - 6, ch * (n + 1), 6, 'none', INK, 2.5), ...top], ['cell'], count);
}
