/** Putting things one by one until the child says "done". Owner: LESSON. */
import { useEffect, useRef, useState } from 'react';
import type { ShapeSpec } from '../../types';
import type { GameStageProps } from '../../games/types';
import type { ShapeStates } from '../../shapes/states';
import { numLine } from '../../speech/clips';
import { t } from '../../i18n';
import { digitsOf } from '../kit';
import type { Of } from './widget-types';
import { Art, Ask, Done, Pic, who } from './parts';
import { press, useDrag, useOnce } from './touch';
import { useTools } from './tools';

/** the picture after the child added `n` things to it */
export function withPlaced(s: ShapeSpec | undefined, n: number, max: number): ShapeSpec {
  if (s?.shape === 'bed') { const b = s.state as ShapeStates['bed']; return { shape: 'bed', state: { ...b, n: b.n + n, ghost: true, touch: false, ...(b.n && n ? { groups: [b.n, n] } : {}) } }; }
  if (s?.shape === 'scatter') { const b = s.state as ShapeStates['scatter']; return { shape: 'scatter', state: { ...b, n: b.n + n } }; }
  if (s?.shape === 'wagon') {
    const b = s.state as ShapeStates['wagon'], seats = b.seats ?? 10; let left = n;
    const wagons = b.wagons.map((x) => { const add = Math.min(seats - x, left); left -= add; return x + add; });
    return { shape: 'wagon', state: { ...b, wagons, platform: Math.max(0, b.platform - n) } };
  }
  return s ?? { shape: 'bed', state: { n, beds: Math.max(1, Math.ceil(max / 10)), ghost: true } };
}
export function Place(p: GameStageProps) {
  const q = p.question, { kind, max } = q.widget as Of<'place'>, tools = useTools(p.lang, q.ask), once = useOnce(p.busy, q.id), root = useRef<HTMLDivElement>(null);
  const [n, set] = useState(0), want = Number(q.answer) || 0;
  const move = (to: number, count: boolean) => { if (p.busy || to < 0 || to > max) return; p.onTouch(); set(to); if (count && to > 0) tools.say(numLine(to)); };
  const add = () => move(n + 1, true);
  const drag = useDrag(root, { disabled: p.busy, onDown: p.onTouch, onTap: add, onDrop: add });
  // second hint: Fennok puts the first ones, five at a time where he can
  useEffect(() => { if (p.hint === 2) set(want > 5 ? 5 : Math.max(0, want - 1)); }, [p.hint, want]);
  return (
    <div className="qs" ref={root}>
      <Ask p={p} alone={false} replay={tools.replay} />
      <div className="qs-mid" data-drop="bed" {...press(add, { onDown: p.onTouch, disabled: p.busy })}>
        <Pic p={p} spec={withPlaced(q.show.shape, n, max)} />
        {p.hint > 0 && <output className="q-tally num">{digitsOf(n, p.digits)}</output>}
      </div>
      <div className="qs-ans q-tray">
        <div className="q-source"><button type="button" className="q-carry" aria-label={t(who(p), 'lesson.add-one')} {...drag('one')}><Art kind={kind} size={60} /></button><b aria-hidden="true">+</b></div>
        <button type="button" className="btn quiet q-minus" aria-label={t(who(p), 'lesson.take-one')} disabled={!n || p.busy} {...press(() => move(n - 1, false), { onDown: p.onTouch, disabled: !n || p.busy })}>−</button>
        <Done p={p} ready={n > 0} onPress={() => once(() => p.onAnswer(String(n)))} />
      </div>
    </div>
  );
}
