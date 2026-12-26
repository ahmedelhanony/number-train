/** Fennok's head, drawn around its centre: ears, face, eyes with lids, muzzle, mouth, cap. */
import type { Prim } from '../../shapes/prims';
import { clamp, disc, flat, group, INK, inked, line, mix, n, oval } from '../draw';
import { FOX, SW } from './look';
import type { PoseData } from './poses';

const EAR = 'M-15 7C-21 -18 -16 -52 0 -72C3 -76 8 -76 11 -72C26 -52 28 -20 18 7Z';
const EAR_IN = 'M-7 4C-12 -18 -8 -43 3 -59C5 -62 7 -61.5 9 -58C18 -42 19 -18 11 4Z';
const EAR_FUR = 'M-7 -1Q-7 -13 -2 -21M0 1Q1 -9 5 -16';

function ear(side: -1 | 1, r: number): Prim {
  const flip = (d: string) => (side === 1 ? d : d.replace(/(-?\d*\.?\d+)( ?)(-?\d*\.?\d+)/g, (_, x: string, _s, y: string) => `${-Number(x)} ${y}`));
  return group(side * 26, -19, [inked(flip(EAR), FOX.fur, SW), flat(flip(EAR_IN), FOX.earIn), line(flip(EAR_FUR), 3.2, FOX.cream)], r, 1.05);
}

function eye(cx: number, cy: number, up: number, low: number, look: readonly [number, number]): Prim[] {
  const a = 6.4, b = 8.2, open = clamp((up + low) / 2 - 0.35, 0, 0.65) / 0.65;
  const top = n(cy - b * 1.33 * up), bottom = n(cy + b * 1.33 * low), l = n(cx - a), r = n(cx + a), y = n(cy);
  return [
    { k: 'path', d: `M${l} ${y}C${l} ${top} ${r} ${top} ${r} ${y}C${r} ${bottom} ${l} ${bottom} ${l} ${y}Z`, fill: INK, stroke: INK, sw: 2.6 },
    disc(cx - 1.6 + look[0] * 2.6, cy + (-3.2 + look[1] * 1) * up, 2.7 * open, FOX.white), disc(cx + 2.4 + look[0] * 0.6, cy + (3 + look[1] * 0.8) * low, 1.2 * open, FOX.white),
  ];
}

/** 0 = a smiling line, 1 = wide open; the jaw goes down with it */
function mouth(cx: number, cy: number, w: number, open: number): Prim[] {
  const h = open * 13, X = (x: number) => n(cx + x), Y = (y: number) => n(cy + y);
  const upper = `M${X(-w)} ${Y(0)}Q${X(-w / 2)} ${Y(6)} ${X(0)} ${Y(1.6)}Q${X(w / 2)} ${Y(6)} ${X(w)} ${Y(0)}`;
  const lip = `M${X(0)} ${Y(-3.5)}L${X(0)} ${Y(1.6)}`;
  if (open < 0.03) return [line(upper + lip, SW)];
  const qx = w * (0.5 + 0.34 * open), qy = 6 + h * 1.02, my = 1.6 + h * 1.34;
  const whole = `${upper}Q${X(qx)} ${Y(qy)} ${X(0)} ${Y(my)}Q${X(-qx)} ${Y(qy)} ${X(-w)} ${Y(0)}Z`;
  const s = 0.5, tx = (1 - s) ** 2 * w + 2 * s * (1 - s) * qx, ty = 2 * s * (1 - s) * qy + s * s * my;
  const kx = mix(qx, 0, s), ky = mix(qy, my, s), th = h * 0.42;
  const tongue = `M${X(tx)} ${Y(ty)}Q${X(kx)} ${Y(ky)} ${X(0)} ${Y(my)}Q${X(-kx)} ${Y(ky)} ${X(-tx)} ${Y(ty)}C${X(-tx * 0.5)} ${Y(ty - th)} ${X(tx * 0.5)} ${Y(ty - th)} ${X(tx)} ${Y(ty)}Z`;
  return [flat(whole, FOX.mouth), flat(tongue, FOX.tongue), line(whole + lip, SW)];
}

