/** Pages between the questions: a calm stop with one choice, the row of stops of a lesson, helpers of the lesson screens. Owner: LESSON. */
import './pages.css';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ChildState, Digits, Lang, Lesson, LessonId, Line } from '../../types';
import type { Pose } from '../../art';
import { useApp } from '../../app/store';
import { loadLesson } from '../../content';
import { lessonMeta } from '../../engine';
import { t, type Tongue } from '../../i18n';
import { Button, FennokView, Icon, type IconName } from '../kit';
import { speak } from '../widgets/tools';
import { digitsFor, factsOf, newPlace, placeKey, screenOf, stepAfter, type LessonFacts, type Place, type Step } from './journey';
import { readPlace, savePlace } from './progress';

/** null while it is being loaded, "none" when the file does not exist */
export function useLesson(id: LessonId): Lesson | null | 'none' {
  const [l, set] = useState<Lesson | null | 'none'>(null);
  useEffect(() => { let live = true; set(null); loadLesson(id).then((x) => live && set(x), () => live && set('none')); return () => { live = false; }; }, [id]);
  return l;
}
export interface Lessoning { place: Place; facts: LessonFacts; who: Tongue; lang: Lang; digits: Digits; keep(change: Partial<Place>): Place; /** saves, goes to the next step and opens its screen */ next(change?: Partial<Place>, forgot?: boolean): void }
/** where the child is in this lesson; every change is kept at once */
/** `start` makes the place when there is none, or replaces a kept one that does not belong to this screen */
export function usePlace(s: ChildState, l: Lesson, start: (f: LessonFacts, kept: Place | null) => Place): Lessoning {
  const key = placeKey(s.profile.id, l.id), go = useApp((x) => x.go);
  const facts = useMemo(() => factsOf(l, { written: lessonMeta(l.id).written, speedEnabled: s.profile.speedEnabled }), [l, s.profile.speedEnabled]), [place, set] = useState<Place>(() => { const p = start(facts, readPlace<Place>(key)); savePlace(key, p); return p; }), lang = place.lang ?? s.profile.lang, digits = digitsFor(lang, s.profile.digits);
  const keep = (change: Partial<Place>) => { const p = { ...(readPlace<Place>(key) ?? place), ...change }; savePlace(key, p); set(p); return p; };
  return {
    place, facts, lang, digits, who: { lang, digits, gender: s.profile.gender }, keep,
    next(change = {}, forgot = false) { const now = { ...place, ...change }, step = stepAfter(now, facts, forgot); keep({ ...change, step }); if (screenOf(step) !== screenOf(place.step)) go(screenOf(step), { childId: s.profile.id, lessonId: l.id }, { replace: true }); },
  };
}
export const placeOf = (childId: string, lessonId: LessonId): Place | null => readPlace<Place>(placeKey(childId, lessonId));
/** FILM calls this when the film of a lesson has ended or was skipped: the child goes on with "together". */
export function afterFilm(childId: string, lessonId: LessonId): void {
  const key = placeKey(childId, lessonId), p = readPlace<Place>(key) ?? newPlace('full', 'film');
  savePlace(key, { ...p, step: 'together' }); useApp.getState().go('together', { childId, lessonId }, { replace: true });
}

