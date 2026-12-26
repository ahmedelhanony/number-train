/** Names of recorded clips. Owner: VOICE. Each clip is one whole sentence or one number on its own. */
import type { Gender, Lang, Line } from '../types';
import type { VoiceLine } from '../content/voice/types';
import { NOUNS, sayCount, sayEquation, sayNumber, type Op } from './numbers';

const OPKEY: Record<Op, string> = { '+': 'p', '-': 'm', '*': 'x', '/': 'd' };
export const numClip = (n: number): string => `num-${n}`;
export const countClip = (n: number, noun: keyof typeof NOUNS): string => `cnt-${noun}-${n}`;
/** "تمانية زائد خمسة" */
export const eqClip = (a: number, op: Op, b: number): string => `eq-${a}${OPKEY[op]}${b}`;
/** "تمانية زائد خمسة يساوي تلتاشر" */
export const eqAnswerClip = (a: number, op: Op, b: number): string => `eqa-${a}${OPKEY[op]}${b}`;

export const numLine = (n: number): Line => ({ ar: sayNumber(n, 'ar'), en: sayNumber(n, 'en'), clips: [numClip(n)] });
export const countLine = (n: number, noun: keyof typeof NOUNS): Line => ({ ar: sayCount(n, NOUNS[noun]), en: `${sayNumber(n, 'en')} ${n === 1 ? noun : `${noun}s`}`, clips: [countClip(n, noun)] });
export const eqLine = (a: number, op: Op, b: number): Line => ({ ar: sayEquation(`${a}${op}${b}`, 'ar'), en: sayEquation(`${a}${op}${b}`, 'en'), clips: [eqClip(a, op, b)] });
export function eqAnswerLine(a: number, op: Op, b: number): Line {
  const r = { '+': a + b, '-': a - b, '*': a * b, '/': a / b }[op];
  return { ar: sayEquation(`${a}${op}${b}=${r}`, 'ar'), en: sayEquation(`${a}${op}${b}=${r}`, 'en'), clips: [eqAnswerClip(a, op, b)] };
}
/** a written voice line in the child's wording */
export function voiceLine(id: string, v: VoiceLine, gender: Gender): Line {
  return typeof v.ar === 'string' ? { ar: v.ar, en: v.en, clips: [id] } : { ar: v.ar[gender], en: v.en, clips: [`${id}.${gender}`] };
}
/** English has one clip for both; the player asks for the plain id there */
export const clipFor = (clip: string, lang: Lang): string => (lang === 'en' ? clip.replace(/\.[mf]$/, '') : clip);
/** several lines one after another */
export const join = (...lines: Line[]): Line => ({ ar: lines.map((l) => l.ar).join(' '), en: lines.map((l) => l.en).join(' '), clips: lines.flatMap((l) => l.clips) });
