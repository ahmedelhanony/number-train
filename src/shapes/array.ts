/** 16. Rows and columns that can turn. Owner: SHAPES. */
import { disc, finish, g, hitBox, INK, path, range, rect } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';
import { picture } from './things';

const W = 344, FIVE = 7;
export const seat = (on: boolean): Prim[] => [
  path('M-9 11V-10C-9 -13 9 -13 9 -10V11Z', on ? COLOR.nile : COLOR.white, on ? INK : COLOR.line, 1.8), rect(-11, 2, 22, 8, 3, on ? '#3F86AE' : COLOR.white, on ? INK : COLOR.line, 1.8),
];
/** size of a cell and the place of row r, column c; a little more space after every five */
export function lattice(R: number, C: number, maxW: number, maxH: number, cap: number, five = FIVE): { cell: number; w: number; h: number; at: (r: number, c: number) => { x: number; y: number } } {
  const gap = (n: number) => (n > 6 ? Math.floor((n - 1) / 5) * five : 0), cell = Math.min(cap, (maxW - gap(C)) / Math.max(1, C), (maxH - gap(R)) / Math.max(1, R));
  const off = (i: number, n: number) => (i + 0.5) * cell + (n > 6 ? Math.floor(i / 5) * five : 0);
  return { cell, w: C * cell + gap(C), h: R * cell + gap(R), at: (r, c) => ({ x: off(c, C), y: off(r, R) }) };
}
export function array(s: ShapeStates['array'], ctx: ShapeCtx): ShapeOut {
  const kind = s.kind ?? 'dot', on = s.on ?? s.rows * s.cols, R = s.turned ? s.cols : s.rows, C = s.turned ? s.rows : s.cols;
  const l = lattice(R, C, W - 8, 288, 56), k = l.cell / 34, half = 17, items: Prim[] = []; let lit = 0;
  for (const r of range(s.rows)) for (const c of range(s.cols)) {
    const full = r * s.cols + c < on, p = s.turned ? l.at(c, s.rows - 1 - r) : l.at(r, c); if (full) lit++;
    const inner = kind === 'dot' ? [disc(0, 0, 12.5, full ? COLOR.nile : COLOR.white, full ? INK : COLOR.line, full ? 2 : 2.4)]
      : kind === 'seat' ? seat(full) : [full ? g(picture(kind, ctx, r + c)) : g(picture(kind, ctx, r + c), { o: 0.22 })];
    items.push(g([...inner, ...(s.touch ? [hitBox(-half, -half, 34, 34)] : [])], { id: `dot:${r}-${c}`, x: p.x + 4, y: p.y + 4, s: k, ...(s.touch ? { hit: `${r}-${c}`, name: `${r + 1}-${c + 1}` } : {}) }));
  }
  return finish(l.w + 8, l.h + 8, items, ['dot'], { on: lit });
}
