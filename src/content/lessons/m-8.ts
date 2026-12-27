/** El Minya: two digits and more */
import { rule, stage } from './draft';

export default stage('m-8', { targetMs: null }, [
  {
    id: 'm-8-1', gen: 'whole-tens', strategy: 'times-then-ten', targetMs: 10000,
    numbers: [rule('*', [12, 49], [20, 90])],
    types: ['build-number', 'next-step', 'type-answer', 'choose-number', 'missing-number', 'true-false', 'estimate', 'written', 'word-problem'],
    mistakes: ['lost-zero', 'extra-zero', 'wrong-operation'],
    terms: ['tens', 'place-value', 'product'],
    parent: {
      goal: ["يضرب في عشرات كاملة", "Multiply by whole tens"],
      idea: ["٢٣ × ٤٠ = ٢٣ × ٤ × ١٠ = ٩٢٠", "23 × 40 = 23 × 4 × 10 = 920"],
      offline: ["نحسب تمن ٢٠ كيس من حاجة سعرها ١٢: نحسب كيسين وبعدين في عشرة.", "Price 20 bags at 12 each: find 2 bags, then take ten times that."],
    },
    stories: [
      { op: '*', text: ["القطر فيه {b:wagon}، وفي كل عربية {a:rider}. كام راكب؟", "A train has {b:wagon} with {a:rider} each. How many riders?"] },
      { op: '*', text: ["المخزن فيه {b} رفوف، على كل رف {a:box}. كام علبة؟", "A store has {b} shelves of {a:box} each. How many boxes?"] },
      { op: '*', text: ["الدقيقة فيها {a} نقطة من الحنفية. في {b} دقيقة كام نقطة؟", "A tap drips {a} drops a minute. How many in {b} minutes?"] },
      { op: '*', text: ["معانا {b:bag}، في كل شنطة {a:coin}. كام عملة؟", "We have {b:bag} with {a:coin} each. How many coins?"] },
    ],
  },
  {
    id: 'm-8-2', gen: 'box-four', strategy: 'four-parts', targetMs: null,
    numbers: [rule('*', [12, 39], [12, 29])],
    types: ['fill-box', 'type-answer', 'choose-number', 'next-step', 'missing-number', 'estimate', 'between', 'word-problem', 'written'],
    mistakes: ['missing-parts', 'lost-second-zero', 'added-part'],
    terms: ['area-model', 'partial-products', 'splitting'],
    parent: {
      goal: ["يضرب عددين من خانتين بصندوق أربع خانات", "Multiply two two-digit numbers with four boxes"],
      idea: ["٢٣ × ١٤ = ٢٠٠ + ٨٠ + ٣٠ + ١٢ = ٣٢٢", "23 × 14 = 200 + 80 + 30 + 12 = 322"],
      offline: ["نرسم على البلاط أو الورق مستطيل ونقسمه أربع حتت، وكل واحد يحسب حتتين.", "Draw a rectangle split into four on paper; each of you works two parts."],
    },
    stories: [
      { op: '*', text: ["المسرح فيه {a} صف، وفي كل صف {b:chair}. كام كرسي؟", "A theater has {a} rows of {b:chair}. How many chairs?"] },
      { op: '*', text: ["المدرسة فيها {b} فصل، في كل فصل {a:student}. كام تلميذ؟", "A school has {b} classes of {a:student}. How many students?"] },
      { op: '*', text: ["الصينية فيها {a:cookie}، وعملنا {b} صينية. كام بسكوتة؟", "A tray holds {a:cookie}. We bake {b} trays. How many?"] },
      { op: '*', text: ["السجادة فيها {a} صف ورد، في كل صف {b:flower}. كام وردة؟", "A rug has {a} rows of {b:flower}. How many flowers?"] },
    ],
  },
  {
    id: 'm-8-3', gen: 'two-lines', strategy: 'two-lines', targetMs: null,
    numbers: [rule('*', [13, 49], [12, 39])],
    types: ['written', 'next-step', 'type-answer', 'choose-number', 'missing-number', 'fix-mistake', 'estimate', 'between', 'word-problem'],
    mistakes: ['lost-second-zero', 'missing-parts', 'forgot-carry'],
    terms: ['partial-products', 'standard-algorithm', 'area-model'],
    parent: {
      goal: ["يجمع الأربع نواتج في سطرين", "Pack the four parts into two lines"],
      idea: ["٢٣ × ١٤ = ٩٢ + ٢٣٠ = ٣٢٢، والسطر التاني آخره صفر", "23 × 14 = 92 + 230 = 322, and line two ends in zero"],
      offline: ["قبل السطر التاني يسأل بصوت: بضرب في ١ ولا في ١٠؟ ونصقف للسؤال.", "Before line two, the child asks aloud: by 1 or by 10? Cheer the question."],
    },
    stories: [
      { op: '*', text: ["الأتوبيس بيعمل {b} رحلة، وكل رحلة {a:rider}. شال كام راكب؟", "A bus makes {b} trips with {a:rider}. How many riders?"] },
      { op: '*', text: ["الكتاب فيه {a} صفحة، وعندنا {b:book}. كام صفحة؟", "A book has {a} pages. We have {b:book}. How many pages?"] },
      { op: '*', text: ["العلبة فيها {a} دبوس، واشترينا {b:box}. كام دبوس؟", "A box has {a} pins. We buy {b:box}. How many pins?"] },
      { op: '*', text: ["الجنينة فيها {b} خط زرع، في كل خط {a} شتلة. كام شتلة؟", "A garden has {b} lines of {a} plants. How many plants?"] },
    ],
  },
  {
    id: 'm-8-4', gen: 'column-mul', strategy: 'two-by-two', targetMs: null,
    numbers: [rule('*', [34, 89], [25, 69])],
    types: ['written', 'fix-mistake', 'type-answer', 'choose-number', 'missing-number', 'estimate', 'between', 'next-step', 'word-problem', 'build-number'],
    mistakes: ['lost-second-zero', 'missing-parts', 'forgot-carry'],
    terms: ['standard-algorithm', 'carrying', 'partial-products'],
    parent: {
      goal: ["يضرب رقمين في رقمين بالحمل", "Multiply two digits by two, with carrying"],
      idea: ["٤٦ × ٣٥ = ٢٣٠ + ١٬٣٨٠ = ١٬٦١٠", "46 × 35 = 230 + 1,380 = 1,610"],
      offline: ["يحل مسألة واحدة على ورقة مربعات، رقم في كل مربع، ونراجعها سوا.", "Solve one on grid paper, one digit per square, and review it together."],
    },
    stories: [
      { op: '*', text: ["المزرعة فيها {a} نخلة، وكل نخلة {b:kilo} بلح. كام كيلو؟", "A farm has {a} palms with {b:kilo} each. How many kilos?"] },
      { op: '*', text: ["الرحلة فيها {a:child}، وكل طفل دفع {b:pound}. اتجمع كام؟", "{a:child} each pay {b:pound}. How much money is that?"] },
      { op: '*', text: ["المصنع بيعمل {a} علبة في الساعة. في {b} ساعة كام علبة؟", "A factory makes {a} cans an hour. How many in {b} hours?"] },
      { op: '*', text: ["المكتبة اشترت {b} كرتونة، في كل كرتونة {a} كراسة. كام كراسة؟", "A shop buys {b} cartons of {a} notebooks. How many?"] },
    ],
  },
  {
    id: 'm-8-5', gen: 'column-mul', strategy: 'three-by-two', targetMs: null,
    numbers: [rule('*', [124, 489], [23, 69])],
    types: ['written', 'fix-mistake', 'type-answer', 'choose-number', 'missing-number', 'estimate', 'between', 'next-step'],
    mistakes: ['lost-second-zero', 'forgot-carry', 'off-by-hundred'],
    terms: ['standard-algorithm', 'carrying', 'estimate'],
    parent: {
      goal: ["يضرب تلات خانات في خانتين", "Multiply three digits by two"],
      idea: ["٢٤٧ × ٣٦ = ١٬٤٨٢ + ٧٬٤١٠ = ٨٬٨٩٢", "247 × 36 = 1,482 + 7,410 = 8,892"],
      offline: ["يقدر الأول: ٢٥٠ × ٤٠ حوالي كام؟ وبعد ما يحل يقارن.", "Estimate first: about what is 250 × 40? Solve, then compare."],
    },
  },
  {
    id: 'm-8-6', gen: 'zeros-inside', strategy: 'zeros-inside', targetMs: null,
    numbers: [rule('*', [102, 909], [12, 49]), rule('*', [102, 909], [20, 90])],
    types: ['written', 'fix-mistake', 'type-answer', 'choose-number', 'missing-number', 'estimate', 'between', 'next-step'],
    mistakes: ['skipped-zero', 'lost-second-zero', 'forgot-carry'],
    terms: ['zero', 'standard-algorithm', 'place-value'],
    parent: {
      goal: ["يضرب أعداد فيها أصفار من غير ما ينط خانة", "Multiply numbers with zeros without losing a place"],
      idea: ["٢٠٨ × ٣٤ = ٧٬٠٧٢، و٣٠٥ × ٤٠ = ١٢٬٢٠٠", "208 × 34 = 7,072, and 305 × 40 = 12,200"],
      offline: ["نكتب عدد فيه صفر، ونسأل: لو شلنا الصفر العدد يبقى كام؟ ليه اتغير؟", "Write a number with a zero, remove the zero, and ask why the number changed."],
    },
  },
  {
    id: 'm-8-7', gen: 'column-mul', strategy: 'any-by-any', targetMs: null,
    numbers: [rule('*', [112, 489], [112, 289])],
    types: ['written', 'fix-mistake', 'type-answer', 'choose-number', 'missing-number', 'estimate', 'between', 'next-step'],
    mistakes: ['lost-second-zero', 'forgot-carry', 'off-by-hundred'],
    terms: ['standard-algorithm', 'partial-products', 'estimate'],
    parent: {
      goal: ["يضرب أي عدد في أي عدد بصبر وترتيب", "Multiply any two numbers, patiently and neatly"],
      idea: ["٣١٢ × ١٢٥ = ٣٩٬٠٠٠: تلات سطور وبعدين نجمعهم", "312 × 125 = 39,000: three lines, then add them"],
      offline: ["نقسم الشغل: هو يعمل سطرين وإحنا سطر، ونجمع سوا.", "Share the work: the child does two lines, you do one, then add together."],
    },
  },
  {
    id: 'm-8-8', gen: 'head-or-paper', strategy: 'mind-or-paper', targetMs: 10000,
    numbers: [rule('*', 99, [12, 49]), rule('*', 25, [12, 48]), rule('*', 50, [12, 48])],
    types: ['fastest-way', 'type-answer', 'choose-number', 'next-step', 'missing-number', 'estimate', 'true-false', 'compare', 'written', 'word-problem'],
    mistakes: ['longer-way', 'off-by-one', 'forgot-to-halve'],
    terms: ['compensation', 'doubling-and-halving', 'product'],
    games: { apply: 'ticket-window' },
    parent: {
      goal: ["يختار: دماغه ولا الورقة", "Choose between head and paper"],
      idea: ["٢٥ × ١٦ = ١٠٠ × ٤ = ٤٠٠، و٩٩ × ٢٣ = ٢٬٣٠٠ − ٢٣", "25 × 16 = 100 × 4 = 400, and 99 × 23 = 2,300 − 23"],
      offline: ["نقول مسائل، وهو يرفع إيده «دماغ» أو يشاور على القلم، ويشرح ليه.", "Call out products. The child taps their head or a pencil, then says why."],
    },
    stories: [
      { op: '*', text: ["معانا {b} ورقة من فئة {a:pound}. معانا كام؟", "We have {b} notes of {a:pound}. How much is that?"] },
      { op: '*', text: ["الشريط طوله {a:meter}، ومعانا {b} شرايط. كام متر؟", "A ribbon is {a:meter}. We have {b}. How many meters?"] },
      { op: '*', text: ["الصندوق فيه {a} مسمار، واشترينا {b} صندوق. كام مسمار؟", "A box has {a} nails. We buy {b} boxes. How many nails?"] },
      { op: '*', text: ["الباخرة بتشيل {a:rider}، وعملت {b} رحلة. شالت كام؟", "A ferry takes {a:rider} and makes {b} trips. How many?"] },
    ],
  },
]);
