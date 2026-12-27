/**
 * Work without a connection. Owner: APP. public/sw.js keeps the app itself; this file keeps sounds and films, asks for updates, and frees space.
 * Films and sounds of a stage: `stagePack`, `downloadStage`, `removeStage`. In development there is no service worker and nothing is kept.
 */
import type { ChildProfile, Lang, StageId, Variant } from '../types';
import { stageOf } from '../types';
import { lessonsOf } from '../content';
import { currentStage, stageAt, variantOf } from '../engine';
import { stageNumber } from '../types';
import { useApp } from './store';

const MEDIA = 'nt-media', SOUND = 'nt-sound', PACKS = 'nt-packs';
export interface Pack { key: string; urls: string[]; bytes: number }
type Entry = { bytes?: number; size?: number; v?: number | string; d?: number };
/** "<variant>/<lesson>" -> size and version, written by the film maker */
const films = Object.values(import.meta.glob<Record<string, Entry>>('../content/video_manifest.json', { eager: true, import: 'default' }))[0] ?? {};
const there = (): boolean => 'caches' in globalThis && 'serviceWorker' in navigator;
const sounds = new Map<Lang, Promise<Record<string, Entry>>>();
const soundsOf = (lang: Lang): Promise<Record<string, Entry>> => {
  let p = sounds.get(lang); if (!p) { p = fetch(`./audio/${lang}/manifest.json`).then((r) => (r.ok && /json/.test(r.headers.get('content-type') ?? '') ? (r.json() as Promise<Record<string, Entry>>) : {})).catch(() => ({})); sounds.set(lang, p); } return p;
};
/** clips of one stage start with the stage or one of its lessons: "a-3-3.story-1" */
const ofStage = (id: string): StageId | null => id.match(/^([gamds]-\d+)(?=[-.])/)?.[1] ?? null;

export async function stagePack(p: Pick<ChildProfile, 'lang' | 'digits'>, stage: StageId): Promise<Pack> {
  const variant: Variant = variantOf(p.lang, p.digits), urls: string[] = []; let bytes = 0;
  for (const l of lessonsOf(stage)) { const f = films[`${variant}/${l.id}`]; if (!f) continue; const v = f.v ? `?v=${f.v}` : ''; for (const end of ['mp4', 'vtt', 'jpg']) urls.push(`./media/video/${variant}/${l.id}.${end}${v}`); bytes += f.bytes ?? f.size ?? 0; }
  for (const [id, c] of Object.entries(await soundsOf(p.lang))) if (ofStage(id) === stage) { urls.push(`./audio/${p.lang}/${id}.m4a`); bytes += c.bytes ?? (c.d ?? 2) * 8000; }
  return { key: `${variant}/${stage}`, urls, bytes };
}
/* ---- what is kept, with the day of its last use */
type Kept = Record<string, { at: number; bytes: number; whole: boolean }>;
const kept = (): Kept => { try { return JSON.parse(localStorage.getItem(PACKS) ?? '{}') as Kept; } catch { return {}; } };
const keep = (k: Kept) => { try { localStorage.setItem(PACKS, JSON.stringify(k)); } catch { /* the list is made again from the cache */ } };
export const stageState = (key: string): 'none' | 'part' | 'whole' => { const k = kept()[key]; return !k ? 'none' : k.whole ? 'whole' : 'part'; };
export const touchStage = (p: Pick<ChildProfile, 'lang' | 'digits'>, stage: StageId): void => { const k = kept(), key = `${variantOf(p.lang, p.digits)}/${stage}`; if (k[key]) keep({ ...k, [key]: { ...k[key], at: Date.now() } }); };
/** the packs that go first when space is short: the one watched longest ago, never one that a child needs now */
export const oldestFirst = (k: Kept, needed: ReadonlySet<string>): string[] => Object.entries(k).filter(([key]) => !needed.has(key)).sort((a, b) => a[1].at - b[1].at).map(([key]) => key);
const neededNow = (): Set<string> => new Set(Object.values(useApp.getState().children).flatMap((s) => { const at = currentStage(s); return at ? [`${variantOf(s.profile.lang, s.profile.digits)}/${at}`] : []; }));

