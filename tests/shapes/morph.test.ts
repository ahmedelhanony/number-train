import { describe, expect, it } from 'vitest';
import { between, drawShape, ease, morph, runState } from '../../src/shapes';
import type { Prim, ShapeCtx, ShapeOut } from '../../src/shapes/prims';
import type { ShapeSpec } from '../../src/types';
import { flat } from './bounds';
import { NAMES, RANDOM, rngFor } from './random';
import { MOVES } from './moves';

const ctx: ShapeCtx = { lang: 'ar', digits: 'arab', time: 0, motion: true };
type G = Extract<Prim, { k: 'g' }>;
const groups = (items: Prim[]): G[] => items.flatMap((p) => (p.k === 'g' ? [p, ...groups(p.items)] : []));
const find = (o: ShapeOut, id: string): G => { const f = groups(o.items).find((g) => g.id === id); if (!f) throw new Error(`no ${id}`); return f; };
const ids = (o: ShapeOut, kind: string) => groups(o.items).flatMap((g) => (g.id?.startsWith(`${kind}:`) ? [g.id] : []));
const draw = (shape: string, state: unknown) => drawShape({ shape, state }, ctx);

describe('morph', () => {
  it('is exact at both ends and fine in the middle for any two states', () => {
    for (const name of NAMES) for (let i = 0; i < 14; i++) {
      const a = draw(name, RANDOM[name](rngFor(name, i)).state), b = draw(name, RANDOM[name](rngFor(name, i + 500)).state); expect(morph(a, b, 0)).toBe(a); expect(morph(a, b, 1)).toBe(b);
      for (const p of [0.02, 0.5, 0.98]) {
        const m = morph(a, b, p), all = flat(m.items), named = groups(m.items).flatMap((g) => (g.id ? [g.id] : [])); expect(new Set(named).size, name).toBe(named.length); expect(m.count).toBe(b.count);
        for (const d of all) { expect(d.o, name).toBeGreaterThanOrEqual(-1e-9); expect(d.o, name).toBeLessThanOrEqual(1 + 1e-9); expect(Number.isFinite(d.box.x1 + d.box.y2), `${name} ${JSON.stringify(d.p)}`).toBe(true); }
      }
      const near = morph(a, b, 0.999), end = new Map(groups(b.items).flatMap((g) => (g.id ? [[g.id, g] as const] : []))); // no jump at the end
      for (const g of groups(near.items)) { const e = g.id && end.get(g.id); if (e && (g.o ?? 1) > 0.5) expect(Math.hypot((g.x ?? 0) - (e.x ?? 0), (g.y ?? 0) - (e.y ?? 0)), `${name} ${g.id}`).toBeLessThan(3); }
    }
  }, 40000);
  it('a movement can be turned around in the middle', () => { const [a, b] = MOVES.ride!.map((s) => drawShape(s, ctx)) as [ShapeOut, ShapeOut], half = morph(a, b, 0.5), back = morph(half, a, 0.5); expect(ids(back, 'rider').length).toBe(13); });
  it('things that do not change are never pale', () => { const a = draw('column', { op: '+', rows: [47, 38], result: [null, null] }), b = draw('column', { op: '+', rows: [47, 38], result: ['5', null] }), m = morph(a, b, 0.5); for (const d of flat(m.items)) if (d.id !== 'cell:r0') expect(d.o).toBeGreaterThan(d.p.k === 'rect' && d.p.o === 0 ? -1 : 0.99); });
});
describe('the movement tells the story', () => {
  it('a shared rider keeps his clothes, the digit falls from the dividend, the carried ten comes up', () => {
    const inside = (o: ShapeOut, id: string) => JSON.stringify(find(o, id).items), [a, b] = MOVES.deal!.map((s) => drawShape(s, ctx)) as [ShapeOut, ShapeOut]; for (const [i, id] of ['rider:g0.1', 'rider:g1.1', 'rider:g2.1'].entries()) expect(inside(b, id)).toBe(inside(a, `rider:p${6 + i}`));
    const [c, d] = MOVES.divide!.map((s) => drawShape(s, ctx)) as [ShapeOut, ShapeOut]; expect(find(morph(c, d, 0.1), 'cell:d1').y!).toBeCloseTo(find(c, 'cell:n1').y!, 0);
    const e = draw('column', { op: '+', rows: [47, 38], carry: [null, null], result: ['5', null] }), f = draw('column', { op: '+', rows: [47, 38], carry: [null, 1], result: ['5', null] }); expect(find(morph(e, f, 0.1), 'cell:c1').y!).toBeCloseTo(find(e, 'cell:r0').y!, 0);
  });
  it('two riders get on, three stay', () => {
    const a = draw('wagon', { wagons: [8], platform: 5, split: [2, 3] }), b = draw('wagon', { wagons: [10], platform: 3 }); expect(ids(a, 'rider').sort()).toEqual(ids(b, 'rider').sort());
    for (const id of ['rider:0.8', 'rider:0.9']) expect(find(a, id).y! - find(b, id).y!).toBeGreaterThan(40); for (const id of ['rider:p0', 'rider:p1', 'rider:p2']) expect(find(a, id).y).toBe(find(b, id).y);
    const seated = ids(a, 'rider').filter((id) => /^rider:0\.[0-7]$/.test(id)); for (const id of seated) expect([find(a, id).x, find(a, id).y]).toEqual([find(b, id).x, find(b, id).y]);
  });
  it('ten riders become a wagon, and a wagon opens into ten riders', () => {
    const a = draw('bank', { counts: [13, 4] }), b = draw('bank', { counts: [3, 5] }), w = find(b, 'wagon:4'), m = morph(a, b, 0.7), near = ids(a, 'rider').filter((id) => !ids(b, 'rider').includes(id)); expect(near.length).toBe(10);
    for (const id of near) { const r = find(m, id); expect(Math.hypot(r.x! - w.x!, r.y! - w.y!)).toBeLessThan(70); }
    const back = morph(b, a, 0.2); for (const id of near) expect(Math.hypot(find(back, id).x! - w.x!, find(back, id).y! - w.y!)).toBeLessThan(90);
  });
  it('one round: one rider from the pool to every wagon', () => { const [a, b] = MOVES.deal!.map((s) => drawShape(s, ctx)) as [ShapeOut, ShapeOut], m = morph(a, b, 0.001); for (const [i, id] of ['rider:g0.1', 'rider:g1.1', 'rider:g2.1'].entries()) { const from = find(a, `rider:p${6 + i}`); expect(Math.abs(find(m, id).x! - from.x!)).toBeLessThan(2); } });
  it('the array turns by a quarter', () => { const a = draw('array', { rows: 3, cols: 5 }), b = draw('array', { rows: 3, cols: 5, turned: true }); expect(b.w).toBe(a.h); expect(b.h).toBe(a.w); expect(find(b, 'dot:0-0').x).toBeCloseTo(b.w - find(a, 'dot:0-0').y!, 0); expect(find(b, 'dot:0-0').y).toBeCloseTo(find(a, 'dot:0-0').x!, 0);
    for (const p of [0.25, 0.5, 0.75]) { const d = groups(morph(a, b, p).items).filter((g) => g.id?.startsWith('dot:')); d.forEach((q, i) => d.slice(i + 1).forEach((r) => expect(Math.hypot(q.x! - r.x!, q.y! - r.y!)).toBeGreaterThan(50))); } });
  it('a trade runs from the old counts to the new ones', () => { const t = (p: number) => draw('bank', { counts: [13, 4], trade: { from: 0, to: 1, p } }); expect(t(0).items).toEqual(draw('bank', { counts: [13, 4] }).items); expect(t(1).items).toEqual(draw('bank', { counts: [3, 5] }).items); expect(t(0.5).count).toMatchObject({ place0: 13, place1: 4 }); });
  it('a digit is written, cards slide', () => {
    const a: ShapeSpec = { shape: 'digit', state: { d: '7', progress: 0 } }, b: ShapeSpec = { shape: 'digit', state: { d: '7', progress: 1 } }; expect(runState(a, b, 0.25)).toEqual({ shape: 'digit', state: { d: '7', progress: 0.25 } }); expect(between(a, b, ctx, 0.25).items).toEqual(draw('digit', { d: '7', progress: 0.25 }).items);
    expect(runState({ shape: 'cards', state: { n: 34, apart: 1 } }, { shape: 'cards', state: { n: 35, apart: 0 } }, 0.5)).toBeNull();
  });
  it('ease goes from 0 to 1 without going back', () => { let last = 0; for (let p = 0; p <= 1.0001; p += 0.05) { const e = ease(p); expect(e).toBeGreaterThanOrEqual(last); last = e; } expect(last).toBe(1); });
});
