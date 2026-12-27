/** Screen 18: rounds without hints for a station, a skip, a world, the week, the month and Aswan; then the wrong ones are repaired. The child never reads the word test. Owner: LESSON. */
import { useMemo, useState } from 'react';
import type { Routes } from '../../app/routes';
import { clock } from '../../app/clock';
import { finishStep, goHome } from '../../app/session';
import { useApp, useChild } from '../../app/store';
import type { Mode } from '../../types';
import { say } from '../../content/voice';
import { countSkip, finishTest, hash, makeRng, testPlan, type TestItem } from '../../engine';
import { t } from '../../i18n';
import { Repair, Round, dropPlace, readPlace, savePlace, useQuestions, type RunResult } from '../lesson';
import { wrongOf } from '../lesson/journey';
import { Stop } from '../lesson/pages';
import type { Slot } from '../lesson/run';

interface Walk { step: 'start' | 'ask' | 'repair' | 'over'; part: number; right: number; total: number; wrong: Slot[]; items: TestItem[]; passed: boolean; note: string | null }
const PARTS = ['speed', 'mind', 'paper', 'life'] as const;
const MODE: Record<Routes['test']['kind'], Mode> = { stage: 'stage', skip: 'stage', world: 'world', aswan: 'world', week: 'review', month: 'monthly' };

export default function Test({ params: { childId, kind, ref } }: { params: Routes['test'] }) {
  const s = useChild(childId), key = `${childId}/round/${kind}-${ref}`, garden = ref.startsWith('g-') || ref === 'garden', who = { lang: s.profile.lang, digits: s.profile.digits, gender: s.profile.gender }, g = s.profile.gender;
  const [walk, set] = useState<Walk>(() => readPlace<Walk>(key) ?? { step: 'start', part: 0, right: 0, total: 0, wrong: [], items: testPlan(kind, ref, s, makeRng(hash(`${key}:${clock.now()}`))).items, passed: false, note: null });
  const keep = (change: Partial<Walk>) => { const w = { ...walk, ...change }; savePlace(key, w); set(w); };
  const parts = useMemo(() => (kind === 'aswan' ? PARTS.filter((p) => walk.items.some((i) => i.round === p)) : [null]), [kind]), part = parts[walk.part] ?? null, title = t(who, `lesson.round.${kind === 'world' ? (garden ? 'party' : 'world') : kind === 'stage' && garden ? 'garden' : kind}`);
  const end = () => { for (let i = 0; i < parts.length; i++) { dropPlace(`${key}/${i}`); dropPlace(`${key}/${i}/list`); } dropPlace(`${key}/repair`); dropPlace(key); finishStep(childId); };
  const done = (r: RunResult) => {
    const right = walk.right + (kind === 'skip' ? countSkip(r.log.map((o) => ({ lessonId: o.q.lessonId, correct: o.correct, firstTapMs: o.firstTapMs })), s.reactionMs, s.profile.speedEnabled) : r.right), sum = { right, total: walk.total + r.total, wrong: [...walk.wrong, ...wrongOf(r)] };
    if (walk.part + 1 < parts.length) { keep({ ...sum, part: walk.part + 1, step: 'start' }); return; }
    const app = useApp.getState(), out = finishTest(app.children[childId]!, kind, ref, right, clock.now()); app.update(childId, () => out.state);
    keep({ ...sum, passed: out.passed, note: out.note, step: sum.wrong.length ? 'repair' : 'over' });
  };
  if (walk.step === 'ask') return <Asking key={walk.part} s={s} place={`${key}/${walk.part}`} items={part ? walk.items.filter((i) => i.round === part) : walk.items} mode={MODE[kind]} onDone={done} onLeave={() => goHome(childId)} />;
  if (walk.step === 'repair') return <Repair s={s} lang={s.profile.lang} slots={walk.wrong} place={`${key}/repair`} intro={null} onDone={() => keep({ step: 'over' })} onLeave={() => goHome(childId)} />;
  const over = walk.step === 'over', free = kind === 'week' || kind === 'month', open = walk.passed && !free, count = part ? walk.items.filter((i) => i.round === part).length : walk.items.length;
  const certificate = open && kind !== 'world' && kind !== 'aswan';
  return (
    <main data-screen="test" style={{ height: '100%' }} data-round={walk.step} data-passed={over ? walk.passed : undefined}>
      <Stop key={`${walk.step}${walk.part}`} who={who} garden={garden} pose={over ? (walk.passed ? 'cheer' : 'happy') : 'wave'} line={say(!over ? 'lesson.round' : free ? 'lesson.review.done' : open ? 'lesson.round.open' : 'lesson.round.near', g)} action={t(who, over ? 'lesson.go-on' : 'lesson.go')} icon={over ? 'check' : 'play'} onGo={over ? end : () => keep({ step: 'ask' })}
        second={over ? (certificate ? t(who, 'lesson.certificate') : undefined) : t(who, 'lesson.not-now')} onSecond={over ? () => { end(); useApp.getState().go('certificate', { childId, stage: ref }); } : () => (walk.part ? goHome(childId) : (dropPlace(key), goHome(childId)))}>
        <div><h2 style={{ fontSize: 34 }}>{part ? t(who, `lesson.round.${part}`) : title}</h2>{!over ? <p className="q-score">{t(who, 'lesson.round.count', { n: count })}</p> : !garden && <p className="q-score">{t(who, 'lesson.round.right', { n: walk.right, total: walk.total })}</p>}</div>
      </Stop>
    </main>
  );
}
function Asking({ s, place, items, mode, onDone, onLeave }: { s: ReturnType<typeof useChild>; place: string; items: TestItem[]; mode: Mode; onDone(r: RunResult): void; onLeave(): void }) {
  const slots = useQuestions(place, () => items, s.profile.gender);
  if (!slots) return <main className="q-page" data-screen="test" />;
  return <Round s={s} lang={s.profile.lang} slots={slots} place={place} mode={mode} intro={null} onDone={onDone} onLeave={onLeave} />;
}
