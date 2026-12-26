/** Glides between two drawings: groups with the same id travel, the rest fades. Owner: SHAPES. */
import type { Prim, ShapeOut } from './prims';

type G = Extract<Prim, { k: 'g' }>;
const isG = (p: Prim): p is G => p.k === 'g';
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const ease = (p: number): number => (p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);

function flat(items: Prim[], x = 0, y = 0, s = 1, out = new Map<string, G>()): Map<string, G> {
  for (const it of items) {
    if (!isG(it)) continue;
    const gx = x + (it.x ?? 0) * s, gy = y + (it.y ?? 0) * s, gs = s * (it.s ?? 1);
    if (it.id) out.set(it.id, { ...it, x: gx, y: gy, s: gs });
    else flat(it.items, gx, gy, gs, out);
  }
  return out;
}
function without(items: Prim[], ids: Set<string>): Prim[] {
  return items.flatMap((it): Prim[] => (!isG(it) ? [it] : it.id && ids.has(it.id) ? [] : [{ ...it, items: without(it.items, ids) }]));
}

/** p 0..1, already eased by the caller if wanted */
export function morph(a: ShapeOut, b: ShapeOut, p: number): ShapeOut {
  if (p <= 0) return a;
  if (p >= 1) return b;
  const fa = flat(a.items), fb = flat(b.items);
  const shared = new Set([...fa.keys()].filter((k) => fb.has(k)));
  const w = lerp(a.w, b.w, p), h = lerp(a.h, b.h, p);
  const moving: Prim[] = [...shared].map((id) => {
    const m = fa.get(id)!, n = fb.get(id)!;
    return { ...n, x: lerp(m.x!, n.x!, p), y: lerp(m.y!, n.y!, p) - Math.sin(p * Math.PI) * Math.min(24, Math.hypot(n.x! - m.x!, n.y! - m.y!) * 0.15), s: lerp(m.s!, n.s!, p), r: lerp(m.r ?? 0, n.r ?? 0, p), o: lerp(m.o ?? 1, n.o ?? 1, p) };
  });
  return {
    w, h, count: b.count,
    items: [
      { k: 'g', o: 1 - p, items: without(a.items, shared) },
      { k: 'g', o: p, items: without(b.items, shared) },
      ...moving,
    ],
  };
}
