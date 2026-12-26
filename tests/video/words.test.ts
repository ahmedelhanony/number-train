import { expect, test } from 'vitest';
import { makeRng } from '../../src/engine/rng';
import { sayNumber } from '../../src/speech/numbers';
import type { Lang } from '../../src/types';
import { countRun, findWord, numbersIn, wordsOf } from '../../src/video/words';

const nums = (t: string, lang: Lang) => numbersIn(wordsOf(t), lang).map((x) => x.n);
test('every number comes back from its words, in both languages', () => {
  const rng = makeRng(7), list = [...Array.from({ length: 2300 }, (_, i) => i), ...Array.from({ length: 3000 }, () => Math.floor(10 ** (3 + rng() * 8)))];
  for (const lang of ['ar', 'en'] as const) for (const n of list) expect(nums(sayNumber(n, lang), lang), `${n} ${sayNumber(n, lang)}`).toEqual([n]);
});
test('numbers inside sentences', () => {
  expect(nums('تمانية واتنين عشرة.', 'ar')).toEqual([8, 2, 10]);
  expect(nums('عربيتين يعني عشرين، وأربعة، يبقوا أربعة وعشرين.', 'ar')).toEqual([20, 4, 24]);
  expect(nums('عشرين في تلاتة بستين، وأربعة في تلاتة باتناشر، يبقوا اتنين وسبعين.', 'ar')).toEqual([20, 3, 60, 4, 3, 12, 72]);
  expect(nums('الاتنين يطلعوا العربية ويقعدوا في الكرسيين الفاضيين.', 'ar')).toEqual([2]);
  expect(nums("So who is eight's friend? Seventy-two, one hundred five.", 'en')).toEqual([8, 72, 105]);
  expect(nums('Eight and five, thirteen.', 'en')).toEqual([8, 5, 13]);
});
test('counting is found, sums are not counting', () => {
  const run = (t: string, lang: Lang) => { const w = wordsOf(t); return countRun(w, numbersIn(w, lang)).map((x) => x.n); };
  expect(run('ممكن نعدّهم من بعد التمانية: تسعة، عشرة، حداشر، اتناشر، تلتاشر.', 'ar')).toEqual([9, 10, 11, 12, 13]);
  expect(run('كل بلد ياخد عربية: واحد، اتنين، تلاتة.', 'ar')).toEqual([1, 2, 3]);
  expect(run('Ten, nine, eight.', 'en')).toEqual([10, 9, 8]);
  expect(run('واحدة، اتنين.', 'ar')).toEqual([1, 2]);
  expect(run('تمانية وخمسة، تلتاشر.', 'ar')).toEqual([]);
  expect(run('عشرة واتنين، يبقوا كام؟', 'ar')).toEqual([]);
});
test('a word is found without its signs, also the second time', () => {
  const w = wordsOf('الاتنين يطلعوا العربيّة، والتلاتة يفضلوا. الاتنين قعدوا!');
  expect(findWord(w, 'العربية')).toBe(2); expect(findWord(w, 'الاتنين#2')).toBe(5); expect(findWord(w, 'الاتنين قعدوا')).toBe(5); expect(findWord(w, 'قطر')).toBe(-1);
});
