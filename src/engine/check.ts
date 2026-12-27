/** Is the answer right, and which known mistake is it? Owner: ENGINE. */
import type { Question } from '../types';
import { toLatn } from './digits';

const rev = (s: string) => s.split('').reverse();
const digitwise = (a: number, b: number, f: (x: number, y: number) => number): string => { const A = rev(String(a)), B = rev(String(b)); let r = ''; for (let i = 0; i < Math.max(A.length, B.length); i++) r = f(Number(A[i] ?? 0), Number(B[i] ?? 0)) + r; return String(Number(r)); };

/** a named mistake from the numbers alone, or null */
export function mistakeOf(prompt: string, answer: string, given: string): string | null {
  if (given.length > 1 && rev(given).join('') === answer) return 'reversed-digits';
  const m = prompt.match(/^(\d+)([+\-*/])(\d+)$/); if (!m) return null;
  const a = Number(m[1]), b = Number(m[3]), op = m[2];
  if (op === '+' && given === digitwise(a, b, (x, y) => (x + y) % 10)) return 'forgot-carry';
  if (op === '-' && given === digitwise(a, b, (x, y) => Math.abs(x - y))) return 'smaller-from-larger';
  if (op === '*' && a > 9 && b > 9 && given === String(Math.floor(a / 10) * 10 * Math.floor(b / 10) * 10 + (a % 10) * (b % 10))) return 'missing-parts';
  if (op === '/' && answer.includes('0') && given === answer.replace(/0/g, '')) return 'lost-zero';
  return null;
}
export function checkAnswer(q: Pick<Question, 'prompt' | 'answer' | 'choices'>, answer: string): { correct: boolean; errorType: string | null } {
  // a comma separates the parts of a list answer such as "1,2,0"; in a single number it is only a thousands mark
  const v = toLatn(answer).replace(q.answer.includes(',') ? /[\s\u066C]/g : /[\s,\u066C]/g, '');
  if (v === q.answer) return { correct: true, errorType: null };
  const named = q.choices.find((c) => c.value === v)?.errorType;
  return { correct: false, errorType: named ?? mistakeOf(q.prompt, q.answer, v) ?? 'other' };
}
