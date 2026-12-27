/** Plays a question of a game of group A like a child, to a right or a wrong answer. Used by the unit tests and by the phone script. */
import type { GameId, Question } from '../src/types';
import { binary, frame } from '../src/games/_shared-a/math';
import { trip } from '../src/games/station-jumps';
import { coinsFor } from '../src/games/ticket-window';
import { diagnose } from '../src/games/mistake-detective';
import { barOf } from '../src/games/story-bar';
import { load } from '../src/games/fill-wagon';

export interface Hands { tap(sel: string): Promise<void>; key(key: string): Promise<void>; wait(ms: number): Promise<void>; has(sel: string): Promise<boolean>; attr(sel: string, name: string): Promise<string | null> }

const wrongOf = (q: Question): string => q.choices.find((c) => c.value !== q.answer)?.value ?? String(Number(q.answer) + 1);
/** the ticket buttons or the number pad under the picture */
async function area(q: Question, right: boolean, h: Hands) {
  const v = right ? q.answer : wrongOf(q);
  if (q.choices.length) return h.tap(`[data-choice="${v}"]`);
  for (const k of v) await h.key(k);
  await h.key('Enter');
}
/** a small pad or tickets that are only a step inside a game */
async function inner(v: string, h: Hands) {
  if (await h.has(`[data-solve="${v}"]`)) return h.tap(`[data-solve="${v}"]`);
  for (const d of v) await h.tap(`.pad button:nth-of-type(${d === '0' ? 11 : d})`);
  await h.tap('.pad .go');
}
const times = async (n: number, sel: string, h: Hands) => { for (let i = 0; i < n; i++) await h.tap(sel); };

