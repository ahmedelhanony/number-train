/** Two groups face each other, one in each row: who is left without a partner? */
import { useState } from 'react';
import type { GameStageProps } from '../types';
import { Art, Tile } from '../../ui/widgets';
import { Stage, useFirstMove, useGame } from './base';

export function Versus({ p, id, kinds, harvest }: { p: GameStageProps; id: string; kinds?: [string, string]; harvest: string }) {
  const g = useGame(p), q = p.question, [, a0, b0] = q.prompt.split(':'), a = Number(a0), b = Number(b0), ar = p.lang === 'ar';
  const shape = q.choices.find((c) => c.label?.t === 'shape')?.label, own = shape?.t === 'shape' ? (shape.v.state as { kind?: string }).kind : undefined;
  const kind: [string, string] = kinds ?? [own ?? 'flower', own ?? 'flower'], [tied, tie] = useState<number[]>([]), pairs = Math.min(a, b), rows = Math.max(a, b, 1), wrong = p.result === 'wrong';
  const tap = (side: 0 | 1, i: number) => { if (p.busy) return; g.touch(); g.count(i + 1); if (i < pairs && !tied.includes(i)) tie([...tied, i]); };
  useFirstMove(p, () => tie((t) => (t.includes(0) || !pairs ? t : [...t, 0])));
  const two = rows > 10, per = two ? 10 : rows, size = Math.min(46, Math.floor(300 / Math.max(5, per)));
  const linked = (i: number) => i < pairs && (tied.includes(i) || p.hint >= 1 || wrong || p.result === 'right');
  const item = (side: 0 | 1, i: number) => (
    <button type="button" className="gg-row-item" data-count={`${side}:${i}`} aria-label={g.num(i + 1)} data-lonely={(i >= pairs && (p.hint >= 1 || wrong || p.result === 'right')) || undefined} style={{ height: size + 2 }} onPointerDown={() => tap(side, i)} onClick={(e) => { if (e.detail === 0) tap(side, i); }}>
      <Art kind={kind[side]} size={size} />
    </button>
  );
  const side = (value: 'left' | 'right', k: 0 | 1) => (
    <Tile className="gg-flag" data-choice={value} mark={g.mark(value)} off={p.busy} onDown={g.touch} onPress={() => g.answer(value)} aria-label={ar ? (k ? 'دول اليمين' : 'دول الشمال') : k ? 'right group' : 'left group'}>
      <Art kind={kind[k]} size={52} /><svg viewBox="0 0 30 30" width="30" height="30" aria-hidden="true"><path d="M15 27V5M6 13l9-9 9 9" fill="none" stroke="var(--ink)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </Tile>
  );
  const same = q.choices.some((c) => c.value === 'same');
  return (
    <Stage g={g} id={id} harvest={harvest} foot={
      <div className="gg-flags" dir="ltr" data-same={same || undefined}>
        {side('left', 0)}
        {same && <Tile className="gg-flag gg-same" data-choice="same" mark={g.mark('same')} off={p.busy} onDown={g.touch} onPress={() => g.answer('same')} aria-label={ar ? 'قد بعض' : 'the same'}><span className="num">=</span></Tile>}
        {side('right', 1)}
      </div>}>
      <div className="gg-versus" dir="ltr">
        {Array.from({ length: per }, (_, r) => (
          <div key={r} className="gg-pair-row">
            {[0, ...(two ? [10] : [])].map((off) => {
              const i = r + off;
              return (
                <div key={off} className="gg-pair">
                  <span>{i < a && item(0, i)}</span>
                  <i className="gg-link" data-on={linked(i) || undefined} />
                  <span>{i < b && item(1, i)}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </Stage>
  );
}
