/** An independent check of any question: it reads only the question, never the generators. Every function returns what is wrong, in words. */
import { drawShape } from '../../src/shapes';
import { clipText } from '../../src/content/voice/text';
import { hasLine } from '../../src/content/voice';
import { clipFor, isRecorded } from '../../src/speech/clips';
import type { Lesson, Line, NumberRule, Question, QuestionType, ShapeSpec, Widget } from '../../src/types';

/* ------------------------------------------------------------ arithmetic, written on its own */
type Q = { n: bigint; d: bigint };
const frac = (n: bigint, d = 1n): Q => { if (d === 0n) throw new Error('divided by zero'); if (d < 0n) { n = -n; d = -d; } let a = n < 0n ? -n : n, b = d; while (b) [a, b] = [b, a % b]; return a ? { n: n / a, d: d / a } : { n: 0n, d: 1n }; };
/** exact value, by turning the sum into postfix first */
export function value(text: string): Q {
  const t = text.match(/\d+|[+\-*/()]/g); if (!t || t.join('') !== text) throw new Error(`cannot read "${text}"`);
  const rank: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2 }, ops: string[] = [], out: Q[] = [];
  const run = () => { const o = ops.pop()!, y = out.pop()!, x = out.pop()!; if (!x || !y) throw new Error(`cannot read "${text}"`); out.push(o === '+' ? frac(x.n * y.d + y.n * x.d, x.d * y.d) : o === '-' ? frac(x.n * y.d - y.n * x.d, x.d * y.d) : o === '*' ? frac(x.n * y.n, x.d * y.d) : frac(x.n * y.d, x.d * y.n)); };
  for (const k of t) { if (/\d/.test(k)) out.push(frac(BigInt(k))); else if (k === '(') ops.push(k); else if (k === ')') { while (ops.at(-1) !== '(') run(); ops.pop(); } else { while (ops.length && ops.at(-1) !== '(' && rank[ops.at(-1)!]! >= rank[k]!) run(); ops.push(k); } }
  while (ops.length) run(); if (out.length !== 1) throw new Error(`cannot read "${text}"`); return out[0]!;
}
const less = (x: Q, y: Q) => x.n * y.d < y.n * x.d, same = (x: Q, y: Q) => x.n === y.n && x.d === y.d;
const num = (text: string): number => { const v = value(text); if (v.d !== 1n) throw new Error(`${text} is not whole`); return Number(v.n); };
/** "17/5" = "3r2" */
export function result(text: string): string { const v = value(text); if (v.d === 1n) return String(v.n); const m = text.match(/^(\d+)\/(\d+)$/); if (!m) throw new Error(`${text} is not whole`); const a = BigInt(m[1]!), b = BigInt(m[2]!); return `${a / b}r${a % b}`; }
/** the only number for "?" that makes both sides equal */
function unknown(text: string): string {
  const plain = text.match(/^(\d+|\?)([+\-*/])(\d+|\?)=(\d+)$/);
  if (plain) { const [, x, o, y, c] = plain as unknown as [string, string, string, string, string], back = x === '?' ? ({ '+': `${c}-${y}`, '-': `${c}+${y}`, '*': `${c}/${y}`, '/': `${c}*${y}` } as Record<string, string>)[o]! : ({ '+': `${c}-${x}`, '-': `${x}-${c}`, '*': `${c}/${x}`, '/': `${x}/${c}` } as Record<string, string>)[o]!, v = num(back); if (!same(value(text.split('=')[0]!.replace('?', String(v))), value(c))) throw new Error(`${v} does not fit ${text}`); return String(v); }
  const [l, r] = text.split('=') as [string, string], f = (v: bigint) => { const a = value(l.replace('?', String(v))), b = value(r.replace('?', String(v))); return frac(a.n * b.d - b.n * a.d, a.d * b.d); };
  // straight line in "?": two values give the only answer; otherwise ("?" divides) every number up to the biggest is tried
  let line: [Q, Q, Q] | null = null; try { line = [f(0n), f(1n), f(2n)]; } catch { /* divided by zero */ }
  const minus = (x: Q, y: Q) => frac(x.n * y.d - y.n * x.d, x.d * y.d);
  if (line && same(minus(line[1], line[0]), minus(line[2], line[1]))) { const k = minus(line[1], line[0]); if (k.n === 0n) throw new Error('any number fits'); const x = frac(-line[0].n * k.d, line[0].d * k.n); if (x.d !== 1n || x.n < 0n) throw new Error(`no whole number fits ${text}`); return String(x.n); }
  const big = (text.match(/\d+/g) ?? []).map(BigInt).reduce((x, y) => (x > y ? x : y), 1n), found: string[] = [];
  for (let v = 0n; v <= big && found.length < 2; v++) { try { if (f(v).n === 0n) found.push(String(v)); } catch { /* divided by zero */ } }
  if (found.length !== 1) throw new Error(`${text}: ${found.length ? 'more than one number fits' : 'no number fits'}`); return found[0]!;
}
/** a line of tokens says something true: 8+2=10, 5<7, 3,5,7 or a plain number */
export function isTrue(tokens: string[]): boolean {
  const s = tokens.join(''); if (s.includes('?')) return false;
  const chain = s.split(/([=<>])/); if (chain.length > 1) { for (let i = 0; i + 2 < chain.length; i += 2) { const l = chain[i]!, o = chain[i + 1]!, r = chain[i + 2]!; if (r.includes('r')) { if (result(l) !== r) return false; continue; } const x = value(l), y = value(r); if (o === '=' ? !same(x, y) : o === '<' ? !less(x, y) : !less(y, x)) return false; } return true; }
  if (s.includes(',')) { const n = s.split(',').map(Number), d = n.slice(1).map((v, i) => v - n[i]!); return d.every((x) => x > 0) || d.every((x) => x === d[0]); }
  return /^\d+(r\d+)?$/.test(s);
}
const digitsOf = (n: number) => String(n).split('').map(Number);
/** long division done by taking the divisor away again and again */
function longDivide(a: number, b: number) { const rows: { digit: number; product: number; left: number; col: number }[] = []; let hold = 0, started = false; digitsOf(a).forEach((d, col, all) => { hold = hold * 10 + d; if (!started && hold < b && col < all.length - 1) return; started = true; let k = 0, left = hold; while (left >= b) { left -= b; k++; } rows.push({ digit: k, product: hold - left, left, col }); hold = left; }); return rows; }

