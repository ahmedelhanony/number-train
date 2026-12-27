/** The child puts the train on the number line. Small numbers are on the left in every variant. Owner: LESSON. */
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import type { GameStageProps } from '../../games/types';
import type { ShapeStates } from '../../shapes/states';
import { engine } from '../../art';
import { PrimItems } from '../../shapes/PrimSvg';
import { t } from '../../i18n';
import { Icon, digitsOf } from '../kit';
import type { Of } from './widget-types';
import { Ask, Done, who } from './parts';
import { press, useOnce } from './touch';
import { useTools } from './tools';

const PAD = 26;
export const snapTo = (v: number, w: Pick<Of<'line'>, 'from' | 'to' | 'snap'>): number => Math.min(w.to, Math.max(w.from, w.from + Math.round((v - w.from) / w.snap) * w.snap));
/** every how many ticks a number is written, so that numbers never touch */
export function labelEvery(w: Pick<Of<'line'>, 'from' | 'to' | 'step'>, width: number): number {
  const ticks = Math.round((w.to - w.from) / w.step), room = Math.max(30, String(w.to).length * 13 + 8);
  return [1, 2, 5, 10, 20, 50, 100].find((k) => ((width - 2 * PAD) / ticks) * k >= room) ?? ticks;
}
export function LineWidget(p: GameStageProps) {
  const q = p.question, w = q.widget as Of<'line'>, tools = useTools(p.lang, q.ask), once = useOnce(p.busy, q.id);
  const box = useRef<HTMLDivElement>(null), held = useRef<number | null>(null), [W, setW] = useState(351), [at, set] = useState(w.from), [moved, setMoved] = useState(false);
  useLayoutEffect(() => { const el = box.current!; const m = () => setW(el.clientWidth || 351); m(); const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(m); ro?.observe(el); return () => ro?.disconnect(); }, []);
  const x = (v: number) => PAD + ((v - w.from) / (w.to - w.from)) * (W - 2 * PAD), want = Number(q.answer);
  const go = (v: number) => { if (p.busy) return; p.onTouch(); const s = snapTo(v, w); set(s); setMoved(true); };
  const point = (e: PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); go(w.from + ((e.clientX - r.left - PAD) / (r.width - 2 * PAD)) * (w.to - w.from)); };
  useEffect(() => { if (p.hint === 2) { set(snapTo(Math.floor((want - w.from) / w.step) * w.step + w.from, w)); setMoved(true); } }, [p.hint, want, w]);
  const ticks = Array.from({ length: Math.round((w.to - w.from) / w.step) + 1 }, (_, i) => w.from + i * w.step), every = labelEvery(w, W);
  const labels = (q.show.shape?.shape === 'line' ? (q.show.shape.state as ShapeStates['line']).labels : 'all'), fine = (W - 2 * PAD) / ((w.to - w.from) / w.snap) < 9;
  const lens = Math.max(5 * w.snap, w.step), lx = (v: number) => W / 2 + ((v - at) / lens) * 92, Y = 124;
  const near = Array.from({ length: 21 }, (_, i) => at + (i - 10) * w.snap).filter((v) => v >= w.from && v <= w.to && Math.abs(lx(v) - W / 2) <= 100);
  const low = Math.floor((want - w.from) / w.step) * w.step + w.from;
  return (
    <>
      <Ask p={p} alone={false} replay={tools.replay} />
      <div className="qs-mid">
        <div ref={box} className="q-line" role="slider" tabIndex={0} aria-label={t(who(p), 'lesson.line')} aria-valuemin={w.from} aria-valuemax={w.to} aria-valuenow={at} data-at={at}
          onPointerDown={(e) => { if (p.busy || held.current !== null) return; held.current = e.pointerId; e.currentTarget.setPointerCapture?.(e.pointerId); point(e); }}
          onPointerMove={(e) => { if (held.current === e.pointerId) point(e); }} onPointerUp={() => { held.current = null; }} onPointerCancel={() => { held.current = null; }}
          onKeyDown={(e) => { const d = { ArrowRight: w.snap, ArrowUp: w.snap, ArrowLeft: -w.snap, ArrowDown: -w.snap, PageUp: w.step, PageDown: -w.step }[e.key]; if (d) { e.preventDefault(); go(at + d); } }}>
          <svg width={W} height={Y + 56} viewBox={`0 0 ${W} ${Y + 56}`} aria-hidden="true">
            {p.hint > 0 && <rect x={x(low) - 8} y={Y - 16} width={x(Math.min(w.to, low + w.step)) - x(low) + 16} height={32} rx={16} fill="var(--sun)" />}
            <path d={`M${PAD - 12} ${Y}H${W - PAD + 12}`} stroke="var(--ink)" strokeWidth={5} strokeLinecap="round" />
            {fine === false && w.snap < w.step && Array.from({ length: Math.round((w.to - w.from) / w.snap) + 1 }, (_, i) => <path key={`s${i}`} d={`M${x(w.from + i * w.snap)} ${Y - 6}v12`} stroke="var(--ink)" strokeWidth={2} />)}
            {ticks.map((v, i) => <g key={v}><path d={`M${x(v)} ${Y - 12}v24`} stroke="var(--ink)" strokeWidth={3.5} strokeLinecap="round" />
              {(labels === 'all' ? i % every === 0 || (i === ticks.length - 1 && (ticks.length - 1) % every > every / 2) : labels === 'ends' ? i === 0 || i === ticks.length - 1 : false) && <text x={x(v)} y={Y + 38} textAnchor="middle" fontSize={22} fontWeight={700} fontFamily="var(--num)" fill="var(--ink)">{digitsOf(v, p.digits)}</text>}</g>)}
            {fine && <g><rect x={W / 2 - 108} y={2} width={216} height={50} rx={14} fill="var(--white)" stroke="var(--ink)" strokeWidth={2.5} /><path d={`M${W / 2 - 100} 36H${W / 2 + 100}`} stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" />
              {near.map((v) => { const big = (v - w.from) % w.step === 0; return <g key={v}><path d={`M${lx(v)} ${big ? 24 : 30}v${big ? 22 : 12}`} stroke="var(--ink)" strokeWidth={big ? 3.5 : 2} strokeLinecap="round" />{big && Math.abs(lx(v) - W / 2) < 90 && <text x={lx(v)} y={20} textAnchor="middle" fontSize={20} fontWeight={700} fontFamily="var(--num)" fill="var(--ink)">{digitsOf(v, p.digits)}</text>}</g>; })}
              <path d={`M${W / 2} 52v-10`} stroke="var(--sunset)" strokeWidth={5} strokeLinecap="round" /></g>}
            <g transform={`translate(${x(at)} ${Y})`} data-train="" data-mark={p.result ?? undefined}>
              <path d="M0 -4L-9 -18H9Z" fill="var(--sunset)" stroke="var(--ink)" strokeWidth={2} strokeLinejoin="round" />
              <g transform="translate(-21 -16) scale(0.5)"><PrimItems items={engine()} /></g>
            </g>
          </svg>
        </div>
      </div>
      <div className="qs-ans q-steppers" dir="ltr">
        <button type="button" className="btn quiet" aria-label={t(who(p), 'lesson.step-back')} {...press(() => go(at - w.snap), { onDown: p.onTouch, disabled: p.busy })}><Icon name="back" /></button>
        <Done p={p} ready={moved} onPress={() => once(() => p.onAnswer(String(at)))} />
        <button type="button" className="btn quiet" aria-label={t(who(p), 'lesson.step-on')} {...press(() => go(at + w.snap), { onDown: p.onTouch, disabled: p.busy })}><Icon name="next" /></button>
      </div>
    </>
  );
}
