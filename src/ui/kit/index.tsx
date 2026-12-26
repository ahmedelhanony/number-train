/** Small building blocks used on every screen. Owner: APP (others use, not edit). */
import './kit.css';
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { Digits, Lang } from '../../types';
import { fennok, type Pose } from '../../art';
import { PrimItems } from '../../shapes/PrimSvg';
import { player } from '../../audio/player';

export const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
/** ASCII digits to the child's digit style; thousands get their separator */
export function digitsOf(text: string | number, digits: Digits): string {
  const s = String(text).replace(/\d{4,}/g, (n) => n.replace(/\B(?=(\d{3})+$)/g, digits === 'latn' ? ',' : '\u066C'));
  return digits === 'latn' ? s : s.replace(/[0-9]/g, (d) => AR_DIGITS[+d]!);
}

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> { kind?: 'action' | 'primary' | 'quiet'; wide?: boolean }
export function Button({ kind = 'action', wide, className = '', ...p }: BtnProps) {
  return <button type="button" {...p} className={`btn ${kind === 'action' ? '' : kind} ${wide ? 'wide' : ''} ${className}`} />;
}
export function IconButton({ label, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; children: ReactNode }) {
  return <button type="button" {...p} className={`icon-btn ${p.className ?? ''}`} aria-label={label}>{children}</button>;
}

const ICONS = {
  sound: 'M4 9v6h4l5 4V5L8 9H4zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', close: 'M6 6l12 12M18 6L6 18',
  pause: 'M8 5v14M16 5v14', play: 'M8 5l11 7-11 7z', home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z',
  gear: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1', plus: 'M12 5v14M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5',
  mic: 'M12 4a3 3 0 0 1 3 3v4a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v3', trash: 'M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13', redo: 'M5 12a7 7 0 1 0 2.5-5.4M5 4v4h4', back10: 'M5 12a7 7 0 1 0 2.5-5.4M5 4v4h4M10 10v5M14 10v5', turtle: 'M5 15a7 5 0 0 1 14 0zM19 14l2-1M7 15v2M16 15v2', help: 'M9 9a3 3 0 1 1 4 2.8c-1 .5-1 1.2-1 2.2M12 17.5v.5',
} as const;
export type IconName = keyof typeof ICONS;
export function Icon({ name, size = 28 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={name === 'play' || name === 'star' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name]} /></svg>;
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
      <button type="button" className="back" aria-label={labels.erase} disabled={disabled} onClick={() => onChange(value.slice(0, -1))}><Icon name="back" /></button>
      <button type="button" disabled={disabled} onPointerDown={(e) => { e.preventDefault(); put('0'); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); put('0'); } }}>{digitsOf('0', digits)}</button>
      <button type="button" className="go" aria-label={labels.done} disabled={disabled || !value} onClick={onDone}><Icon name="check" size={34} /></button>
      {remainder && <button type="button" style={{ gridColumn: '1 / -1', fontSize: 22 }} disabled={disabled || !value || value.includes('r')} onClick={() => put('r')}>{labels.remainder}</button>}
    </div>
  );
}

/** Fennok moves his mouth with the real recording. */
export function FennokView({ pose, size = 110, lang: _lang }: { pose: Pose; size?: number; lang?: Lang }) {
  const [s, set] = useState({ mouth: 0, blink: 0, time: 0 }); const raf = useRef(0);
  const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    const t0 = performance.now(); let last = 0;
    const tick = (t: number) => { if (t - last > 50) { last = t; const m = player.level(); const e = (t - t0) % 4200; set({ mouth: m, blink: !still && e < 130 ? 1 : 0, time: still ? 0 : t - t0 }); } raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf.current);
  }, [still]);
  const out = fennok({ pose, ...s });
  return <svg viewBox={`0 0 ${out.w} ${out.h}`} width={(size * out.w) / out.h} height={size} aria-hidden="true" style={{ display: 'block', overflow: 'visible', flex: 'none' }}><PrimItems items={out.items} /></svg>;
}
export function Track({ value }: { value: number }) { return <div className="track" role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} /></div>; }
