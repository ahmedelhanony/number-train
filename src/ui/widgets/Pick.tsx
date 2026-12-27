/** Choosing an exact number of tiles that make the asked result. Owner: LESSON. */
import { useEffect, useState } from 'react';
import type { GameStageProps } from '../../games/types';
import type { Of } from './widget-types';
import { Ask, Done, LabelView, Pic, Tile, labelText, usePicture } from './parts';
import { useOnce } from './touch';
import { useTools } from './tools';

export function Pick(p: GameStageProps) {
  const q = p.question, { items, count } = q.widget as Of<'pick'>, tools = useTools(p.lang, q.ask), once = useOnce(p.busy, q.id), { spec } = usePicture(p);
  const [on, set] = useState<number[]>([]), want = q.answer.split(',').map(Number), missing = want.find((i) => !on.includes(i));
  useEffect(() => { if (p.hint === 1) set((x) => x.filter((i) => want.includes(i))); if (p.hint === 2) set([want[0]!]); }, [p.hint]); // eslint-disable-line react-hooks/exhaustive-deps
  // one tile too many pushes out the first one
  const toggle = (i: number) => set((x) => (x.includes(i) ? x.filter((k) => k !== i) : [...x, i].slice(-count)));
  const plain = items.every((l) => l.t === 'num');
  return (
    <>
      <Ask p={p} alone={!spec} replay={tools.replay} values={plain ? on.map((i) => labelText(items[i]!, p.lang)) : undefined} />
      {spec && <div className="qs-mid"><Pic p={p} spec={spec} /></div>}
      <div className="qs-ans q-pick" style={{ gridTemplateColumns: `repeat(${items.length === 4 ? 2 : 3}, minmax(0,1fr))` }}>
        {items.map((l, i) => <Tile key={i} data-item={i} aria-pressed={on.includes(i)} mark={on.includes(i) ? p.result ?? 'on' : p.hint > 0 && i === missing ? 'glow' : undefined} off={p.busy} onDown={p.onTouch} onPress={() => toggle(i)}><LabelView label={l} lang={p.lang} digits={p.digits} /></Tile>)}
      </div>
      <div className="qs-ans"><Done p={p} ready={on.length === count} onPress={() => once(() => p.onAnswer([...on].sort((a, b) => a - b).join(',')))} /></div>
    </>
  );
}
