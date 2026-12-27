/** One line per lesson: is the file complete? npx tsx tools/content/check.ts [a-3 | a-3-3]   Ends with 1 when something is missing. */
import { readFileSync } from 'node:fs';
import { hasLine, VOICE_FILES } from '../../src/content/voice/index.ts';
import { games, lessonInfo, secrets } from '../../src/content/index.ts';
import { SUPPORT } from '../../src/games/support.ts';
import { GENERATORS, TYPE_INFO, typesFor } from '../../src/engine/generators/index.ts';
import type { Lesson, StageId } from '../../src/types.ts';
import { ALL_IDS, readLessons } from './lessons.ts';

const only = process.argv[2], terms = Object.keys(JSON.parse(readFileSync(new URL('../../src/content/terms.json', import.meta.url), 'utf8')) as object), gameIds = new Set<string>(games.map((g) => g.id));
const lessons = (await readLessons()).filter((l) => !only || l.id === only || l.stage === only), stories = (l: Lesson) => (l.gen.args?.stories as { n: number; op: string; text: { ar: string; en: string } }[] | undefined) ?? [];
function faults(l: Lesson): string[] {
  const out: string[] = [], garden = l.world === 'garden', secret = l.world === 'secret', bad = (ok: unknown, what: string) => { if (!ok) out.push(what); };
  const info = secret ? secrets.find((s) => s.id === l.id)! : lessonInfo(l.id); bad(info.title.ar === l.title.ar && info.title.en === l.title.en && info.minutes === l.video.minutes, 'title or minutes differ from the index');
  bad(GENERATORS[l.gen.kind], `no generator "${l.gen.kind}"`); bad(new Set(l.questionTypes).size === l.questionTypes.length && l.questionTypes.length >= (garden ? 4 : secret ? 5 : 6), `${l.questionTypes.length} question types`);
  for (const t of l.questionTypes) bad(TYPE_INFO[t] && TYPE_INFO[t].world !== (garden ? 'train' : 'garden'), `type "${t}" does not belong here`); if (!garden) bad(typesFor(l, 6).length, 'no type is typed without help');
  for (const g of [l.games.learn, l.games.speed, l.games.apply]) if (g) { bad(gameIds.has(g), `no game "${g}"`); if (g === l.games.learn) bad(!SUPPORT[g].length || SUPPORT[g].some((t) => l.questionTypes.includes(t)), `${g} plays none of its types (${SUPPORT[g].join(', ')})`); } if (!garden && !secret) bad(l.games.apply, 'no game to use it');
  for (const id of l.buildsOn) bad(ALL_IDS.includes(id), `buildsOn "${id}"`); bad(l.buildsOn.length || l.id === 'g-1-1', 'buildsOn is empty'); bad(l.numbers.length || l.gen.args, 'no numbers');
  bad(l.mistakes.length, 'no mistakes'); for (const m of l.mistakes) bad(hasLine(`cure.${m}`), `no line cure.${m}`); bad(hasLine(`lesson.${l.id}`), `no line lesson.${l.id}`); bad(garden || hasLine(`praise.${l.strategy}`), `no line praise.${l.strategy}`);
  bad(l.terms.length >= 2 && l.terms.length <= 4, `${l.terms.length} terms, 2 to 4 wanted`); for (const t of l.terms) bad(terms.includes(t), `no term "${t}"`); bad(garden ? l.video.stops >= 2 && l.video.stops <= 3 : l.video.stops >= 3 && l.video.stops <= 5, `${l.video.stops} film stops`);
  for (const [k, v] of Object.entries(l.parentCard)) bad(v.ar.trim().length > 8 && v.en.trim().length > 8 && !/[0-9]/.test(v.ar.replace(/[0-9]+(?= ?[a-z])/gi, '')) , `parent card "${k}": empty, or 123 digits in Arabic (write ١٢٣)`);
  if (l.questionTypes.includes('word-problem')) bad(stories(l).length >= 4, `${stories(l).length} stories, 4 wanted`); for (const s of stories(l)) bad(hasLine(`story.${l.id}.${s.n}`), `no line story.${l.id}.${s.n}`);
  return out;
}
let red = 0; for (const l of lessons) { const f = faults(l); red += f.length; console.log(`${f.length ? 'x' : 'ok'}  ${l.id}  ${l.gen.kind}  ${l.questionTypes.length} types${f.length ? `\n     ${f.join('\n     ')}` : ''}`); }
const pool = new Map<StageId, Set<string>>(); for (const l of lessons) l.questionTypes.forEach((t) => pool.set(l.stage, (pool.get(l.stage) ?? new Set()).add(t)));
for (const [s, t] of pool) if (!s.startsWith('s-') && t.size < 8) { red++; console.log(`x  stage ${s}: only ${t.size} types for the stage test, 8 wanted`); }
const seen = new Map<string, string>(); for (const [f, v] of Object.entries(VOICE_FILES)) for (const id of Object.keys(v)) { if (seen.has(id)) { red++; console.log(`x  line "${id}" stands in ${seen.get(id)} and in ${f}`); } seen.set(id, f); }
console.log(`${lessons.length} lessons of ${ALL_IDS.length}, ${red} to fix`); process.exitCode = red ? 1 : 0;
