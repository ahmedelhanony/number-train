/** Question generators of the garden: what the ready `garden-number` and `garden-sum` cannot show. */
import type { Label, QuestionType, ShapeSpec } from '../../types';
import { spec } from '../../shapes/states';
import { eqLine, numClip, numLine } from '../../speech/clips';
import { int, pick, shuffle } from '../rng';
import { finish, GRID, num, ROW, words } from './builder-tools';
import { bed, fromGarden, gardenNumber, gardenProblem, gardenSum, gardenWrongs, quantity, type GardenOverride, type GardenProblem, type GardenTools, type Thing } from './garden-kit';
import { GARDEN_MAKERS, sortColours } from './garden-kit-makers';
import { moving } from './kit-pics';
import { canSay, join, line, step } from './kit-say';
import { numbers } from './kit-numbers';
import type { GenCtx, Generators, Wrong } from './types';

interface Args {
  /** early lessons: the two kinds that are matched one to one, and how far the two groups are apart */
  kinds?: [Thing, Thing]; gap?: [number, number];
  /** walk lessons */
  ends?: number[]; dir?: 'after' | 'before'; seq?: number[]; near?: number; board?: boolean; ordinal?: boolean;
  /** sum lessons */
  signs?: boolean; equalsFirst?: boolean; turn?: boolean; compare?: boolean;
}
const argsOf = (ctx: GenCtx): Args => (ctx.lesson.gen.args ?? {}) as Args;
const picture = (v: ShapeSpec): Label => ({ t: 'shape', v });
const say = (t: GardenTools, id: string) => line(t.ctx, id);
const w = (value: number, error: string): Wrong => ({ value: String(value), error });
const loose = (n: number, kind: Thing, seed: number) => quantity(n, n > 10 ? 'bed' : 'scatter', kind, seed);
const near = (n: number): Wrong[] => [w(n - 1, 'stopped-early'), w(n + 1, 'counted-twice'), w(n + 2, 'off-by-one'), w(n + 3, 'off-by-one'), w(n - 2, 'off-by-one')].filter((x) => +x.value >= 1 && +x.value <= 10);
const kindsOf = (ctx: GenCtx): [Thing, Thing] => argsOf(ctx).kinds ?? pick(ctx.rng, [['rabbit', 'carrot'], ['bird', 'flower'], ['duck', 'fish'], ['butterfly', 'flower']] as [Thing, Thing][]);

