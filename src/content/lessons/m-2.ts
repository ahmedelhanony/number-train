/** El Ayyat: the key tables */
import { rule, stage } from './draft';

export default stage('m-2', { targetMs: 3000, terms: ['times-table', 'multiplication', 'product'] }, [
  {
    id: 'm-2-1', gen: 'table', args: { way: 'double' }, strategy: 'double', youtube: { ar: ['aT_SXpWHV84'] },
    numbers: [rule('*', [2, 10], 2), rule('*', 2, [2, 10])],
    types: ['choose-number', 'type-answer', 'missing-number', 'match-picture', 'color-array', 'hear-and-type', 'number-pattern', 'fact-family', 'word-problem'],
    mistakes: ['wrong-part', 'neighbour-fact', 'wrong-operation'],
    parent: {
      goal: ["يعرف جدول ٢ في ٣ ثواني", "Know the 2 times table in 3 seconds"],
      idea: ["في ٢ يعني العدد وتوأمه: ٧ × ٢ = ٧ + ٧ = ١٤", "Times 2 is the double: 7 × 2 = 7 + 7 = 14"],
      offline: ["نقول عدد، والطفل يوري توأمه بصوابع إيديه الاتنين أو بإيده وإيدنا.", "Say a number. The child shows its double with two hands, yours and theirs."],
    },
    stories: [
      { op: '*', text: ["كل ولد معاه فردتين شراب. عندنا {a} جوز، يعني كام فردة من {b}؟", "Socks come in groups of {b}. We have {a} groups. How many socks?"] },
      { op: '*', text: ["في القطر {a} دكك، وكل دكة بتشيل {b:rider}. كام راكب؟", "The train has {a} benches for {b:rider} each. How many riders?"] },
      { op: '*', text: ["عملنا {a} ساندوتشات، وفي كل ساندوتش {b} حتت طعمية. كام حتة؟", "We made {a} sandwiches with {b} falafel in each. How many falafel?"] },
      { op: '*', text: ["في البحر {a:boat}، وفي كل مركب {b} مجاديف. كام مجداف؟", "There are {a:boat} with {b} oars each. How many oars?"] },
    ],
  },
  {
    id: 'm-2-2', gen: 'table', args: { way: 'tens' }, strategy: 'tens',
    numbers: [rule('*', [2, 10], 10), rule('*', 10, [2, 10])],
    types: ['choose-number', 'type-answer', 'missing-number', 'match-picture', 'color-array', 'true-false', 'compare', 'word-problem'],
    mistakes: ['lost-zero', 'wrong-operation', 'neighbour-fact'],
    parent: {
      goal: ["يعرف جدول ١٠ في ٣ ثواني", "Know the 10 times table in 3 seconds"],
      idea: ["٦ × ١٠ يعني ٦ عشرات، وكل عشرة حزمة: ٦٠", "6 × 10 is six tens, so 60"],
      offline: ["نعمل حزم من ١٠ خلة سنان بأستك، ونسأل: ٦ حزم فيهم كام؟", "Tie toothpicks in bundles of 10 with a band. Ask how many are in 6 bundles."],
    },
    stories: [
      { op: '*', text: ["في المكتبة {a:bag} أقلام، وكل شنطة فيها {b:coin} للفكة. كام عملة؟", "There are {a:bag} with {b:coin} in each. How many coins?"] },
      { op: '*', text: ["القطر فيه {a:wagon}، وكل عربية فيها {b:rider}. كام راكب؟", "The train has {a:wagon} with {b:rider} each. How many riders?"] },
      { op: '*', text: ["اشترينا {a:box} كبريت للرحلة، وفي كل علبة {b} عيدان. كام عود؟", "We have {a:box} with {b} sticks each. How many sticks?"] },
      { op: '*', text: ["في السوق رصوا {a:crate}، وفي كل قفص {b} مانجات. كام مانجة؟", "The market has {a:crate} with {b} mangoes each. How many mangoes?"] },
    ],
  },
  {
    id: 'm-2-3', gen: 'table', args: { way: 'half-of-ten' }, strategy: 'half-of-ten',
    numbers: [rule('*', [2, 10], 5), rule('*', 5, [2, 10])],
    types: ['choose-number', 'type-answer', 'missing-number', 'next-step', 'color-array', 'number-pattern', 'hear-and-type', 'word-problem'],
    mistakes: ['forgot-to-halve', 'lost-zero', 'neighbour-fact'],
    parent: {
      goal: ["يعرف جدول ٥ في ٣ ثواني", "Know the 5 times table in 3 seconds"],
      idea: ["الخمسة نص العشرة: ٨ × ١٠ = ٨٠، يبقى ٨ × ٥ = ٤٠", "5 is half of 10: 8 × 10 = 80, so 8 × 5 = 40"],
      offline: ["نعد صوابع أيادي: ٨ إيدين فيهم كام صباع؟ نحسبها نص ٨ عشرات.", "Ask how many fingers 8 hands have. Work it out as half of 8 tens."],
    },
    stories: [
      { op: '*', text: ["في الملعب {a} فرق خماسي، وكل فريق {b:player}. كام لاعب؟", "There are {a} teams of {b:player}. How many players?"] },
      { op: '*', text: ["رسمنا {a} نجوم، وكل نجمة ليها {b} رؤوس. كام راس؟", "We draw {a} stars with {b} points each. How many points?"] },
      { op: '*', text: ["معانا {a} ورقات، كل ورقة بـ {b:pound}. معانا كام جنيه؟", "We have {a} notes of {b:pound} each. How many pounds?"] },
      { op: '*', text: ["الأسبوع فيه {b} أيام مدرسة. في {a} أسابيع، كام يوم؟", "A school week has {b} days. How many days in {a} weeks?"] },
    ],
  },
  {
    id: 'm-2-4', gen: 'squares', strategy: 'square',
    numbers: [rule('*', [2, 10], [2, 10])],
    types: ['color-array', 'match-picture', 'choose-number', 'type-answer', 'missing-number', 'flash', 'next-step', 'word-problem', 'true-false'],
    mistakes: ['added-factors', 'wrong-operation', 'wrong-part', 'neighbour-fact'],
    parent: {
      goal: ["يعرف المربعات لحد ١٠ × ١٠", "Know the square numbers up to 10 × 10"],
      idea: ["لو الصفوف قد العواميد الشكل مربع: ٤ × ٤ = ١٦", "When rows equal columns we get a square: 4 × 4 = 16"],
      offline: ["نرسم مربعات على ورق كراسة مربعات، ويعد: ٣ في ٣، ٤ في ٤.", "Draw squares on grid paper and count 3 by 3, then 4 by 4."],
    },
    stories: [
      { op: '*', text: ["شطرنج صغير فيه {a} صفوف، وفي كل صف {b} مربعات. كام مربع؟", "A small board has {a} rows of {b} squares. How many squares?"] },
      { op: '*', text: ["بلاط المطبخ {a} صفوف، وفي كل صف {b} بلاطات. كام بلاطة؟", "The kitchen floor has {a} rows of {b} tiles. How many tiles?"] },
      { op: '*', text: ["فيه {a:team}، وكل فريق {b:player}. كام لاعب؟", "There are {a:team} with {b:player} each. How many players?"] },
      { op: '*', text: ["زرعنا {a} صفوف شجر، وفي كل صف {b} شجرات. كام شجرة؟", "We plant {a} rows of {b} trees. How many trees?"] },
    ],
  },
  {
    id: 'm-2-5', gen: 'smell', strategy: 'smell-check',
    numbers: [rule('*', [2, 10], 5), rule('*', 5, [2, 10]), rule('*', [2, 10], 2), rule('*', [2, 10], 10)],
    types: ['fix-mistake', 'true-false', 'choose-number', 'type-answer', 'missing-number', 'compare', 'hear-and-type', 'number-pattern'],
    mistakes: ['wrong-operation', 'neighbour-fact', 'a-few-off'],
    parent: {
      goal: ["يكتشف الناتج المستحيل من آخر رقم", "Spot an impossible answer from its last digit"],
      idea: ["ناتج جدول ٥ آخره ٠ أو ٥، فـ ٧ × ٥ = ٣٢ مستحيل", "The 5 table ends in 0 or 5, so 7 × 5 = 32 cannot be"],
      offline: ["نقول نواتج ونغلط عمدًا، وهو يصقف لما يسمع ناتج مستحيل.", "Say answers and slip on purpose. The child claps at an impossible one."],
    },
  },
  {
    id: 'm-2-6', gen: 'fives-in', strategy: 'backwards',
    numbers: [rule('*', [2, 10], 5)],
    types: ['type-answer', 'choose-number', 'missing-number', 'word-problem', 'true-false', 'number-pattern', 'number-line', 'fact-family'],
    mistakes: ['wrong-operation', 'neighbour-fact', 'copied-number'],
    parent: {
      goal: ["يعرف كام خمسة في أي ناتج من جدول ٥", "Know how many fives are in a 5 table answer"],
      idea: ["كام خمسة في ٣٥؟ نفكر: ٧ خمسات يعملوا ٣٥، يبقى ٧", "How many fives in 35? Seven fives make 35, so 7"],
      offline: ["معانا ٣٥ جنيه، والحاجة بـ ٥. نحط عملة أو ورقة لكل حاجة ونعد كام حاجة نقدر نجيب.", "With 35 pounds and things costing 5, put 5 aside for each and count the things."],
    },
    stories: [
      { op: '*', text: ["معانا {a:pound}، والتذكرة بـ {b}. نجيب كام تذكرة؟", "We have {a:pound}. A ticket costs {b}. How many tickets?"] },
      { op: '*', text: ["{a:student} هيتقسموا فرق، كل فريق {b}. كام فريق؟", "{a:student} make teams of {b}. How many teams?"] },
      { op: '*', text: ["معانا {a:egg}، وفي كل طبق {b}. نملا كام طبق؟", "We have {a:egg} and put {b} on each plate. How many plates?"] },
      { op: '*', text: ["القطر فيه {a:rider} قاعدين {b} في كل صف. كام صف؟", "{a:rider} sit {b} to a row. How many rows?"] },
    ],
  },
]);
