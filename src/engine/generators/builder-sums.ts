/** Question types about one sum: choose, type, the missing number or sign, true or not, pairs, order, ways, steps. */
import type { Choice, ShapeSpec, SolveStep } from '../../types';
import { eqAnswerLine, eqClip, eqLine } from '../../speech/clips';
import { int, pick, shuffle } from '../rng';
import { atOneLook, array, equalParts, moving, openBar, parts, shows } from './kit-pics';
import { addWays } from './kit-add';
import { divWays } from './kit-div';
import { nearNumbers } from './kit-mistakes';
import { mulWays } from './kit-mul';
import { askSum, canSay, isRecordedFact, join, step, tokensOf } from './kit-say';
import { subWays } from './kit-sub';
import { answerLabel, eq, finish, GRID, isNumber, num, ROW, solution, STACK, typing, valueOf, words, type Body, type Maker, type Tools } from './builder-tools';
import type { Op, Problem, Way, Wrong } from './types';

const q = (p: Problem) => [...p.sum, '=', '?'];
const rest = (p: Problem) => p.answer.includes('r');
const ask = (p: Problem, t: Tools, id: string) => askSum(t.ctx, id, p.op, p.a, p.b);

/** the sum written the easier way, unless that is already the answer: 9 + 1 = 10 */
const easy = (p: Problem) => (p.easier?.includes(p.answer) ? null : p.easier);

const chooseNumber: Maker = (p, t) => {
  // the finished picture belongs to the worked example, unless the answer is written in it
  const c = Number(p.answer), first = t.level === 1 ? easy(p) : null, shape = first ? [p.after, p.before].find((s) => s && !shows(s, c)) : t.pic ? p.before : null;
  return {
    prompt: p.prompt, answer: p.answer, ask: first ? t.say('q.worked') : ask(p, t, 'q.choose-number'), widget: GRID, solve: solution(t.ctx, p),
    show: { tokens: first ? [...p.sum, '=', ...first, '=', '?'] : q(p), ...(shape ? { shape } : {}) }, choices: t.choices(p.answer, p.wrongs, t.n, rest(p) ? answerLabel : undefined),
  };
};
const typeAnswer: Maker = (p, t) => {
  // level 5: the first step is written in the sum itself, because a helping picture is hidden from level 4 on
  const help = t.level === 5 ? easy(p) : null;
  return { prompt: p.prompt, answer: p.answer, ask: help ? t.say('q.type-answer.first') : ask(p, t, 'q.type-answer'), widget: typing(p.answer), solve: solution(t.ctx, p), show: { tokens: help ? [...p.sum, '=', ...help, '=', '?'] : q(p) } };
};
const matchPicture: Maker = (p, t) => {
  if (!p.op || !p.draw) return null;
  const right = p.draw(p.a, p.b); if (!right) return null;
  const seen = new Set([JSON.stringify(right)]), pics = new Map([[p.prompt, right]]), wrongs: Wrong[] = [];
  for (const [a, b] of p.alts) { const s = p.op === '/' && a % b ? null : p.draw(a, b), key = JSON.stringify(s); if (s && !seen.has(key)) { seen.add(key); pics.set(`${a}${p.op}${b}`, s); wrongs.push({ value: `${a}${p.op}${b}`, error: 'other-picture' }); } }
  if (!wrongs.length) return null;
  return { prompt: p.prompt, answer: p.prompt, ask: ask(p, t, 'q.match-picture'), show: { tokens: p.sum }, widget: GRID, choices: t.choices(p.prompt, wrongs, t.n, (v) => ({ t: 'shape', v: pics.get(v)! }), false), solve: [step(t.ctx, 'how.match-picture'), finish(t.ctx, p.sum, right)] };
};
const dragNumber: Maker = (p, t) => { const b = chooseNumber(p, t)!; return { ...b, ask: t.level === 1 && p.easier ? b.ask : ask(p, t, 'q.drag-number'), widget: ROW }; };

