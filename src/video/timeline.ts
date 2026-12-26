/** When everything happens in a film: sentences, words, motion, pauses and stops, in ms. Pure. Owner: FILM. */
import type { Pose, BackdropId } from '../art';
import type { Digits, Lang, LessonId, Variant } from '../types';
import { filmClip, hintClip } from '../speech/clips';
import type { Beat, Board, SceneName, StopQuestion, Storyboard } from './storyboard';
import { countRun, findWord, numbersIn, wordsOf, type Word } from './words';

/** what is known about a recording: seconds, second at which every word starts, loudness 0..1 every 40 ms */
export interface ClipSound { d: number; w?: number[]; l?: number[] }
export type SoundOf = (clip: string) => ClipSound | null | undefined;
export interface TimedWord { t: string; from: number; to: number }
export interface TimedBeat {
  /** place in the film; the same in every language */
  i: number; scene: number; text: string; clip: string; recorded: boolean;
  from: number; /** end of the sentence */ talk: number; to: number;
  words: TimedWord[]; loud: number[] | null; pose: Pose;
  before: Board; after: Board; /** the picture moves between these times */ move: { from: number; to: number } | null;
  /** numbers in the sentence; `count` are those said while counting */
  said: { n: number; at: number }[]; count: { n: number; at: number }[];
  stop: { q: StopQuestion; at: number } | null; /** first after a stop */ answered: boolean;
}
export interface TimedScene { i: number; name: SceneName; backdrop: BackdropId; from: number; to: number; first: number; last: number }
export interface Timeline {
  id: LessonId; variant: Variant; lang: Lang; digits: Digits; total: number; words: number;
  scenes: TimedScene[]; beats: TimedBeat[]; stops: { id: string; at: number; beat: number }[]; captions: { from: number; to: number; text: string }[];
  effects: { at: number; kind: 'tap' | 'soft' | 'star' | 'whistle' }[];
}

export const FRAME = 1000 / 30;
/** words a minute with the pauses, for the whole film */
export const PACE: Record<Lang, number> = { ar: 62, en: 85 };
const LEAD = 900, PAUSE = 350, MOVE = 700, BREATH = 300, HOLD = 1200;
export const EMPTY: Board = { shape: null, shape2: null, tokens: null, glow: null, note: null, curtain: false, fennok: 'right' };
const grid = (ms: number): number => Math.ceil(ms / FRAME - 1e-6) * FRAME;
export const tongueOf = (v: Variant): { lang: Lang; digits: Digits } => ({ lang: v === 'en-latn' ? 'en' : 'ar', digits: v === 'ar-arab' ? 'arab' : 'latn' });
export const same = (a: unknown, b: unknown): boolean => a === b || JSON.stringify(a) === JSON.stringify(b);
export const merge = (b: Board, p: Partial<Board> | undefined): Board => ({ ...b, ...(p ? Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined)) : {}) });
export const textOf = (say: Beat['say'], v: Variant): string => (v === 'en-latn' ? say.en : v === 'ar-latn' && say.arLatn ? say.arLatn : say.ar);

/** natural time of a word before there is a recording */
const wordMs = (w: Word, lang: Lang): number => (lang === 'ar' ? 170 + 82 * w.k.length : 150 + 72 * w.k.length) + (/\.\.\.|…/.test(w.end) ? 700 : /[.!?؟]/.test(w.end) ? 380 : /[:؛;]/.test(w.end) ? 260 : w.end ? 200 : 0);
function speak(words: Word[], lang: Lang, s: ClipSound | null | undefined): { words: TimedWord[]; d: number } {
  const ms = words.map((w) => wordMs(w, lang)), sum = ms.reduce((a, b) => a + b, 0) - (words.at(-1)?.end ? 200 : 0);
  const d = s ? s.d * 1000 : Math.max(300, sum), k = d / Math.max(1, sum); let at = 0;
  const from = s?.w && s.w.length === words.length ? s.w.map((x) => x * 1000) : ms.map((m) => { const x = at * k; at += m; return x; });
  return { d, words: words.map((w, i) => ({ t: w.t, from: from[i]!, to: Math.min(d, from[i + 1] ?? d) })) };
}
/** shares the silence of a scene between its sentences so that the film keeps its pace */
function fill(slack: number, want: { w: number; cap: number }[]): number[] {
  const got = want.map(() => 0);
  for (let round = 0; round < 8 && slack > 1; round++) {
    const open = want.map((x, i) => (got[i]! < x.cap - 1 ? x.w : 0)), all = open.reduce((a, b) => a + b, 0); if (!all) break;
    const part = slack / all; open.forEach((w, i) => { const more = Math.min(want[i]!.cap - got[i]!, w * part); got[i]! += more; slack -= more; });
  }
  return got;
}
const asks = (t: string): boolean => /[?؟]\s*$/.test(t);

