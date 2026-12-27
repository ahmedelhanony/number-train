/** 7. "Travel ticket": the placement game. src/placement decides everything; this screen only shows it and keeps the draft. */
import './first.css';
import './placement.css';
import { useEffect, useRef, useState } from 'react';
import type { Routes } from '../../app/routes';
import { clock } from '../../app/clock';
import { sayLine, wasTouched } from '../../app/sound';
import { tongue, useApp, useChild } from '../../app/store';
import { t } from '../../i18n';
import { questionOf } from '../../parent/ask';
import { finishPlacement } from '../../parent/result';
import { Ticket } from '../../parent/Ticket';
import { answer, copied, current, draftOf, rested, resume, speedAnswer, startRun, type Run } from '../../placement';
import { median } from '../../engine/days';
import { hash, makeRng } from '../../engine/rng';
import type { Attempt, ChildState, Question } from '../../types';
import { GameShell, useRun } from '../lesson';
import { Button, digitsOf, FennokView, NumPad, Screen, Txt } from '../kit';

export default function Placement({ params: { childId } }: { params: Routes['placement'] }) {
  const s = useChild(childId), { update } = useApp(), who = tongue(s.profile);
  const [run, setRun] = useState<Run>(() => resume(s.placementDraft) ?? startRun(s.profile.age, { by: 'age' }, hash(`${childId}:${s.profile.createdAt}`)));
  const [started, setStarted] = useState(false);
  // the newest run, saved at once; the screen follows when the reply has been heard
  const live = useRef(run), over = s.placement !== null && s.placementDraft === null;
  const keep = (next: Run) => { live.current = next; update(childId, (c) => ({ ...c, placementDraft: draftOf(next) })); };
  const move = (next: Run) => { keep(next); setRun(next); };
  const ask = current(run), began = run.state.asked > 0 || run.answers.length > 0 || run.phase !== 'gates';

  useEffect(() => {
    if (!over && ask.kind !== 'done') return;
    if (!over) update(childId, (c) => finishPlacement(c, live.current, clock.now()));
    useApp.setState({ route: { name: 'placement-result', params: { childId } }, history: [{ name: 'who', params: {} }] });
  }, [ask.kind, over]); // eslint-disable-line react-hooks/exhaustive-deps
  const line = !started ? (began ? 'placement.resume' : 'placement.intro') : ask.kind === 'rest' ? 'placement.rest' : ask.kind === 'copy' ? 'placement.copy' : null;
  useEffect(() => { if (line && !over && wasTouched()) void sayLine(who, line); }, [line]); // eslint-disable-line react-hooks/exhaustive-deps
  const leave = () => useApp.getState().go('who', {});
  if (over || ask.kind === 'done') return <main className="screen" data-screen="placement" />;

  if (!started) return (
    <Screen name="placement" who={who} className="pl" onBack={leave}>
      <FennokView pose="wave" size={150} />
      <Ticket holes={run.state.asked + run.times.length} label={t(who, 'placement.punched')}>{t(who, 'placement.title')}</Ticket>
      <h1>{t(who, began ? 'placement.resume' : 'placement.intro')}</h1>
      <Button wide ticket data-go="" onClick={() => { setStarted(true); }}>{t(who, began ? 'placement.on' : 'placement.go')}</Button>
    </Screen>
  );
  if (ask.kind === 'rest') return (
    <Screen name="placement" who={who} className="pl">
      <FennokView pose="cheer" size={180} />
      <h1>{t(who, 'placement.rest')}</h1><p className="hint">{t(who, 'placement.stretch')}</p>
      <Ticket holes={run.state.asked + run.times.length} label={t(who, 'placement.punched')} />
      <Button wide ticket data-go="" onClick={() => move(rested(run))}>{t(who, 'placement.on')}</Button>
    </Screen>
  );
  if (ask.kind === 'copy') return <Copy s={s} seed={run.seed} onDone={(ms) => move(copied(run, ms))} />;

  const question = questionOf(run, s.profile.gender)!;
  const answered = (a: Attempt) => {
    const at = live.current;
    if (current(at).kind === 'speed') keep(speedAnswer(at, a.correct, a.firstTapMs));
    else keep(answer(at, a.correct));
  };
  return <One key={`${run.phase}-${run.gate}-${run.answers.length}-${run.times.length}`} s={s} question={question} onAnswer={answered} onNext={() => setRun(live.current)} />;
}

/** one question in the usual frame: one answer, "I don't know yet", and a neutral reply */
function One({ s, question, onAnswer, onNext }: { s: ChildState; question: Question; onAnswer(a: Attempt): void; onNext(): void }) {
  const run = useRun({ child: s.profile, mode: 'placement', rules: 'test', slots: [{ lessonId: question.lessonId, type: question.type, level: question.level, ready: question }], onAttempt: onAnswer, onDone: onNext });
  return <div className="pl-play"><GameShell run={run} unknown noDemo onLeave={() => useApp.getState().go('who', {})} /></div>;
}

const COPIES = 10;
/** half a minute of touching the number that is shown: the time one touch takes */
function Copy({ s, seed, onDone }: { s: ChildState; seed: number; onDone(ms: number): void }) {
  const who = tongue(s.profile);
  const [digits] = useState(() => { const rng = makeRng(hash(`${seed}:copy`)), out: number[] = []; while (out.length < COPIES) { const d = 1 + Math.floor(rng() * 9); if (d !== out.at(-1)) out.push(d); } return out; });
  const [at, setAt] = useState(0), since = useRef(performance.now()), times = useRef<number[]>([]);
  const touch = (key: string) => {
    if (Number(key) !== digits[at]) return;
    const ms = performance.now() - since.current; since.current = performance.now();
    if (ms < 30_000) times.current.push(ms);
    if (at + 1 < COPIES) setAt(at + 1); else onDone(Math.round(median(times.current) ?? 0));
  };
  return (
    <Screen name="placement" who={who} className="pl pl-copy">
      <h1>{t(who, 'placement.copy')}</h1>
      <b className="pl-digit num" data-copy={digits[at]}>{digitsOf(digits[at]!, who.digits)}</b>
      <p className="hint"><Txt>{t(who, 'placement.copyAt', { n: at + 1, total: COPIES })}</Txt></p>
      <NumPad digits={who.digits} value="" maxLen={1} onChange={touch} onDone={() => {}} labels={{ erase: '', done: '', remainder: '' }} />
    </Screen>
  );
}
