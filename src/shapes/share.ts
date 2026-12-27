/** 20. Sharing: platforms, wagons or baskets that take in turn; what cannot be shared stays behind. Owner: SHAPES. */
import { rider } from '../art';
import { trainPic, wagonPic } from './icons';
import { disc, finish, g, halo, hitBox, INK, line, PALE, path, range, rect, sway } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';
import { picture } from './things';

const W = 344, MAX = 292;
/** riders, or [riders, wagons, trains] like every other list of places: index 0 = ones */
export type Amount = number | readonly number[];
const three = (a: Amount): [number, number, number] => (typeof a === 'number' ? [a, 0, 0] : [a[0] ?? 0, a[1] ?? 0, a[2] ?? 0]);
type Three = [number, number, number];
const add = (a: Three, b: Three, k = 1): Three => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const SIZE = [[26, 36], [51, 32], [59, 34]] as const, FRUIT = [29, 30] as const, KIND = ['rider', 'wagon', 'train'] as const;

export function share(state: ShapeStates['share'], ctx: ShapeCtx): ShapeOut {
  const s = state as Omit<ShapeStates['share'], 'each' | 'pool' | 'left'> & { each: Amount; pool: Amount; left: Amount };
  const each = three(s.each), pool = three(s.pool), left = three(s.left), G = Math.max(1, s.groups), fruit = s.kind === 'basket';
  const size = (k: number) => (k === 0 && fruit ? FRUIT : SIZE[k]!);
  const per = (k: number, w: number, z: number, most: number) => { const fit = Math.max(1, Math.floor(w / (size(k)[0] * z))); return k ? Math.min(5, fit) : most > 5 && fit >= 10 ? 10 : most === 4 && fit === 3 ? 2 : Math.min(5, fit); };
  const tall = (a: Three, w: number, z: number, most: number) => [2, 1, 0].reduce((h, k) => h + Math.ceil(a[k]! / per(k, w, z, most)) * size(k)[1] * z, 0);
  const goal = add(each, pool.map((v) => Math.floor(v / G)) as Three), total = add(add(pool, left), each, G);
  const stock: Three = [total[0], Math.max(pool[1] + left[1], total[1]), total[2]];
  const few = goal[0] === 4 ? 4 : 5; // four riders stand two by two
  let z = 1.35, cols = 1, cw = 0, ch = 0, top = 0; const FRAME = s.kind === 'station' ? 30 : 26;
  search: for (; z > 0.34; z -= 0.03) for (const c of range(Math.min(G, 6)).map((i) => i + 1).filter((c) => G > 4 || (G % c === 0 && c * 2 >= G)).sort((a, b) => Number(G % a !== 0) - Number(G % b !== 0) || b - a)) {
    cols = c; cw = (W - 10 - (c - 1) * 8) / c; const rows = Math.ceil(G / c), inner = cw - 12;
    if (inner < size(goal[2] ? 2 : goal[1] ? 1 : 0)[0] * z * Math.min(2, Math.max(1, ...goal))) continue;
    ch = Math.max(tall(goal, inner, z, few), size(0)[1] * z) + FRAME; top = Math.max(tall(stock, W - 24, z, 10), 38 * z) + 16;
    if (top + 10 + rows * ch + (rows - 1) * 8 <= MAX) break search;
  }
  const items: Prim[] = [], live: Prim[] = [], rows = Math.ceil(G / cols), dealt = G * (each[0] + Math.floor(pool[0] / G));
  /** the number of a rider in the order of sharing, so that he keeps his clothes on the way */
  const person = (name: string, i: number): number => {
    if (name[0] === 'g') return i * G + Number(name.slice(1));
    if (name === 'l' || i < pool[0] % G) return dealt + i;
    const back = pool[0] - 1 - i; return (each[0] + Math.floor(back / G)) * G + G - 1 - (back % G);
  };
  const fill = (a: Three, x: number, y: number, w: number, most: number, name: string): void => {
    let yy = y; const middle = (n: number, k: number, p: number) => (w - Math.min(n, p) * size(k)[0] * z) / 2;
    for (const k of [2, 1, 0]) {
      const p = per(k, w, z, most), [sw, sh] = size(k), x0 = x + middle(a[k]!, k, p);
      for (const i of range(a[k]!)) {
        const px = x0 + ((i % p) + 0.5) * sw * z, py = yy + (Math.floor(i / p) + 1) * sh * z - 2 * z, kind = k === 0 && fruit ? 'thing' : KIND[k]!, look = (person(name, i) * 7 + 1) % 10;
        live.push(g(kind === 'thing' ? picture('orange', ctx, i) : k === 0 ? rider(look, { bag: look % 3 === 0 }) : k === 1 ? wagonPic() : trainPic(), { id: `${kind}:${name}${name.startsWith('g') ? '.' : ''}${i}`, x: px, y: kind === 'thing' ? py - 14 * z : py, s: z * (kind === 'thing' ? 0.9 : 1), r: k === 0 ? sway(ctx, i) : 0 }));
      }
      yy += Math.ceil(a[k]! / p) * sh * z;
    }
  };
  const rest = left[0] + left[1] + left[2] > 0, restW = rest ? Math.max(70, Math.min(150, (left[0] * size(0)[0] + left[1] * 51 + left[2] * 59) * z + 22)) : 0, poolW = W - 4 - (rest ? restW + 8 : 0);
  items.push(g([rect(0, 0, poolW, top, 12, PALE.stone, '#A9987A', 2.5), rect(6, 4, poolW - 12, 4, 2, COLOR.sun), hitBox(0, 0, poolW, top)], { id: 'pool:0', x: 2, y: 2, hit: 'pool' }));
  fill(pool, 10, 12, poolW - 16, 10, 'p');
  if (rest) { items.push(g([rect(0, 0, restW, top, 12, PALE.sunset, COLOR.sunset, 3, { dash: [8, 6] }), hitBox(0, 0, restW, top)], { id: 'left:0', x: W - 2 - restW, y: 2, hit: 'left' })); fill(left, W - restW + 6, 12, restW - 16, 5, 'l'); }
  for (const i of range(G)) {
    const r = Math.floor(i / cols), n = Math.min(cols, G - r * cols), x = (W - n * cw - (n - 1) * 8) / 2 + (i % cols) * (cw + 8), y = top + 12 + r * (ch + 8), base = ch - 12;
    const frame = s.kind === 'station'
      ? [rect(5, 8, cw - 10, base - 4, 4, PALE.blue), line(7, 8, 7, base, INK, 3), line(cw - 7, 8, cw - 7, base, INK, 3), path(`M0 13L8 1H${cw - 8}L${cw} 13Z`, [COLOR.sunset, COLOR.sun, COLOR.leaf, COLOR.nile, '#8E5BA6', COLOR.petal][i % 6]!, INK, 2.5), rect(0, base, cw, 11, 4, '#CDBD9B', INK, 2.5)]
      : fruit ? [path(`M4 8H${cw - 4}L${cw - 14} ${ch - 3}H14Z`, '#E7C795', INK, 2.5), rect(1, 3, cw - 2, 10, 5, '#C99A5B', INK, 2.5)]
        : [disc(cw * 0.25, ch - 7, 6.5, INK), disc(cw * 0.25, ch - 7, 2.4, COLOR.sun), disc(cw * 0.75, ch - 7, 6.5, INK), disc(cw * 0.75, ch - 7, 2.4, COLOR.sun),
          rect(cw * 0.06, 0, cw * 0.88, 12, 5, '#FFF8EA', INK, 2.2), rect(1.5, 5, cw - 3, base - 5, 9, COLOR.nile, INK, 2.5), rect(6, 10, cw - 12, base - 17, 6, '#EAF5FA', INK, 1.8)];
    if (s.turn === i) items.push(g([halo(-4, -2, cw + 8, ch + 5, 14)], { id: `glow:${i}`, x, y }));
    items.push(g([...frame, hitBox(0, 0, cw, ch)], { id: `group:${i}`, x, y, hit: `group-${i}`, name: String(i + 1) }));
    fill(each, x + 6, y + (s.kind === 'wagon' ? 15 : 14), cw - 12, few, `g${i}`);
  }
  return finish(W, top + 14 + rows * ch + (rows - 1) * 8, [...items, ...live], ['rider', 'wagon', 'train', 'thing', 'group']);
}
