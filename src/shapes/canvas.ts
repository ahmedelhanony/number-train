/** Paints the same drawing items on a 2D canvas, in Node for the films. Owner: SHAPES. */
import { DROP } from './metrics';
import type { FontRole, Prim } from './prims';

/** the part of CanvasRenderingContext2D used here, so the browser and @napi-rs/canvas both fit */
export interface Ctx2D {
  save(): void; restore(): void; translate(x: number, y: number): void; rotate(a: number): void; scale(x: number, y: number): void;
  beginPath(): void; roundRect(x: number, y: number, w: number, h: number, r: number): void; arc(x: number, y: number, r: number, a: number, b: number): void;
  ellipse(x: number, y: number, rx: number, ry: number, rot: number, a: number, b: number): void;
  fill(p?: any): void; stroke(p?: any): void; fillText(t: string, x: number, y: number): void; setLineDash(d: number[]): void;
  fillStyle: any; strokeStyle: any; lineWidth: number; globalAlpha: number; font: string; textAlign: any; textBaseline: any; direction: any; lineCap: any; lineJoin: any;
}
/** register the Arabic and the Latin file of each family under the same name: src/fonts/baloo-bhaijaan-2-*-700.ttf and cairo-*-600.ttf */
export const CANVAS_FONT: Record<FontRole, string> = { num: 'NT Num', title: 'NT Num', body: 'NT Body' };
export type MakePath = (d: string) => unknown;

export function paint(c: Ctx2D, items: Prim[], path: MakePath): void {
  for (const p of items) {
    c.save();
    if ('o' in p && p.o !== undefined) c.globalAlpha *= Math.max(0, Math.min(1, p.o));
    if (p.k === 'g') {
      if (p.x || p.y) c.translate(p.x ?? 0, p.y ?? 0);
      if (p.r) c.rotate((p.r * Math.PI) / 180);
      if (p.s !== undefined && p.s !== 1) c.scale(p.s, p.s);
      if (c.globalAlpha > 0.004) paint(c, p.items, path);
    } else if (p.k === 'text') {
      c.font = `${p.weight ?? (p.font === 'body' ? 600 : 700)} ${p.size}px "${CANVAS_FONT[p.font]}"`;
      c.textAlign = p.anchor === 'start' ? (p.dir === 'rtl' ? 'right' : 'left') : p.anchor === 'end' ? (p.dir === 'rtl' ? 'left' : 'right') : 'center';
      c.textBaseline = 'alphabetic'; c.direction = p.dir ?? 'ltr'; c.fillStyle = p.fill ?? '#12304A';
      c.fillText(p.t, p.x, p.y + DROP[p.font] * p.size);
    } else {
      c.lineCap = p.k === 'path' ? (p.cap ?? 'round') : 'butt'; c.lineJoin = p.k === 'path' ? (p.join ?? 'round') : 'miter';
      if ('dash' in p && p.dash) c.setLineDash(p.dash);
      let shape: unknown;
      if (p.k === 'path') shape = path(p.d);
      else {
        c.beginPath();
        if (p.k === 'rect') c.roundRect(p.x, p.y, Math.max(0, p.w), Math.max(0, p.h), Math.min(p.rx ?? 0, p.w / 2, p.h / 2));
        else if (p.k === 'circle') c.arc(p.cx, p.cy, Math.max(0, p.r), 0, Math.PI * 2);
        else c.ellipse(p.cx, p.cy, Math.max(0, p.rx), Math.max(0, p.ry), ((p.r ?? 0) * Math.PI) / 180, 0, Math.PI * 2);
      }
      if (p.fill && p.fill !== 'none') { c.fillStyle = p.fill; if (shape) c.fill(shape); else c.fill(); }
      if (p.stroke && p.sw !== 0) { c.strokeStyle = p.stroke; c.lineWidth = p.sw ?? 1; if (shape) c.stroke(shape); else c.stroke(); }
    }
    c.restore();
  }
}
