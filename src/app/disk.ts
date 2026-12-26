/** What stays on the phone (IndexedDB). Only store.ts writes children and settings here. Owner: APP. */
import { openDB, type IDBPDatabase } from 'idb';
import type { Attempt, ChildState } from '../types';

/** answers are kept in pieces, so one new answer does not write the thousands before it */
const PIECE = 200;
const STORES = ['children', 'answers', 'app', 'files'] as const;
let db: Promise<IDBPDatabase> | null = null;
/** the answers of each child as they are on the phone now */
const written = new Map<string, Attempt[]>();

export const hasDisk = (): boolean => typeof indexedDB !== 'undefined';
const base = (): Promise<IDBPDatabase> =>
  (db ??= openDB('number-train', 1, { upgrade(d) { for (const s of STORES) d.createObjectStore(s); } }).catch((e: unknown) => { db = null; throw e; }));
const pieceKey = (id: string, i: number): string => `${id}/${String(i).padStart(5, '0')}`;

export interface Saved { children: [string, ChildState][]; app: Map<string, unknown> }
export async function readAll(): Promise<Saved> {
  const d = await base();
  const [keys, list, answerKeys, answers, appKeys, app] = await Promise.all([
    d.getAllKeys('children') as Promise<string[]>, d.getAll('children') as Promise<ChildState[]>, d.getAllKeys('answers') as Promise<string[]>, d.getAll('answers') as Promise<Attempt[][]>, d.getAllKeys('app') as Promise<string[]>, d.getAll('app') as Promise<unknown[]>,
  ]);
  const byChild = new Map<string, Attempt[]>();
  answerKeys.forEach((k, i) => { const id = k.slice(0, k.lastIndexOf('/')); byChild.set(id, [...(byChild.get(id) ?? []), ...answers[i]!]); });
  written.clear();
  const children = keys.map((id, i): [string, ChildState] => { const attempts = byChild.get(id) ?? []; written.set(id, attempts); return [id, { ...list[i]!, attempts }]; });
  return { children, app: new Map(appKeys.map((k, i) => [k, app[i]])) };
}

/** keys: "child/<id>" (null deletes the child) and the app keys "order", "settings", "sessions" */
export async function writeAll(work: ReadonlyMap<string, unknown>): Promise<void> {
  try {
    const tx = (await base()).transaction(['children', 'answers', 'app'], 'readwrite');
    const children = tx.objectStore('children'), answers = tx.objectStore('answers'), jobs: Promise<unknown>[] = [], next = new Map<string, Attempt[]>();
    for (const [key, value] of work) {
      if (!key.startsWith('child/')) { jobs.push(tx.objectStore('app').put(value, key)); continue; }
      const id = key.slice(6), state = value as ChildState | null, old = written.get(id) ?? [], now = state?.attempts ?? [];
      jobs.push(state ? children.put({ ...state, attempts: [] }, id) : children.delete(id));
      let same = 0; while (same < old.length && same < now.length && old[same] === now[same]) same++;
      if (same < old.length || same < now.length)
        for (let i = Math.floor(same / PIECE); i * PIECE < Math.max(old.length, now.length); i++) {
          const part = now.slice(i * PIECE, (i + 1) * PIECE);
          jobs.push(part.length ? answers.put(part, pieceKey(id, i)) : answers.delete(pieceKey(id, i)));
        }
      next.set(id, now);
    }
    await Promise.all([...jobs, tx.done]);
    for (const [id, list] of next) if (list.length) written.set(id, list); else written.delete(id);
  } catch (e) { db = null; throw e; }
}

/** recordings and other blobs, by key such as "name/<childId>" */
export const files = {
  async put(key: string, b: Blob): Promise<void> { if (hasDisk()) await (await base()).put('files', b, key); },
  async get(key: string): Promise<Blob | undefined> { return hasDisk() ? ((await (await base()).get('files', key)) as Blob | undefined) : undefined; },
  async del(key: string): Promise<void> { if (hasDisk()) await (await base()).delete('files', key); },
};
/** tests only: the app starts again */
export const closeDisk = (): void => { db = null; written.clear(); };
