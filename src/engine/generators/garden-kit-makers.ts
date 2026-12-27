/** The 16 garden types and the five train types the garden may use. No number pad anywhere. */
import type { Label, QuestionType, ShapeSpec, Widget } from '../../types';
import { hasLine } from '../../content/voice';
import { spec } from '../../shapes/states';
import { eqLine, numClip, numLine } from '../../speech/clips';
import { int, pick, shuffle } from '../rng';
import { eq, finish, GRID, num, ROW, words } from './builder-tools';
import { bed, gardenWrongs, quantity, type GardenMaker, type GardenProblem, type GardenTools, type Look, type Thing } from './garden-kit';
import { nearNumbers } from './kit-mistakes';
import { moving } from './kit-pics';
import { askNumber, canSay, join, line, step } from './kit-say';
import type { Wrong } from './types';

const say = (t: GardenTools, id: string) => line(t.ctx, id);
const shapeLabel = (v: ShapeSpec): Label => ({ t: 'shape', v });
const within = (p: GardenProblem, x: number) => x >= p.range[0] && x <= p.range[1];
const count = (t: GardenTools, n: number, shape: ShapeSpec) => [step(t.ctx, n > 5 && n <= 10 ? 'how.garden.five' : n > 10 && n < 20 ? 'how.garden.ten' : n >= 20 ? 'how.garden.beds' : 'how.garden.count', null, shape), { say: numLine(n), tokens: [String(n)], shape }];
const story = (p: GardenProblem) => [String(p.a), p.op, String(p.b)];
const total = (p: GardenProblem) => (p.op === '+' ? p.a + p.b : p.a - p.b);

