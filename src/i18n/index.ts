/** Screen words by key. Owner: lead. One file per area; keys start with the area name. */
import type { Digits, Gender, Lang } from '../types';
import { toDigits } from '../engine/digits';
import type { UiTexts } from './types';
import { app } from './app';
import { lesson } from './lesson';
import { games } from './games';
import { placement } from './placement';
import { parent } from './parent';

export const UI: UiTexts = { ...app, ...lesson, ...games, ...placement, ...parent };

export interface Tongue { lang: Lang; digits: Digits; gender: Gender }
/** t({lang,digits,gender}, 'lesson.start', {n: 3}) — digits inside the words follow the child's style */
export function t(who: Tongue, key: string, vars: Record<string, string | number> = {}): string {
  const u = UI[key]; if (!u) throw new Error(`No screen text "${key}"`);
  const raw = who.lang === 'en' ? u.en : typeof u.ar === 'string' ? u.ar : u.ar[who.gender];
  const filled = raw.replace(/\{(\w+)\}/g, (_, k: string) => { if (!(k in vars)) throw new Error(`Screen text "${key}" needs {${k}}`); return String(vars[k]); });
  return toDigits(filled, who.lang === 'en' ? 'latn' : who.digits);
}
