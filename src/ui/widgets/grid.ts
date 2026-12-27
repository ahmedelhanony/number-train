/** Where every cell of a column sum or a long division stands, and the picture beside it. Pure. Cell ids: src/engine/generators/kit-written.ts. Owner: LESSON. */
import type { WrittenGrid, WrittenStep } from '../../types';
import { longDivision } from '../../engine/division';

export interface Spot { row: number; col: number; small?: boolean }
export interface Sheet {
  cols: number;
  /** height of each row, 1 = a full digit */
  rows: number[];
  cells: Map<string, Spot>;
  /** digits and signs that are there from the start; `place` 0 = ones gives the colour */
  fixed: (Spot & { text: string; place?: number; /** shown when this cell's turn has come */ after?: string })[];
  /** a line under a row, from column to column */
  lines: { row: number; from: number; to: number; after?: string }[];
  /** long division: first column of the dividend, where the bracket stands */
  bracket: number | null;
}
const digits = (n: number) => String(n).split('');
/** gap of the bracket in columns */
export const GAP = 0.45;

export function sheetOf(g: WrittenGrid): Sheet {
  const cells = new Map<string, Spot>(), fixed: Sheet['fixed'] = [], lines: Sheet['lines'] = [], rows: number[] = [];
  const has = (k: string) => g.steps.some((s) => s.cell[0] === k);
  if (g.kind !== 'longdiv') {
    const nums = [g.a, g.b, ...(g.more ?? [])], width = Math.max(...nums.map((n) => digits(n).length), ...g.steps.filter((s) => /^[rcb]\d/.test(s.cell)).map((s) => +s.cell.slice(1) + 1), ...g.steps.filter((s) => s.cell[0] === 'm').map((s) => +s.cell.split('-')[1]! + 1));
    const cols = width + 1, x = (place: number) => cols - 1 - place, many = has('m');
    const note = () => { rows.push(0.72); return rows.length - 1; };
    const top = many ? -1 : note();
    nums.forEach((n) => { rows.push(1); digits(n).reverse().forEach((d, p) => fixed.push({ row: rows.length - 1, col: x(p), text: d, place: p })); });
    fixed.push({ row: rows.length - 1, col: 0, text: { add: '+', sub: '−', mul: '×' }[g.kind] });
    lines.push({ row: rows.length - 1, from: 0, to: cols });
    let carryRow = top;
    if (many) {
      carryRow = has('c') ? note() : -1;
      const count = new Set(g.steps.filter((s) => s.cell[0] === 'm').map((s) => s.cell.split('-')[0])).size;
      for (let i = 0; i < count; i++) { rows.push(1); g.steps.filter((s) => s.cell.startsWith(`m${i}-`)).forEach((s) => cells.set(s.cell, { row: rows.length - 1, col: x(+s.cell.split('-')[1]!) })); }
      fixed.push({ row: rows.length - 1, col: 0, text: '+' }); lines.push({ row: rows.length - 1, from: 0, to: cols });
    }
    rows.push(1);
    for (const s of g.steps) {
      const p = +s.cell.slice(1);
      if (s.cell[0] === 'r') cells.set(s.cell, { row: rows.length - 1, col: x(p) });
      else if (s.cell[0] === 'c' || s.cell[0] === 'b') cells.set(s.cell, { row: carryRow, col: x(p), small: true });
    }
    return { cols, rows, cells, fixed, lines, bracket: null };
  }
  const D = digits(g.a), V = digits(g.b), left = V.length + GAP, { rounds } = longDivision(g.a, g.b), start = D.length - rounds.length, x = (c: number) => left + c;
  rows.push(1, 1);
  V.forEach((d, i) => fixed.push({ row: 1, col: i, text: d }));
  D.forEach((d, i) => fixed.push({ row: 1, col: x(i), text: d, place: D.length - 1 - i }));
  let under = 1;
  rounds.forEach((r, i) => {
    cells.set(`q${i}`, { row: 0, col: x(start + i) });
    if (i) cells.set(`d${i}`, { row: under, col: x(start + i) });
    if (!r.digit && i) return;
    const end = start + i, wide = digits(r.product).length, after = `p${i}-${end - wide + 1}`; rows.push(1, 1);
    for (let j = 0; j < wide; j++) cells.set(`p${i}-${end - j}`, { row: rows.length - 2, col: x(end - j) });
    fixed.push({ row: rows.length - 2, col: x(end - Math.max(wide, digits(r.partial).length)), text: '−', after });
    lines.push({ row: rows.length - 2, from: x(end - Math.max(wide, digits(r.partial).length) + 1), to: x(end + 1), after });
    digits(r.left).forEach((_, j, all) => { const c = end - all.length + 1 + j; cells.set(`l${i}-${c}`, { row: rows.length - 1, col: x(c) }); });
    under = rows.length - 1;
  });
  return { cols: left + D.length, rows, cells, fixed, lines, bracket: left };
}

