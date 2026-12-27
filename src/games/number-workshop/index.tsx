/** The number workshop: cubes that snap on and are cut off until the two sticks match. */
import { useState } from 'react';
import type { GameDef, GameStageProps } from '../types';
import type { Label } from '../../types';
import { AnswerArea } from '../../ui/widgets/AnswerArea';
import { Ask } from '../../ui/widgets/parts';
import { frame } from '../_shared-a/math';
import { Board, Go, Key, useFirstMove, useGame } from '../_shared-a/kit';

const Stick = ({ kinds, onCube }: { kinds: string[]; onCube?: ((i: number) => void) | undefined }) => (
  <div className="ga-stick">{kinds.map((k, i) => (onCube ? <button key={i} type="button" className="ga-cube" data-cube={i} data-kind={k} aria-label={String(i + 1)} onClick={() => onCube(i)} /> : <i key={i} className="ga-cube" data-kind={k} />))}</div>
);
/** two rods into the machine, chosen so that they make the asked number */
function Pick(p: GameStageProps) {
  const g = useGame(p, 'number-workshop'), { q } = g, { items, count } = q.widget as { items: Label[]; count: number };
  const [on, set] = useState<number[]>([]), want = q.answer.split(',').map(Number), size = (i: number) => Number((items[i] as { v: string }).v);
  const toggle = (i: number) => g.move(() => set((x) => (x.includes(i) ? x.filter((k) => k !== i) : [...x, i].slice(-count))));
  useFirstMove(p, () => set([want[0]!]));
  const rod = (i: number) => <><b className="num">{g.d(size(i))}</b><span>{(p.picture === 'visible' || p.hint > 0) && size(i) <= 30 && Array.from({ length: size(i) }, (_, k) => <i key={k} />)}</span></>;
  return (
    <Board p={p} name="number-workshop">
      <Ask p={p} alone={false} replay={g.tools.replay} values={on.map((i) => String(size(i)))} />
      <div className="qs-mid"><div className="ga-row ga-bench">{Array.from({ length: count }, (_, s) => <div key={s} className="ga-slot">{on[s] !== undefined && <Key p={p} className="ga-rod ga-pop" data-in={on[s]} onPress={() => toggle(on[s]!)}>{rod(on[s]!)}</Key>}</div>)}</div></div>
      <div className="ga-row">{items.map((_, i) => (on.includes(i) ? <span key={i} style={{ width: 96 }} /> : <Key key={i} p={p} className={`ga-rod ${p.hint > 0 && want.includes(i) && !on.includes(i) ? 'ga-glow' : ''}`} data-item={i} onPress={() => toggle(i)}>{rod(i)}</Key>))}</div>
      <Go p={p} ready={on.length === count} onPress={() => g.answer([...on].sort((a, b) => a - b).join(','))} />
    </Board>
  );
}
function Build(p: GameStageProps) {
  const g = useGame(p, 'number-workshop'), { q } = g, f = frame(q.show.tokens), [n, set] = useState(0), [typed, setTyped] = useState('');
  const works = !!f && f.base >= 0 && f.target >= 0 && f.base <= 30 && f.target <= 30 && p.picture !== 'hidden';
  const most = f ? (f.sign > 0 ? 30 - f.base : f.base) : 0;
  const change = (by: number) => g.move(() => set((x) => Math.max(0, Math.min(most, x + by))));
  useFirstMove(p, () => set(Math.min(1, most)));
  if (!works) {
    return (
      <Board p={p} name="number-workshop" arc={q.choices.length > 0}>
        <Ask p={p} alone={false} replay={g.tools.replay} values={typed ? [typed] : undefined} />
        <div className="qs-mid">{f && <div className="ga-bench"><div className="ga-row"><span className="ga-plate">{g.d(f.target)}</span><span className="ga-plate">{g.d(f.base)}</span></div></div>}</div>
        <div className="qs-ans"><AnswerArea {...p} onValue={setTyped} /></div>
      </Board>
    );
  }
  const up = f.sign > 0, now = f.base + f.sign * n;
  const first = Number(q.show.tokens![f.left ? q.show.tokens!.indexOf('=') + 1 : 0]);
  const goal = Array.from({ length: f.target }, (_, i) => (i < first ? 'a' : 'b'));
  const mine = up ? [...Array<string>(f.base).fill('a'), ...Array<string>(n).fill('mine')] : [...Array<string>(now).fill('a'), ...Array<string>(n).fill('empty')];
  return (
    <Board p={p} name="number-workshop">
      <Ask p={p} alone={false} replay={g.tools.replay} values={n ? [String(n)] : undefined} />
      <div className="qs-mid">
        <div className={`ga-bench ${p.hint > 0 ? 'ga-glow' : ''}`}><Stick kinds={goal} /><b className="num">{g.d(f.target)}</b></div>
        <div className="ga-bench">
          <Stick kinds={mine} onCube={(i) => { if (!up) change((i < now ? now - i : -(i - now + 1))); else if (i >= f.base) change(i - f.base - n); }} />
          <b className="num" data-now={now}>{g.d(now)}</b>
        </div>
      </div>
      <div className="ga-row">
        {up && <Key p={p} data-add="" aria-label={g.word('add-one')} disabled={n >= most} onPress={() => change(1)}><i className="ga-cube" data-kind="mine" style={{ width: 30 }} />+</Key>}
        <Go p={p} ready={n > 0} onPress={() => g.answer(String(n))} />
      </div>
    </Board>
  );
}
function Stage(p: GameStageProps) { return p.question.widget.w === 'pick' ? <Pick {...p} /> : <Build {...p} />; }
export default { id: 'number-workshop', Stage, instruction: 'game.number-workshop', demo: ['.ga-key', '[data-done]'] } satisfies GameDef;
