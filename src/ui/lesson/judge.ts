/** Is the answer right? An exact match first: list answers such as "1,2,0" keep their commas, which checkAnswer takes out. Owner: LESSON. */
import { checkAnswer } from '../../engine/check';
import type { Question } from '../../types';

export const judge = (q: Pick<Question, 'prompt' | 'answer' | 'choices'>, value: string): { correct: boolean; errorType: string | null } => (value === q.answer ? { correct: true, errorType: null } : checkAnswer(q, value));
