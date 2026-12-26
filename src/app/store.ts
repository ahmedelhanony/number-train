/** App state: children, settings, where we are. Saved on the phone after every change. Owner: APP (others use, not edit). */
import { create } from 'zustand';
import type { Attempt, ChildProfile, ChildState, LessonId, SessionStep } from '../types';
import { hasDisk, readAll, writeAll, files } from './disk';
import type { Route, RouteName, Routes } from './routes';

export { files } from './disk';
export interface AppSettings {
  /** salted hash of the 4 digit code and of the recovery word; null = no parent yet */
  code: string | null; word: string | null;
  /** wrong codes in a row, and the time of the next try after five of them */
  tries: number; waitUntil: number;
  parentLang: 'ar' | 'en'; captions: boolean; lastBackupAt: number;
  /** helper videos by YouTube id: "ok" = the parent watched it and agreed, "hidden" = never show; `swap` plays another id instead */
  videos: Record<string, { state: 'ok' | 'hidden'; swap?: string }>;
}
/** today's session of one child, so that closing the app loses nothing */
export interface DaySession { day: string; steps: SessionStep[]; at: number; /** what the child had at the start, to show what is new */ had: { tickets: number; done: LessonId[] } }
export interface Store {
  ready: boolean; children: Record<string, ChildState>; order: string[]; settings: AppSettings; sessions: Record<string, DaySession>; route: Route; history: Route[];
  /** set when a parent typed the code; forgotten when the app goes to the background */
  parentOpen: boolean; problem: string | null;
  load(): Promise<void>;
  go<K extends RouteName>(name: K, params: Routes[K], opt?: { replace?: boolean }): void;
  back(): void;
  add(profile: ChildProfile): void;
  /** the only way to change a child */
  update(id: string, change: (s: ChildState) => ChildState): void;
  attempt(a: Attempt): void;
  remove(id: string): void;
  replaceChild(s: ChildState): void;
  set(change: Partial<AppSettings>): void;
  setSession(id: string, s: DaySession | null): void;
  openParent(open: boolean): void;
}
export const newChild = (profile: ChildProfile): ChildState => ({
  profile, placement: null, placementDraft: null, attempts: [], cards: [], doneLessons: [], stars: {}, openStages: [], passedStages: [], returnStages: [], halfLesson: null, videoAt: {}, homework: null,
  best: {}, tickets: 0, decor: [], daysPlayed: [], certificates: [], reactionMs: 0, reactionAt: 0,
});
export const FIRST_SETTINGS: AppSettings = { code: null, word: null, tries: 0, waitUntil: 0, parentLang: 'ar', captions: false, lastBackupAt: 0, videos: {} };
/** English always uses 123 */
const tidy = (s: ChildState): ChildState => (s.profile.lang === 'en' && s.profile.digits !== 'latn' ? { ...s, profile: { ...s.profile, digits: 'latn' } } : s);

const waiting = new Map<string, unknown>(); let timer: ReturnType<typeof setTimeout> | null = null; let last: Promise<void> = Promise.resolve();
async function flush(): Promise<void> {
  if (!hasDisk() || !waiting.size) return;
  const work = new Map(waiting); waiting.clear();
  try { await writeAll(work); if (useApp.getState().problem?.startsWith('storage')) useApp.setState({ problem: null }); }
  catch (e) { for (const [k, v] of work) if (!waiting.has(k)) waiting.set(k, v); useApp.setState({ problem: `storage: ${String(e)}` }); }
}
/** wait until everything is on the phone (tests, before a reload); also tries again what failed before */
export const saved = (): Promise<void> => { if (timer) clearTimeout(timer); timer = null; last = last.then(flush); return last; };
function save(key: string, value: unknown) { waiting.set(key, value); timer ??= setTimeout(() => void saved(), 60); }
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void saved(); });
  addEventListener('pagehide', () => void saved());
}
/** remembers outside the database that this phone had children, to tell "new phone" from "the storage was wiped" */
const MARK = 'nt-children';
const mark = (n: number) => { try { if (n) localStorage.setItem(MARK, String(n)); else localStorage.removeItem(MARK); } catch { /* private mode */ } };
const hadChildren = (): boolean => { try { return Number(localStorage.getItem(MARK) ?? 0) > 0; } catch { return false; } };

export const useApp = create<Store>((set, get) => {
  const putChild = (s: ChildState) => { const id = s.profile.id; set({ children: { ...get().children, [id]: s } }); save(`child/${id}`, s); };
  const putOrder = (order: string[]) => { set({ order }); save('order', order); mark(order.length); };
  return {
    ready: false, children: {}, order: [], settings: FIRST_SETTINGS, sessions: {}, route: { name: 'start', params: {} }, history: [], parentOpen: false, problem: null,
    async load() {
      if (!hasDisk()) { set({ ready: true }); return; }
      try {
        const { children: list, app } = await readAll();
        const children = Object.fromEntries(list.map(([id, s]) => [id, tidy({ ...newChild(s.profile), ...s })]));
        const known = ((app.get('order') as string[] | undefined) ?? []).filter((k) => k in children);
        const order = [...known, ...Object.keys(children).filter((k) => !known.includes(k))];
        const route: Route = order.length ? { name: 'who', params: {} } : hadChildren() ? { name: 'problem', params: { kind: 'storage' } } : { name: 'start', params: {} };
        set({ children, order, settings: { ...FIRST_SETTINGS, ...(app.get('settings') as Partial<AppSettings> | undefined) }, sessions: (app.get('sessions') as Record<string, DaySession> | undefined) ?? {}, route, ready: true });
      } catch (e) { set({ ready: true, problem: `storage: ${String(e)}`, route: { name: 'problem', params: { kind: 'storage' } } }); }
    },
    go(name, params, opt) { const { route, history } = get(); set({ route: { name, params } as Route, history: opt?.replace ? history : [...history, route].slice(-30) }); },
    back() { const h = [...get().history], r = h.pop(); if (r) set({ route: r, history: h }); },
    add(profile) { get().replaceChild(newChild(profile)); },
    update(id, change) { const old = get().children[id]; if (!old) return; const s = change(old); if (s !== old) putChild(tidy(s)); },
    attempt(a) { get().update(a.childId, (s) => ({ ...s, attempts: [...s.attempts, a] })); },
    remove(id) {
      const { [id]: _gone, ...children } = get().children, { [id]: _day, ...sessions } = get().sessions;
      set({ children, sessions }); save(`child/${id}`, null); save('sessions', sessions); putOrder(get().order.filter((x) => x !== id)); void files.del(`name/${id}`).catch(() => undefined);
    },
    replaceChild(s) { putChild(tidy(s)); if (!get().order.includes(s.profile.id)) putOrder([...get().order, s.profile.id]); },
    set(change) { const settings = { ...get().settings, ...change }; set({ settings }); save('settings', settings); },
    setSession(id, s) { const { [id]: _old, ...rest } = get().sessions, sessions = s ? { ...rest, [id]: s } : rest; set({ sessions }); save('sessions', sessions); },
    openParent(open) { set({ parentOpen: open }); },
  };
});
/** the child on screen; throws when missing */
export const useChild = (id: string): ChildState => { const s = useApp((x) => x.children[id]); if (!s) throw new Error(`No child ${id}`); return s; };
export const tongue = (p: ChildProfile) => ({ lang: p.lang, digits: p.digits, gender: p.gender });
