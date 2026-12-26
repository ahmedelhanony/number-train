/** Small building blocks used on every screen. Owner: APP (others use, not edit). */
import './kit.css';
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { Digits, Lang } from '../../types';
import { fennok, type Pose } from '../../art';
import { PrimItems } from '../../shapes/PrimSvg';
import { player } from '../../audio/player';
export * from './text';
export * from './frame';
export * from './forms';
export * from './art';

export const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
/** ASCII digits to the child's digit style; thousands get their separator */
export function digitsOf(text: string | number, digits: Digits): string {
  const s = String(text).replace(/\d{4,}/g, (n) => n.replace(/\B(?=(\d{3})+$)/g, digits === 'latn' ? ',' : '\u066C'));
  return digits === 'latn' ? s : s.replace(/[0-9]/g, (d) => AR_DIGITS[+d]!);
}

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> { kind?: 'action' | 'primary' | 'quiet' | 'danger'; wide?: boolean | undefined; /** cut like a train ticket: the one main button of a screen */ ticket?: boolean }
export function Button({ kind = 'action', wide, ticket, className = '', ...p }: BtnProps) {
  return <button type="button" {...p} className={`btn ${kind === 'action' ? '' : kind} ${wide ? 'wide' : ''} ${ticket ? 'ticket' : ''} ${className}`} />;
}
export function IconButton({ label, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; children: ReactNode }) {
  return <button type="button" {...p} className={`icon-btn ${p.className ?? ''}`} aria-label={label}>{children}</button>;
}

const ICONS = {
  sound: 'M4 9v6h4l5 4V5L8 9H4zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', close: 'M6 6l12 12M18 6L6 18',
  pause: 'M8 5v14M16 5v14', play: 'M8 5l11 7-11 7z', home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z',
  gear: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1', plus: 'M12 5v14M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5',
  mic: 'M12 4a3 3 0 0 1 3 3v4a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v3', trash: 'M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13', redo: 'M5 12a7 7 0 1 0 2.5-5.4M5 4v4h4', back10: 'M5 12a7 7 0 1 0 2.5-5.4M5 4v4h4M10 10v5M14 10v5', turtle: 'M5 15a7 5 0 0 1 14 0zM19 14l2-1M7 15v2M16 15v2', help: 'M9 9a3 3 0 1 1 4 2.8c-1 .5-1 1.2-1 2.2M12 17.5v.5',
  erase: 'M9 5h11v14H9l-6-7zM12 9.5l5 5M17 9.5l-5 5', minus: 'M5 12h14', list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01', pencil: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', share: 'M12 15V4M8 7.5L12 4l4 3.5M6 11v8h12v-8', save: 'M12 4v11M8 11.5l4 3.5 4-3.5M5 19h14', file: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
  ticket: 'M3 7h18v3.5a1.7 1.7 0 0 0 0 3V17H3v-3.5a1.7 1.7 0 0 0 0-3zM14.5 9.5v1M14.5 13.5v1', wagon: 'M3 6h18v10H3zM7 9.5h3v3H7zM14 9.5h3v3h-3zM7 19.2v-.1M17 19.2v-.1', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4',
  flower: 'M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM12 9.5c-2-3-1.5-6 0-6s2 3 0 6zM12 14.5c-2 3-1.5 6 0 6s2-3 0-6zM9.5 12c-3-2-6-1.5-6 0s3 2 6 0zM14.5 12c3-2 6-1.5 6 0s-3 2-6 0z', brush: 'M19 4l-8.5 8.5M9 13a3.5 3.5 0 0 1 2 4c-.5 2.5-4 3-7 2.5 1.5-1 1.300-2.5 1.800-4A3 3 0 0 1 9 13z', key: 'M8 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM11 12.5L19.5 4M16 7.5l2.5 2.5',
  adult: 'M12 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM5 20.5c0-4.5 3-7 7-7s7 2.5 7 7', medal: 'M12 10a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM8.5 11L5.5 4h4l2.5 6 2.5-6h4l-3 7', film: 'M4 6h16v12H4zM8 6v12M16 6v12M4 10h4M4 14h4M16 10h4M16 14h4', turn: 'M8 3h8v13H8zM4 17a9 4.5 0 0 0 14 2.5M18.5 23l-.3-3.600-3.600.2', net: 'M3 9a14 14 0 0 1 18 0M6.5 13a9 9 0 0 1 11 0M10 17a4 4 0 0 1 4 0M4 4l16 16', shut: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM5 19L19 5',
} as const;
export type IconName = keyof typeof ICONS;
/** "back" and "next" follow the reading direction */
export function Icon({ name, size = 28 }: { name: IconName; size?: number }) {
  return <svg className={name === 'back' || name === 'next' ? 'flip' : undefined} width={size} height={size} viewBox="0 0 24 24" fill={name === 'play' || name === 'star' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name]} /></svg>;
}

