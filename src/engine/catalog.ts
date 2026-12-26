/** What the engine needs to know about a lesson. Uses the loaded lesson file when there is one, the index otherwise. Owner: ENGINE. */
import { lesson, lessonList, lessonsOf } from '../content';
import { SUPPORT } from '../games/support';
import { STAGE_IDS, stageNumber, stageOf, worldOf, type GameId, type Lesson, type LessonId, type QuestionType, type StageId, type World } from '../types';

export const WRITTEN_STAGES: ReadonlySet<StageId> = new Set(['a-9', 'a-10', 'a-12', 'm-7', 'm-8', 'd-5', 'd-6']);
/** final time by stage in ms, used until the lesson file is loaded (06-forms.md) */
const STAGE_TARGET: Record<string, number | null> = {
  'a-1': 2000, 'a-2': 3000, 'a-3': 3000, 'a-4': 3000, 'a-5': 4000, 'a-6': 8000, 'a-7': 8000, 'a-8': 10000, 'a-11': 10000,
  'm-1': 3000, 'm-2': 3000, 'm-3': 3000, 'm-4': 3000, 'm-5': 3000, 'm-6': 10000,
  'd-1': 3000, 'd-2': 3000, 'd-3': 5000, 'd-4': 10000, 'd-7': 10000,
};

export interface LessonMeta { id: LessonId; stage: StageId; world: World; written: boolean; targetMs: number | null; types: QuestionType[] }

const loadedLesson = (id: LessonId): Lesson | null => { try { return lesson(id); } catch { return null; } };
const gameOf = new Map<LessonId, GameId>(lessonList.map((l) => [l.id, l.game]));

function fallbackTypes(id: LessonId, written: boolean): QuestionType[] {
  const own = SUPPORT[gameOf.get(id) ?? 'train-race'] ?? [];
  const base: QuestionType[] = worldOf(id) === 'garden' ? ['choose-number', 'match-quantity', 'hear-pick', 'before-after']
    : written ? ['written', 'missing-digit', 'fix-mistake', 'choose-number', 'estimate', 'word-problem']
    : ['type-answer', 'missing-number', 'choose-number', 'true-false', 'compare', 'match-picture', 'match-pairs', 'drag-number'];
  return [...new Set([...own, ...base])];
}
export function lessonMeta(id: LessonId): LessonMeta {
  const l = loadedLesson(id), stage = stageOf(id), world = worldOf(id);
  const written = WRITTEN_STAGES.has(stage) && (!l || l.questionTypes.includes('written'));
  const targetMs = world === 'garden' || written ? null : l ? l.targetMs : stage in STAGE_TARGET ? STAGE_TARGET[stage]! : null;
  return { id, stage, world, written, targetMs, types: l?.questionTypes ?? fallbackTypes(id, written) };
}
export const lessonIds = (stage: StageId): LessonId[] => lessonsOf(stage).map((l) => l.id);
export const stagesOfWorld = (w: World): StageId[] => STAGE_IDS.filter((s) => worldOf(s) === w);
export const stageAt = (n: number): StageId => STAGE_IDS[Math.min(36, Math.max(1, n)) - 1]!;
export const isBefore = (a: StageId, b: StageId): boolean => stageNumber(a) < stageNumber(b);
