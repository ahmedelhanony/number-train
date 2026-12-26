import { beforeEach, describe, expect, it, vi } from 'vitest';
import { newPhone, phone } from './fake-disk';
vi.mock('idb', () => import('./fake-disk'));
import { closeDisk } from '../../src/app/disk';
import { files, saved, useApp, FIRST_SETTINGS } from '../../src/app/store';
import { clock, dayKey } from '../../src/app/clock';
import { startDay, buildSession, onAnswer, recordDay } from '../../src/engine';
import { makeBackup, readBackup, restoreBackup, backupIsDue, BackupError } from '../../src/profiles/backup';
import { attempt, child, DAY, NOW, placed, profile } from './helpers';

vi.stubGlobal('indexedDB', {});
const app = () => useApp.getState();
const clean = () => { closeDisk(); useApp.setState({ ready: false, children: {}, order: [], settings: FIRST_SETTINGS, sessions: {}, route: { name: 'start', params: {} }, history: [], parentOpen: false, problem: null }); };
/** the app is closed and opened again on the same phone */
const reopen = async () => { await saved(); clean(); await app().load(); };
beforeEach(() => { newPhone(); clean(); clock.reset(); });

describe('children on one phone', () => {
  it('two children never mix, also with the same name', async () => {
    app().add(profile('c1', { avatar: 'fox' })); app().add(profile('c2', { avatar: 'owl' }));
    for (let i = 0; i < 6; i++) app().attempt(attempt(i % 2 ? 'c2' : 'c1', i));
    app().update('c1', (s) => ({ ...s, tickets: 5, doneLessons: ['a-3-1'] }));
    await reopen();
    const { c1, c2 } = app().children;
    expect(app().order).toEqual(['c1', 'c2']);
    expect(c1!.attempts.map((a) => a.id)).toEqual(['t0', 't2', 't4']); expect(c2!.attempts.map((a) => a.id)).toEqual(['t1', 't3', 't5']);
    expect(c1!.attempts.every((a) => a.childId === 'c1')).toBe(true);
    expect([c1!.tickets, c2!.tickets]).toEqual([5, 0]); expect(c2!.doneLessons).toEqual([]);
    expect(c1!.profile.name).toBe(c2!.profile.name); expect(c1!.profile.avatar).not.toBe(c2!.profile.avatar);
    app().remove('c1'); await reopen();
    expect(app().order).toEqual(['c2']); expect(app().children.c2!.attempts).toHaveLength(3); expect([...phone.stores.get('answers')!.keys()].some((k) => k.startsWith('c1/'))).toBe(false);
  });
  it('opens on "who is playing" when there are children and on the start screen when there are none', async () => {
    await app().load(); expect(app().route.name).toBe('start');
    app().add(profile('c1')); await reopen(); expect(app().route.name).toBe('who');
  });
  it('writes only the last piece of a long history', async () => {
    app().add(profile('c1')); app().update('c1', (s) => ({ ...s, attempts: Array.from({ length: 1000 }, (_, i) => attempt('c1', i)) })); await saved();
    phone.puts = 0; app().attempt(attempt('c1', 1000)); await saved();
    expect(phone.puts).toBe(2);
    await reopen(); expect(app().children.c1!.attempts).toHaveLength(1001); expect(app().children.c1!.attempts.at(-1)!.id).toBe('t1000');
    app().update('c1', (s) => ({ ...s, attempts: s.attempts.slice(0, 150) })); await reopen(); expect(app().children.c1!.attempts).toHaveLength(150);
  });
  it('language or digits changed after a month: progress and cards stay', async () => {
    app().add(profile('c1')); app().attempt(attempt('c1', 1)); app().update('c1', (s) => onAnswer(s, s.attempts[0]!, NOW)); const before = app().children.c1!;
    app().update('c1', (s) => ({ ...s, profile: { ...s.profile, lang: 'en' } })); await reopen();
    const after = app().children.c1!;
    expect(after.profile.digits).toBe('latn'); expect(after.cards).toEqual(before.cards); expect(after.attempts).toEqual(before.attempts);
  });
});

