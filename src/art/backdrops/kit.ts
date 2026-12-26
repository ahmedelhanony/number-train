/** Pieces of scenery in soft paper colours. Every fill stays light enough for ink text on top (contrast 4.5 or more). */
import type { Prim } from '../../shapes/prims';
import { blob, curve, flat, group, n, type Pt } from '../draw';

export const C = {
  white: '#FFFFFF', sun: '#FFE59B', cloud: '#FFFFFF',
  g1: '#DCEDCB', g2: '#C3E0B0', g3: '#A9D29A', g4: '#90C388', s1: '#F9ECD0', s2: '#F1DCB2', s3: '#E4C793', s4: '#D5B17C',
  w1: '#CDEAF2', w2: '#B2DDEA', w3: '#98CFE0', cream: '#FDF4E2', peach: '#FAE0C9', rose: '#F6D0C2', pale: '#DCEAF1', ochre: '#F2D7A0', brick: '#E8B79D', blue: '#AFD0E4', glass: '#BBDAE7',
  far: '#D2E5EB', far2: '#C2DAE3', trunk: '#D2AF89', bark: '#C09A74', pink: '#FFC4D4', yellow: '#FFE08A', coral: '#F9B497', lilac: '#D4BEE8', line: '#93B1BE', front: '#7595A3',
} as const;
/** the drawing plane in units of a 390px phone: horizon, middle ground, front ground */
export interface View { W: number; H: number; Y: number; M: number; N: number }
/** the visible part of a layer after its shift */
export interface Layer { x0: number; x1: number }
type Tone = 'none' | 'mid' | 'near';
const LINE = { mid: C.line, near: C.front } as const;

export const rnd = (i: number): number => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
export const P = (d: string, fill: string, t: Tone = 'mid', sw = 2): Prim => (t === 'none' ? flat(d, fill) : { k: 'path', d, fill, stroke: LINE[t], sw });
export const L = (d: string, t: 'mid' | 'near' = 'mid', sw = 2): Prim => ({ k: 'path', d, stroke: LINE[t], sw });
export const ink = (d: string, stroke: string, sw = 2): Prim => ({ k: 'path', d, stroke, sw });
export const R = (x: number, y: number, w: number, h: number, fill: string, rx = 2, t: Tone = 'mid'): Prim =>
  ({ k: 'rect', x: n(x), y: n(y), w: n(w), h: n(h), rx, fill, ...(t === 'none' ? {} : { stroke: LINE[t], sw: 2 }) });
export const O = (cx: number, cy: number, r: number, fill: string, t: Tone = 'none'): Prim => ({ k: 'circle', cx: n(cx), cy: n(cy), r: n(r), fill, ...(t === 'none' ? {} : { stroke: LINE[t], sw: 2 }) });
export const put = (x: number, y: number, items: Prim[], s = 1): Prim => group(x, y, items, 0, s);
/** many small boxes in one item: windows, bricks, tiles */
export const cells = (x: number, y: number, cols: number, rows: number, dx: number, dy: number, w: number, h: number): string => {
  let d = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) d += `M${n(x + c * dx)} ${n(y + r * dy)}h${n(w)}v${n(h)}h${n(-w)}Z`;
  return d;
};
/** small dots in one item, as short round strokes */
export const dots = (p: Pt[], stroke: string, size: number): Prim => ({ k: 'path', d: p.map(([x, y]) => `M${n(x)} ${n(y)}L${n(x + 0.1)} ${n(y)}`).join(''), stroke, sw: size });

