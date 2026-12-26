/** All answers of one child as a table for a spreadsheet. Owner: APP. */
import type { ChildState, Lang } from '../types';
import { lessonList, secrets } from '../content';
import { dayKey } from '../app/clock';

const HEAD = {
  ar: ['اليوم', 'الساعة', 'الدرس', 'اسم الدرس', 'الكارت', 'النوع', 'الإجابة', 'صح', 'أول محاولة', 'درجة المساعدة', 'ساعدني', 'زمن أول لمسة (ثانية)', 'الزمن محسوب', 'الغلطة'],
  en: ['Day', 'Time', 'Lesson', 'Lesson name', 'Card', 'Mode', 'Answer', 'Right', 'First try', 'Help level', 'Asked for help', 'First touch (seconds)', 'Time counts', 'Mistake'],
} as const;
/** a cell that a spreadsheet would read as a formula gets an apostrophe */
const cell = (v: string | number): string => { const s = String(v), safe = typeof v === 'string' && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s; return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe; };
export function toCsv(s: ChildState, lang: Lang): string {
  const title = new Map([...lessonList, ...secrets].map((l) => [l.id, l.title[lang]]));
  const rows = s.attempts.map((a) => {
    const d = new Date(a.at), time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    return [dayKey(a.at), time, a.lessonId, title.get(a.lessonId) ?? '', a.cardId, a.mode, a.answer, a.correct ? 1 : 0, a.firstTry ? 1 : 0, a.support, a.hintUsed ? 1 : 0, (a.firstTapMs / 1000).toFixed(1), a.timeValid ? 1 : 0, a.errorType ?? ''];
  });
  return `\uFEFF${[HEAD[lang], ...rows].map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`;
}
