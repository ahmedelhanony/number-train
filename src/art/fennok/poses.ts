/** The 12 poses of Fennok as numbers. Right = the right side of the picture. He looks and points to the right; `mirror()` turns him round. */
import type { Pose } from '../index';
import type { Pt } from '../draw';

export type Hand = 'paw' | 'open' | 'point' | 'fist' | 'chalk';
/** shoulder -> bend -> hand; `r` turns the hand (0 = fingers up); `over` draws the arm in front of the head */
export interface Arm { bend: Pt; at: Pt; r: number; hand: Hand; over?: boolean; swing?: number }
export interface PoseData {
  /** the upper body turns around the hips, degrees */
  lean: number;
  /** feet above the ground */
  hop: number;
  head: { x: number; y: number; r: number };
  /** where he looks, -1..1; moves eyes, nose and mouth like a small turn of the head */
  look: Pt;
  ears: Pt;
  /** height of the upper and lower edge of the eye: 1 1 = open, .6 -.5 = laughing, -.4 .4 = closed */
  eye: Pt;
  brow: { l: number; r: number };
  mouth: { w: number; open: number };
  cap: { y: number; r: number };
  tail: number;
  left: Arm;
  right: Arm;
}

const DOWN_L: Arm = { bend: [45, 150], at: [53, 163], r: 168, hand: 'paw' };
const DOWN_R: Arm = { bend: [115, 150], at: [107, 163], r: -168, hand: 'paw' };
const HIP_L: Arm = { bend: [36, 152], at: [57, 161], r: 112, hand: 'fist' };

const BASE: PoseData = {
  lean: 0, hop: 0, head: { x: 0, y: 0, r: 0 }, look: [0, 0], ears: [-22, 22], eye: [1, 1], brow: { l: 0, r: 0 },
  mouth: { w: 9.5, open: 0 }, cap: { y: 0, r: -5 }, tail: 0, left: DOWN_L, right: DOWN_R,
};
const pose = (p: Partial<PoseData>): PoseData => ({ ...BASE, ...p });

export const POSES: Record<Pose, PoseData> = {
  stand: pose({ head: { x: 0, y: 0, r: 2 } }),
  talk: pose({
    head: { x: 1, y: 0, r: 4 }, look: [0.35, 0], ears: [-20, 22], brow: { l: -1, r: -2 }, tail: 5,
    right: { bend: [118, 158], at: [131, 143], r: 58, hand: 'open' },
  }),
  point: pose({
    lean: 3, head: { x: 2, y: 0, r: 5 }, look: [1, -0.1], ears: [-26, 13], brow: { l: -1, r: -2 }, tail: -6, mouth: { w: 10, open: 0.12 },
    left: HIP_L, right: { bend: [112, 144], at: [128, 137], r: 74, hand: 'point', over: true },
  }),
  think: pose({
    lean: 1, head: { x: 2, y: 0, r: 8 }, look: [-0.6, -1], ears: [-18, 16], brow: { l: -0.5, r: -3 }, tail: 4, mouth: { w: 6.5, open: 0 },
    left: { bend: [40, 164], at: [108, 161], r: 84, hand: 'paw' }, right: { bend: [146, 168], at: [116, 134], r: -34, hand: 'fist', over: true },
  }),
  listen: pose({
    lean: 2, head: { x: 3, y: 1, r: 9 }, look: [0.8, -0.35], ears: [-12, 10], eye: [0.9, 1], brow: { l: -2.5, r: -2.5 }, mouth: { w: 7.5, open: 0 },
    right: { bend: [160, 142], at: [139, 91], r: -24, hand: 'paw', over: true },
  }),
  happy: pose({
    hop: 9, ears: [-27, 27], eye: [0.62, -0.5], brow: { l: -2.5, r: -2.5 }, mouth: { w: 11.5, open: 0.7 }, tail: 12,
    left: { bend: [38, 142], at: [27, 121], r: -18, hand: 'open', over: true }, right: { bend: [122, 142], at: [133, 121], r: 18, hand: 'open', over: true },
  }),
  surprised: pose({
    hop: 3, head: { x: 0, y: -2, r: -2 }, ears: [-9, 9], eye: [1.16, 1.14], brow: { l: -3, r: -3 }, mouth: { w: 5, open: 0.5 }, cap: { y: -20, r: 8 }, tail: 16,
    left: { bend: [34, 152], at: [34, 133], r: -14, hand: 'open', over: true }, right: { bend: [126, 152], at: [126, 133], r: 14, hand: 'open', over: true },
  }),
  cheer: pose({
    lean: 2, head: { x: 1, y: 0, r: 4 }, look: [0.1, 0], ears: [-24, 17], eye: [1, 0.72], brow: { l: -3, r: -3 }, mouth: { w: 11, open: 0.42 }, tail: 8,
    left: HIP_L, right: { bend: [142, 146], at: [140, 107], r: 2, hand: 'fist', over: true },
  }),
  wave: pose({
    head: { x: 0, y: 0, r: -5 }, look: [0.15, 0], ears: [-22, 28], eye: [1, 0.86], brow: { l: -2, r: -2 }, mouth: { w: 11, open: 0.32 }, tail: 8,
    right: { bend: [138, 142], at: [141, 107], r: 12, hand: 'open', over: true, swing: 13 },
  }),
  write: pose({
    lean: 2, head: { x: 1, y: 0, r: 6 }, look: [0.95, -0.4], ears: [-25, 13], brow: { l: -1, r: -1 }, mouth: { w: 7.5, open: 0 }, tail: -4,
    left: HIP_L, right: { bend: [146, 152], at: [140, 112], r: 28, hand: 'chalk', over: true, swing: 5 },
  }),
  carry: pose({
    lean: -2, head: { x: 0, y: -1, r: -3 }, look: [0.5, 0.25], ears: [-18, 26], brow: { l: -1.5, r: -1.5 }, tail: 3,
    left: { bend: [40, 158], at: [52, 167], r: 62, hand: 'paw' }, right: { bend: [120, 158], at: [108, 167], r: -62, hand: 'paw' },
  }),
  sleep: pose({ eye: [-0.42, 0.42], ears: [-26, 48], brow: { l: 0, r: 0 }, mouth: { w: 7, open: 0 }, cap: { y: 1, r: 9 } }),
};
