import { useState, type FC } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { Art } from '../../ui/widgets';
import { say } from '../../content/voice';
import { Planter } from '../_shared-garden/planter';
import { Signs, Stage as Frame, useAfterSlip, useFirstMove, useGame } from '../_shared-garden/base';

/** counting: every seedling he touches blooms and is counted once; then he says how many he planted */
const Count: FC<GameStageProps> = (p) => {
  const g = useGame(p), q = p.question, hits = q.widget.w === 'tap-all' ? q.widget.hits : [], kind = (q.show.shape?.state as { kind?: string } | undefined)?.kind;
  const [open, set] = useState<string[]>([]), [wiggle, shake] = useState('');
  const bloom = (id: string) => {
    if (p.busy) return; g.touch();
    if (open.includes(id)) { shake(id); g.count(open.indexOf(id) + 1); return; }
    const next = [...open, id]; set(next); g.count(next.length); shake('');
    if (next.length === hits.length && !q.choices.length) g.answer(String(next.length));
  };
  useAfterSlip(p, () => { set([]); shake(''); });
  useFirstMove(p, () => set((o) => (o.length || !hits.length ? o : [hits[0]!])));
  const all = open.length === hits.length, cols = hits.length > 12 ? 5 : hits.length > 4 ? 4 : Math.max(2, hits.length), size = hits.length > 12 ? 58 : 72;
  return (
    <Frame g={g} id="plant-flowers" harvest="flower" foot={q.choices.length ? <div style={{ visibility: all ? undefined : 'hidden' }}><Signs g={g} /></div> : null}>
      <div className="gg-meadow" dir="ltr" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)` }}>
        {hits.map((id, i) => (
          <button key={id} type="button" className="gg-mound" data-hit={id} data-open={open.includes(id) || undefined} data-wiggle={wiggle === id || undefined} data-glow={(p.hint >= 1 && !open.includes(id)) || undefined}
            style={{ width: size, height: size, translate: `0 ${[0, 9, -5, 6, -8][i % 5]}px` }} aria-label={g.num(i + 1)} onPointerDown={() => bloom(id)} onClick={(e) => { if (e.detail === 0) bloom(id); }}>
            {open.includes(id) ? <Art kind={kind ?? 'flower'} size={size - 8} look={i} /> : <svg viewBox="-17 -17 34 34" width={size - 14} height={size - 14} aria-hidden="true"><ellipse cx="0" cy="9" rx="13" ry="6" fill="var(--soil)" stroke="var(--ink)" strokeWidth="1.8" /><path d="M0 8V-1M0 0C-2-8-10-7-11-4-8 1-3 1 0 0M0-2C2-10 10-10 11-7 9-1 3-1 0-2" fill="#4FA66A" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" /></svg>}
          </button>
        ))}
      </div>
      {all && q.choices.length > 0 && <Ask g={g} />}
    </Frame>
  );
};
/** "how many?" once the last one bloomed */
function Ask({ g }: { g: ReturnType<typeof useGame> }) {
  useState(() => { setTimeout(() => { if (!g.p.busy) g.tools.say(say('lesson.how-many', g.p.gender)); }, 900); });
  return <div className="gg-q num" aria-hidden="true">{g.p.lang === 'ar' ? '؟' : '?'}</div>;
}
const Stage: FC<GameStageProps> = (p) => (p.question.widget.w === 'tap-all' ? <Count {...p} /> : <Planter p={p} id="plant-flowers" vessel="bed" harvest="flower" />);
export default { id: 'plant-flowers', Stage, instruction: 'game.plant-flowers', demo: ['.gg-source, .gg-mound', '.gg-spot, .gg-mound:nth-child(2)'] } satisfies GameDef;
