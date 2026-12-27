// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameId, Lesson, Question, QuestionType } from '../../src/types';
import type { GameDef, GameStageProps } from '../../src/games/types';
import { SUPPORT } from '../../src/games/support';
import { generateQuestion } from '../../src/engine/generators';
import { levelsOf } from '../../src/engine/generators/kit-levels';
import { makeRng } from '../../src/engine';
import { VOICE } from '../../src/content/voice';
import { readLessons } from '../../tools/content/lessons';
import { play, type Hands } from '../../preview/games-garden.moves';

const GAMES: GameId[] = ['plant-flowers', 'fill-bed', 'butterfly-number', 'number-path', 'flower-basket', 'who-has-more', 'join-flowers', 'birds-away', 'rabbit-carrot', 'bead-string', 'quick-look', 'number-house', 'hundred-board'];
const defs = Object.fromEntries(Object.entries(import.meta.glob<{ default: GameDef }>('../../src/games/*/index.tsx', { eager: true })).map(([k, m]) => [k.split('/').at(-2), m.default]));
let lessons: Lesson[] = [];
beforeAll(async () => { lessons = await readLessons(); });
beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('fetch', async () => new Response('{}')); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

/** the lessons of the game first; a type none of them has is taken from another lesson that does */
const lessonsFor = (game: GameId, type: QuestionType): Lesson[] => {
  const own = lessons.filter((l) => Object.values(l.games).includes(game) && l.questionTypes.includes(type));
  return own.length ? own : lessons.filter((l) => l.questionTypes.includes(type)).slice(0, 4);
};
const size = (q: Question) => Math.max(0, ...(`${q.prompt} ${q.answer}`.match(/\d+/g) ?? []).map(Number));
/** per level: the first, a middle and the last lesson, and the largest numbers any lesson makes */
function questions(game: GameId, type: QuestionType): Question[] {
  const list = lessonsFor(game, type), all: Question[] = [], big: Question[] = [];
  for (const l of list) for (const level of levelsOf(type, l.world)) {
    const made = [1, 2, 3, 4, 5, 6].map((s) => generateQuestion(l, type, level, makeRng(s * 31 + level)));
    if (l === list[0] || l === list.at(-1) || l === list[list.length >> 1]) all.push(made[0]!, made[1]!);
    big.push(made.sort((a, b) => size(b) - size(a))[0]!);
  }
  return [...all, ...big.sort((a, b) => size(b) - size(a)).slice(0, 3)];
}

let box: HTMLElement;
const wait = async (ms: number) => { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); };
const hands: Hands = {
  async tap(sel) { const el = box.querySelector(sel); if (!el) throw new Error(`Nothing to touch: ${sel}`); await act(async () => { fireEvent.click(el); }); },
  async key(k) { await act(async () => { fireEvent.keyDown(window, { key: k }); }); }, wait, has: (sel) => !!box.querySelector(sel),
};
function show(game: GameId, q: Question, more: Partial<GameStageProps> = {}) {
  const onAnswer = vi.fn(), Stage = defs[game]!.Stage;
  const props: GameStageProps = { question: q, picture: 'visible', hint: 0, busy: false, result: null, pace: 0.3, round: 2, rounds: 5, lang: 'ar', digits: 'arab', gender: 'f', motion: true, onTouch: () => {}, onAnswer, ...more };
  const view = render(<Stage key={q.id} {...props} />); box = view.container;
  return { onAnswer, again: (next: Partial<GameStageProps>) => view.rerender(<Stage key={q.id} {...props} {...next} />) };
}

describe.each(GAMES)('%s', (game) => {
  it('is a game with a spoken instruction and finish line', () => {
    expect(defs[game]!.id).toBe(game); expect(VOICE[defs[game]!.instruction]).toBeTruthy(); expect(VOICE[`game.${game}.done`]).toBeTruthy();
  });
  it.each(SUPPORT[game])('%s: right, wrong, hints, two taps, three looks', async (type) => {
    const list = questions(game, type); expect(list.length).toBeGreaterThan(0);
    for (const q of list) {
      const at = `${q.lessonId} L${q.level} ${q.prompt}`;
      for (const right of [true, false]) {
        // one possible answer only: there is no wrong one to give
        if (!right && q.widget.w === 'choices' && q.choices.length < 2) continue;
        const s = show(game, q, right ? {} : { lang: 'en', digits: 'latn', gender: 'm' }); await wait(2500);
        await play(q, right, hands); await wait(50);
        expect(s.onAnswer, at).toHaveBeenCalledTimes(1);
        const got = s.onAnswer.mock.calls[0]![0] as string;
        if (right) expect(got, at).toBe(q.answer); else expect(got, at).not.toBe(q.answer);
        // a second finger straight after gives no second answer
        const again = box.querySelector(`[data-choice="${q.answer}"], [data-done]:not([disabled])`); if (again) await act(async () => { fireEvent.click(again); });
        expect(s.onAnswer, at).toHaveBeenCalledTimes(1);
        s.again({ result: right ? 'right' : 'wrong', busy: true }); await wait(700); s.again({ result: null, busy: false, hint: right ? 0 : 1 }); await wait(100);
        cleanup();
      }
      for (const picture of ['visible', 'flash', 'hidden'] as const) {
        const s = show(game, q, { picture, motion: false }); await wait(3000);
        for (const hint of [1, 2, 3] as const) { s.again({ picture, hint }); await wait(400); if (hint === 1) expect(box.querySelector('[data-glow]'), `${at} hint 1`).toBeTruthy(); }
        expect(s.onAnswer).not.toHaveBeenCalled(); cleanup();
      }
    }
  }, 60000);
});
