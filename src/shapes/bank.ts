/** 14. Place bank: ones on the right, every group of three places together, up to billions. Owner: SHAPES. */
import { rider } from '../art';
import { placeIcon, stationPic, trainPic, wagonPic } from './icons';
import { disc, finish, g, hitBox, INK, num, numFit, path, placePale, r2, range, rect, sum, sway, text } from './kit';
import { textW } from './metrics';
import { morph } from './morph';
import { COLOR, placeColor, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 344, GAP = 6;
const PLACES = { ar: ['آحاد', 'عشرات', 'مئات', 'آلاف'], en: ['ones', 'tens', 'hundreds', 'thousands'] } as const;
const GROUPS = { ar: ['آحاد', 'آلاف', 'ملايين', 'مليارات'], en: ['ones', 'thousands', 'millions', 'billions'] } as const;

/** counts after ten small ones became one big, or one big became ten small ones */
export function traded(counts: number[], from: number, to: number): number[] {
  const c = [...counts]; while (c.length <= Math.max(from, to)) c.push(0);
  if (to > from) { c[from]! -= 10; c[to]! += 1; } else { c[from]! -= 1; c[to]! += 10; }
  return c;
}
export function bank(s: ShapeStates['bank'], ctx: ShapeCtx): ShapeOut {
  if (!s.trade || s.trade.p <= 0) return still(s, ctx);
  const after = still({ ...s, counts: traded(s.counts, s.trade.from, s.trade.to) }, ctx), before = still({ ...s, counts: range(after.count.windows!).map((i) => s.counts[i] ?? 0) }, ctx);
  return s.trade.p >= 1 ? after : { ...morph(before, after, s.trade.p), count: before.count };
}
/** left and right edge of every place, ones on the right, a wider space between groups of three */
function columns(P: number): { cw: number; x: (i: number) => number; between: (i: number) => number } {
  const small = P > 4, between = (i: number) => (small && i % 3 === 0 ? 9 : small ? 1 : GAP), cw = (W - 4 - sum(range(P - 1).map((i) => between(i + 1)))) / P;
  return { cw, between, x: (i) => W - 2 - (i + 1) * cw - sum(range(i).map((j) => between(j + 1))) };
}
/** the group words; a word that would touch its neighbour goes one line lower */
function groupNames(P: number, ctx: ShapeCtx): { word: string; x: number; low: boolean }[] {
  const { cw, x } = columns(P); let edge = W + 9, low = true;
  return range(Math.ceil(P / 3)).map((k) => {
    const word = GROUPS[ctx.lang][k]!, wide = textW(word, 20, 'title'), mid = (x(Math.min(P - 1, k * 3 + 2)) + x(k * 3) + cw) / 2, cx = Math.max(wide / 2 + 2, Math.min(W - wide / 2 - 2, mid));
    low = cx + wide / 2 > edge - 8 ? !low : false; edge = cx - wide / 2; return { word, x: cx, low };
  });
}
function still(s: ShapeStates['bank'], ctx: ShapeCtx): ShapeOut {
  const P = s.counts.length, small = P > 4, top = Math.max(0, ...s.counts.map((c, i) => (c ? i : 0))), items: Prim[] = [], live: Prim[] = [];
  const { cw, x, between } = columns(P);
  const head = small ? 26 : 30, body = small ? 118 : 172, foot = 50, names = !!s.names, lanes = small && names ? groupNames(P, ctx) : [], H = 3 + head + body + foot + (lanes.length ? 34 + (lanes.some((l) => l.low) ? 24 : 0) : 0), under = 3 + head + body + foot;
  s.counts.forEach((n, i) => {
    const on = s.glow === i, hit = s.touch ? { hit: `place-${i}`, name: small ? String(i) : PLACES[ctx.lang][i]! } : {}, c = placeColor(i);
    const word = PLACES[ctx.lang][i] ?? '', tw = textW(word, 20, 'title'), fits = names && !small && tw < cw - 8, both = fits && tw + 28 < cw - 8;
    items.push(g([
      rect(1, 1, cw - 2, head + body + foot - 2, small ? 7 : 12, on ? '#FFE08F' : placePale(i), on ? INK : c, on ? 4.5 : 2.5),
      ...(fits ? [text(word, cw / 2 + (both ? 13 : 0), head / 2 + 2, 20, c, 'title')] : []), ...(!fits || both ? [placeIcon(i, both ? cw / 2 - tw / 2 - 3 : cw / 2, head / 2 + 2, Math.min(1.15, cw / 26))] : []),
      rect(small ? 2.5 : 6, head + body + 2, cw - (small ? 5 : 12), foot - 8, small ? 5 : 10, COLOR.white, c, 1.5),
      ...(s.touch ? [hitBox(-between(i + 1) / 2, 0, cw + between(i), head + body + foot)] : []),
    ], { id: `window:${i}`, x: x(i), y: 3, ...hit }));
    if (n || i === 0 || i < top) items.push(g([num(n, 0, 0, numFit(n, cw - (small ? 4 : 16), 36, ctx), ctx, c)], { id: `digit:${i}`, x: x(i) + cw / 2, y: 3 + head + body + 24 }));
    const y0 = 3 + head;
    if (small) {
      const cols = n > 10 ? 3 : 2, pitch = Math.min((cw - 5) / cols, 21), r = pitch * 0.44;
      for (const j of range(n)) live.push(g([disc(0, 0, r, c, INK, r > 6 ? 2 : 1.4), disc(0, 0, r * 0.42, COLOR.white)], { id: `token${i}:${j}`, x: x(i) + cw / 2 + ((j % cols) - (cols - 1) / 2) * pitch, y: y0 + 13 + Math.floor(j / cols) * Math.min(pitch + 2, 22) }));
      return;
    }
    const cols = i === 0 ? 5 : n > 10 ? 4 : 2, w = (cw - 10) / cols, unit = [25, 52, 60, 57][i]!, tall = [35, 32, 34, 50][i]!, z = Math.min(1.1, w / unit, body / (Math.max(i === 0 ? 4 : 5, Math.ceil(n / cols)) * tall));
    for (const j of range(n)) {
      const kind = ['rider', 'wagon', 'train', 'station'][i]!, look = (j * 7 + 3) % 10;
      live.push(g(i === 0 ? rider(look) : i === 1 ? wagonPic() : i === 2 ? trainPic() : stationPic(), { id: `${kind}:${j}`, x: x(i) + 5 + ((j % cols) + 0.5) * w, y: y0 + 2 + (Math.floor(j / cols) + 1) * tall * z, s: z, r: i === 0 ? sway(ctx, j) : 0 }));
    }
  });
  lanes.forEach((l, k) => {
    const x1 = x(Math.min(P - 1, k * 3 + 2)), x2 = x(k * 3) + cw;
    items.push(path(`M${r2(x1 + 2)} ${under + 3}V${under + 8}H${r2(x2 - 2)}V${under + 3}`, 'none', INK, 2.5), text(l.word, l.x, under + 23 + (l.low ? 24 : 0), 20, INK, 'title'));
  });
  const count: Record<string, number> = { windows: P }; s.counts.forEach((_, i) => { const kind = small ? `token${i}` : ['rider', 'wagon', 'train', 'station'][i]!; count[`place${i}`] = live.filter((p) => p.k === 'g' && p.id?.startsWith(`${kind}:`)).length; });
  return finish(W, H + 3, [...items, ...live], [], count);
}
