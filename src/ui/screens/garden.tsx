/** 9. The garden: one big button. Everything else is what has grown so far. */
import './garden.css';
import './train.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Routes } from '../../app/routes';
import { animals, GARDEN, numberFlowers } from '../../app/garden';
import { isOn, type DecorId } from '../../app/decor';
import { currentStep, finishStep, sessionToday, startSession } from '../../app/session';
import { hush, sayLine, speak } from '../../app/sound';
import { tongue, useApp, useChild } from '../../app/store';
import { critter, decor, flower } from '../../art';
import { getStage, lessonsOf, stageTitle } from '../../content';
import { say } from '../../content/voice';
import { countTarget, currentStage, lessonStatus, nextUp, stageIsOpen, stepRef } from '../../engine';
import { t } from '../../i18n';
import { spec } from '../../shapes';
import { ShapeView } from '../../shapes/ShapeView';
import { join, numLine } from '../../speech/clips';
import type { ChildState, StageId } from '../../types';
import { Button, Dialog, digitsOf, Face, FennokView, Icon, Pic, Scene, toast, Txt } from '../kit';
import { bud, PLACES } from './garden-places';
import { SessionEnd } from './session-end';

/** where each thing stands in the open part of the picture, in % of its width and height */
const STANDS: Partial<Record<DecorId, [number, number, number]>> = { fountain: [84, 66, 86], bench: [15, 78, 74], bridge: [66, 95, 78], lantern: [95, 26, 50], balloons: [8, 48, 64], stars: [66, 5, 56], flowers: [36, 98, 46] };
const AIR: [number, number][] = [[17, 9], [83, 12], [44, 2], [92, 40], [6, 26]], GROUND: [number, number][] = [[76, 95], [13, 95], [94, 96]];

export default function Garden({ params: { childId } }: { params: Routes['garden'] }) {
  const s = useChild(childId), who = tongue(s.profile), { go } = useApp(), day = sessionToday(useApp((x) => x.sessions[childId])), next = nextUp(s), step = currentStep(childId);
  const here: StageId = (next.kind === 'lesson' || next.kind === 'stage-test') && next.stage.startsWith('g-') ? next.stage : (currentStage(s)?.startsWith('g-') ? currentStage(s)! : 'g-9');
  const [map, setMap] = useState(false), [count, setCount] = useState(false), goes = day && day.at > 0 && day.at < day.steps.length;
  const living = useMemo(() => { let air = 0, land = 0; return animals(s).flatMap(({ kind, n }) => Array.from({ length: Math.min(3, n) }, () => ({ kind, at: kind === 'rabbit' || kind === 'duck' ? GROUND[land++] : AIR[air++] }))).filter((a) => a.at); }, [s.doneLessons]);
  const flowers = numberFlowers(s), at = GARDEN.indexOf(here), rows = [flowers.slice(0, 10), flowers.slice(10, 20), flowers.slice(20)].filter((_, i) => (at >= 8 ? i > 0 : at >= 4 ? i < 2 : i === 0));
  return (
    <main className="screen garden" data-screen="garden">
      <Scene id={here} />
      <header className="g-top">
        <button type="button" className="g-btn" aria-label={t(who, 'app.who.change')} onClick={() => go('who', {}, { replace: true })}><Face kind={s.profile.avatar} size={66} /></button>
        <span />
        <button type="button" className="g-btn sun" aria-label={t(who, 'app.garden.count')} onClick={() => setCount(true)}><Icon name="sun" size={46} /></button>
        <button type="button" className="g-btn" aria-label={t(who, 'app.garden.decor')} onClick={() => go('decor', { childId })}><Icon name="brush" size={40} /></button>
      </header>
      <div className="g-view" aria-hidden="true">
        {(Object.entries(STANDS) as [DecorId, [number, number, number]][]).filter(([id]) => isOn(s, id)).map(([id, [x, y, w]]) => <div key={id} className="stands" style={{ left: `${x}%`, top: `${y}%` }}><Pic items={decor(id)} box={[-30, -30, 60, 60]} w={w} /></div>)}
        {living.map((a, i) => <div key={i} className="stands" style={{ left: `${a.at![0]}%`, top: `${a.at![1]}%` }}><Pic items={critter(a.kind)} box={[-16, -16, 32, 32]} w={a.kind === 'bee' || a.kind === 'butterfly' ? 44 : 54} /></div>)}
        <div className="g-fennok"><FennokView pose="wave" size={150} /></div>
      </div>
      <button type="button" className="g-bed" aria-label={t(who, 'app.garden.flowers')} onClick={() => go('free', { childId })}>
        {rows.map((r, i) => <span key={i} className="g-row" dir="ltr">{r.map(({ n, look }) => <span key={n} className={look}><i>{look === 'none' ? null : <Pic items={look === 'open' ? flower((n % 6) as 0) : bud()} box={[-14, -14, 28, 28]} w={30} />}</i><b className="num">{look === 'none' ? '' : digitsOf(n, who.digits)}</b></span>)}</span>)}
      </button>
      <button type="button" className="g-path" aria-label={t(who, 'app.garden.path')} onClick={() => setMap(true)}>
        {GARDEN.map((id, i) => <span key={id} className={id === here ? 'here' : s.passedStages.includes(id) || i < at ? 'past' : 'later'}><Pic items={PLACES[id]!()} box={[-34, -36, 68, 68]} w={id === here ? 46 : 27} /></span>)}
      </button>
      <Button wide className="g-play" onClick={() => { void sayLine(who, 'app.garden.hi'); startSession(childId); }}><Icon name="play" size={40} />{t(who, goes ? 'app.goOn' : 'app.play')}</Button>
      {map && <Places s={s} here={here} onClose={() => setMap(false)} />}
      {(count || step?.kind === 'count-warmup') && <MorningCount s={s} to={step?.kind === 'count-warmup' ? (stepRef(step) as { to: number }).to : countTarget(s)} onDone={() => { setCount(false); if (step?.kind === 'count-warmup') finishStep(childId); }} />}
      {step?.kind === 'reward' && <SessionEnd s={s} garden />}
    </main>
  );
}

