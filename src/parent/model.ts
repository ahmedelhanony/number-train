/** Everything the parent page shows, as data. Pure: the engine measures, this only gathers. */
import { STAGE_IDS, stageNumber, stageOf, worldOf, type Attempt, type ChildState, type SpeedMedians, type StageId } from '../types';
import { answersBehind, answersLeft, computeMetrics, currentStage, filmStops, gardenMeasures, lessonIds, nextLesson, playDays, playMs, speedChange, stageRuns, summary, weeklyReport, writtenReport, type MetricKey } from '../engine';
import { factOf, groupOfFact } from '../engine/facts';

export const METRICS: MetricKey[] = ['accuracy', 'thinkingMs', 'perMinute', 'helpShare', 'retention'];
export type Mark = 'ahead' | 'passed' | 'now' | 'return';
export interface Station { id: StageId; n: number; mark: Mark; start: boolean }

export function stationLine(s: ChildState): Station[] {
  const now = s.placement ? currentStage(s) : null;
  return STAGE_IDS.map((id) => ({
    id, n: stageNumber(id), start: s.placement !== null && s.profile.startStage === id,
    mark: s.returnStages.includes(id) ? 'return' : id === now ? 'now' : s.passedStages.includes(id) || (s.placement !== null && stageNumber(id) < stageNumber(s.profile.startStage) && !s.openStages.includes(id)) ? 'passed' : 'ahead',
  }));
}
export function report(s: ChildState, now: number) {
  const garden = s.attempts.filter((a) => worldOf(a.lessonId) === 'garden' && a.mode !== 'placement');
  const trains = s.attempts.filter((a) => worldOf(a.lessonId) !== 'garden' && a.mode !== 'placement');
  const stage = currentStage(s), inGarden = stage !== null && worldOf(stage) === 'garden';
  const last = stage ? stageRuns(s, stage).at(-1) ?? null : null;
  return {
    say: summary(s, now),
    stations: stationLine(s),
    stage: stage ? { id: stage, done: lessonIds(stage).filter((l) => s.doneLessons.includes(l)).length, total: lessonIds(stage).length, test: last } : null,
    next: nextLesson(s),
    showGarden: inGarden || garden.length > 0, showTrains: !inGarden || trains.length > 0,
    metrics: computeMetrics(s.attempts, s.reactionMs, { world: 'trains' }), left: answersLeft(s.attempts, { world: 'trains' }),
    garden: gardenMeasures(s.attempts), gardenLeft: answersLeft(s.attempts, { world: 'garden' }),
    errors: computeMetrics(s.attempts, s.reactionMs, { world: inGarden ? 'garden' : 'trains' }).topErrors,
    month: speedChange(s, now),
    written: writtenReport(s.attempts),
    stops: filmStops(s.attempts), again: [...new Set(s.attempts.filter((a) => a.mode === 'video' && a.firstTry && !a.correct).map((a) => a.lessonId))].slice(-3),
    minutes: Math.round(playMs(s.attempts.filter((a) => a.mode !== 'placement')) / 60_000), days: playDays(s),
    week: weeklyReport(s, now),
  };
}
export type Report = ReturnType<typeof report>;

/** the answers a touched number came from, newest first */
export function behind(s: ChildState, key: MetricKey | keyof Report['garden'] | 'written' | 'stops' | 'month' | `error:${string}` | `card:${string}` | `group:${keyof SpeedMedians}`): Attempt[] {
  const first = s.attempts.filter((a) => a.firstTry && a.mode !== 'placement');
  const garden = first.filter((a) => worldOf(a.lessonId) === 'garden');
  const list = (METRICS as string[]).includes(key) ? answersBehind(key as MetricKey, s.attempts, { world: 'trains' })
    : key.startsWith('error:') ? first.filter((a) => !a.correct && a.mode !== 'video' && a.errorType === key.slice(6))
    : key.startsWith('card:') ? s.attempts.filter((a) => a.firstTry && a.cardId === key.slice(5))
    : key.startsWith('group:') ? first.filter((a) => a.correct && a.timeValid && factOf(a.cardId) !== null && groupOfFact(factOf(a.cardId)!) === key.slice(6))
    : key === 'written' ? first.filter((a) => a.step !== null || ['a-9', 'a-10', 'a-12', 'm-7', 'm-8', 'd-5', 'd-6'].includes(stageOf(a.lessonId)))
    : key === 'stops' ? first.filter((a) => a.mode === 'video')
    : key === 'pictureSums' ? garden.filter((a) => !a.hintUsed && ['g-7', 'g-8'].includes(stageOf(a.lessonId)))
    : garden.filter((a) => /^(num|ten):/.test(a.cardId));
  return [...list].sort((a, b) => b.at - a.at);
}
