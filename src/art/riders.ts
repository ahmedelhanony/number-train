/** Ten travellers, 24 x 32, standing or sitting on y = 0. */
import type { Prim } from '../shapes/prims';
import { box, flat, group, inked, line, n, oval } from './draw';

const SW = 1.5;
const SKIN = ['#F4CBA2', '#E3AE7E', '#C98E5E', '#9C6640'] as const;
const HAIR = '#33302F', GREY = '#D5DBE0';
interface Look {
  skin: string; top: string; sleeve?: string; low: string; wear: 'trousers' | 'robe' | 'skirt';
  /** centre of the head and shoulders above the ground, standing */
  head: number; shoulder: number;
  behind?: Prim[]; face?: { rx: number; ry: number }; front: Prim[]; glasses?: boolean; trim?: (s: number) => Prim; bag: string; pack?: boolean;
}
const hair = (d: string, c = HAIR) => inked(d, c, SW);
const SHORT = 'M-6.7 0.8C-8.4 -9.2 8.4 -9.2 6.7 0.8C5.6 -2.4 3.6 -3.4 0.6 -3C-2.6 -2.6 -5.4 -3 -6.7 0.8Z';
const CURLY = 'M-6.3 1C-9 -0.4 -8.8 -3.8 -6.8 -4.4C-7 -7.2 -3.8 -8.2 -2.2 -6.9C-0.8 -8.4 2.4 -8.3 3 -6.8C5.6 -7.8 7.7 -5.4 6.8 -4.2C8.9 -3.2 8.8 -0.2 6.3 1C5.6 -1.8 3.6 -3.2 0 -3C-3.6 -3.2 -5.6 -1.8 -6.3 1Z';
const FRINGE = 'M-6.4 0.2C-6.6 -8.6 6.6 -8.6 6.4 0.2C4.4 -2.8 1.4 -3.2 -1.6 -3.8C-2.6 -2 -5 -1.6 -6.4 0.2Z';
const SCARF = 'M0 -7.6C5.4 -7.6 7.6 -3.8 7.4 0.4C7.2 4 8.4 6 8.8 8.2C4 10.6 -4 10.6 -8.8 8.2C-8.4 6 -7.2 4 -7.4 0.4C-7.6 -3.8 -5.4 -7.6 0 -7.6Z';
const GLASSES = line('M-4.5 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M0.5 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0', 0.9);
const slit = (s: number) => line(`M0 ${n(s + 1)}L0 ${n(s + 6)}`, 1.2);

