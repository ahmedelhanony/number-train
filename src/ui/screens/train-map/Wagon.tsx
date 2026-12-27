/** A lesson as a wagon: closed, open, passed at a round, or finished with one to three stars. Told apart by colour, sign and shape. */
import { memo } from 'react';
import type { LessonStatus } from '../../../engine';
import type { Digits } from '../../../types';
import { digitsOf } from '../../kit';
import { GOLD } from './my-train';

const STAR = 'M0 -9L2.7 -3.2L9 -2.6L4.3 1.7L5.7 8L0 4.7L-5.7 8L-4.3 1.7L-9 -2.6L-2.7 -3.2Z';
export const Wagon = memo(function Wagon({ n, status, stars, digits, paint, label, onClick }: { n: number; status: LessonStatus; stars: number; digits: Digits; paint: string; label: string; onClick(): void }) {
  const look = { done: [paint, paint === GOLD ? '#12304A' : '#FFFFFF'], tested: ['#FFFFFF', '#12304A'], open: ['var(--sunset)', '#12304A'], locked: ['#DCE7EB', '#3F5A6B'] }[status];
  return (
    <button type="button" className={`wagon ${status}`} aria-label={label} onClick={onClick}>
      <svg viewBox="0 0 76 88" aria-hidden="true" stroke="var(--ink)" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
        {status === 'done' && [18, 38, 58].map((x, i) => <path key={x} d={STAR} transform={`translate(${x} ${i === 1 ? 9.5 : 12})`} fill={i < stars ? 'var(--sun)' : 'var(--white)'} strokeWidth="1.9" />)}
        {status === 'tested' && <g transform="translate(38 11)"><circle r="10" fill="var(--ok)" /><path d="M-4.5 0.5L-1 4L5 -3.5" fill="none" stroke="#fff" strokeWidth="3" /></g>}
        {status === 'open' && <g transform="translate(38 11)"><circle r="11" fill="var(--sun)" /><path d="M-3 -5.5L5.5 0L-3 5.5Z" fill="var(--ink)" /></g>}
        {status === 'locked' && <g transform="translate(38 12)" stroke="#3F5A6B"><path d="M-4 -2V-5A4 4 0 0 1 4 -5V-2" fill="none" /><rect x="-7" y="-2" width="14" height="11" rx="2.5" fill="#DCE7EB" /></g>}
        <path d="M0 68H76" strokeWidth="4" /><path d="M8 32C8 26 12 24 18 24H58C64 24 68 26 68 32Z" fill={look[0]} /><rect x="4" y="30" width="68" height="38" rx="7" fill={look[0]} />
        {status !== 'locked' && <path d="M5.3 60H70.7" stroke={status === 'tested' ? 'var(--nile)' : 'var(--sun)'} strokeWidth="4" strokeLinecap="butt" />}
        {[20, 56].map((x) => <g key={x}><circle cx={x} cy="73" r="8.5" fill="#7C95A3" /><circle cx={x} cy="73" r="2.5" fill="var(--white)" strokeWidth="1.5" /></g>)}
        <text x="38" y="47" textAnchor="middle" dominantBaseline="central" fontFamily="var(--num)" fontWeight="700" fontSize="30" fill={look[1]} stroke="none">{digitsOf(n, digits)}</text>
      </svg>
    </button>
  );
});
