import { useState, type FC } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { AnswerArea, Art, Sum } from '../../ui/widgets';
import { Ear, Signs, Stage as Frame, useFirstMove, useGame, useShown } from '../_shared-garden/base';

/** the rows of ten the board shows: enough around the numbers of the question, never the whole answer alone */
export function boardOf(q: GameStageProps['question']): { lo: number; hi: number; known: number[]; start: number | null; divisor: number | null } {
  const t = q.show.tokens ?? [], division = t[1] === '/', asked = Number.parseInt(q.answer, 10);
  const known = division ? [] : t.filter((x) => /^\d+$/.test(x)).map(Number);
  // a sequence and a sum stand by their numbers; a missing or heard number by the row that holds it
  const nums = division ? [Number(t[0])] : known.length ? known : q.type === 'hear-pick' ? [1, 100] : [asked];
  const row = (n: number) => Math.floor((Math.max(1, n) - 1) / 10);
  let lo = row(Math.min(...nums)) - 1, hi = row(Math.max(...nums)) + 1;
  if (q.type === 'hear-pick') { lo = 0; hi = Math.max(9, ...q.choices.map((c) => row(Number(c.value)))); }
  lo = Math.max(0, lo); while (hi - lo < 3) { if (lo > 0 && (hi - lo) % 2) lo--; else hi++; }
  const before = q.prompt.split(':')[1], start = q.type === 'before-after' ? Number(before) : known.length ? (t.includes(',') ? known.at(-1)! : known[0]!) : null;
  return { lo, hi, known: q.type === 'before-after' ? [Number(before)] : known, start, divisor: division ? Number(t[2]) : null };
}
/** the board of a hundred: find the number, jump on it, see the tens go down */
const Stage: FC<GameStageProps> = (p) => {
  const g = useGame(p), q = p.question, { lo, hi, known, start, divisor } = boardOf(q), shown = useShown(p), [typed, type] = useState(''), [frog, hop] = useState<number | null>(start), ar = p.lang === 'ar';
  const typing = q.widget.w === 'type' || !q.choices.length, hidden = q.type === 'hidden-number' && p.result !== 'right' ? Number(q.answer) : null;
  const value = typed && typing ? Number(typed) : p.result && g.sent ? Number.parseInt(g.sent, 10) : null, stands = value ?? frog;
  const jump = (v: number) => { if (p.busy) return; g.touch(); hop(v); if (v !== hidden) g.count(v); };
  useFirstMove(p, () => { if (start !== null) hop(start + 1); });
  const pick = (v: string) => { g.answer(v); };
  const rows = hi - lo + 1, tokens = q.type === 'hidden-number' || q.type === 'hear-pick' ? null : q.type === 'before-after' ? (q.prompt.startsWith('after') ? [q.prompt.split(':')[1]!, ',', '?'] : ['?', ',', q.prompt.split(':')[1]!]) : q.show.tokens;
  const filled = typed || (p.result && g.sent ? g.sent : '');
  return (
    <Frame g={g} id="hundred-board" harvest="star" foot={typing ? <AnswerArea {...p} onValue={type} /> : <Signs g={g} onPick={pick} />}>
      {q.type === 'hear-pick' && <Ear g={g} label={ar ? 'اسمع الرقم تاني' : 'hear the number again'} />}
      {tokens && <div className="gg-sum"><Sum tokens={tokens} values={filled ? [filled] : []} digits={p.digits} lang={p.lang} max={36} /></div>}
      <div className="gg-board" dir="ltr" data-drop="goal" data-hidden={!shown || undefined} style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`, maxHeight: rows * 46 }}>
        {Array.from({ length: rows * 10 }, (_, i) => {
          const v = lo * 10 + i + 1, secret = v === hidden, mark = shown && (known.includes(v) || (divisor !== null && p.hint > 0 && v % divisor === 0));
          return (
            <button key={v} type="button" className="gg-cell" data-cell={v} data-known={mark || undefined} data-secret={secret || undefined} data-ten={v % 10 === 0 || undefined}
              data-glow={(p.hint >= 1 && (hidden !== null ? Math.abs(v - hidden) === 1 || Math.abs(v - hidden) === 10 : v === start)) || undefined} aria-label={secret ? '?' : g.num(v)} onClick={() => jump(v)}>
              <span className="num">{secret ? (ar ? '؟' : '?') : shown ? g.num(v) : ''}</span>
              {v === stands && <span className="gg-frog"><Art kind="bee" size={34} /></span>}
            </button>
          );
        })}
      </div>
    </Frame>
  );
};
export default { id: 'hundred-board', Stage, instruction: 'game.hundred-board', demo: ['[data-cell]', '[data-choice], [data-key]'] } satisfies GameDef;
