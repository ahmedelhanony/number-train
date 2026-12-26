/** One line of sum. Right to left with ١٢٣, left to right with 123. Owner: SHAPES. */
import { disc, finish, g, halo, hitBox, INK, range, rect, show, slot, sum, text } from './kit';
import { textW } from './metrics';
import { COLOR, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const MAX = 344, OPS = new Set(['+', '-', '−', '*', '×', '/', '÷']);

export function equation(s: ShapeStates['equation'], ctx: ShapeCtx): ShapeOut {
  const t = s.tokens, op = (i: number) => OPS.has(t[i]!) && i > 0;
  const wide = (i: number, z: number) => (t[i] === '?' ? z * 1.15 : Math.max(textW(show(t[i]!, ctx), z), s.touch && op(i) ? Math.max(z, 46) : 0));
  const gap = (z: number) => z * 0.22, total = (list: number[], z: number) => sum(list.map((i) => wide(i, z))) + gap(z) * (list.length - 1);
  const fit = (lines: number[][], from: number) => { let z = from; while (z > 20 && lines.some((l) => total(l, z) > MAX - 8)) z--; return z; };
  let lines = [range(t.length)], z = fit(lines, 64);
  if (z < 32 && t.length > 4) {
    const cuts = range(t.length).filter((i) => i > 0 && (t[i] === '=' || op(i))), ends = cuts.filter((i) => t[i] === '=');
    const mid = (ends.length ? ends : cuts).reduce((a, b) => (Math.abs(b - t.length / 2) < Math.abs(a - t.length / 2) ? b : a), cuts[0] ?? 1);
    lines = [range(mid), range(t.length - mid).map((i) => i + mid)]; z = fit(lines, 48);
  }
  const lh = Math.max(z * 1.36, s.touch ? 56 : 0), w = Math.max(...lines.map((l) => total(l, z))) + 12, items: Prim[] = [];
  lines.forEach((list, li) => {
    let x = (w - total(list, z)) / 2; const y = lh * (li + 0.5);
    for (const i of ctx.digits === 'arab' ? [...list].reverse() : list) {
      const tw = wide(i, z), cx = x + tw / 2, box = [-tw / 2 - 4, -z * 0.6, tw + 8, z * 1.2] as const; x += tw + gap(z);
      const touch = s.touch && (op(i) || t[i] === '?');
      if (s.glow?.includes(i)) items.push(g([halo(...box, 12)], { id: `glow:${i}`, x: cx, y }));
      const inside = s.hidden?.includes(i) ? [rect(-tw / 2, -z * 0.5, tw, z, 10, COLOR.nile, INK, 2.5)]
        : t[i] === '?' ? [slot(-tw / 2, -z * 0.56, tw, z * 1.12)]
          : [...(s.touch && op(i) ? [disc(0, 0, Math.min(tw / 2, lh / 2 - 2), COLOR.white, COLOR.nile, 3)] : []), text(show(t[i]!, ctx), 0, 0, z)];
      items.push(g([...inside, ...(touch ? [hitBox(-Math.max(tw, 46) / 2, -Math.max(lh, 48) / 2, Math.max(tw, 46), Math.max(lh, 48))] : [])],
        { id: `tok:${i}`, x: cx, y, ...(touch ? { hit: `${t[i] === '?' ? 'slot' : 'op'}-${i}`, name: show(t[i]!, ctx) } : {}) }));
    }
  });
  return finish(w, lh * lines.length, items, ['tok']);
}
