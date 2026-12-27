/** Asyut: the remainder */
import { storiesOf } from '../voice/divide';
import { rule, stage } from './draft';

export default stage('d-3', { targetMs: 5000, youtube: { ar: ['EUbnMi6NzM8'], en: ['P5ESdhtgGZM'] } }, [
  {
    id: 'd-3-1', gen: 'sum', strategy: 'leftover', numbers: [rule('/', [5, 39], [2, 5], [2, 7], { remainder: 'required' })],
    args: { way: 'remainder' },
    types: ['choose-number', 'type-answer', 'missing-number', 'next-step', 'true-false', 'match-picture', 'word-problem'],
    mistakes: ['remainder-too-big', 'multiple-too-big', 'neighbour-fact', 'off-by-one', 'forgot-the-question'], terms: ['remainder', 'division', 'grouping'],
    stories: storiesOf('d-3-1'),
    parent: {
      goal: ['يقسم ويقول الباقي', 'Divide and say the remainder'],
      idea: ['١٧ ÷ ٥ = ٣ عربيات مليانة، و٢ على الرصيف', '17 ÷ 5 = 3 full wagons, and 2 left waiting'],
      offline: ['نوزّع ١٧ حبة حمص على ٥، ونقول كل واحد كام وفاضل كام.', 'Share 17 chickpeas among 5 and say each share and what is left.'],
    },
  },
  {
    id: 'd-3-2', gen: 'sum', strategy: 'nearest-multiple', numbers: [rule('/', [13, 89], [3, 9], [3, 9], { remainder: 'required' })],
    args: { way: 'remainder' },
    types: ['next-step', 'type-answer', 'choose-number', 'missing-number', 'true-false', 'match-pairs', 'word-problem'],
    mistakes: ['multiple-too-big', 'remainder-too-big', 'neighbour-fact', 'off-by-one', 'forgot-the-question'], terms: ['nearest-multiple', 'multiple', 'remainder'],
    games: { learn: 'hundred-board' },
    stories: storiesOf('d-3-2'),
    parent: {
      goal: ['يلاقي أقرب مضاعف من غير ما يعدّي', 'Find the nearest multiple without going over'],
      idea: ['٤٤ ÷ ٦: أقرب حاجة ٤٢، والباقي ٢', '44 ÷ 6: the nearest is 42, with 2 left'],
      offline: ['لعبة: نقول عدد، والطفل يقول أكبر مضاعف لـ ٥ مش أكبر منه.', 'Say a number; the child names the biggest fives fact not above it.'],
    },
  },
  {
    id: 'd-3-3', gen: 'sum', strategy: 'small-rest', numbers: [rule('/', [6, 49], 5, [1, 9], { remainder: 'required' }), rule('/', [7, 39], [3, 4], [2, 9], { remainder: 'required' })],
    args: { way: 'remainder' },
    types: ['missing-number', 'choose-number', 'type-answer', 'true-false', 'match-picture', 'match-pairs', 'next-step', 'word-problem'],
    mistakes: ['remainder-too-big', 'multiple-too-big', 'neighbour-fact', 'off-by-one', 'forgot-the-question'], terms: ['remainder', 'divisor', 'division'],
    stories: storiesOf('d-3-3'),
    parent: {
      goal: ['يعرف إن الباقي أصغر من المقسوم عليه', 'Know the remainder is below the divisor'],
      idea: ['على ٥ الباقي ٠ أو ١ أو ٢ أو ٣ أو ٤ بس', 'Dividing by 5 leaves only 0, 1, 2, 3 or 4'],
      offline: ['نوزّع زراير على ٤ علب، ونوقف أول ما الفاضل يبقى أقل من ٤.', 'Deal buttons into 4 cups and stop when fewer than 4 remain.'],
    },
  },
  {
    id: 'd-3-4', gen: 'check-back', strategy: 'check-back', numbers: [rule('/', [7, 59], [2, 8], [2, 8], { remainder: 'required' })],
    types: ['missing-number', 'type-answer', 'choose-number', 'true-false', 'fix-mistake', 'next-step', 'word-problem'],
    mistakes: ['remainder-too-big', 'off-by-one', 'multiple-too-big', 'neighbour-fact', 'right-line', 'forgot-the-question'], terms: ['check', 'inverse-operation', 'remainder'],
    games: { learn: 'mistake-detective' },
    stories: storiesOf('d-3-4'),
    parent: {
      goal: ['يتأكد من القسمة بالضرب', 'Check a division by multiplying'],
      idea: ['٣ × ٥ + ٢ = ١٧', '3 × 5 + 2 = 17'],
      offline: ['بعد ما نوزّع حاجة، نلمّ الأطباق تاني ونتأكد إن العدد زي ما كان.', 'After sharing, gather it all again and check the count matches.'],
    },
  },
  {
    id: 'd-3-5', gen: 'sum', strategy: 'use-rest', numbers: [rule('/', [9, 59], [2, 9], [2, 9], { remainder: 'required' })],
    args: { way: 'remainder' },
    targetMs: 8000, types: ['use-remainder', 'word-problem', 'choose-number', 'type-answer', 'missing-number', 'true-false', 'match-picture'],
    mistakes: ['forgot-the-question', 'remainder-too-big', 'multiple-too-big', 'neighbour-fact', 'off-by-one'], terms: ['remainder', 'word-problem', 'division'],
    games: { learn: 'ticket-window', apply: 'story-bar' },
    stories: storiesOf('d-3-5'),
    parent: {
      goal: ['يفهم الباقي معناه إيه في الحكاية', 'Decide what the remainder means in a story'],
      idea: ['نزوّد عربية، أو نسيبه، أو هو نفسه الإجابة', 'Add one more, leave it, or answer with it'],
      offline: ['قبل الخروج نسأل: إحنا ٧ والتاكسي بياخد ٤، نحتاج كام تاكسي؟', 'Ask: we are 7 and a taxi takes 4. How many taxis?'],
    },
  },
  {
    id: 'd-3-6', gen: 'sum', strategy: 'use-rest', numbers: [rule('/', [20, 79], [3, 9], [3, 9], { remainder: 'required' })],
    args: { way: 'remainder' },
    targetMs: 8000, types: ['word-problem', 'use-remainder', 'type-answer', 'missing-number', 'next-step', 'choose-number', 'true-false'],
    mistakes: ['forgot-the-question', 'remainder-too-big', 'multiple-too-big', 'neighbour-fact', 'off-by-one'], terms: ['remainder', 'word-problem', 'bar-model'],
    games: { learn: 'story-bar' },
    stories: storiesOf('d-3-6'),
    parent: {
      goal: ['يحل مسائل فيها باقي', 'Solve problems that have a remainder'],
      idea: ['٥٠ بيضة في علب ٦: ٨ علب كاملة', '50 eggs in boxes of 6: 8 full boxes'],
      offline: ['من المطبخ: ٢٠ بلحة في أطباق فيها ٦، كام طبق كامل وفاضل كام؟', '20 dates on plates of 6: how many full plates and how many extra?'],
    },
  },
]);
