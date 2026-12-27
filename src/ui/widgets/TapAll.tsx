/** Counting: every thing is touched once while Fennok counts, then "how many?". Owner: LESSON. */
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { GameStageProps } from '../../games/types';
import { numLine } from '../../speech/clips';
import { say } from '../../content/voice';
import type { Of } from './widget-types';
import { digitsOf } from '../kit';
import { AnswerArea } from './AnswerArea';
import { Ask, Pic, usePicture } from './parts';
import { useOnce } from './touch';
import { useTools } from './tools';

export function TapAll(p: GameStageProps) {
  const q = p.question, { hits } = q.widget as Of<'tap-all'>, tools = useTools(p.lang, q.ask), once = useOnce(p.busy, q.id);
  const { spec, covered } = usePicture(p), list = useRef<string[]>([]), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [touched, set] = useState<string[]>([]), [counted, setCounted] = useState(false);
  const reset = () => { list.current = []; set([]); setCounted(false); };
  // after a wrong number the child counts again
  useEffect(() => { if (p.hint > 0 && p.result === null) reset(); }, [p.hint, p.result]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const hit = (id: string) => {
    if (p.busy || !hits.includes(id)) return;
    p.onTouch(); if (list.current.includes(id)) return;
    list.current = [...list.current, id]; set(list.current); tools.say(numLine(list.current.length));
    if (list.current.length < hits.length) return;
    timer.current = setTimeout(() => { if (q.choices.length) { setCounted(true); tools.say(say('lesson.how-many', p.gender)); } else once(() => p.onAnswer(String(hits.length))); }, 900);
  };
  // a small finger may land beside a flower: the nearest one within a thumb's width counts
  const near = (e: PointerEvent<HTMLElement>) => {
    if ((e.target as Element).closest('[data-hit]')) return;
    const all = [...e.currentTarget.querySelectorAll('[data-hit]')].map((x) => { const r = x.getBoundingClientRect(); return { id: x.getAttribute('data-hit')!, d: Math.hypot(r.x + r.width / 2 - e.clientX, r.y + r.height / 2 - e.clientY) }; }).sort((a, b) => a.d - b.d);
    if (all[0] && all[0].d < 52) hit(all[0].id);
  };
  return (
    <>
      <Ask p={p} alone={false} replay={tools.replay} />
      <div className="qs-mid" onPointerDown={near}>{spec && <Pic p={p} covered={covered} spec={{ ...spec, state: { ...(spec.state as object), touch: true, touched: touched.map(Number) } }} onHit={hit} />}
        {p.hint > 0 && touched.length > 0 && <output className="q-tally num">{digitsOf(touched.length, p.digits)}</output>}
      </div>
      {q.choices.length > 0 && <div className="qs-ans" style={{ visibility: counted ? undefined : 'hidden' }}><AnswerArea {...p} /></div>}
    </>
  );
}

