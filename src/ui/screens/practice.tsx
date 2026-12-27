/** Screens 14 to 16: alone, race, stories, the last round, champion question, "how did you solve it". Also the short cure and a race of its own. Owner: LESSON. */
import { useMemo, useState } from 'react';
import type { Routes } from '../../app/routes';
import { clock } from '../../app/clock';
import { currentStep, finishStep, goHome } from '../../app/session';
import { useApp, useChild } from '../../app/store';
import type { ChildState, Lesson, Question } from '../../types';
import { engine } from '../../art';
import { PrimItems } from '../../shapes/PrimSvg';
import { say } from '../../content/voice';
import { finishTest, hash, lessonMeta, makeRng, raceResult, stepRef, strengthening, testPlan } from '../../engine';
import { generateQuestion } from '../../engine/generators';
import { typesFor } from '../../engine/generators/kit-levels';
import { gameType } from '../../games/support';
import { t } from '../../i18n';
import { GameShell, Repair, Round, dropPlace, readPlace, savePlace, useQuestions, useRun, type RunResult } from '../lesson';
import { cureLine } from '../lesson/feedback';
import { addScore, isLong, newPlace, raceSeconds, runKey, screenOf, slotsOf, wrongOf, type Way } from '../lesson/journey';
import { Stop, useLesson, usePlace, type Lessoning } from '../lesson/pages';
import { Solve } from '../lesson/Solve';
import { ShapeBox, Sum, Tile } from '../widgets';

export default function Practice({ params: { childId, lessonId } }: { params: Routes['practice'] }) {
  const s = useChild(childId), l = useLesson(lessonId);
  if (!l || l === 'none') return <main className="q-page" data-screen="practice" />;
  return <Part key={lessonId} s={s} l={l} />;
}
interface P { s: ChildState; l: Lesson; at: Lessoning }
function Part({ s, l }: { s: ChildState; l: Lesson }) {
  const at = usePlace(s, l, (f, kept) => {
    const step = currentStep(s.profile.id), ref = step && stepRef(step), way: Way = kept?.way === 'cure' && kept.step !== 'result' ? 'cure' : ref?.what === 'strengthen' && ref.lessonId === l.id ? 'cure' : step?.kind === 'speed' ? 'race' : 'full';
    return kept && kept.way === way && screenOf(kept.step) === 'practice' ? kept : { ...newPlace(way, way === 'cure' ? 'cure' : way === 'race' && f.race ? 'race' : 'alone'), lang: kept?.lang ?? null };
  });
  const p = { s, l, at };
  switch (at.place.step) {
    case 'cure': return <Cure {...p} />;
    case 'race': return <Race {...p} />;
    case 'apply': return <Apply {...p} />;
    case 'exit': return <Exit {...p} />;
    case 'repair': return <Repair s={s} lang={at.lang} slots={at.place.wrong} place={runKey(s.profile.id, l.id, 'repair')} intro={null} onDone={() => at.next({ wrong: [] })} onLeave={() => goHome(s.profile.id)} />;
    case 'champion': return <Champion {...p} />;
    case 'how': return <How {...p} />;
    case 'alone': return <Alone {...p} />;
    // the next screen is on its way
    default: return <main className="q-page" data-screen="practice" data-world={at.facts.garden ? 'garden' : 'train'} />;
  }
}
const written = (l: Lesson) => lessonMeta(l.id).written;
const slots = (step: Parameters<typeof slotsOf>[0], { l, at }: P) => slotsOf(step, l, { written: written(l), way: at.place.way, level: at.place.level });

