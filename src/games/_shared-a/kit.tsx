/** Pieces the games of group A share: the frame with its round story, drawings, buttons, one answer at a time. */
import '../../ui/widgets/widgets.css';
import './a.css';
import { useEffect, useState, type ReactNode } from 'react';
import type { GameStageProps } from '../types';
import { engine, rider, wagonBody } from '../../art';
import { PrimItems } from '../../shapes/PrimSvg';
import { say } from '../../content/voice';
import { t } from '../../i18n';
import { Icon, digitsOf } from '../../ui/kit';
import { press, useOnce } from '../../ui/widgets/touch';
import { useTools } from '../../ui/widgets/tools';
import { who } from '../../ui/widgets/parts';

export function useGame(p: GameStageProps) {
  const q = p.question, once = useOnce(p.busy, q.id), tools = useTools(p.lang, q.ask), me = who(p);
  return {
    q, me, tools,
    answer: (v: string) => once(() => p.onAnswer(v)),
    /** a move: counted as a touch, refused while a reaction plays */
    move: (f: () => void) => { if (p.busy) return; p.onTouch(); f(); },
    d: (n: number | string) => digitsOf(n, p.digits),
    word: (key: string, vars?: Record<string, string | number>) => t(me, `games.a.${key}`, vars),
    line: (id: string) => tools.say(say(id, p.gender)),
  };
}
export type Game = ReturnType<typeof useGame>;

/** Fennok's first move is made once, when the second hint comes. */
export function useFirstMove(p: GameStageProps, move: () => void) {
  useEffect(() => { if (p.hint === 2) move(); }, [p.hint, p.question.id]); // eslint-disable-line react-hooks/exhaustive-deps
}
/** A short shake for a move that does not fit; the thing stays where it was. */
export function useShake(): [string | null, (id: string) => void] {
  const [id, set] = useState<string | null>(null);
  useEffect(() => { if (!id) return; const timer = setTimeout(() => set(null), 450); return () => clearTimeout(timer); }, [id]);
  return [id, set];
}

export function Board({ p, name, children, arc = true }: { p: GameStageProps; name: string; children: ReactNode; arc?: boolean }) {
  const tools = useTools(p.lang, p.question.ask);
  // the finish line, once, when the last question of the round is solved
  useEffect(() => { if (p.result === 'right' && p.rounds > 1 && p.round >= p.rounds) tools.say(say(`game.${name}.done`, p.gender)); }, [p.result]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className={`qs ga ga-${name}`} data-still={p.motion ? undefined : ''}>{arc && p.rounds > 1 && <Arc p={p} kind={name} />}{children}</div>;
}
/** The story of the round: one more thing built for every question solved, and the train leaves when all are there. */
function Arc({ p, kind }: { p: GameStageProps; kind: string }) {
  const done = Math.min(p.rounds, p.round - 1 + (p.result === 'right' ? 1 : 0)), n = Math.min(p.rounds, 15), filled = Math.round((done * n) / p.rounds);
  return (
    <div className="ga-arc" data-kind={kind} data-full={filled >= n || undefined} dir="ltr" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <i key={i} data-on={i < filled || undefined} />)}
      <Engine size={26} />
    </div>
  );
}
export const Rider = ({ look = 0, size = 32, sit = true }: { look?: number; size?: number; sit?: boolean }) => (
  <svg className="ga-rider" viewBox="-13 -33 26 34" width={(size * 26) / 34} height={size} aria-hidden="true"><PrimItems items={rider(look, { sit })} /></svg>
);
/** looks to the right, the way the little trains drive */
export const Engine = ({ size = 48 }: { size?: number }) => (
  <svg viewBox="0 -104 92 106" width={(size * 92) / 106} height={size} aria-hidden="true" style={{ display: 'block', flex: 'none' }}><g transform="translate(90 0) scale(-1 1)"><PrimItems items={engine()} /></g></svg>
);
export function Wagon({ size = 48, seats = 4 }: { size?: number; seats?: number }) {
  const w = wagonBody(seats);
  return <svg viewBox={`0 -104 ${w.w} 106`} width={(size * w.w) / 106} height={size} aria-hidden="true" style={{ display: 'block', flex: 'none' }}><PrimItems items={w.items} /></svg>;
}
export function Go({ p, ready = true, onPress, children }: { p: GameStageProps; ready?: boolean; onPress(): void; children?: ReactNode }) {
  const off = !ready || p.busy;
  return <button type="button" className="btn ga-go" data-done="" data-mark={p.result ?? undefined} aria-label={t(who(p), 'games.a.go')} disabled={off} {...press(onPress, { onDown: p.onTouch, disabled: off })}><Icon name={p.result === 'wrong' ? 'redo' : 'check'} size={32} />{children}</button>;
}
export function Key({ p, onPress, disabled, className = '', children, ...rest }: { p: GameStageProps; onPress(): void; disabled?: boolean; className?: string; children: ReactNode; [data: `data-${string}`]: string | number | boolean | undefined; 'aria-label'?: string }) {
  const off = !!disabled || p.busy;
  return <button type="button" className={`ga-key ${className}`} disabled={off} {...press(onPress, { onDown: p.onTouch, disabled: off })} {...rest}>{children}</button>;
}
