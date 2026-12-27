/** The end of today's session: what is new, "enough for today", and a game away from the screen. */
import { useMemo } from 'react';
import type { ChildState } from '../../types';
import { clock } from '../../app/clock';
import { finishStep } from '../../app/session';
import { speak } from '../../app/sound';
import { sessionToday } from '../../app/session';
import { tongue, useApp } from '../../app/store';
import { counted } from '../../app/words';
import { say } from '../../content/voice';
import { dayOf, currentStage } from '../../engine';
import { t } from '../../i18n';
import { join } from '../../speech/clips';
import { flower, thing } from '../../art';
import { Button, Dialog, FennokView, Icon, Pic, T, useOnOpen } from '../kit';
import { Wagon } from './train-map/Wagon';
import { isFinished, paintOf } from './train-map/my-train';

const AWAY = { g: ['g1', 'g2', 'g3', 'g4'], a: ['a1', 'a2', 'a3'], m: ['m1', 'm2', 'a2'], d: ['d1', 'd2', 'm2'] } as const;
export function SessionEnd({ s, garden }: { s: ChildState; garden: boolean }) {
  const id = s.profile.id, who = tongue(s.profile), had = sessionToday(useApp((x) => x.sessions[id]))?.had, fresh = s.doneLessons.filter((l) => !had?.done.includes(l)), won = Math.max(0, s.tickets - (had?.tickets ?? s.tickets));
  const away = useMemo(() => { const list = AWAY[(currentStage(s) ?? 'd-7')[0] as 'g'] ?? AWAY.a; return say(`app.away.${list[dayOf(clock.now()) % list.length]}`, s.profile.gender); }, []);
  const speech = () => void speak(who, join(say(garden ? 'app.end.garden' : 'app.end.train', s.profile.gender), away));
  useOnOpen(speech);
  return (
    <Dialog who={who} className="end" title={t(who, 'app.end.title')} onClose={() => finishStep(id)} actions={<Button wide ticket onClick={() => finishStep(id)}>{t(who, 'app.done')}<Icon name="check" /></Button>}>
      <div className="end-top"><FennokView pose="wave" size={118} />
        <ul>
          {fresh.length > 0 && <li>{garden ? <Pic items={flower(0)} box={[-16, -16, 32, 32]} w={48} /> : <span className="end-wagon" inert><Wagon n={Number(fresh.at(-1)!.split('-')[2])} status="done" stars={s.stars[fresh.at(-1)!] ?? 0} digits={who.digits} paint={paintOf(s.decor, isFinished(s))} label="" onClick={() => undefined} /></span>}<span><T who={who} k={garden ? 'app.end.garden' : 'app.end.wagon'} /></span></li>}
          {won > 0 && <li><Pic items={thing('ticket')} box={[-16, -16, 32, 32]} w={48} /><span>{t(who, 'app.end.tickets', { tickets: counted(who, 'ticket', won) })}</span></li>}
        </ul>
      </div>
      <div className="end-away"><b>{t(who, 'app.end.away')}</b><p>{away[who.lang]}</p></div>
    </Dialog>
  );
}
