/** Calling a child by name: the recorded library (VOICE), the child's own recording, or "champ". Owner: APP. */
import type { ChildProfile, Line } from '../types';
import { files } from '../app/disk';
import { player } from '../audio/player';
import { say } from '../content/voice';
import { matchName, nameClip, NAMES } from '../speech/names';
import { plain, tidyName } from './text';

export { NAMES } from '../speech/names';
export type KnownName = (typeof NAMES)[number];
const byText = (ar: string): KnownName | undefined => NAMES.find((n) => n.ar === ar);

/** the readings of what was typed: the whole name first, then "عبد الله", then the first name alone */
export function readingsOf(typed: string): KnownName[] {
  const words = tidyName(typed).split(' ');
  for (const part of [words.join(' '), words.slice(0, 2).join(' '), words[0]!]) {
    const found = part ? matchName(part).map(byText).filter((n): n is KnownName => !!n) : [];
    if (found.length) return found;
  }
  return [];
}
/** for the list a child listens to: names that start with what is typed so far */
export function namesLike(typed: string): KnownName[] {
  const p = plain(typed); if (!p) return [...NAMES];
  return NAMES.filter((n) => [n.ar, ...n.forms].some((f) => plain(f).startsWith(p)));
}
export const knownName = (id: string | null): KnownName | undefined => NAMES.find((n) => n.id === id);
export const clipOfName = (id: string): string => nameClip(id);
const ownClip = (childId: string): string => `own-name-${childId}`;

/** the call on its own, played before a sentence: "يوسف" (his file), or "يا بطل" */
export function callLine(p: ChildProfile): Line {
  const { kind, ref } = p.nameAudio;
  if (kind === 'library' && ref) return { ar: p.name, en: p.name, clips: [clipOfName(ref)] };
  if (kind === 'recorded') return { ar: p.name, en: p.name, clips: [ownClip(p.id)] };
  return say('app.champ', p.gender);
}
/** gives the player the child's own recording; call when the child is chosen */
export async function loadOwnName(p: ChildProfile): Promise<void> {
  if (p.nameAudio.kind !== 'recorded') return;
  const blob = await files.get(`name/${p.id}`).catch(() => undefined);
  if (blob) player.addOwn(ownClip(p.id), blob);
}
export async function saveOwnName(childId: string, blob: Blob): Promise<void> { await files.put(`name/${childId}`, blob); player.addOwn(ownClip(childId), blob); }
