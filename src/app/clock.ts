/** The only place that reads the time, so tests can move it. Owner: APP. */
let shift = 0;
export const clock = {
  now: (): number => Date.now() + shift,
  /** tests only */
  move(ms: number) { shift += ms; },
  reset() { shift = 0; },
};
export const dayKey = (at: number): string => { const d = new Date(at); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
declare global { interface Window { __clock?: typeof clock } }
if (typeof window !== 'undefined') window.__clock = clock;
