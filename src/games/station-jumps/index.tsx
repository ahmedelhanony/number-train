/** Station jumps: the train reaches the answer by jumps of 1000, 100, 10, 5 and 1. */
import { useState } from 'react';
import type { GameDef, GameStageProps } from '../types';
import type { ShapeStates } from '../../shapes/states';
import { AnswerArea } from '../../ui/widgets/AnswerArea';
import { Ask } from '../../ui/widgets/parts';
import { engine } from '../../art';
import { PrimItems } from '../../shapes/PrimSvg';
import { binary } from '../_shared-a/math';
import { Board, Go, Key, useFirstMove, useGame } from '../_shared-a/kit';

export interface Trip { start: number; sizes: number[]; back: boolean; on: boolean; count: boolean; lo: number; hi: number; first: number }
/** where the train starts, which jumps it has, and whether the answer is the place or the number of jumps */
export function trip(q: GameStageProps['question']): Trip | null {
  const b = binary(q.prompt), tokens = q.show.tokens ?? [];
  const line = q.show.shape?.shape === 'line' ? (q.show.shape.state as ShapeStates['line']) : null;
  const upTo = (limit: number) => [1000, 100, 10, 5, 1].filter((s) => s <= Math.max(1, limit) && !(s === 5 && limit >= 1000));
  const round = (n: number) => { const u = n <= 20 ? 10 : n <= 100 ? 20 : 10 ** (String(n).length - 1); return Math.max(10, Math.ceil(n / u) * u); };
  const sum = b ?? binary(tokens.slice(0, 3).join(''));
  if (q.type === 'number-pattern') {
    const known = tokens.filter((t) => /^\d+$/.test(t)).map(Number); if (known.length < 2) return null;
    const step = known.at(-1)! - known.at(-2)!, size = Math.abs(step) || 1, start = known.at(-1)!;
    return { start, sizes: [...new Set([...upTo(size), size])].sort((x, y) => y - x), back: step < 0, on: step > 0, count: false, lo: Math.max(0, Math.min(known[0]!, start - 3 * size)), hi: start + 3 * size, first: step };
  }
  if (sum?.op === '+' || sum?.op === '-') {
    const { a, op } = sum, n = sum.b, top = op === '+' ? a + n : a, low = op === '+' ? a : Math.max(0, a - n), pad = Math.max(2, Math.round((top - low) / 5));
    const sizes = upTo(n), lo = top <= 20 ? 0 : Math.max(0, low - pad), hi = top <= 20 ? round(top) : top + pad;
    return { start: a, sizes, back: true, on: true, count: false, lo, hi, first: (op === '+' ? 1 : -1) * (sizes.find((s) => s <= n) ?? 1) };
  }
  if (sum?.op === '*') return { start: 0, sizes: [...new Set([sum.b, 1])], back: true, on: true, count: false, lo: 0, hi: round(sum.a * sum.b), first: sum.b };
  if (sum?.op === '/') return sum.b > 0 && sum.a % sum.b === 0 ? { start: sum.a, sizes: [sum.b], back: true, on: true, count: true, lo: 0, hi: round(sum.a), first: -sum.b } : null;
  if (line) { const span = line.to - line.from; return { start: line.from, sizes: upTo(span).slice(0, 4), back: true, on: true, count: false, lo: line.from, hi: line.to, first: upTo(span)[0]! }; }
  return null;
}