/* ------------------------------------------------------------ before numbers: pictures are the choices */
const pictureChoices = (p: GardenProblem, t: GardenTools, kind: Thing) => t.choose(String(p.n), near(p.n), (v) => picture(loose(+v, kind, t.seed + +v)));
const oneToOne = (t: GardenTools, n: number, m: number, [a, b]: [Thing, Thing]) => spec('group', { kind: a, here: n, pair: { kind: b, n: m }, joined: true });
const samePicture: GardenOverride = (p, t) => {
  if (p.n < 1 || p.n > 6) return null; const [a, b] = kindsOf(t.ctx);
  return { prompt: `match:${p.n}`, answer: String(p.n), ask: say(t, 'q.garden.same-many'), show: { shape: loose(p.n, a, t.seed) }, widget: GRID, choices: pictureChoices(p, t, b), solve: [step(t.ctx, 'how.garden.one-to-one', null, oneToOne(t, p.n, p.n, [a, b])), { say: numLine(p.n), tokens: [String(p.n)], shape: oneToOne(t, p.n, p.n, [a, b]) }] };
};
const lookPictures: GardenOverride = (p, t) => {
  if (p.n < 1 || p.n > 5) return null; const kind = p.thing;
  return { prompt: `look:${p.n}`, answer: String(p.n), ask: say(t, 'q.garden.look-same'), show: { shape: loose(p.n, kind, t.seed), flashMs: 1500 }, widget: ROW, choices: pictureChoices(p, t, kind), solve: [{ say: numLine(p.n), tokens: [String(p.n)], shape: loose(p.n, kind, t.seed) }] };
};
const hearGroup: GardenOverride = (p, t) => {
  if (p.n < 1 || p.n > 6) return null;
  return { prompt: `hear:${p.n}`, answer: String(p.n), ask: join(say(t, 'q.garden.hear-group'), numLine(p.n)), audioId: numClip(p.n), show: {}, widget: GRID, choices: pictureChoices(p, t, p.thing), solve: [step(t.ctx, 'how.garden.count', null, loose(p.n, p.thing, t.seed)), { say: numLine(p.n), tokens: [String(p.n)], shape: loose(p.n, p.thing, t.seed) }] };
};
/** two rows, one under the other: who is left alone? */
const pairedGroups: GardenOverride = (p, t) => {
  const kinds = kindsOf(t.ctx), same = t.level >= 3 && t.ctx.rng() < 0.3, y = same ? p.n : p.other;
  const [a, b] = t.ctx.rng() < 0.5 ? [p.n, y] : [y, p.n], more = t.ctx.rng() < 0.6;
  if (a < 1 || b < 1 || a > 10 || b > 10 || (a === b && !same)) return null;
  const answer = a === b ? 'same' : a > b === more ? 'left' : 'right';
  const list = [{ value: 'left', label: picture(spec('scatter', { kind: kinds[0], n: 1, seed: 1 })) }, { value: 'right', label: picture(spec('scatter', { kind: kinds[1], n: 1, seed: 1 })) }, ...(t.level >= 3 ? [{ value: 'same', label: words('قد بعض', 'the same') }] : [])];
  return { prompt: `${more ? 'more' : 'less'}:${a}:${b}`, answer, ask: say(t, `q.garden.${more ? 'more' : 'less'}-kind`), show: { shape: spec('group', { kind: kinds[0], here: a, pair: { kind: kinds[1], n: b } }) }, widget: ROW, choices: list.map((c) => ({ ...c, errorType: c.value === answer ? null : c.value === 'same' ? 'not-equal' : 'wrong-group-picked' })), solve: [step(t.ctx, 'how.garden.one-to-one', null, oneToOne(t, a, b, kinds)), finish(t.ctx, [String(a), a > b ? '>' : a < b ? '<' : '=', String(b)])] };
};
const touchOnly: GardenOverride = (_p, _t, base) => { const b = base(); return b && { ...b, choices: [] }; };
export const EARLY: Partial<Record<QuestionType, GardenOverride>> = {
  'match-quantity': samePicture, 'quick-look': lookPictures, 'hear-pick': hearGroup, 'more-less': pairedGroups, 'count-touch': touchOnly, sort: (_p, t) => sortColours(t),
};
function earlyProblem(ctx: GenCtx): GardenProblem {
  const n = numbers(ctx, { ops: 'count' }).a, gap = argsOf(ctx).gap;
  if (!gap) return gardenNumber(ctx, { n });
  const d = int(ctx.rng, gap), far = n + d <= 9 && (n - d < 1 || ctx.rng() < 0.5) ? n + d : n - d;
  return gardenNumber(ctx, { n, other: far < 1 ? n + 1 : far });
}

