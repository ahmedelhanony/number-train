/** Making a child's file, by a parent or by the child. Owner: APP. Rules: 03-child.md */
import type { ChildProfile, ChildState, Digits, Gender, Lang } from '../types';
import { AVATARS, type AvatarKind } from '../art';
import { hash } from '../engine';
import { draftOf, startGate, startRun, type StartAnswer } from '../placement';
import { stageAt } from '../engine';
import { plain, tidyName } from './text';

export const MAX_CHILDREN = 8;
export const AGE = { min: 3, max: 12 } as const;
export interface Draft {
  name: string; nameAudio: ChildProfile['nameAudio'] | null; gender: Gender | null; age: number; lang: Lang | null; digits: Digits | null;
  /** the picture 1..6 of the last thing he can do, 0 = not sure, null = not answered */
  last: number | null; avatar: AvatarKind | null;
}
export const newDraft = (): Draft => ({ name: '', nameAudio: null, gender: null, age: AGE.min, lang: null, digits: null, last: null, avatar: null });

/** one question on each screen, in the order of the plan */
export const STEPS = ['name', 'gender', 'age', 'lang', 'digits', 'last', 'avatar'] as const;
export type Step = (typeof STEPS)[number];
/** with English the digits are always 123, so nothing is asked */
export const stepsFor = (d: Draft): Step[] => STEPS.filter((s) => s !== 'digits' || d.lang !== 'en');
export function stepDone(d: Draft, step: Step): boolean {
  switch (step) {
    case 'name': return tidyName(d.name).length > 0 || d.nameAudio?.kind === 'recorded';
    case 'gender': return d.gender !== null;
    case 'age': return d.age >= AGE.min && d.age <= AGE.max;
    case 'lang': return d.lang !== null;
    case 'digits': return d.digits !== null || d.lang === 'en';
    case 'last': return d.last !== null;
    case 'avatar': return d.avatar !== null;
  }
}
/** pictures nobody on this phone has: two children with the same name are always told apart */
export function freeAvatars(children: ChildState[], keep?: string): AvatarKind[] {
  const used = new Set(children.filter((c) => c.profile.id !== keep).map((c) => c.profile.avatar));
  return AVATARS.filter((a) => !used.has(a));
}
export const sameName = (children: ChildState[], name: string, id?: string): boolean => children.some((c) => c.profile.id !== id && plain(name) !== '' && plain(c.profile.name) === plain(name));

export const MINUTES = [10, 15, 20, 25] as const;
export function profileOf(d: Draft, by: 'parent' | 'child', id: string, now: number): ChildProfile {
  if (!d.gender || !d.lang || !d.avatar) throw new Error('The draft is not finished');
  return {
    id, name: tidyName(d.name), gender: d.gender, age: d.age, lang: d.lang, digits: d.lang === 'en' ? 'latn' : (d.digits ?? 'arab'), avatar: d.avatar,
    nameAudio: d.nameAudio ?? { kind: 'generic', ref: null }, registeredBy: by, sessionMinutes: d.age < 6 ? 10 : 20, speedEnabled: d.age >= 6, youtubeEnabled: false,
    startStage: stageAt(startGate(d.age, { by: 'age' })), createdAt: now,
  };
}
export const newId = (): string => `c-${crypto.randomUUID().slice(0, 13)}`;
/** puts the placement game at the first gate that fits the answer; the game itself decides the rest */
export const readyForPlacement = (s: ChildState, said: StartAnswer, now: number): ChildState => ({ ...s, placementDraft: draftOf(startRun(s.profile.age, said, hash(`${s.profile.id}:${now}`))) });
export const saidByPicture = (last: number | null): StartAnswer => (last ? { by: 'picture', answer: last } : { by: 'age' });
