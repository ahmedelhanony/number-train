/** 8. Where to get on. A child who signed up alone hears one sentence; a parent gets the reason and may change it. */
import './first.css';
import './placement.css';
import { useEffect, useState, type ReactNode } from 'react';
import type { Routes } from '../../app/routes';
import { clock } from '../../app/clock';
import { sayLine, wasTouched } from '../../app/sound';
import { goHome } from '../../app/session';
import { tongue, useApp, useChild } from '../../app/store';
import { nameOf, parentTongue, placeOf } from '../../app/words';
import { getStage } from '../../content';
import { toDigits } from '../../engine';
import { t } from '../../i18n';
import { movedBy, moveStart, playAgain } from '../../parent/result';
import { speedGroup, type SpeedGroup } from '../../placement';
import { stageNumber, worldOf } from '../../types';
import { Button, Dialog, Face, FennokView, Screen, Txt } from '../kit';
import ParentCode from './parent-code';

export default function PlacementResult({ params: { childId } }: { params: Routes['placement-result'] }) {
  const s = useChild(childId), { settings, parentOpen, update } = useApp(), r = s.placement;
  const [step, setStep] = useState<'hand' | 'code' | 'parent'>('hand'), [ask, setAsk] = useState(false);
  const child = tongue(s.profile), alone = s.profile.registeredBy === 'child';
  useEffect(() => { if (!r) useApp.getState().go('placement', { childId }, { replace: true }); }, [r, childId]);
  useEffect(() => { if (r && wasTouched() && step === 'hand') void sayLine(child, alone ? `placement.start.${r.startStage}` : 'placement.done'); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!r) return <main className="screen" data-screen="placement-result" />;

  if (alone) return (
    <Screen name="placement-result" who={child} className="pl" foot={<Button wide ticket data-go="" onClick={() => goHome(childId)}>{t(child, 'placement.ride')}</Button>}>
      <FennokView pose="cheer" size={190} />
      <p className="pl-kicker">{t(child, worldOf(r.startStage) === 'garden' ? 'placement.fromGarden' : 'placement.from')}</p>
      <p className="pl-station" data-station={r.startStage}>{placeOf(child, r.startStage).place}</p>
    </Screen>
  );
  const open = parentOpen && step !== 'code', see = () => setStep(parentOpen ? 'parent' : 'code');
  if (step === 'hand' && !(parentOpen && settings.code === null)) return (
    <Screen name="placement-result" who={child} className="pl" foot={<Button kind="primary" wide data-go="" onClick={see}>{t(child, 'placement.parent')}</Button>}>
      <Face kind={s.profile.avatar} size={120} />
      <FennokView pose="happy" size={150} />
      <h1>{t(child, 'placement.done')}</h1><p>{t(child, 'placement.hand')}</p>
    </Screen>
  );
  const who = parentTongue(settings.parentLang, s.profile.gender), rtl = who.lang === 'ar';
  const wrap = (x: ReactNode) => <div className="pl-wrap" dir={rtl ? 'rtl' : 'ltr'} lang={who.lang}>{x}</div>;
  if (!open) return wrap(<ParentCode params={{}} />);

  const n = stageNumber(r.startStage), place = placeOf(who, r.startStage), words = (text: string) => toDigits(text, who.digits);
  const why = r.reason === 'slow' ? t(who, 'placement.why.slow', { group: t(who, `parent.group.${r.slowGroup}`) }) : r.reason === 'parent-choice' ? t(who, 'placement.why.choice') : t(who, r.passed.includes('d-7') ? 'placement.why.all' : 'placement.why.frontier');
  const knows = r.passed.slice(-3), groups = (Object.keys(r.speed) as SpeedGroup[]).filter((g) => r.speed[g] !== null);
  const change = (by: 1 | -1) => update(childId, (x) => moveStart(x, by, clock.now()));
  const again = () => { update(childId, (x) => playAgain(x, clock.now())); useApp.setState({ parentOpen: false, route: { name: 'placement', params: { childId } }, history: [{ name: 'who', params: {} }] }); };
  return wrap(
    <Screen name="placement-result" who={who} className="pl pl-result" scroll title={<Txt>{t(who, 'placement.result', { name: nameOf(s.profile) })}</Txt>}
      foot={<Button wide data-accept="" onClick={() => useApp.setState({ parentOpen: false, route: { name: 'who', params: {} }, history: [] })}>{t(who, 'placement.accept')}</Button>}>
      <div className="card pl-head">
        <p className="pl-station" data-station={r.startStage}>{place.place}</p>
        <p><Txt>{words(place.topic || place.place)}</Txt></p>
        <p className="hint"><Txt>{t(who, 'placement.station', { n })}</Txt></p>
      </div>
      <section className="card"><h2>{t(who, 'placement.why')}</h2><p><Txt>{why}</Txt></p><p className="hint"><Txt>{t(who, 'placement.asked', { n: r.questions + groups.length * 4 })}</Txt></p></section>
      <section className="card"><h2>{t(who, 'placement.knows')}</h2>
        {knows.length ? <ul>{knows.map((id) => <li key={id}><Txt>{words(placeOf(who, id).topic || placeOf(who, id).place)}</Txt></li>)}</ul> : <p>{t(who, 'placement.knowsNone')}</p>}
      </section>
      <section className="card"><h2>{t(who, 'placement.missing')}</h2><p><Txt>{words(placeOf(who, r.frontier).topic || placeOf(who, r.frontier).place)}</Txt></p>{who.lang === 'ar' && <p className="hint"><Txt>{words(getStage(r.frontier).goal)}</Txt></p>}</section>
      <section className="card"><h2>{t(who, 'placement.speed')}</h2>
        {groups.length ? <ul>{groups.map((g) => { const v = speedGroup(r.speed[g])!; return <li key={g}><span><Txt>{t(who, `parent.group.${g}`)}</Txt></span><span className="pl-tag" data-speed={v}>{t(who, `placement.${v}`)}</span></li>; })}</ul> : <p>{t(who, 'placement.speedNone')}</p>}
      </section>
      <div className="pl-moves">
        <Button kind="quiet" data-move="-1" disabled={!movedBy(r, -1)} onClick={() => change(-1)}>{t(who, 'placement.earlier')}</Button>
        <Button kind="quiet" data-move="1" disabled={!movedBy(r, 1)} onClick={() => change(1)}>{t(who, 'placement.later')}</Button>
      </div>
      <Button kind="quiet" wide data-again="" onClick={() => setAsk(true)}>{t(who, 'placement.again')}</Button>
      {ask && <Dialog who={who} title={t(who, 'parent.redo')} onClose={() => setAsk(false)} actions={<Button onClick={again} data-redo="">{t(who, 'parent.redoYes')}</Button>}><p>{t(who, 'parent.redoAsk')}</p></Dialog>}
    </Screen>,
  );
}