/* --------------------------------------------------------------------- the contract, copied by hand from docs/QUESTION_TYPES.md */
const W: Record<QuestionType, Widget['w'][]> = {
  'count-touch': ['tap-all'], 'hear-pick': ['choices'], 'match-quantity': ['choices'], 'complete-bed': ['place'], 'hidden-number': ['choices'], 'before-after': ['choices'], 'more-less': ['choices'], 'order-three': ['order'], 'put-in-basket': ['place'], 'quick-look': ['choices'], 'story-picture': ['choices'], 'trace-digit': ['trace'], sort: ['sort'], pattern: ['choices'], 'hidden-part': ['choices'], 'pick-sign': ['choices'],
  'choose-number': ['choices'], 'match-picture': ['choices'], 'type-answer': ['type'], 'missing-number': ['type', 'choices'], 'missing-sign': ['choices'], 'true-false': ['choices'], 'match-pairs': ['pairs'], 'drag-number': ['choices'], order: ['order'], compare: ['choices'], 'number-line': ['line'], flash: ['choices', 'type'], 'hear-and-type': ['type'], 'fastest-way': ['choices'], 'fix-mistake': ['choices', 'tap-part'], 'next-step': ['type', 'choices'], 'order-steps': ['order'], 'fact-family': ['sort'], balance: ['type', 'choices'], 'color-array': ['cells'], estimate: ['choices'], 'number-pattern': ['type', 'choices'], 'make-question': ['pick'], 'word-problem': ['type', 'choices'], written: ['grid'], 'build-number': ['bank'], 'hear-big': ['type'], 'read-big': ['choices'], round: ['choices', 'type'], between: ['choices'], 'missing-digit': ['type'], 'fill-box': ['fill'], 'helper-table': ['fill'], 'build-bar': ['bar'], 'which-first': ['tap-part'], 'use-remainder': ['choices'],
};
const THREE: QuestionType[] = ['compare', 'estimate', 'read-big', 'use-remainder'], NO_PICTURE_AT_4: QuestionType[] = ['choose-number', 'drag-number', 'missing-number', 'word-problem', 'round', 'true-false', 'next-step', 'compare', 'between', 'fastest-way', 'missing-sign'];
const ORDER_WORDS = ['Divide,Multiply,Subtract,Bring down', 'Add the ones,Trade ten for one,Add the tens', 'Break a ten,Subtract the ones,Subtract the tens', 'Multiply the ones,Write the carried ten,Multiply the tens, add the carried ten'];

