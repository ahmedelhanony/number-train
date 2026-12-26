/** Card ids, the 333 facts and the 75 garden cards. Owner: ENGINE. */
import { STAGE_IDS, stageOf, type LessonId, type SpeedMedians, type StageId } from '../types';
import { lessonIds, WRITTEN_STAGES } from './catalog';

export type Op = '+' | '-' | '*' | '/';
export interface Fact { id: string; op: Op; a: number; b: number; answer: number }

/** the card of a fact, null when the numbers are not one of the 333 */
export function cardOf(op: Op, a: number, b: number): string | null {
  const small = (x: number, max = 10) => Number.isInteger(x) && x >= 1 && x <= max;
  if (op === '+') return small(a) && small(b) ? `add:${Math.min(a, b)}+${Math.max(a, b)}` : null;
  if (op === '-') return small(b) && small(a - b) ? `sub:${a}-${b}` : null;
  if (op === '*') return small(a, 12) && small(b, 12) ? `mul:${Math.min(a, b)}x${Math.max(a, b)}` : null;
  return small(b) && small(a / b) ? `div:${a}/${b}` : null;
}
export const lessonCardId = (lesson: LessonId): string => `lesson:${lesson}`;
export const numberCardId = (n: number): string | null => (n >= 0 && n <= 20 ? `num:${n}` : n >= 30 && n <= 100 && n % 10 === 0 ? `ten:${n}` : null);

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const fact = (op: Op, a: number, b: number): Fact => ({ id: cardOf(op, a, b)!, op, a, b, answer: op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b });

export const FACTS: readonly Fact[] = [
  ...range(1, 10).flatMap((a) => range(a, 10).map((b) => fact('+', a, b))),
  ...range(1, 10).flatMap((d) => range(1, 10).map((b) => fact('-', d + b, b))),
  ...range(1, 12).flatMap((a) => range(a, 12).map((b) => fact('*', a, b))),
  ...range(1, 10).flatMap((q) => range(1, 10).map((b) => fact('/', q * b, b))),
];
const byId = new Map(FACTS.map((f) => [f.id, f]));
export const factOf = (id: string): Fact | null => byId.get(id) ?? null;

export function groupOfFact(f: Fact): keyof SpeedMedians {
  if (f.op === '+') return f.answer <= 10 ? 'to10' : 'add20';
  if (f.op === '-') return f.a <= 10 ? 'to10' : 'sub20';
  if (f.op === '/') return 'div';
  const has = (...n: number[]) => n.includes(f.a) || n.includes(f.b);
  return has(2, 5, 10) ? 'key' : has(3, 4, 6, 8) ? 'mid' : 'hard';
}
export function stageOfFact(f: Fact): StageId {
  if (f.op === '+') return f.answer <= 10 ? 'a-1' : 'a-3';
  if (f.op === '-') return f.a <= 10 ? 'a-1' : 'a-4';
  if (f.op === '/') return 'd-2';
  return f.a === 1 || f.b === 1 ? 'm-1' : ({ key: 'm-2', mid: 'm-3', hard: 'm-4' } as Record<string, StageId>)[groupOfFact(f)]!;
}
const FACT_STAGES = new Set(FACTS.map(stageOfFact).filter((s) => s !== 'm-1'));
const LESSON_CARD_STAGES = ['g-1', 'g-4', 'g-6', 'g-7', 'g-8', 'g-9'];
const GARDEN_NUMBERS: Record<string, number[]> = { 'g-2': range(0, 5), 'g-3': range(6, 10), 'g-5': range(11, 20), 'g-9': range(3, 10).map((t) => t * 10) };

export const GARDEN_CARD_IDS: readonly string[] = [
  ...range(0, 20).map((n) => `num:${n}`), ...range(3, 10).map((t) => `ten:${t * 10}`),
  ...LESSON_CARD_STAGES.flatMap((s) => lessonIds(s).map(lessonCardId)),
];
/** true when a finished lesson of this stage gets a card of its own */
export const hasLessonCard = (stage: StageId): boolean => (stage.startsWith('g-') ? LESSON_CARD_STAGES.includes(stage) : !FACT_STAGES.has(stage));
/** the fact and number cards that a whole stage stands for */
export const stageCardIds = (stage: StageId): string[] => [
  ...FACTS.filter((f) => stageOfFact(f) === stage).map((f) => f.id),
  ...(GARDEN_NUMBERS[stage] ?? []).map((n) => numberCardId(n)!),
];
export const isGardenCard = (id: string): boolean => id.startsWith('num:') || id.startsWith('ten:') || id.startsWith('lesson:g-');
/** a column or long division card counts as four */
export const cardWeight = (id: string): number => (id.startsWith('lesson:') && WRITTEN_STAGES.has(stageOf(id.slice(7))) ? 4 : 1);
export const cardStage = (id: string): StageId | null => {
  if (id.startsWith('lesson:')) return stageOf(id.slice(7));
  const f = factOf(id); if (f) return stageOfFact(f);
  return STAGE_IDS.find((s) => GARDEN_NUMBERS[s]?.some((n) => numberCardId(n) === id)) ?? null;
};
