import { describe, expect, it } from 'vitest';
import { columnState, longdivState, writtenGrid } from '../../src/engine/generators/kit-written';
import { drawShape, longDivisionCells, strokePoints } from '../../src/shapes';
import type { Prim, ShapeCtx, ShapeOut } from '../../src/shapes/prims';
import { flat, join, meet, type Box } from './bounds';
import { NAMES, RANDOM, rngFor } from './random';
import { SAMPLES } from './samples';

const VARIANTS: ShapeCtx[] = [{ lang: 'ar', digits: 'arab', time: 0, motion: true }, { lang: 'ar', digits: 'latn', time: 0, motion: true }, { lang: 'en', digits: 'latn', time: 0, motion: true }];
const N = Number(process.env.N ?? 300);
const groups = (items: Prim[]): Extract<Prim, { k: 'g' }>[] => items.flatMap((p) => (p.k === 'g' ? [p, ...groups(p.items)] : []));
const TALL = new Set(['column', 'longdiv']);

/** everything that must be true for any state of any shape */
function check(name: string, state: unknown, out: ShapeOut, ctx: ShapeCtx, note: string): void {
  const say = `${name} ${note} ${JSON.stringify(state).slice(0, 300)}`, all = flat(out.items), ids = groups(out.items).flatMap((g) => (g.id ? [g.id] : []));
  expect(new Set(ids).size, `ids of ${say}`).toBe(ids.length);
  expect(out.w, `width of ${say}`).toBeLessThanOrEqual(360); expect(out.h, `height of ${say}`).toBeLessThanOrEqual(TALL.has(name) ? 380 : 300);
  for (const d of all) {
    expect([d.box.x1, d.box.y1, d.box.x2, d.box.y2].every(Number.isFinite), `numbers of ${say}`).toBe(true);
    if (d.o < 0.05 || d.p.k === 'path') continue;
    const slack = d.p.k === 'text' ? 0.5 : 3; expect(d.box.x1 >= -slack && d.box.y1 >= -slack && d.box.x2 <= out.w + slack && d.box.y2 <= out.h + slack, `outside: ${JSON.stringify(d.box)} of ${JSON.stringify(d.p).slice(0, 120)} in ${out.w}x${out.h} ${say}`).toBe(true);
  }
  const texts = all.filter((d) => d.p.k === 'text' && d.o > 0.05);
  for (const t of texts) if (t.p.k === 'text') {
    expect(t.p.t, `digits of ${say}`).not.toMatch(ctx.digits === 'arab' ? /[0-9]/ : /[٠-٩]/); expect(t.p.t).not.toMatch(/[۰-۹]/);
    if (/[0-9٠-٩]/.test(t.p.t)) expect(t.p.font, `font of ${say}`).toBe('num');
    expect(t.p.size, `size of "${t.p.t}" in ${say}`).toBeGreaterThanOrEqual(20);
  }
  if (name !== 'cards') texts.forEach((a, i) => texts.slice(i + 1).forEach((b) => expect(meet(a.box, b.box, 1.2), `"${(a.p as { t: string }).t}" on "${(b.p as { t: string }).t}" in ${say}`).toBe(false)));
}

describe('every shape in random states', () => {
  for (const name of NAMES) it(`${name}: counts, ids, box, texts`, () => {
    for (let i = 0; i < N; i++) {
      const { state, count } = RANDOM[name](rngFor(name, i)), ctx = VARIANTS[i % 3]!, out = drawShape({ shape: name, state }, ctx);
      expect(out.count, `count of ${name} ${JSON.stringify(state)}`).toMatchObject(count);
      check(name, state, out, ctx, `#${i}`);
    }
  });
  it('samples in the three variants', () => { for (const name of NAMES) for (const [i, state] of SAMPLES[name].entries()) for (const ctx of VARIANTS) check(name, state, drawShape({ shape: name, state }, ctx), ctx, `sample ${i}`); });
});

