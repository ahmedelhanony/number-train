/** Question types about numbers and structures: line, round, estimate, families, arrays, patterns, boxes, stories, columns, long division. */
import type { Label, Round, SolveStep, WrittenGrid } from '../../types';
import { spec } from '../../shapes/states';
import { numClip, numLine } from '../../speech/clips';
import { longDivision } from '../division';
import { int, pick, shuffle } from '../rng';
import { byPlace } from './kit-add';
import { array, bank, box, difference, equalParts, parts, place } from './kit-pics';
import { nearNumbers } from './kit-mistakes';
import { askNumber, askSum, canSayNumber, heardOf, isRecordedNumber, join, step, tokensOf } from './kit-say';
import { tell, type Story } from './kit-stories';
import { firstOp, swaps } from './kit-sums';
import { columnState, factsIn, gridAnswer, longdivState, piles, writtenGrid } from './kit-written';
import { eq, finish, GRID, isNumber, num, ROW, solution, STACK, typing, valueOf, words, type Maker, type Tools } from './builder-tools';
import { SUMS, typedOr } from './builder-sums';
import type { Fact, Problem, Wrong } from './types';

const single = (p: Problem) => p.sum.length === 1;
/** the stretch of line a child gets for this number */
function stretch(n: number): { from: number; to: number; step: number; snap: number } {
  if (n <= 10) return { from: 0, to: 10, step: 1, snap: 1 }; if (n <= 20) return { from: 0, to: 20, step: 1, snap: 1 };
  const u = n <= 100 ? 1 : 10 ** (String(n).length - 2), from = Math.max(0, Math.floor(n / (10 * u)) * 10 * u - (n <= 100 ? 0 : 0)); return n % u ? { from: Math.floor(n / 10) * 10, to: Math.floor(n / 10) * 10 + 10, step: 1, snap: 1 } : { from, to: from + 20 * u, step: u, snap: u };
}
const numberLine: Maker = (p, t) => {
  const n = p.number, s = stretch(n), sum = !single(p) && p.main === null && p.way !== 'places', full = [...p.sum, '=', p.answer];
  if (p.answer.includes('r')) return null;
  return {
    prompt: `line:${n}`, answer: String(n), ask: sum ? askSum(t.ctx, 'q.number-line.sum', p.op, p.a, p.b) : askNumber(t.ctx, 'q.number-line', n), widget: { w: 'line', ...s }, solve: [step(t.ctx, 'how.line', null, spec('line', { from: s.from, to: s.to, step: s.step, labels: 'all' })), finish(t.ctx, sum ? full : [String(n)], spec('line', { from: s.from, to: s.to, step: s.step, labels: 'all', at: n }))],
    show: { tokens: sum ? [...p.sum, '=', '?'] : [String(n)], shape: spec('line', { from: s.from, to: s.to, step: s.step, labels: t.level <= 2 ? 'all' : 'ends', touch: true }) },
  };
};
export const STATION = [10, 100, 1000, 10000, 100000, 1000000];
const round: Maker = (p, t) => {
  const n = p.number, to = p.roundTo ?? STATION.filter((u) => u < n).at(n < 1000 ? -1 : -1) ?? 10; if (n % to === 0 || n < to / 2) return null;
  const lo = Math.floor(n / to) * to, hi = lo + to, answer = n - lo >= hi - n ? hi : lo, other = answer === hi ? lo : hi, line = spec('line', { from: lo, to: hi, step: to / 10, labels: 'ends', at: n });
  const wrongs: Wrong[] = [{ value: String(other), error: 'far-station' }, { value: String(answer === hi ? hi + to : Math.max(0, lo - to)), error: 'far-station' }, { value: String(answer * 10), error: 'wrong-place' }, { value: String(answer / 10), error: 'wrong-place' }, { value: String(n), error: 'copied-number' }];
  return typedOr(t, { prompt: `round:${n}:${to}`, answer: String(answer), ask: askNumber(t.ctx, to <= 1000 ? `q.round.${to}` : 'q.round', n), show: { tokens: [String(n)], ...(t.pic || t.level === 5 ? { shape: line } : {}) }, solve: [step(t.ctx, 'how.round.1', null, line), step(t.ctx, n - lo === hi - n ? 'how.round.half' : 'how.round.2', null, spec('line', { from: lo, to: hi, step: to / 10, labels: 'ends', at: n, mark: [answer] })), finish(t.ctx, [String(answer)])] }, wrongs);
};
const lead = (n: number) => { const u = 10 ** (String(n).length - 1); return n < 10 ? n : Math.round(n / u) * u; };
const estimate: Maker = (p, t) => {
  const nums = p.sum.filter(isNumber).map(Number); if (nums.length < 2 || Math.max(...nums) < 20 || p.answer.includes('r')) return null;
  const exact = Number(p.answer), rounded = p.sum.map((x) => (isNumber(x) ? String(lead(+x)) : x)), est = p.op === '/' ? lead(exact) : valueOf(rounded); if (est === exact || !/^[1-9]\d?0+$/.test(String(est))) return null;
  const u = 10 ** (String(est).length - 1), away = [est + 3 * u, est - 3 * u, est + 5 * u].filter((v) => v > 0 && Math.abs(v - exact) > 2 * Math.abs(est - exact));
  const wrongs = [{ value: String(est * 10), error: 'wrong-place' }, { value: String(est / 10), error: 'wrong-place' }, ...away.map((v) => ({ value: String(v), error: 'far-guess' }))].filter((w) => Math.abs(+w.value - exact) > 1.5 * Math.abs(est - exact));
  if (wrongs.length < 2) return null;
  const how = p.op === '/' ? [String(est), '*', String(p.b), '=', String(est * p.b)] : [...rounded, '=', String(est)];
  return { prompt: p.prompt, answer: String(est), ask: t.say('q.estimate'), widget: GRID, show: { tokens: p.sum }, choices: t.choices(String(est), wrongs, 3, undefined, false), solve: [step(t.ctx, p.op === '/' ? 'how.estimate.div' : 'how.estimate.1', null), { ...step(t.ctx, 'how.estimate.2'), tokens: how }, finish(t.ctx, [String(est)])] };
};
const between: Maker = (p, t) => {
  const v = Number(p.answer.split('r')[0]), u = v < 100 ? 10 : 10 ** (String(v).length - 1), lo = Math.floor(v / u) * u; if (v === lo || v < 4 || single(p)) return null;
  const range = (x: number) => `${x}-${x + u}`, wrongs = [lo + u, lo - u, lo + 2 * u, lo - 2 * u, lo + 3 * u].filter((x) => x >= 0).map((x) => ({ value: range(x), error: 'off-by-ten' }));
  return { prompt: p.prompt, answer: range(lo), ask: t.say('q.between'), widget: STACK, show: { tokens: [...p.sum, '=', '?'], ...(t.pic && p.before ? { shape: p.before } : {}) }, choices: t.choices(range(lo), wrongs, t.n, (x) => { const [a, b] = x.split('-'); return eq([a!, '<', '?', '<', b!]); }, false), solve: [...solution(t.ctx, p), finish(t.ctx, [String(lo), '<', String(v), '<', String(lo + u)])] };
};
const factFamily: Maker = (p, t) => {
  if (!p.op || p.answer.includes('r') || Number(p.answer) > 200) return null;
  const plus = p.op === '+' || p.op === '-', c = p.op === '+' || p.op === '*' ? Number(p.answer) : p.a, a = p.op === '+' || p.op === '*' ? p.a : p.b, b = c === Number(p.answer) ? p.b : Number(p.answer); if (!a || !b || a === b || a === c || b === c) return null;
  const [o, i] = plus ? (['+', '-'] as const) : (['*', '/'] as const), f = (x: number, s: string, y: number) => [String(x), s, String(y), '=', String({ '+': x + y, '-': x - y, '*': x * y, '/': x / y }[s])];
  const own = [f(a, o, b), f(b, o, a), f(c, i, a), f(c, i, b)], strange = plus ? [f(c, '+', a), f(c, '+', b), f(Math.max(a, b), '-', Math.min(a, b))] : [f(a, '+', b), f(c, '-', a), f(c, '-', b)];
  const n = t.level <= 2 ? 3 : 4, out = int(t.ctx.rng, [1, n - 2]), list = shuffle(t.ctx.rng, [...shuffle(t.ctx.rng, own).slice(0, n - out), ...shuffle(t.ctx.rng, strange).slice(0, out)]), mine = new Set(own.map((x) => x.join('')));
  const house = plus ? spec('house', { whole: c, left: a, right: b, ...(c <= 10 ? { dots: true } : {}) }) : a <= 12 && b <= 12 ? array(a, b) : undefined;
  return { prompt: `family:${c},${a},${b}`, answer: list.map((x) => (mine.has(x.join('')) ? 0 : 1)).join(','), ask: t.say('q.fact-family'), show: { tokens: [String(c), ',', String(a), ',', String(b)], ...(house ? { shape: house } : {}) }, widget: { w: 'sort', bins: [words('من العيلة', 'In the family'), words('مش من العيلة', 'Not in the family')], items: list.map(eq) }, solve: own.slice(0, 4).map((x, k) => ({ ...step(t.ctx, k < 2 ? (plus ? 'how.family.1' : 'how.family.3') : plus ? 'how.family.2' : 'how.family.4'), tokens: x })) };
};
const balance: Maker = (p, t) => {
  if (p.answer.includes('r') || !p.op) return null; const c = Number(p.answer); if (c < 3 || c > 100) return null;
  const ban = new Set([p.a, p.b, 0, c]), list = Array.from({ length: c - 1 }, (_, i) => i + 1).filter((x) => !ban.has(x) && (c <= 20 || x % 5 === 0 || x > c - 10)); if (!list.length) return null;
  const x = pick(t.ctx.rng, list), miss = c - x, tokens = [...p.sum, '=', String(x), '+', '?'], left = p.sum;
  const pan = (v: string, tilt: -1 | 0) => spec('scale', { left, right: [String(x), '+', v], tilt });
  return typedOr(t, { prompt: tokens.join(''), answer: String(miss), ask: t.say('q.balance'), show: { tokens, shape: pan('?', -1) }, solve: [{ ...step(t.ctx, 'how.balance.1'), tokens: [...p.sum, '=', String(c)] }, step(t.ctx, 'how.balance.2', `${c}-${x}=${miss}`), finish(t.ctx, tokens.map((k) => (k === '?' ? String(miss) : k)), pan(String(miss), 0))] }, [{ value: String(c), error: 'answer-after-equals' }, { value: String(c + x), error: 'added-all' }, ...nearNumbers(miss)]);
};
const colorArray: Maker = (p, t) => {
  if (p.op !== '*' || !p.a || !p.b || p.a > 10 || p.b > 10) return null; const size = t.level <= 2 ? [Math.min(10, p.a + 1), Math.min(10, p.b + 1)] : [10, 10];
  return { prompt: p.prompt, answer: `${p.a}x${p.b}`, ask: askSum(t.ctx, 'q.color-array', p.op, p.a, p.b), show: { tokens: p.sum }, widget: { w: 'cells', rows: size[0]!, cols: size[1]! }, solve: [step(t.ctx, 'how.color-array', null, array(p.a, p.b)), finish(t.ctx, [...p.sum, '=', p.answer], array(p.a, p.b))] };
};
const numberPattern: Maker = (p, t) => {
  const jump = p.jump ?? (p.op === '*' && p.b > 1 ? p.b : null), end = p.jump ? p.number : Number(p.answer); if (!jump || end - 3 * jump < 0 || end < 0) return null;
  const seen = [3, 2, 1].map((k) => end - k * jump), tokens = [...seen, end].flatMap((v, i) => (i ? [',', i === 3 ? '?' : String(v)] : [String(v)])), diff = Math.abs(jump), sign = jump > 0 ? '+' : '-', solve = (a: number, b: number) => `${a}${sign}${diff}=${b}`;
  return typedOr(t, { prompt: `${seen.join(',')},?`, answer: String(end), ask: t.say('q.number-pattern'), show: { tokens }, solve: [step(t.ctx, jump > 0 ? 'how.pattern.up' : 'how.pattern.down', solve(seen[0]!, seen[1]!)), step(t.ctx, 'how.pattern.next', solve(seen[2]!, end)), finish(t.ctx, tokens.map((x) => (x === '?' ? String(end) : x)))] }, [{ value: String(seen[2]! + Math.sign(jump)), error: 'counted-by-one' }, { value: String(end + jump), error: 'jumped-twice' }, ...nearNumbers(end)]);
};
const makeQuestion: Maker = (p, t) => {
  if (!p.op || p.answer.includes('r')) return null; const { op } = p, goal = Number(p.answer), good = (x: number, y: number) => (op === '+' ? x + y === goal : op === '*' ? x * y === goal : op === '-' ? Math.abs(x - y) === goal : (y && x / y === goal) || (x && y / x === goal));
  if (goal > 1000 || (op !== '+' && op !== '*' && goal === 0)) return null;
  const want = t.level <= 2 ? 4 : 5, tiles = [p.a, p.b]; const span = Math.max(p.a, p.b) + (goal > 20 ? 10 : 4);
  for (let i = 0; i < 200 && tiles.length < want; i++) { const x = pick(t.ctx.rng, [p.a + int(t.ctx.rng, [-3, 3]), p.b + int(t.ctx.rng, [-3, 3]), int(t.ctx.rng, [1, span])]); if (x > 0 && !tiles.includes(x) && !tiles.some((y) => good(x, y))) tiles.push(x); }
  if (tiles.length < want) return null; const mix = shuffle(t.ctx.rng, tiles.map((_, i) => i)), at = [mix.indexOf(0), mix.indexOf(1)].sort((x, y) => x - y);
  return { prompt: `make:${goal}:${op}`, answer: at.join(','), ask: canSayNumber(t.ctx, goal) ? join(t.say(`q.make-question.${{ '+': 'add', '-': 'sub', '*': 'mul', '/': 'div' }[op]}`), numLine(goal)) : t.say(`q.make-question.${{ '+': 'add', '-': 'sub', '*': 'mul', '/': 'div' }[op]}`), show: { tokens: ['?', op, '?', '=', String(goal)] }, widget: { w: 'pick', items: mix.map((i) => num(tiles[i]!)), count: 2 }, solve: [step(t.ctx, 'how.make-question'), ...solution(t.ctx, p).slice(-1)] };
};

