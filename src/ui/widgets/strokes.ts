/** How each digit is written with one finger: strokes in writing order, in a box of 100 x 140. Owner: LESSON. */
import type { Digits } from '../../types';

export type Pt = [x: number, y: number];
const LATN = [
  ['M50 12C20 12 14 44 14 70C14 96 20 128 50 128C80 128 86 96 86 70C86 44 80 12 50 12'],
  ['M32 34L56 12L56 128'],
  ['M20 42C20 4 82 2 82 42C82 74 40 96 18 128L86 128'],
  ['M20 28C32 4 80 6 78 38C77 60 56 66 42 66C62 66 86 74 84 98C82 134 28 136 16 108'],
  ['M60 12L14 90L90 90', 'M64 52L64 130'],
  ['M30 14L26 62C46 46 86 54 84 92C82 134 30 136 16 108', 'M30 14L80 14'],
  ['M72 14C38 26 16 60 16 92C16 140 84 140 84 96C84 58 28 58 17 92'],
  ['M16 16L84 16L42 128'],
  ['M74 32C68 6 26 6 26 36C26 66 82 72 82 102C82 136 18 136 18 102C18 72 76 66 74 32'],
  ['M82 44C78 4 18 6 18 46C18 86 78 84 82 44L80 128'],
];
const ARAB = [
  ['M50 58C38 60 38 82 50 82C62 82 62 60 50 58'],
  ['M46 14L56 128'],
  ['M80 16C80 42 44 44 32 16L44 128'],
  ['M88 16C86 40 64 42 60 22C56 44 32 42 26 16L40 128'],
  ['M76 18C34 10 22 50 66 58C18 64 12 126 78 122'],
  ['M50 18C24 26 12 66 16 92C22 126 78 126 84 92C88 66 76 26 50 18'],
  ['M24 16C24 40 56 34 74 22L72 128'],
  ['M16 18L50 124L84 18'],
  ['M16 124L50 18L84 124'],
  ['M72 44C74 6 22 6 22 42C22 78 70 76 72 44L74 128'],
];
export const strokesOf = (digit: string, digits: Digits): string[] => (digits === 'arab' ? ARAB : LATN)[Number(digit)]!;

/** points along an absolute M / L / C path, about `step` apart */
export function pointsOf(d: string, step = 3): Pt[] {
  const out: Pt[] = []; let at: Pt = [0, 0];
  for (const [, cmd, args] of d.matchAll(/([MLC])([^MLC]*)/g)) {
    const n = args!.trim().split(/[\s,]+/).map(Number);
    if (cmd === 'M') { at = [n[0]!, n[1]!]; out.push(at); continue; }
    for (let k = 0; k < n.length; k += cmd === 'L' ? 2 : 6) {
      const p = [at, ...(cmd === 'L' ? [[n[k]!, n[k + 1]!]] : [[n[k]!, n[k + 1]!], [n[k + 2]!, n[k + 3]!], [n[k + 4]!, n[k + 5]!]])] as Pt[], end = p.at(-1)!;
      const len = p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i]![0], q[1] - p[i]![1]), 0), count = Math.max(2, Math.round(len / step));
      for (let i = 1; i <= count; i++) {
        const u = i / count, v = 1 - u, mix = (j: 0 | 1) => (p.length === 2 ? v * p[0]![j] + u * p[1]![j] : v ** 3 * p[0]![j] + 3 * v * v * u * p[1]![j] + 3 * v * u * u * p[2]![j] + u ** 3 * p[3]![j]);
        out.push([mix(0), mix(1)]);
      }
      at = end;
    }
  }
  return out;
}
export interface TraceAt { stroke: number; at: number }
/** The finger pulls the pen along the line. It may wander 17 units away and may stop and go on; it cannot jump ahead. */
export function follow(strokes: Pt[][], now: TraceAt, finger: Pt, reach = 17): TraceAt {
  const s = strokes[now.stroke]; if (!s) return now;
  let best = -1, near = reach;
  for (let i = now.at; i <= Math.min(s.length - 1, now.at + 9); i++) { const d = Math.hypot(s[i]![0] - finger[0], s[i]![1] - finger[1]); if (d <= near) { near = d; best = i; } }
  if (best < 0) return now;
  return best >= s.length - 3 ? { stroke: now.stroke + 1, at: 0 } : best > now.at ? { stroke: now.stroke, at: best } : now;
}
