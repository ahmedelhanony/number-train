/** Boxes around drawn things, worked out without a browser. */
import { textW } from '../../src/shapes/metrics';
import type { Prim } from '../../src/shapes/prims';

export interface Box { x1: number; y1: number; x2: number; y2: number }
type M = [number, number, number, number, number, number];
const mul = (m: M, x = 0, y = 0, s = 1, r = 0): M => { const a = (r * Math.PI) / 180, c = Math.cos(a) * s, d = Math.sin(a) * s; return [m[0] * c + m[2] * d, m[1] * c + m[3] * d, -m[0] * d + m[2] * c, -m[1] * d + m[3] * c, m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; };
const at = (m: M, x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const around = (p: [number, number][]): Box => ({ x1: Math.min(...p.map((q) => q[0])), y1: Math.min(...p.map((q) => q[1])), x2: Math.max(...p.map((q) => q[0])), y2: Math.max(...p.map((q) => q[1])) });
export const join = (b: Box[]): Box => ({ x1: Math.min(...b.map((q) => q.x1)), y1: Math.min(...b.map((q) => q.y1)), x2: Math.max(...b.map((q) => q.x2)), y2: Math.max(...b.map((q) => q.y2)) });
const LEN: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
/** points of a path; curves are sampled, arcs by their ends and radius */
function points(d: string): [number, number][] {
  const out: [number, number][] = []; let x = 0, y = 0, sx = 0, sy = 0;
  for (const [, c, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const up = c!.toUpperCase(), rel = c !== up, v = (rest!.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number), n = LEN[up]!;
    if (up === 'Z') { x = sx; y = sy; continue; }
    for (let i = 0; i + n <= v.length; i += n) {
      const a = v.slice(i, i + n), ox = rel ? x : 0, oy = rel ? y : 0;
      if (up === 'H') x = ox + a[0]!; else if (up === 'V') y = oy + a[0]!;
      else if (up === 'A') { const nx = ox + a[5]!, ny = oy + a[6]!, big = a[3] === 1, r = Math.max(a[0]!, a[1]!); if (big) { const cx = (x + nx) / 2, cy = (y + ny) / 2; out.push([cx - r, cy - r], [cx + r, cy + r]); } x = nx; y = ny; }
      else {
        const p = [[x, y], ...Array.from({ length: n / 2 }, (_, k) => [ox + a[k * 2]!, oy + a[k * 2 + 1]!])] as [number, number][];
        if (p.length > 2) for (let t = 0.1; t < 1; t += 0.1) { let q = p; while (q.length > 1) q = q.slice(1).map((b, k) => [q[k]![0] + (b[0] - q[k]![0]) * t, q[k]![1] + (b[1] - q[k]![1]) * t]); out.push(q[0]!); }
        [x, y] = p[p.length - 1]!; if (up === 'M' && i === 0) { sx = x; sy = y; }
      }
      out.push([x, y]);
    }
  }
  return out;
}
export interface Drawn { p: Prim; box: Box; id: string | undefined; o: number; hit: string | undefined; size: number }
/** every single drawing item with its box in the shape's own pixels */
export function flat(items: Prim[], m: M = [1, 0, 0, 1, 0, 0], id?: string, o = 1, hit?: string): Drawn[] {
  return items.flatMap((p): Drawn[] => {
    if (p.k === 'g') return flat(p.items, mul(m, p.x, p.y, p.s ?? 1, p.r ?? 0), p.id ?? id, o * (p.o ?? 1), p.hit ?? hit);
    const s = Math.hypot(m[0], m[1]), e = 'stroke' in p && p.stroke ? (p.sw ?? 1) / 2 : 0;
    const box = p.k === 'rect' ? [[p.x - e, p.y - e], [p.x + p.w + e, p.y - e], [p.x - e, p.y + p.h + e], [p.x + p.w + e, p.y + p.h + e]]
      : p.k === 'circle' ? [[p.cx - p.r - e, p.cy], [p.cx + p.r + e, p.cy], [p.cx, p.cy - p.r - e], [p.cx, p.cy + p.r + e]] : p.k === 'ellipse' ? [[p.cx - p.rx, p.cy], [p.cx + p.rx, p.cy], [p.cx, p.cy - p.ry], [p.cx, p.cy + p.ry]]
        : p.k === 'text' ? (() => { const w = textW(p.t, p.size, p.font), h = p.size * 0.62; return [[p.x - w / 2, p.y - h / 2], [p.x + w / 2, p.y + h / 2]]; })() : points(p.d);
    return box.length ? [{ p, box: around((box as [number, number][]).map(([x, y]) => at(m, x, y))), id, o: o * ('o' in p ? (p.o ?? 1) : 1), hit, size: p.k === 'text' ? p.size * s : 0 }] : [];
  });
}
export const meet = (a: Box, b: Box, gap = 0): boolean => a.x1 < b.x2 - gap && b.x1 < a.x2 - gap && a.y1 < b.y2 - gap && b.y1 < a.y2 - gap;
