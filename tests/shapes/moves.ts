/** Pairs of states that the lessons move between. */
import type { ShapeSpec } from '../../src/types';
import { SAMPLES } from './samples';

const s = (shape: string, state: unknown): ShapeSpec => ({ shape, state });
const div = SAMPLES.longdiv[0]!;
export const MOVES: Record<string, [ShapeSpec, ShapeSpec]> = {
  ride: [s('wagon', { wagons: [8], platform: 5, split: [2, 3] }), s('wagon', { wagons: [10], platform: 3 })],
  open: [s('share', { groups: 3, each: [0, 2], pool: [2, 1], left: 0, kind: 'station' }), s('share', { groups: 3, each: [0, 2], pool: [12, 0], left: 0, kind: 'station' })],
  trade: [s('bank', { counts: [13, 4] }), s('bank', { counts: [3, 5] })],
  join: [s('group', { kind: 'flower', here: 5, coming: 2 }), s('group', { kind: 'flower', here: 5, coming: 2, joined: true })],
  turn: [s('array', { rows: 3, cols: 5 }), s('array', { rows: 3, cols: 5, turned: true })],
  deal: [s('share', { groups: 3, each: 1, pool: 9, left: 0, kind: 'wagon' }), s('share', { groups: 3, each: 2, pool: 6, left: 0, kind: 'wagon' })],
  cut: [s('cutArray', { rows: 7, cols: 6, cut: 5, apart: 0 }), s('cutArray', { rows: 7, cols: 6, cut: 5, apart: 1 })],
  chunk: [s('chunks', { start: 138, divisor: 6, taken: [{ times: 10, amount: 60 }] }), s('chunks', { start: 138, divisor: 6, taken: [{ times: 10, amount: 60 }, { times: 10, amount: 60 }] })],
  divide: [s('longdiv', { ...div, shown: 3, glow: 'l0-0' }), s('longdiv', { ...div, shown: 4, glow: 'd1' })],
  cards: [s('cards', { n: 345, apart: 1 }), s('cards', { n: 345, apart: 0 })],
  jump: [s('openLine', { points: [47], jumps: [{ from: 47, to: 77, label: '+30' }, { from: 77, to: 85, label: '+8' }], shown: 1 }), s('openLine', { points: [47], jumps: [{ from: 47, to: 77, label: '+30' }, { from: 77, to: 85, label: '+8' }], shown: 2 })],
  break: [s('station', { hundreds: 0, tens: 4, ones: 2 }), s('station', { hundreds: 0, tens: 3, ones: 12 })],
  write: [s('digit', { d: '4', progress: 0 }), s('digit', { d: '4', progress: 1 })],
  answer: [s('equation', { tokens: ['8', '+', '5', '=', '?'] }), s('equation', { tokens: ['8', '+', '5', '=', '13'], glow: [4] })],
};
