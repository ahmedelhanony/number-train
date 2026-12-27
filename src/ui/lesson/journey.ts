/** The way through a lesson, step by step, and what each step asks. Pure. Owner: LESSON. Rules: 02-methods.md "رحلة الدرس" */
import type { Lang, Lesson, LessonId, SupportLevel } from '../../types';
import type { RunResult, Slot } from './run';

export type Step = 'remember' | 'reminder' | 'film' | 'together' | 'offer' | 'cure' | 'alone' | 'race' | 'apply' | 'exit' | 'repair' | 'champion' | 'how' | 'result';
/** full: the whole lesson. cure: the short lesson after a round that was not enough. race: only the speed game of a known lesson. */
export type Way = 'full' | 'cure' | 'race';
export interface Score { right: number; total: number; helped: boolean }
export interface Place {
  way: Way; step: Step;
  /** language of this lesson when it is not the child's own */
  lang: Lang | null;
  /** answers of "together" and "alone": they open the race and give the stars */
  learn: Score; level: SupportLevel;
  race: { perMinute: number; beatSelf: boolean } | null;
  exit: { right: number; total: number; passed: boolean; note: string | null } | null;
  /** wrong questions of the last round, to be repaired */
  wrong: Slot[];
  champion: boolean | null; how: string | null; stars: number;
}
export const newPlace = (way: Way, step: Step, lang: Lang | null = null): Place => ({ way, step, lang, learn: { right: 0, total: 0, helped: false }, level: 2, race: null, exit: null, wrong: [], champion: null, how: null, stars: 0 });
export const placeKey = (childId: string, lessonId: LessonId): string => `${childId}/${lessonId}`;
export const runKey = (childId: string, lessonId: LessonId, step: Step): string => `${childId}/${lessonId}/${step}`;

export interface LessonFacts { garden: boolean; written: boolean; /** there is an earlier lesson to remember */ builds: boolean; apply: boolean; /** the child may race and the lesson has a race */ race: boolean }
export const factsOf = (l: Pick<Lesson, 'world' | 'buildsOn' | 'games'>, o: { written: boolean; speedEnabled: boolean }): LessonFacts => ({ garden: l.world === 'garden', written: o.written, builds: l.buildsOn.length > 0, apply: !!l.games.apply, race: o.speedEnabled && !!l.games.speed && l.world !== 'garden' });

/** the race opens at nine right out of ten in this lesson */
export const raceIsOpen = (p: Pick<Place, 'learn'>, f: LessonFacts): boolean => f.race && p.learn.total > 0 && p.learn.right / p.learn.total >= 0.9;
export const firstStep = (f: LessonFacts): Step => (f.builds && !f.garden ? 'remember' : 'film');
/** `forgot`: both questions of the start went wrong */
export function stepAfter(p: Place, f: LessonFacts, forgot = false): Step {
  switch (p.step) {
    case 'remember': return forgot ? 'reminder' : 'film';
    case 'reminder': return 'film';
    case 'film': return 'together';
    case 'together': return f.garden ? 'alone' : 'offer';
    case 'offer': case 'cure': return 'alone';
    case 'alone': return p.way === 'cure' || f.garden ? 'exit' : raceIsOpen(p, f) ? 'race' : f.apply ? 'apply' : 'exit';
    case 'race': return p.way === 'race' ? 'result' : f.apply ? 'apply' : 'exit';
    case 'apply': return 'exit';
    case 'exit': return p.wrong.length ? 'repair' : afterExit(p, f);
    case 'repair': return afterExit(p, f);
    case 'champion': return 'how';
    case 'how': case 'result': return 'result';
  }
}
/** the third star: beating his own time, or a champion question where there was no race */
const afterExit = (p: Place, f: LessonFacts): Step => (!p.exit?.passed || f.garden ? 'result' : p.race ? 'how' : 'champion');
/** which screen shows a step */
export const screenOf = (s: Step): 'lesson' | 'film' | 'together' | 'practice' | 'lesson-result' => (s === 'remember' || s === 'reminder' ? 'lesson' : s === 'film' ? 'film' : s === 'together' || s === 'offer' ? 'together' : s === 'result' ? 'lesson-result' : 'practice');

const times = (n: number, slot: Slot): Slot[] => Array.from({ length: n }, () => ({ ...slot }));
/** long written sums take minutes: four of them, one step up after each clean one, instead of eight */
export const isLong = (l: Pick<Lesson, 'stage'>, written: boolean): boolean => written && ['a-12', 'm-8', 'd-5', 'd-6'].includes(l.stage);
export function slotsOf(step: 'remember' | 'together' | 'alone' | 'race' | 'apply' | 'champion', l: Lesson, o: { written: boolean; way: Way; level: SupportLevel; /** the lessons to remember that can be asked now */ older?: LessonId[] }): Slot[] {
  const older = o.older ?? l.buildsOn, own: Slot = { lessonId: l.id, type: null, level: null }, garden = l.world === 'garden';
  if (step === 'remember') return older.length ? times(2, own).map((s, i) => ({ ...s, lessonId: older[i % older.length]!, level: 4 })) : [];
  if (step === 'together') return times(garden ? 3 : 4, { ...own, level: 1 });
  if (step === 'alone') return o.way === 'cure' ? times(4, own).map((s, i) => ({ ...s, level: (garden ? Math.min(4, i + 1) : i + 2) as SupportLevel })) : times(garden ? 5 : isLong(l, o.written) ? 4 : 8, own);
  if (step === 'race') return times(160, { ...own, level: 7 });
  // the first story comes with its picture
  if (step === 'apply') return times(2, { ...own, type: l.questionTypes.includes('word-problem') ? 'word-problem' : null }).map((s, i) => ({ ...s, level: (i ? Math.min(6, Math.max(4, o.level)) : 3) as SupportLevel }));
  return times(1, { ...own, ...(o.written ? { type: 'written' as const } : {}), level: 7 });
}
/** a minute for facts, up to a minute and a half for long sums */
export const raceSeconds = (targetMs: number | null): number => (targetMs === null || targetMs <= 4000 ? 60 : targetMs <= 5000 ? 75 : 90);
export const addScore = (a: Score, r: RunResult): Score => ({ right: a.right + r.right, total: a.total + r.total, helped: a.helped || r.helped });
export const wrongOf = (r: RunResult): Slot[] => r.log.filter((o) => !o.correct).map((o) => ({ lessonId: o.q.lessonId, type: o.q.type, level: o.q.level, ready: { ...o.q, id: `${o.q.id}:again` } }));
/** Language of a lesson: English always goes with 123, Arabic keeps the child's digits. The child's own settings stay as they are. */
export const digitsFor = (lang: Lang, own: 'arab' | 'latn'): 'arab' | 'latn' => (lang === 'en' ? 'latn' : own);
