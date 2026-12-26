/** Checks the script of a film. npx tsx tools/video/lint.ts [lesson …] [--format]; without a lesson: all of them. Exit code 1 when something must be repaired. */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { loose } from '../../src/speech/arabic';
import { lessonInfo, secrets } from '../../src/content/index';
import { drawShape } from '../../src/shapes';
import type { Lang, LessonId, Variant } from '../../src/types';
import type { Beat, Board, SceneName, Storyboard } from '../../src/video/storyboard';
import { buildTimeline, EMPTY, merge, same, textOf, tongueOf, type SoundOf, type Timeline } from '../../src/video/timeline';
import { countRun, findWord, numbersIn, wordsOf } from '../../src/video/words';
import { boardNumbers, claims, lineIsTrue, pictureError, pictureSum, sumOf, unseen } from './lint-maths';
import { textProblems } from './lint-text';

export const VARIANTS: Variant[] = ['ar-arab', 'ar-latn', 'en-latn'];
export const BOARDS = new URL('../../scripts/storyboards/', import.meta.url);
export const boardIds = (): LessonId[] => readdirSync(BOARDS).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort();
export const loadBoard = (id: LessonId): Storyboard => JSON.parse(readFileSync(new URL(`${id}.json`, BOARDS), 'utf8')) as Storyboard;

export interface Finding { level: 'error' | 'warning'; at: string; text: string }
export interface LintResult { id: LessonId; findings: Finding[]; numbers: Record<Variant, { minutes: number; words: number; perMinute: number; stops: number; firstStop: number; longestWait: number }> }
const RATE: Record<Lang, [number, number]> = { ar: [55, 70], en: [75, 95] };
const TRAIN: SceneName[][] = [['story'], ['recall', 'long-way'], ['picture'], ['why', 'numbers'], ['again'], ['mistake'], ['no-picture', 'check'], ['finish']];
const TRAIN_MUST: SceneName[][] = [['story'], ['recall'], ['picture'], ['why'], ['numbers'], ['again'], ['mistake'], ['no-picture', 'check'], ['finish']];
const GARDEN: SceneName[][] = [['story'], ['recall'], ['picture'], ['touch'], ['count'], ['digit', 'numbers'], ['mistake'], ['finish']];
const known = (id: LessonId): { minutes: number } | null => { try { return id.startsWith('s-') ? secrets.find((s) => s.id === id) ?? null : lessonInfo(id); } catch { return null; } };