/** the bar that tells the story */
function storyBar(p: Problem, s: Story, solved: boolean) {
  const n = Number(p.answer); if (!p.op || p.answer.includes('r')) return null;
  if (p.op === '+') return parts(solved ? n : null, [p.a, p.b], s.parts); if (p.op === '-') return s.compare ? difference(p.a, p.b, solved ? n : null, s.parts) : parts(p.a, [p.b, solved ? n : null], s.parts);
  if (p.op === '*') return p.a <= 10 ? equalParts(solved ? n : null, p.a, p.b) : null; return p.b <= 10 ? equalParts(p.a, p.b, solved ? n : null) : null;
}
const wordProblem: Maker = (p, t) => {
  const s = tell(t.ctx, p, (x) => (p.answer.includes('r') ? !!x.use : !x.use)); if (!s) return null;
  let answer = p.answer; if (s.story.use) { const [quo, r] = p.answer.split('r'); answer = s.story.use === 'add-one' ? String(+quo! + 1) : s.story.use === 'drop' ? quo! : r!; }
  const bar = storyBar(p, s.story, false), end = storyBar(p, s.story, true), base = solution(t.ctx, p), last = base.at(-1)!;
  const solve: SolveStep[] = [step(t.ctx, 'how.story', null, bar), ...base.slice(0, -1).slice(0, 3), { ...last, ...(end ? { shape: end } : {}) }, ...(s.story.use ? [finish(t.ctx, [answer])] : [])];
  if (s.story.use) solve.splice(-1, 0, step(t.ctx, `how.use.${s.story.use}`));
  const wrongs: Wrong[] = s.story.use ? [{ value: p.answer, error: 'forgot-the-question' }, ...p.answer.split('r').map((value) => ({ value, error: 'forgot-the-question' })), ...nearNumbers(+answer)] : p.wrongs;
  return { ...typedOr(t, { prompt: p.prompt, answer, ask: s.line, show: { text: s.text, ...(t.pic && bar ? { shape: bar } : {}) }, solve }, wrongs, (v) => (v.includes('r') ? words(`${v.split('r')[0]} والباقي ${v.split('r')[1]}`, `${v.split('r')[0]} remainder ${v.split('r')[1]}`) : num(v))) };
};
const useRemainder: Maker = (p, t) => {
  if (!p.answer.includes('r')) return null; const kinds = shuffle(t.ctx.rng, ['add-one', 'drop', 'is-remainder'] as const); const s = kinds.map((k) => tell(t.ctx, p, (x) => x.use === k)).find((x) => x); if (!s) return null;
  const label: Record<string, Label> = { 'add-one': words('نزوّد واحدة كمان', 'Add one more'), drop: words('نسيب الباقي', 'Leave the extra'), 'is-remainder': words('الباقي هو الإجابة', 'The remainder is the answer') }, use = s.story.use!, [quo, r] = p.answer.split('r');
  const end = use === 'add-one' ? String(+quo! + 1) : use === 'drop' ? quo! : r!;
  return { prompt: p.prompt, answer: use, ask: join(s.line, t.say('q.use-remainder')), widget: STACK, show: { text: s.text, tokens: [...p.sum, '=', quo!, 'r', r!], ...(t.pic && p.before ? { shape: p.before } : {}) }, choices: ['add-one', 'drop', 'is-remainder'].map((v) => ({ value: v, errorType: v === use ? null : 'forgot-the-question', label: label[v]! })), solve: [step(t.ctx, 'how.use.ask'), { ...step(t.ctx, `how.use.${use}`), tokens: [end] }] };
};
const buildBar: Maker = (p, t) => {
  if (!p.op || !'+-'.includes(p.op) || !p.b || !p.a || p.a === p.b) return null; const s = tell(t.ctx, p, (x) => !!x.parts); if (!s) return null;
  const plus = p.op === '+', slots = plus ? (['whole', 'part', 'part'] as const) : (['whole', 'part', 'unknown'] as const), right = plus ? ['?', String(p.a), String(p.b)] : [String(p.a), String(p.b), '?'], mix = shuffle(t.ctx.rng, [0, 1, 2]);
  // two equal places: the piece that comes first in the row counts first, whichever part the child filled first
  const at = right.map((_, i) => mix.indexOf(i)), answer = plus ? [at[0]!, Math.min(at[1]!, at[2]!), Math.max(at[1]!, at[2]!)] : at;
  const empty = s.story.compare ? spec('bar', { kind: 'compare', whole: null, parts: s.story.parts!.map((label) => ({ v: null, label })), diff: null, ask: 'diff' }) : spec('bar', { kind: 'parts', whole: null, parts: s.story.parts!.map((label) => ({ v: null, label })), ask: plus ? 'whole' : 1 });
  return { prompt: `bar:${p.prompt}`, answer: answer.join(','), ask: join(s.line, t.say('q.build-bar')), show: { text: s.text, shape: empty }, widget: { w: 'bar', pieces: mix.map((i) => (right[i] === '?' ? words('؟', '?') : num(right[i]!))), slots: [...slots] }, solve: [step(t.ctx, plus ? 'how.bar.join' : s.story.compare ? 'how.bar.compare' : 'how.bar.part', null, storyBar(p, s.story, false)), ...solution(t.ctx, p).slice(-1).map((x) => ({ ...x, shape: storyBar(p, s.story, true)! }))] };
};

