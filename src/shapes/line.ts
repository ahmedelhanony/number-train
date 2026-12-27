/** 8. Number line with ticks, the small side on the left in every variant. Owner: SHAPES. */
import { clamp, finish, g, hitBox, INK, line, num, numW, path, range, rect, row, split, sum } from './kit';
import { littleTrain } from './icons';
import { arrow } from './path';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 350, Z = 20;
export interface Arc { items: Prim[]; top: number }
/** one jump with its label in a white pill; `level` lifts the label when it would touch the one before */
export function hop(x1: number, x2: number, y: number, up: number, label: string | undefined, ctx: ShapeCtx, level = 0): Arc {
  const c = x2 >= x1 ? COLOR.nile : COLOR.sunset, d = (x2 - x1) * 0.12, items: Prim[] = [path(`M${x1.toFixed(1)} ${y}C${(x1 + d).toFixed(1)} ${(y - up * 1.32).toFixed(1)} ${(x2 - d).toFixed(1)} ${(y - up * 1.32).toFixed(1)} ${x2.toFixed(1)} ${y - 8}`, 'none', c, 4), arrow(x2, y - 1, 0, c, 0.95)];
  if (!label) return { items, top: y - up };
  const half = labelW(label, ctx) / 2 + 2, cx = clamp((x1 + x2) / 2, half, W - half), r = row(split(label), cx, y - up - 15 - level * 24, 22, ctx, { gap: 0.06 });
  items.push(rect(cx - r.w / 2 - 6, y - up - 28 - level * 24, r.w + 12, 26, 9, COLOR.white, c, 2), ...r.items);
  return { items, top: y - up - 29 - level * 24 };
}
/** levels for labels so that none touches its neighbour */
export function levels(boxes: { x: number; w: number; up: number }[]): number[] {
  const out: number[] = [];
  boxes.forEach((b, i) => {
    let l = 0; const hit = () => out.some((m, j) => { const q = boxes[j]!; return Math.abs(q.x - b.x) < (q.w + b.w) / 2 + 3 && Math.abs(q.up + m * 24 - b.up - l * 24) < 28; });
    while (hit()) l++; out[i] = l;
  });
  return out;
}
export const labelW = (label: string | undefined, ctx: ShapeCtx): number => (label ? sum(split(label).map((t) => numW(t, 22, ctx))) + 14 : 0);

export function numberLine(s: ShapeStates['line'], ctx: ShapeCtx): ShapeOut {
  const span = Math.max(1e-9, s.to - s.from), n = Math.round(span / s.step), ml = Math.max(20, numW(s.from, Z, ctx) / 2 + 3), mr = Math.max(24, numW(s.to, Z, ctx) / 2 + 3);
  const x = (v: number) => ml + ((v - s.from) / span) * (W - ml - mr), all = range(n + 1).map((i) => s.from + i * s.step), px = (W - ml - mr) / Math.max(1, n);
  const jumps = s.jumps ?? [], up = jumps.map((j) => clamp(18 + Math.abs(x(j.to) - x(j.from)) * 0.2, 24, 56));
  const lv = levels(jumps.map((j, i) => ({ x: (x(j.from) + x(j.to)) / 2, w: labelW(j.label, ctx), up: up[i]! })));
  const above = Math.max(s.mark?.length ? 42 : 12, s.at !== undefined ? 40 : 0, ...jumps.map((j, i) => up[i]! + (j.label ? 31 + lv[i]! * 24 : 6))), y = above + 4;
  const items: Prim[] = [], must = new Set([s.from, s.to]), marks = new Set(s.mark ?? []);
  if (s.range) items.push(g([rect(0, -9, x(s.range[1]) - x(s.range[0]), 18, 9, COLOR.sun, INK, 2.5)], { id: 'range:0', x: x(s.range[0]), y }));
  items.push(line(ml - 12, y, W - 10, y, INK, 4.5), path(`M${W - 15} ${y - 7}L${W - 6} ${y}L${W - 15} ${y + 7}`, 'none', INK, 4));
  const thin = [1, 2, 5, 10, 20, 50, 100].find((k) => px * k >= 4.5) ?? 100;
  all.forEach((v, i) => { if (i % thin === 0 || i === n) { const long = Math.round(v / s.step) % 5 === 0 || n <= 12; items.push(g([line(0, long ? -9 : -6, 0, long ? 9 : 6, INK, long ? 3 : 2)], { id: `tick:${v}`, x: x(v), y })); } });
  const stride = [1, 2, 5, 10, 20, 50, 100].find((k) => { const shown = all.filter((v) => Math.round(v / s.step) % k === 0); return shown.every((v, i) => i === 0 || x(v) - x(shown[i - 1]!) >= (numW(v, Z, ctx) + numW(shown[i - 1]!, Z, ctx)) / 2 + 2.5); }) ?? 100;
  // the ends keep their labels; a marked number moves above the line when there is no room for it below
  const free = (list: number[], v: number) => list.every((o) => Math.abs(x(o) - x(v)) >= (numW(o, Z, ctx) + numW(v, Z, ctx)) / 2 + (marks.has(o) || marks.has(v) ? 11 : 2));
  const put: number[] = s.labels === 'none' ? [] : [...must].filter((v) => !marks.has(v)), high: number[] = [];
  for (const v of marks) if (free(put, v)) put.push(v); else if (free(high, v)) high.push(v);
  if (s.labels === 'all') for (const v of all) if (Math.round(v / s.step) % stride === 0 && !put.includes(v) && !high.includes(v) && free(put, v)) put.push(v);
  for (const v of [...put, ...high]) {
    const w = numW(v, Z, ctx), px2 = clamp(x(v), w / 2 + 8, W - w / 2 - 8), up2 = high.includes(v);
    items.push(g([...(marks.has(v) ? [rect(-w / 2 - 5, -14, w + 10, 28, 9, COLOR.sun, INK, 2.5)] : []), num(v, 0, 0, Z, ctx)], { id: `label:${v}`, x: marks.has(v) ? px2 : x(v), y: up2 ? y - 27 : y + 27 }));
    if (marks.has(v)) items.push(g([path(up2 ? 'M-6 -13H6L0 -2Z' : 'M-6 14H6L0 4Z', COLOR.sunset, INK, 2)], { id: `mark:${v}`, x: x(v), y }));
  }
  jumps.forEach((j, i) => items.push(g(hop(x(j.from), x(j.to), y - 4, up[i]!, j.label, ctx, lv[i]).items, { id: `jump:${i}` })));
  if (s.at !== undefined) items.push(g(littleTrain(), { id: 'train:0', x: clamp(x(s.at), 24, W - 24), y: y - 3 }));
  if (s.touch) { const bw = clamp(px, 14, 56); for (const v of all) items.push(g([hitBox(-bw / 2, -24, bw, 68)], { id: `touch:${v}`, x: x(v), y, hit: String(v) })); }
  return finish(W, y + 46, items, ['jump', 'mark'], { tick: n + 1 });
}
