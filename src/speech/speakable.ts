/** A sentence as the voice must get it, from the two dictionaries in src/content/lexicon. Owner: VOICE.
 *  Build time only: never import it in the app, the dictionaries are not shipped. */
import ar from '../content/lexicon/ar.json';
import en from '../content/lexicon/en.json';
import type { Lang } from '../types';
import { agrees, bare, loose, sameLength } from './arabic';
import { NAMES } from './names';
import { pastForms, verbForms } from './verbs';

export interface Reading {
  speak: string;
  /** words that are in no dictionary: somebody has to decide */
  unknown: string[];
  /** words with several readings and no marks; `used` was taken */
  choose: { word: string; used: string; readings: string[]; must: boolean }[];
}
interface Entry { say: string; key: string; kind: 'word' | 'verb' | 'imperative' }
type Row = readonly string[] | string;

const byBare = new Map<string, Entry[]>(), byLoose = new Map<string, Entry[]>(), phrases: [words: string[], say: string][] = [];
function put(map: Map<string, Entry[]>, k: string, e: Entry): void { const l = map.get(k); if (!l) map.set(k, [e]); else if (!l.some((x) => x.say === e.say)) l.push(e); }
const add = (key: string, say: string, kind: Entry['kind']): void => { const e = { say, key, kind }; put(byBare, bare(key), e); put(byLoose, loose(key), e); };
const { _: _about, ask, verbs, past, ...groups } = ar as unknown as { _: string; ask: string[] } & Record<string, Record<string, Row>>;
/** words that must carry a mark, because both readings are usual here */
const mustMark = new Set(ask as string[]);
for (const group of Object.values(groups)) for (const [key, row] of Object.entries(group)) { const say = typeof row === 'string' ? row : row[0]!; if (key.includes(' ')) phrases.push([key.split(' '), say]); else add(key, say, 'word'); }
for (const [key, row] of Object.entries(verbs!)) for (const f of verbForms(bare(key), typeof row === 'string' ? row : row[0]!)) add(f.key, f.say, f.imperative ? 'imperative' : 'verb');
for (const [key, row] of Object.entries(past!)) { const [say, short] = (typeof row === 'string' ? row : row[0]!).split('/'); for (const f of pastForms(bare(key), say!, short)) add(f.key, f.say, 'verb'); }
for (const n of NAMES) add(byBare.has(bare(n.ar)) && bare(n.ar) === n.ar ? n.say : n.ar, n.say, 'word');

const SUN = /^[تدرزسشصضطظلن]/;
const withArticle = (say: string): string => (SUN.test(say) ? `ال${say[0]}\u0651${say.slice(1)}` : `الْ${say}`);
/** "وِ" + article and the like, as they sound: وِلْبيت، وِشّمس */
const glued = (v: string, say: string): string => (SUN.test(say) ? `${v}${say[0]}\u0651${say.slice(1)}` : `${v}لْ${say}`);
const noHamza = (say: string): string => say.replace(/^ا[\u064E-\u0650]/, '');
const noun = (e: Entry): boolean => e.kind === 'word';
const PREFIX: [string, (say: string) => string, ((e: Entry) => boolean)?][] = [
  ['وال', (s) => glued('وِ', s), noun], ['فال', (s) => glued('فَ', s), noun], ['بال', (s) => glued('بِ', s), noun], ['عال', (s) => glued('عَ', s), noun], ['لل', (s) => glued('لِ', s), noun], ['ولل', (s) => `وِ${glued('لِ', s)}`, noun], ['وبال', (s) => `وِ${glued('بِ', s)}`, noun],
  ['ال', withArticle, noun], ['و', (s) => `وِ${noHamza(s)}`], ['ف', (s) => `فَ${noHamza(s)}`], ['ب', (s) => `بِ${noHamza(s)}`, noun], ['ل', (s) => `لِ${noHamza(s)}`, noun], ['ه', (s) => s, (e) => e.kind === 'verb'],
];
const entries = (word: string): Entry[] => {
  const fits = (e: Entry): boolean => { const full = bare(e.key) === e.key ? e.say : e.key; return !sameLength(word, full) || agrees(word, full); };
  const pick = (map: Map<string, Entry[]>, k: string): Entry[] => { const l = map.get(k) ?? []; return bare(word) === word ? l : l.filter(fits); };
  const exact = pick(byBare, bare(word)); return exact.length ? exact : pick(byLoose, loose(word));
};
/** readings of a word, taking off و، ف، ال، ب، ل when the whole word is not in the dictionary */
function find(word: string, depth = 0): Entry[] {
  const own = entries(word); if (own.length || depth > 1) return own;
  const plain = bare(word);
  for (const [p, make, ok] of PREFIX) {
    if (p === 'ه' || !plain.startsWith(p) || plain.length - p.length < 2) continue;
    let cut = 0, seen = 0; while (seen < p.length || (cut < word.length && bare(word[cut]!) === '')) { if (bare(word[cut]!)) seen++; cut++; }
    const rest = find(word.slice(cut), p === 'و' || p === 'ف' ? depth + 1 : 2).filter(ok ?? (() => true));
    if (rest.length) return rest.map((e) => ({ ...e, say: make(e.say) }));
  }
  return [];
}
const fullyMarked = (w: string): boolean => { const n = w.normalize('NFC'); return /^(?:[^\u064B-\u0652][\u064B-\u0652]+|[اىةوي]|.$)+$/.test(n) && /[\u064B-\u0652]/.test(n); };

