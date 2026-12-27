/** Contact sheets of all drawings, as drawing items: painted as SVG by art.tsx and on a canvas by art.canvas.ts. */
import { avatar, AVATARS, backdrop, critter, decor, DECOR, engine, fennok, flower, ICON_APP, mirror, rider, thing, wagonBody, type Pose } from '../src/art';
import type { Prim } from '../src/shapes/prims';
import type { CritterKind, FlowerKind, ThingKind } from '../src/shapes/states';

export interface Sheet { w: number; h: number; items: Prim[] }
const POSES: Pose[] = ['stand', 'talk', 'point', 'think', 'listen', 'happy', 'surprised', 'cheer', 'wave', 'write', 'carry', 'sleep'];
const label = (x: number, y: number, t: string, size = 13): Prim => ({ k: 'text', x, y, t, size, font: 'num', fill: '#4E6E81' });
const at = (x: number, y: number, s: number, items: Prim[]): Prim => ({ k: 'g', x, y, s, items });
const sheet = (w: number, h: number, fill: string, items: Prim[]): Sheet => ({ w, h, items: [{ k: 'rect', x: 0, y: 0, w, h, fill }, ...items] });

function fennokSheet(): Sheet {
  const it: Prim[] = [], quiet = { mouth: 0, blink: 0, time: 0 };
  POSES.forEach((pose, i) => { const x = (i % 6) * 198 + 8, y = Math.floor(i / 6) * 262 + 6; it.push(at(x, y, 1.18, fennok({ pose, ...quiet }).items), label(x + 95, y + 248, pose)); });
  POSES.forEach((pose, i) => it.push(at(i * 98 + 12, 534, 0.45, fennok({ pose, ...quiet }).items)));
  [0, 0.1, 0.25, 0.5, 0.75, 1].forEach((mouth, i) => it.push(at(i * 98 + 4, 632, 0.62, fennok({ pose: 'talk', ...quiet, mouth }).items)));
  [0, 0.3, 0.6, 0.85, 1].forEach((blink, i) => it.push(at(i * 98 + 600, 632, 0.62, fennok({ pose: 'stand', ...quiet, blink }).items)));
  it.push(at(1092, 632, 0.62, fennok({ pose: 'wave', mouth: 0.6, blink: 0, time: 1250, hat: false }).items));
  return sheet(1196, 764, '#EAF4F1', it);
}
/** some poses large, to judge hands and faces */
function closeSheet(): Sheet {
  const big: Pose[] = ['stand', 'think', 'listen', 'cheer', 'surprised', 'wave', 'write', 'sleep'];
  return sheet(1180, 740, '#EAF4F1', big.map((pose, i) => at((i % 4) * 294 + 4, Math.floor(i / 4) * 368 + 4, 1.8, fennok({ pose, mouth: 0, blink: 0, time: 0 }).items)));
}
function trainSheet(): Sheet {
  const it: Prim[] = [], wag = wagonBody(10), small = wagonBody(4);
  const full = (n: number, off = 0): Prim[] => [...wag.items, ...Array.from({ length: n }, (_, i): Prim => { const p = wag.seat(i); return { k: 'g', x: p.x, y: p.y, items: rider(i + off, { sit: true, bag: i % 4 === 1 }) }; })];
  it.push(at(10, 260, 2.4, engine(0)), at(226, 260, 2.4, full(10)), at(624, 260, 2.4, full(7, 5)), at(1022, 260, 1.6, small.items));
  it.push(at(1022, 262, 1, []), at(20, 390, 1, engine(400)), at(110, 390, 1, full(8)), at(276, 390, 1, full(0)), at(470, 390, 1, mirror(engine(0), 90)));
  Array.from({ length: 10 }, (_, i) => it.push(at(600 + i * 30, 388, 1, rider(i)), at(600 + i * 30, 344, 1, rider(i, { sit: true }))));
  return sheet(1190, 405, '#E9F5F7', it);
}
function riderSheet(): Sheet {
  const it: Prim[] = [];
  Array.from({ length: 10 }, (_, i) => { const x = i * 118 + 60; it.push(at(x - 26, 98, 2.7, rider(i)), at(x + 34, 98, 2.7, rider(i, { bag: true })), at(x - 26, 200, 2.7, rider(i, { sit: true })), at(x + 34, 200, 2.7, rider(i, { sit: true, bag: true })), label(x, 214, String(i))); });
  return sheet(1190, 226, '#E9F5F7', it);
}
const PLACES = ['g-1', 'g-2', 'g-3', 'g-4', 'g-5', 'g-6', 'g-7', 'g-8', 'g-9', ...Array.from({ length: 12 }, (_, i) => `a-${i + 1}`), ...Array.from({ length: 8 }, (_, i) => `m-${i + 1}`), ...Array.from({ length: 7 }, (_, i) => `d-${i + 1}`), 'aswan'];
/** the overscan of a scene is hidden by white strips between the pictures */
function placeSheet(ids: string[], cols = 6, k = 0.49, w = 390, h = 844, shift = 0): Sheet {
  const cw = w * k + 8, ch = h * k + 8, rows = Math.ceil(ids.length / cols), W = cols * cw + 8, H = rows * ch + 8, it: Prim[] = [];
  for (let r = 0; r < rows; r++) {
    ids.slice(r * cols, (r + 1) * cols).forEach((id, c) => {
      it.push(at(8 + c * cw, 8 + r * ch, k, backdrop(id, w, h, shift)), { k: 'rect', x: 8 + c * cw + w * k, y: 8 + r * ch, w: W, h: ch, fill: '#FFFFFF' }, { k: 'rect', x: 8 + c * cw - 8, y: 8 + r * ch, w: 8, h: ch, fill: '#FFFFFF' }, label(24 + c * cw, 20 + r * ch, id, 14));
    });
    it.push({ k: 'rect', x: 0, y: 8 + r * ch + h * k, w: W, h: 8, fill: '#FFFFFF' });
  }
  return sheet(Math.round(W), Math.round(H), '#FFFFFF', it);
}
const THINGS: ThingKind[] = ['flower', 'apple', 'date', 'carrot', 'ball', 'book', 'egg', 'eggbox', 'sandwich', 'ticket', 'coin', 'pen', 'cup', 'spoon', 'kite', 'star', 'shell', 'boat', 'bus', 'bag', 'balloon', 'cake', 'candle', 'fish', 'cat', 'tree', 'lamp', 'chair', 'shirt', 'orange', 'banana', 'bread', 'milk', 'pyramid', 'drum', 'button', 'leaf', 'stone', 'box', 'key'];
function thingSheet(): Sheet {
  const it: Prim[] = [];
  THINGS.forEach((k, i) => { const x = (i % 10) * 118 + 60, y = Math.floor(i / 10) * 122 + 56; it.push(at(x, y, 3.1, thing(k)), label(x, y + 58, k, 12)); });
  THINGS.forEach((k, i) => it.push(at((i % 40) * 29.4 + 20, 516, 0.95, thing(k))));
  return sheet(1190, 540, '#FFFFFF', it);
}
function critterSheet(): Sheet {
  const it: Prim[] = [], kinds: CritterKind[] = ['bird', 'duck', 'rabbit', 'butterfly', 'bee'];
  ([0, 1, 2, 3, 4, 5] as FlowerKind[]).forEach((k) => it.push(at(k * 104 + 60, 60, 3.4, flower(k)), at(k * 30 + 690, 40, 1, flower(k))));
  kinds.forEach((k, i) => it.push(at(i * 30 + 690, 80, 1, critter(k)), at(i * 118 + 64, 170, 3.5, critter(k)), at(i * 118 + 64, 284, 3.5, critter(k, 190)), at(i * 118 + 660, 170, 3.5, mirror(critter(k, 380)))));
  return sheet(1190, 345, '#EEF8EE', it);
}
function avatarSheet(): Sheet {
  return sheet(1190, 470, '#E9F5F7', AVATARS.flatMap((k, i) => { const x = (i % 6) * 196 + 100, y = Math.floor(i / 6) * 188 + 92; return [at(x, y, 2.6, avatar(k)), label(x, y + 92, k), at(i * 76 + 50, 430, 0.9, avatar(k))]; }));
}
function decorSheet(): Sheet {
  const it = DECOR.flatMap((k, i) => { const x = (i % 6) * 150 + 80, y = Math.floor(i / 6) * 186 + 90; return [at(x, y, 2.4, decor(k)), label(x, y + 86, k), at(i * 74 + 44, 424, 0.9, decor(k))]; });
  return sheet(1190, 470, '#FFFFFF', [...it, at(936, 20, 0.47, ICON_APP), at(940, 290, 0.25, ICON_APP), at(1086, 290, 0.117, ICON_APP), at(1086, 366, 0.0625, ICON_APP)]);
}
export const SHEETS: Record<string, () => Sheet> = {
  fennok: fennokSheet, 'fennok-close': closeSheet, riders: riderSheet, train: trainSheet, things: thingSheet, critters: critterSheet, avatars: avatarSheet, decor: decorSheet,
  backdrops: () => placeSheet(PLACES), 'backdrops-tablet': () => placeSheet(['g-1', 'g-7', 'a-1', 'a-12', 'd-7', 'aswan'], 6, 0.235, 820, 1180, 1), 'backdrops-small': () => placeSheet(['g-4', 'a-7', 'm-1', 'd-5', 'g-6', 'd-3'], 6, 0.53, 360, 640, 0.5),
};