/* ------------------------------------------------------------ the number path, the hundred board, the queue */
const oneDirection: GardenOverride = (p, t, base) => {
  const dir = argsOf(t.ctx).dir; for (let i = 0; i < 12; i++) { const b = base(); if (!b) return null; if (!dir || b.prompt.startsWith(dir)) return b; } return null;
};
/** three tiles of a count, and the next one */
const sequence: GardenOverride = (p, t) => {
  const jump = pick(t.ctx.rng, argsOf(t.ctx).seq!), size = Math.abs(jump), top = p.range[1];
  const cap = Math.min(top, size === 2 ? 30 : size === 5 ? 50 : top), n = size === 1 ? p.n : size * int(t.ctx.rng, [3, Math.floor(cap / size)]), list = [n - 3 * jump, n - 2 * jump, n - jump];
  if ([...list, n].some((x) => x < p.range[0] || x > top)) return null;
  const tokens = [...list, n].flatMap((x, i) => (i ? [',', String(x)] : [String(x)])), path = size === 1 ? spec('path', { from: Math.min(n, list[0]!), to: Math.max(n, list[0]!), hidden: [n] }) : null;
  const wrongs = [w(n - jump, 'stopped-early'), w(n + jump, 'jumped-twice'), ...(size > 1 ? [w(list[2]! + Math.sign(jump), 'counted-by-one')] : [w(n - 2 * jump, 'wrong-way')]), w(n + 1, 'off-by-one')].filter((x) => +x.value >= 0 && +x.value <= top);
  return { prompt: [...list, '?'].join(','), answer: String(n), ask: say(t, jump < 0 ? 'q.garden.back' : size === 1 ? 'q.garden.next' : 'q.garden.jump'), show: { tokens: [...tokens.slice(0, -1), '?'], ...(path ? { shape: path } : {}) }, widget: ROW, choices: t.choose(String(n), wrongs), solve: [step(t.ctx, jump < 0 ? 'how.garden.before' : size === 1 ? 'how.garden.after' : 'how.garden.jump', null, path), finish(t.ctx, tokens)] };
};
/** nearer to which station: 5, 10, or the tens */
function nearest(p: GardenProblem, t: GardenTools, unit: number, flash: boolean) {
  const n = p.n; if (n < 1 || n % unit === 0 || n % unit === unit / 2) return null;
  const low = Math.floor(n / unit) * unit, goal = Math.round(n / unit) * unit, shape = flash ? bed(n) : spec('path', { from: low, to: low + unit, glow: [n] });
  const wrongs = [w(goal === low ? low + unit : low, 'wrong-way'), w(n, 'copied-number'), w(low + 2 * unit, 'far-guess'), w(low - unit, 'far-guess')].filter((x) => +x.value >= 0 && +x.value <= 100);
  return { prompt: `round:${n}:${unit}`, answer: String(goal), ask: say(t, flash ? 'q.garden.about' : 'q.garden.nearer'), show: { shape, ...(flash ? { flashMs: 1500 } : {}) }, widget: ROW, choices: t.choose(String(goal), wrongs), solve: [step(t.ctx, flash ? 'how.garden.about' : 'how.garden.nearer', null, shape), { say: numLine(goal), tokens: [String(goal)], shape }] };
}
/** one step on the hundred board */
function boardStep(p: GardenProblem, t: GardenTools) {
  const n = p.n, [jump, id] = pick(t.ctx.rng, [[1, 'right'], [10, 'down'], [-10, 'up'], [-1, 'left']] as [number, string][]), x = n + jump;
  if (x < 1 || x > 100 || (Math.abs(jump) === 1 && Math.ceil(x / 10) !== Math.ceil(n / 10))) return null;
  const rows: [number, number] = [Math.max(1, Math.ceil(n / 10) - 1), Math.min(10, Math.ceil(n / 10) + 1)], shape = (at: number) => spec('hundred', { rows, glow: [at] });
  const wrongs = [w(n - jump, 'wrong-way'), w(n + (Math.abs(jump) === 1 ? jump * 10 : jump / 10), 'off-by-ten'), w(x + 1, 'off-by-one'), w(x - 1, 'off-by-one')].filter((y) => +y.value >= 1 && +y.value <= 100 && +y.value !== n);
  return { prompt: `${n}${jump < 0 ? '-' : '+'}${Math.abs(jump)}`, answer: String(x), ask: say(t, `q.garden.board.${id}`), show: { shape: shape(n) }, widget: ROW, choices: t.choose(String(x), wrongs), solve: [step(t.ctx, 'how.garden.board', null, shape(n)), finish(t.ctx, [String(n), jump < 0 ? '-' : '+', String(Math.abs(jump)), '=', String(x)], shape(x))] };
}
/** a queue of ten beads; the lit one stands at a place */
const queue = (k: number) => spec('beads', { beads: Array.from({ length: k <= 5 ? 5 : 10 }, () => 0), glow: [k - 1] });
const places = (k: number): Wrong[] => [w(k - 1, 'stopped-early'), w(k + 1, 'counted-twice'), w((k <= 5 ? 6 : 11) - k, 'wrong-side'), w(k + 2, 'off-by-one'), w(k - 2, 'off-by-one')].filter((x) => +x.value >= 1 && +x.value <= (k <= 5 ? 5 : 10));
const whichPlace: GardenOverride = (p, t) => (p.n < 1 || p.n > 10 ? null : { prompt: `hidden:${p.n}`, answer: String(p.n), ask: say(t, 'q.garden.place'), show: { shape: queue(p.n) }, widget: ROW, choices: t.choose(String(p.n), places(p.n)), solve: [step(t.ctx, 'how.garden.queue', null, queue(p.n)), { say: numLine(p.n), tokens: [String(p.n)], shape: queue(p.n) }] });
const findPlace: GardenOverride = (p, t) => {
  const k = p.n; if (k < 1 || k > 10) return null; const len = k <= 5 ? 5 : 10;
  const wrongs = shuffle(t.ctx.rng, Array.from({ length: len }, (_, i) => i + 1).filter((x) => x !== k)).map((x) => w(x, x === len + 1 - k ? 'wrong-side' : 'off-by-one'));
  const same = (x: number) => spec('beads', { beads: Array.from({ length: len }, () => 0), glow: [x - 1] });
  return { prompt: `hear:${k}`, answer: String(k), ask: say(t, `q.garden.ordinal.${k}`), show: {}, widget: GRID, choices: t.choose(String(k), wrongs, (v) => picture(same(+v))), solve: [step(t.ctx, 'how.garden.queue', null, same(k)), { say: numLine(k), tokens: [String(k)], shape: same(k) }] };
};
const moreTiles: GardenOverride = (p, t, base) => (argsOf(t.ctx).ordinal ? findPlace(p, t, base) : base());
export const WALK: Partial<Record<QuestionType, GardenOverride>> = {
  'before-after': oneDirection,
  'drag-number': sequence,
  'choose-number': (p, t, base) => { const a = argsOf(t.ctx); return a.ordinal ? whichPlace(p, t, base) : a.near ? nearest(p, t, a.near, false) : a.board ? boardStep(p, t) : sequence(p, t, base); },
  'hear-pick': moreTiles,
  'quick-look': (p, t, base) => (p.n > 20 ? nearest(p, t, 10, true) : base()),
  /* above twenty the two full beds are already there */
  'put-in-basket': (p, t, base) => {
    if (p.n <= 20) return base(); const from = Math.floor((p.n - 1) / 10) * 10, beds = Math.ceil(p.n / 10), end = bed(p.n, { beds });
    return { prompt: `fill:${from}:${p.n}`, answer: String(p.n - from), ask: join(say(t, 'q.complete-bed.to'), numLine(p.n)), show: { tokens: [String(p.n)], shape: bed(from, { beds, ghost: true }) }, widget: { w: 'place', kind: 'flower', max: beds * 10 - from }, solve: [step(t.ctx, 'how.garden.beds', null, bed(from, { beds, ghost: true })), step(t.ctx, 'how.garden.fill', `${from}+${p.n - from}=${p.n}`, end), { say: numLine(p.n - from), tokens: [String(p.n - from)], shape: end }] };
  },
  'order-three': (p, t, base) => {
    if (!argsOf(t.ctx).seq?.includes(10)) return base(); const list = shuffle(t.ctx.rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 3).map((x) => x * 10), sorted = [...list].sort((a, b) => a - b);
    return { prompt: `order:${list.join(',')}`, answer: sorted.map((x) => list.indexOf(x)).join(','), ask: say(t, 'q.order-three'), show: {}, widget: { w: 'order', items: list.map(num) }, solve: [step(t.ctx, 'how.garden.order'), finish(t.ctx, sorted.flatMap((x, i) => (i ? [',', String(x)] : [String(x)])))] };
  },
};
function walkProblem(ctx: GenCtx): GardenProblem {
  const a = argsOf(ctx), n = numbers(ctx, { ops: 'count', ...(a.ends ? { ok: (x) => a.ends!.includes(x.a % 10) } : {}) }).a, full = Math.ceil(n / 10) * 10;
  /* a big bed is only filled up to the next ten */
  return gardenNumber(ctx, { n, ...(n > 20 ? { start: n % 10 ? n : n - 5, goal: n % 10 ? full : n } : {}) });
}

