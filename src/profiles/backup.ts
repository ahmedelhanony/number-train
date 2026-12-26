/** One child in one file: everything he did and the recording of his name. Owner: APP. */
import type { ChildProfile, ChildState } from '../types';
import { AVATARS } from '../art';
import { files } from '../app/disk';
import { newChild, useApp } from '../app/store';
import { dayKey } from '../app/clock';
import { freeAvatars, MAX_CHILDREN } from './register';

export interface Backup { app: 'number-train'; version: 1; at: number; child: ChildState; name: { type: string; data: string } | null }
export type BackupProblem = 'not-ours' | 'broken' | 'newer' | 'full';
export class BackupError extends Error { constructor(readonly why: BackupProblem) { super(`backup: ${why}`); } }

const toText = async (b: Blob): Promise<string> => { const bytes = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s); };
const toBlob = (n: { type: string; data: string }): Blob => new Blob([Uint8Array.from(atob(n.data), (c) => c.charCodeAt(0))], { type: n.type });

export async function makeBackup(childId: string, now: number): Promise<File> {
  const child = useApp.getState().children[childId]; if (!child) throw new Error(`No child ${childId}`);
  const own = child.profile.nameAudio.kind === 'recorded' ? await files.get(`name/${childId}`) : undefined;
  const b: Backup = { app: 'number-train', version: 1, at: now, child, name: own ? { type: own.type, data: await toText(own) } : null };
  const name = child.profile.name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || child.profile.avatar;
  return new File([JSON.stringify(b)], `number-train-${name}-${dayKey(now)}.json`, { type: 'application/json' });
}

const isText = (v: unknown): v is string => typeof v === 'string';
const isList = Array.isArray;
/** keeps only what a child's file really has, so that a damaged file cannot break the app */
function cleanChild(raw: unknown): ChildState {
  const s = raw as Partial<ChildState> | null, p = s?.profile as Partial<ChildProfile> | undefined;
  if (!s || !p || !isText(p.id) || !p.id || !isText(p.name) || (p.gender !== 'm' && p.gender !== 'f') || (p.lang !== 'ar' && p.lang !== 'en') || (p.digits !== 'arab' && p.digits !== 'latn') || typeof p.age !== 'number' || !isText(p.startStage) || !isText(p.avatar)) throw new BackupError('broken');
  const empty = newChild(p as ChildProfile), out: Record<string, unknown> = { ...empty };
  for (const key of Object.keys(empty) as (keyof ChildState)[]) {
    const v = s[key], want = empty[key]; if (v === undefined || key === 'profile') continue;
    if (isList(want) !== isList(v) || (typeof want === 'number' && typeof v !== 'number')) throw new BackupError('broken');
    out[key] = v;
  }
  const child = out as unknown as ChildState, id = p.id;
  return { ...child, attempts: child.attempts.map((a) => ({ ...a, childId: id })), cards: child.cards.map((c) => ({ ...c, childId: id })) };
}
export function readBackup(text: string): Backup {
  let b: Partial<Backup>; try { b = JSON.parse(text) as Partial<Backup>; } catch { throw new BackupError('not-ours'); }
  if (!b || b.app !== 'number-train') throw new BackupError('not-ours');
  if (typeof b.version !== 'number' || b.version > 1) throw new BackupError('newer');
  const name = b.name && isText(b.name.data) && isText(b.name.type) ? b.name : null;
  return { app: 'number-train', version: 1, at: Number(b.at) || 0, child: cleanChild(b.child), name };
}
/** puts the child of a file on this phone; the same child is replaced, never doubled */
export async function restoreBackup(b: Backup): Promise<string> {
  const app = useApp.getState(), id = b.child.profile.id, others = Object.values(app.children).filter((c) => c.profile.id !== id);
  if (others.length >= MAX_CHILDREN) throw new BackupError('full');
  const free = freeAvatars(others), avatar = (free as string[]).includes(b.child.profile.avatar) ? b.child.profile.avatar : (free[0] ?? AVATARS[0]!);
  const hasSound = b.child.profile.nameAudio.kind !== 'recorded' || b.name;
  if (b.name) await files.put(`name/${id}`, toBlob(b.name));
  app.setSession(id, null);
  app.replaceChild({ ...b.child, profile: { ...b.child.profile, avatar, ...(hasSound ? {} : { nameAudio: { kind: 'generic' as const, ref: null } }) } });
  return id;
}
/** every two weeks, once there is something to lose */
export const backupIsDue = (children: ChildState[], lastBackupAt: number, now: number): boolean => {
  const first = Math.min(...children.filter((c) => c.daysPlayed.length >= 3).map((c) => c.profile.createdAt));
  return Number.isFinite(first) && now - Math.min(now, Math.max(lastBackupAt, first)) >= 14 * 86_400_000;
};