export interface TimelineOptions { sound?: SoundOf | undefined; /** only scenes with these names */ only?: string[] | undefined }
export function buildTimeline(sb: Storyboard, variant: Variant, opt: TimelineOptions = {}): Timeline {
  const { lang, digits } = tongueOf(variant), garden = sb.id.startsWith('g-');
  const tl: Timeline = { id: sb.id, variant, lang, digits, total: 0, words: 0, scenes: [], beats: [], stops: [], captions: [], effects: garden ? [] : [{ at: 150, kind: 'whistle' }] };
  let now = 0, board = EMPTY, answered = false, drawn = false;
  sb.scenes.forEach((sc, si) => {
    const skip = !!opt.only && !opt.only.includes(sc.name);
    if (skip) { for (const b of sc.beats) board = merge(board, b.board); answered = false; return; }
    const from = now, first = tl.beats.length;
    const told = sc.beats.map((b, bi) => {
      const text = textOf(b.say, variant), words = wordsOf(text), clip = filmClip(sb.id, si, bi, variant === 'ar-latn' && !!b.say.arLatn), sound = opt.sound?.(clip);
      return { b, text, words, clip, sound, ...speakOf(words, sound) };
    });
    function speakOf(words: Word[], sound: ClipSound | null | undefined) { const s = speak(words, lang, sound); return { spoken: s.words, d: s.d }; }
    const count = told.reduce((a, x) => a + x.words.length, 0), lead = drawn ? LEAD : LEAD + 300; tl.words += count;
    const base = told.map(({ b }) => (b.stop ? BREATH + Math.max(HOLD, b.pause ?? 0) : b.pause ?? PAUSE));
    const slack = (count * 60000) / PACE[lang] - lead - told.reduce((a, x, i) => a + x.d + base[i]!, 0);
    const more = fill(slack, told.map(({ b, text, words }, i) => ({
      w: b.stop || b.pause !== undefined ? 0 : 1 + words.length * 0.05 + (asks(text) ? 1.2 : 0) + (b.board?.shape ? 0.4 : 0) + (i === told.length - 1 ? 0.4 : 0), cap: b.stop || b.pause !== undefined ? 0 : asks(text) ? 3000 : 2300,
    })));
    now += lead;
    told.forEach(({ b, text, words, clip, sound, spoken, d }, bi) => {
      const start = now, talk = start + d, after = merge(board, b.board), at = (ms: number) => start + ms, nums = numbersIn(words, lang), run = countRun(words, nums);
      const timed = spoken.map((w) => ({ t: w.t, from: at(w.from), to: at(w.to) })), i = b.on ? findWord(words, b.on[lang]) : -1;
      const changes = !same(board, after), begin = i >= 0 ? timed[i]!.from : b.at === undefined && bi === 0 ? Math.min(from + 250, start) : start + d * (b.at ?? 0.3);
      const counted = run.map((x) => ({ n: x.n, at: timed[x.from]!.from }));
      const move = changes ? { from: begin, to: Math.max(begin + (b.move ?? MOVE), counted.length ? counted.at(-1)!.at + 450 : 0) } : null;
      const stopAt = b.stop ? grid(Math.max(talk, move?.to ?? 0) + BREATH) : 0;
      now = b.stop ? stopAt + Math.max(HOLD, b.pause ?? 0) : Math.max(talk + base[bi]! + more[bi]!, (move?.to ?? 0) + 120);
      if (bi === told.length - 1) now = grid(now);
      const prev = tl.beats.at(-1), pose = b.pose ?? (bi && prev ? prev.pose : 'talk');
      tl.beats.push({ i: tl.beats.length, scene: tl.scenes.length, text, clip, recorded: !!sound, from: start, talk, to: now, words: timed, loud: sound?.l ?? null, pose, before: board, after, move,
        said: nums.map((x) => ({ n: x.n, at: timed[x.from]!.from })), count: counted, stop: b.stop ? { q: b.stop, at: stopAt } : null, answered });
      tl.captions.push({ from: start, to: Math.min(now, talk + 600), text });
      if (b.stop) tl.stops.push({ id: b.stop.id, at: stopAt, beat: tl.beats.length - 1 });
      for (const c of counted) tl.effects.push({ at: c.at, kind: 'tap' });
      if (move && board.curtain !== after.curtain) tl.effects.push({ at: move.from, kind: 'soft' });
      board = after; answered = !!b.stop;
    });
    tl.scenes.push({ i: tl.scenes.length, name: sc.name, backdrop: sc.backdrop ?? sb.backdrop, from, to: now, first, last: tl.beats.length - 1 }); drawn = true;
  });
  if (tl.beats.length && !opt.only) tl.effects.push({ at: tl.beats.at(-1)!.talk + 100, kind: 'star' });
  tl.effects.sort((a, b) => a.at - b.at); tl.total = now;
  return tl;
}

