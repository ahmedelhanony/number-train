/** 9. Empty number line: only the numbers that matter, with room for every label. Owner: SHAPES. */
import { clamp, disc, finish, g, INK, line, num, numW, range, sum } from './kit';
import { littleTrain } from './icons';
import { hop, labelW, levels } from './line';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 350, Z = 24, SIDE = 26;

/** places in true proportion, but never closer than their labels need */
export function spread(values: number[], width: number, need: (i: number) => number): number[] {
  const d = values.slice(1).map((v, i) => v - values[i]!), min = d.map((_, i) => need(i));
  const squeeze = Math.min(1, width / Math.max(1, sum(min)));
  let lo = 0, hi = width / Math.max(1e-9, Math.min(...d.filter((v) => v > 0), 1));
  const total = (k: number) => sum(d.map((v, i) => Math.max(min[i]! * squeeze, v * k)));
  for (const _ of range(60)) { const k = (lo + hi) / 2; if (total(k) > width) hi = k; else lo = k; }
  const out = [0]; d.forEach((v, i) => out.push(out[i]! + Math.max(min[i]! * squeeze, v * lo))); return out;
}

export function openLine(s: ShapeStates['openLine'], ctx: ShapeCtx): ShapeOut {
  const shown = Math.min(s.jumps.length, s.shown ?? s.jumps.length), values = [...new Set([...s.points, ...s.jumps.flatMap((j) => [j.from, j.to])])].sort((a, b) => a - b);
  const lw = (v: number) => numW(v, Z, ctx), ml = Math.max(SIDE, lw(values[0] ?? 0) / 2 + 4), mr = Math.max(SIDE + 6, lw(values[values.length - 1] ?? 0) / 2 + 10);
  const label = (a: number, b: number) => Math.max(0, ...s.jumps.filter((j) => Math.min(j.from, j.to) === a && Math.max(j.from, j.to) === b).map((j) => labelW(j.label, ctx) + 4));
  const xs = spread(values, W - ml - mr, (i) => Math.max((lw(values[i]!) + lw(values[i + 1]!)) / 2 + 12, label(values[i]!, values[i + 1]!), 40));
  const x = (v: number) => (values.length === 1 ? W / 2 : ml + xs[values.indexOf(v)]!);
  const up = s.jumps.map((j) => clamp(20 + Math.abs(x(j.to) - x(j.from)) * 0.24, 28, 62));
  const lv = levels(s.jumps.map((j, i) => ({ x: (x(j.from) + x(j.to)) / 2, w: labelW(j.label, ctx), up: up[i]! })));
  const y = Math.max(44, ...s.jumps.map((j, i) => up[i]! + (j.label ? 31 + lv[i]! * 24 : 8))) + 4;
  const seen = new Set([...s.points, ...s.jumps.slice(0, 1).map((j) => j.from), ...s.jumps.slice(0, shown).flatMap((j) => [j.from, j.to])]);
  const items: Prim[] = [line(6, y, W - 6, y, INK, 4.5)];
  s.jumps.slice(0, shown).forEach((j, i) => items.push(g(hop(x(j.from), x(j.to), y - 6, up[i]!, j.label, ctx, lv[i]).items, { id: `jump:${i}` })));
  for (const v of values) if (seen.has(v)) items.push(g([disc(0, 0, 7, COLOR.white, INK, 3.5), num(v, 0, 27, Z, ctx)], { id: `point:${v}`, x: x(v), y }));
  const here = shown ? s.jumps[shown - 1]!.to : s.jumps[0]?.from;
  if (here !== undefined) items.push(g(littleTrain(), { id: 'train:0', x: clamp(x(here), 24, W - 24), y: y - 7, s: 0.92 }));
  return finish(W, y + 46, items, ['jump', 'point']);
}
