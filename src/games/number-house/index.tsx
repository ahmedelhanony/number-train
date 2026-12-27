import { useState, type FC } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { Art, Sum } from '../../ui/widgets';
import { Signs, Stage as Frame, useAfterSlip, useFirstMove, useGame } from '../_shared-garden/base';

type Room = 'whole' | 'left' | 'right';
/** which place of the house is asked for, and what stands in the others */
export function houseOf(q: GameStageProps['question']): Record<Room, number | null> & { ask: Room; tokens: string[] } {
  if (q.type === 'hidden-part') { const [, n, seen] = q.prompt.split(':').map(Number) as [number, number, number]; return { whole: n, left: seen, right: null, ask: 'right', tokens: [String(seen), '+', '?', '=', String(n)] }; }
  const t = q.show.tokens ?? [], minus = t[1] === '-', a = Number(t[0]), b = Number(t[2]), c = Number(t[4]);
  if (t[2] === '?') return minus ? { whole: a, left: c, right: null, ask: 'right', tokens: t } : { whole: c, left: a, right: null, ask: 'right', tokens: t };
  return minus ? { whole: a, left: b, right: null, ask: 'right', tokens: t } : { whole: null, left: a, right: b, ask: 'whole', tokens: t };
}
/** the house of a number: all of them on the roof, the two parts in the rooms */
const Stage: FC<GameStageProps> = (p) => {
  const g = useGame(p), q = p.question, h = houseOf(q), [put, set] = useState<string[]>([]), ar = p.lang === 'ar';
  const got = p.result && g.sent !== null ? Number(g.sent) : null, total = h.ask === 'whole' ? h.left! + h.right! : h.whole!;
  // he fills the asked place himself: into an empty room a new chick, up to the roof the ones from the rooms
  const lift = (id: string) => { if (p.busy || put.includes(id)) return; g.touch(); set([...put, id]); g.count(put.length + 1); };
  const add = () => { if (p.busy || put.length >= 20) return; g.touch(); set([...put, `n${put.length}`]); g.count(put.length + 1); };
  useAfterSlip(p, () => set([]));
  useFirstMove(p, () => set((s) => (s.length ? s : [h.ask === 'whole' ? 'left0' : 'n0'])));
  const size = total > 10 ? 25 : 30;
  const chick = (key: string, onTap?: () => void, faded?: boolean) => (
    <button key={key} type="button" className="gg-chick" data-chick={key} data-gone={faded || undefined} style={{ width: size, height: size }} aria-label={ar ? 'كتكوت' : 'chick'} onClick={(e) => { e.stopPropagation(); onTap?.(); }}><Art kind="bird" size={size} /></button>
  );
  const inside = (room: Room) => {
    const v = h[room], asked = room === h.ask;
    const count = asked ? got ?? put.length : v!;
    return (
      <>
        {asked && got === null ? <span className="num gg-unknown">{ar ? '؟' : '?'}</span> : <span className="num">{g.num(count)}</span>}
        <span className="gg-chicks">
          {Array.from({ length: count }, (_, i) => {
            const id = `${room}${i}`;
            if (asked) return chick(id);
            return chick(id, h.ask === 'whole' ? () => lift(id) : () => { g.touch(); g.count(i + 1); }, h.ask === 'whole' && put.includes(id));
          })}
        </span>
      </>
    );
  };
  const place = (room: Room, cls: string) => (
    <div className={cls} data-room={room} data-asked={room === h.ask || undefined} data-glow={(p.hint >= 1 && room !== h.ask) || undefined} {...(room === h.ask ? { 'data-drop': 'goal', role: 'button', tabIndex: 0, onClick: h.ask === 'whole' ? undefined : add, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter') add(); } } : {})}>{inside(room)}</div>
  );
  return (
    <Frame g={g} id="number-house" harvest="lamp" foot={<Signs g={g} />}>
      <div className="gg-sum"><Sum tokens={h.tokens} values={got !== null ? [String(got)] : []} digits={p.digits} lang={p.lang} max={38} /></div>
      <div className="gg-house" dir="ltr">
        {place('whole', 'gg-roof')}
        <div className="gg-rooms">{place('left', 'gg-room')}{place('right', 'gg-room')}</div>
      </div>
    </Frame>
  );
};
export default { id: 'number-house', Stage, instruction: 'game.number-house', demo: ['[data-room][data-asked], .gg-chick', '[data-choice]'] } satisfies GameDef;
