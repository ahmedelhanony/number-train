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
  // a long sum goes on in the next line, which starts with a sign; at most three lines
  const wrap = (z: number): number[][] => { const out: number[][] = [[]]; for (const i of range(t.length)) { let end = i + 1; while (end < t.length && !op(end) && t[end] !== '=') end++; const line = out[out.length - 1]!; if (line.length && (op(i) || t[i] === '=') && total([...line, ...range(end - i).map((k) => k + i)], z) > MAX - 8) out.push([i]); else line.push(i); } return out; };
  let lines = [range(t.length)], z = 64;
  for (const [most, from, least] of [[1, 64, 32], [2, 48, 26], [3, 36, 20], [9, 26, 20]] as const) {
    for (z = from; z > 20; z--) if (wrap(z).length <= most && wrap(z).every((l) => total(l, z) <= MAX - 8)) break;
    lines = wrap(z); if (z >= least && lines.length <= most && lines.every((l) => total(l, z) <= MAX - 8)) break;
  }
  const lh = Math.max(z * 1.36, s.touch ? 56 : 0), w = Math.max(...lines.map((l) => total(l, z))) + 12, items: Prim[] = [];
  lines.forEach((list, li) => {
    // the first token stands on the right with ١٢٣; the order of the parts stays the order of reading
    let done = 0; const y = lh * (li + 0.5), all = total(list, z), left = (w - all) / 2;
    for (const i of list) {
      const tw = wide(i, z), from = left + done + tw / 2, cx = ctx.digits === 'arab' ? w - from : from, box = [-tw / 2 - 4, -z * 0.6, tw + 8, z * 1.2] as const; done += tw + gap(z);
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
