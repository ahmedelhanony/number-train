/** A round without hints and what follows it: the plan becomes questions, the answers become a result, the wrong ones are repaired. Owner: LESSON. */
import { useEffect, useMemo, useState } from 'react';
import type { ChildState, Lang, Line, Mode, Question } from '../../types';
import { clock } from '../../app/clock';
import { lesson, loadLesson } from '../../content';
import { say } from '../../content/voice';
import { hash, makeRng, uniqueQuestions, type TestItem } from '../../engine';
import { generateQuestion } from '../../engine/generators';
import { GameShell } from './GameShell';
import { readPlace, savePlace } from './progress';
import type { RunResult, Slot } from './run';
import { useRun } from './useRun';

/** The questions of a round, made once and kept, so that closing the app does not change them. null while they are made. */
export function useQuestions(key: string, items: () => TestItem[], gender: 'm' | 'f'): Slot[] | null {
  const [slots, set] = useState<Slot[] | null>(() => readPlace<Slot[]>(`${key}/list`));
  useEffect(() => {
    if (slots) return; let live = true; const plan = items();
    void Promise.all([...new Set(plan.map((i) => i.lessonId))].map((id) => loadLesson(id).then(() => id, () => null))).then((ok) => {
      if (!live) return;
      const rng = makeRng(hash(`${key}:${clock.now()}`)), can = plan.filter((i) => ok.includes(i.lessonId)), list: Question[] = [];
      const make = (i: TestItem, avoid: string[]) => generateQuestion(lesson(i.lessonId), i.type, i.level, rng, { gender, avoid });
      try { list.push(...uniqueQuestions(can, make)); } catch (e) { console.error(e); for (const i of can) try { list.push(make(i, list.map((q) => q.prompt))); } catch { /* this lesson cannot make it: the round goes on without it */ } }
      const made = list.map((q): Slot => ({ lessonId: q.lessonId, type: q.type, level: q.level, ready: q })); savePlace(`${key}/list`, made); set(made);
    });
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return slots;
}
interface Common { s: ChildState; lang: Lang; slots: Slot[]; place: string; intro: Line | null; onDone(r: RunResult): void; onLeave(): void }
export function Round({ s, lang, slots, place, intro, mode, onDone, onLeave }: Common & { mode: Mode }) {
  const run = useRun({ child: s.profile, lang, mode, rules: 'test', slots, place, intro, onDone });
  return <GameShell run={run} onLeave={onLeave} noDemo />;
}
/** The wrong ones again, this time with every help. */
export function Repair({ s, lang, slots, place, intro, onDone, onLeave }: Common) {
  const list = useMemo(() => slots.map((x) => ({ ...x, level: x.level })), [slots]);
  const run = useRun({ child: s.profile, lang, mode: 'learn', rules: 'learn', adapt: false, comeBack: 'never', slots: list, place, intro: intro ?? say('lesson.repair', s.profile.gender), onDone });
  return <GameShell run={run} onLeave={onLeave} noDemo />;
}
