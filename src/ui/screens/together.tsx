/** Screen 13: the first questions of a lesson with Fennok, then the offer to go on now or tomorrow. Owner: LESSON. */
import type { Routes } from '../../app/routes';
import { finishStep, goHome } from '../../app/session';
import { useApp, useChild } from '../../app/store';
import type { ChildState, Lesson } from '../../types';
import { say } from '../../content/voice';
import { lessonMeta, setHalfLesson } from '../../engine';
import { t } from '../../i18n';
import { GameShell, useRun } from '../lesson';
import { addScore, newPlace, runKey, screenOf, slotsOf } from '../lesson/journey';
import { Stop, Stops, useLesson, usePlace, type Lessoning } from '../lesson/pages';

export default function Together({ params: { childId, lessonId } }: { params: Routes['together'] }) {
  const s = useChild(childId), l = useLesson(lessonId);
  if (!l || l === 'none') return <main className="q-page" data-screen="together" />;
  return <Part key={lessonId} s={s} l={l} />;
}
function Part({ s, l }: { s: ChildState; l: Lesson }) {
  const at = usePlace(s, l, (_f, kept) => (kept && screenOf(kept.step) === 'together' ? kept : { ...newPlace('full', 'together'), lang: kept?.lang ?? null })), id = s.profile.id;
  if (at.place.step === 'together') return <Ask s={s} l={l} at={at} />;
  if (at.place.step !== 'offer') return <main className="q-page" data-screen="together" data-world={at.facts.garden ? 'garden' : 'train'} />;
  return (
    <main data-screen="together" style={{ height: '100%' }}>
      <Stop who={at.who} garden={false} pose="happy" line={say('lesson.understood', s.profile.gender)} action={t(at.who, 'lesson.now')} onGo={() => at.next()} second={t(at.who, 'lesson.tomorrow')} onSecond={() => { at.keep({ step: 'alone' }); finishStep(id); }}>
        <Stops facts={at.facts} step="alone" who={at.who} />
      </Stop>
    </main>
  );
}
function Ask({ s, l, at }: { s: ChildState; l: Lesson; at: Lessoning }) {
  const id = s.profile.id, garden = at.facts.garden;
  const run = useRun({
    child: s.profile, lang: at.lang, mode: 'learn', rules: 'learn', adapt: false, comeBack: 'never', level: 1, guide: true, game: l.games.learn, strategy: l.strategy, slots: slotsOf('together', l, { written: lessonMeta(l.id).written, way: 'full', level: 1 }), place: runKey(id, l.id, 'together'),
    intro: say(garden ? 'lesson.garden.together' : 'lesson.together', s.profile.gender),
    onDone: (r) => { if (!garden && !s.doneLessons.includes(l.id)) useApp.getState().update(id, (x) => setHalfLesson(x, l.id)); at.next({ learn: addScore(at.place.learn, r) }); },
  });
  return <GameShell run={run} game={l.games.learn} onLeave={() => goHome(id)} />;
}
