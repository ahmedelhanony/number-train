/** Turns one description of a sum into every question type of the trains. Guide: docs/BUILDER.md */
import type { Line, Question, QuestionType } from '../../types';
import { TYPE_INFO, choiceCount, nearestLevel } from './kit-levels';
import { sumOfPrompt } from './kit-numbers';
import { without } from './kit-pics';
import { line } from './kit-say';
import { solved } from './kit-sums';
import { NUMBERS, raceFacts } from './builder-numbers';
import { SUMS } from './builder-sums';
import { toolChoices, valueOf, isNumber, type Body, type Maker, type Sum, type Tools } from './builder-tools';
import type { GenCtx, Generator, Problem } from './types';

const { 'fix-lines': _lines, ...sums } = SUMS, { bigger, ...numbers } = NUMBERS;
export const MAKERS: Partial<Record<QuestionType, Maker>> = { ...sums, ...numbers };
/** types that ask about the main thing of the lesson instead of the sum when `p.main` is set */
const PLAIN: ReadonlySet<QuestionType> = new Set<QuestionType>(['choose-number', 'drag-number', 'type-answer']);

const HELPED: ReadonlySet<QuestionType> = new Set<QuestionType>(['choose-number', 'drag-number', 'type-answer', 'word-problem', 'missing-number', 'next-step']);
/** Changes one type: gets the problem, the tools and the normal question (call `base()`), returns the new one or null to draw other numbers. */
export type Override = (p: Problem, t: Tools, base: () => Body | null) => Body | null;
export type Overrides = Partial<Record<QuestionType, Override>>;
export type Make = (ctx: GenCtx) => Problem;

const TRIES = 120;
/** 0 fresh, 1 the card was just used, 2 the same question was just asked */
export function staleness(q: Pick<Question, 'cardId' | 'prompt'>, avoid: readonly string[] | undefined): 0 | 1 | 2 {
  if (!avoid?.length) return 0;
  const sum = sumOfPrompt(q.prompt), same = avoid.some((a) => a === q.prompt || (sum !== null && sumOfPrompt(a) === sum));
  return same ? 2 : !q.cardId.startsWith('lesson:') && avoid.includes(q.cardId) ? 1 : 0;
}
export function assemble(ctx: GenCtx, cardId: string, b: Body): Question {
  return { id: `${ctx.lesson.id}:${ctx.type}:${ctx.level}:${b.prompt}:${Math.floor(ctx.rng() * 1679616).toString(36)}`, lessonId: ctx.lesson.id, cardId: b.cardId ?? cardId, type: ctx.type, level: ctx.level, prompt: b.prompt, answer: b.answer, choices: b.choices ?? [], audioId: b.audioId ?? null, ask: b.ask, show: b.show, widget: b.widget, solve: b.solve };
}
/** other sums of the lesson with other answers; when it has too few, neighbours one step away */
function others(ctx: GenCtx, make: Make, p: Problem, count: number): Sum[] {
  const out: Sum[] = [], seen = new Set([p.answer]), add = (s: Sum) => { if (out.length < count && !seen.has(s.answer) && !s.answer.includes('r')) { seen.add(s.answer); out.push(s); } };
  const { avoid: _a, ...free } = ctx;
  for (let i = 0; i < 60 && out.length < count; i++) { const x = make(free); add({ sum: x.sum, prompt: x.prompt, answer: x.answer }); }
  if (p.op) for (let k = 1; k < 12 && out.length < count; k++) for (const b of [p.b + k, p.b - k]) { if (b < 1 || (p.op === '-' && b > p.a)) continue; const a = p.op === '/' ? Number(p.answer.split('r')[0]) * p.b + k * p.b : p.a, y = p.op === '/' ? p.b : b, sum = [String(a), p.op, String(y)]; add({ sum, prompt: sum.join(''), answer: String(valueOf(sum)) }); }
  return out;
}
function tools(ctx: GenCtx, make: Make, p: Problem): Tools {
  const n = choiceCount(ctx.lesson.world, ctx.level);
  return { ctx, level: ctx.level, n, pic: ctx.level <= 3, others: (count) => others(ctx, make, p, count), say: (id): Line => line(ctx, id), choices: toolChoices(ctx, n) };
}
/** what a problem really asks for this type */
export function ask(ctx: GenCtx, make: Make, p: Problem, override?: Override): Body | null {
  const { type } = ctx, own = p.main && PLAIN.has(type) ? (p.main === 'bigger' ? bigger : MAKERS[p.main]) : type === 'hear-and-type' && p.main === 'hear-big' ? MAKERS['hear-big'] : undefined, maker = own ?? MAKERS[type];
  if (!maker) throw new Error(`Lesson ${ctx.lesson.id}: "${type}" is a garden type, use fromGarden()`);
  const t = tools(ctx, make, p), base = () => maker(p, t), b = override ? override(p, t, base) : base();
  // help must not give the answer away; jumping back 18, 15, 12 ... passes the quotient only by chance
  if (!b?.show.shape || !HELPED.has(type) || !isNumber(b.answer) || b.prompt.split(/\D+/).includes(b.answer) || (p.op === '/' && b.show.shape.shape === 'openLine')) return b;
  const { shape: full, ...show } = b.show, shape = without(full, +b.answer);
  return { ...b, show: shape ? { ...show, shape } : show };
}
/** `make` describes one sum with new numbers on every call */
export function fromProblem(make: Make, overrides: Overrides = {}): Generator {
  return (asked) => {
    const ctx: GenCtx = { ...asked, level: nearestLevel(asked.type, asked.lesson.world, asked.level) }; let best: { q: Question; s: number } | null = null, why = '';
    for (let i = 0; i < TRIES; i++) {
      let p = make(ctx);
      // the race of a written lesson runs on the facts its steps need
      if (ctx.level === 7 && p.written && ctx.type !== 'written' && ctx.type !== 'word-problem' && ctx.type !== 'missing-digit') { const facts = raceFacts(p); if (!facts.length && i < TRIES / 2) continue; const f = facts[Math.floor(ctx.rng() * facts.length)]; if (f) p = solved(ctx, f.op, f.a, f.b); }
      const body = ask(ctx, make, p, overrides[ctx.type]); if (!body) { why = p.prompt; continue; }
      const q = assemble(ctx, p.cardId, body), s = staleness(q, ctx.avoid); if (s === 0) return q;
      if (!best || s < best.s) best = { q, s };
    }
    if (best) return best.q;
    throw new Error(`Lesson ${ctx.lesson.id}: "${ctx.type}" cannot be made from its sums (last tried ${why || 'nothing'}). ${HINT[ctx.type] ?? 'Take the type out of questionTypes, widen "numbers", or write an override.'}`);
  };
}
const HINT: Partial<Record<QuestionType, string>> = {
  'hear-and-type': 'List recorded sums in gen.args.heard, like "47+38".', 'hear-big': 'List the numbers in gen.args.heard, like "607".', 'read-big': 'List at least three numbers that sound alike in gen.args.heard.',
  'order-steps': 'It needs three or four steps that can be done in one order only.', 'fastest-way': 'It needs two correct ways, one shorter than the other.', 'fix-mistake': 'It needs two steps with a sum in each.', 'word-problem': 'Add stories to gen.args.stories.', 'build-bar': 'It needs a + or - story with "parts".', estimate: 'It needs a number of 20 or more.', written: 'It needs a number of 10 or more.',
};
export { TYPE_INFO, isNumber };
export type { Body, Maker, Sum, Tools } from './builder-tools';
