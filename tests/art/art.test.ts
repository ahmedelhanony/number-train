import { describe, expect, it } from 'vitest';
import { avatar, AVATARS, backdrop, critter, DECOR, decor, engine, fennok, flower, ICON_APP, mirror, rider, thing, wagonBody, type Pose } from '../../src/art';
import { COLOR, type Prim } from '../../src/shapes/prims';
import type { CritterKind, FlowerKind, ThingKind } from '../../src/shapes/states';
import { STAGE_IDS } from '../../src/types';
import { all, bounds, numbers, pathPoints } from './bounds';

const POSES: Pose[] = ['stand', 'talk', 'point', 'think', 'listen', 'happy', 'surprised', 'cheer', 'wave', 'write', 'carry', 'sleep'];
const CRITTERS: CritterKind[] = ['bird', 'duck', 'rabbit', 'butterfly', 'bee'];
const FLOWERS: FlowerKind[] = [0, 1, 2, 3, 4, 5];
const THINGS: ThingKind[] = ['flower', 'apple', 'date', 'carrot', 'ball', 'book', 'egg', 'eggbox', 'sandwich', 'ticket', 'coin', 'pen', 'cup', 'spoon', 'kite', 'star', 'shell', 'boat', 'bus', 'bag', 'balloon', 'cake', 'candle', 'fish', 'cat', 'tree', 'lamp', 'chair', 'shirt', 'orange', 'banana', 'bread', 'milk', 'pyramid', 'drum', 'button', 'leaf', 'stone', 'box', 'key'];
const PLACES = [...STAGE_IDS, 'aswan'];
const SIZES = [[360, 640], [375, 667], [390, 844], [720, 1280], [820, 1180]] as const;
const TIMES = [0, 130, 700, 1250, 3333, 5470, 98765];
const face = (pose: Pose, o: { mouth?: number; blink?: number; time?: number; hat?: boolean } = {}) => fennok({ pose, mouth: 0, blink: 0, time: 0, ...o }).items;
const RIDERS = Array.from({ length: 10 }, (_, look) => [{}, { sit: true }, { bag: true }, { sit: true, bag: true }].map((opt) => ({ look, opt, items: rider(look, opt) }))).flat();

function sound(name: string, items: Prim[], box: [number, number, number, number], most: number): void {
  expect(items.length, name).toBeGreaterThan(0);
  for (const v of numbers(items)) expect(Number.isFinite(v), `${name}: number ${v}`).toBe(true);
  const ids = all(items).flatMap((p) => (p.k === 'g' && p.id ? [p.id] : []));
  expect(new Set(ids).size, `${name}: ids`).toBe(ids.length);
  expect(all(items).length, `${name}: items`).toBeLessThanOrEqual(most);
  const b = bounds(items);
  expect(b.x0, `${name}: left`).toBeGreaterThanOrEqual(box[0]); expect(b.y0, `${name}: top`).toBeGreaterThanOrEqual(box[1]);
  expect(b.x1, `${name}: right`).toBeLessThanOrEqual(box[2]); expect(b.y1, `${name}: bottom`).toBeLessThanOrEqual(box[3]);
}

