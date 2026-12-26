/** The only place where a number becomes words. Owner: VOICE. Rules: docs/spec/07-voice.md */
import type { Lang } from '../types';

const O = ['صفر', 'واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة', 'عشرة', 'حداشر', 'اتناشر', 'تلتاشر', 'أربعتاشر', 'خمستاشر', 'ستاشر', 'سبعتاشر', 'تمنتاشر', 'تسعتاشر'];
/** before a counted plural: 3..10 */
const S = ['', '', '', 'تلات', 'أربع', 'خمس', 'ست', 'سبع', 'تمن', 'تسع', 'عشر'];
const T = ['', '', 'عشرين', 'تلاتين', 'أربعين', 'خمسين', 'ستين', 'سبعين', 'تمانين', 'تسعين'];
const H = ['', 'مية', 'متين', 'تلتمية', 'ربعمية', 'خمسمية', 'ستمية', 'سبعمية', 'تمنمية', 'تسعمية'];
/** a round hundred right before what is counted: "ميت راكب", "تلتميت ألف" */
const beforeNoun = (words: string): string => words.replace(/مية$/, 'ميت');

function under1000(n: number): string {
  const h = Math.floor(n / 100), r = n % 100, p: string[] = [];
  if (h) p.push(H[h]!);
  if (r && r < 20) p.push(O[r]!);
  else if (r) { const u = r % 10, t = T[Math.floor(r / 10)]!; p.push(u ? `${O[u]} و${t}` : t); }
  return p.join(' و');
}
function thousands(k: number): string {
  if (k === 1) return 'ألف';
  if (k === 2) return 'ألفين';
  const r = k % 100, h = k - r;
  if (r >= 3 && r <= 10) return `${h ? `${under1000(h)} و` : ''}${S[r]} تلاف`;
  return `${beforeNoun(under1000(k))} ألف`;
}
function sayAr(n: number): string {
  if (n === 0) return O[0]!;
  const p: string[] = [];
  for (const [v, w] of [[1e9, 'مليار'], [1e6, 'مليون']] as const) { const q = Math.floor(n / v); n %= v; if (q) p.push(q === 1 ? w : `${beforeNoun(under1000(q))} ${w}`); }
  const k = Math.floor(n / 1000); n %= 1000;
  if (k) p.push(thousands(k));
  if (n) p.push(under1000(n));
  return p.join(' و');
}