describe('things that are counted', () => {
  const boxes = (out: ShapeOut, kind: RegExp): Box[] => { const by = new Map<string, Box[]>(); for (const d of flat(out.items)) if (d.id && kind.test(d.id) && d.o > 0.05) (by.get(d.id) ?? by.set(d.id, []).get(d.id)!).push(d.box); return [...by.values()].map(join); };
  for (const [name, kind, gap] of [['bed', /^flower:/, 0], ['group', /^(thing|pair|gone):/, 2], ['wagon', /^rider:/, 5], ['share', /^(rider|thing|wagon):/, 5], ['array', /^dot:/, 0], ['station', /^(rider|wagon|train|station):/, 5], ['bank', /^(rider|wagon|train|station|token\d+):/, 4], ['beads', /^(bead|place):/, 1]] as const)
    it(`${name}: no thing lies on another`, () => { for (let i = 0; i < Math.min(N, 150); i++) { const { state } = RANDOM[name](rngFor(name, i)), all = boxes(drawShape({ shape: name, state }, VARIANTS[0]!), kind); all.forEach((a, x) => all.slice(x + 1).forEach((b) => expect(meet(a, b, gap), `${name} ${JSON.stringify(state)} ${JSON.stringify([a, b])}`).toBe(false))); } });
  it('scattered things keep their distance', () => { for (let i = 0; i < N; i++) { const { state } = RANDOM.scatter(rngFor('scatter', i)), p = groups(drawShape({ shape: 'scatter', state }, VARIANTS[0]!).items).filter((g) => g.id?.startsWith('thing:')); p.forEach((a, x) => p.slice(x + 1).forEach((b) => expect(Math.hypot(a.x! - b.x!, a.y! - b.y!), JSON.stringify(state)).toBeGreaterThanOrEqual(30 * a.s!))); } });
  it('scattered things are not a grid', () => { for (let seed = 1; seed < 60; seed++) { const p = groups(drawShape({ shape: 'scatter', state: { kind: 'apple', n: 9, seed } }, VARIANTS[0]!).items).filter((g) => g.id?.startsWith('thing:')); const same = (k: 'x' | 'y') => Math.max(...p.map((a) => p.filter((b) => Math.abs(a[k]! - b[k]!) < 4).length)); expect(Math.max(same('x'), same('y')), `seed ${seed}`).toBeLessThanOrEqual(3); } });
});

describe('touch', () => {
  const area = (state: unknown, shape: string) => { const out = drawShape({ shape, state }, VARIANTS[0]!), by = new Map<string, Box[]>(); for (const d of flat(out.items)) if (d.hit) (by.get(d.hit) ?? by.set(d.hit, []).get(d.hit)!).push(d.box); return new Map([...by].map(([k, b]) => { const q = join(b); return [k, Math.min(q.x2 - q.x1, q.y2 - q.y1)] as const; })); };
  const at = (shape: string, state: unknown, hits: string[], least: number) => { const a = area(state, shape); expect([...a.keys()].sort(), shape).toEqual([...hits].sort()); for (const [k, v] of a) expect(v + 0.01, `${shape} ${k}`).toBeGreaterThanOrEqual(least); };
  const range = (n: number, from = 0) => Array.from({ length: n }, (_, i) => String(i + from));
  it('ids and sizes', () => {
    at('bed', { n: 7, touch: true }, range(7), 56); at('bed', { n: 3, touch: true, ghost: true }, range(10), 56); at('scatter', { kind: 'bird', n: 10, seed: 4, touch: true }, range(10), 48); at('path', { from: 0, to: 10, touch: true }, range(11), 48);
    at('path', { from: 5, to: 7, touch: true }, ['5', '6', '7'], 56); at('hundred', { touch: true }, range(100, 1), 28); at('scale', { left: ['4', '+', '3'], right: ['?'], tilt: 0, touch: true }, ['left-0', 'left-1', 'left-2', 'right-0'], 44);
    at('array', { rows: 4, cols: 6, touch: true }, range(4).flatMap((r) => range(6).map((c) => `${r}-${c}`)), 44); at('beads', { beads: [0, 1, null], touch: true }, ['0', '1', '2'], 44); at('bank', { counts: [3, 4, 5], touch: true }, ['place-0', 'place-1', 'place-2'], 56);
    at('box', { across: [20, 3], down: [10, 4], cells: [[200, 30], [80, null]], total: null, touch: true }, ['0-0', '0-1', '1-0', '1-1', 'total', 'across-0', 'across-1', 'down-0', 'down-1'], 42); at('helper', { divisor: 23, shown: [] }, ['1', '2', '5', '10'], 50);
    at('equation', { tokens: ['3', '+', '4', '*', '2', '=', '?'], touch: true }, ['op-1', 'op-3', 'slot-6'], 44); at('doors', { n: 12, open: [], touch: true }, ['1', '2', '3', '4', '6', '12'], 56); at('house', { whole: 7, left: 4, right: null }, ['whole', 'left', 'right'], 56);
    at('share', { groups: 3, each: 2, pool: 6, left: 1, kind: 'station' }, ['group-0', 'group-1', 'group-2', 'pool', 'left'], 44); at('tableMap', { size: 10, done: {}, touch: true }, range(10, 1).flatMap((a) => range(10, 1).filter((b) => +a <= +b).map((b) => `${a}x${b}`)), 26);
    at('line', { from: 0, to: 10, step: 1, labels: 'all', touch: true }, range(11), 28); at('column', { op: '+', rows: [47, 38], carry: [null, 1], result: ['5', null], touch: true }, ['a0-0', 'a0-1', 'a1-0', 'a1-1', 'c1', 'r0', 'r1'], 30);
    at('longdiv', { dividend: 72, divisor: 3, rounds: [{ partial: 7, digit: 2, product: 6, left: 1 }, { partial: 12, digit: 4, product: 12, left: 0 }], shown: 8, touch: true }, ['divisor', 'n0', 'n1', 'q0', 'p0-0', 'l0-0', 'd1', 'q1', 'p1-0', 'p1-1', 'l1-1'], 44);
  });
  it('nothing answers to a touch without `touch`', () => { for (const [shape, state] of [['bed', { n: 7 }], ['scatter', { kind: 'apple', n: 5, seed: 1 }], ['path', { from: 0, to: 5 }], ['hundred', {}], ['equation', { tokens: ['3', '+', '4'] }]] as const) expect(area(state, shape).size, shape).toBe(0); });
});

