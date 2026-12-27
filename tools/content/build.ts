/** Fills the compact stage files of src/content/lessons and writes one file per world for the app, in curriculum order. Run: npm run content */
import { writeFileSync } from 'node:fs';
import type { Lesson, World } from '../../src/types.ts';
import { ALL_IDS, readLessons } from './lessons.ts';

const out: Record<World, Lesson[]> = { garden: [], 'add-subtract': [], multiply: [], divide: [], secret: [] };
for (const l of await readLessons()) out[l.world].push(l);
for (const [w, list] of Object.entries(out)) writeFileSync(new URL(`../../src/content/world-${w}.json`, import.meta.url), JSON.stringify(list));
console.log(Object.entries(out).map(([w, l]) => `${w} ${l.length}`).join(' | '), `of ${ALL_IDS.length}`);
