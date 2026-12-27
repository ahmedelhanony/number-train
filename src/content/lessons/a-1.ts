/** Alexandria: fluency to 10 */
import { rule, stage } from './draft';

const doubles = [1, 2, 3, 4, 5];

export default stage('a-1', { targetMs: 2000 }, [
  {
    id: 'a-1-1', gen: 'by-way', args: { way: 'five-plus' }, strategy: 'quick-five', buildsOn: ['g-6-6', 'g-7-8'], numbers: [rule('+', 5, [1, 5]), rule('+', [1, 5], 5)],
    types: ['flash', 'choose-number', 'match-picture', 'type-answer', 'missing-number', 'hear-and-type', 'true-false'],
    mistakes: ['count-all', 'off-by-one'], terms: ['ten-frame', 'sum', 'counting'],
    parent: {
      goal: ['يعرف العدد من شكله: خمسة وكمان شوية، من غير عد', 'See a number as five and some more, without counting'],
      idea: ['٧ هي ٥ و٢: صف مليان واتنين كمان', '7 is 5 and 2: one full row and two more'],
      offline: ['نرصّ خمس حبات فول في صف، وتحتهم اتنين. نكشفهم لحظة ونغطيهم بإيدنا، ونسأل: شفت كام؟', 'Line up five beans, with two under them. Show them for a moment, cover them, and ask: how many?'],
    },
  },
  {
    id: 'a-1-2', gen: 'one-two', strategy: 'one-two-hop', numbers: [rule('+', [1, 8], [1, 2], [2, 10]), rule('-', [3, 10], [1, 2])],
    types: ['number-line', 'choose-number', 'type-answer', 'missing-number', 'missing-sign', 'hear-and-type', 'true-false', 'word-problem'],
    mistakes: ['counted-start', 'off-by-one', 'wrong-operation'], terms: ['one-more', 'one-less', 'number-line'],
    parent: {
      goal: ['يزوّد أو ينقّص واحد واتنين فورًا', 'Add or take away one or two at once'],
      idea: ['٨ + ٢ = ١٠، و٩ − ١ = ٨: نطة أو نطتين على الطريق', '8 + 2 = 10 and 9 - 1 = 8: one or two hops on the line'],
      offline: ['على سلم البيت: نقف على سلمة ونقول رقمها، ونطلع سلمتين أو ننزل واحدة، والطفل يقول الرقم قبل ما نوصل.', 'On the stairs, name your step. Go up two or down one. The child says the number before you get there.'],
    },
    stories: [
      { op: '+', text: ['في أتوبيس المدرسة {a:child}، وفي المحطة الجاية ركب {b} كمان. بقوا كام طفل؟', 'The school bus has {a:child}. At the next stop, {b} more get on. How many children now?'] },
      { op: '+', text: ['ماما سلقت {a:egg}، وبعدين سلقت {b} كمان. معانا كام بيضة؟', 'Mom boiled {a:egg}, then she boiled {b} more. How many eggs do we have?'] },
      { op: '-', text: ['كان على السطح {a:kite}، ونزلنا منهم {b}. فضل كام طيارة ورق؟', 'We had {a:kite} on the roof and took down {b}. How many kites are left?'] },
      { op: '-', text: ['في الطبق {a:date}، وجدّو أكل منهم {b}. فضل كام بلحة؟', 'The plate had {a:date}. Grandpa ate {b} of them. How many dates are left?'] },
    ],
  },
  {
    id: 'a-1-3', gen: 'small-double', strategy: 'small-double', numbers: doubles.flatMap((n) => [rule('+', n, n), rule('-', 2 * n, n)]),
    types: ['match-pairs', 'match-picture', 'type-answer', 'choose-number', 'missing-number', 'hear-and-type', 'true-false', 'word-problem'],
    mistakes: ['count-all', 'off-by-one', 'wrong-operation'], terms: ['double', 'half', 'equal-groups'], youtube: { ar: ['qqVuydFIea4'] },
    parent: {
      goal: ['يحفظ التوأم لحد ٥ + ٥، ونُصّه', 'Know doubles up to 5 + 5, and their halves'],
      idea: ['٤ + ٤ = ٨، ونص ٨ هو ٤', '4 + 4 = 8, and half of 8 is 4'],
      offline: ['نرفع صوابع في إيد، والطفل يرفع زيها في الإيد التانية ويقول المجموع. وبعدين نخبي إيد ونسأل عن النص.', 'Raise some fingers on one hand. The child copies them on the other and says the total. Hide one hand and ask for half.'],
    },
    stories: [
      { op: '+', text: ['مع أخويا {a:balloon}، ومعايا {b} زيه بالظبط. معانا كام بلالونة؟', 'My brother has {a:balloon}, and I have {b}, just the same. How many balloons together?'] },
      { op: '+', text: ['في المركب من ناحية {a:fish}، ومن الناحية التانية {b} كمان. كام سمكة كلهم؟', 'One side of the boat has {a:fish}, and the other side has {b} more. How many fish altogether?'] },
      { op: '-', text: ['كان معانا {a:orange}، وإدينا نصّهم للجيران، يعني {b}. فضل كام برتقانة؟', 'We had {a:orange} and gave half to our neighbors, which is {b}. How many are left?'] },
      { op: '-', text: ['على الحبل {a:shirt}، ولمّينا منهم {b}، يعني النص. فاضل كام قميص؟', 'The line had {a:shirt}. We took in {b}, which is half. How many shirts are left?'] },
    ],
  },
  {
    id: 'a-1-4', gen: 'ten-friends', strategy: 'ten-friends', numbers: [rule('+', [1, 9], [1, 9], 10), rule('-', 10, [1, 9])],
    types: ['match-pairs', 'missing-number', 'type-answer', 'choose-number', 'balance', 'true-false', 'hear-and-type', 'make-question'],
    mistakes: ['count-all', 'off-by-one', 'wrong-operation'], terms: ['friends-of-ten', 'number-bond', 'make-ten'], youtube: { ar: ['vxFTFUv0l8Y'] },
    parent: {
      goal: ['يعرف صاحب أي رقم في العشرة، في الجمع وفي الطرح', 'Know each number’s friend to ten, adding and taking away'],
      idea: ['٦ + ٤ = ١٠، يبقى ١٠ − ٤ = ٦', '6 + 4 = 10, so 10 - 4 = 6'],
      offline: ['عشر مشابك غسيل: نخبي شوية ورا ضهرنا ونوريه الباقي. يقول المستخبي كام.', 'Take ten clothes pegs. Hide some behind your back and show the rest. The child says how many are hidden.'],
    },
  },
  {
    id: 'a-1-5', gen: 'five-and-more', strategy: 'five-and-more', numbers: [rule('+', 5, [1, 4]), rule('-', [6, 9], 5), rule('-', [6, 9], [1, 4], 5)],
    types: ['choose-number', 'match-picture', 'type-answer', 'missing-number', 'next-step', 'flash', 'fact-family', 'missing-sign', 'word-problem'],
    mistakes: ['count-all', 'wrong-part', 'wrong-operation'], terms: ['ten-frame', 'part', 'whole'],
    parent: {
      goal: ['يشوف ٦ و٧ و٨ و٩ على إنهم خمسة وكمان', 'See 6, 7, 8 and 9 as five and some more'],
      idea: ['٥ + ٣ = ٨، و٨ − ٥ = ٣', '5 + 3 = 8, and 8 - 5 = 3'],
      offline: ['إيد كاملة مفتوحة وكام صباع من التانية: الطفل يقول العدد من غير ما يعد الإيد الكاملة. وبعدين نقفل الإيد الكاملة ونسأل: فضل كام؟', 'Show one open hand and some fingers of the other. The child says the number without counting the full hand. Close it and ask what is left.'],
    },
    stories: [
      { op: '+', text: ['في العلبة {a:pen}، وحطينا معاهم {b} كمان. بقى في العلبة كام قلم؟', 'The box has {a:pen}, and we put in {b} more. How many pens are in the box?'] },
      { op: '+', text: ['شفنا في الغيط {a:duck}، وبعدها جم {b} كمان. كام بطة دلوقتي؟', 'We saw {a:duck} in the field, then {b} more came. How many ducks now?'] },
      { op: '-', text: ['كان معانا {a:pound}، ودفعنا منهم {b} في العيش. الباقي كام جنيه؟', 'We had {a:pound} and paid {b} for bread. How much money is left?'] },
      { op: '-', text: ['في الفصل {a:chair}، وطلّعنا منهم {b} للحوش. فضل كام كرسي؟', 'The class had {a:chair}. We carried {b} to the yard. How many chairs are left?'] },
    ],
  },
  {
    id: 'a-1-6', gen: 'small-neighbour', strategy: 'small-neighbour', numbers: [2, 3, 4].flatMap((n) => [rule('+', n, n + 1), rule('+', n + 1, n)]),
    types: ['next-step', 'match-picture', 'choose-number', 'type-answer', 'missing-number', 'fix-mistake', 'true-false', 'hear-and-type'],
    mistakes: ['forgot-to-fix', 'off-by-one', 'wrong-double'], terms: ['near-double', 'double', 'counting-on'],
    parent: {
      goal: ['يحل جار التوأم من التوأم اللي عارفه', 'Solve a near double from a double you know'],
      idea: ['٣ + ٤ = ٣ + ٣ + ١ = ٧', '3 + 4 = 3 + 3 + 1 = 7'],
      offline: ['كومتين زلط قد بعض، ونقول المجموع. نزوّد زلطة واحدة على كومة، ونسأل: بقوا كام؟ من غير عد من الأول.', 'Make two equal piles of pebbles and say the total. Add one pebble to a pile. Ask the new total without recounting.'],
    },
  },
  {
    id: 'a-1-7', gen: 'by-way', args: { way: 'from-ten' }, strategy: 'from-ten', numbers: [rule('-', 10, [1, 9])],
    types: ['match-pairs', 'missing-number', 'type-answer', 'choose-number', 'next-step', 'match-picture', 'flash', 'order'],
    mistakes: ['counted-start', 'off-by-one', 'wrong-operation'], terms: ['friends-of-ten', 'subtraction', 'minus-sign'],
    parent: {
      goal: ['يطرح من عشرة في لحظة', 'Take away from ten in a moment'],
      idea: ['١٠ − ٧ هو صاحب السبعة في العشرة، يعني ٣', '10 - 7 is the friend of seven, which is 3'],
      offline: ['عشر كوبايات مقلوبة. نشيل شوية بسرعة، والطفل يقول شلنا كام من اللي فاضل.', 'Set out ten cups. Quickly take some away. The child uses what is left to say how many you took.'],
    },
  },
  {
    id: 'a-1-8', gen: 'number-family', strategy: 'number-family', numbers: [rule('+', [1, 9], [1, 9], [3, 10]), rule('-', [3, 10], [1, 8], [1, 9])],
    types: ['fastest-way', 'fact-family', 'type-answer', 'missing-number', 'choose-number', 'missing-sign', 'balance', 'hear-and-type', 'word-problem'],
    mistakes: ['wrong-operation', 'counted-start', 'longer-way'], terms: ['fact-family', 'addition', 'subtraction', 'inverse-operation'],
    parent: {
      goal: ['يعرف إن كل جمع معاه طرحين من نفس العيلة', 'Know that each addition fact gives two subtraction facts'],
      idea: ['٤ + ٣ = ٧، يبقى ٧ − ٣ = ٤', '4 + 3 = 7, so 7 - 3 = 4'],
      offline: ['٤ معالق و٣ شوك: نقول جملة الجمع. نشيل الشوك ونقول جملة الطرح، ونرجّعهم ونشيل المعالق.', 'Use 4 spoons and 3 forks. Say the adding fact. Remove the forks and say the taking away, then try the spoons.'],
    },
    stories: [
      { op: '+', text: ['في الجنينة {a:flower} حمرا و{b} صفرا. كام وردة كلهم؟', 'The garden has {a:flower} that are red and {b} yellow ones. How many flowers altogether?'] },
      { op: '+', text: ['الصياد طلّع {a:fish} الصبح، و{b} بعد الضهر. طلّع كام سمكة؟', 'A fisher caught {a:fish} in the morning and {b} more after noon. How many fish altogether?'] },
      { op: '-', text: ['على الرصيف {a:bag}، وحملنا منهم {b} في القطر. فاضل كام شنطة؟', 'The platform had {a:bag}. We loaded {b} onto the train. How many bags are left?'] },
      { op: '-', text: ['خبزنا {a:bread}، وبعتنا لخالتو {b}. فضل عندنا كام رغيف؟', 'We baked {a:bread} and sent {b} to our aunt. How many loaves are left?'] },
    ],
  },
]);
