/** Sohag: long division by one digit. d-5-3 is the sample for lessons that are written cell by cell. */
import { storiesOf } from '../voice/divide';
import { rule, stage } from './draft';

export default stage('d-5', { targetMs: null, youtube: { ar: ['GmQelkgFwl8', 'Hw7LtU7z1B0', '-edXWOuS7Jc'], en: ['LGqBQrUYua4', 'up_xKZ6GeUg', 'KFzcwWTEDDI'] } }, [
  {
    id: 'd-5-1', gen: 'long-division', strategy: 'big-first', numbers: [rule('/', [222, 999], [2, 4], [111, 499])],
    args: { shape: 'even' },
    types: ['written', 'type-answer', 'choose-number', 'missing-number', 'estimate', 'true-false', 'word-problem'],
    mistakes: ['lost-leftover', 'digit-too-small', 'digit-too-big', 'neighbour-fact', 'off-by-one'], terms: ['long-division', 'sharing', 'place-value'],
    stories: storiesOf('d-5-1'),
    parent: {
      goal: ['يوزّع القطارات ثم العربيات ثم الركاب', 'Share trains, then wagons, then riders'],
      idea: ['٦٣٩ على ٣: قطرين، وعربية، وتلات ركاب لكل محطة', '639 by 3: each gets 2 trains, 1 wagon, 3 riders'],
      offline: ['بفلوس لعب: ميات وعشرات وآحاد على ٣ أطباق، ونبدأ بالميات.', 'Share play hundreds, tens and ones on 3 plates, hundreds first.'],
    },
  },
  {
    id: 'd-5-2', gen: 'long-division', strategy: 'write-it', numbers: [rule('/', [22, 99], [2, 4], [11, 49])],
    args: { shape: 'each-round' },
    types: ['written', 'next-step', 'order-steps', 'type-answer', 'choose-number', 'missing-number', 'word-problem', 'fix-mistake'],
    mistakes: ['lost-leftover', 'digit-too-small', 'digit-too-big', 'neighbour-fact', 'off-by-one'], terms: ['long-division', 'quotient', 'dividend', 'divisor'],
    stories: storiesOf('d-5-2'),
    parent: {
      goal: ['يكتب القسمة بالأربع خطوات', 'Write division in four steps'],
      idea: ['٨٤ ÷ ٢: نقسم، نضرب، نطرح، ننزّل', '84 ÷ 2: divide, multiply, subtract, bring down'],
      offline: ['الطفل يوزّع ٤٦ جنيه على ٢، ويحكي وإحنا نكتب اللي بيقوله.', 'The child shares 46 pounds by 2 and talks while you write.'],
    },
  },
  {
    id: 'd-5-3', gen: 'long-division', numbers: [rule('/', [42, 98], [3, 6], [12, 32], { carry: 'required' })], strategy: 'break-wagon', terms: ['long-division', 'regrouping', 'quotient', 'divisor'], buildsOn: ['d-5-2', 'd-4-4'],
    types: ['written', 'fix-mistake', 'next-step', 'order-steps', 'choose-number', 'type-answer', 'missing-number', 'word-problem'], mistakes: ['lost-leftover', 'digit-too-small', 'digit-too-big'],
    parent: {
      goal: ['يقسم عدد من خانتين لما تفضل عشرة: ٧٢ ÷ ٣ = ٢٤', 'Divide a two-digit number when a ten is left over: 72 ÷ 3 = 24'],
      idea: ['العشرة اللي فضلت نفكها ١٠، ونضمها على الآحاد، ونكمّل توزيع', 'Open the leftover ten into 10 ones, join them with the ones, and keep sharing'],
      offline: ['٥ عشرات جنيه و٢ جنيه على ٤ أطباق. نوزّع العشرات الأول، واللي تفضل نفكها جنيهات ونكمّل.', 'Share five 10-pound notes and 2 pounds on 4 plates. Share the tens first, change the last one, and go on.'],
    },
    stories: [
      { op: '/', text: ['في قطر سوهاج {a:rider}، هيتوزّعوا بالتساوي على {b:town}. نصيب كل بلد كام راكب؟', '{a:rider} are shared equally among {b:town}. How many riders does each town get?'] },
      { op: '/', text: ['فلاح جمع {a:orange}، ورصّهم في {b:crate} قد بعض. في كل قفص كام برتقانة؟', 'A farmer packs {a:orange} equally into {b:crate}. How many oranges are in each crate?'] },
      { op: '/', text: ['وصل المدرسة {a:book}، وهنرصّهم على {b:shelf} قد بعض. على كل رف كام كتاب؟', 'School got {a:book} for {b:shelf}, the same number on each. How many go on each shelf?'] },
      { op: '/', text: ['{a:student} رايحين الأقصر في {b:bus}، وفي كل أتوبيس نفس العدد. في كل أتوبيس كام تلميذ؟', '{a:student} ride to Luxor in {b:bus}, the same number in each. How many are in each bus?'] },
    ],
  },
  {
    id: 'd-5-4', gen: 'long-division', strategy: 'no-pictures', numbers: [rule('/', [52, 99], [3, 7], [12, 32], { carry: 'required' })],
    types: ['written', 'order-steps', 'fix-mistake', 'next-step', 'type-answer', 'choose-number', 'missing-number', 'word-problem'],
    mistakes: ['lost-leftover', 'digit-too-small', 'digit-too-big', 'neighbour-fact', 'off-by-one'], terms: ['long-division', 'regrouping', 'quotient'],
    stories: storiesOf('d-5-4'),
    parent: {
      goal: ['يقسم عدد من خانتين من غير صور', 'Divide two digits without pictures'],
      idea: ['٩٦ ÷ ٤ = ٢٤، و٧٥ ÷ ٥ = ١٥', '96 ÷ 4 = 24 and 75 ÷ 5 = 15'],
      offline: ['الطفل يشرح لك ٧٢ ÷ ٤ خطوة خطوة كأنك إنت التلميذ.', 'The child teaches you 72 ÷ 4 step by step.'],
    },
  },
  {
    id: 'd-5-5', gen: 'long-division', strategy: 'keep-rest', numbers: [rule('/', [35, 99], [3, 8], [11, 32], { carry: 'required', remainder: 'required' })],
    types: ['written', 'type-answer', 'choose-number', 'missing-number', 'next-step', 'fix-mistake', 'word-problem'],
    mistakes: ['digit-too-small', 'digit-too-big', 'remainder-too-big', 'multiple-too-big', 'neighbour-fact', 'off-by-one', 'forgot-the-question'], terms: ['long-division', 'remainder', 'check'],
    stories: storiesOf('d-5-5'),
    parent: {
      goal: ['يقسم بالمطولة ويقول الباقي', 'Do long division with a remainder'],
      idea: ['٨٥ ÷ ٦ = ١٤ والباقي ١', '85 ÷ 6 = 14, remainder 1'],
      offline: ['٥٠ ورقة على ٤ إخوات: كل واحد كام وفاضل كام؟ ونكتبها.', 'Share 50 slips among 4 and write each share and the rest.'],
    },
  },
  {
    id: 'd-5-6', gen: 'long-division', strategy: 'keep-going', numbers: [rule('/', [444, 996], [3, 6], [112, 249], { carry: 'required' })],
    types: ['written', 'order-steps', 'fix-mistake', 'next-step', 'type-answer', 'choose-number', 'missing-number', 'estimate', 'word-problem'],
    mistakes: ['lost-leftover', 'digit-too-small', 'digit-too-big', 'neighbour-fact', 'off-by-one'], terms: ['long-division', 'hundreds', 'regrouping'],
    stories: storiesOf('d-5-6'),
    parent: {
      goal: ['يقسم عدد من ٣ خانات', 'Divide a three-digit number'],
      idea: ['٦٤٨ ÷ ٤ = ١٦٢', '648 ÷ 4 = 162'],
      offline: ['سعر ٣ حاجات قد بعض مع بعض ٥٢٥ جنيه: الواحدة بكام؟', 'Three equal items cost 525 pounds. What does one cost?'],
    },
  },
  {
    id: 'd-5-7', gen: 'long-division', strategy: 'open-train', numbers: [rule('/', [126, 595], [3, 9], [21, 99], { carry: 'required' })],
    args: { shape: 'small-first' },
    types: ['written', 'estimate', 'between', 'next-step', 'type-answer', 'choose-number', 'missing-number', 'fix-mistake', 'word-problem'],
    mistakes: ['lost-leftover', 'digit-too-small', 'digit-too-big', 'neighbour-fact', 'off-by-one'], terms: ['long-division', 'regrouping', 'estimate'],
    stories: storiesOf('d-5-7'),
    parent: {
      goal: ['يقسم لما أول رقم يبقى صغير', 'Divide when the first digit is too small'],
      idea: ['٢٤٥ ÷ ٧: القطرين يتفكوا ٢٠ عربية، ومع الأربعة ٢٤', '245 ÷ 7: open 2 trains into 20 wagons, making 24'],
      offline: ['بفلوس لعب: ميتين مش بيتقسموا ميات على ٥، نفكهم عشرات.', 'With play money, change 2 hundreds into tens to share by 5.'],
    },
  },
  {
    id: 'd-5-8', gen: 'long-division', strategy: 'zero-middle', numbers: [rule('/', [204, 999], [2, 9], [102, 409], { zeroIn: 'quotient' })],
    args: { shape: 'middle-zero' },
    types: ['written', 'fix-mistake', 'next-step', 'estimate', 'type-answer', 'choose-number', 'missing-number', 'word-problem'],
    mistakes: ['lost-zero', 'extra-zero', 'digit-too-small', 'digit-too-big', 'neighbour-fact'], terms: ['long-division', 'zero', 'place-value'],
    stories: storiesOf('d-5-8'),
    parent: {
      goal: ['يكتب الصفر في نص الناتج', 'Keep the zero inside the answer'],
      idea: ['٦١٢ ÷ ٦ = ١٠٢', '612 ÷ 6 = 102'],
      offline: ['نوزّع ٣ ورقات بمية و٦ جنيه على ٣: مفيش عشرات، يبقى صفر.', 'Share 3 hundred notes and 6 coins by 3: no tens means zero.'],
    },
  },
  {
    id: 'd-5-9', gen: 'long-division', strategy: 'zero-end', numbers: [rule('/', [240, 990], [3, 8], [30, 240], { remainder: 'required' }), rule('/', [240, 990], [3, 8], [30, 240])],
    args: { shape: 'end-zero' },
    types: ['written', 'type-answer', 'choose-number', 'missing-number', 'next-step', 'fix-mistake', 'word-problem'],
    mistakes: ['lost-zero', 'extra-zero', 'digit-too-small', 'neighbour-fact', 'off-by-one', 'forgot-the-question', 'remainder-too-big', 'multiple-too-big'], terms: ['long-division', 'zero', 'remainder'],
    stories: storiesOf('d-5-9'),
    parent: {
      goal: ['يكتب الصفر في آخر الناتج', 'Keep the zero at the end'],
      idea: ['٨٤٢ ÷ ٧ = ١٢٠ والباقي ٢', '842 ÷ 7 = 120, remainder 2'],
      offline: ['نسأل: ٦٠٥ جنيه على ٥، وبعدها ٦٠٢ على ٥. فين الصفر؟', 'Try 600 and then 602 pounds by 5. Where is the zero?'],
    },
  },
  {
    id: 'd-5-10', gen: 'long-division', strategy: 'long-numbers', numbers: [rule('/', [1000, 9999], [2, 9], [201, 4999], { carry: 'required' }), rule('/', [10000, 99999], [2, 9], [1201, 29999], { carry: 'required' })],
    types: ['written', 'fix-mistake', 'next-step', 'estimate', 'between', 'type-answer', 'choose-number', 'missing-number', 'word-problem'],
    mistakes: ['lost-zero', 'digit-too-small', 'digit-too-big', 'neighbour-fact', 'off-by-one', 'off-by-hundred'], terms: ['long-division', 'thousands', 'estimate'],
    stories: storiesOf('d-5-10'),
    parent: {
      goal: ['يقسم أعداد من ٤ و٥ خانات', 'Divide four and five digit numbers'],
      idea: ['٥٢٣٦ ÷ ٤ = ١٣٠٩', '5236 ÷ 4 = 1309'],
      offline: ['نحسب: مصاريف ٣ شهور ٤٥٦٩ جنيه، الشهر كام بالتساوي؟', 'Three months cost 4569 pounds. What is one month, equally?'],
    },
  },
  {
    id: 'd-5-11', gen: 'long-division', strategy: 'short-division', numbers: [rule('/', [324, 996], [2, 6], [104, 399], { carry: 'required' })],
    types: ['type-answer', 'written', 'next-step', 'choose-number', 'missing-number', 'estimate', 'fix-mistake', 'word-problem'],
    mistakes: ['lost-leftover', 'digit-too-small', 'digit-too-big', 'neighbour-fact', 'off-by-one'], terms: ['short-division', 'long-division', 'divisor'],
    stories: storiesOf('d-5-11'),
    parent: {
      goal: ['يقسم في سطر واحد', 'Divide in one short line'],
      idea: ['٦٤٨ ÷ ٤: اللي يفضل نكتبه صغير قبل الرقم اللي بعده', '648 ÷ 4: write each leftover small before the next digit'],
      offline: ['الطفل يقسم ٨٤٠ على ٤ شفوي، ويقول اللي بيفضل كل مرة.', 'The child divides 840 by 4 aloud, saying each leftover.'],
    },
  },
  {
    id: 'd-5-12', gen: 'long-division', strategy: 'detective', numbers: [rule('/', [144, 999], [3, 9], [24, 299], { carry: 'required' })],
    types: ['fix-mistake', 'written', 'missing-number', 'true-false', 'type-answer', 'choose-number', 'next-step', 'word-problem'],
    mistakes: ['lost-leftover', 'digit-too-small', 'digit-too-big', 'neighbour-fact', 'off-by-one'], terms: ['check', 'long-division', 'inverse-operation'],
    games: { learn: 'mistake-detective' },
    stories: storiesOf('d-5-12'),
    parent: {
      goal: ['يلاقي الخطوة الغلط ويتأكد بالضرب', 'Find the faulty step and check by times'],
      idea: ['١٦٢ × ٤ = ٦٤٨، يبقى القسمة مظبوطة', '162 × 4 = 648, so the division is right'],
      offline: ['حل قسمة وفيها رقم غلط بالقصد، والطفل يلاقيه ويقول ليه.', 'Solve one with a deliberate slip for the child to catch.'],
    },
  },
  {
    id: 'd-5-13', gen: 'long-division', strategy: 'plan-problem', numbers: [rule('/', [204, 999], [4, 9], [24, 199]), rule('/', [204, 999], [4, 9], [24, 199], { remainder: 'required' })],
    types: ['word-problem', 'use-remainder', 'written', 'type-answer', 'choose-number', 'missing-number', 'estimate'],
    mistakes: ['forgot-the-question', 'lost-leftover', 'neighbour-fact', 'off-by-one', 'remainder-too-big', 'multiple-too-big'], terms: ['word-problem', 'long-division', 'remainder'],
    games: { learn: 'story-bar' },
    stories: storiesOf('d-5-13'),
    parent: {
      goal: ['يحل مسائل كبيرة بالقسمة المطولة', 'Solve big problems with long division'],
      idea: ['٩٥٠ تلميذ على ٨ أتوبيسات: ١١٨ والباقي ٦', '950 students in 8 buses: 118 each, 6 left'],
      offline: ['من الحياة: مصروف ١٥٠ جنيه على ٧ أيام، اليوم كام وفاضل كام؟', 'Split 150 pounds over 7 days: how much a day, what is left?'],
    },
  },
]);
