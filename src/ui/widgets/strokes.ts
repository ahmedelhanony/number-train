/** Following the finger along a digit. The strokes are the ones the films use (src/shapes/strokes.ts), so both write the same way. Owner: LESSON. */
import { strokePoints } from '../../shapes/strokes';
import type { Digits } from '../../types';

export type Pt = [x: number, y: number];
/** box of the drawing: 130 wide, 160 high */
const TALL = 136, WIDE = 130, TOP = 12, STEP = 3;
/** points along a line, evenly spaced */
function even(line: Pt[]): Pt[] {
  const out: Pt[] = [line[0]!]; let left = STEP;
  for (let i = 1; i < line.length; i++) {
    let a = line[i - 1]!; const b = line[i]!;
    for (let d = Math.hypot(b[0] - a[0], b[1] - a[1]); d >= left; d = Math.hypot(b[0] - a[0], b[1] - a[1])) { a = [a[0] + ((b[0] - a[0]) * left) / d, a[1] + ((b[1] - a[1]) * left) / d]; out.push(a); left = STEP; }
    left -= Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  out.push(line.at(-1)!); return out;
}
export function strokesOf(digit: string, digits: Digits): Pt[][] {
  const raw = strokePoints(digit, digits), xs = raw.flat().map((p) => p[0]), shift = (WIDE - (Math.min(...xs) + Math.max(...xs)) * TALL) / 2;
  return raw.map((s) => even(s.map(([x, y]): Pt => [x * TALL + shift, y * TALL + TOP])));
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
