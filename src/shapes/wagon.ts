/** 6. Wagons with their seats, and riders waiting on the platform. Owner: SHAPES. */
import { rider, wagonBody } from '../art';
import { curtain, finish, g, halo, INK, line, PALE, range, rect, sum, sway } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 344, RC = 26, RH = 36, TOP = 5;
interface Plan { cols: number; rows: number; per: number; lines: number; s: number }

/** biggest scale at which the wagons and the platform fit, wagons side by side where possible */
function plan(k: number, bw: number, parts: number[]): Plan {
  let best: Plan = { cols: 1, rows: k, per: 5, lines: 1, s: 0 }, top = 0;
  const two = parts.length > 1;
  for (let cols = 1; cols <= Math.min(4, Math.max(1, k)); cols++) for (const per of two ? [5] : [5, 10]) {
    const rows = Math.ceil(k / cols), lines = Math.max(1, ...parts.map((p) => Math.ceil(p / per)));
    const cells = two ? sum(parts.map((p) => Math.min(p, per))) : per;
    const s = Math.min(1.55, (W - 14 - (cols - 1) * 6) / (cols * bw), (W - 20 - (two ? 34 : per === 10 ? 10 : 0)) / (cells * RC), (296 - 30 - Math.max(0, rows - 1) * 8) / (rows * 104 + lines * RH));
    const score = s * (1 + 0.08 * (cols - 1));
    if (score > top * 1.01) { top = score; best = { cols, rows, per, lines, s }; }
  }
  return best;
}
const look = (i: number): number => (i * 7 + Math.floor(i / 10) * 3 + 1) % 10;

export function wagon(s: ShapeStates['wagon'], ctx: ShapeCtx): ShapeOut {
  const seats = s.seats ?? 10, k = s.wagons.length, m = s.platform, body = wagonBody(seats);
  const cut = s.split ? Math.min(m, s.split[0]) : 0, parts = s.split ? [cut, m - cut] : [m];
  const p = plan(k, body.w, parts), z = p.s, items: Prim[] = [], riders: Prim[] = [];
  const corner = (i: number) => {
    const r = Math.floor(i / p.cols), n = Math.min(p.cols, k - r * p.cols), rowW = n * body.w * z + (n - 1) * 6;
    return { x: (W - rowW) / 2 + (i % p.cols) * (body.w * z + 6), y: TOP + (r + 1) * 104 * z + r * 8 };
  };
  for (const r of range(p.rows)) { const y = corner(r * p.cols).y; items.push(line(4, y + 1.5, W - 4, y + 1.5, '#7C95A3', 4)); }
  const wagonsEnd = p.rows ? corner(k - 1).y + 9 : 4, slabH = p.lines * RH * z + 14;
  if (s.glow === 'wagon') s.wagons.forEach((_, i) => { const c = corner(i); items.push(g([halo(-5, -100 * z, body.w * z + 10, 96 * z, 14)], { id: `glow:${i}`, x: c.x, y: c.y })); });
  s.wagons.forEach((n, i) => {
    const c = corner(i);
    items.push(g(body.items, { id: `wagon:${i}`, x: c.x, y: c.y, s: z }));
    if (!s.hide) for (const j of range(Math.min(n, seats))) {
      const q = body.seat(j);
      riders.push(g(rider(look(i * seats + j), { sit: true }), { id: `rider:${i}.${j}`, x: c.x + q.x * z, y: c.y + q.y * z, s: z, r: sway(ctx, i * seats + j) }));
    }
  });
  items.push(g([rect(2, 0, W - 4, slabH, 10, PALE.stone, s.glow === 'platform' ? INK : '#A9987A', s.glow === 'platform' ? 4 : 2.5), rect(8, 4, W - 16, 4, 2, COLOR.sun)], { id: 'platform:0', y: wagonsEnd }));
  if (s.glow === 'platform') items.push(g([rect(7, 9, W - 14, slabH - 14, 8, COLOR.sun)], { id: 'glow:platform', y: wagonsEnd }));

  // the first on the platform carry the names of the empty seats, so they are the ones who get on
  const empty = s.wagons.flatMap((n, i) => range(seats - n).map((j) => ({ id: `rider:${i}.${n + j}`, look: look(i * seats + n + j) }))).slice(0, m);
  const line1 = [...empty, ...range(m - empty.length).reverse().map((j) => ({ id: `rider:p${j}`, look: look(j * 3 + 4) }))];
  const wide = parts.map((n) => Math.min(n, p.per) * RC * z + (n > 5 && p.per > 5 ? 10 : 0));
  let x = (W - sum(wide) - (parts.length > 1 ? 34 : 0)) / 2, from = 0;
  parts.forEach((n, pi) => {
    if (parts.length > 1 && n) items.push(g([rect(-7, 10, wide[pi]! + 14, slabH - 14, 12, COLOR.white, COLOR.nile, 2.5, { dash: [7, 6] })], { id: `part:${pi}`, x, y: wagonsEnd }));
    for (const i of range(n)) {
      const who = line1[from + i]!, c = i % p.per, r = Math.floor(i / p.per);
      riders.push(g(rider(who.look, { bag: who.look % 2 === 0 }), { id: who.id, x: x + (c + 0.5) * RC * z + (c > 4 ? 10 : 0), y: wagonsEnd + 6 + (r + 1) * RH * z, s: z, r: sway(ctx, from + i + 40) }));
    }
    x += wide[pi]! + 34; from += n;
  });
  const cover = s.hide && k ? [g(curtain(8, TOP - 1, W - 16, wagonsEnd - TOP - 8, ctx), { id: 'curtain:0' })] : [];
  return finish(W, wagonsEnd + slabH + 3, [...items, ...riders, ...cover], ['rider', 'wagon'], { platform: line1.length });
}