/* ----------------------------------------------------------------------- the right answer, worked out from the prompt */
const tokensIn = (l: unknown): string[] => (l as { t: string; tokens?: string[]; v?: string }).t === 'eq' ? (l as { tokens: string[] }).tokens : [String((l as { v: string }).v)];
const ascending = (list: string[]) => list.map((_, i) => i).sort((x, y) => (less(value(list[x]!), value(list[y]!)) ? -1 : 1)).join(',');
export function rightAnswer(q: Question, lesson: Lesson): string {
  const p = q.prompt, [kind, body] = p.includes(':') ? [p.slice(0, p.indexOf(':')), p.slice(p.indexOf(':') + 1)] : ['', p], n = body.split(':'), w = q.widget;
  switch (kind) {
    case 'count': case 'hear': case 'match': case 'hidden': case 'put': case 'look': case 'line': case 'trace': case 'build': case 'read': return body;
    case 'fill': return String(+n[1]! - +n[0]!); case 'after': return String(+body + 1); case 'before': return String(+body - 1); case 'part': return String(+n[0]! - +n[1]!); case 'bigger': return String(Math.max(+n[0]!, +n[1]!));
    case 'more': return +n[0]! === +n[1]! ? 'same' : +n[0]! > +n[1]! ? 'left' : 'right'; case 'less': return +n[0]! === +n[1]! ? 'same' : +n[0]! < +n[1]! ? 'left' : 'right';
    case 'order': return ascending(body.split(',')); case 'story': return body;
    case 'round': { const x = +n[0]!, u = +n[1]!; return String(Math.floor((x + u / 2) / u) * u); }
    case 'sign': { const m = body.match(/^(\d+)\?(\d+)=(\d+)$/)!, fit = ['+', '-', '*', '/'].filter((o) => { try { return same(value(`${m[1]}${o}${m[2]}`), value(m[3]!)); } catch { return false; } }).filter((o) => q.choices.some((c) => c.value === o)); if (fit.length !== 1) throw new Error(`${fit.length} signs fit`); return fit[0]!; }
    case 'pattern': { const s = body.split(','); for (let k = 1; k <= s.length / 2; k++) if (s.every((x, i) => i < k || x === s[i - k])) return s[s.length % k]!; throw new Error('no pattern'); }
    case 'sort': { if (n[0] === 'colour' && w.w === 'sort') { const bins = w.bins.map((b) => String(((b as { v: ShapeSpec }).v.state as { beads: number[] }).beads[0])); return n[1]!.split(',').map((c) => bins.indexOf(c)).join(','); } return n[1]!.split(',').map((x) => (x === n[0] ? 0 : 1)).join(','); }
    case 'pairs': { if (w.w !== 'pairs') throw new Error('no pairs'); const right = w.right.map((l) => (l.t === 'text' ? l.v.en.replace(' remainder ', 'r') : tokensIn(l).join(''))); return body.split(',').map((s, i) => { const v = s.includes('?') ? unknown(s) : result(s), at = right.map((r, k) => (r === v ? k : -1)).filter((k) => k >= 0); if (at.length !== 1) throw new Error(`${s} fits ${at.length} answers`); return `${i}-${at[0]}`; }).join(','); }
    case 'steps': { if (w.w !== 'order') throw new Error('no steps'); return stepOrder(w.items, body); }
    case 'family': { if (w.w !== 'sort') throw new Error('no bins'); const mine = body.split(',').sort().join(); return w.items.map((l) => { const t = tokensIn(l); return isTrue(t) && t.filter((x) => /\d/.test(x)).sort().join() === mine ? 0 : 1; }).join(','); }
    case 'make': { if (w.w !== 'pick') throw new Error('no tiles'); const goal = n[0]!, o = n[1]!, t = w.items.map((l) => tokensIn(l)[0]!), hit: string[] = []; for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) if ([`${t[i]}${o}${t[j]}`, `${t[j]}${o}${t[i]}`].some((s) => { try { return same(value(s), value(goal)); } catch { return false; } })) hit.push(`${i},${j}`); if (hit.length !== 1) throw new Error(`${hit.length} pairs make ${goal}`); return hit[0]!; }
    case 'table': return w.w === 'fill' ? w.slots.map((s) => String(+s.id * +body)).join(',') : '';
    case 'bar': { if (w.w !== 'bar') throw new Error('no bar'); const m = body.match(/^(\d+)([+-])(\d+)$/)!, place = w.pieces.map((l) => (l.t === 'num' ? l.v : '?')), at = (v: string) => place.indexOf(v), two = [at(m[1]!), at(m[3]!)]; return m[2] === '+' ? [at('?'), Math.min(...two), Math.max(...two)].join(',') : [at(m[1]!), at(m[3]!), at('?')].join(','); }
    case 'digit': { const [l, r] = body.split('=') as [string, string], fit = '0123456789'.split('').filter((d) => { const a = l.replace('_', d), b = r.replace('_', d); return !/(^|[^\d])0\d/.test(`${a}=${b}`) && same(value(a), value(b)); }); if (fit.length !== 1) throw new Error(`${fit.length} digits fit`); return fit[0]!; }
  }
  if (q.type === 'which-first') { const t = (q.show.shape!.state as { tokens: string[] }).tokens; if (t.join('') !== p) throw new Error('other tokens than the prompt'); let deep = 0, best = -1, rank = 0; t.forEach((x, i) => { if (x === '(') deep++; else if (x === ')') deep--; else if ('+-*/'.includes(x)) { const r = deep * 10 + ('*/'.includes(x) ? 2 : 1); if (r > rank) { rank = r; best = i; } } }); return `op-${best}`; }
  if (/^\d+(,\d+)+,\?$/.test(p)) { const s = p.split(',').slice(0, -1).map(Number), d = s[1]! - s[0]!; if (s.some((x, i) => i > 0 && x - s[i - 1]! !== d)) throw new Error('uneven jumps'); return String(s.at(-1)! + d); }
  if (q.type === 'missing-sign') return rightAnswer({ ...q, type: 'pick-sign', prompt: `sign:${p}` }, lesson);
  if (q.type === 'compare') { const [l, r] = p.split('?') as [string, string], x = value(l), y = value(r); return less(x, y) ? '<' : less(y, x) ? '>' : '='; }
  if (q.type === 'true-false' && /[<>]/.test(p)) return String(isTrue(p.match(/\d+|[<>]/g)!));
  if (q.type === 'true-false') { const [l, r] = p.split('=') as [string, string]; return String(result(l) === r); }
  if (p.includes('?')) return unknown(p);
  if (q.type === 'match-picture') return p;
  if (q.type === 'color-array') return p.replace('*', 'x');
  if (q.type === 'between') { const v = value(p), fit = q.choices.filter((c) => { const [a, b] = c.value.split('-').map((x) => value(x!)); return less(a!, v) && less(v, b!); }); if (fit.length !== 1) throw new Error(`${fit.length} ranges fit`); return fit[0]!.value; }
  if (q.type === 'estimate') { const v = value(p), far = (c: string) => { const x = value(c), d = frac(x.n * v.d - v.n * x.d, x.d * v.d); return d.n < 0n ? { n: -d.n, d: d.d } : d; }, s = [...q.choices].sort((x, y) => (less(far(x.value), far(y.value)) ? -1 : 1)); if (!/^[1-9]\d?0+$/.test(s[0]!.value)) throw new Error('the estimate is not a round number'); if (!less(far(s[0]!.value), far(s[1]!.value))) throw new Error('two are equally near'); return s[0]!.value; }
  if (q.type === 'fastest-way') { const goal = num(p), ways = q.choices.map((c) => { const s = tokensIn(c.label!).join(''), again = s.match(/^\d+((?:-\d+)+)$/), v = s.includes('?') ? Number(unknown(s)) : p.includes('/') && again && num(s) === 0 ? again[1]!.split('-').length - 1 : num(s); if (v !== goal) throw new Error(`${s} is not ${goal}`); return { id: c.value, n: (s.match(/[+\-*/]/g) ?? []).length }; }).sort((x, y) => x.n - y.n); if (ways[0]!.n === ways[1]!.n) throw new Error('two ways are equally short'); return ways[0]!.id; }
  if (q.type === 'fix-mistake') { if (q.widget.w === 'choices') { const bad = q.choices.filter((c) => !isTrue(tokensIn(c.label!))); if (bad.length !== 1) throw new Error(`${bad.length} lines are off`); return bad[0]!.value; } return badCell(q.show.shape!, p); }
  if (q.type === 'next-step') { const s = q.show.tokens!.join(''); if (/^\d/.test(s) && s.startsWith(`${p}=`) === false && !s.includes('?')) throw new Error('no question'); return unknown(s); }
  if (q.type === 'fill-box') { const s = q.show.shape!.state as { across: number[]; down: number[] }, sum = (l: number[]) => l.reduce((x, y) => x + y, 0); if (sum(s.across) * sum(s.down) !== num(p)) throw new Error('the box is another sum'); return q.widget.w === 'fill' ? q.widget.slots.map((x) => (x.id === 'total' ? String(num(p)) : String(s.down[+x.id.split('-')[0]!]! * s.across[+x.id.split('-')[1]!]!))).join(',') : ''; }
  const use = useOf(q, lesson);
  if (q.type === 'use-remainder') { if (!use) throw new Error('nothing says what happens to the remainder'); return use; }
  const r = result(p); if (q.type === 'word-problem' && use) { const [a, b] = r.split('r'); return use === 'add-one' ? String(+a! + 1) : use === 'drop' ? a! : b!; }
  return r;
}
function useOf(q: Question, lesson: Lesson): string | undefined {
  const id = q.ask.clips.find((c) => c.startsWith('story.')); if (!id) return undefined; if (id.startsWith('story.any.')) return ({ 9: 'add-one', 10: 'drop', 11: 'is-remainder' } as Record<string, string>)[id.slice(10)];
  return (lesson.gen.args?.stories as { n: number; use?: string }[] | undefined)?.find((s) => id === `story.${lesson.id}.${s.n}`)?.use;
}
/** the one order in which every line only uses the numbers of the sum and of the lines before it */
function stepOrder(items: { t: string }[], sum: string): string {
  if (items[0]!.t === 'text') { const said = items.map((l) => (l as unknown as { v: { en: string } }).v.en), plan = ORDER_WORDS.map((x) => [...x.matchAll(/(?:^|,)((?:[A-Z][^,]*?)(?:, add the carried ten)?)(?=,[A-Z]|$)/g)].map((m) => m[1]!)).find((x) => x.length === said.length && x.every((s) => said.includes(s))); if (!plan) throw new Error(`unknown steps ${said.join(' | ')}`); return plan.map((s) => said.indexOf(s)).join(','); }
  const lines = items.map((l) => tokensIn(l)), ok: string[] = [], isN = (x: string) => /^\d+$/.test(x), walk = (done: number[], known: string[]) => { if (done.length === lines.length) { ok.push(done.join(',')); return; } lines.forEach((t, i) => { if (done.includes(i)) return; const k = t.indexOf('='), l = t.slice(0, k), r = t.slice(k + 1); if (!isTrue(t)) throw new Error(`${t.join('')} is not true`); if (l.filter(isN).every((x) => known.includes(x))) walk([...done, i], [...known, ...r.filter(isN)]); }); };
  walk([], sum.match(/\d+/g) ?? []); if (ok.length !== 1) throw new Error(`${ok.length} orders are possible`); return ok[0]!;
}
/** the one digit in Fennok's finished work that is not right */
function badCell(s: ShapeSpec, prompt: string): string {
  if (s.shape === 'longdiv') { const st = s.state as { dividend: number; divisor: number; rounds: { digit: number; product: number; left: number }[]; wrong?: unknown }, right = longDivide(st.dividend, st.divisor), bad: string[] = []; if (`${st.dividend}/${st.divisor}` !== prompt) throw new Error('another division'); if (st.wrong) throw new Error('the picture points at the place'); right.forEach((r, i) => { const x = st.rounds[i]!; if (x.digit !== r.digit) bad.push(`q${i}`); if (x.product !== r.product) bad.push(`p${i}-${r.col}`); if (x.left !== r.left) bad.push(`l${i}-${r.col}`); }); if (bad.length !== 1) throw new Error(`${bad.length} cells are off`); return bad[0]!; }
  const st = s.state as { op: string; rows: number[]; carry?: (number | null)[]; result: string[]; middle?: string[][]; wrong?: unknown }, right = result(prompt), bad: string[] = []; if (st.wrong) throw new Error('the picture points at the place');
  [...right].reverse().forEach((d, i) => { if (st.result[i] !== d) bad.push(`r${i}`); });
  if (st.op === '+') { let c = 0; const top = Math.max(...st.rows.map((r) => String(r).length)); for (let i = 0; i < top; i++) { const t = st.rows.reduce((x, r) => x + (digitsOf(r).reverse()[i] ?? 0), c); c = Math.floor(t / 10); if (i + 1 < top && (st.carry?.[i + 1] ?? 0) !== c) bad.push(`c${i + 1}`); } }
  if (st.op === '×' && !st.middle) { let c = 0; const k = String(st.rows[1]!).length - 1; digitsOf(st.rows[0]!).reverse().forEach((d, i, all) => { const t = d * digitsOf(st.rows[1]!)[0]! + c; c = Math.floor(t / 10); if (i + 1 < all.length && (st.carry?.[i + k + 1] ?? 0) !== c) bad.push(`c${i + k + 1}`); }); }
  st.middle?.forEach((m, i) => { const ks = digitsOf(st.rows[1]!).reverse().map((d, k) => ({ d, k })).filter((x) => x.d > 0), want = String(st.rows[0]! * ks[i]!.d * 10 ** ks[i]!.k); [...want].reverse().forEach((d, k) => { if (m[k] !== d) bad.push(`m${i}-${k}`); }); });
  if (st.middle && bad.length === 0) { let c = 0; const rows = st.middle.map((m) => m.map(Number)); for (let i = 0; i < right.length; i++) { const t = rows.reduce((x, r) => x + (r[i] ?? 0), c); c = Math.floor(t / 10); if ((st.carry?.[i + 1] ?? 0) !== c && i + 1 < right.length) bad.push(`c${i + 1}`); } }
  if (bad.length !== 1) throw new Error(`${bad.length} cells are off: ${bad.join(' ')}`); return bad[0]!;
}