/** which numbers of the sum can be hidden so that only one number fits */
function holes(p: Problem): number[] {
  const at = p.sum.map((x, i) => (isNumber(x) ? i : -1)).filter((i) => i >= 0), goal = Number(p.answer), max = Math.max(40, goal, ...at.map((i) => +p.sum[i]!)) + 12;
  return at.filter((i) => { const mine = +p.sum[i]!; if (max > 2000) return !(p.sum.includes('*') && p.sum.includes('0')); for (let v = 0; v <= max; v++) if (v !== mine && valueOf(p.sum.map((x, k) => (k === i ? String(v) : x))) === goal) return false; return true; });
}
const missingNumber: Maker = (p, t) => {
  if (rest(p)) { // 5 x 3 + ? = 17
    const [quo, r] = p.answer.split('r').map(Number) as [number, number], tokens = [String(p.b), '*', String(quo), '+', '?', '=', String(p.a)];
    return typedOr(t, { prompt: `${p.b}*${quo}+?=${p.a}`, answer: String(r), ask: t.say('q.missing-number'), show: { tokens, ...(t.pic && p.before ? { shape: p.before } : {}) }, solve: [step(t.ctx, 'how.remainder.1', `${p.b}*${quo}=${p.b * quo}`), step(t.ctx, 'how.remainder.2', `${p.a}-${p.b * quo}=${r}`), finish(t.ctx, tokens.map((x) => (x === '?' ? String(r) : x)))] }, [...(r + p.b <= p.a ? [{ value: String(r + p.b), error: 'remainder-too-big' }] : []), ...nearNumbers(r)]);
  }
  const list = holes(p); if (!list.length) return null;
  const i = list.length > 1 && p.op ? (t.ctx.rng() < 0.65 ? list.at(-1)! : list[0]!) : pick(t.ctx.rng, list), hidden = p.sum[i]!, h = +hidden, tokens = [...p.sum.map((x, k) => (k === i ? '?' : x)), '=', p.answer], full = [...p.sum, '=', p.answer], c = Number(p.answer);
  const last = i > 0, known = +(p.sum[last ? 0 : 2] ?? 0), solve: SolveStep[] = [], wrongs: Wrong[] = [];
  if (p.op) {
    const inverse = p.op === '+' ? `${c}-${known}=${h}` : p.op === '-' ? (last ? `${p.a}-${c}=${h}` : `${c}+${known}=${h}`) : p.op === '*' ? `${known}*${h}=${c}` : last ? `${c}*${h}=${p.a}` : `${c}*${known}=${h}`;
    solve.push(step(t.ctx, `how.missing.${{ '+': 'add', '-': 'sub', '*': 'mul', '/': 'div' }[p.op]}.${last ? 'last' : 'first'}`, inverse));
    if (p.op === '+') wrongs.push({ value: String(c + known), error: 'added-all' }); if (p.op === '-') wrongs.push({ value: String(last ? p.a + c : Math.abs(c - known)), error: 'wrong-operation' });
    if (p.op === '*') wrongs.push({ value: String(c - known), error: 'wrong-operation' }, ...nearNumbers(h)); if (p.op === '/') wrongs.push({ value: String(last ? p.a - c : Math.floor(c / known) || c + known), error: 'wrong-operation' });
  } else solve.push(...p.steps.slice(0, 2));
  wrongs.push({ value: String(c), error: 'copied-number' }, ...nearNumbers(h));
  const shape = !t.pic || !p.op ? null : p.op === '+' ? (c <= 1000 ? parts(c, last ? [known, null] : [null, known]) : null) : p.op === '-' ? (last ? parts(p.a, [null, c]) : parts(null, [known, c])) : p.op === '*' ? (last && p.a <= 10 ? equalParts(c, p.a, null) : null) : last ? null : p.b <= 10 ? equalParts(null, p.b, c) : null;
  return typedOr(t, { prompt: tokens.join(''), answer: hidden, ask: t.say('q.missing-number'), show: { tokens, ...(shape ? { shape } : {}) }, solve: [...solve, finish(t.ctx, full)] }, wrongs);
};
/** choices up to level 4, the number pad from 5 */
export function typedOr(t: Tools, b: Omit<Body, 'widget'>, wrongs: Wrong[], label?: Parameters<Tools['choices']>[3]): Body {
  return t.level <= 4 ? { ...b, widget: GRID, choices: t.choices(b.answer, wrongs, t.n, label) } : { ...b, widget: typing(b.answer) };
}
/** both numbers and the answer in one picture: what happened between them? */
function whole(p: Problem, c: number): ShapeSpec | null {
  if (p.op === '+') return p.a <= 12 && p.b <= 12 && p.b ? moving(p.a, '+', p.b) : parts(c, [p.a, p.b]); if (p.op === '-') return p.a <= 20 && p.b ? moving(p.a, '-', p.b) : parts(p.a, [p.b, c]);
  if (p.op === '*') return p.a <= 12 && p.b <= 12 && c ? array(p.a, p.b) : p.a <= 10 && p.a ? equalParts(c, p.a, p.b) : null; return p.b <= 10 && c ? equalParts(p.a, p.b, c) : null;
}
const SIGN = { '+': '+', '-': '-', '*': '×', '/': '÷' } as const;
const missingSign: Maker = (p, t) => {
  if (!p.op || rest(p)) return null;
  const world = t.ctx.lesson.world, signs: Op[] = world === 'add-subtract' || world === 'garden' ? ['+', '-'] : world === 'multiply' ? ['*', '+', '-'] : ['/', '*', '-', '+'], c = Number(p.answer);
  if (!signs.includes(p.op) || signs.filter((s) => valueOf([String(p.a), s, String(p.b)]) === c).length !== 1) return null;
  const wrongs = signs.filter((s) => s !== p.op).map((value) => ({ value, error: 'wrong-operation' })), shape = t.pic ? whole(p, c) : null;
  return {
    prompt: `${p.a}?${p.b}=${c}`, answer: p.op, ask: t.say('q.missing-sign'), widget: ROW, show: { tokens: [String(p.a), '?', String(p.b), '=', String(c)], ...(shape ? { shape } : {}) },
    choices: t.choices(p.op, wrongs, Math.min(t.n, signs.length), (v) => ({ t: 'sign', v: SIGN[v as Op] }), false), solve: [step(t.ctx, c > p.a ? 'how.sign.bigger' : c < p.a ? 'how.sign.smaller' : 'how.sign.same'), finish(t.ctx, [...p.sum, '=', p.answer])],
  };
};
const trueFalse: Maker = (p, t) => {
  const yes = words('أيوه، مظبوطة', 'Yes, it is right'), no = words('لأ، مش مظبوطة', 'No, it is not');
  if (p.main === 'bigger') { const sign = pick(t.ctx.rng, ['<', '>'] as const), good = p.a < p.b ? '<' : '>', ok = sign === good; return { prompt: `${p.a}${sign}${p.b}`, answer: String(ok), ask: t.say('q.true-false'), widget: STACK, show: { tokens: [String(p.a), sign, String(p.b)] }, choices: [{ value: 'true', errorType: ok ? null : 'wrong-side', label: yes }, { value: 'false', errorType: ok ? 'doubted-right' : null, label: no }], solve: [step(t.ctx, 'how.order-numbers'), finish(t.ctx, [String(p.a), good, String(p.b)])] }; }
  const right = t.ctx.rng() < 0.5, slip = t.choices(p.answer, p.wrongs, 2).find((c) => c.errorType)!, shown = right ? p.answer : slip.value, answer = String(right);
  const choices: Choice[] = [{ value: 'true', errorType: right ? null : slip.errorType, label: yes }, { value: 'false', errorType: right ? 'doubted-right' : null, label: no }];
  return { prompt: `${p.prompt}=${shown}`, answer, ask: t.say('q.true-false'), widget: STACK, show: { tokens: [...p.sum, '=', ...tokensOf(shown)], ...(t.pic && p.before ? { shape: p.before } : {}) }, choices, solve: solution(t.ctx, p) };
};
const matchPairs: Maker = (p, t) => {
  const partner = t.ctx.lesson.gen.args?.pairs as 'friends' | 'double' | undefined, list = [p, ...t.others(t.level <= 2 ? 2 : 3)], n = list.length, order = shuffle(t.ctx.rng, list.map((_, i) => i));
  if (n < 3) return null;
  const nums = list.map((s) => s.sum.filter(isNumber).map(Number)), split = partner === 'friends', two = partner === 'double';
  if (split && new Set(nums.map((x) => x[1])).size < n) return null;
  if (two && nums.some((x) => x[0] !== x[1])) return null;
  const right = (i: number) => (split ? num(nums[i]![1]!) : rest(p) ? answerLabel(list[i]!.answer) : num(list[i]!.answer));
  return {
    prompt: `pairs:${list.map((s, i) => (split ? `${nums[i]![0]}${p.op}?=${s.answer}` : s.prompt)).join(',')}`, answer: list.map((_, i) => `${i}-${order.indexOf(i)}`).join(','), ask: t.say(split ? 'q.match-pairs.friends' : two ? 'q.match-pairs.double' : 'q.match-pairs'),
    show: {}, widget: { w: 'pairs', left: list.map((s, i) => (split || two ? num(nums[i]![0]!) : eq(s.sum))), right: order.map(right) }, solve: list.map((s) => said(t, s.sum, s.answer)),
  };
};
/** a sum with its answer, spoken when it is recorded */
function said(t: Tools, sum: string[], answer: string): SolveStep {
  const [a, o, b] = [Number(sum[0]), sum[1] as Op, Number(sum[2])], ok = sum.length === 3 && isRecordedFact(o, a, b);
  return { say: ok ? eqAnswerLine(a, o, b) : t.say('how.done'), tokens: [...sum, '=', ...tokensOf(answer)] };
}
const order: Maker = (p, t) => {
  if (rest(p)) return null;
  const alone = p.main === 'round' || p.main === 'bigger' || p.main === 'hear-big' || p.way === 'places', list = shuffle(t.ctx.rng, [p, ...t.others(3)]); if (list.length < 4) return null;
  const val = (i: number) => Number(list[i]!.answer), sorted = list.map((_, i) => i).sort((x, y) => val(x) - val(y));
  return { prompt: `order:${list.map((s) => (alone ? s.answer : s.prompt)).join(',')}`, answer: sorted.join(','), ask: t.say('q.order'), show: {}, widget: { w: 'order', items: list.map((s) => (alone ? num(s.answer) : eq(s.sum))) }, solve: [...(alone ? [step(t.ctx, 'how.order-numbers')] : sorted.slice(0, 3).map((i) => said(t, list[i]!.sum, list[i]!.answer))), finish(t.ctx, sorted.flatMap((i, k) => (k ? [',', String(val(i))] : [String(val(i))])))] };
};
const compare: Maker = (p, t) => {
  if (rest(p)) return null;
  const two = p.main === 'bigger', left = two ? p.a : Number(p.answer), sum = two ? [String(p.a)] : p.sum, want = pick(t.ctx.rng, ['<', '=', '>'] as const), far = left > 99 ? 10 ** (String(left).length - 2) : left > 20 ? 10 : 1;
  const other = want === '=' ? left : two ? p.b : want === '<' ? left + far * int(t.ctx.rng, [1, 3]) : left - far * int(t.ctx.rng, [1, 3]); if (other < 0) return null;
  const answer = left < other ? '<' : left > other ? '>' : '=', tokens = [...sum, '?', String(other)];
  return {
    prompt: `${two ? p.a : p.prompt}?${other}`, answer, ask: t.say('q.compare'), widget: ROW, show: { tokens, ...(t.pic && p.before && !two ? { shape: p.before } : {}) },
    choices: (['<', '=', '>'] as const).map((v) => ({ value: v, errorType: v === answer ? null : v === '=' ? 'not-equal' : 'wrong-side', label: { t: 'sign' as const, v } })), solve: [...(two ? [step(t.ctx, 'how.order-numbers')] : p.steps), finish(t.ctx, [...sum, answer, String(other)])],
  };
};
const flash: Maker = (p, t) => {
  const n = p.number, shape = p.op === '*' && p.a <= 10 && p.b <= 10 && p.a * p.b > 0 ? array(p.a, p.b) : n > 0 && n < 10000 ? atOneLook(n) : null; if (!shape) return null;
  return typedOr(t, { prompt: `look:${n}`, answer: String(n), ask: t.say('q.flash'), show: { shape, flashMs: 1500 }, solve: [step(t.ctx, p.op === '*' ? 'how.flash.rows' : 'how.flash.tens', null, shape), finish(t.ctx, [String(n)], shape)] }, nearNumbers(n));
};
const hearAndType: Maker = (p, t) => (p.op && canSay(t.ctx, p.op, p.a, p.b) ? { prompt: p.prompt, answer: p.answer, ask: join(t.say('q.hear-and-type'), eqLine(p.a, p.op, p.b)), audioId: eqClip(p.a, p.op, p.b), show: {}, widget: typing(p.answer), solve: solution(t.ctx, p) } : null);

