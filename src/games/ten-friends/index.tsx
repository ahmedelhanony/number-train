/** Friends of ten (and twins): two little cars that belong together are coupled. */
import { useRef, useState } from 'react';
import type { GameDef, GameStageProps } from '../types';
import type { Label } from '../../types';
import { AnswerArea } from '../../ui/widgets/AnswerArea';
import { Ask, LabelView, Tile } from '../../ui/widgets/parts';
import { useDrag } from '../../ui/widgets/touch';
import { frame } from '../_shared-a/math';
import { Board, Rider, useFirstMove, useGame, useShake } from '../_shared-a/kit';

function Couple(p: GameStageProps) {
  const g = useGame(p, 'ten-friends'), { q } = g, w = q.widget as { left: Label[]; right: Label[] }, root = useRef<HTMLDivElement>(null);
  const want = new Map(q.answer.split(',').map((s) => s.split('-').map(Number) as [number, number]));
  const [done, set] = useState<number[]>([]), [on, setOn] = useState<string | null>(null), [bad, shake] = useShake();
  const next = w.left.findIndex((_, i) => !done.includes(i));
  const all = (links: [number, number][]) => links.sort((a, b) => a[0] - b[0]).map(([l, r]) => `${l}-${r}`).join(',');
  const couple = (l: number) => { const now = [...done, l]; set(now); setOn(null); if (now.length === w.left.length) g.answer(all([...want])); };
  const join = (a: string, b: string) => {
    if (a[0] === b[0]) { setOn(b); return; }
    const [l, r] = (a[0] === 'l' ? [a, b] : [b, a]).map((x) => +x.slice(1)) as [number, number];
    if (done.includes(l) || done.some((i) => want.get(i) === r)) return;
    if (want.get(l) === r) { couple(l); return; }
    setOn(null); shake(a); g.answer(all([...done.map((i) => [i, want.get(i)!] as [number, number]), [l, r]]));
  };
  const drag = useDrag(root, { disabled: p.busy, onDown: p.onTouch, onTap: (id) => (on && on !== id ? join(on, id) : setOn(on === id ? null : id)), onDrop: join });
  useFirstMove(p, () => { if (next >= 0) couple(next); });
  // coupled cars move up together, so the two of a pair stand on one row
  const rows = w.left.map((_, i) => done[i] ?? null), restL = w.left.map((_, i) => i).filter((i) => !done.includes(i)), restR = w.right.map((_, i) => i).filter((i) => !done.some((l) => want.get(l) === i));
  const left = [...rows.filter((x): x is number => x !== null), ...restL], right = [...done.map((l) => want.get(l)!), ...restR];
  const car = (side: 'l' | 'r', i: number) => {
    const id = `${side}${i}`, linked = side === 'l' ? done.includes(i) : done.some((l) => want.get(l) === i), glow = p.hint > 0 && next >= 0 && (side === 'l' ? i === next : i === want.get(next));
    return <button type="button" key={id} className={`ga-friend ${glow ? 'ga-glow' : ''} ${bad === id ? 'ga-shake' : ''}`} data-end={id} data-side={side} data-drop={id} data-linked={linked || undefined} data-on={on === id || undefined} disabled={p.busy} {...drag(id)}><LabelView label={(side === 'l' ? w.left : w.right)[i]!} lang={p.lang} digits={p.digits} size={34} /></button>;
  };
  return (
    <Board p={p} name="ten-friends">
      <Ask p={p} alone={false} replay={g.tools.replay} />
      <div className="ga-pairs" ref={root}>{left.flatMap((l, k) => [car('l', l), car('r', right[k]!)])}</div>
    </Board>
  );
}
/** the missing friend: the empty seats show how many, and the right car is brought to the gap */
function Missing(p: GameStageProps) {
  const g = useGame(p, 'ten-friends'), { q } = g, f = frame(q.show.tokens), root = useRef<HTMLDivElement>(null), [typed, setTyped] = useState('');
  const whole = f ? (f.sign > 0 ? f.target : f.base) : 0, known = f ? (f.sign > 0 ? f.base : f.target) : 0, shown = (p.picture === 'visible' || p.hint > 0) && whole > 0 && whole <= 20;
  const drag = useDrag(root, { disabled: p.busy, onDown: p.onTouch, onTap: (v) => g.answer(v), onDrop: (v) => g.answer(v) });
  return (
    <Board p={p} name="ten-friends" arc={q.choices.length > 0}>
      <div className="qs" ref={root}>
        <Ask p={p} alone={false} replay={g.tools.replay} drop values={typed ? [typed] : undefined} />
        <div className="qs-mid">
          {shown && <div className={`ga-ten ${whole > 10 ? 'ga-small' : ''}`}>{Array.from({ length: Math.max(10, whole) }, (_, i) => <i key={i} data-on={i < known || undefined} className={p.hint > 0 && i >= known && i < whole ? 'ga-glow' : undefined} style={i >= whole ? { visibility: 'hidden' } : undefined}>{i < known && <Rider look={1} size={whole > 10 ? 28 : 36} />}</i>)}</div>}
        </div>
        <div className="qs-ans">
          {q.choices.length ? (
            <div className="ga-row">{q.choices.map((c) => <Tile key={c.value} className="q-drag" data-choice={c.value} mark={p.hint === 2 && c.value === q.answer ? 'glow' : undefined} off={p.busy} {...drag(c.value)}><span className="num">{g.d(c.value)}</span></Tile>)}</div>
          ) : <AnswerArea {...p} onValue={setTyped} />}
        </div>
      </div>
    </Board>
  );
}
function Stage(p: GameStageProps) { return p.question.type === 'match-pairs' ? <Couple {...p} /> : <Missing {...p} />; }
export default { id: 'ten-friends', Stage, instruction: 'game.ten-friends', demo: ['[data-end="l0"]', '[data-end="r0"]'] } satisfies GameDef;
