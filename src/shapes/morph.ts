/** Glides between two drawings. The same id is the same thing; people who changed places are matched; ten small ones become one big one. Owner: SHAPES. */
import type { Born, G } from './kit';
import type { Prim, ShapeOut } from './prims';

type Atom = { id: string | null; g: G & Born };
type Draw = (p: number) => Prim[];
const isG = (p: Prim): p is G => p.k === 'g';
const lerp = (a: number, b: number, p: number): number => a + (b - a) * p;
const part = (p: number, from: number, to: number): number => Math.max(0, Math.min(1, (p - from) / (to - from)));
export const ease = (p: number): number => (p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);

/** these hop when they move, pop when they appear, and may take each other's place; everything else slides and fades */
const LIVE = new Set(['rider', 'flower', 'thing', 'pair', 'bead', 'dot', 'wagon', 'train', 'station', 'walker', 'card', 'chunk']);
const kindOf = (id: string): string => id.slice(0, id.indexOf(':'));
const live = (k: string): boolean => LIVE.has(k) || k.startsWith('token');
const BIGGER: Record<string, string> = { rider: 'wagon', wagon: 'train', train: 'station' };
const bigger = (k: string): string | undefined => BIGGER[k] ?? (k.startsWith('token') ? `token${Number(k.slice(5)) + 1}` : undefined);

interface Turn { x: number; y: number; s: number; r: number; o: number }
function onto(t: Turn, x: number, y: number): [number, number] {
  const a = (t.r * Math.PI) / 180, c = Math.cos(a) * t.s, d = Math.sin(a) * t.s; return [t.x + x * c - y * d, t.y + x * d + y * c];
}
function spread(items: Prim[], t: Turn = { x: 0, y: 0, s: 1, r: 0, o: 1 }, out: Atom[] = []): Atom[] {
  for (const it of items) {
    if (!isG(it)) { out.push({ id: null, g: { k: 'g', ...t, items: [it] } }); continue; }
    const [x, y] = onto(t, it.x ?? 0, it.y ?? 0), at: Turn = { x, y, s: t.s * (it.s ?? 1), r: t.r + (it.r ?? 0), o: t.o * (it.o ?? 1) }, born = (it as G & Born).born;
    if (it.id) out.push({ id: it.id, g: { ...it, ...at, ...(born ? { born: onto(t, born[0], born[1]) } : {}) } }); else spread(it.items, at, out);
  }
  return out;
}

