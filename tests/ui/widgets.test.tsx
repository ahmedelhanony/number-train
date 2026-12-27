// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameStageProps } from '../../src/games/types';
import type { Question } from '../../src/types';
import { judge } from '../../src/ui/lesson/judge';
import { QuestionStage } from '../../src/ui/widgets';
import { sheetOf } from '../../src/ui/widgets/grid';
import { follow, strokesOf } from '../../src/ui/widgets/strokes';
import { MORE, SAMPLES } from '../../preview/questions';
import { solveByTouch, TYPED_KEYS, type Hands } from '../../preview/play';

let box: HTMLElement;
const hands: Hands = {
  async tap(sel) { const el = box.querySelector(sel); if (!el) throw new Error(`Nothing to touch: ${sel}`); await act(async () => { fireEvent.click(el); }); },
  async key(k, sel) { await act(async () => { fireEvent.keyDown(sel ? box.querySelector(sel)! : window, { key: k }); }); },
  async wait(ms) { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); },
  has: (sel) => !!box.querySelector(sel),
};
function mount(q: Question, extra: Partial<GameStageProps> = {}) {
  const got: string[] = [], touched = vi.fn();
  const props: GameStageProps = { question: q, picture: 'visible', hint: 0, busy: false, result: null, pace: 0, round: 1, rounds: 1, lang: 'ar', digits: 'arab', gender: 'f', motion: false, onTouch: touched, onAnswer: (v) => got.push(v), ...extra };
  const r = render(<QuestionStage {...props} />); box = r.container;
  return { got, touched, again: (p: Partial<GameStageProps>) => r.rerender(<QuestionStage {...props} {...p} />) };
}
beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('fetch', async () => new Response('{}')); }); afterEach(() => { cleanup(); vi.useRealTimers(); });
const ALL = [...SAMPLES, ...MORE];

describe('every type, right and wrong, by touch or keys', () => {
  it('there is a sample of all 52 types', () => { expect(new Set(SAMPLES.map((q) => q.type)).size).toBe(52); });
  for (const q of ALL) {
    it(`${q.type} L${q.level} ${q.prompt} right`, async () => { const m = mount(q); await solveByTouch(q, true, hands); expect(m.touched).toHaveBeenCalled(); expect(m.got.map((v) => judge(q, v).correct)).toEqual([true]); });
    if (q.type !== 'trace-digit' && !(q.type === 'written' && q.level === 1)) it(`${q.type} L${q.level} ${q.prompt} wrong`, async () => { const m = mount(q); await solveByTouch(q, false, hands); expect(m.got.length).toBe(1); expect(judge(q, m.got[0]!).correct).toBe(false); });
  }
});
describe('one answer only', () => {
  it('two fingers on two choices', async () => { const q = SAMPLES.find((x) => x.type === 'choose-number')!, m = mount(q); const [a, b] = [...box.querySelectorAll('[data-choice]')]; await act(async () => { fireEvent.pointerDown(a!, { pointerId: 1, button: 0 }); fireEvent.pointerDown(b!, { pointerId: 2, button: 0 }); fireEvent.pointerUp(a!, { pointerId: 1 }); fireEvent.pointerUp(b!, { pointerId: 2 }); }); expect(m.got).toEqual([q.choices[0]!.value]); });
  it('fast taps on Done', async () => { const q = SAMPLES.find((x) => x.type === 'type-answer')!, m = mount(q); for (const k of TYPED_KEYS('13')) await hands.key(k); for (let i = 0; i < 4; i++) await hands.key('Enter'); expect(m.got).toEqual(['13']); });
  it('nothing while a reaction plays, then a new number after a slip', async () => { const q = SAMPLES.find((x) => x.type === 'type-answer')!, m = mount(q); for (const k of ['1', '5', 'Enter']) await hands.key(k); m.again({ busy: true, result: 'wrong', hint: 1 }); await hands.key('7'); await hands.key('Enter'); m.again({ hint: 1 }); for (const k of ['1', '3', 'Enter']) await hands.key(k); expect(m.got).toEqual(['15', '13']); });
  it('a counted flower is not counted twice', async () => { const q = SAMPLES[0]!, m = mount(q); await hands.tap('[data-hit="0"]'); await hands.tap('[data-hit="0"]'); for (let i = 1; i < 6; i++) await hands.tap(`[data-hit="${i}"]`); await hands.wait(2000); expect(box.querySelector('[style*="hidden"] [data-choice]')).not.toBeNull(); await hands.tap('[data-hit="6"]'); await hands.wait(2000); await hands.tap('[data-choice="7"]'); expect(m.got).toEqual(['7']); });
});
describe('second try on the pad', () => {
  it('the buttons start a new number even when the old one was full', async () => { const q = SAMPLES.find((x) => x.type === 'type-answer')!, m = mount(q), press = async (n: number) => { await act(async () => { fireEvent.pointerDown(box.querySelectorAll('.pad button')[n]!); fireEvent.click(box.querySelectorAll('.pad button')[n]!); }); }; for (const n of [0, 4, 11]) await press(n); m.again({ busy: true, result: 'wrong', hint: 1 }); m.again({ hint: 1 }); for (const n of [0, 2, 11]) await press(n); expect(m.got).toEqual(['15', '13']); });
});
describe('written sums', () => {
  it('every step has its own cell on the paper', () => { for (const q of ALL) if (q.widget.w === 'grid') { const s = sheetOf(q.widget.grid), spots = q.widget.grid.steps.map((x) => s.cells.get(x.cell)); expect(spots.every(Boolean), q.prompt).toBe(true); expect(new Set([...spots.map((p) => `${p!.row}:${p!.col}`), ...s.fixed.filter((f) => /\d/.test(f.text)).map((p) => `${p.row}:${p.col}`)]).size).toBe(spots.length + s.fixed.filter((f) => /\d/.test(f.text)).length); } });
  it('six digits fit a narrow phone', () => { const s = sheetOf((MORE.find((q) => q.prompt === '928745/5')!.widget as unknown as { grid: never }).grid); expect(351 / (s.cols + 0.1)).toBeGreaterThan(36); });
});
describe('writing digits', () => {
  for (const digits of ['arab', 'latn'] as const) for (let d = 0; d < 10; d++) it(`${digits} ${d} is written along its line and not by jumping to the end`, () => {
    const strokes = strokesOf(String(d), digits); let at = { stroke: 0, at: 0 };
    for (const s of strokes) for (const [x, y] of s) at = follow(strokes, at, [x + 7, y - 6]); for (let i = 0; i < 4; i++) at = follow(strokes, at, strokes.at(-1)!.at(-1)!); expect(at.stroke).toBe(strokes.length);
    if (strokes[0]!.length > 40) expect(follow(strokes, { stroke: 0, at: 0 }, strokes[0]![30]!)).toEqual({ stroke: 0, at: 0 });
  });
});
