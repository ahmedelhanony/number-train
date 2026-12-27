/** Screen 11: the start of a lesson, its stops, its words, the parent's card, and the two questions that recall the lesson before. Owner: LESSON. */
import { useEffect, useState } from 'react';
import type { Routes } from '../../app/routes';
import { goHome } from '../../app/session';
import { clock } from '../../app/clock';
import { useApp, useChild } from '../../app/store';
import type { ChildState, Lesson } from '../../types';
import { stageOf } from '../../types';
import { getStage, loadLesson, stageTitle } from '../../content';
import { hasLine, say } from '../../content/voice';
import terms from '../../content/terms.json';
import { lessonMeta, lessonStatus, toLatn } from '../../engine';
import { t } from '../../i18n';
import { FilmPlayer } from '../../video/FilmPlayer';
import { player } from '../../audio/player';
import { Button, Dialog, FennokView, Icon, IconButton } from '../kit';
import { Scene } from '../kit/art';
import { GameShell, savePlace, useRun } from '../lesson';
import { firstStep, newPlace, placeKey, runKey, screenOf, slotsOf } from '../lesson/journey';
import { Stop, Stops, useLesson, usePlace, type Lessoning } from '../lesson/pages';
import { speak, Words } from '../widgets';

interface Term { ar: string; en: string; explain: { ar: string; en: string }; clips: { word: string; explain: string } }
const TERMS = terms as unknown as Record<string, Term>;

export default function LessonScreen({ params: { childId, lessonId } }: { params: Routes['lesson'] }) {
  const s = useChild(childId), l = useLesson(lessonId), who = { lang: s.profile.lang, digits: s.profile.digits, gender: s.profile.gender }, garden = lessonId.startsWith('g-');
  if (l === null) return <main className="q-page" data-screen="lesson" />;
  if (l === 'none' || lessonStatus(s, lessonId) === 'locked') return <main data-screen="lesson" style={{ height: '100%' }}><Stop who={who} garden={garden} pose="think" line={null} action={t(who, 'lesson.home')} icon="home" onGo={() => goHome(childId)}><p className="q-score">{t(who, l === 'none' ? 'lesson.not-ready' : 'lesson.locked')}</p></Stop></main>;
  return <Start key={lessonId} s={s} l={l} />;
}
function Start({ s, l }: { s: ChildState; l: Lesson }) {
  const id = s.profile.id, done = s.doneLessons.includes(l.id), at = usePlace(s, l, (f, kept) => (kept && kept.step !== 'result' && kept.way === 'full' ? kept : newPlace('full', done ? 'alone' : firstStep(f), kept?.lang ?? null))), [going, go] = useState(false);
  if (going && at.place.step === 'remember') return <Remember s={s} l={l} at={at} />;
  if (going && at.place.step === 'reminder') return <Reminder s={s} l={l} at={at} />;
  if (going) return <main className="q-page" data-screen="lesson" />;
  return <Cover s={s} l={l} at={at} done={done} onGo={() => { const to = screenOf(at.place.step); if (to === 'lesson') go(true); else useApp.getState().go(to, { childId: id, lessonId: l.id }); }} />;
}
function Cover({ s, l, at, done, onGo }: { s: ChildState; l: Lesson; at: Lessoning; done: boolean; onGo(): void }) {
  const { who, lang, facts, place } = at, id = s.profile.id, stage = l.world === 'secret' ? null : getStage(stageOf(l.id)), [open, show] = useState<'terms' | 'parent' | null>(null), fresh = place.step === firstStep(facts), words = l.terms.map((k) => TERMS[k]).filter((x) => !!x);
  // the world writers give each lesson one line that says what it brings
  useEffect(() => { if (hasLine(`lesson.${l.id}`)) void speak(say(`lesson.${l.id}`, s.profile.gender), lang); return () => player.stop(); }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps
  const keys = [...(words.length ? [<Button key="t" kind="quiet" onClick={() => show('terms')} data-terms=""><Icon name="sound" />{t(who, 'lesson.terms')}</Button>] : []), <Button key="p" kind="quiet" onClick={() => show('parent')} data-parent="">{t(who, 'lesson.parent')}</Button>];
  return (
    <main className="q-page" data-screen="lesson" data-world={facts.garden ? 'garden' : 'train'} dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang}>
      <header className="q-page-top"><IconButton label={t(who, 'lesson.back')} onClick={() => goHome(id)}><Icon name="back" /></IconButton><h1>{stage ? stageTitle(stage, lang).place : ''}</h1>
        <button type="button" className="q-tongue" data-tongue="" lang={lang === 'ar' ? 'en' : 'ar'} onClick={() => { player.stop(); at.keep({ lang: lang === 'ar' ? 'en' : 'ar' }); }}>{t(who, 'lesson.other-language')}</button></header>
      <section className="q-cover"><Scene id={stageOf(l.id)} /><div className="q-cover-fennok"><FennokView pose="point" size={110} /></div>
        <div className="q-cover-board"><h2>{l.title[lang]}</h2></div></section>
      <Stops facts={facts} step={done && fresh ? 'result' : place.step} who={who} />
      <Button wide onClick={onGo} data-go=""><Icon name="play" />{t(who, done && place.step === 'alone' ? 'lesson.practise-again' : fresh ? 'lesson.start' : 'lesson.continue')}</Button>
      {done && <Button wide kind="quiet" data-film="" onClick={() => useApp.getState().go('film', { childId: id, lessonId: l.id, review: true })}>{t(who, 'lesson.watch-again')}</Button>}
      <div className="q-cover-keys">{keys}</div>
      {open === 'terms' && <Dialog who={who} title={t(who, 'lesson.terms')} onClose={() => { player.stop(); show(null); }}><ul className="q-terms">{words.map((w) => (
        <li key={w.en}><div className="q-word">{(['ar', 'en'] as const).map((x) => <button key={x} type="button" lang={x} dir={x === 'ar' ? 'rtl' : 'ltr'} data-word={x} onClick={() => void player.say(x, [w.clips.word], w[x])}><span>{w[x]}</span><Icon name="sound" size={24} /></button>)}</div>
          <p>{w.explain[lang]}</p></li>))}</ul></Dialog>}
      {open === 'parent' && <Dialog who={who} title={t(who, 'lesson.parent')} onClose={() => show(null)}><dl className="q-facts">{(['goal', 'idea', 'offline'] as const).map((k) => <div key={k}><dt>{t(who, `lesson.parent.${k}`)}</dt><dd><Digits text={l.parentCard[k][lang]} at={at} /></dd></div>)}</dl></Dialog>}
    </main>
  );
}
const Digits = ({ text, at }: { text: string; at: Lessoning }) => <Words text={toLatn(text)} digits={at.digits} />;

