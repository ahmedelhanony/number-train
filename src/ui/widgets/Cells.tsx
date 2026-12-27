/** Colouring rows and columns with one pull of the finger. Owner: LESSON. */
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { GameStageProps } from '../../games/types';
import { t } from '../../i18n';
import { digitsOf } from '../kit';
import type { Of } from './widget-types';
import { Ask, Done, who } from './parts';
import { useOnce } from './touch';
import { useTools } from './tools';

export function Cells(p: GameStageProps) {
  const q = p.question, { rows, cols } = q.widget as Of<'cells'>, tools = useTools(p.lang, q.ask), once = useOnce(p.busy, q.id), held = useRef<number | null>(null);
  const [r, setR] = useState(0), [c, setC] = useState(0), [wr = 0, wc = 0] = q.answer.split('x').map(Number);
  const set = (a: number, b: number) => { if (p.busy) return; p.onTouch(); setR(Math.min(rows, Math.max(1, a))); setC(Math.min(cols, Math.max(1, b))); };
  const point = (e: PointerEvent<HTMLElement>) => { const b = e.currentTarget.getBoundingClientRect(); set(Math.ceil(((e.clientY - b.top) / b.height) * rows), Math.ceil(((e.clientX - b.left) / b.width) * cols)); };
  // second hint: Fennok colours the first row
  useEffect(() => { if (p.hint === 2) { setR(1); setC(wc); } }, [p.hint, wc]);
  const side = Math.min(48, Math.floor(320 / cols), Math.floor(300 / rows));
  return (
    <>
      <Ask p={p} alone={false} replay={tools.replay} />
      <div className="qs-mid">
        <div className="q-cells-frame">
          {p.hint > 0 && <><b className="num q-side-r" data-on={r === wr || undefined}>{digitsOf(r, p.digits)}</b><b className="num q-side-c" data-on={c === wc || undefined}>{digitsOf(c, p.digits)}</b></>}
          <div className="q-cells" dir="ltr" role="grid" tabIndex={0} aria-label={t(who(p), 'lesson.cells')} data-cells={`${r}x${c}`} data-mark={p.result ?? undefined} style={{ gridTemplateColumns: `repeat(${cols}, ${side}px)`, gridAutoRows: side }}
            onPointerDown={(e) => { if (p.busy || held.current !== null) return; held.current = e.pointerId; e.currentTarget.setPointerCapture?.(e.pointerId); point(e); }}
            onPointerMove={(e) => { if (held.current === e.pointerId) point(e); }} onPointerUp={() => { held.current = null; }} onPointerCancel={() => { held.current = null; }}
            onKeyDown={(e) => { const d = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key]; if (d) { e.preventDefault(); set(r + d[0]!, c + d[1]!); } }}>
            {Array.from({ length: rows * cols }, (_, i) => <i key={i} data-on={Math.floor(i / cols) < r && i % cols < c ? '' : undefined} />)}
          </div>
        </div>
      </div>
      <div className="qs-ans"><Done p={p} ready={r > 0} onPress={() => once(() => p.onAnswer(`${r}x${c}`))} /></div>
    </>
  );
}
