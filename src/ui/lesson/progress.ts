/** The place of a child inside a lesson, kept after every question so the app may close at any moment. Owner: LESSON. */
const KEY = 'nt.place.';
const memory = new Map<string, string>();
const box = (): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> => {
  try { if (typeof localStorage !== 'undefined') return localStorage; } catch { /* storage is blocked: this visit only */ }
  return { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => void memory.set(k, v), removeItem: (k) => void memory.delete(k) };
};
/** one place per key, such as "<child>/<lesson>" */
export function savePlace(key: string, value: unknown): void { try { box().setItem(KEY + key, JSON.stringify({ v: 1, value })); } catch { memory.set(KEY + key, JSON.stringify({ v: 1, value })); } }
export function readPlace<T>(key: string): T | null {
  try { const raw = box().getItem(KEY + key) ?? memory.get(KEY + key); const x = raw ? (JSON.parse(raw) as { v: number; value: T }) : null; return x?.v === 1 ? x.value : null; } catch { return null; }
}
export function dropPlace(key: string): void { try { box().removeItem(KEY + key); } catch { /* nothing to remove */ } memory.delete(KEY + key); }

/** things shown to a child only the first time, such as the hand of a game */
export const wasSeen = (childId: string, what: string): boolean => (readPlace<string[]>(`${childId}/seen`) ?? []).includes(what);
export const markSeen = (childId: string, what: string): void => { const list = readPlace<string[]>(`${childId}/seen`) ?? []; if (!list.includes(what)) savePlace(`${childId}/seen`, [...list, what]); };