/** asks only what is there: without older lessons the film comes at once */
function Remember(p: { s: ChildState; l: Lesson; at: Lessoning }) {
  const [older, set] = useState<string[] | null>(null);
  useEffect(() => { void Promise.all(p.l.buildsOn.map((x) => loadLesson(x).then(() => x, () => null))).then((list) => { const ok = list.filter((x) => x !== null); if (ok.length) set(ok); else p.at.next(); }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return older ? <Recall {...p} older={older} /> : <main className="q-page" data-screen="lesson" />;
}
function Recall({ s, l, at, older }: { s: ChildState; l: Lesson; at: Lessoning; older: string[] }) {
  const run = useRun({ child: s.profile, lang: at.lang, mode: 'learn', rules: 'learn', adapt: false, comeBack: 'never', slots: slotsOf('remember', l, { written: lessonMeta(l.id).written, way: 'full', level: 4, older }), place: runKey(s.profile.id, l.id, 'remember'), intro: say('lesson.remember', s.profile.gender), onDone: (r) => at.next({}, r.total > 1 && r.right === 0) });
  return <GameShell run={run} onLeave={() => goHome(s.profile.id)} />;
}
/** both questions went wrong: the idea and the end of the older film, about two minutes */
function Reminder({ s, l, at }: { s: ChildState; l: Lesson; at: Lessoning }) {
  const older = l.buildsOn[0]!, app = useApp.getState();
  return (
    <main className="q-page" data-screen="lesson" data-reminder="">
      <div className="q-cover"><FilmPlayer lessonId={older} child={{ ...s.profile, lang: at.lang, digits: at.digits }} startAt={0} only={['picture', 'finish']} onProgress={() => {}} onEnd={() => at.next()} onClose={() => { savePlace(placeKey(s.profile.id, l.id), at.place); goHome(s.profile.id); }}
        onStopAnswer={(a) => app.attempt({ id: `${s.profile.id}-${a.stopId}-${clock.now().toString(36)}`, childId: s.profile.id, lessonId: older, cardId: `lesson:${older}`, mode: 'video', lang: at.lang, support: 1, hintUsed: a.hintUsed, firstTry: a.firstTry, correct: a.correct, answer: a.answer, errorType: a.errorType, step: null, firstTapMs: a.firstTapMs, submitMs: a.submitMs, timeValid: false, at: clock.now() })} /></div>
      <Button wide onClick={() => at.next()} data-go="">{t(at.who, 'lesson.go-on')}</Button>
    </main>
  );
}
