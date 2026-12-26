/** Writing a digit with the finger along the dotted line. Owner: LESSON. */
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import type { GameStageProps } from '../../games/types';
import { t } from '../../i18n';
import { digitsOf } from '../kit';
import type { Of } from './widget-types';
import { Ask, Pic, usePicture, who } from './parts';
import { follow, pointsOf, strokesOf, type Pt, type TraceAt } from './strokes';
import { useOnce } from './touch';
import { useTools } from './tools';

const line = (pts: Pt[]) => pts.map((x, i) => `${i ? 'L' : 'M'}${x[0].toFixed(1)} ${x[1].toFixed(1)}`).join('');
export function Trace(p: GameStageProps) {
  const q = p.question, { digit } = q.widget as Of<'trace'>, tools = useTools(p.lang, q.ask), once = useOnce(p.busy, q.id), { spec } = usePicture(p);
  const paths = strokesOf(digit, p.digits), strokes = useMemo(() => paths.map((d) => pointsOf(d)), [paths]);
  const [now, set] = useState<TraceAt>({ stroke: 0, at: 0 }), pen = useRef(now), last = useRef<Pt | null>(null), held = useRef<number | null>(null), finished = now.stroke >= strokes.length;
  const move = (to: TraceAt) => { if (to === pen.current) return; pen.current = to; set(to); };
  useEffect(() => { if (!finished) return; const timer = setTimeout(() => once(() => p.onAnswer(digit)), 260); return () => clearTimeout(timer); }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps
  // second hint: Fennok writes the first half
  useEffect(() => { if (p.hint === 2) move({ stroke: 0, at: Math.floor(strokes[0]!.length / 2) }); }, [p.hint]); // eslint-disable-line react-hooks/exhaustive-deps
  const draw = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), k = 130 / r.width, to: Pt = [(e.clientX - r.left) * k - 15, (e.clientY - r.top) * k - 10], from = last.current ?? to;
    const n = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 6)); let at = pen.current;
    for (let i = 1; i <= n; i++) at = follow(strokes, at, [from[0] + ((to[0] - from[0]) * i) / n, from[1] + ((to[1] - from[1]) * i) / n]);
    last.current = to; move(at);
  };
  const s = strokes[now.stroke], tip = s?.[now.at], ahead = s?.[Math.min(s.length - 1, now.at + 5)], angle = tip && ahead ? (Math.atan2(ahead[1] - tip[1], ahead[0] - tip[0]) * 180) / Math.PI : 0;
  return (
    <>
      <Ask p={p} alone={false} replay={tools.replay} />
      <div className="qs-mid trace">
        {spec && <Pic p={p} spec={spec} style={{ height: 96 }} />}
        <svg viewBox="-15 -10 130 160" role="img" tabIndex={0} aria-label={t(who(p), 'lesson.trace', { n: digitsOf(digit, 'latn') })} data-trace={now.stroke} data-at={now.at} data-mark={p.result ?? undefined}
          onPointerDown={(e) => { if (p.busy || held.current !== null) return; held.current = e.pointerId; e.currentTarget.setPointerCapture?.(e.pointerId); p.onTouch(); last.current = null; draw(e); draw(e); }}
          onPointerMove={(e) => { if (held.current === e.pointerId && !p.busy) draw(e); }} onPointerUp={() => { held.current = null; }} onPointerCancel={() => { held.current = null; }}
          onKeyDown={(e) => { if (p.busy || !s || !['Enter', ' ', 'ArrowDown', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return; e.preventDefault(); p.onTouch(); const at = pen.current.at + 8; move(at >= s.length - 3 ? { stroke: pen.current.stroke + 1, at: 0 } : { stroke: pen.current.stroke, at }); }}>
          {strokes.map((pts, i) => <path key={i} d={line(pts)} className="road" />)}
          {strokes.map((pts, i) => <path key={i} d={line(pts)} className="dots" />)}
          {strokes.map((pts, i) => { const part = i < now.stroke ? pts : i === now.stroke ? pts.slice(0, now.at + 1) : []; return part.length > 1 && <path key={i} d={line(part)} className="ink" />; })}
          {tip && <g className="pen" transform={`translate(${tip[0]} ${tip[1]})`}><circle r={11} /><path d="M-4 -5L5 0L-4 5" transform={`rotate(${angle})`} /></g>}
        </svg>
      </div>
    </>
  );
}
