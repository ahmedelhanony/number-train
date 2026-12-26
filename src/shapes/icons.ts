/** Rider, wagon, train and station as small signs and as pictures. Owner: SHAPES. */
import { disc, g, INK, line, path, range, rect } from './kit';
import { COLOR, placeColor, type Prim } from './prims';

/** the sign of a place, about 20 x 18 around the centre: 0 rider, 1 wagon, 2 train, and again in every group of three */
export function placeIcon(place: number, x: number, y: number, s = 1): Prim {
  const c = placeColor(place), kind = place % 3;
  const items = kind === 0
    ? [path('M-6.5 8.5C-6.5 -0.5 6.5 -0.5 6.5 8.5Z', c), disc(0, -4.2, 4.2, c)]
    : kind === 1
      ? [rect(-10, -7, 20, 11.5, 3, c), ...[-6, 0, 6].map((dx) => rect(dx - 1.8, -4, 3.6, 4, 1, COLOR.white)), disc(-5.5, 6, 2.6, c), disc(5.5, 6, 2.6, c)]
      : [path('M-11 4.5V-3.5H1V-8.5H8V-3.5C10.5 -3.5 11.5 0 11.5 4.5Z', c), rect(-10, -8, 4, 5, 1, c), rect(3, -6.3, 3, 3, 0.8, COLOR.white), disc(-6.5, 6.2, 2.7, c), disc(0, 6.2, 2.7, c), disc(6.5, 6.2, 2.7, c)];
  return g(items, { x, y, s });
}

const wheel = (x: number, r = 3.6): Prim => disc(x, -r, r, INK);
/** a full wagon, 48 x 28, standing on y = 0: ten heads in two rows of five */
export const wagonPic = (): Prim[] => [
  line(-24, -7, 24, -7, INK, 2.2), wheel(-13), wheel(13),
  rect(-22.5, -27, 45, 21, 5, COLOR.nile, INK, 2),
  ...range(10).map((i) => disc(-15 + (i % 5) * 7.5, i < 5 ? -21 : -12.5, 2.7, COLOR.sun)),
];
/** ten wagons and their engine, 56 x 30, standing on y = 0 */
export const trainPic = (): Prim[] => [
  wheel(-21), wheel(-10), wheel(8), wheel(20),
  rect(-27, -25, 34, 19, 4, COLOR.hundreds, INK, 2),
  ...range(10).map((i) => rect(-24 + (i % 5) * 6, i < 5 ? -22 : -14, 4, 5, 1, COLOR.white)),
  path('M8 -6V-28H18V-18C24 -18 27 -13 27 -6Z', COLOR.hundreds, INK, 2), rect(10.5, -25, 5, 6, 1, COLOR.sun),
];
/** ten trains, 52 x 46, standing on y = 0 */
export const stationPic = (): Prim[] => [
  rect(-23, -26, 46, 26, 2, COLOR.leaf, INK, 2), path('M-26 -25L0 -44L26 -25Z', COLOR.sun, INK, 2),
  disc(0, -31, 4.6, COLOR.white, INK, 1.6), path('M-6 0V-10A6 6 0 0 1 6 -10V0Z', COLOR.white, INK, 1.6),
  rect(-18, -18, 7, 8, 1.5, COLOR.white), rect(11, -18, 7, 8, 1.5, COLOR.white),
];
/** the little engine that rides on number lines, 44 x 34, standing on y = 0 */
export const littleTrain = (): Prim[] => [
  disc(-11, -4.5, 4.5, INK), disc(1, -4.5, 4.5, INK), disc(13, -4.5, 4.5, INK),
  path('M-20 -8V-28H-4V-20H9V-27H15V-20C19 -19 21 -15 21 -8Z', COLOR.nile, INK, 2.2), rect(-22, -31, 20, 5, 2, COLOR.sun, INK, 2), rect(-16, -23.5, 8, 7, 1.5, COLOR.white),
];
export const scissors = (x: number, y: number): Prim => g([
  line(-9, -5, 10, 5, INK, 2.6), line(-9, 5, 10, -5, INK, 2.6), disc(-12, -6.5, 4, COLOR.white, COLOR.sunset, 3), disc(-12, 6.5, 4, COLOR.white, COLOR.sunset, 3),
], { x, y });