/** The only way an equation is shown. ١٢٣ runs right to left, 123 left to right; every token is its own element. */
export function Equation({ tokens, digits, glow = [], values = [], size }: { tokens: string[]; digits: Digits; glow?: number[]; /** what the child typed in each "?" */ values?: string[]; size?: number }) {
  let q = 0;
  const show = (t: string) => (/\d/.test(t) ? digitsOf(t, digits) : { '*': '×', '/': '÷', '-': '−' }[t] ?? t);
  return (
    <span className="equation" dir={digits === 'arab' ? 'rtl' : 'ltr'} style={size ? { fontSize: size } : undefined}>
      {tokens.map((t, i) => {
        if (t === '?') { const v = values[q++] ?? ''; return <span key={i} className={`slot ${v ? 'full' : ''}`}>{v ? show(v) : ' '}</span>; }
        return <span key={i} className={glow.includes(i) ? 'glow' : undefined}>{show(t)}</span>;
      })}
    </span>
  );
}

/** Phone order in every variant; only the drawing of the digits changes. */
export function NumPad({ digits, value, maxLen, onChange, onDone, remainder, disabled, labels }: {
  digits: Digits; value: string; maxLen: number; onChange(v: string): void; onDone(): void; remainder?: boolean; disabled?: boolean; labels: { erase: string; done: string; remainder: string };
}) {
  const put = (k: string) => { if (disabled) return; if (k === 'r') { if (value && !value.includes('r')) onChange(value + 'r'); return; } if (value.replace('r', '').length < maxLen) onChange(value + k); };
  return (
    <div className="pad" role="group">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((k) => <button key={k} type="button" disabled={disabled} onPointerDown={(e) => { e.preventDefault(); put(k); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); put(k); } }}>{digitsOf(k, digits)}</button>)}
      <button type="button" className="back" aria-label={labels.erase} disabled={disabled} onClick={() => onChange(value.slice(0, -1))}><Icon name="erase" /></button>
      <button type="button" disabled={disabled} onPointerDown={(e) => { e.preventDefault(); put('0'); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); put('0'); } }}>{digitsOf('0', digits)}</button>
      <button type="button" className="go" aria-label={labels.done} disabled={disabled || !value} onClick={onDone}><Icon name="check" size={34} /></button>
      {remainder && <button type="button" style={{ gridColumn: '1 / -1', fontSize: 22 }} disabled={disabled || !value || value.includes('r')} onClick={() => put('r')}>{labels.remainder}</button>}
    </div>
  );
}

/** Fennok moves his mouth with the real recording. */
export function FennokView({ pose, size = 110, lang: _lang, quiet }: { pose: Pose; size?: number; lang?: Lang; /** no breathing and blinking while a question is open; his mouth still speaks */ quiet?: boolean }) {
  const [s, set] = useState({ mouth: 0, blink: 0, time: 0 }); const raf = useRef(0);
  const still = quiet || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const t0 = performance.now(); let last = 0;
    const tick = (t: number) => { if (t - last > (player.speaking ? 50 : 100)) { last = t; const mouth = player.level(), e = (t - t0) % 4200, blink = !still && e < 130 ? 1 : 0, time = still ? 0 : t - t0; set((o) => (o.mouth === mouth && o.blink === blink && o.time === time ? o : { mouth, blink, time })); } raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf.current);
  }, [still]);
  const out = fennok({ pose, ...s });
  return <svg viewBox={`0 0 ${out.w} ${out.h}`} width={(size * out.w) / out.h} height={size} aria-hidden="true" style={{ display: 'block', overflow: 'visible', flex: 'none' }}><PrimItems items={out.items} /></svg>;
}
export function Track({ value }: { value: number }) { return <div className="track" role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} /></div>; }