/** ground from edge to edge with a soft wave on top */
export function land(l: Layer, y: number, bottom: number, fill: string, o: { amp?: number; len?: number; at?: number; line?: 'mid' | 'near' } = {}): Prim[] {
  const step = (l.x1 - l.x0) / 10;
  const top = Array.from({ length: 11 }, (_, i): Pt => { const x = l.x0 + i * step; return [x, y + Math.sin((x / (o.len ?? 300) + (o.at ?? 0)) * Math.PI * 2) * (o.amp ?? 0)]; });
  const edge = curve(top);
  return [flat(`${edge}L${n(l.x1)} ${n(bottom)}L${n(l.x0)} ${n(bottom)}Z`, fill), ...(o.line ? [L(edge, o.line)] : [])];
}
export function water(l: Layer, y: number, bottom: number, fill: string = C.w2, seed = 1): Prim[] {
  let d = '';
  for (let i = 0; i < 12; i++) { const x = l.x0 + rnd(seed + i) * (l.x1 - l.x0 - 40), yy = y + 10 + (bottom - y - 16) * rnd(seed + i + 40); d += `M${n(x)} ${n(yy)}q7 -4 14 0q7 4 14 0`; }
  return [...land(l, y, bottom, fill, { line: 'mid' }), ink(d, C.white, 2)];
}
/** crop rows that meet far away */
export function rows(l: Layer, y0: number, y1: number, colors: string[], meet: number): Prim[] {
  const w = l.x1 - l.x0, k = 10, span = w * 2.4, a = meet - span / 2, out: Prim[] = [];
  for (let i = 0; i < k; i++) {
    const at = (j: number, y: number) => (j === 0 ? l.x0 : j === k ? l.x1 : Math.max(l.x0, Math.min(l.x1, meet + (a + (span * j) / k - meet) * (y === y0 ? 0.36 : 1))));
    out.push(flat(`M${n(at(i, y0))} ${n(y0)}L${n(at(i + 1, y0))} ${n(y0)}L${n(at(i + 1, y1))} ${n(y1)}L${n(at(i, y1))} ${n(y1)}Z`, colors[i % colors.length]!));
  }
  return out;
}
export const tufts = (l: Layer, y0: number, y1: number, count: number, stroke: string = C.g4, seed = 7): Prim => {
  let d = '';
  for (let i = 0; i < count; i++) { const x = l.x0 + rnd(seed + i * 3) * (l.x1 - l.x0), y = y0 + rnd(seed + i * 3 + 1) * (y1 - y0); d += `M${n(x)} ${n(y)}q-1 -5 -4 -8M${n(x)} ${n(y)}L${n(x + 0.5)} ${n(y - 10)}M${n(x)} ${n(y)}q1 -5 5 -7`; }
  return ink(d, stroke, 2.2);
};
/** little flowers without a count: far, pale, many */
export const sprinkle = (l: Layer, y0: number, y1: number, count: number, stroke: string, size: number, seed: number): Prim =>
  dots(Array.from({ length: count }, (_, i): Pt => [l.x0 + rnd(seed + i * 2) * (l.x1 - l.x0), y0 + rnd(seed + i * 2 + 1) * (y1 - y0)]), stroke, size);

export const cloud = (x: number, y: number, s: number): Prim =>
  flat(`M${n(x - 40 * s)} ${n(y)}c${n(-16 * s)} ${n(-1 * s)} ${n(-14 * s)} ${n(-20 * s)} ${n(4 * s)} ${n(-19 * s)}c${n(3 * s)} ${n(-18 * s)} ${n(30 * s)} ${n(-20 * s)} ${n(35 * s)} ${n(-5 * s)}c${n(11 * s)} ${n(-8 * s)} ${n(27 * s)} 0 ${n(23 * s)} ${n(11 * s)}c${n(16 * s)} 0 ${n(15 * s)} ${n(13 * s)} ${n(2 * s)} ${n(13 * s)}Z`, C.cloud);