const hex = (c: string | undefined): [number, number, number] | null => (c && /^#[0-9a-f]{6}$/i.test(c) ? [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)] : null);
function colour(a: string | undefined, b: string | undefined): (p: number) => string | undefined {
  const x = hex(a), y = hex(b); if (a === b || !x || !y) return (p) => (p < 0.5 ? a : b);
  return (p) => `#${x.map((v, i) => Math.round(lerp(v, y[i]!, p)).toString(16).padStart(2, '0')).join('')}`;
}
const NUMBER = /-?\d*\.?\d+/g;
function paths(a: string, b: string): ((p: number) => string) | null {
  if (a === b) return () => b;
  const x = a.match(NUMBER), y = b.match(NUMBER); if (!x || !y || x.length !== y.length || a.replace(NUMBER, '#').replace(/[\s,]+/g, '') !== b.replace(NUMBER, '#').replace(/[\s,]+/g, '')) return null;
  const cut = b.split(NUMBER); return (p) => cut.map((s, i) => s + (i < y.length ? ` ${Math.round(lerp(Number(x[i]), Number(y[i]), p) * 100) / 100}` : '')).join('');
}
function equal(a: Prim, b: Prim): boolean {
  if (a === b) return true; if (a.k !== b.k) return false;
  const x = a as unknown as Record<string, unknown>, y = b as unknown as Record<string, unknown>, keys = Object.keys(x); if (keys.length !== Object.keys(y).length) return false;
  return keys.every((k) => x[k] === y[k] || (k === 'items' ? (x.items as Prim[]).length === (y.items as Prim[]).length && (x.items as Prim[]).every((q, i) => equal(q, (y.items as Prim[])[i]!)) : Array.isArray(x[k]) && String(x[k]) === String(y[k])));
}
const hasText = (l: Prim[]): boolean => l.some((p) => p.k === 'text' || (p.k === 'g' && hasText(p.items)));
/** the old one stays until the new one covers it, so nothing blinks; digits change one after the other, never on top of each other */
function swap(a: Prim[], b: Prim[]): Draw {
  const words = hasText(a) || hasText(b);
  return (p) => (words ? [{ k: 'g', o: 1 - part(p, 0.28, 0.5), items: a }, { k: 'g', o: part(p, 0.46, 0.68), items: b }] : [{ k: 'g', o: 1 - part(p, 0.6, 0.75), items: a }, { k: 'g', o: part(p, 0.35, 0.6), items: b }]);
}
/** turns the inside of one thing into the inside of the other */
function inside(a: Prim[], b: Prim[]): Draw {
  if (a.length !== b.length || a.some((p, i) => p.k !== b[i]!.k)) return swap(a, b);
  const each = a.map((m, i): Draw => {
    const n = b[i]!; if (equal(m, n)) return () => [n];
    if (m.k === 'g' && n.k === 'g') { const kids = inside(m.items, n.items); return (p) => [{ ...n, x: lerp(m.x ?? 0, n.x ?? 0, p), y: lerp(m.y ?? 0, n.y ?? 0, p), s: lerp(m.s ?? 1, n.s ?? 1, p), r: lerp(m.r ?? 0, n.r ?? 0, p), o: lerp(m.o ?? 1, n.o ?? 1, p), items: kids(p) }]; }
    if (m.k === 'text' && n.k === 'text' && m.t !== n.t) return swap([m], [n]);
    const way = m.k === 'path' && n.k === 'path' ? paths(m.d, n.d) : null; if (m.k === 'path' && !way) return swap([m], [n]);
    const x = m as unknown as Record<string, unknown>, y = n as unknown as Record<string, unknown>, fill = colour(x.fill as string, y.fill as string), stroke = colour((x.stroke ?? y.stroke) as string, (y.stroke ?? x.stroke) as string);
    const nums = Object.keys(y).filter((k) => typeof y[k] === 'number' || typeof x[k] === 'number');
    return (p) => {
      const out: Record<string, unknown> = { ...y, fill: fill(p) }; for (const k of nums) out[k] = lerp((x[k] ?? (k === 'o' ? 1 : k === 'sw' ? 0 : y[k])) as number, (y[k] ?? (k === 'o' ? 1 : k === 'sw' ? 0 : x[k])) as number, p);
      if (x.stroke || y.stroke) { out.stroke = stroke(p); if (!x.stroke) out.sw = lerp(0, (y.sw as number) ?? 1, p); else if (!y.stroke) out.sw = lerp((x.sw as number) ?? 1, 0, p); }
      if (way) out.d = way(p); return [out as unknown as Prim];
    };
  });
  return (p) => each.flatMap((d) => d(p));
}

function travel(m: G, n: G & Born, delay: number, span: number, moves: boolean): Draw {
  const kids = inside(m.items, n.items), far = Math.hypot(n.x! - m.x!, n.y! - m.y!), hop = moves ? Math.min(26, far * 0.16) : 0;
  return (q) => { const p = part(q, delay, delay + span); return [{ ...n, x: lerp(m.x!, n.x!, p), y: lerp(m.y!, n.y!, p) - Math.sin(p * Math.PI) * hop, s: lerp(m.s!, n.s!, p), r: lerp(m.r!, n.r!, p), o: lerp(m.o!, n.o!, p), items: kids(p) }]; };
}
/** rows and columns that turn by a quarter go round together, so no two of them meet on the way */
function quarter(pairs: { m: G; n: G }[]): ((m: G, p: number) => { x: number; y: number }) | null {
  if (pairs.length < 3) return null;
  const mid = (k: 'm' | 'n', c: 'x' | 'y') => pairs.reduce((s, q) => s + q[k][c]!, 0) / pairs.length, ax = mid('m', 'x'), ay = mid('m', 'y'), bx = mid('n', 'x'), by = mid('n', 'y');
  const far = pairs.reduce((s, q) => (Math.hypot(q.m.x! - ax, q.m.y! - ay) > Math.hypot(s.m.x! - ax, s.m.y! - ay) ? q : s)), k = Math.hypot(far.n.x! - bx, far.n.y! - by) / Math.max(1e-6, Math.hypot(far.m.x! - ax, far.m.y! - ay));
  for (const d of [1, -1]) if (pairs.every((q) => Math.hypot(q.n.x! - bx + d * k * (q.m.y! - ay), q.n.y! - by - d * k * (q.m.x! - ax)) < 2 + k)) return (m, p) => {
    const t = (d * p * Math.PI) / 2, s = lerp(1, k, p), x = (m.x! - ax) * s, y = (m.y! - ay) * s; return { x: lerp(ax, bx, p) + x * Math.cos(t) - y * Math.sin(t), y: lerp(ay, by, p) + x * Math.sin(t) + y * Math.cos(t) };
  };
  return null;
}
function build(a: ShapeOut, b: ShapeOut): Draw {
  const A = spread(a.items), B = spread(b.items), byId = new Map(A.filter((m) => m.id).map((m) => [m.id!, m])), mate = new Map<Atom, Atom>();
  for (const n of B) { const m = n.id && byId.get(n.id); if (m) mate.set(n, m); }
  const still = A.filter((m) => !m.id); for (const n of B) if (!n.id) { const i = still.findIndex((m) => equal(m.g, n.g)); if (i >= 0) mate.set(n, still.splice(i, 1)[0]!); }
  let used = new Set(mate.values());
  const lone = (list: Atom[], taken: (x: Atom) => boolean) => { const o = new Map<string, Atom[]>(); for (const x of list) if (x.id && !taken(x) && live(kindOf(x.id))) { const k = kindOf(x.id); (o.get(k) ?? o.set(k, []).get(k)!).push(x); } return o; };
  let gone = lone(A, (m) => used.has(m)), fresh = lone(B, (n) => mate.has(n));
  for (const [k, ns] of fresh) { const ms = gone.get(k); if (ms) ns.slice(0, ms.length).forEach((n, i) => mate.set(n, ms[i]!)); }
  used = new Set(mate.values()); gone = lone(A, (m) => used.has(m)); fresh = lone(B, (n) => mate.has(n));
  const from = new Map<Atom, G>(), to = new Map<Atom, G>();
  for (const [k, ns] of fresh) { const big = gone.get(bigger(k) ?? ''); if (big) ns.slice(0, big.length * 10).forEach((n, i) => from.set(n, big[Math.floor(i / 10)]!.g)); }
  for (const [k, ms] of gone) { const big = fresh.get(bigger(k) ?? ''); if (big) ms.slice(0, big.length * 10).forEach((m, i) => to.set(m, big[Math.floor(i / 10)]!.g)); }

  // walkers that go different ways start one after the other
  const ways = B.filter((n) => mate.has(n) && n.id && live(kindOf(n.id))).map((n) => { const m = mate.get(n)!.g; return { n, x: Math.round((n.g.x! - m.x!) / 12), y: Math.round((n.g.y! - m.y!) / 12) }; }).filter((v) => Math.abs(v.x) + Math.abs(v.y) > 3);
  const mixed = ways.length > 1 && ways.length <= 12 && ways.some((v) => v.x !== ways[0]!.x || v.y !== ways[0]!.y), wait = mixed ? Math.min(0.34, 0.06 * (ways.length - 1)) : 0;
  const delay = new Map(ways.map((v, i) => [v.n, mixed ? (wait * i) / (ways.length - 1) : 0]));

  const dots = B.filter((n) => mate.has(n) && n.id && kindOf(n.id) === 'dot'), round = quarter(dots.map((n) => ({ m: mate.get(n)!.g, n: n.g })));

  const leave = (m: Atom): Draw => {
    const k = m.id ? kindOf(m.id) : '', goal = to.get(m), words = hasText(m.g.items);
    if (goal) return (p) => { const q = part(p, 0, 0.8); return [{ ...m.g, x: lerp(m.g.x!, goal.x!, q), y: lerp(m.g.y!, goal.y! - 12 * goal.s!, q), s: m.g.s! * lerp(1, 0.4, q), o: m.g.o! * (1 - part(p, 0.7, 0.9)) }]; };
    if (live(k)) return (p) => [{ ...m.g, s: m.g.s! * lerp(1, 0.8, part(p, 0, 0.6)), o: m.g.o! * (1 - part(p, 0, 0.6)) }];
    return words ? (p) => [{ ...m.g, o: m.g.o! * (1 - part(p, 0, 0.45)) }] : (p) => [{ ...m.g, o: m.g.o! * (1 - part(p, 0.4, 0.9)) }];
  };
  const enter = (n: Atom): Draw => {
    const k = n.id ? kindOf(n.id) : '', big = from.get(n), born = n.g.born, words = hasText(n.g.items);
    if (big || born) { const [x, y, s] = big ? [big.x!, big.y! - 12 * big.s!, 0.4] : [born![0], born![1], 1]; return (p) => { const q = part(p, 0.1, 1); return [{ ...n.g, x: lerp(x, n.g.x!, q), y: lerp(y, n.g.y!, q), s: n.g.s! * lerp(s, 1, q), o: n.g.o! * part(p, 0.08, 0.35) }]; }; }
    if (live(k)) { const late = to.size ? 0.6 : 0.25; return (p) => { const q = part(p, late, 1); return [{ ...n.g, s: n.g.s! * lerp(0.55, 1, q), o: n.g.o! * part(p, late, late + 0.3) }]; }; }
    return words ? (p) => [{ ...n.g, o: n.g.o! * part(p, 0.45, 0.95) }] : (p) => [{ ...n.g, o: n.g.o! * part(p, 0.1, 0.6) }];
  };
  const place = new Map(B.filter((n) => mate.has(n)).map((n) => [mate.get(n)!, B.indexOf(n)])), after = new Map<number, Draw[]>(); let anchor = -1;
  for (const m of A) { const i = place.get(m); if (i !== undefined) anchor = i; else (after.get(anchor) ?? after.set(anchor, []).get(anchor)!).push(leave(m)); }
  const order: Draw[] = [...(after.get(-1) ?? [])];
  B.forEach((n, i) => {
    const m = mate.get(n), mv = !!n.id && live(kindOf(n.id));
    const turning = m && round && dots.includes(n) ? travel(m.g, n.g, 0, 1, false) : null;
    order.push(!m ? enter(n) : turning ? (p) => turning(p).map((g) => ({ ...(g as G), ...round!(m.g, p) })) : equal(m.g, n.g) ? () => [n.g] : travel(m.g, n.g, delay.get(n) ?? 0, 1 - (delay.has(n) ? wait : 0), mv && kindOf(n.id!) !== 'card'));
    for (const d of after.get(i) ?? []) order.push(d);
  });
  return (p) => order.flatMap((d) => d(p));
}

const plans = new WeakMap<ShapeOut, WeakMap<ShapeOut, Draw>>();
/** p 0..1, already eased by the caller if wanted */
export function morph(a: ShapeOut, b: ShapeOut, p: number): ShapeOut {
  if (p <= 0) return a;
  if (p >= 1) return b;
  let known = plans.get(a); if (!known) plans.set(a, (known = new WeakMap()));
  let draw = known.get(b); if (!draw) known.set(b, (draw = build(a, b)));
  return { w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p), count: b.count, items: draw(p) };
}
