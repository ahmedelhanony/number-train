/** Ways to divide a by b, with or without a remainder. The order of the table is the order of 'auto'. */
import { spec } from '../../shapes/states';
import { byPlace } from './kit-add';
import { build, waysOf, type Strategies } from './kit-problem';
import { array, box, equalParts, leaps, place, seated, share, wagon } from './kit-pics';
import { step } from './kit-say';
import type { GenCtx, Problem, Way } from './types';

const exact = (a: number, b: number) => b > 0 && a % b === 0;
const fact = (a: number, b: number) => exact(a, b) && a > 0 && b <= 12 && a / b <= 12;
const seatsOf = (n: number, seats: number, platform: number) => spec('wagon', { wagons: Array<number>(n).fill(seats), platform, seats });
const shared = (a: number, b: number) => (exact(a, b) && b <= 6 && a / b <= 10 ? share(b, a / b) : null);
const ends = (a: number, b: number) => a >= 10 && [10, 100, 1000].includes(b) && a % b === 0;
const zeros = (n: number) => String(n).match(/0*$/)![0].length;
const waiting = (a: number, b: number) => (a <= 40 && b <= 6 ? share(b, 0, a) : a <= 100 && b <= 12 ? equalParts(a, b, null) : null);
const done = (a: number, b: number) => (a <= 40 && b <= 6 ? share(b, Math.floor(a / b), 0, a % b) : exact(a, b) && b <= 12 ? equalParts(a, b, a / b) : null);