const countTouch: GardenMaker = (p, t) => {
  if (p.n < 1 || p.n > 20) return null; const look: Look = p.look === 'fingers' ? 'scatter' : p.look, shape = quantity(p.n, look, p.thing, t.seed, true);
  return { prompt: `count:${p.n}`, answer: String(p.n), ask: say(t, 'q.count-touch'), show: { shape }, widget: { w: 'tap-all', hits: Array.from({ length: p.n }, (_, i) => String(i)) }, choices: t.level === 1 ? [] : t.choose(String(p.n), gardenWrongs(p.n, p.range)), solve: count(t, p.n, { ...shape, state: { ...(shape.state as object), touched: Array.from({ length: p.n }, (_, i) => i) } }) };
};
const hearPick: GardenMaker = (p, t) => ({ prompt: `hear:${p.n}`, answer: String(p.n), ask: join(say(t, 'q.hear-pick'), numLine(p.n)), audioId: numClip(p.n), show: t.level === 1 ? { shape: bed(p.n) } : {}, widget: ROW, choices: t.choose(String(p.n), gardenWrongs(p.n, p.range)), solve: count(t, p.n, bed(p.n)) });
const matchQuantity: GardenMaker = (p, t) => {
  if (t.ctx.rng() < 0.5) { const shape = quantity(p.n, p.look, p.thing, t.seed); return { prompt: `match:${p.n}`, answer: String(p.n), ask: say(t, 'q.match-quantity'), show: { shape }, widget: ROW, choices: t.choose(String(p.n), gardenWrongs(p.n, p.range)), solve: count(t, p.n, shape) }; }
  const look: Look = p.n > 10 ? 'bed' : p.look; return { prompt: `match:${p.n}`, answer: String(p.n), ask: join(say(t, 'q.match-quantity.picture'), numLine(p.n)), show: { tokens: [String(p.n)] }, widget: GRID, choices: t.choose(String(p.n), gardenWrongs(p.n, p.range).filter((w) => +w.value > 0), (v) => shapeLabel(quantity(+v, look, p.thing, t.seed + +v))), solve: count(t, p.n, quantity(p.n, look, p.thing, t.seed)) };
};
const completeBed: GardenMaker = (p, t) => {
  const { start, goal } = p; if (goal <= start || goal > 100) return null; const beds = Math.ceil(goal / 10), full = goal === beds * 10, end = bed(goal, { beds, groups: [start, goal - start] });
  return { prompt: `fill:${start}:${goal}`, answer: String(goal - start), ask: full ? say(t, 'q.complete-bed.full') : join(say(t, 'q.complete-bed.to'), numLine(goal)), show: { shape: bed(start, { beds, ghost: true }), ...(full ? {} : { tokens: [String(goal)] }) }, widget: { w: 'place', kind: 'flower', max: beds * 10 - start }, solve: [step(t.ctx, 'how.garden.fill', `${start}+${goal - start}=${goal}`, end), { say: numLine(goal - start), tokens: [String(goal - start)], shape: end }] };
};
const hiddenNumber: GardenMaker = (p, t) => {
  const n = p.n, board = n > 20; if (n < p.range[0] + 1 || (!board && !within(p, n + 1))) return null; const from = Math.max(p.range[0], Math.min(n - int(t.ctx.rng, [1, 3]), p.range[1] - 4)), shape = (hide: boolean): ShapeSpec => (board ? spec('hundred', { rows: [Math.max(1, Math.ceil(n / 10) - 1), Math.min(10, Math.ceil(n / 10) + 1)], ...(hide ? { hidden: [n] } : { glow: [n] }) }) : spec('path', { from, to: from + 4, ...(hide ? { hidden: [n] } : { glow: [n] }) }));
  return { prompt: `hidden:${n}`, answer: String(n), ask: say(t, 'q.hidden-number'), show: { shape: shape(true) }, widget: ROW, choices: t.choose(String(n), gardenWrongs(n, p.range)), solve: [step(t.ctx, 'how.garden.path', null, shape(true)), { say: numLine(n), tokens: [String(n)], shape: shape(false) }] };
};
const beforeAfter: GardenMaker = (p, t) => {
  const after = t.ctx.rng() < 0.5, n = p.n, x = after ? n + 1 : n - 1; if (!within(p, x) || n < 1) return null; const w = gardenWrongs(x, p.range).filter((y) => +y.value !== n), back: Wrong = { value: String(after ? n - 1 : n + 1), error: 'wrong-way' }, tiles = { from: n - 1, to: n + 1, at: n };
  return { prompt: `${after ? 'after' : 'before'}:${n}`, answer: String(x), ask: askNumber(t.ctx, after ? 'q.after' : 'q.before', n), show: { shape: spec('path', { ...tiles, hidden: [n - 1, n + 1], glow: [x] }) }, widget: ROW, choices: t.choose(String(x), within(p, +back.value) ? [back, ...w] : w), solve: [step(t.ctx, after ? 'how.garden.after' : 'how.garden.before', null, spec('path', { ...tiles, hidden: [after ? n - 1 : n + 1] })), { say: numLine(x), tokens: [String(x)], shape: spec('path', { ...tiles, glow: [x] }) }] };
};
const moreLess: GardenMaker = (p, t) => {
  const same = t.level >= 3 && t.ctx.rng() < 0.25, y = same ? p.n : p.other, [a, b] = t.ctx.rng() < 0.5 ? [p.n, y] : [y, p.n], more = t.ctx.rng() < 0.6; if ((a === b && !same) || Math.max(a, b) > 20) return null;
  const answer = a === b ? 'same' : a > b === more ? 'left' : 'right', look: Look = Math.max(a, b) > 10 ? 'bed' : p.look === 'fingers' ? 'scatter' : p.look, pic = (n: number, k: number) => shapeLabel(quantity(n, look, p.thing, t.seed + k));
  const list = [{ value: 'left', label: pic(a, 0) }, { value: 'right', label: pic(b, 1) }, ...(t.level >= 3 ? [{ value: 'same', label: words('قد بعض', 'the same') }] : [])];
  return { prompt: `${more ? 'more' : 'less'}:${a}:${b}`, answer, ask: say(t, `q.${more ? 'more' : 'less'}${t.level >= 3 ? '.same' : ''}`), show: {}, widget: ROW, choices: list.map((c) => ({ ...c, errorType: c.value === answer ? null : c.value === 'same' ? 'not-equal' : 'wrong-group-picked' })), solve: [step(t.ctx, 'how.garden.one-to-one', null, a <= 10 && b <= 10 ? spec('group', { kind: p.thing, here: Math.max(a, b), pair: { kind: p.thing, n: Math.min(a, b) } }) : null), finish(t.ctx, [String(a), a > b ? '>' : a < b ? '<' : '=', String(b)])] };
};
const orderThree: GardenMaker = (p, t) => {
  const [lo, hi] = p.range, far = t.level <= 2 ? 2 : 1, set = [p.n]; for (let i = 0; i < 60 && set.length < 3; i++) { const x = int(t.ctx.rng, [Math.max(lo, p.n - 6), Math.min(hi, p.n + 6)]); if (set.every((y) => Math.abs(x - y) >= far)) set.push(x); } if (set.length < 3) return null;
  const list = shuffle(t.ctx.rng, set), sorted = [...list].sort((x, y) => x - y);
  return { prompt: `order:${list.join(',')}`, answer: sorted.map((x) => list.indexOf(x)).join(','), ask: say(t, 'q.order-three'), show: {}, widget: { w: 'order', items: list.map(num) }, solve: [step(t.ctx, 'how.garden.order', null, sorted[2]! - sorted[0]! <= 10 ? spec('path', { from: sorted[0]!, to: sorted[2]!, glow: sorted }) : null), finish(t.ctx, sorted.flatMap((x, i) => (i ? [',', String(x)] : [String(x)])))] };
};
const putInBasket: GardenMaker = (p, t) => {
  if (p.n < 1 || p.n > 20) return null; const beds = Math.ceil(p.n / 10);
  return { prompt: `put:${p.n}`, answer: String(p.n), ask: join(say(t, 'q.put-in-basket'), numLine(p.n)), show: { tokens: [String(p.n)], shape: bed(0, { beds, ghost: t.level <= 3 }) }, widget: { w: 'place', kind: 'flower', max: beds * 10 }, solve: count(t, p.n, bed(p.n, { beds })) };
};
const quickLook: GardenMaker = (p, t) => { if (p.n < 1 || p.n > 20) return null; const shape = quantity(p.n, p.n > 5 ? 'bed' : p.look, p.thing, t.seed); return { prompt: `look:${p.n}`, answer: String(p.n), ask: say(t, 'q.quick-look'), show: { shape, flashMs: 1500 }, widget: ROW, choices: t.choose(String(p.n), gardenWrongs(p.n, p.range).filter((w) => +w.value > 0)), solve: count(t, p.n, shape) }; };

