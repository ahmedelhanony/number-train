import { useState, type FC } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { Art, LabelView, useDrag } from '../../ui/widgets';
import { Queue } from '../_shared-garden/queue';
import { Versus } from '../_shared-garden/versus';
import { Stage as Frame, useAfterSlip, useFirstMove, useGame } from '../_shared-garden/base';

/** each rabbit gets the carrot that fits him */
const Feeding: FC<GameStageProps> = (p) => {
  const g = useGame(p), w = p.question.widget, left = w.w === 'pairs' ? w.left : [], right = w.w === 'pairs' ? w.right : [], ar = p.lang === 'ar';
  const want = new Map(p.question.answer.split(',').map((x) => x.split('-').map(Number) as [number, number]));
  const [got, set] = useState<(number | null)[]>(() => left.map(() => null)), [held, hold] = useState<number | null>(null), [card, choose] = useState<number | null>(null);
  const give = (r: number, l: number) => {
    if (p.busy) return;
    const next = got.map((x, k) => (k === l ? r : x === r ? null : x)); set(next); hold(null); choose(null);
    const label = right[r]!; if (label.t === 'num') g.count(Number(label.v));
    if (next.every((x) => x !== null)) g.answer(next.map((x, i) => `${i}-${x}`).join(','));
  };
  useAfterSlip(p, () => { set((s) => s.map((x, i) => (x === want.get(i) ? x : null))); hold(null); });
  useFirstMove(p, () => { const i = got.findIndex((x, k) => x !== want.get(k)); if (i >= 0) set((s) => s.map((x, k) => (k === i ? want.get(i)! : x === want.get(i) ? null : x))); });
  const drag = useDrag(g.root, { disabled: p.busy, onDown: g.touch, onTap: (id) => (card !== null ? give(+id, card) : hold(+id)), onDrop: (id, zone) => { if (zone.startsWith('r:')) give(+id, +zone.slice(2)); } });
  const carrot = (r: number) => (
    <button type="button" className="gg-carrot" data-end={`r${r}`} data-held={held === r || undefined} data-glow={(p.hint >= 1 && held === null && !got.includes(r) && r === want.get(got.indexOf(null))) || undefined} {...drag(String(r))}>
      <Art kind="carrot" size={46} /><span className="gg-plate"><LabelView label={right[r]!} lang={p.lang} digits={p.digits} size={30} /></span>
    </button>
  );
  return (
    <Frame g={g} id="rabbit-carrot" harvest="carrot">
      <div className="gg-hutches">
        {left.map((l, i) => (
          <div key={i} className="gg-hutch" data-drop={`r:${i}`} data-glow={(p.hint >= 1 && held !== null && want.get(i) === held) || undefined}>
            <button type="button" className="gg-card" data-end={`l${i}`} aria-label={ar ? 'أرنب' : 'rabbit'} data-held={card === i || undefined} onClick={() => { g.touch(); if (held !== null) give(held, i); else choose(i); }}><LabelView label={l} lang={p.lang} digits={p.digits} size={30} /></button>
            <Art kind="rabbit" size={50} />
            <div className="gg-mouth">{got[i] != null ? carrot(got[i]!) : null}</div>
          </div>
        ))}
      </div>
      <div className="gg-carrots" style={{ gridTemplateColumns: `repeat(${right.length}, minmax(0,1fr))` }}>{right.map((_, r) => (got.includes(r) ? <span key={r} /> : <div key={r}>{carrot(r)}</div>))}</div>
    </Frame>
  );
};
const Stage: FC<GameStageProps> = (p) => {
  const w = p.question.widget.w;
  if (w === 'pairs') return <Feeding {...p} />;
  if (w === 'order') return <Queue p={p} id="rabbit-carrot" harvest="carrot" body={() => <Art kind="rabbit" size={62} />} lead={<div className="gg-lead"><Art kind="carrot" size={72} /></div>} />;
  return <Versus p={p} id="rabbit-carrot" kinds={['rabbit', 'carrot']} harvest="carrot" />;
};
export default { id: 'rabbit-carrot', Stage, instruction: 'game.rabbit-carrot', demo: ['.gg-row-item, .gg-walker, .gg-carrot', '[data-choice="left"], .gg-place, .gg-hutch'] } satisfies GameDef;
