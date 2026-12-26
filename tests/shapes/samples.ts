/** Typical and extreme states of every shape, for the preview page, the sheets and the tests. */
import { longDivision } from '../../src/engine/division';
import type { ShapeName, ShapeStates } from '../../src/shapes/states';

const div = (dividend: number, divisor: number) => ({ dividend, divisor, rounds: longDivision(dividend, divisor).rounds });
export const SAMPLES: { [K in ShapeName]: ShapeStates[K][] } = {
  bed: [{ n: 7 }, { n: 7, groups: [5, 2], glow: [5, 6] }, { n: 6, ghost: true, touch: true }, { n: 5, touch: true, touched: [0, 1, 2] }, { n: 14, ghost: true }, { n: 34 }, { n: 0, ghost: true }, { n: 100, groups: [50, 50] }],
  scatter: [{ kind: 'apple', n: 7, seed: 3 }, { kind: 'bird', n: 9, seed: 5, touch: true, touched: [0, 3, 4] }, { kind: 'duck', n: 4, seed: 8, big: true }, { kind: 'ball', n: 7, seed: 0 }, { kind: 'flower', n: 10, seed: 11, touch: true }, { kind: 'star', n: 20, seed: 2 }],
  fingers: [{ n: 0 }, { n: 1 }, { n: 3 }, { n: 5 }, { n: 7 }, { n: 10 }, { n: 10, down: 7 }, { n: 10, down: 1 }],
  path: [{ from: 6, to: 8, hidden: [7] }, { from: 4, to: 9, at: 6, steps: [{ from: 4, to: 5 }, { from: 5, to: 6 }], touch: true }, { from: 0, to: 10, at: 8, steps: [{ from: 6, to: 7 }, { from: 7, to: 8 }], glow: [8] }, { from: 0, to: 20, hidden: [13] }, { from: 27, to: 33, at: 30, steps: [{ from: 29, to: 30 }] }, { from: 1, to: 10, at: 4, steps: [{ from: 6, to: 4 }], touch: true }],
  house: [{ whole: 7, left: 4, right: 3 }, { whole: 10, left: 6, right: null, dots: true }, { whole: 7, left: 4, right: 3, dots: true, cover: 'right' }, { whole: null, left: 9, right: 1, dots: true }, { whole: 9, left: 9, right: 0, dots: true, cover: 'whole' }],
  group: [{ kind: 'apple', here: 5 }, { kind: 'apple', here: 2, coming: 3 }, { kind: 'apple', here: 2, coming: 3, joined: true }, { kind: 'duck', here: 3, leaving: 2 }, { kind: 'duck', here: 3, gone: 2 }, { kind: 'rabbit', here: 6, pair: { kind: 'carrot', n: 4 }, joined: true }, { kind: 'bird', here: 10, leaving: 4 }, { kind: 'bee', here: 9, pair: { kind: 'flower', n: 10 } }],
  wagon: [{ wagons: [8], platform: 5 }, { wagons: [8], platform: 5, split: [2, 3], glow: 'wagon' }, { wagons: [10], platform: 3, glow: 'platform' }, { wagons: [10], platform: 0 }, { wagons: [4, 4, 4], platform: 0, seats: 4 }, { wagons: [10, 10, 10, 10, 10, 10, 10], platform: 2 }, { wagons: [6], platform: 9, split: [4, 5] }, { wagons: [8], platform: 3, hide: true }, { wagons: [10, 10], platform: 14 }, { wagons: [0], platform: 12 }],
  station: [{ hundreds: 3, tens: 4, ones: 5 }, { thousands: 2, hundreds: 0, tens: 9, ones: 9, glow: 'tens' }, { hundreds: 0, tens: 3, ones: 14 }, { thousands: 9, hundreds: 9, tens: 9, ones: 9 }],
  line: [{ from: 0, to: 20, step: 1, labels: 'all', at: 7 }, { from: 0, to: 100, step: 10, labels: 'all', at: 47 }, { from: 70, to: 80, step: 1, labels: 'ends', at: 78, range: [75, 80], touch: true }, { from: 40, to: 90, step: 1, labels: 'none', jumps: [{ from: 47, to: 77, label: '+30' }, { from: 77, to: 85, label: '+8' }], mark: [47, 77, 85], at: 85 }, { from: 0, to: 12, step: 1, labels: 'all', jumps: [{ from: 12, to: 9, label: '-3' }, { from: 9, to: 6, label: '-3' }, { from: 6, to: 3, label: '-3' }, { from: 3, to: 0, label: '-3' }], at: 0 }, { from: 2000000, to: 3000000, step: 100000, labels: 'ends', mark: [2700000] }],
  openLine: [{ points: [47], jumps: [{ from: 47, to: 77, label: '+30' }, { from: 77, to: 85, label: '+8' }] }, { points: [48, 61], jumps: [{ from: 48, to: 50, label: '+2' }, { from: 50, to: 61, label: '+11' }], shown: 1 }, { points: [], jumps: [{ from: 65, to: 45, label: '-20' }, { from: 45, to: 46, label: '+1' }] }, { points: [36], jumps: [{ from: 36, to: 40, label: '+4' }, { from: 40, to: 43, label: '+3' }], shown: 0 }, { points: [99998], jumps: [{ from: 99998, to: 99999, label: '+1' }, { from: 99999, to: 100000, label: '+1' }] }],
  hundred: [{ at: 47, glow: [57], touch: true }, { tint: [6, 12, 18, 24, 30, 36, 42, 48, 54, 60], hidden: [66] }, { rows: [1, 5], glow: [4, 8, 12] }],
  scale: [{ left: ['4', '+', '3'], right: ['5', '+', '2'], tilt: 0 }, { left: ['4', '+', '3'], right: ['5', '+', '?'], tilt: -1, touch: true }, { left: ['7'], right: ['7', '+', '2'], tilt: 1 }],
  bar: [
    { kind: 'parts', whole: 9, parts: [{ v: 4, label: { ar: 'أحمر', en: 'red' } }, { v: null, label: { ar: 'أصفر', en: 'yellow' } }], ask: 1 },
    { kind: 'parts', whole: null, parts: [{ v: 48 }, { v: 3 }, { v: 125 }], ask: 'whole' },
    { kind: 'compare', whole: null, parts: [{ v: 9, label: { ar: 'الأحمر', en: 'red team' } }, { v: 6, label: { ar: 'الأزرق', en: 'blue team' } }], diff: null, ask: 'diff' },
    { kind: 'times', whole: 29, parts: [{ v: 6 }, { v: 6 }, { v: 6 }, { v: 6 }, { v: 6 }], diff: 5 },
    { kind: 'equal', whole: 24, parts: [{ v: null }, { v: null }, { v: null }, { v: null }], ask: 0 }, { kind: 'compare', whole: 15, parts: [{ v: 5 }, { v: 10 }], diff: 5 },
  ],
  cards: [{ n: 345, apart: 1 }, { n: 345, apart: 0.4 }, { n: 345, apart: 0 }, { n: 7346820, apart: 1 }, { n: 405, apart: 1 }, { n: 7346820, apart: 0 }],
  bank: [{ counts: [5, 4, 3], names: true }, { counts: [13, 4], touch: true, glow: 0 }, { counts: [7, 0, 6, 2] }, { counts: [0, 2, 8, 6, 4, 3, 7], names: true }, { counts: [0, 0, 0, 0, 0, 0, 0, 0, 2, 1], names: true }, { counts: [13, 4], trade: { from: 0, to: 1, p: 0.5 } }],
  column: [
    { op: '+', rows: [368, 257], carry: [null, 1, 1], result: ['5', '2', '6'] }, { op: '-', rows: [503, 287], broken: ['13', '9', '4'], result: ['6', '1', null], glow: 'r2', touch: true },
    { op: '×', rows: [247, 36], middle: [['2', '8', '4', '1'], ['0', '1', '4', '7']], result: [null, null, null, null] }, { op: '+', rows: [47, 38], result: ['5', '7'], wrong: 'r1' }, { op: '-', rows: [70004, 28567], broken: ['14', '9', '9', '9', '6'], result: ['7', '3', '4', '1', '4'], glow: 'col1' },
    { op: '+', rows: [127, 45, 38], carry: [null, null, null], result: [null, null, null], touch: true },
  ],
  array: [{ rows: 3, cols: 5 }, { rows: 3, cols: 5, turned: true }, { rows: 7, cols: 8, on: 40 }, { rows: 4, cols: 6, on: 12, kind: 'seat', touch: true }, { rows: 10, cols: 10 }, { rows: 2, cols: 4, kind: 'apple' }],
  cutArray: [{ rows: 7, cols: 6, cut: 5 }, { rows: 7, cols: 6, cut: 5, apart: 1 }, { rows: 8, cols: 7, cut: 5, apart: 1, show: 'first' }],
  box: [{ across: [10, 4], down: [6], cells: [[60, null]], total: null, touch: true }, { across: [20, 3], down: [10, 4], cells: [[200, 30], [80, null]], glow: [1, 1], total: 322 }, { across: [200, 40, 7], down: [30, 6], cells: [[6000, 1200, 210], [1200, 240, 42]], total: 8892 }, { across: [100, null], down: [4], cells: [[400, 92]] }],
  tableMap: [{ size: 10, done: { '1x1': 'solid', '2x3': 'solid', '2x4': 'slow', '7x8': 'learning', '5x5': 'solid', '6x7': 'slow' }, glow: '7x8' }, { size: 12, done: { '1x12': 'solid', '12x12': 'learning', '3x9': 'slow' } }],
  share: [{ groups: 3, each: 1, pool: 9, left: 0, kind: 'wagon', turn: 0 }, { groups: 3, each: 4, pool: 0, left: 0, kind: 'wagon' }, { groups: 5, each: 3, pool: 0, left: 2, kind: 'station' }, { groups: 4, each: 2, pool: 5, left: 0, kind: 'basket' }, { groups: 3, each: [0, 2] as never, pool: [2, 1] as never, left: 0, kind: 'station' }, { groups: 3, each: [4, 2] as never, pool: 0, left: 0, kind: 'station' }],
  chunks: [{ start: 138, divisor: 6, taken: [{ times: 10, amount: 60 }, { times: 10, amount: 60 }], total: null }, { start: 138, divisor: 6, taken: [{ times: 10, amount: 60 }, { times: 10, amount: 60 }, { times: 3, amount: 18 }], total: 23 }, { start: 9840, divisor: 246, taken: [{ times: 10, amount: 2460 }, { times: 10, amount: 2460 }, { times: 10, amount: 2460 }, { times: 10, amount: 2460 }], total: 40 }],
  longdiv: [{ ...div(72, 3), shown: 99 }, { ...div(85, 6), shown: 4, glow: 'd0-1' }, { ...div(92745, 5), shown: 12 }, { ...div(1728, 36), shown: 99 }, { ...div(72, 3), shown: 5, wrong: { cell: 'q1', digit: '0' }, touch: true }, { ...div(924745, 5), shown: 99 }],
  helper: [{ divisor: 23, shown: [1, 2, 5, 10], glow: 5 }, { divisor: 246, shown: [1, 10] }],
  doors: [{ n: 24, open: [3, 8], glow: 4, touch: true }, { n: 7, open: [1, 7] }, { n: 9, open: [] }, { n: 72, open: [1, 2, 3, 72] }],
  beads: [{ beads: [0, 1, 0, 1, 0, null] }, { beads: [2, 3, 4, 5, null, 3, 4, 5], touch: true, glow: [2] }, { beads: Array.from({ length: 40 }, () => 0), tens: true }],
  digit: [{ d: '7', progress: 0 }, { d: '4', progress: 0.6 }, { d: '2', progress: 1 }],
  equation: [{ tokens: ['8', '+', '5', '=', '?'], glow: [0, 1] }, { tokens: ['3', '+', '4', '*', '2'], touch: true }, { tokens: ['24786', '+', '35457', '=', '60243'] }, { tokens: ['4', ',', '8', ',', '12', ',', '?'] }, { tokens: ['(', '3', '+', '4', ')', '*', '2', '=', '?'], hidden: [7] }, { tokens: ['300', '+', '60', '+', '8', '+', '200', '+', '50', '+', '7', '=', '?'] }, { tokens: ['42', '/', '6', '=', '7'] }],
};
