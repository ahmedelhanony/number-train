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
/** jumps through these stops. Every landing carries its number, so a question draws only the first `upTo` stops and leaves out the last jump. */
export function leaps(all: number[], upTo = all.length): ShapeSpec {
  const stops = all.slice(0, Math.max(1, upTo)), jumps: Jump[] = stops.slice(1).map((to, i) => ({ from: stops[i]!, to, label: `${to > stops[i]! ? '+' : '-'}${Math.abs(to - stops[i]!)}` }));
  return spec('openLine', { jumps, points: stops });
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
/** `each` riders on every platform, `pool` still waiting; a list counts riders, wagons, trains */
export const share = (groups: number, each: number | number[], pool: number | number[] = 0, left: number | number[] = 0, kind: 'wagon' | 'station' | 'basket' = 'wagon'): ShapeSpec => spec('share', { groups, each, pool, left, kind });
export const equation = (tokens: string[]): ShapeSpec => spec('equation', { tokens });
/** stations, trains, wagons and riders of a number up to 9,999 */
export const place = (n: number): ShapeSpec => spec('station', { ...(n > 999 ? { thousands: Math.floor(n / 1000) } : {}), hundreds: Math.floor(n / 100) % 10, tens: Math.floor(n / 10) % 10, ones: n % 10 });
/** place bank, ones first; a place may hold more than nine before the trade */
export const bank = (counts: number[]): ShapeSpec => spec('bank', { counts });
export const box = (across: number[], down: number[], cells: (number | null)[][], total: number | null = null): ShapeSpec => spec('box', { across, down, cells, total });
/** is this number written somewhere in the picture? */
export function shows(s: ShapeSpec, n: number): boolean {
  const x = s.state as { points?: number[]; whole?: number | null; diff?: number | null; parts?: { v: number | null }[]; total?: number | null; cells?: (number | null)[][]; left?: number | null; right?: number | null; counts?: number[]; result?: (string | null)[] };
  if (s.shape === 'bank' || s.shape === 'column') return (s.shape === 'bank' ? x.counts! : x.result ?? []).slice().reverse().join('') === String(n);
  return s.shape === 'openLine' ? x.points!.includes(n) : s.shape === 'bar' ? x.whole === n || x.diff === n || x.parts!.some((p) => p.v === n) : s.shape === 'box' ? x.total === n || x.cells!.flat().includes(n) : s.shape === 'chunks' ? x.total === n : s.shape === 'house' && (x.whole === n || x.left === n || x.right === n);
}
/** the sum as a bar with its answer left open */
export const openBar = (op: string | null | undefined, a: number, b: number): ShapeSpec | null => (a < 1 || b < 1 ? null : op === '+' ? parts(null, [a, b]) : op === '-' && b < a ? parts(a, [b, null]) : null);
/** a line with one dot and no jump helps nobody */
export const isBare = (s: ShapeSpec): boolean => s.shape === 'openLine' && !(s.state as { jumps: Jump[] }).jumps.length && (s.state as { points: number[] }).points.length < 2;
/** the same picture with the number n left out, or null when it would still be written there */
export function without(s: ShapeSpec, n: number): ShapeSpec | null {
  if (s.shape === 'equation') return (s.state as { tokens: string[] }).tokens.includes(String(n)) ? null : s;
  if (s.shape !== 'openLine') return shows(s, n) ? null : s;
  const { jumps, points } = s.state as { jumps: Jump[]; points: number[] }, seen = points.filter((p) => p !== n);
  const cut = seen.length ? spec('openLine', { points: seen, jumps: jumps.filter((j) => j.from !== n && j.to !== n).map((j) => (Math.abs(j.to - j.from) === n ? { from: j.from, to: j.to } : j)) }) : null;
  return cut && !isBare(cut) ? cut : null;
}
/** a quantity that can be seen at one look */
export const atOneLook = (n: number): ShapeSpec => (n <= 50 ? wagon(seated(n)) : place(n));