function Line({ p, trip: t, stops }: { p: GameStageProps; trip: Trip; stops: number[] }) {
  const g = useGame(p, 'station-jumps'), at = stops.at(-1)!, lo = Math.min(t.lo, ...stops), hi = Math.max(t.hi, ...stops);
  const x = (v: number) => 24 + ((v - lo) / Math.max(1, hi - lo)) * 312, Y = 150;
  const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 100000, 1000000].find((s) => (hi - lo) / s <= 20) ?? 1000000;
  const ticks = Array.from({ length: Math.floor(hi / step) - Math.ceil(lo / step) + 1 }, (_, i) => (Math.ceil(lo / step) + i) * step);
  const labels = p.picture === 'visible' || p.hint > 0 ? ticks.filter((v) => (ticks.length <= 11 && String(hi).length < 4) || v % (step * 5) === 0) : [];
  const near = (v: number) => Math.abs(x(v) - x(at)) < 34;
  return (
    <svg className="ga-line" viewBox="0 0 360 196" data-at={at} role="img" aria-label={g.d(at)}>
      {stops.slice(1).map((to, i) => { const a = x(stops[i]!), b = x(to), h = Math.min(70, 18 + Math.abs(b - a) * 0.6); return (
        <g key={i}><path className="ga-pop" d={`M${a} ${Y - 6}Q${(a + b) / 2} ${Y - 6 - h * 2} ${b} ${Y - 6}`} fill="none" stroke={to > stops[i]! ? 'var(--nile)' : 'var(--try-again)'} strokeWidth={3} />
          {i >= stops.length - 5 && <text className="num" x={(a + b) / 2} y={Y - 12 - h} textAnchor="middle" fontSize={17} direction="ltr">{`${to > stops[i]! ? '+' : '−'}${g.d(Math.abs(to - stops[i]!))}`}</text>}</g>
      ); })}
      <path d={`M8 ${Y}H352`} stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" />
      {ticks.map((v) => <path key={v} d={`M${x(v)} ${Y - 6}v12`} stroke="var(--ink)" strokeWidth={2} />)}
      {labels.filter((v) => !near(v)).map((v) => <text key={v} className="num" x={x(v)} y={Y + 30} textAnchor="middle" fontSize={17}>{g.d(v)}</text>)}
      <g transform={`translate(${x(at) - 20} ${Y - 2}) scale(0.44)`} style={{ transition: 'transform 250ms' }}><g transform="translate(90 0) scale(-1 1)"><PrimItems items={engine()} /></g></g>
      <rect x={x(at) - 28} y={Y + 12} width={56} height={30} rx={8} fill="var(--sun)" stroke="var(--ink)" strokeWidth={2} />
      <text className="num" x={x(at)} y={Y + 34} textAnchor="middle" fontSize={22}>{g.d(at)}</text>
    </svg>
  );
}

function Jumps({ p, t }: { p: GameStageProps; t: Trip }) {
  const g = useGame(p, 'station-jumps'), [stops, set] = useState<number[]>([t.start]), at = stops.at(-1)!;
  const jump = (by: number) => g.move(() => { if (at + by >= 0) set((s) => [...s, at + by]); });
  useFirstMove(p, () => set([t.start, Math.max(0, t.start + t.first)]));
  const value = t.count ? stops.length - 1 : at, moved = stops.length > 1;
  const row = (sign: 1 | -1) => (
    <div className="ga-jumps">{t.sizes.map((s) => <Key key={s} p={p} className={p.hint > 0 && sign * s === t.first ? 'ga-glow' : ''} data-jump={sign * s} data-back={sign < 0 ? '' : undefined} onPress={() => jump(sign * s)}><bdi>{sign > 0 ? '+' : '−'}{g.d(s)}</bdi></Key>)}</div>
  );
  return (
    <Board p={p} name="station-jumps">
      <Ask p={p} alone={false} replay={g.tools.replay} />
      <div className="qs-mid"><Line p={p} trip={t} stops={stops} />{t.count && <div className="ga-total" data-count={value}>{g.word('jumps')} {g.d(value)}</div>}</div>
      {t.on && !t.count && row(1)}
      {t.back && row(-1)}
      <div className="ga-row">
        <Key p={p} data-undo="" aria-label={g.word('undo')} disabled={!moved} onPress={() => g.move(() => set((s) => s.slice(0, -1)))}>↶</Key>
        <Go p={p} ready={moved} onPress={() => g.answer(String(value))} />
      </div>
    </Board>
  );
}
function Stage(p: GameStageProps) {
  const t = trip(p.question), [typed, setTyped] = useState('');
  const g = useGame(p, 'station-jumps');
  if (t) return <Jumps p={p} t={t} />;
  return (
    <Board p={p} name="station-jumps" arc={false}>
      <Ask p={p} alone replay={g.tools.replay} values={typed ? [typed] : undefined} />
      <div className="qs-ans"><AnswerArea {...p} onValue={setTyped} /></div>
    </Board>
  );
}
export default { id: 'station-jumps', Stage, instruction: 'game.station-jumps', demo: ['[data-jump]', '[data-done]'] } satisfies GameDef;
