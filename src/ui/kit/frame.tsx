/** The frame of a screen, dialogs and short messages. Owner: APP (others use, not edit). */
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { create } from 'zustand';
import type { RouteName } from '../../app/routes';
import { t, type Tongue } from '../../i18n';
import { Icon, IconButton, type IconName } from './index';

export interface ScreenProps {
  name: RouteName; who: Tongue; children: ReactNode;
  title?: ReactNode; onBack?: (() => void) | undefined;
  /** at the start (after "back") and at the end of the header */
  start?: ReactNode; end?: ReactNode;
  /** stays at the bottom, near the thumb */
  foot?: ReactNode;
  /** only for the parent's pages: everything a child sees fits without scrolling */
  scroll?: boolean; className?: string;
}
/** Header, body, footer, inside the safe areas of the phone. */
export function Screen({ name, who, title, onBack, start, end, foot, scroll, className = '', children }: ScreenProps) {
  const bar = title || onBack || start || end;
  return (
    <main className={`screen ${scroll ? 'scroll' : ''} ${className}`} data-screen={name}>
      {bar && <header className="bar">
        {onBack && <IconButton label={t(who, 'app.back')} onClick={onBack}><Icon name="back" /></IconButton>}
        {start}{title ? <h1 className="bar-title">{title}</h1> : <span className="bar-title" />}{end}
      </header>}
      <div className="body">{children}</div>
      {foot && <footer className="foot">{foot}</footer>}
    </main>
  );
}

/** A real modal: focus stays inside, Escape and a touch outside close it, focus goes back where it was. Show it by rendering it. */
export function Dialog({ title, who, onClose, children, actions, className = '' }: { title: ReactNode; who: Tongue; onClose(): void; children?: ReactNode; actions?: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null), id = useId();
  useEffect(() => {
    const d = ref.current!, before = document.activeElement as HTMLElement | null;
    if (!d.open) d.showModal();
    return () => { d.close(); before?.focus?.(); };
  }, []);
  return (
    <dialog ref={ref} className={`dialog ${className}`} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="dialog-in">
        <header><h2 id={id}>{title}</h2><IconButton label={t(who, 'app.close')} onClick={onClose}><Icon name="close" /></IconButton></header>
        {children}{actions && <div className="actions">{actions}</div>}
      </div>
    </dialog>
  );
}

interface Note { text: string; icon: IconName; n: number }
const useNote = create<{ note: Note | null }>(() => ({ note: null }));
let timer: ReturnType<typeof setTimeout> | undefined;
/** a short message at the very top of the screen, so it never covers the answer */
export function toast(text: string, icon: IconName = 'check', ms = 2800): void {
  clearTimeout(timer); useNote.setState((s) => ({ note: { text, icon, n: (s.note?.n ?? 0) + 1 } })); timer = setTimeout(() => useNote.setState({ note: null }), ms);
}
export function Toasts() {
  const note = useNote((s) => s.note);
  return <div className="toasts" role="status" aria-live="polite">{note && <div key={note.n} className="toast"><Icon name={note.icon} size={26} /><span>{note.text}</span></div>}</div>;
}
