/** What all garden games share: one answer, counting aloud, the number signs, the round's growing row. */
import './garden.css';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import type { Choice } from '../../types';
import type { GameStageProps } from '../types';
import { numLine } from '../../speech/clips';
import { Art, LabelView, Tile, labelOf, useDrag, useOnce, useTools, type StageTools } from '../../ui/widgets';
import { digitsOf } from '../../ui/kit';
import type { Mark } from '../../ui/widgets/parts';

export interface Game {
  p: GameStageProps; root: RefObject<HTMLDivElement | null>; tools: StageTools;
  /** the value that was sent last */
  sent: string | null;
  /** a finger on anything */
  touch(): void;
  /** says the number of the thing that was counted */
  count(n: number): void;
  answer(v: string): void;
  mark(v: string): Mark;
  num(v: number | string): string;
}
export function useGame(p: GameStageProps): Game {
  const tools = useTools(p.lang, p.question.ask), once = useOnce(p.busy, p.question.id), root = useRef<HTMLDivElement>(null), [sent, set] = useState<string | null>(null);
  return {
    p, root, tools, sent,
    touch: () => { if (!p.busy) p.onTouch(); },
    // never while a reaction plays: speaking then would stop the run before the next question
    count: (n) => { if (!p.busy) tools.say(numLine(n)); },
    answer: (v) => { if (!p.busy) once(() => { set(v); p.onAnswer(v); }); },
    mark: (v) => (sent === v && p.result ? p.result : p.hint === 3 && v === p.question.answer ? 'right' : undefined),
    num: (v) => digitsOf(v, p.digits),
  };
}
/** runs when the reaction to a slip is over and the same question is open again */
export function useAfterSlip(p: GameStageProps, f: () => void): void {
  const prev = useRef(p.result);
  useEffect(() => { if (prev.current === 'wrong' && p.result === null) f(); prev.current = p.result; }, [p.result]); // eslint-disable-line react-hooks/exhaustive-deps
}
/** Fennok's first move, once, when the second hint comes */
export function useFirstMove(p: GameStageProps, f: () => void): void {
  useEffect(() => { if (p.hint >= 2) f(); }, [p.hint >= 2]); // eslint-disable-line react-hooks/exhaustive-deps
}
/** true while the helping picture is on screen: always, for two seconds, or only with a hint */
export function useShown(p: GameStageProps): boolean {
  const [gone, set] = useState(false);
  useEffect(() => { set(false); if (p.picture !== 'flash' || p.hint > 0) return; const t = setTimeout(() => set(true), 2300); return () => clearTimeout(t); }, [p.question.id, p.picture, p.hint]);
  return p.hint > 0 || p.result === 'right' || (p.picture === 'visible') || (p.picture === 'flash' && !gone);
}

/** the frame of a game: the play ground, the things to press, and what the round has grown so far */
export function Stage({ g, id, harvest, look, children, foot }: { g: Game; id: string; harvest: string; look?: number; children: ReactNode; foot?: ReactNode }) {
  const { p } = g, done = Math.min(p.rounds, p.round - 1 + (p.result === 'right' ? 1 : 0)), size = Math.min(30, Math.floor(300 / Math.max(1, p.rounds)));
  return (
    <div className={`gg gg-${id}`} ref={g.root} data-hint={p.hint} data-result={p.result ?? undefined} data-still={p.motion ? undefined : ''}>
      <div className="gg-play">{children}</div>
      {foot && <div className="gg-foot">{foot}</div>}
      <div className="gg-harvest" aria-hidden="true">{Array.from({ length: p.rounds }, (_, i) => <span key={i} data-got={i < done || undefined} data-new={(i === done - 1 && p.result === 'right') || undefined}>{i < done ? <Art kind={harvest} size={size} look={look ?? i} /> : null}</span>)}</div>
    </div>
  );
}
/** The number (or picture) signs. A touch picks one; it can also be carried to the `goal` of the game. */
export function Signs({ g, choices = g.p.question.choices, render, onPick = g.answer, cols, className = '', disabled, faded }: {
  g: Game; choices?: Choice[]; render?: (c: Choice) => ReactNode; onPick?: (v: string) => void; cols?: number; className?: string; disabled?: boolean; faded?: string | null;
}) {
  const off = g.p.busy || !!disabled;
  const drag = useDrag(g.root, { disabled: off, onDown: g.touch, onTap: onPick, onDrop: (id, zone) => { if (zone === 'goal') onPick(id); } });
  const pictures = choices.some((c) => c.label?.t === 'shape');
  return (
    <div role="group" className={`gg-signs ${pictures ? 'gg-cards' : ''} ${className}`} style={{ gridTemplateColumns: `repeat(${cols ?? (pictures ? 2 : choices.length)}, minmax(0, 1fr))` }}>
      {choices.map((c) => (
        <Tile key={c.value} data-choice={c.value} className="q-drag" mark={g.mark(c.value) ?? (faded === c.value ? 'tried' : undefined)} off={off} {...drag(c.value)}>
          {render ? render(c) : <LabelView label={labelOf(c)} lang={g.p.lang} digits={g.p.digits} size={38} />}
        </Tile>
      ))}
    </div>
  );
}
/** Fennok's first move when the answer is picked and nothing can be moved: one wrong sign steps back */
export const wrongOne = (p: GameStageProps): string | null => (p.hint >= 2 && p.question.choices.length > 2 ? p.question.choices.find((c) => c.value !== p.question.answer)!.value : null);
/** the big ear: Fennok says it again */
export function Ear({ g, label, glow, children }: { g: Game; label: string; glow?: boolean; children?: ReactNode }) {
  return (
    <button type="button" className="gg-ear" data-glow={glow || undefined} aria-label={label} onClick={() => { g.touch(); g.tools.replay(); }}>
      <svg viewBox="0 0 40 40" width="48" height="48" aria-hidden="true"><path d="M5 15h7l10-9v28l-10-9H5z" fill="var(--sun)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" /><path d="M28 13q6 7 0 14M33 8q10 12 0 24" fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" /></svg>
      {children}
    </button>
  );
}
export const Done = ({ g, ready, onPress }: { g: Game; ready: boolean; onPress(): void }) => (
  <button type="button" className="gg-btn gg-done" data-done="" aria-label={g.p.lang === 'ar' ? 'خلّصت' : 'Done'} disabled={!ready || g.p.busy} onPointerDown={g.touch} onClick={onPress}>
    <svg viewBox="0 0 40 40" width="46" height="46" aria-hidden="true"><path d="M7 22l9 9L34 11" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </button>
);
export const at = (x: number, y: number): CSSProperties => ({ left: `${x}%`, top: `${y}%` });
