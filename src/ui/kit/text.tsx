/** Words on screen: numbers inside a sentence always in the number font; long names shrink before they wrap. Owner: APP. */
import { useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react';
import { t, type Tongue } from '../../i18n';

/** a plain sentence with its numbers in the number font */
export function Txt({ children }: { children: string }) {
  return <>{children.split(/([0-9٠-٩][0-9٠-٩,٬]*[٪%]?)/).map((s, i) => (i % 2 ? <span key={i} className="num">{s}</span> : s))}</>;
}
export const T = ({ who, k, vars }: { who: Tongue; k: string; vars?: Record<string, string | number> }) => <Txt>{t(who, k, vars)}</Txt>;

/** shrinks from `max` to `min` px to stay on one line, then goes to a second line; never cut */
export function Fit({ children, max, min = 20, as: Tag = 'span', className = '' }: { children: ReactNode; max: number; min?: number; as?: ElementType; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const e = ref.current; if (!e) return;
    const fit = () => { e.style.whiteSpace = 'nowrap'; let size = max; e.style.fontSize = `${size}px`; while (size > min && e.scrollWidth > e.clientWidth + 1) { size = Math.max(min, size - 1); e.style.fontSize = `${size}px`; } if (e.scrollWidth > e.clientWidth + 1) e.style.whiteSpace = 'normal'; };
    fit(); const watch = new ResizeObserver(fit); if (e.parentElement) watch.observe(e.parentElement); return () => watch.disconnect();
  }, [children, max, min]);
  return <Tag ref={ref} className={`fit ${className}`}>{children}</Tag>;
}