interface GardenStory { n: number; op: '+' | '-'; thing?: Thing }
/** the lesson's own garden stories (`story.<lesson>.<n>`), or the general ones */
function tale(p: GardenProblem, t: GardenTools) {
  const own = ((t.ctx.lesson.gen.args?.stories as GardenStory[] | undefined) ?? []).filter((s) => s.op === p.op), s = own.length ? pick(t.ctx.rng, own) : null, id = s ? `story.${t.ctx.lesson.id}.${s.n}` : p.op === '+' ? 'story.garden.come' : 'story.garden.go';
  if (!hasLine(id)) throw new Error(`Lesson ${t.ctx.lesson.id}: no recorded line "${id}"`); return { line: say(t, id), thing: s?.thing ?? p.thing };
}
const storyPicture: GardenMaker = (p, t) => {
  if (p.a < 1 || p.b < 1 || p.a > 10 || (p.op === '-' && p.b > p.a)) return null; const s = tale(p, t), spoken = t.ctx.lesson.gen.args?.saySum !== false && canSay(t.ctx, p.op, p.a, p.b), right = `${p.a}${p.op}${p.b}`, twist = p.op === '+' ? '-' : '+', w: Wrong[] = [];
  if (twist === '+' || p.b <= p.a) w.push({ value: `${p.a}${twist}${p.b}`, error: 'wrong-operation' }); if (spoken) for (const [a, b] of [[p.a, p.b + 1], [p.a, p.b - 1], [p.a + 1, p.b], [p.a - 1, p.b]] as const) if (a >= 1 && b >= 1 && (p.op === '+' || b <= a)) w.push({ value: `${a}${p.op}${b}`, error: 'other-picture' });
  if (!w.length) return null; const pic = (v: string) => { const m = v.match(/^(\d+)([+-])(\d+)$/)!; return moving(+m[1]!, m[2] as '+' | '-', +m[3]!, s.thing); };
  return { prompt: `story:${right}`, answer: right, ask: spoken ? join(s.line, eqLine(p.a, p.op, p.b)) : s.line, show: {}, widget: GRID, choices: t.choose(right, w, (v) => shapeLabel(pic(v)), undefined, false), solve: [step(t.ctx, p.op === '+' ? 'how.garden.come' : 'how.garden.go', null, pic(right)), finish(t.ctx, [...story(p), '=', String(total(p))], pic(right))] };
};
const traceDigit: GardenMaker = (p, t) => (p.n > 99 ? null : { prompt: `trace:${p.n}`, answer: String(p.n), ask: join(say(t, 'q.trace-digit'), numLine(p.n)), show: { shape: spec('digit', { d: String(p.n), progress: 0 }) }, widget: { w: 'trace', digit: String(p.n) }, solve: [{ say: numLine(p.n), tokens: [String(p.n)], shape: spec('digit', { d: String(p.n), progress: 1 }) }] });
/** same number in different clothes: which pictures show it? */
const sort: GardenMaker = (p, t) => {
  if (p.n < 1 || p.n > 10) return null; const size = t.level === 1 ? 3 : t.level <= 3 ? 4 : 6, looks: Look[] = ['bed', 'scatter', 'fingers'], values = [p.n, p.n]; while (values.length < size) values.push(t.ctx.rng() < 0.4 ? p.n : pick(t.ctx.rng, [p.n - 1, p.n + 1, p.n - 2, p.n + 2].filter((x) => x > 0 && x <= 10)));
  if (values.every((v) => v === p.n)) values[size - 1] = p.n > 1 ? p.n - 1 : 2; const list = shuffle(t.ctx.rng, values);
  return { prompt: `sort:${p.n}:${list.join(',')}`, answer: list.map((v) => (v === p.n ? 0 : 1)).join(','), ask: join(say(t, 'q.sort.number'), numLine(p.n)), show: { tokens: [String(p.n)] }, widget: { w: 'sort', bins: [num(p.n), words('عدد تاني', 'another number')], items: list.map((v, i) => shapeLabel(quantity(v, looks[i % 3]!, p.thing, t.seed + i))) }, solve: count(t, p.n, bed(p.n)) };
};
const bead = (c: number): Label => shapeLabel(spec('beads', { beads: [c] }));
/** things of two or three colours, each colour in its place */
export function sortColours(t: GardenTools): ReturnType<GardenMaker> {
  const colours = shuffle(t.ctx.rng, [0, 1, 2, 3, 4, 5]).slice(0, t.level >= 4 ? 3 : 2), size = t.level === 1 ? 3 : t.level <= 3 ? 4 : 6, list = shuffle(t.ctx.rng, [...colours, ...Array.from({ length: size - colours.length }, () => pick(t.ctx.rng, colours))]);
  return { prompt: `sort:colour:${list.join(',')}`, answer: list.map((c) => colours.indexOf(c)).join(','), ask: say(t, 'q.sort.colour'), show: {}, widget: { w: 'sort', bins: colours.map(bead), items: list.map(bead) }, solve: [step(t.ctx, 'how.garden.colour', null, spec('beads', { beads: [...list].sort((x, y) => x - y) }))] };
}
/** red, yellow, red, yellow: what comes next? */
const pattern: GardenMaker = (_p, t) => {
  const [a, b, c, d] = shuffle(t.ctx.rng, [0, 1, 2, 3, 4, 5]) as [number, number, number, number], unit = t.level <= 2 ? [a, b] : t.level === 3 ? pick(t.ctx.rng, [[a, a, b], [a, b, b]]) : [a, b, c], len = unit.length * 2 + (t.level <= 2 ? 0 : int(t.ctx.rng, [0, unit.length - 1])), shown = Array.from({ length: len }, (_, i) => unit[i % unit.length]!), next = unit[len % unit.length]!;
  const others = [...new Set([...unit, b, c, d])].filter((x) => x !== next).map((x) => ({ value: String(x), error: unit.includes(x) ? 'lost-the-pattern' : 'new-colour' }));
  return { prompt: `pattern:${shown.join(',')}`, answer: String(next), cardId: `lesson:${t.ctx.lesson.id}`, ask: say(t, 'q.pattern'), show: { shape: spec('beads', { beads: [...shown, null] }) }, widget: ROW, choices: t.choose(String(next), others, (v) => bead(+v), undefined, false), solve: [step(t.ctx, 'how.garden.pattern', null, spec('beads', { beads: [...shown, null], glow: unit.map((_, i) => i) })), finish(t.ctx, [], spec('beads', { beads: [...shown, next] }))].map(({ tokens, ...s }) => (tokens?.length ? { ...s, tokens } : s)) };
};
const hiddenPart: GardenMaker = (p, t) => {
  const { n, seen } = p, x = n - seen; if (x < 0 || n < 2 || n > 20 || seen < 0) return null; const house = (cover: boolean) => spec('house', { whole: n, left: seen, right: x, ...(n <= 10 && t.level <= 3 ? { dots: true } : {}), ...(cover ? { cover: 'right' as const } : {}) });
  return { prompt: `part:${n}:${seen}`, answer: String(x), ask: say(t, 'q.hidden-part'), show: { shape: house(true) }, widget: ROW, choices: t.choose(String(x), [{ value: String(seen), error: 'copied-number' }, { value: String(n), error: 'copied-number' }, ...gardenWrongs(x, p.range)]), solve: [step(t.ctx, 'how.garden.part', `${seen}+${x}=${n}`, house(false)), { say: numLine(x), tokens: [String(x)], shape: house(false) }] };
};
const signs: ('+' | '-')[] = ['+', '-'];
const pickSign: GardenMaker = (p, t) => {
  if (p.b < 1 || p.a < 1 || total(p) < 0) return null; const shape = moving(p.a, p.op, p.b, p.thing), c = total(p);
  return { prompt: `sign:${p.a}?${p.b}=${c}`, answer: p.op, ask: say(t, 'q.pick-sign'), show: { tokens: [String(p.a), '?', String(p.b), '=', String(c)], shape }, widget: ROW, choices: signs.map((v) => ({ value: v, errorType: v === p.op ? null : 'wrong-operation', label: { t: 'sign' as const, v } })), solve: [step(t.ctx, p.op === '+' ? 'how.garden.come' : 'how.garden.go', null, shape), finish(t.ctx, [...story(p), '=', String(c)], shape)] };
};
const sumWrongs = (p: GardenProblem): Wrong[] => { const c = total(p); return [p.op === '+' ? { value: String(c - 1), error: 'counted-start' } : { value: String(c + 1), error: 'counted-start' }, { value: String(p.op === '+' ? Math.abs(p.a - p.b) : p.a + p.b), error: 'wrong-operation' }, { value: String(p.a), error: 'copied-number' }, ...nearNumbers(c)].filter((w) => +w.value >= 0 && +w.value <= Math.max(p.range[1], c)); };
const chooseSum = (layout: Widget, id: string): GardenMaker => (p, t) => {
  const c = total(p); if (c < 0 || p.a > 20) return null; const shape = moving(p.a, p.op, p.b, p.thing), ask = canSay(t.ctx, p.op, p.a, p.b) ? join(say(t, id), eqLine(p.a, p.op, p.b)) : say(t, id);
  return { prompt: story(p).join(''), answer: String(c), ask, show: { tokens: [...story(p), '=', '?'], shape }, widget: layout, choices: t.choose(String(c), sumWrongs(p)), solve: [step(t.ctx, p.op === '+' ? 'how.garden.come' : 'how.garden.go', null, shape), finish(t.ctx, [...story(p), '=', String(c)], shape)] };
};
const missing: GardenMaker = (p, t) => {
  const c = total(p); if (p.op !== '+' && p.a > 20) return null; const whole = p.op === '+' ? c : p.a, tokens = [String(p.a), p.op, '?', '=', String(c)], house = (r: number | null) => spec('house', { whole, left: p.op === '+' ? p.a : c, right: r, ...(whole <= 10 ? { dots: true } : {}) });
  return { prompt: tokens.join(''), answer: String(p.b), ask: say(t, 'q.missing-number'), show: { tokens, shape: house(null) }, widget: ROW, choices: t.choose(String(p.b), [{ value: String(c), error: 'copied-number' }, { value: String(p.a), error: 'copied-number' }, ...gardenWrongs(p.b, p.range)]), solve: [step(t.ctx, 'how.garden.part', null, house(p.b)), finish(t.ctx, [...story(p), '=', String(c)], house(p.b))] };
};
const line10: GardenMaker = (p, t) => { const n = p.n, from = n > 20 ? Math.floor(n / 10) * 10 : 0, to = n > 20 ? from + 10 : n > 10 ? 20 : 10, l = (at?: number) => spec('line', { from, to, step: 1, labels: t.level <= 3 || at !== undefined ? 'all' : 'ends', ...(at === undefined ? { touch: true } : { at }) }); return { prompt: `line:${n}`, answer: String(n), ask: join(say(t, 'q.number-line'), numLine(n)), show: { tokens: [String(n)], shape: l() }, widget: { w: 'line', from, to, step: 1, snap: 1 }, solve: [step(t.ctx, 'how.line', null, l()), { say: numLine(n), tokens: [String(n)], shape: l(n) }] }; };
const pairs: GardenMaker = (p, t) => {
  const size = t.level >= 4 ? 4 : 3, set = [p.n]; for (let i = 0; i < 60 && set.length < size; i++) { const x = int(t.ctx.rng, [Math.max(1, p.range[0], p.n - 4), Math.min(p.range[1], p.n + 4, 20)]); if (!set.includes(x)) set.push(x); } if (set.length < size || set.some((x) => x < 1)) return null;
  const left = shuffle(t.ctx.rng, set), right = shuffle(t.ctx.rng, set);
  return { prompt: `pairs:${left.join(',')}`, answer: left.map((x, i) => `${i}-${right.indexOf(x)}`).join(','), ask: say(t, 'q.match-pairs.quantity'), show: {}, widget: { w: 'pairs', left: left.map((x, i) => shapeLabel(quantity(x, x > 10 ? 'bed' : p.look, p.thing, t.seed + i))), right: right.map(num) }, solve: left.map((x, i) => ({ say: numLine(x), tokens: [String(x)], shape: quantity(x, x > 10 ? 'bed' : p.look, p.thing, t.seed + i) })) };
};
export const GARDEN_MAKERS: Partial<Record<QuestionType, GardenMaker>> = {
  'count-touch': countTouch, 'hear-pick': hearPick, 'match-quantity': matchQuantity, 'complete-bed': completeBed, 'hidden-number': hiddenNumber, 'before-after': beforeAfter, 'more-less': moreLess, 'order-three': orderThree, 'put-in-basket': putInBasket, 'quick-look': quickLook, 'story-picture': storyPicture,
  'trace-digit': traceDigit, sort, pattern, 'hidden-part': hiddenPart, 'pick-sign': pickSign, 'choose-number': chooseSum(ROW, 'q.choose-number'), 'drag-number': chooseSum(ROW, 'q.drag-number'), 'missing-number': missing, 'number-line': line10, 'match-pairs': pairs,
};
export { eq };