function readAr(text: string): Reading {
  const parts = text.normalize('NFC').split(/([\u0621-\u0652\u0670]+)/), out: string[] = [], unknown: string[] = [], choose: Reading['choose'] = [];
  for (let i = 0; i < parts.length; i++) {
    const w = parts[i]!; if (i % 2 === 0) { out.push(w.replace(/[«»"“”()]/g, '')); continue; }
    const phrase = phrases.find(([ws]) => ws.every((x, j) => (parts[i + 2 * j] ?? '') !== '' && loose(j === 0 ? parts[i]!.replace(/^[وبل](?=.{3})/, (m) => (loose(parts[i]!) === loose(x) ? m : '')) : parts[i + 2 * j]!) === loose(x) && (j === 0 || parts[i + 2 * j - 1] === ' ')));
    if (phrase) { const lead = loose(w) === loose(phrase[0][0]!) ? '' : ({ و: 'وِ', ب: 'بِ', ل: 'لِ' } as Record<string, string>)[w[0]!] ?? ''; out.push(lead + phrase[1]); i += 2 * (phrase[0].length - 1); continue; }
    const found = find(w);
    if (!found.length) { if (!fullyMarked(w)) unknown.push(w); out.push(w); continue; }
    const used = found.find((e) => bare(e.key) === e.key) ?? found[0]!;
    if (found.length > 1) { const readings = found.map((e) => e.say); choose.push({ word: w, used: used.say, readings, must: mustMark.has(bare(w)) || (bare(w)[0] === 'و' && mustMark.has(bare(w).slice(1))) || bare(used.key) !== used.key }); }
    out.push(used.say);
  }
  // shadda before its vowel: espeak drops the vowel otherwise
  return { speak: out.join('').replace(/([\u064B-\u0650])\u0651/g, '\u0651$1').replace(/\s+/g, ' ').trim(), unknown, choose };
}

type Rule = { after?: string; before?: string; ipa: string };
const enWords = new Map<string, string>([...Object.entries(en.words), ...Object.entries(en.stations)].map(([k, v]) => [k.toLowerCase(), v]));
const readings = new Map<string, Rule[]>(Object.entries(en.readings));
const enPattern = new RegExp(`\\b(${[...enWords.keys(), ...readings.keys()].sort((a, b) => b.length - a.length).join('|')})\\b`, 'gi');
function readEn(text: string): Reading {
  const choose: Reading['choose'] = [];
  const speak = text.replace(/’/g, "'").replace(enPattern, (w: string, _g: string, at: number, all: string) => {
    const rules = readings.get(w.toLowerCase()); if (!rules) return `[${w}](/${enWords.get(w.toLowerCase())!}/)`;
    const prev = all.slice(0, at).match(/([a-z']+)[^a-z.?!]*$/i)?.[1]?.toLowerCase() ?? '', next = all.slice(at + w.length).match(/^[^a-z.?!]*([a-z']+)/i)?.[1]?.toLowerCase() ?? '';
    const rule = rules.find((r) => (!r.after || r.after.split('|').includes(prev)) && (!r.before || r.before.split('|').includes(next)))!;
    if (rules.length > 1) choose.push({ word: w, used: rule.ipa, readings: rules.map((r) => r.ipa), must: false });
    return `[${w}](/${rule.ipa}/)`;
  });
  return { speak, unknown: [], choose };
}
export const read = (text: string, lang: Lang): Reading => (lang === 'ar' ? readAr(text) : readEn(text));
/** Arabic with every mark, letters as they sound; English with the IPA of difficult words: "[Thirteen](/ˌθɜːrˈtiːn/) is not [thirty](/ˈθɜːrti/)." */
export const speakable = (text: string, lang: Lang): string => read(text, lang).speak;
