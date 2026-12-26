/** The words of a sentence, and which of them are numbers. Owner: FILM. */
import type { Lang } from '../types';
import { bare, loose } from '../speech/arabic';
import { sayNumber } from '../speech/numbers';

export interface Word {
  /** as written, with its signs */
  t: string;
  /** for comparing: no signs, no vowel marks, small letters */
  k: string;
  /** the sign after the word, "" when there is none */
  end: string;
}
export function wordsOf(text: string): Word[] {
  const out: Word[] = [];
  for (const t of text.trim().split(/\s+/).filter(Boolean)) {
    const k = bare(t).replace(/[^\p{L}\p{N}'’-]/gu, '').replace(/^[-'’]+|[-'’]+$/g, '').toLowerCase(), end = t.match(/[^\p{L}\p{N}\p{M}'’-]+$/u)?.[0] ?? '';
    if (k) out.push({ t, k, end }); else if (out.length) out.at(-1)!.end += end;
  }
  return out;
}

/** place of a word or a few words ("كل بلد"); "اتنين#2" is the second time it is said; -1 when it is not there */
export function findWord(words: readonly Word[], on: string): number {
  const [phrase, nth] = on.split('#'), keys = wordsOf(phrase!).map((w) => w.k); let left = Number(nth ?? 1);
  if (!keys.length) return -1;
  for (let i = 0; i + keys.length <= words.length; i++) if (keys.every((k, j) => words[i + j]!.k === k) && --left === 0) return i;
  return -1;
}

export interface Said { n: number; /** first and last word */ from: number; to: number; /** "وخمسة", "بستة": how it is tied to the words before */ tie: '' | 'and' | 'by' }
type Kind = 'unit' | 'teen' | 'tens' | 'hundred' | 'scale';
interface Piece { v: number; kind: Kind; tie: Said['tie'] }

const kindOf = (v: number): Kind => (v < 10 ? 'unit' : v < 20 ? 'teen' : v < 100 ? 'tens' : v < 1000 ? 'hundred' : 'scale');
const small = [...Array.from({ length: 21 }, (_, i) => i), 30, 40, 50, 60, 70, 80, 90];
const AR = new Map<string, number>([
  ...[...small, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 2000, 1e6, 1e9].map((n): [string, number] => [loose(sayNumber(n, 'ar')), n]),
  ...['', 'واحدة', '', 'تلات', 'أربع', 'خمس', 'ست', 'سبع', 'تمن', 'تسع', 'عشر'].flatMap((w, i): [string, number][] => (w ? [[loose(w), i]] : [])),
  ...([['ميت', 100], ['ميتين', 200], ['تلتميت', 300], ['ربعميت', 400], ['خمسميت', 500], ['ستميت', 600], ['سبعميت', 700], ['تمنميت', 800], ['تسعميت', 900], ['عشرتين', 20], ['تلاف', 1000], ['الاف', 1000]] as [string, number][]),
]);
const PRE: [string, Said['tie']][] = [['', ''], ['و', 'and'], ['ال', ''], ['وال', 'and'], ['لل', ''], ['ب', 'by'], ['بال', 'by'], ['ل', ''], ['ف', ''], ['فال', ''], ['وب', 'by']];
function arPiece(k: string): Piece | null {
  const w = loose(k);
  for (const [p, tie] of PRE) { const v = w.startsWith(p) ? AR.get(w.slice(p.length)) : undefined; if (v !== undefined) return { v, kind: kindOf(v), tie }; }
  return null;
}
const EN = new Map([...small, 1000, 1e6, 1e9].map((n): [string, number] => [n < 1000 ? sayNumber(n, 'en') : sayNumber(n, 'en').split(' ')[1]!, n]).concat([['hundred', 100]]));
function enPiece(k: string): Piece | null {
  const parts = k.replace(/['’]s$/, '').split('-').map((p) => EN.get(p));
  if (parts.some((p) => p === undefined)) return null;
  const v = parts.reduce<number>((a, b) => a + b!, 0);
  return { v, kind: kindOf(v), tie: '' };
}

/** "اتنين وسبعين" is one number, "تمانية واتنين" are two */
export function numbersIn(words: readonly Word[], lang: Lang): Said[] {
  const out: Said[] = []; let done = 0, cur = 0, last: Kind | null = null, open: Said | null = null;
  const close = () => { if (open) { open.n = done + cur; out.push(open); } open = null; done = cur = 0; last = null; };
  words.forEach((w, i) => {
    const p = lang === 'ar' ? arPiece(w.k) : enPiece(w.k), sign = i > 0 ? words[i - 1]!.end : '';
    if (!p) { close(); return; }
    const join = open && last && (sign === '' || (lang === 'en' && last === 'scale' && sign === ','));
    let ok = false;
    if (join && lang === 'ar') {
      if (p.kind === 'scale' && p.tie === '') { ok = cur > 0 && p.v !== 2000; if (ok) { done += cur * p.v; cur = 0; } }
      else if (p.kind === 'scale' && p.tie === 'and') { ok = cur >= 100 || last === 'scale'; if (ok) { done += p.v === 1000 || p.v === 2000 ? cur * 1000 + p.v : p.v; cur = 0; } }
      else if (p.tie === 'and') { ok = (last === 'unit' && p.kind === 'tens' && cur % 100 < 10) || (last === 'hundred' && p.kind !== 'hundred') || last === 'scale'; if (ok) cur += p.v; }
    } else if (join) {
      if (p.v === 100) { ok = cur > 0 && cur < 10; if (ok) cur *= 100; }
      else if (p.kind === 'scale') { ok = cur > 0; if (ok) { done += cur * p.v; cur = 0; } }
      else { ok = last === 'hundred' || last === 'scale'; if (ok) cur += p.v; }
    }
    if (!ok) { close(); open = { n: 0, from: i, to: i, tie: p.tie }; if (p.kind === 'scale') done = p.v; else cur = p.v; }
    open!.to = i; last = p.kind;
  });
  close(); return out;
}

/** numbers said one after another while something is counted: "تسعة، عشرة، حداشر" */
export function countRun(words: readonly Word[], said: readonly Said[]): Said[] {
  let best: Said[] = [];
  for (let i = 0; i < said.length; i++) {
    const run = [said[i]!];
    while (i + run.length < said.length) {
      const a = run.at(-1)!, b = said[i + run.length]!, step = b.n - a.n;
      if (b.from !== a.to + 1 || b.tie === 'by' || !/[،,.…]/.test(words[a.to]!.end) || step === 0 || (run.length > 1 && step !== run[1]!.n - run[0]!.n)) break;
      run.push(b);
    }
    if (run.length > best.length && (run.length > 2 || Math.abs((run[1]?.n ?? 0) - run[0]!.n) === 1)) best = run;
  }
  return best.length > 1 ? best : [];
}
