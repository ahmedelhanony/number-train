/** Nearest station: the train goes to the closer of two stations; a sum is guessed by rounding its numbers first. */
import { useRef, useState } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { AnswerArea } from '../../ui/widgets/AnswerArea';
import { Ask } from '../../ui/widgets/parts';
import { useDrag } from '../../ui/widgets/touch';
import { Board, Engine, Key, useFirstMove, useGame, useShake } from '../_shared-a/kit';

export const stationsOf = (n: number, to: number): [number, number] => [Math.floor(n / to) * to, Math.floor(n / to) * to + to];
export const nearest = (n: number, to: number): number => Math.floor(n / to + 0.5) * to;

function Round(p: GameStageProps) {
  const g = useGame(p, 'nearest-station'), { q } = g, [, nText, toText] = q.prompt.split(':'), n = Number(nText), to = Number(toText), [lo, hi] = stationsOf(n, to);
  const root = useRef<HTMLDivElement>(null), [at, set] = useState<number | null>(null), [typed, setTyped] = useState('');
  const shown = p.picture === 'visible' || p.hint > 0, typing = !q.choices.length;
  const go = (v: string) => g.move(() => { set(Number(v)); g.answer(v); });
  const drag = useDrag(root, { disabled: p.busy || typing, onDown: p.onTouch, onTap: () => {}, onDrop: (_, z) => go(z) });
  const x = (v: number) => 30 + ((v - lo) / to) * 300, here = at !== null && p.result ? at : n;
  return (
    <Board p={p} name="nearest-station" arc={!typing}>
      <div className="qs" ref={root}>
        <Ask p={p} alone={false} replay={g.tools.replay} values={typed ? [typed] : undefined} />
        <div className="qs-mid">
          <div style={{ position: 'relative', height: 96, direction: 'ltr' }}>
            <svg className="ga-line" viewBox="0 0 360 96" role="img" aria-label={g.d(n)}>
              <path d="M20 66H340" stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" />
              {shown && Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${30 + i * 30} ${i === 5 ? 48 : 59}V${i === 5 ? 84 : 73}`} stroke={i === 5 && p.hint > 0 ? 'var(--sunset)' : 'var(--ink)'} strokeWidth={i === 5 ? 5 : 2} />)}
              {p.hint >= 2 && <text className="num" x={180} y={94} textAnchor="middle" fontSize={18}>{g.d(lo + to / 2)}</text>}
            </svg>
            <div className="ga-walker" {...drag('train')} style={{ position: 'absolute', top: 0, left: `calc(${((shown ? x(here) : 180) / 360) * 100}% - 34px)`, width: 68, textAlign: 'center', transition: 'left 300ms' }}>
              <b className="ga-plate" style={{ minWidth: 0, padding: '0 8px', fontSize: 26, display: 'inline-block' }}>{g.d(n)}</b>
              <Engine size={36} />
            </div>
          </div>
          <div className="ga-stations">
            {[lo, hi].map((v) => <Key key={v} p={p} data-drop={String(v)} data-choice={typing ? undefined : v} disabled={typing} onPress={() => go(String(v))}><Engine size={0} /><span>{typing && !shown ? '?' : g.d(v)}</span></Key>)}
          </div>
        </div>
        {typing && <div className="qs-ans"><AnswerArea {...p} onValue={setTyped} /></div>}
      </div>
    </Board>
  );
}
/** first each number goes to its round station, then the guess */
function Estimate(p: GameStageProps) {
  const g = useGame(p, 'nearest-station'), { q } = g, tokens = q.show.tokens ?? [], [bad, shake] = useShake(), [done, set] = useState<Record<number, number>>({});
  const helps = /[+\-]/.test(q.prompt);
  const nums = tokens.map(Number).filter((n, i) => /^\d+$/.test(tokens[i]!) && n >= 10).slice(0, 2);
  const unit = (n: number) => 10 ** (String(n).length - 1);
  useFirstMove(p, () => { if (nums[0] !== undefined) set((x) => ({ ...x, 0: nearest(nums[0]!, unit(nums[0]!)) })); });
  return (
    <Board p={p} name="nearest-station">
      <Ask p={p} alone={false} replay={g.tools.replay} />
      <div className="qs-mid">
        {helps && <div className="ga-round">
          {nums.map((n, i) => (
            <div key={i} className={bad === String(i) ? 'ga-shake' : undefined}>
              <output className={p.hint === 1 ? 'ga-glow' : undefined}>{g.d(done[i] ?? n)}</output>
              <span>{stationsOf(n, unit(n)).map((v) => <Key key={v} p={p} data-near={`${i}:${v}`} className={done[i] === v ? 'ga-glow' : ''} onPress={() => g.move(() => { if (v === nearest(n, unit(n))) set((x) => ({ ...x, [i]: v })); else shake(String(i)); })}>{g.d(v)}</Key>)}</span>
            </div>
          ))}
        </div>}
      </div>
      <div className="ga-stations">
        {q.choices.map((c) => <Key key={c.value} p={p} data-choice={c.value} className={p.hint >= 2 && c.value === q.answer ? 'ga-glow' : ''} onPress={() => g.move(() => g.answer(c.value))}><Engine size={34} /><span>{g.d(c.value)}</span></Key>)}
      </div>
      {!q.choices.length && <div className="qs-ans"><AnswerArea {...p} /></div>}
    </Board>
  );
}
function Stage(p: GameStageProps) { return p.question.type === 'round' ? <Round {...p} /> : <Estimate {...p} />; }
export default { id: 'nearest-station', Stage, instruction: 'game.nearest-station', demo: ['.ga-walker', '.ga-stations .ga-key'] } satisfies GameDef;
