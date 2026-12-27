/** Every shape in several states and in the three variants.  ?shape=wagon   ?moves   ?sheet=all&variant=ar-arab&cols=4&k=0.8 (same places as tests/shapes/sheet.ts) */
import '../src/ui/tokens.css';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { drawShape } from '../src/shapes';
import { PrimItems } from '../src/shapes/PrimSvg';
import { ShapeView } from '../src/shapes/ShapeView';
import type { ShapeCtx } from '../src/shapes/prims';
import type { ShapeName } from '../src/shapes/states';
import type { ShapeSpec } from '../src/types';
import { arrange } from '../tests/shapes/layout';
import { MOVES } from '../tests/shapes/moves';
import { SAMPLES } from '../tests/shapes/samples';

const q = new URLSearchParams(location.search), NAMES = Object.keys(SAMPLES) as ShapeName[];
const who = (v: string) => ({ lang: v.startsWith('en') ? 'en' : 'ar', digits: v.endsWith('arab') ? 'arab' : 'latn' }) as Pick<ShapeCtx, 'lang' | 'digits'>;
const VARIANTS = ['ar-arab', 'ar-latn', 'en-latn'];

function Sheet() {
  const names = q.get('sheet') === 'all' ? NAMES : (q.get('sheet')!.split(',') as ShapeName[]), ctx = { ...who(q.get('variant') ?? 'ar-arab'), time: 0, motion: true }, k = Number(q.get('k') ?? 0.8);
  const a = arrange(names.flatMap((n) => SAMPLES[n].map((state, i) => ({ name: `${n} ${i}`, out: drawShape({ shape: n, state }, ctx) }))), Number(q.get('cols') ?? 4), k);
  return <div style={{ position: 'absolute', left: 0, top: 0, width: a.w, height: a.h, direction: 'ltr' }}>{a.spots.map((s) => <svg key={s.name} data-shape={s.name} viewBox={`0 0 ${s.out.w} ${s.out.h}`} width={s.out.w * k} height={s.out.h * k} style={{ position: 'absolute', left: s.x, top: s.y, overflow: 'visible' }}><PrimItems items={s.out.items} /></svg>)}</div>;
}
function Move({ name, pair }: { name: string; pair: [ShapeSpec, ShapeSpec] }) {
  const [on, set] = useState(false);
  return <button type="button" data-move={name} onClick={() => set(!on)} style={{ border: 0, background: 'none', padding: 8 }}><p style={{ margin: 0 }}>{name}</p><ShapeView spec={pair[on ? 1 : 0]} {...who(q.get('variant') ?? 'ar-arab')} ms={Number(q.get('ms') ?? 700)} /></button>;
}
function One({ shape }: { shape: ShapeName }) {
  const [hit, set] = useState('');
  return <section style={{ padding: 8 }}><h2>{shape} <small data-hit-seen>{hit}</small></h2>{SAMPLES[shape].map((state, i) => VARIANTS.map((v) => <div key={`${i}${v}`} style={{ padding: '6px 0' }}><small>{`${i} ${v}`}</small><ShapeView spec={{ shape, state }} {...who(v)} onHit={set} /></div>))}</section>;
}
const page = q.has('sheet') ? <Sheet /> : q.has('moves') ? <>{Object.entries(MOVES).map(([n, p]) => <Move key={n} name={n} pair={p} />)}</> : q.has('shape') ? <One shape={q.get('shape') as ShapeName} />
  : <nav style={{ display: 'grid', gap: 10, padding: 12 }}><a href="?moves">moves</a>{NAMES.map((n) => <a key={n} href={`?shape=${n}`}>{n}</a>)}</nav>;
document.body.style.overflow = 'auto'; for (const e of [document.documentElement, document.body, document.getElementById('root')!]) e.style.height = 'auto';
createRoot(document.getElementById('root')!).render(page);
