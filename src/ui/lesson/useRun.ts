/** Runs a list of questions: sound, time, hints, records, coming back to the same place. The rules are in run.ts. Owner: LESSON. How to use: docs/LESSON.md */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Attempt, ChildProfile, Digits, GameId, Lang, Lesson, Line, Mode, Question, QuestionType, SupportLevel } from '../../types';
import type { GameStageProps } from '../../games/types';
import { clock } from '../../app/clock';
import { useApp } from '../../app/store';
import { player } from '../../audio/player';
import { lesson, loadLesson } from '../../content';
import { say } from '../../content/voice';
import { hash, makeRng, onAnswer } from '../../engine';
import { generateQuestion } from '../../engine/generators';
import { typesFor } from '../../engine/generators/kit-levels';
import { gameType } from '../../games/support';
import { BY_EAR } from '../widgets/parts';
import { speak, type RaceView, type StageTools } from '../widgets/tools';
import { rightLine, wrongLines } from './feedback';
import { judge } from './judge';
import { readPlace, savePlace } from './progress';
import { resultOf, startRun, stepRun, wake, type Rules, type RunEvent, type RunResult, type RunState, type Slot } from './run';
import { Watch } from './watch';

export interface RunOptions {
  child: Pick<ChildProfile, 'id' | 'gender' | 'lang' | 'digits'>;
  /** language of this lesson; may differ from the child's own */
  lang?: Lang;
  mode: Mode; rules: Rules; slots: Slot[];
  /** first help level of the run, default 2 */
  level?: SupportLevel;
  /** the level follows the child; default: only in `learn` */
  adapt?: boolean;
  /** clean answers in a row that raise the level: 2, or 1 for long written sums */
  climb?: 1 | 2;
  comeBack?: RunState['comeBack'];
  /** the game that plays these questions; it chooses the type when a slot has none */
  game?: GameId | null;
  /** makes the questions; default: the generator of the slot's lesson */
  make?: (slot: Slot, level: SupportLevel, avoid: string[]) => Question;
  /** keeps the run under this key and goes on from it */
  place?: string;
  /** Fennok also says the first step of every question */
  guide?: boolean;
  /** said before the first question */
  intro?: Line | null;
  /** race: how long, and right answers per minute of the best run so far */
  seconds?: number; best?: number | null;
  /** praise that names the strategy of the lesson */
  strategy?: string | null;
  /** false: nothing is written into the child's data (previews) */
  record?: boolean;
  onAttempt?: (a: Attempt) => void;
  onDone: (r: RunResult) => void;
}
export interface Run {
  state: RunState; lang: Lang; digits: Digits; childId: string; garden: boolean;
  /** everything a game's Stage needs, null while a question is being made */
  stage: GameStageProps | null;
  tools: StageTools; paused: boolean;
  /** the race was cut by a call or a locked screen */
  stopped: boolean;
  /** starts asking; the shell calls it when the game is loaded. `first` is said before the first question */
  begin(first?: Line[]): void;
  help(): void; canHelp: boolean; replay(): void; pause(): void; resume(): void;
  /** counts as a mistake without guessing ("I don't know yet") */
  unknown(): void;
  /** the full solution was watched */
  solved(): void;
}
const wait = (ms: number) => new Promise<void>((r) => { setTimeout(r, ms); });
const ENTER = 280, RIGHT = 900, WRONG = 650, NOTED = 420;
export const pictureFor = (level: SupportLevel, garden: boolean): GameStageProps['picture'] => (garden || level <= 2 ? 'visible' : level === 3 ? 'flash' : 'hidden');
let count = 0;

