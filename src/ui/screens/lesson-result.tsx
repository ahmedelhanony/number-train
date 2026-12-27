/** Screen 17: what the lesson brought. A wagon and stars in the trains, a flower or an animal in the garden, a kind next step when it was not enough. Owner: LESSON. */
import { useEffect, useMemo } from 'react';
import type { Routes } from '../../app/routes';
import { animals, numberFlowers } from '../../app/garden';
import { finishStep } from '../../app/session';
import { useApp, useChild } from '../../app/store';
import { critter, engine, flower, wagonBody } from '../../art';
import { PrimItems } from '../../shapes/PrimSvg';
import { say } from '../../content/voice';
import { addStars, currentStage, starsFor } from '../../engine';
import { t } from '../../i18n';
import { stageOf, type ChildState } from '../../types';
import { digitsOf, Icon } from '../kit';
import { dropPlace, savePlace } from '../lesson';
import { digitsFor, newPlace, placeKey, runKey, type Place, type Step } from '../lesson/journey';
import { placeOf, Stop } from '../lesson/pages';

const RUNS: Step[] = ['remember', 'together', 'alone', 'apply', 'exit', 'repair', 'champion'];
/** forgets the place inside the lesson; what was learned is already in the child's data */
function clear(childId: string, lessonId: string) { dropPlace(placeKey(childId, lessonId)); dropPlace(`${childId}/${lessonId}/last`); for (const s of RUNS) dropPlace(runKey(childId, lessonId, s)); }

export default function LessonResult({ params: { childId, lessonId } }: { params: Routes['lesson-result'] }) {
  const s = useChild(childId), place = useMemo<Place>(() => placeOf(childId, lessonId) ?? newPlace('full', 'result'), [childId, lessonId]), garden = lessonId.startsWith('g-'), lang = place.lang ?? s.profile.lang, who = { lang, digits: digitsFor(lang, s.profile.digits), gender: s.profile.gender }, passed = place.exit?.passed ?? s.doneLessons.includes(lessonId);
  const first = { right: place.learn.right + (place.exit?.right ?? 0), total: place.learn.total + (place.exit?.total ?? 0) }, third = !!place.race?.beatSelf || !!place.champion, won = [first.total > 0 && first.right / first.total >= 0.8, !place.learn.helped, third];
  useEffect(() => { if (passed && !garden && place.exit) useApp.getState().update(childId, (x) => addStars(x, lessonId, starsFor({ ...first, helped: place.learn.helped, beatSelf: third }))); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const go = useApp((x) => x.go), end = () => { clear(childId, lessonId); finishStep(childId); }, g = s.profile.gender, note = place.exit?.note, stage = currentStage(s);
  const again = (step: Step) => { const p: Place = step === 'cure' ? { ...newPlace('cure', 'cure', place.lang) } : { ...place, step }; clear(childId, lessonId); savePlace(placeKey(childId, lessonId), p); go('practice', { childId, lessonId }, { replace: true }); };
  const extra = !passed ? (garden || note === 'moved-back' ? null : { text: t(who, 'lesson.cure-now'), run: () => again('cure') }) : note === 'suggest-skip' && stage ? { text: t(who, 'lesson.skip-round'), run: () => { clear(childId, lessonId); go('test', { childId, kind: 'skip', ref: stage }, { replace: true }); } } : place.race && !third ? { text: t(who, 'lesson.race-again'), run: () => again('race') } : null;
  const line = say(!passed ? (note === 'moved-back' ? 'lesson.moved-back' : garden ? 'lesson.garden.more' : 'lesson.result.more') : note === 'suggest-skip' ? 'lesson.try-skip' : garden ? 'lesson.garden.done' : 'lesson.result', g);
  return (
    <main data-screen="lesson-result" style={{ height: '100%' }} data-passed={passed}>
      <Stop who={who} garden={garden} pose={passed ? 'cheer' : 'think'} line={line} action={t(who, passed ? 'lesson.go-on' : 'lesson.home')} icon={passed ? 'check' : 'home'} onGo={end} second={extra?.text} onSecond={extra?.run ?? (() => {})}>
        {passed ? garden ? <Grown s={s} lessonId={lessonId} digits={who.digits} /> : (
          <div style={{ display: 'grid', gap: 18 }}><Joins n={Number(lessonId.split('-')[2] ?? lessonId.split('-')[1])} digits={who.digits} />
            <ul className="q-stars" style={{ margin: 0, padding: 0 }}>{(['right', 'alone', place.race ? 'self' : 'champion'] as const).map((k, i) => <li key={k} data-on={won[i] || undefined}><Icon name="star" size={54} /><span>{t(who, `lesson.star.${k}`)}</span></li>)}</ul></div>
        ) : null}
      </Stop>
    </main>
  );
}
/** the new wagon rolls in and is coupled to the train */
function Joins({ n, digits }: { n: number; digits: 'arab' | 'latn' }) {
  const car = wagonBody(4);
  const wagon = (x: number, fresh: boolean) => <g transform={`translate(${x} 0)`}><g className={fresh ? 'q-new' : ''}><PrimItems items={car.items} />{fresh && <><circle cx={car.w / 2} cy={-50} r={21} fill="var(--sun)" stroke="var(--ink)" strokeWidth={3} /><text x={car.w / 2} y={-48} textAnchor="middle" dominantBaseline="central" fontFamily="var(--num)" fontWeight={700} fontSize={28} fill="var(--ink)">{digitsOf(n, digits)}</text></>}</g></g>;
  const w = 92 + (car.w + 6) * 2;
  return <svg className="q-joins" viewBox={`-6 -116 ${w + 12} 124`} preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d={`M-600 3H${w + 600}`} stroke="var(--ink)" strokeWidth={5} /><PrimItems items={engine()} />{wagon(92, false)}{wagon(92 + car.w + 6, true)}</svg>;
}
/** the numbers this lesson planted, or the animal that moved in */
function Grown({ s, lessonId, digits }: { s: ChildState; lessonId: string; digits: 'arab' | 'latn' }) {
  const before = { ...s, doneLessons: s.doneLessons.filter((x) => x !== lessonId) }, had = new Set(numberFlowers(before).filter((f) => f.look !== 'none').map((f) => f.n)), fresh = numberFlowers(s).filter((f) => f.look !== 'none' && !had.has(f.n)).slice(0, 5), life = animals(s).find((a) => a.n > (animals(before).find((b) => b.kind === a.kind)?.n ?? 0));
  const show = (items: Parameters<typeof PrimItems>[0]['items'], size: number) => <svg viewBox="-17 -17 34 34" width={size} height={size} aria-hidden="true"><PrimItems items={items} /></svg>;
  if (!fresh.length) return <div className="q-grown"><figure>{show(life ? critter(life.kind) : flower(Number(stageOf(lessonId).slice(2)) % 6 as 0), 150)}</figure></div>;
  return <div className="q-grown">{fresh.map((f, i) => <figure key={f.n} style={{ animationDelay: `${i * 120}ms` }}>{show(flower((f.n % 6) as 0), fresh.length > 2 ? 84 : 130)}<span>{digitsOf(f.n, digits)}</span></figure>)}</div>;
}