/* -------------------------------------------------------------------- pictures hold the numbers of the question */
const sumUp = (l: (number | null)[]) => l.reduce<number>((x, y) => x + (y ?? 0), 0);
/** the numbers a picture shows, or null when it shows its own rules (line, path, column, equation) */
export function numbersIn(s: ShapeSpec): number[] | null {
  const x = s.state as Record<string, any>;
  switch (s.shape) {
    case 'bed': case 'scatter': case 'fingers': return [x.n]; case 'wagon': return [sumUp(x.wagons) + x.platform]; case 'group': return x.pair ? [x.here, x.pair.n] : [x.here, ...(x.coming ? [x.coming] : []), ...(x.leaving ? [x.leaving] : [])];
    case 'station': return [(x.thousands ?? 0) * 1000 + x.hundreds * 100 + x.tens * 10 + x.ones]; case 'bank': return [x.counts.reduce((t: number, c: number, i: number) => t + c * 10 ** i, 0)]; case 'cards': return [x.n];
    case 'house': { if (x.whole !== null && x.left !== null && x.right !== null && x.left + x.right !== x.whole) throw new Error('the house does not add up'); return [x.whole, x.left, x.right].filter((v) => v !== null); }
    case 'array': return [x.rows * x.cols]; case 'cutArray': { if (x.cut >= x.rows) throw new Error('cut outside the array'); return [x.rows * x.cols]; }
    case 'bar': { const p = x.parts.map((y: { v: number | null }) => y.v) as (number | null)[]; if (x.kind !== 'compare' && x.whole !== null && !p.includes(null) && sumUp(p) !== x.whole) throw new Error('the bar does not add up'); if (x.kind === 'compare' && typeof x.diff === 'number' && p[0]! - p[1]! !== x.diff) throw new Error('the difference is off'); return x.kind === 'equal' ? [x.whole, p[0]!, ...(x.whole === null && p[0] !== null ? [sumUp(p)] : [])].filter((v): v is number => typeof v === 'number') : [x.whole, ...p, x.diff].filter((v): v is number => typeof v === 'number'); }
    case 'box': { x.cells.forEach((r: (number | null)[], i: number) => r.forEach((c, j) => { if (c !== null && c !== x.across[j] * x.down[i]) throw new Error('a box cell is off'); })); return [sumUp(x.across) * sumUp(x.down)]; }
    case 'share': { const v = (p: number | number[]) => (Array.isArray(p) ? p.reduce((t, c, i) => t + c * 10 ** i, 0) : p); return [x.groups * v(x.each) + v(x.pool) + v(x.left)]; } case 'chunks': { const gone = x.taken.reduce((t: number, c: { times: number; amount: number }) => { if (c.times * x.divisor !== c.amount) throw new Error('a chunk is off'); return t + c.amount; }, 0); if (gone > x.start) throw new Error('more taken than there was'); return [x.start, x.divisor]; }
    case 'helper': return [x.divisor]; case 'longdiv': return [x.dividend, x.divisor]; case 'column': return x.rows.filter((r: unknown) => typeof r === 'number');
    case 'openLine': { for (const j of x.jumps) if (j.label && Number(j.label) !== j.to - j.from) throw new Error('a jump carries another number'); return [x.points[0], ...x.jumps.map((j: { from: number; to: number }) => Math.abs(j.to - j.from))]; }
    default: return null;
  }
}