const LOOKS: Look[] = [
  { skin: SKIN[2], top: '#A9CDE3', low: '#A9CDE3', wear: 'robe', head: -23.1, shoulder: -17.4, trim: slit, bag: '#7A4B2E',
    front: [inked('M-6.9 -1.4C-9.4 -4.4 -6.6 -8.2 0 -8C6.6 -8.2 9.4 -4.4 6.9 -1.4C3 -3.2 -3 -3.2 -6.9 -1.4Z', '#FFFFFF', SW), line('M-6.4 -3.8Q-1 -7 6.6 -3.6', 1.1, '#9DB7C4'), line('M-2.8 3Q-1.4 1.8 0 2.7Q1.4 1.8 2.8 3', 1.9, '#5E6B75')] },
  { skin: SKIN[0], top: '#2E8C9A', low: '#2E8C9A', wear: 'robe', head: -22.8, shoulder: -17, bag: '#F2703D', behind: [hair(SCARF, '#FF9DBB')], face: { rx: 4.9, ry: 5.2 }, front: [] },
  { skin: SKIN[1], top: '#24527A', sleeve: '#FFFFFF', low: '#24527A', wear: 'skirt', head: -19.8, shoulder: -14, bag: '#FFC93C', pack: true,
    behind: [hair('M-9.2 -1.8a2 2.6 0 1 0 0.1 0ZM9.1 -1.8a2 2.6 0 1 0 0.1 0Z')], front: [hair(FRINGE)] },
  { skin: SKIN[1], top: '#3C9A6B', low: '#44607A', wear: 'trousers', head: -24, shoulder: -18, bag: '#7A4B2E', front: [hair(SHORT), GLASSES], glasses: true },
  { skin: SKIN[0], top: '#8E5BA6', low: '#8E5BA6', wear: 'robe', head: -21, shoulder: -15.2, bag: '#A8322D', behind: [hair(SCARF, '#E3D3F0')], face: { rx: 5, ry: 5.3 },
    front: [flat('M-4.6 -1.4C-3.8 -5.8 3.8 -5.8 4.6 -1.4C2.4 -3.4 -2.4 -3.4 -4.6 -1.4Z', GREY), GLASSES], glasses: true },
  { skin: SKIN[3], top: '#F2703D', sleeve: SKIN[3], low: '#3E6F9E', wear: 'trousers', head: -23.1, shoulder: -17.2, bag: '#1F7A50', front: [hair(CURLY)] },
  { skin: SKIN[2], top: '#CFE6F5', low: '#24527A', wear: 'trousers', head: -19.8, shoulder: -14, bag: '#A8322D', pack: true, front: [hair(SHORT, '#4A3328')] },
  { skin: SKIN[0], top: '#FFF6E4', low: '#5C6F7E', wear: 'trousers', head: -23.6, shoulder: -17.7, bag: '#0B5C8A', pack: true,
    trim: (s) => line(`M-6.4 ${n(s + 4.4)}L6.4 ${n(s + 4.4)}M-6.2 ${n(s + 7.4)}L6.2 ${n(s + 7.4)}`, 1.7, '#0B5C8A'),
    front: [hair('M-6.6 -1.2C-8 -9.6 8 -9.6 6.6 -1.2C3 -2.8 -3 -2.8 -6.6 -1.2Z', '#D8433B'), hair('M-6.8 -1.4C-2.6 -3.2 6 -3 9.6 -0.6C6.4 0.6 -2 0.4 -6.8 -1.4Z', '#B5332D')] },
  { skin: SKIN[2], top: '#FFC93C', low: '#1F7A50', wear: 'skirt', head: -23, shoulder: -17.2, bag: '#D9577A',
    behind: [hair('M-6.4 6.6C-11.4 5.6 -10.8 0.4 -8.6 -1.6C-9.4 -5.4 -6 -8.2 -3 -7.2C-1.4 -8.6 1.4 -8.6 3 -7.2C6 -8.2 9.4 -5.4 8.6 -1.6C10.8 0.4 11.4 5.6 6.4 6.6Z', '#4A3328')], front: [flat(FRINGE, '#4A3328')] },
  { skin: SKIN[0], top: '#E4574C', low: '#E4574C', wear: 'skirt', head: -17.6, shoulder: -11.8, bag: '#6FB7E9', pack: true,
    behind: [hair('M-7.4 5C-9 -2 -8.2 -7.8 0 -7.8C8.2 -7.8 9 -2 7.4 5Z', '#6B4630')], front: [flat('M-6 0C-6.4 -7.4 6.4 -7.4 6 0C3 -3 -3 -3 -6 0Z', '#6B4630')] },
];
const cache = new Map<string, Prim[]>();

