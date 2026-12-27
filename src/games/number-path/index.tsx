import { useState, type FC } from 'react';
import type { GameDef, GameStageProps } from '../types';
import type { ShapeStates } from '../../shapes/states';
import { Sum } from '../../ui/widgets';
import { FennokView } from '../../ui/kit';
import { Done, Signs, Stage as Frame, useFirstMove, useGame } from '../_shared-garden/base';

/** which tiles the path shows, and which of them hide their number */
export function pathOf(q: GameStageProps['question']) {
  const w = q.widget, s = q.show.shape, n = Number(q.answer);
  if (w.w === 'line') return { from: w.from, to: w.to, hidden: [] as number[], asked: null, start: w.from };
  if (s?.shape === 'path') { const x = s.state as ShapeStates['path']; return { from: x.from, to: x.to, hidden: x.hidden ?? [], asked: n, start: q.type === 'before-after' ? x.at ?? x.from : x.from }; }
  const from = Math.max(0, Math.floor((n - 1) / 5) * 5 - 4);
  return { from, to: from + 9, hidden: [n], asked: n, start: from };
}
/** Fennok walks the numbered stones, forward and back */
const Stage: FC<GameStageProps> = (p) => {
  const g = useGame(p), q = p.question, { from, to, hidden, asked, start } = pathOf(q), line = q.widget.w === 'line', ar = p.lang === 'ar';
  const [pos, set] = useState(start), found = p.result === 'right' && asked !== null, stand = found ? asked : pos;
  const count = to - from + 1, cols = count <= 3 ? count : count <= 6 ? 3 : count <= 12 ? 4 : 5, ends = line && q.level >= 4;
  const walk = (v: number) => { if (p.busy || v < from || v > to) return; g.touch(); set(v); if (!hidden.includes(v)) g.count(v); };
  useFirstMove(p, () => walk(Math.min(to, pos + 1)));
  const pick = (v: string) => { set(asked ?? pos); g.answer(v); };
  const step = (d: 1 | -1) => (
    <button type="button" className="gg-btn gg-step" data-step={d} disabled={p.busy || pos + d < from || pos + d > to} aria-label={ar ? (d > 0 ? 'خطوة لقدام' : 'خطوة لورا') : d > 0 ? 'step forward' : 'step back'} onClick={() => walk(pos + d)}>
      <svg viewBox="0 0 40 40" width="44" height="44" aria-hidden="true" style={{ transform: d < 0 ? 'scaleX(-1)' : undefined }}><path d="M8 20h22M20 8l13 12-13 12" fill="none" stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  );
  return (
    <Frame g={g} id="number-path" harvest="flower" foot={line
      ? <div className="gg-tools">{step(-1)}{step(1)}<Done g={g} ready={pos !== start} onPress={() => g.answer(String(pos))} /></div>
      : <Signs g={g} onPick={pick} />}>
      {q.show.tokens && <div className="gg-sum"><Sum tokens={q.show.tokens} values={p.result === 'right' && g.sent ? [g.sent] : []} digits={p.digits} lang={p.lang} max={44} /></div>}
      <div className="gg-path" dir="ltr" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 92px))` }} data-many={count > 12 || undefined}>
        {Array.from({ length: count }, (_, i) => {
          const v = from + i, secret = hidden.includes(v) && !(found && v === asked), here = v === stand;
          const blank = ends && v !== from && v !== to && !here && p.hint === 0 && p.result !== 'right';
          return (
            <button key={v} type="button" className="gg-stone" data-tile={v} data-secret={secret || undefined} data-asked={(v === asked && !found) || undefined} data-here={here || undefined}
              data-glow={(p.hint >= 1 && (line ? v === start : Math.abs(v - (asked ?? v)) === 1)) || undefined} {...(v === asked ? { 'data-drop': 'goal' } : {})}
              aria-label={secret ? (ar ? 'مستخبية' : 'hidden') : g.num(v)} onClick={() => walk(v)}>
              {here && <span className="gg-walker-fennok"><FennokView pose={p.result === 'right' ? 'happy' : 'stand'} size={50} quiet /></span>}
              <span className="num">{secret ? (ar ? '؟' : '?') : blank ? '' : g.num(v)}</span>
            </button>
          );
        })}
      </div>
    </Frame>
  );
};
export default { id: 'number-path', Stage, instruction: 'game.number-path', demo: ['[data-tile]', '[data-choice], [data-step="1"]'] } satisfies GameDef;
