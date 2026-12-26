/** All shapes by name. Owner: SHAPES. Documented in docs/SHAPES.md. */
import type { ShapeSpec } from '../types';
import { array } from './array';
import { bank } from './bank';
import { bar } from './bar';
import { beads } from './beads';
import { bed } from './bed';
import { box } from './box';
import { cards } from './cards';
import { chunks } from './chunks';
import { column } from './column';
import { cutArray } from './cutArray';
import { digit } from './digit';
import { doors } from './doors';
import { equation } from './equation';
import { fingers } from './fingers';
import { group } from './group';
import { helper } from './helper';
import { house } from './house';
import { hundred } from './hundred';
import { numberLine } from './line';
import { longdiv } from './longdiv';
import { morph } from './morph';
import { openLine } from './openLine';
import { numberPath } from './path';
import type { ShapeCtx, ShapeFn, ShapeOut } from './prims';
import { scale } from './scale';
import { scatter } from './scatter';
import { share } from './share';
import type { ShapeName, ShapeStates } from './states';
import { station } from './station';
import { tableMap } from './tableMap';
import { wagon } from './wagon';

export const SHAPES: { [K in ShapeName]: ShapeFn<ShapeStates[K]> } = {
  bed, scatter, fingers, path: numberPath, house, group, wagon, station, line: numberLine, openLine, hundred, scale, bar, cards, bank,
  column, array, cutArray, box, tableMap, share, chunks, longdiv, helper, doors, beads, digit, equation,
};
export function drawShape(s: ShapeSpec, ctx: ShapeCtx): ShapeOut {
  const fn = SHAPES[s.shape as ShapeName] as ShapeFn | undefined;
  if (!fn) throw new Error(`Unknown shape "${s.shape}"`);
  return fn(s.state, ctx);
}

/** states with a value that runs by itself: writing a digit, sliding cards, opening a cut */
const RUNS: Partial<Record<ShapeName, string>> = { digit: 'progress', cards: 'apart', cutArray: 'apart' };
/** the state between two states when only that value changes, otherwise null */
export function runState(a: ShapeSpec, b: ShapeSpec, p: number): ShapeSpec | null {
  const key = RUNS[b.shape as ShapeName]; if (!key || a.shape !== b.shape) return null;
  const x = a.state as Record<string, unknown>, y = b.state as Record<string, unknown>;
  if (JSON.stringify({ ...x, [key]: 0 }) !== JSON.stringify({ ...y, [key]: 0 })) return null;
  const from = Number(x[key] ?? 0), to = Number(y[key] ?? 0); return { shape: b.shape, state: { ...y, [key]: from + (to - from) * p } };
}
/** one picture on the way from a to b; films and the app use the same motion */
export function between(a: ShapeSpec, b: ShapeSpec, ctx: ShapeCtx, p: number): ShapeOut {
  const run = p > 0 && p < 1 ? runState(a, b, p) : null; if (run) return drawShape(run, ctx);
  return p <= 0 ? drawShape(a, ctx) : p >= 1 ? drawShape(b, ctx) : morph(drawShape(a, ctx), drawShape(b, ctx), p);
}
export { spec } from './states';
export { longDivisionCells, type DivCell } from './cells';
export { strokePoints } from './strokes';
export { ease, morph } from './morph';
export * from './prims';