/* ------------------------------------------------------------ house of numbers: a whole and two parts */
const partsOf = (p: GardenProblem) => (p.op === '+' ? { whole: p.a + p.b, left: p.a } : { whole: p.a, left: p.b });
const house = (whole: number, left: number, cover?: 'whole' | 'right') => spec('house', { whole, left, right: whole - left, ...(whole <= 10 ? { dots: true } : {}), ...(cover ? { cover } : {}) });
const hidden: GardenOverride = (p, t) => GARDEN_MAKERS['hidden-part']!({ ...p, n: partsOf(p).whole, seen: partsOf(p).left }, t);
export const HOUSE: Partial<Record<QuestionType, GardenOverride>> = {
  'hidden-part': hidden,
  'choose-number': (p, t) => {
    const { whole, left } = partsOf(p), add = p.op === '+', x = add ? whole : whole - left, ask = house(whole, left, add ? 'whole' : 'right');
    const wrongs = [w(add ? p.a : whole, 'copied-number'), w(add ? p.b : left, 'copied-number'), w(x - 1, 'stopped-early'), w(x + 1, 'counted-twice')].filter((y) => +y.value >= 0 && +y.value <= 10);
    return { prompt: `${p.a}${p.op}${p.b}`, answer: String(x), ask: say(t, add ? 'q.garden.roof' : 'q.hidden-part'), show: { shape: ask }, widget: ROW, choices: t.choose(String(x), wrongs), solve: [step(t.ctx, add ? 'how.garden.roof' : 'how.garden.part', null, house(whole, left)), finish(t.ctx, [String(p.a), p.op, String(p.b), '=', String(x)], house(whole, left))] };
  },
  'missing-number': (p, t, base) => {
    if (p.op === '-') return base(); const whole = p.a + p.b;
    return { prompt: `${p.a}+?=${whole}`, answer: String(p.b), ask: say(t, 'q.hidden-part'), show: { shape: spec('house', { whole, left: p.a, right: null, ...(whole <= 10 ? { dots: true } : {}) }) }, widget: ROW, choices: t.choose(String(p.b), [w(whole, 'copied-number'), w(p.a, 'copied-number'), ...gardenWrongs(p.b, p.range)]), solve: [step(t.ctx, 'how.garden.part', null, house(whole, p.a)), finish(t.ctx, [String(p.a), '+', String(p.b), '=', String(whole)], house(whole, p.a))] };
  },
  'complete-bed': (p, t) => { const { whole, left } = partsOf(p); return GARDEN_MAKERS['complete-bed']!({ ...p, start: left, goal: whole }, t); },
  'match-pairs': (p, t) => {
    const whole = partsOf(p).whole, size = Math.min(whole + 1, t.level >= 4 ? 4 : 3); if (size < 3) return null;
    const left = shuffle(t.ctx.rng, Array.from({ length: whole + 1 }, (_, i) => i)).slice(0, size), rest = left.map((a) => whole - a), right = shuffle(t.ctx.rng, rest);
    const item = (a: number) => picture(spec('house', { whole, left: a, right: null, dots: true }));
    return { prompt: `pairs:${left.map((a) => `${a}+?=${whole}`).join(',')}`, answer: rest.map((b, i) => `${i}-${right.indexOf(b)}`).join(','), ask: say(t, 'q.garden.pair-parts'), show: {}, widget: { w: 'pairs', left: left.map(item), right: right.map(num) }, solve: left.map((a) => ({ say: numLine(whole - a), tokens: [String(whole - a)], shape: house(whole, a) })) };
  },
};
const COUNTED: QuestionType[] = ['put-in-basket', 'count-touch', 'quick-look', 'match-quantity', 'hear-pick', 'before-after', 'hidden-number'];
/** counting questions of a sum lesson are about its whole, or about what is there at the end of a story */
const sumProblem = (number: (p: GardenProblem) => number) => (ctx: GenCtx): GardenProblem => {
  const p = gardenSum(ctx);
  return COUNTED.includes(ctx.type) ? gardenProblem(ctx, { n: number(p), a: p.a, op: p.op, b: p.b, cardId: p.cardId }) : p;
};

