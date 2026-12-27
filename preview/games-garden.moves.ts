/** Plays a garden game like a child: touches the game's own things. Used by the unit tests and the phone test. */
import type { Question } from '../src/types';

export interface Hands { tap(selector: string): Promise<void>; wait(ms: number): Promise<void>; key(k: string): Promise<void>; has(selector: string): boolean | Promise<boolean> }
const next = (v: string): string => String(Number.parseInt(v, 10) + 1);

export async function play(q: Question, right: boolean, h: Hands): Promise<void> {
  const w = q.widget, want = q.answer, other = q.choices.find((c) => c.value !== want)?.value;
  const choose = async (v: string) => h.tap(`[data-choice="${v}"]`);
  if (w.w === 'tap-all') { for (const x of w.hits) await h.tap(`[data-hit="${x}"]`); if (q.choices.length) await choose(right ? want : other!); return; }
  if (w.w === 'place') { const n = right ? Number(want) : Number(want) > 1 ? Number(want) - 1 : 2; for (let i = 0; i < n; i++) await h.tap('.q-carry'); return h.tap('[data-done]'); }
  if (w.w === 'choices') return choose(right ? want : other!);
  if (w.w === 'type') { const v = right ? want : next(want); for (const k of v.split('')) await h.key(k); return h.key('Enter'); }
  if (w.w === 'line') { await h.tap(`[data-tile="${right ? want : Number(want) === w.to ? Number(want) - 1 : next(want)}"]`); return h.tap('[data-done]'); }
  if (w.w === 'order') { const l = want.split(','); if (!right) [l[0], l[1]] = [l[1]!, l[0]!]; for (const i of l) await h.tap(`[data-item="${i}"]`); return h.tap('[data-done]'); }
  if (w.w === 'pairs') { const l = want.split(',').map((x) => x.split('-')), r = l.map((x) => x[1]!); if (!right) [r[0], r[1]] = [r[1]!, r[0]!]; for (let i = 0; i < l.length; i++) { await h.tap(`[data-end="r${r[i]}"]`); await h.tap(`[data-end="l${l[i]![0]}"]`); } return; }
  if (w.w === 'sort') { const b = want.split(','); for (let i = 0; i < b.length; i++) { await h.tap(`[data-item="${i}"]`); await h.tap(`[data-bin="${right || i ? b[i] : b[i] === '0' ? 1 : 0}"]`); } return; }
  throw new Error(`No move for ${w.w}`);
}
