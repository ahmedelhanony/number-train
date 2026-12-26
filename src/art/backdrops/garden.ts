/** The nine places of the garden, in the order of the stages. */
import type { Prim } from '../../shapes/prims';
import { n } from '../draw';
import type { Scene } from './scene';
import { bench, blooms, bush, C, cells, dots, fence, hedge, ink, L, land, O, P, pathway, R, reeds, rnd, sprinkle, tree, tufts, type Layer, type View } from './kit';

const DAY = { sky: '#DAF0F2', low: '#F2FAEA' };
const FLOWERS = [C.pink, C.yellow, C.white, C.coral, C.lilac];
const hills = (v: View, l: Layer, at = 0): Prim[] => [...land(l, v.Y - 6, v.N, C.g1, { amp: 16, len: 420, at }), ...land(l, v.Y + 24, v.N, '#D0E7BE', { amp: 14, len: 380, at: at + 0.4 })];
const lawn = (v: View, l: Layer, seed: number): Prim[] => [...land(l, v.N, v.H, C.g2, { amp: 6, len: 420, at: seed / 7, line: 'near' }), tufts(l, v.N + 26, v.H, 14, C.g4, seed), sprinkle(l, v.N + 20, v.H - 6, 12, C.white, 7, seed + 2)];
/** a wooden bed seen from the front, with dark rows of earth */
const bed = (x: number, y: number, w: number, h: number): Prim[] => [
  P(`M${n(x + 18)} ${n(y - h)}H${n(x + w - 18)}L${n(x + w)} ${n(y)}H${n(x)}Z`, C.trunk), P(`M${n(x + 25)} ${n(y - h + 7)}H${n(x + w - 25)}L${n(x + w - 13)} ${n(y - 7)}H${n(x + 13)}Z`, '#D9BC9B'), ink(`M${n(x + 26)} ${n(y - h * 0.62)}H${n(x + w - 26)}M${n(x + 22)} ${n(y - h * 0.34)}H${n(x + w - 22)}`, C.bark, 3), R(x - 3, y - 3, w + 6, 17, C.trunk, 3), L(`M${n(x + w * 0.33)} ${n(y - 2)}v15M${n(x + w * 0.67)} ${n(y - 2)}v15`)];
const can = (x: number, y: number, s: number, fill: string): Prim[] => [
  L(`M${n(x + 22 * s)} ${n(y - 34 * s)}C${n(x + 54 * s)} ${n(y - 40 * s)} ${n(x + 48 * s)} ${n(y - 4 * s)} ${n(x + 24 * s)} ${n(y - 8 * s)}`, 'near', 5), P(`M${n(x - 24 * s)} ${n(y - 14 * s)}L${n(x - 54 * s)} ${n(y - 38 * s)}l${n(5 * s)} ${n(-7 * s)}L${n(x - 22 * s)} ${n(y - 26 * s)}Z`, fill, 'near'), P(`M${n(x - 26 * s)} ${n(y)}L${n(x - 21 * s)} ${n(y - 42 * s)}H${n(x + 21 * s)}L${n(x + 26 * s)} ${n(y)}Z`, fill, 'near'), L(`M${n(x - 23 * s)} ${n(y - 30 * s)}h${n(46 * s)}`, 'near'), P(`M${n(x - 60 * s)} ${n(y - 36 * s)}l${n(10 * s)} ${n(-14 * s)}l${n(5 * s)} ${n(4 * s)}l${n(-10 * s)} ${n(14 * s)}Z`, C.pale, 'near')];
