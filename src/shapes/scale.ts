/** 11. Balance: level when both sides are the same. The left side is on the left in every variant. Owner: SHAPES. */
import { disc, finish, g, hitBox, INK, line, path, range, rect, row } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 344, CX = W / 2, PIVOT = 122, ARM = 93, TURN = 12;
export function scale(s: ShapeStates['scale'], ctx: ShapeCtx): ShapeOut {
  const a = (s.tilt * TURN * Math.PI) / 180, dx = ARM * Math.cos(a), dy = ARM * Math.sin(a);
  const pan = (side: 'left' | 'right', tokens: string[], x: number, y: number): Prim => {
    const r = row(tokens, 0, -58, 40, ctx, { max: 130 });
    const inner = s.touch ? range(tokens.length).map((i) => { const p = r.at[i]!, w = Math.max(44, p.w + 6); return g([r.items[i]!, hitBox(p.x - w / 2, -88, w, 60)], { hit: `${side}-${i}`, name: tokens[i]! }); }) : r.items;
    return g([line(0, 0, 0, -20, INK, 6), rect(-76, -28, 152, 11, 5, COLOR.nile, INK, 2.5), rect(-70, -88, 140, 60, 12, COLOR.white, INK, 2.5), ...inner], { id: `pan:${side}`, x, y });
  };
  const level = s.tilt === 0;
  const items: Prim[] = [
    path(`M${CX - 44} 206L${CX - 14} ${PIVOT + 4}H${CX + 14}L${CX + 44} 206Z`, '#C9D8DF', INK, 3), rect(CX - 62, 203, 124, 11, 5, COLOR.nile, INK, 2.5),
    g([rect(-ARM - 4, -6, ARM * 2 + 8, 12, 6, COLOR.sun, INK, 3)], { id: 'beam:0', x: CX, y: PIVOT, r: s.tilt * TURN }),
    disc(CX, 172, 17, level ? COLOR.leaf : COLOR.white, INK, 2.5), g([line(0, 9, 0, -10, level ? COLOR.white : COLOR.sunset, 4)], { id: 'needle:0', x: CX, y: 172, r: s.tilt * 34 }),
    pan('left', s.left, CX - dx, PIVOT - dy), pan('right', s.right, CX + dx, PIVOT + dy), disc(CX, PIVOT, 8, COLOR.white, INK, 3),
  ];
  return finish(W, 218, items, ['pan'], { left: s.left.length, right: s.right.length });
}
