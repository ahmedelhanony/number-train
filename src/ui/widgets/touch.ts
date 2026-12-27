/** Touch for all widgets: one answer at a time, forgiving presses, dragging that never scrolls the page. Owner: LESSON. */
import { useCallback, useEffect, useRef, type MouseEvent, type PointerEvent, type RefObject } from 'react';

type El = HTMLElement | SVGElement;
const handled = new WeakMap<Element, number>();
const byKeyboard = (e: MouseEvent<El>) => performance.now() - (handled.get(e.currentTarget) ?? -1e9) > 700;

/** The browser sends a click after every touch, to whatever stands there by then. A press that changed the screen must not press the new thing too. */
function swallowClick() {
  if (typeof window === 'undefined') return;
  const eat = (e: Event) => { if ((e as unknown as MouseEvent).detail !== 0) { e.stopPropagation(); e.preventDefault(); } off(); }, off = () => { window.removeEventListener('click', eat, true); clearTimeout(timer); }, timer = setTimeout(off, 350);
  window.addEventListener('click', eat, true);
}

/** Lets one answer through. Fast taps and a second finger wait until the question is open again. */
export function useOnce(busy: boolean, key: string): (run: () => void) => void {
  const sent = useRef(false), closed = useRef(busy); closed.current = busy;
  useEffect(() => { sent.current = false; }, [busy, key]);
  return useCallback((run) => {
    if (sent.current || closed.current) return;
    sent.current = true;
    setTimeout(() => { if (!closed.current) sent.current = false; }, 600);
    run();
  }, []);
}

/** Handlers of a button. A small slide of the finger still counts; a click without a pointer comes from the keyboard. */
export function press(run: () => void, { onDown, disabled }: { onDown?: (() => void) | undefined; disabled?: boolean | undefined } = {}) {
  return {
    onPointerDown(e: PointerEvent<El>) { if (disabled || e.button > 0) return; e.currentTarget.dataset.down = String(e.pointerId); e.currentTarget.setPointerCapture?.(e.pointerId); onDown?.(); },
    onPointerUp(e: PointerEvent<El>) {
      const el = e.currentTarget; if (disabled || el.dataset.down !== String(e.pointerId)) return;
      delete el.dataset.down; handled.set(el, performance.now());
      const r = el.getBoundingClientRect(), s = 22;
      if (e.clientX >= r.left - s && e.clientX <= r.right + s && e.clientY >= r.top - s && e.clientY <= r.bottom + s) { swallowClick(); run(); }
    },
    onPointerCancel(e: PointerEvent<El>) { delete e.currentTarget.dataset.down; },
    onClick(e: MouseEvent<El>) { if (!disabled && byKeyboard(e)) { onDown?.(); run(); } },
  };
}

export interface DragOptions {
  disabled: boolean;
  onDown(): void;
  /** touched without dragging, or chosen with the keyboard */
  onTap(id: string): void;
  /** `zone` is the data-drop of the nearest place under the finger */
  onDrop(id: string, zone: string): void;
}
/** `bind(id)` gives the handlers of a thing that can be dragged onto any [data-drop] inside `root`. */
export function useDrag(root: RefObject<HTMLElement | null>, options: DragOptions) {
  const o = useRef(options); o.current = options;
  const live = useRef<{ id: string; el: HTMLElement; pointer: number; x: number; y: number; moved: boolean; over: Element | null } | null>(null);
  const zoneAt = (x: number, y: number): Element | null => {
    let best: Element | null = null, near = 46;
    root.current?.querySelectorAll('[data-drop]').forEach((z) => {
      const r = z.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      if (d < near) { near = d; best = z; }
    });
    return best;
  };
  const end = (e: PointerEvent<HTMLElement>, drop: boolean) => {
    const l = live.current; if (!l || l.pointer !== e.pointerId) return;
    live.current = null; handled.set(l.el, performance.now());
    delete l.el.dataset.dragging; l.over?.removeAttribute('data-over');
    const zone = l.moved ? zoneAt(e.clientX, e.clientY)?.getAttribute('data-drop') : null;
    l.el.style.transform = '';
    if (!drop) return; swallowClick();
    if (!l.moved) o.current.onTap(l.id); else if (zone) o.current.onDrop(l.id, zone);
  };
  return (id: string) => ({
    'data-drag': id,
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (live.current && !live.current.el.isConnected) live.current = null;
      if (o.current.disabled || live.current || e.button > 0) return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      live.current = { id, el: e.currentTarget, pointer: e.pointerId, x: e.clientX, y: e.clientY, moved: false, over: null };
      o.current.onDown();
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const l = live.current; if (!l || l.pointer !== e.pointerId) return;
      const dx = e.clientX - l.x, dy = e.clientY - l.y;
      if (!l.moved && Math.hypot(dx, dy) < 9) return;
      l.moved = true; l.el.dataset.dragging = ''; l.el.style.transform = `translate(${dx}px, ${dy}px)`;
      const z = zoneAt(e.clientX, e.clientY);
      if (z !== l.over) { l.over?.removeAttribute('data-over'); z?.setAttribute('data-over', ''); l.over = z; }
    },
    onPointerUp(e: PointerEvent<HTMLElement>) { end(e, true); },
    onPointerCancel(e: PointerEvent<HTMLElement>) { end(e, false); },
    onClick(e: MouseEvent<HTMLElement>) { if (!o.current.disabled && byKeyboard(e)) { o.current.onDown(); o.current.onTap(id); } },
  });
}
