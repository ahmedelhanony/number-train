/** Wrong answers children really give, worked out from the numbers, most typical first. Every name has a line `cure.<name>`. */
import type { Choice, Label } from '../../types';
import { int, pick } from '../rng';
import type { GenCtx, Op, Wrong } from './types';

const rev = (n: number): number[] => String(n).split('').map(Number).reverse();
const byDigit = (a: number, b: number, f: (x: number, y: number) => number): number => { const A = rev(a), B = rev(b); return Number(Array.from({ length: Math.max(A.length, B.length) }, (_, i) => f(A[i] ?? 0, B[i] ?? 0)).reverse().join('')); };
const flipped = (n: number): number => Number(rev(n).join(''));
const w = (value: number | string, error: string): Wrong => ({ value: String(value), error });
/** off by one, off by ten, digits the other way round: always possible */
export function nearNumbers(n: number): Wrong[] {
  return [w(n + 1, 'off-by-one'), w(n - 1, 'off-by-one'), ...(n >= 12 && flipped(n) !== n && n % 10 ? [w(flipped(n), 'reversed-digits')] : []), ...(n >= 10 ? [w(n + 10, 'off-by-ten'), w(n - 10, 'off-by-ten')] : []), w(n + 2, 'off-by-two'), w(n - 2, 'off-by-two'), w(n + 3, 'off-by-two')];
}
export function wrongsOf(op: Op, a: number, b: number): Wrong[] {
  const out: Wrong[] = [], big = Math.max(a, b), small = Math.min(a, b);
  if (op === '+') {
    const c = a + b;
    if (big < 10 && c > 10) out.push(w(10 + small, 'forgot-to-take-off'));
    if (big > 9) {
      out.push(w(byDigit(a, b, (x, y) => (x + y) % 10), 'forgot-carry'));
      if (big < 100 && (a % 10) + (b % 10) > 9) out.push(w(`${Math.floor(a / 10) + Math.floor(b / 10) || ''}${(a % 10) + (b % 10)}`, 'glued-digits'));
      out.push(w(c - 10, 'off-by-ten'), w(c + 10, 'off-by-ten'));
    }
    return [...out, w(c - 1, 'count-all'), w(c + 1, 'off-by-one'), w(big - small, 'wrong-operation'), ...nearNumbers(c)];
  }
  if (op === '-') {
    const c = a - b;
    out.push(w(byDigit(a, b, (x, y) => Math.abs(x - y)), 'smaller-from-larger'));
    if (a > 20) out.push(w(c + 10, 'forgot-to-lower'), w(c - 10, 'off-by-ten'));
    return [...out, w(c + 1, 'counted-start'), w(a + b, 'wrong-operation'), w(c - 1, 'off-by-one'), ...nearNumbers(c)];
  }
  if (op === '*') {
    const c = a * b;
    if (!a || !b) return [w(big, 'times-zero'), w(1, 'times-zero'), w(big * 10, 'times-zero'), w(big + 1, 'off-by-one')];
    if (big > 12) {
      const zeros = String(a).match(/0*$/)![0].length + String(b).match(/0*$/)![0].length;
      if (zeros) out.push(w(c / 10, 'lost-zero'), w(c * 10, 'extra-zero'));
      if (a > 9 && b > 9 && a % 10 && b % 10) out.push(w(Math.floor(a / 10) * 10 * Math.floor(b / 10) * 10 + (a % 10) * (b % 10), 'missing-parts'));
      if (small < 10 && big % 10) { const tens = big - (big % 10); out.push(w(tens + (big % 10) * small, 'added-part'), w(byDigit(big, 0, (x) => (x * small) % 10), 'forgot-carry')); }
      if (c > 100) out.push(w(c + 100, 'off-by-hundred'));
      out.push(w(c - big, 'neighbour-fact'), w(c + 10, 'off-by-ten'), w(c - 10, 'off-by-ten'));
      return [...out, ...nearNumbers(c)];
    }
    return [w(a * (b - 1), 'neighbour-fact'), w(a + b, 'wrong-operation'), w((a + 1) * b, 'neighbour-fact'), w(a * (b + 1), 'neighbour-fact'), w((a - 1) * b, 'neighbour-fact'), ...nearNumbers(c)];
  }
  const q = Math.floor(a / b), r = a % b;
  if (r) return [w(`${q - 1}r${r + b}`, 'remainder-too-big'), w(`${q + 1}r${b - r}`, 'multiple-too-big'), w(`${q}r${r === 1 ? 2 : r - 1}`, 'off-by-one'), w(`${q + 1}r${r}`, 'neighbour-fact'), w(`${q}r${r + 1}`, 'off-by-one')].filter((x) => !/^-|r0$/.test(x.value));
  const each = Number(String(a).split('').map((d) => Math.floor(+d / b)).join(''));
  if (a > 9 && b < 10 && each && String(a).length > 1 && a / b > 10) out.push(w(each, 'lost-leftover'));
  if (String(q).includes('0')) out.push(w(String(q).replace(/0/g, ''), 'lost-zero'), w(q * 10, 'extra-zero'));
  return [...out, w(q - 1, 'neighbour-fact'), w(q + 1, 'neighbour-fact'), w(a - b, 'wrong-operation'), ...(q > 9 ? [w(q + 10, 'off-by-ten'), w(q - 10, 'off-by-ten')] : []), ...nearNumbers(q)];
}

/** values that can stand on a button: no minus, no empty, no leading zero */
const fine = (v: string): boolean => /^(0|[1-9]\d*)(r[1-9]\d*)?$/.test(v);
/** the wrong choices: the most typical mistake most of the time, never the answer, never twice */
export function pickWrongs(ctx: Pick<GenCtx, 'rng'>, answer: string, list: Wrong[], count: number, numeric = true): Wrong[] {
  const spare = numeric && /^\d+$/.test(answer) ? nearNumbers(+answer) : [], seen = new Set([answer]), clean: Wrong[] = [];
  for (const x of [...list, ...spare]) if (!seen.has(x.value) && (!numeric || fine(x.value))) { seen.add(x.value); clean.push(x); }
  const out: Wrong[] = [];
  while (out.length < count && clean.length) out.push(...clean.splice(ctx.rng() < 0.65 ? 0 : int(ctx.rng, [0, Math.min(clean.length - 1, 3)]), 1));
  return out;
}
/** the right one lands on every position equally often */
export function choices(ctx: Pick<GenCtx, 'rng'>, answer: string, wrongs: Wrong[], count: number, label?: (value: string) => Label, numeric = true): Choice[] {
  const out: Choice[] = pickWrongs(ctx, answer, wrongs, count - 1, numeric).map((x) => ({ value: x.value, errorType: x.error }));
  out.splice(int(ctx.rng, [0, out.length]), 0, { value: answer, errorType: null });
  return label ? out.map((c) => ({ ...c, label: label(c.value) })) : out;
}
export const oneOf = <T,>(ctx: Pick<GenCtx, 'rng'>, ...list: T[]): T => pick(ctx.rng, list);