/* ---------------------------------------------------------- written sums */
/** the longer number stands on top of a product */
const gridOf = (p: Problem, t: Tools): WrittenGrid => (p.op === '*' ? writtenGrid(t.ctx, '*', Math.max(p.a, p.b), Math.min(p.a, p.b)) : writtenGrid(t.ctx, p.op ?? '+', p.a, p.b, p.more));
const canWrite = (p: Problem): boolean => (p.more.length ? !p.sum.includes('*') : !!p.op) && p.a > 0 && p.b > 0 && Number(p.answer.split('r')[0]) > 0;
const progress = (g: WrittenGrid, k: number) => (g.kind === 'longdiv' ? spec('longdiv', longdivState(g, k)) : spec('column', columnState(g, k)));
const writtenSum: Maker = (p, t) => {
  if (!canWrite(p)) return null; const op = p.op ?? '+'; if (op !== '/' && Math.max(p.a, p.b) < 10) return null;
  const g = gridOf(p, t), kind = { '+': 'add', '-': 'sub', '*': 'mul', '/': 'div' }[op], check = t.level === 7 && !p.more.length;
  const solve: SolveStep[] = g.steps.map((s, i) => ({ say: s.say!, shape: progress(g, i + 1), glow: [s.cell] })), back = op === '+' ? `${p.answer}-${p.b}=${p.a}` : op === '-' ? `${p.answer}+${p.b}=${p.a}` : op === '*' ? `${p.answer}/${p.b}=${p.a}` : `${p.answer.split('r')[0]}*${p.b}${p.answer.includes('r') ? `+${p.answer.split('r')[1]}` : ''}=${p.a}`;
  if (check) solve.push(step(t.ctx, `how.check.${kind}`, back)); solve.push(finish(t.ctx, [...p.sum, '=', ...tokensOf(p.answer)], progress(g, g.steps.length)));
  if (gridAnswer(g) !== p.answer) throw new Error(`${p.prompt}: cells say ${gridAnswer(g)}, not ${p.answer}`);
  return { prompt: p.prompt, answer: p.answer, ask: t.say(check ? 'q.written.check' : `q.written.${kind}`), show: { tokens: p.sum, ...(t.level <= 2 && !(op === '*' && Math.min(p.a, p.b) > 9) ? { shape: op === '/' ? (p.a < 10000 ? place(p.a) : spec('cards', { n: p.a, apart: 1 })) : bank(piles(op, p.a, p.b, p.more)) } : {}) }, widget: { w: 'grid', grid: g }, solve };
};
/** one digit of the finished work is wrong; the picture carries the wrong digit, nothing points at it */
const fixCell: Maker = (p, t) => {
  if (!canWrite(p)) return null; const g = gridOf(p, t), other = (d: string) => { const v = +d; return String(v > 9 ? v - 1 : v === 0 ? 1 : t.ctx.rng() < 0.5 && v > 1 ? v - 1 : (v + 1) % 10 || 1); };
  let cell: string, shape;
  if (g.kind === 'longdiv') {
    const { rounds } = longDivision(g.a, g.b), spots = rounds.flatMap((r, i) => (r.digit ? [{ i, k: 'digit' as const }, { i, k: 'left' as const }] : [])).filter((s) => String(rounds[s.i]![s.k]).length === 1), s = pick(t.ctx.rng, spots), was = rounds[s.i]![s.k], now = +other(String(was));
    const wrong: Round[] = rounds.map((r, i) => (i === s.i ? { ...r, [s.k]: now } : r)), col = String(g.a).length - rounds.length + s.i;
    cell = s.k === 'digit' ? `q${s.i}` : `l${s.i}-${col}`; shape = spec('longdiv', { ...longdivState(g, g.steps.length, wrong), touch: true });
  } else {
    const list = g.steps.filter((s) => s.digit.length === 1 && 'rcm'.includes(s.cell[0]!)), carry = list.filter((s) => s.cell[0] === 'c'), s = pick(t.ctx.rng, carry.length && t.ctx.rng() < 0.4 ? carry : list); cell = s.cell;
    shape = spec('column', { ...columnState({ ...g, steps: g.steps.map((x) => (x === s ? { ...x, digit: other(x.digit) } : x)) }), touch: true });
  }
  return { prompt: p.prompt, answer: cell, ask: t.say('q.fix-mistake.cell'), show: { tokens: p.sum, shape }, widget: { w: 'tap-part', hits: g.steps.map((s) => s.cell) }, solve: [step(t.ctx, 'how.fix.cell'), { ...step(t.ctx, 'how.fix.2'), shape: progress(g, g.steps.length), glow: [cell] }, finish(t.ctx, [...p.sum, '=', ...tokensOf(p.answer)], progress(g, g.steps.length))] };
};
const fixMistake: Maker = (p, t) => (p.written ? fixCell(p, t) : SUMS['fix-lines'](p, t));
const missingDigit: Maker = (p, t) => {
  const op = p.op ?? '+'; if (!canWrite(p) || op === '/' || (op === '*' && Math.min(p.a, p.b) > 9) || p.answer.length < 2 || (p.op === null && !p.more.length)) return null;
  const inSum = op !== '*' && p.b > 9 && !p.more.length && t.ctx.rng() < 0.4, target = inSum ? String(p.b) : p.answer, at = int(t.ctx.rng, [0, target.length - 1]), digit = target[at]!, holed = `${target.slice(0, at)}_${target.slice(at + 1)}`;
  const g = gridOf(p, t), full = columnState(g), put = target.length - 1 - at, { carry, broken, ...bare } = full, state = { ...(t.level === 5 ? full : bare), result: inSum ? full.result : full.result.map((d, i) => (i === put ? null : d)) };
  const prompt = `digit:${inSum ? `${p.a}${op}${holed}=${p.answer}` : `${p.sum.join('')}=${holed}`}`, rows = inSum ? [p.a, holed as unknown as number] : full.rows;
  return { prompt, answer: digit, ask: t.say('q.missing-digit'), show: { shape: spec('column', { ...state, rows }) }, widget: { w: 'type', maxLen: 1 }, solve: [step(t.ctx, inSum ? 'how.missing-digit.sum' : 'how.missing-digit', null, spec('column', columnState(g, 0))), finish(t.ctx, [...p.sum, '=', p.answer], spec('column', full))] };
};

