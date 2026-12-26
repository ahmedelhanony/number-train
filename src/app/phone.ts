/** What the phone itself does: net on or off, turned sideways, in the background, fonts, the back button. Owner: APP. */
import { useSyncExternalStore } from 'react';
import { useApp } from './store';

const watch = (target: EventTarget, kinds: string[]) => (f: () => void) => { kinds.forEach((k) => target.addEventListener(k, f)); return () => kinds.forEach((k) => target.removeEventListener(k, f)); };
const net = typeof window === 'undefined' ? () => () => undefined : watch(window, ['online', 'offline']);
export const useOnline = (): boolean => useSyncExternalStore(net, () => navigator.onLine);

/** a phone lying on its side; an open keyboard also makes the window low, so a text field in use does not count */
function sideways(): boolean {
  const low = matchMedia('(orientation: landscape) and (max-height: 500px) and (pointer: coarse)').matches, el = document.activeElement;
  return low && !(el instanceof HTMLInputElement && screen.height > screen.width);
}
const turn = typeof window === 'undefined' ? () => () => undefined : watch(window, ['resize', 'orientationchange']);
export const useSideways = (): boolean => useSyncExternalStore(turn, sideways);

/** the letters are there before the first words are drawn, so nothing jumps */
export async function fontsReady(ms = 2500): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  const all = ['700 24px "Baloo Bhaijaan 2"', '600 20px Cairo', '800 20px Cairo', '700 24px "Baloo 2"', '600 20px Nunito'].map((f) => document.fonts.load(f, 'أ1A٣'));
  await Promise.race([Promise.allSettled(all), new Promise((r) => setTimeout(r, ms))]);
}

let away = 0;
/** the app itself sends the parent to the phone's file list or share sheet: that is not "leaving" */
export const expectAway = (): void => { away = Date.now() + 300_000; };
export const isBack = (): void => { away = 0; };
/** the parent's pages close when the app goes to the background */
export function closeParentWhenHidden(): () => void {
  const hidden = () => { if (document.visibilityState === 'hidden' && Date.now() > away && useApp.getState().parentOpen) useApp.getState().openParent(false); };
  document.addEventListener('visibilitychange', hidden); return () => document.removeEventListener('visibilitychange', hidden);
}
/** the back button of the phone goes one screen back instead of closing the app */
export function useBackButton(): () => void {
  const hold = () => history.pushState({ app: 1 }, '');
  const pop = () => { const { history: h, back } = useApp.getState(); if (h.length) { back(); hold(); } else history.back(); };
  const first = () => { hold(); removeEventListener('click', first, true); };
  addEventListener('click', first, true); addEventListener('popstate', pop);
  return () => { removeEventListener('click', first, true); removeEventListener('popstate', pop); };
}
