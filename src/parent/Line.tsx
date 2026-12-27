/** The 36 stations on four tracks: where he got on, where the train is, and the stations to visit again. */
import { useState } from 'react';
import { placeOf } from '../app/words';
import { t, type Tongue } from '../i18n';
import { worldOf, type World } from '../types';
import { digitsOf, Txt } from '../ui/kit';
import type { Station } from './model';

const WORLDS: World[] = ['garden', 'add-subtract', 'multiply', 'divide'];
function Dot({ s }: { s: Pick<Station, 'mark' | 'start'> }) {
  return (
    <svg viewBox="0 0 24 40" width="24" height="40" aria-hidden="true">
      {s.start && <path d="M9 13V2h11l-3 3.5 3 3.5H9" fill="#FFC93C" stroke="#12304A" strokeWidth="1.8" strokeLinejoin="round" />}
      {s.mark === 'return' ? <path d="M12 16L22 33H2Z" fill="#F2703D" stroke="#12304A" strokeWidth="2.4" strokeLinejoin="round" />
        : s.mark === 'now' ? <><circle cx="12" cy="25" r="10.5" fill="#FFC93C" stroke="#12304A" strokeWidth="2.6" /><circle cx="12" cy="25" r="4" fill="#12304A" /></>
          : <circle cx="12" cy="25" r="8.5" fill={s.mark === 'passed' ? '#0B5C8A' : '#FFFFFF'} stroke="#12304A" strokeWidth="2.4" />}
      {s.mark === 'passed' && <path d="M8 25l3 3 5-6" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />}
    </svg>
  );
}
export function Line({ who, stations }: { who: Tongue; stations: Station[] }) {
  const here = stations.find((s) => s.mark === 'now') ?? stations.find((s) => s.start) ?? stations[0]!;
  const [picked, pick] = useState<string | null>(null), shown = stations.find((s) => s.id === picked) ?? here;
  const place = placeOf(who, shown.id), words = (s: Station) => [s.mark === 'now' ? t(who, 'parent.now') : s.mark === 'passed' ? t(who, 'parent.passed') : s.mark === 'return' ? t(who, 'parent.return') : '', s.start ? t(who, 'parent.start') : ''].filter(Boolean).join(' | ');
  return (
    <>
      {WORLDS.map((w) => <div key={w} className="pa-track"><h3>{t(who, `parent.world.${w}`)}</h3><div>{stations.filter((s) => worldOf(s.id) === w).map((s) => (
        <button key={s.id} type="button" data-station={s.id} data-mark={s.mark} data-start={s.start || undefined} aria-pressed={s.id === shown.id} aria-label={`${digitsOf(s.n, who.digits)} ${placeOf(who, s.id).place} ${words(s)}`} onClick={() => pick(s.id)}><Dot s={s} /></button>
      ))}</div></div>)}
      <p className="pa-shown" aria-live="polite"><b><Txt>{`${digitsOf(shown.n, who.digits)}. ${place.place}`}</Txt></b><span><Txt>{place.topic}</Txt></span>{words(shown) && <small>{words(shown).replace(' | ', who.lang === 'ar' ? '، ' : ', ')}</small>}</p>
      <ul className="pa-key">
        <li><Dot s={{ mark: 'now', start: false }} />{t(who, 'parent.now')}</li><li><Dot s={{ mark: 'ahead', start: true }} />{t(who, 'parent.start')}</li>
        <li><Dot s={{ mark: 'passed', start: false }} />{t(who, 'parent.passed')}</li><li><Dot s={{ mark: 'return', start: false }} />{t(who, 'parent.return')}</li>
      </ul>
    </>
  );
}
