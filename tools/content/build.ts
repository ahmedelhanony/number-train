/** Merges src/content/lessons/*.json into one file per world, in curriculum order. */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { lessonList, secrets } from '../../src/content/index.ts';
import { worldOf, type Lesson, type World } from '../../src/types.ts';

const dir = new URL('../../src/content/', import.meta.url);
const ids = [...lessonList.map((l) => l.id), ...secrets.map((s) => s.id)];
const out: Record<World, Lesson[]> = { garden: [], 'add-subtract': [], multiply: [], divide: [], secret: [] };
for (const id of ids) { const f = new URL(`lessons/${id}.json`, dir); if (existsSync(f)) out[worldOf(id)].push(JSON.parse(readFileSync(f, 'utf8')) as Lesson); }
const extra = readdirSync(new URL('lessons/', dir)).filter((f) => f.endsWith('.json') && !ids.includes(f.slice(0, -5)));
if (extra.length) throw new Error(`Lesson files that are not in the curriculum: ${extra.join(', ')}`);
for (const [w, list] of Object.entries(out)) writeFileSync(new URL(`world-${w}.json`, dir), JSON.stringify(list));
console.log(Object.entries(out).map(([w, l]) => `${w} ${l.length}`).join(' | '), `of ${ids.length}`);
