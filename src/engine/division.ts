/** Long division, round by round. Owner: ENGINE. */
import type { Round } from '../types';

export function longDivision(dividend: number, divisor: number): { quotient: number; remainder: number; rounds: Round[] } {
  if (divisor < 1 || !Number.isInteger(dividend) || !Number.isInteger(divisor) || dividend < 0) throw new Error(`Cannot divide ${dividend} by ${divisor}`);
  const d = String(dividend).split('').map(Number);
  let i = 0, partial = d[0]!;
  while (partial < divisor && i < d.length - 1) { i++; partial = partial * 10 + d[i]!; }
  const rounds: Round[] = []; let q = '';
  for (;;) {
    const digit = Math.floor(partial / divisor), left = partial - digit * divisor;
    rounds.push({ partial, digit, product: digit * divisor, left }); q += digit; i++;
    if (i >= d.length) return { quotient: Number(q), remainder: left, rounds };
    partial = left * 10 + d[i]!;
  }
}
/** times 1, 2, 5, 10 */
export const helperTable = (divisor: number): number[] => [1, 2, 5, 10].map((x) => x * divisor);
