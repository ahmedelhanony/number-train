/** 1. Flower beds: ten places in two rows of five. Owner: SHAPES. */
import { flower } from '../art';
import { disc, finish, g, hitBox, INK, pack, path, range, rect, sway } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { FlowerKind, ShapeStates } from './states';

const CELL = 62, PAD = 12, W = CELL * 5 + PAD * 2, H = CELL * 2 + PAD * 2, GAP = 12;
const BUD = ['#FFC2D6', '#FFE59C', '#F8B79E', '#CDB3DA', '#BADCF4', '#FFFFFF'];
const bud = (kind: number): Prim[] => [
  path('M0 11.5C-9 11 -11 3.5 -5.5 -0.5L5.5 -0.5C11 3.5 9 11 0 11.5Z', COLOR.leaf, INK, 1.5),
  path('M0 -11C6.5 -6.5 8 2 0 6.5C-8 2 -6.5 -6.5 0 -11Z', BUD[kind % 6]!, INK, 1.5),
];
/** seen from far away: petals and heart only */
const PETAL = ['#FF8FB3', '#FFC93C', '#F2703D', '#A77BC0', '#6FB7E9', '#FFFFFF'];
const far = (kind: number): Prim[] => [disc(0, 0, 10.5, PETAL[kind % 6]!, INK, 1.8), disc(0, 0, 4, kind === 1 ? COLOR.soil : COLOR.sun)];
const soil = (): Prim[] => [
  rect(0, 0, W, H, 18, '#B07A48', INK, 3),
  ...range(2).flatMap((r) => [
    rect(PAD - 4, PAD - 2 + r * CELL + r * 3, W - 2 * (PAD - 4), CELL - 1, 14, COLOR.soil),
    ...range(5).map((c): Prim => ({ k: 'ellipse', cx: PAD + CELL * (c + 0.5), cy: PAD + CELL * (r + 0.5) + 4, rx: 17, ry: 11, fill: '#5F3A22' })),
  ]),
];

export function bed(s: ShapeStates['bed'], ctx: ShapeCtx): ShapeOut {
  const beds = Math.max(1, s.beds ?? 1, Math.ceil(s.n / 10));
  const { cols, rows, s: k } = pack(beds, W, H, 340, 292, GAP, 1, 3);
  const corner = (b: number) => ({ x: 3 + (b % cols) * (W * k + GAP), y: 3 + Math.floor(b / cols) * (H * k + GAP) });
  const at = (i: number) => {
    const c = corner(Math.floor(i / 10)), p = i % 10;
    return { x: c.x + (PAD + CELL * ((p % 5) + 0.5)) * k, y: c.y + (PAD + CELL * (Math.floor(p / 5) + 0.5)) * k };
  };
  const colours = (s.groups ?? []).flatMap((n, i) => range(n).map(() => i));
  const open = (i: number) => (s.touched ? s.touched.includes(i) : !s.touch || !!s.ghost);
  const area = CELL / 1.72 / 2;
  const items: Prim[] = range(beds).map((b) => g(soil(), { id: `bed:${b}`, ...corner(b), s: k }));
  for (const i of s.glow ?? []) if (i < beds * 10) items.push(g([disc(0, 0, 27, 'none', INK, 10), disc(0, 0, 27, 'none', COLOR.sun, 6)], { id: `glow:${i}`, ...at(i), s: k }));
  if (s.ghost) for (let i = s.n; i < beds * 10; i++) {
    items.push(g([path('M-16 0A16 16 0 1 0 16 0A16 16 0 1 0 -16 0', 'none', COLOR.white, 3, { dash: [7, 6], o: 0.8 }), ...(s.touch ? [hitBox(-CELL / 2, -CELL / 2, CELL, CELL)] : [])],
      { id: `empty:${i}`, ...at(i), s: k, ...(s.touch ? { hit: String(i), name: String(i + 1) } : {}) }));
  }
  for (const i of range(s.n)) {
    const kind = (colours[i] ?? 0) as FlowerKind;
    items.push(g([...(!open(i) ? bud(kind) : k < 0.56 ? far(kind) : flower(kind)), ...(s.touch ? [hitBox(-area, -area, area * 2, area * 2)] : [])],
      { id: `flower:${i}`, ...at(i), s: 1.72 * k, r: sway(ctx, i, 2), ...(s.touch ? { hit: String(i), name: String(i + 1) } : {}) }));
  }
  return finish(cols * W * k + (cols - 1) * GAP + 6, rows * H * k + (rows - 1) * GAP + 6, items, ['flower', 'bed', 'empty']);
}
