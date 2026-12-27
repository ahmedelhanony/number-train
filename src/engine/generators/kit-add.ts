/** Ways to add. The order of the table is the order of 'auto'. */
import { build, waysOf, type Strategies } from './kit-problem';
import { bank, leaps, parts, rows, seated, track, wagon } from './kit-pics';
import { step } from './kit-say';
import type { GenCtx, Problem, Way } from './types';

const hi = Math.max, lo = Math.min;
const ten = (n: number) => Math.ceil(n / 10) * 10;
const unit = (n: number) => 10 ** (String(n).length - 1);
/** 230 -> [200, 30] */
export const byPlace = (n: number): number[] => String(n).split('').map((d, i, all) => +d * 10 ** (all.length - 1 - i)).filter((x) => x > 0);
const seats = (a: number, b: number) => (a >= 1 && a <= 10 && b >= 1 && b <= 10 ? wagon([a], b) : null);
const jumpsFrom = (a: number, b: number) => (b > 0 ? leaps([a, ...byPlace(b).map((_, i, all) => a + all.slice(0, i + 1).reduce((x, y) => x + y, 0))]) : null);
/** 47 + 30: 47, 57, 67, 77 */
const tenByTen = (a: number, b: number) => { const u = unit(b); return Array.from({ length: b / u + 1 }, (_, i) => a + i * u); };
const round = (n: number) => n % 10 === 0;

