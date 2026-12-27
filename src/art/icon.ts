/** The app icon, 512 x 512: Fennok's face in front of the sun, on nile blue. A round mask keeps face and cap and cuts the ear tips: draw it at 80% for that. */
import type { Prim } from '../shapes/prims';
import { COLOR } from '../shapes/prims';
import { disc, group } from './draw';
import { head } from './fennok/head';
import { POSES } from './fennok/poses';

export const drawIcon = (): Prim[] => [
  { k: 'rect', x: 0, y: 0, w: 512, h: 512, fill: COLOR.nile }, disc(256, 268, 198, COLOR.sun),
  group(256, 340, head({ ...POSES.stand, ears: [-20, 20], mouth: { w: 11.5, open: 0.4 }, cap: { y: 0, r: -5 } }, { mouth: 0, blink: 0, hat: true }, [-20, 20]), 0, 2.85),
];
