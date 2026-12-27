/** Small drawing tools shared by every picture: one ink line, smooth shapes, mirrored copies. Owner: ART. */
import type { Prim } from '../shapes/prims';
import { COLOR } from '../shapes/prims';

export const INK = COLOR.ink;
export type Pt = readonly [x: number, y: number];
export const n = (v: number): number => Math.round(v * 100) / 100;
export const mix = (a: number, b: number, p: number): number => a + (b - a) * p;
export const clamp = (v: number, lo = 0, hi = 1): number => (v < lo ? lo : v > hi ? hi : v);

/** Catmull-Rom turned into Béziers; `k` 1 = round, 0 = straight */
function spline(p: readonly Pt[], closed: boolean, k: number): string {
  const len = p.length;
  const at = (i: number): Pt => (closed ? p[(i + len) % len]! : p[Math.max(0, Math.min(len - 1, i))]!);
  let d = `M${n(p[0]![0])} ${n(p[0]![1])}`;
  for (let i = 0; i < (closed ? len : len - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
    d += `C${n(b[0] + ((c[0] - a[0]) * k) / 6)} ${n(b[1] + ((c[1] - a[1]) * k) / 6)} ${n(c[0] - ((e[0] - b[0]) * k) / 6)} ${n(c[1] - ((e[1] - b[1]) * k) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return closed ? `${d}Z` : d;
}
/** smooth closed shape through the points */
export const blob = (p: readonly Pt[], k = 1): string => spline(p, true, k);
/** smooth open line through the points */
export const curve = (p: readonly Pt[], k = 1): string => spline(p, false, k);
/** closed shape that is the same left and right: give the right half from the top middle to the bottom middle */
export function sym(right: readonly Pt[], k = 1): string {
  const left = right.filter(([x]) => x !== 0).map(([x, y]): Pt => [-x, y]).reverse();
  return blob([...right, ...left], k);
}

/** star with `k` points: outer and inner radius */
export const starPath = (r: number, q: number, k = 5, x = 0, y = 0): string =>
  `M${Array.from({ length: k * 2 }, (_, i) => { const a = (i * Math.PI) / k - Math.PI / 2, l = i % 2 ? q : r; return `${n(x + Math.cos(a) * l)} ${n(y + Math.sin(a) * l)}`; }).join('L')}Z`;

/** filled shape with the ink outline */
export const inked = (d: string, fill: string, sw: number): Prim => ({ k: 'path', d, fill, stroke: INK, sw });
/** filled shape without an outline */
export const flat = (d: string, fill: string, o?: number): Prim => (o === undefined ? { k: 'path', d, fill } : { k: 'path', d, fill, o });
/** a line only */
export const line = (d: string, sw: number, stroke: string = INK): Prim => ({ k: 'path', d, stroke, sw });
export const disc = (cx: number, cy: number, r: number, fill: string, sw = 0): Prim =>
  sw ? { k: 'circle', cx: n(cx), cy: n(cy), r: n(r), fill, stroke: INK, sw } : { k: 'circle', cx: n(cx), cy: n(cy), r: n(r), fill };
export const oval = (cx: number, cy: number, rx: number, ry: number, fill: string, sw = 0, r = 0): Prim => ({
  k: 'ellipse', cx: n(cx), cy: n(cy), rx: n(rx), ry: n(ry), fill, ...(r ? { r: n(r) } : {}), ...(sw ? { stroke: INK, sw } : {}),
});
export const box = (x: number, y: number, w: number, h: number, rx: number, fill: string, sw = 0): Prim => ({
  k: 'rect', x: n(x), y: n(y), w: n(w), h: n(h), rx, fill, ...(sw ? { stroke: INK, sw } : {}),
});
export const group = (x: number, y: number, items: Prim[], r = 0, s = 1): Prim => ({ k: 'g', x: n(x), y: n(y), ...(r ? { r: n(r) } : {}), ...(s !== 1 ? { s } : {}), items });

/** how many numbers follow each path command, and which of them are x positions */
const ARGS: Record<string, { len: number; xs: number[] }> = {
  M: { len: 2, xs: [0] }, L: { len: 2, xs: [0] }, T: { len: 2, xs: [0] }, H: { len: 1, xs: [0] }, V: { len: 1, xs: [] },
  C: { len: 6, xs: [0, 2, 4] }, S: { len: 4, xs: [0, 2] }, Q: { len: 4, xs: [0, 2] }, A: { len: 7, xs: [5] }, Z: { len: 0, xs: [] },
};
function mirrorPath(d: string, w: number): string {
  let out = '';
  for (const [, cmd, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const spec = ARGS[cmd!.toUpperCase()]!, abs = cmd === cmd!.toUpperCase();
    const v = (rest!.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    const flipped = v.map((x, i) => {
      const j = i % spec.len;
      if (spec.xs.includes(j)) return n(abs ? w - x : -x);
      return cmd!.toUpperCase() === 'A' && j === 2 ? -x : cmd!.toUpperCase() === 'A' && j === 4 ? 1 - x : x;
    });
    out += cmd + flipped.join(' ');
  }
  return out;
}
/** the same drawing looking the other way; `w` is its natural width, 0 when it is drawn around its centre */
export function mirror(items: readonly Prim[], w = 0): Prim[] {
  return items.map((p): Prim => {
    switch (p.k) {
      case 'g': return { ...p, x: n(w - (p.x ?? 0)), ...(p.r ? { r: -p.r } : {}), items: mirror(p.items) };
      case 'rect': return { ...p, x: n(w - p.x - p.w) };
      case 'circle': return { ...p, cx: n(w - p.cx) };
      case 'ellipse': return { ...p, cx: n(w - p.cx), ...(p.r ? { r: -p.r } : {}) };
      case 'path': return { ...p, d: mirrorPath(p.d, w) };
      case 'text': return { ...p, x: n(w - p.x), ...(p.anchor === 'start' ? { anchor: 'end' as const } : p.anchor === 'end' ? { anchor: 'start' as const } : {}) };
    }
  });
}
