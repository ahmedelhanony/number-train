/** Sums and counts of a film: is what is said and shown true? */
import type { Lang, ShapeSpec } from '../../src/types';
import { longDivision } from '../../src/engine/division';
import { drawShape } from '../../src/shapes';
import { loose } from '../../src/speech/arabic';
import { NOUNS, type NounId } from '../../src/speech/numbers';
import type { Board } from '../../src/video/storyboard';
import { numbersIn, wordsOf } from '../../src/video/words';

type Op = '+' | '-' | '×' | '÷';
export interface Claim { left: number; right: number; text: string }
const OPS: Record<Lang, Record<string, Op>> = { ar: { زائد: '+', ناقص: '-', في: '×', على: '÷' }, en: { plus: '+', and: '+', minus: '-', times: '×', 'divided by': '÷' } };
const EQ: Record<Lang, RegExp> = { ar: /^(و?(يساوي|يبقى|يبقوا|تبقى|بقت|بقوا|هي|هو|تطلع|يطلع|يعملوا))$/, en: /^(equals?|makes?|is|are|became|gives?|then makes?)$/ };
const calc = (a: number, op: Op, b: number): number => (op === '+' ? a + b : op === '-' ? a - b : op === '×' ? a * b : Math.floor(a / b));

/** sums that a sentence states: "تمانية زائد خمسة يساوي تلتاشر", "eight and two make ten" */
export function claims(text: string, lang: Lang): Claim[] {
  const words = wordsOf(text), said = numbersIn(words, lang), out: Claim[] = [];
  const gap = (i: number) => words.slice(said[i]!.to + 1, said[i + 1]!.from).map((w) => w.k), stops = (i: number) => words.slice(said[i]!.to, said[i + 1]!.from).some((w) => /[.!?؟]/.test(w.end) && !/\.\.\./.test(w.end));
  const side = (from: number): { v: number; to: number; ops: number } => {
    let v = said[from]!.n, i = from, ops = 0;
    for (; i + 1 < said.length && !stops(i); i++) {
      const g = gap(i), next = said[i + 1]!, op = g.length === 0 ? (next.tie === 'and' && words[said[i]!.to]!.end === '' ? '+' : undefined) : OPS[lang][g.slice(-2).join(' ')] ?? (g.length <= 2 ? OPS[lang][g.at(-1)!] : undefined);
      if (!op || next.tie === 'by' || (g.length === 2 && op === '+')) break;
      v = calc(v, op, next.n); ops++;
    }
    return { v, to: i, ops };
  };
  for (let i = 0; i < said.length;) {
    const a = side(i); i = a.to + 1; if (i >= said.length || stops(a.to)) continue;
    const g = gap(a.to), plain = g.length === 0 && (said[i]!.tie !== 'and'), named = g.length > 0 && g.length <= 2 && EQ[lang].test(g.join(' '));
    if (!(plain && a.ops) && !named) continue;
    const b = side(i); if (a.ops + b.ops) out.push({ left: a.v, right: b.v, text });
  }
  return out;
}

/** value of one side of a written sum, × and ÷ before + and −; null with "?" inside */
function value(side: string[], unknown?: number): number | null {
  const t = side.map((x) => (x === '?' && unknown !== undefined ? String(unknown) : x)); if (!t.length || t.includes('?')) return null;
  const terms = [Number(t[0])], signs: number[] = [1];
  for (let i = 1; i + 1 < t.length; i += 2) { const n = Number(t[i + 1]); if (t[i] === '×' || t[i] === '*') terms.push(terms.pop()! * n); else if (t[i] === '÷' || t[i] === '/') terms.push(terms.pop()! / n); else { terms.push(n); signs.push(t[i] === '-' || t[i] === '−' ? -1 : 1); } }
  return terms.reduce((a, x, i) => a + x * signs[i]!, 0);
}
/** is a written line true (or can it become true with one number in the "?")? */
export function lineIsTrue(tokens: string[]): boolean {
  const sides: string[][] = [[]]; for (const t of tokens) if (t === '=') sides.push([]); else sides.at(-1)!.push(t);
  if (sides.length < 2) return true;
  const ok = (x?: number) => { const v = sides.map((s) => value(s, x)); return v.every((n) => n === null || (Number.isFinite(n) && n === v.find((m) => m !== null))); };
  const holes = tokens.filter((t) => t === '?').length; if (holes !== 1) return ok();
  for (let x = 0; x <= 2000; x++) if (ok(x)) return true;
  return false;
}
export const sumOf = (tokens: string[] | null | undefined): string | null => { const t = (tokens ?? []).join('').split('=')[0]!; return /^\d+[+\-−×*÷/]\d+$/.test(t) ? t.replace('*', '×').replace('/', '÷').replace('−', '-') : null; };

