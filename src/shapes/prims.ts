/** Drawing contract. Owner: lead. A shape returns plain drawing items; the app paints them as SVG, the film maker as Canvas. */
import type { Digits, Lang } from '../types';

export type FontRole = 'num' | 'title' | 'body';

export type Prim =
  /** a group; `id` makes it a thing that can move between two states, `hit` makes it touchable */
  | { k: 'g'; id?: string; x?: number; y?: number; s?: number; r?: number; o?: number; hit?: string; name?: string; /** where a new part comes from in a movement */ born?: readonly [x: number, y: number]; items: Prim[] }
  | { k: 'rect'; x: number; y: number; w: number; h: number; rx?: number; fill?: string; stroke?: string; sw?: number; o?: number; dash?: number[] }
  | { k: 'circle'; cx: number; cy: number; r: number; fill?: string; stroke?: string; sw?: number; o?: number }
  | { k: 'ellipse'; cx: number; cy: number; rx: number; ry: number; r?: number; fill?: string; stroke?: string; sw?: number; o?: number }
  | { k: 'path'; d: string; fill?: string; stroke?: string; sw?: number; o?: number; dash?: number[]; cap?: 'round' | 'butt'; join?: 'round' | 'miter' }
  | { k: 'text'; x: number; y: number; t: string; size: number; font: FontRole; weight?: 500 | 600 | 700 | 800; fill?: string; anchor?: 'start' | 'middle' | 'end'; dir?: 'rtl' | 'ltr'; o?: number };

export interface ShapeCtx {
  lang: Lang;
  digits: Digits;
  /** ms since the shape appeared, for small idle motion; 0 = still picture */
  time: number;
  /** false when the person asked for less motion */
  motion: boolean;
}

export interface ShapeOut {
  /** natural size in px on a 360px wide phone */
  w: number;
  h: number;
  items: Prim[];
  /** how many countable things were drawn, by kind: must equal the number in the state */
  count: Record<string, number>;
}

export type ShapeFn<S = unknown> = (state: S, ctx: ShapeCtx) => ShapeOut;

/** place colours, fixed in the whole curriculum */
export const PLACE = ['#1F7A50', '#0B5C8A', '#A8322D'] as const;
export const placeColor = (place: number): string => PLACE[place % 3];

export const COLOR = {
  ink: '#12304A', nile: '#0B5C8A', sun: '#FFC93C', sunset: '#F2703D', ok: '#2B7D3B', retry: '#9A4B12', bgTrain: '#E9F5F7',
  leaf: '#1F7A50', petal: '#FF8FB3', soil: '#7A4B2E', bgGarden: '#EEF8EE', hundreds: '#A8322D', white: '#FFFFFF', line: '#9DB7C4',
} as const;