describe('direction', () => {
  const texts = (shape: string, state: unknown, ctx: ShapeCtx) => flat(drawShape({ shape, state }, ctx).items).filter((d) => d.p.k === 'text').map((d) => ({ t: (d.p as { t: string }).t, x: (d.box.x1 + d.box.x2) / 2 }));
  it('sums run with the digits, brackets and signs turn with them', () => {
    const [rtl, , ltr] = VARIANTS.map((v) => texts('equation', { tokens: ['(', '8', '+', '5', ')', '<', '2'] }, v).sort((a, b) => a.x - b.x).map((d) => d.t).join('')); expect(ltr).toBe('(8+5)<2'); expect(rtl).toBe('٢>(٥+٨)');
  });
  it('lines, paths, boards and written sums are the same picture in all variants', () => {
    for (const [shape, state] of [['line', { from: 0, to: 10, step: 1, labels: 'all' }], ['path', { from: 0, to: 6 }], ['hundred', {}], ['column', { op: '+', rows: [368, 257], result: ['5', '2', '6'] }]] as const) {
      const [a, , c] = VARIANTS.map((v) => texts(shape, state, v)); expect(a!.map((d) => Math.round(d.x))).toEqual(c!.map((d) => Math.round(d.x))); }
    const l = texts('line', { from: 0, to: 10, step: 1, labels: 'all' }, VARIANTS[0]!); expect(l.find((d) => d.t === '٠')!.x).toBeLessThan(l.find((d) => d.t === '١٠')!.x);
    const c = texts('column', { op: '+', rows: [368, 257], result: ['5', '2', '6'] }, VARIANTS[0]!); expect(c.find((d) => d.t === '٨')!.x).toBeGreaterThan(c.find((d) => d.t === '٦')!.x);
  });
  it('the heavier side goes down and equal sides are level', () => {
    const y = (tilt: -1 | 0 | 1) => { const g = groups(drawShape({ shape: 'scale', state: { left: ['7'], right: ['5'], tilt } }, VARIANTS[0]!).items); return g.find((q) => q.id === 'pan:left')!.y! - g.find((q) => q.id === 'pan:right')!.y!; };
    expect(y(0)).toBe(0); expect(y(-1)).toBeGreaterThan(20); expect(y(1)).toBeLessThan(-20);
  });
  it('bar parts keep their proportion and room for their number', () => { const w = groups(drawShape({ shape: 'bar', state: { kind: 'parts', whole: 100, parts: [{ v: 25 }, { v: 75 }] } }, VARIANTS[0]!).items).filter((g) => g.id?.startsWith('part:')).map((g) => (g.items[0] as { w: number }).w); expect(w[1]! / w[0]!).toBeCloseTo(3, 1); });
});

