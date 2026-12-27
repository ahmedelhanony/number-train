import { useState, type FC } from 'react';
import type { GameDef, GameStageProps } from '../types';
import type { Label } from '../../types';
import { Art, LabelView, useDrag } from '../../ui/widgets';
import { Planter } from '../_shared-garden/planter';
import { Stage as Frame, useAfterSlip, useFirstMove, useGame } from '../_shared-garden/base';

/** a bead label stands for a colour: the flower of that colour */
const colourOf = (l: Label): number | null => (l.t === 'shape' && l.v.shape === 'beads' ? Number((l.v.state as { beads: number[] }).beads[0]) : null);
/** the other mode of the basket: each flower (or picture) into the basket it belongs to */
const Sorting: FC<GameStageProps> = (p) => {
  const g = useGame(p), w = p.question.widget, bins = w.w === 'sort' ? w.bins : [], items = w.w === 'sort' ? w.items : [], want = p.question.answer.split(',').map(Number), ar = p.lang === 'ar';
  const [in_, set] = useState<(number | null)[]>(() => items.map(() => null)), [held, hold] = useState<number | null>(null);
  const put = (i: number, bin: number) => {
    if (p.busy || in_[i] === bin) return;
    const next = in_.map((x, k) => (k === i ? bin : x)); set(next); hold(null); g.count(next.filter((x) => x === bin).length);
    if (next.every((x) => x !== null)) g.answer(next.join(','));
  };
  // the ones in the wrong basket hop back out
  useAfterSlip(p, () => { set((s) => s.map((x, i) => (x === want[i] ? x : null))); hold(null); });
  useFirstMove(p, () => { const i = in_.findIndex((x, k) => x !== want[k]); if (i >= 0) set((s) => s.map((x, k) => (k === i ? want[i]! : x))); });
  const drag = useDrag(g.root, { disabled: p.busy, onDown: g.touch, onTap: (id) => hold(+id), onDrop: (id, zone) => { if (zone.startsWith('bin:')) put(+id, +zone.slice(4)); } });
  const face = (l: Label, size: number) => { const c = colourOf(l); return c === null ? <LabelView label={l} lang={p.lang} digits={p.digits} size={34} /> : <Art kind="flower" look={c} size={size} />; };
  const item = (i: number, small?: boolean) => {
    const picture = colourOf(items[i]!) === null;
    return <button type="button" key={i} className={`gg-loose ${picture ? 'gg-picture' : ''} ${small ? 'gg-small' : ''}`} data-item={i} data-held={held === i || undefined} data-glow={(p.hint >= 1 && held === null && i === in_.findIndex((x) => x === null)) || undefined} aria-label={ar ? 'وردة' : 'flower'} {...drag(String(i))}>{face(items[i]!, small ? 34 : 72)}</button>;
  };
  return (
    <Frame g={g} id="flower-basket" harvest="flower">
      <div className="gg-meadow gg-loose-lot">{items.map((_, i) => (in_[i] === null ? item(i) : <span key={i} />))}</div>
      <div className="gg-bins" style={{ gridTemplateColumns: `repeat(${bins.length}, minmax(0,1fr))` }}>
        {bins.map((l, b) => (
          <div key={b} className="gg-bin" data-bin={b} data-drop={`bin:${b}`} data-glow={(p.hint >= 1 && held !== null && want[held] === b) || undefined} role="button" tabIndex={0} aria-label={ar ? `سلة ${g.num(b + 1)}` : `basket ${b + 1}`}
            onClick={() => { if (held !== null) { g.touch(); put(held, b); } }} onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && held !== null) put(held, b); }}>
            <span className="gg-bin-sign">{face(l, 46)}</span>
            <span className="gg-bin-in">{items.map((_, i) => (in_[i] === b ? item(i, true) : null))}</span>
          </div>
        ))}
      </div>
    </Frame>
  );
};
const Stage: FC<GameStageProps> = (p) => (p.question.widget.w === 'sort' ? <Sorting {...p} /> : <Planter p={p} id="flower-basket" vessel="basket" harvest="flower" />);
export default { id: 'flower-basket', Stage, instruction: 'game.flower-basket', demo: ['.gg-source, .gg-loose', '.gg-spot, .gg-bin'] } satisfies GameDef;