export function palm(x: number, y: number, h: number, lean = 0, t: Tone = 'mid', dates = true): Prim[] {
  const cx = x + lean, cy = y - h, len = 20 + h * 0.2, w = 2 + h * 0.018;
  let d = '';
  for (let i = -3; i <= 3; i++) {
    const k = i / 3, tx = cx + k * len * 1.02, ty = cy - len * 0.72 * (1 - k * k) + len * 0.62 * k * k, qx = cx + k * len * 0.62, qy = cy - len * (0.72 - 0.16 * Math.abs(k)), th = len * 0.13;
    d += `M${n(cx)} ${n(cy)}Q${n(qx - (i === 0 ? th : 0))} ${n(qy - th)} ${n(tx)} ${n(ty)}Q${n(qx + (i === 0 ? th : 0))} ${n(qy + th * 1.5)} ${n(cx)} ${n(cy)}Z`;
  }
  return [
    P(`M${n(x - w - 1)} ${n(y)}C${n(x - w)} ${n(y - h * 0.5)} ${n(cx - w)} ${n(y - h * 0.7)} ${n(cx - w * 0.7)} ${n(cy)}L${n(cx + w * 0.7)} ${n(cy)}C${n(cx + w)} ${n(y - h * 0.7)} ${n(x + w)} ${n(y - h * 0.5)} ${n(x + w + 1)} ${n(y)}Z`, C.trunk, t),
    ...(dates ? [dots([[cx - 5, cy + 7], [cx + 5, cy + 7], [cx, cy + 10]], C.coral, 6.5)] : []),
    P(d, t === 'near' ? C.g4 : C.g3, t),
  ];
}
const CROWN = [[-0.72, 0.4], [-1.06, 0.34, -1.08, -0.12, -0.76, -0.2], [-0.86, -0.66, -0.38, -0.88, -0.16, -0.68], [0.06, -1.02, 0.62, -0.86, 0.6, -0.5], [1, -0.5, 1.08, -0.04, 0.78, 0.08], [0.84, 0.4, 0.42, 0.52, 0.24, 0.34], [0.06, 0.58, -0.28, 0.56, -0.36, 0.32], [-0.48, 0.5, -0.66, 0.5, -0.72, 0.4]];
export function tree(x: number, y: number, r: number, fill: string = C.g3, t: Tone = 'mid'): Prim[] {
  const top = y - r * 1.62, q = r * 1.12, at = (v: number[]) => v.map((k, i) => n(i % 2 ? top + k * q : x + k * q)).join(' ');
  return [
    P(`M${n(x - r * 0.17)} ${n(y)}C${n(x - r * 0.08)} ${n(y - r * 0.4)} ${n(x - r * 0.1)} ${n(y - r * 0.8)} ${n(x - r * 0.12)} ${n(top)}H${n(x + r * 0.1)}C${n(x + r * 0.09)} ${n(y - r * 0.8)} ${n(x + r * 0.08)} ${n(y - r * 0.4)} ${n(x + r * 0.19)} ${n(y)}Z`, C.trunk, t),
    P(`M${at(CROWN[0]!)}${CROWN.slice(1).map((v) => `C${at(v)}`).join('')}Z`, fill, t),
    ...(t === 'none' || r < 24 ? [] : [L(`M${n(x - q * 0.56)} ${n(top - q * 0.16)}q${n(q * 0.06)} ${n(-q * 0.26)} ${n(q * 0.3)} ${n(-q * 0.28)}M${n(x + q * 0.14)} ${n(top - q * 0.5)}q${n(q * 0.2)} ${n(-q * 0.08)} ${n(q * 0.3)} ${n(q * 0.1)}M${n(x + q * 0.34)} ${n(top + q * 0.12)}q${n(q * 0.16)} ${n(q * 0.08)} ${n(q * 0.26)} ${n(-q * 0.06)}`, t)]),
  ];
}
export const bush = (x: number, y: number, w: number, fill: string = C.g3, t: Tone = 'mid'): Prim =>
  P(`M${n(x - w / 2)} ${n(y)}C${n(x - w * 0.62)} ${n(y - w * 0.3)} ${n(x - w * 0.34)} ${n(y - w * 0.42)} ${n(x - w * 0.24)} ${n(y - w * 0.34)}C${n(x - w * 0.16)} ${n(y - w * 0.56)} ${n(x + w * 0.16)} ${n(y - w * 0.56)} ${n(x + w * 0.22)} ${n(y - w * 0.34)}C${n(x + w * 0.36)} ${n(y - w * 0.44)} ${n(x + w * 0.62)} ${n(y - w * 0.28)} ${n(x + w / 2)} ${n(y)}Z`, fill, t);