const E1 = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const E10 = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function enUnder1000(n: number): string {
  const h = Math.floor(n / 100), r = n % 100, p: string[] = [];
  if (h) p.push(`${E1[h]} hundred`);
  if (r) p.push(r < 20 ? E1[r]! : E10[Math.floor(r / 10)]! + (r % 10 ? `-${E1[r % 10]}` : ''));
  return p.join(' ');
}
function sayEn(n: number): string {
  if (n === 0) return E1[0]!;
  const p: string[] = [];
  for (const [v, w] of [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']] as const) { const q = Math.floor(n / v); n %= v; if (q) p.push(`${enUnder1000(q)} ${w}`); }
  if (n) p.push(enUnder1000(n));
  return p.join(', ');
}

/** 0 to 999,999,999,999 */
export function sayNumber(n: number, lang: Lang): string {
  if (!Number.isInteger(n) || n < 0 || n >= 1e12) throw new Error(`Cannot say ${n}`);
  return lang === 'ar' ? sayAr(n) : sayEn(n);
}

const ORD_AR = [['الأول', 'الأولى'], ['التاني', 'التانية'], ['التالت', 'التالتة'], ['الرابع', 'الرابعة'], ['الخامس', 'الخامسة'], ['السادس', 'السادسة'], ['السابع', 'السابعة'], ['التامن', 'التامنة'], ['التاسع', 'التاسعة'], ['العاشر', 'العاشرة']];
const ORD_EN = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
/** first to tenth: "التالت", "third" */
export function sayOrdinal(n: number, lang: Lang, fem = false): string {
  const w = lang === 'ar' ? ORD_AR[n - 1]?.[fem ? 1 : 0] : ORD_EN[n - 1];
  if (!w) throw new Error(`No ordinal for ${n}`);
  return w;
}

export interface Noun {
  one: string; two: string; many: string; fem: boolean;
  /** money and measures stay as they are: "خمسة جنيه" */
  unit?: boolean;
}
interface AppNoun extends Noun { en: [one: string, many: string]; /** counts up to this number are recorded: "تلات بطات" */ rec: number }
const n = (one: string, two: string, many: string, g: 'm' | 'f' | 'unit', en: string, ens = `${en}s`, rec = 0): AppNoun => ({ one, two, many, fem: g === 'f', ...(g === 'unit' && { unit: true }), en: [en, ens], rec });

/** Everything the app counts. The ids of drawn things are the same as in src/shapes/states.ts. */
export const NOUNS = {
  rider: n('راكب', 'راكبين', 'ركاب', 'm', 'rider', undefined, 100),
  wagon: n('عربية', 'عربيتين', 'عربيات', 'f', 'wagon', undefined, 100),
  flower: n('وردة', 'وردتين', 'وردات', 'f', 'flower', undefined, 100),
  bird: n('عصفور', 'عصفورين', 'عصافير', 'm', 'bird', undefined, 10),
  duck: n('بطة', 'بطتين', 'بطات', 'f', 'duck', undefined, 10),
  rabbit: n('أرنب', 'أرنبين', 'أرانب', 'm', 'rabbit', undefined, 10),
  butterfly: n('فراشة', 'فراشتين', 'فراشات', 'f', 'butterfly', 'butterflies', 10),
  bee: n('نحلة', 'نحلتين', 'نحلات', 'f', 'bee', undefined, 10),
  apple: n('تفاحة', 'تفاحتين', 'تفاحات', 'f', 'apple', undefined, 10),
  date: n('تمرة', 'تمرتين', 'تمرات', 'f', 'date', undefined, 10),
  carrot: n('جزرة', 'جزرتين', 'جزرات', 'f', 'carrot', undefined, 10),
  egg: n('بيضة', 'بيضتين', 'بيضات', 'f', 'egg', undefined, 10),
  star: n('نجمة', 'نجمتين', 'نجوم', 'f', 'star', undefined, 10),
  train: n('قطر', 'قطرين', 'قطارات', 'm', 'train'),
  station: n('محطة', 'محطتين', 'محطات', 'f', 'station'),
  platform: n('رصيف', 'رصيفين', 'أرصفة', 'm', 'platform'),
  town: n('بلد', 'بلدين', 'بلاد', 'm', 'town'),
  seat: n('كرسي', 'كرسيين', 'كراسي', 'm', 'seat'),
  chair: n('كرسي', 'كرسيين', 'كراسي', 'm', 'chair'),
  ticket: n('تذكرة', 'تذكرتين', 'تذاكر', 'f', 'ticket'),
  bus: n('أتوبيس', 'أتوبيسين', 'أتوبيسات', 'm', 'bus', 'buses'),
  boat: n('مركب', 'مركبين', 'مراكب', 'f', 'boat'),
  bag: n('شنطة', 'شنطتين', 'شنط', 'f', 'bag'),
  student: n('تلميذ', 'تلميذين', 'تلاميذ', 'm', 'student'),
  child: n('طفل', 'طفلين', 'أطفال', 'm', 'child', 'children'),
  boy: n('ولد', 'ولدين', 'ولاد', 'm', 'boy'),
  girl: n('بنت', 'بنتين', 'بنات', 'f', 'girl'),
  pound: n('جنيه', 'اتنين جنيه', 'جنيه', 'unit', 'pound'),
  meter: n('متر', 'اتنين متر', 'متر', 'unit', 'meter'),
  kilo: n('كيلو', 'اتنين كيلو', 'كيلو', 'unit', 'kilo'),
  coin: n('عملة', 'عملتين', 'عملات', 'f', 'coin'),
  eggbox: n('كرتونة بيض', 'كرتونتين بيض', 'كراتين بيض', 'f', 'carton of eggs', 'cartons of eggs'),
  carton: n('كرتونة', 'كرتونتين', 'كراتين', 'f', 'carton'),
  box: n('علبة', 'علبتين', 'علب', 'f', 'box', 'boxes'),
  sandwich: n('ساندوتش', 'ساندوتشين', 'ساندوتشات', 'm', 'sandwich', 'sandwiches'),
  bread: n('رغيف', 'رغيفين', 'أرغفة', 'm', 'loaf of bread', 'loaves of bread'),
  milk: n('علبة لبن', 'علبتين لبن', 'علب لبن', 'f', 'carton of milk', 'cartons of milk'),
  cake: n('تورتة', 'تورتتين', 'تورتات', 'f', 'cake'),
  candle: n('شمعة', 'شمعتين', 'شمعات', 'f', 'candle'),
  orange: n('برتقانة', 'برتقانتين', 'برتقانات', 'f', 'orange'),
  banana: n('موزة', 'موزتين', 'موزات', 'f', 'banana'),
  fish: n('سمكة', 'سمكتين', 'سمكات', 'f', 'fish', 'fish'),
  cat: n('قطة', 'قطتين', 'قطط', 'f', 'cat'),
  tree: n('شجرة', 'شجرتين', 'شجرات', 'f', 'tree'),
  leaf: n('ورقة شجر', 'ورقتين شجر', 'ورقات شجر', 'f', 'leaf', 'leaves'),
  stone: n('حجر', 'حجرين', 'أحجار', 'm', 'stone'),
  shell: n('صدفة', 'صدفتين', 'صدفات', 'f', 'shell'),
  pyramid: n('هرم', 'هرمين', 'أهرام', 'm', 'pyramid'),
  ball: n('كورة', 'كورتين', 'كور', 'f', 'ball'),
  balloon: n('بلونة', 'بلونتين', 'بلونات', 'f', 'balloon'),
  kite: n('طيارة ورق', 'طيارتين ورق', 'طيارات ورق', 'f', 'kite'),
  drum: n('طبلة', 'طبلتين', 'طبل', 'f', 'drum'),
  toy: n('لعبة', 'لعبتين', 'لعب', 'f', 'toy'),
  book: n('كتاب', 'كتابين', 'كتب', 'm', 'book'),
  page: n('صفحة', 'صفحتين', 'صفحات', 'f', 'page'),
  notebook: n('كراسة', 'كراستين', 'كراريس', 'f', 'notebook'),
  pen: n('قلم', 'قلمين', 'أقلام', 'm', 'pen'),
  lamp: n('لمبة', 'لمبتين', 'لمبات', 'f', 'lamp'),
  shirt: n('قميص', 'قميصين', 'قمصان', 'm', 'shirt'),
  button: n('زرار', 'زرارين', 'زراير', 'm', 'button'),
  key: n('مفتاح', 'مفتاحين', 'مفاتيح', 'm', 'key'),
  cup: n('كوباية', 'كوبايتين', 'كوبايات', 'f', 'cup'),
  spoon: n('معلقة', 'معلقتين', 'معالق', 'f', 'spoon'),
  plate: n('طبق', 'طبقين', 'أطباق', 'm', 'plate'),
  bottle: n('إزازة', 'إزازتين', 'أزايز', 'f', 'bottle'),
  bead: n('خرزة', 'خرزتين', 'خرزات', 'f', 'bead'),
  cube: n('مكعب', 'مكعبين', 'مكعبات', 'm', 'cube'),
  bed: n('حوض', 'حوضين', 'حياض', 'm', 'flower bed'),
  finger: n('صباع', 'صباعين', 'صوابع', 'm', 'finger'),
  hand: n('إيد', 'إيدين', 'إيدين', 'f', 'hand'),
  tile: n('بلاطة', 'بلاطتين', 'بلاطات', 'f', 'tile'),
  door: n('باب', 'بابين', 'أبواب', 'm', 'door'),
  house: n('بيت', 'بيتين', 'بيوت', 'm', 'house'),
  room: n('أوضة', 'أوضتين', 'أوض', 'f', 'room'),
  step: n('خطوة', 'خطوتين', 'خطوات', 'f', 'step'),
  jump: n('نطة', 'نطتين', 'نطات', 'f', 'jump'),
  time: n('مرة', 'مرتين', 'مرات', 'f', 'time'),
  row: n('صف', 'صفين', 'صفوف', 'm', 'row'),
  column: n('عمود', 'عمودين', 'عواميد', 'm', 'column'),
  group: n('مجموعة', 'مجموعتين', 'مجموعات', 'f', 'group'),
  part: n('جزء', 'جزئين', 'أجزاء', 'm', 'part'),
  square: n('مربع', 'مربعين', 'مربعات', 'm', 'square'),
  line: n('خط', 'خطين', 'خطوط', 'm', 'line'),
  dot: n('نقطة', 'نقطتين', 'نقط', 'f', 'dot'),
  digit: n('رقم', 'رقمين', 'أرقام', 'm', 'digit'),
  number: n('عدد', 'عددين', 'أعداد', 'm', 'number'),
  place: n('خانة', 'خانتين', 'خانات', 'f', 'place'),
  ten: n('عشرة', 'عشرتين', 'عشرات', 'f', 'ten'),
  hundred: n('مية', 'ميتين', 'مئات', 'f', 'hundred'),
  chunk: n('دفعة', 'دفعتين', 'دفعات', 'f', 'chunk'),
  card: n('كارت', 'كارتين', 'كروت', 'm', 'card'),
  question: n('سؤال', 'سؤالين', 'أسئلة', 'm', 'question'),
  problem: n('مسألة', 'مسألتين', 'مسائل', 'f', 'problem'),
  try: n('محاولة', 'محاولتين', 'محاولات', 'f', 'try', 'tries'),
  story: n('حكاية', 'حكايتين', 'حكايات', 'f', 'story', 'stories'),
  way: n('طريقة', 'طريقتين', 'طرق', 'f', 'way'),
  lesson: n('درس', 'درسين', 'دروس', 'm', 'lesson'),
  second: n('ثانية', 'ثانيتين', 'ثواني', 'f', 'second'),
  minute: n('دقيقة', 'دقيقتين', 'دقايق', 'f', 'minute'),
  hour: n('ساعة', 'ساعتين', 'ساعات', 'f', 'hour'),
  day: n('يوم', 'يومين', 'تيام', 'm', 'day'),
  week: n('أسبوع', 'أسبوعين', 'أسابيع', 'm', 'week'),
} satisfies Record<string, AppNoun>;
export type NounId = keyof typeof NOUNS;

/** Egyptian counting: 2 has its own form, 3-10 take a plural, 11 and up take the singular */
export function sayCount(count: number, noun: Noun): string {
  const { one, two, many, fem, unit } = noun;
  if (count === 0) return `ولا ${one}`;
  if (count === 1) return `${one} ${fem ? 'واحدة' : 'واحد'}`;
  if (count === 2) return two;
  const r = count % 100;
  if (!unit && r >= 3 && r <= 10) return `${count > r ? `${sayAr(count - r)} و` : ''}${S[r]} ${many}`;
  return `${beforeNoun(sayNumber(count, 'ar'))} ${one}`;
}

export type Op = '+' | '-' | '*' | '/';
const SIGNS: Record<Lang, Record<string, string>> = {
  ar: { '+': 'زائد', '-': 'ناقص', '*': 'في', '/': 'على', '=': 'يساوي', '?': 'كام', r: 'والباقي' },
  en: { '+': 'plus', '-': 'minus', '*': 'times', '/': 'divided by', '=': 'equals', '?': 'what', r: 'remainder' },
};
/** "8+5", "72/3=24", "17/5=3r2", "7+5+3=15", "8+?=13" */
export function sayEquation(equation: string, lang: Lang): string {
  const term = String.raw`(?:\d+|\?)`;
  if (!new RegExp(`^${term}(?:[+\\-*/]${term})+(?:=${term}(?:r\\d+)?)?$`).test(equation)) throw new Error(`Not an equation: ${equation}`);
  const words = equation.match(/\d+|./g)!.map((t) => (/\d/.test(t) ? sayNumber(Number(t), lang) : SIGNS[lang][t]!));
  return words.join(' ').replace(/ remainder/, ', remainder');
}
