/** The child's own train with everything he hung on it. Looks to the left; wheels at y = 0. */
import { decor, engine, wagonBody } from '../../../art';
import { mirror } from '../../../art/draw';
import type { Prim } from '../../../shapes/prims';
import type { DecorId } from '../../../app/decor';

const PAINT: Record<string, string> = { 'paint-red': '#A8322D', 'paint-green': '#1F7A50', 'paint-purple': '#74479A' };
export const GOLD = '#FFC93C';
/** the colour of the child's wagons: his paint, gold after Aswan, blue before */
export const paintOf = (owned: readonly string[], finished = false): string => PAINT[owned.find((d) => d in PAINT) ?? ''] ?? (finished ? GOLD : '#0B5C8A');
export const isFinished = (s: { certificates: { stage: string }[] }): boolean => s.certificates.some((c) => c.stage === 'aswan');
const recolour = (items: Prim[], to: string): Prim[] => (to === '#0B5C8A' ? items : items.map((p) => (p.k === 'g' ? { ...p, items: recolour(p.items, to) } : 'fill' in p && p.fill === '#0B5C8A' ? { ...p, fill: to } : p)));
/** where each thing hangs: x, y, size */
const HANGS: Partial<Record<DecorId, [number, number, number]>> = { balloons: [168, -118, 0.8], flag: [66, -112, 0.62], lantern: [6, -58, 0.5], bell: [34, -84, 0.45], stars: [132, -106, 0.6], flowers: [134, -14, 0.5] };

export function myTrain(owned: readonly string[], toRight = false, finished = false): { items: Prim[]; w: number } {
  const car = wagonBody(4), w = 96 + car.w, paint = paintOf(owned, finished);
  const items: Prim[] = [{ k: 'g', x: 92, y: 0, items: recolour(car.items, paint) }, ...recolour(engine(), paint), ...owned.flatMap((id): Prim[] => { const h = HANGS[id as DecorId]; return h ? [{ k: 'g', x: h[0], y: h[1], s: h[2], items: decor(id as DecorId) }] : []; })];
  return { items: toRight ? mirror(items, w) : items, w };
}
