/** Placement logic. Owner: ENGINE. Rules: docs/spec/03-child.md and 12-tech.md */
import { STAGE_IDS, type PlacementResult, type PlacementState, type SpeedMedians, type StageId } from '../types';

export function scoreGate(answers: boolean[], kind: 'pictures' | 'typed'): 'pass' | 'fail' | 'open' {
  const right = answers.filter(Boolean).length, wrong = answers.length - right;
  if (kind === 'typed' && answers.length === 2 && right === 2) return 'pass';
  return right >= 3 ? 'pass' : wrong >= 2 ? 'fail' : 'open';
}
export function nextGate(s: PlacementState): number | null {
  if (s.hi - s.lo === 1 || s.asked > s.cap) return null;
  if (s.asked === 0) return s.start;
  if (s.hi === 37) return Math.min(s.lo + s.step, 36);
  if (s.lo === 0) return Math.max(s.hi - s.step, 1);
  return Math.floor((s.lo + s.hi) / 2);
}
export const speedGroup = (medianMs: number | null): 'slow' | 'middle' | 'fast' | null => (medianMs === null ? null : medianMs > 6000 ? 'slow' : medianMs < 3000 ? 'fast' : 'middle');
export const CURE: Record<keyof SpeedMedians, StageId> = { to10: 'a-1', add20: 'a-3', sub20: 'a-4', key: 'm-2', mid: 'm-3', hard: 'm-4', div: 'd-2' };
export function placementResult(s: PlacementState, speed: SpeedMedians, gates: Record<number, 'pass' | 'fail'> = {}): PlacementResult {
  const frontier = STAGE_IDS[Math.min(s.lo + 1, 36) - 1]!;
  const slow = (Object.keys(CURE) as (keyof SpeedMedians)[]).find((k) => speedGroup(speed[k]) === 'slow') ?? null;
  const passed = STAGE_IDS.filter((_, i) => gates[i + 1] === 'pass');
  return { startStage: slow ? CURE[slow] : frontier, frontier, reason: slow ? 'slow' : 'frontier', slowGroup: slow, passed, toCheck: STAGE_IDS.filter((_, i) => i + 1 <= s.lo && gates[i + 1] === undefined).reverse(), speed, questions: s.asked };
}
export * from './types';
