import { useLayoutEffect, useState, type FC } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { Art, LabelView, ShapeBox, labelOf } from '../../ui/widgets';
import { Ear, Signs, Stage as Frame, useGame, wrongOne } from '../_shared-garden/base';

const PETALS = ['#FF8FB3', '#FFC93C', '#6FB7E9', '#B58CCB'];
/** covered after its short look; it comes back with a hint */
function useGlance(p: GameStageProps): boolean {
  const ms = p.question.show.flashMs, [gone, set] = useState(false);
  useLayoutEffect(() => { set(false); if (!ms || p.hint > 0) return; const t = setTimeout(() => set(true), ms + 900); return () => clearTimeout(t); }, [p.question.id, ms, p.hint]);
  return gone && p.result !== 'right';
}
/** he hears or sees a number and sends the butterfly to its flower */
const Stage: FC<GameStageProps> = (p) => {
  const g = useGame(p), q = p.question, covered = useGlance(p), [to, fly] = useState<{ x: number; y: number } | null>(null);
  const pick = (v: string) => {
    const root = g.root.current, el = root?.querySelector(`[data-choice="${v}"]`);
    if (root && el) { const a = el.getBoundingClientRect(), b = root.getBoundingClientRect(); fly({ x: a.left - b.left + a.width / 2, y: a.top - b.top + 6 }); }
    g.answer(v);
  };
  if (to && !p.result && !p.busy) fly(null);
  const n = q.choices.length, pictures = q.choices.some((c) => c.label?.t === 'shape'), ar = p.lang === 'ar';
  return (
    <Frame g={g} id="butterfly-number" harvest="flower">
      <div className="gg-show">
        {q.type === 'hear-pick' && <Ear g={g} glow={p.hint >= 1} label={ar ? 'اسمع الرقم تاني' : 'hear the number again'} />}
        {q.show.tokens && <div className="gg-sign gg-target" data-glow={p.hint >= 1 || undefined}><span className="num">{g.num(q.show.tokens[0]!)}</span></div>}
        {q.show.shape && <div className="gg-pic" data-covered={covered || undefined} data-glow={p.hint >= 1 || undefined}><ShapeBox spec={q.show.shape} lang={p.lang} digits={p.digits} motion={p.motion} />
          {covered && <svg className="gg-cover" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M2 30C14-6 80-8 98 30 80 68 14 66 2 30Z" fill="#4FA66A" stroke="var(--ink)" strokeWidth="1.5" /><path d="M6 30H94M30 30l12-16M48 30l12-18M64 30l10-12M32 30l12 16M50 30l12 18M66 30l10 12" fill="none" stroke="#1F7A50" strokeWidth="1.6" strokeLinecap="round" /></svg>}</div>}
      </div>
      <div className="gg-flyer" data-flown={to ? '' : undefined} style={to ? { left: to.x, top: to.y } : undefined} aria-hidden="true"><Art kind="butterfly" size={66} /></div>
      <Signs g={g} onPick={pick} faded={wrongOne(p)} cols={pictures ? 2 : n === 4 ? 2 : n} className={pictures ? '' : 'gg-blooms'}
        {...(pictures ? {} : { render: (c) => (
          <span className="gg-bloom" data-drop={`v:${c.value}`}>
            <svg viewBox="-50 -50 100 100" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx="0" cy="-29" rx="17" ry="20" fill={PETALS[q.choices.indexOf(c) % 4]} stroke="var(--ink)" strokeWidth="2.5" transform={`rotate(${(i * 360) / 7})`} />)}<circle r="27" fill="var(--white)" stroke="var(--ink)" strokeWidth="2.5" /></svg>
            <LabelView label={labelOf(c)} lang={p.lang} digits={p.digits} size={38} />
          </span>) })} />
    </Frame>
  );
};
export default { id: 'butterfly-number', Stage, instruction: 'game.butterfly-number', demo: ['.gg-flyer', '[data-choice]'] } satisfies GameDef;
