/** One counted thing or animal from the art folder. Owner: SHAPES. */
import { critter, thing } from '../art';
import { idle, sway } from './kit';
import type { Prim, ShapeCtx } from './prims';
import type { CritterKind, ThingKind } from './states';

const CRITTERS: readonly string[] = ['bird', 'duck', 'rabbit', 'butterfly', 'bee'];
export const isCritter = (k: string): k is CritterKind => CRITTERS.includes(k);
/** 30 x 30 around the centre */
export const picture = (kind: ThingKind | CritterKind, ctx: ShapeCtx, i = 0): Prim[] => (isCritter(kind) ? critter(kind, idle(ctx) ? idle(ctx) + i * 370 : 0) : thing(kind));
/** animals bob a little in films */
export const bob = (kind: string, ctx: ShapeCtx, i: number): number => (isCritter(kind) ? sway(ctx, i, 1) : 0);
