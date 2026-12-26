/** 2. Two friendly hands, thumbs outside. Fingers are numbered 1..10 from left to right. Owner: SHAPES. */
import { finish, g, INK, path, range, rect } from './kit';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const HAND = 166, SKIN = '#EDBE98', FOLD = '#DFA77D';
/** left hand: x, width and top of index, middle, ring and little finger */
const LONG = [[43, 20, 36], [64.5, 20, 20], [86, 20, 28], [107, 19, 50]] as const;
/** how people show 1, 2, 3: index first, thumb last */
const ORDER = [2, 3, 4, 5, 1, 9, 8, 7, 6, 10];

export function fingers(s: ShapeStates['fingers'], ctx: ShapeCtx): ShapeOut {
  void ctx;
  const up = new Set(ORDER.slice(0, s.n)); if (s.down) up.delete(s.down);
  const under: Prim[] = [], palms: Prim[] = [], over: Prim[] = [];
  for (const h of [0, 1]) {
    const x0 = h * (HAND + 8) + 2, flip = (x: number, w: number) => x0 + (h ? HAND - x - w : x), sign = h ? -1 : 1;
    for (const i of range(5)) {
      const id = h ? 10 - i : i + 1, raised = up.has(id);
      if (i === 0) {
        under.push(g([rect(-11, raised ? -70 : -34, 22, raised ? 76 : 40, 11, SKIN, INK, 3)], { id: `finger:${id}`, x: flip(52, 0), y: 146, r: -46 * sign }));
        if (!raised) over.push(g([rect(-24, -10, 48, 20, 10, FOLD, INK, 2.5)], { id: `curl:${id}`, x: flip(74, 0), y: 143, r: 14 * sign }));
        continue;
      }
      const [x, w, top] = LONG[i - 1]!;
      under.push(g([rect(-w / 2, raised ? top - 112 : -24, w, raised ? 118 - top : 30, 10, SKIN, INK, 3)], { id: `finger:${id}`, x: flip(x, w) + w / 2, y: 112 }));
      if (raised) over.push(g([rect(-w / 2 + 1.5, -16, w - 3, 16, 0, SKIN)], { id: `root:${id}`, x: flip(x, w) + w / 2, y: 112 }));
      else over.push(g([rect(-w / 2, 0, w, 25, 10, FOLD, INK, 2.5)], { id: `curl:${id}`, x: flip(x, w) + w / 2, y: 99 }));
    }
    palms.push(rect(flip(54, 64), 168, 64, 26, 8, h ? COLOR.leaf : COLOR.nile, INK, 3), rect(flip(42, 86), 94, 86, 84, 28, SKIN, INK, 3), path(`M${x0 + (h ? HAND - 66 : 66)} 160Q${x0 + (h ? HAND - 86 : 86)} 152 ${x0 + (h ? HAND - 106 : 106)} 160`, 'none', '#C98F66', 2.5));
  }
  return finish(HAND * 2 + 12, 198, [...under, ...palms, ...over], [], { finger: up.size });
}
