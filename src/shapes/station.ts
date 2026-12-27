/** 7. A number as stations (1000), trains (100), wagons (10) and riders (1). Owner: SHAPES. */
import { rider } from '../art';
import { stationPic, trainPic, wagonPic } from './icons';
import { finish, g, INK, num, placePale, range, rect, sum, sway } from './kit';
import { COLOR, placeColor, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 344, LABEL = 66;
/** name, picture, cell width and height, how many in a row, scale of the picture in its cell */
const LANES = [['ones', 'rider', 25, 36, 10, 1], ['tens', 'wagon', 52.4, 31, 5, 0.97], ['hundreds', 'train', 52.4, 30, 5, 0.86], ['thousands', 'station', 52.4, 47, 5, 0.92]] as const;

export function station(s: ShapeStates['station'], ctx: ShapeCtx): ShapeOut {
  const n = [s.ones, s.tens, s.hundreds, s.thousands ?? 0], topPlace = Math.max(s.thousands ? 3 : 0, s.hundreds ? 2 : 0, s.tens ? 1 : 0);
  const lanes = range(topPlace + 1).reverse(), rows = (p: number) => Math.max(1, Math.ceil(n[p]! / LANES[p]![4]));
  const z = Math.min(1.12, (W - LABEL - 14) / 262, (290 - lanes.length * 18) / sum(lanes.map((p) => rows(p) * LANES[p]![3])));
  const items: Prim[] = [], live: Prim[] = []; let y = 2;
  for (const p of lanes) {
    const [name, kind, cw, ch, per, fit] = LANES[p]!, h = rows(p) * ch * z + 12, on = s.glow === name;
    items.push(g([rect(2, 0, W - 4, h, 12, on ? COLOR.sun : placePale(p), on ? INK : placeColor(p), on ? 4 : 2.5), num(10 ** p, LABEL / 2 + 3, h / 2, 26, ctx, placeColor(p))], { id: `lane:${p}`, y }));
    for (const i of range(n[p]!)) {
      const c = i % per, r = Math.floor(i / per), look = (i * 7 + 3) % 10;
      live.push(g(kind === 'rider' ? rider(look) : kind === 'wagon' ? wagonPic() : kind === 'train' ? trainPic() : stationPic(), { id: `${kind}:${i}`, x: LABEL + 4 + (c + 0.5) * cw * z + (kind === 'rider' && c > 4 ? 8 : 0), y: y + 6 + (r + 1) * ch * z - 2, s: z * fit, r: kind === 'rider' ? sway(ctx, i) : 0 }));
    }
    y += h + 6;
  }
  return finish(W, y - 4, [...items, ...live], ['station', 'train', 'wagon', 'rider']);
}