export async function storageUse(): Promise<{ used: number; all: number; safe: boolean }> {
  const e = await navigator.storage?.estimate?.().catch(() => null); return { used: e?.usage ?? 0, all: e?.quota ?? 0, safe: (await navigator.storage?.persisted?.().catch(() => false)) ?? false };
}
export async function removeStage(p: Pick<ChildProfile, 'lang' | 'digits'>, stage: StageId): Promise<void> {
  const pack = await stagePack(p, stage), store = await caches.open(MEDIA); await Promise.all(pack.urls.map((u) => store.delete(u))); const { [pack.key]: _gone, ...rest } = kept(); keep(rest);
}
async function makeRoom(bytes: number, not: string): Promise<boolean> {
  // asked again after every removal: only the browser knows how much came free
  const enough = async () => { const { used, all } = await storageUse(); return !all || all - used > bytes * 1.1; };
  if (await enough()) return true;
  for (const key of oldestFirst(kept(), new Set([...neededNow(), not]))) {
    const [variant, stage] = key.split('/') as [Variant, StageId];
    await removeStage({ lang: variant.startsWith('en') ? 'en' : 'ar', digits: variant.endsWith('arab') ? 'arab' : 'latn' }, stage); if (await enough()) return true;
  }
  return false;
}
export class DownloadError extends Error { constructor(readonly why: 'full' | 'net' | 'stopped') { super(`download: ${why}`); } }
/** gets a stage onto the phone, three files at a time; what is there already is not asked for again */
export async function downloadStage(p: Pick<ChildProfile, 'lang' | 'digits'>, stage: StageId, onPart: (part: number) => void, signal?: AbortSignal): Promise<void> {
  const pack = await stagePack(p, stage), store = await caches.open(MEDIA); if (!(await makeRoom(pack.bytes, pack.key))) throw new DownloadError('full');
  let done = 0; const todo = [...pack.urls], note = (whole: boolean) => keep({ ...kept(), [pack.key]: { at: Date.now(), bytes: pack.bytes, whole } });
  const one = async () => {
    for (let url = todo.shift(); url; url = todo.shift()) {
      if (signal?.aborted) throw new DownloadError('stopped');
      if (!(await store.match(url))) {
        const r = await fetch(url, signal ? { signal } : {}).catch(() => { throw new DownloadError(signal?.aborted ? 'stopped' : 'net'); });
        if (r.ok && r.status === 200) await store.put(url, r).catch(async () => { if (!(await makeRoom(pack.bytes, pack.key))) throw new DownloadError('full'); }); else if (/\.mp4|\.m4a/.test(url)) throw new DownloadError('net');
      }
      done++; onPart(done / pack.urls.length); note(false);
    }
  };
  await Promise.all([one(), one(), one()]); note(true);
}

/* ---- the app itself, its sounds, and new versions */
/** screens where a reload disturbs nobody */
const CALM = new Set(['start', 'who', 'garden', 'train', 'settings', 'parent', 'parent-code']);
const scriptOf = (html: string): string | null => html.match(/assets\/index-([\w-]+)\.js/)?.[1] ?? null;
let waiting: ServiceWorker | null = null;
export const updateReady = (): boolean => waiting !== null;
/** a new version starts only on a calm screen, never in a lesson */
export function applyUpdate(): void { if (waiting && CALM.has(useApp.getState().route.name) && document.querySelector('[data-screen]')) waiting.postMessage('go'); }

/** the shared sounds of the languages in use: everything that does not belong to one stage */
async function keepSounds(): Promise<void> {
  const langs = new Set(Object.values(useApp.getState().children).map((s) => s.profile.lang)), store = await caches.open(SOUND);
  for (const lang of langs) for (const id of Object.keys(await soundsOf(lang))) { if (ofStage(id)) continue; const url = `./audio/${lang}/${id}.m4a`; if (navigator.onLine && !(await store.match(url))) { const r = await fetch(url).catch(() => null); if (r?.ok) await store.put(url, r).catch(() => undefined); } }
}
/** each child's stage now, and the next one on Wi-Fi */
async function keepStages(): Promise<void> {
  const link = (navigator as Navigator & { connection?: { type?: string; saveData?: boolean } }).connection; if (!navigator.onLine || link?.saveData || link?.type === 'cellular') return;
  for (const s of Object.values(useApp.getState().children)) { const at = currentStage(s); if (!at || !s.placement) continue; for (const stage of [at, ...(link?.type === 'wifi' && stageNumber(at) < 36 ? [stageAt(stageNumber(at) + 1)] : [])]) if (stageState(`${variantOf(s.profile.lang, s.profile.digits)}/${stage}`) !== 'whole') await downloadStage(s.profile, stage, () => undefined).catch(() => undefined); }
}

export function startOffline(): () => void {
  if (!import.meta.env.PROD || !there()) return () => undefined;
  const mine = document.querySelector<HTMLScriptElement>('script[src*="assets/index-"]')?.src.match(/index-([\w-]+)\.js/)?.[1] ?? 'app', off: (() => void)[] = [];
  const register = async (v: string) => {
    const reg = await navigator.serviceWorker.register(`./sw.js?v=${v}`), ready = () => { if (reg.waiting && navigator.serviceWorker.controller) { waiting = reg.waiting; applyUpdate(); } };
    ready(); reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', ready));
  };
  const look = async () => { if (!navigator.onLine) return; try { const v = scriptOf(await (await fetch(`./index.html?fresh=${Date.now()}`, { cache: 'no-store' })).text()); if (v && v !== mine) await register(v); } catch { /* no connection: later */ } };
  const had = navigator.serviceWorker.controller !== null; let again = false;
  const changed = () => { if (had && !again) { again = true; location.reload(); } };
  navigator.serviceWorker.addEventListener('controllerchange', changed); off.push(() => navigator.serviceWorker.removeEventListener('controllerchange', changed));
  void register(mine).then(async () => { (await navigator.serviceWorker.ready).active?.postMessage('clean'); await look(); }).catch(() => undefined); const timer = setInterval(() => void look(), 3_600_000); off.push(() => clearInterval(timer));
  // quiet work: wait until the first screens are done
  const later = setTimeout(() => void keepSounds().then(keepStages).catch(() => undefined), 12_000); off.push(() => clearTimeout(later));
  off.push(useApp.subscribe((s, old) => { if (s.route === old.route) return; applyUpdate(); const p = s.route.params as { childId?: string; lessonId?: string }; if (p.childId && p.lessonId && s.children[p.childId]) touchStage(s.children[p.childId]!.profile, stageOf(p.lessonId)); }));
  return () => off.forEach((f) => f());
}
