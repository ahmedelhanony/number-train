/** The place bank: ten small ones change into one bigger, one bigger breaks into ten; also inside column sums. */
import { useState } from 'react';
import type { GameDef, GameStageProps } from '../types';
import type { WrittenGrid } from '../../types';
import { QuestionStage } from '../../ui/widgets';
import { Pile, PlaceSign, valueOf, trade } from '../../ui/widgets/Bank';
import { GridSheet } from '../../ui/widgets/Grid';
import { Ask } from '../../ui/widgets/parts';
import { cellMistake, pilesAt, placeOf, recordStep } from '../../ui/widgets/grid';
import { gridAnswer } from '../../engine/generators/kit-written';
import { binary } from '../_shared-a/math';
import { Board, Go, Key, useFirstMove, useGame } from '../_shared-a/kit';

export const digitsIn = (n: number, places: number): number[] => Array.from({ length: places }, (_, i) => Math.floor(n / 10 ** i) % 10);
/** how many windows the bank needs */
export function placesFor(q: GameStageProps['question']): number {
  if (q.widget.w === 'bank') return q.widget.places;
  const b = binary(q.prompt);
  const size = b ? Math.max(String(b.a).length + (b.op === '+' || b.op === '*' ? 1 : 0), String(b.b).length) : q.answer.length + 1;
  return Math.max(2, b?.op === '*' ? String(b.a).length + String(b.b).length : size, q.answer.length);
}

function Bank({ p, places }: { p: GameStageProps; places: number }) {
  const g = useGame(p, 'place-bank'), { q } = g, b = binary(q.prompt), pieces = p.picture === 'visible' || p.hint > 0;
  const [counts, set] = useState<number[]>(() => digitsIn(pieces && (b?.op === '+' || b?.op === '-') ? b.a : 0, places));
  const want = digitsIn(Number(q.answer), places), bad = [...want.keys()].reverse().find((i) => counts[i] !== want[i]) ?? -1;
  const change = (f: (c: number[]) => number[]) => g.move(() => set(f));
  const add = (i: number, by: number) => change((c) => c.map((n, k) => (k === i ? Math.max(0, Math.min(19, n + by)) : n)));
  useFirstMove(p, () => { if (bad >= 0) set((c) => c.map((n, i) => (i === bad ? want[i]! : n))); });
  return (
    <Board p={p} name="place-bank">
      <Ask p={p} alone={false} replay={g.tools.replay} />
      <div className="ga-total" data-built={valueOf(counts)}>{g.d(valueOf(counts))}</div>
      <div className="ga-windows">
        {counts.map((_, k) => places - 1 - k).map((i) => {
          const n = counts[i]!, ten = n >= 10 && i < places - 1, empty = n === 0 && counts.some((c, k) => k > i && c > 0);
          return (
            <div key={i} className="ga-window" data-window={i}>
              {ten ? <Key p={p} className="ga-word ga-glow" data-trade={i} onPress={() => change((c) => trade(c, i))}>{g.word('swap')}</Key>
                : <Key p={p} data-plus={i} aria-label={g.word('add-one')} onPress={() => add(i, 1)}>+</Key>}
              {pieces ? <div className={p.hint === 1 && i === bad ? 'ga-glow' : undefined} style={{ minHeight: 0 }}><Pile place={i} n={n} digits={p.digits} lang={p.lang} /></div> : <output className={p.hint === 1 && i === bad ? 'ga-glow' : undefined}>{g.d(n)}</output>}
              {empty ? <Key p={p} className="ga-word" data-break={i} onPress={() => change((c) => { const h = c.findIndex((x, k) => k > i && x > 0); return c.map((x, k) => (k === h ? x - 1 : k > i && k < h ? 9 : k === i ? 10 : x)); })}>{g.word('break')}</Key>
                : <Key p={p} data-minus={i} aria-label={g.word('undo')} disabled={!n} onPress={() => add(i, -1)}>−</Key>}
            </div>
          );
        })}
      </div>
      <Go p={p} ready={valueOf(counts) > 0 || q.answer === '0'} onPress={() => g.answer(String(valueOf(counts)))} />
    </Board>
  );
}

