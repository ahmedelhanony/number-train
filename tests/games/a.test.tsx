// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameDef, GameStageProps } from '../../src/games/types';
import { SUPPORT } from '../../src/games/support';
import { generateQuestion, nearestLevel } from '../../src/engine/generators';
import { makeRng } from '../../src/engine/rng';
import { lessonList, register } from '../../src/content';
import type { GameId, Lesson, Question, SupportLevel } from '../../src/types';
import { judge } from '../../src/ui/lesson/judge';
import { play, type Hands } from '../../preview/games-a.play';

const GAMES: GameId[] = ['fill-wagon', 'ten-friends', 'number-workshop', 'station-jumps', 'train-race', 'track-switch', 'ticket-window', 'station-scale', 'place-bank', 'mistake-detective', 'nearest-station', 'story-bar'];
const files = import.meta.glob<{ default: Lesson[] }>('../../src/content/lessons/*.ts', { eager: true });
const lessons = Object.entries(files).filter(([f]) => !f.endsWith('draft.ts')).flatMap(([, m]) => m.default);
register(lessons);
const defs = import.meta.glob<{ default: GameDef }>('../../src/games/*/index.tsx', { eager: true });

/** the first, a middle and the last lesson that have this type: small and big numbers */
function casesFor(game: GameId): Question[] {
  const own = lessonList.filter((l) => l.game === game).map((l) => l.id);
  if (game === 'train-race') own.unshift('a-3-3', 'a-9-1');
  if (game === 'ticket-window') own.unshift('a-3-3');
  const out: Question[] = [];
  for (const type of SUPPORT[game]) {
    const has = own.map((id) => lessons.find((l) => l.id === id)!).filter((l) => l?.questionTypes.includes(type));
    for (const l of new Set([has[0], has[has.length >> 1], has.at(-1)])) {
      if (!l) continue;
      for (const level of new Set([1, 3, 4, 6].map((n) => nearestLevel(type, l.world, n as SupportLevel)))) out.push(generateQuestion(l, type, level, makeRng(11 + level), { gender: 'f' }));
    }
  }
  return out;
}

let box: HTMLElement;
const find = (sel: string) => box.querySelector(sel);
const hands: Hands = {
  async tap(sel) {
    const el = find(sel); if (!el) throw new Error(`Nothing to touch: ${sel}`);
    const pointer = el.matches('.pad button:not(.go):not(.back), [data-hit]');
    await act(async () => { if (pointer) fireEvent.pointerDown(el); else fireEvent.click(el); });
  },
  async key(k) { await act(async () => { fireEvent.keyDown(window, { key: k }); }); },
  async wait(ms) { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); },
  async has(sel) { return !!find(sel); },
  async attr(sel, name) { return find(sel)?.getAttribute(name) ?? null; },
};
function mount(game: GameId, q: Question, extra: Partial<GameStageProps> = {}) {
  const def = defs[`../../src/games/${game}/index.tsx`]!.default, got: string[] = [], touched = vi.fn();
  const props: GameStageProps = { question: q, picture: q.level <= 2 ? 'visible' : q.level === 3 ? 'flash' : 'hidden', hint: 0, busy: false, result: null, pace: 0, round: 8, rounds: 8, lang: 'ar', digits: 'arab', gender: 'f', motion: false, onTouch: touched, onAnswer: (v) => got.push(v), ...extra };
  const view = render(<def.Stage {...props} />); box = view.container;
  return { got, touched, again: (p: Partial<GameStageProps>) => act(async () => { view.rerender(<def.Stage {...props} {...p} />); }) };
}
beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('fetch', async () => new Response('{}')); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

for (const game of GAMES) {
  describe(game, () => {
    const cases = casesFor(game);
    it('has generated questions of its types', () => { expect(cases.length).toBeGreaterThan(0); });
    for (const q of cases) {
      const name = `${q.lessonId} ${q.type} L${q.level} ${q.prompt}`;
      for (const picture of ['visible', 'hidden'] as const) {
        it(`${name} right, ${picture}`, async () => {
          const m = mount(game, q, { picture });
          await play(game, q, true, hands);
          expect(m.touched).toHaveBeenCalled();
          expect(m.got.map((v) => judge(q, v).correct)).toEqual([true]);
          const again = find('[data-done]');
          if (again) await act(async () => { fireEvent.click(again); });
          expect(m.got.length).toBe(1);
          await m.again({ busy: true, result: 'right', picture });
        });
      }
      it(`${name} wrong, then hints`, async () => {
        const m = mount(game, q);
        await play(game, q, false, hands);
        expect(m.got.length).toBe(1);
        expect(judge(q, m.got[0]!).correct).toBe(false);
        await m.again({ busy: true, result: 'wrong' });
        for (const hint of [1, 2, 3] as const) await m.again({ hint });
        await hands.wait(2500);
        expect(box.innerHTML.length).toBeGreaterThan(100);
      });
      it(`${name} hint 2 on a fresh question, both digit styles`, async () => {
        const m = mount(game, q, { lang: 'en', digits: 'latn' });
        for (const hint of [1, 2] as const) await m.again({ hint, lang: 'en', digits: 'latn' });
        await hands.wait(2500);
        expect(box.innerHTML).not.toContain('NaN');
      });
    }
  });
}
