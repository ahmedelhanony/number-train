/** From Giza to Aswan: 16 places along the Nile, each with something true of the place. */
import type { Prim } from '../../shapes/prims';
import { mirror, n } from '../draw';
import type { Scene } from './scene';
import { arches, balloon, bench, blooms, bush, C, cells, cliff, dome, dots, felucca, hedge, house, ink, L, lamp, land, minaret, mountain, O, P, palm, pathway, pyramid, R, reeds, rows, sprinkle, tree, tufts, wall, water, type Layer } from './kit';

const WARM = { sky: '#DCEEF3', low: '#FDF2DD' }, VALLEY = { sky: '#DDF0F3', low: '#FBF6E4' };
const span = (l: Layer): number => l.x1 - l.x0;
const sheaf = (x: number, y: number, s: number): Prim[] => [
  P(`M${n(x - 9 * s)} ${n(y)}C${n(x - 4 * s)} ${n(y - 16 * s)} ${n(x - 6 * s)} ${n(y - 22 * s)} ${n(x - 18 * s)} ${n(y - 44 * s)}C${n(x - 8 * s)} ${n(y - 52 * s)} ${n(x + 8 * s)} ${n(y - 52 * s)} ${n(x + 18 * s)} ${n(y - 44 * s)}C${n(x + 6 * s)} ${n(y - 22 * s)} ${n(x + 4 * s)} ${n(y - 16 * s)} ${n(x + 9 * s)} ${n(y)}Z`, C.ochre), L(`M${n(x - 7 * s)} ${n(y - 20 * s)}h${n(14 * s)}M${n(x - 6 * s)} ${n(y - 40 * s)}l${n(3 * s)} ${n(14 * s)}M${n(x + 6 * s)} ${n(y - 40 * s)}l${n(-3 * s)} ${n(14 * s)}`)];
const wheat = (x: number, y: number, w: number, h: number, k: number): Prim[] => {
  let s = ''; const ears: [number, number][] = [];
  for (let i = 0; i < k; i++) { const bx = x + (i / (k - 1) - 0.5) * w, hh = h * (0.74 + 0.26 * Math.abs(Math.sin(i * 2.3))), tx = bx + Math.sin(i * 1.7) * 6; s += `M${n(bx)} ${n(y)}Q${n(bx)} ${n(y - hh * 0.6)} ${n(tx)} ${n(y - hh)}`; ears.push([tx, y - hh], [tx - 1, y - hh + 7], [tx + 1, y - hh + 13]); }
  return [ink(s, C.s4, 2.6), dots(ears, '#EFC978', 8)];
};
const jar = (x: number, y: number, s: number, fill: string = C.brick): Prim =>
  P(`M${n(x - 6 * s)} ${n(y)}C${n(x - 22 * s)} ${n(y - 10 * s)} ${n(x - 20 * s)} ${n(y - 32 * s)} ${n(x - 7 * s)} ${n(y - 38 * s)}L${n(x - 6 * s)} ${n(y - 50 * s)}L${n(x - 10 * s)} ${n(y - 58 * s)}H${n(x + 10 * s)}L${n(x + 6 * s)} ${n(y - 50 * s)}L${n(x + 7 * s)} ${n(y - 38 * s)}C${n(x + 20 * s)} ${n(y - 32 * s)} ${n(x + 22 * s)} ${n(y - 10 * s)} ${n(x + 6 * s)} ${n(y)}Z`, fill, 'near');
const lotusColumn = (x: number, y: number, h: number, w: number): Prim[] => [
  P(`M${n(x - w * 0.42)} ${n(y)}L${n(x - w * 0.34)} ${n(y - h * 0.78)}C${n(x - w * 0.4)} ${n(y - h * 0.86)} ${n(x - w * 0.62)} ${n(y - h * 0.92)} ${n(x - w * 0.7)} ${n(y - h)}H${n(x + w * 0.7)}C${n(x + w * 0.62)} ${n(y - h * 0.92)} ${n(x + w * 0.4)} ${n(y - h * 0.86)} ${n(x + w * 0.34)} ${n(y - h * 0.78)}L${n(x + w * 0.42)} ${n(y)}Z`, C.s2),
  L(`M${n(x - w * 0.35)} ${n(y - h * 0.74)}h${n(w * 0.7)}M${n(x - w * 0.36)} ${n(y - h * 0.68)}h${n(w * 0.72)}M${n(x - w * 0.12)} ${n(y - h * 0.8)}L${n(x - w * 0.24)} ${n(y - h * 0.96)}M${n(x + w * 0.12)} ${n(y - h * 0.8)}L${n(x + w * 0.24)} ${n(y - h * 0.96)}M${n(x - w * 0.4)} ${n(y - h * 0.1)}h${n(w * 0.8)}`, 'mid', 1.7)];
const sphinx = (x: number, y: number, s: number): Prim[] => {
  const p = (d: string) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a: string, b: string) => `${n(x + Number(a) * s)} ${n(y + Number(b) * s)}`);
  return [
    P(p('M-74 0C-78 -10 -72 -14 -62 -14L-34 -14C-36 -22 -36 -30 -34 -36L-8 -40C10 -38 34 -38 50 -32C62 -28 66 -14 64 0Z'), C.s2), L(p('M-62 0L-34 -2M34 -2C24 -10 26 -26 40 -28M64 -4C74 -6 76 -14 72 -20')),
    P(p('M-40 -62C-40 -74 -12 -75 -9 -60L-2 -34C-8 -30 -16 -31 -20 -34L-23 -42C-27 -38 -34 -38 -37 -43C-40 -48 -40 -56 -40 -62Z'), C.s1), L(p('M-20 -34L-22 -58C-28 -62 -36 -62 -40 -60M-14 -36L-17 -60M-8 -36L-12 -58M-33 -53L-32.8 -53M-35 -46L-31 -46'), 'mid', 1.8)];
};
const goldenHills = (l: Layer, y: number, h: number): Prim[] => [...mountain(l, y, h * 1.2, C.s1, 5), ...mountain(l, y, h * 0.7, C.s2, 9)];

