/** The hand that shows the move the first time. It goes away with the first touch and never sits on the way of a finger. Owner: LESSON. */
import { useEffect, useState, type RefObject } from 'react';
import type { Widget } from '../../types';

/** what to show for a widget when no game does it; choosing and typing need no hand */
export const HAND: Partial<Record<Widget['w'], string[]>> = {
  'tap-all': ['0', '1'], place: ['.q-carry', '[data-drop="bed"]'], line: ['[data-train]', '.q-line'], order: ['[data-item]', '[data-drop="at:0"]'], pairs: ['[data-end="l0"]', '[data-end="r0"]'], trace: ['.q-pen', '.q-trace > svg'],
  sort: ['[data-item]', '[data-bin="0"]'], pick: ['[data-item="0"]', '[data-item="1"]'], cells: ['.q-cells i', '.q-cells'], bank: ['[data-plus]', '[data-plus]'], bar: ['[data-item]', '[data-drop="at:0"]'],
};
export function Hand({ root, steps, onEnd }: { root: RefObject<HTMLElement | null>; steps: string[]; onEnd(): void }) {
  const [at, set] = useState<{ x: number; y: number; down: boolean } | null>(null);
  useEffect(() => {
    const el = root.current; if (!el) return; let live = true; const timers: ReturnType<typeof setTimeout>[] = [];
    const spot = (s: string) => { const x = el.querySelector(`[data-hit="${CSS.escape(s)}"]`) ?? (() => { try { return el.querySelector(s); } catch { return null; } })(); const a = x?.getBoundingClientRect(), b = el.getBoundingClientRect(); return a ? { x: a.left + a.width / 2 - b.left, y: a.top + a.height / 2 - b.top } : null; };
    const list = steps.map(spot).filter((p) => p !== null); if (!list.length) { onEnd(); return; }
    const plan = (ms: number, f: () => void) => { timers.push(setTimeout(() => live && f(), ms)); };
    list.forEach((p, i) => { plan(500 + i * 900, () => set({ ...p, down: false })); plan(900 + i * 900, () => set({ ...p, down: true })); });
    plan(700 + list.length * 900, () => { set(null); onEnd(); });
    const stop = () => { live = false; set(null); onEnd(); }; el.addEventListener('pointerdown', stop, { once: true });
    return () => { live = false; timers.forEach(clearTimeout); el.removeEventListener('pointerdown', stop); };
  }, [steps.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!at) return null;
  return <svg className="q-hand" data-hand="" data-down={at.down || undefined} style={{ left: at.x, top: at.y }} width={64} height={76} viewBox="0 0 64 76" aria-hidden="true"><path d="M22 6c4-4 11-2 11 5v23l14 4c8 2 11 8 10 15l-3 15H24L9 48c-3-5 3-10 8-7l5 4z" fill="var(--white)" stroke="var(--ink)" strokeWidth={3.5} strokeLinejoin="round" /></svg>;
}
