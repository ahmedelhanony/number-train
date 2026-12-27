/** Prints questions of a lesson so that they can be read. npx tsx tools/content/show.ts a-3-3 [type|all] [level] [seed] */
import { generateQuestion, nearestLevel } from '../../src/engine/generators/index.ts';
import { makeRng } from '../../src/engine/rng.ts';
import type { Label, QuestionType, ShapeSpec, SupportLevel } from '../../src/types.ts';
import { readLessons } from './lessons.ts';

const [id = 'a-3-3', type = 'all', level = '3', seed = '1'] = process.argv.slice(2);
const pic = (s?: ShapeSpec): string => (s ? `${s.shape} ${JSON.stringify(s.state)}` : '');
const label = (l?: Label): string => (!l ? '' : l.t === 'num' || l.t === 'sign' ? l.v : l.t === 'text' ? `${l.v.ar} | ${l.v.en}` : l.t === 'eq' ? l.tokens.join(' ') : l.t === 'shape' ? pic(l.v) : l.line.ar);
const l = (await readLessons()).find((x) => x.id === id); if (!l) throw new Error(`No lesson ${id}`);
for (const t of (type === 'all' ? l.questionTypes : [type]) as QuestionType[]) {
  const q = generateQuestion(l, t, nearestLevel(t, l.world, Number(level) as SupportLevel), makeRng(Number(seed))), w = q.widget;
  console.log(`\n== ${t}  level ${q.level}  ${q.prompt}  ->  ${q.answer}   [${q.cardId}]\n  ask    ${q.ask.ar}\n         ${q.ask.en}`);
  if (q.show.tokens) console.log(`  tokens ${q.show.tokens.join(' ')}`); if (q.show.text) console.log(`  text   ${q.show.text.ar}\n         ${q.show.text.en}`); if (q.show.shape) console.log(`  shape  ${pic(q.show.shape)}${q.show.flashMs ? ` for ${q.show.flashMs} ms` : ''}`);
  console.log(`  widget ${w.w}${'items' in w ? `: ${w.items.map(label).join(' ; ')}` : 'pieces' in w ? `: ${w.pieces.map(label).join(' ; ')} into ${w.slots.join(', ')}` : 'left' in w ? `: ${w.left.map(label).join(' ; ')} = ${w.right.map(label).join(' ; ')}` : 'hits' in w ? `: ${w.hits.join(' ')}` : 'slots' in w ? `: ${w.slots.map((s) => `${s.id}=${s.answer}`).join(' ')}` : 'grid' in w ? `: ${w.grid.steps.map((s) => `${s.cell}=${s.digit}`).join(' ')}` : ''}`);
  for (const c of q.choices) console.log(`  ${c.errorType ? '  ' : '> '}${c.value}${c.label ? `  (${label(c.label)})` : ''}${c.errorType ? `   ${c.errorType}` : ''}`);
  q.solve.forEach((s, i) => console.log(`  ${i + 1}. ${s.say.ar}${s.tokens ? `   ${s.tokens.join(' ')}` : ''}${s.shape ? `   {${pic(s.shape)}}` : ''}`));
}
