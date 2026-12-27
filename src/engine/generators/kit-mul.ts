/** Ways to multiply. a x b = a groups of b, a rows with b in each. The order of the table is the order of 'auto'. */
import { spec } from '../../shapes/states';
import { byPlace } from './kit-add';
import { build, waysOf, type Strategies } from './kit-problem';
import { array, box, cutArray, equalParts, leaps, parts, place, rows, seated, share, wagon } from './kit-pics';
import { step } from './kit-say';
import type { GenCtx, Problem, Way } from './types';

const hi = Math.max, lo = Math.min;
const fact = (a: number, b: number) => a >= 1 && b >= 1 && a <= 12 && b <= 12;
const has = (k: number) => (a: number, b: number) => fact(a, b) && (a === k || b === k);
/** the other number of a table: 7 in 7 x 4 and in 4 x 7 */
const mate = (a: number, b: number, k: number) => (b === k ? a : b);
const seatsFor = (a: number, b: number) => (fact(a, b) ? array(a, b) : null);
const near = (a: number, b: number): [number, number][] => [[a, b - 1], [a, b + 1], [a + 1, b], [a - 1, b]].filter(([x, y]) => x! >= 1 && y! >= 1 && x! <= 12 && y! <= 12) as [number, number][];
const zerosOf = (n: number) => String(n).match(/0*$/)![0].length;
const doubled = (k: number, half: number): Strategies[string] => ({
  fits: has(k),
  build: (w, a, b) => { const n = mate(a, b, k), h = half * n; return { easier: `${h}+${h}`, before: array(a, b), after: cutArray(k, n, half), draw: seatsFor, alts: near(a, b), slips: [[n, 'wrong-part'], [h + n, 'neighbour-fact']], wrongs: [[h, 'forgot-to-double'], [h + n, 'neighbour-fact']], steps: [step(w, `how.times.${half}`, `${n}*${half}=${h}`, array(half, n)), step(w, 'how.double-it', `${h}+${h}=${2 * h}`, cutArray(k, n, half))] }; },
});

