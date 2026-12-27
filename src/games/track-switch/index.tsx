/** Track switch: each track is a way of thinking. Choose one, the train takes it, then solve at the station. */
import { useEffect, useState } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { AnswerArea } from '../../ui/widgets/AnswerArea';
import { Ask, LabelView, Pic, labelOf, usePicture } from '../../ui/widgets/parts';
import { NumPad } from '../../ui/kit';
import { t } from '../../i18n';
import { evaluate, mix } from '../_shared-a/math';
import { Board, Engine, Key, useFirstMove, useGame, useShake } from '../_shared-a/kit';

function Stage(p: GameStageProps) {
  const g = useGame(p, 'track-switch'), { q } = g, { spec } = usePicture(p), [on, set] = useState<string | null>(null), [solving, setSolving] = useState(false), [typed, setTyped] = useState(''), [bad, shake] = useShake();
  const sum = evaluate(q.show.tokens ?? []), value = sum !== null && Number.isInteger(sum) && sum >= 0 ? sum : null;
  useEffect(() => {
    if (on === null || solving) return;
    const good = on === q.answer;
    const timer = setTimeout(() => { if (good && value !== null) { setSolving(true); g.line('game.track-switch.solve'); } else g.answer(on); }, good ? 500 : 950);
    return () => clearTimeout(timer);
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
  // the longer way arrived too: the train comes back and the child chooses again
  useEffect(() => { if (p.result === null && on !== null && on !== q.answer) set(null); }, [p.result]); // eslint-disable-line react-hooks/exhaustive-deps
  useFirstMove(p, () => { if (on === null) set(q.answer); });
  const check = (v: string) => { if (Number(v) === value) g.answer(q.answer); else { shake(v); setTyped(''); } };
  const tickets = value === null ? [] : mix([value, value + (value > 1 ? -1 : 2), value + (value >= 20 ? 10 : 1)], q.id);
  return (
    <Board p={p} name="track-switch" arc={!solving}>
      <Ask p={p} alone={false} replay={g.tools.replay} values={typed ? [typed] : undefined} />
      {spec && !solving && <div className="qs-mid"><Pic p={p} spec={spec} /></div>}
      <div className="ga-tracks">
        {q.choices.filter((c) => !solving || c.value === on).map((c) => (
          <Key key={c.value} p={p} className={`ga-track ${p.hint > 0 && c.value === q.answer && p.hint > 1 ? 'ga-glow' : ''}`} data-choice={c.value} disabled={on !== null} onPress={() => g.move(() => set(c.value))}>
            <LabelView label={labelOf(c)} lang={p.lang} digits={p.digits} size={32} />
            <span className="ga-rail"><i className="ga-flag" /><span data-at={on === c.value ? (c.value === q.answer ? 'fast' : 'slow') : undefined}><Engine size={36} /></span></span>
          </Key>
        ))}
      </div>
      {solving && (
        <div className={`qs-ans ${bad ? 'ga-shake' : ''}`}>
          {q.level <= 4
            ? <div className="ga-row">{tickets.map((v) => <Key key={v} p={p} data-solve={v} onPress={() => check(String(v))}>{g.d(v)}</Key>)}</div>
            : <NumPad digits={p.digits} value={typed} maxLen={String(value).length + 1} disabled={p.busy} onChange={(v) => { p.onTouch(); setTyped(v); }} onDone={() => check(typed)} labels={{ erase: t(g.me, 'lesson.erase'), done: t(g.me, 'lesson.done'), remainder: '' }} />}
        </div>
      )}
      {!q.choices.length && <div className="qs-ans"><AnswerArea {...p} /></div>}
    </Board>
  );
}
export default { id: 'track-switch', Stage, instruction: 'game.track-switch', demo: ['.ga-track'] } satisfies GameDef;
