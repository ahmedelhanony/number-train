/** Every sentence the app speaks, with its clip id. Used by collect.ts and lint.ts. Owner: VOICE. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { VOICE_FILES } from '../../src/content/voice/index.ts';
import { clipText } from '../../src/content/voice/text.ts';
import { countClip, countsOf, eqAnswerClip, eqClip, FACTS, filmClip, HERO, hintClip, NAMES, nameClip, NOUNS, NUMBERS, numClip, sayNumber, TERMS, type NounId } from '../../src/speech/index.ts';
import type { Lang, Lesson } from '../../src/types.ts';
import type { Storyboard } from '../../src/video/storyboard.ts';

export type Kind = 'test' | 'number' | 'fact' | 'count' | 'name' | 'term' | 'line' | 'film';
export interface SpokenLine { id: string; kind: Kind; text: string; garden: boolean; /** where to correct it */ from: string; /** IPA for the English voice, names only */ ipa?: string }

const root = new URL('../../', import.meta.url);
const json = <T,>(path: string): T => JSON.parse(readFileSync(new URL(path, root), 'utf8')) as T;
const files = (dir: string): string[] => (existsSync(new URL(dir, root)) ? readdirSync(new URL(dir, root)).filter((f) => f.endsWith('.json')).sort().map((f) => `${dir}${f}`) : []);
/** the English voice has no ع ح غ خ ق, no heavy letters and no glottal stop inside a word */
const englishCanSay = (ipa: string): boolean => !/[ʕħɣxqˤ]|(?<!^ˈ?)ʔ/.test(ipa);
const symbol: Record<string, string> = { '+': 'p', '-': 'm', '*': 'x', '/': 'd' };

/** "4307" or "47+38" or "a, b" in lesson.gen.args.heard: the number, or the sum as question and with its answer */
function heard(lesson: Lesson, lang: Lang): { id: string; text: string }[] {
  const list = (lesson.gen?.args?.heard ?? []) as (number | string | { a: number; op: string; b: number })[];
  return list.flatMap((h) => {
    const s = typeof h === 'object' ? `${h.a}${h.op}${h.b}` : String(h), m = s.match(/^(\d+)([+\-*/])(\d+)$/);
    if (!m) return /^\d+$/.test(s) ? [{ id: numClip(Number(s)), text: sayNumber(Number(s), lang) }] : (() => { throw new Error(`heard "${s}" in ${lesson.id}`); })();
    const tail = `${Number(m[1])}${symbol[m[2]!]}${Number(m[3])}`;
    return [`eq-${tail}`, `eqa-${tail}`].map((id) => ({ id, text: clipText(id, lang) }));
  });
}

export function spokenLines(lang: Lang): SpokenLine[] {
  const out = new Map<string, SpokenLine>();
  const put = (id: string, kind: Kind, text: string, from: string, garden = false, ipa?: string): void => {
    const old = out.get(id); if (old && old.text !== text) throw new Error(`Clip ${id} has two texts: "${old.text}" and "${text}"`);
    if (!old) out.set(id, { id, kind, text, garden, from, ...(ipa && { ipa }) });
  };
  json<Record<Lang, string[]>>('tools/voice/test-sentences.json')[lang].forEach((t, i) => put(`test-${String(i + 1).padStart(2, '0')}`, 'test', t, 'tools/voice/test-sentences.json'));
  for (const n of NUMBERS) put(numClip(n), 'number', sayNumber(n, lang), 'src/speech/numbers.ts');
  for (const [a, op, b] of FACTS) for (const id of [eqClip(a, op, b), eqAnswerClip(a, op, b)]) put(id, 'fact', clipText(id, lang), 'src/speech/numbers.ts');
  for (const noun of Object.keys(NOUNS) as NounId[]) for (const n of countsOf(noun)) { const id = countClip(n, noun); put(id, 'count', clipText(id, lang), 'src/speech/numbers.ts'); }
  if (lang === 'ar') { for (const n of NAMES) put(nameClip(n.id), 'name', n.ar, 'src/content/names.json'); for (const h of Object.values(HERO)) put(h.clips[0]!, 'name', h.ar, 'src/speech/names.ts'); }
  else { for (const n of NAMES) if (englishCanSay(n.ipa)) put(nameClip(n.id), 'name', n.forms[0]!, 'src/content/names.json', false, n.ipa); put('name-hero', 'name', HERO.m.en, 'src/speech/names.ts'); }
  for (const t of Object.values(TERMS)) { put(t.clips.word, 'term', t[lang], 'src/content/terms.json'); put(t.clips.explain, 'term', t.explain[lang], 'src/content/terms.json'); }
  for (const [file, lines] of Object.entries(VOICE_FILES)) for (const [id, v] of Object.entries(lines)) {
    const garden = /garden/i.test(file), from = `src/content/voice (${file})`;
    if (lang === 'en') put(id, 'line', v.en, from, garden); else if (typeof v.ar === 'string') put(id, 'line', v.ar, from, garden); else for (const g of ['m', 'f'] as const) put(`${id}.${g}`, 'line', v.ar[g], from, garden);
  }
  for (const f of files('src/content/lessons/')) for (const h of heard(json<Lesson>(f), lang)) put(h.id, h.id.startsWith('num') ? 'number' : 'fact', h.text, f);
  for (const f of files('scripts/storyboards/')) {
    const board = json<Storyboard>(f), garden = board.id.startsWith('g-');
    board.scenes.forEach((scene, s) => scene.beats.forEach((beat, b) => {
      put(filmClip(board.id, s, b), 'film', beat.say[lang], f, garden);
      if (lang === 'ar' && beat.say.arLatn) put(filmClip(board.id, s, b, true), 'film', beat.say.arLatn, f, garden);
      if (beat.stop) put(hintClip(beat.stop.id), 'film', beat.stop.hint.say[lang], f, garden);
    }));
  }
  return [...out.values()];
}
/** words of 0 to 1000, for the checker that turns "13" back into words */
export const numberWords = (lang: Lang): string[] => Array.from({ length: 1001 }, (_, n) => sayNumber(n, lang));
