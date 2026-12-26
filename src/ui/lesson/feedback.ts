/** Which line Fennok says after an answer. Owner: LESSON. */
import type { Gender, Line, Question, QuestionType } from '../../types';
import { hasLine, say } from '../../content/voice';

const DID: Record<QuestionType, string> = {
  'count-touch': 'count', 'hear-pick': 'hear', 'match-quantity': 'match', 'complete-bed': 'place', 'hidden-number': 'path', 'before-after': 'path', 'more-less': 'more', 'order-three': 'order', 'put-in-basket': 'place', 'quick-look': 'look',
  'story-picture': 'match', 'trace-digit': 'trace', sort: 'sort', pattern: 'pattern', 'hidden-part': 'family', 'pick-sign': 'sign', 'choose-number': 'sum', 'match-picture': 'match', 'type-answer': 'sum', 'missing-number': 'sum',
  'missing-sign': 'sign', 'true-false': 'sum', 'match-pairs': 'pairs', 'drag-number': 'sum', order: 'order', compare: 'compare', 'number-line': 'line', flash: 'look', 'hear-and-type': 'sum', 'fastest-way': 'way', 'fix-mistake': 'fix',
  'next-step': 'step', 'order-steps': 'steps', 'fact-family': 'family', balance: 'balance', 'color-array': 'array', estimate: 'estimate', 'number-pattern': 'pattern', 'make-question': 'sum', 'word-problem': 'story', written: 'written',
  'build-number': 'build', 'hear-big': 'hear', 'read-big': 'hear', round: 'round', between: 'estimate', 'missing-digit': 'written', 'fill-box': 'box', 'helper-table': 'step', 'build-bar': 'bar', 'which-first': 'turn', 'use-remainder': 'rest',
};
const turn = (n: number, count: number) => (n % count) + 1;

/** `count`: how many answers were right so far. Every third one, and always in the garden, names what was done. */
export function rightLine(q: Question, o: { slips: number; helped: boolean; again: boolean; count: number; strategy: string | null; always: boolean; gender: Gender }): Line {
  const g = o.gender;
  if (o.again) return say('lesson.back.again', g);
  if (o.slips > 0) return say(`lesson.back.${turn(o.count, 3)}`, g);
  if (o.helped) return say('lesson.back.help', g);
  if (o.count % 3 && !o.always) return say(`lesson.ok.${turn(o.count, 4)}`, g);
  const own = o.strategy ? `praise.${o.strategy}` : '';
  return own && hasLine(own) && o.count % 2 === 0 ? say(own, g) : say(`lesson.did.${DID[q.type]}`, g);
}
/** the cure of a named mistake: the stage's own line first, then a general one */
export function cureLine(errorType: string | null, gender: Gender): Line | null {
  for (const id of [`cure.${errorType}`, `lesson.cure.${errorType}`]) if (errorType && hasLine(id)) return say(id, gender);
  return null;
}
export function wrongLines(q: Question, o: { hint: 1 | 2 | 3; errorType: string | null; count: number; gender: Gender }): Line[] {
  const g = o.gender;
  if (o.hint === 1) {
    const cure = cureLine(o.errorType, g);
    if (q.widget.w === 'tap-all') return [say('lesson.near.count', g)];
    return cure ? [say('lesson.near.1', g), cure] : [say(q.widget.w === 'grid' ? 'lesson.near.cell' : `lesson.near.${turn(o.count, 3)}`, g)];
  }
  if (o.hint === 2) return [say(`lesson.first.${turn(o.count, 2)}`, g), ...(q.solve[0] ? [q.solve[0].say] : [])];
  return [say(`lesson.full.${turn(o.count, 2)}`, g)];
}
