/** Free practice: what can be chosen, and what is best for this child now. Owner: APP. Rules: 04-world.md "التدريب الحر" */
import type { ChildState, FreePractice, StageId } from '../types';
import { currentStage, factOf, hardFacts, isBefore, stageIsOpen } from '../engine';
import { clock } from './clock';

export type PracticeOp = FreePractice['op'];
/** the first stage that teaches it: before that it is not offered */
const FROM: Record<PracticeOp, StageId> = { count: 'g-2', '+': 'a-1', '-': 'a-1', '*': 'm-2', '/': 'd-2', column: 'a-9', 'long-division': 'd-5' };
const reached = (s: ChildState, stage: StageId): boolean => stageIsOpen(s, stage) || s.passedStages.includes(stage) || !isBefore(currentStage(s) ?? 'd-7', stage);

export function practiceOps(s: ChildState): PracticeOp[] {
  if (currentStage(s)?.startsWith('g-')) return ['count'];
  const ops = (['+', '-', '*', '/', 'column', 'long-division'] as const).filter((op) => reached(s, FROM[op]));
  return ops.length ? ops : ['+'];
}
/** the numbers offered for an operation, easy first; a number is one table */
export function practiceNumbers(s: ChildState, op: PracticeOp): FreePractice['numbers'][] {
  if (op === 'count') return Array.from({ length: 20 }, (_, i) => i + 1);
  if (op === '*' || op === '/') { const top = op === '*' && reached(s, 'm-4') ? 12 : 10; return Array.from({ length: top - 1 }, (_, i) => i + 2); }
  if (op === 'column' || op === 'long-division') return ['two-digit'];
  return (['to-10', 'to-20', 'two-digit'] as const).filter((n) => reached(s, n === 'to-10' ? 'a-1' : n === 'to-20' ? (op === '+' ? 'a-3' : 'a-4') : op === '+' ? 'a-6' : 'a-7'));
}
/** garden numbers the child may play with: up to the last one he has met */
export const lastGardenNumber = (s: ChildState): number => { const at = currentStage(s); return !at || !at.startsWith('g-') || !isBefore(at, 'g-5') ? 20 : isBefore(at, 'g-3') ? 5 : 10; };

/** the slowest or weakest facts first */
export function suggestPractice(s: ChildState, questions: 10 | 20 = 10): FreePractice {
  const base = { questions, pinnedUntil: null };
  if (practiceOps(s)[0] === 'count') {
    const top = lastGardenNumber(s), weak = [...s.cards].filter((c) => c.id.startsWith('num:') && c.lastAt > 0 && Number(c.id.slice(4)) >= 1 && Number(c.id.slice(4)) <= top).sort((a, b) => a.box - b.box || a.lastAt - b.lastAt)[0];
    return { op: 'count', numbers: weak ? Number(weak.id.slice(4)) : Math.min(5, top), ...base };
  }
  const hard = hardFacts(s, clock.now(), 1)[0], weak = [...s.cards].filter((c) => factOf(c.id)).sort((a, b) => a.box - b.box || a.lastAt - b.lastAt)[0]?.id;
  const f = factOf(hard ?? '') ?? factOf(weak ?? '');
  const ops = practiceOps(s);
  if (f && ops.includes(f.op)) {
    if (f.op === '*') return { op: '*', numbers: Math.max(2, Math.max(f.a, f.b)), ...base };
    if (f.op === '/') return { op: '/', numbers: Math.max(2, f.b), ...base };
    const big = f.op === '+' ? f.a + f.b : f.a;
    return { op: f.op, numbers: big <= 10 ? 'to-10' : 'to-20', ...base };
  }
  return { op: ops[0]!, numbers: practiceNumbers(s, ops[0]!)[0] ?? 'to-10', ...base };
}
