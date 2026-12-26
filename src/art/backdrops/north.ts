/** From Alexandria to Cairo: 12 stations, each with something true of the place. */
import type { Prim } from '../../shapes/prims';
import { n } from '../draw';
import type { Scene } from './scene';
import { arches, bench, blooms, bush, C, cells, cloud, dome, dots, felucca, flats, hedge, house, ink, L, lamp, land, minaret, O, P, palm, R, reeds, rows, skyline, sprinkle, teeth, tree, tufts, wall, water, type Layer } from './kit';

const SEA = { sky: '#D4ECF6', low: '#EAF6FA' }, DELTA = { sky: '#D9EFF4', low: '#F1F8EE' };
const span = (l: Layer): number => l.x1 - l.x0;
const chimney = (x: number, y: number, h: number): Prim[] => [P(`M${n(x - 8)} ${n(y)}L${n(x - 5)} ${n(y - h)}H${n(x + 5)}L${n(x + 8)} ${n(y)}Z`, C.brick), R(x - 6.5, y - h - 4, 13, 7, C.cream), cloud(x + 26, y - h - 14, 0.42)];
const skiff = (x: number, y: number, s: number, fill: string): Prim[] => [
  P(`M${n(x - 30 * s)} ${n(y - 10 * s)}C${n(x - 12 * s)} ${n(y - 4 * s)} ${n(x + 12 * s)} ${n(y - 4 * s)} ${n(x + 32 * s)} ${n(y - 13 * s)}L${n(x + 22 * s)} ${n(y + 5 * s)}H${n(x - 20 * s)}Z`, fill), L(`M${n(x)} ${n(y - 7 * s)}V${n(y - 44 * s)}L${n(x + 22 * s)} ${n(y - 10 * s)}`, 'mid'), ink(`M${n(x - 24 * s)} ${n(y + 9 * s)}h${n(44 * s)}`, C.white)];
const pigeonTower = (x: number, y: number, w: number, h: number): Prim[] => {
  const holes: [number, number][] = []; let perch = '';
  for (let r = 0; r < 5; r++) for (let c = -1; c <= 1; c++) { const px = x + c * w * (0.27 - r * 0.028), py = y - h * (0.3 + r * 0.12); holes.push([px, py]); perch += `M${n(px - 5)} ${n(py + 6)}h10`; }
  return [P(`M${n(x - w / 2)} ${n(y)}C${n(x - w * 0.47)} ${n(y - h * 0.5)} ${n(x - w * 0.34)} ${n(y - h * 0.98)} ${n(x)} ${n(y - h)}C${n(x + w * 0.34)} ${n(y - h * 0.98)} ${n(x + w * 0.47)} ${n(y - h * 0.5)} ${n(x + w / 2)} ${n(y)}Z`, C.peach), dots(holes, C.bark, 6), ink(perch, C.trunk, 1.8), P(`M${n(x - 8)} ${n(y)}v-16c0 -9 16 -9 16 0v16Z`, C.bark)];
};
const bow = (x: number, y: number, w: number, h: number): Prim[] => {
  let hang = ''; for (let i = 1; i < 8; i++) { const k = i / 8, xx = x + w * k; hang += `M${n(xx)} ${n(y)}V${n(y - h * 4 * k * (1 - k))}`; }
  return [L(hang, 'mid', 1.6), L(`M${n(x)} ${n(y)}Q${n(x + w / 2)} ${n(y - h * 2)} ${n(x + w)} ${n(y)}`, 'mid', 5), ink(`M${n(x)} ${n(y)}Q${n(x + w / 2)} ${n(y - h * 2)} ${n(x + w)} ${n(y)}`, C.cream, 2)];
};
const piers = (l: Layer, y: number, h: number, k: number, w: number): Prim[] => Array.from({ length: k }, (_, i) => R(l.x0 + (span(l) * (i + 0.5)) / k - w / 2, y, w, h, C.cream));
const buffalo = (x: number, y: number): Prim[] => [
  P(`M${x - 42} ${y - 6}C${x - 46} ${y - 32} ${x - 36} ${y - 42} ${x - 18} ${y - 42}L${x + 16} ${y - 42}C${x + 24} ${y - 44} ${x + 30} ${y - 50} ${x + 40} ${y - 49}C${x + 50} ${y - 48} ${x + 58} ${y - 38} ${x + 57} ${y - 31}C${x + 55} ${y - 25} ${x + 48} ${y - 25} ${x + 40} ${y - 26}C${x + 36} ${y - 16} ${x + 34} ${y - 8} ${x + 34} ${y}H${x + 24}L${x + 21} ${y - 14}H${x - 18}L${x - 20} ${y}H${x - 30}L${x - 33} ${y - 12}C${x - 36} ${y - 4} ${x - 42} ${y} ${x - 42} ${y - 6}Z`, '#BECBD2'),
  L(`M${x + 38} ${y - 49}C${x + 30} ${y - 60} ${x + 18} ${y - 58} ${x + 18} ${y - 48}M${x + 46} ${y - 38}h.1`, 'mid', 3.4)];

