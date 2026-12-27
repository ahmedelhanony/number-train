/** Joining each sum with its result by a line: touch one, touch the other, or carry it over. Owner: LESSON. */
import { useEffect, useRef, useState } from 'react';
import type { GameStageProps } from '../../games/types';
import type { Of } from './widget-types';
import { Ask, Done, LabelView, Tile } from './parts';
import { useDrag, useOnce } from './touch';
import { useTools } from './tools';

/** one partner each: a new line removes the old ones of both ends */
export const link = (links: (number | null)[], l: number, r: number): (number | null)[] => links.map((x, i) => (i === l ? r : x === r ? null : x));
export function Pairs(p: GameStageProps) {
  const q = p.question, w = q.widget as Of<'pairs'>, tools = useTools(p.lang, q.ask), once = useOnce(p.busy, q.id), root = useRef<HTMLDivElement>(null), n = Math.max(w.left.length, w.right.length);
  const [links, set] = useState<(number | null)[]>(() => w.left.map(() => null)), [on, setOn] = useState<string | null>(null), rtl = p.lang === 'ar';
  const want = q.answer.split(',').reduce<number[]>((a, s) => { const [l, r] = s.split('-').map(Number); a[l!] = r!; return a; }, []), bad = want.findIndex((r, l) => links[l] !== r);
  useEffect(() => { if (p.hint === 2 && bad >= 0) set((x) => link(x, bad, want[bad]!)); }, [p.hint]); // eslint-disable-line react-hooks/exhaustive-deps
  const join = (a: string, b: string) => { if (a[0] === b[0]) { setOn(b); return; } const [l, r] = a[0] === 'l' ? [a, b] : [b, a]; set((x) => link(x, +l.slice(1), +r.slice(1))); setOn(null); };
  const drag = useDrag(root, { disabled: p.busy, onDown: p.onTouch, onTap: (id) => (on && on !== id ? join(on, id) : setOn(on === id ? null : id)), onDrop: join });
  const cell = (side: 'l' | 'r', i: number) => {
    const id = `${side}${i}`, item = (side === 'l' ? w.left : w.right)[i]; if (!item) return <span key={id} />;
    const linked = side === 'l' ? links[i] !== null : links.includes(i), glow = p.hint > 0 && bad >= 0 && (side === 'l' ? i === bad : i === want[bad]);
    return <Tile key={id} className="q-drag" data-end={id} data-drop={id} data-linked={linked || undefined} mark={p.result ?? (on === id ? 'on' : glow ? 'glow' : undefined)} off={p.busy} {...drag(id)}><LabelView label={item} lang={p.lang} digits={p.digits} size={32} /></Tile>;
  };
  const y = (i: number) => i * 100 + 50;
  return (
    <div className="qs" ref={root}>
      <Ask p={p} alone={false} replay={tools.replay} />
      <div className="qs-mid"><div className="q-pairs" dir={rtl ? 'rtl' : 'ltr'} style={{ gridTemplateRows: `repeat(${n}, minmax(0, 1fr))` }}>
        {Array.from({ length: n }, (_, i) => cell('l', i))}{Array.from({ length: n }, (_, i) => cell('r', i))}
        <svg className="q-threads" viewBox={`0 0 100 ${n * 100}`} preserveAspectRatio="none" aria-hidden="true">{links.map((r, l) => r !== null && <path key={l} d={rtl ? `M100 ${y(l)}C50 ${y(l)} 50 ${y(r)} 0 ${y(r)}` : `M0 ${y(l)}C50 ${y(l)} 50 ${y(r)} 100 ${y(r)}`} vectorEffect="non-scaling-stroke" />)}</svg>
      </div></div>
      <div className="qs-ans"><Done p={p} ready={links.every((x) => x !== null)} onPress={() => once(() => p.onAnswer(links.map((r, l) => `${l}-${r}`).join(',')))} /></div>
    </div>
  );
}
