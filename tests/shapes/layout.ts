/** The same places on the canvas sheet and on the preview page, so both can be laid on top of each other. */
import type { ShapeOut } from '../../src/shapes/prims';

export interface Named { name: string; out: ShapeOut }
export interface Spot extends Named { x: number; y: number }
export function arrange(list: Named[], cols: number, k: number): { w: number; h: number; spots: Spot[] } {
  const cell = Math.round(366 * k), spots: Spot[] = []; let y = 0;
  for (let i = 0; i < list.length; i += cols) { const row = list.slice(i, i + cols); row.forEach((o, j) => spots.push({ ...o, x: j * cell + 5, y: y + 20 })); y += Math.ceil(Math.max(...row.map((o) => o.out.h)) * k) + 26; }
  return { w: cell * cols, h: y, spots };
}
