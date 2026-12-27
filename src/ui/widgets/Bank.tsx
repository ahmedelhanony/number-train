/** Building a number place by place: add one, take one, trade ten. Owner: LESSON. */
import { useEffect, useState } from 'react';
import type { Digits, Lang } from '../../types';
import type { GameStageProps } from '../../games/types';
import { placeColor } from '../../shapes/prims';
import { t } from '../../i18n';
import { Icon, digitsOf } from '../kit';
import type { Of } from './widget-types';
import { Ask, Done, who } from './parts';
import { press, useOnce } from './touch';
import { useTools } from './tools';

export const valueOf = (counts: number[]): number => counts.reduce((s, n, i) => s + n * 10 ** i, 0);
export function trade(counts: number[], i: number): number[] { return counts.map((n, k) => (k === i ? n - 10 : k === i + 1 ? n + 1 : n)); }
/** rider, wagon, train: the same three signs come back in every group of three places */
export function PlaceSign({ place, size = 18 }: { place: number; size?: number }) {
  const c = placeColor(place), k = place % 3, s = { stroke: 'var(--ink)', strokeWidth: 1.6, fill: c };
  return (
    <svg width={k === 0 ? size * 0.8 : size * 1.25} height={size} viewBox={k === 0 ? '0 0 14 18' : '0 0 24 18'} aria-hidden="true">
      {k === 0 ? <><circle cx={7} cy={5} r={3.8} {...s} /><path d="M2 17v-3a5 5 0 0 1 10 0v3z" {...s} /></> : k === 1 ? <><rect x={2} y={3} width={20} height={10} rx={2.5} {...s} /><circle cx={7} cy={15} r={2} fill="var(--ink)" /><circle cx={17} cy={15} r={2} fill="var(--ink)" /></>
        : <><path d="M2 13V6h9V2h9v11z" {...s} strokeLinejoin="round" /><circle cx={6} cy={15} r={2} fill="var(--ink)" /><circle cx={12} cy={15} r={2} fill="var(--ink)" /><circle cx={18} cy={15} r={2} fill="var(--ink)" /></>}
    </svg>
  );
}
const NAMES = ['ones', 'tens', 'hundreds'];
/** one pile of a place with its digit; used by the bank and by written sums with a picture */
export function Pile({ place, n, digits, lang, glow, digit = true, size }: { place: number; n: number; digits: Digits; lang: Lang; glow?: boolean; digit?: boolean; size?: number }) {
  return (
    <div className="q-pile" data-glow={glow ? '' : undefined} data-place={place} style={{ borderColor: placeColor(place) }}>
      <span className="q-pile-name" style={{ background: placeColor(place) }}>{t({ lang, digits, gender: 'm' }, `lesson.place.${NAMES[place % 3]}`)}</span>
      <span className="q-pile-things">{n > 20 ? <><PlaceSign place={place} size={30} /><b className="num">{digitsOf(n, digits)}</b></> : Array.from({ length: n }, (_, i) => <PlaceSign key={i} place={place} size={size ?? (n > 10 ? 14 : 18)} />)}</span>
      {digit && <b className="num" style={{ color: placeColor(place) }}>{digitsOf(n, digits)}</b>}
    </div>
  );
}
export function Bank(p: GameStageProps) {
  const q = p.question, { places } = q.widget as Of<'bank'>, tools = useTools(p.lang, q.ask), once = useOnce(p.busy, q.id), me = who(p);
  const groups = places > 4 ? Math.ceil(places / 3) : 1, [counts, set] = useState<number[]>(() => Array(places).fill(0) as number[]), [group, setGroup] = useState(groups - 1);
  const want = q.answer.padStart(places, '0').split('').reverse().map(Number), bad = [...want.keys()].reverse().find((i) => counts[i] !== want[i]) ?? 0;
  // the first hint goes to the biggest place that differs; the second one fills it
  useEffect(() => { if (p.hint > 0 && groups > 1) setGroup(Math.floor(bad / 3)); if (p.hint === 2) set((c) => c.map((n, i) => (i === bad ? want[i]! : n))); }, [p.hint]); // eslint-disable-line react-hooks/exhaustive-deps
  const change = (i: number, by: number) => { if (p.busy) return; p.onTouch(); set((c) => (c[i]! + by < 0 || c[i]! + by > 10 ? c : c.map((n, k) => (k === i ? n + by : n)))); };
  const shown = groups > 1 ? [0, 1, 2].map((k) => group * 3 + k).filter((i) => i < places) : counts.map((_, i) => i);
  const groupName = (g: number) => (g === 0 ? t(me, 'lesson.place.ones') : t(me, `lesson.group.${g}`));
  return (
    <>
      <Ask p={p} alone={false} replay={tools.replay} extra={groups > 1 ? undefined : <b className="num q-built" data-built={valueOf(counts)}>{digitsOf(valueOf(counts), p.digits)}</b>} />
      {groups > 1 && <div className="q-groups" dir="ltr" role="tablist">{Array.from({ length: groups }, (_, k) => groups - 1 - k).map((g) => (
        <button key={g} type="button" role="tab" aria-selected={g === group} {...press(() => { p.onTouch(); setGroup(g); })}><b className="num">{digitsOf([2, 1, 0].map((k) => counts[g * 3 + k]).filter((n) => n !== undefined).map((n) => String(n % 10)).join(''), p.digits)}</b><small>{groupName(g)}</small></button>))}</div>}
      <div className="qs-mid q-bank" dir="ltr">
        {[...shown].reverse().map((i) => (
          <div key={i} className="q-bank-place">
            {counts[i]! >= 10 && i < places - 1
              ? <button type="button" className="btn q-trade" data-trade={i} {...press(() => { p.onTouch(); set((c) => trade(c, i)); }, { disabled: p.busy })}>{t(me, 'lesson.trade')}</button>
              : <button type="button" className="btn" data-plus={i} aria-label={t(me, 'lesson.add-one')} disabled={p.busy || counts[i]! >= 10} {...press(() => change(i, 1), { disabled: p.busy || counts[i]! >= 10 })}><Icon name="plus" /></button>}
            <Pile place={i} n={counts[i]!} digits={p.digits} lang={p.lang} glow={p.hint > 0 && i === bad} />
            <button type="button" className="btn quiet" data-minus={i} aria-label={t(me, 'lesson.take-one')} disabled={p.busy || !counts[i]} {...press(() => change(i, -1), { disabled: p.busy || !counts[i] })}>−</button>
          </div>
        ))}
      </div>
      <div className="qs-ans"><Done p={p} ready={valueOf(counts) > 0} onPress={() => once(() => p.onAnswer(String(valueOf(counts))))} /></div>
    </>
  );
}