describe('Fennok', () => {
  it.each(POSES)('%s stays in 160 x 200 with every mouth, lid and moment', (pose) => {
    for (const time of TIMES) for (const mouth of [0, 0.5, 1]) for (const blink of [0, 0.5, 1]) sound(`${pose} ${time}`, face(pose, { time, mouth, blink }), [0, 0, 160, 200], 80);
    expect(fennok({ pose, mouth: 0, blink: 0, time: 0 })).toMatchObject({ w: 160, h: 200, count: {} });
  });
  it('has twelve different poses', () => expect(new Set(POSES.map((p) => JSON.stringify(face(p)))).size).toBe(12));
  it.each(POSES)('%s: mouth, lids, time and cap change the drawing', (pose) => {
    const still = JSON.stringify(face(pose));
    for (const o of [{ mouth: 0.6 }, { time: 900 }, { hat: false }, ...(pose === 'sleep' ? [] : [{ blink: 1 }])]) expect(JSON.stringify(face(pose, o)), JSON.stringify(o)).not.toBe(still);
  });
  it('opens the mouth smoothly and wider with every step', () => {
    const dark = (mouth: number) => { const p = all(face('talk', { mouth })).find((q) => q.k === 'path' && q.fill === '#8A2F33')!; const b = bounds([p]); return b.y1 - b.y0; };
    const heights = Array.from({ length: 19 }, (_, i) => dark(0.1 + i * 0.05));
    heights.slice(1).forEach((h, i) => { expect(h).toBeGreaterThan(heights[i]!); expect(h - heights[i]!).toBeLessThan(1.5); });
  });
  it('closes the lids step by step until they meet', () => {
    /** opening between the upper and the lower lid in the middle of the left eye */
    const gap = (blink: number) => { const p = all(face('stand', { blink })).find((q) => q.k === 'path' && q.fill === COLOR.ink && q.sw === 2.6)!, at = p.k === 'path' ? pathPoints(p.d) : []; return at[18]![1] - at[6]![1]; };
    const steps = [0, 0.2, 0.4, 0.6, 0.8, 1].map(gap);
    steps.slice(1).forEach((g, i) => expect(g).toBeLessThan(steps[i]!));
    expect(steps[0]).toBeGreaterThan(14); expect(Math.abs(steps[5]!)).toBeLessThan(0.3);
  });
  it('takes a mouth level outside 0..1 without breaking', () => { sound('loud', face('talk', { mouth: 3 }), [0, 0, 160, 200], 80); expect(face('talk', { mouth: 3 })).toEqual(face('talk', { mouth: 1 })); });
});

describe('train and riders', () => {
  it('draws 10 looks, sitting and standing, with and without a bag, in 24 x 32', () => {
    for (const r of RIDERS) sound(`rider ${r.look} ${JSON.stringify(r.opt)}`, r.items, [-12, -32, 12, 0], 14);
    expect(new Set(RIDERS.map((r) => JSON.stringify(r.items))).size).toBe(40);
    expect(rider(13)).toEqual(rider(3));
  });
  it.each([2, 4, 6, 8, 10, 12])('a wagon with %i seats keeps its size and holds every rider', (seats) => {
    const w = wagonBody(seats), cols = Math.ceil(seats / 2);
    expect([w.w, w.h]).toEqual([cols * 30 + 16, 104]); sound('wagon', w.items, [0, -104, w.w, 0], 120);
    for (let i = 0; i < seats; i++) {
      const s = w.seat(i); expect(s).toEqual({ x: 23 + (i % cols) * 30, y: i < cols ? -56 : -16 });
      for (let look = 0; look < 10; look++) { const b = bounds(rider(look, { sit: true, bag: true })); expect(s.x + b.x0).toBeGreaterThan(7); expect(s.x + b.x1).toBeLessThan(w.w - 7); expect(s.y + b.y0).toBeGreaterThan(i < cols ? -93 : -53); expect(s.y + b.y1).toBeLessThan(i < cols ? -54 : -13); }
    }
  });
  it('shows a seat at every place', () => { const w = wagonBody(10), cushions = all(w.items).filter((p) => p.k === 'rect' && p.fill === COLOR.sun); expect(cushions).toHaveLength(10); cushions.forEach((c, i) => { const s = w.seat(i); if (c.k === 'rect') { expect(c.x + c.w / 2).toBeCloseTo(s.x); expect(c.y).toBeLessThan(s.y); expect(c.y + c.h).toBeGreaterThan(s.y); } }); });
  it('keeps the engine in 90 x 104 while its wheels turn', () => { for (const t of TIMES) sound('engine', engine(t), [0, -104, 90, 0], 60); expect(engine(500)).not.toEqual(engine(0)); });
});

