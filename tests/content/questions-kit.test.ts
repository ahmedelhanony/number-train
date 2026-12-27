/** The kit itself: every way of every operation, columns, long division, numbers, garden numbers and sums, in every type they can make.
 *  TABLE=/tmp/types.txt writes down which types each way can make (the lists of docs/BUILDER.md). FULL=1 takes more seeds. */
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fromProblem, MAKERS } from '../../src/engine/generators/builder';
import { fromGarden, gardenNumber, gardenSum, gardenTypes } from '../../src/engine/generators/garden-kit';
import { ADD } from '../../src/engine/generators/kit-add';
import { DIV } from '../../src/engine/generators/kit-div';
import { levelsOf } from '../../src/engine/generators/kit-levels';
import { MUL } from '../../src/engine/generators/kit-mul';
import { gate } from '../../src/engine/generators/kit-gate';
import { fitsRule, needsCarry, numbers } from '../../src/engine/generators/kit-numbers';
import { withNoun } from '../../src/engine/generators/kit-stories';
import { SUB } from '../../src/engine/generators/kit-sub';
import { bigger, expr, number, solved, three, written } from '../../src/engine/generators/kit-sums';
import { gridAnswer, writtenGrid } from '../../src/engine/generators/kit-written';
import type { GenCtx, Generator, Op } from '../../src/engine/generators/types';
import { hash, int, makeRng, pick } from '../../src/engine/rng';
import { rule } from '../../src/content/lessons/draft';
import { longDivisionCells } from '../../src/shapes';
import type { Lesson, NumberRule, QuestionType } from '../../src/types';
import { inspect, obeys, result } from './questions-solver';

const SEEDS = process.env.FULL ? 25 : 2, TRAIN = Object.keys(MAKERS) as QuestionType[];
const lesson = (id: string, world: Lesson['world'], numbers: NumberRule[] = [], args: Record<string, unknown> = {}): Lesson => ({ id, world, stage: id.slice(0, 3), title: { ar: '', en: '' }, strategy: '', buildsOn: [], numbers, gen: { kind: 'test', args }, targetMs: null, games: { learn: 'train-race', speed: null, apply: null }, questionTypes: world === 'garden' ? gardenTypes : TRAIN, mistakes: [], video: { minutes: 5, stops: 4 }, terms: [], youtubeIds: { ar: [], en: [] }, parentCard: { goal: { ar: '', en: '' }, idea: { ar: '', en: '' }, offline: { ar: '', en: '' } } });
const table: string[] = [];
/** makes every type at every level; a type may refuse, but what it makes must be right */
function all(name: string, l: Lesson, gen: Generator, must: QuestionType[]) {
  const made: QuestionType[] = [], faults: string[] = [];
  for (const type of l.questionTypes) { let ok = true; for (const level of levelsOf(type, l.world)) for (let s = 0; s < SEEDS && ok; s++) { const seed = hash(`${name} ${type} ${level} ${s}`); try { const q = gen({ lesson: l, type, level, rng: makeRng(seed), gender: s % 2 ? 'f' : 'm' }); faults.push(...inspect(q, l, { draw: s < 1, rules: false }).map((f) => `${name} ${type} level ${level} seed ${seed} "${q.prompt}": ${f}`)); } catch (e) { const m = (e as Error).message; if (!/cannot be made/.test(m)) faults.push(`${name} ${type} level ${level} seed ${seed}: ${m}`); ok = false; } } if (ok) made.push(type); }
  table.push(`${name}: ${made.join(' ')}`); if (faults.length) throw new Error(`${faults.length} faults\n${[...new Set(faults)].slice(0, 14).join('\n')}`);
  expect(must.filter((t) => !made.includes(t)), `${name} should make`).toEqual([]);
}
const pools: Record<Op, () => [number, number][]> = {
  '+': () => grid(0, 20, 0, 20).concat(some(300, 10, 99, 1, 99), some(200, 1, 90, 1, 90, 10), some(200, 100, 899, 10, 99), some(200, 100, 900, 100, 900, 100), some(200, 1000, 9000, 100, 999)),
  '-': () => grid(0, 20, 0, 20).concat(some(400, 20, 99, 1, 98), some(300, 20, 90, 10, 80, 10), some(300, 20, 90, 1, 9, 10, 1), some(200, 100, 900, 100, 800, 100), some(200, 200, 999, 10, 199)).filter(([a, b]) => a >= b),
  '*': () => grid(0, 12, 0, 12).concat(some(300, 13, 99, 2, 9), some(200, 11, 99, 11, 99), some(100, 100, 999, 2, 9), some(100, 1, 12, 10, 90, 1, 10), some(60, 1, 99, 1, 1).map(([a], i) => [a, 10 ** (1 + (i % 3))] as [number, number]), [[16, 5], [25, 16], [18, 5], [24, 50], [19, 6], [99, 23]]),
  '/': () => grid(0, 40, 1, 12).concat(grid(1, 12, 1, 12).map(([q, b]) => [q * b, b] as [number, number]), some(300, 11, 99, 2, 9).map(([q, b]) => [q * b, b] as [number, number]), some(200, 13, 99, 2, 9), some(100, 101, 199, 2, 9).map(([q, b]) => [q * b, b] as [number, number]), some(100, 2, 99, 2, 9).map(([q, b], i) => [q * b * 10 ** (1 + (i % 2)), b * (i % 3 ? 1 : 10)] as [number, number]), some(60, 1, 99, 1, 1).map(([a], i) => [a * 10 ** (1 + (i % 3)), 10 ** (1 + (i % 3))] as [number, number]), some(60, 11, 40, 12, 60).map(([q, b]) => [q * b, b] as [number, number])),
};
function grid(a0: number, a1: number, b0: number, b1: number): [number, number][] { const o: [number, number][] = []; for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) o.push([a, b]); return o; }
function some(n: number, a0: number, a1: number, b0: number, b1: number, ua = 1, ub = ua): [number, number][] { const r = makeRng(n * a1 + b1); return Array.from({ length: n }, () => [Math.ceil(int(r, [a0, a1]) / ua) * ua, Math.ceil(int(r, [b0, b1]) / ub) * ub]); }
const WORLD: Record<Op, [string, Lesson['world']]> = { '+': ['a-3-3', 'add-subtract'], '-': ['a-4-3', 'add-subtract'], '*': ['m-3-1', 'multiply'], '/': ['d-2-1', 'divide'] };

