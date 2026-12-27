/** Compact lesson files. A stage file holds only what is new in each lesson; `stage()` fills the rest from the index and gives full Lesson objects.
 *  Owner: BUILDER. Guide: docs/BUILDER.md. The app never loads this folder: `npm run content` writes the full lessons to src/content/world-*.json. */
import type { BiText, Lesson, LessonId, NumberRule, NumRange, QuestionType } from '../../types';
import { stageOf, worldOf } from '../../types';
import type { Story } from '../../engine/generators/kit-stories';
import { lessonList, secrets } from '../index';

/** [Arabic, English] */
export type Two = [ar: string, en: string];
/** a story for a word problem; its recorded line is `story.<lesson>.<place in the list, from 1>` */
export interface StoryDraft { op: Story['op']; text: Two; parts?: [Two, Two]; compare?: boolean; use?: Story['use'] }

/** what may be set for a whole stage and changed in a lesson */
export interface Shared {
  types?: QuestionType[];
  /** final time in ms; null = no speed goal */
  targetMs?: number | null;
  mistakes?: string[];
  terms?: string[];
  youtube?: { ar?: string[]; en?: string[] };
}
export interface LessonDraft extends Shared {
  id: LessonId;
  /** kind of generator, src/engine/generators/<world>.ts or a ready one (docs/BUILDER.md) */
  gen: string;
  args?: Record<string, unknown>;
  numbers: NumberRule[];
  /** the goal, the idea with an example, two minutes without a screen */
  parent: { goal: Two; idea: Two; offline: Two };
  /** default: the name of the generator */
  strategy?: string;
  /** default: the two lessons before this one in the same world */
  buildsOn?: LessonId[];
  /** question stops of the film; default 4 in the trains, 2 in the garden */
  stops?: number;
  /** only what differs from the rule: learn from the index, then train-race and ticket-window, in the garden nothing */
  games?: Partial<Lesson['games']>;
  /** numbers and sums recorded for this lesson: ["607", "47+38"] */
  heard?: string[];
  stories?: StoryDraft[];
}
const range = (x: number | NumRange): NumRange => (typeof x === 'number' ? [x, x] : x);
/** rule('+', 8, [3, 9]) = eight and three to nine. The third range limits the answer; without it any answer is fine. */
export function rule(op: NumberRule['op'], a: number | NumRange, b: number | NumRange = 0, result?: number | NumRange, more: Pick<NumberRule, 'carry' | 'zeroIn' | 'remainder'> = {}): NumberRule {
  const A = range(a), B = range(b), all: NumRange = op === '+' ? [A[0] + B[0], A[1] + B[1]] : op === '-' ? [Math.max(0, A[0] - B[1]), A[1] - B[0]] : op === '*' ? [A[0] * B[0], A[1] * B[1]] : op === '/' ? [Math.floor(A[0] / Math.max(1, B[1])), Math.floor(A[1] / Math.max(1, B[0]))] : A;
  return { op, a: A, b: B, result: result === undefined ? all : range(result), ...more };
}
const two = ([ar, en]: Two): BiText => ({ ar, en });
const order: LessonId[] = [...lessonList.map((l) => l.id), ...secrets.map((s) => s.id)];

export function fillLesson(d: LessonDraft, shared: Shared = {}): Lesson {
  const info = lessonList.find((l) => l.id === d.id) ?? secrets.find((s) => s.id === d.id); if (!info) throw new Error(`Lesson ${d.id} is not in the curriculum`);
  const world = worldOf(d.id), garden = world === 'garden', secret = world === 'secret', learn = d.games?.learn ?? ('game' in info ? info.game : 'track-switch');
  const free = (g: 'train-race' | 'ticket-window') => (learn === g ? 'track-switch' as const : g), quiet = garden || secret;
  const args = { ...d.args, ...(d.heard ? { heard: d.heard } : {}), ...(d.stories ? { stories: d.stories.map((s, i): Story => ({ n: i + 1, op: s.op, text: two(s.text), ...(s.parts ? { parts: [two(s.parts[0]), two(s.parts[1])] } : {}), ...(s.compare ? { compare: true } : {}), ...(s.use ? { use: s.use } : {}) })) } : {}) };
  const types = d.types ?? shared.types; if (!types) throw new Error(`Lesson ${d.id} has no question types`);
  const target = d.targetMs !== undefined ? d.targetMs : shared.targetMs; if (target === undefined && !quiet) throw new Error(`Lesson ${d.id} needs targetMs (null = no speed goal)`);
  const at = order.indexOf(d.id), before = order.slice(0, at).filter((id) => worldOf(id) === world || (secret && worldOf(id) !== 'secret')).slice(-2), youtube = { ...shared.youtube, ...d.youtube };
  return {
    id: d.id, world, stage: stageOf(d.id), title: info.title, strategy: d.strategy ?? d.gen, buildsOn: d.buildsOn ?? before, numbers: d.numbers, gen: { kind: d.gen, ...(Object.keys(args).length ? { args } : {}) }, targetMs: target ?? null,
    games: { learn, speed: d.games?.speed !== undefined ? d.games.speed : quiet ? null : free('train-race'), apply: d.games?.apply !== undefined ? d.games.apply : quiet ? null : free('ticket-window') },
    questionTypes: types, mistakes: d.mistakes ?? shared.mistakes ?? [], video: { minutes: info.minutes, stops: d.stops ?? (garden ? 2 : 4) }, terms: d.terms ?? shared.terms ?? [], youtubeIds: { ar: youtube.ar ?? [], en: youtube.en ?? [] },
    parentCard: { goal: two(d.parent.goal), idea: two(d.parent.idea), offline: two(d.parent.offline) },
  };
}
/** All lessons of one stage file: `export default stage('a-3', { what they share }, [ lessons ])`. The secrets are the stage 's'. */
export function stage(id: string, shared: Shared, lessons: LessonDraft[]): Lesson[] {
  const odd = lessons.filter((l) => !l.id.startsWith(`${id}-`)); if (odd.length) throw new Error(`Stage file ${id} holds ${odd.map((l) => l.id).join(', ')}`);
  return lessons.map((l) => fillLesson(l, shared));
}
