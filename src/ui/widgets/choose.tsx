/** Choosing an answer and typing an answer: the sum above, the picture between, the buttons below. Owner: LESSON. */
import { useRef, useState } from 'react';
import type { ShapeSpec } from '../../types';
import type { GameStageProps } from '../../games/types';
import type { ShapeStates } from '../../shapes/states';
import { AnswerArea } from './AnswerArea';
import { Ask, LabelView, Pic, Tile, isGarden, labelOf, usePicture } from './parts';
import { useDrag, useOnce } from './touch';
import { useTools } from './tools';

/** 4 + 3 or 4 3: what one pan weighs, null while something is missing */
export function weigh(pan: string[]): number | null {
  if (pan.some((x) => !/^\d+$/.test(x) && !/^[+\-*/×÷−]$/.test(x))) return null;
  const flat = pan.join(' ').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').split(' ');
  for (let i = 1; i < flat.length - 1; ) { if (flat[i] === '*' || flat[i] === '/') flat.splice(i - 1, 3, String(flat[i] === '*' ? +flat[i - 1]! * +flat[i + 1]! : +flat[i - 1]! / +flat[i + 1]!)); else i++; }
  let sum = 0, sign = 1; for (const x of flat) { if (x === '+') sign = 1; else if (x === '-') sign = -1; else { sum += sign * +x; sign = 1; } }
  return sum;
}
/** the picture answers while the child types: the scale tilts, the empty place fills */
export function withTyped(s: ShapeSpec, v: string): ShapeSpec {
  if (!v || v.includes('r')) return s;
  if (s.shape === 'scale') {
    const b = s.state as ShapeStates['scale'], put = (l: string[]) => l.map((x) => (x === '?' ? v : x)), left = put(b.left), right = put(b.right), a = weigh(left), c = weigh(right);
    return { shape: 'scale', state: { ...b, left, right, tilt: a === null || c === null ? b.tilt : a > c ? -1 : a < c ? 1 : 0 } };
  }
  if (s.shape === 'house') { const b = s.state as ShapeStates['house']; if (b.whole !== null && b.left !== null && b.right !== null) return s; let used = false; const put = (x: number | null) => (x === null && !used ? ((used = true), Number(v)) : x); return { shape: 'house', state: { ...b, whole: put(b.whole), left: put(b.left), right: put(b.right) } }; }
  if (s.shape === 'column') { const b = s.state as ShapeStates['column'], i = b.result.indexOf(null); return i < 0 ? s : { shape: 'column', state: { ...b, result: b.result.map((x, k) => (k === i ? v : x)) } }; }
  return s;
}
export function Choose(p: GameStageProps) {
  const q = p.question, tools = useTools(p.lang, q.ask), { spec, covered } = usePicture(p), [last, set] = useState('');
  const drag = q.type === 'drag-number', pictures = q.choices.some((c) => c.label?.t === 'shape'), filled = p.result === 'right' && last && !q.choices.find((c) => c.value === last)?.label ? [last] : undefined;
  const signs = q.choices.every((c) => c.label?.t === 'sign') && last && p.result ? [last] : filled;
  if (drag) return <DragTiles {...p} />;
  return (
    <>
      <Ask p={p} alone={!spec && !pictures} replay={tools.replay} values={signs} />
      {spec && <div className={`qs-mid ${pictures ? 'q-thin' : ''}`}><Pic p={p} spec={spec} covered={covered} /></div>}
      <div className={`qs-ans ${pictures ? 'q-tall' : ''}`}><AnswerArea {...p} onAnswer={(v) => { set(v); p.onAnswer(v); }} /></div>
    </>
  );
}
export function Type(p: GameStageProps) {
  const q = p.question, tools = useTools(p.lang, q.ask), { spec, covered } = usePicture(p), [v, set] = useState('');
  // what is typed stands in the sum, or in the empty place of the picture
  const inside = q.show.tokens?.includes('?') || (!!spec && !covered && withTyped(spec, '8') !== spec);
  return (
    <>
      <Ask p={p} alone={!spec} replay={tools.replay} values={q.show.tokens?.includes('?') ? [v] : undefined} />
      {spec && <div className="qs-mid"><Pic p={p} spec={withTyped(spec, v)} covered={covered} /></div>}
      <div className="qs-ans"><AnswerArea {...p} {...(inside ? { onValue: set } : { onValue: undefined, onAnswer: (x: string) => { set(x); p.onAnswer(x); } })} /></div>
    </>
  );
}
/** Tiles that are carried into the empty place; a touch sends them there too. */
function DragTiles(p: GameStageProps) {
  const q = p.question, tools = useTools(p.lang, q.ask), once = useOnce(p.busy, q.id), root = useRef<HTMLDivElement>(null), { spec } = usePicture(p), [last, set] = useState<string | null>(null);
  const send = (v: string) => once(() => { set(v); p.onAnswer(v); });
  const drag = useDrag(root, { disabled: p.busy, onDown: p.onTouch, onTap: send, onDrop: send }), inPlace = last !== null && p.result !== null;
  return (
    <div className="qs" ref={root}>
      <Ask p={p} alone={!spec} replay={tools.replay} drop values={inPlace ? [last] : undefined} />
      {spec && <div className="qs-mid"><Pic p={p} spec={spec} /></div>}
      <div className="qs-ans q-drag-tiles" style={{ gridTemplateColumns: `repeat(${isGarden(q) && q.choices.length === 4 ? 2 : q.choices.length}, minmax(0,1fr))` }}>
        {q.choices.map((c) => <Tile key={c.value} className="q-drag" data-choice={c.value} mark={last === c.value && !p.result ? 'tried' : undefined} off={p.busy} style={inPlace && last === c.value ? { visibility: 'hidden' } : undefined} {...drag(c.value)}><LabelView label={labelOf(c)} lang={p.lang} digits={p.digits} /></Tile>)}
      </div>
    </div>
  );
}