const giza: Scene = {
  ...WARM, sun: [0.16, 0.2, 36], clouds: [[0.62, 0.16, 0.8]],
  far: (v, l) => [...land(l, v.Y + 8, v.N, C.s1, { amp: 5, len: 420 }), ...pyramid(v.W * 0.1, v.Y + 22, 92, 60), ...pyramid(v.W * 0.8, v.Y + 26, 226, 146), ...pyramid(v.W * 0.4, v.Y + 34, 218, 150, { cap: true })],
  mid: (v, l) => [...land(l, v.M + 10, v.N + 20, C.s2, { amp: 9, len: 360, at: 0.15, line: 'mid' }), ...sphinx(v.W * 0.78, v.N - 8, 1), ...palm(v.W * 0.08, v.M + 50, 118, 8), ...palm(v.W * 0.17, v.M + 42, 84, -6)],
  near: (v, l) => [...land(l, v.N, v.H, C.s1, { amp: 10, len: 470, at: 0.6, line: 'near' }), ink(`M${n(v.W * 0.06)} ${n(v.N + 62)}q30 -12 62 0M${n(v.W * 0.68)} ${n(v.N + 54)}q34 -12 70 0M${n(v.W * 0.4)} ${n(v.N + 104)}q26 -10 54 0`, C.s3, 3), tufts({ x0: l.x0, x1: v.W * 0.3 }, v.N + 40, v.H, 5, C.s4), tufts({ x0: v.W * 0.74, x1: l.x1 }, v.N + 40, v.H, 5, C.s4)],
};
const ayat: Scene = {
  ...VALLEY, clouds: [[0.24, 0.2, 1]], sun: [0.78, 0.14, 30],
  far: (v, l) => [...land(l, v.Y - 6, v.M, C.s1, { amp: 4 }), P(`M${n(v.W * 0.48)} ${n(v.Y + 4)}C${n(v.W * 0.56)} ${n(v.Y - 34)} ${n(v.W * 0.6)} ${n(v.Y - 72)} ${n(v.W * 0.66)} ${n(v.Y - 78)}C${n(v.W * 0.72)} ${n(v.Y - 70)} ${n(v.W * 0.76)} ${n(v.Y - 30)} ${n(v.W * 0.87)} ${n(v.Y + 4)}Z`, C.s2), ink(`M${n(v.W * 0.6)} ${n(v.Y - 40)}h20M${n(v.W * 0.68)} ${n(v.Y - 24)}h26M${n(v.W * 0.55)} ${n(v.Y - 14)}h22`, C.s4), hedge(l, v.Y + 22, 24, C.g2, 12)],
  mid: (v, l) => [...land(l, v.Y + 20, v.N, C.g1), ...[[0.06, 40, 150, 6], [0.18, 26, 122, -5], [0.29, 48, 164, 8], [0.41, 24, 104, -4], [0.72, 30, 118, 5], [0.83, 52, 172, -8], [0.95, 34, 140, 6]].flatMap(([f, d, h, k]) => palm(v.W * f!, v.Y + 20 + d!, h!, k)), ...water(l, v.N - 40, v.N, C.w2, 6)],
  near: (v, l) => [...land(l, v.N, v.H, C.g2, { amp: 6, line: 'near' }), P(`M${n(v.W * 0.78)} ${n(v.N + 34)}h72l-9 36h-54Z`, C.ochre, 'near'), dots(Array.from({ length: 9 }, (_, i): [number, number] => [v.W * 0.78 + 8 + i * 7, v.N + 30 - (i % 3) * 4]), C.coral, 10), L(`M${n(v.W * 0.78 + 4)} ${n(v.N + 46)}h64M${n(v.W * 0.78 + 7)} ${n(v.N + 58)}h58`, 'near', 1.8), tufts(l, v.N + 24, v.H, 16)],
};
const wasta: Scene = {
  ...VALLEY, sun: [0.2, 0.18, 32], clouds: [[0.52, 0.26, 0.9], [0.86, 0.12, 0.6]],
  far: (v, l) => { const x = v.W * 0.7, y = v.Y + 4; return [...land(l, v.Y - 4, v.M, C.s1, { amp: 5, len: 500 }), P(`M${n(x - 116)} ${n(y)}C${n(x - 70)} ${n(y - 32)} ${n(x - 50)} ${n(y - 40)} ${n(x - 40)} ${n(y - 42)}H${n(x + 40)}C${n(x + 52)} ${n(y - 38)} ${n(x + 74)} ${n(y - 28)} ${n(x + 116)} ${n(y)}Z`, C.s1),
    P(`M${n(x - 48)} ${n(y - 38)}L${n(x - 32)} ${n(y - 104)}H${n(x + 32)}L${n(x + 48)} ${n(y - 38)}Z`, C.s2), P(`M${n(x - 25)} ${n(y - 104)}L${n(x - 19)} ${n(y - 132)}H${n(x + 19)}L${n(x + 25)} ${n(y - 104)}Z`, C.s2), P(`M${n(x + 12)} ${n(y - 104)}L${n(x + 9)} ${n(y - 132)}H${n(x + 19)}L${n(x + 25)} ${n(y - 104)}ZM${n(x + 20)} ${n(y - 38)}L${n(x + 14)} ${n(y - 104)}H${n(x + 32)}L${n(x + 48)} ${n(y - 38)}Z`, C.s3), hedge(l, v.Y + 26, 28, C.g2, 3)]; },
  mid: (v, l) => [...rows(l, v.Y + 24, v.N, [C.g2, C.g1, C.g3, '#EFEFBE'], v.W * 0.62), ...house(v.W * 0.06, v.M + 8, 58, 44, C.ochre, { door: true }), ...palm(v.W * 0.27, v.M + 14, 122, 8), ...palm(v.W * 0.94, v.M + 30, 134, -6)],
  near: (v, l) => [...water(l, v.N, v.N + 40, C.w2, 9), ...land(l, v.N + 38, v.H, C.g2, { amp: 5, len: 360, line: 'near' }), ...reeds(v.W * 0.08, v.N + 60, 7, 104, 62), ...reeds(v.W * 0.93, v.N + 64, 6, 86, 50), tufts(l, v.N + 70, v.H, 12)],
};
const beniSuef: Scene = {
  ...VALLEY, clouds: [[0.74, 0.2, 1], [0.24, 0.32, 0.7]], sun: [0.44, 0.16, 32],
  far: (v, l) => [hedge(l, v.Y + 12, 38, C.g2, 17), ...house(v.W * 0.14, v.Y + 12, 44, 40, C.peach), ...house(v.W * 0.26, v.Y + 12, 36, 28, C.ochre), ...palm(v.W * 0.4, v.Y + 12, 76, 4), ...minaret(v.W * 0.62, v.Y + 12, 92, 9)],
  mid: (v, l) => [...rows(l, v.Y + 10, v.N, ['#F6E6AE', C.g1, '#F3DC9A', C.g2, '#FBF3D4'], v.W * 0.34), ...sheaf(v.W * 0.72, v.M + 30, 0.9), ...sheaf(v.W * 0.9, v.M + 44, 1.1), ...sheaf(v.W * 0.8, v.M + 72, 1.3), ...sheaf(v.W * 0.1, v.M + 56, 1.15)],
  near: (v, l) => [...land(l, v.N, v.H, C.g2, { amp: 6, line: 'near' }), tufts(l, v.N + 22, v.H, 14), sprinkle({ x0: l.x0, x1: v.W * 0.36 }, v.N + 24, v.H - 8, 20, C.white, 12, 21), sprinkle({ x0: l.x0, x1: v.W * 0.36 }, v.N + 24, v.H - 8, 20, C.yellow, 5, 21), sprinkle({ x0: v.W * 0.66, x1: l.x1 }, v.N + 24, v.H - 8, 20, C.white, 12, 77), sprinkle({ x0: v.W * 0.66, x1: l.x1 }, v.N + 24, v.H - 8, 20, C.yellow, 5, 77)],
};
const maghagha: Scene = {
  ...VALLEY, sun: [0.84, 0.18, 30], clouds: [[0.34, 0.18, 1]],
  far: (v, l) => [hedge(l, v.Y + 24, 46, C.g1, 27), ...palm(v.W * 0.5, v.Y + 24, 104, 6), ...palm(v.W * 0.58, v.Y + 24, 82, -5)],
  mid: (v, l) => { const y = v.M + 20; return [...land(l, v.Y + 22, v.N, C.s1, { line: 'mid' }), ...house(v.W * 0.62, y - 8, 74, 92, C.ochre, { door: true }), ...house(v.W * 0.82, y, 70, 66, C.peach, { door: true }), ...house(v.W * 0.34, y - 10, 62, 58, C.rose, { door: true, dome: true }), R(v.W * 0.03, y - 78, 112, 78, C.cream), R(v.W * 0.03 - 3, y - 84, 118, 8, C.blue), P(cells(v.W * 0.03 + 12, y - 64, 4, 1, 25, 0, 14, 20), C.glass), P(`M${n(v.W * 0.03 + 47)} ${n(y)}v-24c0 -10 18 -10 18 0v24Z`, C.trunk), P(`M${n(v.W * 0.03 + 47)} ${n(y - 84)}v-20h18v20Z`, C.cream), O(v.W * 0.03 + 56, y - 95, 4.5, C.yellow, 'mid'),
    ...water(l, v.N - 46, v.N, C.w2, 4), P(`M${n(v.W * 0.4)} ${n(v.N - 24)}Q${n(v.W * 0.55)} ${n(v.N - 86)} ${n(v.W * 0.7)} ${n(v.N - 24)}L${n(v.W * 0.7)} ${n(v.N)}H${n(v.W * 0.64)}Q${n(v.W * 0.55)} ${n(v.N - 52)} ${n(v.W * 0.46)} ${n(v.N)}H${n(v.W * 0.4)}Z`, C.cream)]; },
  near: (v, l) => [...land(l, v.N, v.H, C.g2, { amp: 5, line: 'near' }), pathway(v.W * 0.55, v.N + 3, v.H, 46, 150, 14), ...tree(v.W * 0.05, v.N + 74, 60, C.g3, 'near'), dots([[v.W * 0.02, v.N - 20], [v.W * 0.09, v.N - 50], [v.W * 0.14, v.N - 14]], C.lilac, 9), tufts({ x0: v.W * 0.72, x1: l.x1 }, v.N + 24, v.H, 10), ...blooms(v.W * 0.92, v.N + 66, 44, 3, 52, [C.pink, C.white])],
};
const beniMazar: Scene = {
  ...WARM, clouds: [[0.2, 0.22, 0.9], [0.7, 0.12, 0.7]], sun: [0.88, 0.24, 32],
  far: (v, l) => [...goldenHills(l, v.Y + 20, 60)],
  mid: (v, l) => { const y = v.M + 4; return [...land(l, v.Y + 16, v.N, C.s2, { amp: 6, len: 420, line: 'mid' }), ...[[0.06, 44, 34], [0.22, 58, 46], [0.44, 40, 30], [0.6, 64, 52], [0.86, 48, 38]].flatMap(([f, w, h], i) => [...dome(v.W * f! + w! / 2, y - h! + (i % 2) * 10, w! * 0.4, C.white, i === 1 || i === 3), R(v.W * f!, y - h! + (i % 2) * 10, w!, h!, C.cream), P(arches(v.W * f! + w! / 2 - 7, y + (i % 2) * 10, 1, 0, 14, h! * 0.62), C.glass)]), ...palm(v.W * 0.4, y + 14, 92, -6), ...palm(v.W * 0.82, y + 16, 108, 6), ...water(l, v.N - 40, v.N, C.w2, 10)]; },
  near: (v, l) => [...land(l, v.N, v.H, C.g2, { amp: 6, len: 380, line: 'near' }), ...wheat(v.W * 0.08, v.N + 84, 92, 96, 12), ...wheat(v.W * 0.93, v.N + 88, 82, 104, 11), tufts(l, v.N + 40, v.H, 12)],
};
const samalut: Scene = {
  ...VALLEY, sun: [0.2, 0.16, 32], clouds: [[0.46, 0.12, 0.8]],
  far: (v, l) => { const x = v.W * 0.72, y = v.Y - 104; return [...palm(x - 48, y + 6, 40, -3, 'mid', false), R(x - 34, y - 28, 60, 34, C.cream), P(`M${n(x - 34)} ${n(y - 28)}L${n(x - 4)} ${n(y - 44)}L${n(x + 26)} ${n(y - 28)}Z`, C.peach), R(x + 26, y - 56, 18, 62, C.cream), P(`M${n(x + 23)} ${n(y - 56)}L${n(x + 35)} ${n(y - 72)}L${n(x + 47)} ${n(y - 56)}Z`, C.peach), L(`M${n(x + 35)} ${n(y - 72)}v-14M${n(x + 30)} ${n(y - 81)}h10`), P(arches(x - 12, y + 6, 1, 0, 14, 22) + cells(x + 31, y - 46, 1, 1, 0, 0, 8, 12), C.glass), ...cliff(l, v.Y + 30, 136, C.s1, C.s3, 4), dots(Array.from({ length: 14 }, (_, i): [number, number] => [v.W * (0.06 + 0.068 * i), v.Y - 40 - 26 * Math.abs(Math.sin(i * 2.1))]), C.s3, 7)]; },
  mid: (v, l) => [...water(l, v.Y + 28, v.N, C.w2, 14), hedge({ x0: l.x0, x1: v.W * 0.44 }, v.Y + 30, 18, C.g2, 4), ...felucca(v.W * 0.22, v.N - 22, 1.05), ...felucca(v.W * 0.84, v.M + 28, 0.66, -1)],
  near: (v, l) => [...land(l, v.N, v.H, C.g2, { amp: 7, len: 400, at: 0.3, line: 'near' }), ...reeds(v.W * 0.08, v.N + 48, 7, 98, 62), ...palm(v.W * 0.93, v.N + 60, 216, -14, 'near'), tufts(l, v.N + 40, v.H, 14)],
};
const minya: Scene = {
  ...WARM, clouds: [[0.26, 0.14, 0.9], [0.78, 0.18, 0.7]], sun: [0.52, 0.12, 30],
  far: (v, l) => [...cliff(l, v.Y + 26, 158, C.s1, C.s3, 11), P(`M${n(l.x0)} ${n(v.Y - 38)}H${n(l.x1)}V${n(v.Y - 30)}H${n(l.x0)}Z`, C.s2, 'none'), P(arches(v.W * 0.1, v.Y - 38, 9, v.W * 0.092, 13, 24), C.s4, 'mid', 1.6), ink(`M${n(v.W * 0.5)} ${n(v.Y + 24)}L${n(v.W * 0.58)} ${n(v.Y - 32)}`, C.s2, 7)],
  mid: (v, l) => [...water(l, v.Y + 24, v.N, C.w2, 19), hedge(l, v.Y + 27, 13, C.g2, 6), ...felucca(v.W * 0.82, v.N - 20, 1.08, -1), ...felucca(v.W * 0.3, v.M + 26, 0.66)],
  near: (v, l) => [...land(l, v.N, v.H, C.cream), ...wall(l, v.N, 14, C.peach, 'near'), ink(`M${n(l.x0)} ${n(v.N + 60)}H${n(l.x1)}M${n(l.x0)} ${n(v.N + 112)}H${n(l.x1)}`, C.s2, 4), ...tree(v.W * 0.06, v.N + 44, 52, C.g3, 'near'), R(v.W * 0.06 - 26, v.N + 34, 52, 16, C.rose, 4, 'near'), ...lamp(v.W * 0.92, v.N + 34, 168), ...bench(v.W * 0.76, v.N + 42)],
};
const mallawi: Scene = {
  ...VALLEY, sun: [0.3, 0.16, 32], clouds: [[0.72, 0.14, 0.9]],
  far: (v, l) => [...land(l, v.Y - 2, v.M, C.s1, { amp: 4 }), hedge(l, v.Y + 10, 28, C.g2, 19), ...[0.36, 0.43, 0.5, 0.57].flatMap((f) => [R(v.W * f - 5, v.Y - 78, 10, 90, C.cream, 2), R(v.W * f - 9, v.Y - 86, 18, 9, C.s2, 2)]), R(v.W * 0.36 - 12, v.Y - 94, v.W * 0.07 + 24, 9, C.cream)],
  mid: (v, l) => { const ape = (x: number, y: number, s: number): Prim[] => { const X = (q: number) => n(x + q * s), Y = (q: number) => n(y + q * s); return [
    R(x - 34 * s, y - 14 * s, 68 * s, 14 * s, C.s3), P(`M${X(-24)} ${Y(-14)}C${X(-32)} ${Y(-44)} ${X(-28)} ${Y(-72)} ${X(-17)} ${Y(-82)}H${X(17)}C${X(28)} ${Y(-72)} ${X(32)} ${Y(-44)} ${X(24)} ${Y(-14)}Z`, C.s2), P(`M${X(-20)} ${Y(-92)}C${X(-22)} ${Y(-116)} ${X(22)} ${Y(-116)} ${X(20)} ${Y(-92)}C${X(24)} ${Y(-78)} ${X(10)} ${Y(-68)} ${X(0)} ${Y(-68)}C${X(-10)} ${Y(-68)} ${X(-24)} ${Y(-78)} ${X(-20)} ${Y(-92)}Z`, C.s1),
    P(`M${X(-11)} ${Y(-98)}C${X(-10)} ${Y(-106)} ${X(10)} ${Y(-106)} ${X(11)} ${Y(-98)}C${X(12)} ${Y(-90)} ${X(9)} ${Y(-74)} ${X(0)} ${Y(-74)}C${X(-9)} ${Y(-74)} ${X(-12)} ${Y(-90)} ${X(-11)} ${Y(-98)}Z`, C.s3, 'mid', 1.8), L(`M${X(-5)} ${Y(-97)}h.1M${X(5)} ${Y(-97)}h.1M${X(-2.4)} ${Y(-83)}h.1M${X(2.4)} ${Y(-83)}h.1`, 'mid', 3.2 * s), L(`M${X(-4)} ${Y(-78)}h${n(8 * s)}M${X(-15)} ${Y(-104)}l${n(-4 * s)} ${n(8 * s)}M${X(15)} ${Y(-104)}l${n(4 * s)} ${n(8 * s)}M${X(-17)} ${Y(-90)}l${n(-3 * s)} ${n(8 * s)}M${X(17)} ${Y(-90)}l${n(3 * s)} ${n(8 * s)}M${X(-13)} ${Y(-60)}V${Y(-26)}M${X(13)} ${Y(-60)}V${Y(-26)}M${X(-13)} ${Y(-26)}C${X(-22)} ${Y(-30)} ${X(-22)} ${Y(-16)} ${X(-12)} ${Y(-16)}M${X(13)} ${Y(-26)}C${X(22)} ${Y(-30)} ${X(22)} ${Y(-16)} ${X(12)} ${Y(-16)}`)]; };
    return [...land(l, v.Y + 8, v.N, C.s1, { amp: 4, line: 'mid' }), ...ape(v.W * 0.9, v.M + 24, 1.02), ...ape(v.W * 0.7, v.M + 34, 1.14), ...reeds(v.W * 0.1, v.N - 4, 13, 156, 128), ...reeds(v.W * 0.2, v.N + 2, 10, 124, 96)]; },
  near: (v, l) => [...land(l, v.N, v.H, C.g2, { amp: 6, len: 370, line: 'near' }), tufts(l, v.N + 24, v.H, 18), bush(v.W * 0.96, v.N + 62, 92, C.g3, 'near')],
};
const dairut: Scene = {
  ...VALLEY, clouds: [[0.3, 0.2, 1]], sun: [0.76, 0.16, 32],
  far: (v, l) => [hedge(l, v.Y + 4, 50, C.g1, 33), hedge(l, v.Y + 8, 30, C.g2, 44), ...palm(v.W * 0.13, v.Y + 8, 88, 5), ...palm(v.W * 0.87, v.Y + 8, 96, -6)],
  mid: (v, l) => { const gate = (x: number, y: number, k: number, a: number): Prim[] => { const w = k * a + 14; let gear = ''; for (let i = 0; i <= k; i++) gear += `M${n(x + 7 + i * a)} ${n(y - 44)}v-22`; return [R(x, y - 44, w, 46, C.peach), P(arches(x + 7 + a * 0.14, y + 2, k, a, a * 0.72, 32), C.w3), L(gear, 'mid', 3), R(x - 4, y - 72, w + 8, 8, C.cream), R(x - 4, y - 48, w + 8, 7, C.cream)]; };
    return [...water(l, v.Y + 4, v.N, C.w2, 22), ...[0.31, 0.68].flatMap((f) => [P(`M${n(v.W * f - 40)} ${n(v.Y + 44)}C${n(v.W * f - 34)} ${n(v.Y + 14)} ${n(v.W * f + 34)} ${n(v.Y + 14)} ${n(v.W * f + 40)} ${n(v.Y + 44)}Z`, C.g2), ...tree(v.W * f, v.Y + 32, 20)]),
      ...gate(l.x0 - 26, v.Y + 40, 4, 30), ...gate(v.W * 0.385, v.Y + 40, 3, 32), ...gate(v.W * 0.75, v.Y + 40, 4, 32), ink(`M${n(v.W * 0.44)} ${n(v.N - 38)}q12 -6 24 0t24 0M${n(v.W * 0.16)} ${n(v.N - 24)}q12 -6 24 0t24 0`, C.white, 2.4)]; },
  near: (v, l) => [...land(l, v.N, v.H, C.g2, { amp: 6, len: 400, line: 'near' }), ...tree(v.W * 0.95, v.N + 66, 54, C.g3, 'near'), ...reeds(v.W * 0.07, v.N + 48, 6, 82, 54), tufts(l, v.N + 40, v.H, 14)],
};
const asyut: Scene = {
  ...WARM, sun: [0.7, 0.14, 32], clouds: [[0.24, 0.24, 0.9]],
  far: (v, l) => [...mountain(l, v.Y + 10, 150, C.s1, 21), ...mountain(l, v.Y + 10, 92, C.s2, 33), hedge(l, v.Y + 12, 22, C.g2, 5), ...minaret(v.W * 0.34, v.Y + 10, 94, 9), ...house(v.W * 0.38, v.Y + 12, 40, 34, C.cream), ...house(v.W * 0.5, v.Y + 12, 34, 50, C.peach)],
  mid: (v, l) => { const y = v.M + 6; return [...water(l, v.Y + 10, v.N, C.w2, 25), R(l.x0, y - 30, span(l), 34, C.cream, 0), P(arches(l.x0 + 5, y + 4, 19, span(l) / 19, 13, 24), C.w3), R(l.x0, y - 36, span(l), 8, C.s2, 0), ...[0.12, 0.88].flatMap((f) => [R(v.W * f - 19, y - 66, 38, 70, C.peach), P(cells(v.W * f - 11, y - 56, 2, 1, 14, 0, 8, 12), C.glass), R(v.W * f - 23, y - 72, 46, 8, C.cream)]), ...felucca(v.W * 0.6, v.N - 10, 0.92)]; },
  near: (v, l) => [...land(l, v.N, v.H, C.g2, { amp: 5, line: 'near' }), ...tree(v.W * 0.05, v.N + 74, 58, C.g3, 'near'), ...tree(v.W * 0.97, v.N + 62, 50, C.g3, 'near'), dots([[v.W * 0.0, v.N - 6], [v.W * 0.08, v.N - 44], [v.W * 0.12, v.N - 4], [v.W * 0.92, v.N - 6], [v.W * 0.98, v.N - 38]], '#F0A193', 15), tufts(l, v.N + 44, v.H, 12)],
};
const tahta: Scene = {
  ...WARM, clouds: [[0.7, 0.2, 1]], sun: [0.18, 0.2, 34],
  far: (v, l) => [...cliff(l, v.Y + 16, 120, C.s1, C.s2, 31), hedge(l, v.Y + 18, 26, C.g2, 9)],
  mid: (v, l) => { const y = v.M + 16, loft = (x: number, h: number, w: number): Prim[] => [P(`M${n(x - w / 2)} ${n(y)}L${n(x - w * 0.4)} ${n(y - h)}H${n(x + w * 0.4)}L${n(x + w / 2)} ${n(y)}Z`, C.ochre), P(`M${n(x - w * 0.43)} ${n(y - h * 0.7)}L${n(x - w * 0.4)} ${n(y - h)}H${n(x + w * 0.4)}L${n(x + w * 0.43)} ${n(y - h * 0.7)}Z`, C.cream), dots(Array.from({ length: 8 }, (_, i): [number, number] => [x + ((i % 4) - 1.5) * w * 0.19, y - h * (i < 4 ? 0.92 : 0.79)]), C.bark, 5.5), P(cells(x - w * 0.4 - 1, y - h - 9, 4, 1, w * 0.24, 0, w * 0.13, 9), C.cream), L(`M${n(x - w * 0.5)} ${n(y - h * 0.34)}l${n(w * 0.12)} -9l${n(w * 0.12)} 9l${n(w * 0.12)} -9l${n(w * 0.13)} 9l${n(w * 0.13)} -9l${n(w * 0.12)} 9l${n(w * 0.12)} -9l${n(w * 0.12)} 9`)];
    return [...land(l, v.Y + 16, v.N, C.s1, { line: 'mid' }), ...house(v.W * 0.02, y, 78, 62, C.blue, { door: true, trim: C.white }), ...house(v.W * 0.72, y, 64, 80, C.rose, { door: true, trim: C.white }), ...loft(v.W * 0.32, 148, 56), ...loft(v.W * 0.62, 118, 50), ...house(v.W * 0.9, y, 60, 54, C.cream, { door: true, trim: C.coral }), ...palm(v.W * 0.46, y + 10, 140, 9), ...palm(v.W * 0.22, y + 8, 96, -6), ...rows(l, y + 26, v.N, [C.g2, C.g3, C.g1], v.W * 0.5)]; },
  near: (v, l) => [...land(l, v.N, v.H, C.g2, { amp: 5, line: 'near' }), pathway(v.W * 0.5, v.N + 3, v.H, 60, 170, -12), ...wheat(v.W * 0.08, v.N + 80, 84, 88, 11), ...wheat(v.W * 0.94, v.N + 84, 76, 94, 10), tufts({ x0: l.x0, x1: v.W * 0.3 }, v.N + 90, v.H, 5), tufts({ x0: v.W * 0.72, x1: l.x1 }, v.N + 90, v.H, 5)],
};
const sohag: Scene = {
  ...WARM, clouds: [[0.3, 0.16, 0.9]], sun: [0.52, 0.22, 34],
  far: (v, l) => [...mountain(l, v.Y + 20, 128, C.s1, 41), ...mountain(l, v.Y + 20, 78, C.s2, 52), hedge({ x0: l.x0, x1: v.W * 0.6 }, v.Y + 22, 24, C.g2, 9)],
  mid: (v, l) => { const x = v.W * 0.8, y = v.M + 34, X = (q: number) => n(x + q), Y = (q: number) => n(y + q); return [
    ...water(l, v.Y + 20, v.N, C.w2, 28), P(`M${n(v.W * 0.52)} ${n(v.N)}C${n(v.W * 0.56)} ${n(v.M + 12)} ${n(v.W * 0.72)} ${n(v.M + 4)} ${n(l.x1)} ${n(v.M)}V${n(v.N)}Z`, C.s1),
    R(x - 30, y - 20, 60, 20, C.s3), P(`M${X(-19)} ${Y(-20)}C${X(-15)} ${Y(-70)} ${X(-20)} ${Y(-96)} ${X(-23)} ${Y(-122)}C${X(-22)} ${Y(-136)} ${X(22)} ${Y(-136)} ${X(23)} ${Y(-122)}C${X(20)} ${Y(-96)} ${X(15)} ${Y(-70)} ${X(19)} ${Y(-20)}Z`, C.cream), P(`M${X(-21)} ${Y(-116)}C${X(-24)} ${Y(-172)} ${X(24)} ${Y(-172)} ${X(21)} ${Y(-116)}L${X(11)} ${Y(-118)}V${Y(-136)}H${X(-11)}V${Y(-118)}Z`, C.s3), O(x, y - 141, 13, C.cream, 'mid'), P(`M${X(-14)} ${Y(-158)}L${X(-17)} ${Y(-176)}H${X(17)}L${X(14)} ${Y(-158)}Z`, C.ochre), L(`M${X(-5)} ${Y(-142)}h.1M${X(5)} ${Y(-142)}h.1`, 'mid', 3), L(`M${X(-3)} ${Y(-135)}q3 2 6 0M${X(-14)} ${Y(-104)}q14 9 28 0M${X(-23)} ${Y(-116)}V${Y(-62)}M${X(23)} ${Y(-116)}C${X(26)} ${Y(-92)} ${X(12)} ${Y(-88)} ${X(4)} ${Y(-92)}M${X(-14)} ${Y(-36)}h28`),
    ...felucca(v.W * 0.24, v.N - 24, 1.05), ...palm(v.W * 0.95, y + 4, 126, 6)]; },
  near: (v, l) => { const y = v.N - 58; return [...land(l, v.N, v.H, C.s1, { amp: 6, len: 420, line: 'near' }), L(`M${n(v.W * 0.02)} ${n(v.N + 46)}V${n(y - 10)}M${n(v.W * 0.36)} ${n(v.N + 50)}V${n(y - 10)}M${n(v.W * 0.02)} ${n(y)}Q${n(v.W * 0.19)} ${n(y + 14)} ${n(v.W * 0.36)} ${n(y)}`, 'near', 3.4), ...[0.05, 0.21].flatMap((f, i) => { const x = v.W * f, w = v.W * 0.125, a = i ? C.blue : C.coral; return [P(`M${n(x)} ${n(y + 6)}Q${n(x + w / 2)} ${n(y + 10)} ${n(x + w)} ${n(y + 7)}V${n(y + 66)}Q${n(x + w / 2)} ${n(y + 70)} ${n(x)} ${n(y + 66)}Z`, a, 'near'), ink(`M${n(x + 4)} ${n(y + 24)}h${n(w - 8)}M${n(x + 4)} ${n(y + 38)}h${n(w - 8)}M${n(x + 4)} ${n(y + 52)}h${n(w - 8)}`, i ? C.white : C.yellow, 5)]; }), tufts({ x0: v.W * 0.62, x1: l.x1 }, v.N + 30, v.H, 8, C.s4), bush(v.W * 0.95, v.N + 50, 88, C.g3, 'near')]; },
};
const qena: Scene = {
  ...WARM, sun: [0.84, 0.18, 34], clouds: [[0.22, 0.18, 0.8]],
  far: (v, l) => [...goldenHills(l, v.Y + 30, 74)],
  mid: (v, l) => { const x = v.W * 0.5, y = v.M + 26, w = 292, top = y - 150; return [...land(l, v.Y + 26, v.N, C.s1, { line: 'mid' }), ...palm(v.W * 0.03, y + 8, 128, -4), ...palm(v.W * 0.97, y + 8, 146, 6), P(`M${n(x - w / 2)} ${n(y)}L${n(x - w / 2 + 9)} ${n(top + 14)}H${n(x + w / 2 - 9)}L${n(x + w / 2)} ${n(y)}Z`, C.s2), P(`M${n(x - w / 2 + 2)} ${n(top - 8)}C${n(x - w / 2 + 8)} ${n(top)} ${n(x - w / 2 + 9)} ${n(top + 8)} ${n(x - w / 2 + 9)} ${n(top + 16)}H${n(x + w / 2 - 9)}C${n(x + w / 2 - 9)} ${n(top + 8)} ${n(x + w / 2 - 8)} ${n(top)} ${n(x + w / 2 - 2)} ${n(top - 8)}Z`, C.s3), R(x - w / 2 + 22, top + 30, w - 44, y - top - 30, '#C7BFA8', 0), O(x, top + 5, 7, C.coral, 'mid'), L(`M${n(x - 9)} ${n(top + 5)}C${n(x - 18)} ${n(top - 3)} ${n(x - 28)} ${n(top + 1)} ${n(x - 36)} ${n(top + 7)}M${n(x + 9)} ${n(top + 5)}C${n(x + 18)} ${n(top - 3)} ${n(x + 28)} ${n(top + 1)} ${n(x + 36)} ${n(top + 7)}`),
    ...[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].flatMap((i) => { const cx = x + i * 44; return [P(`M${n(cx - 11)} ${n(y)}L${n(cx - 9)} ${n(y - 76)}H${n(cx + 9)}L${n(cx + 11)} ${n(y)}Z`, C.s1), R(cx - 13, y - 104, 26, 28, C.cream, 3), R(cx - 15, y - 118, 30, 14, C.s2, 2), P(`M${n(cx - 6)} ${n(y - 98)}C${n(cx - 7)} ${n(y - 86)} ${n(cx - 4)} ${n(y - 80)} ${n(cx)} ${n(y - 80)}C${n(cx + 4)} ${n(y - 80)} ${n(cx + 7)} ${n(y - 86)} ${n(cx + 6)} ${n(y - 98)}Z`, C.s1, 'mid', 1.6), L(`M${n(cx - 2.6)} ${n(y - 92)}h.1M${n(cx + 2.6)} ${n(y - 92)}h.1M${n(cx - 10)} ${n(y - 100)}V${n(y - 82)}M${n(cx + 10)} ${n(y - 100)}V${n(y - 82)}`, 'mid', 1.8)]; }), ...[-2, -1, 1, 2].map((i) => R(x + i * 44 - 13, y - 44, 26, 44, C.s2, 0))]; },
  near: (v, l) => [...land(l, v.N, v.H, C.s1, { amp: 5, line: 'near' }), ...[0.06, 0.94].flatMap((f, j) => { const x = v.W * f, y = v.N + 44; return [L(`M${n(x - 40)} ${n(y)}v32M${n(x + 40)} ${n(y)}v32`, 'near', 4), jar(x - 24, y, 0.96), jar(x + 24, y, 0.96, C.peach), jar(x, y, 1.12, j ? C.peach : C.brick), R(x - 50, y - 5, 100, 11, C.trunk, 4, 'near')]; }), tufts(l, v.N + 60, v.H, 8, C.s4)],
};
const luxor: Scene = {
  sky: '#DDEDF4', low: '#FEEFD8', sun: [0.5, 0.36, 40], clouds: [[0.88, 0.42, 0.6]],
  far: (v, l) => [...balloon(v.W * 0.2, v.Y * 0.32, 34, C.coral, C.yellow), ...balloon(v.W * 0.78, v.Y * 0.22, 26, C.blue, C.white), ...balloon(v.W * 0.42, v.Y * 0.14, 17, C.pink, C.white), ...mountain(l, v.Y + 24, 112, C.s1, 61), ...mountain(l, v.Y + 24, 62, C.s2, 72)],
  mid: (v, l) => { const y = v.M + 26, x = v.W * 0.56; return [...land(l, v.Y + 22, v.N, C.s1, { line: 'mid' }),
    P(`M${n(l.x0 - 30)} ${n(y)}L${n(l.x0 - 18)} ${n(y - 162)}H${n(v.W * 0.2)}L${n(v.W * 0.23)} ${n(y)}Z`, C.s2), P(`M${n(l.x0 - 20)} ${n(y - 162)}L${n(l.x0 - 26)} ${n(y - 176)}H${n(v.W * 0.2 + 9)}C${n(v.W * 0.2 + 1)} ${n(y - 172)} ${n(v.W * 0.2)} ${n(y - 168)} ${n(v.W * 0.2)} ${n(y - 162)}Z`, C.s3), L(`M${n(v.W * 0.04)} ${n(y - 126)}h36M${n(v.W * 0.03)} ${n(y - 96)}h44M${n(v.W * 0.04)} ${n(y - 66)}h40`),
    P(`M${n(v.W * 0.31 - 10)} ${n(y)}L${n(v.W * 0.31 - 6)} ${n(y - 178)}L${n(v.W * 0.31)} ${n(y - 194)}L${n(v.W * 0.31 + 6)} ${n(y - 178)}L${n(v.W * 0.31 + 10)} ${n(y)}Z`, C.rose), L(`M${n(v.W * 0.31)} ${n(y - 160)}v14M${n(v.W * 0.31)} ${n(y - 134)}v10M${n(v.W * 0.31)} ${n(y - 112)}v16`), R(v.W * 0.31 - 15, y - 10, 30, 10, C.s3),
    ...[0, 1, 2, 3, 4].flatMap((i) => lotusColumn(x + i * 42, y, 126, 26)), R(x - 22, y - 142, 42 * 4 + 44, 17, C.s2), L(`M${n(x - 22)} ${n(y - 134)}h${42 * 4 + 44}`), ...palm(v.W * 0.46, y + 14, 92, -5)]; },
  near: (v, l) => [...land(l, v.N, v.H, C.cream, { line: 'near' }), pathway(v.W * 0.5, v.N + 1, v.H, 120, 250, 0, C.s1), ink(`M${n(v.W * 0.34)} ${n(v.N + 34)}H${n(v.W * 0.66)}M${n(v.W * 0.29)} ${n(v.N + 84)}H${n(v.W * 0.71)}`, C.s2, 4), ...[0.13, 0.87].flatMap((f, i) => { const x = v.W * f, y = v.N + 66, beast = sphinx(x, y - 15, 0.62); return [R(x - 52, y - 16, 104, 18, C.s2, 3, 'near'), ...(i ? beast : mirror(beast, x * 2))]; })],
};
const aswan: Scene = {
  sky: '#D6ECF5', low: '#FEF3DE', sun: [0.76, 0.16, 36], clouds: [[0.24, 0.12, 0.8]],
  far: (v, l) => { const x = v.W * 0.3, y = v.Y - 92; return [...dome(x, y - 14, 12, C.cream), R(x - 15, y - 16, 30, 22, C.cream), P(arches(x - 5, y + 6, 1, 0, 10, 15), C.s4), P(`M${n(l.x0)} ${n(v.Y + 16)}V${n(v.Y - 44)}C${n(v.W * 0.1)} ${n(v.Y - 76)} ${n(v.W * 0.2)} ${n(v.Y - 96)} ${n(v.W * 0.32)} ${n(v.Y - 90)}C${n(v.W * 0.5)} ${n(v.Y - 74)} ${n(v.W * 0.62)} ${n(v.Y - 22)} ${n(v.W * 0.84)} ${n(v.Y - 26)}C${n(v.W * 0.94)} ${n(v.Y - 26)} ${n(v.W)} ${n(v.Y - 36)} ${n(l.x1)} ${n(v.Y - 40)}V${n(v.Y + 16)}Z`, C.s2, 'none'), ink(`M${n(v.W * 0.32)} ${n(v.Y - 82)}C${n(v.W * 0.3)} ${n(v.Y - 50)} ${n(v.W * 0.44)} ${n(v.Y - 34)} ${n(v.W * 0.4)} ${n(v.Y + 12)}`, C.s1, 5), hedge(l, v.Y + 18, 16, C.g2, 4)]; },
  mid: (v, l) => { const rock = (x: number, y: number, s: number): Prim => P(`M${n(x - 34 * s)} ${n(y)}C${n(x - 40 * s)} ${n(y - 18 * s)} ${n(x - 22 * s)} ${n(y - 30 * s)} ${n(x - 10 * s)} ${n(y - 26 * s)}C${n(x - 4 * s)} ${n(y - 40 * s)} ${n(x + 20 * s)} ${n(y - 38 * s)} ${n(x + 24 * s)} ${n(y - 22 * s)}C${n(x + 38 * s)} ${n(y - 20 * s)} ${n(x + 40 * s)} ${n(y - 6 * s)} ${n(x + 36 * s)} ${n(y)}Z`, C.rose);
    return [...water(l, v.Y + 16, v.N + 8, C.w2, 31), P(`M${n(v.W * 0.52)} ${n(v.M + 4)}C${n(v.W * 0.58)} ${n(v.M - 16)} ${n(v.W * 0.9)} ${n(v.M - 18)} ${n(l.x1 + 6)} ${n(v.M)}V${n(v.M + 8)}C${n(v.W * 0.8)} ${n(v.M + 14)} ${n(v.W * 0.6)} ${n(v.M + 12)} ${n(v.W * 0.52)} ${n(v.M + 4)}Z`, C.g2), ...palm(v.W * 0.72, v.M - 6, 112, -8), ...palm(v.W * 0.84, v.M - 6, 134, 8), ...palm(v.W * 0.94, v.M - 4, 98, 4), bush(v.W * 0.64, v.M - 3, 46, C.g3), rock(v.W * 0.55, v.M + 12, 0.7), rock(v.W * 0.97, v.M + 16, 0.8), ...felucca(v.W * 0.14, v.M + 4, 0.62), ...felucca(v.W * 0.8, v.N - 6, 1.06, -1), ...felucca(v.W * 0.36, v.M + 48, 0.86), rock(v.W * 0.1, v.N + 6, 1)]; },
  near: (v, l) => { const x = v.W * 0.03, y = v.N + 62; let tri = ''; for (let i = 0; i < 6; i++) tri += `M${n(x + 6 + i * 17)} ${n(y - 58)}l8 -12l8 12Z`; return [...land(l, v.N, v.H, C.s1, { amp: 8, len: 460, at: 0.1, line: 'near' }), P(`M${n(x)} ${n(y)}V${n(y - 84)}C${n(x)} ${n(y - 122)} ${n(x + 56)} ${n(y - 122)} ${n(x + 56)} ${n(y - 84)}H${n(x + 112)}V${n(y)}Z`, C.blue, 'near'), P(tri, C.yellow, 'none'), ink(`M${n(x + 3)} ${n(y - 52)}h106`, C.white, 5), P(arches(x + 18, y, 1, 0, 24, 44), C.coral, 'near'), P(cells(x + 72, y - 40, 1, 1, 0, 0, 20, 22), C.white, 'near'), ...blooms(v.W * 0.93, v.N + 60, 54, 4, 60, [C.pink, C.coral]), tufts({ x0: v.W * 0.4, x1: l.x1 }, v.N + 50, v.H, 6, C.s4)]; },
};
export const SOUTH: Record<string, Scene> = {
  'm-1': giza, 'm-2': ayat, 'm-3': wasta, 'm-4': beniSuef, 'm-5': maghagha, 'm-6': beniMazar, 'm-7': samalut, 'm-8': minya,
  'd-1': mallawi, 'd-2': dairut, 'd-3': asyut, 'd-4': tahta, 'd-5': sohag, 'd-6': qena, 'd-7': luxor, aswan,
};