const sunflower = (x: number, y: number, h: number, r: number): Prim[] => {
  let rays = ''; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, b = a + 0.24, c = a - 0.24; rays += `M${n(x + Math.cos(c) * r * 0.6)} ${n(y - h + Math.sin(c) * r * 0.6)}Q${n(x + Math.cos(a - 0.2) * r * 1.6)} ${n(y - h + Math.sin(a - 0.2) * r * 1.6)} ${n(x + Math.cos(a) * r * 1.95)} ${n(y - h + Math.sin(a) * r * 1.95)}Q${n(x + Math.cos(a + 0.2) * r * 1.6)} ${n(y - h + Math.sin(a + 0.2) * r * 1.6)} ${n(x + Math.cos(b) * r * 0.6)} ${n(y - h + Math.sin(b) * r * 0.6)}Z`; }
  return [ink(`M${n(x)} ${n(y)}Q${n(x + 5)} ${n(y - h / 2)} ${n(x)} ${n(y - h)}`, C.g4, 5), P(`M${n(x + 2)} ${n(y - h * 0.4)}c10 -22 34 -20 38 -14c-8 14 -24 20 -38 14ZM${n(x + 1)} ${n(y - h * 0.24)}c-10 -20 -32 -18 -36 -12c8 13 22 18 36 12Z`, C.g3, 'near'), P(rays, C.yellow, 'near', 1.8), O(x, y - h, r * 0.78, C.trunk, 'near')];
};
const cottage = (x: number, y: number, w: number, h: number, body: string, roof: string): Prim[] => [
  P(`M${n(x + w * 0.68)} ${n(y - h - w * 0.22)}v${n(-w * 0.26)}h${n(w * 0.15)}v${n(w * 0.4)}Z`, C.cream), R(x, y - h, w, h, body), P(`M${n(x - 9)} ${n(y - h + 3)}L${n(x + w / 2)} ${n(y - h - w * 0.52)}L${n(x + w + 9)} ${n(y - h + 3)}Z`, roof), P(`M${n(x + w * 0.36)} ${n(y)}v${n(-h * 0.46)}c0 ${n(-w * 0.18)} ${n(w * 0.28)} ${n(-w * 0.18)} ${n(w * 0.28)} 0v${n(h * 0.46)}Z`, C.trunk), P(cells(x + w * 0.1, y - h * 0.68, 2, 1, w * 0.62, 0, w * 0.18, w * 0.2), C.glass), O(x + w / 2, y - h - w * 0.17, w * 0.085, C.glass, 'mid')];