export function useRun(options: RunOptions): Run {
  const o = useRef(options); o.current = options;
  const lang = options.lang ?? options.child.lang, digits: Digits = lang === 'en' ? 'latn' : options.child.digits, { gender, id: childId } = options.child;
  const now = useRef<RunState>(null as unknown as RunState);
  if (!now.current) { const kept = options.place ? readPlace<RunState>(options.place) : null; now.current = kept && kept.phase !== 'done' && kept.rules === options.rules ? wake(kept) : startRun(options); }
  const [state, show] = useState(now.current), [paused, setPaused] = useState(false), [stopped, setStopped] = useState(false), [pace, setPace] = useState(0.3), [race, setRace] = useState<RaceView | null>(null);
  const watch = useRef(new Watch()), flow = useRef(0), rng = useRef(makeRng(hash(`${childId}:${clock.now()}:${count++}`))), begun = useRef(false), firsts = useRef<Line[]>([]), failed = useRef<{ step: Attempt['step']; errorType?: string | undefined; slips?: number | undefined } | null>(null);
  const kept = useRef<Attempt[]>([]), started = useRef<number | null>(null), lastType = useRef<QuestionType | null>(null), still = useRef(typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);

  const send = useCallback((ev: RunEvent): RunState => {
    const next = stepRun(now.current, ev); now.current = next; show(next);
    if (o.current.place && next.rules !== 'race') savePlace(o.current.place, next);
    return next;
  }, []);
  /** starts a new sequence of sounds and pauses; an older one stops by itself */
  const run = useCallback((work: (alive: () => boolean) => Promise<void>) => { const me = ++flow.current; void work(() => me === flow.current); }, []);
  const sayAll = useCallback(async (lines: Line[], alive: () => boolean): Promise<boolean> => { for (const l of lines) { if (!alive() || !(await speak(l, lang))) return false; } return alive(); }, [lang]);

  const make = useCallback((slot: Slot, s: RunState): Question => {
    if (slot.ready) return slot.ready;
    const level = slot.level ?? s.level, own = o.current.make; if (own) return own(slot, level, s.seen);
    const l: Lesson = lesson(slot.lessonId), list = typesFor(l, level), game = o.current.game;
    const type = slot.type ?? (game && game !== 'station-boss' ? gameType(game, l, level) : (list.filter((t) => t !== lastType.current)[Math.floor(rng.current() * Math.max(1, list.filter((t) => t !== lastType.current).length))] ?? l.questionTypes[0]!));
    return generateQuestion(l, type, level, rng.current, { gender, avoid: s.seen });
  }, [gender]);

  const open = useCallback((fresh: boolean) => run(async (alive) => {
    const s = now.current, q = s.q!, garden = q.lessonId.startsWith('g-'), ear = BY_EAR.has(q.type), racing = s.rules === 'race';
    if (fresh) watch.current.open(performance.now(), ear);
    await wait(still.current ? 60 : ENTER); if (!alive()) return;
    if (fresh) watch.current.shown(performance.now());
    if (racing) { started.current ??= performance.now(); if (!ear) return; }
    // a sum that stands on the screen is read aloud only when the kind of question is new
    const news = !fresh || garden || ear || o.current.guide || lastType.current !== q.type || !q.show.tokens; lastType.current = q.type;
    const lines = [...firsts.current, ...(s.slot?.why === 'again' && fresh ? [say('lesson.again', gender)] : s.slot?.why === 'easier' && fresh ? [say('lesson.easier', gender)] : []), ...(news ? [q.ask] : []), ...(o.current.guide && q.solve[0] && s.hint === 0 ? [q.solve[0].say] : [])];
    firsts.current = [];
    if (lines.length && (await sayAll(lines, alive)) && fresh) watch.current.heard(performance.now());
  }), [gender, run, sayAll]);

  /** the race is over: its answers are written now, because a race that was cut must leave nothing */
  const over = useCallback((s: RunState, ms: number) => {
    const app = useApp.getState();
    if (o.current.record !== false) for (const a of kept.current) { app.attempt(a); app.update(childId, (c) => onAnswer(c, a, a.at)); }
    kept.current = []; player.stop(); void player.effect('whistle'); o.current.onDone(resultOf(s, ms / 1000));
  }, [childId]);
  const next = useCallback(() => {
    for (;;) {
      const s = now.current.phase === 'load' && now.current.slot ? now.current : send({ e: 'next' });
      if (s.phase === 'done') { flow.current++; if (s.rules === 'race') { over(s, performance.now() - (started.current ?? performance.now() - 1000)); return; } player.stop(); o.current.onDone(resultOf(s)); return; }
      try { send({ e: 'ask', q: make(s.slot!, s) }); open(true); return; }
      catch (e) { console.error(`No question for ${s.slot!.lessonId} ${s.slot!.type ?? ''}`, e); now.current = { ...s, phase: 'right', planned: Math.max(0, s.planned - 1) }; }
    }
  }, [make, open, over, send]);

  const begin = useCallback((first: Line[] = []) => {
    if (begun.current) return; begun.current = true; firsts.current = [...(o.current.intro ? [o.current.intro] : []), ...first];
    const ids = [...new Set([...(now.current.slot ? [now.current.slot] : []), ...now.current.todo].filter((x) => !x.ready).map((x) => x.lessonId))];
    void (async () => {
      if (!o.current.make) await Promise.all(ids.map((id) => loadLesson(id).catch((e: unknown) => console.error(e))));
      if (!begun.current) return;
      if (now.current.phase === 'open') open(true); else if (now.current.phase !== 'solve') next();
    })();
  }, [next, open]);

  const answer = useCallback((value: string) => {
    const s = now.current, q = s.q; if (!q || s.phase !== 'open') return;
    const at = performance.now(), { correct, errorType } = judge(q, value), why = failed.current; failed.current = null;
    const time = watch.current.read(at), named = correct ? null : why?.errorType && why.errorType !== 'other' ? why.errorType : errorType;
    const a: Attempt = { id: `${childId}-${clock.now().toString(36)}-${count++}`, childId, lessonId: q.lessonId, cardId: q.cardId, mode: o.current.mode, lang, support: q.level, hintUsed: s.helped, firstTry: s.slips === 0, correct, answer: value, errorType: named, step: correct ? null : why?.step ?? null, ...time, at: clock.now() };
    if (s.rules === 'race') kept.current.push(a); else if (o.current.record !== false) { const app = useApp.getState(); app.attempt(a); app.update(childId, (c) => onAnswer(c, a, a.at)); }
    o.current.onAttempt?.(a);
    const n = send({ e: 'answer', value, correct, errorType: named, firstTapMs: time.firstTapMs, timeValid: time.timeValid, ...(why?.slips ? { slips: why.slips } : {}) }), right = n.log.filter((x) => x.correct).length, garden = q.lessonId.startsWith('g-');
    run(async (alive) => {
      if (n.phase === 'noted') { void player.effect('tap'); await Promise.all([wait(NOTED), n.log.length % 4 === 1 ? sayAll([say(`lesson.noted.${(n.log.length % 3) + 1}`, gender)], alive) : null]); if (alive()) next(); return; }
      if (n.rules === 'race') { void player.effect(correct ? 'right' : 'soft'); setPace((p) => (correct ? Math.min(1, p + 0.14) : p * 0.6)); await wait(correct ? 260 : 1300); if (alive()) next(); return; }
      if (n.phase === 'right') {
        void player.effect('right');
        const line = rightLine(q, { slips: s.slips, helped: s.helped, again: s.slot?.why === 'again', count: right, strategy: o.current.strategy ?? null, always: garden || !!o.current.guide, gender });
        await Promise.all([wait(RIGHT), sayAll([line], alive)]); if (alive()) next(); return;
      }
      void player.effect('soft');
      const lines = wrongLines(q, { hint: n.hint as 1, errorType: named, count: n.log.length + s.slips, gender });
      if (n.phase === 'solve') { await sayAll(lines, alive); return; }
      const said = sayAll(lines, alive); await wait(WRONG); if (!alive()) return;
      send({ e: 'reopen' }); await said;
    });
  }, [childId, gender, lang, next, run, sayAll, send]);

  const touch = useCallback(() => { watch.current.touch(performance.now()); if (player.speaking) player.stop(); }, []);
  /** a race that is interrupted does not count */
  const cut = useCallback(() => { flow.current++; kept.current = []; started.current = null; player.stop(); setStopped(true); setPaused(true); }, []);
  const pause = useCallback(() => { if (now.current.phase === 'done') return; if (o.current.rules === 'race') { cut(); return; } flow.current++; watch.current.spoil(); player.stop(); setPaused(true); }, [cut]);
  const resume = useCallback(() => {
    setPaused(false);
    if (stopped) { setStopped(false); setRace(null); setPace(0.3); started.current = null; kept.current = []; now.current = startRun(o.current); show(now.current); next(); return; }
    if (now.current.phase === 'open') { firsts.current = []; open(false); } else if (now.current.phase !== 'solve') { now.current = wake(now.current); show(now.current); if (now.current.phase === 'open') open(false); else next(); }
  }, [next, open, stopped]);
  const help = useCallback(() => {
    const s = send({ e: 'help' }), q = s.q; if (!q || !s.helped) return;
    run(async (alive) => { await sayAll(s.phase === 'solve' ? [say('lesson.full.1', gender)] : s.hint === 1 ? [say('lesson.help', gender), ...(q.solve[0] ? [q.solve[0].say] : [])] : wrongLines(q, { hint: 2, errorType: null, count: s.log.length, gender }), alive); });
  }, [gender, run, sayAll, send]);
  const replay = useCallback(() => { const q = now.current.q; if (q && now.current.phase === 'open') run(async (alive) => { await sayAll([q.ask], alive); }); }, [run, sayAll]);

  // the way to the station, a few times a second; the race ends when the train arrives
  useEffect(() => {
    if (options.rules !== 'race') return;
    const total = (options.seconds ?? 60) * 1000, timer = setInterval(() => {
      if (started.current === null || now.current.phase === 'done') return;
      const gone = performance.now() - started.current; setPace((p) => Math.max(0.12, p - 0.006));
      setRace({ way: Math.min(1, gone / total), right: now.current.log.filter((x) => x.firstTry).length, shadow: options.best ? (options.best * gone) / 60_000 : null });
      if (gone < total) return;
      flow.current++; over(send({ e: 'end' }), total);
    }, 200);
    return () => clearInterval(timer);
  }, [options.rules]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const left = () => {
      if (document.visibilityState === 'hidden' && begun.current) pause();
    };
    document.addEventListener('visibilitychange', left);
    return () => { document.removeEventListener('visibilitychange', left); flow.current++; begun.current = false; player.stop(); };
  }, [pause]);

  const tools = useMemo<StageTools>(() => ({ say: (l) => run(async () => { await speak(l, lang); }), replay, failedAt: (step, errorType, slips) => { failed.current = { step, errorType, slips }; }, race }), [lang, race, replay, run]);
  const q = state.q, garden = (state.slot ?? options.slots[0])?.lessonId.startsWith('g-') ?? false;
  const stage: GameStageProps | null = q ? {
    question: q, picture: pictureFor(q.level, garden), hint: state.hint, busy: state.phase !== 'open' || paused, result: state.phase === 'right' ? (state.hint === 3 ? null : 'right') : state.phase === 'wrong' || state.phase === 'solve' ? 'wrong' : null,
    pace, round: Math.min(state.planned, state.finished + (state.phase === 'open' || state.phase === 'wrong' || state.phase === 'solve' ? 1 : 0)) || 1, rounds: state.planned, lang, digits, gender, motion: !still.current, onTouch: touch, onAnswer: answer,
  } : null;
  return {
    state, lang, digits, childId, garden, stage, tools, paused, stopped, begin, help, canHelp: state.rules === 'learn' && state.phase === 'open' && !paused, replay, pause, resume,
    unknown: () => answer('?'), solved: () => { send({ e: 'solved' }); next(); },
  };
}
