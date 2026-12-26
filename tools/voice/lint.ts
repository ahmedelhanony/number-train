/** Checks every spoken line before it is recorded. Errors stop the voice job; "choose" and "look" are for the writer.
 *  npx tsx tools/voice/lint.ts [--lang ar] [--file garden] [--all] [--text "جملة"] */
import en from '../../src/content/lexicon/en.json';
import ar from '../../src/content/lexicon/ar.json';
import { loose } from '../../src/speech/arabic.ts';
import { read } from '../../src/speech/speakable.ts';
import type { Lang } from '../../src/types.ts';
import { spokenLines, type SpokenLine } from './lines.ts';

export type Problem = { level: 'error' | 'choose' | 'look'; rule: string; id: string; from: string; what: string };
const distance = (a: string, b: string): number => { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]!; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]!; d[j] = Math.min(d[j]! + 1, d[j - 1]! + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]!; };
const STATIONS: Record<Lang, string[]> = { ar: Object.keys(ar.stations), en: Object.keys(en.stations) };
/** a two-word station name written almost like the one in the list */
function stationSlip(text: string, lang: Lang): string | null {
  const key = (s: string): string => (lang === 'ar' ? loose(s) : s.toLowerCase()), plain = STATIONS[lang].reduce((t, name) => t.replaceAll(key(name), '|'), key(text)), words = plain.split(/[^\p{L}]+/u).filter(Boolean);
  for (const name of STATIONS[lang]) {
    const own = key(name), n = own.split(' ').length; if (own.length < 7) continue;
    for (let i = 0; i + n <= words.length; i++) { const w = words.slice(i, i + n).join(' ').replace(lang === 'ar' ? /^[وبل](?=ال|.{6})/ : /^$/, ''); if (w[0] === own[0] && distance(w, own) <= (n > 1 ? 2 : 1)) return `${w} -> ${name}`; }
  }
  return null;
}
export function lintLine(l: SpokenLine, lang: Lang): Problem[] {
  const out: Problem[] = [], add = (level: Problem['level'], rule: string, what: string) => out.push({ level, rule, id: l.id, from: l.from, what });
  if (/[0-9٠-٩۰-۹]/.test(l.text)) add('error', 'digits', l.text);
  if (!l.text.trim()) add('error', 'empty', l.id);
  const r = read(l.text, lang); for (const w of r.unknown) add('error', 'unknown word', w);
  for (const c of r.choose) add(c.must ? 'choose' : 'look', c.must ? 'two readings, add a mark' : 'reading taken', `${c.word} = ${c.used} (or ${c.readings.filter((x) => x !== c.used).join('، ')})`);
  const slip = stationSlip(l.text, lang); if (slip) add('error', 'station name', slip);
  if (lang === 'ar') { if (/[A-Za-z]/.test(l.text)) add('error', 'latin letters', l.text); if (/اختبار|امتحان/.test(l.text)) add('error', 'word not for children', l.text); return out; }
  for (const s of l.text.split(/[.?!…]+/)) { const n = s.split(/\s+/).filter((w) => /[a-z]/i.test(w)).length; if (n > 12) add('error', 'over 12 words', `${n}: ${s.trim()}`); }
  if (/\bhundred and\b/i.test(l.text)) add('error', '"hundred and"', l.text);
  if (/\boh\b/i.test(l.text) && l.kind !== 'film') add('look', '"oh"', l.text);
  if (/\b(wrong|tests?|exams?)\b/i.test(l.text)) add('error', 'word not for children', l.text);
  return out;
}

if (process.argv[1]?.endsWith('lint.ts')) {
  const arg = (name: string): string | undefined => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? undefined : process.argv[i + 1]; };
  const text = arg('text'), all = process.argv.includes('--all'); let errors = 0;
  for (const lang of (arg('lang')?.split(',') ?? ['ar', 'en']) as Lang[]) {
    if (text) { if (/[\u0621-\u064A]/.test(text) !== (lang === 'ar')) continue; console.log(read(text, lang).speak); }
    const lines = text ? [{ id: 'text', kind: 'line', text, garden: false, from: 'command line' } as SpokenLine] : spokenLines(lang).filter((l) => !arg('file') || l.from.includes(arg('file')!));
    const list = lines.flatMap((l) => lintLine(l, lang)), group = new Map<string, Problem[]>(); for (const p of list) if (all || p.level !== 'look') { const k = `${p.level}: ${p.rule}`; group.set(k, [...(group.get(k) ?? []), p]); }
    errors += list.filter((p) => p.level === 'error').length;
    console.log(`${lang}: ${lines.length} lines, ${list.filter((p) => p.level === 'error').length} errors, ${list.filter((p) => p.level === 'choose').length} to choose`);
    for (const [k, ps] of group) { const count = new Map<string, Problem[]>(); for (const p of ps) count.set(p.what, [...(count.get(p.what) ?? []), p]); console.log(`  ${k}`); for (const [w, l] of [...count].sort((a, b) => b[1].length - a[1].length).slice(0, all ? 1000 : 60)) console.log(`    ${w}  ×${l.length}  ${l[0]!.id}  [${l[0]!.from}]`); }
  }
  process.exitCode = errors ? 1 : 0;
}
