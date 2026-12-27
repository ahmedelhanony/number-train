/** Mallawi: the two meanings of division */
import { storiesOf } from '../voice/divide';
import { rule, stage } from './draft';

export default stage('d-1', { targetMs: 5000, youtube: { ar: ['TVqkjibkdzg', 'EQBPq_FiO64'], en: ['KGMf314LUc0'] } }, [
  {
    id: 'd-1-1', gen: 'sum', strategy: 'share-turns', buildsOn: ['m-1-1', 'm-2-1'], numbers: [rule('/', [4, 30], [2, 6], [2, 6])],
    args: { way: 'share' },
    types: ['match-picture', 'choose-number', 'type-answer', 'missing-number', 'next-step', 'true-false', 'word-problem'],
    mistakes: ['neighbour-fact', 'wrong-operation'], terms: ['division', 'sharing', 'equal-groups'],
    stories: storiesOf('d-1-1'),
    parent: {
      goal: ['يوزّع لحد ٣٠ على ٦ بالتساوي', 'Share up to 30 equally among up to 6'],
      idea: ['كل واحد ياخد واحدة بالدور: ١٢ ÷ ٣ = ٤', 'One each in turns: 12 ÷ 3 = 4'],
      offline: ['نوزّع ١٢ معلقة على ٣ أطباق، طبق طبق، ونعدّ اللي في كل طبق.', 'Deal 12 spoons onto 3 plates one by one, then count each plate.'],
    },
  },
  {
    id: 'd-1-2', gen: 'sum', strategy: 'make-groups', numbers: [rule('/', [4, 30], [2, 6], [2, 8])],
    args: { way: 'groups' },
    types: ['match-picture', 'type-answer', 'choose-number', 'missing-number', 'make-question', 'true-false', 'word-problem'],
    mistakes: ['neighbour-fact', 'wrong-operation'], terms: ['division', 'grouping', 'equal-groups'],
    stories: storiesOf('d-1-2'),
    parent: {
      goal: ['يعرف هيعمل كام مجموعة', 'Find how many groups can be made'],
      idea: ['نعمل مجموعات من ٣ ونعدّ المجموعات: ١٢ ÷ ٣ = ٤', 'Make groups of 3 and count the groups: 12 ÷ 3 = 4'],
      offline: ['نلبّس الشرابات أزواج من كومة الغسيل، ونعدّ طلع كام زوج.', 'Pair up socks from the laundry and count the pairs.'],
    },
  },
  {
    id: 'd-1-3', gen: 'two-stories', strategy: 'two-meanings', numbers: [rule('/', [6, 30], [2, 6], [2, 9])],
    types: ['match-picture', 'choose-number', 'type-answer', 'missing-number', 'missing-sign', 'match-pairs', 'word-problem'],
    mistakes: ['neighbour-fact', 'wrong-operation'], terms: ['division', 'sharing', 'grouping', 'division-sign'],
    stories: storiesOf('d-1-3'),
    parent: {
      goal: ['يقرا علامة ÷ بالحكايتين', 'Read the ÷ sign both ways'],
      idea: ['١٢ ÷ ٣: نصيب كل واحد من التلاتة، أو كام مجموعة من تلاتة', '12 ÷ 3: each share of three, or how many threes'],
      offline: ['نوزّع ١٠ قطع خيار على اتنين، وبعدها نعمل منهم أزواج، ونقارن.', 'Split 10 cucumber pieces between two, then make pairs, and compare.'],
    },
  },
  {
    id: 'd-1-4', gen: 'sum', strategy: 'jump-back', numbers: [rule('/', [4, 30], [2, 5], [2, 8])],
    args: { way: 'jump-back' },
    types: ['number-line', 'type-answer', 'choose-number', 'next-step', 'missing-number', 'match-picture', 'word-problem'],
    mistakes: ['neighbour-fact', 'wrong-operation'], terms: ['division', 'skip-counting', 'repeated-addition', 'number-line'],
    games: { learn: 'station-jumps' },
    stories: storiesOf('d-1-4'),
    parent: {
      goal: ['يقسم بالطرح المتكرر', 'Divide by taking away again and again'],
      idea: ['ننط لورا لحد الصفر ونعدّ النطات: ١٢ − ٣ − ٣ − ٣ − ٣', 'Jump back to zero and count: 12 − 3 − 3 − 3 − 3'],
      offline: ['على السلم ننزل درجتين درجتين من الدرجة العاشرة ونعدّ النزلات.', 'Go down from the tenth stair two at a time and count the hops.'],
    },
  },
  {
    id: 'd-1-5', gen: 'sum', strategy: 'think-times', numbers: [rule('/', [6, 48], [2, 6], [2, 8])],
    args: { way: 'think-times' },
    targetMs: 3000, types: ['type-answer', 'missing-number', 'choose-number', 'fact-family', 'balance', 'true-false', 'match-picture', 'word-problem'],
    mistakes: ['neighbour-fact', 'wrong-operation'], terms: ['division', 'inverse-operation', 'fact-family', 'multiplication'],
    stories: storiesOf('d-1-5'),
    parent: {
      goal: ['يستخدم الضرب في القسمة', 'Use times facts to divide'],
      idea: ['٢٤ ÷ ٦ يعني ٦ في كام بـ ٢٤؟', '24 ÷ 6 asks: 6 times what is 24?'],
      offline: ['نقول «تلاتة في أربعة باتناشر»، والطفل يرد بمسألتين قسمة منها.', 'Say "three fours are twelve" and ask for two division facts from it.'],
    },
  },
  {
    id: 'd-1-6', gen: 'sum', strategy: 'one-and-self', numbers: [rule('/', 0, [2, 9]), rule('/', [2, 9], 1), rule('/', [2, 9], [2, 9], 1)],
    args: { way: 'one-and-self' },
    targetMs: 3000, types: ['type-answer', 'choose-number', 'missing-number', 'match-picture', 'true-false', 'compare', 'word-problem'],
    mistakes: ['div-self', 'times-zero'], terms: ['division', 'zero', 'one-more'],
    stories: storiesOf('d-1-6'),
    parent: {
      goal: ['يقسم على ١ وعلى العدد نفسه ويقسم الصفر', 'Divide by one, by itself, and share zero'],
      idea: ['٧ ÷ ١ = ٧، و٧ ÷ ٧ = ١، و٠ ÷ ٧ = ٠', '7 ÷ 1 = 7, 7 ÷ 7 = 1, and 0 ÷ 7 = 0'],
      offline: ['طبق فاضي و٤ أطباق صغيرة: كل طبق هياخد كام؟ ونجرّب ٤ بلحات على ٤.', 'Share an empty plate among 4, then share 4 dates among 4.'],
    },
  },
  {
    id: 'd-1-7', gen: 'halves', strategy: 'halve', numbers: [rule('/', [4, 40], 2), rule('/', [8, 40], 4)],
    targetMs: 3000, types: ['choose-number', 'type-answer', 'missing-number', 'true-false', 'match-picture', 'next-step', 'match-pairs', 'word-problem'],
    mistakes: ['halved-once', 'halved-twice', 'wrong-operation'], terms: ['half', 'quarter', 'division'],
    stories: storiesOf('d-1-7'),
    parent: {
      goal: ['يجيب النص والربع', 'Find a half and a quarter'],
      idea: ['٢٠ ÷ ٢ = ١٠، و٢٠ ÷ ٤ نص النص = ٥', '20 ÷ 2 = 10, and 20 ÷ 4 is half of that: 5'],
      offline: ['نقسم رغيف أو ورقة نصين، وبعدها كل نص نصين، ونعدّ الحتت.', 'Fold a sheet in half, then in half again, and count the parts.'],
    },
  },
  {
    id: 'd-1-8', gen: 'times-or-share', strategy: 'choose-op', numbers: [rule('*', [2, 5], [2, 6]), rule('/', [6, 30], [2, 5], [2, 6])],
    targetMs: 5000, types: ['word-problem', 'missing-sign', 'choose-number', 'type-answer', 'missing-number', 'match-picture', 'make-question'],
    mistakes: ['wrong-operation', 'neighbour-fact'], terms: ['bar-model', 'multiplication', 'division', 'word-problem'],
    games: { learn: 'story-bar' },
    stories: storiesOf('d-1-8'),
    parent: {
      goal: ['يختار الضرب ولا القسمة', 'Choose between times and divide'],
      idea: ['لو الكل معانا نقسم، ولو بندوّر على الكل نضرب', 'Know the whole? Divide. Looking for it? Multiply.'],
      offline: ['في المطبخ نسأل سؤالين: ٣ أطباق في كل واحد بلحتين، و٦ بلحات على ٣.', 'At home ask both: 3 plates of 2 dates, then 6 dates on 3 plates.'],
    },
  },
]);