/** does this picture tell this sum? */
function tells(s: ShapeSpec, sum: string): boolean {
  const m = sum.match(/^(\d+)([+\-*/])(\d+)$/); if (!m) return false; const a = +m[1]!, o = m[2]!, b = +m[3]!, x = s.state as Record<string, any>, set = (...v: number[]) => [...v].sort((p, q) => p - q).join() === [a, b].sort((p, q) => p - q).join();
  switch (s.shape) {
    case 'wagon': return o === '/' ? x.wagons.every((w: number) => w === b) && x.wagons.length === Math.floor(a / b) && x.platform === a % b : x.wagons.length === 2 ? set(x.wagons[0], x.wagons[1]) : set(x.wagons[0], x.platform);
    case 'group': return x.pair ? set(x.here, x.pair.n) : o === '+' ? x.here === a && x.coming === b : x.here === a && x.leaving === b; case 'array': return x.rows === a && x.cols === b; case 'share': return o === '*' ? x.groups === a && x.each === b : x.groups === b && x.each * b === a;
    case 'openLine': { const d = x.jumps.map((j: { from: number; to: number }) => j.to - j.from) as number[], sum2 = d.reduce((p, q) => p + q, 0); return o === '+' ? x.points[0] === a && sum2 === b : o === '-' ? x.points[0] === a && sum2 === -b : o === '*' ? x.points[0] === 0 && d.length === a && d.every((v) => v === b) : x.points[0] === a && d.every((v) => v === -b) && sum2 === -a; }
    default: return false;
  }
}

/* ------------------------------------------------------------------------------------------- speech */
export function checkLine(l: Line, lesson: Lesson, where: string): string[] {
  const out: string[] = [], heard = (lesson.gen.args?.heard as string[] | undefined) ?? []; if (!l.clips.length) return [`${where}: no clip`];
  if (/[0-9٠-٩]/.test(l.ar)) out.push(`${where}: digits in Arabic speech "${l.ar}"`); if (/[a-z]/i.test(l.ar)) out.push(`${where}: Latin letters in Arabic speech`); if (/[0-9]/.test(l.en)) out.push(`${where}: digits in English speech`);
  try { const ar = l.clips.map((c) => clipText(c, 'ar')).join(' '), en = l.clips.map((c) => clipText(clipFor(c, 'en'), 'en')).join(' '); if (ar !== l.ar) out.push(`${where}: the clips say "${ar}", the text "${l.ar}"`); if (en !== l.en) out.push(`${where}: the clips say "${en}", the text "${l.en}"`); } catch (e) { out.push(`${where}: ${(e as Error).message}`); }
  for (const c of l.clips) { const m = c.match(/^(?:num-(\d+)|(eqa?)-(\d+)([pmxd])(\d+))$/); if (m && !isRecorded(c) && !heard.includes(m[1] ?? `${m[3]}${{ p: '+', m: '-', x: '*', d: '/' }[m[4] as 'p']}${m[5]}`)) out.push(`${where}: "${c}" is never recorded; add it to heard`); }
  return out;
}