export const MUL: Strategies = {
  'by-zero': {
    fits: (a, b) => (a === 0 || b === 0) && a + b <= 12,
    build: (w, a, b) => ({ before: a > 0 ? share(a, 0) : null, after: a > 0 ? share(a, 0) : null, steps: [step(w, a ? 'how.by-zero.1' : 'how.by-zero.2', null, a > 0 ? share(a, 0) : null)] }),
  },
  'by-one': {
    fits: has(1),
    build: (w, a, b) => { const n = mate(a, b, 1); return { before: a === 1 ? array(1, b) : array(a, 1), draw: seatsFor, alts: near(a, b), wrongs: [[n + 1, 'wrong-operation'], [1, 'times-one']], steps: [step(w, a === 1 ? 'how.by-one.1' : 'how.by-one.2', `${a}*${b}=${n}`, a === 1 ? array(1, b) : array(a, 1))] }; },
  },
  /** 7 x 2 = 7 + 7 */
  double: {
    fits: has(2),
    build: (w, a, b) => { const n = mate(a, b, 2); return { easier: `${n}+${n}`, before: array(a, b), after: n <= 10 ? rows(n, n) : array(2, n), draw: seatsFor, alts: near(a, b), slips: [[2, 'wrong-part']], wrongs: [[n + 2, 'wrong-operation']], steps: [step(w, 'how.mul-double.1', null, array(2, n)), step(w, 'how.mul-double.2', `${n}+${n}=${2 * n}`, n <= 10 ? rows(n, n) : array(2, n))] }; },
  },
  /** 6 x 10 = 6 tens */
  tens: {
    fits: has(10),
    build: (w, a, b) => { const n = mate(a, b, 10), c = 10 * n; return { before: array(a, b), after: n <= 5 ? wagon(seated(c)) : place(c), draw: seatsFor, alts: near(a, b), wrongs: [[n + 10, 'wrong-operation'], [n, 'lost-zero']], steps: [step(w, 'how.mul-tens.1', null, array(n, 10)), step(w, 'how.mul-tens.2', `${n}*10=${c}`, n <= 5 ? wagon(seated(c)) : place(c))] }; },
  },
  /** 8 x 5 = half of 8 x 10 */
  'half-of-ten': {
    fits: has(5),
    build: (w, a, b) => { const n = mate(a, b, 5); return { first: [`${n}*10=?`, 10 * n], before: array(a, b), after: cutArray(10, n, 5), draw: seatsFor, alts: near(a, b), slips: [[n, 'lost-zero'], [n + 10, 'wrong-operation']], wrongs: [[10 * n, 'forgot-to-halve']], steps: [step(w, 'how.times.10', `${n}*10=${10 * n}`, array(10, n)), step(w, 'how.halve-it', `${10 * n}=${5 * n}+${5 * n}`, cutArray(10, n, 5)), step(w, 'how.half-is', `${n}*5=${5 * n}`, array(5, n))] }; },
  },
  /** 6 x 6 */
  square: {
    fits: (a, b) => a === b && fact(a, b) && a >= 2,
    build: (w, a) => ({ easier: a > 5 ? `${5 * a}+${(a - 5) * a}` : `${a * (a - 1)}+${a}`, before: array(a, a), after: a > 5 ? cutArray(a, a, 5) : array(a, a), draw: seatsFor, alts: near(a, a), slips: [[a > 5 ? a : a - 1, 'wrong-part']], wrongs: [[2 * a, 'wrong-operation']], steps: a > 5 ? [step(w, 'how.square.1', `5*${a}=${5 * a}`, cutArray(a, a, 5)), step(w, 'how.square.2', `${a - 5}*${a}=${(a - 5) * a}`, cutArray(a, a, 5)), step(w, 'how.add-parts', `${5 * a}+${(a - 5) * a}=${a * a}`, array(a, a))] : [step(w, 'how.square.1', null, array(a, a)), step(w, 'how.square.0', `${a}*${a}=${a * a}`, array(a, a))] }),
  },
  /** 7 x 9 = 70 - 7 */
  'ten-minus': {
    fits: has(9),
    build: (w, a, b) => { const n = mate(a, b, 9); return { easier: `${10 * n}-${n}`, before: array(a, b), after: cutArray(10, n, 9), draw: seatsFor, alts: near(a, b), slips: [[9, 'wrong-group'], [1, 'wrong-group']], wrongs: [[10 * n - 9, 'wrong-group'], [10 * n, 'forgot-to-fix']], steps: [step(w, 'how.times.10', `${n}*10=${10 * n}`, array(10, n)), step(w, 'how.one-less', `${10 * n}-${n}=${9 * n}`, cutArray(10, n, 9))] }; },
  },
  /** 7 x 4 = 14 + 14 */
  'double-double': doubled(4, 2),
  /** 7 x 3 = 14 + 7 */
  'double-plus': {
    fits: has(3),
    build: (w, a, b) => { const n = mate(a, b, 3); return { easier: `${2 * n}+${n}`, before: array(a, b), after: cutArray(3, n, 2), draw: seatsFor, alts: near(a, b), slips: [[3, 'wrong-group'], [1, 'wrong-group']], wrongs: [[2 * n + 3, 'wrong-group'], [2 * n, 'forgot-to-fix']], steps: [step(w, 'how.times.2', `${n}*2=${2 * n}`, array(2, n)), step(w, 'how.one-more', `${2 * n}+${n}=${3 * n}`, cutArray(3, n, 2))] }; },
  },
  /** 7 x 6 = 21 + 21 */
  'double-threes': doubled(6, 3),
  /** 6 x 8 = 24 + 24 */
  'double-fours': doubled(8, 4),
  /** 8 x 6 = 40 + 8, 8 x 7 = 40 + 16 */
  'five-plus': {
    fits: (a, b) => fact(a, b) && [6, 7, 8].some((k) => a === k || b === k),
    build: (w, a, b) => { const k = [7, 6, 8].find((x) => b === x) ?? [7, 6, 8].find((x) => a === x)!, n = mate(a, b, k), x = (k - 5) * n; return { easier: `${5 * n}+${x}`, before: array(a, b), after: cutArray(k, n, 5), draw: seatsFor, alts: near(a, b), slips: [[k - 5, 'wrong-group'], [n, 'wrong-part']], wrongs: [[5 * n + k - 5, 'wrong-group']], steps: [step(w, 'how.times.5', `${n}*5=${5 * n}`, cutArray(k, n, 5)), step(w, 'how.rest-times', `${n}*${k - 5}=${x}`, cutArray(k, n, 5)), step(w, 'how.add-parts', `${5 * n}+${x}=${k * n}`, cutArray(k, n, 5))] }; },
  },
  /** 12 x 7 = 70 + 14 */
  'ten-plus': {
    fits: (a, b) => fact(a, b) && (a > 10 || b > 10),
    build: (w, a, b) => { const k = b > 10 ? b : a, n = mate(a, b, k), x = (k - 10) * n; return { easier: `${10 * n}+${x}`, before: array(a, b), after: cutArray(k, n, 10), draw: seatsFor, alts: near(a, b), box: { across: [10, k - 10], down: [n] }, slips: [[k - 10, 'wrong-group']], wrongs: [[10 * n + k - 10, 'wrong-group'], [10 * n, 'forgot-to-fix']], steps: [step(w, 'how.times.10', `${n}*10=${10 * n}`, cutArray(k, n, 10)), step(w, 'how.rest-times', `${n}*${k - 10}=${x}`, cutArray(k, n, 10)), step(w, 'how.add-parts', `${10 * n}+${x}=${k * n}`, cutArray(k, n, 10))] }; },
  },
  /** 3 x 4: three wagons with four in each */
  groups: {
    fits: (a, b) => a >= 2 && a <= 6 && b >= 1 && b <= 10,
    build: (w, a, b) => ({ easier: Array(a).fill(b).join('+'), hole: 2 * (a - 1), before: share(a, b), after: share(a, b), draw: (x, y) => (x <= 6 && y <= 10 ? share(x, y) : null), alts: near(a, b), slips: [[a, 'wrong-group'], [b + 1, 'off-by-one']], steps: [step(w, 'how.groups.1', null, share(a, b)), step(w, 'how.groups.2', `${Array(a).fill(b).join('+')}=${a * b}`, equalParts(a * b, a, b))] }),
  },
  /** 3 jumps of 4 */
  skip: {
    fits: (a, b) => a >= 2 && a <= 10 && b >= 2 && b <= 10,
    build: (w, a, b) => { const stops = Array.from({ length: a + 1 }, (_, i) => i * b); return { easier: `${b * (a - 1)}+${b}`, before: leaps(stops, 1), after: leaps(stops), draw: (x, y) => (x <= 10 ? leaps(Array.from({ length: x + 1 }, (_, i) => i * y), 1) : null), alts: near(a, b), slips: [[a, 'wrong-group']], steps: [step(w, 'how.skip.1', null, leaps(stops, 1)), step(w, 'how.skip.2', `${b * (a - 1)}+${b}=${a * b}`, leaps(stops))] }; },
  },
  /** 3 rows of 5 = 5 rows of 3 */
  turn: {
    fits: (a, b) => fact(a, b) && a !== b,
    build: (w, a, b) => ({ easier: `${b}*${a}`, hole: 0, before: array(a, b), after: array(b, a), draw: seatsFor, alts: near(a, b), slips: [[a, 'wrong-part']], steps: [step(w, 'how.turn.1', null, array(a, b)), step(w, 'how.turn.2', `${b}*${a}=${a * b}`, array(b, a))] }),
  },
  /** 7 x 6 = 5 x 6 + 2 x 6 */
  cut: {
    fits: (a, b) => fact(a, b) && hi(a, b) >= 6 && lo(a, b) >= 2,
    build: (w, a, b) => { const r = a >= 6 ? a : b, c = r === a ? b : a, k = r > 10 ? 10 : 5; return { easier: `${k * c}+${(r - k) * c}`, before: array(r, c), after: cutArray(r, c, k, 1), draw: seatsFor, alts: near(a, b), box: { across: [k, r - k], down: [c] }, slips: [[r - k, 'wrong-group'], [c, 'wrong-part']], wrongs: [[k * c + r - k, 'wrong-group']], steps: [step(w, 'how.cut.1', null, cutArray(r, c, k)), step(w, 'how.cut.2', `${k}*${c}=${k * c}`, cutArray(r, c, k, 1)), step(w, 'how.cut.3', `${r - k}*${c}=${(r - k) * c}`, cutArray(r, c, k, 1)), step(w, 'how.add-parts', `${k * c}+${(r - k) * c}=${a * b}`, array(r, c))] }; },
  },
  /** 34 x 10, 7 x 100: every digit moves up */
  'place-shift': {
    fits: (a, b) => [10, 100, 1000].includes(b) && a >= 1,
    build: (w, a, b) => { const c = a * b, z = zerosOf(b); return { before: a < 1000 ? place(a) : null, after: c < 10000 ? place(c) : null, wrongs: [[a * (b / 10), 'lost-zero'], [a + b, 'wrong-operation'], [c * 10, 'extra-zero']], steps: [step(w, 'how.shift.1', null, a < 1000 ? place(a) : null), step(w, `how.shift.up${z}`, `${a}*${b}=${c}`, c < 10000 ? place(c) : null)] }; },
  },
  /** 6 x 40 = 24 tens, 20 x 30 = 6 hundreds */
  zeros: {
    fits: (a, b) => zerosOf(a) + zerosOf(b) > 0 && a > 0 && b > 0 && (a / 10 ** zerosOf(a)) * (b / 10 ** zerosOf(b)) <= 144,
    build: (w, a, b) => { const x = a / 10 ** zerosOf(a), y = b / 10 ** zerosOf(b), u = 10 ** (zerosOf(a) + zerosOf(b)), c = a * b; return { easier: `${x * y}*${u}`, hole: 0, before: c < 10000 && a <= 10 ? equalParts(null, a, b) : null, after: c < 10000 ? place(c) : null, slips: [[x + y, 'wrong-operation'], [x * (y - 1), 'neighbour-fact']], wrongs: [[x * y, 'lost-zero'], [c / 10, 'lost-zero'], [c * 10, 'extra-zero']], steps: [step(w, 'how.zeros.1', `${x}*${y}=${x * y}`, x <= 12 && y <= 12 ? array(x, y) : null), step(w, 'how.zeros.2', `${x * y}*${u}=${c}`, c < 10000 ? place(c) : null)] }; },
  },
  /** 19 x 6 = 120 - 6 */
  'round-fix': {
    fits: (a, b) => { const big = hi(a, b), s = lo(a, b); return big > 12 && big < 1000 && s < 100 && s > 1 && (big % 10 >= 8 || big === 99); },
    build: (w, a, b) => { const big = hi(a, b), s = lo(a, b), t = Math.ceil(big / 10) * 10, d = t - big; return { easier: `${t * s}-${d * s}`, before: s <= 10 ? equalParts(null, s, big) : null, after: parts(t * s, [a * b, d * s]), slips: [[d, 'wrong-group'], [big, 'wrong-group']], wrongs: [[t * s, 'forgot-to-fix'], [t * s - d, 'wrong-group'], [t * s + d * s, 'fixed-wrong-way']], steps: [step(w, 'how.mul-round.0', `${big}=${t}-${d}`, null), step(w, 'how.mul-round.1', `${t}*${s}=${t * s}`, null), step(w, 'how.mul-round.2', `${t * s}-${d * s}=${a * b}`, parts(t * s, [a * b, d * s]))] }; },
  },
  /** 16 x 5 = 8 x 10, 25 x 16 = 100 x 4 */
  'double-halve': {
    fits: (a, b) => [5, 25, 50].some((k) => (a === k && b % 2 === 0) || (b === k && a % 2 === 0)) && hi(a, b) > 10,
    build: (w, a, b) => { const five = [5, 25, 50].includes(b) && a % 2 === 0 ? b : a, n = mate(a, b, five), k = five === 25 && n % 4 === 0 ? 4 : 2; return { easier: `${n / k}*${five * k}`, before: n <= 12 && five <= 12 ? array(n, five) : null, slips: [[n, 'forgot-to-halve'], [n / k + 1, 'off-by-one']], wrongs: [[(n / k) * five, 'forgot-to-double'], [n * five * k, 'forgot-to-halve']], steps: [step(w, 'how.double-halve.1', `${n}=${k === 2 ? `${n / 2}+${n / 2}` : Array(4).fill(n / 4).join('+')}`, null), step(w, 'how.double-halve.2', `${n / k}*${five * k}=${a * b}`, null)], hole: 0 }; },
  },
  /** 14 x 6 = 60 + 24, 247 x 3 = 600 + 120 + 21, 23 x 14 in four parts */
  box: {
    fits: (a, b) => hi(a, b) > 10 && a < 1000 && b < 100 && a > 1 && b > 1 && byPlace(a).length * byPlace(b).length <= 6 && byPlace(a).length * byPlace(b).length >= 2,
    build: (w, a, b) => {
      const A = byPlace(hi(a, b)), D = byPlace(lo(a, b)), cells = D.map((d) => A.map((x) => x * d)), flat = cells.flat(), empty = cells.map((r) => r.map(() => null));
      const oneLost = flat.length > 1 ? a * b - flat.at(-1)! : 0;
      return { easier: flat.join('+'), hole: 2 * (flat.length - 1), before: box(A, D, empty), after: box(A, D, cells, a * b), box: { across: A, down: D }, slips: [[A.at(-1)!, 'added-part'], [flat.at(-1)! + D.at(-1)!, 'neighbour-fact']], wrongs: [[oneLost, 'missing-parts']], steps: [step(w, 'how.box.1', null, box(A, D, empty)), step(w, 'how.box.2', flat.length === 2 ? `${A[0]}*${D[0]}=${flat[0]}` : null, box(A, D, cells)), step(w, 'how.box.3', `${flat.join('+')}=${a * b}`, box(A, D, cells, a * b))] };
    },
  },
  plain: { fits: () => true, build: (w, a, b) => ({ steps: [step(w, 'how.plain.mul', `${a}*${b}=${a * b}`, null)] }) },
};
/** a x b by a way of the table: 'double-double', 'cut', 'box', ... or 'auto' */
export const mul = (ctx: GenCtx, a: number, b: number, way = 'auto'): Problem => build(MUL, '*', ctx, a, b, way);
export const mulWays = (ctx: GenCtx, a: number, b: number): Way[] => waysOf(MUL, ctx, a, b);
export const cells = (rowsN: number, cols: number) => spec('array', { rows: rowsN, cols, kind: 'dot' });
