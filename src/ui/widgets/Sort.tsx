/** Every thing goes to its place: the next one is lit, touch its bin or carry it there. Owner: LESSON. */
import { useEffect, useRef, useState } from 'react';
import type { GameStageProps } from '../../games/types';
import type { Of } from './widget-types';
import { Ask, Done, LabelView, Pic, Tile, usePicture } from './parts';
import { press, useDrag, useOnce } from './touch';
import { useTools } from './tools';

export function Sort(p: GameStageProps) {
  const q = p.question, { bins, items } = q.widget as Of<'sort'>, tools = useTools(p.lang, q.ask), once = useOnce(p.busy, q.id), root = useRef<HTMLDivElement>(null), { spec } = usePicture(p);
  const [bin, set] = useState<(number | null)[]>(() => items.map(() => null)), [chosen, choose] = useState<number | null>(null), want = q.answer.split(',').map(Number);
  const waiting = items.map((_, i) => i).filter((i) => bin[i] === null), now = chosen !== null && bin[chosen] === null ? chosen : waiting[0] ?? null, bad = want.findIndex((b, i) => bin[i] !== b);
  const put = (i: number, b: number | null) => { if (p.busy) return; set((x) => x.map((v, k) => (k === i ? b : v))); choose(null); };
  useEffect(() => { if (p.hint === 1) set((x) => x.map((b, i) => (b === want[i] ? b : null))); if (p.hint === 2 && bad >= 0) put(bad, want[bad]!); }, [p.hint]); // eslint-disable-line react-hooks/exhaustive-deps
  const drag = useDrag(root, { disabled: p.busy, onDown: p.onTouch, onTap: (id) => (bin[+id] !== null ? put(+id, null) : choose(+id)), onDrop: (id, z) => put(+id, z === 'tray' ? null : +z.slice(4)) });
  const wide = items.some((l) => l.t === 'eq' || l.t === 'text');
  const tile = (i: number, small: boolean) => <Tile key={i} className={`q-drag q-thing ${small ? 'q-in' : ''} ${wide ? 'q-wide-thing' : ''}`} data-item={i} mark={p.result ?? (!small && i === now ? 'on' : undefined)} off={p.busy} {...drag(String(i))}><LabelView label={items[i]!} lang={p.lang} digits={p.digits} size={small ? 24 : 28} /></Tile>;
  return (
    <div className="qs" ref={root}>
      <Ask p={p} alone={false} replay={tools.replay} />
      {spec && <div className="qs-mid q-thin"><Pic p={p} spec={spec} /></div>}
      <div className={`q-heap ${wide ? 'wide' : ''} ${spec ? '' : 'q-grow'}`} data-drop="tray">{waiting.map((i) => tile(i, false))}</div>
      <div className="q-bins" style={{ gridTemplateColumns: `repeat(${bins.length}, minmax(0,1fr))` }}>
        {bins.map((b, k) => (
          <div key={k} className="q-bin" role="button" tabIndex={0} data-drop={`bin:${k}`} data-bin={k} data-glow={p.hint > 0 && bad >= 0 && want[now ?? bad] === k ? '' : undefined}
            onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget && now !== null) { e.preventDefault(); p.onTouch(); put(now, k); } }} {...press(() => { if (now !== null) put(now, k); }, { onDown: p.onTouch, disabled: p.busy })}>
            <span className="q-bin-name"><LabelView label={b} lang={p.lang} digits={p.digits} size={24} /></span>
            <span className="q-bin-things" onPointerDown={(e) => { if ((e.target as Element).closest('[data-item]')) e.stopPropagation(); }}>{items.map((_, i) => bin[i] === k && tile(i, true))}</span>
          </div>
        ))}
      </div>
      <div className="qs-ans"><Done p={p} ready={!waiting.length} onPress={() => once(() => p.onAnswer(bin.join(',')))} /></div>
    </div>
  );
}
