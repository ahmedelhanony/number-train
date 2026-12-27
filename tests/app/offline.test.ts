import { beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('idb', () => import('./fake-disk'));
const clips = { 'app.start': { d: 1 }, 'a-3-3.story-1': { d: 2, bytes: 400 }, 'a-3-1.story-2': { d: 2, bytes: 600 }, 'a-31.x': { d: 1 }, 'a-4-1.story-1': { d: 2, bytes: 500 } };
const net = { up: true, asked: [] as string[] }, disk = new Map<string, Map<string, Response>>(), space = { usage: 0, quota: 10_000 }, box = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => box.set(k, v), removeItem: (k: string) => box.delete(k) });
vi.stubGlobal('navigator', { onLine: true, serviceWorker: {}, storage: { estimate: async () => ({ ...space }), persisted: async () => true } });
vi.stubGlobal('caches', { open: async (n: string) => { if (!disk.has(n)) disk.set(n, new Map()); const c = disk.get(n)!; return { match: async (u: string) => c.get(u), put: async (u: string, r: Response) => { c.set(u, r); space.usage += 1000; }, delete: async (u: string) => { if (c.delete(u)) { space.usage -= 1000; return true; } return false; } }; } });
vi.stubGlobal('fetch', async (u: string) => { net.asked.push(u); if (!net.up) throw new TypeError('no net'); return u.endsWith('manifest.json') ? new Response(JSON.stringify(clips), { headers: { 'content-type': 'application/json' } }) : new Response('sound'); });
import { downloadStage, removeStage, stagePack, stageState } from '../../src/app/offline';
import { useApp } from '../../src/app/store';
import { child } from './helpers';

const p = { lang: 'ar', digits: 'arab' } as const, media = () => [...(disk.get('nt-media')?.keys() ?? [])].map((u) => u.split('/').pop());
beforeEach(() => { disk.clear(); box.clear(); net.asked = []; net.up = true; space.usage = 0; space.quota = 10_000; useApp.setState({ children: { c1: child('c1') }, order: ['c1'] }); });
describe('a stage on the phone', () => {
  it('knows its files and its size', async () => { const x = await stagePack(p, 'a-3'); expect(x).toMatchObject({ key: 'ar-arab/a-3', bytes: 1000 }); expect(x.urls).toEqual(['./audio/ar/a-3-3.story-1.m4a', './audio/ar/a-3-1.story-2.m4a']); });
  it('comes down once, tells how far it is, and can be removed', async () => {
    const parts: number[] = []; expect(stageState('ar-arab/a-3')).toBe('none'); await downloadStage(p, 'a-3', (x) => parts.push(x)); expect(parts).toEqual([0.5, 1]); expect(stageState('ar-arab/a-3')).toBe('whole');
    net.asked = []; await downloadStage(p, 'a-3', () => undefined); expect(net.asked).toEqual([]); await removeStage(p, 'a-3'); expect([stageState('ar-arab/a-3'), media().length]).toEqual(['none', 0]);
  });
  it('keeps what came down when the net stops, and stops when asked to', async () => {
    net.up = false; await expect(downloadStage(p, 'a-3', () => undefined)).rejects.toMatchObject({ why: 'net' }); net.up = true; const stop = new AbortController(); stop.abort(); await expect(downloadStage(p, 'a-3', () => undefined, stop.signal)).rejects.toMatchObject({ why: 'stopped' }); await downloadStage(p, 'a-3', () => undefined); expect(stageState('ar-arab/a-3')).toBe('whole');
  });
  it('makes room by removing an old stage, never the one a child is in, and says when nothing helps', async () => {
    await downloadStage(p, 'a-4', () => undefined); space.quota = space.usage + 200; await downloadStage(p, 'a-3', () => undefined); expect(stageState('ar-arab/a-4')).toBe('none'); expect(stageState('ar-arab/a-3')).toBe('whole');
    space.quota = space.usage + 100; await expect(downloadStage(p, 'a-4', () => undefined)).rejects.toMatchObject({ why: 'full' }); expect(stageState('ar-arab/a-3')).toBe('whole');
  });
});