/** a column sum, one place at a time: carrying and breaking are moves, the digits are keys */
function Column({ p, grid }: { p: GameStageProps; grid: WrittenGrid }) {
  const g = useGame(p, 'place-bank'), [k, setK] = useState(0), [typed, set] = useState<Record<string, string>>({}), [slips, setSlips] = useState(0), [bad, setBad] = useState<string | null>(null), [part, setPart] = useState('');
  const step = grid.steps[k], move = step?.step === 'carry' || step?.step === 'break';
  const write = () => {
    if (!step) return;
    const next = { ...typed, [step.cell]: step.digit }; set(next); setK(k + 1); setSlips(0); setBad(null); setPart('');
    if (g.q.level <= 2) g.tools.say(step.say);
    if (k + 1 >= grid.steps.length) g.answer(gridAnswer({ ...grid, steps: grid.steps.map((s) => ({ ...s, digit: next[s.cell] ?? '' })) }));
  };
  const key = (d: string) => g.move(() => {
    if (!step) return;
    const v = part + d;
    if (step.digit === v) { write(); return; }
    if (step.digit.startsWith(v)) { setPart(v); set({ ...typed, [step.cell]: v }); setBad(null); return; }
    set({ ...typed, [step.cell]: v }); setBad(step.cell); setPart(''); setSlips(slips + 1);
    g.tools.failedAt(recordStep(grid, step.step), cellMistake(grid, k, v), slips + 1);
    const soFar = grid.steps.filter((s) => s.cell[0] === 'r').map((s) => (s.cell === step.cell ? v : typed[s.cell]) ?? '');
    g.answer(soFar.reverse().join('') || v);
  });
  useFirstMove(p, write);
  const piles = step && (p.picture === 'visible' || p.hint > 0) ? pilesAt(grid, k) : null, place = step ? Math.min(3, placeOf(grid, step.cell)) : 0, from = step?.step === 'carry' ? place - 1 : place;
  return (
    <Board p={p} name="place-bank">
      <GridSheet grid={grid} digits={p.digits} typed={typed} now={step?.cell ?? null} glow={g.q.level <= 4 || p.hint > 0} bad={bad} />
      <div className="ga-piles">{piles && (piles[from] ?? 0) > 0 && <span>{Array.from({ length: Math.min(19, piles[from]!) }, (_, i) => <PlaceSign key={i} place={from} size={24} />)}</span>}</div>
      {move ? (
        <div className="ga-row" style={{ minHeight: 120 }}>
          <Key p={p} className="ga-word ga-glow" data-regroup={step!.step} onPress={() => g.move(write)}>
            {step!.step === 'carry' ? <>{g.d(10)}<PlaceSign place={Math.max(0, place - 1)} size={26} />→<PlaceSign place={place} size={30} />{g.word('swap')}</> : <><PlaceSign place={place + 1} size={30} />→{g.d(10)}<PlaceSign place={place} size={26} />{g.word('break')}</>}
          </Key>
        </div>
      ) : <div className="ga-digits">{['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => <Key key={d} p={p} data-key={d} onPress={() => key(d)}>{g.d(d)}</Key>)}</div>}
    </Board>
  );
}
function Stage(p: GameStageProps) {
  const w = p.question.widget;
  if (w.w === 'grid') return <Column p={p} grid={w.grid} />;
  const places = placesFor(p.question);
  // more than thousands: the bank with its groups of three is the lesson's own widget
  return places > 4 ? <QuestionStage {...p} /> : <Bank p={p} places={places} />;
}
export default { id: 'place-bank', Stage, instruction: 'game.place-bank', demo: ['[data-plus]', '[data-done]'] } satisfies GameDef;
