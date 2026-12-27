/** 15. Column sums: ones on the right in every variant, every place in its colour. Owner: SHAPES. */
import { again, clamp, disc, finish, g, halo, hitBox, INK, line, num, numFit, PALE, range, rect, show, text } from './kit';
import { placeIcon } from './icons';
import { COLOR, placeColor, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const ICONS = 24, SMALL = 30, OP = 34;
/** a digit, or an empty box for null, "", "?" and "_" */
const blank = (v: string | null | undefined): boolean => v === null || v === '' || v === '?' || v === '_';

export function column(s: ShapeStates['column'], ctx: ShapeCtx): ShapeOut {
  const rows = s.rows.map((r) => [...String(r)].reverse()), middle = s.middle ?? [];
  const n = Math.max(1, ...rows.map((r) => r.length), ...middle.map((m) => m.length), s.result.length, s.carry?.length ?? 0, s.broken?.length ?? 0);
  const tight = middle.length > 1, rh = tight ? 38 : 46, cw = clamp((340 - OP) / n, 27, 50), z = Math.min(tight ? 34 : 40, cw * 0.98), w = Math.max(150, OP + n * cw + 8);
  const x = (i: number) => w - 4 - cw * (i + 0.5), top = ICONS + SMALL, y = (r: number) => top + rh * (r + 0.5);
  const line1 = top + rh * rows.length + 4, yM = (r: number) => line1 + 4 + rh * (r + 0.5), line2 = line1 + 4 + rh * middle.length + 4, yR = (middle.length ? line2 : line1) + 5 + (rh + 2) / 2;
  const back: Prim[] = [], items: Prim[] = []; let given = 0, written = 0;
  if (s.glow?.startsWith('col')) { const i = Number(s.glow.slice(3)); back.push(g([rect(-cw / 2 + 1, 2, cw - 2, yR + rh / 2, 12, PALE.sun, INK, 3)], { id: 'glow:col', x: x(i) })); }
  for (const i of range(n)) items.push(placeIcon(i, x(i), ICONS / 2 + 2, Math.min(1, cw / 26)));
  const cell = (id: string, i: number, cy: number, h: number, inner: Prim[], born?: [number, number]): void => {
    if (s.glow === id) back.push(g([halo(-cw / 2 + 1, -h / 2 + 1, cw - 2, h - 2, 10)], { id: `glow:${id}`, x: x(i), y: cy }));
    if (s.wrong === id) back.push(g([rect(-cw / 2 + 1, -h / 2 + 1, cw - 2, h - 2, 10, '#F6E9DD', COLOR.retry, 3)], { id: `wrong:${id}`, x: x(i), y: cy }));
    items.push(g([...inner, ...(s.wrong === id ? [again(cw / 2 - 3, -h / 2 + 4, 0.8)] : []), ...(s.touch ? [hitBox(-cw / 2, -h / 2, cw, h)] : [])], { id: `cell:${id}`, x: x(i), y: cy, ...(s.touch ? { hit: id } : {}), ...(born ? { born } : {}) }));
  };
  const digit = (id: string, v: string | null, i: number): Prim[] =>
    blank(v) ? [rect(-cw / 2 + 4, -rh / 2 + 4, cw - 8, rh - 8, 9, COLOR.white, s.glow === id ? INK : COLOR.nile, s.glow === id ? 3 : 2.5, { dash: [6, 5] })] : [num(v!, 0, 0, z, ctx, s.wrong === id ? COLOR.retry : placeColor(i))];
  const small = (id: string, v: string | null, i: number, fill: string): void => {
    if (v === null) return;
    const b = Math.min(cw - 4, v.length > 1 ? 34 : 27);
    cell(id, i, ICONS + SMALL / 2, SMALL, [v === '' ? rect(-b / 2, -12, b, 25, 8, COLOR.white, COLOR.nile, 2, { dash: [4, 4] }) : v.length > 1 ? rect(-b / 2, -13, b, 26, 9, fill, INK, 2) : disc(0, 0, 13, fill, INK, 2), ...(v === '' ? [] : [num(v, 0, 0, numFit(v, b - 4, 22, ctx), ctx)])], id[0] === 'c' && i ? [x(i - 1), yR] : undefined); // the carried ten comes up from the place before
  };
  range(n).forEach((i) => { const v = s.carry?.[i]; if (v !== null && v !== undefined) small(`c${i}`, String(v), i, COLOR.sun); });
  range(n).forEach((i) => small(`b${i}`, s.broken?.[i] ?? null, i, PALE.blue));
  rows.forEach((r, ri) => r.forEach((d, i) => {
    const gone = ri === 0 && !!s.broken?.[i];
    cell(`a${ri}-${i}`, i, y(ri), rh, [...digit(`a${ri}-${i}`, d, i), ...(gone ? [line(-z * 0.36, z * 0.3, z * 0.36, -z * 0.3, INK, 3.5)] : [])]); if (!blank(d)) given++;
  }));
  items.push(text(show(s.op, ctx), OP / 2 + 2, y(rows.length - 1), 36), line(5, line1, w - 4, line1, INK, 4));
  middle.forEach((m, mi) => m.forEach((d, i) => { cell(`m${mi}-${i}`, i, yM(mi), rh, digit(`m${mi}-${i}`, d, i)); if (!blank(d)) written++; }));
  if (middle.length) items.push(line(5, line2, w - 4, line2, INK, 4));
  if (middle.length > 1) items.push(text('+', OP / 2 + 2, yM(middle.length - 1), 32));
  s.result.forEach((d, i) => { cell(`r${i}`, i, yR, rh + 2, digit(`r${i}`, d, i)); if (!blank(d)) written++; });
  return finish(w, yR + rh / 2 + 5, [...back, ...items], [], { digit: given, written });
}
