/** Small parts every shape is built from. Owner: SHAPES. */
import { formatNumber, toDigits } from '../engine/digits';
import { fitSize, textW } from './metrics';
import { COLOR, type FontRole, type Prim, type ShapeCtx, type ShapeOut } from './prims';

export type G = Extract<Prim, { k: 'g' }>;
/** a group may say where it comes from when it appears; only morph() reads it */
export interface Born { born?: readonly [x: number, y: number] }
type More = { o?: number; dash?: number[] };

export const INK = COLOR.ink;
export const PALE = { green: '#DDF0E5', blue: '#DAEAF3', red: '#F7E1DF', sun: '#FFF0C4', sunset: '#FDE1D5', lilac: '#E9E0F2', stone: '#E6DCC8', steel: '#C9D8DF' } as const;
const PLACE_PALE = [PALE.green, PALE.blue, PALE.red] as const;
export const placePale = (place: number): string => PLACE_PALE[place % 3]!;

export const r2 = (v: number): number => Math.round(v * 100) / 100;
export const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
export const sum = (a: readonly number[]): number => a.reduce((x, y) => x + y, 0);
export const range = (n: number): number[] => Array.from({ length: Math.max(0, n) }, (_, i) => i);
const paint = (stroke: string, sw: number) => (stroke ? { stroke, sw } : {});

export const g = (items: Prim[], o: Omit<G, 'k' | 'items'> & Born = {}): G => {
  const out: G & Born = { k: 'g', ...o, items };
  if (out.x !== undefined) out.x = r2(out.x);
  if (out.y !== undefined) out.y = r2(out.y);
  if (out.s !== undefined) out.s = Math.round(out.s * 1000) / 1000;
  return out;
};
export const rect = (x: number, y: number, w: number, h: number, rx: number, fill = 'none', stroke = '', sw = 2.5, more: More = {}): Prim =>
  ({ k: 'rect', x: r2(x), y: r2(y), w: r2(Math.max(0, w)), h: r2(Math.max(0, h)), rx, fill, ...paint(stroke, sw), ...more });
export const disc = (cx: number, cy: number, r: number, fill = 'none', stroke = '', sw = 2.5, more: More = {}): Prim =>
  ({ k: 'circle', cx: r2(cx), cy: r2(cy), r: r2(r), fill, ...paint(stroke, sw), ...(more.o === undefined ? {} : { o: more.o }) });
export const path = (d: string, fill = 'none', stroke = '', sw = 2.5, more: More = {}): Prim => ({ k: 'path', d, fill, ...paint(stroke, sw), ...more });
export const line = (x1: number, y1: number, x2: number, y2: number, stroke: string = INK, sw = 2.5, more: More = {}): Prim =>
  path(`M${r2(x1)} ${r2(y1)}L${r2(x2)} ${r2(y2)}`, 'none', stroke, sw, more);

export const text = (t: string, x: number, y: number, size: number, fill: string = INK, font: FontRole = 'num', anchor: 'start' | 'middle' | 'end' = 'middle'): Prim =>
  ({ k: 'text', x: r2(x), y: r2(y), t, size, font, fill, ...(anchor === 'middle' ? {} : { anchor }), ...(font !== 'num' && /[\u0600-\u06FF]/.test(t) ? { dir: 'rtl' as const } : {}) });

const SIGN: Record<string, string> = { '*': '×', '/': '÷', '-': '−' };
/** right to left a bracket opens to the other side, and so does "smaller than" */
const TURNED: Record<string, string> = { '(': ')', ')': '(', '<': '>', '>': '<' };
/** ASCII digits to the child's digits, long numbers with their separators, signs as they are printed */
export function show(v: string | number, ctx: ShapeCtx): string {
  if (typeof v === 'number') return formatNumber(v, ctx.digits);
  if (v === ',') return ctx.lang === 'ar' ? '،' : ',';
  if (ctx.digits === 'arab' && v in TURNED) return TURNED[v]!;
  return SIGN[v] ?? toDigits(v.replace(/\d{4,}/g, (d) => formatNumber(Number(d), ctx.digits)), ctx.digits);
}
export const ask = (ctx: ShapeCtx): string => (ctx.lang === 'ar' ? '؟' : '?');
/** one number, digit or sign */
export const num = (v: string | number, x: number, y: number, size: number, ctx: ShapeCtx, fill: string = INK): Prim => text(show(v, ctx), x, y, size, fill);
export const numW = (v: string | number, size: number, ctx: ShapeCtx): number => textW(show(v, ctx), size);
/** the biggest size at which a number fits a width */
export const numFit = (v: string | number, max: number, size: number, ctx: ShapeCtx): number => fitSize(show(v, ctx), max, size);
/** "+30" -> ["+","30"] */
export const split = (s: string): string[] => s.match(/\d+|[^\d\s]/g) ?? [];