it('small idle motion only in films, and none for people who asked for less motion', () => {
  for (const name of NAMES) for (const state of SAMPLES[name].slice(0, 3)) {
    const at = (time: number, motion: boolean) => drawShape({ shape: name, state }, { ...VARIANTS[0]!, time, motion }), still = at(0, true), later = at(1234, true); expect(at(1234, false).items, name).toEqual(at(0, false).items); expect(later.count).toEqual(still.count);
    const a = groups(still.items).filter((g) => g.id), b = groups(later.items).filter((g) => g.id); expect(b.map((g) => g.id)).toEqual(a.map((g) => g.id)); a.forEach((g, i) => { expect(Math.hypot((g.x ?? 0) - (b[i]!.x ?? 0), (g.y ?? 0) - (b[i]!.y ?? 0)), `${name} ${g.id}`).toBeLessThan(2); expect(Math.abs((g.r ?? 0) - (b[i]!.r ?? 0))).toBeLessThan(3); });
  }
});

describe('long division cells', () => {
  it('72 ÷ 3 and 612 ÷ 6 in the order a child writes', () => { expect(longDivisionCells(72, 3).map((c) => `${c.id} ${c.digit}`).join(', ')).toBe('q0 2, p0-0 6, l0-0 1, d1 2, q1 4, p1-0 1, p1-1 2, l1-1 0'); expect(longDivisionCells(612, 6).map((c) => c.id).join(' ')).toBe('q0 p0-0 l0-0 d1 q1 d2 q2 p2-1 p2-2 l2-2'); });
  it('the cells read back as the division', () => { for (let i = 0; i < 2000; i++) { const r = rngFor('cells', i), b = 2 + Math.floor(r() * (i % 2 ? 8 : 300)), a = b + Math.floor(r() * 10 ** (2 + (i % 5))), c = longDivisionCells(a, b); expect(new Set(c.map((x) => x.id)).size).toBe(c.length); expect(Number(c.filter((x) => x.step === 'divide').map((x) => x.digit).join(''))).toBe(Math.floor(a / b)); for (const x of c.filter((q) => q.step === 'bring-down')) expect(x.digit).toBe(String(a)[x.col]); } });
});
/** the same place is broken and then breaks the next one, as in 534 - 278 */
const breaksTwice = (a: number, b: number): boolean => { const A = [...String(a)].reverse().map(Number), B = [...String(b)].reverse().map(Number); let owed = 0, before = false; return A.some((d, i) => { const need = d - owed < (B[i] ?? 0), twice = need && before; before = need; owed = need ? 1 : 0; return twice; }); };

describe('the written sums of the question builder', () => {
  it('long division has the same cells in the same order', () => { for (let i = 0; i < 400; i++) { const r = rngFor('same', i), b = 2 + Math.floor(r() * (i % 2 ? 8 : 200)), a = b + Math.floor(r() * 10 ** (2 + (i % 5))); expect(longDivisionCells(a, b).map((c) => `${c.id} ${c.digit}`)).toEqual(writtenGrid({ gender: 'm' } as never, '/', a, b).steps.map((s) => `${s.cell} ${s.digit}`)); } });
  it('every step of a written sum is a clean picture that can be touched at each cell', () => {
    for (let i = 0; i < 120; i++) {
      const r = rngFor('written', i), op = (['+', '-', '*', '/'] as const)[i % 4]!, n = (d: number) => 10 ** (d - 1) + Math.floor(r() * 9 * 10 ** (d - 1)), a = n(2 + (i % 4)), b = Math.min(a, op === '/' ? n(1 + (i % 2)) + 1 : n(1 + (i % 3))), name = op === '/' ? 'longdiv' : 'column';
      if (op === '-' && breaksTwice(a, b)) continue; // kit-written cannot write the same small cell twice yet: docs/reports/shapes.md, part 6
      const g = writtenGrid({ gender: 'm' } as never, op, a, b);
      for (const k of [0, Math.floor(g.steps.length / 2), g.steps.length]) { const state = { ...(op === '/' ? longdivState(g, k) : columnState(g, k)), touch: true }, out = drawShape({ shape: name, state }, VARIANTS[i % 3]!); check(name, state, out, VARIANTS[i % 3]!, `${a}${op}${b} step ${k}`); if (k === g.steps.length) { const hits = new Set(groups(out.items).map((q) => q.hit)); for (const s of g.steps) expect(hits.has(s.cell), `${s.cell} of ${a}${op}${b}`).toBe(true); } }
    }
  });
});
it('every digit has strokes of finite points inside its box', () => { for (const v of ['arab', 'latn'] as const) for (let d = 0; d < 10; d++) { const s = strokePoints(String(d), v); expect(s.length).toBeGreaterThan(0); for (const [x, y] of s.flat()) { expect(x).toBeGreaterThan(-0.05); expect(x).toBeLessThan(1); expect(y).toBeGreaterThan(-0.02); expect(y).toBeLessThan(1.02); } } });
