import { expect, it } from 'vitest';
import { checkAnswer } from '../../src/engine';

const q = (prompt: string, answer: string) => ({ prompt, answer, choices: [] });
it('compares list answers part by part and numbers without their thousands mark', () => {
  expect(checkAnswer(q('order:7,3,5', '1,2,0'), '1,2,0').correct).toBe(true);
  expect(checkAnswer(q('order:7,3,5', '1,2,0'), '1,0,2').correct).toBe(false);
  expect(checkAnswer(q('14*6', '60,24,84'), '٦٠,٢٤,٨٤').correct).toBe(true);
  expect(checkAnswer(q('hear:2005000', '2005000'), '2,005,000').correct).toBe(true);
  expect(checkAnswer(q('hear:2005000', '2005000'), '٢\u066C٠٠٥\u066C٠٠٠').correct).toBe(true);
});
