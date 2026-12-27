/** Filling the empty places of the box or the helper table, one after another. Owner: LESSON. */
import { useEffect, useState } from 'react';
import type { GameStageProps } from '../../games/types';
import type { ShapeStates } from '../../shapes/states';
import { digitsOf } from '../kit';
import type { Of } from './widget-types';
import { AnswerArea } from './AnswerArea';
import { Ask, Pic, Sum } from './parts';
import { press, useOnce } from './touch';
import { useTools } from './tools';

export function Fill(p: GameStageProps) {
  const q = p.question, { slots } = q.widget as Of<'fill'>, tools = useTools(p.lang, q.ask), once = useOnce(p.busy, q.id), shape = q.show.shape;
  const [got, set] = useState<string[]>(() => slots.map(() => '')), [at, setAt] = useState(0), [round, setRound] = useState(0), slot = slots[at]!;
  const wrong = slots.findIndex((s, i) => got[i] !== s.answer);
  useEffect(() => { if (p.hint > 0 && p.result === null && wrong >= 0) { set((g) => g.map((v, i) => (v === slots[i]!.answer ? v : p.hint === 2 && i === wrong ? slots[i]!.answer : ''))); setAt(p.hint === 2 && wrong < slots.length - 1 ? wrong + 1 : wrong); } }, [p.hint, p.result]); // eslint-disable-line react-hooks/exhaustive-deps
  const type = (v: string) => set((g) => g.map((x, i) => (i === at ? v : x)));
  const done = (v: string) => {
    const all = got.map((x, i) => (i === at ? v : x)), next = all.findIndex((x, i) => !x && i !== at); set(all); setRound(round + 1);
    if (next >= 0) setAt(next); else once(() => p.onAnswer(all.join(',')));
  };
  const aim = (id: string) => { const i = slots.findIndex((s) => s.id === id); if (i >= 0 && !p.busy) { p.onTouch(); setAt(i); setRound(round + 1); } };
  const mark = (i: number) => (i === at && !p.result ? 'now' : p.result ?? (p.hint > 0 && i === wrong ? 'glow' : undefined));
  let picture;
  if (shape?.shape === 'helper') {
    const h = shape.state as ShapeStates['helper'];
    picture = <div className="q-helper" dir={p.digits === 'arab' ? 'rtl' : 'ltr'}>{[1, 2, 5, 10].map((k) => { const i = slots.findIndex((s) => s.id === String(k)); return (
      <div key={k} className="q-helper-row"><span className="num">{digitsOf(k, p.digits)} × {digitsOf(h.divisor, p.digits)}</span><b className="num">=</b>
        {i < 0 ? <span className="num given-value">{digitsOf(k * h.divisor, p.digits)}</span> : <button type="button" className="num q-slot-box" data-slot={slots[i]!.id} data-mark={mark(i)} {...press(() => aim(String(k)), { disabled: p.busy })}>{digitsOf(got[i]!, p.digits) || '\u00A0'}</button>}</div>); })}</div>;
  } else if (shape) {
    const b = shape.state as ShapeStates['box'], value = (id: string) => { const i = slots.findIndex((s) => s.id === id); return i < 0 ? undefined : got[i] ? Number(got[i]) : null; };
    const spec = shape.shape === 'box' ? { shape: 'box', state: { ...b, touch: true, total: undefined, cells: b.cells.map((r, y) => r.map((c, x) => value(`${y}-${x}`) ?? (value(`${y}-${x}`) === null ? null : c))), glow: /^\d-\d$/.test(slot.id) ? slot.id.split('-').map(Number) : null } } : shape;
    picture = <Pic p={p} spec={spec} onHit={aim} />;
  }
  const total = slots.findIndex((s) => s.id === 'total'), parts = slots.filter((s) => s.id !== 'total').map((s) => got[slots.indexOf(s)] || '?');
  const onTotal = total >= 0 && at === total;
  return (
    <div className="qs q-filling" data-slot-now={slot.id}>
      <Ask p={p} alone={false} replay={tools.replay} />
      <div className="qs-mid">{picture}</div>
      {total >= 0 && <div className="q-total-line" data-mark={mark(total)}>{onTotal || got[total] ? <Sum tokens={[...parts.flatMap((v, i) => (i ? ['+', v] : [v])), '=', '?']} values={[got[total] ?? '']} digits={p.digits} lang={p.lang} max={34} mark={p.result ?? undefined} /> : null}</div>}
      <div className="qs-ans"><AnswerArea key={`${at}:${round}`} {...p} question={{ ...q, id: `${q.id}:${slot.id}:${round}`, choices: [], widget: { w: 'type', maxLen: Math.max(3, slot.answer.length + 1) } }} result={null} onValue={type} onAnswer={done} /></div>
    </div>
  );
}