const signs = (w: Way) => w.tokens.filter((x) => '+-*/'.includes(x)).length;
const WAYS = { '+': addWays, '-': subWays, '*': mulWays, '/': divWays } as const;
const fastestWay: Maker = (p, t) => {
  const all = p.ways.length ? p.ways : p.op && !rest(p) ? WAYS[p.op](t.ctx, p.a, p.b) : [], own = all.find((w) => w.id === p.way && signs(w) > 0), best = own ?? [...all].filter((w) => signs(w) > 0).sort((x, y) => signs(x) - signs(y))[0];
  if (!best) return null;
  const looks = new Set([best.tokens.join('')]), slower = all.filter((w) => signs(w) > signs(best) && signs(w) <= 7 && !looks.has(w.tokens.join('')) && looks.add(w.tokens.join(''))), ways = new Map(all.map((w) => [w.id, w])); if (!slower.length) return null;
  return { prompt: p.prompt, answer: best.id, ask: t.say('q.fastest-way'), show: { tokens: p.sum, ...(t.pic && p.before ? { shape: p.before } : {}) }, widget: STACK, choices: t.choices(best.id, shuffle(t.ctx.rng, slower).map((w) => ({ value: w.id, error: 'longer-way' })), Math.min(t.n, slower.length + 1), (v) => eq(ways.get(v)!.tokens), false), solve: [step(t.ctx, 'how.fastest-way'), ...solution(t.ctx, p)] };
};
const nextStep: Maker = (p, t) => {
  if (!p.first) return null;
  // the first step is a small sum of its own: 47 + 30 = ?
  const [x, op, y, is, open] = p.first.tokens, own = is === '=' && open === '?' && p.first.tokens.length === 5 && p.before?.shape === 'openLine' ? openBar(op, Number(x), Number(y)) : null;
  const shape = t.level <= 3 ? own ?? p.before : null, full = p.first.tokens.map((x) => (x === '?' ? p.first!.answer : x));
  return typedOr(t, { prompt: p.prompt, answer: p.first.answer, ask: t.say('q.next-step'), show: { tokens: p.first.tokens, ...(shape ? { shape } : {}) }, solve: [...p.steps.slice(0, Math.max(1, p.steps.length - 1)), finish(t.ctx, full)] }, [...p.slips, ...nearNumbers(+p.first.answer)]);
};