/* ------------------------------------------------- numbers and their places */
const buildNumber: Maker = (p, t) => {
  const n = p.number, hear = t.level === 4 && canSayNumber(t.ctx, n), cards = spec('cards', { n, apart: 1 });
  return { prompt: `build:${n}`, answer: String(n), ask: hear ? join(t.say('q.build-number.hear'), numLine(n)) : askNumber(t.ctx, 'q.build-number', n), ...(hear ? { audioId: numClip(n) } : {}), show: hear ? {} : { tokens: [String(n)], ...(t.level <= 2 ? { shape: cards } : {}) }, widget: { w: 'bank', places: Math.max(2, String(n).length) }, solve: [step(t.ctx, 'how.places.1', null, spec('cards', { n, apart: 1 })), finish(t.ctx, [String(n)], n < 10000 ? place(n) : spec('cards', { n, apart: 0 }))] };
};
const hearBig: Maker = (p, t) => {
  const n = p.number; if (!canSayNumber(t.ctx, n)) return null;
  return typedOr(t, { prompt: `hear:${n}`, answer: String(n), ask: join(t.say('q.hear-big'), numLine(n)), audioId: numClip(n), show: {}, solve: [step(t.ctx, n > 999 ? 'how.hear.groups' : 'how.hear.places', null, spec('cards', { n, apart: 1 })), finish(t.ctx, [String(n)], spec('cards', { n, apart: 0 }))] }, [...swaps(n).map(([v, error]) => ({ value: String(v), error })), ...nearNumbers(n)]);
};
/** three recordings, one of them is this number; the others come from the lesson's own heard numbers */
const readBig: Maker = (p, t) => {
  const n = p.number; if (!canSayNumber(t.ctx, n)) return null; const same = (x: number) => [...String(x)].filter((d) => String(n).includes(d)).length - Math.abs(String(x).length - String(n).length);
  const named = swaps(n).filter(([v]) => canSayNumber(t.ctx, v)).map(([v, error]) => ({ value: String(v), error })), pool = [...heardOf(t.ctx).filter(isNumber).map(Number), ...(n <= 100 ? [n + 1, n - 1, n + 10, n - 10] : [])].filter((x) => x > 0 && x !== n && (isRecordedNumber(x) || heardOf(t.ctx).includes(String(x)))).sort((x, y) => same(y) - same(x)).slice(0, 5).map((v) => ({ value: String(v), error: 'swapped-places' }));
  const all = [...named, ...pool].filter((x, i, l) => l.findIndex((y) => y.value === x.value) === i); if (all.length < 2) return null;
  return { prompt: `read:${n}`, answer: String(n), ask: t.say('q.read-big'), show: { tokens: [String(n)] }, widget: STACK, choices: t.choices(String(n), all, 3, (v) => ({ t: 'sound', line: numLine(+v) }), false), solve: [step(t.ctx, n > 999 ? 'how.hear.groups' : 'how.hear.places', null, spec('cards', { n, apart: 1 })), { say: numLine(n), tokens: [String(n)] }] };
};
/** two numbers: which one is bigger? */
const biggerOne: Maker = (p, t) => {
  const top = Math.max(p.a, p.b), low = Math.min(p.a, p.b); if (top === low) return null;
  return typedOr({ ...t, n: 2 }, { prompt: `bigger:${p.a}:${p.b}`, answer: String(top), ask: t.say('q.bigger'), show: { tokens: [String(p.a), ',', String(p.b)] }, solve: [step(t.ctx, 'how.order-numbers'), finish(t.ctx, [String(top), '>', String(low)])] }, [{ value: String(low), error: 'wrong-side' }]);
};

