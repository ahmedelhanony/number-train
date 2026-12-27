/** 3. Number path: tiles in rows of five, the small numbers on the left in every variant. Owner: SHAPES. */
import { critter } from '../art';
import { ask, clamp, finish, g, halo, hitBox, idle, INK, num, numFit, PALE, path, range, rect, text } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 344, GAP = 6;
export const arrow = (x: number, y: number, r: number, fill: string, s = 1): Prim => g([path('M0 0L-6 -10.5L6 -10.5Z', fill, fill, 1.5)], { x, y, r, s });

export function numberPath(s: ShapeStates['path'], ctx: ShapeCtx): ShapeOut {
  const n = s.to - s.from + 1, one = n <= 7, fives = Math.floor((Math.max(s.to, 1) - 1) / 5) - Math.floor((Math.max(s.from, 1) - 1) / 5) + 1, per = one ? n : fives > 5 ? 10 : 5, zero = !one && s.from <= 0 ? 1 : 0;
  const first = Math.floor((Math.max(s.from, 1) - 1) / per);
  const cell = (v: number) => (one ? { r: 0, c: v - s.from } : { r: Math.floor((Math.max(v, 1) - 1) / per) - first, c: v <= 0 ? 0 : ((v - 1) % per) + zero });
  const cols = per + zero, rows = cell(s.to).r + 1, lift = s.at !== undefined || s.steps?.length ? (rows > 4 ? 25 : 34) : 5;
  const tw = Math.min(92, (W - 8 - (cols - 1) * GAP) / cols), th = clamp((296 - rows * lift) / rows - GAP, 26, Math.min(tw, one ? 80 : 58));
  const x0 = (W - cols * tw - (cols - 1) * GAP) / 2;
  const at = (v: number) => { const { r, c } = cell(v); return { x: x0 + c * (tw + GAP) + tw / 2, y: lift + r * (th + lift + GAP) + th / 2 }; };
  const items: Prim[] = range(rows).map((r) => {
    const inRow = range(n).map((i) => i + s.from).filter((v) => cell(v).r === r), a = at(inRow[0]!), b = at(inRow[inRow.length - 1]!);
    return rect(a.x - tw / 2 - 3, a.y - th * 0.28, b.x - a.x + tw + 6, th * 0.56, 10, '#DCC9A3');
  });
  for (const v of range(n).map((i) => i + s.from)) {
    const p = at(v), hidden = s.hidden?.includes(v);
    if (s.glow?.includes(v)) items.push(g([halo(-tw / 2 - 4, -th / 2 - 4, tw + 8, th + 8, 16)], { id: `glow:${v}`, ...p }));
    items.push(g([
      rect(-tw / 2, -th / 2, tw, th, 12, hidden ? COLOR.leaf : s.glow?.includes(v) ? COLOR.sun : v > 0 && v % 5 === 0 ? PALE.sun : COLOR.white, INK, s.glow?.includes(v) ? 4 : 2.5),
      hidden ? text(ask(ctx), 0, 0, clamp(th * 0.7, 20, 38), COLOR.white) : num(v, 0, 0, numFit(v, tw - 6, Math.max(20, Math.min(44, th * 0.66)), ctx), ctx),
      ...(s.touch ? [hitBox(-tw / 2 - GAP / 2, -th / 2 - GAP / 2, tw + GAP, th + GAP)] : []),
    ], { id: `tile:${v}`, ...p, ...(s.touch ? { hit: String(v) } : {}) }));
  }
  (s.steps ?? []).forEach((st, i) => {
    const a = at(st.from), b = at(st.to), fwd = st.to > st.from, c = fwd ? COLOR.nile : COLOR.sunset, ya = a.y - th / 2 - 2, yb = b.y - th / 2 - 2;
    const hop = (x1: number, x2: number, y: number, up: number) => path(`M${x1} ${y}C${x1 + (x2 - x1) * 0.15} ${y - up} ${x2 - (x2 - x1) * 0.15} ${y - up} ${x2} ${y - 6}`, 'none', c, 4);
    const edge = fwd ? W - 3 : 3, back = fwd ? 3 : W - 3;
    const lines = a.y === b.y ? [hop(a.x, b.x, ya, Math.min(32, 18 + Math.abs(b.x - a.x) * 0.1))]
      : [path(`M${a.x} ${ya}Q${(a.x + edge) / 2} ${ya - 28} ${edge} ${ya - 14}`, 'none', c, 4), path(`M${back} ${yb - 14}Q${(b.x + back) / 2} ${yb - 28} ${b.x} ${yb - 6}`, 'none', c, 4)];
    items.push(g([...lines, arrow(b.x, yb + 2, 0, c)], { id: `step:${i}` }));
  });
  if (s.at !== undefined) { const p = at(clamp(s.at, s.from, s.to)); items.push(g(critter('rabbit', idle(ctx)), { id: 'walker:0', x: p.x, y: p.y - th / 2 - lift * 0.43, s: lift / 31 })); }
  return finish(W, rows * (th + lift + GAP), items, ['tile', 'step']);
}
