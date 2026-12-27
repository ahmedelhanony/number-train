/** Every lesson that is written, every type it lists or its games need, every help level, many seeds.
 *  One lesson: LESSON=a-3-3 npx vitest run tests/content/questions.test.ts   One stage: STAGE=a-3   Ten times as many seeds: FULL=1 */
import { describe, expect, it } from 'vitest';
import { gameType } from '../../src/games/support';
import { generateQuestion, levelsOf, TYPE_INFO, typesFor } from '../../src/engine/generators';
import { hash, makeRng } from '../../src/engine/rng';
import { VOICE_FILES } from '../../src/content/voice';
import type { Lesson, Question, QuestionType, SupportLevel } from '../../src/types';
import { chiSquare, CHI_LIMIT, inspect } from './questions-solver';

const only = process.env.LESSON ?? process.env.STAGE, SEEDS = process.env.FULL ? 200 : 20, files = import.meta.glob<{ default?: Lesson[] }>('../../src/content/lessons/*.ts', { eager: true });
const lessons = Object.values(files).flatMap((f) => f.default ?? []).filter((l) => !only || l.id === only || l.stage === only || l.id.startsWith(`${only}-`));
const LEVELS = [1, 2, 3, 4, 5, 6, 7] as const;
/** the types of the lesson, of its games, and the two every test may add */
function typesOf(l: Lesson): QuestionType[] {
  const games = [l.games.learn, l.games.speed, l.games.apply].filter((g) => g !== null).flatMap((g) => LEVELS.filter((v) => l.world !== 'garden' || v <= 5).map((v) => gameType(g, l, v)));
  return [...new Set([...l.questionTypes, ...games, ...(l.world === 'garden' ? [] : (['type-answer', 'missing-number'] as const))])];
}
it('there are lessons to check', () => expect(lessons.length, only ? `no lesson "${only}"` : 'no lessons').toBeGreaterThan(0));
it('no voice line is written in two files', () => { const seen = new Map<string, string>(), twice: string[] = []; for (const [f, lines] of Object.entries(VOICE_FILES)) for (const id of Object.keys(lines)) { if (seen.has(id)) twice.push(`${id}: ${seen.get(id)} and ${f}`); seen.set(id, f); } expect(twice).toEqual([]); });

describe.each(lessons.map((l) => [l.id, l] as const))('%s', (_id, lesson) => {
  const places = new Map<string, number[]>();
  it.each(typesOf(lesson))('%s', (type) => {
    const faults: string[] = [];
    for (const level of levelsOf(type, lesson.world)) for (let s = 0; s < SEEDS; s++) {
      const seed = hash(`${lesson.id} ${type} ${level} ${s}`); let q: Question;
      try { q = generateQuestion(lesson, type, level, makeRng(seed), { gender: s % 2 ? 'f' : 'm' }); } catch (e) { faults.push(`${lesson.id} ${type} level ${level} seed ${seed}: ${(e as Error).message}`); break; }
      if (q.level !== level || q.type !== type) faults.push(`${lesson.id} ${type} level ${level} seed ${seed}: came back as ${q.type} level ${q.level}`);
      faults.push(...inspect(q, lesson, { draw: s < 3, rules: level < 7 }).map((f) => `${lesson.id} ${type} level ${level} seed ${seed} "${q.prompt}": ${f}`));
      if (q.widget.w === 'choices' && type !== 'fix-mistake' && type !== 'use-remainder') { const k = `${type} ${q.choices.length}`, c = places.get(k) ?? q.choices.map(() => 0); c[q.choices.findIndex((x) => x.value === q.answer)]!++; places.set(k, c); }
      if (s === 0) expect(generateQuestion(lesson, type, level, makeRng(seed), { gender: 'm' })).toEqual(q);
    }
    if (faults.length) throw new Error(`${faults.length} faults\n${[...new Set(faults)].slice(0, 12).join('\n')}`);
  });
  it('a level the type does not have becomes the nearest one', () => { for (const type of typesOf(lesson)) for (const level of LEVELS) { const q = generateQuestion(lesson, type, level, makeRng(level)); expect(levelsOf(type, lesson.world), `${type} ${level}`).toContain(q.level); } });
  it('numbers do not come back while there are others', () => {
    for (const type of typesOf(lesson).filter((t) => !['pattern', 'sort', 'helper-table'].includes(t))) {
      const level = levelsOf(type, lesson.world).at(-1)! as SupportLevel, all = new Set(Array.from({ length: 80 }, (_, i) => generateQuestion(lesson, type, level, makeRng(i)).prompt)), used: Question[] = [], rng = makeRng(7);
      for (let i = 0; i < Math.min(6, Math.floor(all.size / 2)); i++) used.push(generateQuestion(lesson, type, level, rng, { avoid: used.flatMap((q) => [q.prompt, q.cardId]) }));
      expect(new Set(used.map((q) => q.prompt)).size, `${lesson.id} ${type}: ${used.map((q) => q.prompt).join(' | ')}`).toBe(used.length);
    }
  });
  it('the right answer stands on every place equally often', () => { for (const [k, c] of places) if (c.reduce((x, y) => x + y, 0) >= 40 && c.length > 1) expect(chiSquare(c), `${lesson.id} ${k}: ${c.join(' ')}`).toBeLessThan(CHI_LIMIT[c.length - 1]!); });
  it('has enough to choose from', () => {
    if (lesson.world === 'garden') { expect(lesson.questionTypes.filter((t) => TYPE_INFO[t].world !== 'train').length).toBeGreaterThanOrEqual(4); return; }
    expect(new Set(lesson.questionTypes).size).toBeGreaterThanOrEqual(6); expect(typesFor(lesson, 6).length, 'types typed without help').toBeGreaterThanOrEqual(1);
  });
});
