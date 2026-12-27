/**
 * The land the line crosses, from the sea to Aswan, station by station. Units: 390 across, whatever the phone.
 * True to the map: the Rosetta branch is crossed before Kafr El Zayat, the Damietta branch before Banha, the two meet at the barrages near Qalyub,
 * the Nile is crossed between Cairo and Giza and again (Nag Hammadi) between Sohag and Qena. West is left.
 */
import type { Prim } from '../../../shapes/prims';
import { STAGE_IDS, type StageId } from '../../../types';
import { boat, C, F, G, house, INK, L, palm, R, TINT as T, tree, waves } from './draw';
import { PLACE } from './places';

export const STATIONS: StageId[] = [...STAGE_IDS.slice(9), 'aswan'];
export const WIDE = 390;
/** where the line passes from one station to the next: x at the top of each piece */
const LINE = [150, 306, 84, 306, 84, 306, 84, 306, 84, 306, 120, 330, 200, 46, 262, 46, 262, 46, 262, 46, 262, 46, 262, 46, 262, 128, 340, 140, 300];
/** the river crosses the line under the bridge at the bottom of these pieces */
const BRIDGE = new Set([4, 8, 11, 24]);
const SEA = 104, CROSS = 104;
type Water = { from: number; to: number; w: number };
/** the arms of the Nile in a piece: x at its top and at its bottom */
function rivers(i: number): Water[] {
  const rosetta = [368, 366, 370, 366, 364, 16, 12, 16, 12, 14, 2], damietta = [0, 0, 0, 0, 0, 430, 404, 374, 372, 66, 62];
  if (i < 10) return [{ from: rosetta[i]!, to: rosetta[i + 1]!, w: 42 }, ...(i >= 5 ? [{ from: damietta[i]!, to: damietta[i + 1]!, w: 40 }] : [])];
  if (i === 10) return [{ from: rosetta[10]!, to: 40, w: 40 }, { from: damietta[10]!, to: 60, w: 40 }];
  if (i === 11) return [{ from: 50, to: 342, w: 60 }];
  if (i < 24) return [{ from: 346 + (i % 2 ? 6 : -4), to: 346 + (i % 2 ? -4 : 6), w: 60 }];
  if (i === 24) return [{ from: 342, to: 48, w: 60 }];
  return [{ from: i === 25 ? 48 : 48 + (i % 2 ? 6 : -4), to: i === 27 ? 72 : 48 + (i % 2 ? -4 : 6), w: 60 }];
}
/** pieces whose picture stands on sand, not in the fields */
const SAND = new Set(['a-1', 'm-1', 'm-2', 'm-3', 'm-7', 'm-8', 'd-7', 'aswan']);

export interface Piece {
  i: number; id: StageId; h: number;
  /** wheels of a train standing at the platform */
  rail: number; platform: [number, number];
  /** middle of the picture and of the sign over it */
  middle: number; sign: number;
  /** the train leaves this station towards the right */
  right: boolean;
  /** first line of wagons and its lane, when the station is open */
  yard: { top: number; rows: number; x0: number; x1: number } | null;
}
export const ROW = 101;
/** `here`: the child's train stands there, so there is more room over the platform. `rows`: lines of wagons under an open station. `lines`: lines of its topic on the sign. */
export function piece(i: number, here: boolean, rows: number, foot: boolean, lines: number): Piece {
  const top = i === 0 ? SEA : 0, a = LINE[i]!, b = LINE[i + 1]!, rail = top + (rows || foot ? 122 + lines * 27 + (here ? 112 : 34) : here ? 224 : 160), middle = b + (a - b) * (Math.abs(a - b) > 150 ? 0.46 : 0.36);
  const yard = rows || foot ? { top: rail + 26, rows, ...(b < 195 ? { x0: 40, x1: 384 } : { x0: 6, x1: 350 }) } : null;
  return { i, id: STATIONS[i]!, h: rail + 34 + (yard ? rows * ROW + (foot ? 78 : 0) + 34 : 0) + (BRIDGE.has(i) ? CROSS : 0) + (i === 27 ? 60 : 0), rail, platform: [Math.min(a, b), Math.max(a, b)], middle, sign: top + 92, right: b > a, yard };
}

