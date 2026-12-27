/** Root: loads what is saved, shows the current screen in the right language, direction and world. Owner: APP. */
import { Component, startTransition, Suspense, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import type { ChildState, Lang } from '../types';
import { worldOf } from '../types';
import { SCREENS } from '../ui/screens';
import Problem from '../ui/screens/problem';
import { Pic, toast, Toasts } from '../ui/kit';
import { engine } from '../art';
import { t } from '../i18n';
import { closeParentWhenHidden, fontsReady, useBackButton, useOnline, useSideways } from './phone';
import type { Route, RouteName } from './routes';
import { homeRoute } from './session';
import { listenForTouch } from './sound';
import { useApp } from './store';
import { startOffline } from './offline';
import { parentTongue } from './words';
import { addHead } from './head';
import { loadScreens } from './preload';

/** the parent's pages ask for the code first, wherever they are opened from */
const LOCKED: RouteName[] = ['parent', 'settings', 'child'];
const PARENT_PAGES: RouteName[] = [...LOCKED, 'parent-code', 'name-audio', 'start-point'];
const guard = (r: Route, open: boolean): Route => (LOCKED.includes(r.name) && !open ? { name: 'parent-code', params: { next: r.name as 'parent' } } : r);

/** language and look of a page: the child's own on his screens, the parent's on theirs */
function lookOf(r: Route, children: Record<string, ChildState>, parentLang: Lang): { lang: Lang; world: 'garden' | 'train' } {
  if (PARENT_PAGES.includes(r.name)) return { lang: parentLang, world: 'train' };
  const p = r.params as { childId?: string; lessonId?: string; stage?: string; ref?: string }, s = p.childId ? children[p.childId] : undefined, about = p.lessonId ?? p.stage ?? p.ref ?? '';
  if (!s) return { lang: 'ar', world: 'train' };
  const garden = r.name === 'garden' || (r.name !== 'train' && (/^[gamds]-\d/.test(about) ? worldOf(about) === 'garden' : homeRoute(s).name === 'garden'));
  return { lang: s.profile.lang, world: garden ? 'garden' : 'train' };
}
export function setPage(lang: Lang, world: 'garden' | 'train'): void {
  const h = document.documentElement; h.lang = lang; h.dir = lang === 'ar' ? 'rtl' : 'ltr'; h.dataset.world = world;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', world === 'garden' ? '#EEF8EE' : '#E9F5F7');
}

/** any screen that breaks ends here; what the child did is already saved */
class Crash extends Component<{ children: ReactNode; at: string }, { broken: Error | null; at: string }> {
  override state = { broken: null as Error | null, at: this.props.at };
  static getDerivedStateFromError(broken: Error) { return { broken }; }
  static getDerivedStateFromProps(p: { at: string }, s: { at: string }) { return p.at === s.at ? null : { broken: null, at: p.at }; }
  override render() { return this.state.broken ? <Problem params={{ kind: 'error' }} /> : this.props.children; }
}
const Splash = () => <div className="splash" aria-hidden="true"><Pic items={engine()} box={[-4, -108, 98, 112]} w={98} /></div>;
const sameLook = JSON.stringify;

export function App() {
  const { ready, route, parentOpen, children, settings, problem } = useApp();
  const [fonts, setFonts] = useState(false), [shown, setShown] = useState<Route | null>(null);
  const online = useOnline(), sideways = useSideways(), target = useMemo(() => guard(route, parentOpen), [route, parentOpen]);

  useEffect(() => {
    addHead(); if (!useApp.getState().ready) void useApp.getState().load(); void fontsReady().then(() => setFonts(true));
    const off = [listenForTouch(), closeParentWhenHidden(), useBackButton(), startOffline()]; return () => off.forEach((f) => f());
  }, []);
  // a transition keeps the old screen until the new one is ready: no empty moment in between
  useEffect(() => { if (ready && fonts) startTransition(() => setShown(target)); }, [ready, fonts, target]);
  useEffect(() => { if (shown) return loadScreens(); }, [shown === null]);
  const look = shown ? lookOf(shown, children, settings.parentLang) : null, words = parentTongue(look?.lang ?? 'ar');
  useLayoutEffect(() => { if (look) setPage(look.lang, look.world); }, [shown, look?.lang, look?.world]);
  useEffect(() => { if (shown && !online) toast(t(words, 'app.off'), 'net', 4000); }, [online]);
  useEffect(() => { if (problem?.startsWith('storage') && shown) toast(t(words, 'app.problem.roomWhat'), 'help', 6000); }, [problem]);

  if (!shown) return <Splash />;
  const S = SCREENS[shown.name], key = `${shown.name}${sameLook(shown.params)}`;
  return (
    <>
      <Crash at={key}><Suspense fallback={<Splash />}><S key={key} params={shown.params as never} /></Suspense></Crash>
      {sideways && <div className="over"><Problem params={{ kind: 'rotate' }} /></div>}
      <Toasts />
    </>
  );
}
