/** State of every shape. Owner: lead. Names are the values of ShapeSpec.shape. */
import type { BiText, Round } from '../types';

export type FlowerKind = 0 | 1 | 2 | 3 | 4 | 5;
export type CritterKind = 'bird' | 'duck' | 'rabbit' | 'butterfly' | 'bee';
export type ThingKind =
  | 'flower' | 'apple' | 'date' | 'carrot' | 'ball' | 'book' | 'egg' | 'eggbox' | 'sandwich' | 'ticket' | 'coin' | 'pen' | 'cup' | 'spoon'
  | 'kite' | 'star' | 'shell' | 'boat' | 'bus' | 'bag' | 'balloon' | 'cake' | 'candle' | 'fish' | 'cat' | 'tree' | 'lamp' | 'chair' | 'shirt'
  | 'orange' | 'banana' | 'bread' | 'milk' | 'pyramid' | 'drum' | 'button' | 'leaf' | 'stone' | 'box' | 'key';

export interface ShapeStates {
  /** 1. flower beds: 10 places in two rows of five. `groups` colours the flowers in order, e.g. [5, 2]. `ghost` draws the empty places. */
  bed: { n: number; beds?: number; groups?: number[]; ghost?: boolean; glow?: number[]; touch?: boolean; touched?: number[] };
  /** scattered things for counting; `touched` ones are open and coloured */
  scatter: { kind: ThingKind | CritterKind; n: number; seed: number; touch?: boolean; touched?: number[]; big?: boolean };
  /** 2. hands, 0..10, left hand first; `down` = one folded finger 1..10 for the nines trick */
  fingers: { n: number; down?: number };
  /** 3. numbered tiles, small numbers on the left always */
  path: { from: number; to: number; at?: number; hidden?: number[]; steps?: { from: number; to: number }[]; glow?: number[]; touch?: boolean };
  /** 4. number house: roof and two rooms; null draws "?" */
  house: { whole: number | null; left: number | null; right: number | null; dots?: boolean; cover?: 'whole' | 'left' | 'right' };
  /** 5. a group that comes or goes; `pair` puts a second row under it, one to one */
  group: { kind: ThingKind | CritterKind; here: number; coming?: number; leaving?: number; gone?: number; pair?: { kind: ThingKind | CritterKind; n: number }; joined?: boolean };
  /** 6. wagons of ten seats and riders on the platform; `split` separates the platform riders in two */
  wagon: { wagons: number[]; platform: number; split?: [number, number]; seats?: number; glow?: 'wagon' | 'platform' | null; hide?: boolean };
  /** 7. 1000 station, 100 train, 10 wagon, 1 rider */
  station: { thousands?: number; hundreds: number; tens: number; ones: number; glow?: 'thousands' | 'hundreds' | 'tens' | 'ones' | null };
  /** 8. number line with ticks, zero side on the left */
  line: { from: number; to: number; step: number; labels: 'all' | 'ends' | 'none'; at?: number; mark?: number[]; range?: [number, number]; jumps?: Jump[]; touch?: boolean };
  /** 9. empty number line: only the points that matter */
  openLine: { jumps: Jump[]; points: number[]; shown?: number };
  /** 10. hundred board; `tint` colours numbers, `hidden` covers them */
  hundred: { glow?: number[]; tint?: number[]; hidden?: number[]; at?: number; rows?: [number, number]; touch?: boolean };
  /** 11. balance; tilt -1 left is heavier, 0 equal, 1 right is heavier */
  scale: { left: string[]; right: string[]; tilt: -1 | 0 | 1; touch?: boolean };
  /** 12. story bar */
  bar: { kind: 'parts' | 'compare' | 'times' | 'equal'; whole: number | null; parts: { v: number | null; label?: BiText }[]; diff?: number | null; ask?: 'whole' | 'diff' | number };
  /** 13. place cards sliding on top of each other; apart 1 = separate, 0 = one number */
  cards: { n: number; apart: number };
  /** 14. place bank; counts[0] = ones */
  bank: { counts: number[]; trade?: { from: number; to: number; p: number } | null; glow?: number | null; names?: boolean; touch?: boolean };
  /** 15. column; index 0 = ones place in every array */
  column: {
    op: '+' | '-' | '×'; /** text for a number with a gap: "2_7" */ rows: (number | string)[]; carry?: (number | null)[]; broken?: (string | null)[]; middle?: (string | null)[][];
    result: (string | null)[]; glow?: string | null; wrong?: string | null; touch?: boolean;
  };
  /** 16. array */
  array: { rows: number; cols: number; on?: number; turned?: boolean; kind?: ThingKind | 'dot' | 'seat'; touch?: boolean };
  /** 17. array cut in two easy ones; `cut` = how many rows are in the first part */
  cutArray: { rows: number; cols: number; cut: number; apart?: number; show?: 'both' | 'first' | 'second' };
  /** 18. area box, 1x2 up to 2x3; cells[r][c]; null = empty */
  box: { across: (number | null)[]; down: (number | null)[]; cells: (number | null)[][]; total?: number | null; glow?: [number, number] | null; touch?: boolean };
  /** 19. table map; keys "7x8" with the smaller number first */
  tableMap: { size: 10 | 12; done: Record<string, 'learning' | 'slow' | 'solid'>; glow?: string | null; touch?: boolean };
  /** 20. sharing platforms: `each` riders already on every platform, `pool` still waiting, `left` the remainder */
  share: { groups: number; /** a list counts riders, wagons, trains */ each: number | number[]; pool: number | number[]; left: number | number[]; kind: 'wagon' | 'station' | 'basket'; turn?: number | null };
  /** 21. division in chunks */
  chunks: { start: number; divisor: number; taken: { times: number; amount: number }[]; total?: number | null };
  /** 22. long division; `shown` counts written cells in the order of longDivisionCells() */
  longdiv: { dividend: number; divisor: number; rounds: Round[]; shown: number; glow?: string | null; wrong?: { cell: string; digit: string } | null; touch?: boolean };
  /** 23. helper table 1, 2, 5, 10 */
  helper: { divisor: number; shown: number[]; glow?: number | null };
  /** 24. factor doors */
  doors: { n: number; open: number[]; glow?: number | null; touch?: boolean };
  /** string of beads; a number is a bead colour or form 0..5, null an empty place; `tens` colours every ten beads together */
  beads: { beads: (number | null)[]; tens?: boolean; touch?: boolean; glow?: number[] };
  /** a digit being written; progress 0..1 */
  digit: { d: string; progress: number };
  /** one line of sum; "?" is an empty box */
  equation: { tokens: string[]; glow?: number[]; hidden?: number[]; touch?: boolean };
}
export type ShapeName = keyof ShapeStates;
export interface Jump { from: number; to: number; label?: string }
export type TypedShapeSpec = { [K in ShapeName]: { shape: K; state: ShapeStates[K] } }[ShapeName];
/** builds a checked spec: spec('bed', { n: 7 }) */
export const spec = <K extends ShapeName>(shape: K, state: ShapeStates[K]): { shape: K; state: ShapeStates[K] } => ({ shape, state });
