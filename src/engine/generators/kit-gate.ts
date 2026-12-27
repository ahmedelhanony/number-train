/** Placement gates out of the same generators: four questions of a stage, new numbers each time. */
import type { Lesson, QuestionType, StageId } from '../../types';
import { worldOf } from '../../types';
import type { Gate } from '../../placement/types';
import type { Generator } from './types';

/** `args` as in a lesson: heard numbers, stories, range */
export function gate(stage: StageId, items: [type: QuestionType, gen: Generator][], args: Record<string, unknown> = {}): Gate {
  const world = worldOf(stage), garden = world === 'garden', none = { ar: '', en: '' };
  const lesson: Lesson = { id: `${stage}-1`, world, stage, title: none, strategy: '', buildsOn: [], numbers: [], gen: { kind: 'gate', args }, targetMs: null, games: { learn: 'train-race', speed: null, apply: null }, questionTypes: items.map(([t]) => t), mistakes: [], video: { minutes: 0, stops: 0 }, terms: [], youtubeIds: { ar: [], en: [] }, parentCard: { goal: none, idea: none, offline: none } };
  if (items.length !== 4) throw new Error(`Gate ${stage} needs four questions`);
  return { stage, kind: garden ? 'pictures' : 'typed', make: (rng, gender) => items.map(([type, gen]) => gen({ lesson, type, level: garden ? 4 : 6, rng, gender })) };
}