/* ------------------------------------------------------------------------------------------- the whole question */
const RULES = (l: Lesson): NumberRule[] => [...l.numbers, ...((l.gen.args?.later as NumberRule[] | undefined) ?? [])];
const inside = (v: number, [a, b]: [number, number]) => v >= a && v <= b;
/** carries, breaks, zeros and remainders found by adding up digits, not by the picker's code */
export function obeys(r: NumberRule, a: number, b: number): boolean {
  if (r.op === 'count' || r.op === 'place') return inside(a, r.a); if (!inside(a, r.a) || !inside(b, r.b) || (r.op === '/' && !b)) return false;
  const v = r.op === '+' ? a + b : r.op === '-' ? a - b : r.op === '*' ? a * b : Math.floor(a / b); if (!inside(v, r.result)) return false; const ds = (n: number) => digitsOf(n).reduce((x, y) => x + y, 0), rest = r.op === '/' ? a % b : 0;
  const carry = r.op === '+' ? ds(a) + ds(b) !== ds(a + b) : r.op === '-' ? ds(b) + ds(v) !== ds(a) : r.op === '*' ? digitsOf(b).some((m) => digitsOf(a).slice(1).reduceRight((c, d) => { const t = d * m + (c % 1000); return Math.floor(t / 10) + (c >= 1000 || t > 9 ? 1000 : 0); }, 0) >= 1000) : longDivide(a, b).slice(0, -1).some((x) => x.left > 0);
  if (r.carry && r.carry !== 'any' && carry !== (r.carry === 'required')) return false; if (r.op === '/' && r.remainder !== 'any' && rest > 0 !== (r.remainder === 'required')) return false;
  if (r.zeroIn === 'quotient') return digitsOf(v).includes(0); if (r.zeroIn === 'factor') return digitsOf(a).includes(0) || digitsOf(b).includes(0); return r.zeroIn !== 'minuend' || digitsOf(a).includes(0);
}
/** what the question is about: [a, op, b] of a plain sum, or its garden number */
function mainNumbers(q: Question): { op: string; a: number; b: number } | null {
  let s = q.prompt.replace(/^(steps|bar|sign|story|digit):/, ''); if (/^(count|hear|match|put|look|trace|hidden|build|read|line):\d+$/.test(q.prompt)) return { op: 'n', a: +q.prompt.split(':')[1]!, b: 0 };
  let m = s.match(/^(\d+)\?(\d+)=(\d+)$/); if (m && /^[+\-*/]$/.test(q.answer)) return { op: q.answer, a: +m[1]!, b: +m[2]! }; if (s.includes('?') && !s.includes(',') && q.type === 'missing-number') s = s.replace('?', q.answer); if (s.includes('_')) s = s.replace('_', q.answer); m = s.match(/^(\d+)([+\-*/])(\d+)(?:[=?].*)?$/); return m ? { op: m[2]!, a: +m[1]!, b: +m[3]! } : null;
}
export function inspect(q: Question, lesson: Lesson, opt: { draw?: boolean; rules?: boolean } = {}): string[] {
  const out: string[] = [], bad = (s: string) => { out.push(s); }, train = lesson.world !== 'garden', say = (l: Line, where: string) => out.push(...checkLine(l, lesson, where));
  if (q.lessonId !== lesson.id || !q.id || !q.cardId) bad('ids are missing'); if (!W[q.type].includes(q.widget.w)) bad(`widget "${q.widget.w}" is not in the contract`);
  try { const r = rightAnswer(q, lesson); if (r !== q.answer) bad(`answer ${q.answer}, the solver says ${r}`); } catch (e) { bad(`the solver cannot agree: ${(e as Error).message}`); }
  // choices
  const cs = q.choices, w = q.widget; if (w.w === 'choices') {
    const want = q.type === 'more-less' ? [2, 3] : q.type === 'pick-sign' || q.type === 'true-false' ? [2] : THREE.includes(q.type) ? [3] : q.type === 'fix-mistake' ? [2, 3, 4] : q.type === 'missing-sign' || q.type === 'fastest-way' || q.type === 'match-picture' || q.type === 'story-picture' ? [2, 3, 4] : q.prompt.startsWith('bigger:') ? [2] : train ? [q.level <= 2 ? 2 : 4] : [[2, 2, 3, 4, 4][q.level - 1]!];
    if (!want.includes(cs.length)) bad(`${cs.length} choices at level ${q.level}, expected ${want.join(' or ')}`); if (cs.filter((c) => c.value === q.answer).length !== 1) bad('the right answer is not there exactly once'); if (new Set(cs.map((c) => c.value)).size !== cs.length) bad('a choice comes twice');
    if (q.type !== 'more-less' && new Set(cs.map((c) => JSON.stringify(c.label ?? c.value))).size !== cs.length) bad('two choices look the same');
    for (const c of cs) { if (c.value === q.answer ? c.errorType !== null : !c.errorType) bad(`choice ${c.value} has the mistake "${c.errorType}"`); if (c.errorType && !hasLine(`cure.${c.errorType}`)) bad(`no line cure.${c.errorType}`); if (/^-\d/.test(c.value) || c.value === '' || c.value.includes('NaN')) bad(`choice "${c.value}"`); if (c.label?.t === 'sound') say(c.label.line, 'choice'); }
  } else if (w.w !== 'tap-all' && cs.length) bad('choices without the choices widget');
  // widgets
  if (w.w === 'type' && !(q.answer.replace('r', '').length <= w.maxLen && /^\d+(r\d+)?$/.test(q.answer) && !!w.remainder === q.answer.includes('r'))) bad(`the pad cannot type ${q.answer}`);
  if (w.w === 'line' && !(w.from < w.to && +q.answer >= w.from && +q.answer <= w.to && (+q.answer - w.from) % w.snap === 0)) bad('the train cannot stop there'); if (w.w === 'place' && +q.answer > w.max) bad('the bed is too small'); if (w.w === 'tap-all' && w.hits.join() !== Array.from({ length: +q.answer }, (_, i) => i).join()) bad('other things to touch than the answer');
  if (w.w === 'tap-part' && !w.hits.includes(q.answer)) bad('the answer cannot be touched'); if (w.w === 'cells' && (+q.answer.split('x')[0]! > w.rows || +q.answer.split('x')[1]! > w.cols)) bad('the grid is too small'); if (w.w === 'bank' && w.places < q.answer.length) bad('too few places'); if (w.w === 'order' && w.items.length < 3) bad('too few tiles');
  if (w.w === 'grid') { const at = new Map(w.grid.steps.map((s) => [s.cell, s.digit])), rows = w.grid.kind === 'longdiv' ? longDivide(w.grid.a, w.grid.b) : null; if (at.size !== w.grid.steps.length) bad('a cell is written twice'); w.grid.steps.forEach((s) => { if (s.say) say(s.say, `cell ${s.cell}`); if (!/^\d+$/.test(s.digit)) bad(`cell ${s.cell} holds "${s.digit}"`); });
    if (rows) rows.forEach((r, i) => { if (at.get(`q${i}`) !== String(r.digit)) bad(`cell q${i}`); const join = (k: string) => w.grid.steps.filter((s) => s.cell.startsWith(`${k}${i}-`)).sort((x, y) => +x.cell.split('-')[1]! - +y.cell.split('-')[1]!).map((s) => s.digit).join(''); if ((r.digit || !i) && (join('p') !== String(r.product) || join('l') !== String(r.left))) bad(`round ${i} is off`); if (i && at.get(`d${i}`) !== String(w.grid.a)[r.col]) bad(`cell d${i}`); });
    else { const res = [...at].filter(([c]) => c[0] === 'r').sort((x, y) => +y[0].slice(1) - +x[0].slice(1)).map(([, d]) => d).join(''); if (res !== q.answer) bad(`the cells give ${res}`); } }
  // what is shown
  if (train && q.level === 4 && NO_PICTURE_AT_4.includes(q.type) && q.show.shape) bad('a picture at level 4'); if (train && q.level >= 6 && q.show.shape && !['flash', 'missing-digit', 'fill-box', 'helper-table', 'balance'].includes(q.type)) bad(`help at level ${q.level}`); if (train && q.level >= 5 && w.w === 'choices') bad('choices from level 5'); if (q.show.flashMs !== undefined && q.show.flashMs !== 1500) bad('flash time');
  if (['hear-pick', 'hear-big', 'hear-and-type'].includes(q.type) && q.level > 1 && (q.show.shape || q.show.tokens)) bad('the heard number can be seen'); if (/^hear|read-big/.test(q.type) && q.type !== 'read-big' && !q.audioId) bad('nothing to hear again');
  if (q.show.text) { const need = (q.prompt.replace(/^bar:/, '').match(/\d+/g) ?? []); for (const t of [q.show.text.ar, q.show.text.en]) { if (/[{}]/.test(t)) bad(`story "${t}"`); const has: string[] = t.match(/\d+/g) ?? []; if (need.some((x) => !has.includes(x))) bad(`the story misses a number: "${t}"`); } }
  // solution
  say(q.ask, 'ask'); if (q.ask.clips.length > 3) bad('Fennok says too much'); if (!q.solve.length) bad('no solution');
  q.solve.forEach((s, i) => { say(s.say, `solve ${i + 1}`); if (s.tokens && !isTrue(s.tokens) && !(q.type === 'match-picture' && s.tokens.join('') === q.prompt)) bad(`solution line "${s.tokens.join(' ')}" is not true`); }); const last = q.solve.at(-1); if (last && !endsAtAnswer(q, last.tokens?.join('') ?? '', last.shape)) bad(`the solution ends at "${last.tokens?.join(' ') ?? last.shape?.shape}", not at ${q.answer}`);
  // pictures
  const known = new Set<string>(`${q.prompt} ${q.answer} ${JSON.stringify(q.show.tokens ?? '')} ${JSON.stringify(q.show.text ?? '')} ${q.solve.map((s) => (s.tokens ?? []).join(' ')).join(' ')} ${cs.map((c) => (c.label?.t === 'eq' ? c.label.tokens.join(' ') : '')).join(' ')}`.match(/\d+/g) ?? []);
  const pics: ShapeSpec[] = [...(q.show.shape ? [q.show.shape] : []), ...cs.flatMap((c) => (c.label?.t === 'shape' ? [c.label.v] : [])), ...q.solve.flatMap((s) => (s.shape ? [s.shape] : []))];
  pics.forEach((s, i) => { try { if (i === 0 && q.show.shape) { const ns = numbersIn(s), loose = ['more-less', 'match-pairs', 'order-three', 'sort', 'pattern', 'build-number'].includes(q.type), sum = q.prompt.match(/\d+(?:[+\-*]\d+)+/); if (sum) known.add(String(num(sum[0]))); if (s.shape === 'openLine') { const by = (s.state as { jumps: { from: number; to: number }[] }).jumps.map((j) => Math.abs(j.to - j.from)); if (by.every((x) => x === by[0] && (x === 10 || x === 100))) known.add(String(by[0])); } for (const v of ns ?? []) if (!loose && v !== 0 && !known.has(String(v))) bad(`the ${s.shape} shows ${v}, which is not in the question`); } else numbersIn(s); if (opt.draw) { const d = drawShape(s, { lang: 'ar', digits: 'arab', time: 0, motion: false }); if (!d.items.length || !(d.w > 0)) bad(`${s.shape} draws nothing`); } } catch (e) { bad(`picture ${s.shape} ${JSON.stringify(s.state).slice(0, 90)}: ${(e as Error).message}`); } });
  if ((q.type === 'choose-number' || q.type === 'type-answer') && q.show.tokens && q.show.tokens.filter((x) => x === '=').length > 1 && q.show.tokens.slice(q.show.tokens.indexOf('=')).includes(q.answer)) bad(`the first step already says ${q.answer}`); if (q.type === 'type-answer' && q.level >= 4 && q.show.shape && !q.show.flashMs && !(q.show.tokens ?? []).length) bad('the question is in a picture that is hidden from level 4 on');
  if (q.show.shape?.shape === 'openLine' && !(q.show.shape.state as { jumps: unknown[] }).jumps.length && (q.show.shape.state as { points: unknown[] }).points.length < 2) bad('the help is a line with one dot');
  // help that already says the answer is no help
  if (q.show.shape && ['choose-number', 'drag-number', 'type-answer', 'word-problem', 'missing-number', 'next-step', 'between', 'compare', 'true-false'].includes(q.type) && !['line', 'path', 'hundred', 'longdiv'].includes(q.show.shape.shape)) { const goal = ['between', 'compare', 'true-false'].includes(q.type) ? result(q.prompt.split(/[=?]/)[0]!) : q.answer, given: string[] = (q.type === 'missing-number' ? q.prompt : q.prompt.split(/[=?]/)[0]!).match(/\d+/g) ?? [], seen: string[] = [], name = q.show.shape.shape, walk = (l: readonly unknown[]) => l.forEach((x) => { const y = x as { k: string; t?: string; id?: string; items?: unknown[] }; if (y.k === 'text') seen.push(y.t!); if (y.items && (q.type === 'next-step' || !y.id?.startsWith('jump:'))) walk(y.items); }), chance = ((name === 'bank' || name === 'station') && /^10*$/.test(goal)) || (name === 'openLine' && q.prompt.includes('/')); if (name !== 'bank' && name !== 'column') walk(drawShape(q.show.shape, { lang: 'en', digits: 'latn', time: 0, motion: false }).items); else { const x = q.show.shape.state as { counts?: number[]; result?: (string | null)[] }; seen.push([...(x.counts ?? x.result ?? [])].reverse().join('')); } if (!chance && !given.includes(goal) && seen.some((x) => x.replace(/,/g, '') === goal)) bad(`the ${q.show.shape.shape} already shows the answer ${goal}`); }
  if (q.type === 'match-picture' || q.type === 'story-picture') for (const c of cs) if (c.label?.t === 'shape' && !tells(c.label.v, c.value)) bad(`the picture of ${c.value} is ${c.label.v.shape} ${JSON.stringify(c.label.v.state)}`); if (q.type === 'match-quantity') for (const c of cs) if (c.label?.t === 'shape' && numbersIn(c.label.v)![0] !== +c.value) bad(`picture of ${c.value} is off`);
  // the lesson's own numbers
  if (opt.rules !== false) { const n = mainNumbers(q), rules = RULES(lesson); if (n) { const fits = n.op === 'n' ? !rules.some((r) => r.op === 'count' || r.op === 'place') || rules.some((r) => (r.op === 'count' || r.op === 'place') && inside(n.a, r.a)) || n.a === lesson.gen.args?.focus || [lesson.gen.args?.focus].flat().includes(n.a) : !rules.some((r) => r.op === n.op) || rules.some((r) => r.op === n.op && obeys(r, n.a, n.b)); if (!fits) bad(`${q.prompt} is outside the lesson's numbers`); } }
  return out;
}
function endsAtAnswer(q: Question, end: string, shape?: ShapeSpec): boolean {
  const a = q.answer, has = (x: string) => new RegExp(`(^|\\D)${x}($|\\D)`).test(end);
  switch (q.type) {
    case 'trace-digit': return shape?.shape === 'digit' && (shape.state as { progress: number }).progress === 1; case 'pattern': return shape?.shape === 'beads' && String((shape.state as { beads: number[] }).beads.at(-1)) === a; case 'sort': case 'more-less': case 'fact-family': return true;
    case 'pick-sign': case 'missing-sign': return end.includes(a); case 'compare': return end.includes(a); case 'true-false': return /[<>]/.test(q.prompt) ? isTrue(end.match(/\d+|[<>]/g)!) : end.startsWith(`${q.prompt.split('=')[0]}=`); case 'match-picture': return end === q.prompt; case 'story-picture': return end.startsWith(`${a}=`); case 'fastest-way': case 'which-first': case 'order-steps': case 'build-bar': case 'fix-mistake': return end.startsWith(`${q.prompt.replace(/^(steps|bar):/, '')}=`);
    case 'make-question': return isTrue([end]) || end.includes('='); case 'order': case 'order-three': case 'match-pairs': return end !== ''; case 'color-array': return end === `${a.replace('x', '*')}=${num(a.replace('x', '*'))}`; case 'between': { const [x, y] = a.split('-'); return end.startsWith(`${x}<`) && end.endsWith(`<${y}`); }
    case 'fill-box': return end.endsWith(`=${a.split(',').at(-1)}`); case 'helper-table': return a.split(',').every((x) => has(x)); case 'use-remainder': return /^\d+$/.test(end); case 'word-problem': return end.endsWith(a); case 'missing-digit': return end.includes(a);
    default: return has(a) || end.endsWith(a);
  }
}
/** chi-square of the place of the right answer, one count per place */
export const chiSquare = (counts: number[]): number => { const n = counts.reduce((x, y) => x + y, 0), e = n / counts.length; return counts.reduce((s, c) => s + (c - e) ** 2 / e, 0); };
/** 0.1% limits for 1, 2 and 3 degrees of freedom */
export const CHI_LIMIT = [0, 10.83, 13.82, 16.27];
