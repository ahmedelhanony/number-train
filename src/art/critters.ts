/** Five small animals of the garden, 30 x 30 around the centre, looking to the right. */
import type { Prim } from '../shapes/prims';
import type { CritterKind } from '../shapes/states';
import { disc, flat, group, INK, inked, line, n, oval } from './draw';

const SW = 1.5, ORANGE = '#F58A3C';
const eye = (x: number, y: number): Prim[] => [disc(x, y, 1.5, INK), disc(x - 0.4, y - 0.5, 0.5, '#FFFFFF')];

function bird(t: number): Prim[] {
  return [
    line('M-1.6 9L-2.2 13.6M2.6 8.6L2.4 13.6M-3.8 13.6L-0.6 13.6M0.8 13.6L4 13.6', 1.6, ORANGE), inked('M-7.6 1L-14 -2.6L-13.6 2.4L-11.6 3.2L-12.4 6.4L-7 6Z', '#3F8FC4', SW),
    inked('M-9.4 2C-9.4 -5 -4 -10 2.4 -10C8 -10 11.4 -6.4 11.4 -2C11.4 5.4 5.4 9.8 -0.8 9.8C-5.6 9.8 -9.2 7 -9.4 2Z', '#6FB7E9', SW),
    flat('M10.4 0C9.6 5.4 5 8.8 -0.6 8.9C-1.4 5 2 0.4 10.4 0Z', '#E4F3FC'), inked('M11 -5.2L14.1 -3L10.8 -1.4Z', '#FFC93C', SW), ...eye(6.2, -4.2),
    group(-0.4, -1.6, [inked('M2.4 -1.6C1.6 5 -4 7.4 -8.4 6.4C-8.6 1.6 -4.8 -3 2.4 -1.6Z', '#3F8FC4', SW)], n(Math.sin(t / 110) * 13)), line('M1.4 -9.6C1 -11.6 2 -13 3.6 -13.6', 1.6),
  ];
}
function duck(t: number): Prim[] {
  const step = Math.sin(t / 170) * 9;
  return [
    group(-2, 10, [line('M0 0L0 3.5L3 3.5', 2, ORANGE)], n(step)), group(3.4, 10, [line('M0 0L0 3.5L3 3.5', 2, ORANGE)], n(-step)),
    inked('M7.6 -12.4C9.6 -12.6 11.2 -11 13.2 -10.2C14.6 -9.4 14.4 -6.6 12.8 -5.8C11 -5.2 9 -5.4 7.2 -6Z', ORANGE, 1.3), inked('M-14 0.4C-11.2 2.4 -8.2 0.8 -4.8 0.6C-1.2 0.4 0.4 -1.6 0 -4.6C-1 -9.8 1.6 -13.8 5 -13.6C8.8 -13.4 10.2 -9.6 9.2 -5.8C8.6 -3.6 8.8 -1.4 9.4 1.4C10.2 7.8 5.6 11 -0.6 11C-8.4 11 -13.8 7.4 -14 0.4Z', '#FFD24D', SW),
    flat('M-6.6 9.4C-0.6 11.4 7.8 9.4 8.8 3.6C4.8 7.6 -0.6 9.4 -6.6 9.4Z', '#F2B32E'), ...eye(5, -10),
    group(-1, 3.4, [inked('M4 -1.4C2.6 3.8 -3.6 4.8 -7.4 0.6C-4.4 -1.8 0.6 -2.6 4 -1.4Z', '#F7BE3A', SW)], n(Math.sin(t / 130) * 7)),
  ];
}
function rabbit(t: number): Prim[] {
  const fur = '#F1E6DA', wig = Math.sin(t / 300) * 4;
  const ear = (side: number): Prim => group(side * 3.4, -4, [inked('M-2.6 0C-3.8 -6 -2 -10 0 -10.2C2 -10 3.8 -6 2.6 0Z', fur, SW), flat('M-1 -0.6C-1.7 -5 -0.8 -7.8 0 -8C0.8 -7.8 1.7 -5 1 -0.6Z', '#F9B3AE')], n(side * 9 + (side > 0 ? wig : 0)));
  return [
    inked('M-7.6 13.8C-9 7.6 -5 4.6 0 4.6C5 4.6 9 7.6 7.6 13.8Z', fur, SW), inked('M-6.8 14C-7 11 -1.2 11 -1 14ZM6.8 14C7 11 1.2 11 1 14Z', '#FFFFFF', SW), ear(-1), ear(1),
    inked('M0 -6.4C5.4 -6.4 8.8 -3 8.8 1C8.8 5.4 5 7.8 0 7.8C-5 7.8 -8.8 5.4 -8.8 1C-8.8 -3 -5.4 -6.4 0 -6.4Z', fur, SW), oval(-5.6, 3.4, 1.7, 1.1, '#F9B3AE'), oval(5.6, 3.4, 1.7, 1.1, '#F9B3AE'),
    ...eye(-3.5, 0), ...eye(3.5, 0), line('M-1.7 4.6Q-0.8 5.6 0 4.4Q0.8 5.6 1.7 4.6M0 4.4L0 3', 1.2), oval(0, 2.6, 1.2, 0.8, '#E8788A'),
  ];
}
function butterfly(t: number): Prim[] {
  const k = 0.85 + 0.15 * Math.cos(t / 130), X = (v: number) => n(v * k);
  const wing = (s: number): string => `M${X(s)} -1C${X(s * 3)} -10 ${X(s * 9)} -13.6 ${X(s * 13)} -11C${X(s * 15.4)} -7 ${X(s * 11)} 1 ${X(s)} 2Z`;
  const low = (s: number): string => `M${X(s)} 1C${X(s * 7)} 0 ${X(s * 11.6)} 4 ${X(s * 10.4)} 8.4C${X(s * 9)} 12.8 ${X(s * 3)} 12 ${X(s)} 5Z`;
  return [
    inked(low(1) + low(-1), '#FFC93C', SW), inked(wing(1) + wing(-1), '#F2703D', SW), line(`M${X(8.6)} -7.6L${X(8.7)} -7.6M${X(-8.6)} -7.6L${X(-8.7)} -7.6`, 4.2, '#FFE9C9'), line(`M${X(6.6)} 6.6L${X(6.7)} 6.6M${X(-6.6)} 6.6L${X(-6.7)} 6.6`, 3, '#F2703D'),
    line('M-0.6 -6.4C-1 -10 -2.6 -12 -4.4 -12.8M0.6 -6.4C1 -10 2.6 -12 4.4 -12.8', 1.4), inked('M0 -7.4C2 -7.4 2 -4.6 1.8 0C1.6 4.4 1 8.6 0 8.6C-1 8.6 -1.6 4.4 -1.8 0C-2 -4.6 -2 -7.4 0 -7.4Z', '#7A4B2E', SW),
  ];
}
function bee(t: number): Prim[] {
  const f = Math.sin(t / 45) * 10, body = 'M-9.6 4C-9.6 -1.4 -5 -4 1 -4C7.6 -4 11.6 -0.6 11.6 4C11.6 8.4 7.4 11.2 1 11.2C-5 11.2 -9.6 9 -9.6 4Z';
  return [
    group(1.4, -2.8, [inked('M0 0C-4 -3 -5.4 -9 -1.6 -10.8C2.4 -11.6 3 -4.6 0 0Z', '#DDF1FB', SW)], n(20 + f)), group(-2, -2.8, [inked('M0 0C-5 -2 -8.4 -7.4 -5.4 -10C-1.6 -12 1.6 -5 0 0Z', '#DDF1FB', SW)], n(-10 - f)),
    line('M-9.4 4.2L-13.4 4.2', 2), flat(body, '#FFC93C'), flat('M-5.4 -2.2L-1.4 -3.8C-2.4 1 -2.4 6.6 -1.2 11L-5.2 9.6C-6.4 5.4 -6.4 1.6 -5.4 -2.2ZM1.8 -4L5.4 -3.2C4.4 1.4 4.4 6.6 5.2 10.4L1.8 11.2C0.8 6.6 0.8 1.4 1.8 -4Z', '#7A4B2E'), line(body, SW),
    line('M8 -2.6C8.4 -5.6 10 -7 12 -7.2M5.4 -3.4C5.4 -6.6 6.6 -8.4 8.4 -9', 1.4), ...eye(8.4, 2.2), line('M7.4 6Q9 7.4 10.4 5.8', 1.3),
  ];
}
const KINDS: Record<CritterKind, (t: number) => Prim[]> = { bird, duck, rabbit, butterfly, bee };
export const drawCritter = (kind: CritterKind, t: number): Prim[] => KINDS[kind](t);
