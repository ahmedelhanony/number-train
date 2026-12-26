/** Help ladder, personal target, review boxes. Owner: ENGINE. */
import type { Attempt, Card, SupportLevel } from '../types';

export const DAY = 86_400_000;
export const BOX_DAYS = [1, 2, 4, 8, 16, 32] as const;
export function nextSupport(level: SupportLevel, recent: Pick<Attempt, 'correct' | 'firstTry'>[]): SupportLevel {
  const two = recent.slice(-2); if (two.length < 2) return level;
  if (two.every((a) => a.correct && a.firstTry)) return Math.min(level + 1, 7) as SupportLevel;
  if (two.every((a) => !a.correct || !a.firstTry)) return Math.max(level - 1, 1) as SupportLevel;
  return level;
}
export const currentTarget = (finalMs: number, medianMs: number | null): number => (medianMs === null ? 2 * finalMs : Math.max(finalMs, 0.8 * medianMs));
export function moveCard(card: Card, attempt: Pick<Attempt, 'correct' | 'hintUsed' | 'firstTapMs' | 'timeValid'>, targetMs: number | null, now: number): Card {
  let box: number = card.box;
  if (!attempt.correct) box = 1;
  else if (attempt.hintUsed) box -= 1;
  else if (targetMs === null || attempt.timeValid === false || attempt.firstTapMs <= targetMs) box += targetMs !== null && attempt.timeValid === false ? 0 : 1;
  else if (attempt.firstTapMs > 2 * targetMs) box -= 1;
  const b = Math.min(6, Math.max(1, box)) as Card['box'];
  return { ...card, box: b, lastAt: now, dueAt: now + BOX_DAYS[b - 1]! * DAY };
}
