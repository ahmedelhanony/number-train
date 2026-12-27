/** Counted words on the screen: ٣ تذاكر, ١٥ تذكرة, تذكرتين. Owner: APP. */
import { getStage, stageTitle } from '../content';
import { toDigits } from '../engine';
import { t, type Tongue } from '../i18n';
import type { BiText, ChildProfile, StageId } from '../types';

export type Counted = 'ticket' | 'star' | 'lesson' | 'question' | 'year';
export const counted = (who: Tongue, what: Counted, n: number): string => t(who, `app.n.${what}.${n <= 2 ? n : n <= 10 ? 'few' : 'many'}`, n > 2 ? { n } : {});
/** the name as typed, or "champ" for a child who only said it */
export const nameOf = (p: ChildProfile): string => p.name || t({ lang: p.lang, digits: p.digits, gender: p.gender }, 'app.champ');
/** a title of the curriculum in the child's language and digits */
export const titled = (who: Tongue, b: BiText): string => toDigits(b[who.lang], who.lang === 'en' ? 'latn' : who.digits);
/** "طنطا" and what is learned there; Aswan is not a stage */
export function placeOf(who: Tongue, id: StageId): { place: string; topic: string } {
  if (id === 'aswan') return { place: who.lang === 'ar' ? 'أسوان' : 'Aswan', topic: t(who, 'app.train.aswan') };
  const { place, topic } = stageTitle(getStage(id), who.lang); return { place: titled(who, { ar: place, en: place }), topic: titled(who, { ar: topic, en: topic }) };
}
/** the parent's pages: their own language, no gender */
export const parentTongue = (lang: 'ar' | 'en', gender: 'm' | 'f' = 'm'): Tongue => ({ lang, digits: lang === 'ar' ? 'arab' : 'latn', gender });