/** is the given order the only one? Each equation may use the numbers of the sum and what came before. */
function onlyOrder(tiles: string[][], given: string[]): boolean {
  let found = 0, asGiven = false;
  const go = (left: string[][], known: Set<string>, way: string[][] = []): void => {
    if (!left.length) { found++; asGiven = way.every((x, i) => x === tiles[i]); return; }
    for (const x of left) { const k = x.indexOf('='), [l, r] = [x.slice(0, k), x.slice(k + 1)], [needs, gives] = l.length === 1 ? [l, r] : [l, r]; if (needs.filter(isNumber).every((v) => known.has(v))) go(left.filter((y) => y !== x), new Set([...known, ...gives.filter(isNumber)]), [...way, x]); if (found > 1) return; }
  };
  go(tiles, new Set(given)); return found === 1 && asGiven;
}
const WORDS: Record<'/' | '+' | '-' | '*', [ar: string, en: string][]> = {
  '/': [['نقسم', 'Divide'], ['نضرب', 'Multiply'], ['نطرح', 'Subtract'], ['ننزّل', 'Bring down']],
  '+': [['نجمع الآحاد', 'Add the ones'], ['نبدّل العشرة بواحد', 'Trade ten for one'], ['نجمع العشرات', 'Add the tens']],
  '-': [['نفك عشرة', 'Break a ten'], ['نطرح الآحاد', 'Subtract the ones'], ['نطرح العشرات', 'Subtract the tens']],
  '*': [['نضرب الآحاد', 'Multiply the ones'], ['نكتب الحمل', 'Write the carried ten'], ['نضرب العشرات ونزوّد الحمل', 'Multiply the tens, add the carried ten']],
};
const orderSteps: Maker = (p, t) => {
  let labels, solve: SolveStep[];
  if (p.written && p.op) {
    const o = p.op, ones = o === '+' ? (p.a % 10) + (p.b % 10) > 9 : o === '-' ? p.a % 10 < p.b % 10 && Math.floor(p.a / 10) % 10 > 0 : o === '*' ? p.b < 10 && (p.a % 10) * p.b > 9 && p.a > 10 : p.a >= p.b * 10;
    if (!ones) return null;
    labels = WORDS[o].map(([ar, en]) => words(ar, en)); solve = labels.map((_, i) => step(t.ctx, `how.words.${{ '+': 'add', '-': 'sub', '*': 'mul', '/': 'div' }[o]}.${i + 1}`)); solve.push(finish(t.ctx, [...p.sum, '=', ...tokensOf(p.answer)]));
  } else {
    const tiles = p.steps.map((s) => s.tokens).filter((x): x is string[] => !!x && x.includes('=')).slice(0, 4);
    if (tiles.length < 3 || !onlyOrder(tiles, p.sum.filter(isNumber))) return null;
    labels = tiles.map(eq); solve = solution(t.ctx, p);
  }
  let mix = shuffle(t.ctx.rng, labels.map((_, i) => i)); if (mix.every((v, i) => v === i)) mix = [...mix.slice(1), mix[0]!];
  return { prompt: `steps:${p.prompt}`, answer: labels.map((_, i) => mix.indexOf(i)).join(','), ask: t.say('q.order-steps'), show: { tokens: p.sum }, widget: { w: 'order', items: mix.map((i) => labels[i]!) }, solve };
};

