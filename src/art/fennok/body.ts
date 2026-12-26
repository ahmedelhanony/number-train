/** Fennok's body in the 160 x 200 box: tail, legs, trunk with the blue waistcoat, arms and hands. */
import type { Prim } from '../../shapes/prims';
import { box, disc, flat, group, INK, inked, line, n, oval, type Pt } from '../draw';
import { FOX, SW } from './look';
import type { Arm, Hand } from './poses';

const ARM = 13, LEG = 16;
/** a bent tube with the same ink line on both sides */
const tube = (d: string, w: number): [Prim, Prim] => [line(d, w + SW), line(d, w - SW, FOX.fur)];

export const shadow = (rx: number, o: number): Prim => ({ ...oval(80, 194.5, rx, 4.5, INK), o } as Prim);

export function tail(r: number): Prim {
  const shape = 'M6 8C-8 15 -31 12 -41 -4C-49 -18 -47 -36 -37 -48C-35 -51 -31 -50 -30.5 -46C-29 -38 -25 -32 -19 -26C-11 -18 -3 -11 8 -9Z';
  const tip = 'M-46.5 -24C-46.5 -34 -43 -41.5 -37 -48C-35 -51 -31 -50 -30.5 -46C-29.6 -41 -28 -37.5 -25.6 -34C-30 -31.5 -32 -28 -35 -29.5C-38 -31 -39 -25 -46.5 -24Z';
  return group(64, 169, [flat(shape, FOX.fur), flat(tip, FOX.tip), line(shape, SW)], r);
}

const FOOT = 'M-10 5.5C-13 -2 -7 -6.5 0 -6.5C8 -6.5 14 -2 13 3C12.6 5.5 11 6 8 6L-7 6C-9 6 -9.6 6 -10 5.5Z';
export function legs(hop: number): Prim[] {
  const spread = hop > 5 ? 5 : 0, ground = 190.5 - hop, turn = hop > 5 ? 16 : 0;
  return [-1, 1].flatMap((side): Prim[] => {
    const hx = 80 + side * 11, fx = 80 + side * (15 + spread), hip = 172 - hop;
    const flip = side === 1 ? FOOT : FOOT.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x: string, y: string) => `${-Number(x)} ${y}`);
    return [...tube(`M${hx} ${hip}L${fx - side * 2} ${ground - 3}`, LEG), group(fx, ground, [inked(flip, FOX.cream, SW), line(side === 1 ? 'M4.5 1L4.5 5M9 1L9 4.5' : 'M-4.5 1L-4.5 5M-9 1L-9 4.5', 2)], side * turn)];
  });
}

export function trunk(): Prim[] {
  const right = 'M88 124C94 126 99 132 102 142C105 151 106 160 105.5 167.5C100 171.5 94 173 88 172.5C86 160 84.5 142 88 124Z';
  const left = 'M72 124C66 126 61 132 58 142C55 151 54 160 54.5 167.5C60 171.5 66 173 72 172.5C74 160 75.5 142 72 124Z';
  return [
    inked('M80 122C94 122 101 134 104 147C107 160 107 172 98 178C92 182 68 182 62 178C53 172 53 160 56 147C59 134 66 122 80 122Z', FOX.fur, SW),
    flat('M80 124C87 124 91 134 92 148C93 162 90 174 80 174C70 174 67 162 68 148C69 134 73 124 80 124Z', FOX.cream),
    inked(right + left, FOX.vest, SW), disc(92.5, 149, 2.3, FOX.band), disc(93, 159.5, 2.3, FOX.band),
  ];
}

const HANDS: Record<Hand, { d: string; lines?: string }> = {
  paw: { d: 'M-7 3C-9.5 -4 -7.5 -11.5 0 -12C7.5 -11.5 9.5 -4 7 3C5 7 -5 7 -7 3Z', lines: 'M-2.4 -11L-2.2 -7.2M2.4 -11L2.2 -7.2' },
  open: { d: 'M-6 4C-9 0 -10.5 -5 -11 -8.5C-11.5 -13.5 -6 -14.5 -4.8 -10.5C-5 -14 -4 -18 0 -18C4 -18 5 -14 4.8 -10.5C6 -14.5 11.5 -13.5 11 -8.5C10.5 -5 9 0 6 4C4 7 -4 7 -6 4Z' },
  point: { d: 'M-7 3C-9.5 -2 -9 -9 -4 -10C-3 -10.3 -2.6 -10.5 -2.5 -11.5L-2.8 -20C-2.8 -24.6 3.8 -24.6 3.8 -20L4 -9.5C8 -8.5 9 -2 7 3C5 7 -5 7 -7 3Z', lines: 'M-6.6 -4.4Q-3.4 -5.6 -1.8 -3.6' },
  fist: { d: 'M-8 3C-10.5 -4 -9 -11.5 0 -12C9 -11.5 10.5 -4 8 3C5.5 7 -5.5 7 -8 3Z', lines: 'M-3.2 -11.4Q-4 -8 -3 -5.6M2.6 -11.6Q2 -8 2.8 -5.6' },
  chalk: { d: 'M-8 3C-10.5 -4 -9 -11.5 0 -12C9 -11.5 10.5 -4 8 3C5.5 7 -5.5 7 -8 3Z', lines: 'M-3.2 -11.4Q-4 -8 -3 -5.6M2.6 -11.6Q2 -8 2.8 -5.6' },
};
export function arm(from: Pt, a: Arm, swing: number): Prim[] {
  const h = HANDS[a.hand], [x, y] = a.at, d = `M${from[0]} ${from[1]}Q${a.bend[0]} ${a.bend[1]} ${n(x)} ${n(y)}`;
  const [ink, fur] = tube(d, ARM), hand = [...(a.hand === 'chalk' ? [box(-3, -25, 6, 18, 1.5, FOX.chalk, 2.4)] : []), inked(h.d, FOX.fur, SW)];
  return [
    ink, group(x, y, hand, a.r + swing), fur,
    ...(a.hand === 'open' ? [group(x, y, [oval(0, -5, 3.9, 3.4, FOX.pad)], a.r + swing)] : h.lines ? [group(x, y, [line(h.lines, 2)], a.r + swing)] : []),
  ];
}
export const parcel = (): Prim[] => [
  box(51, 142, 58, 37, 5, FOX.box, SW), box(75, 143.5, 10, 34, 0, FOX.ribbon), line('M75 143.5L75 177.5M85 143.5L85 177.5', 2),
];

/** curled up and asleep: back, waistcoat, tail round the front */
export function curled(): { behind: Prim[]; front: Prim[] } {
  const back = 'M46 194C38 160 60 127 100 125C133 124 151 148 150 176C149 189 143 195 132 195Z';
  const brush = 'M149.5 172C153 187 145 196.5 126 196.5L60 196.5C47 196.5 40 190 45 183C49 178 58 179 70 180L118 181C130 181 136 177 137 169';
  const tip = 'M60 196.5C47 196.5 40 190 45 183C49 178.4 57 178.8 67 179.8C64 183 70 185 67 188C64 191 70 193 68 196.5Z';
  return {
    behind: [inked(back, FOX.fur, SW), inked('M84 127C96 124.4 108 124.6 119 128C131 146 134 172 129 195L88 195C78 174 76 148 84 127Z', FOX.vest, SW)],
    front: [flat(`${brush}Z`, FOX.fur), flat(tip, FOX.tip), line(brush, SW)],
  };
}