function build(l: Look, sit: boolean, bag: boolean): Prim[] {
  const drop = sit ? (l.shoulder < -16 ? 1.6 : 0.4) : 0, S = n(l.shoulder + drop), H = l.head + drop;
  const hip = sit ? -6.6 : l.shoulder < -16 ? -8 : -6.2, sleeve = l.sleeve ?? l.top, shoes = '#3E5364';
  const hx = sit ? 4.8 : 8.6, hy = sit ? -6.8 : Math.min(S + 9.8, hip + 0.6);
  const arms = sit
    ? `M-6 ${n(S + 2.6)}Q-10.6 ${n(S + 7.6)} ${-hx} ${n(hy)}M6 ${n(S + 2.6)}Q10.6 ${n(S + 7.6)} ${hx} ${n(hy)}`
    : `M-5.8 ${n(S + 2.4)}Q-9.4 ${n(S + 5)} ${-hx} ${n(hy)}M5.8 ${n(S + 2.4)}Q9.4 ${n(S + 5)} ${hx} ${n(hy)}`;
  const limbs: Prim[] = [line(arms, 5), line(arms, 2.2, sleeve), inked([-hx, hx].map((x) => `M${n(x - 1.7)} ${n(hy + 0.2)}a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z`).join(''), l.skin, 1.2)];
  const neck = `M-4.4 ${S}C-7 ${S} -7.6 ${n(S + 2)} -7.4 ${n(S + 4)}`, neckR = `C7.6 ${n(S + 2)} 7 ${S} 4.4 ${S}Z`;
  const feet = (y: number) => inked(`M-6.6 ${y}C-6.6 ${n(y - 2.6)} -1 ${n(y - 2.6)} -1 ${y}ZM6.6 ${y}C6.6 ${n(y - 2.6)} 1 ${n(y - 2.6)} 1 ${y}Z`, shoes, SW);
  const lap = `L-7.4 -7.6C-9 -5.4 -8.8 -0.9 -7.2 -0.9L7.2 -0.9C8.8 -0.9 9 -5.4 7.4 -7.6L7.4 ${n(S + 4)}`;
  const knees = line('M0 -4.4L0 -1.4', 1.2);
  let body: Prim[];
  if (l.wear === 'robe') body = sit ? [inked(neck + lap + neckR, l.top, SW), knees] : [feet(-0.8), inked(`${neck}L-8.2 -2.4C-6 -1.6 6 -1.6 8.2 -2.4L7.4 ${n(S + 4)}${neckR}`, l.top, SW)];
  else {
    const shirt = inked(`${neck}L-6.9 ${hip}L6.9 ${hip}L7.4 ${n(S + 4)}${neckR}`, l.top, SW);
    const legs = l.wear === 'skirt'
      ? [line('M-2.9 -5L-2.9 -2M2.9 -5L2.9 -2', 3.4, l.skin), inked(`M-6.4 ${n(hip - 0.6)}L-8 -4.2C-5 -3.2 5 -3.2 8 -4.2L6.4 ${n(hip - 0.6)}Z`, l.low, SW)]
      : [inked(`M-6.4 ${n(hip - 0.6)}L-6 -1.6L-1 -1.6L-0.5 -5.4L0.5 -5.4L1 -1.6L6 -1.6L6.4 ${n(hip - 0.6)}Z`, l.low, SW)];
    body = sit ? [inked('M-7 -8C-9 -5.6 -8.8 -0.9 -7.2 -0.9L7.2 -0.9C8.8 -0.9 9 -5.6 7 -8Z', l.low, SW), shirt, knees] : [feet(-0.8), ...legs, shirt];
  }
  const f = l.face ?? { rx: 6, ry: 6.2 };
  const face = group(0, H, [
    ...(l.behind ?? []), oval(0, 0.2, f.rx, f.ry, l.skin, SW), ...l.front,
    line(l.glasses ? `M-2.5 0L-2.5 0.1M2.5 0L2.5 0.1M-1.2 ${l.face ? 3.1 : 3.6}Q0 ${l.face ? 4 : 4.7} 1.2 ${l.face ? 3.1 : 3.6}` : l.face ? 'M-2.1 0L-2.1 0.2M2.1 0L2.1 0.2M-1.3 2.3Q0 3.3 1.3 2.3' : 'M-2.6 0.9L-2.6 1.1M2.6 0.9L2.6 1.1M-1.7 3.4Q0 4.9 1.7 3.4', l.face || l.glasses ? 1.2 : 1.5),
  ]);
  const trim = l.trim ? [l.trim(S)] : [];
  if (!bag) return sit ? [...body, ...trim, ...limbs, face] : [...limbs, ...body, ...trim, face];
  if (sit) return [...body, ...trim, box(-4.8, -9.6, 9.6, 7.4, l.pack ? 3 : 1.5, l.bag, SW), ...limbs, face];
  if (l.pack) return [box(-8.6, S + 0.4, 17.2, 10.4, 4, l.bag, SW), ...limbs, ...body, ...trim, line(`M-3.8 ${n(S + 0.8)}L-4.2 ${n(S + 6.6)}M3.8 ${n(S + 0.8)}L4.2 ${n(S + 6.6)}`, 1.9, l.bag), face];
  return [...limbs, ...body, ...trim, inked('M3.4 -8.4L10.4 -8.4C11 -8.4 11.2 -8 11.2 -7.4L11.2 -1.8C11.2 -1.1 10.8 -0.8 10.2 -0.8L3.6 -0.8C3 -0.8 2.6 -1.1 2.6 -1.8L2.6 -7.4C2.6 -8 2.8 -8.4 3.4 -8.4ZM5.4 -8.4L5.4 -10L8.4 -10L8.4 -8.4', l.bag, SW), face];
}

export function drawRider(look: number, opt: { sit?: boolean; bag?: boolean }): Prim[] {
  const i = ((Math.trunc(look) % 10) + 10) % 10, key = `${i}${opt.sit ? 's' : ''}${opt.bag ? 'b' : ''}`;
  let out = cache.get(key);
  if (!out) cache.set(key, (out = build(LOOKS[i]!, !!opt.sit, !!opt.bag)));
  return out;
}
