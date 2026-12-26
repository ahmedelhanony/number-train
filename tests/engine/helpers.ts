/** Small helpers for the engine tests. */
import { checkAnswer } from '../../src/engine';
import { newChild } from '../../src/app/store';
import type { Attempt, Card, ChildProfile, ChildState, PlacementState, SpeedMedians } from '../../src/types';

export const DAY = 86_400_000;
export const now = new Date(2026, 0, 5, 10).getTime();
export const s = (lo: number, hi: number, asked: number, start: number, cap: number, step: number): PlacementState => ({ lo, hi, asked, start, cap, step });
export const speed = (o: Partial<SpeedMedians>): SpeedMedians => ({ to10: null, add20: null, sub20: null, key: null, mid: null, hard: null, div: null, ...o });
export const attempt = (o: Partial<Attempt> = {}): Attempt => ({
  id: 'x', childId: 'child-1', lessonId: 'a-3-3', cardId: 'add:5+8', mode: 'learn', lang: 'ar', support: 6, hintUsed: false, firstTry: true,
  correct: true, answer: '13', errorType: null, step: null, firstTapMs: 1500, submitMs: 2000, timeValid: true, at: now, ...o,
});
export const ok = attempt();
export const fast = ok;
export const wrong = attempt({ correct: false, errorType: 'other' });
export const slow5s = attempt({ firstTapMs: 5000 });
export const withHint = attempt({ hintUsed: true });
export const first19 = Array<Attempt>(19).fill(ok);
export const box = (n: Card['box']): Card => ({ id: 'add:5+8', childId: 'child-1', box: n, dueAt: now, lastAt: now - DAY });
export const q = (prompt: string): Parameters<typeof checkAnswer>[0] => {
  const [, a, op, b] = prompt.match(/^(\d+)([+\-*/])(\d+)$/)!;
  const x = Number(a), y = Number(b);
  return { prompt, answer: String(op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : x / y), choices: [] };
};
export const wagon = { one: 'عربية', two: 'عربيتين', many: 'عربيات', fem: true };
export const rider = { one: 'راكب', two: 'راكبين', many: 'ركاب', fem: false };
export const profile = (o: Partial<ChildProfile> = {}): ChildProfile => ({
  id: 'child-1', name: 'child-1', gender: 'm', age: 8, lang: 'ar', digits: 'arab', avatar: 'fox', nameAudio: { kind: 'generic', ref: null },
  registeredBy: 'parent', sessionMinutes: 20, speedEnabled: true, youtubeEnabled: false, startStage: 'a-3', createdAt: now, ...o,
});
export const child = (p: Partial<ChildProfile> = {}, o: Partial<ChildState> = {}): ChildState => ({ ...newChild(profile(p)), openStages: [p.startStage ?? 'a-3'], ...o });
