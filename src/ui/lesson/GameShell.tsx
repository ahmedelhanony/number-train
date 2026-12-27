/** The frame around every question and every game: progress, Fennok, sound, help, pause, solution, first-time hand. Owner: LESSON. How to use: docs/LESSON.md */
import './shell.css';
import { Component, useEffect, useMemo, useRef, useState, type FC, type ReactNode } from 'react';
import type { GameId } from '../../types';
import { loadGame, readyGames } from '../../games';
import { SUPPORT } from '../../games/support';
import type { GameDef, GameStageProps } from '../../games/types';
import type { Pose } from '../../art';
import { useApp } from '../../app/store';
import { player } from '../../audio/player';
import { hasLine, say } from '../../content/voice';
import { t } from '../../i18n';
import { Button, FennokView, Icon } from '../kit';
import { QuestionStage } from '../widgets';
import { sheetOf } from '../widgets/grid';
import { StageToolsContext } from '../widgets/tools';
import { press } from '../widgets/touch';
import { Hand, HAND } from './Hand';
import { markSeen, wasSeen } from './progress';
import { Rail } from './Rail';
import { Solve } from './Solve';
import type { Run } from './useRun';

export interface GameShellProps {
  run: Run;
  /** the game by id, or the game itself while it is being written; without it the question is drawn by QuestionStage */
  game?: GameId | GameDef | null;
  /** leaves the screen; the place is already saved */
  onLeave: () => void;
  /** goes on without the race when it was cut */
  onSkipRace?: () => void;
  /** shows "I don't know yet" under the question */
  unknown?: boolean;
  /** skips the first-time hand and instruction */
  noDemo?: boolean;
}
/** a game that breaks must not stop the child: the same question is asked without it */
class Guard extends Component<{ fallback: ReactNode; children: ReactNode; id: string }, { broken: string | null }> {
  state = { broken: null as string | null };
  componentDidCatch(e: unknown) { console.error(`Game stopped: ${String(e)}`); }
  static getDerivedStateFromError() { return { broken: 'yes' }; }
  render() { return this.state.broken ? this.props.fallback : this.props.children; }
}
function useSpeech() { const [s, set] = useState({ speaking: false, caption: '' }); useEffect(() => player.on(set), []); return s; }

