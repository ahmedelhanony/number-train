/** Scattered things for counting: never on top of each other, never in rows. Owner: SHAPES. */
import { makeRng } from '../engine/rng';
import { clamp, disc, finish, g, haloRound, hitBox, range } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';
import { bob, isCritter, picture } from './things';

const W = 344;
type Spot = [x: number, y: number];

/** seed 0 = gathered close together; any other seed = spread over the whole field */
export function spots(n: number, seed: number, d: number, w: number, h: number): Spot[] {
  const rng = makeRng(seed * 7919 + n);
  if (seed === 0) {
    const turn = 0.35, out: Spot[] = [];
    for (let ring = 0; out.length < n; ring++) for (const k of range(ring === 0 ? 1 : ring * 6)) {
      const side = Math.floor(k / Math.max(1, ring)), step = k % Math.max(1, ring), a = turn + (side * Math.PI) / 3, b = a + (2 * Math.PI) / 3;
      if (out.length < n) out.push([(Math.cos(a) * ring + Math.cos(b) * step) * d * 1.03, (Math.sin(a) * ring + Math.sin(b) * step) * d * 1.03]);
    }
    const mx = out.reduce((a, p) => a + p[0], 0) / n, my = out.reduce((a, p) => a + p[1], 0) / n;
    return out.map(([x, y]) => [w / 2 + x - mx + (rng() - 0.5) * 2, h / 2 + y - my + (rng() - 0.5) * 2]);
  }
  for (let gap = d; ; gap *= 0.985) for (let round = 0; round < 24; round++) {
    const out: Spot[] = [], m = d / 2 + 5;
    for (let i = 0; i < n; i++) {
      let best: Spot | null = null, top = -1;
      for (let t = 0; t < 70; t++) {
        const x = m + rng() * (w - 2 * m), y = m + rng() * (h - 2 * m);
        const near = Math.min(...out.map((p) => Math.hypot(p[0] - x, p[1] - y)), gap * 1.3);
        const lined = out.filter((p) => Math.abs(p[0] - x) < 9 || Math.abs(p[1] - y) < 9).length;
        const score = near < gap ? -1 : near - lined * 18 + 1000;
        if (score > top) { top = score; best = [x, y]; }
      }
      if (best && top > 0) out.push(best); else break;
    }
    if (out.length === n) return out;
  }
}

export function scatter(s: ShapeStates['scatter'], ctx: ShapeCtx): ShapeOut {
  const n = s.n, h = n > 12 ? 292 : 262;
  const size = clamp((n <= 6 ? 58 : n <= 10 ? 50 : n <= 14 ? 42 : 36) * (s.big ? 1.25 : 1), 30, 74);
  const d = Math.max(size * 1.1, s.touch ? (n <= 10 ? 57 : 45) : 0), all = spots(n, s.seed, d, W, h), rng = makeRng(s.seed + 17);
  const items: Prim[] = all.flatMap(([x, y], i) => {
    const done = !!s.touched?.includes(i), pale = !!s.touch && !done, k = size / 30, area = d / 2 / k;
    const thing = g([
      ...(s.touch && !done ? [disc(0, 0, 16, COLOR.white, COLOR.line, 1.4)] : []),
      ...(pale ? [g(picture(s.kind, ctx, i), { o: 0.5 })] : picture(s.kind, ctx, i)),
      ...(s.touch ? [hitBox(-area, -area, area * 2, area * 2)] : []),
    ], { id: `thing:${i}`, x, y, s: k * (s.touch ? 0.86 : 1), r: isCritter(s.kind) ? bob(s.kind, ctx, i) : Math.round((rng() - 0.5) * 22), ...(s.touch ? { hit: String(i), name: String(i + 1) } : {}) });
    return done ? [g([haloRound(0, 0, size * 0.56)], { id: `glow:${i}`, x, y }), thing] : [thing];
  });
  return finish(W, h, items, ['thing']);
}
