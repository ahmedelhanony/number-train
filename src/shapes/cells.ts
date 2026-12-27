/** The written cells of long division in the order a child fills them, with the ids of src/engine/generators/kit-written.ts. Owner: SHAPES. */
import { longDivision } from '../engine/division';
import type { Round, WrittenStep } from '../types';

export interface DivCell { id: string; digit: string; step: Extract<WrittenStep, 'divide' | 'multiply' | 'subtract' | 'bring-down'>; round: number; col: number }

/** ids: d<round> the digit brought down for that round, q<round> quotient, p<round>-<col> product, l<round>-<col> what is left (ones first); col 0 = first digit of the dividend.
 *  A zero in the quotient after the first round writes nothing under it. */
export function longDivisionCells(dividend: number, divisor: number, rounds: Round[] = longDivision(dividend, divisor).rounds): DivCell[] {
  const digits = String(dividend), first = digits.length - rounds.length, out: DivCell[] = [];
  rounds.forEach((r, round) => {
    const end = first + round, places = (v: number) => [...String(v)].map((digit, i, all) => ({ digit, col: end - all.length + 1 + i }));
    if (round) out.push({ id: `d${round}`, digit: digits[end]!, step: 'bring-down', round, col: end });
    out.push({ id: `q${round}`, digit: String(r.digit), step: 'divide', round, col: end });
    if (!r.digit && round) return;
    for (const p of places(r.product)) out.push({ id: `p${round}-${p.col}`, ...p, step: 'multiply', round });
    for (const p of places(r.left).reverse()) out.push({ id: `l${round}-${p.col}`, ...p, step: 'subtract', round });
  });
  return out;
}
