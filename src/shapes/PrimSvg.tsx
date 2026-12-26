/** Paints drawing items as SVG. Owner: SHAPES. */
import { memo, type KeyboardEvent, type ReactNode } from 'react';
import { DROP } from './metrics';
import type { FontRole, Prim } from './prims';

export const FONT: Record<FontRole, string> = {
  num: '"Baloo Bhaijaan 2","Baloo 2",sans-serif',
  title: '"Baloo Bhaijaan 2","Baloo 2",sans-serif',
  body: 'Cairo,Nunito,sans-serif',
};
export interface PrimProps { items: Prim[]; onHit?: ((id: string) => void) | undefined; names?: Record<string, string> | undefined }

function one(p: Prim, i: number, onHit: PrimProps['onHit'], names: PrimProps['names']): ReactNode {
  switch (p.k) {
    case 'g': {
      const tf = [p.x || p.y ? `translate(${p.x ?? 0} ${p.y ?? 0})` : '', p.r ? `rotate(${p.r})` : '', p.s !== undefined && p.s !== 1 ? `scale(${p.s})` : ''].join(' ').trim();
      const kids = p.items.map((q, j) => one(q, j, onHit, names));
      if (p.hit !== undefined && onHit) {
        const id = p.hit;
        const press = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onHit(id); } };
        return (
          <g key={p.id ?? i} transform={tf || undefined} opacity={p.o} data-hit={id} role="button" tabIndex={0} aria-label={names?.[id] ?? p.name ?? id}
            style={{ cursor: 'pointer', touchAction: 'manipulation' }} onPointerDown={(e) => { e.preventDefault(); onHit(id); }} onKeyDown={press}>
            {kids}
          </g>
        );
      }
      return <g key={p.id ?? i} transform={tf || undefined} opacity={p.o}>{kids}</g>;
    }
    case 'rect': return <rect key={i} x={p.x} y={p.y} width={Math.max(0, p.w)} height={Math.max(0, p.h)} rx={p.rx} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.sw} opacity={p.o} strokeDasharray={p.dash?.join(' ')} />;
    case 'circle': return <circle key={i} cx={p.cx} cy={p.cy} r={Math.max(0, p.r)} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.sw} opacity={p.o} />;
    case 'ellipse': return <ellipse key={i} cx={p.cx} cy={p.cy} rx={Math.max(0, p.rx)} ry={Math.max(0, p.ry)} transform={p.r ? `rotate(${p.r} ${p.cx} ${p.cy})` : undefined} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.sw} opacity={p.o} />;
    case 'path': return <path key={i} d={p.d} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.sw} opacity={p.o} strokeDasharray={p.dash?.join(' ')} strokeLinecap={p.cap ?? 'round'} strokeLinejoin={p.join ?? 'round'} />;
    case 'text': return (
      <text key={i} x={p.x} y={Math.round((p.y + DROP[p.font] * p.size) * 100) / 100} fontSize={p.size} fontFamily={FONT[p.font]} fontWeight={p.weight ?? (p.font === 'body' ? 600 : 700)} fill={p.fill ?? '#12304A'} opacity={p.o}
        textAnchor={p.anchor ?? 'middle'} direction={p.dir ?? 'ltr'} style={{ unicodeBidi: 'isolate', userSelect: 'none' }}>{p.t}</text>
    );
  }
}
export const PrimItems = memo(function PrimItems({ items, onHit, names }: PrimProps) {
  return <>{items.map((p, i) => one(p, i, onHit, names))}</>;
});
