/** 6. The last thing the child does alone, from twelve answers. It only decides the first question; then the phone goes to the child. */
import './first.css';
import { useState } from 'react';
import type { Routes } from '../../app/routes';
import { clock } from '../../app/clock';
import { speak } from '../../app/sound';
import { useApp, useChild } from '../../app/store';
import { nameOf, parentTongue } from '../../app/words';
import { t } from '../../i18n';
import { callLine } from '../../profiles/names';
import { MAX_CHILDREN, readyForPlacement } from '../../profiles/register';
import { Button, Face, Icon, Pick, Screen, Txt } from '../kit';

export default function StartPoint({ params: { childId } }: { params: Routes['start-point'] }) {
  const s = useChild(childId), { settings, order, update, go, back, openParent } = useApp(), who = parentTongue(settings.parentLang, s.profile.gender), name = nameOf(s.profile);
  const [said, setSaid] = useState<number | null>(null), [done, setDone] = useState(false);
  const save = () => { if (said === null) return; update(childId, (x) => readyForPlacement(x, said ? { by: 'parent', answer: said } : { by: 'age' }, clock.now())); setDone(true); };
  const hand = () => { openParent(false); void speak(s.profile, callLine(s.profile)); useApp.setState({ route: { name: 'placement', params: { childId } }, history: [{ name: 'who', params: {} }] }); };
  if (done) return (
    <Screen name="start-point" who={who} className="hand" onBack={() => setDone(false)}>
      <Face kind={s.profile.avatar} size={170} /><h1><Txt>{t(who, 'app.point.ready', { name })}</Txt></h1><p>{t(who, 'app.point.hand', { name })}</p>
      <Button wide ticket className="tall" onClick={hand}>{t(who, 'app.point.start')}</Button>
      {order.length < MAX_CHILDREN && <Button kind="quiet" wide onClick={() => go('child', {}, { replace: true })}><Icon name="plus" />{t(who, 'app.point.more')}</Button>}
    </Screen>
  );
  return (
    <Screen name="start-point" who={who} scroll title={<span className="long">{t(who, 'app.point.title', { name })}</span>} onBack={back} foot={<Button wide disabled={said === null} onClick={save}>{t(who, 'app.done')}<Icon name="check" /></Button>}>
      <p className="hint">{t(who, 'app.point.hint')}</p>
      <Pick className="answers" label={t(who, 'app.point.title', { name })} value={said} onPick={(n) => setSaid(n)} items={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 0].map((n) => ({ value: n, label: t(who, `app.point.${n}`), face: <span><Txt>{t(who, `app.point.${n}`)}</Txt></span> }))} />
    </Screen>
  );
}
