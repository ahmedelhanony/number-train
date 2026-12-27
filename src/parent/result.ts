/** The placement result in the parent's hands: apply it, move it one station, ask again. */
import { STAGE_IDS, stageNumber, type ChildState, type PlacementResult, type StageId } from '../types';
import { applyPlacement } from '../engine';
import { CURE, draftOf, resultOf, startRun, type Run } from '../placement';
import { hash } from '../engine/rng';

/** cards are seeded again while the child has not practised anything yet */
const fresh = (s: ChildState): ChildState => (s.attempts.some((a) => a.mode !== 'placement') ? s : { ...s, cards: [] });
export function finishPlacement(s: ChildState, run: Run, now: number): ChildState {
  const timed = run.reactionMs > 0 ? { reactionMs: run.reactionMs, reactionAt: now } : {};
  return applyPlacement(fresh({ ...s, ...timed }), resultOf(run), now);
}
/** where the game itself put the child */
export const gameStart = (r: PlacementResult): StageId => (r.slowGroup ? CURE[r.slowGroup] : r.frontier);
/** null when it would be more than one station away from what the game found */
export function movedBy(r: PlacementResult, step: 1 | -1): StageId | null {
  const to = stageNumber(r.startStage) + step;
  return to >= 1 && to <= 36 && Math.abs(to - stageNumber(gameStart(r))) <= 1 ? STAGE_IDS[to - 1]! : null;
}
export function moveStart(s: ChildState, step: 1 | -1, now: number): ChildState {
  const r = s.placement, to = r && movedBy(r, step);
  if (!r || !to) return s;
  return applyPlacement(fresh(s), { ...r, startStage: to, reason: to === gameStart(r) ? (r.slowGroup ? 'slow' : 'frontier') : 'parent-choice' }, now);
}
/** the game again with new numbers; finished lessons stay */
export const playAgain = (s: ChildState, now: number): ChildState => ({
  ...s, placement: null, openStages: [], placementDraft: draftOf(startRun(s.profile.age, { by: 'age' }, hash(`${s.profile.id}:${now}`))),
});
