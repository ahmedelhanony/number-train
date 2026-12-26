/** When is a lesson mastered? Owner: ENGINE. Rules: 06-forms.md "إمتى الدرس يبقى متقن" */
import type { Attempt, LessonId } from '../types';
import { lessonMeta } from './catalog';
import { dayOf, median } from './days';

export function isMastered(attempts: Attempt[], lessonId: LessonId, opt: { speedEnabled: boolean; reactionMs?: number }): boolean {
  const m = lessonMeta(lessonId), garden = m.world === 'garden';
  const level = garden ? 4 : 6, size = garden ? 5 : m.written ? 10 : 20, need = garden ? 4 : m.written ? 9 : 18;
  const last = attempts.filter((a) => a.lessonId === lessonId && a.support >= level && a.mode !== 'placement' && a.mode !== 'video').slice(-size);
  if (last.length < size || last.filter((a) => a.correct && a.firstTry && !a.hintUsed).length < need) return false;
  if (new Set(last.map((a) => dayOf(a.at))).size < 2) return false;
  if (!opt.speedEnabled || m.targetMs === null) return true;
  const t = median(last.filter((a) => a.correct && a.timeValid).map((a) => a.firstTapMs - (opt.reactionMs ?? 0)));
  return t !== null && t <= m.targetMs;
}
