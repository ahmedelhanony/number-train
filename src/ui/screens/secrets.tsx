/** 21. The eight secrets of numbers: what is open, and which station opens the rest. */
import './extra.css';
import type { Routes } from '../../app/routes';
import { goHome } from '../../app/session';
import { hush, sayLine } from '../../app/sound';
import { tongue, useApp, useChild } from '../../app/store';
import { placeOf, titled } from '../../app/words';
import { secrets, stages, stageTitle } from '../../content';
import { t } from '../../i18n';
import type { ChildState, StageId } from '../../types';
import { Icon, Screen, toast, Txt, useOnOpen } from '../kit';

/** the station after which a secret opens */
export const opensAfter = (after: string): StageId => stages.find((x) => stageTitle(x, 'ar').place === after)!.id;
export const secretIsOpen = (s: ChildState, after: string): boolean => s.passedStages.includes(opensAfter(after));
export default function Secrets({ params: { childId } }: { params: Routes['secrets'] }) {
  const s = useChild(childId), who = tongue(s.profile), { go } = useApp();
  useOnOpen(() => void sayLine(who, 'app.secrets'));
  return (
    <Screen name="secrets" who={who} title={t(who, 'app.secrets.title')} onBack={() => { hush(); goHome(childId); }}>
      <ul className="secrets">{secrets.map((x) => {
        const open = secretIsOpen(s, x.after), done = s.doneLessons.includes(x.id), place = placeOf(who, opensAfter(x.after)).place;
        return <li key={x.id}><button type="button" className={open ? 'open' : ''} onClick={() => { if (open) { hush(); go('lesson', { childId, lessonId: x.id }); } else { toast(t(who, 'app.secrets.after', { place }), 'lock'); void sayLine(who, 'app.secret.locked'); } }}>
          <i><Icon name={done ? 'check' : open ? 'key' : 'lock'} size={28} /></i><b><Txt>{titled(who, x.title)}</Txt></b>{!open && <small><span className="sr">{t(who, 'app.secrets.after', { place })}</span><span aria-hidden="true">{place}</span></small>}</button></li>;
      })}</ul>
    </Screen>
  );
}