export const ADD: Strategies = {
  /** 7 + 0, 8 + 1, 8 + 2: start from the bigger one */
  'count-on': {
    fits: (a, b) => lo(a, b) <= 3 && hi(a, b) <= 20,
    build: (w, a, b) => { const big = hi(a, b), s = lo(a, b), c = a + b; return {
      easier: s > 1 ? `${big + 1}+${s - 1}` : null, label: s ? `${big}${'+1'.repeat(s)}` : null, before: track(big, big), after: track(big, c), draw: seats, slips: [[s, 'counted-start']], wrongs: s ? [[c - 1, 'counted-start']] : [[0, 'plus-zero'], [big + 1, 'plus-zero']],
      steps: s ? [step(w, 'how.count-on.1', null, track(big, big)), step(w, 'how.count-on.2', `${big}+${s}=${c}`, track(big, c))] : [step(w, 'how.count-on.zero', null, track(big, big))],
    }; },
  },
  /** 8 + 2 = 10 */
  friends: {
    fits: (a, b) => a + b === 10 && a > 0 && b > 0,
    build: (w, a, b) => ({ label: `10`, before: wagon([a], b), after: wagon([10]), draw: seats, wrongs: [[9, 'count-all'], [11, 'off-by-one']], steps: [step(w, 'how.friends.1', null, wagon([a], b)), step(w, 'how.friends.2', `${a}+${b}=10`, wagon([10]))] }),
  },
  /** 10 + 6 */
  'ten-plus': {
    fits: (a, b) => (a === 10 || b === 10) && lo(a, b) >= 1 && hi(a, b) === 10,
    build: (w, a, b) => { const s = lo(a, b); return { label: null, before: wagon([10], s), after: wagon([10, s]), draw: seats, wrongs: [[s, 'lost-ten'], [`10${s}`, 'glued-digits']], steps: [step(w, 'how.ten-plus.1', null, wagon([10], s)), step(w, 'how.ten-plus.2', `10+${s}=${10 + s}`, wagon([10, s]))] }; },
  },
  /** 7 + 7 */
  double: {
    fits: (a, b) => a === b && a >= 1 && a <= 10,
    build: (w, a) => ({ easier: a > 5 && a < 10 ? `10+${2 * a - 10}` : null, before: rows(a, a), after: rows(a, a), draw: (x, y) => (x === y ? rows(x, y) : null), alts: [[a - 1, a - 1], [a + 1, a + 1], [a - 2, a - 2], [a + 2, a + 2]].filter(([x]) => x! <= 10) as [number, number][], steps: [step(w, 'how.double.1', null, rows(a, a)), step(w, 'how.double.2', `${a}+${a}=${2 * a}`, rows(a, a))] }),
  },
  /** 6 + 7 = 6 + 6 + 1 */
  'near-double': {
    fits: (a, b) => Math.abs(a - b) === 1 && lo(a, b) >= 2 && hi(a, b) <= 10,
    build: (w, a, b) => { const s = lo(a, b), c = a + b; return { easier: `${s}+${s}+1`, hole: 4, before: rows(s + 1, s), after: rows(s + 1, s), draw: (x, y) => (hi(x, y) <= 10 ? rows(hi(x, y), lo(x, y)) : null), slips: [[2, 'off-by-one'], [0, 'forgot-to-fix']], wrongs: [[2 * s, 'forgot-to-fix'], [2 * s + 2, 'wrong-double']], steps: [step(w, 'how.near-double.1', `${s}+${s}=${2 * s}`, rows(s, s)), step(w, 'how.near-double.2', `${2 * s}+1=${c}`, rows(s + 1, s))] }; },
  },
  /** 8 + 5 = 10 + 3 */
  'make-ten': {
    fits: (a, b) => hi(a, b) >= 6 && hi(a, b) <= 9 && a + b > 10 && lo(a, b) > 10 - hi(a, b),
    build: (w, a, b) => { const big = hi(a, b), s = lo(a, b), need = 10 - big, rest = s - need; return {
      easier: `10+${rest}`, before: wagon([big], s), after: wagon([10], rest), draw: seats, slips: [[s, 'forgot-to-take-off'], [need, 'wrong-part'], [rest + 1, 'off-by-one']],
      steps: [step(w, 'how.make-ten.1', `${s}=${need}+${rest}`, wagon([big], s, [need, rest])), step(w, 'how.make-ten.2', `${big}+${need}=10`, wagon([10], rest)), step(w, 'how.make-ten.3', `10+${rest}=${a + b}`, wagon([10], rest))],
    }; },
  },
  /** 5 + 3: a full row and some more */
  'five-plus': {
    fits: (a, b) => (a === 5 || b === 5) && a + b <= 10 && lo(a, b) >= 1,
    build: (w, a, b) => { const s = a === 5 ? b : a; return { label: `5+${s}`, before: wagon([5], s), after: wagon([5 + s]), draw: seats, steps: [step(w, 'how.five-plus.1', null, wagon([5], s)), step(w, 'how.five-plus.2', `5+${s}=${5 + s}`, wagon([5 + s]))] }; },
  },
  /** 7 + 6 = 5 + 5 + 2 + 1 */
  fives: {
    fits: (a, b) => lo(a, b) >= 5 && hi(a, b) <= 9 && a + b > 10,
    build: (w, a, b) => { const x = a - 5, y = b - 5; return {
      easier: `10+${x + y}`, label: `5+5${x ? `+${x}` : ''}${y ? `+${y}` : ''}`, before: wagon([a, b]), after: wagon([10, x + y]), draw: (p, q) => (hi(p, q) <= 10 ? wagon([p, q]) : null), slips: [[hi(x, y), 'wrong-part'], [lo(a, b), 'forgot-to-take-off']],
      steps: [step(w, 'how.fives.1', '5+5=10', wagon([a, b])), step(w, 'how.fives.2', `${x}+${y}=${x + y}`, wagon([a, b])), step(w, 'how.fives.3', `10+${x + y}=${a + b}`, wagon([10, x + y]))],
    }; },
  },
  /** small sums that need no trick: 4 + 3 */
  join: {
    fits: (a, b) => a + b <= 10 && lo(a, b) >= 1,
    build: (w, a, b) => ({ easier: `${hi(a, b) + 1}+${lo(a, b) - 1}`, before: wagon([a], b), after: wagon([a + b]), draw: seats, steps: [step(w, 'how.join.1', null, wagon([a], b)), step(w, 'how.join.2', `${a}+${b}=${a + b}`, wagon([a + b]))] }),
  },
  /** 30 + 40, 300 + 400: like 3 + 4 */
  tens: {
    fits: (a, b) => round(a) && round(b) && a > 0 && b > 0 && String(a).length === String(b).length && a % unit(a) === 0 && b % unit(b) === 0,
    build: (w, a, b) => { const u = unit(a); return { easier: null, label: `${a + b}`, first: [`${a / u}+${b / u}=?`, (a + b) / u], before: leaps([a, a + b], 1), after: leaps([a, a + b]), draw: jumpsFrom, alts: [[a, b - u], [a, b + u], [a - u, b], [a + u, b]], wrongs: [[(a + b) / u, 'lost-zero'], [a + b + u, 'neighbour-fact'], [a + b - u, 'neighbour-fact']], steps: [step(w, 'how.tens.1', `${a / u}+${b / u}=${(a + b) / u}`, leaps([a, a + b], 1)), step(w, u === 10 ? 'how.tens.2' : 'how.tens.3', `${a}+${b}=${a + b}`, leaps([a, a + b]))] }; },
  },
  /** 36 + 4 = 40 */
  'next-ten': {
    fits: (a, b) => a > 10 && !round(a) && round(a + b) && b < 10,
    build: (w, a, b) => ({ easier: null, first: [`${a % 10}+?=10`, b], before: leaps([a, a + b], 1), after: leaps([a, a + b]), draw: jumpsFrom, wrongs: [[a + b - 10, 'off-by-ten'], [a + b + 10, 'off-by-ten']], steps: [step(w, 'how.next-ten.1', `${a % 10}+${b}=10`, leaps([a, a + b], 1)), step(w, 'how.next-ten.2', `${a}+${b}=${a + b}`, leaps([a, a + b]))] }),
  },
  /** 34 + 5: only the ones change */
  'add-ones': {
    fits: (a, b) => a > 10 && b >= 1 && b < 10 && (a % 10) + b < 10,
    build: (w, a, b) => { const o = a % 10, t = a - o; return { easier: `${t}+${o + b}`, before: leaps([a, a + b], 1), after: leaps([a, a + b]), draw: jumpsFrom, slips: [[b, 'wrong-part'], [o, 'wrong-part']], wrongs: [[a + b * 10, 'wrong-place']], steps: [step(w, 'how.add-ones.1', `${o}+${b}=${o + b}`, leaps([a, a + b], 1)), step(w, 'how.add-ones.2', `${t}+${o + b}=${a + b}`, leaps([a, a + b]))] }; },
  },
  /** 36 + 7 = 40 + 3, and 80 + 50 = 100 + 30 */
  'cross-ten': {
    fits: (a, b) => { const u = round(a) && round(b) ? 10 : 1, x = a / u, y = b / u; return x > 5 && y < 10 && (x % 10) + y > 10 && x % 10 > 0; },
    build: (w, a, b) => { const u = round(a) && round(b) ? 10 : 1, top = Math.ceil(a / u / 10) * 10 * u, need = top - a, rest = b - need; return {
      easier: `${top}+${rest}`, label: `${a}+${need}+${rest}`, before: leaps([a, top, a + b], 2), after: leaps([a, top, a + b]), draw: jumpsFrom, alts: [[a, b - u], [a, b + u], [a - u, b], [a + u, b]], slips: [[b, 'forgot-to-take-off'], [need, 'wrong-part']], wrongs: [[top + b, 'forgot-to-take-off']],
      steps: [step(w, u === 1 ? 'how.cross-ten.1' : 'how.cross-ten.100', `${b}=${need}+${rest}`, leaps([a, top], 1)), step(w, 'how.cross-ten.2', `${a}+${need}=${top}`, leaps([a, top])), step(w, 'how.cross-ten.3', `${top}+${rest}=${a + b}`, leaps([a, top, a + b]))],
    }; },
  },
  /** 47 + 30: only the tens change */
  'add-tens': {
    fits: (a, b) => a > 10 && !round(a) && round(b) && b > 0 && a + b < 1000,
    build: (w, a, b) => { const o = a % 10, t = a - o; return { easier: `${t + b}+${o}`, hole: 0, before: b / unit(b) <= 4 ? leaps(tenByTen(a, b), b / unit(b)) : parts(null, [a, b]), after: b / unit(b) <= 4 ? leaps(tenByTen(a, b)) : leaps([a, a + b]), draw: jumpsFrom, alts: [[a, b - 10], [a, b + 10], [a - 10, b], [a + 10, b]], slips: [[t, 'wrong-part'], [t + b + 10, 'off-by-ten']], wrongs: [[a + b / 10, 'wrong-place'], [a + b + 10, 'off-by-ten']], steps: [step(w, 'how.add-tens.1', `${t}+${b}=${t + b}`, leaps([a, a + b], 1)), step(w, 'how.add-tens.2', `${t + b}+${o}=${a + b}`, leaps([a, a + b]))] }; },
  },
  /** 47 + 29 = 47 + 30 - 1 */
  'round-fix': {
    fits: (a, b) => a > 10 && b > 10 && b % 10 >= 7 && a + ten(b) < 1000,
    build: (w, a, b) => { const t = ten(b), d = t - b; return { easier: `${a}+${t}-${d}`, hole: 4, before: leaps([a, a + t, a + b], 2), after: leaps([a, a + t, a + b]), draw: jumpsFrom, slips: [[d + 1, 'off-by-one'], [b % 10, 'wrong-part']], wrongs: [[a + t, 'forgot-to-fix'], [a + t + d, 'fixed-wrong-way']], steps: [step(w, 'how.round-fix.0', `${b}=${t}-${d}`, null), step(w, 'how.round-fix.1', `${a}+${t}=${a + t}`, leaps([a, a + t])), step(w, 'how.round-fix.2', `${a + t}-${d}=${a + b}`, leaps([a, a + t, a + b]))] }; },
  },
  /** 48 + 35 = 50 + 33 */
  'move-across': {
    fits: (a, b) => a > 10 && a % 10 >= 7 && b > ten(a) - a && b > 10,
    build: (w, a, b) => { const t = ten(a), d = t - a; return { easier: `${t}+${b - d}`, before: parts(null, [a, b]), after: parts(null, [t, b - d]), slips: [[b, 'forgot-to-take-off'], [b + d, 'fixed-wrong-way']], wrongs: [[t + b, 'forgot-to-take-off']], steps: [step(w, 'how.move-across.1', `${b}=${d}+${b - d}`, parts(null, [a, d, b - d])), step(w, 'how.move-across.2', `${a}+${d}=${t}`, parts(null, [t, b - d])), step(w, 'how.move-across.3', `${t}+${b - d}=${a + b}`, parts(null, [t, b - d]))] }; },
  },
  /** 34 + 25 = 50 + 9, 230 + 145 = 300 + 70 + 5 */
  'split-places': {
    fits: (a, b) => a > 9 && b > 9 && !(round(a) && round(b) && a < 100 && b < 100),
    build: (w, a, b) => {
      const n = hi(String(a).length, String(b).length), at = (x: number, p: number) => Math.floor(x / 10 ** p) % 10 * 10 ** p, ps = Array.from({ length: n }, (_, i) => n - 1 - i).filter((p) => at(a, p) + at(b, p) > 0), sums = ps.map((p) => at(a, p) + at(b, p));
      const counts = Array.from({ length: n }, (_, p) => (at(a, p) + at(b, p)) / 10 ** p);
      return {
        easier: sums.length > 1 ? sums.join('+') : null, hole: 2 * (sums.length - 1), label: ps.flatMap((p) => [at(a, p), at(b, p)]).filter(Boolean).join('+'), before: parts(null, [a, b]), after: bank(counts), draw: jumpsFrom,
        steps: [...ps.map((p, i) => step(w, `how.split-places.${p < 3 ? p : 'next'}`, at(a, p) && at(b, p) ? `${at(a, p)}+${at(b, p)}=${sums[i]}` : null, parts(null, [...sums.slice(0, i + 1), ...ps.slice(i + 1).flatMap((q) => [at(a, q), at(b, q)]).filter(Boolean)]))), ...(sums.length > 1 ? [step(w, 'how.split-places.join', `${sums.join('+')}=${a + b}`, bank(counts))] : [])],
      };
    },
  },
  /** 47 + 38 = 77 + 8 */
  jumps: {
    fits: (a, b) => a > 10 && b > 10 && b < 100 && !round(b),
    build: (w, a, b) => { const o = b % 10, t = b - o, m = a + t, c = a + b, cross = (m % 10) + o > 10, up = ten(m); return {
      easier: `${m}+${o}`, hole: 0, label: cross ? `${a}+${t}+${up - m}+${c - up}` : `${a}+${t}+${o}`, before: leaps([a, m, c], 2), after: leaps([a, m, c]), draw: jumpsFrom, slips: [[m - 10, 'off-by-ten'], [t, 'wrong-part']],
      steps: [step(w, 'how.jumps.0', `${b}=${t}+${o}`, leaps([a, m, c], 1)), step(w, 'how.jumps.1', `${a}+${t}=${m}`, leaps([a, m])), step(w, 'how.jumps.2', `${m}+${o}=${c}`, leaps([a, m, c]))],
    }; },
  },
  /** anything else: place by place, for columns and big round numbers */
  plain: {
    fits: () => true,
    build: (w, a, b) => ({ before: a < 10000 && b < 10000 ? parts(null, [a, b]) : null, steps: [step(w, 'how.plain.add', `${a}+${b}=${a + b}`, a + b < 10000 ? parts(a + b, [a, b]) : null)] }),
  },
};
/** a + b by a way of the table: 'make-ten', 'double', ... or 'auto' */
export const add = (ctx: GenCtx, a: number, b: number, way = 'auto'): Problem => build(ADD, '+', ctx, a, b, way);
export const addWays = (ctx: GenCtx, a: number, b: number): Way[] => waysOf(ADD, ctx, a, b);
export { seated };