/** which sum a picture is about, for "two different examples" */
export function pictureSum(s: ShapeSpec | null): string | null {
  const x = s?.state as any; if (!s) return null;
  if (s.shape === 'wagon' && x.platform > 0) return `${x.wagons.reduce((a: number, b: number) => a + b, 0)}+${x.platform}`;
  if (s.shape === 'longdiv') return `${x.dividend}÷${x.divisor}`;
  if (s.shape === 'column') return x.rows.join(x.op); if (s.shape === 'array' || s.shape === 'cutArray') return `${x.rows}×${x.cols}`;
  if (s.shape === 'equation') return sumOf(x.tokens); if (s.shape === 'share') return `${x.groups * x.each + x.pool + x.left}÷${x.groups}`;
  return null;
}
export function pictureError(s: ShapeSpec | null): string | null {
  const x = s?.state as any; if (s?.shape === 'longdiv' && JSON.stringify(longDivision(x.dividend, x.divisor).rounds) !== JSON.stringify(x.rounds)) return `the rounds of ${x.dividend} ÷ ${x.divisor} are not right`;
  if (s?.shape === 'equation' && !lineIsTrue(x.tokens)) return `${x.tokens.join(' ')} is not true`;
  return null;
}

const NOUN = new Map<string, NounId>(), TWO = new Map<string, NounId>();
for (const id of Object.keys(NOUNS) as NounId[]) { const n = NOUNS[id]; for (const w of [n.one, n.many, ...n.en]) if (!/\s/.test(w)) NOUN.set(loose(w).toLowerCase(), id); if (!/\s/.test(n.two)) TWO.set(loose(n.two), id); }
/** things that a picture really counts */
const DRAWN: Partial<Record<NounId, string[]>> = { rider: ['wagon', 'share', 'station'], wagon: ['wagon', 'share', 'station'], chair: ['wagon'], seat: ['wagon'], flower: ['bed', 'scatter', 'group'], finger: ['fingers'], bed: ['bed'], train: ['station'], spoon: ['group', 'scatter'] };

/** every number that can be read from a board */
export function boardNumbers(b: Board): Set<number> {
  const out = new Set<number>(), add = (...n: number[]) => n.forEach((x) => out.add(x));
  for (const t of b.tokens ?? []) if (/^\d+$/.test(t)) add(Number(t));
  for (const s of [b.shape, b.shape2]) {
    if (!s) continue; const x = s.state as any;
    const walk = (v: unknown): void => { if (typeof v === 'number') add(v); else if (Array.isArray(v)) { if (v.every((n) => typeof n === 'number')) add(v.reduce((p, n) => p + n, 0)); add(v.length); v.forEach(walk); } else if (v && typeof v === 'object') Object.entries(v).forEach(([k, w]) => { if (k !== 'glow' && k !== 'seed') walk(w); }); };
    walk(x);
    try { add(...Object.values(drawShape(s, { lang: 'ar', digits: 'arab', time: 0, motion: false }).count)); } catch { /* reported as a picture that cannot be drawn */ }
    if (s.shape === 'wagon') { const seats = x.seats ?? 10, all = x.wagons.reduce((p: number, n: number) => p + n, 0); add(all, all + x.platform, seats, ...x.wagons.map((n: number) => seats - n)); }
    if (s.shape === 'bed') add(5, x.n - 5, (x.beds ?? 1) * 10 - x.n, x.beds ?? 1);
    if (s.shape === 'station') add((x.hundreds ?? 0) * 100 + x.tens * 10 + x.ones, x.tens * 10);
    if (s.shape === 'share') add(x.groups * x.each, x.groups * x.each + x.pool + x.left, Math.floor(x.each / 10), Math.floor(x.pool / 10), x.pool % 10, x.each % 10, Math.floor(x.each / 10) * x.groups, Math.floor((x.groups * x.each + x.pool + x.left) / 10), 10);
  }
  if (b.shape && b.shape2) add(2);
  return out;
}
/** counted things that are said but not seen: "خمس ركاب" next to a picture without five riders */
export function unseen(text: string, lang: Lang, before: Board, after: Board): string[] {
  const names = new Set([before.shape, before.shape2, after.shape, after.shape2].flatMap((s) => (s ? [s.shape] : []))); if (!names.size || (before.curtain && after.curtain)) return [];
  const seen = new Set([...boardNumbers(before), ...boardNumbers(after)]), words = wordsOf(text), out: string[] = [];
  const check = (n: number, id: NounId | undefined, t: string) => { if (id && DRAWN[id]?.some((s) => names.has(s)) && !seen.has(n)) out.push(t); };
  for (const x of numbersIn(words, lang)) { const next = words[x.to + 1]; if (next && words[x.to]!.end === '') check(x.n, NOUN.get(loose(next.k)), `${words.slice(x.from, x.to + 1).map((w) => w.t).join(' ')} ${next.t}`); }
  if (lang === 'ar') for (const w of words) { const k = loose(w.k), id = TWO.get(k) ?? TWO.get(k.replace(/^(و|ال|وال|ل|ب)/, '')); check(2, id, w.t); }
  return out;
}
