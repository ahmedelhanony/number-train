/** Plays any question like a child: touches and keys, to the right or to a wrong answer. Used by the unit tests and by the phone test. Owner: LESSON. */
import type { Question } from '../src/types';

export interface Hands { tap(selector: string): Promise<void>; key(key: string, selector?: string): Promise<void>; wait(ms: number): Promise<void>; has(selector: string): boolean | Promise<boolean> }
export const TYPED_KEYS = (v: string): string[] => v.split('');
const other = (v: string): string => (v.includes('r') ? `${Number(v.split('r')[0]) + 1}` : /^\d$/.test(v) ? String((Number(v) + 1) % 10 || 1) : /^\d+$/.test(v) ? String(Number(v) + 1) : v);

export async function solveByTouch(q: Question, right: boolean, h: Hands): Promise<void> {
  const w = q.widget, want = q.answer, done = () => h.tap('[data-done]');
  const swap = <T,>(list: T[]): T[] => (right ? list : [list[1]!, list[0]!, ...list.slice(2)]);
  if (w.w === 'choices') { const v = right ? want : q.choices.find((c) => c.value !== want)!.value; if (q.choices.some((c) => c.label?.t === 'sound')) await h.tap(`[data-sound="${v}"]`); await h.tap(`[data-choice="${v}"]`); return; }
  if (w.w === 'type') { for (const k of TYPED_KEYS(right ? want : other(want))) await h.key(k); await h.key('Enter'); return; }
  if (w.w === 'tap-all') { for (const x of w.hits) await h.tap(`[data-hit="${x}"]`); await h.wait(1200); await h.tap(`[data-choice="${right ? want : q.choices.find((c) => c.value !== want)!.value}"]`); return; }
  if (w.w === 'place') { const n = right ? Number(want) : Math.max(1, Number(want) - 1); for (let i = 0; i < n; i++) await h.tap('.q-carry'); return done(); }
  if (w.w === 'line') { const to = Number(want) + (right ? 0 : w.snap); for (let v = w.from; v + w.step <= to; v += w.step) await h.key('PageUp', '.q-line'); for (let v = to % w.step; v > 0; v -= w.snap) await h.key('ArrowRight', '.q-line'); return done(); }
  if (w.w === 'order') { for (const i of swap(want.split(','))) await h.tap(`[data-item="${i}"]`); return done(); }
  if (w.w === 'pairs') { const p = want.split(',').map((x) => x.split('-')), r = swap(p.map((x) => x[1]!)); for (let i = 0; i < p.length; i++) { await h.tap(`[data-end="l${p[i]![0]}"]`); await h.tap(`[data-end="r${r[i]}"]`); } return done(); }
  if (w.w === 'trace') { for (let i = 0; i < 90 && (await h.has('.q-pen')); i++) await h.key('Enter', '.q-trace > svg'); return h.wait(400); }
  if (w.w === 'sort') { const b = want.split(','); for (let i = 0; i < b.length; i++) { await h.tap(`[data-item="${i}"]`); await h.tap(`[data-bin="${right || i ? b[i] : b[i] === '0' ? 1 : 0}"]`); } return done(); }
  if (w.w === 'pick') { const on = want.split(','); if (!right) on[0] = String(w.items.findIndex((_, i) => !want.split(',').includes(String(i)))); for (const i of on) await h.tap(`[data-item="${i}"]`); return done(); }
  if (w.w === 'cells') { const [r, c] = want.split('x').map(Number); for (let i = 0; i < r! + (right ? 0 : 1); i++) await h.key('ArrowDown', '.q-cells'); for (let i = 1; i < c!; i++) await h.key('ArrowRight', '.q-cells'); return done(); }
  if (w.w === 'bank') {
    const d = (right ? want : other(want)).padStart(w.places, '0').split('').reverse().map(Number), groups = w.places > 4;
    for (let i = w.places - 1; i >= 0; i--) { if (!d[i]) continue; if (groups) await h.tap(`.q-groups button:nth-child(${Math.ceil(w.places / 3) - Math.floor(i / 3)})`); for (let k = 0; k < d[i]!; k++) await h.tap(`[data-plus="${i}"]`); }
    return done();
  }
  if (w.w === 'fill') { for (let i = 0; i < w.slots.length; i++) { for (const k of TYPED_KEYS(right || i ? w.slots[i]!.answer : other(w.slots[i]!.answer))) await h.key(k); await h.key('Enter'); } return; }
  if (w.w === 'bar') { for (const i of swap(want.split(','))) await h.tap(`[data-item="${i}"]`); return done(); }
  if (w.w === 'tap-part') return h.tap(`[data-hit="${right ? want : w.hits.find((x) => x !== want)}"]`);
  const g = w.grid, free = q.level >= 5;
  if (q.level === 1) { for (let i = 0; i < g.steps.length; i++) for (const part of ['[data-pile][data-glow]', '[data-pile]:has([data-glow])']) if (await h.has(part)) { await h.tap(part); break; } return; }
  const steps = g.steps.filter((s) => !free || g.kind === 'longdiv' || (s.step !== 'carry' && s.step !== 'break'));
  // a slip in the answer itself: in the working of a long multiplication the answer may still come out right
  const slip = right ? -1 : free ? steps.findIndex((s) => s.cell[0] === 'r' || s.cell[0] === 'q') : 0;
  for (let i = 0; i < steps.length; i++) { for (const k of steps[i]!.digit.split('')) await h.key(i === slip ? String((Number(k) + 1) % 10) : k); if (!right && !free) return; }
  if (free) await done();
  if (free && right && q.level === 7) { for (const k of TYPED_KEYS(String(g.a))) await h.key(k); await h.key('Enter'); }
}
