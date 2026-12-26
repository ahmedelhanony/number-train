/** Digit style. Owner: ENGINE. All content is stored with ASCII digits and changed here when shown. */
import type { Digits, Lang, Variant } from '../types';

export const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
export const toLatn = (s: string): string => s.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
export const toArab = (s: string): string => s.replace(/[0-9]/g, (d) => AR_DIGITS[+d]!);
export const toDigits = (text: string, digits: Digits): string => (digits === 'latn' ? toLatn(text) : toArab(text));
/** 7,346,820 or ٧٬٣٤٦٬٨٢٠ */
export const formatNumber = (n: number, digits: Digits): string => toDigits(String(n).replace(/\B(?=(\d{3})+$)/g, digits === 'latn' ? ',' : '\u066C'), digits);
export const formatEquation = (tokens: string[], digits: Digits): { dir: 'rtl' | 'ltr'; tokens: string[] } => ({ dir: digits === 'arab' ? 'rtl' : 'ltr', tokens: tokens.map((t) => toDigits(t, digits)) });
export const variantOf = (lang: Lang, digits: Digits): Variant => (lang === 'en' ? 'en-latn' : digits === 'arab' ? 'ar-arab' : 'ar-latn');
