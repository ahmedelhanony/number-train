/** The written cells of long division in the order a child fills them. Owner: SHAPES. */
import { longDivision } from '../engine/division';
import type { Round, WrittenStep } from '../types';

export interface DivCell { id: string; digit: string; step: Extract<WrittenStep, 'divide' | 'multiply' | 'subtract' | 'bring-down'>; round: number; col: number }

/** ids: q<col> quotient, p<round>-<col> product, s<round>-<col> what is left, d<round>-<col> the digit brought down; col 0 = first digit of the dividend */
export function longDivisionCells(dividend: number, divisor: number, rounds: Round[] = longDivision(dividend, divisor).rounds): DivCell[] {
  const digits = String(dividend), first = digits.length - rounds.length, out: DivCell[] = [];
  const put = (kind: string, v: number, round: number, end: number, step: DivCell['step']) =>
    [...String(v)].forEach((digit, i, all) => { const col = end - all.length + 1 + i; out.push({ id: kind === 'q' ? `q${col}` : `${kind}${round}-${col}`, digit, step, round, col }); });
  rounds.forEach((r, i) => {
    const end = first + i;
    put('q', r.digit, i, end, 'divide'); put('p', r.product, i, end, 'multiply'); put('s', r.left, i, end, 'subtract');
    if (i < rounds.length - 1) out.push({ id: `d${i}-${end + 1}`, digit: digits[end + 1]!, step: 'bring-down', round: i, col: end + 1 });
  });
  return out;
}
