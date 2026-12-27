/** Word problems. The recorded story (`story.<lesson>.<n>` in the voice file) says no number; this text shows them on the screen. */
import type { BiText, Line } from '../../types';
import { hasLine } from '../../content/voice';
import { NOUNS } from '../../speech/numbers';
import { pick } from '../rng';
import { line } from './kit-say';
import type { GenCtx, Op, Problem } from './types';

export interface Story {
  /** 1, 2, 3, 4: the line is `story.<lesson>.<n>` */
  n: number;
  op: Op;
  /** {a} and {b} are the numbers of the sum, {c} the third one; {a:rider} writes the number with its noun in the right form */
  text: BiText;
  /** names of the two parts in the order of the numbers, for the story bar */
  parts?: [BiText, BiText];
  /** a comparison: the bar shows two rows and their difference */
  compare?: boolean;
  /** what the story does with a remainder */
  use?: 'add-one' | 'drop' | 'is-remainder';
}
/** nouns only seen on the screen; every noun of src/speech/numbers.ts works too */
interface Word { one: string; two: string; many: string; fem: boolean; unit?: boolean; en: [string, string] }
const EXTRA: Record<string, Word> = {
  crate: { one: 'قفص', two: 'قفصين', many: 'أقفاص', fem: false, en: ['crate', 'crates'] }, sack: { one: 'كيس', two: 'كيسين', many: 'أكياس', fem: false, en: ['bag', 'bags'] }, shelf: { one: 'رف', two: 'رفين', many: 'رفوف', fem: false, en: ['shelf', 'shelves'] }, team: { one: 'فريق', two: 'فريقين', many: 'فرق', fem: false, en: ['team', 'teams'] },
  table: { one: 'ترابيزة', two: 'ترابيزتين', many: 'ترابيزات', fem: true, en: ['table', 'tables'] }, cookie: { one: 'بسكوتة', two: 'بسكوتتين', many: 'بسكوتات', fem: true, en: ['cookie', 'cookies'] }, van: { one: 'ميكروباص', two: 'ميكروباصين', many: 'ميكروباصات', fem: false, en: ['van', 'vans'] }, player: { one: 'لاعب', two: 'لاعبين', many: 'لعيبة', fem: false, en: ['player', 'players'] },
};
const NOUN: Record<string, Word> = { ...NOUNS, ...EXTRA };
export const NOUNS_ON_SCREEN = Object.keys(NOUN);
/** "5 ركاب", "12 راكب", "103 ركاب", "بلدين (2)"; "1 rider", "5 riders" */
export function withNoun(n: number, noun: string, lang: 'ar' | 'en'): string {
  const f = NOUN[noun]; if (!f) throw new Error(`No noun "${noun}". There are: ${NOUNS_ON_SCREEN.join(', ')}`);
  const r = n % 100; if (lang === 'en') return `${n} ${f.en[n === 1 ? 0 : 1]}`;
  if (!f.unit && n === 1) return `${f.one} ${f.fem ? 'واحدة' : 'واحد'} (1)`; if (!f.unit && n === 2) return `${f.two} (2)`; return `${n} ${r >= 3 && r <= 10 ? f.many : f.one}`;
}
export function fillStory(text: BiText, nums: number[]): BiText {
  const put = (s: string, lang: 'ar' | 'en') => s.replace(/\{([a-d])(?::([a-z]+))?\}/g, (_, k: string, noun?: string) => { const n = nums['abcd'.indexOf(k)]; if (n === undefined) throw new Error(`Story needs {${k}}: "${s}"`); return noun ? withNoun(n, noun, lang) : String(n); });
  return { ar: put(text.ar, 'ar'), en: put(text.en, 'en') };
}
const b = (ar: string, en: string): BiText => ({ ar, en });
/** stories that suit any lesson, used until the lesson has its own; lines `story.any.<n>` */
export const ANY: Story[] = [
  { n: 1, op: '+', text: b('في العربية {a:rider}، وعلى الرصيف {b:rider}. هيبقوا كام راكب كلهم؟', 'There are {a:rider} on the train and {b:rider} on the platform. How many altogether?'), parts: [b('في العربية', 'on the train'), b('على الرصيف', 'on the platform')] },
  { n: 2, op: '+', text: b('جمعنا {a:shell} الصبح، و{b:shell} العصر. معانا كام صدفة كلهم؟', 'We found {a:shell} in the morning and {b:shell} later. How many altogether?'), parts: [b('الصبح', 'morning'), b('العصر', 'later')] },
  { n: 3, op: '-', text: b('كان في القطر {a:rider}، ونزل منهم {b}. فضل كام راكب؟', 'There were {a:rider} on the train. {b} got off. How many are left?'), parts: [b('نزلوا', 'got off'), b('فضلوا', 'stayed')] },
  { n: 4, op: '-', text: b('معانا {a:pound}، واشترينا تذكرة بـ {b}. الباقي كام جنيه؟', 'We have {a:pound}. A ticket costs {b}. How much is left?'), parts: [b('التذكرة', 'ticket'), b('الباقي', 'left')] },
  { n: 5, op: '*', text: b('عندنا {a:wagon}، وفي كل عربية {b:rider}. كام راكب كلهم؟', 'There are {a:wagon} with {b:rider} in each. How many riders altogether?') },
  { n: 6, op: '*', text: b('اشترينا {a:box} بيض، وفي كل علبة {b:egg}. معانا كام بيضة؟', 'We bought {a:box} of eggs with {b:egg} in each. How many eggs are there?') },
  { n: 7, op: '/', text: b('{a:rider} هيتوزّعوا بالتساوي على {b:town}. كل بلد هياخد كام راكب؟', '{a:rider} are shared equally among {b:town}. How many does each town get?') },
  { n: 8, op: '/', text: b('معانا {a:orange}، وهنحط في كل كيس {b}. هنملا كام كيس؟', 'We have {a:orange} and put {b} in each bag. How many bags can we fill?') },
  { n: 9, op: '/', use: 'add-one', text: b('{a:student} رايحين رحلة، وكل ميكروباص يشيل {b}. محتاجين كام ميكروباص عشان كلهم يركبوا؟', '{a:student} go on a trip. A van holds {b}. How many vans do they need?') },
  { n: 10, op: '/', use: 'drop', text: b('معانا {a:egg}، والعلبة بتاخد {b}. هنملا كام علبة كاملة؟', 'We have {a:egg}. A box holds {b}. How many full boxes can we make?') },
  { n: 11, op: '/', use: 'is-remainder', text: b('{a:orange} اتوزّعوا بالتساوي على {b:child}. كام برتقانة هتفضل؟', '{a:orange} are shared equally by {b:child}. How many are left over?') },
];
export interface Told { story: Story; text: BiText; line: Line }
/** a story of this lesson for this sum, or one of the general ones */
export function tell(ctx: GenCtx, p: Problem, ok: (s: Story) => boolean = () => true): Told | null {
  const fits = (s: Story) => (p.op === null || s.op === p.op) && ok(s), own = ((ctx.lesson.gen.args?.stories as Story[] | undefined) ?? []).filter(fits), list = own.length ? own : p.op ? ANY.filter(fits) : [];
  if (!list.length) return null;
  const s = pick(ctx.rng, list), id = own.length ? `story.${ctx.lesson.id}.${s.n}` : `story.any.${s.n}`;
  if (!hasLine(id)) throw new Error(`Lesson ${ctx.lesson.id}: story ${s.n} has no recorded line "${id}"`);
  const nums = p.op || p.more.length ? [p.a, p.b, ...p.more] : p.sum.filter((t) => /^\d+$/.test(t)).map(Number);
  return { story: s, text: fillStory(s.text, nums), line: line(ctx, id) };
}