/** a far line of trees */
export const hedge = (l: Layer, y: number, h: number, fill: string, seed = 3): Prim => {
  const k = 13, step = (l.x1 - l.x0) / k; let d = `M${n(l.x0)} ${n(y)}`;
  for (let i = 0; i < k; i++) { const x = l.x0 + i * step, up = h * (0.6 + 0.5 * rnd(seed + i)); d += `${i ? '' : `L${n(x)} ${n(y - up * 0.6)}`}C${n(x + step * 0.1)} ${n(y - up * 1.3)} ${n(x + step * 0.9)} ${n(y - up * 1.3)} ${n(x + step)} ${n(y - h * 0.4)}`; }
  return flat(`${d}L${n(l.x1)} ${n(y)}Z`, fill);
};
export function reeds(x: number, y: number, k: number, h: number, w: number): Prim[] {
  const d = ['', '', '']; const heads: Pt[] = [];
  for (let i = 0; i < k * 2; i++) {
    const at = (i / (k * 2 - 1) - 0.5) * 2, bx = x + at * w * 0.42, hh = h * (0.55 + 0.45 * rnd(i + x)), tx = bx + at * 15 + (rnd(i * 5 + x) - 0.5) * 12;
    d[i % 2] += `M${n(bx)} ${n(y)}Q${n(bx)} ${n(y - hh * 0.6)} ${n(tx)} ${n(y - hh)}`;
    if (i % 5 === 2) { d[2] += `M${n(bx)} ${n(y)}L${n(bx + at * 6)} ${n(y - h)}`; heads.push([bx + at * 6, y - h], [bx + at * 5.6, y - h + 6], [bx + at * 5.2, y - h + 12]); }
  }
  return [ink(d[0]!, C.g3, 5), ink(d[2]!, C.g4, 2.4), ink(d[1]!, C.g4, 4), dots(heads, C.trunk, 7)];
}
/** flat roofed house of the countryside */
export function house(x: number, y: number, w: number, h: number, fill: string, o: { door?: boolean; dome?: boolean; t?: Tone; trim?: string; cols?: number; rows?: number } = {}): Prim[] {
  const t = o.t ?? 'mid', cols = o.cols ?? Math.max(1, Math.round(w / 26)), rowsN = o.rows ?? Math.max(1, Math.round((h - 24) / 30)), dx = w / (cols + 0.0);
  return [
    ...(o.dome ? [P(`M${n(x + w * 0.2)} ${n(y - h)}C${n(x + w * 0.2)} ${n(y - h - w * 0.42)} ${n(x + w * 0.8)} ${n(y - h - w * 0.42)} ${n(x + w * 0.8)} ${n(y - h)}Z`, C.cream, t)] : []),
    R(x, y - h, w, h, fill, 2, t), R(x - 2, y - h - 3, w + 4, 6, o.trim ?? C.cream, 2, t),
    P(cells(x + dx / 2 - 4.5, y - h + 12, cols, rowsN, dx, 28, 9, 11), C.glass, t, 1.6),
    ...(o.door ? [P(`M${n(x + w / 2 - 7)} ${n(y)}v-14c0 -10 14 -10 14 0v14Z`, C.bark, t)] : []),
  ];
}
/** town block with balconies */
export function flats(x: number, y: number, w: number, h: number, fill: string, cols: number, rowsN: number): Prim[] {
  const dx = (w - 8) / cols, dy = (h - 14) / rowsN; let rail = '';
  for (let r = 0; r < rowsN; r++) rail += `M${n(x + 6)} ${n(y - h + 10 + r * dy + dy * 0.62)}H${n(x + w - 6)}`;
  return [R(x, y - h, w, h, fill), R(x + w * 0.16, y - h - 7, w * 0.3, 7, C.pale), P(cells(x + 4 + dx * 0.24, y - h + 10, cols, rowsN, dx, dy, dx * 0.52, dy * 0.5), C.glass, 'none'), L(rail, 'mid', 1.6)];
}
const crescent = (x: number, y: number): string => `M${n(x)} ${n(y)}v-9M${n(x + 2.6)} ${n(y - 16)}a4 4 0 1 0 1 5.6`;
export function minaret(x: number, y: number, h: number, w = 11): Prim[] {
  const t = y - h;
  return [
    P(`M${n(x - w / 2)} ${n(y)}V${n(t + h * 0.4)}H${n(x + w / 2)}V${n(y)}ZM${n(x - w * 0.38)} ${n(t + h * 0.38)}V${n(t + h * 0.16)}H${n(x + w * 0.38)}V${n(t + h * 0.38)}ZM${n(x - w * 0.3)} ${n(t + h * 0.14)}C${n(x - w * 0.6)} ${n(t + h * 0.04)} ${n(x - 1)} ${n(t + h * 0.02)} ${n(x)} ${n(t)}C${n(x + 1)} ${n(t + h * 0.02)} ${n(x + w * 0.6)} ${n(t + h * 0.04)} ${n(x + w * 0.3)} ${n(t + h * 0.14)}Z`, C.cream),
    P(`M${n(x - w * 0.8)} ${n(t + h * 0.4)}h${n(w * 1.6)}v-5h${n(-w * 1.6)}ZM${n(x - w * 0.6)} ${n(t + h * 0.16)}h${n(w * 1.2)}v-4h${n(-w * 1.2)}Z`, C.ochre), L(crescent(x, t), 'mid', 1.6),
  ];
}
export const dome = (x: number, y: number, r: number, fill: string = C.pale, moon = true): Prim[] => [
  P(`M${n(x - r)} ${n(y)}C${n(x - r * 1.14)} ${n(y - r * 0.8)} ${n(x - r * 0.42)} ${n(y - r * 1.12)} ${n(x)} ${n(y - r * 1.38)}C${n(x + r * 0.42)} ${n(y - r * 1.12)} ${n(x + r * 1.14)} ${n(y - r * 0.8)} ${n(x + r)} ${n(y)}Z`, fill), ...(moon ? [L(crescent(x, y - r * 1.38), 'mid', 1.6)] : []),
];
export const arches = (x: number, y: number, k: number, dx: number, w: number, h: number): string => Array.from({ length: k }, (_, i) => `M${n(x + i * dx)} ${n(y)}v${n(-h + w / 2)}a${n(w / 2)} ${n(w / 2)} 0 0 1 ${n(w)} 0v${n(h - w / 2)}Z`).join('');

