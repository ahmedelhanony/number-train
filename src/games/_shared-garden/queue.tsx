/** Three in a line, smallest first: each one is touched or carried to its place. */
import { useState, type ReactNode } from 'react';
import type { GameStageProps } from '../types';
import { LabelView, useDrag } from '../../ui/widgets';
import { putInRow } from '../../ui/widgets/Order';
import { Done, Stage, useFirstMove, useGame } from './base';

export function Queue({ p, id, harvest, body, lead }: { p: GameStageProps; id: string; harvest: string; body: (i: number) => ReactNode; lead?: ReactNode }) {
  const g = useGame(p), q = p.question, items = q.widget.w === 'order' ? q.widget.items : [], right = q.answer.split(',').map(Number), ar = p.lang === 'ar';
  const [row, set] = useState<(number | null)[]>(() => items.map(() => null)), full = row.every((x) => x !== null), bad = right.findIndex((x, k) => row[k] !== x);
  const value = (i: number) => { const l = items[i]!; return l.t === 'num' ? Number(l.v) : i; };
  const put = (i: number, k?: number) => { if (p.busy) return; set((r) => putInRow(r, i, k)); g.count(value(i)); };
  const take = (i: number) => { if (!p.busy) set((r) => r.map((x) => (x === i ? null : x))); };
  useFirstMove(p, () => { if (bad >= 0) set((r) => putInRow(r, right[bad]!, bad)); });
  const drag = useDrag(g.root, { disabled: p.busy, onDown: g.touch, onTap: (s) => (row.includes(+s) ? take(+s) : put(+s)), onDrop: (s, zone) => (zone === 'tray' ? take(+s) : put(+s, +zone.slice(3))) });
  const one = (i: number) => (
    <button type="button" key={i} className="gg-walker" data-item={i} data-mark={p.result ?? (p.hint >= 1 && bad >= 0 && right[bad] === i ? 'glow' : undefined)} {...drag(String(i))}>
      {body(i)}<span className="gg-plate"><LabelView label={items[i]!} lang={p.lang} digits={p.digits} size={34} /></span>
    </button>
  );
  const dir = p.digits === 'arab' ? 'rtl' : 'ltr', cols = { gridTemplateColumns: `repeat(${items.length}, minmax(0,1fr))` };
  return (
    <Stage g={g} id={id} harvest={harvest} foot={<Done g={g} ready={full} onPress={() => g.answer(row.join(','))} />}>
      {lead}
      <div className="gg-line" dir={dir} style={cols}>
        {row.map((x, k) => (
          <div key={k} className="gg-place" data-drop={`at:${k}`} data-next={k === row.indexOf(null) || undefined}>
            {x !== null ? one(x) : <b className="num">{g.num(k + 1)}</b>}
          </div>
        ))}
      </div>
      {/* from the small one: a little hill first, then a big one */}
      <svg className="gg-grow" viewBox="0 0 300 36" aria-hidden="true" style={{ transform: dir === 'rtl' ? 'scaleX(-1)' : undefined }}><path d="M6 32L292 4V32Z" fill="var(--sun)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" /></svg>
      <div className="gg-tray" data-drop="tray" dir={dir} style={cols} aria-label={ar ? 'المستنيين' : 'waiting'}>{items.map((_, i) => (row.includes(i) ? <span key={i} /> : one(i)))}</div>
    </Stage>
  );
}
