/** A digit being written: pale way, dotted middle, green start, and the line that grows. Owner: SHAPES. */
import { toLatn } from '../engine/digits';
import { clamp, disc, finish, g, INK, PALE, path, r2, sum } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';
import { strokePoints, type Pt } from './strokes';

const TALL = 190, PAD = 28;
const len = (p: readonly Pt[]): number => sum(p.slice(1).map((q, i) => Math.hypot(q[0] - p[i]![0], q[1] - p[i]![1])));
const draw = (p: readonly Pt[]): string => p.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join('');
/** the first part of a line, up to a length */
export function part(p: readonly Pt[], length: number): Pt[] {
  const out: Pt[] = [p[0]!]; let left = length;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1]!, b = p[i]!, d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d >= left) { const t = d ? left / d : 0; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); return out; }
    out.push(b); left -= d;
  }
  return out;
}
export function digit(s: ShapeStates['digit'], ctx: ShapeCtx): ShapeOut {
  const raw = [...toLatn(s.d)].map((c) => strokePoints(c, ctx.digits)); let x0 = PAD; const all: Pt[][] = [];
  for (const d of raw) { const right = Math.max(...d.flat().map((p) => p[0])); all.push(...d.map((st) => st.map(([x, y]): Pt => [x0 + x * TALL, PAD - 6 + y * TALL]))); x0 += right * TALL + 40; }
  const w = Math.max(130, x0 - 40 + PAD), shift = (w - (x0 - 40 + PAD)) / 2, lines = all.map((st) => st.map(([x, y]): Pt => [x + shift, y])), lengths = lines.map(len), total = sum(lengths);
  const items: Prim[] = [g(lines.map((l) => path(draw(l), 'none', PALE.steel, 34)), { id: 'way:0' }), g(lines.map((l) => path(draw(l), 'none', COLOR.white, 4, { dash: [1, 12] })), { id: 'dots:0' })];
  let left = clamp(s.progress, 0, 1) * total, written = 0; const ink: Prim[] = []; let tip: Pt | null = null;
  lines.forEach((l, i) => { if (left <= 0) return; const p = part(l, Math.min(left, lengths[i]!)); ink.push(path(draw(p), 'none', COLOR.nile, 24)); tip = p[p.length - 1]!; if (left >= lengths[i]! - 1e-6) written++; left -= lengths[i]!; });
  items.push(g(ink, { id: 'ink:0' }));
  if (s.progress <= 0) items.push(g([disc(0, 0, 13, COLOR.leaf, INK, 2.5)], { id: 'start:0', x: lines[0]?.[0]?.[0] ?? 0, y: lines[0]?.[0]?.[1] ?? 0 }));
  else if (tip && s.progress < 1) items.push(g([disc(0, 0, 13, COLOR.sun, INK, 2.5)], { id: 'start:0', x: tip[0], y: tip[1] }));
  return finish(w, TALL + PAD * 2 - 12, items, [], { stroke: lines.length, written });
}
