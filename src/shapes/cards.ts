/** 13. Place cards that slide on top of each other: 300, 40 and 5 become 345. Owner: SHAPES. */
import { finish, g, INK, num, range, rect, text } from './kit';
import { COLOR, placeColor, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const HC = 58;
export function cards(s: ShapeStates['cards'], ctx: ShapeCtx): ShapeOut {
  const d = String(s.n).split('').reverse(), n = d.length, places = range(n).filter((p) => d[p] !== '0' || n === 1).reverse();
  const cw = Math.min(46, 332 / n), z = Math.min(44, cw * 1.16), w = Math.max(120, n * cw + 12), step = places.length > 1 ? Math.min(66, (294 - HC) / (places.length - 1)) : 0, h = HC + step * (places.length - 1) + 6;
  const right = w / 2 + (n * cw) / 2, x = (i: number) => right - (i + 0.5) * cw;
  const items: Prim[] = places.map((p, k) => {
    const left = right - (p + 1) * cw, c = placeColor(p);
    return g([
      rect(left - w / 2 - (k ? 0 : 3), -HC / 2, (p + 1) * cw + (k ? 3 : 6), HC, 10, COLOR.white, INK, 2.5), rect(left - w / 2 + 6, HC / 2 - 11, (p + 1) * cw - 10, 5, 2.5, c),
      ...range(p + 1).reverse().map((i) => num(i === p ? d[p]! : '0', x(i) - w / 2, -3, z, ctx, c)),
      ...range(p + 1).filter((i) => i > 0 && i % 3 === 0 && n > 3).map((i) => text(ctx.digits === 'arab' ? '\u066C' : ',', right - i * cw - w / 2, 3, z * 0.9, c)),
    ], { id: `card:${p}`, x: w / 2, y: h / 2 + (k - (places.length - 1) / 2) * step * Math.max(0, Math.min(1, s.apart)) });
  });
  return finish(w, h, items, ['card']);
}
