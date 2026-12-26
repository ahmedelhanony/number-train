/** Counted words on the screen: ٣ تذاكر, ١٥ تذكرة, تذكرتين. Owner: APP. */
import { t, type Tongue } from '../i18n';
import type { ChildProfile } from '../types';

export type Counted = 'ticket' | 'star' | 'lesson' | 'question' | 'year';
export const counted = (who: Tongue, what: Counted, n: number): string => t(who, `app.n.${what}.${n <= 2 ? n : n <= 10 ? 'few' : 'many'}`, n > 2 ? { n } : {});
/** the name as typed, or "champ" for a child who only said it */
export const nameOf = (p: ChildProfile): string => p.name || t({ lang: p.lang, digits: p.digits, gender: p.gender }, 'app.champ');
/** the parent's pages: their own language, no gender */
export const parentTongue = (lang: 'ar' | 'en', gender: 'm' | 'f' = 'm'): Tongue => ({ lang, digits: lang === 'ar' ? 'arab' : 'latn', gender });
