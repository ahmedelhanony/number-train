/** The only place where a number becomes words. Owner: VOICE. Rules: docs/spec/07-voice.md */
import type { Lang } from '../types';

const O = ['صفر', 'واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة', 'عشرة', 'حداشر', 'اتناشر', 'تلتاشر', 'أربعتاشر', 'خمستاشر', 'ستاشر', 'سبعتاشر', 'تمنتاشر', 'تسعتاشر'];
/** before a counted plural: 3..10 */
const S = ['', '', '', 'تلات', 'أربع', 'خمس', 'ست', 'سبع', 'تمن', 'تسع', 'عشر'];
const T = ['', '', 'عشرين', 'تلاتين', 'أربعين', 'خمسين', 'ستين', 'سبعين', 'تمانين', 'تسعين'];
const H = ['', 'مية', 'متين', 'تلتمية', 'ربعمية', 'خمسمية', 'ستمية', 'سبعمية', 'تمنمية', 'تسعمية'];
/** right before a counted noun */
const HC = ['', 'ميت', 'متين', 'تلتميت', 'ربعميت', 'خمسميت', 'ستميت', 'سبعميت', 'تمنميت', 'تسعميت'];

function below1000(n: number, counted = false): string {
  const h = Math.floor(n / 100), r = n % 100, p: string[] = [];
  if (h) p.push(counted && r === 0 ? HC[h]! : H[h]!);
  if (r) { if (r < 20) p.push(O[r]!); else { const u = r % 10, t = Math.floor(r / 10); p.push(u ? `${O[u]} و${T[t]}` : T[t]!); } }
  return p.join(' و');
}
function thousands(k: number): string {
  const r = k % 100, h = k - r, head = h ? `${below1000(h)} و` : '';
  if (r === 1) return `${head}ألف`;
  if (r === 2) return `${head}ألفين`;
  if (r >= 3 && r <= 10) return `${head}${S[r]} تلاف`;
  return `${below1000(k, true)} ألف`;
}
function sayAr(n: number): string {
  if (n === 0) return O[0]!;
  const p: string[] = [];
  for (const [v, w] of [[1e9, 'مليار'], [1e6, 'مليون']] as const) { const q = Math.floor(n / v); n %= v; if (q === 1) p.push(w); else if (q) p.push(`${below1000(q, true)} ${w}`); }
  const k = Math.floor(n / 1000); n %= 1000;
  if (k) p.push(thousands(k));
  if (n) p.push(below1000(n));
  return p.join(' و');
}
const E1 = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const E2 = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function e3(n: number): string {
  const h = Math.floor(n / 100), r = n % 100, p: string[] = [];
  if (h) p.push(`${E1[h]} hundred`);
  if (r) p.push(r < 20 ? E1[r]! : E2[Math.floor(r / 10)]! + (r % 10 ? `-${E1[r % 10]}` : ''));
  return p.join(' ');
}
function sayEn(n: number): string {
  if (n === 0) return 'zero';
  const p: string[] = [];
  for (const [v, w] of [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']] as const) { const q = Math.floor(n / v); n %= v; if (q) p.push(`${e3(q)} ${w}`); }
  if (n) p.push(e3(n));
  return p.join(', ');
}
export const sayNumber = (n: number, lang: Lang): string => (lang === 'ar' ? sayAr(n) : sayEn(n));

export interface Noun { one: string; two: string; many: string; fem: boolean }
export const NOUNS = {
  rider: { one: 'راكب', two: 'راكبين', many: 'ركاب', fem: false },
  wagon: { one: 'عربية', two: 'عربيتين', many: 'عربيات', fem: true },
  flower: { one: 'وردة', two: 'وردتين', many: 'وردات', fem: true },
} satisfies Record<string, Noun>;

/** Egyptian counting: 2 has its own form, 3-10 take a plural, 11 and up take the singular */
export function sayCount(n: number, noun: Noun): string {
  const { one, two, many, fem } = noun;
  if (n === 0) return `ولا ${one}`;
  if (n === 1) return `${one} ${fem ? 'واحدة' : 'واحد'}`;
  if (n === 2) return two;
  if (n <= 10) return `${S[n]} ${many}`;
  const r = n % 100, base = n - r, head = base ? sayAr(base) : '';
  if (r === 0) return `${sayAr(n).replace(/مية$/, 'ميت')} ${one}`;
  if (base && r === 1) return `${head} و${one}`;
  if (base && r === 2) return `${head} و${two}`;
  if (base && r <= 10) return `${head} و${S[r]} ${many}`;
  return `${sayAr(n)} ${one}`;
}
const OPS = {
  ar: { '+': 'زائد', '-': 'ناقص', '*': 'في', '/': 'على', '=': 'يساوي' },
  en: { '+': 'plus', '-': 'minus', '*': 'times', '/': 'divided by', '=': 'equals' },
} as const;
export type Op = '+' | '-' | '*' | '/';
/** "8+5" or "72/3=24" */
export function sayEquation(equation: string, lang: Lang): string {
  const m = equation.match(/^(\d+)([+\-*/])(\d+)(?:=(\d+))?$/);
  if (!m) throw new Error(`Not an equation: ${equation}`);
  const w = OPS[lang];
  const s = `${sayNumber(+m[1]!, lang)} ${w[m[2] as Op]} ${sayNumber(+m[3]!, lang)}`;
  return m[4] ? `${s} ${w['=']} ${sayNumber(+m[4], lang)}` : s;
}
