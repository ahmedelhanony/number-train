/** Where a drawing really reaches: curves are followed point by point, turns and scales of groups are applied, half of the line is added. */
import type { Prim } from '../../src/shapes/prims';

export interface Box { x0: number; y0: number; x1: number; y1: number }
type M = [a: number, b: number, c: number, d: number, e: number, f: number];
const ID: M = [1, 0, 0, 1, 0, 0];
const mul = (m: M, n: M): M => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];

/** points along a path, straight pieces only at their ends */
export function pathPoints(d: string): [number, number][] {
  const out: [number, number][] = []; let x = 0, y = 0, sx = 0, sy = 0;
  const bez = (p: number[][]) => { for (let i = 1; i <= 12; i++) { const t = i / 12; let q = p; while (q.length > 1) q = q.slice(1).map((v, j) => [q[j]![0]! + (v[0]! - q[j]![0]!) * t, q[j]![1]! + (v[1]! - q[j]![1]!) * t]); out.push([q[0]![0]!, q[0]![1]!]); } };
  let lastCtrl: [number, number] | null = null;
  for (const [, cmd, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const v = (rest!.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number), C = cmd!.toUpperCase(), rel = C !== cmd;
    const len = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, T: 2, A: 7, Z: 0 }[C];
    if (len === undefined || (len > 0 && (v.length === 0 || v.length % len))) throw new Error(`bad path: ${cmd}${rest}`);
    if (C === 'Z') { x = sx; y = sy; lastCtrl = null; continue; }
    for (let i = 0; i < v.length; i += len) {
      const a = v.slice(i, i + len), ox = rel ? x : 0, oy = rel ? y : 0;
      if (C === 'H') { x = ox + a[0]!; out.push([x, y]); } else if (C === 'V') { y = oy + a[0]!; out.push([x, y]); }
      else if (C === 'M' || C === 'L') { x = ox + a[0]!; y = oy + a[1]!; if (C === 'M' && i === 0) { sx = x; sy = y; } out.push([x, y]); }
      else if (C === 'C') { bez([[x, y], [ox + a[0]!, oy + a[1]!], [ox + a[2]!, oy + a[3]!], [ox + a[4]!, oy + a[5]!]]); x = ox + a[4]!; y = oy + a[5]!; }
      else if (C === 'Q') { lastCtrl = [ox + a[0]!, oy + a[1]!]; bez([[x, y], lastCtrl, [ox + a[2]!, oy + a[3]!]]); x = ox + a[2]!; y = oy + a[3]!; }
      else if (C === 'T') { const c: [number, number] = lastCtrl ? [2 * x - lastCtrl[0], 2 * y - lastCtrl[1]] : [x, y]; bez([[x, y], c, [ox + a[0]!, oy + a[1]!]]); lastCtrl = c; x = ox + a[0]!; y = oy + a[1]!; }
      else {
        const [r0, r1, , large, sweep] = a as number[], ex = ox + a[5]!, ey = oy + a[6]!, dx = (x - ex) / 2, dy = (y - ey) / 2, k = Math.max(1, Math.sqrt((dx * dx) / (r0! * r0!) + (dy * dy) / (r1! * r1!))), rx = r0! * k, ry = r1! * k;
        const f = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * dy * dy - ry * ry * dx * dx) / (rx * rx * dy * dy + ry * ry * dx * dx))), cx = (f * rx * dy) / ry + (x + ex) / 2, cy = (-f * ry * dx) / rx + (y + ey) / 2;
        const t0 = Math.atan2((y - cy) / ry, (x - cx) / rx); let dt = Math.atan2((ey - cy) / ry, (ex - cx) / rx) - t0; if (sweep && dt < 0) dt += Math.PI * 2; if (!sweep && dt > 0) dt -= Math.PI * 2;
        for (let j = 1; j <= 16; j++) out.push([cx + rx * Math.cos(t0 + (dt * j) / 16), cy + ry * Math.sin(t0 + (dt * j) / 16)]);
        x = ex; y = ey;
      }
      if (C !== 'Q' && C !== 'T') lastCtrl = null;
    }
  }
  return out;
}
export function bounds(items: Prim[], m: M = ID, box: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }): Box {
  const add = (px: number, py: number, half: number) => { const x = m[0] * px + m[2] * py + m[4], y = m[1] * px + m[3] * py + m[5], q = half * Math.hypot(m[0], m[1]); box.x0 = Math.min(box.x0, x - q); box.x1 = Math.max(box.x1, x + q); box.y0 = Math.min(box.y0, y - q); box.y1 = Math.max(box.y1, y + q); };
  for (const p of items) {
    if (p.k === 'g') { const a = ((p.r ?? 0) * Math.PI) / 180, s = p.s ?? 1; bounds(p.items, mul(m, [Math.cos(a) * s, Math.sin(a) * s, -Math.sin(a) * s, Math.cos(a) * s, p.x ?? 0, p.y ?? 0]), box); continue; }
    if (p.k === 'text') { add(p.x, p.y, 0); continue; }
    const half = p.stroke ? (p.sw ?? 1) / 2 : 0;
    if (p.k === 'rect') for (const [x, y] of [[p.x, p.y], [p.x + p.w, p.y], [p.x, p.y + p.h], [p.x + p.w, p.y + p.h]]) add(x!, y!, half);
    else if (p.k === 'path') for (const [x, y] of pathPoints(p.d)) add(x, y, half);
    else { const rx = p.k === 'circle' ? p.r : p.rx, ry = p.k === 'circle' ? p.r : p.ry, t = p.k === 'ellipse' ? ((p.r ?? 0) * Math.PI) / 180 : 0; for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12, u = Math.cos(a) * rx, v = Math.sin(a) * ry; add(p.cx + u * Math.cos(t) - v * Math.sin(t), p.cy + u * Math.sin(t) + v * Math.cos(t), half); } }
  }
  return box;
}
export const all = (items: Prim[]): Prim[] => items.flatMap((p) => (p.k === 'g' ? [p, ...all(p.items)] : [p]));
/** every number of a drawing, also those written inside paths */
export const numbers = (items: Prim[]): number[] => all(items).flatMap((p) => Object.entries(p).flatMap(([k, v]) => (typeof v === 'number' ? [v] : k === 'd' ? String(v).split(/[^0-9eE.+-]+|(?<=\d)(?=-)/).filter(Boolean).map(Number) : k === 'dash' ? (v as number[]) : [])));
