/** Ways to subtract. The order of the table is the order of 'auto'. */
import { spec } from '../../shapes/states';
import { build, waysOf, type Strategies } from './kit-problem';
import { difference, leaps, leaving, parts, rows, seated, track, wagon } from './kit-pics';
import { step } from './kit-say';
import type { GenCtx, Problem, Way } from './types';

const round = (n: number) => n % 10 === 0;
const down = (n: number) => Math.floor(n / 10) * 10;
const up = (n: number) => Math.ceil(n / 10) * 10;
const unit = (n: number) => 10 ** (String(n).length - 1);
const birds = (a: number, b: number) => (a <= 20 && b >= 1 && b <= a ? leaving(a, b) : null);
const back = (a: number, b: number) => (b >= 1 && b < a ? leaps([a, ...(b > 10 && !round(b) ? [a - down(b)] : []), a - b]) : null);

export const SUB: Strategies = {
  /** 9 - 1, 8 - 2, 6 - 0, 6 - 6 */
  'count-back': {
    fits: (a, b) => a <= 20 && (b <= 3 || a === b),
    build: (w, a, b) => { const c = a - b; if (b === 0 || a === b) return { before: birds(a, b) ?? track(a, a), after: track(c, c), draw: birds, wrongs: b ? [[a, 'minus-all'], [1, 'minus-all']] : [[0, 'plus-zero'], [a - 1, 'plus-zero']], steps: [step(w, b ? 'how.count-back.all' : 'how.count-back.zero', null, track(c, c))] };
      return { easier: b > 1 ? `${a - 1}-${b - 1}` : null, label: `${a}${'-1'.repeat(b)}`, before: track(a, a), after: track(a, c), draw: birds, slips: [[b, 'counted-start']], wrongs: [[c + 1, 'counted-start']], steps: [step(w, 'how.count-back.1', null, track(a, a)), step(w, 'how.count-back.2', `${a}-${b}=${c}`, track(a, c))] }; },
  },
  /** 10 - 7: the friend of seven */
  'from-ten': {
    fits: (a, b) => a === 10 && b >= 1 && b <= 9,
    build: (w, a, b) => ({ label: `${b}+?=10`, first: [`${b}+?=10`, a - b], before: wagon([10]), after: wagon([a - b], b), draw: birds, steps: [step(w, 'how.from-ten.1', `${b}+${a - b}=10`, wagon([10])), step(w, 'how.from-ten.2', `10-${b}=${a - b}`, wagon([a - b], b))] }),
  },
  /** 16 - 6 = 10, 16 - 10 = 6 */
  'take-extra': {
    fits: (a, b) => a > 10 && a <= 20 && (b === a - 10 || b === 10),
    build: (w, a, b) => { const x = a - 10, all = b === 10; return { before: wagon(seated(a)), after: wagon([a - b], b), draw: birds, wrongs: all ? [[10, 'wrong-part']] : [[x, 'wrong-part']], steps: [step(w, 'how.take-extra.1', `${a}=10+${x}`, wagon(seated(a))), step(w, all ? 'how.take-extra.ten' : 'how.take-extra.2', `${a}-${b}=${a - b}`, wagon([a - b], b))] }; },
  },
  /** 14 - 7 */
  half: {
    fits: (a, b) => a === 2 * b && a <= 20,
    build: (w, a, b) => ({ label: `${b}+?=${a}`, first: [`${b}+?=${a}`, b], before: rows(b, b), after: rows(b, b), draw: birds, steps: [step(w, 'how.half.1', `${a}=${b}+${b}`, rows(b, b)), step(w, 'how.half.2', `${a}-${b}=${b}`, rows(b, b))] }),
  },
  /** 12 - 9: only three jumps apart; 61 - 48 through 50 */
  'how-far': {
    fits: (a, b) => a > 10 && a > b && a - b <= 20 && (a <= 20 ? a - b <= 5 : b > 10),
    build: (w, a, b) => { const c = a - b, t = up(b), stop = t > b && t < a; return {
      easier: stop ? `${t - b}+${a - t}` : null, label: `${b}+?=${a}`, ...(stop ? {} : { first: [`${b}+?=${a}`, c] as [string, number] }), before: a <= 20 ? track(b, b) : stop ? leaps([b, t, a]) : spec('openLine', { jumps: [], points: [b, a] }), after: a <= 20 ? track(b, a) : leaps([b, ...(stop ? [t] : []), a]), draw: birds, slips: [[a - t + 1, 'counted-start']], wrongs: [[c + 1, 'counted-start']],
      steps: [step(w, 'how.how-far.1', null, leaps(stop ? [b, t] : [b, a], 1)), ...(stop ? [step(w, 'how.how-far.2', `${b}+${t - b}=${t}`, leaps([b, t])), step(w, 'how.how-far.3', `${t}+${a - t}=${a}`, leaps([b, t, a])), step(w, 'how.how-far.4', `${t - b}+${a - t}=${c}`, leaps([b, t, a]))] : [step(w, 'how.how-far.4', `${b}+${c}=${a}`, leaps([b, a]))])],
    }; },
  },
  /** 13 - 5 = 10 - 2, and 43 - 7 = 40 - 4 */
  'back-to-ten': {
    fits: (a, b) => a > 10 && b < 10 && b > a % 10 && a % 10 > 0,
    build: (w, a, b) => { const x = a % 10, t = a - x, rest = b - x, small = a < 20; return {
      easier: `${t}-${rest}`, label: `${a}-${x}-${rest}`, before: small ? wagon(seated(a)) : leaps([a, t, a - b], 2), after: small ? wagon([a - b], b) : leaps([a, t, a - b]), draw: small ? birds : back, slips: [[b, 'forgot-to-take-off'], [x, 'wrong-part']], wrongs: [[t - b, 'forgot-to-take-off']],
      steps: [step(w, small ? 'how.back-to-ten.0' : 'how.back-to-ten.00', `${b}=${x}+${rest}`, small ? wagon(seated(a)) : leaps([a, t], 1)), step(w, small ? 'how.back-to-ten.1' : 'how.back-to-ten.11', `${a}-${x}=${t}`, small ? wagon([10], x) : leaps([a, t])), step(w, small ? 'how.back-to-ten.2' : 'how.back-to-ten.22', `${t}-${rest}=${a - b}`, small ? wagon([a - b], b) : leaps([a, t, a - b]))],
    }; },
  },
  /** 15 - 8: 10 - 8 = 2, then 2 + 5 */
  'take-from-ten': {
    fits: (a, b) => a > 10 && a < 20 && b < 10 && b > a - 10,
    build: (w, a, b) => { const x = a - 10, k = 10 - b; return { easier: `${k}+${x}`, hole: 0, label: `10-${b}+${x}`, before: wagon(seated(a)), after: wagon([k, x], b), draw: birds, slips: [[b, 'wrong-part'], [k + 1, 'off-by-one']], wrongs: [[k, 'lost-extra']], steps: [step(w, 'how.take-from-ten.0', `${a}=10+${x}`, wagon([10, x])), step(w, 'how.take-from-ten.1', `10-${b}=${k}`, wagon([k, x], b)), step(w, 'how.take-from-ten.2', `${k}+${x}=${a - b}`, wagon([a - b], b))] }; },
  },
  /** 13 - 6: next to 12 - 6 */
  'near-half': {
    fits: (a, b) => a > 4 && a < 20 && Math.abs(a - 2 * b) === 1,
    build: (w, a, b) => { const more = a === 2 * b + 1, d = 2 * b; return { easier: `${b}${more ? '+' : '-'}1`, before: rows(b, a - b), after: rows(b, a - b), draw: birds, wrongs: [[b, 'forgot-to-fix']], slips: [[2, 'off-by-one']], steps: [step(w, 'how.near-half.1', `${d}-${b}=${b}`, rows(b, b)), step(w, more ? 'how.near-half.2' : 'how.near-half.3', `${b}${more ? '+' : '-'}1=${a - b}`, rows(b, a - b))] }; },
  },
  /** 13 - 5 is 5 + ? = 13; 7 - 4 is the other part */
  'think-add': {
    fits: (a, b) => a <= 20 && b >= 1 && b < a,
    build: (w, a, b) => ({ label: `${b}+?=${a}`, first: [`${b}+?=${a}`, a - b], before: parts(a, [b, null]), after: parts(a, [b, a - b]), draw: birds, steps: [step(w, 'how.think-add.1', `${b}+${a - b}=${a}`, parts(a, [b, null])), step(w, 'how.think-add.2', `${a}-${b}=${a - b}`, parts(a, [b, a - b]))] }),
  },
  /** 6 and 4: two rows, one by one */
  compare: {
    fits: (a, b) => a <= 10 && b >= 1 && b < a,
    build: (w, a, b) => ({ before: rows(a, b), after: rows(a, b), draw: (x, y) => (x <= 10 && y < x ? rows(x, y) : null), steps: [step(w, 'how.compare.1', null, rows(a, b)), step(w, 'how.compare.2', `${a}-${b}=${a - b}`, difference(a, b, a - b))] }),
  },
  /** 80 - 50: like 8 - 5 */
  tens: {
    fits: (a, b) => a >= 20 && a > b && a % unit(a) === 0 && b >= unit(a) && b % unit(a) === 0,
    build: (w, a, b) => { const u = unit(a); return { first: [`${a / u}-${b / u}=?`, (a - b) / u], label: `${a - b}`, before: leaps(b / u <= 4 ? Array.from({ length: b / u + 1 }, (_, i) => a - i * u) : [a], b / u), after: leaps([a, a - b]), draw: back, alts: [[a, b - u], [a, b + u], [a + u, b]].filter(([x, y]) => y! > 0 && x! > y!) as [number, number][], wrongs: [[(a - b) / u, 'lost-zero'], [a - b + u, 'neighbour-fact'], [a - b - u, 'neighbour-fact']], steps: [step(w, 'how.sub-tens.1', `${a / u}-${b / u}=${(a - b) / u}`, leaps([a, a - b], 1)), step(w, u === 10 ? 'how.tens.2' : 'how.tens.3', `${a}-${b}=${a - b}`, leaps([a, a - b]))] }; },
  },
  /** 48 - 5: only the ones change */
  'take-ones': {
    fits: (a, b) => a > 20 && b >= 1 && b < 10 && a % 10 >= b,
    build: (w, a, b) => { const o = a % 10, t = a - o; return { easier: `${t}+${o - b}`, before: leaps([a, a - b], 1), after: leaps([a, a - b]), draw: back, slips: [[b, 'wrong-part'], [o, 'wrong-part']], wrongs: [[a - 10 * b > 0 ? a - 10 * b : a + b, a - 10 * b > 0 ? 'wrong-place' : 'wrong-operation']], steps: [step(w, 'how.take-ones.1', `${o}-${b}=${o - b}`, leaps([a, a - b], 1)), step(w, 'how.add-ones.2', `${t}+${o - b}=${a - b}`, leaps([a, a - b]))] }; },
  },
  /** 40 - 7: open one ten */
  'from-whole-ten': {
    fits: (a, b) => a >= 20 && round(a) && b >= 1 && b < 10,
    build: (w, a, b) => { const t = a - 10, k = 10 - b, pic = a <= 50; return { easier: `${t}+${k}`, before: pic ? wagon(seated(a)) : leaps([a, a - b], 1), after: pic ? wagon([...seated(t), k], b) : leaps([a, a - b]), draw: back, slips: [[b, 'wrong-part'], [10, 'forgot-to-take-off']], wrongs: [[a - 10 + b, 'wrong-part'], [a + 10 - b, 'forgot-to-lower']], steps: [step(w, 'how.from-whole-ten.1', `${a}=${t}+10`, pic ? wagon(seated(a)) : null), step(w, 'how.from-whole-ten.2', `10-${b}=${k}`, pic ? wagon([...seated(t), k], b) : null), step(w, 'how.from-whole-ten.3', `${t}+${k}=${a - b}`, pic ? wagon([...seated(t), k], b) : leaps([a, a - b]))] }; },
  },
  /** 83 - 30: only the tens change */
  'take-tens': {
    fits: (a, b) => a > 20 && !round(a) && round(b) && b > 0 && b < a,
    build: (w, a, b) => { const o = a % 10, t = a - o; return { easier: t - b > 0 ? `${t - b}+${o}` : null, hole: 0, before: leaps([a, a - b], 1), after: leaps([a, a - b]), draw: back, alts: [[a, b - 10], [a, b + 10], [a + 10, b]].filter(([x, y]) => y! > 0 && x! > y!) as [number, number][], slips: [[t, 'wrong-part'], [t - b + 10, 'off-by-ten']], wrongs: [[a - b / 10, 'wrong-place'], [a - b + 10, 'off-by-ten']], steps: [...(t - b > 0 ? [step(w, 'how.take-tens.1', `${t}-${b}=${t - b}`, leaps([a, a - b], 1))] : []), step(w, 'how.add-tens.2', t - b > 0 ? `${t - b}+${o}=${a - b}` : null, leaps([a, a - b]))] }; },
  },
  /** 65 - 19 = 65 - 20 + 1 */
  'round-fix': {
    fits: (a, b) => a > 20 && b > 10 && b % 10 >= 7 && up(b) <= a,
    build: (w, a, b) => { const t = up(b), d = t - b; return { easier: `${a}-${t}+${d}`, hole: 4, before: leaps([a, a - t, a - b], 2), after: leaps([a, a - t, a - b]), draw: back, slips: [[b % 10, 'wrong-part'], [d + 1, 'off-by-one']], wrongs: [[a - t - d, 'fixed-wrong-way'], [a - t, 'forgot-to-fix']], steps: [step(w, 'how.round-fix.0', `${b}=${t}-${d}`, null), step(w, 'how.sub-round-fix.1', `${a}-${t}=${a - t}`, leaps([a, a - t])), step(w, 'how.sub-round-fix.2', `${a - t}+${d}=${a - b}`, leaps([a, a - t, a - b]))] }; },
  },
  /** 71 - 38 = 73 - 40 */
  slide: {
    fits: (a, b) => a > 20 && b > 10 && b % 10 >= 6 && up(b) < a,
    build: (w, a, b) => { const d = up(b) - b; return { easier: `${a + d}-${b + d}`, hole: 0, before: difference(a, b, null), after: difference(a + d, b + d, a - b), draw: back, slips: [[a - d, 'fixed-wrong-way'], [a, 'forgot-to-fix']], wrongs: [[a - b - d, 'forgot-to-fix'], [a - b - 2 * d, 'fixed-wrong-way']], steps: [step(w, 'how.slide.1', `${b}+${d}=${b + d}`, difference(a, b, null)), step(w, 'how.slide.2', `${a}+${d}=${a + d}`, difference(a + d, b + d, null)), step(w, 'how.slide.3', `${a + d}-${b + d}=${a - b}`, difference(a + d, b + d, a - b))] }; },
  },
  /** 73 - 28 = 53 - 8 */
  jumps: {
    fits: (a, b) => a > 20 && b > 10 && b < 100 && !round(b) && a > b,
    build: (w, a, b) => { const o = b % 10, t = b - o, m = a - t, c = a - b, cross = m % 10 < o && m % 10 > 0; return {
      easier: `${m}-${o}`, hole: 0, label: cross ? `${a}-${t}-${m % 10}-${o - (m % 10)}` : `${a}-${t}-${o}`, before: leaps([a, m, c], 2), after: leaps([a, m, c]), draw: back, slips: [[m + 10, 'off-by-ten'], [t, 'wrong-part']],
      steps: [step(w, 'how.jumps.0', `${b}=${t}+${o}`, leaps([a, m, c], 1)), step(w, 'how.sub-jumps.1', `${a}-${t}=${m}`, leaps([a, m])), step(w, 'how.sub-jumps.2', `${m}-${o}=${c}`, leaps([a, m, c]))],
    }; },
  },
  plain: {
    fits: (a, b) => a >= b,
    build: (w, a, b) => ({ before: a < 10000 && b ? parts(a, [b, null]) : null, steps: [step(w, 'how.plain.sub', `${a}-${b}=${a - b}`, a < 10000 && b ? parts(a, [b, a - b]) : null)] }),
  },
};
/** a - b by a way of the table: 'back-to-ten', 'think-add', ... or 'auto' */
export const sub = (ctx: GenCtx, a: number, b: number, way = 'auto'): Problem => build(SUB, '-', ctx, a, b, way);
export const subWays = (ctx: GenCtx, a: number, b: number): Way[] => waysOf(SUB, ctx, a, b);