export function felucca(x: number, y: number, s: number, side: 1 | -1 = 1, t: Tone = 'mid', sail: string = C.white): Prim[] {
  const X = (v: number) => n(x + v * s * side), Y = (v: number) => n(y + v * s);
  return [
    L(`M${X(-6)} ${Y(-6)}L${X(-4)} ${Y(-52)}`, t === 'near' ? 'near' : 'mid'),
    P(`M${X(-22)} ${Y(-14)}C${X(-10)} ${Y(-40)} ${X(12)} ${Y(-70)} ${X(28)} ${Y(-84)}C${X(34)} ${Y(-56)} ${X(30)} ${Y(-30)} ${X(20)} ${Y(-13)}C${X(6)} ${Y(-9)} ${X(-10)} ${Y(-10)} ${X(-22)} ${Y(-14)}Z`, sail, t),
    P(`M${X(-34)} ${Y(-9)}C${X(-14)} ${Y(-3)} ${X(16)} ${Y(-3)} ${X(36)} ${Y(-12)}C${X(33)} ${Y(-2)} ${X(26)} ${Y(5)} ${X(16)} ${Y(5)}L${X(-20)} ${Y(5)}C${X(-28)} ${Y(5)} ${X(-32)} ${Y(-2)} ${X(-34)} ${Y(-9)}Z`, C.coral, t),
    ink(`M${X(-25)} ${Y(9)}H${X(24)}`, C.white, 2),
  ];
}
export function pyramid(x: number, y: number, w: number, h: number, o: { cap?: boolean; soft?: boolean } = {}): Prim[] {
  const l = x - w / 2, r = x + w / 2, e = x + w * 0.17, at = (k: number, side: number) => n(x + (side - x) * k);
  return [
    flat(`M${n(l)} ${n(y)}L${n(x)} ${n(y - h)}L${n(e)} ${n(y)}Z`, o.soft ? C.s1 : C.s2), flat(`M${n(e)} ${n(y)}L${n(x)} ${n(y - h)}L${n(r)} ${n(y)}Z`, o.soft ? C.s2 : C.s3),
    ...(o.cap ? [flat(`M${at(0.24, l)} ${n(y - h * 0.76)}L${n(x)} ${n(y - h)}L${at(0.24, r)} ${n(y - h * 0.76)}L${at(0.14, e)} ${n(y - h * 0.72)}Z`, C.cream)] : []),
    ink(`M${at(0.5, l)} ${n(y - h * 0.48)}h${n(w * 0.13)}M${at(0.7, l)} ${n(y - h * 0.28)}h${n(w * 0.16)}M${at(0.34, l)} ${n(y - h * 0.62)}h${n(w * 0.07)}M${at(0.86, l)} ${n(y - h * 0.12)}h${n(w * 0.12)}`, C.s4, 1.8),
    L(`M${n(l)} ${n(y)}L${n(x)} ${n(y - h)}L${n(r)} ${n(y)}M${n(x)} ${n(y - h)}L${n(e)} ${n(y)}`),
  ];
}
export function balloon(x: number, y: number, r: number, a: string, b: string): Prim[] {
  const top = `M${n(x)} ${n(y - r)}C${n(x + r * 1.3)} ${n(y - r)} ${n(x + r * 1.2)} ${n(y + r * 0.35)} ${n(x + r * 0.28)} ${n(y + r * 1.15)}H${n(x - r * 0.28)}C${n(x - r * 1.2)} ${n(y + r * 0.35)} ${n(x - r * 1.3)} ${n(y - r)} ${n(x)} ${n(y - r)}Z`;
  return [flat(top, a), flat(`M${n(x)} ${n(y - r)}C${n(x + r * 0.6)} ${n(y - r * 0.6)} ${n(x + r * 0.5)} ${n(y + r * 0.5)} ${n(x + r * 0.12)} ${n(y + r * 1.15)}H${n(x - r * 0.12)}C${n(x - r * 0.5)} ${n(y + r * 0.5)} ${n(x - r * 0.6)} ${n(y - r * 0.6)} ${n(x)} ${n(y - r)}Z`, b), L(top),
    L(`M${n(x - r * 0.24)} ${n(y + r * 1.15)}L${n(x - r * 0.18)} ${n(y + r * 1.5)}M${n(x + r * 0.24)} ${n(y + r * 1.15)}L${n(x + r * 0.18)} ${n(y + r * 1.5)}`, 'mid', 1.6), R(x - r * 0.22, y + r * 1.48, r * 0.44, r * 0.34, C.trunk, 2)];
}
/** desert mountain or river cliff, flat on top */
export function cliff(l: Layer, y: number, h: number, fill: string, shade: string, seed = 1): Prim[] {
  const k = 9, step = (l.x1 - l.x0) / k, up = Array.from({ length: k + 1 }, (_, i) => h * (0.78 + 0.26 * rnd(seed + i * 2)));
  let d = `M${n(l.x0)} ${n(y - up[0]!)}`, cracks = '', strata = '';
  for (let i = 0; i < k; i++) { const x = l.x0 + i * step; d += `L${n(x + step * 0.72)} ${n(y - up[i]!)}L${n(x + step)} ${n(y - up[i + 1]!)}`; cracks += `M${n(x + step * 0.8)} ${n(y - up[i]! * 0.82)}l${n(step * 0.08)} ${n(h * 0.2)}l${n(-step * 0.06)} ${n(h * 0.16)}`; strata += `M${n(x + step * 0.12)} ${n(y - h * (0.36 + 0.2 * rnd(i + seed)))}h${n(step * 0.42)}`; }
  return [flat(`${d}L${n(l.x1)} ${n(y)}L${n(l.x0)} ${n(y)}Z`, fill), ink(cracks + strata, shade, 2.4), L(d)];
}
export const mountain = (l: Layer, y: number, h: number, fill: string, seed = 2): Prim[] => {
  const k = 6, p = Array.from({ length: k + 1 }, (_, i): Pt => [l.x0 + ((l.x1 - l.x0) * i) / k, y - h * (0.45 + 0.6 * rnd(seed + i))]);
  return [flat(`${curve(p, 0.7)}L${n(l.x1)} ${n(y)}L${n(l.x0)} ${n(y)}Z`, fill)];
};
export const lamp = (x: number, y: number, h: number, t: 'mid' | 'near' = 'near'): Prim[] => [
  L(`M${n(x)} ${n(y)}V${n(y - h)}M${n(x - 16)} ${n(y - h + 6)}Q${n(x - 14)} ${n(y - h - 6)} ${n(x)} ${n(y - h)}Q${n(x + 14)} ${n(y - h - 6)} ${n(x + 16)} ${n(y - h + 6)}`, t, 3),
  P(`M${n(x - 21)} ${n(y - h + 8)}h10v8c0 6 -10 6 -10 0ZM${n(x + 11)} ${n(y - h + 8)}h10v8c0 6 -10 6 -10 0Z`, C.yellow, t), R(x - 5, y - 8, 10, 8, C.pale, 2, t),
];
export const wall = (l: Layer, y: number, h: number, fill: string, t: Tone = 'mid'): Prim[] => [R(l.x0, y - h, l.x1 - l.x0, h, fill, 0, 'none'), ...(t === 'none' ? [] : [L(`M${n(l.x0)} ${n(y - h)}H${n(l.x1)}M${n(l.x0)} ${n(y)}H${n(l.x1)}`, t)])];
/** a town far away, one flat shape */
export const skyline = (x0: number, x1: number, y: number, lo: number, hi: number, fill: string, seed: number): Prim => {
  let x = x0, i = 0, d = `M${n(x0)} ${n(y)}`;
  while (x < x1) { const w = Math.min(x1 - x, 16 + 22 * rnd(seed + i)), h = lo + (hi - lo) * rnd(seed + i + 50); d += `V${n(y - h)}${rnd(seed + i + 90) > 0.7 ? `h${n(w * 0.3)}v-6h${n(w * 0.3)}v6h${n(w * 0.4)}` : `h${n(w)}`}`; x += w; i++; }
  return flat(`${d}V${n(y)}Z`, fill);
};
/** the teeth on top of an old wall */
export const teeth = (x: number, y: number, w: number, k: number, fill: string): Prim => P(cells(x, y - 6, k, 1, w / (k - 0.42), 0, (w / (k - 0.42)) * 0.58, 7), fill);
export const fence = (l: Layer, y: number, h: number, t: 'mid' | 'near' = 'mid'): Prim[] => {
  const k = 16, dx = (l.x1 - l.x0) / k; let d = '';
  for (let i = 0; i < k; i++) { const x = l.x0 + i * dx + dx * 0.24; d += `M${n(x)} ${n(y)}V${n(y - h + 6)}L${n(x + dx * 0.26)} ${n(y - h)}L${n(x + dx * 0.52)} ${n(y - h + 6)}V${n(y)}Z`; }
  return [R(l.x0, y - h * 0.72, l.x1 - l.x0, 6, C.white, 0, t), R(l.x0, y - h * 0.32, l.x1 - l.x0, 6, C.white, 0, t), P(d, C.white, t)];
};
export const pathway = (x: number, y0: number, y1: number, w0: number, w1: number, bend: number, fill: string = C.s1): Prim =>
  P(`M${n(x - w0 / 2)} ${n(y0)}C${n(x - w0 / 2 + bend)} ${n(y0 + (y1 - y0) * 0.35)} ${n(x - w1 / 2 - bend)} ${n(y0 + (y1 - y0) * 0.6)} ${n(x - w1 / 2)} ${n(y1)}H${n(x + w1 / 2)}C${n(x + w1 / 2 - bend)} ${n(y0 + (y1 - y0) * 0.6)} ${n(x + w0 / 2 + bend)} ${n(y0 + (y1 - y0) * 0.35)} ${n(x + w0 / 2)} ${n(y0)}Z`, fill, 'none');
