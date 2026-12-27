/** The number path, 0 to 10: before, after, back, from any number, order and places in a queue. */
import { rule, stage } from './draft';

const range: [number, number] = [0, 10];
export default stage('g-4', { terms: ['number-line', 'before', 'after'] }, [
  {
    id: 'g-4-1', gen: 'garden-walk', strategy: 'one-step-on', args: { range, dir: 'after', seq: [1] }, numbers: [rule('count', [2, 9])],
    types: ['before-after', 'hidden-number', 'number-line', 'hear-pick', 'drag-number'], mistakes: ['wrong-way', 'stopped-early', 'off-by-one'], terms: ['after', 'one-more', 'number-line'], youtube: { ar: ['id-xFlxnuL4'] },
    parent: {
      goal: ['يقول اللي بعد الرقم على طول', 'Say the next number right away'],
      idea: ['بعد ٦ ييجي ٧، من غير ما نبدأ من واحد', 'After 6 comes 7, with no restart from one'],
      offline: ['وإحنا طالعين السلم، نقف على سلمة ونقول رقمها، والطفل يقول رقم اللي فوقها.', 'On the stairs, stop on a step and say its number. Your child says the number of the next one.'],
    },
  },
  {
    id: 'g-4-2', gen: 'garden-walk', strategy: 'one-step-back', args: { range, dir: 'before' }, numbers: [rule('count', [1, 9])],
    types: ['before-after', 'hidden-number', 'number-line', 'hear-pick', 'order-three'], mistakes: ['wrong-way', 'stopped-early', 'look-alike'], terms: ['before', 'one-less', 'number-line'], youtube: { ar: ['id-xFlxnuL4'] },
    parent: {
      goal: ['يقول اللي قبل الرقم على طول', 'Say the number before right away'],
      idea: ['قبل ٦ ييجي ٥: خطوة واحدة لورا', 'Before 6 comes 5: one step back'],
      offline: ['نرقّم ورق من ١ لـ ١٠ على الأرض. الطفل يقف على رقم، ويقول اللي وراه قبل ما يبص.', 'Lay papers numbered 1 to 10 on the floor. From any paper, your child names the one behind before looking.'],
    },
  },
  {
    id: 'g-4-3', gen: 'garden-walk', strategy: 'count-down', args: { range, dir: 'before', seq: [-1] }, numbers: [rule('count', [0, 7])], stops: 3, terms: ['counting-back', 'zero', 'order'],
    types: ['drag-number', 'before-after', 'hidden-number', 'number-line', 'order-three'], mistakes: ['stopped-early', 'jumped-twice', 'wrong-way', 'off-by-one'], youtube: { ar: ['NO1H18sQIo8'] },
    parent: {
      goal: ['يعدّ لورا من ١٠ لحد صفر', 'Count back from 10 to zero'],
      idea: ['الصاروخ: ١٠، ٩، ٨، لحد صفر ويطير', 'Rocket count: 10, 9, 8, down to zero and lift off'],
      offline: ['الطفل يقعد القرفصا ويعدّ من ١٠ لصفر، وعند صفر ينطّ لفوق زي الصاروخ.', 'Your child crouches, counts from 10 to zero, then jumps up like a rocket.'],
    },
  },
  {
    id: 'g-4-4', gen: 'garden-walk', strategy: 'start-anywhere', args: { range, seq: [1] }, numbers: [rule('count', [4, 10])], terms: ['counting-on', 'after', 'order'],
    types: ['drag-number', 'choose-number', 'hidden-number', 'before-after', 'number-line'], mistakes: ['stopped-early', 'jumped-twice', 'wrong-way', 'off-by-one'], youtube: {},
    parent: {
      goal: ['يعدّ من أي رقم من غير ما يرجع لواحد', 'Count on from any number without going back to one'],
      idea: ['نبدأ من ٤: خمسة، ستة، سبعة', 'Start at 4: five, six, seven'],
      offline: ['نقول «أربعة» ونرمي للطفل كورة، يقول «خمسة» ويرميها، ونكمّل لحد تسعة.', 'Say four and toss a ball. Your child says five and tosses it back, on up to nine.'],
    },
  },
  {
    id: 'g-4-5', gen: 'garden-walk', strategy: 'count-then-compare', args: { range }, numbers: [rule('count', [1, 10])], terms: ['more', 'fewer', 'compare'],
    types: ['more-less', 'match-quantity', 'order-three', 'count-touch', 'match-pairs'], mistakes: ['wrong-group-picked', 'not-equal', 'counted-twice', 'stopped-early'], youtube: { ar: ['nQ-v9tX3kHc'] },
    parent: {
      goal: ['يقارن مجموعتين بالعدد مش بالحجم', 'Compare groups by number, not by size'],
      idea: ['٧ حبات صغيرة أكتر من ٥ حبات كبيرة', '7 small things are more than 5 big ones'],
      offline: ['خمس برتقانات وسبع حبات ترمس. نسأل: مين أكبر؟ ومين أكتر؟ ونعدّ الاتنين.', 'Set out five oranges and seven lupin beans. Ask which is bigger and which is more, then count both.'],
    },
  },
  {
    id: 'g-4-6', gen: 'garden-walk', strategy: 'smallest-first', args: { range, seq: [1, -1] }, numbers: [rule('count', [3, 7])], terms: ['order', 'before', 'between'],
    types: ['order-three', 'hidden-number', 'before-after', 'drag-number', 'number-line'], mistakes: ['wrong-way', 'stopped-early', 'jumped-twice', 'off-by-one'], youtube: { ar: ['id-xFlxnuL4'] },
    parent: {
      goal: ['يرتّب الأعداد ويلاقي الناقص', 'Put numbers in order and find the missing one'],
      idea: ['٣ وبعدين ٥ وبعدين ٧: من الصغير للكبير', '3, then 5, then 7: smallest first'],
      offline: ['نكتب أرقام على ورق من ١ لـ ١٠ ونخبّي واحدة، والطفل يرصّهم ويقول مين الناقص.', 'Write 1 to 10 on slips, hide one, and let your child line them up and name the missing one.'],
    },
  },
  {
    id: 'g-4-7', gen: 'garden-walk', strategy: 'place-in-line', args: { range, ordinal: true }, numbers: [rule('count', [1, 10])], stops: 3, terms: ['ordinal-numbers', 'order', 'place'],
    types: ['hear-pick', 'choose-number', 'order-three', 'hidden-number'], mistakes: ['stopped-early', 'counted-twice', 'wrong-side', 'off-by-one'], youtube: {},
    parent: {
      goal: ['يعرف الأول والتاني لحد العاشر', 'Know first, second, up to tenth'],
      idea: ['الترتيب بيقول المكان: التالت واحد بس', 'A place is one spot: only one is third'],
      offline: ['نرصّ لعب في طابور قدام «شباك تذاكر» ونسأل: مين الأول؟ ومين التالت؟', 'Line up toys at a pretend ticket window and ask who is first and who is third.'],
    },
  },
  {
    id: 'g-4-8', gen: 'garden-walk', strategy: 'fewer-steps', args: { range, near: 5 }, numbers: [rule('count', [1, 9])], terms: ['number-line', 'between', 'compare'],
    types: ['choose-number', 'number-line', 'hidden-number', 'before-after', 'order-three'], mistakes: ['wrong-way', 'copied-number', 'far-guess', 'stopped-early'], youtube: {},
    parent: {
      goal: ['يعرف الرقم أقرب لصفر ولا ٥ ولا ١٠', 'Tell if a number is closer to 0, 5 or 10'],
      idea: ['من ٨ لـ ١٠ خطوتين، ولـ ٥ تلاتة', 'From 8 it is 2 steps to 10 and 3 to 5'],
      offline: ['نرصّ ١١ بلاطة ورق من صفر لـ ١٠، والطفل يقف على ٨ ويعدّ خطواته للخمسة وللعشرة.', 'Make floor tiles 0 to 10. From 8, your child counts steps to 5 and to 10.'],
    },
  },
]);
