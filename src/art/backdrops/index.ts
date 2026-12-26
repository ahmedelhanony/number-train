/** Paints a scene for any size: drawn on a 390 x 844 plane, scaled evenly, wider or taller pages show more of it. */
import type { Prim } from '../../shapes/prims';
import { clamp, n } from '../draw';
import { GARDEN } from './garden';
import { C, cloud, land, type Layer, type View } from './kit';
import { NORTH } from './north';
import { SOUTH } from './south';

export const SCENES = { ...GARDEN, ...NORTH, ...SOUTH };
export function drawBackdrop(id: string, w: number, h: number, shift: number): Prim[] {
  const scene = SCENES[id] ?? SCENES[id.startsWith('g') ? 'g-1' : 'a-1']!;
  const u = Math.sqrt((w / 390) * (h / 844)), W = w / u, H = h / u, v: View = { W, H, Y: H * 0.56, M: H * 0.63, N: H * 0.78 };
  const layer = (speed: number, draw: (l: Layer) => Prim[]): Prim => { const off = -clamp(shift) * W * speed; return { k: 'g', x: n(off), items: draw({ x0: -off, x1: W - off }) }; };
  return [
    { k: 'rect', x: 0, y: 0, w, h, fill: scene.sky },
    { k: 'g', s: Math.round(u * 1e4) / 1e4, items: [
      layer(0.02, (l) => [
        ...land(l, v.Y * 0.62, v.N, scene.low, { amp: 10, len: 520 }),
        ...(scene.sun ? [{ k: 'circle', cx: n(scene.sun[0] * W), cy: n(scene.sun[1] * v.Y), r: scene.sun[2], fill: C.sun } as Prim] : []),
        ...(scene.clouds ?? []).map(([x, y, s]) => cloud(x * W, y * v.Y, s)), ...scene.far(v, l),
      ]),
      layer(0.055, (l) => scene.mid(v, l)), layer(0.11, (l) => scene.near(v, l)),
    ] },
  ];
}
