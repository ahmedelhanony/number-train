/** The question to show for where the placement machine stands. All deciding is in src/placement. */
import type { Gender, Question } from '../types';
import { gateOf } from '../content/gates';
import { say } from '../content/voice';
import { factOf, stageOfFact, type Fact } from '../engine/facts';
import { hash, makeRng } from '../engine/rng';
import { current, gateQuestion, type Run } from '../placement';

export function factQuestion(f: Fact, gender: Gender): Question {
  return {
    id: `placement-${f.id}`, lessonId: `${stageOfFact(f)}-1`, cardId: f.id, type: 'type-answer', level: 6, prompt: `${f.a}${f.op}${f.b}`, answer: String(f.answer), choices: [], audioId: null,
    ask: say('placement.ask', gender), show: { tokens: [String(f.a), f.op, String(f.b), '=', '?'] }, widget: { w: 'type', maxLen: 3 }, solve: [],
  };
}
/** null on the screens without a question: rest, copy, done */
export function questionOf(run: Run, gender: Gender): Question | null {
  const ask = current(run);
  if (ask.kind === 'gate') return gateQuestion(gateOf(ask.stage), run, ask.index, gender);
  if (ask.kind === 'speed') return factQuestion(ask.fact, gender);
  if (ask.kind !== 'easy') return null;
  // the last one is always easy: counting flowers for the little ones, two and two for the others
  if (run.state.lo <= 9) return gateOf('g-2').make(makeRng(hash(`${run.seed}:easy`)), gender)[1]!;
  return { ...factQuestion(factOf('add:2+2')!, gender), id: 'placement-easy' };
}