const cap = (y: number, r: number): Prim => group(0, -31 + y, [
  inked('M-24 -10C-35 -16 -33 -30 -18 -33.5C-6 -36 6 -36 18 -33.5C33 -30 35 -16 24 -10C14 -5 -14 -5 -24 -10Z', FOX.cap, SW),
  line('M-23 -24C-19 -28.5 -11 -30 -4 -30.4', 3, FOX.capLight),
  inked('M-23.5 -1.5C-14 3.5 14 3.5 23.5 -1.5C26 6 14 11 0 11C-14 11 -26 6 -23.5 -1.5Z', FOX.visor, SW),
  inked('M-24 -10.5C-14 -5.5 14 -5.5 24 -10.5L23.5 -1.5C14 3.5 -14 3.5 -23.5 -1.5Z', FOX.band, SW),
  disc(0, -18.5, 5.2, FOX.band, 2.4), disc(0, -18.5, 1.6, INK),
], r);

export function head(p: PoseData, s: { mouth: number; blink: number; hat: boolean }, ears: readonly [number, number]): Prim[] {
  const [lx, ly] = p.look, up = mix(p.eye[0], -0.42, s.blink), low = mix(p.eye[1], 0.42, s.blink);
  const open = clamp(p.mouth.open + s.mouth * (1 - p.mouth.open * 0.6)), jaw = open * 8;
  const ex = lx * 3, ey = ly * 2, by = -13.6;
  const low1 = n(26 + jaw * 0.4), low2 = n(33 + jaw), low3 = n(34 + jaw);
  const chin = `C32 ${low1} 20 ${low2} 0 ${low3}C-20 ${low2} -32 ${low1} -38.5 18.5C-43 17.5 -48 15 -52 12`;
  const shape = `M0 -35C21 -35 41 -25 44.5 -4C45.2 1 47 7 52 12C48 15 43 17.5 38.5 18.5${chin}C-47 7 -45.2 1 -44.5 -4C-41 -25 -21 -35 0 -35Z`;
  const bridge = lx * 3.5;
  const mask = `M52 12C46 8 43 3.5 38 3C30 2.5 27 11.5 ${n(18 + bridge)} 11C${n(11 + bridge)} 10.5 ${n(10 + bridge)} 2 ${n(6.5 + bridge)} -5C${n(5 + bridge)} -8 ${n(4.5 + bridge)} 0 ${n(4 + bridge)} 8L${n(-4 + bridge)} 8`
    + `C${n(-4.5 + bridge)} 0 ${n(-5 + bridge)} -8 ${n(-6.5 + bridge)} -5C${n(-10 + bridge)} 2 ${n(-11 + bridge)} 10.5 ${n(-18 + bridge)} 11C-27 11.5 -30 2.5 -38 3C-43 3.5 -46 8 -52 12C-48 15 -43 17.5 -38.5 18.5C-32 ${low1} -20 ${low2} 0 ${low3}C20 ${low2} 32 ${low1} 38.5 18.5C43 17.5 48 15 52 12Z`;
  const brow = (side: -1 | 1, dy: number) => {
    const x = side * 18.5 + ex, y = by + dy;
    return line(`M${n(x - 5.5)} ${n(y + 1)}Q${n(x)} ${n(y - 2.6)} ${n(x + 5.5)} ${n(y + 1)}`, 3, FOX.brow);
  };
  return [
    ear(-1, ears[0]), ear(1, ears[1]),
    flat(shape, FOX.fur), flat(mask, FOX.cream), line(shape, SW),
    oval(-34 + ex * 0.6, 15.5, 5.6, 3.6, FOX.blush), oval(34 + ex * 0.6, 15.5, 5.6, 3.6, FOX.blush),
    brow(-1, p.brow.l), brow(1, p.brow.r),
    ...eye(-18.5 + ex, 1 + ey, up, low, p.look), ...eye(18.5 + ex, 1 + ey, up, low, p.look),
    ...mouth(lx * 4.6, 18 + ly * 1.6, p.mouth.w, open),
    { k: 'path', d: `M${n(lx * 5 - 5.6)} ${n(8 + ly * 2)}c1.6 -2.4 9.6 -2.4 11.2 0c1.2 2.2 -2.8 6.8 -5.6 6.8c-2.8 0 -6.8 -4.6 -5.6 -6.8Z`, fill: INK, stroke: INK, sw: 1.5 },
    oval(lx * 5 - 1.6, 8 + ly * 2, 1.9, 0.9, '#7F93A3'),
    ...(s.hat ? [cap(p.cap.y, p.cap.r)] : []),
  ];
}
