/** The nine places of the garden as small pictures, 64 x 64 around the centre. */
import { critter, flower } from '../../art';
import type { Prim } from '../../shapes/prims';
import type { StageId } from '../../types';
import { C, E, F, G, INK, L, P, R, TINT as T } from './train-map/draw';

const row = (n: number, y: number, x0: number, dx: number, s: number, look: (i: number) => number = () => 0): Prim[] => Array.from({ length: n }, (_, i) => G(x0 + i * dx, y, flower(look(i) as 0), s));
const soil = (x: number, y: number, w: number, h: number): Prim => R(x, y, w, h, '#7A4B2E', 5, 2.4);
export const PLACES: Record<StageId, () => Prim[]> = {
  'g-1': () => [P('M-26 26V-6A26 26 0 0 1 26 -6V26H14V-4A14 14 0 0 0 -14 -4V26Z', T.brick, 2.6), L('M-14 26V-2M-5 26V-12M5 26V-12M14 26V-2M-14 8H14', T.nile, 3.4), G(0, -30, flower(0), 0.8)],
  'g-2': () => [soil(-28, 4, 56, 20), ...row(5, -4, -21, 10.5, 0.55, (i) => i % 3)],
  'g-3': () => [soil(-28, 12, 56, 14), ...row(5, 4, -21, 10.5, 0.55, () => 1), soil(-28, -16, 56, 14), ...row(5, -24, -21, 10.5, 0.55)],
  'g-4': () => [E(-19, 19, 12, 7, T.stone, 2.4), E(0, 8, 11, 6.5, T.stone, 2.4), E(16, -4, 10, 6, T.stone, 2.4), E(4, -16, 9, 5.5, T.stone, 2.2), E(-11, -24, 8, 5, T.stone, 2.2)],
  'g-5': () => [soil(-29, -2, 27, 26), soil(2, -2, 27, 26), ...row(2, -9, -22, 12, 0.6), ...row(2, 7, -22, 12, 0.6), ...row(2, -9, 10, 12, 0.6, () => 1), ...row(2, 7, 10, 12, 0.6, () => 1)],
  'g-6': () => [R(-21, -6, 42, 32, T.white, 2, 2.6), P('M-28 -5L0 -29L28 -5Z', T.sunset, 2.6), L('M0 -6V26', INK, 2.6), R(-15, 4, 10, 10, T.sun, 2, 2), R(5, 4, 10, 10, T.sun, 2, 2)],
  'g-7': () => [R(-5, 6, 10, 21, T.wood, 2, 2.6), P('M-24 6C-34 -10 -20 -26 -10 -22C-4 -36 18 -32 17 -20C32 -20 32 4 16 7C4 13 -14 13 -24 6Z', T.leaf, 2.6), ...[[-14, -8], [0, -18], [12, -8], [0, 0]].map(([x, y]) => C(x!, y!, 4, T.sunset, 1.9))],
  'g-8': () => [E(0, 14, 29, 13, T.water, 2.6), L('M-20 18q4 -4 8 0t8 0', T.foam, 2.4), G(2, -4, critter('duck'), 1.35)],
  'g-9': () => [P('M-28 24L-15 -20H15L28 24Z', T.crop, 2.6), L('M-19 24L-10 -20M-9 24L-5 -20M0 24V-20M9 24L5 -20M19 24L10 -20', T.leaf, 2.6), C(18, -24, 7, T.sun, 2.2), F('M0 0Z', T.leaf)],
};
/** a closed flower on its stem, the origin at its middle */
export const bud = (): Prim[] => [P('M0 -12C7 -6 8 3 4 8H-4C-8 3 -7 -6 0 -12Z', T.petal, 1.9), P('M-7 4C-3 4 -1 6 0 9C1 6 3 4 7 4C7 11 3 13 0 13C-3 13 -7 11 -7 4Z', T.leaf, 1.9)];
