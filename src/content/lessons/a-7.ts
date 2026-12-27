/** Tanta: two-digit subtraction in the head. */
import { rule, stage } from './draft';

export default stage('a-7', { targetMs: 8000, terms: ['subtraction', 'difference', 'tens'], youtube: { ar: ['cRp73W_TGE0'] } }, [
  {
    id: 'a-7-1', gen: 'stepped', args: { way: 'tens', aStep: 10, bStep: 10 }, strategy: 'sub-tens', targetMs: 4000, numbers: [rule('-', [30, 90], [10, 80], [10, 80])],
    types: ['choose-number', 'type-answer', 'missing-number', 'number-line', 'true-false', 'balance', 'compare', 'match-picture'], mistakes: ['lost-zero', 'neighbour-fact'], terms: ['subtraction', 'tens'],
    parent: {
      goal: ['يطرح عشرات من عشرات: ٨٠ − ٥٠', 'Take tens from tens: 80 − 50'],
      idea: ['٨ عشرات ناقص ٥ عشرات يبقى ٣ عشرات: ٨٠ − ٥٠ = ٣٠', 'Eight tens minus five tens is three tens: 80 − 50 = 30'],
      offline: ['٨ ورقات بعشرة جنيه، وادّي للبياع ٥ منهم. فاضل كام ورقة، وكام جنيه؟', 'Take eight 10-pound notes and pay five of them. How many notes and pounds are left?'],
    },
  },
  {
    id: 'a-7-2', gen: 'stepped', args: { way: 'take-ones', over: true }, strategy: 'take-ones', targetMs: 5000, numbers: [rule('-', [23, 99], [1, 8], [21, 98], { carry: 'none' })],
    types: ['choose-number', 'type-answer', 'missing-number', 'next-step', 'number-line', 'true-false', 'word-problem'], mistakes: ['wrong-part', 'wrong-place'], terms: ['subtraction', 'ones', 'tens'],
    parent: {
      goal: ['يطرح آحاد من رقمين من غير ما يفك عشرة', 'Take ones from a two-digit number without breaking a ten'],
      idea: ['العشرات مكانها، ونطرح الآحاد بس: ٤٨ − ٥ = ٤٠ + ٣', 'The tens stay and only the ones change: 48 − 5 = 40 + 3'],
      offline: ['٤ كيسان في كل كيس ١٠ حبات فول، و٨ برّه. نشيل ٥ من اللي برّه، ونسأل: الكيسان اتغيّروا؟', 'Make four bags of 10 beans and leave 8 loose. Take 5 loose beans away. Did the bags change?'],
    },
    stories: [
      { op: '-', text: ['كان في القطر {a:rider}، ونزل منهم {b} في دمنهور. فضل كام راكب؟', 'There were {a:rider} on the train, and {b} got off. How many are left?'], parts: [['نزلوا', 'got off'], ['فضلوا', 'stayed']] },
      { op: '-', text: ['عند البقّال {a:egg}، وباع منهم {b}. فاضل كام بيضة؟', 'The grocer had {a:egg} and sold {b}. How many eggs are left?'], parts: [['اتباع', 'sold'], ['فاضل', 'left']] },
      { op: '-', text: ['في المكتبة {a:book}، واستلفنا منهم {b}. فضل على الرف كام كتاب؟', 'The library had {a:book}, and we borrowed {b}. How many are still there?'], parts: [['استلفنا', 'borrowed'], ['على الرف', 'on the shelf']] },
      { op: '-', text: ['جمعنا {a:shell} من البحر، وادّينا {b} لبنت خالتنا. معانا كام صدفة؟', 'We found {a:shell} at the beach and gave away {b}. How many do we have?'], parts: [['ادّينا', 'gave away'], ['معانا', 'kept']] },
    ],
  },
  {
    id: 'a-7-3', gen: 'stepped', args: { way: 'from-whole-ten', aStep: 10 }, strategy: 'whole-ten', targetMs: 5000, numbers: [rule('-', [20, 90], [1, 9], undefined, { carry: 'required' })],
    types: ['choose-number', 'type-answer', 'missing-number', 'next-step', 'match-picture', 'fix-mistake', 'word-problem'], mistakes: ['wrong-part', 'forgot-to-lower', 'forgot-to-take-off'], terms: ['subtraction', 'tens', 'friends-of-ten'],
    parent: {
      goal: ['يطرح من عشرة كاملة: ٤٠ − ٧', 'Subtract from a whole ten: 40 − 7'],
      idea: ['نفك عشرة واحدة ونطرح منها: ٤٠ − ٧ = ٣٠ + ٣', 'Open one ten and take from it: 40 − 7 = 30 + 3'],
      offline: ['٤ ورقات بعشرة جنيه. عشان ندفع ٧، نفك ورقة واحدة لجنيهات، وندفع منها.', 'Show 40 as four 10-pound notes. To pay 7, change one note into pound coins first.'],
    },
    stories: [
      { op: '-', text: ['معانا {a:pound}، واشترينا عصير بـ {b}. الباقي كام جنيه؟', 'We have {a:pound} and buy juice for {b}. How much is left?'], parts: [['العصير', 'juice'], ['الباقي', 'left']] },
      { op: '-', text: ['في الأتوبيس {a:student}، ونزل منهم {b} عند المدرسة. فضل كام تلميذ؟', '{a:student} were on the bus, and {b} got off. How many are left?'], parts: [['نزلوا', 'got off'], ['فضلوا', 'stayed']] },
      { op: '-', text: ['على الشجرة {a:orange}، وقطفنا منهم {b}. فاضل على الشجرة كام برتقانة؟', 'The tree had {a:orange}, and we picked {b}. How many are still there?'], parts: [['قطفنا', 'picked'], ['على الشجرة', 'on the tree']] },
      { op: '-', text: ['تيتة خبزت {a:cookie}، وأكلنا منها {b}. فاضل كام بسكوتة؟', 'Grandma baked {a:cookie}, and we ate {b}. How many cookies are left?'], parts: [['أكلنا', 'ate'], ['فاضل', 'left']] },
    ],
  },
  {
    id: 'a-7-4', gen: 'stepped', args: { way: 'back-to-ten', under: true }, strategy: 'sub-back-to-ten', targetMs: 5000, numbers: [rule('-', [21, 98], [2, 9], undefined, { carry: 'required' })],
    types: ['choose-number', 'type-answer', 'missing-number', 'next-step', 'number-line', 'fix-mistake', 'order-steps', 'true-false'], mistakes: ['forgot-to-take-off', 'wrong-part', 'smaller-from-larger'],
    parent: {
      goal: ['يطرح رقم من رقمين على مرحلتين', 'Take ones from two digits in two jumps'],
      idea: ['نرجع للعشرة الأول، وبعدها نكمّل: ٤٣ − ٧ = ٤٠ − ٤', 'Go back to the ten first, then finish: 43 − 7 = 40 − 4'],
      offline: ['على سلّم البيت: نقول إحنا على سلّمة ١٣، وننزل ٥ على مرتين: لحد ١٠، وبعدها الباقي.', 'On the stairs, start at step 13 and go down 5 in two parts: to 10, then the rest.'],
    },
  },
  {
    id: 'a-7-5', gen: 'sum', args: { way: 'jumps' }, strategy: 'sub-jumps', numbers: [rule('-', [41, 99], [13, 69], [12, 80], { carry: 'required' })],
    types: ['choose-number', 'type-answer', 'missing-number', 'next-step', 'number-line', 'fix-mistake', 'order-steps', 'between'], mistakes: ['smaller-from-larger', 'off-by-ten', 'wrong-part'],
    parent: {
      goal: ['يطرح رقمين من رقمين بالنط', 'Subtract two-digit numbers in jumps'],
      idea: ['ننط العشرات الأول وبعدها الآحاد: ٧٣ − ٢٨ = ٥٣ − ٨', 'Jump the tens first, then the ones: 73 − 28 = 53 − 8'],
      offline: ['نرسم خط على ورقة كرتونة، ونحط زرار على ٧٣، ونرجع نطتين كبار بعشرة وبعدها ٨.', 'Draw a line, put a button on 73, hop back two tens, then hop back 8.'],
    },
  },
  {
    id: 'a-7-6', gen: 'stepped', args: { way: 'round-fix', apart: true }, strategy: 'sub-round-fix', numbers: [rule('-', [41, 99], [18, 19], [21, 81]), rule('-', [51, 99], [28, 29], [21, 71]), rule('-', [61, 99], [38, 39], [21, 61]), rule('-', [71, 99], [48, 49], [21, 51])],
    types: ['choose-number', 'type-answer', 'missing-number', 'next-step', 'fix-mistake', 'order-steps', 'true-false', 'number-line'], mistakes: ['fixed-wrong-way', 'forgot-to-fix', 'off-by-one'], terms: ['subtraction', 'compensation'],
    parent: {
      goal: ['يطرح عدد قريب من عشرة كاملة بسرعة', 'Quickly subtract a number close to a whole ten'],
      idea: ['شلنا واحد زيادة فنرجّعه: ٦٥ − ١٩ = ٦٥ − ٢٠ + ١', 'We took one too many, so give it back: 65 − 19 = 65 − 20 + 1'],
      offline: ['الحاجة بـ ١٩ جنيه، ندفع ورقة بعشرين ونستنى الجنيه الباقي، ونعدّ اللي معانا.', 'Something costs 19 pounds. Pay with 20, take back 1, and count your money.'],
    },
  },
  {
    id: 'a-7-7', gen: 'sum', args: { way: 'how-far' }, strategy: 'sub-how-far', numbers: [rule('-', [31, 99], [12, 89], [3, 19], { carry: 'required' })],
    types: ['choose-number', 'type-answer', 'missing-number', 'compare', 'number-line', 'word-problem', 'true-false'], mistakes: ['counted-start', 'smaller-from-larger'],
    parent: {
      goal: ['يلاقي الفرق بين رقمين قريبين بالعد لقدام', 'Find the gap between close numbers by counting up'],
      idea: ['من ٤٨ لـ ٥٠ اتنين، ومن ٥٠ لـ ٦١ حداشر: يبقى ١٣', 'From 48 to 50 is 2, from 50 to 61 is 11: that is 13'],
      offline: ['نقارن نمرتين بيتين قريبين: واحد رقمه ٤٨ والتاني ٦١. نعدّ من الصغير لحد الكبير على مرتين.', 'Pick two door numbers, like 48 and 61. Count up from the small one in two jumps.'],
    },
    stories: [
      { op: '-', compare: true, text: ['في عربية الدرجة التانية {a:rider}، وفي التالتة {b}. التانية فيها كام راكب زيادة؟', 'One wagon has {a:rider} and the other has {b}. How many more are in the first?'], parts: [['الأولى', 'first'], ['التانية', 'second']] },
      { op: '-', text: ['معانا {b:pound}، واللعبة بـ {a}. ناقصنا كام جنيه؟', 'We have {b:pound}, and the game costs {a}. How much more do we need?'], parts: [['معانا', 'we have'], ['ناقص', 'needed']] },
      { op: '-', text: ['الكتاب فيه {a} صفحة، وقرينا منه {b}. فاضل لنا كام صفحة؟', 'The book has {a} pages, and we read {b}. How many pages are left?'], parts: [['قرينا', 'read'], ['فاضل', 'left']] },
      { op: '-', compare: true, text: ['الفلاح جمع {a:orange} النهارده، و{b} امبارح. النهارده أكتر بكام؟', 'A farmer picked {a:orange} today and {b} yesterday. How many more today?'], parts: [['النهارده', 'today'], ['امبارح', 'yesterday']] },
    ],
  },
  {
    id: 'a-7-8', gen: 'stepped', args: { way: 'slide', apart: true }, strategy: 'slide', numbers: [rule('-', [41, 99], [26, 29], [12, 70]), rule('-', [51, 99], [36, 39], [12, 60]), rule('-', [61, 99], [46, 49], [12, 50])],
    types: ['choose-number', 'type-answer', 'missing-number', 'next-step', 'fix-mistake', 'true-false'], mistakes: ['forgot-to-fix', 'fixed-wrong-way'], terms: ['difference', 'compensation'],
    parent: {
      goal: ['يحرّك الرقمين مع بعض عشان المسألة تسهل', 'Slide both numbers to make the sum easy'],
      idea: ['الفرق ما بيتغيّرش لو زوّدنا الاتنين: ٧١ − ٣٨ = ٧٣ − ٤٠', 'Adding to both keeps the gap: 71 − 38 = 73 − 40'],
      offline: ['نقف طفل ووالده جنب بعض، ونقيس الفرق في الطول. لو الاتنين طلعوا على نفس السلّمة، الفرق اتغيّر؟', 'Compare two heights. Both stand on the same step. Did the difference change?'],
    },
  },
  {
    id: 'a-7-9', gen: 'fast-track', strategy: 'fast-track', numbers: [rule('-', [41, 99], [18, 89], [3, 80], { carry: 'required' }), rule('+', [21, 69], [18, 29], [41, 98], { carry: 'required' })],
    types: ['fastest-way', 'choose-number', 'type-answer', 'missing-number', 'compare', 'true-false'], mistakes: ['longer-way', 'smaller-from-larger', 'forgot-carry'], terms: ['subtraction', 'addition'],
    parent: {
      goal: ['يختار أسهل طريقة قبل ما يحل', 'Choose the easiest way before solving'],
      idea: ['لكل مسألة سكة: ٦١ − ٥٨ نعدّ لقدام، و٦٥ − ١٩ نقرّب', 'Each sum has its way: count up for 61 − 58, round for 65 − 19'],
      offline: ['نقول مسألة على السفرة، وكل واحد يحكي حلّها بطريقته، ونختار الأسرع سوا.', 'Say a sum at the table. Each person explains a way, then pick the quickest together.'],
    },
  },
]);