/* ------------------------------------------------------------------ the track */
type Pt = [number, number];
/** straight lines with round corners, as close points */
function walk(corners: Pt[], r = 26): Pt[] {
  const out: Pt[] = [corners[0]!];
  const go = (to: Pt) => { const from = out.at(-1)!, d = Math.hypot(to[0] - from[0], to[1] - from[1]), n = Math.max(1, Math.round(d / 3)); for (let k = 1; k <= n; k++) out.push([from[0] + ((to[0] - from[0]) * k) / n, from[1] + ((to[1] - from[1]) * k) / n]); };
  corners.forEach((c, i) => {
    const p = corners[i - 1], n = corners[i + 1]; if (!p) return; if (!n) return go(c);
    const back = (q: Pt): Pt => { const d = Math.hypot(q[0] - c[0], q[1] - c[1]), k = Math.min(r, d / 2) / (d || 1); return [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]; };
    const s = back(p), e = back(n); go(s);
    for (let k = 1; k <= 12; k++) { const t = k / 12, u = 1 - t; out.push([u * u * s[0] + 2 * u * t * c[0] + t * t * e[0], u * u * s[1] + 2 * u * t * c[1] + t * t * e[1]]); }
  });
  return out;
}
const n1 = (v: number) => Math.round(v * 10) / 10;
function track(points: Pt[], light = false): Prim[] {
  const side = (o: number) => points.map(([x, y], i) => { const a = points[Math.max(0, i - 1)]!, b = points[Math.min(points.length - 1, i + 1)]!, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - ((b[1] - a[1]) / d) * o, y + ((b[0] - a[0]) / d) * o] as Pt; });
  const line = (l: Pt[]) => l.map(([x, y], i) => `${i ? 'L' : 'M'}${n1(x)} ${n1(y)}`).join('');
  const l = side(-8), r = side(8); let ties = '', gone = 9;
  points.forEach(([x, y], i) => { const p = points[i - 1]; if (p) gone += Math.hypot(x - p[0], y - p[1]); if (gone >= 9) { gone = 0; ties += `M${n1(l[i]![0])} ${n1(l[i]![1])}L${n1(r[i]![0])} ${n1(r[i]![1])}`; } });
  return [L(line(points), light ? '#EFE2BC' : T.gravel, 23, 'butt'), L(ties, T.wood, 3.6), L(line(side(-4.6)), INK, 2.2, 'butt'), L(line(side(4.6)), INK, 2.2, 'butt')];
}

/* ------------------------------------------------------------------- the land */
function riverPath(r: Water, h: number, out: number | null, cross: boolean): string {
  const start = `M${r.from} -2V0`;
  if (cross) return `${start}${out === null ? '' : `C${r.from} 60 ${out} 60 ${out} 130V${h - CROSS - 80}C${out} ${h - CROSS - 30} ${r.from} ${h - CROSS - 40} ${r.from} ${h - CROSS}`}V${h - CROSS + 2}C${r.from} ${h - 20} ${r.to} ${h - CROSS + 24} ${r.to} ${h}V${h + 2}`;
  if (out !== null) return `${start}C${r.from} 60 ${out} 60 ${out} 130V${h - 90}C${out} ${h - 40} ${r.to} ${h - 50} ${r.to} ${h}V${h + 2}`;
  return `${start}C${r.from} ${h * 0.4} ${r.to} ${h * 0.6} ${r.to} ${h}V${h + 2}`;
}
/** what grows beside the line, a different thing in each piece */
function beside(i: number, x: number, y: number): Prim[] {
  const rows = (c: string) => [F(`M${x - 34} ${y}L${x - 24} ${y - 40}H${x + 30}L${x + 38} ${y}Z`, c), L([0, 1, 2, 3, 4].map((k) => `M${x - 26 + k * 14} ${y - 4}L${x - 18 + k * 11.5} ${y - 36}`).join(''), T.leaf, 2.2)];
  switch (i % 5) {
    case 0: return [palm(x - 10, y, 44), palm(x + 14, y + 6, 34, 0.9)];
    case 1: return rows(T.crop);
    case 2: return [house(x - 30, y, 30, 24, T.white), house(x + 4, y + 5, 26, 20, T.brick), palm(x + 38, y + 4, 34, 0.85)];
    case 3: return [tree(x - 16, y, 1), tree(x + 14, y + 8, 0.85)];
    default: return [...rows('#B5DBA2'), tree(x + 24, y - 34, 0.7)];
  }
}

