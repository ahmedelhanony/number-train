/** Drawing words for the map: one ink line, flat colours, things that stand in many places. */
import type { Prim } from '../../../shapes/prims';

export const INK = '#12304A';
export const TINT = {
  sand: '#F8E8C4', dune: '#EDD49C', stone: '#F1DAA6', stone2: '#DDBB7C', field: '#C6E5B5', crop: '#9ACB89', leaf: '#5FAE68', wood: '#A8754A', water: '#8ED0E8', deep: '#6FBCDA', foam: '#E4F6FB',
  white: '#FFFFFF', nile: '#0B5C8A', sun: '#FFC93C', sunset: '#F2703D', brick: '#D9855B', petal: '#FF8FB3', gravel: '#E2CF9F', slate: '#7C95A3', night: '#2F5871',
} as const;
const SW = 2.2;
export const P = (d: string, fill = 'none', sw = SW): Prim => ({ k: 'path', d, fill, stroke: INK, sw });
export const F = (d: string, fill: string, o?: number): Prim => ({ k: 'path', d, fill, ...(o === undefined ? {} : { o }) });
export const L = (d: string, stroke: string = INK, sw = SW, cap: 'round' | 'butt' = 'round'): Prim => ({ k: 'path', d, stroke, sw, cap });
export const R = (x: number, y: number, w: number, h: number, fill: string, rx = 1.5, sw = SW): Prim => ({ k: 'rect', x, y, w, h, rx, fill, stroke: INK, sw });
export const C = (cx: number, cy: number, r: number, fill: string, sw = SW): Prim => ({ k: 'circle', cx, cy, r, fill, ...(sw ? { stroke: INK, sw } : {}) });
export const E = (cx: number, cy: number, rx: number, ry: number, fill: string, sw = SW): Prim => ({ k: 'ellipse', cx, cy, rx, ry, fill, ...(sw ? { stroke: INK, sw } : {}) });
export const G = (x: number, y: number, items: Prim[], s = 1): Prim => ({ k: 'g', x, y, s, items });

const FRONDS = [[-19, 5], [-17, -7], [-7, -14], [6, -14], [17, -7], [19, 5]] as const;
export const palm = (x: number, y: number, h: number, s = 1): Prim => G(x, y, [
  L(`M0 0C-1 ${-h * 0.4} 1 ${-h * 0.7} 3 ${-h}`, INK, 7), L(`M0 -1C-1 ${-h * 0.4} 1 ${-h * 0.7} 3 ${-h}`, TINT.wood, 3),
  ...FRONDS.map(([a, b]): Prim => P(`M3 ${-h}Q${3 + a * 0.45} ${-h + b - 9} ${3 + a} ${-h + b}Q${3 + a * 0.5} ${-h + b * 0.4} 3 ${-h}Z`, TINT.leaf, 1.7)), C(1, -h + 4, 2.4, TINT.sunset, 0), C(5.5, -h + 4.5, 2.4, TINT.sunset, 0),
], s);
export const tree = (x: number, y: number, s = 1, fruit?: string): Prim => G(x, y, [
  R(-3, -16, 6, 16, TINT.wood, 1), P('M-17 -20C-23 -30 -14 -40 -8 -38C-4 -48 12 -46 11 -36C21 -36 21 -20 10 -18C2 -14 -10 -14 -17 -20Z', TINT.leaf), ...(fruit ? [[-9, -28], [1, -36], [9, -26], [-1, -23]].map(([a, b]) => C(a!, b!, 3, fruit, 1.4)) : []),
], s);
export const house = (x: number, y: number, w: number, h: number, wall: string): Prim => G(x, y, [R(0, -h, w, h, wall), L(`M-2.5 ${-h}H${w + 2.5}`, INK, 3), P(`M${w * 0.18} 0V${-h * 0.48}A${w * 0.13} ${w * 0.13} 0 0 1 ${w * 0.44} ${-h * 0.48}V0`, TINT.nile, 1.8), R(w * 0.6, -h * 0.72, w * 0.2, h * 0.24, TINT.white, 1, 1.8)]);
export const boat = (x: number, y: number, s = 1, sail: string = TINT.white): Prim => G(x, y, [P('M2 -8L6 -42C22 -32 26 -20 27 -9Z', sail), L('M2 -4V-42'), P('M-18 -7H26C23 3 16 5 10 5H-6C-12 5 -16 1 -18 -7Z', TINT.sunset)], s);
export const waves = (list: readonly (readonly [number, number])[], w = 16): Prim => L(list.map(([x, y]) => `M${x} ${y}q${w / 4} -4 ${w / 2} 0t${w / 2} 0`).join(''), TINT.foam, 2.4);
const arch = (x: number, w: number, h: number): string => `M${x} 0V${-h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${-h + w / 2}V0Z`;
export const arches = (list: [number, number, number][], fill: string): Prim => P(list.map(([x, w, h]) => arch(x, w, h)).join(''), fill, 1.8);
export const teeth = (x0: number, x1: number, y: number, fill: string, size = 6): Prim => P(`M${x0} ${y}${Array.from({ length: Math.floor((x1 - x0) / size) }, (_, i) => (i % 2 ? `v${size - 1}h${size}` : `v${-(size - 1)}h${size}`)).join('')}V${y + 3}H${x0}Z`, fill, 1.8);
export const minaret = (x: number, h: number, fill: string): Prim => G(x, 0, [R(-4.5, -h, 9, h, fill), R(-7, -h * 0.66, 14, 4, fill, 1, 1.8), R(-3, -h - 9, 6, 9, fill, 1, 1.8), P(`M-4.5 ${-h - 9}Q0 ${-h - 22} 4.5 ${-h - 9}Z`, TINT.sun, 1.8), L(`M0 ${-h - 17}V${-h - 22}`)]);
export const dome = (x: number, y: number, r: number, fill: string): Prim => G(x, y, [P(`M${-r} 0C${-r * 1.1} ${-r * 0.9} ${-r * 0.4} ${-r * 1.15} 0 ${-r * 1.45}C${r * 0.4} ${-r * 1.15} ${r * 1.1} ${-r * 0.9} ${r} 0Z`, fill), L(`M0 ${-r * 1.45}V${-r * 1.45 - 6}`)]);
export const pyramid = (x: number, w: number, h: number, top = false): Prim => G(x, 0, [P(`M${-w / 2} 0L0 ${-h}L${w / 2} 0Z`, TINT.stone), F(`M1.5 ${-h + 3}L${w / 2 - 3} -1.2H${w * 0.14}Z`, TINT.stone2), ...(top ? [P(`M${-w * 0.1} ${-h * 0.8}L0 ${-h}L${w * 0.1} ${-h * 0.8}L${w * 0.04} ${-h * 0.76}L0 ${-h * 0.8}L${-w * 0.05} ${-h * 0.75}Z`, TINT.white, 1.8)] : []), L(`M${-w * 0.28} ${-h * 0.2}h${w * 0.14}M${-w * 0.14} ${-h * 0.46}h${w * 0.1}M${-w * 0.08} ${-h * 0.14}h${w * 0.12}`, TINT.stone2, 2)]);
export const column = (x: number, h: number, fill: string = TINT.stone): Prim => G(x, 0, [R(-5, -h, 10, h, fill), P(`M-8 ${-h - 7}H8L5 ${-h}H-5Z`, TINT.sun, 1.8), L(`M-5 ${-h * 0.72}h10M-5 ${-h * 0.28}h10`, INK, 1.4), R(-7, -4, 14, 4, fill, 1, 1.8)]);
