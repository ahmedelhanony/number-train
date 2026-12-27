/** 22. Long division: quotient on top, divisor on the left, the same in every variant. Owner: SHAPES. */
import { longDivisionCells, type DivCell } from './cells';
import { again, clamp, finish, g, halo, hitBox, INK, line, num, numW, path, rect } from './kit';
import { placeIcon } from './icons';
import { COLOR, placeColor, type Prim, type ShapeCtx, type ShapeOut } from './prims';
import type { ShapeStates } from './states';

const W = 340, ICONS = 24;

export function longdiv(s: ShapeStates['longdiv'], ctx: ShapeCtx): ShapeOut {
  const digits = String(s.dividend), n = digits.length, cells = longDivisionCells(s.dividend, s.divisor, s.rounds);
  // a round that writes a product gets two new lines; a digit comes down to the last line
  const lines: number[] = []; let last = 1; s.rounds.forEach((r, i) => { lines.push(last); if (r.digit || !i) last += 2; });
  const rh = clamp((376 - ICONS) / (last + 1), 24, 44), dz = Math.min(36, rh * 0.94);
  const side = numW(s.divisor, dz, ctx) + 24, cw = clamp((W - side - 14) / n, 24, 46), z = Math.min(dz, cw * 0.98), w = side + 14 + n * cw + 6;
  const x = (c: number) => side + 14 + cw * (c + 0.5), y = (r: number) => ICONS + rh * (r + 0.5), color = (c: number) => placeColor(n - 1 - c);
  const rowOf = (c: DivCell) => ({ q: 0, d: lines[c.round]!, p: lines[c.round]! + 1, l: lines[c.round]! + 2 })[c.id[0] as 'q' | 'd' | 'p' | 'l'];
  const items: Prim[] = [];
  for (let c = 0; c < n; c++) items.push(placeIcon(n - 1 - c, x(c), ICONS / 2, Math.min(1, cw / 24)));
  items.push(g([path(`M${side - 2} ${ICONS + rh * 2 - 2}C${side + 9} ${ICONS + rh * 1.72} ${side + 9} ${ICONS + rh * 1.3} ${side - 2} ${ICONS + rh + 1}H${w - 3}`, 'none', INK, 3.5)], { id: 'bracket:0' }));
  if (s.glow === 'divisor') items.push(g([halo(2, y(1) - rh * 0.48, side - 8, rh * 0.96, 10)], { id: 'glow:divisor' }));
  items.push(g([num(s.divisor, 0, 0, dz, ctx), ...(s.touch ? [hitBox(-side / 2, -rh / 2, side, rh)] : [])], { id: 'divisor:0', x: side / 2 - 2, y: y(1), ...(s.touch ? { hit: 'divisor' } : {}) }));
  const cellAt = (id: string, cx: number, cy: number, inner: Prim[], born?: [number, number]): void => {
    if (s.glow === id) items.push(g([halo(-cw / 2 + 0.5, -rh / 2 + 1, cw - 1, rh - 2, 9)], { id: `glow:${id}`, x: cx, y: cy }));
    items.push(g([...inner, ...(s.touch ? [hitBox(-cw / 2, -rh / 2, cw, rh)] : [])], { id: `cell:${id}`, x: cx, y: cy, ...(s.touch ? { hit: id } : {}), ...(born ? { born } : {}) }));
  };
  [...digits].forEach((d, c) => cellAt(`n${c}`, x(c), y(1), [num(d, 0, 0, z, ctx, color(c))]));
  cells.forEach((c, i) => {
    const wrong = s.wrong?.cell === c.id, written = i < s.shown || wrong;
    if (!written && !s.touch && s.glow !== c.id) return;
    const hint = s.glow === c.id && !wrong && !written;
    const inner = written ? [num(wrong ? s.wrong!.digit : c.digit, 0, 0, z, ctx, wrong ? COLOR.retry : color(c.col)), ...(wrong ? [again(cw / 2 - 4, -rh / 2 + 5, 0.8)] : [])]
      : [rect(-cw / 2 + 3, -rh / 2 + 3, cw - 6, rh - 6, 7, COLOR.white, hint ? INK : COLOR.line, hint ? 3 : 2, { dash: [5, 5] })];
    if (wrong) items.push(rect(x(c.col) - cw / 2 + 1, y(rowOf(c)) - rh / 2 + 1, cw - 2, rh - 2, 8, '#F6E9DD', COLOR.retry, 2.5));
    cellAt(c.id, x(c.col), y(rowOf(c)), inner, c.step === 'bring-down' ? [x(c.col), y(1)] : undefined); // it falls from the dividend
  });
  s.rounds.forEach((r, i) => {
    const mine = cells.filter((c) => c.round === i && c.step === 'multiply'), end = mine[mine.length - 1]; if (!end || cells.indexOf(end) >= s.shown) return;
    const from = Math.min(mine[0]!.col, end.col - String(r.partial).length + 1);
    const yy = y(rowOf(end));
    items.push(g([line(x(from) - cw * 0.98, yy, x(from) - cw * 0.62, yy, INK, 3), line(x(from) - cw * 0.5, yy + rh / 2, x(end.col) + cw * 0.5, yy + rh / 2, INK, 2.5)], { id: `take:${i}` }));
  });
  const now = cells[s.shown - 1];
  if (now?.step === 'bring-down' && rowOf(now) > 1) items.push(g([line(x(now.col), y(1) + rh * 0.5, x(now.col), y(rowOf(now)) - rh * 0.6, COLOR.line, 2.5, { dash: [3, 6] })], { id: 'down:0' }));
  const written = cells.filter((c, i) => i < s.shown || s.wrong?.cell === c.id).length;
  return finish(w, ICONS + rh * (last + 1) + 4, items, [], { cell: written, digit: n });
}
