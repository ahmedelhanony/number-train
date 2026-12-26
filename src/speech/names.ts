/** The library of names and how a typed name is found in it. Owner: VOICE. A name is recorded alone; the player adds the pause and the sentence. */
import list from '../content/names.json';
import type { Gender, Line } from '../types';
import { agrees, loose } from './arabic';

export interface Name {
  id: string;
  /** as in the plan, with the marks that decide the reading */
  ar: string;
  /** all marks, for the voice */
  say: string;
  ipa: string;
  /** usual English spellings, the first one is shown */
  forms: string[];
  /** other Arabic spellings */
  also?: string[];
  girl: boolean;
  boy: boolean;
}
export const NAMES: readonly Name[] = list;
export const nameClip = (id: string): string => `name-${id}`;
/** the entry behind a result of matchName */
export const nameByAr = (ar: string): Name | undefined => NAMES.find((n) => n.ar === ar);

const arKey = (s: string): string => loose(s).replace(/[^\u0621-\u064A]/g, '');
const enKey = (s: string): string => s.normalize('NFD').toLowerCase().replace(/[^a-z]/g, '');

/** Every library name that the typed one can be, in Arabic or English letters. Of a long name the first part that is known counts. Unknown: []. */
export function matchName(typed: string): string[] {
  const words = typed.trim().split(/\s+/).filter(Boolean);
  for (let n = words.length; n > 0; n--) {
    const part = words.slice(0, n).join(''), ar = arKey(part), en = ar ? '' : enKey(part);
    const found = NAMES.filter((x) => (ar ? [x.ar, ...(x.also ?? [])].some((a) => arKey(a) === ar) : en !== '' && x.forms.some((f) => enKey(f) === en)));
    const exact = found.filter((x) => agrees(part, x.ar) || agrees(part, x.say));
    if (found.length) return (exact.length ? exact : found).map((x) => x.ar);
  }
  return [];
}

/** for a child without a name recording */
export const HERO: Record<Gender, Line> = {
  m: { ar: 'يا بطل', en: 'Champ', clips: ['name-hero.m'] },
  f: { ar: 'يا بطلة', en: 'Champ', clips: ['name-hero.f'] },
};
