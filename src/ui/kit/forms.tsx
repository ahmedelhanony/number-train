/** Choices, switches, a file from the phone. Owner: APP (others use, not edit). */
import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { expectAway, isBack } from '../../app/phone';
import { Button, Icon, type IconName } from './index';

export interface PickItem<V> { value: V; label: string; face?: ReactNode; disabled?: boolean }
/** one of several; arrow keys move, as in every radio group */
export function Pick<V extends string | number>({ label, items, value, onPick, className = '', cols }: { label: string; items: PickItem<V>[]; value: V | null; onPick(v: V): void; className?: string; cols?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!step) return;
    e.preventDefault(); const all = [...ref.current!.querySelectorAll<HTMLButtonElement>('[role=radio]:not(:disabled)')], i = all.indexOf(document.activeElement as HTMLButtonElement);
    all[(i + step + all.length) % all.length]?.focus();
  };
  const first = items.find((i) => i.value === value) ?? items.find((i) => !i.disabled);
  return (
    <div ref={ref} role="radiogroup" aria-label={label} className={`pick ${className}`} style={cols ? { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } : undefined} onKeyDown={move}>
      {items.map((i) => (
        <button key={i.value} type="button" role="radio" aria-checked={i.value === value} aria-label={i.face ? i.label : undefined} disabled={i.disabled} tabIndex={i === first ? 0 : -1} onClick={() => onPick(i.value)}>{i.face ?? i.label}</button>
      ))}
    </div>
  );
}
export function Switch({ label, hint, on, onChange }: { label: string; hint?: ReactNode; on: boolean; onChange(on: boolean): void }) {
  const id = useId();
  return (
    <button type="button" role="switch" aria-checked={on} aria-describedby={hint ? id : undefined} className="switch" onClick={() => onChange(!on)}>
      <span><b>{label}</b>{hint && <small id={id}>{hint}</small>}</span><i aria-hidden="true"><Icon name={on ? 'check' : 'close'} size={20} /></i>
    </button>
  );
}
export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children(id: string): ReactNode }) {
  const id = useId();
  return <div className="field"><label htmlFor={id}>{label}</label>{children(id)}{hint && <small>{hint}</small>}</div>;
}
/** opens the phone's file list; the parent's pages stay open while the phone shows it */
export function FileButton({ children, accept, icon, onFile, kind = 'quiet', wide, plain }: { children: ReactNode; accept: string; icon: IconName; onFile(f: File): void; kind?: 'action' | 'primary' | 'quiet'; wide?: boolean; /** only words, for something that is rarely needed */ plain?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <input ref={ref} type="file" accept={accept} hidden onChange={(e) => { isBack(); const f = e.target.files?.[0]; e.target.value = ''; if (f) onFile(f); }} />
      {plain ? <button type="button" className="text-btn" onClick={() => { expectAway(); ref.current?.click(); }}>{children}</button> : <Button kind={kind} wide={wide} onClick={() => { expectAway(); ref.current?.click(); }}><Icon name={icon} />{children}</Button>}
    </>
  );
}