export const DIV: Strategies = {
  /** 0 / 7, 7 / 1, 7 / 7 */
  'one-and-self': {
    fits: (a, b) => b > 0 && b <= 12 && a <= 12 && (a === 0 || b === 1 || a === b),
    build: (w, a, b) => ({ before: a ? share(b, 0, a, 0) : share(b, 0), after: share(b, a / b), draw: shared, wrongs: a === 0 ? [[b, 'times-zero'], [1, 'times-zero']] : a === b ? [[0, 'div-self'], [a, 'div-self']] : [[1, 'div-self'], [0, 'div-self']], steps: [step(w, a === 0 ? 'how.div-zero' : b === 1 ? 'how.div-one' : 'how.div-self', null, share(b, a / b))] }),
  },
  /** 12 riders on 3 wagons, one by one */
  share: {
    fits: (a, b) => exact(a, b) && a > 0 && a <= 40 && b >= 2 && b <= 6 && a / b <= 10,
    build: (w, a, b) => ({ first: [`${b}*?=${a}`, a / b], label: `${b}*?=${a}`, before: share(b, 0, a), after: share(b, a / b), draw: shared, slips: [[a / b + 1, 'neighbour-fact']], steps: [step(w, 'how.share.1', null, share(b, 1, a - b)), step(w, 'how.share.2', `${b}*${a / b}=${a}`, share(b, a / b))] }),
  },
  /** half, and half of the half */
  half: {
    fits: (a, b) => exact(a, b) && b === 2 && a > 0 && a < 1000,
    build: (w, a) => ({ first: [`${a}=${a / 2}+?`, a / 2], label: `${a / 2}`, before: waiting(a, 2), after: done(a, 2), draw: shared, wrongs: [[a * 2, 'wrong-operation'], [a - 2, 'wrong-operation']], steps: [step(w, 'how.div-half.1', `${a}=${a / 2}+${a / 2}`, done(a, 2)), step(w, 'how.div-half.2', `${a}/2=${a / 2}`, done(a, 2))] }),
  },
  'half-half': {
    fits: (a, b) => b === 4 && exact(a, 4) && a >= 8 && a < 1000,
    build: (w, a) => ({ easier: `${a / 2}/2`, hole: 0, before: waiting(a, 4), after: done(a, 4), draw: shared, slips: [[a / 4, 'halved-twice'], [a - 2, 'wrong-operation']], wrongs: [[a / 2, 'halved-once']], steps: [step(w, 'how.half-half.1', `${a}/2=${a / 2}`, done(a, 2)), step(w, 'how.half-half.2', `${a / 2}/2=${a / 4}`, done(a, 4))] }),
  },
  /** 42 / 6: six times what is 42? */
  'think-times': {
    fits: fact,
    build: (w, a, b) => ({ first: [`${b}*?=${a}`, a / b], label: `${b}*?=${a}`, before: b <= 12 ? equalParts(a, b, null) : null, after: array(b, a / b), draw: shared, slips: [[a / b + 1, 'neighbour-fact'], [a / b - 1, 'neighbour-fact']], steps: [step(w, 'how.think-times.1', `${b}*${a / b}=${a}`, array(b, a / b)), step(w, 'how.think-times.2', `${a}/${b}=${a / b}`, equalParts(a, b, a / b))] }),
  },
  /** 56 / 8: 40 / 8 = 5 and 16 / 8 = 2 */
  'known-fact': {
    fits: (a, b) => fact(a, b) && a / b > 5 && b >= 2 && a / b <= 10,
    build: (w, a, b) => { const q = a / b; return { easier: `5+${q - 5}`, before: equalParts(a, b, null), after: array(b, q), draw: shared, slips: [[a - 5 * b, 'wrong-part']], wrongs: [[5, 'stopped-early']], steps: [step(w, 'how.known-fact.0', `${a}=${5 * b}+${a - 5 * b}`, null), step(w, 'how.known-fact.1', `${5 * b}/${b}=5`, array(b, 5)), step(w, 'how.known-fact.2', `${a - 5 * b}/${b}=${q - 5}`, array(b, q)), step(w, 'how.known-fact.3', `5+${q - 5}=${q}`, array(b, q))] }; },
  },
  /** 12 riders, 3 in every wagon: how many wagons? */
  groups: {
    fits: (a, b) => a > b && a <= 40 && b >= 2 && b <= 10 && a / b <= 10,
    build: (w, a, b) => { const q = Math.floor(a / b), r = a % b; return { first: [`${b}*?=${b * q}`, q], before: seatsOf(0, b, a), after: seatsOf(q, b, r), draw: (x, y) => (exact(x, y) && x <= 40 ? seatsOf(x / y, y, 0) : null), slips: [[q + 1, 'neighbour-fact']], steps: [step(w, 'how.groups-of.1', null, seatsOf(1, b, a - b)), step(w, r ? 'how.groups-of.3' : 'how.groups-of.2', `${q}*${b}=${q * b}`, seatsOf(q, b, r))] }; },
  },
  /** 12 - 3 - 3 - 3 - 3 */
  'jump-back': {
    fits: (a, b) => exact(a, b) && a > 0 && a / b >= 2 && a / b <= 10,
    build: (w, a, b) => { const stops = Array.from({ length: a / b + 1 }, (_, i) => a - i * b); return { first: [`${a}-${b}=?`, a - b], label: `${a}${`-${b}`.repeat(a / b)}`, before: leaps(stops, 1), after: leaps(stops), draw: (x, y) => (exact(x, y) && x / y <= 10 ? leaps(Array.from({ length: x / y + 1 }, (_, i) => x - i * y), 1) : null), steps: [step(w, 'how.jump-back.1', `${a}-${b}=${a - b}`, leaps(stops, 2)), step(w, 'how.jump-back.2', `${a / b}*${b}=${a}`, leaps(stops))] }; },
  },
  /** 17 / 5: 15 is the nearest, 2 left */
  remainder: {
    fits: (a, b) => b >= 2 && b <= 12 && a >= b && a % b > 0 && a / b < 13,
    build: (w, a, b) => { const q = Math.floor(a / b), r = a % b; return { first: [`${b}*?=${b * q}`, q], before: waiting(a, b) ?? leaps([b * q, a], 1), after: a <= 40 ? seatsOf(q, b, r) : leaps([b * q, a]), draw: (x, y) => (x <= 40 && y <= 10 ? seatsOf(Math.floor(x / y), y, x % y) : null), slips: [[q + 1, 'multiple-too-big'], [q - 1, 'remainder-too-big']], steps: [step(w, 'how.remainder.1', `${b}*${q}=${b * q}`, a <= 40 ? seatsOf(q, b, r) : leaps([0, b * q])), step(w, 'how.remainder.2', `${a}-${b * q}=${r}`, a <= 40 ? seatsOf(q, b, r) : leaps([b * q, a]))] }; },
  },
  /** 4500 / 100: every digit moves down */
  'place-shift': {
    fits: ends,
    build: (w, a, b) => ({ before: a < 10000 ? place(a) : null, after: a / b < 10000 ? place(a / b) : null, wrongs: [[(a / b) * 10, 'extra-zero'], [a - b, 'wrong-operation']], steps: [step(w, 'how.shift.1', null, a < 10000 ? place(a) : null), step(w, `how.shift.down${zeros(b)}`, `${a}/${b}=${a / b}`, a / b < 10000 ? place(a / b) : null)] }),
  },
  /** 3600 / 40 = 360 / 4 */
  simplify: {
    fits: (a, b) => exact(a, b) && zeros(a) > 0 && zeros(b) > 0 && ![10, 100, 1000].includes(b),
    build: (w, a, b) => { const u = 10 ** Math.min(zeros(a), zeros(b)); return { easier: `${a / u}/${b / u}`, hole: 0, before: a < 10000 ? place(a) : null, slips: [[a, 'forgot-to-fix'], [a / u / 10, 'lost-zero']], wrongs: [[(a / b) * 10, 'extra-zero'], [a / b / 10, 'lost-zero']], steps: [step(w, u === 10 ? 'how.simplify.1' : 'how.simplify.2', `${a}/${u}=${a / u}`, a / u < 10000 ? place(a / u) : null), step(w, 'how.simplify.3', `${a / u}/${b / u}=${a / b}`, a / b < 10000 ? place(a / b) : null)] }; },
  },
  /** 240 / 6 = 24 tens / 6 */
  zeros: {
    fits: (a, b) => { const z = zeros(a), x = a / 10 ** z; return z > 0 && b < 13 && b > 1 && (exact(x, b) || exact(x * 10, b)) && a / b >= 10; },
    build: (w, a, b) => { let u = 10 ** zeros(a); if (!exact(a / u, b)) u /= 10; const x = a / u, q = x / b; return { easier: u > 1 ? `${q}*${u}` : null, hole: 0, before: a < 10000 ? place(a) : null, after: a / b < 10000 ? place(a / b) : null, slips: [[q + 1, 'neighbour-fact']], wrongs: [[q, 'lost-zero'], [q * u * 10, 'extra-zero']], steps: [step(w, 'how.div-zeros.1', `${x}/${b}=${q}`, a < 10000 ? place(a) : null), step(w, 'how.zeros.2', u > 1 ? `${q}*${u}=${a / b}` : null, a / b < 10000 ? place(a / b) : null)] }; },
  },
  /** 84 / 2 = 40 + 2 */
  'split-places': {
    fits: (a, b) => a > 20 && b > 1 && b < 10 && a < 10000 && byPlace(a).length > 1 && byPlace(a).every((x) => exact(x, b)),
    build: (w, a, b) => { const ps = byPlace(a), qs = ps.map((x) => x / b); return { easier: qs.join('+'), hole: 2 * (qs.length - 1), before: place(a), after: place(a / b), slips: [[ps.at(-1)!, 'wrong-part']], steps: [step(w, 'how.div-split.0', `${a}=${ps.join('+')}`, place(a)), ...ps.slice(0, 3).map((x, i) => step(w, i ? 'how.div-split.2' : 'how.div-split.1', `${x}/${b}=${qs[i]}`, place(qs[i]!))), step(w, 'how.add-parts', `${qs.join('+')}=${a / b}`, place(a / b))] }; },
  },
  /** 96 / 6 = 60 / 6 + 36 / 6 */
  'split-smart': {
    fits: (a, b) => exact(a, b) && b > 1 && b < 13 && a / b > 10 && a / b < 100 && (a / b) % 10 > 0,
    build: (w, a, b) => { const q = a / b, t = q - (q % 10), x = t * b, y = a - x; return { easier: `${t}+${q % 10}`, before: a < 1000 ? place(a) : null, after: box([t, q % 10], [b], [[x, y]], a), box: { across: [t, q % 10], down: [b] }, slips: [[y, 'wrong-part'], [(q % 10) + 1, 'neighbour-fact']], wrongs: [[t, 'lost-leftover']], steps: [step(w, 'how.split-smart.1', `${a}=${x}+${y}`, box([t, q % 10], [b], [[x, y]], a)), step(w, 'how.split-smart.2', `${x}/${b}=${t}`, null), step(w, 'how.split-smart.3', `${y}/${b}=${q % 10}`, null), step(w, 'how.add-parts', `${t}+${q % 10}=${q}`, null)] }; },
  },
  /** 138 / 6: ten, ten and three; 322 / 23: ten and four */
  chunks: {
    fits: (a, b) => exact(a, b) && a / b > 10 && a / b < 1000,
    build: (w, a, b) => { const q = a / b, takes = q < 40 ? [...Array<number>(Math.floor(q / 10)).fill(10), q % 10].filter(Boolean) : byPlace(q), state = (k: number) => spec('chunks', { start: a, divisor: b, taken: takes.slice(0, k).map((t) => ({ times: t, amount: t * b })), total: k > takes.length ? q : null }), x = takes[0]! * b; return {
      easier: takes.join('+'), hole: 2 * (takes.length - 1), before: state(0), after: state(takes.length + 1), slips: [[takes[0]!, 'neighbour-fact']], wrongs: [[takes.length, 'forgot-to-add-chunks'], [q - 10, 'lost-leftover']],
      steps: [step(w, 'how.chunks.1', `${takes[0]}*${b}=${x}`, state(1)), step(w, 'how.chunks.2', takes.length === 2 ? `${a}-${x}=${a - x}` : null, state(takes.length)), step(w, 'how.chunks.3', `${takes.join('+')}=${q}`, state(takes.length + 1))],
    }; },
  },
  plain: {
    fits: (a, b) => b > 0 && a >= b,
    build: (w, a, b) => { const q = Math.floor(a / b), r = a % b; return { first: [`${b}*?=${b * q}`, q], before: a < 10000 ? place(a) : null, steps: [step(w, r ? 'how.plain.rest' : 'how.plain.div', `${b}*${q}=${b * q}`, null), ...(r ? [step(w, 'how.remainder.2', `${a}-${b * q}=${r}`, null)] : [])] }; },
  },
};
/** a / b by a way of the table: 'think-times', 'chunks', 'remainder', ... or 'auto' */
export const div = (ctx: GenCtx, a: number, b: number, way = 'auto'): Problem => {
  if (way === 'auto' && a % b) return build(DIV, '/', ctx, a, b, DIV.remainder!.fits(a, b) ? 'remainder' : 'plain');
  return build(DIV, '/', ctx, a, b, way);
};
export const divWays = (ctx: GenCtx, a: number, b: number): Way[] => waysOf(DIV, ctx, a, b);
export { seated, wagon };