const alexandria: Scene = {
  ...SEA, sun: [0.2, 0.3, 34], clouds: [[0.68, 0.26, 1], [0.3, 0.52, 0.7]],
  far: (v, l) => { const x = v.W * 0.7, y = v.Y; return [
    skyline(l.x0, v.W * 0.36, y + 2, 16, 44, C.far2, 3), ...water(l, y, v.N, C.w2, 4),
    P(`M${n(x - 104)} ${n(y + 12)}C${n(x - 90)} ${n(y - 6)} ${n(x + 90)} ${n(y - 8)} ${n(x + 112)} ${n(y + 12)}Z`, C.s2), R(x - 78, y - 36, 156, 38, C.cream), teeth(x - 78, y - 36, 156, 14, C.cream),
    R(x - 36, y - 96, 72, 62, C.cream), teeth(x - 36, y - 96, 72, 7, C.cream), ...[-42, 26].flatMap((d) => [R(x + d, y - 104, 16, 70, C.ochre, 7)]), P(arches(x - 60, y, 6, 21, 11, 18) + arches(x - 9, y - 40, 1, 0, 18, 28), C.glass), P(cells(x - 24, y - 84, 3, 1, 20, 0, 7, 11), C.glass),
  ]; },
  mid: (v) => [...skiff(v.W * 0.2, v.M + 14, 1.05, C.coral), ...skiff(v.W * 0.86, v.M + 46, 1.25, C.blue)],
  near: (v, l) => [...land(l, v.N, v.H, C.s1), ...wall(l, v.N, 26, C.cream, 'near'), P(arches(l.x0 + 10, v.N, 13, span(l) / 13, 16, 17), C.w2, 'near'), R(l.x0, v.N - 32, span(l), 8, C.white, 0, 'near'), ink(`M${n(l.x0)} ${n(v.N + 34)}H${n(l.x1)}M${n(l.x0)} ${n(v.N + 84)}H${n(l.x1)}`, C.s2, 3), ...lamp(v.W * 0.07, v.N + 26, 176), ...lamp(v.W * 0.95, v.N + 26, 176), ...bench(v.W * 0.8, v.N + 42)],
};
const sidiGaber: Scene = {
  ...SEA, sun: [0.8, 0.22, 30], clouds: [[0.3, 0.2, 0.9], [0.66, 0.4, 0.6]],
  far: (v, l) => [...water(l, v.M - 34, v.M, C.w3, 2), ...flats(l.x0 - 6, v.M, 78, 176, C.peach, 3, 6), ...flats(v.W * 0.2, v.M, 62, 214, C.cream, 2, 7), ...flats(v.W * 0.38, v.M, 72, 138, C.pale, 3, 4), ...flats(v.W * 0.74, v.M, 66, 158, C.rose, 2, 5), ...flats(v.W * 0.92, v.M, 76, 204, C.cream, 3, 7)],
  mid: (v, l) => { const x = v.W * 0.2, y = v.M + 62; return [
    ...land(l, v.M, v.N, C.s1, { line: 'mid' }), ...tree(v.W * 0.92, v.M + 26, 26), ...tree(v.W * 0.05, v.M + 24, 22), L(`M${n(l.x0)} ${n(y - 112)}H${n(l.x1)}M${n(x + 70)} ${n(y - 78)}l14 -17l14 17`, 'mid', 2), L(`M${n(l.x0)} ${n(y + 3)}H${n(l.x1)}M${n(l.x0)} ${n(y + 10)}H${n(l.x1)}`),
    ...[28, 48, 168, 188].map((d) => O(x + d, y - 5, 8, C.pale, 'mid')), R(x, y - 68, 216, 60, C.blue, 12), R(x + 1, y - 32, 214, 12, C.cream, 0), R(x + 10, y - 77, 196, 9, C.cream, 4), P(cells(x + 12, y - 60, 6, 1, 33, 0, 25, 22), C.white), P(cells(x + 92, y - 60, 1, 1, 0, 0, 30, 50), C.pale)]; },
  near: (v, l) => [...land(l, v.N, v.H, C.cream, { line: 'near' }), dots(Array.from({ length: 24 }, (_, i): [number, number] => [l.x0 + (i + 0.5) * (span(l) / 24), v.N + 14]), C.yellow, 9), L(`M${n(v.W * 0.9)} ${n(v.N + 46)}V${n(v.N - 92)}`, 'near', 5), O(v.W * 0.9, v.N - 104, 21, C.white, 'near'), L(`M${n(v.W * 0.9)} ${n(v.N - 104)}v-12M${n(v.W * 0.9)} ${n(v.N - 104)}h9`, 'near', 2.6), ...bench(v.W * 0.16, v.N + 48)],
};
const kafrElDawwar: Scene = {
  ...DELTA, clouds: [[0.24, 0.24, 1], [0.8, 0.14, 0.7]],
  far: (v, l) => { const x = v.W * 0.36, y = v.M; let saw = `M${n(x)} ${n(y)}V${n(y - 66)}`; for (let i = 0; i < 6; i++) saw += `V${n(y - 104)}L${n(x + (i + 1) * 42)} ${n(y - 66)}`; return [
    hedge(l, v.M, 40, C.g2, 5), ...chimney(x + 34, y - 60, 150), ...chimney(x + 206, y - 60, 112), P(`${saw}V${n(y)}Z`, C.rose), P(cells(x + 14, y - 46, 6, 1, 41, 0, 24, 20), C.glass), ...house(v.W * 0.08, y, 78, 58, C.cream, { door: true })]; },
  mid: (v, l) => [...land(l, v.M, v.N, C.g1, { line: 'mid' }), ...[0, 1, 2].flatMap((r) => { const y = v.M + 30 + r * 36, w = 40 + r * 10, k = 9 - r; return Array.from({ length: k }, (_, i) => l.x0 + ((i + 0.5) * span(l)) / k).flatMap((x, i) => [bush(x, y, w, C.g3), dots([[x - w * 0.22, y - w * 0.2], [x + w * 0.02, y - w * 0.34], [x + w * 0.24, y - w * 0.17 - (i % 2) * 3]], C.white, 6 + r)]); })],
  near: (v, l) => [...land(l, v.N, v.H, C.w2, { line: 'near' }), ink(`M${n(v.W * 0.2)} ${n(v.N + 18)}h34M${n(v.W * 0.62)} ${n(v.N + 26)}h44`, C.white), ...land(l, v.N + 44, v.H, C.g2, { amp: 5, len: 340, line: 'near' }), ...reeds(v.W * 0.08, v.N + 60, 7, 104, 60), ...reeds(v.W * 0.93, v.N + 62, 6, 90, 52), tufts(l, v.N + 72, v.H, 12)],
};
const damanhour: Scene = {
  ...DELTA, sun: [0.76, 0.2, 34], clouds: [[0.26, 0.22, 1], [0.56, 0.42, 0.6]],
  far: (v, l) => [hedge(l, v.Y + 34, 34, C.g2, 9), ...house(v.W * 0.58, v.Y + 34, 44, 34, C.cream), ...house(v.W * 0.7, v.Y + 34, 36, 48, C.peach), ...minaret(v.W * 0.84, v.Y + 34, 96, 9), ...palm(v.W * 0.5, v.Y + 34, 84, -6), ...palm(v.W * 0.95, v.Y + 34, 70, 6)],
  mid: (v, l) => { const x = v.W * 0.8, y = v.N - 20; return [
    ...rows(l, v.Y + 32, v.N, [C.g2, '#EDEDB6', C.g1, C.g3, '#F4EDC4'], v.W * 0.4), { k: 'circle', cx: n(x), cy: n(y), r: 38, stroke: C.line, sw: 11 }, { k: 'circle', cx: n(x), cy: n(y), r: 38, stroke: C.trunk, sw: 7 },
    ink(Array.from({ length: 3 }, (_, i) => { const a = (i * Math.PI) / 3 + 0.3, cx = Math.cos(a) * 36, cy = Math.sin(a) * 36; return `M${n(x - cx)} ${n(y - cy)}L${n(x + cx)} ${n(y + cy)}`; }).join(''), C.trunk, 5), ...Array.from({ length: 9 }, (_, i) => { const a = (i * Math.PI * 2) / 9; return P(`M${n(x + Math.cos(a) * 40 - 5)} ${n(y + Math.sin(a) * 40 - 6)}h10l-2 12h-6Z`, C.brick, 'mid', 1.6); }), O(x, y, 7, C.bark, 'mid')]; },
  near: (v, l) => [...water(l, v.N, v.N + 48, C.w2, 3), ...land(l, v.N + 44, v.H, C.g2, { amp: 6, len: 380, line: 'near' }), ...palm(v.W * 0.1, v.N + 74, 236, 16, 'near'), ...reeds(v.W * 0.92, v.N + 62, 6, 84, 50), tufts(l, v.N + 74, v.H, 14)],
};
const itay: Scene = {
  ...DELTA, clouds: [[0.2, 0.16, 0.9], [0.62, 0.3, 0.8]], sun: [0.86, 0.12, 28],
  far: (v, l) => [...land(l, v.Y + 16, v.M + 10, C.g1), hedge(l, v.Y + 24, 36, C.g2, 14), ...palm(v.W * 0.3, v.Y + 28, 78, 6), ...palm(v.W * 0.38, v.Y + 28, 58, -4)],
  mid: (v, l) => [...land(l, v.M, v.N, C.g2, { line: 'mid' }), ...pigeonTower(v.W * 0.9, v.M + 26, 74, 150), ...pigeonTower(v.W * 0.7, v.M + 34, 88, 204), ...house(v.W * 0.42, v.M + 34, 56, 48, C.ochre, { door: true }), ...reeds(v.W * 0.14, v.M + 72, 15, 92, 150), dots([0.02, 0.09, 0.16, 0.23].map((f): [number, number] => [v.W * f, v.M + 24]), C.yellow, 9)],
  near: (v, l) => [...land(l, v.N, v.H, C.g2, { amp: 5, line: 'near' }), P(`M${n(v.W * 0.56)} ${n(v.N - 2)}C${n(v.W * 0.5)} ${n(v.N + 40)} ${n(v.W * 0.3)} ${n(v.N + 70)} ${n(v.W * 0.26)} ${n(v.H)}H${n(v.W * 0.72)}C${n(v.W * 0.64)} ${n(v.N + 80)} ${n(v.W * 0.7)} ${n(v.N + 30)} ${n(v.W * 0.66)} ${n(v.N - 1)}Z`, C.s1, 'none'), bush(v.W * 0.05, v.N + 60, 96, C.g3, 'near'), bush(v.W * 0.96, v.N + 76, 110, C.g3, 'near'), tufts(l, v.N + 30, v.H, 10)],
};
const kafrElZayat: Scene = {
  ...DELTA, sky: '#D4ECF3', clouds: [[0.72, 0.2, 1], [0.24, 0.36, 0.7]],
  far: (v, l) => [hedge(l, v.Y + 8, 40, C.g2, 4), ...chimney(v.W * 0.2, v.Y, 104), ...chimney(v.W * 0.29, v.Y, 82), ...[0.38, 0.48].map((f) => R(v.W * f, v.Y - 34, 32, 40, C.pale, 6)), ...minaret(v.W * 0.8, v.Y + 4, 92, 9), ...house(v.W * 0.86, v.Y + 6, 46, 40, C.peach)],
  mid: (v, l) => { const y = v.Y + 28, k = 12, dx = span(l) / k; let web = ''; for (let i = 0; i < k; i++) web += `M${n(l.x0 + i * dx)} ${n(y)}L${n(l.x0 + (i + 0.5) * dx)} ${n(y - 48)}L${n(l.x0 + (i + 1) * dx)} ${n(y)}`; return [
    ...water(l, v.Y + 6, v.N, C.w2, 8), ...piers(l, y + 6, 46, 4, 22), L(web, 'mid', 3), L(`M${n(l.x0)} ${n(y - 48)}H${n(l.x1)}`, 'mid', 4.5), R(l.x0, y - 3, span(l), 11, C.pale, 0), ...felucca(v.W * 0.8, v.N - 18, 1.02), ...skiff(v.W * 0.2, v.N - 30, 1.1, C.ochre)]; },
  near: (v, l) => [...land(l, v.N, v.H, C.g2, { amp: 7, len: 420, at: 0.2, line: 'near' }), ...tree(v.W * 0.06, v.N + 66, 56, C.g3, 'near'), ...reeds(v.W * 0.92, v.N + 36, 7, 88, 66), tufts(l, v.N + 40, v.H, 14)],
};
const tanta: Scene = {
  sky: '#DCEEF6', low: '#FDF5E6', clouds: [[0.18, 0.16, 0.8], [0.84, 0.26, 0.8]],
  far: (v, l) => [skyline(l.x0, l.x1, v.M, 60, 128, C.far, 11), skyline(l.x0, l.x1, v.M, 30, 74, C.far2, 24)],
  mid: (v, l) => { const x = v.W * 0.4, y = v.M + 14, s = v.W * 0.83; let awn = ''; for (let i = 0; i < 4; i++) awn += `M${n(s - 4 + i * 20)} ${n(y - 46)}h10v14c0 6 -10 6 -10 0Z`; return [
    ...minaret(x - 96, y, 214, 15), ...minaret(x + 96, y, 214, 15), ...dome(x - 50, y - 66, 22), ...dome(x + 50, y - 66, 22), ...dome(x, y - 74, 38), R(x - 84, y - 68, 168, 68, C.cream), R(x - 30, y - 80, 60, 80, C.cream), P(arches(x - 74, y, 2, 24, 15, 40) + arches(x + 34, y, 2, 24, 15, 40) + arches(x - 13, y, 1, 0, 26, 54), C.glass), L(`M${n(x - 84)} ${n(y - 58)}h54M${n(x + 30)} ${n(y - 58)}h54`),
    ...land(l, y, v.N, C.s1, { line: 'mid' }), R(s - 6, y - 92, 84, 92, C.peach), P(cells(s + 8, y - 82, 2, 1, 34, 0, 16, 20), C.glass), R(s, y - 32, 74, 32, C.white), R(s - 8, y - 48, 88, 15, C.white), P(awn, C.coral, 'none'), ...tree(v.W * 0.04, y + 30, 24)]; },
  near: (v, l) => [...land(l, v.N, v.H, C.cream, { line: 'near' }), ink(`M${n(v.W * 0.02)} ${n(v.H)}C${n(v.W * 0.1)} ${n(v.N + 34)} ${n(v.W * 0.9)} ${n(v.N + 34)} ${n(v.W * 0.98)} ${n(v.H)}M${n(v.W * 0.2)} ${n(v.H)}C${n(v.W * 0.28)} ${n(v.N + 76)} ${n(v.W * 0.72)} ${n(v.N + 76)} ${n(v.W * 0.8)} ${n(v.H)}`, C.s2, 4), ...lamp(v.W * 0.93, v.N + 40, 156), R(v.W * 0.05, v.N + 8, 56, 26, C.rose, 5, 'near'), bush(v.W * 0.05 + 28, v.N + 9, 62, C.g3, 'near')],
};
const birket: Scene = {
  ...DELTA, sun: [0.2, 0.18, 32], clouds: [[0.7, 0.24, 1]],
  far: (v, l) => [hedge(l, v.M, 46, C.g2, 21), ...house(v.W * 0.1, v.M, 60, 50, C.ochre, { door: true }), ...house(v.W * 0.27, v.M, 46, 72, C.cream), ...house(v.W * 0.56, v.M, 58, 46, C.peach, { door: true }), ...palm(v.W * 0.44, v.M, 116, 8), ...palm(v.W * 0.9, v.M, 132, -8), ...house(v.W * 0.74, v.M, 40, 60, C.ochre)],
  mid: (v, l) => [...land(l, v.M, v.N + 10, C.g1, { line: 'mid' }), ...buffalo(Math.round(v.W * 0.76), Math.round(v.M + 46)), P(`M${n(v.W * 0.02)} ${n(v.N - 26)}C${n(v.W * 0.06)} ${n(v.M + 34)} ${n(v.W * 0.5)} ${n(v.M + 32)} ${n(v.W * 0.72)} ${n(v.M + 58)}C${n(v.W * 0.98)} ${n(v.N - 40)} ${n(v.W * 0.9)} ${n(v.N + 4)} ${n(v.W * 0.56)} ${n(v.N + 2)}C${n(v.W * 0.3)} ${n(v.N)} ${n(v.W * 0.02)} ${n(v.N + 6)} ${n(v.W * 0.02)} ${n(v.N - 26)}Z`, C.w2), ink(`M${n(v.W * 0.2)} ${n(v.N - 34)}h40M${n(v.W * 0.46)} ${n(v.N - 18)}h52M${n(v.W * 0.34)} ${n(v.N - 52)}h30`, C.white), ...reeds(v.W * 0.09, v.N - 6, 6, 66, 40)],
  near: (v, l) => [...land(l, v.N + 14, v.H, C.g2, { amp: 7, len: 330, at: 0.4, line: 'near' }), ...reeds(v.W * 0.95, v.N + 48, 7, 112, 62), tufts(l, v.N + 40, v.H, 16), ...blooms(v.W * 0.1, v.N + 66, 54, 3, 48, [C.white, C.yellow])],
};
const quesna: Scene = {
  ...DELTA, clouds: [[0.3, 0.18, 1], [0.78, 0.32, 0.7]], sun: [0.66, 0.14, 26],
  far: (v, l) => [hedge(l, v.Y + 22, 30, C.g2, 31), ...[0.08, 0.34, 0.6].flatMap((f, i) => { const x = v.W * f, w = 96, y = v.Y + 24; return [P(`M${n(x)} ${n(y)}V${n(y - 44)}Q${n(x + w / 2)} ${n(y - 76)} ${n(x + w)} ${n(y - 44)}V${n(y)}Z`, i === 1 ? C.cream : C.pale), R(x, y - 34, w, 9, i === 1 ? C.coral : C.blue, 0), P(cells(x + 12, y - 20, 3, 1, 28, 0, 16, 20), C.white)]; }), ...minaret(v.W * 0.94, v.Y + 24, 88, 9)],
  mid: (v, l) => [...land(l, v.Y + 22, v.N, C.g1, { line: 'mid' }), ...[0, 1, 2].flatMap((r) => { const y = v.Y + 76 + r * 52, k = 8 - r * 1, size = 17 + r * 6; return Array.from({ length: k }, (_, i) => l.x0 + ((i + (r % 2 ? 0.15 : 0.5)) * span(l)) / (k - 0.3)).filter((x) => Math.abs(x - v.W * 0.5) > v.W * (0.1 + r * 0.03)).flatMap((x) => [...tree(x, y, size), dots([[x - size * 0.4, y - size * 1.5], [x + size * 0.35, y - size * 1.7], [x, y - size * 2.25], [x + size * 0.1, y - size * 1.25]], C.coral, 5 + r)]); })],
  near: (v, l) => [...land(l, v.N, v.H, C.g2, { amp: 5, line: 'near' }), L(`M${n(v.W * 0.86)} ${n(v.N + 54)}l16 -150M${n(v.W * 0.93)} ${n(v.N + 54)}l8 -150M${n(v.W * 0.866)} ${n(v.N + 26)}h28M${n(v.W * 0.875)} ${n(v.N - 6)}h27M${n(v.W * 0.884)} ${n(v.N - 38)}h26M${n(v.W * 0.893)} ${n(v.N - 70)}h24`, 'near', 4), tufts(l, v.N + 26, v.H, 16), sprinkle(l, v.N + 24, v.H - 10, 16, C.white, 6, 5)],
};
const banha: Scene = {
  ...DELTA, sun: [0.16, 0.2, 32], clouds: [[0.6, 0.18, 1.05], [0.88, 0.36, 0.6]],
  far: (v, l) => [skyline(l.x0, l.x1, v.Y + 8, 20, 62, C.far2, 41), ...minaret(v.W * 0.7, v.Y + 8, 100, 9), hedge(l, v.Y + 8, 26, C.g2, 8)],
  mid: (v, l) => { const y = v.Y + 34, w = span(l) / 3; return [...water(l, v.Y + 6, v.N, C.w2, 12), ...piers(l, y + 6, 48, 3, 24), ...[-0.5, 0.5, 1.5, 2.5].flatMap((i) => bow(l.x0 + i * w, y, w, 46)), R(l.x0, y - 3, span(l), 12, C.cream, 0), ...felucca(v.W * 0.2, v.N - 16, 0.98), ...skiff(v.W * 0.74, v.N - 34, 1, C.rose)]; },
  near: (v, l) => [...land(l, v.N, v.H, C.g2, { amp: 6, len: 400, line: 'near' }), ...[0, 1].flatMap((i) => { const x = v.W * 0.78 + i * 46, y = v.N + 62 + i * 12; return [L(`M${n(x - 14)} ${n(y)}v10M${n(x + 14)} ${n(y)}v10`, 'near', 3), R(x - 20, y - 24, 40, 24, i ? C.yellow : C.blue, 3, 'near'), R(x - 20, y - 46, 40, 22, i ? C.cream : C.yellow, 3, 'near'), R(x - 24, y - 53, 48, 8, C.white, 3, 'near'), L(`M${n(x - 7)} ${n(y - 7)}h14`, 'near', 3)]; }), ...tree(v.W * 0.07, v.N + 64, 50, C.g3, 'near'), dots([[v.W * 0.02, v.N - 40], [v.W * 0.1, v.N - 58], [v.W * 0.15, v.N - 18]], C.white, 10), tufts(l, v.N + 40, v.H, 12)],
};
const qalyub: Scene = {
  ...DELTA, clouds: [[0.22, 0.2, 0.9], [0.76, 0.16, 0.8]], sun: [0.5, 0.2, 30],
  far: (v, l) => [hedge(l, v.Y + 6, 74, C.g1, 51), hedge(l, v.Y + 6, 46, C.g2, 62)],
  mid: (v, l) => { const y = v.Y + 44; return [...water(l, v.Y + 6, v.N, C.w2, 15), R(l.x0, y - 40, span(l), 44, C.peach, 0), P(arches(l.x0 + 8, y + 4, 14, span(l) / 14, 18, 30), C.w3), R(l.x0, y - 46, span(l), 8, C.cream, 0), ...[0.17, 0.8].flatMap((f) => { const x = v.W * f; return [R(x - 26, y - 116, 52, 122, C.peach), teeth(x - 30, y - 116, 60, 6, C.cream), R(x - 34, y - 96, 13, 102, C.cream, 6), R(x + 21, y - 96, 13, 102, C.cream, 6), P(arches(x - 10, y + 4, 1, 0, 20, 46) + arches(x - 6, y - 70, 1, 0, 12, 22), C.glass)]; }), ...skiff(v.W * 0.44, v.N - 24, 1, C.blue)]; },
  near: (v, l) => [...rows(l, v.N, v.H, [C.g2, C.s2], v.W * 0.5), L(`M${n(l.x0)} ${n(v.N)}H${n(l.x1)}`, 'near'), sprinkle({ x0: l.x0, x1: v.W * 0.26 }, v.N + 24, v.H - 8, 16, '#F2A79A', 8, 3), sprinkle({ x0: v.W * 0.74, x1: l.x1 }, v.N + 24, v.H - 8, 16, '#F2A79A', 8, 9), tufts({ x0: l.x0, x1: v.W * 0.26 }, v.N + 20, v.H, 10), tufts({ x0: v.W * 0.74, x1: l.x1 }, v.N + 20, v.H, 10)],
};
const cairo: Scene = {
  sky: '#D8EBF5', low: '#FDF3E3', sun: [0.56, 0.24, 34], clouds: [[0.84, 0.14, 0.9], [0.5, 0.42, 0.6]],
  far: (v, l) => { const x = v.W * 0.79, y = v.Y - 18; return [
    skyline(l.x0, l.x1, v.Y + 12, 40, 124, C.far, 71), ...land({ x0: v.W * 0.56, x1: l.x1 }, v.Y - 16, v.Y + 12, C.s2, { amp: 9, len: 380, at: 0.42 }), ...minaret(x - 40, y, 132, 8), ...minaret(x + 40, y, 132, 8), ...dome(x - 22, y - 26, 14, C.pale, false), ...dome(x + 22, y - 26, 14, C.pale, false), ...dome(x, y - 32, 24), R(x - 36, y - 30, 72, 30, C.cream), P(arches(x - 28, y, 4, 16, 9, 18), C.glass), skyline(l.x0, l.x1, v.Y + 14, 14, 44, C.far2, 83)]; },
  mid: (v, l) => { const x = v.W * 0.21, y = v.Y + 34; let net = ''; for (let i = 0; i < 9; i++) { const a = y - 14 - i * 21, w0 = 15 - i * 0.75, w1 = 15 - (i + 1) * 0.75; net += `M${n(x - w0)} ${n(a)}L${n(x + w1)} ${n(a - 21)}M${n(x + w0)} ${n(a)}L${n(x - w1)} ${n(a - 21)}`; } return [
    ...water(l, v.Y + 14, v.N, C.w2, 18), P(`M${n(x - 90)} ${n(y + 14)}C${n(x - 70)} ${n(y - 8)} ${n(x + 80)} ${n(y - 8)} ${n(x + 104)} ${n(y + 14)}Z`, C.g2),
    L(`M${n(x)} ${n(y - 250)}V${n(y - 286)}`, 'mid', 2.4), P(`M${n(x - 16)} ${n(y)}L${n(x - 8.4)} ${n(y - 208)}H${n(x + 8.4)}L${n(x + 16)} ${n(y)}Z`, C.cream), L(net, 'mid', 1.4), P(`M${n(x - 8.4)} ${n(y - 208)}C${n(x - 10)} ${n(y - 218)} ${n(x - 17)} ${n(y - 224)} ${n(x - 19)} ${n(y - 232)}H${n(x + 19)}C${n(x + 17)} ${n(y - 224)} ${n(x + 10)} ${n(y - 218)} ${n(x + 8.4)} ${n(y - 208)}Z`, C.ochre), R(x - 13, y - 246, 26, 14, C.cream), R(x - 9, y - 254, 18, 8, C.pale),
    ...tree(x - 52, y + 6, 20), ...tree(x + 44, y + 6, 23), ...palm(x + 80, y + 8, 66, 5), ...[0.6, 0.8, 1].map((f) => R(v.W * f - 8, y + 12, 16, 34, C.cream)), R(v.W * 0.48, y + 4, l.x1 - v.W * 0.48, 10, C.cream, 0), L(`M${n(v.W * 0.5)} ${n(y - 4)}H${n(l.x1)}`, 'mid', 1.8), ...felucca(v.W * 0.7, v.N - 14, 1.02, -1)]; },
  near: (v, l) => [...land(l, v.N, v.H, C.cream), ...wall(l, v.N, 9, C.pale, 'near'), P(cells(l.x0 + 6, v.N - 34, 18, 1, span(l) / 18, 0, 8, 26), C.white, 'near'), R(l.x0, v.N - 42, span(l), 9, C.white, 0, 'near'), ink(`M${n(l.x0)} ${n(v.N + 46)}H${n(l.x1)}`, C.s2, 4), ...tree(v.W * 0.05, v.N + 58, 50, C.g3, 'near'), ...lamp(v.W * 0.93, v.N + 40, 172)],
};
export const NORTH: Record<string, Scene> = { 'a-1': alexandria, 'a-2': sidiGaber, 'a-3': kafrElDawwar, 'a-4': damanhour, 'a-5': itay, 'a-6': kafrElZayat, 'a-7': tanta, 'a-8': birket, 'a-9': quesna, 'a-10': banha, 'a-11': qalyub, 'a-12': cairo };