export function lint(sb: Storyboard, sound?: (v: Variant) => SoundOf): LintResult {
  const findings: Finding[] = [], garden = sb.id.startsWith('g-'), secret = sb.id.startsWith('s-');
  const err = (at: string, text: string) => findings.push({ level: 'error', at, text }), warn = (at: string, text: string) => findings.push({ level: 'warning', at, text });
  const info = known(sb.id); if (!info) err('film', `"${sb.id}" is not in the curriculum`); else if (info.minutes !== sb.minutes) err('film', `minutes is ${sb.minutes}, the curriculum says ${info.minutes}`);

  // scenes
  const names = sb.scenes.map((s) => s.name), groups = garden ? GARDEN : TRAIN;
  if (!secret) {
    for (const g of garden ? GARDEN : TRAIN_MUST) if (!g.some((n) => names.includes(n))) err('scenes', `scene ${g.join(' or ')} is missing`);
    let step = 0; for (const n of names) { const i = groups.findIndex((g) => g.includes(n)); if (i < 0) err('scenes', `${garden ? 'a garden' : 'a train'} film has no scene "${n}"`); else if (i < step) err('scenes', `"${n}" comes too late`); else step = i; }
  }

  // sentences and boards
  const sums = new Set<string>(), looks = new Set<string>(), ids = new Set<string>(); let board: Board = EMPTY;
  sb.scenes.forEach((sc, si) => {
    let stopped = false; const told: Record<Lang, Set<number>> = { ar: new Set(), en: new Set() };
    if (!sc.beats.length) err(`${si + 1} ${sc.name}`, 'no sentences');
    sc.beats.forEach((b: Beat, bi) => {
      const at = `${si + 1} ${sc.name}, sentence ${bi + 1}`, before = board, after = merge(board, b.board), wrongIsMeant = sc.name === 'mistake' && !stopped; board = after;
      for (const [lang, text] of [['ar', b.say.ar], ['en', b.say.en], ...(b.say.arLatn ? [['ar', b.say.arLatn]] : [])] as [Lang, string][]) {
        for (const p of textProblems(text ?? '', lang)) err(at, `${lang}: ${p}`);
        const words = wordsOf(text ?? ''), said = numbersIn(words, lang), run = countRun(words, said);
        if (text !== b.say.arLatn) said.forEach((n) => n.n > 1 && told[lang].add(n.n));
        if (b.on && (text !== b.say.arLatn || lang === 'en') && findWord(words, b.on[lang]) < 0) err(at, `${lang}: the word "${b.on[lang]}" is not in the sentence`);
        if (wrongIsMeant) continue;
        for (const c of claims(text ?? '', lang)) if (c.left !== c.right) err(at, `${lang}: ${c.left} is not ${c.right} in "${text}"`);
        for (const u of unseen(text ?? '', lang, before, after)) err(at, `${lang}: "${u}" is said, but the picture does not show it`);
        if (run.length && (after.shape || after.tokens) && !after.curtain && !boardNumbers(after).has(run.at(-1)!.n)) err(at, `${lang}: the counting ends at ${run.at(-1)!.n}, but the board does not show ${run.at(-1)!.n}`);
      }
      if (b.say.arLatn && sc.name !== 'digit') err(at, 'arLatn is only for a "digit" scene');
      if (b.on && b.at !== undefined) warn(at, 'both "on" and "at"; "at" is not used'); if (b.at !== undefined && (b.at < 0 || b.at > 1)) err(at, '"at" goes from 0 to 1');
      if ((b.on || b.at !== undefined || b.move) && same(before, after)) warn(at, 'a motion is planned, but the board stays the same');
      if (after.tokens && !wrongIsMeant && !lineIsTrue(after.tokens)) err(at, `${after.tokens.join(' ')} is not true`);
      for (const i of after.glow ?? []) if (!after.tokens?.[i]) err(at, `glow ${i} is outside the sum (set "glow": null)`);
      for (const s of [after.shape, after.shape2]) {
        if (!s) continue; const bad = wrongIsMeant ? null : pictureError(s); if (bad) err(at, bad);
        try { drawShape(s, { lang: 'ar', digits: 'arab', time: 0, motion: false }); } catch (e) { err(at, `the picture cannot be drawn: ${String(e).slice(0, 90)}`); }
        if (!['mistake', 'no-picture', 'check', 'recall'].includes(sc.name)) { const sum = pictureSum(s); if (sum) sums.add(sum); looks.add(`${s.shape}:${(s.state as any).kind ?? ''}`); }
      }
      if (!['mistake', 'no-picture', 'check', 'recall'].includes(sc.name)) { const sum = sumOf(after.tokens); if (sum) sums.add(sum); }
      if (b.stop) {
        stopped = true; const q = b.stop, right = (q.choices ?? []).filter((c) => c.errorType === null);
        if (!new RegExp(`^${sb.id}:\\d+$`).test(q.id) || ids.has(q.id)) err(at, `stop id "${q.id}" must be "${sb.id}:<number>", each once`); ids.add(q.id);
        if (q.kind === 'type' ? !/^\d+(r\d+)?$/.test(q.answer) : right.length !== 1 || right[0]!.value !== q.answer) err(at, 'the stop needs one right choice (errorType null) equal to its answer');
        if (q.kind !== 'type' && (q.choices!.length < 2 || new Set(q.choices!.map((c) => c.value)).size !== q.choices!.length)) err(at, 'the stop needs two or more different choices');
        if (garden && q.kind === 'type') err(at, 'the garden has no number pad');
        if (!q.hint?.say?.ar || !q.hint.say.en) err(at, 'the stop has no hint'); else {
          for (const lang of ['ar', 'en'] as const) for (const p of textProblems(q.hint.say[lang], lang, true)) err(at, `hint ${lang}: ${p}`);
          if (same(after, merge(after, q.hint.board))) err(at, 'the picture of the hint does not move');
        }
      }
    });
    if (sc.name !== 'digit') { const d = [...told.ar].filter((n) => !told.en.has(n)), e = [...told.en].filter((n) => !told.ar.has(n)); if (d.length + e.length) warn(`${si + 1} ${sc.name}`, `numbers differ: only Arabic ${d.join(', ') || '-'}, only English ${e.join(', ') || '-'}`); }
  });
  if (garden ? looks.size < 2 : sums.size < 2) err('film', garden ? 'two different pictures are needed' : `two different examples are needed besides the mistake and the one without a picture; found ${[...sums].join(', ') || 'none'}`);

  // time
  const numbers = {} as LintResult['numbers'];
  for (const v of VARIANTS) {
    const tl = buildTimeline(sb, v, { sound: sound?.(v) }), { lang } = tongueOf(v), min = tl.total / 60000, rate = tl.words / min, plan = tl.words / sb.minutes, r1 = (x: number) => Math.round(x * 10) / 10;
    const waits = questionTimes(tl), longest = waits.reduce((a, t, i) => Math.max(a, t - (waits[i - 1] ?? 0)), 0), n = tl.stops.length, first = (tl.stops[0]?.at ?? Infinity) / 1000;
    numbers[v] = { minutes: r1(min), words: tl.words, perMinute: r1(rate), stops: n, firstStop: Math.round(first), longestWait: Math.round(longest / 1000) };
    if (plan < RATE[lang][0] || plan > RATE[lang][1]) err(v, `${tl.words} words for ${sb.minutes} minutes are ${r1(plan)} a minute (${RATE[lang].join(' to ')})`);
    if (rate < RATE[lang][0] || rate > RATE[lang][1]) err(v, `the film runs at ${r1(rate)} words a minute (${RATE[lang].join(' to ')})`);
    if (Math.abs(min - sb.minutes) > sb.minutes * 0.15 || min < 4) err(v, `the film takes ${r1(min)} minutes instead of ${sb.minutes}`);
    if (garden ? n < 2 || n > 3 : n < 3 || n > 5) err(v, `${n} stops (${garden ? '2 or 3' : '3 to 5'})`);
    if (first >= 120) err(v, `the first stop is at ${Math.round(first)} s (before 120)`);
    if (longest > 120_000) err(v, `${Math.round(longest / 1000)} s without a stop or a question`);
    noteTimes(tl).forEach((x) => err(v, x));
  }
  return { id: sb.id, findings: findings.filter((f, i) => findings.findIndex((g) => g.at === f.at && g.text === f.text) === i), numbers };
}
/** stops and questions asked aloud, with time to think */
const questionTimes = (tl: Timeline): number[] => [...tl.beats.filter((b) => b.stop || (/[?؟]\s*$/.test(b.text) && b.to - b.talk >= 900)).map((b) => b.talk), tl.total];
/** a new term is said and stays at least two seconds */
function noteTimes(tl: Timeline): string[] {
  const out: string[] = [];
  tl.beats.forEach((b, i) => {
    if (!b.after.note || same(b.before.note, b.after.note)) return;
    const word = b.after.note[tl.lang], end = tl.beats.slice(i + 1).find((x) => !same(x.after.note, b.after.note)), until = end ? end.move?.from ?? end.from : tl.total, near = tl.beats.slice(Math.max(0, i - 1), i + 2).map((x) => loose(x.text)).join(' ');
    if (until - (b.move?.from ?? b.from) < 2000) out.push(`the term "${word}" stays ${Math.round((until - (b.move?.from ?? b.from)) / 100) / 10} s, not 2`);
    if (!wordsOf(word).every((w) => near.toLowerCase().includes(loose(w.k).replace(/^ال/, '')))) out.push(`the term "${word}" is written but not said`);
  });
  return out;
}
/** one sentence per line, so that changes are easy to read */
export function format(sb: Storyboard): string {
  const { scenes, ...head } = sb;
  return `${JSON.stringify(head).slice(0, -1)},"scenes":[\n${scenes.map(({ beats, ...s }) => ` ${JSON.stringify(s).slice(0, -1)},"beats":[\n${beats.map((b) => `  ${JSON.stringify(b)}`).join(',\n')}]}`).join(',\n')}]}\n`;
}
export const report = (r: LintResult): string => [`${r.id}  ${VARIANTS.map((v) => { const n = r.numbers[v]; return `${v} ${n.minutes} min, ${n.words} words, ${n.perMinute}/min, ${n.stops} stops, first ${n.firstStop} s, longest wait ${n.longestWait} s`; }).join('\n       ')}`,
  ...r.findings.map((f) => `  ${f.level === 'error' ? 'REPAIR ' : 'look at'} ${f.at}: ${f.text}`), r.findings.some((f) => f.level === 'error') ? '' : '  ok'].filter(Boolean).join('\n');

if (process.argv[1]?.endsWith('lint.ts')) {
  const args = process.argv.slice(2), ids = args.filter((a) => !a.startsWith('--')); let bad = 0;
  for (const id of ids.length ? ids : boardIds()) {
    const f = new URL(`${id}.json`, BOARDS); if (!existsSync(f)) { console.log(`${id}: no file ${f.pathname}`); bad++; continue; }
    const sb = loadBoard(id); if (args.includes('--format')) writeFileSync(f, format(sb));
    const r = lint(sb); if (r.findings.some((x) => x.level === 'error')) bad++; console.log(report(r));
  }
  process.exitCode = bad ? 1 : 0;
}
export { textOf };
