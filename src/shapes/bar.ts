/** 12. Story bar: a whole and its parts, a difference, times as many, equal shares. Owner: SHAPES. */
import type { BiText } from '../types';
import { ask, finish, g, hitBox, INK, num, numW, PALE, path, range, rect, sum, text } from './kit';
import { textW } from './metrics';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 344, BAR = 56, Z = 30;
const FILL = [PALE.blue, PALE.sun, PALE.green, PALE.sunset, PALE.lilac, PALE.red];

/** proportional widths that never get under what the text needs */
export function shares(values: number[], need: number[], width: number): number[] {
  const all = sum(need); if (all >= width) return need.map((n) => (n * width) / all);
  let lo = 0, hi = width / Math.max(1e-9, Math.min(...values.filter((v) => v > 0), 1));
  const total = (k: number) => sum(values.map((v, i) => Math.max(need[i]!, v * k)));
  for (const _ of range(60)) { const k = (lo + hi) / 2; if (total(k) > width) hi = k; else lo = k; }
  const out = values.map((v, i) => Math.max(need[i]!, v * lo)), rest = (width - sum(out)) / out.length;
  return out.map((v) => v + rest);
}
const brace = (x1: number, x2: number, y: number, up: boolean): Prim => { const d = up ? -1 : 1, m = (x1 + x2) / 2; return path(`M${x1} ${y}Q${x1} ${y + 9 * d} ${x1 + 9} ${y + 9 * d}H${m - 8}Q${m} ${y + 9 * d} ${m} ${y + 17 * d}Q${m} ${y + 9 * d} ${m + 8} ${y + 9 * d}H${x2 - 9}Q${x2} ${y + 9 * d} ${x2} ${y}`, 'none', INK, 3); };

