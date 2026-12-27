/** Reads every stage file of src/content/lessons and gives the full lessons in curriculum order. */
import { readdirSync } from 'node:fs';
import { lessonList, secrets } from '../../src/content/index.ts';
import type { Lesson } from '../../src/types.ts';

export const ALL_IDS = [...lessonList.map((l) => l.id), ...secrets.map((s) => s.id)];
const dir = new URL('../../src/content/lessons/', import.meta.url);
export async function readLessons(): Promise<Lesson[]> {
  const files = readdirSync(dir).filter((f) => f.endsWith('.ts') && f !== 'draft.ts'), out: Lesson[] = [];
  for (const f of files) { const m = (await import(new URL(f, dir).href)) as { default?: Lesson[] }; if (!Array.isArray(m.default)) throw new Error(`${f} needs "export default stage(...)"`); out.push(...m.default); }
  const twice = out.filter((l, i) => out.findIndex((x) => x.id === l.id) !== i); if (twice.length) throw new Error(`Written twice: ${twice.map((l) => l.id).join(', ')}`);
  return out.sort((x, y) => ALL_IDS.indexOf(x.id) - ALL_IDS.indexOf(y.id));
}
