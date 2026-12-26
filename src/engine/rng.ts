/** Seeded randomness. Owner: ENGINE. */
import type { NumRange, Rng } from '../types';

export function makeRng(seed: number): Rng {
  let t = seed >>> 0;
  return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
/** whole number from lo to hi, both included */
export const int = (rng: Rng, [lo, hi]: NumRange): number => lo + Math.floor(rng() * (hi - lo + 1));
export const pick = <T,>(rng: Rng, list: readonly T[]): T => { if (!list.length) throw new Error('pick from an empty list'); return list[Math.floor(rng() * list.length)]!; };
export function shuffle<T>(rng: Rng, list: readonly T[]): T[] { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; }
/** stable number from text, for seeds */
export const hash = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