export async function play(game: GameId, q: Question, right: boolean, h: Hands): Promise<void> {
  const want = right ? q.answer : wrongOf(q), done = () => h.tap('[data-done]');
  switch (game) {
    case 'fill-wagon': {
      const s = load({ question: q });
      if (!s.move || !(await h.has('.ga-platform'))) return area(q, right, h);
      const n = Number(right ? q.answer : Number(q.answer) === 1 ? 2 : Number(q.answer) - 1), unit = (await h.has('.ga-pack')) && n % 10 === 0 && s.seated % 10 === 0 ? 10 : 1;
      await times(n / unit, s.dir > 0 ? '[data-add]' : '[data-off]', h);
      return done();
    }
    case 'ten-friends': {
      if (q.type !== 'match-pairs') return area(q, right, h);
      const pairs = q.answer.split(',').map((x) => x.split('-'));
      if (!right) { await h.tap(`[data-end="l${pairs[0]![0]}"]`); return h.tap(`[data-end="r${pairs[1]![1]}"]`); }
      for (const [l, r] of pairs) { await h.tap(`[data-end="l${l}"]`); await h.tap(`[data-end="r${r}"]`); }
      return;
    }
    case 'number-workshop': {
      if (q.widget.w === 'pick') {
        const on = q.answer.split(',');
        if (!right) on[0] = String(q.widget.items.findIndex((_, i) => !q.answer.split(',').includes(String(i))));
        for (const i of on) await h.tap(`[data-item="${i}"]`);
        return done();
      }
      if (!(await h.has('.ga-stick'))) return area(q, right, h);
      const n = Number(right ? q.answer : Number(q.answer) === 1 ? 2 : Number(q.answer) - 1), f = frame(q.show.tokens)!;
      if (f.sign > 0) await times(n, '[data-add]', h); else await h.tap(`[data-cube="${f.base - n}"]`);
      return done();
    }
    case 'station-jumps': {
      const t = trip(q);
      if (!t) return area(q, right, h);
      if (t.count) await times(Number(q.answer) + (right ? 0 : 1), `[data-jump="${t.first}"]`, h);
      else {
        let left = Number(q.answer) - t.start + (right ? 0 : 1);
        for (const s of [...t.sizes].sort((a, b) => b - a)) {
          const n = Math.floor(Math.abs(left) / s);
          await times(n, `[data-jump="${Math.sign(left) * s}"]`, h); left -= Math.sign(left) * s * n;
        }
        if (Number(q.answer) === t.start && right) { await h.tap(`[data-jump="${t.sizes[0]}"]`); await h.tap(`[data-jump="${-t.sizes[0]!}"]`); }
      }
      return done();
    }
    case 'track-switch': {
      await h.tap(`[data-choice="${want}"]`); await h.wait(1100);
      if (right && (await h.has('[data-solve], .pad'))) { const { evaluate } = await import('../src/games/_shared-a/math'); await inner(String(evaluate(q.show.tokens!)), h); }
      return;
    }
    case 'ticket-window': {
      if (q.type === 'use-remainder') return h.tap(`[data-choice="${want}"]`);
      const coins = coinsFor(q.answer);
      if (!coins) return area(q, right, h);
      let left = Number(q.answer) + (right ? 0 : 1);
      for (const c of coins) { await times(Math.floor(left / c), `[data-coin="${c}"]`, h); left %= c; }
      return done();
    }
    case 'station-scale': {
      if (!frame(q.show.tokens)) return area(q, right, h);
      const n = Number(q.answer) + (right ? 0 : 1);
      if (await h.has('[data-plus="10"]')) { await times(Math.floor(n / 10), '[data-plus="10"]', h); await times(n % 10, '[data-plus="1"]', h); } else await times(n, '[data-plus="1"]', h);
      return done();
    }
    case 'place-bank': {
      if (q.widget.w === 'grid') {
        for (const [k, s] of q.widget.grid.steps.entries()) {
          if (s.step === 'carry' || s.step === 'break') { await h.tap('[data-regroup]'); continue; }
          for (const d of s.digit) await h.tap(`[data-key="${right ? d : String((Number(d) + 1) % 10)}"]`);
          if (!right && k >= 0) return;
        }
        return;
      }
      if (!(await h.has('.ga-windows'))) { const { solveByTouch } = await import('./play'); return solveByTouch(q, right, { tap: h.tap, key: (k) => h.key(k), wait: h.wait, has: h.has }); }
      const target = String(Number(q.answer) + (right ? 0 : 1)).padStart(7, '0').split('').reverse().map(Number);
      for (let i = 6; i >= 0; i--) {
        if (!(await h.has(`[data-window="${i}"]`))) continue;
        const at = async () => Number(await h.attr(`[data-window="${i}"]`, 'data-n'));
        for (let n = await at(); n > target[i]!; n--) await h.tap(`[data-minus="${i}"]`);
        for (let n = await at(); n < target[i]!; n++) await h.tap(`[data-plus="${i}"]`);
      }
      return done();
    }
    case 'mistake-detective': {
      const all = q.widget.w === 'tap-part' ? q.widget.hits : q.choices.map((c) => c.value);
      const hit = right ? q.answer : all.find((x) => x !== q.answer)!;
      await h.tap(q.widget.w === 'tap-part' ? `[data-hit="${hit}"]` : `[data-choice="${hit}"]`);
      if (!right) return;
      const d = diagnose(q, hit);
      await inner(d.right, h);
      return h.tap(`[data-why="${d.why}"]`);
    }
    case 'nearest-station': return area(q, right, h);
    case 'story-bar': {
      if (q.widget.w === 'bar') {
        const list = q.answer.split(',');
        if (!right) [list[0], list[1]] = [list[1]!, list[0]!];
        for (const i of list) await h.tap(`[data-item="${i}"]`);
        return done();
      }
      const bar = barOf(q.prompt, q.id);
      if (bar) { for (const i of bar.want) await h.tap(`[data-item="${i}"]`); await h.tap(`[data-op="${bar.op}"]`); }
      return area(q, right, h);
    }
    default: return area(q, right, h);
  }
}
export { binary };