/* ------------------------------------------------------------ stories of adding and taking away */
const total = (p: GardenProblem) => (p.op === '+' ? p.a + p.b : p.a - p.b);
const sumText = (p: GardenProblem) => [String(p.a), p.op, String(p.b)];
const sumWrongs = (p: GardenProblem, x: number): Wrong[] => [w(p.op === '+' ? x - 1 : x + 1, 'counted-start'), w(p.op === '+' ? Math.abs(p.a - p.b) : p.a + p.b, 'wrong-operation'), w(p.a, 'copied-number'), w(x - 1, 'off-by-one'), w(x + 1, 'off-by-one'), w(x + 2, 'off-by-one')].filter((y) => +y.value >= 0 && +y.value <= 10);
const rowsOf = (p: GardenProblem, kinds: [Thing, Thing], joined = false) => spec('group', { kind: kinds[0], here: p.a, pair: { kind: kinds[1], n: p.b }, ...(joined ? { joined } : {}) });
/** the story as a picture only, before or after the signs */
const howMany: GardenOverride = (p, t, base) => {
  const a = argsOf(t.ctx), x = total(p); if (x < 0 || p.a > 10) return null;
  if (a.compare) {
    if (p.b < 1 || x < 1) return null; const kinds = kindsOf(t.ctx);
    return { prompt: sumText(p).join(''), answer: String(x), ask: say(t, 'q.garden.difference'), show: { shape: rowsOf(p, kinds) }, widget: ROW, choices: t.choose(String(x), sumWrongs(p, x)), solve: [step(t.ctx, 'how.garden.difference', null, rowsOf(p, kinds, true)), finish(t.ctx, [...sumText(p), '=', String(x)], rowsOf(p, kinds, true))] };
  }
  if (a.signs !== false) return base();
  const shape = moving(p.a, p.op, p.b, p.thing);
  return { prompt: sumText(p).join(''), answer: String(x), ask: say(t, p.op === '+' ? 'q.garden.after-come' : 'q.garden.after-go'), show: { shape }, widget: ROW, choices: t.choose(String(x), sumWrongs(p, x)), solve: [step(t.ctx, p.op === '+' ? 'how.garden.come' : 'how.garden.go', null, shape), { say: numLine(x), tokens: [String(x)], shape }] };
};
/** hop on the line: forward from the bigger number, or back */
const hop: GardenOverride = (p, t) => {
  const x = total(p); if (x < 0 || x > 10 || p.a > 10) return null; const add = p.op === '+', start = add ? Math.max(p.a, p.b) : p.a, steps = add ? Math.min(p.a, p.b) : p.b;
  const jumps = Array.from({ length: steps }, (_, i) => ({ from: start + (add ? i : -i), to: start + (add ? i + 1 : -i - 1) }));
  const track = (done: boolean) => spec('line', { from: 0, to: 10, step: 1, labels: 'all', at: done ? x : start, ...(done && steps ? { jumps } : { touch: true }) });
  return { prompt: sumText(p).join(''), answer: String(x), ask: join(say(t, add ? 'q.garden.hop' : 'q.garden.hop-back'), ...(canSay(t.ctx, p.op, p.a, p.b) ? [eqLine(p.a, p.op, p.b)] : [])), show: { tokens: [...sumText(p), '=', '?'], shape: track(false) }, widget: { w: 'line', from: 0, to: 10, step: 1, snap: 1 }, solve: [step(t.ctx, add ? 'how.garden.pocket' : 'how.garden.hop-back', null, track(false)), finish(t.ctx, [...sumText(p), '=', String(x)], track(true))] };
};
const sumPairs: GardenOverride = (p, t) => {
  const size = t.level >= 4 ? 4 : 3, compare = argsOf(t.ctx).compare, kinds = kindsOf(t.ctx), list: GardenProblem[] = [p];
  for (let i = 0; i < 80 && list.length < size; i++) { const q = gardenSum(t.ctx); if (list.every((y) => total(y) !== total(q))) list.push(q); }
  if (list.length < size || list.some((q) => q.a < 1 || q.a > 10 || total(q) < 0 || (compare && q.b < 1))) return null;
  const left = shuffle(t.ctx.rng, list), right = shuffle(t.ctx.rng, left.map(total));
  return { prompt: `pairs:${left.map((q) => sumText(q).join('')).join(',')}`, answer: left.map((q, i) => `${i}-${right.indexOf(total(q))}`).join(','), ask: say(t, compare ? 'q.garden.pair-difference' : 'q.match-pairs'), show: {}, widget: { w: 'pairs', left: left.map((q): Label => (compare ? picture(rowsOf(q, kinds)) : { t: 'eq', tokens: sumText(q) })), right: right.map(num) }, solve: left.map((q) => { const shape = compare ? rowsOf(q, kinds, true) : moving(q.a, q.op, q.b, q.thing); return { say: numLine(total(q)), tokens: [...sumText(q), '=', String(total(q))], shape }; }) };
};
export const STORY: Partial<Record<QuestionType, GardenOverride>> = {
  'choose-number': howMany,
  'number-line': hop,
  'match-pairs': sumPairs,
  'missing-number': (p, t, base) => {
    const a = argsOf(t.ctx), x = total(p);
    if (p.op === '+' && a.equalsFirst) return { prompt: `${x}=${p.a}+?`, answer: String(p.b), ask: say(t, 'q.missing-number'), show: { tokens: [String(x), '=', String(p.a), '+', '?'], shape: house(x, p.a, 'right') }, widget: ROW, choices: t.choose(String(p.b), [w(x, 'copied-number'), w(p.a, 'copied-number'), ...gardenWrongs(p.b, p.range)]), solve: [step(t.ctx, 'how.garden.part', null, house(x, p.a)), finish(t.ctx, [String(x), '=', String(p.a), '+', String(p.b)], house(x, p.a))] };
    if (p.op === '+' && a.turn) { if (p.a === p.b) return null; const shape = moving(p.a, '+', p.b, p.thing); return { prompt: `${p.a}+${p.b}=${p.b}+?`, answer: String(p.a), ask: say(t, 'q.garden.turn'), show: { tokens: [String(p.a), '+', String(p.b), '=', String(p.b), '+', '?'], shape }, widget: ROW, choices: t.choose(String(p.a), [w(p.b, 'copied-number'), w(x, 'added-all'), ...gardenWrongs(p.a, p.range)]), solve: [step(t.ctx, 'how.garden.turn', null, shape), finish(t.ctx, [String(p.a), '+', String(p.b), '=', String(p.b), '+', String(p.a)], moving(p.b, '+', p.a, p.thing))] }; }
    return base();
  },
  'more-less': (p, t, base) => (argsOf(t.ctx).compare ? pairedGroups({ ...p, n: p.a, other: p.b }, t, base) : base()),
  'hidden-part': hidden,
  /* a join starts with the first group; a lesson that fills the bed goes on to ten */
  'complete-bed': (p, t) => { if (argsOf(t.ctx).compare) return GARDEN_MAKERS['complete-bed']!({ ...p, start: p.b, goal: p.a }, t); const x = total(p), ten = t.ctx.lesson.numbers.some((r) => r.result[1] === 10 && r.result[0] >= 6); return x > 10 ? null : GARDEN_MAKERS['complete-bed']!({ ...p, start: ten ? x : p.a, goal: ten ? 10 : x }, t); },
};

export const garden: Generators = {
  'garden-early': fromGarden(earlyProblem, EARLY),
  'garden-walk': fromGarden(walkProblem, WALK),
  'garden-zero': fromGarden((ctx) => (ctx.type === 'choose-number' || ctx.type === 'story-picture' ? gardenSum(ctx) : gardenNumber(ctx)), { 'choose-number': howMany }),
  'garden-house': fromGarden(sumProblem((p) => partsOf(p).whole), HOUSE),
  'garden-story': fromGarden(sumProblem(total), STORY),
};