export function GameShell({ run, game = null, onLeave, onSkipRace, unknown, noDemo }: GameShellProps) {
  const { state, stage, garden, lang, digits, paused, stopped } = run, me = { lang, digits, gender: stage?.gender ?? ('m' as const) }, speech = useSpeech(), captions = useApp((s) => s.settings.captions);
  const [def, setDef] = useState<GameDef | null>(typeof game === 'object' ? game : null), [ready, setReady] = useState(typeof game !== 'string'), [hand, setHand] = useState<string[] | null>(null), area = useRef<HTMLDivElement>(null), dialog = useRef<HTMLDialogElement>(null);
  const q = stage?.question, fits = def && q && (SUPPORT[def.id].includes(q.type) || def.id === 'station-boss'), Stage: FC<GameStageProps> = fits ? def.Stage : QuestionStage;
  useEffect(() => {
    if (typeof game !== 'string') { setDef(game); setReady(true); return; }
    let live = true; setReady(false);
    // a game has three seconds to open; the lesson never waits for it
    const late = new Promise<null>((r) => { setTimeout(() => r(null), 3000); });
    void Promise.race([readyGames().includes(game) ? loadGame(game).catch(() => null) : null, late]).then((d) => { if (live) { setDef(d); setReady(true); } });
    return () => { live = false; };
  }, [game]);
  // the first time in a game: its one sentence, then the hand that shows the move
  useEffect(() => {
    if (!ready) return; const what = def ? `game/${def.id}` : null, fresh = what && !noDemo && !wasSeen(run.childId, what);
    run.begin(fresh && hasLine(def!.instruction) ? [say(def!.instruction, me.gender)] : []);
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const show = fits ? `game/${def.id}` : q ? `widget/${q.widget.w}` : null;
  useEffect(() => {
    if (!show || noDemo || state.phase !== 'open' || state.rules === 'test' || wasSeen(run.childId, show)) return;
    const steps = fits ? def.demo : HAND[q!.widget.w]; markSeen(run.childId, show); if (steps?.length) setHand(steps);
  }, [show, state.phase]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (paused) dialog.current?.showModal?.(); }, [paused]);

  const tall = useMemo(() => q?.widget.w === 'grid' && sheetOf(q.widget.grid).rows.length > 10, [q]);
  const pose: Pose = paused ? 'wave' : stage?.result === 'right' ? 'happy' : state.phase === 'solve' ? 'point' : stage?.result === 'wrong' ? 'cheer' : speech.speaking ? 'talk' : state.hint > 0 ? 'point' : 'listen';
  // a story stands on the question itself, so the bubble only offers to hear it
  const words = speech.speaking ? speech.caption : q?.ask[lang] ?? '', story = !!q?.show.text && words === q.ask[lang], readable = !story && (!garden || captions || player.missing.size > 0);
  return (
    <StageToolsContext.Provider value={run.tools}>
      <main className="q-shell" data-world={garden ? 'garden' : 'train'} data-tall={tall || undefined} data-phase={state.phase} data-hint={state.hint} data-question={q?.id} dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang}>
        <header className="q-shell-top">
          <button type="button" className="icon-btn" aria-label={t(me, 'lesson.pause')} data-pause="" onClick={run.pause}><Icon name="pause" /></button>
          <Rail value={run.tools.race ? run.tools.race.way : state.way} stops={state.planned} garden={garden} label={t(me, 'lesson.progress', { n: stage?.round ?? 1, total: state.planned })} />
          {tall && <button type="button" className="q-fennok" aria-label={t(me, 'lesson.fennok')} data-replay="" {...press(run.replay)}><FennokView pose={pose} size={56} /></button>}
          {state.rules === 'learn' && <button type="button" className="icon-btn q-help" aria-label={t(me, 'lesson.help')} data-help="" disabled={!run.canHelp} onClick={run.help}><Icon name="help" size={34} /></button>}
        </header>
        {!tall && <button type="button" className="q-fennok q-shell-fennok" aria-label={t(me, 'lesson.fennok')} data-replay="" {...press(run.replay)}>
          <FennokView pose={pose} size={garden ? 88 : 84} />
          <span className="q-bubble" data-quiet={!readable || undefined}>{readable ? <span className={words.length > 40 ? 'q-small' : ''}>{words}</span> : null}<Icon name="sound" size={24} /></span></button>}
        <div className="q-shell-stage" ref={area}>
          {ready && stage && (state.phase === 'solve'
            ? <Solve q={stage.question} lang={lang} digits={digits} gender={me.gender} motion={stage.motion} onDone={run.solved} />
            : <div key={q!.id} className="q-enter"><Guard key={def?.id ?? 'none'} id={def?.id ?? ''} fallback={<QuestionStage {...stage} />}><Stage {...stage} /></Guard></div>)}
          {hand && !paused && state.phase === 'open' && <Hand root={area} steps={hand} onEnd={() => setHand(null)} />}
        </div>
        {unknown && <Button kind="quiet" wide className="q-unknown" data-unknown="" disabled={state.phase !== 'open'} onClick={run.unknown}>{t(me, 'lesson.unknown')}</Button>}
        {paused && <dialog className="q-pause-card" aria-label={t(me, 'lesson.pause')} ref={dialog} onCancel={(e) => { e.preventDefault(); run.resume(); }}><div>
          <FennokView pose="wave" size={120} />
          <p>{stopped ? t(me, 'lesson.race-stopped') : t(me, 'lesson.saved')}</p>
          <Button wide onClick={run.resume} data-resume=""><Icon name="play" />{t(me, stopped ? 'lesson.race-back' : 'lesson.go-on')}</Button>
          {stopped && onSkipRace && <Button kind="quiet" wide onClick={onSkipRace}>{t(me, 'lesson.race-skip')}</Button>}
          <Button kind="quiet" wide onClick={onLeave} data-leave="">{t(me, 'lesson.leave')}</Button>
        </div></dialog>}
      </main>
    </StageToolsContext.Provider>
  );
}