const gate: Scene = {
  ...DAY, sun: [0.8, 0.22, 36], clouds: [[0.26, 0.2, 1], [0.6, 0.42, 0.6]],
  far: (v, l) => [...hills(v, l), ...tree(v.W * 0.14, v.Y + 20, 30, C.g2, 'none'), ...tree(v.W * 0.86, v.Y + 16, 26, C.g2, 'none')],
  mid: (v, l) => { const x = v.W * 0.5, y = v.N + 6, a = 66, t = y - 150; const leaf = (k: number, side: number): Prim => bush(x + side * a + (k % 2 ? 7 : -5), t + 34 + k * 30, 46, C.g3); return [
    hedge(l, y, 104, '#B7DAA4', 5), hedge(l, y, 74, C.g3, 12), sprinkle(l, y - 54, y - 12, 26, C.pink, 8, 3), sprinkle(l, y - 56, y - 14, 20, C.white, 7, 8),
    P(`M${n(x - a + 10)} ${n(y)}V${n(t)}A${a - 10} ${a - 10} 0 0 1 ${n(x + a - 10)} ${n(t)}V${n(y)}Z`, '#EAF6E2'), pathway(x, y - 62, y + 3, 26, 92, 0),
    P(`M${n(x - a - 12)} ${n(y)}V${n(t)}A${a + 12} ${a + 12} 0 0 1 ${n(x + a + 12)} ${n(t)}V${n(y)}H${n(x + a - 9)}V${n(t)}A${a - 9} ${a - 9} 0 0 0 ${n(x - a + 9)} ${n(t)}V${n(y)}Z`, C.cream), L(`M${n(x - 52)} ${n(t - 52)}l9 14M${n(x - 20)} ${n(t - 74)}l4 16M${n(x + 20)} ${n(t - 74)}l-4 16M${n(x + 52)} ${n(t - 52)}l-9 14M${n(x - a - 11)} ${n(y - 40)}h20M${n(x + a - 9)} ${n(y - 40)}h20`),
    ...[0, 1, 2].flatMap((k) => [leaf(k, -1), leaf(k + 1, 1)]), bush(x - 48, t - 34, 48, C.g3), bush(x + 6, t - 60, 56, C.g3), bush(x + 54, t - 26, 44, C.g3), sprinkle({ x0: x - a - 18, x1: x - a + 20 }, t, t + 110, 12, C.pink, 10, 5), sprinkle({ x0: x + a - 20, x1: x + a + 18 }, t, t + 110, 12, C.pink, 10, 15), sprinkle({ x0: x - 60, x1: x + 64 }, t - 82, t - 44, 13, C.pink, 10, 25)]; },
  near: (v, l) => [...lawn(v, l, 3), pathway(v.W * 0.5, v.N + 1, v.H, 100, 210, 0), ...blooms(v.W * 0.09, v.N + 78, 64, 5, 62, FLOWERS), ...blooms(v.W * 0.92, v.N + 84, 60, 5, 66, FLOWERS.slice(1))],
};
const firstBed: Scene = {
  ...DAY, sun: [0.18, 0.2, 34], clouds: [[0.62, 0.2, 1], [0.88, 0.4, 0.6]],
  far: (v, l) => [...hills(v, l, 0.3), ...tree(v.W * 0.9, v.Y + 22, 34, C.g2, 'none'), hedge(l, v.M + 6, 34, C.g2, 4)],
  mid: (v, l) => [...land(l, v.M, v.N + 10, C.g1), ...fence(l, v.M + 22, 56), ...bed(v.W * 0.14, v.N - 16, v.W * 0.72, 74)],
  near: (v, l) => [...lawn(v, l, 5), ...can(v.W * 0.82, v.N + 74, 0.94, C.blue), ...blooms(v.W * 0.08, v.N + 74, 52, 4, 52, [C.white, C.yellow])],
};
const secondLook: Scene = {
  ...DAY, sky: '#DDEFF5', sun: [0.7, 0.16, 36], clouds: [[0.24, 0.16, 0.9]],
  far: (v, l) => [...hills(v, l, 0.7), ...tree(v.W * 0.1, v.Y + 26, 40, C.g2, 'none'), ...tree(v.W * 0.26, v.Y + 22, 26, C.g2, 'none')],
  mid: (v, l) => { const x0 = v.W * 0.16, w = v.W * 0.68, y = v.N - 20; return [...land(l, v.M - 6, v.N + 10, C.g1), hedge(l, v.M + 24, 50, C.g2, 8), sprinkle(l, v.M - 6, v.M + 16, 22, C.pink, 8, 6), ...bed(v.W * 0.14, y + 4, v.W * 0.72, 78), ...[0, 1].flatMap((r) => [hedge({ x0: x0 + 8 - r * 8, x1: x0 + w - 8 + r * 8 }, y - 36 + r * 32, 26, C.g3, 14 + r), sprinkle({ x0: x0 + 14, x1: x0 + w - 14 }, y - 60 + r * 32, y - 44 + r * 32, 18, r ? C.yellow : C.pink, 9, 31 + r)])]; },
  near: (v, l) => [...lawn(v, l, 9), ...blooms(v.W * 0.92, v.N + 80, 64, 5, 76, [C.lilac, C.white, C.pink]), bush(v.W * 0.04, v.N + 62, 96, C.g3, 'near'), dots([[v.W * 0.0, v.N + 34], [v.W * 0.07, v.N + 26], [v.W * 0.11, v.N + 46]], C.white, 11)],
};
const numberPath: Scene = {
  ...DAY, sun: [0.84, 0.18, 34], clouds: [[0.3, 0.24, 1]],
  far: (v, l) => [...hills(v, l, 0.1), ...tree(v.W * 0.76, v.Y + 18, 30, C.g2, 'none'), ...tree(v.W * 0.9, v.Y + 24, 38, C.g2, 'none')],
  mid: (v, l) => [...land(l, v.M - 10, v.N + 10, C.g1, { amp: 10, len: 500, at: 0.2 }), pathway(v.W * 0.62, v.M - 14, v.N + 12, 22, 104, 46), bush(v.W * 0.16, v.M + 26, 92, C.g3), bush(v.W * 0.34, v.M + 14, 62, C.g2), bush(v.W * 0.9, v.M + 34, 88, C.g3), sprinkle({ x0: l.x0, x1: v.W * 0.4 }, v.M + 30, v.N - 6, 14, C.pink, 8, 5), sprinkle({ x0: v.W * 0.76, x1: l.x1 }, v.M + 40, v.N - 6, 9, C.yellow, 8, 9)],
  near: (v, l) => { const h = v.H - v.N; return [...lawn(v, l, 13), P(`M${n(v.W * 0.5)} ${n(v.N + 3)}C${n(v.W * 0.4)} ${n(v.N + h * 0.4)} ${n(v.W * 0.14)} ${n(v.N + h * 0.6)} ${n(v.W * 0.12)} ${n(v.H)}H${n(v.W * 0.72)}C${n(v.W * 0.66)} ${n(v.N + h * 0.64)} ${n(v.W * 0.78)} ${n(v.N + h * 0.4)} ${n(v.W * 0.75)} ${n(v.N + 1)}Z`, C.s1, 'none'), ...[[0.62, 0.16, 26], [0.55, 0.42, 34], [0.44, 0.72, 42]].map(([f, g, r]): Prim => ({ k: 'ellipse', cx: n(v.W * f!), cy: n(v.N + h * g!), rx: r!, ry: r! * 0.42, fill: C.cream, stroke: C.s3, sw: 2.4 })), L(`M${n(v.W * 0.87)} ${n(v.N + 70)}V${n(v.N - 46)}`, 'near', 6), P(`M${n(v.W * 0.87 - 46)} ${n(v.N - 42)}h64l16 14l-16 14h-64Z`, C.yellow, 'near'), ...blooms(v.W * 0.07, v.N + 60, 46, 4, 54, FLOWERS)]; },
};
const twoBeds: Scene = {
  ...DAY, sun: [0.3, 0.16, 34], clouds: [[0.76, 0.22, 1]],
  far: (v, l) => [...hills(v, l, 0.5), hedge(l, v.Y + 30, 40, C.g2, 3)],
  mid: (v, l) => [...land(l, v.Y + 26, v.N + 10, C.g1), ...bed(v.W * 0.2, v.M + 24, v.W * 0.58, 50), ...bed(v.W * 0.1, v.N - 10, v.W * 0.78, 60), hedge({ x0: v.W * 0.26, x1: v.W * 0.72 }, v.M + 10, 22, C.g3, 5), hedge({ x0: v.W * 0.17, x1: v.W * 0.8 }, v.N - 26, 26, C.g3, 9)],
  near: (v, l) => [...lawn(v, l, 17), ...sunflower(v.W * 0.95, v.N + 84, 204, 20), ...sunflower(v.W * 0.84, v.N + 96, 134, 16), ...sunflower(v.W * 0.05, v.N + 90, 150, 17)],
};
const houses: Scene = {
  ...DAY, sun: [0.62, 0.14, 32], clouds: [[0.2, 0.22, 0.9], [0.86, 0.34, 0.7]],
  far: (v, l) => [...hills(v, l, 0.9), ...tree(v.W * 0.44, v.Y + 24, 32, C.g2, 'none')],
  mid: (v, l) => [...land(l, v.M, v.N + 10, C.g1, { amp: 8, len: 480 }), ...tree(v.W * 0.33, v.M + 14, 28), ...cottage(v.W * 0.04, v.M + 30, 86, 66, C.cream, C.coral), ...cottage(v.W * 0.44, v.M + 16, 72, 56, C.rose, C.blue), ...cottage(v.W * 0.74, v.M + 34, 92, 72, C.pale, C.ochre), pathway(v.W * 0.15, v.M + 32, v.N + 10, 24, 40, 10), pathway(v.W * 0.53, v.M + 18, v.N + 10, 20, 44, 0), pathway(v.W * 0.86, v.M + 36, v.N + 10, 26, 40, -10)],
  near: (v, l) => [...lawn(v, l, 21), ...fence({ x0: l.x0, x1: v.W * 0.3 }, v.N + 44, 54), ...fence({ x0: v.W * 0.72, x1: l.x1 }, v.N + 44, 54), pathway(v.W * 0.51, v.N + 1, v.H, 90, 190, 0), ...blooms(v.W * 0.1, v.N + 92, 74, 4, 44, FLOWERS), ...blooms(v.W * 0.9, v.N + 92, 74, 4, 44, FLOWERS.slice(2))],
};
const bigTree: Scene = {
  ...DAY, sun: [0.16, 0.16, 34], clouds: [[0.44, 0.12, 0.8]],
  far: (v, l) => [...hills(v, l, 0.2), ...tree(v.W * 0.12, v.Y + 26, 30, C.g2, 'none')],
  mid: (v, l) => { const x = v.W * 0.72, y = v.N - 8, t = y - 206, X = (q: number) => n(x + q), Y = (q: number) => n(t + q); return [
    ...land(l, v.M, v.N + 10, C.g1, { amp: 8, len: 420, at: 0.3 }), P(`M${X(-22)} ${n(y)}C${X(-10)} ${n(y - 40)} ${X(-12)} ${n(y - 90)} ${X(-16)} ${Y(56)}L${X(-54)} ${Y(20)}L${X(-44)} ${Y(12)}L${X(-6)} ${Y(38)}L${X(2)} ${Y(0)}L${X(14)} ${Y(38)}L${X(48)} ${Y(10)}L${X(56)} ${Y(20)}L${X(20)} ${Y(58)}C${X(14)} ${n(y - 90)} ${X(14)} ${n(y - 40)} ${X(28)} ${n(y)}Z`, C.trunk),
    P(`M${X(-86)} ${Y(38)}C${X(-124)} ${Y(30)} ${X(-124)} ${Y(-22)} ${X(-88)} ${Y(-30)}C${X(-96)} ${Y(-78)} ${X(-40)} ${Y(-98)} ${X(-18)} ${Y(-76)}C${X(8)} ${Y(-112)} ${X(70)} ${Y(-94)} ${X(70)} ${Y(-56)}C${X(112)} ${Y(-54)} ${X(122)} ${Y(-4)} ${X(90)} ${Y(12)}C${X(94)} ${Y(44)} ${X(46)} ${Y(54)} ${X(28)} ${Y(34)}C${X(8)} ${Y(58)} ${X(-32)} ${Y(56)} ${X(-40)} ${Y(32)}C${X(-54)} ${Y(50)} ${X(-78)} ${Y(50)} ${X(-86)} ${Y(38)}Z`, C.g3), L(`M${X(-70)} ${Y(-22)}q8 -30 34 -32M${X(14)} ${Y(-70)}q22 -8 34 10M${X(-62)} ${Y(14)}q16 10 30 0M${X(48)} ${Y(4)}q16 8 26 -4M${X(-8)} ${Y(-20)}q14 10 28 0`),
    L(`M${X(-66)} ${Y(46)}V${n(y - 34)}M${X(-36)} ${Y(50)}V${n(y - 34)}`), R(x - 74, y - 36, 46, 8, C.coral, 3), bush(v.W * 0.12, v.M + 40, 84, C.g3), sprinkle({ x0: l.x0, x1: v.W * 0.46 }, v.M + 34, v.N - 4, 14, C.yellow, 8, 5)]; },
  near: (v, l) => [...lawn(v, l, 25), ...bench(v.W * 0.16, v.N + 48), ...blooms(v.W * 0.93, v.N + 74, 50, 4, 50, FLOWERS)],
};
const pond: Scene = {
  ...DAY, sky: '#D8EEF5', sun: [0.76, 0.2, 34], clouds: [[0.3, 0.18, 1]],
  far: (v, l) => [...hills(v, l, 0.6), hedge(l, v.Y + 34, 44, C.g2, 15)],
  mid: (v, l) => { const x = v.W * 0.12, y = v.M + 22; let hair = ''; for (let i = 0; i < 13; i++) { const bx = x - 62 + i * 11; hair += `M${n(x + (i - 6) * 4)} ${n(y - 150)}Q${n(bx - (6 - i) * 3)} ${n(y - 140)} ${n(bx)} ${n(y - 34 - 26 * rnd(i))}`; } return [
    ...land(l, v.Y + 30, v.N + 10, C.g1), P(`M${n(v.W * 0.03)} ${n(v.N - 30)}C${n(v.W * 0.02)} ${n(v.M + 16)} ${n(v.W * 0.3)} ${n(v.M + 4)} ${n(v.W * 0.56)} ${n(v.M + 6)}C${n(v.W * 0.86)} ${n(v.M + 4)} ${n(v.W * 1.02)} ${n(v.M + 26)} ${n(v.W * 0.98)} ${n(v.N - 26)}C${n(v.W * 0.96)} ${n(v.N + 6)} ${n(v.W * 0.7)} ${n(v.N + 6)} ${n(v.W * 0.5)} ${n(v.N + 4)}C${n(v.W * 0.28)} ${n(v.N + 6)} ${n(v.W * 0.05)} ${n(v.N + 4)} ${n(v.W * 0.03)} ${n(v.N - 30)}Z`, C.w2), ink(`M${n(v.W * 0.34)} ${n(v.M + 34)}q12 -6 24 0t24 0M${n(v.W * 0.62)} ${n(v.N - 26)}q12 -6 24 0t24 0M${n(v.W * 0.2)} ${n(v.N - 30)}q10 -5 20 0t20 0`, C.white, 2.4),
    P(`M${n(x - 9)} ${n(y)}C${n(x - 3)} ${n(y - 60)} ${n(x - 7)} ${n(y - 110)} ${n(x - 4)} ${n(y - 150)}h10C${n(x + 4)} ${n(y - 110)} ${n(x + 6)} ${n(y - 60)} ${n(x + 12)} ${n(y)}Z`, C.trunk), ink(hair, C.g3, 9), ink(hair, C.g2, 3), bush(x, y - 130, 92, C.g3), ...reeds(v.W * 0.92, v.M + 40, 7, 92, 56),
    P([[0.44, 0.62, 17], [0.7, 0.42, 14], [0.8, 0.74, 19]].map(([f, g, r]) => { const cx = v.W * f!, cy = v.M + (v.N - v.M) * g!; return `M${n(cx)} ${n(cy)}L${n(cx + r! * 0.9)} ${n(cy - r! * 0.24)}A${r} ${n(r! * 0.42)} 0 1 1 ${n(cx + r! * 0.5)} ${n(cy - r! * 0.36)}Z`; }).join(''), C.g3)]; },
  near: (v, l) => [...lawn(v, l, 29), ...reeds(v.W * 0.06, v.N + 56, 7, 96, 58), ...blooms(v.W * 0.92, v.N + 72, 52, 4, 50, [C.lilac, C.white, C.yellow])],
};
const bigField: Scene = {
  ...DAY, sky: '#D9EEF6', low: '#FBF6E2', sun: [0.5, 0.34, 46], clouds: [[0.18, 0.2, 0.9], [0.84, 0.16, 1]],
  far: (v, l) => { const x = v.W * 0.58, y = v.Y + 6; return [...land(l, v.Y - 14, v.N, C.g1, { amp: 9, len: 460, at: 0.3 }), L(`M${n(l.x0)} ${n(y)}H${n(l.x1)}`, 'mid', 2.4), ...[0, 1, 2, 3].map((i) => R(x + i * 27, y - 20, 24, 15, i ? C.cream : C.blue, 3)), R(x - 9, y - 13, 12, 8, C.blue, 2), dots(Array.from({ length: 9 }, (_, i): [number, number] => [x - 3 + i * 13.4, y - 3]), C.line, 5.4)]; },
  mid: (v, l) => { const y0 = v.Y + 14, k = 7, out: Prim[] = [...land(l, y0, v.N + 14, C.g2, { line: 'mid' })]; for (let r = 0; r < k; r++) { const p = (r + 0.6) / k, y = y0 + (v.N + 6 - y0) * p * p + 8, s = 4 + 8 * p; out.push(hedge(l, y + s, s * 1.8, C.g3, 40 + r), dots(Array.from({ length: 22 }, (_, i): [number, number] => [l.x0 + ((i + 0.5) * (l.x1 - l.x0)) / 22, y - s * 0.4 - (i % 2) * 2]), FLOWERS[r % 5]!, s)); } return out; },
  near: (v, l) => [...lawn(v, l, 33), ...blooms(v.W * 0.08, v.N + 80, 66, 5, 64, FLOWERS), ...blooms(v.W * 0.93, v.N + 84, 60, 5, 70, FLOWERS.slice(1))],
};
export const GARDEN: Record<string, Scene> = { 'g-1': gate, 'g-2': firstBed, 'g-3': secondLook, 'g-4': numberPath, 'g-5': twoBeds, 'g-6': houses, 'g-7': bigTree, 'g-8': pond, 'g-9': bigField };
