/** Mistake detective: touch the wrong place in Fennok's work, put it right, and say why it happened. */
import { useState } from 'react';
import type { GameDef, GameStageProps } from '../types';
import type { Question, ShapeSpec } from '../../types';
import type { ShapeStates } from '../../shapes/states';
import { Ask, LabelView, ShapeBox, labelOf } from '../../ui/widgets/parts';
import { NumPad } from '../../ui/kit';
import { writtenGrid } from '../../engine/generators/kit-written';
import { hasLine } from '../../content/voice';
import { t } from '../../i18n';
import { evaluate, mix } from '../_shared-a/math';
import { Board, Key, useFirstMove, useGame, useShake } from '../_shared-a/kit';

export type Why = 'carry' | 'borrow' | 'table' | 'count' | 'place' | 'down';
const CURE: Record<Why, string> = { carry: 'forgot-carry', borrow: 'lost-ten', table: 'neighbour-fact', count: 'a-few-off', place: 'wrong-place', down: 'forgot-to-lower' };
/** the right digit (or result) of the place that is wrong, and the likely reason */
export function diagnose(q: Question, hit: string): { right: string; why: Why } {
  if (q.widget.w !== 'tap-part') {
    const line = q.choices[Number(hit)]?.label, tokens = line?.t === 'eq' ? line.tokens : [], eq = tokens.indexOf('=');
    const right = evaluate(tokens.slice(0, eq)) ?? Number(tokens[eq + 1]), diff = Math.abs(right - Number(tokens[eq + 1]));
    return { right: String(right), why: diff === 10 || diff === 100 ? 'place' : tokens.includes('*') || tokens.includes('/') ? 'table' : 'count' };
  }
  const parts = q.prompt.match(/\d+/g)!.map(Number), op = /[+\-*/]/.exec(q.prompt)![0] as '+';
  const grid = writtenGrid({ lesson: { gen: { kind: 'x' } } as never, gender: 'm' }, op, parts[0]!, parts[1]!, parts.slice(2));
  const right = grid.steps.find((s) => s.cell === hit)?.digit ?? '';
  const why: Why = grid.kind === 'longdiv' ? (hit[0] === 'd' ? 'down' : hit[0] === 'l' ? 'count' : 'table')
    : grid.kind === 'mul' ? (hit[0] === 'c' ? 'carry' : 'table')
      : grid.kind === 'sub' ? (grid.steps.some((s) => s.step === 'break') ? 'borrow' : 'count')
        : grid.steps.some((s) => s.cell === `c${hit.slice(1)}`) ? 'carry' : 'count';
  return { right, why };
}
/** the sheet with the repaired digit written on it */
function repaired(s: ShapeSpec, cell: string, v: string): ShapeSpec {
  if (s.shape !== 'column') return s;
  const b = s.state as ShapeStates['column'], i = Number(cell.slice(1));
  const put = <T,>(list: T[] | undefined) => list?.map((x, k) => (k === i ? (v as T) : x));
  if (cell[0] === 'r') return { shape: 'column', state: { ...b, result: put(b.result)! } };
  if (cell[0] === 'c' && b.carry) return { shape: 'column', state: { ...b, carry: b.carry.map((x, k) => (k === i ? Number(v) : x)) } };
  return s;
}

function Stage(p: GameStageProps) {
  const g = useGame(p, 'mistake-detective'), { q } = g, paper = q.widget.w === 'tap-part';
  const [found, set] = useState<string | null>(null), [fixed, setFixed] = useState(false), [typed, setTyped] = useState(''), [bad, shake] = useShake();
  const d = found === null ? null : diagnose(q, found);
  const touch = (hit: string) => g.move(() => {
    if (found !== null) return;
    if (hit === q.answer) { set(hit); g.line('game.mistake-detective.fix'); } else { shake(hit); g.answer(hit); }
  });
  const fix = (v: string) => {
    if (v !== d!.right) { shake(v); setTyped(''); return; }
    setFixed(true);
    g.line(hasLine(`cure.${CURE[d!.why]}`) ? `cure.${CURE[d!.why]}` : 'game.mistake-detective.why');
  };
  const why = (w: Why) => { if (w === d!.why) g.answer(q.answer); else shake(w); };
  useFirstMove(p, () => { if (found === null) set(q.answer); });
  const tickets = d ? mix([...new Set([Number(d.right), Number(d.right) + 1, Number(d.right) > 0 ? Number(d.right) - 1 : 2])], q.id) : [];
  const reasons: Why[] = d ? mix([d.why, mix((['carry', 'borrow', 'table', 'count', 'place'] as const).filter((w) => w !== d.why), q.id)[0]!], `${q.id}w`) : [];
  return (
    <Board p={p} name="mistake-detective" arc={found === null}>
      <Ask p={p} alone={false} replay={g.tools.replay} />
      {paper ? (
        <div className={`ga-paper ${bad ? 'ga-shake' : ''} ${p.hint === 1 && found === null ? 'ga-glow' : ''}`}>
          <ShapeBox spec={fixed ? repaired(q.show.shape!, found!, d!.right) : q.show.shape!} lang={p.lang} digits={p.digits} motion={p.motion} {...(found === null ? { onHit: touch } : {})} />
        </div>
      ) : (
        <div className="qs-mid"><div className="ga-lines">
          {q.choices.map((c) => {
            const label = labelOf(c), mine = found === c.value;
            return <Key key={c.value} p={p} className={`${mine ? 'ga-glow' : p.hint === 1 && found === null ? '' : ''} ${bad === c.value ? 'ga-shake' : ''}`} data-choice={c.value} disabled={found !== null && !mine} onPress={() => touch(c.value)}>
              <LabelView label={mine && fixed && label.t === 'eq' ? { t: 'eq', tokens: [...label.tokens.slice(0, -1), d!.right] } : label} lang={p.lang} digits={p.digits} size={34} />
            </Key>;
          })}
        </div></div>
      )}
      {d && !fixed && (
        <div className={`qs-ans ${bad ? 'ga-shake' : ''}`}>
          {q.level <= 4 || d.right.length === 1
            ? <div className="ga-row">{tickets.map((v) => <Key key={v} p={p} data-solve={v} onPress={() => g.move(() => fix(String(v)))}>{g.d(v)}</Key>)}</div>
            : <NumPad digits={p.digits} value={typed} maxLen={d.right.length + 1} disabled={p.busy} onChange={(v) => { p.onTouch(); setTyped(v); }} onDone={() => fix(typed)} labels={{ erase: t(g.me, 'lesson.erase'), done: t(g.me, 'lesson.done'), remainder: '' }} />}
        </div>
      )}
      {d && fixed && <div className="ga-reasons">{reasons.map((w) => <Key key={w} p={p} className={`ga-word ${bad === w ? 'ga-shake' : ''}`} data-why={w} onPress={() => g.move(() => why(w))}>{g.word(`why-${w}`)}</Key>)}</div>}
    </Board>
  );
}
export default { id: 'mistake-detective', Stage, instruction: 'game.mistake-detective', demo: ['.ga-paper', '.ga-lines .ga-key'] } satisfies GameDef;
