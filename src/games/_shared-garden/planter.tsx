/** Putting flowers one by one: into a bed or a basket. Every flower is counted, and the child says when it is enough. */
import { useState } from 'react';
import type { ShapeStates } from '../../shapes/states';
import type { GameStageProps } from '../types';
import { Art, useDrag } from '../../ui/widgets';
import { Done, Stage, useFirstMove, useGame } from './base';

/** what stands in the question: how many are there already, and how many are wanted */
export function planOf(p: Pick<GameStageProps, 'question'>) {
  const q = p.question, max = q.widget.w === 'place' ? q.widget.max : 10;
  const start = q.show.shape?.shape === 'bed' ? (q.show.shape.state as ShapeStates['bed']).n : 0;
  const told = q.show.tokens?.[0] ? Number(q.show.tokens[0]) : null, top = start + max, goal = told ?? top;
  return { start, told, top, goal };
}
export function Planter({ p, id, vessel, harvest }: { p: GameStageProps; id: string; vessel: 'bed' | 'basket'; harvest: string }) {
  const g = useGame(p), { start, told, top, goal } = planOf(p), [n, set] = useState(start), [poked, poke] = useState(-1), ar = p.lang === 'ar';
  const plant = () => { if (p.busy || n >= top) return; g.touch(); set(n + 1); poke(-1); g.count(n + 1); };
  const lift = () => { if (p.busy || n <= start) return; g.touch(); set(n - 1); g.count(n - 1); };
  useFirstMove(p, () => { if (n === start) set(start + 1); });
  const drag = useDrag(g.root, { disabled: p.busy, onDown: g.touch, onTap: plant, onDrop: (_, zone) => { if (zone === 'goal') plant(); } });
  // the ten that is being filled; full tens before it stand small on top
  const cur = Math.floor(Math.max(0, (n >= goal && n % 10 === 0 ? n - 1 : n)) / 10), wrong = p.result === 'wrong';
  return (
    <Stage g={g} id={id} harvest={harvest} foot={
      <div className="gg-tools">
        <button type="button" className="gg-btn gg-source q-carry" aria-label={ar ? 'وردة' : 'flower'} disabled={p.busy} {...drag('seed')}><Art kind="flower" size={58} look={1} /></button>
        <button type="button" className="gg-btn gg-undo" data-undo="" aria-label={ar ? 'شيل وردة' : 'take one out'} disabled={p.busy || n <= start} onClick={lift}>
          <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path d="M14 9L6 17l8 8M7 17h17a9 9 0 0 1 0 18h-6" fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <Done g={g} ready={n > start} onPress={() => g.answer(String(n - start))} />
      </div>}>
      {told !== null && <div className="gg-sign gg-target" data-glow={p.hint >= 1 || undefined} dir="ltr"><span className="num">{g.num(told)}</span><Art kind="flower" size={34} /></div>}
      {cur > 0 && <div className="gg-tens">{Array.from({ length: cur }, (_, i) => <span key={i} className="gg-ten"><Art kind="flower" size={22} /><b className="num">{g.num(10)}</b></span>)}</div>}
      <div className={`gg-${vessel}`} data-drop="goal" data-full={(n === goal && p.result === 'right') || undefined}>
        {vessel === 'basket' && <svg className="gg-handle" viewBox="0 0 200 70" aria-hidden="true"><path d="M14 68C24 -12 176 -12 186 68" fill="none" stroke="var(--ink)" strokeWidth="15" strokeLinecap="round" /><path d="M14 68C24 -12 176 -12 186 68" fill="none" stroke="#C98A4B" strokeWidth="9" strokeLinecap="round" /></svg>}
        <div className="gg-ten-frame" dir="ltr">
          {Array.from({ length: 10 }, (_, k) => {
            const i = cur * 10 + k, full = i < n, wanted = !full && i < goal && i < top;
            return (
              <button key={i} type="button" className="gg-spot" data-spot={full ? 'full' : wanted ? 'want' : 'free'} data-added={(full && i >= start) || undefined} data-poked={poked === i || undefined}
                data-glow={(wanted && (p.hint >= 1 || wrong) && (told === null || p.hint >= 2 || wrong)) || undefined} data-over={(full && wrong && i >= goal) || undefined} disabled={p.busy || i >= top}
                aria-label={g.num(i + 1)} onPointerDown={(e) => { if (e.button > 0) return; if (full) { g.touch(); g.count(i + 1); poke(i); } else plant(); }} onClick={(e) => { if (e.detail === 0 && !full) plant(); }}>
                {full && <Art kind="flower" size={52} look={i < start ? 0 : 1} />}
              </button>
            );
          })}
        </div>
      </div>
      <output className="gg-tally num" aria-live="polite">{p.hint >= 2 || p.result === 'right' ? g.num(n) : ''}</output>
    </Stage>
  );
}
