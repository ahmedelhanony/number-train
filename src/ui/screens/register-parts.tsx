/** Pictures of the registration: the cake with candles, two pages of a school book, the last thing a child can do. */
import { flower } from '../../art';
import type { Prim } from '../../shapes/prims';
import { COLOR } from '../../shapes/prims';
import type { Digits } from '../../types';
import { digitsOf, Equation, Pic } from '../kit';

const INK = COLOR.ink;
/** five places in front, four behind them, three at the back; the small side is on the left, as on every number path */
const SPOTS = [[5, 74, 114], [4, 95.5, 97], [3, 117, 80]].flatMap(([n, x, y]) => Array.from({ length: n! }, (_, i) => [x! + 43 * i, y!] as const));
const candle = ([x, y]: readonly [number, number], i: number, lit: boolean): Prim => ({
  k: 'g', x, y, items: [
    { k: 'rect', x: -5, y: -36, w: 10, h: 36, rx: 4, fill: [COLOR.white, COLOR.sun, '#8FD0EA'][i % 3]!, stroke: INK, sw: 2.5 }, { k: 'path', d: 'M0 -36V-42', stroke: INK, sw: 2.5 },
    ...(lit ? [{ k: 'path', d: 'M0 -62C8 -52 8 -42 0 -40C-8 -42 -8 -52 0 -62Z', fill: COLOR.sun, stroke: INK, sw: 2.5 }, { k: 'path', d: 'M0 -51C3 -47 3 -43 0 -42C-3 -43 -3 -47 0 -51Z', fill: COLOR.sunset }] as Prim[] : []),
  ],
});
export function Cake({ n, w = 300 }: { n: number; w?: number }) {
  const body: Prim[] = [
    { k: 'ellipse', cx: 160, cy: 186, rx: 156, ry: 26, fill: '#CFE3EA', stroke: INK, sw: 3 },
    { k: 'path', d: 'M20 96V168C20 202 300 202 300 168V96Z', fill: COLOR.petal, stroke: INK, sw: 3 },
    { k: 'path', d: 'M20 96V120C28 134 44 134 50 122C58 146 80 146 86 126C96 140 116 140 124 128C134 152 158 152 166 130C176 144 198 144 206 128C216 148 238 148 246 126C254 138 266 138 272 122C280 134 294 132 300 120V96Z', fill: COLOR.white, stroke: INK, sw: 3 },
    { k: 'ellipse', cx: 160, cy: 96, rx: 140, ry: 32, fill: COLOR.white, stroke: INK, sw: 3 },
  ];
  // the back row first, so the front row stands before it
  const lights = SPOTS.map((s, i) => candle(s, i, i < n)).reverse();
  return <Pic items={[...body, ...lights]} box={[0, 14, 320, 202]} w={w} />;
}

/** the same sum as it looks in the two kinds of school books */
export const BookPage = ({ digits, size = 44 }: { digits: Digits; size?: number }) => <span className="page"><Equation tokens={['8', '+', '5', '=', '13']} digits={digits} size={size} /></span>;

const at = (x: number, y: number, items: Prim[], s = 1): Prim => ({ k: 'g', x, y, s, items });
const sign = (x: number, y: number, t: string, size = 30, fill: string = INK): Prim => ({ k: 'text', x, y, t, size, font: 'num', fill });
const riders = (list: [number, number][], fill: string): Prim[] => list.map(([cx, cy]) => ({ k: 'circle', cx, cy, r: 5.5, fill, stroke: INK, sw: 2 }));
/** 1 counting, 2 small sums, 3 bigger sums, 4 columns, 5 multiplying, 6 dividing. Drawn, because the child may not read. */
export function LastPicture({ n, digits, w = 132 }: { n: number; digits: Digits; w?: number }) {
  const d = (x: string) => digitsOf(x, digits), rtl = digits === 'arab';
  /** places from the reading side */
  const row = (parts: [number, string][]): Prim[] => parts.map(([x, s]) => sign(rtl ? 132 - x : x, 28, d(s), 34));
  const pictures: Record<number, Prim[]> = {
    1: [0, 1, 2].flatMap((i) => [at(24 + 42 * i, 15, flower(i as 0), 0.95), sign(24 + 42 * i, 44, d(String(i + 1)), 28)]),
    2: [at(18, 27, flower(0), 0.95), at(42, 27, flower(0), 0.95), sign(66, 27, '+', 28), at(90, 27, flower(1), 0.95), at(114, 27, flower(1), 0.95)],
    3: row([[26, '47'], [66, '+'], [106, '38']]),
    4: [sign(74, 13, d('47'), 28), sign(74, 38, d('38'), 28), sign(40, 38, '+', 28), { k: 'path', d: 'M30 54H98', stroke: INK, sw: 3 }],
    5: [...row([[20, '3'], [44, '×'], [66, '4']]), ...riders([0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((c): [number, number] => [(rtl ? 8 : 88) + 12 * c, 14 + 14 * r])), COLOR.nile)],
    6: [...[0, 1, 2].flatMap((g): Prim[] => [{ k: 'circle', cx: 24 + 42 * g, cy: 28, r: 18, fill: COLOR.white, stroke: INK, sw: 2.5 }, ...riders([[18 + 42 * g, 22], [30 + 42 * g, 22], [18 + 42 * g, 34], [30 + 42 * g, 34]], COLOR.sunset)])],
  };
  return <Pic items={pictures[n] ?? []} box={[0, 0, 132, 56]} w={w} />;
}