/** the nine places on a winding path; a place opens its lessons as flower pots */
function Places({ s, here, onClose }: { s: ChildState; here: StageId; onClose(): void }) {
  const who = tongue(s.profile), { go } = useApp(), [place, setPlace] = useState<StageId | null>(null), childId = s.profile.id;
  const no = () => { toast(t(who, 'app.garden.locked'), 'lock'); void sayLine(who, 'app.garden.locked'); };
  const visit = (id: StageId) => { if (!stageIsOpen(s, id)) return no(); void sayLine(who, `app.place.${id}`); setPlace(id); };
  if (!place) return (
    <Dialog who={who} className="g-map" title={t(who, 'app.garden.path')} onClose={onClose}>
      <div className="g-nine">{GARDEN.map((id) => { const open = stageIsOpen(s, id); return <button key={id} type="button" className={`tile ${open ? '' : 'shut'} ${id === here ? 'here' : ''}`} aria-label={`${stageTitle(getStage(id), who.lang).place}${open ? '' : `، ${t(who, 'app.garden.locked')}`}`} onClick={() => visit(id)}><Pic items={PLACES[id]!()} box={[-34, -36, 68, 68]} w={70} />{!open && <i><Icon name="lock" size={24} /></i>}{s.passedStages.includes(id) && <i className="ok"><Icon name="check" size={22} /></i>}</button>; })}</div>
    </Dialog>
  );
  const passed = s.passedStages.includes(place), cert = s.certificates.some((c) => c.stage === place), title = stageTitle(getStage(place), who.lang);
  return (
    <Dialog who={who} className="g-map" title={<Txt>{title.place}</Txt>} onClose={() => { hush(); setPlace(null); }}
      actions={cert ? <Button kind="quiet" wide onClick={() => go('certificate', { childId, stage: place })}><Icon name="medal" />{t(who, 'app.train.cert')}</Button> : !passed ? <Button kind="quiet" wide onClick={() => go('test', { childId, kind: 'skip', ref: place })}><Icon name="check" />{t(who, 'app.garden.skip')}</Button> : undefined}>
      <div className="g-nine">{lessonsOf(place).map((l, i) => { const st = lessonStatus(s, l.id); return (
        <button key={l.id} type="button" className={`tile pot ${st}`} aria-label={`${t(who, 'app.garden.lesson', { n: i + 1, title: l.title[who.lang] })}، ${t(who, `app.state.${st === 'done' ? 'tested' : st}`)}`} onClick={() => { if (st === 'locked') return no(); hush(); go('lesson', { childId, lessonId: l.id }); }}>
          <span className="pot-top">{st === 'locked' ? <Icon name="lock" size={24} /> : <Pic items={st === 'open' ? bud() : flower((i % 6) as 0)} box={[-14, -14, 28, 28]} w={40} />}</span><b className="num">{digitsOf(i + 1, who.digits)}</b>
        </button>); })}</div>
    </Dialog>
  );
}

/** half a minute of counting aloud with Fennok, a little past the last number the child reached */
function MorningCount({ s, to, onDone }: { s: ChildState; to: number; onDone(): void }) {
  const who = tongue(s.profile), from = Math.max(1, to - 24), [n, setN] = useState(0), alive = useRef(true), done = useRef(onDone); done.current = onDone;
  useEffect(() => {
    alive.current = true;
    void (async () => {
      await speak(who, say('app.count.start', who.gender));
      for (let i = from; i <= to && alive.current; i++) { setN(i); if (!(await speak(who, numLine(i))) && !alive.current) return; await new Promise((r) => setTimeout(r, 260)); }
      if (alive.current) await speak(who, join(say('app.count.done', who.gender))); if (alive.current) done.current();
    })();
    return () => { alive.current = false; hush(); };
  }, []);
  return (
    <Dialog who={who} className="g-count" title={t(who, 'app.garden.count')} onClose={onDone} actions={<Button wide onClick={onDone}>{t(who, 'app.garden.stop')}<Icon name="check" /></Button>}>
      <div className="count-top"><FennokView pose="point" size={130} /><b className="num" aria-live="polite">{n ? digitsOf(n, who.digits) : ''}</b></div>
      <div className="count-pic">{to <= 20 ? <ShapeView spec={spec('bed', { n, beds: to > 10 ? 2 : 1 })} lang={who.lang} digits={who.digits} maxW={300} maxH={230} /> : <ShapeView spec={spec('hundred', { ...(n ? { at: n } : {}), rows: [Math.max(1, Math.ceil(from / 10)), Math.ceil(to / 10)] })} lang={who.lang} digits={who.digits} maxW={310} maxH={230} />}</div>
    </Dialog>
  );
}
