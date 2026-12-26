/** Names of recorded clips. Owner: VOICE. Each clip is one whole sentence or one number on its own. */
import type { Gender, Lang, LessonId, Line } from '../types';
import type { VoiceLine } from '../content/voice/types';
import { NOUNS, sayCount, sayEquation, sayNumber, type NounId, type Op } from './numbers';

const OPKEY: Record<Op, string> = { '+': 'p', '-': 'm', '*': 'x', '/': 'd' };
export const numClip = (n: number): string => `num-${n}`;
export const countClip = (n: number, noun: NounId): string => `cnt-${noun}-${n}`;
/** "تمانية زائد خمسة" */
export const eqClip = (a: number, op: Op, b: number): string => `eq-${a}${OPKEY[op]}${b}`;
/** "تمانية زائد خمسة يساوي تلتاشر" */
export const eqAnswerClip = (a: number, op: Op, b: number): string => `eqa-${a}${OPKEY[op]}${b}`;
/** film sentence; scene and beat count from 0. `latn`: the Arabic line for 123 in a "digit" scene */
export const filmClip = (lesson: LessonId, scene: number, beat: number, latn = false): string => `film-${lesson}.${scene}.${beat}${latn ? '.latn' : ''}`;
/** hint of a film stop, by its id "a-3-3:2" */
export const hintClip = (stopId: string): string => `hint-${stopId.replace(':', '.')}`;

/** "8+5=13", "17/5=3r2" */
export function solved(a: number, op: Op, b: number): string {
  if (op === '-' && b > a) throw new Error(`${a}-${b} is below zero`);
  if (op === '/' && b === 0) throw new Error(`${a}/0 has no answer`);
  const r = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : Math.floor(a / b), left = op === '/' ? a % b : 0;
  return `${a}${op}${b}=${r}${left ? `r${left}` : ''}`;
}

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
/** numbers that are always recorded on their own */
export const NUMBERS: readonly number[] = [...range(0, 120), ...range(2, 9).map((h) => h * 100), ...range(1, 10).map((k) => k * 1000), ...range(2, 10).map((k) => k * 10000), 1e6, 1e9];
/** sums that are always recorded: adding and subtracting with parts to 10, tables to 12 */
export const FACTS: readonly [a: number, op: Op, b: number][] = [
  ...range(0, 10).flatMap((a) => range(0, 10).map((b): [number, Op, number] => [a, '+', b])),
  ...range(0, 10).flatMap((r) => range(0, 10).map((b): [number, Op, number] => [r + b, '-', b])),
  ...range(0, 12).flatMap((a) => range(0, 12).map((b): [number, Op, number] => [a, '*', b])),
  ...range(1, 12).flatMap((b) => range(0, 12).map((r): [number, Op, number] => [r * b, '/', b])),
];
/** counts that are always recorded with their noun */
export const countsOf = (noun: NounId): number[] => { const { rec } = NOUNS[noun]; return rec > 20 ? [...range(0, 20), ...range(3, rec / 10).map((t) => t * 10)] : rec ? range(1, rec) : []; };
const spoken = new Set([...NUMBERS.map(numClip), ...FACTS.flatMap(([a, op, b]) => [eqClip(a, op, b), eqAnswerClip(a, op, b)]), ...(Object.keys(NOUNS) as NounId[]).flatMap((k) => countsOf(k).map((c) => countClip(c, k)))]);
/** true for a number, a sum or a count that is recorded without being listed in a lesson's `gen.args.heard` */
export const isRecorded = (clip: string): boolean => spoken.has(clip);

export const numLine = (n: number): Line => ({ ar: sayNumber(n, 'ar'), en: sayNumber(n, 'en'), clips: [numClip(n)] });
export const countLine = (n: number, noun: NounId): Line => ({ ar: sayCount(n, NOUNS[noun]), en: `${sayNumber(n, 'en')} ${NOUNS[noun].en[n === 1 ? 0 : 1]}`, clips: [countClip(n, noun)] });
export const eqLine = (a: number, op: Op, b: number): Line => ({ ar: sayEquation(`${a}${op}${b}`, 'ar'), en: sayEquation(`${a}${op}${b}`, 'en'), clips: [eqClip(a, op, b)] });
export const eqAnswerLine = (a: number, op: Op, b: number): Line => { const e = solved(a, op, b); return { ar: sayEquation(e, 'ar'), en: sayEquation(e, 'en'), clips: [eqAnswerClip(a, op, b)] }; };
/** a written voice line in the child's wording */
export function voiceLine(id: string, v: VoiceLine, gender: Gender): Line {
  return typeof v.ar === 'string' ? { ar: v.ar, en: v.en, clips: [id] } : { ar: v.ar[gender], en: v.en, clips: [`${id}.${gender}`] };
}
/** English has one clip for both; the player asks for the plain id there */
export const clipFor = (clip: string, lang: Lang): string => (lang === 'en' ? clip.replace(/\.(m|f|latn)$/, '') : clip);
/** several lines one after another */
export const join = (...lines: Line[]): Line => ({ ar: lines.map((l) => l.ar).join(' '), en: lines.map((l) => l.en).join(' '), clips: lines.flatMap((l) => l.clips) });
