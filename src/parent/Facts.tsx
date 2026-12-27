/** A 10 by 10 square for one operation. The four states differ by drawing as well as by shade. */
import { useState } from 'react';
import { factMap, type CellState } from '../engine';
import type { Op } from '../engine/facts';
import { t, type Tongue } from '../i18n';
import type { ChildState } from '../types';
import { digitsOf, Pick, Txt } from '../ui/kit';

const STATES: CellState[] = ['none', 'learning', 'slow', 'solid'];
const SIGN: Record<Op, string> = { '+': '+', '-': '−', '*': '×', '/': '÷' };
function Mark({ state }: { state: CellState }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      {state === 'learning' && <path d="M4 16L16 4" stroke="#12304A" strokeWidth="3" strokeLinecap="round" />}
      {state === 'slow' && <circle cx="10" cy="10" r="4" fill="#12304A" />}
      {state === 'solid' && <path d="M4 10.5l4 4 8-9" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}
export function Facts({ who, child, onCell }: { who: Tongue; child: ChildState; onCell(cardId: string): void }) {
  const [op, setOp] = useState<Op>('+'), map = factMap(child, op), all = map.flat(), d = (n: number) => digitsOf(n, who.digits);
  return (
    <>
      <Pick<Op> label={t(who, 'parent.facts')} cols={4} value={op} onPick={setOp} items={(['+', '-', '*', '/'] as Op[]).map((v) => ({ value: v, label: t(who, `parent.op.${v}`), face: <span className="num">{SIGN[v]}</span> }))} />
      <p className="hint"><Txt>{t(who, `parent.facts.${op}`)}</Txt></p>
      <div className="pa-map" data-op={op}>
        <span className="num">{SIGN[op]}</span>{map[0]!.map((c) => <span key={c.col} className="num">{d(c.col)}</span>)}
        {map.map((row) => [
          <span key={`h${row[0]!.row}`} className="num">{d(row[0]!.row)}</span>,
          ...row.map((c) => <button key={`${c.row}-${c.col}`} type="button" data-card={c.cardId} data-state={c.state} aria-label={`${d(c.row)}, ${d(c.col)}: ${t(who, `parent.cell.${c.state}`)}`} onClick={() => onCell(c.cardId)}><Mark state={c.state} /></button>),
        ])}
      </div>
      <ul className="pa-key">{STATES.map((s) => <li key={s}><span className="pa-swatch" data-state={s}><Mark state={s} /></span>{t(who, `parent.cell.${s}`)} <b className="num">{d(all.filter((c) => c.state === s).length)}</b></li>)}</ul>
    </>
  );
}
