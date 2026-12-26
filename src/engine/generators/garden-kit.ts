/** One garden number, two groups or one little story, turned into all garden types. Everything is picture, sound and touch. Guide: docs/BUILDER.md */
import type { NumRange, ShapeSpec } from '../../types';
import { spec, type CritterKind, type ThingKind } from '../../shapes/states';
import { lessonCardId, numberCardId } from '../facts';
import { int, pick } from '../rng';
import { assemble, staleness } from './builder';
import type { Body } from './builder-tools';
import { TYPE_INFO, choiceCount, nearestLevel } from './kit-levels';
import { choices, nearNumbers } from './kit-mistakes';
import { numbers } from './kit-numbers';
import type { GenCtx, Generator, Wrong } from './types';
import type { Choice, Label, QuestionType } from '../../types';
import { GARDEN_MAKERS } from './garden-kit-makers';

export type Thing = ThingKind | CritterKind;
/** Everything a garden question can need. Give one number, or two groups, or a story; the rest is filled in. */
export interface GardenProblem {
  /** the number of this question */
  n: number;
  /** choices, path tiles and neighbours stay inside */
  range: NumRange;
  /** the second group of more-less */
  other: number;
  /** the part the child sees when a part is hidden */
  seen: number;
  /** the bed has `start` flowers, the child makes it `goal` */
  start: number;
  goal: number;
  /** things that come or go */
  a: number; op: '+' | '-'; b: number;
  thing: Thing;
  look: Look;
  cardId: string;
}
export type Look = 'bed' | 'scatter' | 'fingers';
interface GardenArgs { focus?: number | number[]; range?: NumRange; things?: Thing[]; looks?: Look[] }
const argsOf = (ctx: GenCtx): GardenArgs => (ctx.lesson.gen.args ?? {}) as GardenArgs;

/** the lesson's new number most of the time, a known one in between */
function focused(ctx: GenCtx): number {
  const f = argsOf(ctx).focus, list = f === undefined ? [] : [f].flat(), fresh = list.filter((n) => !ctx.avoid?.includes(numberCardId(n) ?? '-'));
  return fresh.length && ctx.rng() < 0.6 ? pick(ctx.rng, fresh) : numbers(ctx, { ops: 'count' }).a;
}
type Draft = Partial<GardenProblem>;
/** fills in what was not given */
export function gardenProblem(ctx: GenCtx, d: Draft & { n: number }): GardenProblem {
  const { rng } = ctx, args = argsOf(ctx), n = d.n, range = d.range ?? args.range ?? ([0, n <= 10 ? 10 : n <= 20 ? 20 : 100] as NumRange), beside = (from: number, to: number) => int(rng, [Math.max(range[0], from), Math.min(range[1], to)]);
  let other = d.other ?? beside(n - 3, n + 3); if (d.other === undefined && other === n) other = n > range[0] ? n - 1 : n + 1;
  const seen = d.seen ?? (n > 5 && n < 10 && rng() < 0.6 ? 5 : n > 10 && n < 20 ? 10 : int(rng, [Math.min(1, n), Math.max(1, n - 1)])), full = Math.ceil(n / 10) * 10, up = d.goal === undefined && n % 10 > 0 && full <= range[1] && rng() < 0.4;
  const goal = d.goal ?? (up ? full : n), start = d.start ?? (up ? n : n > 10 ? 10 : n > 5 ? 5 : Math.max(0, n - int(rng, [1, 2])));
  const looks = args.looks ?? (n <= 10 ? (['bed', 'bed', 'scatter', 'fingers'] as const) : (['bed'] as const)), things = args.things ?? (['flower', 'bird', 'duck', 'rabbit', 'butterfly'] as const);
  return { n, range, other, seen, start: start === goal ? Math.max(0, goal - 1) : start, goal, a: d.a ?? seen, op: d.op ?? '+', b: d.b ?? n - seen, thing: d.thing ?? pick(rng, things), look: d.look ?? pick(rng, looks), cardId: d.cardId ?? numberCardId(n) ?? lessonCardId(ctx.lesson.id) };
}
/** a lesson about numbers: `numbers: [{op:'count', a:[5,7], ...}]`, `gen.args.focus: 7` */
export const gardenNumber = (ctx: GenCtx, d: Draft = {}): GardenProblem => gardenProblem(ctx, { ...d, n: d.n ?? focused(ctx) });
/** a lesson about adding or taking away: `numbers: [{op:'+' or '-', ...}]` */
export function gardenSum(ctx: GenCtx, d: Draft = {}): GardenProblem {
  const s = numbers(ctx, { ops: '+-' }), n = s.op === '+' ? s.a + s.b : s.a - s.b, whole = s.op === '+' ? n : s.a;
  return gardenProblem(ctx, { a: s.a, op: s.op as '+' | '-', b: s.b, seen: s.op === '+' ? s.a : s.b, other: s.b, cardId: lessonCardId(ctx.lesson.id), ...d, n: d.n ?? n, range: d.range ?? argsOf(ctx).range ?? [0, whole <= 10 ? 10 : 20] });
}

