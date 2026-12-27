import { useEffect, useState, type FC } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { Art, ShapeBox } from '../../ui/widgets';
import { Signs, Stage as Frame, useGame } from '../_shared-garden/base';

/** the leaf that hides; it lifts when the answer is found */
const Leaf = ({ up }: { up?: boolean }) => (
  <svg className="gg-cover" data-up={up || undefined} viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M2 30C14-6 80-8 98 30 80 68 14 66 2 30Z" fill="#4FA66A" stroke="var(--ink)" strokeWidth="1.8" /><path d="M6 30H94M30 30l12-16M48 30l12-18M64 30l10-12M32 30l12 16M50 30l12 18M66 30l10 12" fill="none" stroke="#1F7A50" strokeWidth="1.8" strokeLinecap="round" /></svg>
);
/** 'wait' under the leaf, 'look' for a moment, then 'gone' */
function useLook(p: GameStageProps): 'wait' | 'look' | 'gone' {
  const ms = p.question.show.flashMs ?? 1500, [at, set] = useState<'wait' | 'look' | 'gone'>('wait');
  useEffect(() => {
    set('wait'); const a = setTimeout(() => set('look'), 700), b = setTimeout(() => set('gone'), 700 + ms);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [p.question.id, ms]);
  return p.hint > 0 || p.result === 'right' ? 'look' : at;
}
/** the sparrow's glance: see for a moment and say how many */
const Glance: FC<GameStageProps> = (p) => {
  const g = useGame(p), q = p.question, at = useLook(p);
  return (
    <Frame g={g} id="quick-look" harvest="bird" foot={<Signs g={g} />}>
      <div className="gg-glance">
        <div className="gg-bird" data-look={at === 'look' || undefined}><Art kind="bird" size={76} /></div>
        <div className="gg-nest" data-drop="goal" data-glow={p.hint >= 1 || undefined} data-covered={at !== 'look' || undefined}>
          {q.show.shape && <ShapeBox spec={q.show.shape} lang={p.lang} digits={p.digits} motion={false} />}
          {at !== 'look' && <Leaf />}
        </div>
      </div>
    </Frame>
  );
};
/** so many in all, some in sight, the rest under the leaf */
const Hiding: FC<GameStageProps> = (p) => {
  const g = useGame(p), [, n, seen] = p.question.prompt.split(':').map(Number) as [number, number, number], rest = n - seen;
  const open = p.result === 'right', kind = 'flower';
  const flowers = (count: number, from: number, look: number) => Array.from({ length: count }, (_, i) => (
    <button key={i} type="button" className="gg-row-item" data-count={from + i} aria-label={g.num(from + i + 1)} style={{ width: n > 10 ? 30 : 56, height: n > 10 ? 36 : 58 }} onClick={() => { g.touch(); g.count(from + i + 1); }}><Art kind={kind} size={n > 10 ? 30 : 52} look={look} /></button>
  ));
  return (
    <Frame g={g} id="quick-look" harvest="bird" foot={<Signs g={g} />}>
      <div className="gg-sign gg-target" data-glow={p.hint >= 1 || undefined}><span className="num">{g.num(n)}</span><Art kind={kind} size={34} /></div>
      <div className="gg-parts" dir="ltr">
        <div className="gg-part" data-glow={p.hint >= 1 || undefined}>{flowers(seen, 0, 0)}</div>
        <div className="gg-part gg-under" data-drop="goal" data-open={open || undefined}>
          {open ? flowers(rest, seen, 1) : p.hint >= 2 && rest > 0 ? flowers(1, seen, 1) : null}
          <Leaf up={open || p.hint >= 2} />
        </div>
      </div>
    </Frame>
  );
};
const Stage: FC<GameStageProps> = (p) => (p.question.type === 'hidden-part' ? <Hiding {...p} /> : <Glance {...p} />);
export default { id: 'quick-look', Stage, instruction: 'game.quick-look', demo: ['.gg-nest, .gg-row-item', '[data-choice]'] } satisfies GameDef;