describe('small drawings', () => {
  it('flowers, critters, things, faces, decor and the icon stay in their boxes', () => {
    for (const k of FLOWERS) sound(`flower ${k}`, flower(k), [-13, -13, 13, 13], 14);
    for (const k of CRITTERS) for (const t of TIMES) sound(k, critter(k, t), [-15, -15, 15, 15], 24);
    for (const k of THINGS) sound(k, thing(k), [-15, -15, 15, 15], 14);
    for (const k of AVATARS) sound(k, avatar(k), [-32, -32, 32, 32], 30);
    for (const k of DECOR) sound(k, decor(k), [-30, -30, 30, 30], 30);
    sound('icon', ICON_APP, [0, 0, 512, 512], 60);
  });
  it('has a different picture for every name', () => {
    for (const set of [FLOWERS.map(flower), CRITTERS.map((k) => critter(k)), THINGS.map(thing), AVATARS.map(avatar), DECOR.map(decor)]) expect(new Set(set.map((x) => JSON.stringify(x))).size).toBe(set.length);
    expect([THINGS.length, AVATARS.length, DECOR.length]).toEqual([40, 12, 12]);
  });
  it('moves wings and feet only a little', () => { for (const k of CRITTERS) { expect(critter(k, 300)).not.toEqual(critter(k, 0)); const a = bounds(critter(k, 0)), b = bounds(critter(k, 300)); for (const e of ['x0', 'x1', 'y0', 'y1'] as const) expect(Math.abs(a[e] - b[e]), `${k} ${e}`).toBeLessThan(4.5); } });
  it('mirror turns a drawing round inside the same box, and back', () => {
    for (const pose of POSES) { const a = bounds(face(pose)), b = bounds(mirror(face(pose), 160)); expect(b.x0).toBeCloseTo(160 - a.x1, 1); expect(b.x1).toBeCloseTo(160 - a.x0, 1); expect(b.y0).toBeCloseTo(a.y0, 1); expect(b.y1).toBeCloseTo(a.y1, 1); }
    for (const k of THINGS) { const a = bounds(thing(k)), b = bounds(mirror(mirror(thing(k)))); expect(b.x0).toBeCloseTo(a.x0, 1); expect(b.x1).toBeCloseTo(a.x1, 1); }
  });
});

const light = (hex: string): number => { const c = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!; };
describe('backdrops', () => {
  it('knows 37 different places, and falls back for an unknown one', () => { expect(PLACES).toHaveLength(37); expect(new Set(PLACES.map((id) => JSON.stringify(backdrop(id, 390, 844)))).size).toBe(37); expect(backdrop('s-1', 390, 844).length).toBeGreaterThan(0); });
  it.each(PLACES)('%s fills every size, in every shift, with ground from edge to edge', (id) => {
    for (const [w, h] of SIZES) for (const shift of [0, 0.5, 1]) {
      const items = backdrop(id, w, h, shift), [sky, plane] = items; sound(`${id} ${w}`, items, [-w * 0.3, -h * 0.02, w * 1.3, h * 1.02], 250);
      expect(sky).toMatchObject({ k: 'rect', x: 0, y: 0, w, h });
      const layers = plane!.k === 'g' ? plane!.items : []; expect(layers).toHaveLength(3);
      const b = bounds([{ ...(plane as Extract<Prim, { k: 'g' }>), items: [layers[2]!] }]); expect(b.x0).toBeLessThanOrEqual(0.5); expect(b.x1).toBeGreaterThanOrEqual(w - 0.5); expect(b.y1).toBeGreaterThanOrEqual(h - 0.5);
    }
  });
  it('moves three layers at three speeds', () => { const at = (s: number) => { const p = backdrop('a-1', 390, 844, s)[1]!; return p.k === 'g' ? p.items.map((l) => (l.k === 'g' ? (l.x ?? 0) : 0)) : []; }; const [a, b] = [at(0), at(1)], d = a.map((x, i) => Math.abs(b[i]! - x)); expect(d[0]).toBeGreaterThan(0); expect(d[1]!).toBeGreaterThan(d[0]! * 2); expect(d[2]!).toBeGreaterThan(d[1]! * 1.5); });
  it('stays light: every fill has contrast 4.5 or more with ink text, and there is no text', () => {
    for (const id of PLACES) for (const p of all(backdrop(id, 390, 844))) { expect(p.k).not.toBe('text'); if ('fill' in p && p.fill) expect((light(p.fill) + 0.05) / (light(COLOR.ink) + 0.05), `${id} ${p.fill}`).toBeGreaterThanOrEqual(4.5); }
  });
});
