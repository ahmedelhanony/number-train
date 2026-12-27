/** Dayrut: division facts and divisibility */
import { storiesOf } from '../voice/divide';
import { rule, stage } from './draft';

export default stage('d-2', { targetMs: 3000, youtube: { ar: ['HgiZyiuc27U'], en: ['KGMf314LUc0'] } }, [
  {
    id: 'd-2-1', gen: 'sum', strategy: 'think-times', numbers: [rule('/', [4, 20], 2, [2, 10]), rule('/', [10, 50], 5, [2, 10]), rule('/', [20, 100], 10, [2, 10])],
    args: { way: 'think-times' },
    types: ['type-answer', 'missing-number', 'choose-number', 'fact-family', 'match-pairs', 'hear-and-type', 'true-false', 'word-problem'],
    mistakes: ['neighbour-fact', 'wrong-operation'], terms: ['division', 'times-table', 'fact-family'],
    stories: storiesOf('d-2-1'),
    parent: {
      goal: ['قسمة ٢ و٥ و١٠ في ٣ ثواني', 'Divide by 2, 5 and 10 in 3 seconds'],
      idea: ['٣٥ ÷ ٥: خمسة في كام بـ ٣٥؟', '35 ÷ 5: five times what is 35?'],
      offline: ['بعملات الجنيه: ٢٠ جنيه فيها كام خمسة؟ وكام عشرة؟', 'With coins: how many fives are in 20 pounds? How many tens?'],
    },
  },
  {
    id: 'd-2-2', gen: 'sure-fact', strategy: 'sure-fact', numbers: [rule('/', [8, 40], 4, [2, 10]), rule('/', [16, 80], 8, [2, 10])],
    types: ['type-answer', 'missing-number', 'choose-number', 'next-step', 'fix-mistake', 'compare', 'hear-and-type', 'word-problem'],
    mistakes: ['neighbour-fact', 'wrong-operation', 'stopped-early'], terms: ['division', 'times-table', 'inverse-operation'],
    stories: storiesOf('d-2-2'),
    parent: {
      goal: ['قسمة ٤ و٨ من غير تخمين', 'Divide by 4 and 8 without guessing'],
      idea: ['٥٦ ÷ ٨: ٤٠ خمس مرات، و١٦ مرتين، يبقى ٧', '56 ÷ 8: 40 is five, 16 is two more, so 7'],
      offline: ['نرص ٢٨ حبة فاصوليا صفوف من ٤ ونعدّ الصفوف.', 'Lay 28 beans in rows of 4 and count the rows.'],
    },
  },
  {
    id: 'd-2-3', gen: 'sum', strategy: 'think-times', numbers: [rule('/', [6, 30], 3, [2, 10]), rule('/', [12, 60], 6, [2, 10])],
    args: { way: 'think-times' },
    types: ['type-answer', 'missing-number', 'choose-number', 'fact-family', 'true-false', 'order', 'fix-mistake', 'word-problem'],
    mistakes: ['neighbour-fact', 'wrong-operation'], terms: ['division', 'times-table', 'multiple'],
    stories: storiesOf('d-2-3'),
    parent: {
      goal: ['قسمة ٣ و٦ في ٣ ثواني', 'Divide by 3 and 6 in 3 seconds'],
      idea: ['٤٢ ÷ ٦: ستة في سبعة باتنين وأربعين، يبقى ٧', '42 ÷ 6: six sevens are 42, so 7'],
      offline: ['نعدّ بالتلاتات سوا على الصوابع لحد ٣٠، ونسأل: ١٨ دي رقم كام؟', 'Count in threes on fingers to 30, then ask which step 18 is.'],
    },
  },
  {
    id: 'd-2-4', gen: 'sure-fact', strategy: 'sure-fact', numbers: [rule('/', [18, 90], 9, [2, 10]), rule('/', [14, 70], 7, [2, 10])],
    types: ['type-answer', 'missing-number', 'choose-number', 'match-pairs', 'make-question', 'next-step', 'hear-and-type', 'word-problem'],
    mistakes: ['neighbour-fact', 'wrong-operation', 'stopped-early'], terms: ['division', 'times-table', 'fact-family'],
    stories: storiesOf('d-2-4'),
    parent: {
      goal: ['قسمة ٩ و٧ بثقة', 'Divide by 9 and 7 with confidence'],
      idea: ['٦٣ ÷ ٩: تسعة في كام بـ ٦٣؟ سبعة', '63 ÷ 9: nine times what is 63? Seven.'],
      offline: ['أيام الأسبوع: ٢١ يوم يعني كام أسبوع؟ و٤٩ يوم؟', 'Use weeks: how many weeks are 21 days? And 49 days?'],
    },
  },
  {
    id: 'd-2-5', gen: 'sum', strategy: 'find-missing', numbers: [rule('/', [4, 90], [2, 9], [2, 10])],
    args: { way: 'think-times' },
    targetMs: 5000, types: ['missing-number', 'type-answer', 'choose-number', 'balance', 'true-false', 'missing-sign', 'fact-family', 'word-problem'],
    mistakes: ['wrong-operation', 'neighbour-fact', 'added-all', 'copied-number'], terms: ['missing-number', 'dividend', 'divisor', 'quotient'],
    stories: storiesOf('d-2-5'),
    parent: {
      goal: ['يلاقي الرقم المستخبي في القسمة', 'Find the hidden number in a division'],
      idea: ['٤٢ ÷ ؟ = ٦ يعني ٦ في كام بـ ٤٢', '42 ÷ ? = 6 means 6 times what is 42'],
      offline: ['نخبي معالق ونقول: وزّعت على ٣ وكل واحد أخد ٤، كانوا كام؟', 'Say: I shared among 3 and each got 4. How many were there?'],
    },
  },
  {
    id: 'd-2-6', gen: 'short-way', strategy: 'short-way', numbers: [rule('/', [12, 70], [3, 9], [3, 7]), rule('/', [24, 40], 4)],
    targetMs: 5000, types: ['fastest-way', 'type-answer', 'missing-number', 'choose-number', 'true-false', 'next-step', 'match-picture', 'word-problem'],
    mistakes: ['neighbour-fact', 'longer-way', 'halved-once'], terms: ['division', 'inverse-operation', 'half'],
    games: { learn: 'track-switch' },
    stories: storiesOf('d-2-6'),
    parent: {
      goal: ['يختار أقصر طريقة للقسمة', 'Pick the shortest way to divide'],
      idea: ['٣٦ ÷ ٤: نص ٣٦ وبعدها النص، بدل النط تسع مرات', '36 ÷ 4: halve twice instead of nine jumps'],
      offline: ['نسأل: إزاي نقسم ٢٤ بلحة على ٤ بأسرع طريقة؟ ونسمع طريقتين.', 'Ask for two ways to share 24 dates by 4, and pick the quicker.'],
    },
  },
  {
    id: 'd-2-7', gen: 'last-digit', strategy: 'last-digit', numbers: [rule('/', [11, 99], 2, [5, 49], { remainder: 'any' }), rule('/', [11, 99], 5, [2, 19], { remainder: 'any' }), rule('/', [11, 99], 10, [1, 9], { remainder: 'any' })],
    targetMs: 5000, types: ['type-answer', 'missing-number', 'choose-number', 'true-false', 'next-step', 'make-question', 'word-problem'],
    mistakes: ['neighbour-fact', 'multiple-too-big', 'last-digit-only', 'off-by-one'], terms: ['divisible-by', 'ones', 'remainder', 'even-number'],
    games: { learn: 'factor-doors' },
    stories: storiesOf('d-2-7'),
    parent: {
      goal: ['يعرف العدد بيتقسم على ٢ و٥ و١٠ ولا لأ', 'Tell if a number divides by 2, 5 or 10'],
      idea: ['آخر رقم بس: ٣٥ آخرها ٥، يبقى تتقسم على ٥', 'Look at the last digit: 35 ends in 5, so 5 divides it'],
      offline: ['نقرا أرقام البيوت في الشارع ونقول: بيتقسم على ٢؟ على ٥؟', 'Read house numbers and ask: does 2 divide it? Does 5?'],
    },
  },
  {
    id: 'd-2-8', gen: 'digit-rule', strategy: 'digit-rule', numbers: [rule('/', [12, 99], 3, [4, 33], { remainder: 'any' }), rule('/', [18, 144], 9, [2, 16], { remainder: 'any' }), rule('/', [12, 99], 4, [3, 24], { remainder: 'any' })],
    targetMs: 10000, types: ['type-answer', 'missing-number', 'choose-number', 'true-false', 'next-step', 'make-question', 'word-problem'],
    mistakes: ['last-digit-only', 'neighbour-fact', 'multiple-too-big', 'off-by-one'], terms: ['divisible-by', 'digit-sum', 'multiple'],
    games: { learn: 'factor-doors' },
    stories: storiesOf('d-2-8'),
    parent: {
      goal: ['يعرف القسمة على ٣ و٩ و٤ من الأرقام', 'Test for 3, 9 and 4 from the digits'],
      idea: ['١٤٤: ١ + ٤ + ٤ = ٩، و٤٤ بتتقسم على ٤', '144: 1 + 4 + 4 = 9, and 44 divides by 4'],
      offline: ['نجمع أرقام رقم عربية بتعدّي ونسأل: المجموع بيتقسم على ٣؟', 'Add the digits on a car plate and ask if 3 divides the sum.'],
    },
  },
]);
