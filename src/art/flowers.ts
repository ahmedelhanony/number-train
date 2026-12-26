/** Six flower heads, 26 x 26 around the centre: different in colour and in shape. */
import type { Prim } from '../shapes/prims';
import type { FlowerKind } from '../shapes/states';
import { disc, INK, inked, line, n } from './draw';

const SW = 1.5;
/** petals in a ring as one item; `w` half width, `point` 0 = round tip, 1 = sharp tip */
function ring(k: number, inner: number, outer: number, w: number, point: number, turn = 0): string {
  let d = '';
  for (let i = 0; i < k; i++) {
    const a = turn + (i / k) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), at = (x: number, y: number) => `${n(x * c - y * s)} ${n(x * s + y * c)}`;
    const mid = inner + (outer - inner) * 0.45, side = w * (1.35 - point * 0.25), tip = w * (1 - point * 0.82);
    d += `M${at(-w * 0.4, -inner)}C${at(-side, -mid)} ${at(-tip, -outer)} ${at(0, -outer)}C${at(tip, -outer)} ${at(side, -mid)} ${at(w * 0.4, -inner)}Z`;
  }
  return d;
}
const leaves = (turn: number): Prim => inked(ring(2, 5, 12.2, 3, 0.8, turn), '#4FA66A', SW);
const FLOWERS: Prim[][] = [
  [leaves(0.9), inked(ring(8, 2, 12, 3.4, 0), '#FF8FB3', SW), disc(0, 0, 3.8, '#FFC93C', SW)],
  [leaves(2.3), inked(ring(13, 3, 12.2, 2.3, 0.9), '#FFC93C', SW), disc(0, 0, 5, '#8A5433', SW), line('M-1.8 -1.4L-1.7 -1.4M1.7 -1.2L1.8 -1.2M-0.1 1.9L0 1.9', 1.5, '#F0B56F')],
  [leaves(0.4), inked(ring(5, 1, 11.8, 5.4, 0, 0.3), '#E8513F', SW), disc(0, 0, 3.2, INK), line('M-4.8 -3.2L-6 -4M4.8 -3.2L6 -4M0 5.6L0 7M5 3.4L6 4.2M-5 3.4L-6 4.2', 1.3, '#A8322D')],
  [leaves(1.6), inked(ring(5, 1, 12.2, 5, 0.75), '#9A6BB5', SW), line(ring(5, 2, 7.4, 1.2, 1), 1, '#D9BFE8'), disc(0, 0, 3, '#FFC93C', SW)],
  [leaves(2.8), inked(ring(5, 1, 11.4, 5, 0, 0.6), '#6FB7E9', SW), disc(0, 0, 4.4, '#FFFFFF', SW), disc(0, 0, 1.9, '#FFC93C')],
  [leaves(0.2), leaves(1.7), inked(ring(6, 1.5, 12, 3.1, 0.55), '#FFFFFF', SW), disc(0, 0, 2.8, '#C6D86B', SW)],
];
export const drawFlower = (kind: FlowerKind): Prim[] => FLOWERS[kind % 6]!;
