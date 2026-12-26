/** Gap finder: two questions a day from an old stage that was never asked. Owner: ENGINE. Rules: 03-child.md "كشف الفجوات" */
import { stageNumber, stageOf, type Attempt, type PlacementResult, type StageId } from '../types';
import { dayOf } from '../engine/days';

export interface GapCheck { ask: StageId | null; skipTest: StageId | null }
const gapAnswers = (attempts: Attempt[], stage: StageId) => attempts.filter((a) => a.mode === 'gap' && stageOf(a.lessonId) === stage);

/** the nearest old stage still to be asked; null when all are checked */
export function nextGapCheck(result: PlacementResult, attempts: Attempt[]): StageId | null {
  return [...result.toCheck]
    .filter((s) => stageNumber(s) < stageNumber(result.startStage) && gapAnswers(attempts, s).length < 2)
    .sort((a, b) => stageNumber(b) - stageNumber(a))[0] ?? null;
}
/** today's gap work: a stage to ask about, or the skip test of a stage whose two answers were both wrong on an earlier day */
export function gapCheck(result: PlacementResult | null, attempts: Attempt[], passed: StageId[], returning: StageId[], now: number): GapCheck {
  const none = { ask: null, skipTest: null };
  if (!result) return none;
  const today = dayOf(now);
  const open = result.toCheck.filter((s) => !passed.includes(s) && !returning.includes(s) && stageNumber(s) < stageNumber(result.startStage));
  const failed = open.find((s) => { const two = gapAnswers(attempts, s).slice(0, 2); return two.length === 2 && two.every((a) => !a.correct && dayOf(a.at) < today); });
  if (failed) return attempts.some((a) => a.mode === 'stage' && stageOf(a.lessonId) === failed && dayOf(a.at) === today) ? none : { ask: null, skipTest: failed };
  if (attempts.some((a) => a.mode === 'gap' && dayOf(a.at) === today)) return none;
  return { ask: nextGapCheck(result, attempts), skipTest: null };
}
