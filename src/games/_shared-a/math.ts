/** Reading the sums of a question, for the games of group A. */
export function evaluate(tokens: string[]): number | null {
  const list = [...tokens];
  for (let close = list.indexOf(')'); close >= 0; close = list.indexOf(')')) {
    const open = list.lastIndexOf('(', close), inner = evaluate(list.slice(open + 1, close));
    if (open < 0 || inner === null) return null;
    list.splice(open, close - open + 1, String(inner));
  }
  if (!list.length || list.some((x, i) => (i % 2 ? !/^[+\-*/]$/.test(x) : !/^\d+$/.test(x)))) return null;
  for (let i = 1; i < list.length - 1; ) {
    if (list[i] === '*' || list[i] === '/') list.splice(i - 1, 3, String(list[i] === '*' ? +list[i - 1]! * +list[i + 1]! : +list[i - 1]! / +list[i + 1]!)); else i += 2;
  }
  let sum = +list[0]!;
  for (let i = 1; i < list.length; i += 2) sum += (list[i] === '-' ? -1 : 1) * +list[i + 1]!;
  return sum;
}
/** A sum with one "?" that grows or shrinks one by one: value of its side = base + sign * ?, and it must reach target. */
export function frame(tokens: string[] | undefined): { base: number; sign: 1 | -1; target: number; left: boolean } | null {
  if (!tokens) return null;
  const eq = tokens.indexOf('='); if (eq < 0) return null;
  const a = tokens.slice(0, eq), b = tokens.slice(eq + 1), left = a.includes('?'), mine = left ? a : b, other = left ? b : a;
  if (mine.filter((x) => x === '?').length !== 1) return null;
  const at = (v: number) => evaluate(mine.map((x) => (x === '?' ? String(v) : x)));
  const base = at(0), one = at(1), target = evaluate(other);
  if (base === null || one === null || target === null || Math.abs(one - base) !== 1) return null;
  return { base, sign: one > base ? 1 : -1, target, left };
}
/** "8+5" → [8, '+', 5]; longer or other prompts → null */
export function binary(prompt: string): { a: number; op: '+' | '-' | '*' | '/'; b: number } | null {
  const m = /^(\d+)([+\-*/])(\d+)$/.exec(prompt);
  return m ? { a: +m[1]!, op: m[2] as '+', b: +m[3]! } : null;
}
/** the same order every time for the same question */
export function mix<T>(list: T[], seed: string): T[] {
  let h = 7; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [out[i], out[j]] = [out[j]!, out[i]!]; }
  return out;
}