function Alone(p: P) {
  const { s, l, at } = p, id = s.profile.id, cure = at.place.way === 'cure';
  const run = useRun({
    child: s.profile, lang: at.lang, mode: 'learn', rules: 'learn', level: 2, climb: isLong(l, written(l)) ? 1 : 2, game: l.games.learn, strategy: l.strategy, slots: slots('alone', p), place: runKey(id, l.id, 'alone'), intro: say(at.facts.garden ? 'lesson.garden.play' : cure ? 'lesson.strengthen' : 'lesson.alone', s.profile.gender),
    onDone: (r) => { const last = [...r.log].reverse().find((o) => o.correct)?.q; if (last) savePlace(`${id}/${l.id}/last`, last); at.next({ learn: addScore(at.place.learn, r), level: r.level }); },
  });
  return <GameShell run={run} game={l.games.learn} onLeave={() => goHome(id)} />;
}
function Race({ s, l, at }: P) {
  const id = s.profile.id, [phase, set] = useState<'ready' | 'run' | 'over'>('ready'), [over, setOver] = useState<{ n: number; first: boolean; beat: boolean } | null>(null), [n, again] = useState(0), best = s.best[l.id] ?? null, alone = at.place.way === 'race';
  const done = (r: RunResult) => {
    const per = r.perMinute ?? 0, had = useApp.getState().children[id]!.best[l.id]; let beat = false;
    useApp.getState().update(id, (x) => { const y = raceResult(x, l.id, per); beat = y.beatSelf; return y.state; });
    at.keep({ race: { perMinute: per, beatSelf: beat || !!at.place.race?.beatSelf } }); setOver({ n: per, first: had === undefined, beat }); set('over');
  };
  const leave = () => (alone ? (dropPlace(`${id}/${l.id}`), finishStep(id)) : at.next());
  if (phase === 'run') return <RaceRun key={n} s={s} l={l} at={at} best={best} onDone={done} onSkip={leave} />;
  const line = say(!over ? 'lesson.race' : over.beat ? 'lesson.race.best' : over.first ? 'lesson.race.first' : 'lesson.race.good', s.profile.gender);
  return (
    <main data-screen="practice" style={{ height: '100%' }} data-race={phase}>
      <Stop key={phase} who={at.who} garden={false} pose={over ? 'cheer' : 'wave'} line={line} action={t(at.who, over ? 'lesson.go-on' : 'lesson.race-go')} icon={over ? 'check' : 'play'} onGo={over ? leave : () => set('run')} second={t(at.who, over ? 'lesson.race-again' : 'lesson.not-now')} onSecond={over ? () => { setOver(null); again(n + 1); set('run'); } : leave}>
        {!over ? <svg viewBox="-6 -106 102 112" width={150} height={165} aria-hidden="true" style={{ margin: 'auto' }}><PrimItems items={engine()} /></svg> : <div><p className="q-score">{t(at.who, 'lesson.race-score', { n: Math.round(over.n) })}</p>{best !== null && <p className="q-score">{t(at.who, 'lesson.race-best', { n: Math.round(best) })}</p>}</div>}
      </Stop>
    </main>
  );
}
function RaceRun({ s, l, at, best, onDone, onSkip }: P & { best: number | null; onDone(r: RunResult): void; onSkip(): void }) {
  const rng = useMemo(() => makeRng(hash(`${s.profile.id}:${clock.now()}`)), []), known = useMemo(() => new Set(s.cards.filter((c) => c.lastAt > 0).map((c) => c.id)), []), game = l.games.speed ?? 'train-race';
  // four known facts out of five, the fifth may be a new one
  const make = (_: unknown, level: 7 | number, avoid: string[]): Question => { const type = gameType(game, l, level as 7), wantKnown = rng() < 0.8; let q = generateQuestion(l, type, level as 7, rng, { gender: s.profile.gender, avoid }); for (let i = 0; i < 8 && known.size > 0 && known.has(q.cardId) !== wantKnown; i++) q = generateQuestion(l, type, level as 7, rng, { gender: s.profile.gender, avoid }); return q; };
  const run = useRun({ child: s.profile, lang: at.lang, mode: 'speed', rules: 'race', slots: slotsOf('race', l, { written: written(l), way: 'full', level: 7 }), game, make, seconds: raceSeconds(l.targetMs), best, onDone });
  return <GameShell run={run} game={game} onLeave={() => goHome(s.profile.id)} onSkipRace={onSkip} />;
}
function Apply(p: P) {
  const { s, l, at } = p, id = s.profile.id;
  const run = useRun({ child: s.profile, lang: at.lang, mode: 'apply', rules: 'learn', adapt: false, comeBack: 'never', level: at.place.level, game: l.games.apply, slots: slots('apply', p), place: runKey(id, l.id, 'apply'), intro: say('lesson.apply', s.profile.gender), onDone: () => at.next() });
  return <GameShell run={run} game={l.games.apply} onLeave={() => goHome(id)} />;
}
function Exit({ s, l, at }: P) {
  const id = s.profile.id, key = runKey(id, l.id, 'exit'), list = useQuestions(key, () => testPlan('exit', l.id, s, makeRng(hash(`${key}:${clock.now()}`))).items, s.profile.gender);
  if (!list) return <main className="q-page" data-screen="practice" />;
  return <Round s={s} lang={at.lang} slots={list} place={key} mode="exit" intro={say(at.facts.garden ? 'lesson.garden.show' : 'lesson.exit', s.profile.gender)} onLeave={() => goHome(id)}
    onDone={(r) => {
      const app = useApp.getState(), out = finishTest(app.children[id]!, 'exit', l.id, r.right, clock.now()); app.update(id, () => out.state);
      dropPlace(`${key}/list`); const last = [...r.log].reverse().find((o) => o.correct)?.q; if (last && !readPlace(`${id}/${l.id}/last`)) savePlace(`${id}/${l.id}/last`, last);
      at.next({ exit: { right: r.right, total: r.total, passed: out.passed, note: out.note }, wrong: wrongOf(r) });
    }} />;
}
/** The short lesson after a round that was not enough: the cure of the commonest mistake, one example solved step by step, then four questions that begin with the picture. */
function Cure({ s, l, at }: P) {
  const [watch, set] = useState(false), g = s.profile.gender, why = useMemo(() => strengthening(s, clock.now())?.errorType ?? null, []), line = cureLine(why, g) ?? say('lesson.strengthen', g);
  const q = useMemo(() => { const types = typesFor(l, 2); return generateQuestion(l, types[0] ?? l.questionTypes[0]!, types.length ? 2 : 3, makeRng(hash(`${s.profile.id}:${clock.now()}`)), { gender: g }); }, []);
  if (watch) return <main className="q-page" data-screen="practice" data-cure="" dir={at.lang === 'ar' ? 'rtl' : 'ltr'} lang={at.lang}><div style={{ flex: '1 1 0', minHeight: 0 }}><Solve q={q} lang={at.lang} digits={at.digits} gender={g} motion onDone={() => at.next()} /></div></main>;
  return <main data-screen="practice" style={{ height: '100%' }}><Stop who={at.who} garden={at.facts.garden} pose="think" line={line} action={t(at.who, 'lesson.go')} onGo={() => set(true)}>{q.show.tokens ? <Sum tokens={q.show.tokens} digits={at.digits} lang={at.lang} max={56} /> : null}</Stop></main>;
}
function Champion(p: P) {
  const { s, at } = p, [go, set] = useState(false), id = s.profile.id;
  if (!go) return <main data-screen="practice" style={{ height: '100%' }} data-champion=""><Stop who={at.who} garden={false} pose="surprised" line={say('lesson.champion', s.profile.gender)} action={t(at.who, 'lesson.go')} onGo={() => set(true)} second={t(at.who, 'lesson.not-now')} onSecond={() => at.next({ champion: false })} /></main>;
  return <ChampionRun {...p} id={id} />;
}
function ChampionRun(p: P & { id: string }) {
  const { s, at, id } = p, run = useRun({ child: s.profile, lang: at.lang, mode: 'apply', rules: 'learn', adapt: false, comeBack: 'never', slots: slots('champion', p), place: runKey(id, p.l.id, 'champion'), onDone: (r) => at.next({ champion: r.right === 1 }) });
  return <GameShell run={run} onLeave={() => goHome(id)} noDemo />;
}
/** The child chooses the picture that looks like his way. No answer is better than another; counting gets a look at the faster way. */
function How({ s, l, at }: P) {
  const g = s.profile.gender, q = readPlace<Question>(`${s.profile.id}/${l.id}/last`), [picked, pick] = useState<string | null>(at.place.how), own = q && [...q.solve].reverse().find((x) => x.shape)?.shape, m = q?.prompt.match(/^(\d+)([+-])(\d+)$/), a = Number(m?.[1]), b = Number(m?.[3]);
  const count = m && b <= 10 && a <= 30 ? { shape: 'fingers', state: { n: b } } : null;
  const ways = [...(own ? [{ id: 'own', shape: own, text: 'lesson.how.lesson' }] : []), ...(count ? [{ id: 'count', shape: count, text: 'lesson.how.one-by-one' }] : []), { id: 'heart', shape: null, text: 'lesson.how.heart' }];
  const line = say(picked ? (picked === 'own' ? 'lesson.how.own' : picked === 'count' ? 'lesson.how.count' : 'lesson.how.other') : 'lesson.how', g);
  return (
    <main data-screen="practice" style={{ height: '100%' }} data-how={picked ?? ''}>
      <Stop key={picked ?? 'ask'} who={at.who} garden={false} pose={picked ? 'happy' : 'think'} line={line} action={t(at.who, 'lesson.go-on')} icon="check" onGo={() => at.next({ how: picked ?? 'heart' })}>
        <div className="q-ways">{ways.map((w) => <Tile key={w.id} data-way={w.id} mark={picked === w.id ? 'on' : picked === 'count' && w.id === 'own' ? 'glow' : undefined} onPress={() => { pick(w.id); at.keep({ how: w.id }); }}>{w.shape ? <ShapeBox spec={w.shape} lang={at.lang} digits={at.digits} motion={false} /> : <span style={{ fontSize: 44 }} aria-hidden="true"><Spark /></span>}<span>{t(at.who, w.text)}</span></Tile>)}</div>
      </Stop>
    </main>
  );
}
const Spark = () => <svg width={54} height={54} viewBox="0 0 24 24" fill="var(--sun)" stroke="var(--ink)" strokeWidth={1.6} strokeLinejoin="round"><path d="M13 2L5 13.5h5L9 22l9-12h-5.5z" /></svg>;
