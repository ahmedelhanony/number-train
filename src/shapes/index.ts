/** All shapes by name. Owner: SHAPES. */
import type { ShapeSpec } from '../types';
import type { ShapeCtx, ShapeFn, ShapeOut } from './prims';
import type { ShapeName, ShapeStates } from './states';

const todo = (name: ShapeName): ShapeFn => () => ({ w: 320, h: 120, count: {}, items: [{ k: 'text', x: 160, y: 60, t: name, size: 20, font: 'num' }] });

const NAMES: ShapeName[] = ['bed', 'scatter', 'fingers', 'path', 'house', 'group', 'wagon', 'station', 'line', 'openLine', 'hundred', 'scale', 'bar', 'cards', 'bank',
  'column', 'array', 'cutArray', 'box', 'tableMap', 'share', 'chunks', 'longdiv', 'helper', 'doors', 'beads', 'digit', 'equation'];
export const SHAPES: { [K in ShapeName]: ShapeFn<ShapeStates[K]> } = Object.fromEntries(NAMES.map((n) => [n, todo(n)])) as never;

export function drawShape(s: ShapeSpec, ctx: ShapeCtx): ShapeOut {
  const fn = SHAPES[s.shape as ShapeName] as ShapeFn | undefined;
  if (!fn) throw new Error(`Unknown shape "${s.shape}"`);
  return fn(s.state, ctx);
}
export { spec } from './states';
export * from './prims';