/** the moving hint of a stop as a film of one sentence that starts from the picture of the stop */
export function hintTimeline(tl: Timeline, stop: number, sound?: SoundOf): Timeline {
  const b = tl.beats[tl.stops[stop]!.beat]!, q = b.stop!.q, text = q.hint.say[tl.lang], words = wordsOf(text), clip = hintClip(q.id), s = sound?.(clip), said = speak(words, tl.lang, s);
  const start = 250, talk = start + said.d, nums = numbersIn(words, tl.lang), timed = said.words.map((w) => ({ t: w.t, from: start + w.from, to: start + w.to })), run = countRun(words, nums).map((x) => ({ n: x.n, at: timed[x.from]!.from }));
  const after = merge(b.after, q.hint.board), from = start + said.d * 0.12, end = grid(talk + 900);
  const beat: TimedBeat = { ...b, i: 0, scene: 0, text, clip, recorded: !!s, from: start, talk, to: end, words: timed, loud: s?.l ?? null, pose: 'point', before: b.after, after,
    move: same(b.after, after) ? null : { from, to: Math.max(from + 1200, (run.at(-1)?.at ?? 0) + 450) }, said: nums.map((x) => ({ n: x.n, at: timed[x.from]!.from })), count: run, stop: null, answered: false };
  const sc = tl.scenes[b.scene]!;
  return { ...tl, total: end, words: words.length, scenes: [{ ...sc, i: 0, from: -10_000, to: end, first: 0, last: 0 }], beats: [beat], stops: [], captions: [{ from: start, to: end, text }], effects: [] };
}

const find = <T extends { to: number }>(list: readonly T[], t: number): T => { let lo = 0, hi = list.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (list[m]!.to > t) hi = m; else lo = m + 1; } return list[lo]!; };
export const beatAt = (tl: Timeline, t: number): TimedBeat => find(tl.beats, t);
export const sceneAt = (tl: Timeline, t: number): TimedScene => find(tl.scenes, t);
/** the same place in another language: the start of the same sentence, and the part of it that is over */
export function sameMoment(a: Timeline, t: number, b: Timeline): number {
  const x = beatAt(a, t), y = b.beats[Math.min(x.i, b.beats.length - 1)]!; if (x.stop && t >= x.stop.at) return y.stop?.at ?? y.to;
  const p = Math.max(0, Math.min(1, (t - x.from) / Math.max(1, x.to - x.from))); return y.from + p * (y.to - y.from);
}
/** how open the mouth is, 0..1: from the loudness of the recording, or made from the words while there is none */
export function mouthAt(b: TimedBeat, t: number): number {
  if (t < b.from || t >= b.talk) return 0;
  if (b.loud) { const x = (t - b.from) / 40, i = Math.floor(x), v = b.loud[i] ?? 0; return Math.min(1, v + ((b.loud[i + 1] ?? 0) - v) * (x - i)); }
  const w = b.words.find((x) => t < x.to); if (!w || t < w.from) return 0;
  const n = Math.max(1, Math.round(w.t.length / 2.4)), p = Math.min(0.999, (t - w.from) / Math.max(1, Math.min(w.to - w.from, 260 * n))) * n, k = Math.floor(p);
  return t - w.from > 260 * n ? 0 : Math.sin(Math.PI * (p - k)) * (0.5 + 0.45 * (((w.t.charCodeAt(k % w.t.length) * 37) % 11) / 11));
}
