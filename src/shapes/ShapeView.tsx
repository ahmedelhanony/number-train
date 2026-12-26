/** Shows a shape in the app and glides to the next state when it changes. Owner: SHAPES. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Digits, Lang, ShapeSpec } from '../types';
import { drawShape, runState } from './index';
import { ease, morph } from './morph';
import { PrimItems } from './PrimSvg';
import type { ShapeOut } from './prims';

export interface ShapeViewProps {
  spec: ShapeSpec; lang: Lang; digits: Digits; motion?: boolean; onHit?: (id: string) => void; names?: Record<string, string>;
  /** largest size on screen in px */
  maxW?: number; maxH?: number; ms?: number; className?: string; label?: string;
}
export function ShapeView({ spec, lang, digits, motion = true, onHit, names, maxW = 360, maxH = 320, ms = 320, className, label }: ShapeViewProps) {
  const key = JSON.stringify(spec);
  const target = useMemo(() => drawShape(spec, { lang, digits, time: 0, motion }), [key, lang, digits, motion]);
  const last = useRef<{ out: ShapeOut; shape: string; spec: ShapeSpec | null } | null>(null);
  const [now, setNow] = useState<ShapeOut>(target);
  useEffect(() => {
    const from = last.current;
    if (!motion || !from || from.shape !== spec.shape) { last.current = { out: target, shape: spec.shape, spec }; setNow(target); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / ms)), run = from.spec && p < 1 ? runState(from.spec, spec, ease(p)) : null;
      const out = p === 1 ? target : run ? drawShape(run, { lang, digits, time: 0, motion }) : morph(from.out, target, ease(p));
      last.current = { out, shape: spec.shape, spec: p === 1 ? spec : null }; setNow(out);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, motion, ms, spec.shape]);
  const k = Math.min(maxW / now.w, maxH / now.h, 1.6);
  return (
    <svg className={className} viewBox={`0 0 ${now.w} ${now.h}`} width={now.w * k} height={now.h * k} role={onHit ? 'group' : 'img'} aria-label={label ?? spec.shape} style={{ maxWidth: '100%', display: 'block', overflow: 'visible' }}>
      <PrimItems items={now.items} onHit={onHit} names={names} />
    </svg>
  );
}