/** a quantity as flowers in beds, things lying around, or fingers */
export function quantity(n: number, look: Look, thing: Thing, seed: number, touch = false): ShapeSpec {
  if (look === 'fingers' && n <= 10 && !touch) return spec('fingers', { n });
  if (look === 'scatter' && n <= 10 && n > 0) return spec('scatter', { kind: thing, n, seed, ...(touch ? { touch } : {}) });
  return bed(n, touch ? { touch } : {});
}
export function bed(n: number, extra: { ghost?: boolean; touch?: boolean; groups?: number[]; beds?: number } = {}): ShapeSpec {
  const beds = extra.beds ?? Math.max(1, Math.ceil(n / 10)); return spec('bed', { n, ...(beds > 1 ? { beds } : {}), ...(n > 5 && n < 10 && !extra.groups ? { groups: [5, n - 5] } : {}), ...(extra.groups ? { groups: extra.groups } : {}), ...(extra.ghost ? { ghost: true } : {}), ...(extra.touch ? { touch: true } : {}) });
}
/** the story as a moving group: more come, or some leave */
export const moving = (a: number, op: '+' | '-', b: number, thing: Thing): ShapeSpec => spec('group', { kind: thing, here: a, ...(op === '+' ? { coming: b } : { leaving: b }) });

/** digits that look alike: ٧ and ٨, 6 and 9, ٢ and ٣ */
const ALIKE: Record<number, number[]> = { 7: [8], 8: [7], 6: [9], 9: [6], 2: [3], 3: [2], 1: [7] };
export function gardenWrongs(n: number, [lo, hi]: NumRange): Wrong[] {
  const w = (value: number, error: string): Wrong => ({ value: String(value), error }), r = n % 10, list = [w(n - 1, 'stopped-early'), ...(ALIKE[n] ?? []).map((x) => w(x, 'look-alike')), w(n + 1, 'counted-twice')];
  if (n > 12 && n < 20) list.unshift(w(r * 10, 'teen-or-ty'), w(r * 10 + 1, 'reversed-digits'), w(r, 'lost-ten')); if (n > 20 && n < 100 && r === 0) list.unshift(w(n / 10 + 10, 'teen-or-ty')); if (n > 20 && r) list.unshift(w(r * 10 + Math.floor(n / 10), 'reversed-digits'));
  return [...list, ...nearNumbers(n)].filter((x) => +x.value >= lo && +x.value <= Math.max(hi, n));
}
export interface GardenTools { ctx: GenCtx; level: number; n: number; seed: number; choose(answer: string, wrongs: Wrong[], label?: (v: string) => Label, count?: number, numeric?: boolean): Choice[] }
export type GardenMaker = (p: GardenProblem, t: GardenTools) => Body | null;
export type GardenOverride = (p: GardenProblem, t: GardenTools, base: () => Body | null) => Body | null;

/** `make` describes one number, pair or story with new numbers on every call */
export function fromGarden(make: (ctx: GenCtx) => GardenProblem, overrides: Partial<Record<QuestionType, GardenOverride>> = {}): Generator {
  return (asked) => {
    const ctx: GenCtx = { ...asked, level: nearestLevel(asked.type, 'garden', asked.level) }, maker = GARDEN_MAKERS[ctx.type]; let best: { q: ReturnType<typeof assemble>; s: number } | null = null;
    if (!maker && !overrides[ctx.type]) throw new Error(`Lesson ${ctx.lesson.id}: the garden has no "${ctx.type}"`);
    for (let i = 0; i < 80; i++) {
      const p = make(ctx), n = choiceCount('garden', ctx.level), t: GardenTools = { ctx, level: ctx.level, n, seed: int(ctx.rng, [1, 9999]), choose: (answer, wrongs, label, count = n, numeric = true) => choices(ctx, answer, wrongs, count, label, numeric) };
      const base = () => maker!(p, t), body = overrides[ctx.type] ? overrides[ctx.type]!(p, t, base) : base(); if (!body) continue;
      const q = assemble(ctx, p.cardId, body), s = staleness(q, ctx.avoid); if (s === 0) return q; if (!best || s < best.s) best = { q, s };
    }
    if (best) return best.q;
    throw new Error(`Lesson ${ctx.lesson.id}: "${ctx.type}" cannot be made from its numbers. Take it out of questionTypes, change "numbers", or write an override.`);
  };
}
export const gardenTypes = (Object.keys(TYPE_INFO) as QuestionType[]).filter((t) => TYPE_INFO[t].world !== 'train');