/* ------------------------------------------------- box, helper, first operation */
const fillBox: Maker = (p, t) => {
  const b = p.box ?? (p.op === '*' && Math.max(p.a, p.b) > 9 ? { across: byPlace(Math.max(p.a, p.b)), down: byPlace(Math.min(p.a, p.b)) } : null); if (!b || b.across.length * b.down.length < 2 || b.across.length * b.down.length > 6) return null;
  const cells = b.down.map((d) => b.across.map((a) => a * d)), flat = cells.flatMap((r, i) => r.map((v, j) => ({ id: `${i}-${j}`, answer: String(v) }))), total = flat.reduce((s, x) => s + +x.answer, 0), given = t.level === 1 ? flat.length : t.level === 2 ? flat.length - 1 : t.level === 5 ? 1 : 0, open = flat.slice(given);
  const slots = [...open, { id: 'total', answer: String(total) }], left = new Set(open.map((x) => x.id)), whole = b.across.reduce((x, y) => x + y) * b.down.reduce((x, y) => x + y), full = `${b.across.reduce((x, y) => x + y)}*${b.down.reduce((x, y) => x + y)}`; if (whole !== total) return null;
  return { prompt: p.op === '*' ? p.prompt : full, answer: slots.map((s) => s.answer).join(','), ask: t.say('q.fill-box'), show: { shape: spec('box', { across: b.across, down: b.down, cells: cells.map((r, i) => r.map((v, j) => (left.has(`${i}-${j}`) ? null : v))), total: null, touch: true }) }, widget: { w: 'fill', slots }, solve: [step(t.ctx, 'how.box.1', null, box(b.across, b.down, cells.map((r) => r.map(() => null)))), step(t.ctx, 'how.box.4', `${b.across[0]}*${b.down[0]}=${cells[0]![0]}`, box(b.across, b.down, cells)), { ...step(t.ctx, 'how.box.3', `${flat.map((x) => x.answer).join('+')}=${total}`, box(b.across, b.down, cells, total)) }] };
};
const helperTable: Maker = (p, t) => {
  if (p.op !== '/' || p.b < 2) return null; const all = [1, 2, 5, 10], open = t.level === 1 ? [10] : t.level === 2 ? [5, 10] : t.level <= 4 ? [2, 5, 10] : all, slots = open.map((k) => ({ id: String(k), answer: String(k * p.b) }));
  return { prompt: `table:${p.b}`, answer: slots.map((s) => s.answer).join(','), ask: t.say('q.helper-table'), show: { shape: spec('helper', { divisor: p.b, shown: all.filter((k) => !open.includes(k)) }) }, widget: { w: 'fill', slots }, solve: [step(t.ctx, 'how.helper.2', `${p.b}+${p.b}=${2 * p.b}`, spec('helper', { divisor: p.b, shown: [1, 2] })), step(t.ctx, 'how.helper.10', `${p.b}*10=${10 * p.b}`, spec('helper', { divisor: p.b, shown: [1, 2, 10] })), step(t.ctx, 'how.helper.5', `${10 * p.b}=${5 * p.b}+${5 * p.b}`, spec('helper', { divisor: p.b, shown: all })), finish(t.ctx, all.flatMap((k, i) => (i ? [',', String(k * p.b)] : [String(k * p.b)])), spec('helper', { divisor: p.b, shown: all }))] };
};
const whichFirst: Maker = (p, t) => {
  const ops = p.sum.map((x, i) => ('+-*/'.includes(x) ? i : -1)).filter((i) => i >= 0); if (ops.length < 2) return null; const at = firstOp(p.sum);
  return { prompt: p.prompt, answer: `op-${at}`, ask: t.say(p.sum.includes('(') ? 'q.which-first.brackets' : 'q.which-first'), show: { shape: spec('equation', { tokens: p.sum, touch: true }) }, widget: { w: 'tap-part', hits: ops.map((i) => `op-${i}`) }, solve: solution(t.ctx, p) };
};
export const NUMBERS = {
  'number-line': numberLine, round, estimate, between, 'fact-family': factFamily, balance, 'color-array': colorArray, 'number-pattern': numberPattern, 'make-question': makeQuestion, 'word-problem': wordProblem, 'use-remainder': useRemainder, 'build-bar': buildBar,
  written: writtenSum, 'fix-mistake': fixMistake, 'missing-digit': missingDigit, 'build-number': buildNumber, 'hear-big': hearBig, 'read-big': readBig, 'fill-box': fillBox, 'helper-table': helperTable, 'which-first': whichFirst, bigger: biggerOne,
} satisfies Record<string, Maker>;
/** the small facts a written sum needs, for its race */
export const raceFacts = (p: Problem): Fact[] => (p.written ? factsIn(p.op ?? '+', p.a, p.b, p.more) : []);
export { GRID, ROW, typing };
