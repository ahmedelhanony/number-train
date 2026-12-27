/** Some join, some leave: the child moves them himself, then says how many, picks the picture, or picks the sign. */
import { useState } from 'react';
import type { GameStageProps } from '../types';
import { Art, ShapeBox, Sum, labelOf, useDrag } from '../../ui/widgets';
import { Ear, Signs, Stage, useFirstMove, useGame, wrongOne, type Game } from './base';

/** the sum of the question, whatever its type */
export function sumOf(q: GameStageProps['question']) {
  const state = (q.show.shape?.state ?? {}) as { kind?: string; here?: number; coming?: number; leaving?: number }, t = q.show.tokens ?? [];
  if (q.type === 'pick-sign') { const a = +t[0]!, b = +t[2]!, c = +t[4]!; return { a, b, op: (c > a || (c === a && q.answer === '+') ? '+' : '-') as '+' | '-', kind: state.kind ?? 'flower' }; }
  return { a: +t[0]!, b: +t[2]!, op: (t[1] === '-' ? '-' : '+') as '+' | '-', kind: state.kind ?? 'flower' };
}
export type Skin = 'garden' | 'tree';
export function Movers({ p, id, skin, harvest }: { p: GameStageProps; id: string; skin: Skin; harvest: string }) {
  const g = useGame(p);
  return p.question.type === 'story-picture' ? <Stories g={g} id={id} harvest={harvest} skin={skin} /> : p.question.type === 'pick-sign' ? <Signing g={g} id={id} harvest={harvest} skin={skin} /> : <Moving g={g} id={id} harvest={harvest} skin={skin} />;
}
interface Part { g: Game; id: string; harvest: string; skin: Skin }

/** the tree or the flower bed, and beside it the sky or the path the others are on */
function Ground({ main, side, skin, sideOn, onMain, onSide, data }: { main: React.ReactNode; side: React.ReactNode; skin: Skin; sideOn: boolean; onMain?: () => void; onSide?: () => void; data?: string | undefined }) {
  const aside = <div className={`gg-aside gg-${skin}-aside`} data-zone="side" data-drop="side" data-on={sideOn || undefined} onPointerDown={onSide ? (e) => { if (!(e.target as Element).closest('[data-thing]')) onSide(); } : undefined}>{side}</div>;
  const home = (
    <div className={`gg-home gg-${skin}-home`} data-zone="main" data-drop="main" data-glow={data} onPointerDown={onMain}>
      {skin === 'tree' && <svg className="gg-trunk" viewBox="0 0 60 40" aria-hidden="true"><path d="M18 0h24l-3 26 12 14H9l12-14z" fill="var(--soil)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" /></svg>}
      <div className="gg-crown">{main}</div>
    </div>
  );
  return skin === 'tree' ? <>{aside}{home}</> : <>{home}{aside}</>;
}
function Thing({ i, kind, size, onTap, bind, came, pose }: { i: number; kind: string; size: number; onTap?: (() => void) | undefined; bind?: object | undefined; came?: boolean; pose?: string | undefined }) {
  return (
    <button type="button" className="gg-thing" data-thing={i} data-came={came || undefined} data-pose={pose} style={{ width: size, height: size }} aria-label={String(i + 1)} {...(bind ?? {})}
      {...(!bind && onTap ? { onPointerDown: (e: React.PointerEvent) => { e.stopPropagation(); onTap(); }, onClick: (e: React.MouseEvent) => { if (e.detail === 0) onTap(); } } : {})}>
      <Art kind={kind} size={size - 4} look={came ? 1 : 0} />
    </button>
  );
}
const sizeFor = (n: number) => (n > 10 ? 34 : 60);

function Moving({ g, id, harvest, skin }: Part) {
  const { p } = g, q = p.question, { a, b, op, kind } = sumOf(q), join = op === '+';
  // how many of the b have moved
  const [moved, set] = useState(0), size = sizeFor(Math.max(a, b));
  const move = () => { if (p.busy || moved >= b) return; g.touch(); set(moved + 1); g.count(join ? a + moved + 1 : moved + 1); };
  const count = (i: number) => { g.touch(); g.count(i + 1); };
  useFirstMove(p, () => set((m) => Math.max(m, Math.min(1, b))));
  const drag = useDrag(g.root, { disabled: p.busy, onDown: g.touch, onTap: move, onDrop: (_, zone) => { if (zone === (join ? 'main' : 'side')) move(); } });
  const main = join ? a + moved : a - moved, waiting = join ? b - moved : moved, glow = p.hint >= 1 && moved < b;
  return (
    <Stage g={g} id={id} harvest={harvest} foot={<Signs g={g} />}>
      <div className="gg-sum"><Sum tokens={[String(a), op, String(b), '=', '?']} values={p.result === 'right' && g.sent ? [g.sent] : []} digits={p.digits} lang={p.lang} max={44} /></div>
      <Ground skin={skin} sideOn={glow && join} data={glow && !join ? '' : undefined} {...(join ? { onSide: move } : {})}
        main={Array.from({ length: main }, (_, i) => <Thing key={i} i={i} kind={kind} size={size} came={join && i >= a} {...(join ? { onTap: () => count(i) } : moved < b ? { bind: drag(`m${i}`) } : { onTap: () => count(i) })} />)}
        side={Array.from({ length: waiting }, (_, i) => <Thing key={i} i={i} kind={kind} size={size} {...(join ? { bind: drag(`s${i}`), pose: 'wait' } : { pose: 'away', onTap: () => count(i) })} />)} />
    </Stage>
  );
}
function Signing({ g, id, harvest, skin }: Part) {
  const { p } = g, { a, b, op, kind } = sumOf(p.question), join = op === '+', c = join ? a + b : a - b, size = sizeFor(Math.max(a, c));
  const item = (i: number, came: boolean, pose?: string) => <Thing key={i} i={i} kind={kind} size={size} came={came} pose={pose} onTap={() => { g.touch(); g.count(i + 1); }} />;
  return (
    <Stage g={g} id={id} harvest={harvest} foot={<Signs g={g} cols={2} className="gg-op" />}>
      <div className="gg-sum" data-drop="goal" data-glow={p.hint >= 1 || undefined}><Sum tokens={[String(a), '?', String(b), '=', String(c)]} values={g.sent && p.result ? [g.sent === '-' ? '−' : g.sent] : []} digits={p.digits} lang={p.lang} max={48} /></div>
      {/* the story has happened in front of him: what came slides in, what left stands faded aside */}
      <Ground skin={skin} sideOn={false} main={Array.from({ length: c }, (_, i) => item(i, join && i >= a, join && i >= a ? 'arrive' : undefined))} side={join ? null : Array.from({ length: b }, (_, i) => item(i, false, 'left'))} />
    </Stage>
  );
}
function Stories({ g, id, harvest }: Part) {
  const { p } = g, first = p.question.choices[0]?.label, kind = first?.t === 'shape' ? ((first.v.state as { kind?: string }).kind ?? 'bird') : 'bird';
  return (
    <Stage g={g} id={id} harvest={harvest}>
      <Ear g={g} glow={p.hint >= 1} label={p.lang === 'ar' ? 'اسمع الحكاية تاني' : 'hear the story again'}><Art kind={kind} size={64} /></Ear>
      <Signs g={g} className="gg-stories" faded={wrongOne(p)} render={(c) => { const l = labelOf(c); return l.t === 'shape' ? <ShapeBox spec={l.v} lang={p.lang} digits={p.digits} motion={false} /> : null; }} />
    </Stage>
  );
}
