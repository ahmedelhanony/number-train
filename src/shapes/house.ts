/** 4. Number house: the whole lives in the roof, its two parts in the rooms. Owner: SHAPES. */
import { ask, curtain, disc, finish, g, hitBox, INK, num, numFit, path, range, rect, text } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 300, H = 246, ROOF = 104, ROOM = 128;

export function house(s: ShapeStates['house'], ctx: ShapeCtx): ShapeOut {
  const value = (v: number | null, x: number, y: number, size: number, max: number): Prim =>
    v === null ? g([rect(x - 25, y - 25, 50, 50, 12, COLOR.white, COLOR.nile, 3, { dash: [6, 6] }), text(ask(ctx), x, y, 34, COLOR.nile)]) : num(v, x, y, numFit(v, max, size, ctx), ctx);
  const items: Prim[] = [
    rect(20, ROOF - 14, W - 40, H - ROOF + 10, 8, '#FFF8EA', INK, 3),
    path(`M8 ${ROOF}L${W / 2} 6L${W - 8} ${ROOF}Z`, COLOR.sunset, INK, 3), path(`M${W / 2} ${ROOF}V${H - 6}`, 'none', INK, 3),
    disc(W / 2, 68, 33, COLOR.white, INK, 3),
  ];
  const room = (side: 'left' | 'right', v: number | null, x: number, fill: string): void => {
    const cx = x + ROOM / 2, dots = s.dots && v !== null && s.cover !== side, top = ROOF + 8;
    items.push(g([
      value(v, cx, dots ? top + 30 : top + 62, dots ? 42 : 58, ROOM - 24), hitBox(x, top - 6, ROOM, H - top),
      ...(s.cover === side ? curtain(x + 5, top + 1, ROOM - 10, H - top - 12, ctx) : []),
    ], { id: `${side}:0`, hit: side, name: side }));
    if (dots) for (const i of range(v)) items.push(g([disc(0, 0, 9.5, fill, INK, 2)], { id: `dot:${side === 'left' ? 'l' : 'r'}${i}`, x: cx + ((i % 5) - 2) * 23, y: top + 74 + Math.floor(i / 5) * 24 }));
  };
  room('left', s.left, 22, COLOR.nile); room('right', s.right, W - 22 - ROOM, COLOR.sun);
  items.push(g([value(s.whole, W / 2, 68, 42, 54), hitBox(W / 2 - 40, 26, 80, 78), ...(s.cover === 'whole' ? curtain(W / 2 - 38, 33, 76, 70, ctx) : [])], { id: 'whole:0', hit: 'whole', name: 'whole' }));
  const drawn = (side: 'left' | 'right') => items.filter((p) => p.k === 'g' && p.id?.startsWith(`dot:${side[0]}`)).length;
  return finish(W, H, items, ['dot'], { left: drawn('left'), right: drawn('right') });
}
