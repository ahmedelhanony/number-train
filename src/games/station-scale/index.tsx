/** The station scale: parcels go on the pan with the "?" until both pans weigh the same. */
import { useState } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { AnswerArea } from '../../ui/widgets/AnswerArea';
import { Ask, usePicture } from '../../ui/widgets/parts';
import { frame } from '../_shared-a/math';
import { Board, Go, Key, useFirstMove, useGame } from '../_shared-a/kit';

const SIGN: Record<string, string> = { '*': '×', '/': '÷', '-': '−' };
function Stage(p: GameStageProps) {
  const g = useGame(p, 'station-scale'), { q } = g, f = frame(q.show.tokens), [n, set] = useState(0), [typed, setTyped] = useState('');
  const { spec } = usePicture(p), live = p.hint > 0 || (q.type === 'balance' ? p.picture === 'visible' : p.picture === 'visible' || !!spec);
  const change = (by: number) => g.move(() => set((x) => Math.max(0, Math.min(999, x + by))));
  useFirstMove(p, () => set(1));
  if (!f) {
    return <Board p={p} name="station-scale" arc={false}><Ask p={p} alone replay={g.tools.replay} values={typed ? [typed] : undefined} /><div className="qs-ans"><AnswerArea {...p} onValue={setTyped} /></div></Board>;
  }
  const tokens = q.show.tokens!, eq = tokens.indexOf('='), sides = [tokens.slice(0, eq), tokens.slice(eq + 1)], mine = f.left ? 0 : 1;
  const now = f.base + f.sign * n, tilt = !live && p.result !== 'right' ? 0 : now === f.target ? 0 : (now > f.target ? 1 : -1) * (mine === 0 ? -1 : 1);
  const ten = Math.floor(n / 10), one = n % 10, big = Math.max(f.target, f.base) >= 20;
  const pan = (side: 0 | 1) => {
    const x = side === 0 ? 85 : 275, y = 70 + (side === 0 ? -tilt : tilt) * 22, parts = sides[side]!;
    return (
      <g transform={`translate(${x} ${y})`} style={{ transition: 'transform 300ms' }} data-pan={side}>
        <path d="M0 0L-62 74M0 0L62 74" stroke="var(--ink)" strokeWidth={2.5} />
        <path d="M-74 74H74Q66 94 0 94T-74 74z" fill="var(--sun)" stroke="var(--ink)" strokeWidth={2.5} />
        <g direction="ltr">
          {parts.map((t, i) => {
            const w = 40, left = (i - parts.length / 2) * w + (p.digits === 'arab' ? 0 : 0), cx = (p.digits === 'arab' ? -(left + w) : left) + w / 2;
            const isQ = t === '?', num = /\d/.test(t) || isQ;
            return (
              <g key={i} transform={`translate(${cx} 0)`}>
                {num && <rect x={-19} y={32} width={38} height={40} rx={7} fill={isQ ? 'var(--white)' : 'var(--nile)'} stroke="var(--ink)" strokeWidth={2.5} strokeDasharray={isQ ? '6 4' : undefined} />}
                <text className="num" y={62} textAnchor="middle" fontSize={26} fill={num && !isQ ? 'var(--white)' : 'var(--ink)'}>{isQ ? (n ? g.d(n) : '?') : /\d/.test(t) ? g.d(t) : SIGN[t] ?? t}</text>
              </g>
            );
          })}
        </g>
      </g>
    );
  };
  return (
    <Board p={p} name="station-scale">
      <Ask p={p} alone={false} replay={g.tools.replay} values={n ? [String(n)] : undefined} />
      <svg className="ga-scale" viewBox="0 0 360 215" role="img" aria-label={g.word('scale')} data-tilt={tilt}>
        <path d="M180 66V196M140 204h80l-10-14h-60z" stroke="var(--ink)" strokeWidth={6} strokeLinejoin="round" fill="var(--soil)" />
        <g transform={`rotate(${tilt * 13} 180 70)`} style={{ transition: 'transform 300ms' }}><path d="M85 70H275" stroke="var(--ink)" strokeWidth={8} strokeLinecap="round" /></g>
        {pan(0)}{pan(1)}
        <circle cx={180} cy={70} r={11} fill={live && now === f.target ? 'var(--ok)' : 'var(--white)'} stroke="var(--ink)" strokeWidth={3} />
      </svg>
      <div className="ga-piles">
        {ten > 0 && <span>{Array.from({ length: Math.min(ten, 9) }, (_, i) => <button key={i} type="button" className="ga-cube ga-pop" data-kind="b" style={{ width: 30 }} aria-label={g.word('undo')} onClick={() => change(-10)} />)}</span>}
        {one > 0 && <span>{Array.from({ length: one }, (_, i) => <button key={i} type="button" className="ga-cube ga-pop" data-kind="mine" style={{ width: 24 }} aria-label={g.word('undo')} onClick={() => change(-1)} />)}</span>}
      </div>
      <div className="ga-row">
        {big && <Key p={p} data-plus="10" onPress={() => change(10)}><bdi>+{g.d(10)}</bdi></Key>}
        <Key p={p} data-plus="1" className={p.hint === 1 ? 'ga-glow' : ''} onPress={() => change(1)}><bdi>+{g.d(1)}</bdi></Key>
        <Key p={p} data-undo="" aria-label={g.word('undo')} disabled={!n} onPress={() => change(one ? -1 : -10)}>−</Key>
        <Go p={p} ready={n > 0} onPress={() => g.answer(String(n))} />
      </div>
    </Board>
  );
}
export default { id: 'station-scale', Stage, instruction: 'game.station-scale', demo: ['[data-plus="1"]', '[data-done]'] } satisfies GameDef;