for (const [op, ways] of [['+', ADD], ['-', SUB], ['*', MUL], ['/', DIV]] as const) describe(`${op}`, () => {
  const pool = pools[op](), [id, world] = WORLD[op];
  it.each(Object.keys(ways))('%s', (way) => {
    const list = pool.filter(([a, b]) => ways[way]!.fits(a, b)); expect(list.length, `no numbers for ${way}`).toBeGreaterThan(3); const l = lesson(id, world);
    all(`${op} ${way}`, l, fromProblem((ctx) => { const [a, b] = pick(ctx.rng, list); return solved(ctx, op, a, b, way); }), ['type-answer', 'missing-number', 'choose-number', 'word-problem']);
  });
});
describe('written', () => {
  const w = (name: string, id: string, world: Lesson['world'], rules: NumberRule[], more?: (ctx: GenCtx) => { op: Op; a: number; b: number; more?: number[] }) => it(name, () => { const l = lesson(id, world, rules); all(name, l, fromProblem((ctx) => (more ? written(ctx, more(ctx)) : written(ctx))), ['written', 'fix-mistake', 'type-answer', 'missing-number']); });
  w('column + carry', 'a-9-5', 'add-subtract', [rule('+', [100, 999], [100, 999], [200, 1998], { carry: 'required' })]); w('column + lengths', 'a-9-6', 'add-subtract', [rule('+', [100, 999], [11, 99], [100, 1098])]); w('column + 2 digits', 'a-9-3', 'add-subtract', [rule('+', [15, 89], [15, 89], [30, 99], { carry: 'required' })]);
  w('column + three', 'a-9-7', 'add-subtract', [], (c) => ({ op: '+', a: int(c.rng, [100, 400]), b: int(c.rng, [11, 99]), more: [int(c.rng, [11, 99])] })); w('column + big', 'a-12-1', 'add-subtract', [rule('+', [10000, 9000000], [10000, 900000])]);
  w('column - break', 'a-10-2', 'add-subtract', [rule('-', [21, 99], [12, 89], [1, 80], { carry: 'required' })]); w('column - zeros', 'a-10-5', 'add-subtract', [rule('-', [101, 1000], [12, 899], [2, 900], { zeroIn: 'minuend' })]); w('column - big', 'a-12-2', 'add-subtract', [rule('-', [10000, 99999], [1000, 9999])]);
  w('column x 1 digit', 'm-7-3', 'multiply', [rule('*', [12, 999], [2, 9], [24, 8991])]); w('column x zero', 'm-7-4', 'multiply', [rule('*', [101, 909], [2, 9], [202, 8181], { zeroIn: 'factor' })]); w('column x 2 digits', 'm-8-4', 'multiply', [rule('*', [12, 999], [11, 99], [132, 98901])]); w('column x tens', 'm-8-1', 'multiply', [], (c) => ({ op: '*', a: int(c.rng, [12, 99]), b: 10 * int(c.rng, [2, 9]) }));
  w('long division', 'd-5-6', 'divide', [rule('/', [100, 9999], [2, 9], [11, 4999])]); w('long division rest', 'd-5-5', 'divide', [rule('/', [22, 999], [2, 9], [11, 499], { remainder: 'required' })]); w('long division zero', 'd-5-8', 'divide', [rule('/', [200, 9999], [2, 9], [100, 4999], { zeroIn: 'quotient', remainder: 'any' })]); w('long division 2 digits', 'd-6-7', 'divide', [rule('/', [200, 99999], [11, 99], [3, 999], { remainder: 'any' })]);
});
describe('numbers', () => {
  const n = (name: string, r: [number, number], opt: Parameters<typeof number>[2] = {}, must: QuestionType[] = [], heard?: string[]) => it(name, () => { const l = lesson('a-5-2', 'add-subtract', [rule('place', r)], heard ? { heard } : {}); all(name, l, fromProblem((ctx) => (heard ? number(ctx, Number(pick(ctx.rng, heard)), opt) : number(ctx, undefined, opt))), ['build-number', 'type-answer', 'missing-number', 'order', 'number-line', ...must]); });
  n('places to 100', [11, 99], {}, ['hear-big', 'read-big', 'flash']); n('places to 1000', [101, 999]); n('heard numbers', [100, 999], { main: 'hear-big' }, ['hear-big', 'read-big'], ['607', '670', '67', '706', '760', '405', '450', '45', '504']); n('big numbers', [100000, 9999999]);
  n('round to ten', [11, 99], { roundTo: 10 }, ['round']); n('round to hundred', [101, 999], { roundTo: 100 }, ['round']); n('jumps of ten', [31, 99], { jump: 10 }, ['number-pattern']); n('jumps back', [1, 60], { jump: -10 }, ['number-pattern']);
  it('bigger', () => all('bigger', lesson('a-5-5', 'add-subtract', [rule('place', [11, 99])]), fromProblem((c) => { const x = int(c.rng, [11, 99]), y = int(c.rng, [11, 99]); return bigger(c, x, x === y ? y + 1 : y); }), ['compare', 'type-answer', 'order', 'choose-number']));
  it('three numbers', () => { all('three +', lesson('a-2-3', 'add-subtract'), fromProblem((c) => { const x = int(c.rng, [1, 9]); return three(c, '+', [x, int(c.rng, [1, 9]), 10 - x]); }), ['type-answer', 'missing-number', 'next-step']); all('three x', lesson('m-5-7', 'multiply'), fromProblem((c) => three(c, '*', [2, int(c.rng, [3, 9]), 5])), ['type-answer', 'missing-number', 'next-step']); });
  it('order of operations', () => { const f = ['3+4*2', '(3+4)*2', '20-3*5', '18/3+4', '2*(9-4)', '7+8/4', '24/(2+4)', '5*3-4*2', '6+2*3-5']; all('expr', lesson('d-7-1', 'divide'), fromProblem((c) => expr(c, pick(c.rng, f))), ['type-answer', 'missing-number', 'which-first', 'next-step', 'choose-number']); });
});
describe('garden', () => {
  const l = (r: [number, number], args: Record<string, unknown> = {}) => lesson('g-3-2', 'garden', [rule('count', r)], args), three: QuestionType[] = ['hear-pick', 'match-quantity', 'count-touch', 'put-in-basket', 'before-after', 'trace-digit', 'order-three', 'more-less', 'number-line', 'match-pairs'];
  it('0 to 5', () => all('garden 0-5', l([1, 5], { focus: 4, range: [0, 5] }), fromGarden((c) => gardenNumber(c)), [...three, 'sort', 'pattern', 'quick-look', 'hidden-part'])); it('6 to 10', () => all('garden 6-10', l([4, 10], { focus: 9 }), fromGarden((c) => gardenNumber(c)), [...three, 'sort', 'complete-bed', 'hidden-number']));
  it('11 to 20', () => all('garden 11-20', l([9, 20], { focus: [13, 14] }), fromGarden((c) => gardenNumber(c)), [...three, 'quick-look', 'complete-bed'])); it('21 to 100', () => all('garden 21-100', l([21, 99]), fromGarden((c) => gardenNumber(c)), ['hear-pick', 'match-quantity', 'hidden-number', 'before-after', 'order-three', 'number-line']));
  it.each(['+', '-'] as const)('sums %s', (op) => all(`garden ${op}`, lesson('g-7-4', 'garden', [op === '+' ? rule('+', [1, 9], [1, 9], [2, 10]) : rule('-', [2, 10], [1, 9], [0, 9])]), fromGarden((c) => gardenSum(c)), ['choose-number', 'missing-number', 'pick-sign', 'story-picture', 'hidden-part', 'drag-number']));
});
describe('small parts', () => {
  it('10,000 written sums agree with the solver and with the picture', () => {
    const r = makeRng(11), l = lesson('d-5-3', 'divide'), who = { lesson: l, gender: 'm' as const };
    for (let i = 0; i < 10000; i++) { const op = pick(r, ['+', '-', '*', '/'] as const), big = 10 ** int(r, [2, 6]), x = int(r, [10, big]), y = op === '*' ? int(r, [2, 999]) : op === '/' ? int(r, [2, Math.min(x, i % 2 ? 9 : 99)]) : int(r, [1, big]), a = op === '-' ? Math.max(x, y) : x, b = op === '-' ? Math.min(x, y) : y, g = writtenGrid(who, op, a, b); if (gridAnswer(g) !== result(`${a}${op}${b}`)) throw new Error(`${a}${op}${b}: ${gridAnswer(g)}`); if (op === '/') expect(longDivisionCells(a, b).map((c) => c.id + c.digit)).toEqual(g.steps.map((s) => s.cell + s.digit)); }
  });
  it('5,000 subtractions with breaks through several places, rewritten digit by digit', () => {
    const who = { lesson: lesson('a-10-4', 'add-subtract'), gender: 'f' as const }, cells = (a: number, b: number) => writtenGrid(who, '-', a, b).steps.map((s) => `${s.cell}=${s.digit}`).join(' ');
    expect(cells(534, 278)).toBe('b2=4 b1=12 b0=14 r0=6 r1=5 r2=2'); expect(cells(503, 287)).toBe('b2=4 b1=9 b0=13 r0=6 r1=1 r2=2'); expect(cells(1000, 364)).toBe('b3=0 b2=9 b1=9 b0=10 r0=6 r1=3 r2=6'); expect(cells(711, 49)).toBe('b2=6 b1=10 b0=11 r0=2 r1=6 r2=6');
    const r = makeRng(534); let several = 0;
    while (several < 5000) {
      const top = 10 ** int(r, [2, 7]), a = int(r, [Math.floor(top / 10), top - 1]), b = int(r, [1, a]), g = writtenGrid(who, '-', a, b), A = String(a).split('').reverse().map(Number), B = String(b).split('').reverse().map(Number), now = [...A], done: string[] = [];
      for (const s of g.steps) { const p = Number(s.cell.slice(1)); if (done.includes(s.cell)) throw new Error(`${a}-${b}: ${s.cell} twice`); done.push(s.cell); if (s.cell[0] === 'b') now[p] = Number(s.digit); else if (now[p]! - (B[p] ?? 0) !== Number(s.digit)) throw new Error(`${a}-${b}: ${s.cell} is ${s.digit}, ${now[p]} - ${B[p] ?? 0}`); }
      if (now.reduce((t, d, p) => t + d * 10 ** p, 0) !== a) throw new Error(`${a}-${b}: breaking changed the number`); if (now.some((d, p) => d < (B[p] ?? 0) || d < 0 || d > 19)) throw new Error(`${a}-${b}: a place is still too small`); if (gridAnswer(g) !== String(a - b)) throw new Error(`${a}-${b}: ${gridAnswer(g)}`);
      if (done.filter((c) => c[0] === 'b').length > 2) several++;
    }
  });
  it('spoken questions draw from the heard list, however wide the numbers are', () => {
    const big = lesson('a-11-4', 'add-subtract', [rule('place', [100000, 9999999])], { heard: ['7346820', '2005000', '2500000', '405300'] }), sums = lesson('a-6-7', 'add-subtract', [rule('+', [11, 89], [11, 89], [30, 99])], { heard: ['47+38', '26+35', '58+24'] }), hear = fromProblem((c) => number(c)), add = fromProblem((c) => solved(c, '+', ...(({ a, b }) => [a, b] as const)(numbers(c)), 'split-places'));
    for (let i = 0; i < 40; i++) { const q = hear({ lesson: big, type: i % 2 ? 'hear-big' : 'read-big', level: i % 2 ? 6 : 3, rng: makeRng(i), gender: 'm' }), s = add({ lesson: sums, type: 'hear-and-type', level: 6, rng: makeRng(i), gender: 'f' }); expect([...inspect(q, big), ...inspect(s, sums)]).toEqual([]); }
  });
  it('a gate gives four questions of its stage', () => { const g = gate('a-3', [['type-answer', fromProblem((c) => solved(c, '+', 8, int(c.rng, [5, 9])))], ['missing-number', fromProblem((c) => solved(c, '+', 9, int(c.rng, [4, 9])))], ['type-answer', fromProblem((c) => solved(c, '+', 7, int(c.rng, [4, 9])))], ['word-problem', fromProblem((c) => solved(c, '+', 6, 6))]]), q = g.make(makeRng(3), 'f'); expect(g.kind).toBe('typed'); expect(q.map((x) => `${x.type} ${x.level} ${x.lessonId}`)).toEqual(['type-answer 6 a-3-1', 'missing-number 6 a-3-1', 'type-answer 6 a-3-1', 'word-problem 6 a-3-1']); expect(q.every((x) => /^\d+$/.test(x.answer))).toBe(true); });
  it('number rules mean the same to the picker and to the solver', () => { const r = makeRng(5); for (const [op, extra] of [['+', { carry: 'required' }], ['-', { carry: 'required' }], ['*', { carry: 'required' }], ['/', { carry: 'required', remainder: 'any' }], ['+', { carry: 'none' }], ['-', { carry: 'none' }], ['/', { zeroIn: 'quotient', remainder: 'any' }]] as const) for (let i = 0; i < 1500; i++) { const a = int(r, [10, 999]), b = int(r, op === '*' || op === '/' ? [2, 9] : [10, 999]); if (op === '-' && b > a) continue; const x = rule(op, [0, 9999], [0, 9999], [0, 99999], extra); if (fitsRule(x, a, b) !== obeys(x, a, b)) throw new Error(`${a}${op}${b} ${JSON.stringify(extra)}: picker ${fitsRule(x, a, b)}, carry ${needsCarry(op, a, b)}`); } });
  it('nouns on the screen', () => { expect(withNoun(5, 'rider', 'ar')).toBe('5 ركاب'); expect(withNoun(12, 'rider', 'ar')).toBe('12 راكب'); expect(withNoun(103, 'rider', 'ar')).toBe('103 ركاب'); expect(withNoun(2, 'town', 'ar')).toBe('بلدين (2)'); expect(withNoun(2, 'pound', 'ar')).toBe('2 جنيه'); expect(withNoun(1, 'box', 'en')).toBe('1 box'); expect(withNoun(6, 'shelf', 'en')).toBe('6 shelves'); });
});
it('the table of types', () => { if (process.env.TABLE) writeFileSync(process.env.TABLE, table.join('\n')); expect(table.length).toBeGreaterThan(80); });