/** the place (0 = ones) a cell belongs to */
export function placeOf(g: WrittenGrid, cell: string): number {
  if (g.kind !== 'longdiv') return +(cell.split('-')[1] ?? cell.slice(1));
  const len = digits(g.a).length, start = len - longDivision(g.a, g.b).rounds.length;
  return cell[0] === 'q' || cell[0] === 'd' ? len - 1 - (start + +cell.slice(1)) : len - 1 - +cell.split('-')[1]!;
}
/** a known mistake behind one wrong digit */
export function cellMistake(g: WrittenGrid, i: number, given: string): string {
  const s = g.steps[i]!, d = (n: number, p: number) => Math.floor(n / 10 ** p) % 10, p = placeOf(g, s.cell);
  if (g.kind === 'add' && s.step === 'add' && Number(given) === [g.a, g.b, ...(g.more ?? [])].reduce((x, n) => x + d(n, p), 0) % 10) return 'forgot-carry';
  if (g.kind === 'sub' && s.step === 'subtract' && Number(given) === Math.abs(d(g.a, p) - d(g.b, p))) return 'smaller-from-larger';
  if (g.kind === 'longdiv' && s.step === 'divide' && s.digit === '0') return 'lost-zero';
  return 'other';
}
/** the step of a written sum as the record knows it */
export const recordStep = (g: WrittenGrid, s: WrittenStep): 'divide' | 'multiply' | 'subtract' | 'bring-down' | null => (g.kind === 'longdiv' && (s === 'divide' || s === 'multiply' || s === 'subtract' || s === 'bring-down') ? s : null);

/** piles of ones, tens, hundreds after the first `done` cells; null when a picture would not help */
export function pilesAt(g: WrittenGrid, done: number): number[] | null {
  if (g.kind === 'longdiv' || (g.kind === 'mul' && g.b > 9)) return null;
  const nums = [g.a, g.b, ...(g.more ?? [])], width = Math.max(...nums.map((n) => digits(n).length), ...g.steps.filter((s) => s.cell[0] === 'r').map((s) => +s.cell.slice(1) + 1));
  const d = (n: number, p: number) => Math.floor(n / 10 ** p) % 10, all = Array.from({ length: width }, (_, p) => p);
  const piles = all.map((p) => (g.kind === 'add' ? nums.reduce((x, n) => x + d(n, p), 0) : g.kind === 'mul' ? d(g.a, p) * g.b : d(g.a, p)));
  for (const s of g.steps.slice(0, done)) {
    const p = placeOf(g, s.cell);
    if (g.kind === 'sub') { if (s.step === 'break') piles[p] = +s.digit; else if (s.step === 'subtract') piles[p]! -= d(g.b, p); }
    else if (s.step === 'carry' || (g.kind === 'mul' && p > 0 && s.cell === `r${width - 1}` && piles[p - 1]! > 9)) { const n = Math.floor(piles[p - 1]! / 10); piles[p - 1]! -= n * 10; piles[p]! += n; }
  }
  return piles;
}
export interface Deal { place: number; pool: number; /** what every platform has, by place */ each: number[]; groups: number }
/** the sharing picture of a long division after the first `done` cells; null when there are more than nine platforms */
export function dealAt(g: WrittenGrid, done: number): Deal | null {
  if (g.kind !== 'longdiv' || g.b > 9) return null;
  const { rounds } = longDivision(g.a, g.b), len = digits(g.a).length, start = len - rounds.length, each = Array(len).fill(0) as number[]; let round = 0, dealt = false;
  for (const s of g.steps.slice(0, done)) { if (s.step === 'bring-down') { round = +s.cell.slice(1); dealt = false; } if (s.step === 'divide') { dealt = true; each[len - 1 - (start + round)] = +s.digit; } }
  const r = rounds[round]!; return { place: len - 1 - (start + round), pool: dealt ? r.left : r.partial, each, groups: g.b };
}
