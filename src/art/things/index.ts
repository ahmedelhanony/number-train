/** Forty objects for stories and counting. */
import type { Prim } from '../../shapes/prims';
import type { ThingKind } from '../../shapes/states';
import { drawFlower } from '../flowers';
import { FOOD } from './food';
import { HOME } from './home';
import { PLAY } from './play';

export const THINGS: Record<ThingKind, Prim[]> = { flower: drawFlower(0), ...FOOD, ...PLAY, ...HOME };
