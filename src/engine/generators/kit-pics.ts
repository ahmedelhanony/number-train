/** Pictures of the strategies. Each returns a checked shape state; the numbers in it are the numbers of the sum. */
import type { BiText, ShapeSpec } from '../../types';
import { spec, type CritterKind, type Jump, type ThingKind } from '../../shapes/states';

/** 13 riders sit in wagons of ten: [10, 3] */
export const seated = (n: number): number[] => { const full = Math.floor(n / 10); return [...Array<number>(full).fill(10), ...(n % 10 || !full ? [n % 10] : [])]; };
export const wagon = (wagons: number[], platform = 0, split?: [number, number]): ShapeSpec => spec('wagon', { wagons, platform, ...(split ? { split } : {}) });
/** two rows one under the other, for doubles, their neighbours and differences */
export const rows = (a: number, b: number, kind: ThingKind | CritterKind = 'orange'): ShapeSpec => spec('group', { kind, here: a, pair: { kind, n: b } });
export const leaving = (a: number, b: number, kind: ThingKind | CritterKind = 'bird'): ShapeSpec => spec('group', { kind, here: a, leaving: b });
/** some come, or some leave */
export const moving = (a: number, op: '+' | '-', b: number, kind: ThingKind | CritterKind = 'bird'): ShapeSpec => spec('group', { kind, here: a, ...(op === '+' ? { coming: b } : { leaving: b }) });
/** jumps through these stops; `seen` = how many stops carry their number */
export function leaps(stops: number[], seen = stops.length): ShapeSpec {
  const jumps: Jump[] = stops.slice(1).map((to, i) => ({ from: stops[i]!, to, label: `${to > stops[i]! ? '+' : '-'}${Math.abs(to - stops[i]!)}` }));
  return spec('openLine', { jumps, points: stops.slice(0, seen) });
}
/** the numbered line around these numbers, small side on the left */
export function track(at: number, to: number, stepBy = 1): ShapeSpec {
  const lo = Math.min(at, to), hi = Math.max(at, to), from = lo >= 0 && hi <= 20 ? 0 : Math.floor(lo / 10) * 10, end = hi <= 10 ? 10 : hi <= 20 ? 20 : Math.max(from + 10, Math.ceil(hi / 10) * 10);
  const jumps: Jump[] = []; for (let x = at; x !== to; ) { const n = to > at ? Math.min(to, x + stepBy) : Math.max(to, x - stepBy); jumps.push({ from: x, to: n }); x = n; }
  return spec('line', { from, to: end, step: end - from > 40 ? 10 : 1, labels: 'all', at, ...(jumps.length ? { jumps } : {}) });
}
export const parts = (whole: number | null, list: (number | null)[], labels?: BiText[]): ShapeSpec => {
  const ask = whole === null ? 'whole' as const : list.includes(null) ? list.indexOf(null) : undefined;
  return spec('bar', { kind: 'parts', whole, parts: list.map((v, i) => ({ v, ...(labels?.[i] ? { label: labels[i] } : {}) })), ...(ask === undefined ? {} : { ask }) });
};
/** `n` equal parts */
export const equalParts = (whole: number | null, n: number, each: number | null): ShapeSpec => spec('bar', { kind: 'equal', whole, parts: Array.from({ length: n }, () => ({ v: each })), ...(whole === null ? { ask: 'whole' as const } : each === null ? { ask: 0 } : {}) });
export const difference = (big: number, small: number, diff: number | null, labels?: BiText[]): ShapeSpec => spec('bar', { kind: 'compare', whole: null, parts: [big, small].map((v, i) => ({ v, ...(labels?.[i] ? { label: labels[i] } : {}) })), diff, ...(diff === null ? { ask: 'diff' as const } : {}) });
export const array = (r: number, c: number): ShapeSpec => spec('array', { rows: r, cols: c, kind: 'seat' });
export const cutArray = (r: number, c: number, cut: number, apart = 0): ShapeSpec => spec('cutArray', { rows: r, cols: c, cut, apart });
/** `each` riders on every platform, `pool` still waiting */
export const share = (groups: number, each: number, pool = 0, left = 0, kind: 'wagon' | 'station' | 'basket' = 'wagon'): ShapeSpec => spec('share', { groups, each, pool, left, kind });
export const equation = (tokens: string[]): ShapeSpec => spec('equation', { tokens });
/** stations, trains, wagons and riders of a number up to 9,999 */
export const place = (n: number): ShapeSpec => spec('station', { ...(n > 999 ? { thousands: Math.floor(n / 1000) } : {}), hundreds: Math.floor(n / 100) % 10, tens: Math.floor(n / 10) % 10, ones: n % 10 });
/** place bank, ones first; a place may hold more than nine before the trade */
export const bank = (counts: number[]): ShapeSpec => spec('bank', { counts });
export const box = (across: number[], down: number[], cells: (number | null)[][], total: number | null = null): ShapeSpec => spec('box', { across, down, cells, total });
/** a quantity that can be seen at one look */
export const atOneLook = (n: number): ShapeSpec => (n <= 50 ? wagon(seated(n)) : place(n));
