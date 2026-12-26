/** What grows in the child's garden. Owner: APP. Rules: 04-world.md "الجنينة" */
import type { ChildState, LessonId } from '../types';
import type { CritterKind } from '../shapes/states';
import { isBefore, numberCardId, stagesOfWorld } from '../engine';
import { stageOf } from '../types';

/** the numbers each lesson brings; zero has no flower because zero means no flowers */
const BRINGS: Record<LessonId, number[]> = {
  'g-2-1': [1], 'g-2-2': [2], 'g-2-3': [3], 'g-2-5': [4], 'g-2-6': [5], 'g-3-1': [6], 'g-3-2': [7], 'g-3-3': [8], 'g-3-4': [9], 'g-3-5': [10],
  'g-5-1': [11], 'g-5-2': [12], 'g-5-3': [13, 14], 'g-5-4': [15, 16], 'g-5-5': [17, 18], 'g-5-6': [19, 20], 'g-9-1': [30], 'g-9-2': [40, 50], 'g-9-4': [60, 70, 80, 90, 100],
};
export type Look = 'none' | 'bud' | 'open';
/** a bud when the number is known, an open flower when it was right again on another day */
export function numberFlowers(s: ChildState): { n: number; look: Look }[] {
  return Object.entries(BRINGS).flatMap(([lesson, numbers]) => {
    const stage = stageOf(lesson), passed = s.passedStages.includes(stage) || isBefore(stage, s.profile.startStage), known = passed || s.doneLessons.includes(lesson);
    return numbers.map((n) => {
      const card = s.cards.find((c) => c.id === numberCardId(n));
      return { n, look: !known ? 'none' as const : (card ? card.box >= 2 : passed) ? 'open' as const : 'bud' as const };
    });
  });
}
/** lessons without a new number are paid with an animal from their own place */
const LIVES: Record<string, CritterKind> = { 'g-1': 'butterfly', 'g-2': 'bee', 'g-3': 'bee', 'g-4': 'rabbit', 'g-5': 'butterfly', 'g-6': 'bird', 'g-7': 'bird', 'g-8': 'duck', 'g-9': 'rabbit' };
export function animals(s: ChildState): { kind: CritterKind; n: number }[] {
  const count = new Map<CritterKind, number>();
  for (const id of s.doneLessons) { const kind = LIVES[stageOf(id)]; if (kind && !BRINGS[id]) count.set(kind, (count.get(kind) ?? 0) + 1); }
  return [...count].map(([kind, n]) => ({ kind, n }));
}
export const GARDEN = stagesOfWorld('garden');
