/** The full wagon: riders get on until the ten is full; for taking away they get off. */
import { useRef, useState } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { AnswerArea } from '../../ui/widgets/AnswerArea';
import { Ask, usePicture } from '../../ui/widgets/parts';
import { useDrag } from '../../ui/widgets/touch';
import { binary, frame } from '../_shared-a/math';
import { Board, Go, Rider, useFirstMove, useGame } from '../_shared-a/kit';

/** what rides at the start, who waits, and whether moving is itself the answer */
export function load(p: Pick<GameStageProps, 'question'>) {
  const q = p.question, b = binary(q.prompt), tokens = q.show.tokens, f = q.type === 'missing-number' || q.type === 'next-step' ? frame(tokens) : null;
  const asked = f && tokens!.slice(f.left ? tokens!.indexOf('=') + 1 : 0, f.left ? undefined : tokens!.indexOf('=')).length === 1;
  if (f && asked && f.base >= 0 && f.target >= 0 && Math.max(f.base, f.target) <= 100) return { seated: f.base, waiting: 0, dir: f.sign, move: true };
  if (q.prompt.startsWith('look:')) return { seated: Number(q.prompt.slice(5)), waiting: 0, dir: 1 as const, move: false };
  if (b?.op === '+') return { seated: b.a, waiting: b.b, dir: 1 as const, move: false };
  if (b?.op === '-') return { seated: b.a, waiting: 0, dir: -1 as const, move: false };
  return { seated: f?.base ?? 0, waiting: 0, dir: f?.sign ?? (1 as const), move: false };
}

function Stage(p: GameStageProps) {
  const g = useGame(p, 'fill-wagon'), { q } = g, start = load(p), root = useRef<HTMLDivElement>(null);
  const [moved, set] = useState(0), [typed, setTyped] = useState(''), picture = usePicture(p);
  const look = q.prompt.startsWith('look:'), shut = look ? picture.covered : !picture.spec && p.picture !== 'visible' && p.hint === 0;
  const typing = !start.move && !q.choices.length, tens = [start.seated, start.waiting].every((n) => n % 10 === 0) && start.seated + start.waiting >= 30;
  const unit = tens ? 10 : 1;
  // never more than can be: every waiting rider, or every one on board
  const most = start.dir > 0 ? (start.move ? 100 - start.seated : start.waiting) : start.seated;
  const on = start.seated + start.dir * moved, waiting = start.dir > 0 ? (start.move ? 0 : start.waiting - moved) : moved;
  const step = (by: number) => g.move(() => set((m) => Math.max(0, Math.min(most, m + by))));
  const one = () => step(Math.min(unit, most - moved));
  const drag = useDrag(root, { disabled: p.busy, onDown: p.onTouch, onTap: one, onDrop: one });
  const toTen = start.dir > 0 ? Math.min((10 - (start.seated % 10)) % 10, most) : Math.min(start.seated % 10, most);
  useFirstMove(p, () => set(start.move ? Math.min(most, toTen || unit) : Math.max(unit, toTen)));
  const packs = tens ? on / 10 : on > 20 ? Math.floor(on / 10) : 0, loose = tens ? 0 : on - packs * 10;
  const cars = tens ? 0 : packs ? 1 : Math.max(1, Math.ceil(Math.max(on, start.seated, start.dir > 0 ? start.seated + start.waiting : 0) / 10));
  const added = start.dir > 0 ? moved : 0;
  const car = (c: number) => (
    <div className="ga-car" data-drop={`car${c}`} key={c}>
      {Array.from({ length: 10 }, (_, i) => {
        const k = c * 10 + i, full = k < (packs ? loose : on), newer = k >= (start.seated % (packs ? 10 : 1000)) && k < start.seated + added;
        const extra = p.hint > 0 && start.dir < 0 && full && c === cars - 1 && k >= on - (on % 10) && !packs;
        return <span key={i} className="ga-seat" data-glow={(p.hint > 0 && start.dir > 0 && !full && c === Math.floor(start.seated / 10)) || undefined} data-extra={extra || undefined}>{full && <span className={newer ? 'ga-pop' : undefined}><Rider look={newer ? 3 : 1} size={38} /></span>}</span>;
      })}
    </div>
  );
  const queue = Math.min(waiting, 14);
  return (
    <Board p={p} name="fill-wagon" arc={!typing}>
      <Ask p={p} alone={false} replay={g.tools.replay} values={typed ? [typed] : start.move && moved ? [String(moved)] : undefined} />
      <div className="qs-mid" ref={root}>
        {shut ? (
          <div className="ga-car" data-shut="">{(q.show.tokens ?? []).filter((x) => /^\d+$/.test(x)).slice(0, 2).map((n, i) => <span key={i} className="ga-plate">{g.d(n)}</span>)}</div>
        ) : (
          <div onClick={start.dir < 0 && !look ? one : undefined} data-off={start.dir < 0 && !look ? '' : undefined} role={start.dir < 0 ? 'button' : undefined} tabIndex={start.dir < 0 && !look ? 0 : undefined} onKeyDown={(e) => { if (start.dir < 0 && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); one(); } }} style={{ display: 'grid', gap: 14 }}>
            {packs > 0 && <div className="ga-packs">{Array.from({ length: packs }, (_, i) => <span key={i} className="ga-pack">{Array.from({ length: 10 }, (_, k) => <i key={k} />)}</span>)}</div>}
            {Array.from({ length: cars }, (_, c) => car(c))}
          </div>
        )}
        {!shut && !look && (start.dir > 0 ? (
          <button type="button" className="ga-platform" data-add="" data-glow={(p.hint > 0 && moved < most) || undefined} aria-label={g.word('get-on')} disabled={p.busy || moved >= most} {...drag('rider')}>
            {tens ? Array.from({ length: waiting / 10 }, (_, i) => <span key={i} className="ga-pack">{Array.from({ length: 10 }, (_, k) => <i key={k} />)}</span>)
              : Array.from({ length: start.move ? 3 : queue }, (_, i) => <Rider key={i} look={3} size={44} sit={false} />)}
            {waiting > queue && <b className="num">{g.d(waiting)}</b>}
          </button>
        ) : (
          <div className="ga-platform">{Array.from({ length: Math.min(moved / unit, 14) }, (_, i) => (tens ? <span key={i} className="ga-pack">{Array.from({ length: 10 }, (_, k) => <i key={k} />)}</span> : <span key={i} className="ga-pop"><Rider look={1} size={40} sit={false} /></span>))}</div>
        ))}
      </div>
      {start.move && !shut ? (
        <div className="ga-row">
          {moved > 0 && <button type="button" className="ga-key" data-undo="" aria-label={g.word('undo')} onClick={() => step(-unit)}>−</button>}
          <Go p={p} ready={moved > 0} onPress={() => g.answer(String(moved))} />
        </div>
      ) : <div className="qs-ans"><AnswerArea {...p} onValue={setTyped} /></div>}
    </Board>
  );
}
export default { id: 'fill-wagon', Stage, instruction: 'game.fill-wagon', demo: ['.ga-platform', '.ga-car'] } satisfies GameDef;
