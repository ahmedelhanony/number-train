/** How the parent page says numbers, sums and places. */
import { Fragment, type ReactNode } from 'react';
import { lessonInfo, secrets } from '../content';
import { placeOf, titled } from '../app/words';
import { formatEquation } from '../engine';
import { factOf } from '../engine/facts';
import { t, type Tongue } from '../i18n';
import type { FreePractice, LessonId } from '../types';
import { digitsOf, Equation, Txt } from '../ui/kit';
import { mistake } from './errors';
import type { Report } from './model';

export const num = (who: Tongue, x: number): string => digitsOf(String(Math.round(x * 10) / 10), who.digits).replace('.', who.digits === 'arab' ? '٫' : '.');
export const percent = (who: Tongue, x: number): string => `${num(who, Math.round(x * 100))}${who.digits === 'arab' ? '٪' : '%'}`;
export const secs = (who: Tongue, ms: number): string => num(who, ms / 1000);
export function lessonName(who: Tongue, id: LessonId): string {
  const s = secrets.find((x) => x.id === id);
  try { return titled(who, s?.title ?? lessonInfo(id).title); } catch { return placeOf(who, id.split('-').slice(0, 2).join('-')).place; }
}
export const factTokens = (cardId: string): string[] | null => { const f = factOf(cardId); return f ? [String(f.a), f.op, String(f.b)] : null; };

/** a piece of a sentence: words, or a sum that keeps its own direction */
export type Part = string | { sum: string[] };
export const Parts = ({ parts, who }: { parts: Part[]; who: Tongue }): ReactNode => parts.map((p, i) => <Fragment key={i}>{typeof p === 'string' ? <Txt>{p}</Txt> : <Equation tokens={p.sum} digits={who.digits} />}</Fragment>);
/** the same sentence as one string, for the picture */
export const flat = (parts: Part[], who: Tongue): string => parts.map((p) => (typeof p === 'string' ? p : formatEquation(p.sum, who.digits))).join('');

/** puts `inside` where the words have {facts} or {what} */
const around = (text: string, inside: Part[]): Part[] => { const [a = '', b = ''] = text.split('\u0001'); return [a, ...inside, b]; };
const sums = (who: Tongue, ids: string[]): Part[] => ids.flatMap((id, i) => { const sum = factTokens(id); return sum ? [...(i ? [t(who, 'parent.and')] : []), { sum }] : []; });

export function headline(who: Tongue, say: Report['say']): Part[] {
  if (say.kind === 'early') return [t(who, 'parent.say.early', { n: say.left })];
  const first = say.kind === 'faster' ? t(who, 'parent.say.faster', { group: t(who, `parent.group.${say.group}`), to: secs(who, say.toMs), from: secs(who, say.fromMs) }) : t(who, 'parent.say.steady', { p: percent(who, say.accuracy) });
  const hard = sums(who, say.hard);
  return hard.length ? [first, ' ', ...around(t(who, 'parent.say.hard', { facts: '\u0001' }), hard)] : [first];
}
/** the five lines of the weekly report: time, lessons, progress, what is hard, what comes next */
export function weekLines(who: Tongue, week: Report['week']): Part[][] {
  const hard: Part[] = [...sums(who, week.hard.facts)];
  for (const e of week.hard.errors.slice(0, 2)) hard.push(...(hard.length ? [who.lang === 'ar' ? '، ' : ', '] : []), titled(who, mistake(e).name));
  return [
    [t(who, 'parent.week.time', { m: week.time.minutes, d: week.time.days })],
    [t(who, 'parent.week.lessons', { n: week.lessons.length })],
    around(t(who, 'parent.week.better', { say: '\u0001' }), headline(who, week.better.kind === 'early' ? week.better : { ...week.better, hard: [] })),
    hard.length ? around(t(who, 'parent.week.hard', { what: '\u0001' }), hard) : [t(who, 'parent.week.hardNone')],
    [t(who, 'parent.week.next', { what: week.next ? lessonName(who, week.next) : t(who, 'parent.week.nextTest') })],
  ];
}
export function homeworkName(who: Tongue, h: FreePractice): string {
  const numbers = typeof h.numbers === 'number' ? t(who, 'parent.num.table', { n: h.numbers }) : t(who, `parent.num.${h.numbers}`);
  return t(who, 'parent.homeworkOf', { what: `${t(who, `parent.op.${h.op}`)} ${numbers}`, n: h.questions });
}
