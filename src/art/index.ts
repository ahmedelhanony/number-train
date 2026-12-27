/**
 * Art contract. Owner: ART. Signatures are fixed; the drawings live in the files next to this one.
 * Every function returns drawing items around its own origin, so shapes can place them with a group.
 */
import type { Prim, ShapeOut } from '../shapes/prims';
import type { CritterKind, FlowerKind, ThingKind } from '../shapes/states';
import { drawAvatar } from './avatars';
import { drawBackdrop } from './backdrops';
import { drawCritter } from './critters';
import { DECORS } from './decor';
import { drawFennok } from './fennok';
import { drawFlower } from './flowers';
import { drawIcon } from './icon';
import { drawRider } from './riders';
import { THINGS } from './things';
import { drawEngine, drawWagon } from './train';

export { mirror } from './draw';

export type Pose =
  | 'stand' | 'talk' | 'point' | 'think' | 'listen' | 'happy' | 'surprised' | 'cheer' | 'wave' | 'write' | 'carry' | 'sleep';
export type AvatarKind =
  | 'fox' | 'cat' | 'rabbit' | 'owl' | 'turtle' | 'lion' | 'elephant' | 'camel' | 'duck' | 'bear' | 'dolphin' | 'bee';
export const AVATARS: AvatarKind[] = ['fox', 'cat', 'rabbit', 'owl', 'turtle', 'lion', 'elephant', 'camel', 'duck', 'bear', 'dolphin', 'bee'];

/** 9 garden scenes "g-1".."g-9", 27 stations "a-1".."d-7", and "aswan" */
export type BackdropId = string;

/** 24 wide, 32 high, standing or sitting on y = 0 (bottom centre is the origin). 10 looks. */
export const rider = (look: number, opt: { sit?: boolean; bag?: boolean } = {}): Prim[] => drawRider(look, opt);
/** 26 x 26 around the centre. 6 kinds: pink, yellow, red, purple, blue, white. */
export const flower = (kind: FlowerKind): Prim[] => drawFlower(kind);
/** 30 x 30 around the centre, looking to the right. `t` in ms moves wings and feet a little. */
export const critter = (kind: CritterKind, t = 0): Prim[] => drawCritter(kind, t);
/** 30 x 30 around the centre. 40 objects for stories and counting. */
export const thing = (kind: ThingKind): Prim[] => THINGS[kind];
/** wagon body for `seats` riders in two rows of five; origin at the bottom left of the wheels; returns its size too */
export const wagonBody = (seats = 10): { w: number; h: number; items: Prim[]; seat: (i: number) => { x: number; y: number } } => drawWagon(seats);
/** the engine that pulls the wagons, about 90 x 104, origin at the bottom left; it looks to the left, `mirror(items, 90)` turns it */
export const engine = (t = 0): Prim[] => drawEngine(t);
/** full scene behind everything, three layers; `shift` 0..1 moves the layers a little. Pieces at the edge are cut by the page: clip it. */
export const backdrop = (id: BackdropId, w: number, h: number, shift = 0): Prim[] => drawBackdrop(id, w, h, shift);
/** round animal face, 64 x 64 around the centre */
export const avatar = (kind: AvatarKind): Prim[] => drawAvatar(kind);
export interface FennokState { pose: Pose; /** 0 closed .. 1 open */ mouth: number; /** 0 open eyes .. 1 closed */ blink: number; time: number; hat?: boolean }
/** Fennok, 160 x 200. He looks and points to the right; `mirror(items, 160)` turns him to the left. */
export const fennok = (s: FennokState): ShapeOut => drawFennok(s);
/** things a child can buy with tickets for the train or the garden; about 60 x 60 around the centre */
export const DECOR = ['flag', 'bell', 'stars', 'lantern', 'paint-red', 'paint-green', 'paint-purple', 'flowers', 'balloons', 'fountain', 'bench', 'bridge'] as const;
export const decor = (id: (typeof DECOR)[number]): Prim[] => DECORS[id];
/** the app icon, 512 x 512 from the top left corner */
export const ICON_APP: Prim[] = drawIcon();
