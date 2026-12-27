/** The travel ticket: one hole punched for every question answered. No marks, no right or wrong. */
import type { ReactNode } from 'react';

export function Ticket({ holes, children, label }: { holes: number; children?: ReactNode; label: string }) {
  const n = Math.max(12, Math.ceil(holes / 6) * 6);
  return (
    <div className="pl-ticket">
      {children && <div className="pl-ticket-top">{children}</div>}
      <div className="pl-holes" role="img" aria-label={`${label}: ${holes}`}>{Array.from({ length: n }, (_, i) => <i key={i} data-in={i < holes || undefined} />)}</div>
    </div>
  );
}