export const bench = (x: number, y: number, t: 'mid' | 'near' = 'near'): Prim[] => [
  L(`M${n(x - 24)} ${n(y)}v-16M${n(x + 24)} ${n(y)}v-16`, t, 3), R(x - 32, y - 38, 64, 7, C.trunk, 3, t), R(x - 32, y - 28, 64, 7, C.trunk, 3, t), R(x - 34, y - 19, 68, 7, C.trunk, 3, t)];
/** a small bunch of flowers in the front, on stalks */
export const blooms = (x: number, y: number, w: number, k: number, h: number, colors: string[], t: 'mid' | 'near' = 'near'): Prim[] => {
  let stalks = ''; const heads: Prim[] = [];
  for (let i = 0; i < k; i++) {
    const fx = x + (i / Math.max(1, k - 1) - 0.5) * w, hh = h * (0.62 + 0.38 * rnd(i * 3 + x)), r = 6.5 + 3 * rnd(i + 2);
    stalks += `M${n(fx)} ${n(y)}L${n(fx)} ${n(y - hh)}M${n(fx)} ${n(y - hh * 0.35)}q8 -2 10 -9`;
    heads.push(P(blob(Array.from({ length: 10 }, (_, j): Pt => { const a = (j / 10) * Math.PI * 2, q = j % 2 ? r * 0.72 : r * 1.12; return [fx + Math.cos(a) * q, y - hh + Math.sin(a) * q]; })), colors[i % colors.length]!, t), O(fx, y - hh, r * 0.34, C.yellow));
  }
  return [ink(stalks, C.g4, 3), ...heads];
};
