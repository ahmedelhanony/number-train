/** Putting tiles in order: short ones stand in numbered places, long ones get their number by touch. Owner: LESSON. */
import { useEffect, useRef, useState } from 'react';
import type { GameStageProps } from '../../games/types';
import { digitsOf } from '../kit';
import type { Of } from './widget-types';
import { Ask, Done, LabelView, Pic, Tile, labelText, usePicture } from './parts';
import { useDrag, useOnce } from './touch';
import { useTools } from './tools';

/** tile `i` goes to place `at` (or the first free one); the tile that stood there takes its old place */
export function putInRow(row: (number | null)[], i: number, at?: number): (number | null)[] {
  const from = row.indexOf(i), next = row.map((x) => (x === i ? null : x)), k = at ?? next.indexOf(null);
  if (k < 0) return row;
  if (from >= 0 && next[k] !== null) next[from] = next[k]!;
  next[k] = i; return next;
}
export function Order(p: GameStageProps) {
  const q = p.question, { items } = q.widget as Of<'order'>, tools = useTools(p.lang, q.ask), once = useOnce(p.busy, q.id), root = useRef<HTMLDivElement>(null), { spec } = usePicture(p);
  const right = q.answer.split(',').map(Number), stack = items.some((l) => l.t === 'text' || labelText(l, p.lang).length > 9);
  const [row, set] = useState<(number | null)[]>(() => items.map(() => null)), full = row.every((x) => x !== null);
  const bad = right.findIndex((x, k) => row[k] !== x);
  useEffect(() => { if (p.hint === 2 && bad >= 0) set((r) => putInRow(r, right[bad]!, bad)); }, [p.hint]); // eslint-disable-line react-hooks/exhaustive-deps
  const take = (i: number) => set((r) => { const left = r.filter((x) => x !== i); return stack ? [...left, ...Array(r.length - left.length).fill(null)] : r.map((x) => (x === i ? null : x)); });
  const drag = useDrag(root, { disabled: p.busy, onDown: p.onTouch, onTap: (id) => (row.includes(+id) ? take(+id) : set(putInRow(row, +id))), onDrop: (id, zone) => (zone === 'tray' ? take(+id) : set(putInRow(row, +id, +zone.slice(3)))) });
  const tile = (i: number) => <Tile key={i} className={`q-drag ${stack ? 'q-long' : ''}`} data-item={i} mark={p.result ?? (p.hint > 0 && bad >= 0 && right[bad] === i ? 'glow' : undefined)} off={p.busy} {...drag(String(i))}><LabelView label={items[i]!} lang={p.lang} digits={p.digits} size={stack ? 26 : 34} /></Tile>;
  const send = () => once(() => p.onAnswer(row.join(',')));
  if (stack) return (
    <div className="qs" ref={root}>
      <Ask p={p} alone={false} replay={tools.replay} />
      <div className="qs-mid q-order-list">{items.map((_, i) => <div key={i} className="q-order-step"><b className="num" data-on={row.includes(i) || undefined}>{row.includes(i) ? digitsOf(row.indexOf(i) + 1, p.digits) : ''}</b>{tile(i)}</div>)}</div>
      <div className="qs-ans"><Done p={p} ready={full} onPress={send} /></div>
    </div>
  );
  return (
    <div className="qs" ref={root}>
      <Ask p={p} alone={false} replay={tools.replay} />
      {spec && <div className="qs-mid"><Pic p={p} spec={spec} /></div>}
      <div className={`q-order ${spec ? '' : 'q-grow'}`} dir={p.digits === 'arab' ? 'rtl' : 'ltr'}>
        <div className="q-order-row" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0,1fr))` }}>{row.map((x, k) => <div key={k} className="q-place" data-drop={`at:${k}`} data-first={k === row.indexOf(null) || undefined}>{x !== null ? tile(x) : <small className="num">{digitsOf(k + 1, p.digits)}</small>}</div>)}</div>
        <div className="q-order-row tray-row" data-drop="tray" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0,1fr))` }}>{items.map((_, i) => (row.includes(i) ? <span key={i} /> : tile(i)))}</div>
      </div>
      <div className="qs-ans"><Done p={p} ready={full} onPress={send} /></div>
    </div>
  );
}
