/** Building the story bar: the whole on top, its parts below; the lit place takes the next piece. Owner: LESSON. */
import { useEffect, useRef, useState } from 'react';
import type { GameStageProps } from '../../games/types';
import { t } from '../../i18n';
import type { Of } from './widget-types';
import { Ask, Done, LabelView, Tile, who } from './parts';
import { putInRow } from './Order';
import { press, useDrag, useOnce } from './touch';
import { useTools } from './tools';

export function Bar(p: GameStageProps) {
  const q = p.question, { pieces, slots } = q.widget as Of<'bar'>, tools = useTools(p.lang, q.ask), once = useOnce(p.busy, q.id), root = useRef<HTMLDivElement>(null);
  const [row, set] = useState<(number | null)[]>(() => slots.map(() => null)), [aim, setAim] = useState<number | null>(null), want = q.answer.split(',').map(Number);
  const next = aim !== null && row[aim] === null ? aim : row.indexOf(null), bad = want.findIndex((x, k) => row[k] !== x);
  useEffect(() => { if (p.hint === 1) set((r) => r.map((x, k) => (x === want[k] ? x : null))); if (p.hint === 2 && bad >= 0) set((r) => putInRow(r, want[bad]!, bad)); }, [p.hint]); // eslint-disable-line react-hooks/exhaustive-deps
  const drag = useDrag(root, { disabled: p.busy, onDown: p.onTouch, onTap: (id) => { set(row.includes(+id) ? row.map((x) => (x === +id ? null : x)) : putInRow(row, +id, next < 0 ? undefined : next)); setAim(null); }, onDrop: (id, z) => set(z === 'tray' ? row.map((x) => (x === +id ? null : x)) : putInRow(row, +id, +z.slice(3))) });
  const tile = (i: number) => <Tile key={i} className="q-drag" data-item={i} mark={p.result ?? (p.hint > 0 && bad >= 0 && want[bad] === i ? 'glow' : undefined)} off={p.busy} {...drag(String(i))}><LabelView label={pieces[i]!} lang={p.lang} digits={p.digits} size={34} /></Tile>;
  const place = (k: number) => <div key={k} className={`q-bar-slot ${slots[k]}`} data-drop={`at:${k}`} data-first={k === next || undefined} {...(row[k] === null ? press(() => setAim(k), { onDown: p.onTouch, disabled: p.busy }) : {})}>{row[k] !== null ? tile(row[k]!) : <small>{t(who(p), slots[k] === 'whole' ? 'lesson.bar.whole' : 'lesson.bar.part')}</small>}</div>;
  const wholes = slots.map((s, k) => (s === 'whole' ? k : -1)).filter((k) => k >= 0), parts = slots.map((s, k) => (s !== 'whole' ? k : -1)).filter((k) => k >= 0);
  return (
    <div className="qs" ref={root}>
      <Ask p={p} alone={false} replay={tools.replay} />
      <div className="qs-mid"><div className="q-story-bar" data-glow={p.hint > 0 && !p.result ? '' : undefined}>
        {wholes.length > 0 && <div className="q-bar-line">{wholes.map(place)}</div>}
        <div className="q-bar-line" style={{ gridTemplateColumns: `repeat(${Math.max(1, parts.length)}, minmax(0,1fr))` }}>{parts.map(place)}</div>
      </div></div>
      <div className="qs-ans q-pieces" data-drop="tray" style={{ gridTemplateColumns: `repeat(${pieces.length}, minmax(0,1fr))` }}>{pieces.map((_, i) => (row.includes(i) ? <span key={i} /> : tile(i)))}</div>
      <div className="qs-ans"><Done p={p} ready={row.every((x) => x !== null)} onPress={() => once(() => p.onAnswer(row.join(',')))} /></div>
    </div>
  );
}
