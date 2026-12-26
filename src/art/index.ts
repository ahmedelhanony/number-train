/**
 * Art contract. Owner after the lead: ART agent. Signatures are fixed; the drawings here are placeholders to be replaced.
 * Every function returns drawing items around its own origin, so shapes can place them with a group.
 */
import type { Prim, ShapeOut } from '../shapes/prims';
import { COLOR } from '../shapes/prims';
import type { CritterKind, FlowerKind, ThingKind } from '../shapes/states';

export type Pose =
  | 'stand' | 'talk' | 'point' | 'think' | 'listen' | 'happy' | 'surprised' | 'cheer' | 'wave' | 'write' | 'carry' | 'sleep';
export type AvatarKind =
  | 'fox' | 'cat' | 'rabbit' | 'owl' | 'turtle' | 'lion' | 'elephant' | 'camel' | 'duck' | 'bear' | 'dolphin' | 'bee';
export const AVATARS: AvatarKind[] = ['fox', 'cat', 'rabbit', 'owl', 'turtle', 'lion', 'elephant', 'camel', 'duck', 'bear', 'dolphin', 'bee'];

/** 9 garden scenes "g-1".."g-9", 27 stations "a-1".."d-7", and "aswan" */
export type BackdropId = string;

const dot = (r: number, fill: string): Prim[] => [{ k: 'circle', cx: 0, cy: 0, r, fill, stroke: COLOR.ink, sw: 1.5 }];

/** 24 wide, 32 high, standing or sitting on y = 0 (bottom centre is the origin). 10 looks. */
export function rider(look: number, _opt: { sit?: boolean; bag?: boolean } = {}): Prim[] {
  const c = ['#F2703D', '#0B5C8A', '#1F7A50', '#A8322D', '#FFC93C', '#8E5BA6', '#2E8C9A', '#D9577A', '#7A4B2E', '#4E6E81'][look % 10]!;
  return [
    { k: 'rect', x: -8, y: -18, w: 16, h: 18, rx: 6, fill: c, stroke: COLOR.ink, sw: 1.5 },
    { k: 'circle', cx: 0, cy: -24, r: 7, fill: '#E8B58E', stroke: COLOR.ink, sw: 1.5 },
  ];
}
/** 26 x 26 around the centre. 6 kinds. */
export function flower(kind: FlowerKind): Prim[] {
  return dot(11, ['#FF8FB3', '#FFC93C', '#F2703D', '#8E5BA6', '#6FB7E9', '#FFFFFF'][kind % 6]!);
}
/** 30 x 30 around the centre. `t` in ms moves wings and feet a little. */
export function critter(kind: CritterKind, _t = 0): Prim[] {
  return dot(12, { bird: '#6FB7E9', duck: '#FFC93C', rabbit: '#EADFD3', butterfly: '#F2703D', bee: '#FFC93C' }[kind]);
}
/** 30 x 30 around the centre. 40 objects for stories and counting. */
export function thing(kind: ThingKind): Prim[] {
  return kind === 'flower' ? flower(0) : dot(12, '#F2703D');
}
/** wagon body for `seats` riders in two rows of five; origin at the bottom left of the wheels; returns its size too */
export function wagonBody(seats = 10): { w: number; h: number; items: Prim[]; seat: (i: number) => { x: number; y: number } } {
  const cols = Math.ceil(seats / 2);
  const w = cols * 30 + 16;
  return {
    w, h: 104,
    items: [{ k: 'rect', x: 0, y: -96, w, h: 84, rx: 10, fill: '#FFFFFF', stroke: COLOR.nile, sw: 3 }],
    seat: (i) => ({ x: 8 + 15 + (i % cols) * 30, y: i < cols ? -56 : -16 }),
  };
}
/** the engine that pulls the wagons, about 90 x 104, origin at the bottom left */
export function engine(_t = 0): Prim[] {
  return [{ k: 'rect', x: 0, y: -96, w: 84, h: 84, rx: 14, fill: COLOR.nile, stroke: COLOR.ink, sw: 3 }];
}
/** full scene behind everything, three layers; `shift` 0..1 moves the layers a little */
export function backdrop(id: BackdropId, w: number, h: number, _shift = 0): Prim[] {
  return [{ k: 'rect', x: 0, y: 0, w, h, fill: id.startsWith('g') ? COLOR.bgGarden : COLOR.bgTrain }];
}
/** round animal face, 64 x 64 around the centre */
export function avatar(_kind: AvatarKind): Prim[] {
  return dot(30, COLOR.sun);
}
export interface FennokState { pose: Pose; /** 0 closed .. 1 open */ mouth: number; /** 0 open eyes .. 1 closed */ blink: number; time: number; hat?: boolean }
/** Fennok, 160 x 200 */
export function fennok(s: FennokState): ShapeOut {
  return {
    w: 160, h: 200, count: {},
    items: [
      { k: 'ellipse', cx: 80, cy: 130, rx: 42, ry: 54, fill: '#E9B872', stroke: COLOR.ink, sw: 3 },
      { k: 'circle', cx: 80, cy: 72, r: 40, fill: '#F2C98A', stroke: COLOR.ink, sw: 3 },
      { k: 'ellipse', cx: 80, cy: 90, rx: 8, ry: 2 + s.mouth * 8, fill: '#7A2E2E' },
    ],
  };
}
/** things a child can buy with tickets for the train or the garden; about 60 x 60 around the centre */
export const DECOR = ['flag', 'bell', 'stars', 'lantern', 'paint-red', 'paint-green', 'paint-purple', 'flowers', 'balloons', 'fountain', 'bench', 'bridge'] as const;
export function decor(_id: (typeof DECOR)[number]): Prim[] {
  return dot(20, COLOR.sunset);
}