describe('trouble', () => {
  it('no room: nothing is lost, the problem is known, and it is saved when there is room again', async () => {
    app().add(profile('c1')); await saved(); phone.broken = true;
    app().attempt(attempt('c1', 1)); await saved();
    expect(app().problem).toMatch(/^storage/); expect(app().children.c1!.attempts).toHaveLength(1);
    phone.broken = false; app().attempt(attempt('c1', 2)); await saved();
    expect(app().problem).toBeNull(); await reopen(); expect(app().children.c1!.attempts.map((a) => a.id)).toEqual(['t1', 't2']);
  });
  it('a storage that was wiped opens the restore screen, not an empty start', async () => {
    const box = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => box.set(k, v), removeItem: (k: string) => box.delete(k) });
    app().add(profile('c1')); await saved(); newPhone(); clean(); await app().load();
    expect(app().route).toEqual({ name: 'problem', params: { kind: 'storage' } });
    app().add(profile('c2')); app().remove('c2'); await reopen(); expect(app().route.name).toBe('start');
    vi.unstubAllGlobals(); vi.stubGlobal('indexedDB', {});
  });
  it('the clock is moved back: the day, the review and the session still work', async () => {
    app().replaceChild(child('c1', placed('a-3')));
    const ahead = NOW + 400 * DAY; app().attempt(attempt('c1', 1, { at: ahead })); app().update('c1', (s) => onAnswer(s, s.attempts[0]!, ahead));
    app().update('c1', (s) => recordDay(startDay(s, NOW), NOW)); app().update('c1', (s) => recordDay(s, NOW));
    const s = app().children.c1!, steps = buildSession(s, NOW);
    expect(s.daysPlayed.filter((d) => d === dayKey(NOW))).toHaveLength(1); expect(steps.map((x) => x.kind)).toContain('review'); expect(steps.at(-1)!.kind).toBe('reward');
  });
});

describe('backup', () => {
  it('opens on a new phone with the same place, the same cards and the sound of the name', async () => {
    app().replaceChild(child('c1', { ...placed('a-3'), tickets: 9, doneLessons: ['a-3-1', 'a-3-2'], halfLesson: { id: 'a-3-3', part: 'practice' } }, { nameAudio: { kind: 'recorded', ref: 'name/c1' } }));
    for (let i = 0; i < 450; i++) app().attempt(attempt('c1', i));
    app().update('c1', (s) => onAnswer(s, s.attempts[0]!, NOW)); await files.put('name/c1', new Blob([new Uint8Array([1, 2, 250, 0])], { type: 'audio/wav' })); await saved();
    const before = app().children.c1!, text = await (await makeBackup('c1', NOW)).text();
    newPhone(); clean(); await app().load(); expect(app().order).toEqual([]);
    expect(await restoreBackup(readBackup(text))).toBe('c1'); await reopen();
    expect(app().children.c1).toEqual(before); expect([...new Uint8Array(await (await files.get('name/c1'))!.arrayBuffer())]).toEqual([1, 2, 250, 0]);
    expect(buildSession(app().children.c1!, NOW + DAY)).toEqual(buildSession(before, NOW + DAY));
  });
  it('restoring twice does not double the child, and a picture that is taken is changed', async () => {
    app().add(profile('c1', { avatar: 'fox' })); const text = await (await makeBackup('c1', NOW)).text();
    await restoreBackup(readBackup(text)); expect(app().order).toEqual(['c1']);
    newPhone(); clean(); app().add(profile('c9', { avatar: 'fox' })); await restoreBackup(readBackup(text));
    expect(app().order).toEqual(['c9', 'c1']); expect(app().children.c1!.profile.avatar).not.toBe('fox');
  });
  it('says what is wrong with a file and leaves the phone as it was', async () => {
    const why = (t: string) => { try { readBackup(t); return null; } catch (e) { return (e as BackupError).why; } };
    expect(why('hello')).toBe('not-ours'); expect(why('{"a":1}')).toBe('not-ours'); expect(why('{"app":"number-train","version":2}')).toBe('newer'); expect(why('{"app":"number-train","version":1,"child":{"profile":{}}}')).toBe('broken');
    const good = JSON.parse(await (async () => { app().add(profile('c1')); return (await makeBackup('c1', NOW)).text(); })()) as { child: Record<string, unknown> };
    good.child.cards = 'x'; expect(why(JSON.stringify(good))).toBe('broken');
    for (let i = 2; i <= 9; i++) app().add(profile(`c${i}`)); app().remove('c1');
    good.child.cards = []; await expect(restoreBackup(readBackup(JSON.stringify(good)))).rejects.toMatchObject({ why: 'full' }); expect(app().order).toHaveLength(8);
  });
  it('is asked for every two weeks, once there is something to lose', () => {
    const kid = child('c1', { daysPlayed: ['a', 'b', 'c'] });
    expect(backupIsDue([child('c1')], 0, NOW + 90 * DAY)).toBe(false); expect(backupIsDue([kid], 0, NOW + 13 * DAY)).toBe(false); expect(backupIsDue([kid], 0, NOW + 14 * DAY)).toBe(true);
    expect(backupIsDue([kid], NOW + 14 * DAY, NOW + 20 * DAY)).toBe(false); expect(backupIsDue([kid], NOW + 14 * DAY, NOW + 28 * DAY)).toBe(true);
  });
});
