/** Screen 19: the cards of today, and the two questions that look for a gap in an older station. Owner: LESSON. */
import { useEffect, useMemo, useState } from 'react';
import type { Routes } from '../../app/routes';
import { clock } from '../../app/clock';
import { currentStep, finishStep, goHome } from '../../app/session';
import { useChild } from '../../app/store';
import type { ChildState, StageId } from '../../types';
import { worldOf } from '../../types';
import { loadLesson, loadWorld } from '../../content';
import { gateOf } from '../../content/gates';
import { say } from '../../content/voice';
import { hash, makeRng, reviewCards, stepRef } from '../../engine';
import { t } from '../../i18n';
import { cardQuestion, dropPlace, GameShell, readPlace, Round, savePlace, useRun } from '../lesson';
import { homeOfCard, lessonOfCard } from '../lesson/cards';
import { Stop } from '../lesson/pages';
import type { Slot } from '../lesson/run';

export default function Review({ params: { childId } }: { params: Routes['review'] }) {
  const s = useChild(childId), step = currentStep(childId), ref = step && stepRef(step);
  return ref?.what === 'gap' ? <Gap key={ref.stage} s={s} stage={ref.stage} /> : <Cards s={s} />;
}
const day = () => Math.floor(clock.now() / 86_400_000);
/** today's cards, kept so that the same list goes on after the app was closed */
function Cards({ s }: { s: ChildState }) {
  const id = s.profile.id, key = `${id}/review`, who = { lang: s.profile.lang, digits: s.profile.digits, gender: s.profile.gender };
  const [cards] = useState<string[]>(() => { const kept = readPlace<{ day: number; cards: string[] }>(`${key}/cards`); if (kept?.day === day()) return kept.cards; dropPlace(key); const list = reviewCards(s, clock.now()).map((c) => c.id); savePlace(`${key}/cards`, { day: day(), cards: list }); return list; });
  const [ready, set] = useState<string[] | null>(null), [over, end] = useState(false), garden = cards[0]?.match(/^(num|ten|lesson:g)/) !== null && cards.length > 0;
  useEffect(() => { void Promise.all(cards.map((c) => { const l = lessonOfCard(c); return l ? loadLesson(l).then(() => c, () => null) : c; })).then((list) => set(list.filter((x) => x !== null))); }, [cards]);
  const finish = () => { dropPlace(key); dropPlace(`${key}/cards`); finishStep(id); };
  if (!ready) return <main className="q-page" data-screen="review" />;
  if (over || !ready.length) return <main data-screen="review" style={{ height: '100%' }} data-over=""><Stop who={who} garden={garden} pose="happy" line={over ? say('lesson.review.done', s.profile.gender) : null} action={t(who, 'lesson.go-on')} icon="check" onGo={finish}>{!ready.length ? <p className="q-score">{t(who, 'lesson.review-none')}</p> : null}</Stop></main>;
  return <Asking s={s} cards={ready} place={key} garden={garden} onDone={() => end(true)} />;
}
function Asking({ s, cards, place, garden, onDone }: { s: ChildState; cards: string[]; place: string; garden: boolean; onDone(): void }) {
  const rng = useMemo(() => makeRng(hash(`${s.profile.id}:${clock.now()}`)), []);
  const run = useRun({ child: s.profile, mode: 'review', rules: 'learn', level: garden ? 3 : 6, comeBack: 'wrong', slots: cards.map((card): Slot => ({ lessonId: homeOfCard(card), type: null, level: null, card })), make: (slot, level, avoid) => cardQuestion(slot.card!, level, rng, s.profile.gender, avoid), place, intro: say('lesson.review', s.profile.gender), onDone });
  return <GameShell run={run} onLeave={() => goHome(s.profile.id)} noDemo />;
}
function Gap({ s, stage }: { s: ChildState; stage: StageId }) {
  const id = s.profile.id, key = `${id}/gap/${stage}-${day()}`, [slots, set] = useState<Slot[] | null>(() => readPlace<Slot[]>(`${key}/list`));
  useEffect(() => {
    if (slots) return; let live = true;
    void loadWorld(worldOf(stage)).then(() => gateOf(stage).make(makeRng(hash(`${key}:${clock.now()}`)), s.profile.gender).slice(0, 2).map((q): Slot => ({ lessonId: q.lessonId, type: q.type, level: q.level, ready: q }))).catch((e: unknown) => { console.error(e); return [] as Slot[]; }).then((list) => { if (!live) return; if (!list.length) { finishStep(id); return; } savePlace(`${key}/list`, list); set(list); });
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!slots) return <main className="q-page" data-screen="review" />;
  return <Round s={s} lang={s.profile.lang} slots={slots} place={key} mode="gap" intro={say('lesson.review', s.profile.gender)} onLeave={() => goHome(id)} onDone={() => { dropPlace(key); dropPlace(`${key}/list`); finishStep(id); }} />;
}