/** everything drawn in one piece; `side` = how far the land goes past the 390 units on a wide screen */
export function drawPiece(p: Piece, side: number): Prim[] {
  const { i, h, rail } = p, a = LINE[i]!, b = LINE[i + 1]!, top = i === 0 ? SEA : 0, open = p.yard !== null, x0 = -side - 2, x1 = WIDE + side + 2, w = x1 - x0, cross = BRIDGE.has(i), delta = i < 11, sand = SAND.has(p.id), out: Prim[] = [];
  const rs = rivers(i), leftOut = -46, rightOut = 440;
  out.push({ k: 'rect', x: x0, y: -1, w, h: h + 2, fill: delta ? T.field : T.sand });
  if (i >= 11) {
    // the green valley between two deserts; the sand comes close only where the old stones stand
    const [l0, r0] = i === 11 ? [x0, x1] : i < 25 ? [30, 384] : [4, 356], [l1, r1] = i >= 24 ? [4, 356] : [30, 384], near = i >= 25 ? 214 : 176, late = h * 0.6;
    const left = i < 25 && sand ? `V20C${l0} 40 ${near} 24 ${near} 62C${near} 106 30 100 30 134V${late}` : `V${late}`, right = i >= 25 && sand ? `V134C356 100 ${near} 106 ${near} 62C${near} 24 356 40 356 20` : '';
    out.push(F(`M${l0} -1${left}C${l0} ${h * 0.82} ${l1} ${h * 0.8} ${l1} ${h + 1}H${r1}C${r1} ${h * 0.8} ${r0} ${h * 0.82} ${r0} ${late}${right}V-1Z`, T.field));
    if (sand) out.push(L(i >= 25 ? `M${WIDE - 58} 26q14 -8 28 0M${WIDE - 40} 88q12 -7 24 0` : 'M14 24q14 -8 28 0M4 96q12 -7 24 0', T.dune, 3));
    if (side > 30) out.push(L(`M${x0 + 20} 60q14 -8 28 0M${x1 - 52} 130q14 -8 28 0`, T.dune, 3));
  }
  if (i === 0) out.push({ k: 'rect', x: x0, y: -1, w, h: 74, fill: T.water }, F(`M${x0} 60C40 40 100 74 170 72C240 70 262 92 330 84C360 80 380 62 ${x1} 66V130H${x0}Z`, T.sand), F(`M${x0} 118C60 96 300 100 ${x1} 104V${h + 1}H${x0}Z`, T.field), waves([[30, 26], [96, 40], [170, 22], [236, 44], [320, 28], [60, 12], [290, 10]], 20), boat(300, 50, 0.85), boat(52, 44, 0.6, T.sun));
  // small ditches between the fields
  if (delta) out.push(L(`M${x0} ${h * 0.42 + top * 0.4}H${Math.min(a, b) - 30}M${Math.max(a, b) + 26} ${h * 0.62}H${x1}`, '#A8D79A', 3));

  // all banks first, so that two arms that meet become one water
  const beds = rs.map((r) => ({ w: r.w, d: riverPath(i === 0 ? { ...r, from: 372 } : r, h, p.yard?.rows ? (r.from > 195 ? rightOut : leftOut) : null, cross && Math.abs(r.from - r.to) > 100) }));
  out.push(...beds.map((r) => L(r.d, T.deep, r.w + 6, 'butt')), ...beds.map((r) => L(r.d, T.water, r.w, 'butt')));
  if (i > 11 && !open && !cross) { const x = rs[0]!.from; out.push(waves([[x - 20, 40], [x + 2, 96], [x - 16, 150]], 14)); if (i % 3 === 1) out.push(boat(x - 4, 84, 0.72)); }

  // the line: from the station before, along the platform, on to the next one
  const edgeX = b < 195 ? 18 : 372, start: Pt[] = i === 0 ? [[a - 96, rail]] : [[a, -4]];
  const lineTo: Pt[] = i === 27 ? [...start, [a, rail], [b + 20, rail]] : open ? [...start, ...(i === 0 ? [] : [[a, rail] as Pt]), [edgeX, rail], [edgeX, h - (cross ? CROSS : 0) - 30], [b, h - (cross ? CROSS : 0) - 14], [b, h + 4]] : [...start, ...(i === 0 ? [] : [[a, rail] as Pt]), [b, rail], [b, h + 4]];
  if (cross) { const y = h - CROSS / 2 + (Math.abs(b - 195) > 60 ? (b > rs.at(-1)!.to === rs.at(-1)!.from > rs.at(-1)!.to ? -10 : 12) : 2); out.push(...bridgeUnder(b, y)); }
  if (p.yard) for (let r = 0; r < p.yard.rows; r++) { const y = p.yard.top + r * ROW + 82, far = b < 195 ? p.yard.x1 : p.yard.x0; out.push(...track(walk([[edgeX, y - 34], [edgeX, y], [far, y]], 24), true), R(far - 4, y - 10, 8, 14, T.sunset, 2, 2)); }
  const pts = walk(lineTo, 28); out.push(...track(pts));
  if (cross) out.push(...bridgeOver(b, h - CROSS / 2));
  if (i === 0 || i === 27) { const x = i === 0 ? a - 98 : b + 20; out.push(R(x - 4, rail - 11, 9, 20, T.sunset, 2)); }

  // platform, picture, and something growing on the free side
  const [p0, p1] = p.platform, s0 = i === 0 ? a - 80 : p0 + 22, s1 = p1 - 22;
  if (s1 - s0 > 30) out.push(R(s0, rail + 13, s1 - s0, 11, T.white, 3), L(`M${s0 + 6} ${rail + 18.5}H${s1 - 6}`, T.sun, 2.6));
  const free = delta ? (a > 195 || i === 0 ? 42 : 348) : i >= 25 || a > 150 ? 0 : 302;
  if (free && i > 0 && ![5, 6, 7, 8, 9, 10].includes(i)) out.push(...beside(i, free === 302 ? 286 : free > 200 ? 330 : 40, 110));
  if (i >= 5 && i <= 8 && a < 195) out.push(...beside(i, 322, 112));
  out.push(G(p.middle, top + 88, PLACE[p.id]!()));
  return out;
}
/** stone feet in the water, then the iron sides over the rails */
const bridgeUnder = (x: number, y: number): Prim[] => [-26, 26].flatMap((d) => [R(x - 20, y + d - 7, 40, 14, T.stone, 3)]);
const bridgeOver = (x: number, y: number): Prim[] => [-17, 17].flatMap((d) => [L(`M${x + d} ${y - 46}V${y + 46}`, INK, 6.5), L(`M${x + d} ${y - 45}V${y + 45}`, T.sunset, 2.4), L([-36, -18, 0, 18, 36].map((k) => `M${x + d - 5} ${y + k}H${x + d + 5}`).join(''), INK, 2.2)]).concat([C(x - 17, y - 46, 4, T.sun, 2), C(x + 17, y - 46, 4, T.sun, 2), C(x - 17, y + 46, 4, T.sun, 2), C(x + 17, y + 46, 4, T.sun, 2)]);
