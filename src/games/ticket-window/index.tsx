/** The ticket window: each customer is a little story; the child puts the coins on the counter. */
import { useState } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { AnswerArea } from '../../ui/widgets/AnswerArea';
import { Ask, LabelView, Pic, labelOf, usePicture } from '../../ui/widgets/parts';
import { binary } from '../_shared-a/math';
import { Board, Go, Key, Rider, Wagon, useFirstMove, useGame } from '../_shared-a/kit';

/** coins that pay any answer in a few touches; null = too big or with a remainder, then it is typed */
export function coinsFor(answer: string): number[] | null {
  if (!/^\d+$/.test(answer) || Number(answer) > 2000) return null;
  return Number(answer) <= 20 ? [10, 5, 1] : Number(answer) <= 200 ? [50, 10, 1] : [500, 100, 10, 1];
}
const Queue = ({ p }: { p: GameStageProps }) => <div className="ga-queue" aria-hidden="true">{Array.from({ length: Math.max(1, Math.min(8, p.rounds - p.round + (p.result === 'right' ? 0 : 1))) }, (_, i) => <Rider key={p.round + i} look={(p.round + i) % 10} size={i ? 32 : 46} sit={false} />)}</div>;

function Pay(p: GameStageProps) {
  const g = useGame(p, 'ticket-window'), { q } = g, coins = coinsFor(q.answer), { spec } = usePicture(p), [paid, set] = useState<number[]>([]), [typed, setTyped] = useState('');
  const total = paid.reduce((a, b) => a + b, 0);
  useFirstMove(p, () => { const c = coins?.find((x) => x <= Number(q.answer)); if (c) set([c]); });
  return (
    <Board p={p} name="ticket-window" arc={false}>
      <Queue p={p} />
      <Ask p={p} alone={false} replay={g.tools.replay} values={typed ? [typed] : undefined} />
      <div className="qs-mid">{spec && <Pic p={p} spec={spec} />}</div>
      {coins ? (
        <>
          <div className="ga-counter">
            <Key p={p} data-undo="" aria-label={g.word('undo')} disabled={!paid.length} onPress={() => g.move(() => set((x) => x.slice(0, -1)))}>↶</Key>
            <output data-total={total}>{g.d(total)}</output>
            <Go p={p} ready={total > 0} onPress={() => g.answer(String(total))} />
          </div>
          <div className="ga-row">{coins.map((c) => <Key key={c} p={p} className={`ga-coin ${p.hint === 1 && c === coins.find((x) => x <= Number(q.answer)) ? 'ga-glow' : ''}`} data-coin={c} onPress={() => g.move(() => set((x) => [...x, c]))}>{g.d(c)}</Key>)}</div>
        </>
      ) : <div className="qs-ans"><AnswerArea {...p} onValue={setTyped} /></div>}
    </Board>
  );
}
/** what to do with the riders that are left over */
function Leftover(p: GameStageProps) {
  const g = useGame(p, 'ticket-window'), { q } = g, b = binary(q.prompt), full = b ? Math.floor(b.a / b.b) : 0, rest = b ? b.a % b.b : 0, [picked, set] = useState<string | null>(null);
  const right = p.result === 'right';
  useFirstMove(p, () => set(q.answer));
  return (
    <Board p={p} name="ticket-window">
      <Ask p={p} alone={false} replay={g.tools.replay} />
      <div className="qs-mid">
        <div className="ga-row">{Array.from({ length: Math.min(full, 10) }, (_, i) => <Wagon key={i} size={44} />)}{right && picked === 'add-one' && <span className="ga-pop"><Wagon size={44} /></span>}</div>
        <div className={`ga-platform ${p.hint > 0 ? 'ga-glow' : ''}`}>{!(right && picked !== 'is-remainder') && Array.from({ length: Math.min(rest, 14) }, (_, i) => <Rider key={i} look={3} size={44} sit={false} />)}</div>
      </div>
      <div className="ga-reasons">{q.choices.map((c) => <Key key={c.value} p={p} className={`ga-word ${picked === c.value && p.hint >= 2 ? 'ga-glow' : ''}`} data-choice={c.value} onPress={() => g.move(() => { set(c.value); g.answer(c.value); })}><LabelView label={labelOf(c)} lang={p.lang} digits={p.digits} size={24} /></Key>)}</div>
    </Board>
  );
}
function Stage(p: GameStageProps) { return p.question.type === 'use-remainder' ? <Leftover {...p} /> : <Pay {...p} />; }
export default { id: 'ticket-window', Stage, instruction: 'game.ticket-window', demo: ['[data-coin]', '[data-done]'] } satisfies GameDef;