/** an empty place for a number */
export const slot = (x: number, y: number, w: number, h: number, stroke: string = COLOR.nile): Prim => rect(x, y, w, h, Math.min(12, h / 4), COLOR.white, stroke, 3, { dash: [6, 6] });

export interface Placed { x: number; w: number }
/** a short sum on one line, written in the direction of the child's digits; every token is its own text */
export function row(tokens: readonly string[], cx: number, cy: number, size: number, ctx: ShapeCtx, o: { max?: number; gap?: number; fill?: (i: number) => string } = {}): { items: Prim[]; w: number; size: number; at: Placed[] } {
  const wide = (z: number) => tokens.map((t) => (t === '?' ? z * 1.1 : textW(show(t, ctx), z)));
  const total = (z: number) => sum(wide(z)) + (o.gap ?? 0.26) * z * (tokens.length - 1);
  let z = size; while (o.max && z > 20 && total(z) > o.max) z--;
  const ws = wide(z), w = total(z), at: Placed[] = []; let x = cx - w / 2;
  const order = ctx.digits === 'arab' ? range(tokens.length).reverse() : range(tokens.length);
  for (const i of order) { at[i] = { x: x + ws[i]! / 2, w: ws[i]! }; x += ws[i]! + (o.gap ?? 0.26) * z; }
  const items = tokens.map((t, i) => (t === '?' ? slot(at[i]!.x - ws[i]! / 2, cy - z * 0.58, ws[i]!, z * 1.16) : text(show(t, ctx), at[i]!.x, cy, z, o.fill?.(i) ?? INK)));
  return { items, w, size: z, at };
}

/** glow: sun colour and a thick ink line, so it also shows without colour */
export const halo = (x: number, y: number, w: number, h: number, r = 12): Prim => rect(x, y, w, h, r, COLOR.sun, INK, 3);
export const haloRound = (cx: number, cy: number, r: number): Prim => g([disc(cx, cy, r, COLOR.sun, INK, 3), disc(cx, cy, r * 0.78, COLOR.white)]);
/** the small round arrow of "try again" */
export const again = (x: number, y: number, s = 1): Prim => g([
  disc(0, 0, 10, COLOR.white, COLOR.retry, 2.5),
  path('M4.6 -1.6A4.9 4.9 0 1 0 4.2 2.6', 'none', COLOR.retry, 2.4), path('M5.6 -5.4L5 -1.2L1 -2.2', 'none', COLOR.retry, 2.4),
], { x, y, s });
/** invisible, only to be touched */
export const hitBox = (x: number, y: number, w: number, h: number): Prim => rect(x, y, w, h, 0, COLOR.white, '', 0, { o: 0 });
/** a cloth that hides a part of the picture */
export function curtain(x: number, y: number, w: number, h: number, ctx: ShapeCtx): Prim[] {
  const n = Math.max(2, Math.round(w / 22));
  return [
    rect(x, y, w, h, 8, COLOR.nile, INK, 3),
    ...range(n - 1).map((i) => line(x + ((i + 1) * w) / n, y + 12, x + ((i + 1) * w) / n, y + h - 6, '#2F7BA6', 3)),
    rect(x - 4, y - 4, w + 8, 10, 5, COLOR.sun, INK, 2.5),
    text(ask(ctx), x + w / 2, y + h / 2 + 3, clamp(h * 0.5, 22, 56), COLOR.white),
  ];
}

/** how to put n equal boxes into an area: the arrangement with the biggest scale */
export function pack(n: number, w: number, h: number, maxW: number, maxH: number, gap: number, cap = 10, maxCols = 6): { cols: number; rows: number; s: number } {
  let best = { cols: 1, rows: n, s: 0 };
  for (let cols = 1; cols <= Math.min(maxCols, Math.max(1, n)); cols++) {
    const rows = Math.max(1, Math.ceil(n / cols));
    const s = Math.min(cap, (maxW - (cols - 1) * gap) / (cols * w), (maxH - (rows - 1) * gap) / (rows * h));
    if (s > best.s * 1.02) best = { cols, rows, s };
  }
  return best;
}

/** small idle turn in degrees; 0 in a still picture */
export const sway = (ctx: ShapeCtx, i: number, deg = 1.4): number => (ctx.motion && ctx.time > 0 ? r2(Math.sin(ctx.time / 800 + i * 1.7) * deg) : 0);
export const idle = (ctx: ShapeCtx): number => (ctx.motion ? ctx.time : 0);

/** counts what is really in the drawing: groups whose id starts with "<kind>:" */
export function finish(w: number, h: number, items: Prim[], kinds: readonly string[], more: Record<string, number> = {}): ShapeOut {
  const count: Record<string, number> = {}; for (const k of kinds) count[k] = 0;
  const walk = (list: Prim[]): void => {
    for (const p of list) if (p.k === 'g') { const k = p.id?.slice(0, p.id.indexOf(':')); if (k && k in count) count[k]!++; walk(p.items); }
  };
  walk(items);
  return { w: Math.ceil(w), h: Math.ceil(h), items, count: { ...count, ...more } };
}
