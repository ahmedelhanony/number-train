/** Shows drawings of src/art: pictures, faces, whole scenes, Fennok with a question. Owner: APP (others use, not edit). */
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { avatar, backdrop, type AvatarKind, type BackdropId, type Pose } from '../../art';
import { paint, type Ctx2D } from '../../shapes/canvas';
import type { Prim } from '../../shapes/prims';
import { PrimItems } from '../../shapes/PrimSvg';
import { FennokView, Icon, IconButton } from './index';

/** a drawing cut to `box` = [x, y, w, h] in its own units */
export function Pic({ items, box, w, h, label, flip, className }: { items: Prim[]; box: [number, number, number, number]; w: number; h?: number; label?: string; flip?: boolean; className?: string }) {
  const [x, , bw, bh] = box;
  return (
    <svg className={className} viewBox={box.join(' ')} width={w} height={h ?? (w * bh) / bw} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ display: 'block', overflow: 'visible', flex: 'none' }}>
      {flip ? <g transform={`translate(${2 * x + bw} 0) scale(-1 1)`}><PrimItems items={items} /></g> : <PrimItems items={items} />}
    </svg>
  );
}
export const Face = memo(function Face({ kind, size = 72 }: { kind: string; size?: number }) { return <Pic items={avatar(kind as AvatarKind)} box={[-34, -34, 68, 68]} w={size} />; });

/** many drawing items as one picture: painted once, so scrolling stays smooth */
export const PrimCanvas = memo(function PrimCanvas({ items, w, h, className }: { items: Prim[]; w: number; h: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current, g = c?.getContext('2d'); if (!c || !g) return;
    const k = Math.min(2, window.devicePixelRatio || 1); c.width = Math.round(w * k); c.height = Math.round(h * k);
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); paint(g as unknown as Ctx2D, items, (d) => new Path2D(d));
  }, [items, w, h]);
  return <canvas ref={ref} className={className} style={{ width: w, height: h, display: 'block' }} aria-hidden="true" />;
});
export function useSize<E extends HTMLElement>(): [RefObject<E | null>, { w: number; h: number }] {
  const ref = useRef<E>(null), [size, set] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const e = ref.current; if (!e) return;
    const read = () => set((s) => { const w = e.clientWidth, h = e.clientHeight; return s.w === w && s.h === h ? s : { w, h }; });
    read(); const watch = new ResizeObserver(read); watch.observe(e); return () => watch.disconnect();
  }, []);
  return [ref, size];
}
/** a place of the journey behind everything */
export function Scene({ id, className = '' }: { id: BackdropId; className?: string }) {
  const [ref, { w, h }] = useSize<HTMLDivElement>(), items = useMemo(() => (w && h ? backdrop(id, w, h) : []), [id, w, h]);
  return <div ref={ref} className={`scene ${className}`} aria-hidden="true">{w > 0 && <PrimCanvas items={items} w={w} h={h} />}</div>;
}

/** Fennok asks: his words in a bubble, and a button to hear them again */
export function Ask({ children, second, pose = 'talk', size = 104, onHear, hearLabel, className = '' }: { children: ReactNode; /** the same words in the other language */ second?: ReactNode; pose?: Pose; size?: number; onHear?: () => void; hearLabel?: string; className?: string }) {
  return (
    <div className={`ask ${className}`}>
      <FennokView pose={pose} size={size} />
      <div className="bubble"><p>{children}{second && <small dir="ltr" lang="en">{second}</small>}</p>{onHear && <IconButton label={hearLabel ?? ''} onClick={onHear}><Icon name="sound" /></IconButton>}</div>
    </div>
  );
}
/** calls `f` once after the screen has appeared */
export function useOnOpen(f: () => void): void { const run = useRef(f); useEffect(() => { const id = setTimeout(() => run.current(), 250); return () => clearTimeout(id); }, []); }
