/** Language rules of a film script. */
import type { Lang } from '../../src/types';
import { bare } from '../../src/speech/arabic';
import { NAMES } from '../../src/speech/names';
import { countRun, numbersIn, wordsOf } from '../../src/video/words';

/** longest sentence in words; numbers said while counting are one word */
export const LONGEST: Record<Lang, number> = { ar: 13, en: 12 };
export function longSentences(text: string, lang: Lang): string[] {
  return text.split(/(?<=[.!?؟])\s+/).filter((s) => { const w = wordsOf(s), run = countRun(w, numbersIn(w, lang)).length; return w.length - Math.max(0, run - 1) > LONGEST[lang]; });
}
/** Egyptian number words that are often typed in another way */
const OTHER: Record<string, string> = { اثنين: 'اتنين', إتنين: 'اتنين', اثنان: 'اتنين', ثلاثة: 'تلاتة', تلاته: 'تلاتة', اربعة: 'أربعة', اربعه: 'أربعة', أربعه: 'أربعة', خمسه: 'خمسة', سته: 'ستة', سبعه: 'سبعة', ثمانية: 'تمانية', تمنية: 'تمانية', تمانيه: 'تمانية', تسعه: 'تسعة', عشره: 'عشرة', احداشر: 'حداشر', إحداشر: 'حداشر', إتناشر: 'اتناشر', تلاتاشر: 'تلتاشر', اربعتاشر: 'أربعتاشر', ثلاثين: 'تلاتين', اربعين: 'أربعين', ثمانين: 'تمانين', ميه: 'مية', مئة: 'مية', مائة: 'مية', الف: 'ألف' };
/** words to one child, praise of the child, and words that sound like school marks */
const BANNED: Record<Lang, RegExp> = {
  ar: /^(و?(شاطر|شاطرة|شطار|برافو|بطل|بطلة|إنت|إنتي|انت|انتي|شوف|شوفي|بص|بصي|قول|قولي|اكتب|اكتبي|جرب|جربي|اختار|اختاري|دوس|دوسي|المس|المسي|اختبار|امتحان|فاشل|غبي))$/,
  en: /^(smart|genius|test|exam|stupid|oh-five)$/,
};
const NOT_IN_HINT: Record<Lang, RegExp> = { ar: /^(غلط|خطأ)$/, en: /^(wrong|incorrect|mistake)$/ };
/** library names that are also everyday words */
const WORDS = new Set('نور هنا حلا ملك فرح أمل جنى نادر شهد شروق ضحى هدى ندى صالح سليم شريف أمير أميرة كريم خالد عادل زين سيف نوح آية أسماء إيمان مالك ريم غزل علي عمر عمرو حسن لارا مايا سامي هاني باسل فارس ناصر حازم عاصم'.split(' '));
const PEOPLE = new Set(NAMES.map((n) => bare(n.ar)).filter((n) => !WORDS.has(n)));

export function textProblems(text: string, lang: Lang, hint = false): string[] {
  const out: string[] = []; if (!text.trim()) return ['the sentence is empty'];
  if (/[0-9٠-٩۰-۹]/.test(text)) out.push('a number is written with digits');
  if (lang === 'ar' && /[A-Za-z]/.test(text)) out.push('Latin letters in the Arabic text');
  if (lang === 'en' && /[\u0600-\u06FF]/.test(text)) out.push('Arabic letters in the English text');
  for (const w of wordsOf(text)) {
    if (lang === 'ar' && OTHER[w.k]) out.push(`write "${OTHER[w.k]}", not "${w.t}"`);
    if (BANNED[lang].test(w.k) || (hint && NOT_IN_HINT[lang].test(w.k))) out.push(`the word "${w.t}" is not used`);
    if (lang === 'ar' && PEOPLE.has(w.k)) out.push(`the name "${w.t}"`);
  }
  if (lang === 'en' && /\bhundred and\b/i.test(text)) out.push('"hundred and" is not used');
  for (const s of longSentences(text, lang)) out.push(`too long (${wordsOf(s).length} words): "${s.slice(0, 46)}…"`);
  return out;
}
