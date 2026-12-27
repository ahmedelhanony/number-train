/** Quesna: column addition. */
import { rule, stage } from './draft';

export default stage('a-9', { targetMs: null, terms: ['column-addition', 'regrouping'], youtube: { ar: ['9oRI3fhPWv0'], en: ['icyEBL9bzAc'] } }, [
  {
    id: 'a-9-1', gen: 'columns', strategy: 'line-up', numbers: [rule('+', [21, 67], [11, 32], [32, 99], { carry: 'none' })],
    types: ['written', 'type-answer', 'choose-number', 'between', 'missing-digit', 'estimate', 'missing-number'], mistakes: ['wrong-place', 'off-by-ten'], terms: ['expanded-form', 'column-addition'], youtube: { en: ['bcOK7pGri1c'] },
    parent: {
      goal: ['يرص الآحاد تحت الآحاد والعشرات تحت العشرات', 'Line up ones under ones and tens under tens'],
      idea: ['٤٦ + ٣٢ = ٧٠ + ٨: كل خانة مع أختها', '46 + 32 = 70 + 8: each place adds with its partner'],
      offline: ['ورقة مقسومة عمودين: عشرات وآحاد. نحط ٤٦ و٣٢ بعيدان ومعالق، ونجمع كل عمود لوحده.', 'Draw two columns, tens and ones. Build 46 and 32 with sticks and add each column.'],
    },
  },
  {
    id: 'a-9-2', gen: 'columns', strategy: 'ones-first', numbers: [rule('+', [121, 645], [112, 343], [233, 988], { carry: 'none' })],
    types: ['written', 'type-answer', 'choose-number', 'missing-digit', 'fix-mistake', 'estimate', 'between'], mistakes: ['off-by-ten', 'wrong-place'], youtube: { en: ['bcOK7pGri1c'] },
    parent: {
      goal: ['يجمع عددين من ٣ خانات بالعمود', 'Add two three-digit numbers in columns'],
      idea: ['نبدأ من الآحاد وبعدها العشرات وبعدها المئات', 'Start with the ones, then tens, then hundreds'],
      offline: ['نكتب تمنين من إيصال المشتريات تحت بعض ونجمعهم، وبعدها نتأكد بالآلة الحاسبة.', 'Write two prices from a receipt in columns, add them, then check with a calculator.'],
    },
  },
  {
    id: 'a-9-3', gen: 'columns', strategy: 'carry-ones', numbers: [rule('+', [18, 79], [13, 49], [31, 99], { carry: 'required' })],
    types: ['written', 'type-answer', 'choose-number', 'order-steps', 'fix-mistake', 'missing-digit', 'word-problem'], mistakes: ['forgot-carry', 'glued-digits'], terms: ['carrying', 'column-addition'],
    parent: {
      goal: ['يبدّل عشر آحاد بعشرة وينقلها', 'Trade ten ones for one ten and carry it'],
      idea: ['٤٧ + ٣٨: الآحاد ١٥، يبقى ٥ وعشرة تطلع فوق', '47 + 38: the ones make 15, so write 5 and carry one ten'],
      offline: ['معالق وشوك: كل ١٠ معالق نبدّلهم بشوكة واحدة. نجمع ٤٧ و٣٨ ونبدّل.', 'Ten spoons trade for one fork. Add 47 and 38 and make the trade.'],
    },
    stories: [
      { op: '+', text: ['في العربية الأولى {a:rider}، وفي التانية {b}. في العربيتين كام راكب؟', 'One wagon has {a:rider}, and the next has {b}. How many in both?'], parts: [['الأولى', 'first'], ['التانية', 'second']] },
      { op: '+', text: ['قرينا {a} صفحة الأسبوع ده، و{b} الأسبوع اللي فات. قرينا كام صفحة؟', 'We read {a} pages this week and {b} last week. How many pages?'], parts: [['الأسبوع ده', 'this week'], ['اللي فات', 'last week']] },
      { op: '+', text: ['جمعنا {a:shell} من إسكندرية، و{b} من مطروح. معانا كام صدفة؟', 'We got {a:shell} at one beach and {b} at another. How many shells?'], parts: [['إسكندرية', 'first beach'], ['مطروح', 'second beach']] },
      { op: '+', text: ['الفرن باع {a} رغيف الصبح، و{b} بعد الضهر. باع كام رغيف؟', 'The bakery sold {a} loaves early and {b} later. How many loaves?'], parts: [['الصبح', 'early'], ['بعد الضهر', 'later']] },
    ],
  },
  {
    id: 'a-9-4', gen: 'columns', strategy: 'carry-tens', numbers: [rule('+', [52, 94], [51, 93], [111, 179], { carry: 'required' })],
    types: ['written', 'type-answer', 'choose-number', 'missing-digit', 'fix-mistake', 'estimate', 'between'], mistakes: ['forgot-carry', 'off-by-ten'], terms: ['carrying', 'hundreds'],
    parent: {
      goal: ['يبدّل عشر عشرات بمية', 'Trade ten tens for one hundred'],
      idea: ['٦٤ + ٧٢: العشرات ١٣، يبقى ٣ ومية', '64 + 72: the tens make 13, so write 3 and carry a hundred'],
      offline: ['ورق بعشرة جنيه: لما يبقوا ١٠ نبدّلهم بورقة بمية. نجمع ٦٠ و٧٠.', 'Ten 10-pound notes trade for a 100. Add 60 and 70 with notes.'],
    },
  },
  {
    id: 'a-9-5', gen: 'columns', strategy: 'carry-twice', numbers: [rule('+', [156, 689], [147, 299], [411, 988], { carry: 'required' })],
    types: ['written', 'type-answer', 'choose-number', 'order-steps', 'missing-digit', 'fix-mistake', 'between'], mistakes: ['forgot-carry', 'off-by-ten'], terms: ['carrying', 'column-addition'],
    parent: {
      goal: ['يجمع بحملين ورا بعض', 'Add with two carries in a row'],
      idea: ['كل خانة تتملي تسلّم عشرة للي بعدها: ٣٦٨ + ٢٥٧ = ٦٢٥', 'Each full place passes one on: 368 + 257 = 625'],
      offline: ['نحل مسألة على ورقة، والطفل يشرح كل «واحد» كتبه فوق جه منين.', 'Solve one sum on paper. Ask where each little carried one came from.'],
    },
  },
  {
    id: 'a-9-6', gen: 'columns', strategy: 'align-right', numbers: [rule('+', [126, 889], [14, 98], [141, 987], { carry: 'required' })],
    types: ['written', 'fix-mistake', 'type-answer', 'choose-number', 'missing-digit', 'estimate', 'word-problem'], mistakes: ['wrong-place', 'forgot-carry'],
    parent: {
      goal: ['يرص أعداد مختلفة الطول صح', 'Line up numbers of different lengths'],
      idea: ['بنرص من اليمين: ٣٨ تحت ٧٥ مش تحت ٤٧', 'Line up from the right: 38 goes under 75, not under 47'],
      offline: ['ورق مربعات من الكشكول: كل رقم في مربع. نرص ٤٧٥ و٣٨ ونتأكد إن الآحاد تحت بعض.', 'On squared paper, one digit per square, line up 475 and 38 by the ones.'],
    },
    stories: [
      { op: '+', text: ['القطر فيه {a:rider}، وركب في طنطا {b}. بقوا كام راكب؟', 'The train has {a:rider}, and {b} get on in Tanta. How many now?'], parts: [['في القطر', 'on board'], ['ركبوا', 'got on']] },
      { op: '+', text: ['في مكتبة المدرسة {a:book}، وجه {b} كمان. بقوا كام كتاب؟', 'The library has {a:book}, and {b} more arrive. How many books now?'], parts: [['القديمة', 'old'], ['الجديدة', 'new']] },
      { op: '+', text: ['المزرعة طلّعت {a:egg}، وبعدين {b} كمان. بقوا كام بيضة؟', 'The farm collected {a:egg}, then {b} more. How many eggs?'], parts: [['الأول', 'first'], ['بعدين', 'then']] },
      { op: '+', text: ['حوّشنا {a:pound}، وعمّو ادّانا {b}. بقى معانا كام جنيه؟', 'We saved {a:pound}, and our uncle adds {b}. How much now?'], parts: [['التحويش', 'saved'], ['من عمّو', 'from uncle']] },
    ],
  },
  {
    id: 'a-9-7', gen: 'three-columns', args: { third: [13, 79] }, strategy: 'three-rows', games: { apply: 'mistake-detective' }, numbers: [rule('+', [116, 489], [24, 79])],
    types: ['written', 'fix-mistake', 'type-answer', 'choose-number', 'missing-digit', 'estimate', 'between'], mistakes: ['forgot-carry', 'off-by-ten'],
    parent: {
      goal: ['يجمع ٣ أعداد فوق بعض', 'Add three numbers in one column'],
      idea: ['ندوّر الأول على رقمين يعملوا عشرة: ٧ + ٥ + ٨', 'Look for two digits that make ten, then add the third'],
      offline: ['تلات حاجات من السوق بأسعارها. نكتبهم فوق بعض ونجمعهم.', 'Take three market prices, write them in a column, and add them.'],
    },
  },
  {
    id: 'a-9-8', gen: 'columns', strategy: 'guess-first', numbers: [rule('+', [196, 204], [197, 206], undefined), rule('+', [296, 408], [195, 205]), rule('+', [397, 405], [296, 305]), rule('+', [496, 504], [198, 207])],
    types: ['estimate', 'written', 'between', 'choose-number', 'type-answer', 'true-false', 'fix-mistake'], mistakes: ['forgot-carry', 'off-by-hundred', 'far-guess'], terms: ['estimate', 'rounding'],
    parent: {
      goal: ['يقدّر الناتج قبل ما يحسب', 'Estimate before working it out'],
      idea: ['٣٩٨ + ٢٠٥ حوالي ٤٠٠ + ٢٠٠ = ٦٠٠، والمظبوط ٦٠٣', '398 + 205 is about 400 + 200 = 600; exactly 603'],
      offline: ['قبل ما ندفع في المحل: نقول الحساب حوالي كام، وبعدين نقارنه بالإيصال.', 'Before paying, guess the total aloud, then compare it with the receipt.'],
    },
  },
]);