/** Fennok says one thing, the child answers with one big button. */
export function Stop({ who, line, pose = 'talk', garden, children, action, onGo, second, onSecond, icon = 'play' }: { who: Tongue; line: Line | null; pose?: Pose; garden: boolean; children?: ReactNode; action: string; onGo(): void; second?: string | undefined; onSecond?: () => void; icon?: IconName }) {
  useEffect(() => { if (line) void speak(line, who.lang); }, [line?.ar, who.lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="q-stop" data-world={garden ? 'garden' : 'train'} dir={who.lang === 'ar' ? 'rtl' : 'ltr'} lang={who.lang} data-stop="" data-full={children ? '' : undefined}>
      <div className="q-stop-top"><FennokView pose={pose} size={children ? 96 : 150} />{line && <button type="button" className="q-stop-line" onClick={() => void speak(line, who.lang)} aria-label={t(who, 'lesson.listen')}><span>{line[who.lang]}</span><Icon name="sound" size={26} /></button>}</div>
      <div className="q-stop-body">{children}</div>
      <div className="q-stop-keys"><Button wide onClick={onGo} data-go=""><Icon name={icon} />{action}</Button>{second && <Button wide kind="quiet" onClick={onSecond} data-second="">{second}</Button>}</div>
    </section>
  );
}

const GLYPH: Record<string, string> = {
  remember: 'M5 12.5a5 5 0 0 1 3-9 5.5 5.5 0 0 1 9 2.2 4.6 4.6 0 0 1-1 8.8H8.5A4 4 0 0 1 5 12.500M8 18.500v.1M6 21v.1', film: 'M4 5h16v12H4zM10.500 8.500l4.500 2.500-4.500 2.500zM8 20.500h8', together: 'M8 9.500a2.700 2.700 0 1 0 0-5.400 2.700 2.700 0 0 0 0 5.400zM16.500 10.500a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600zM3 20v-2.500a5 5 0 0 1 10 0V20M14.500 14a4 4 0 0 1 6.500 3v3',
  alone: 'M5 19.500l1-4.500L16.500 4.500l3 3L9 18zM14 7l3 3', race: 'M6 21V4M6 5h12l-3 3.700 3 3.700H6', apply: 'M4 6h6.500a1.500 1.500 0 0 1 1.500 1.500V20a2 2 0 0 0-2-1.500H4zM20 6h-6.500A1.500 1.500 0 0 0 12 7.500V20a2 2 0 0 1 2-1.500h6z', exit: 'M4 20.500V11l8-6.500 8 6.500v9.500zM9.500 20.500V14h5v6.500',
  play: 'M12 4l2.400 5 5.600.7-4.100 3.800 1 5.500-4.900-2.700L7.100 19l1-5.500L4 9.700 9.600 9z', show: 'M5 12.500l4.500 4.500L19 7.500',
};
export const Glyph = ({ name, size = 26 }: { name: string; size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={GLYPH[name]} /></svg>;
const DAYS: { key: string; steps: Step[] }[] = [{ key: 'lesson.day.1', steps: ['remember', 'film', 'together'] }, { key: 'lesson.day.2', steps: ['alone', 'race', 'apply', 'exit'] }];
const ORDER: Step[] = ['remember', 'reminder', 'film', 'together', 'offer', 'alone', 'race', 'apply', 'exit', 'repair', 'champion', 'how', 'result'];
/** The stops of a lesson as a line: what is behind, where the train stands, what comes. */
export function Stops({ facts, step, who }: { facts: LessonFacts; step: Step; who: Tongue }) {
  const at = ORDER.indexOf(step), rows = facts.garden ? [{ key: '', steps: ['film', 'together', 'alone', 'exit'] as Step[] }] : DAYS.map((d) => ({ ...d, steps: d.steps.filter((s) => (s !== 'remember' || facts.builds) && (s !== 'race' || facts.race) && (s !== 'apply' || facts.apply)) }));
  return (
    <div className="q-stops" data-garden={facts.garden || undefined}>
      {rows.map((r) => (
        <div key={r.key} className="q-stops-row">{r.key && <b>{t(who, r.key)}</b>}
          <ol>{r.steps.map((s, i) => { const k = ORDER.indexOf(s), nextAt = r.steps[i + 1] ? ORDER.indexOf(r.steps[i + 1]!) : k + 2, here = at >= k && at < nextAt && (i < r.steps.length - 1 || at <= k + 1), glyph = facts.garden ? { alone: 'play', exit: 'show' }[s as 'alone'] ?? s : s;
            return <li key={s} data-state={here ? 'now' : at > k ? 'past' : 'next'}><i><Glyph name={glyph} /></i>{!facts.garden && <span>{t(who, `lesson.stop.${s}`)}</span>}{facts.garden && <span className="sr">{t(who, `lesson.stop.${glyph}`)}</span>}</li>; })}</ol>
        </div>
      ))}
    </div>
  );
}
