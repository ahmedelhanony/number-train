/** Puts Fennok together from his joints. */
import type { Prim, ShapeOut } from '../../shapes/prims';
import type { FennokState } from '../index';
import { clamp, group } from '../draw';
import { arm, curled, legs, parcel, shadow, tail, trunk } from './body';
import { head } from './head';
import { POSES } from './poses';

/** room for the ears of every pose inside the 160 x 200 box */
const FIT = 0.95;
const NECK = { x: 80, y: 128 }, HIPS = { x: 80, y: 178 };
const wave = (t: number, ms: number): number => Math.sin((t / ms) * Math.PI * 2);
/** a quick flick of one ear every few seconds */
const flick = (t: number): number => { const p = (t % 5200) / 260; return p > 1 && p < 2 ? Math.sin((p - 1) * Math.PI) * 9 : 0; };

export function drawFennok({ pose, mouth, blink, time, hat = true }: FennokState): ShapeOut {
  const p = POSES[pose], breath = wave(time, 3400), say = { mouth: clamp(mouth), blink: clamp(blink), hat };
  const ears = [p.ears[0] - wave(time, 4600) * 1.4 + flick(time), p.ears[1] + wave(time, 4100) * 1.4] as const;
  const out = (items: Prim[]): ShapeOut => ({ w: 160, h: 200, count: {}, items: [group(80 * (1 - FIT), 198 * (1 - FIT), items, 0, FIT)] });
  if (pose === 'sleep') {
    const c = curled();
    return out([shadow(66, 0.14), group(0, 0, c.behind), group(69, 157 + breath * 0.7, head(p, say, ears), -5, 0.86), ...c.front]);
  }
  const face = group(NECK.x + p.head.x, NECK.y + p.head.y - p.hop + breath * 0.6, [group(0, -31, head(p, say, ears))], p.head.r);
  const swing = p.right.swing ? wave(time, pose === 'wave' ? 700 : 900) * p.right.swing : 0;
  const lift = (a: typeof p.left): typeof p.left => ({ ...a, bend: [a.bend[0], a.bend[1] - p.hop], at: [a.at[0], a.at[1] - p.hop] });
  const left = arm([61.5, 138 - p.hop], lift(p.left), 0), right = arm([98.5, 138 - p.hop], lift(p.right), swing);
  const front = pose === 'carry' ? parcel() : [];
  const upper = [group(0, -p.hop, [...trunk(), ...front]), ...(p.left.over ? [] : left), ...(p.right.over ? [] : right), face, ...(p.left.over ? left : []), ...(p.right.over ? right : [])];
  return out([
    shadow(44 - p.hop * 0.8, 0.14), group(0, -p.hop, [tail(p.tail + wave(time, 2700) * 3.5)]), ...legs(p.hop),
    ...(p.lean ? [group(HIPS.x, HIPS.y, [group(-HIPS.x, -HIPS.y, upper)], p.lean)] : upper),
  ]);
}