export function bar(s: ShapeStates['bar'], ctx: ShapeCtx): ShapeOut {
  const word = (l?: BiText) => l?.[ctx.lang] ?? '', lw = (l?: BiText) => (l ? textW(word(l), 20, 'body') + 8 : 0);
  const known = sum(s.parts.map((p) => p.v ?? 0)), open = s.parts.filter((p) => p.v === null).length;
  const guess = open ? Math.max(1, s.whole !== null && s.kind !== 'compare' ? (s.whole - known) / open : s.diff ? Math.abs((s.parts.find((p) => p.v !== null)?.v ?? 10) - s.diff) : known / Math.max(1, s.parts.length - open) || 1) : 1;
  const v = (i: number) => s.parts[i]!.v ?? guess, need = (i: number) => Math.max(38, (s.parts[i]!.v === null ? 34 : numW(s.parts[i]!.v!, Z, ctx)) + 16, lw(s.parts[i]!.label));
  const items: Prim[] = [], value = (x: number, y: number, n: number | null | undefined, asked: boolean): Prim[] =>
    n === null || n === undefined ? [rect(x - 19, y - 20, 38, 40, 10, asked ? COLOR.sun : COLOR.white, asked ? INK : COLOR.nile, 3, asked ? {} : { dash: [6, 5] }), text(ask(ctx), x, y, 28)]
      : [...(asked ? [rect(x - numW(n, Z, ctx) / 2 - 8, y - 20, numW(n, Z, ctx) + 16, 40, 10, COLOR.sun, INK, 3)] : []), num(n, x, y, Z, ctx)];
  const part = (i: number, x: number, y: number, w: number, fill: string): void => {
    items.push(g([rect(-w / 2, -BAR / 2, w, BAR, 6, fill, INK, s.ask === i ? 4.5 : 2.5), ...value(0, 0, s.parts[i]!.v, s.ask === i), hitBox(-w / 2, -BAR / 2, w, BAR)], { id: `part:${i}`, x: x + w / 2, y, hit: `part-${i}` }));
  };
  const whole = (x: number, y: number): void => { items.push(g([...value(0, 0, s.whole, s.ask === 'whole'), hitBox(-40, -22, 80, 44)], { id: 'whole:0', x, y, hit: 'whole' })); };
  const label = (i: number, x: number, y: number, anchor: 'start' | 'middle' = 'middle'): void => {
    const l = s.parts[i]!.label; if (!l) return; const t = word(l), w = textW(t, 20, 'body');
    items.push(g([text(t, anchor === 'middle' ? 0 : w / 2, 0, 20, INK, 'body')], { id: `label:${i}`, x, y }));
  };
  if (s.kind === 'parts' || s.kind === 'equal') {
    const n = s.parts.length, w = s.kind === 'equal' ? s.parts.map(() => (W - 8) / n) : shares(range(n).map(v), range(n).map(need), W - 8), names = s.parts.some((p) => p.label); let x = 4;
    whole(W / 2, 23); items.push(brace(4, W - 4, 66, true));
    for (const i of range(n)) { part(i, x, 70 + BAR / 2, w[i]!, s.kind === 'equal' ? PALE.blue : FILL[i % 6]!); label(i, x + w[i]! / 2, 70 + BAR + 17); x += w[i]!; }
    return finish(W, 70 + BAR + (names ? 34 : 5), items, ['part']);
  }
  const names = Math.max(0, ...s.parts.map((p) => lw(p.label))), side = names > 110 ? 0 : names, top = names > 110 ? 26 : 4, room = W - side - 8, x0 = side + 4;
  const tag = (i: number, y: number) => (side ? label(i, x0 - 6 - textW(word(s.parts[i]!.label), 20, 'body') / 2, y) : label(i, x0, y - BAR / 2 - 13, 'start'));
  if (s.kind === 'times') {
    const n = Math.max(1, s.parts.length - 1), extra = s.diff !== undefined, ew = extra ? Math.max(42, (s.diff === null || s.diff === undefined ? 34 : numW(s.diff, Z, ctx)) + 14) : 0, u = Math.min(96, (room - ew) / n), y1 = top + BAR / 2, y2 = y1 + BAR + 18 + (top > 4 ? 22 : 0), end = x0 + n * u + ew;
    part(0, x0, y1, u, PALE.sun); tag(0, y1); if (s.parts[1]) tag(1, y2);
    for (const i of range(s.parts.length - 1)) part(i + 1, x0 + i * u, y2, u, PALE.blue);
    if (extra) items.push(g([rect(-ew / 2, -BAR / 2, ew, BAR, 6, PALE.sunset, INK, s.ask === 'diff' ? 4.5 : 2.5), ...value(0, 0, s.diff, s.ask === 'diff'), hitBox(-ew / 2, -BAR / 2, ew, BAR)], { id: 'diff:0', x: end - ew / 2, y: y2, hit: 'diff' }));
    items.push(brace(x0, end, y2 + BAR / 2 + 4, false)); whole((x0 + end) / 2, y2 + BAR / 2 + 44);
    return finish(W, y2 + BAR / 2 + 68, items, ['part']);
  }
  // two unknown numbers still show a longer and a shorter bar, the first one longer
  const unknown = v(0) === v(1) && s.parts.some((p) => p.v === null), small = v(0) < v(1) || (v(0) === v(1) && !unknown) ? 0 : 1, long = 1 - small, dw = Math.max(48, (s.diff ? numW(s.diff, Z, ctx) : 34) + 16), most = Math.max(v(0), v(1), 1), low = Math.min(v(0), v(1)) * (unknown ? 0.62 : 1);
  const same = v(0) === v(1) && !unknown, sw = same ? room : Math.min(room - dw, Math.max(need(small), (low / most) * room)), wide = [0, 0]; wide[small] = sw; wide[long] = room;
  const gapY = 14 + (top > 4 ? 22 : 0), yy = [top + BAR / 2, top + BAR * 1.5 + gapY];
  for (const i of [0, 1]) { part(i, x0, yy[i]!, wide[i]!, FILL[i]!); tag(i, yy[i]!); }
  if (!same) items.push(g([rect(-(room - sw) / 2 + 2, -BAR / 2 + 3, room - sw - 4, BAR - 6, 6, 'none', COLOR.sunset, 3, { dash: [7, 6] }), ...value(0, 0, s.diff, s.ask === 'diff'), hitBox(-(room - sw) / 2, -BAR / 2, room - sw, BAR)], { id: 'diff:0', x: x0 + sw + (room - sw) / 2, y: yy[small]!, hit: 'diff' }));
  let h = yy[1]! + BAR / 2 + 5;
  if (s.whole !== null || s.ask === 'whole') { items.push(brace(x0, x0 + room, h - 1, false)); whole(x0 + room / 2, h + 38); h += 62; }
  return finish(W, h, items, ['part']);
}
