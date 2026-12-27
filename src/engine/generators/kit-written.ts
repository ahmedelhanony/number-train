/**
 * Column sums and long division, cell by cell in the order a child fills them.
 * Cell ids. Place 0 = ones: `r<place>` result, `c<place>` carried ten above that place, `b<place>` new digit after breaking, `m<row>-<place>` product rows.
 * Long division, round 0 first: `q<round>` quotient digit, `p<round>-<col>` product, `l<round>-<col>` what is left, `d<round>` digit brought down for that round.
 * `col` counts the digits of the dividend from the left, 0 first. A 0 on top after the first round writes nothing below it. The pictures `column` and `longdiv` use the same ids and order.
 */
import type { Line, Round, WrittenGrid, WrittenStep } from '../../types';
import type { ShapeStates } from '../../shapes/states';
import { eqAnswerLine } from '../../speech/clips';
import { longDivision } from '../division';
import { isRecordedFact, join, line, type Who } from './kit-say';
import type { Fact, Op } from './types';

const KIND = { '+': 'add', '-': 'sub', '*': 'mul', '/': 'longdiv' } as const;
const rev = (n: number): number[] => String(n).split('').map(Number).reverse();
const placeName = (p: number) => (p < 3 ? String(p) : 'next');

export function writtenGrid(w: Who, op: Op, a: number, b: number, more: number[] = []): WrittenGrid {
  const steps: WrittenGrid['steps'] = [];
  const put = (cell: string, digit: number | string, s: WrittenStep, id: string, f?: Fact) => {
    const said: Line = f && isRecordedFact(f.op, f.a, f.b) ? join(line(w, id), eqAnswerLine(f.a, f.op, f.b)) : line(w, id);
    steps.push({ cell, digit: String(digit), step: s, say: said });
  };
  if (op === '+') {
    const rows = [a, b, ...more].map(rev), places = Math.max(...rows.map((r) => r.length)); let carry = 0;
    for (let p = 0; p < places; p++) {
      const ds = rows.map((r) => r[p] ?? 0), s = ds.reduce((x, y) => x + y, carry), plain = rows.length === 2 && !carry;
      put(`r${p}`, s % 10, 'add', `w.add.${placeName(p)}`, plain ? { op: '+', a: ds[0]!, b: ds[1]! } : undefined);
      carry = Math.floor(s / 10);
      if (carry) put(p === places - 1 ? `r${places}` : `c${p + 1}`, carry, 'carry', p === places - 1 ? 'w.carry.last' : 'w.carry');
    }
  } else if (op === '-') {
    if (b > a) throw new Error(`Column ${a} - ${b} is below zero`);
    const A = rev(a), B = rev(b), size = String(a - b).length;
    for (let p = 0; p < A.length; p++) {
      const d = B[p] ?? 0;
      if (A[p]! < d) {
        // a place that would be too small after giving gets its ten first, so every digit is rewritten once only
        let k = p + 1; while (A[k]! - 1 < (B[k] ?? 0) && k < A.length - 1) k++;
        for (let j = k; j > p; j--) { const zero = A[j] === 10; A[j]! -= 1; put(`b${j}`, A[j]!, 'break', j === k ? (k > p + 1 ? 'w.break.far' : 'w.break') : zero ? 'w.break.zero' : 'w.break.pass'); A[j - 1]! += 10; }
        put(`b${p}`, A[p]!, 'break', 'w.break.got');
      }
      if (p < size) put(`r${p}`, A[p]! - d, 'subtract', `w.sub.${placeName(p)}`, { op: '-', a: A[p]!, b: d });
    }
  } else if (op === '*') {
    const A = rev(a), rowsOf = rev(b).map((m, k) => ({ m, k })).filter((x) => x.m > 0), single = rowsOf.length === 1;
    const value: number[] = [];
    rowsOf.forEach(({ m, k }, i) => {
      const cell = (p: number) => (single ? `r${p}` : `m${i}-${p}`); let carry = 0;
      for (let z = 0; z < k; z++) put(cell(z), 0, 'multiply', 'w.mul.zero');
      A.forEach((d, j) => {
        const t = d * m + carry, last = j === A.length - 1, f: Fact | undefined = carry ? undefined : { op: '*', a: d, b: m };
        put(cell(k + j), t % 10, 'multiply', carry ? 'w.mul.carry' : `w.mul.${placeName(j)}`, f);
        carry = Math.floor(t / 10);
        if (last && carry) put(cell(k + j + 1), carry, 'multiply', 'w.carry.last');
        else if (carry && single) put(`c${k + j + 1}`, carry, 'carry', 'w.carry');
      });
      value.push(a * m * 10 ** k);
    });
    if (!single) {
      const rows = value.map(rev), places = String(a * b).length; let carry = 0;
      for (let p = 0; p < places; p++) {
        const s = rows.reduce((x, r) => x + (r[p] ?? 0), carry);
        put(`r${p}`, s % 10, 'sum', p ? 'w.sum.next' : 'w.sum'); carry = Math.floor(s / 10);
        if (carry) put(`c${p + 1}`, carry, 'carry', 'w.carry');
      }
    }
  } else {
    const { rounds } = longDivision(a, b), len = String(a).length, start = len - rounds.length;
    rounds.forEach((r, i) => {
      const col = start + i, digitsAt = (n: number) => String(n).split('').map((d, j, all) => ({ d, c: col - all.length + 1 + j }));
      if (i) put(`d${i}`, String(a)[col]!, 'bring-down', 'w.bring-down');
      put(`q${i}`, r.digit, 'divide', r.digit ? 'w.divide' : 'w.divide.zero', r.left ? undefined : { op: '/', a: r.partial, b });
      if (!r.digit && i) return;
      digitsAt(r.product).forEach((x, j) => put(`p${i}-${x.c}`, x.d, 'multiply', j ? 'w.multiply.next' : 'w.multiply', j ? undefined : { op: '*', a: r.digit, b }));
      digitsAt(r.left).reverse().forEach((x, j) => put(`l${i}-${x.c}`, x.d, 'subtract', j ? 'w.sub.next' : 'w.subtract', j ? undefined : { op: '-', a: r.partial, b: r.product }));
    });
  }
  const grid: WrittenGrid = { kind: KIND[op], a, b, ...(more.length ? { more } : {}), steps };
  prove(op, grid); return grid;
}
/** Second method: read the written cells back as numbers and check them with the opposite operation. */
function prove(op: Op, g: WrittenGrid): void {
  const at = new Map(g.steps.map((s) => [s.cell, s.digit])); if (at.size !== g.steps.length) throw new Error(`A cell is written twice in ${g.a}${op}${g.b}`);
  const read = (prefix: string) => [...at].filter(([c]) => c.startsWith(prefix) && /^\d+$/.test(c.slice(prefix.length))).reduce((n, [c, d]) => n + BigInt(d) * 10n ** BigInt(c.slice(prefix.length)), 0n);
  const a = BigInt(g.a), b = BigInt(g.b), r = read('r'); let ok: boolean;
  if (op === '+') ok = r - b - (g.more ?? []).reduce((x, y) => x + BigInt(y), 0n) === a;
  else if (op === '-') ok = r + b === a;
  else if (op === '*') { const rows = new Set([...at.keys()].filter((c) => c[0] === 'm').map((c) => c.split('-')[0]!)); ok = r % b === 0n && r / b === a && (!rows.size || [...rows].reduce((n, x) => n + read(`${x}-`), 0n) === r); }
  else { const q = BigInt([...at].filter(([c]) => c[0] === 'q').map(([, d]) => d).join('')), rest = lastLeft(g); ok = q * b + BigInt(rest) === a && rest < g.b; }
  if (!ok) throw new Error(`Written ${g.a} ${op} ${g.b} does not check`);
}
/** what is left at the end of a long division, read from its cells (a last zero in the answer writes nothing below it) */
function lastLeft(g: WrittenGrid): number {
  const rounds = Math.max(...g.steps.filter((s) => s.cell[0] === 'q').map((s) => +s.cell.slice(1)));
  let n = 0; for (let i = 0; i <= rounds; i++) { const d = g.steps.find((s) => s.cell === `d${i}`), l = g.steps.filter((s) => s.cell.startsWith(`l${i}-`)).sort((x, y) => (+x.cell.split('-')[1]! - +y.cell.split('-')[1]!)); if (l.length) n = +l.map((s) => s.digit).join(''); else if (d) n = n * 10 + +d.digit; }
  return n;
}
/** the finished answer of a grid: "625" or "30r4" */
export function gridAnswer(g: WrittenGrid): string {
  if (g.kind !== 'longdiv') return g.steps.filter((s) => s.cell[0] === 'r').sort((x, y) => +y.cell.slice(1) - +x.cell.slice(1)).map((s) => s.digit).join('');
  const q = Number(g.steps.filter((s) => s.cell[0] === 'q').map((s) => s.digit).join('')), rest = lastLeft(g); return rest ? `${q}r${rest}` : String(q);
}
/** the column drawn with its first `done` cells written */
export function columnState(g: WrittenGrid, done = g.steps.length): ShapeStates['column'] {
  const rows = [g.a, g.b, ...(g.more ?? [])], width = Math.max(...rows.map((n) => String(n).length), ...g.steps.filter((s) => s.cell[0] === 'r').map((s) => +s.cell.slice(1) + 1));
  const blank = <T,>(): (T | null)[] => Array.from({ length: width }, () => null);
  // an empty box only where a digit will come, so a short answer has no boxes in front
  const carry = blank<number>(), broken = blank<string>(), result = g.steps.filter((s) => s.cell[0] === 'r').map((): string | null => null), middle: (string | null)[][] = [];
  for (const s of g.steps) if (s.cell[0] === 'm') (middle[+s.cell.slice(1).split('-')[0]!] ??= []).push(null);
  for (const s of g.steps.slice(0, done)) {
    const [k, p] = [s.cell[0], s.cell.slice(1)];
    if (k === 'r') result[+p] = s.digit; else if (k === 'c') carry[+p] = +s.digit; else if (k === 'b') broken[+p] = s.digit; else { const [i, q] = p.split('-'); middle[+i!]![+q!] = s.digit; }
  }
  const has = (k: string) => g.steps.some((s) => s.cell[0] === k);
  return { op: g.kind === 'add' ? '+' : g.kind === 'sub' ? '-' : '×', rows, ...(has('c') ? { carry } : {}), ...(has('b') ? { broken } : {}), ...(middle.length ? { middle } : {}), result };
}
export const longdivState = (g: WrittenGrid, shown = g.steps.length, rounds: Round[] = longDivision(g.a, g.b).rounds): ShapeStates['longdiv'] => ({ dividend: g.a, divisor: g.b, rounds, shown });
/** the piles of ones, tens and hundreds before anything is traded */
export function piles(op: Op, a: number, b: number, more: number[] = []): number[] {
  const all = [a, b, ...more].map(rev), width = Math.max(...all.map((x) => x.length));
  return op === '+' ? Array.from({ length: width }, (_, p) => all.reduce((s, x) => s + (x[p] ?? 0), 0)) : op === '*' ? rev(Math.max(a, b)).map((d) => d * Math.min(a, b)) : rev(a);
}
/** the small facts inside a written sum, for the race of written lessons */
export function factsIn(op: Op, a: number, b: number, more: number[] = []): Fact[] {
  const A = rev(a), B = rev(b), out: Fact[] = [];
  if (op === '+') [a, b, ...more].map(rev).reduce((x, y) => { y.forEach((d, i) => { if (x[i] && d) out.push({ op, a: x[i]!, b: d }); }); return y; });
  if (op === '-') A.forEach((d, i) => { const s = B[i] ?? 0, t = d < s ? d + 10 : d; if (s && t > s) out.push({ op, a: t, b: s }); });
  if (op === '*') for (const m of B) for (const d of A) if (m > 1 && d > 1) out.push({ op, a: d, b: m });
  if (op === '/') for (const r of longDivision(a, b).rounds) if (r.digit) out.push(...(b <= 12 ? [{ op: '*' as const, a: r.digit, b }, { op, a: r.product, b }] : B.filter((d) => d > 1 && r.digit > 1).map((d) => ({ op: '*' as const, a: r.digit, b: d }))));
  return out.filter((f) => isRecordedFact(f.op, f.a, f.b));
}