/** Fennok's lines: all true but one */
const fixLines: Maker = (p, t) => {
  const tiles = p.steps.map((s) => s.tokens).filter((x): x is string[] => !!x && x.includes('=')).slice(-4), slip = p.easier && p.slips.find((s) => s.value !== p.first?.answer), lines: { good: string[]; bad?: string[]; error?: string }[] = [];
  const off = (x: string[]): string[] => { const k = x.indexOf('='), at = x.length - k === 2 ? k + 1 : 0, v = +x[at]!, d = v > 20 && t.ctx.rng() < 0.5 ? 10 : 1; return x.map((y, i) => (i === at ? String(v > d && t.ctx.rng() < 0.5 ? v - d : v + d) : y)); };
  const middle = tiles.filter((x) => x.length - x.indexOf('=') === 2).slice(0, 2);
  if (slip && p.first && t.ctx.rng() < 0.6) {
    // the typical slip: 8 + 5 = 10 + 5, then a true line made from it
    const wrong = p.first.tokens.slice(p.sum.length + 1).map((x) => (x === '?' ? slip.value : x)), v = valueOf(wrong); if (v < 0 || !Number.isInteger(v) || v === Number(p.answer)) return null;
    const head = middle.filter((x) => !x.slice(0, -2).join('').startsWith(p.easier!.join(''))).slice(0, 1).map((good) => ({ good }));
    lines.push(...head, { good: [...p.sum, '=', ...p.easier!], bad: [...p.sum, '=', ...wrong], error: slip.error }, { good: [...wrong, '=', String(v)] });
  } else {
    const list = [...tiles]; if (list.length < 2) list.push([...p.sum, '=', p.answer]); const uniq = list.filter((x, i) => list.findIndex((y) => y.join('') === x.join('')) === i); if (uniq.length < 2 || p.answer.includes('r')) return null;
    const k = int(t.ctx.rng, [0, uniq.length - 1]); uniq.forEach((good, i) => lines.push(i === k ? { good, bad: off(good), error: 'off-by-one' } : { good }));
  }
  const at = lines.findIndex((l) => l.bad), answer = String(at);
  return {
    prompt: p.prompt, answer, ask: t.say('q.fix-mistake'), widget: STACK, show: { tokens: q(p), ...(t.pic && p.before ? { shape: p.before } : {}) },
    choices: lines.map((l, i) => ({ value: String(i), errorType: i === at ? null : 'right-line', label: eq(l.bad ?? l.good) })), solve: [step(t.ctx, 'how.fix.1'), { ...step(t.ctx, 'how.fix.2'), tokens: lines[at]!.good }, ...solution(t.ctx, p).slice(-1)],
  };
};
export const SUMS = {
  'choose-number': chooseNumber, 'type-answer': typeAnswer, 'match-picture': matchPicture, 'drag-number': dragNumber, 'missing-number': missingNumber, 'missing-sign': missingSign, 'true-false': trueFalse, 'match-pairs': matchPairs,
  order, compare, flash, 'hear-and-type': hearAndType, 'fastest-way': fastestWay, 'next-step': nextStep, 'order-steps': orderSteps, 'fix-lines': fixLines,
} satisfies Record<string, Maker>;
