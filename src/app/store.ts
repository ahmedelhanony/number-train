/** App state: children, settings, where we are. Saved in IndexedDB after every change. Owner: APP (others use, not edit). */
import { openDB, type IDBPDatabase } from 'idb';
import { create } from 'zustand';
import type { Attempt, ChildProfile, ChildState } from '../types';
import type { Route, RouteName, Routes } from './routes';

export interface AppSettings {
  /** hash of the 4 digit code and of the recovery word; null = no parent yet */
  code: string | null; word: string | null;
  parentLang: 'ar' | 'en'; captions: boolean; lastBackupAt: number;
}
export interface Store {
  ready: boolean; children: Record<string, ChildState>; order: string[]; settings: AppSettings; route: Route; history: Route[];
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
  openParent(open: boolean): void;
}
export const newChild = (profile: ChildProfile): ChildState => ({
  profile, placement: null, placementDraft: null, attempts: [], cards: [], doneLessons: [], stars: {}, openStages: [], passedStages: [], returnStages: [], halfLesson: null, videoAt: {}, homework: null,
  best: {}, tickets: 0, decor: [], daysPlayed: [], certificates: [], reactionMs: 0, reactionAt: 0,
});

let db: Promise<IDBPDatabase> | null = null;
const base = () => (db ??= openDB('number-train', 1, { upgrade(d) { d.createObjectStore('children'); d.createObjectStore('app'); d.createObjectStore('files'); } }));
/** recordings and other blobs, by key such as "name/<childId>" */
export const files = {
  async put(key: string, b: Blob) { await (await base()).put('files', b, key); },
  async get(key: string): Promise<Blob | undefined> { return (await base()).get('files', key) as Promise<Blob | undefined>; },
  async del(key: string) { await (await base()).delete('files', key); },
};
const memory = typeof indexedDB === 'undefined';
const waiting = new Map<string, unknown>(); let timer: ReturnType<typeof setTimeout> | null = null;
async function flush() {
  timer = null; if (memory || !waiting.size) return;
  const work = [...waiting]; waiting.clear();
  try { const d = await base(); const tx = d.transaction(['children', 'app'], 'readwrite'); for (const [k, v] of work) { if (k.startsWith('child/')) { const s = tx.objectStore('children'); await (v === null ? s.delete(k.slice(6)) : s.put(v, k.slice(6))); } else await tx.objectStore('app').put(v, k); } await tx.done; }
  catch (e) { useApp.setState({ problem: `storage: ${String(e)}` }); }
}
function save(key: string, value: unknown) { waiting.set(key, value); timer ??= setTimeout(() => void flush(), 60); }
/** wait until everything is on disk (tests, before a reload) */
export const saved = async (): Promise<void> => { if (timer) clearTimeout(timer); await flush(); };
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void saved(); });

export const useApp = create<Store>((set, get) => ({
  ready: false, children: {}, order: [], settings: { code: null, word: null, parentLang: 'ar', captions: false, lastBackupAt: 0 }, route: { name: 'start', params: {} }, history: [], parentOpen: false, problem: null,
  async load() {
    if (memory) { set({ ready: true }); return; }
    try {
      const d = await base(); const keys = (await d.getAllKeys('children')) as string[]; const list = (await d.getAll('children')) as ChildState[];
      const children = Object.fromEntries(keys.map((k, i) => [k, { ...newChild(list[i]!.profile), ...list[i]! }]));
      const order = ((await d.get('app', 'order')) as string[] | undefined) ?? keys; const settings = { ...get().settings, ...((await d.get('app', 'settings')) as Partial<AppSettings> | undefined) };
      set({ children, order: order.filter((k) => k in children), settings, route: keys.length ? { name: 'who', params: {} } : { name: 'start', params: {} }, ready: true });
    } catch (e) { set({ ready: true, problem: `storage: ${String(e)}`, route: { name: 'problem', params: { kind: 'storage' } } }); }
  },
  go(name, params, opt) { const { route, history } = get(); set({ route: { name, params } as Route, history: opt?.replace ? history : [...history, route].slice(-30) }); },
  back() { const h = [...get().history]; const r = h.pop(); if (r) set({ route: r, history: h }); },
  add(profile) { const s = newChild(profile); const order = [...get().order, profile.id]; set({ children: { ...get().children, [profile.id]: s }, order }); save(`child/${profile.id}`, s); save('order', order); },
  update(id, change) { const old = get().children[id]; if (!old) return; const s = change(old); if (s === old) return; set({ children: { ...get().children, [id]: s } }); save(`child/${id}`, s); },
  attempt(a) { get().update(a.childId, (s) => ({ ...s, attempts: [...s.attempts, a] })); },
  remove(id) { const { [id]: _gone, ...children } = get().children; const order = get().order.filter((x) => x !== id); set({ children, order }); save(`child/${id}`, null); save('order', order); if (!memory) void files.del(`name/${id}`); },
  replaceChild(s) { const id = s.profile.id; const order = get().order.includes(id) ? get().order : [...get().order, id]; set({ children: { ...get().children, [id]: s }, order }); save(`child/${id}`, s); save('order', order); },
  set(change) { const settings = { ...get().settings, ...change }; set({ settings }); save('settings', settings); },
  openParent(open) { set({ parentOpen: open }); },
}));
/** the child on screen; throws when missing */
export const useChild = (id: string): ChildState => { const s = useApp((x) => x.children[id]); if (!s) throw new Error(`No child ${id}`); return s; };
export const tongue = (p: ChildProfile) => ({ lang: p.lang, digits: p.digits, gender: p.gender });
