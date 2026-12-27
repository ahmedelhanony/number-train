/** Kafr El Dawwar: adding to 20. a-3-3 is the sample every train lesson can follow. */
import { rule, stage } from './draft';

export default stage('a-3', { targetMs: 3000, terms: ['make-ten', 'sum', 'altogether'] }, [
  {
    id: 'a-3-1', gen: 'by-way', args: { way: 'ten-plus' }, strategy: 'ten-plus-some', numbers: [rule('+', 10, [1, 9]), rule('+', [1, 9], 10)],
    types: ['choose-number', 'match-picture', 'type-answer', 'missing-number', 'flash', 'hear-and-type', 'word-problem', 'true-false', 'match-pairs'],
    mistakes: ['lost-ten', 'glued-digits'], terms: ['teen-numbers', 'tens', 'ones'],
    parent: {
      goal: ['يعرف ١٠ وأي رقم من غير حساب', 'Know ten plus any number without working'],
      idea: ['١٠ + ٦ = ١٦، و١٦ = ١٠ + ٦', '10 + 6 = 16, and 16 = 10 + 6'],
      offline: ['كيس فيه عشر حبات حمص مقفول، وشوية حبات برّه. الطفل يقول المجموع من غير ما يفتح الكيس.', 'Close ten chickpeas in a bag and leave some outside. The child says the total without opening it.'],
    },
    stories: [
      { op: '+', text: ['في الكرتونة {a:egg}، وبرّاها {b}. كام بيضة كلهم؟', 'There are {a:egg} in the carton and {b} outside it. How many eggs?'], parts: [['جوه', 'inside'], ['برّه', 'outside']] },
      { op: '+', text: ['في المحفظة {a:pound}، وبابا إداني {b} كمان. معايا كام جنيه؟', 'My purse holds {a:pound}, and Dad gives me {b} more. How much money now?'], parts: [['في المحفظة', 'in the purse'], ['من بابا', 'from Dad']] },
      { op: '+', text: ['في القطر {a:rider} قاعدين و{b} واقفين. كام راكب كلهم؟', 'On the train {a:rider} are sitting and {b} standing. How many altogether?'], parts: [['قاعدين', 'sitting'], ['واقفين', 'standing']] },
      { op: '+', text: ['حطينا على الرف {a:book}، وتحتيه {b}. كام كتاب كلهم؟', 'We put {a:book} on the top shelf and {b} below. How many books?'], parts: [['فوق', 'top'], ['تحت', 'below']] },
    ],
  },
  {
    id: 'a-3-2', gen: 'make-ten', numbers: [rule('+', 9, [2, 9]), rule('+', [2, 9], 9)],
    types: ['choose-number', 'match-picture', 'type-answer', 'missing-number', 'next-step', 'fix-mistake', 'word-problem', 'hear-and-type', 'order-steps'],
    mistakes: ['forgot-to-take-off', 'count-all'],
    parent: {
      goal: ['يجمع ٩ مع أي رقم بسرعة', 'Add 9 to any number quickly'],
      idea: ['٩ + ٥ = ١٠ + ٤ = ١٤', '9 + 5 = 10 + 4 = 14'],
      offline: ['طبق بيض فيه ٩ أماكن مليانة وواحد فاضي، وجنبه شوية. ننقل واحدة تملا الفاضي، ونقول عشرة وكام.', 'Fill nine egg cups and leave one empty, with more beside. Move one in, then say ten and how many.'],
    },
    stories: [
      { op: '+', text: ['في الفرن {a:bread} سخنين، وطلع كمان {b}. بقوا كام رغيف؟', 'The oven had {a:bread} ready, then {b} more came out. How many loaves?'], parts: [['الأول', 'first'], ['كمان', 'more']] },
      { op: '+', text: ['شفنا من الشباك {a:boat} في البحر، وبعدين {b} كمان. كام مركب كلهم؟', 'We saw {a:boat} at sea, then {b} more. How many boats altogether?'], parts: [['الأول', 'first'], ['بعدين', 'then']] },
      { op: '+', text: ['فلاح جمع {a:carrot} من الأرض، وابنه جمع {b}. كام جزرة كلهم؟', 'A farmer picked {a:carrot} and his son picked {b}. How many carrots altogether?'], parts: [['الفلاح', 'farmer'], ['ابنه', 'son']] },
      { op: '+', text: ['في المكتبة {a:notebook} زرقا و{b} حمرا. كام كراسة كلهم؟', 'The shop has {a:notebook} that are blue and {b} red ones. How many altogether?'], parts: [['زرقا', 'blue'], ['حمرا', 'red']] },
    ],
  },
  {
    id: 'a-3-3', gen: 'make-ten', numbers: [rule('+', 8, [3, 9])], buildsOn: ['a-1-4', 'a-3-1'],
    types: ['choose-number', 'match-picture', 'type-answer', 'missing-number', 'hear-and-type', 'next-step', 'fix-mistake', 'word-problem'],
    mistakes: ['forgot-to-take-off', 'count-all'], youtube: { ar: ['G06IQR_vRko', '6yXInG7Z3_A'] },
    parent: {
      goal: ['يجمع ٨ مع أي رقم في ٣ ثواني', 'Add 8 to any number in 3 seconds'],
      idea: ['نكمّل العشرة الأول: ٨ + ٥ = ١٠ + ٣', 'Make ten first: 8 + 5 = 10 + 3'],
      offline: ['٨ معالق على ناحية و٥ على ناحية. ننقل معالق لحد ما الناحية الأولى تبقى عشرة، ونقول المجموع.', 'Put 8 spoons on one side and 5 on the other. Move spoons until one side has ten, then say the total.'],
    },
    stories: [
      { op: '+', text: ['في العربية {a:rider}، وعلى الرصيف {b:rider}. هيبقوا كام راكب كلهم؟', '{a:rider} sit in the wagon, and {b} wait on the platform. How many altogether?'], parts: [['في العربية', 'in the wagon'], ['على الرصيف', 'on the platform']] },
      { op: '+', text: ['اشترينا {a:egg} من السوق، وتيتة بعتت لنا {b} كمان. معانا كام بيضة دلوقتي؟', 'We bought {a:egg} at the market, and Grandma sent {b} more. How many eggs do we have now?'], parts: [['من السوق', 'from the market'], ['من تيتة', 'from Grandma']] },
      { op: '+', text: ['لمّينا {a:shell} الصبح، ولمّينا {b} العصر. معانا كام صدفة كلهم؟', 'We found {a:shell} in the morning and {b} later. How many shells altogether?'], parts: [['الصبح', 'in the morning'], ['العصر', 'later']] },
      { op: '+', text: ['على الرف {a:book}، والمدرّسة حطت جنبهم {b}. بقى على الرف كام كتاب؟', 'There are {a:book} on the shelf, and the teacher adds {b}. How many books are there now?'], parts: [['على الرف', 'on the shelf'], ['كتب جديدة', 'new books']] },
    ],
  },
  {
    id: 'a-3-4', gen: 'make-ten', numbers: [rule('+', 7, [4, 7]), rule('+', [4, 6], 7), rule('+', 6, [5, 6]), rule('+', 5, 6)],
    types: ['choose-number', 'match-picture', 'type-answer', 'missing-number', 'next-step', 'fix-mistake', 'word-problem', 'hear-and-type', 'order-steps'],
    mistakes: ['forgot-to-take-off', 'count-all'],
    parent: {
      goal: ['يكمّل العشرة مع ٧ و٦ كمان', 'Make ten with 7 and 6 too'],
      idea: ['٧ + ٥ = ١٠ + ٢ = ١٢', '7 + 5 = 10 + 2 = 12'],
      offline: ['على ورقة نرسم عشر خانات. يحط ٧ حبات فول، وبعدين يكمّل من ٥ حبات ويشوف فضل برّه كام.', 'Draw ten boxes on paper. Put 7 beans in, fill up from 5 more, and see how many stay out.'],
    },
    stories: [
      { op: '+', text: ['في الأتوبيس {a:student}، وطلع في المحطة {b}. بقوا كام طالب؟', 'The bus carries {a:student}, and {b} more get on. How many students now?'], parts: [['في الأتوبيس', 'on the bus'], ['طلعوا', 'got on']] },
      { op: '+', text: ['اشترينا {a:banana} و{b:orange}. كام واحدة فاكهة؟', 'We bought {a:banana} and {b:orange}. How many pieces of fruit?'], parts: [['موز', 'bananas'], ['برتقان', 'oranges']] },
      { op: '+', text: ['في الشارع {a:cat} نايمين، وجه {b} كمان. كام قطة دلوقتي؟', 'The street has {a:cat} asleep, and {b} more arrive. How many cats now?'], parts: [['نايمين', 'asleep'], ['جُم', 'arrived']] },
      { op: '+', text: ['رسمنا {a:star} الصبح و{b} بالليل. رسمنا كام نجمة؟', 'We drew {a:star} in the morning and {b} at night. How many stars?'], parts: [['الصبح', 'morning'], ['بالليل', 'night']] },
    ],
  },
  {
    id: 'a-3-5', gen: 'by-way', args: { way: 'double', pairs: 'double' }, strategy: 'big-double', numbers: [5, 6, 7, 8, 9, 10].map((n) => rule('+', n, n)),
    types: ['match-pairs', 'type-answer', 'choose-number', 'missing-number', 'match-picture', 'hear-and-type', 'word-problem', 'true-false', 'next-step', 'order'],
    mistakes: ['off-by-one', 'wrong-operation', 'count-all'], terms: ['double', 'sum', 'even-number'],
    parent: {
      goal: ['يحفظ التوأم لحد ١٠ + ١٠', 'Know doubles up to 10 + 10'],
      idea: ['٧ + ٧ = ١٤، و٩ + ٩ = ١٨', '7 + 7 = 14, and 9 + 9 = 18'],
      offline: ['لعبة المراية: نقول عدد، وهو يقول «ومعاه زيه» والمجموع. وبعدها هو اللي يسأل.', 'Play mirror: say a number, the child says it again and gives the total. Then swap turns.'],
    },
    stories: [
      { op: '+', text: ['في المركب {a:fish} من ناحية، و{b} من الناحية التانية. كام سمكة؟', 'The boat has {a:fish} on one side and {b} on the other. How many fish?'], parts: [['ناحية', 'one side'], ['التانية', 'other side']] },
      { op: '+', text: ['أنا لمّيت {a:shell}، وأختي لمّت {b} زيي. معانا كام صدفة؟', 'I found {a:shell}, and my sister found {b}, the same. How many shells?'], parts: [['أنا', 'me'], ['أختي', 'my sister']] },
      { op: '+', text: ['قطر فيه {a:wagon}، وقطر تاني فيه {b}. كام عربية كلهم؟', 'One train has {a:wagon}, and another has {b}. How many wagons altogether?'], parts: [['الأول', 'first'], ['التاني', 'second']] },
      { op: '+', text: ['علبتين أقلام، واحدة فيها {a:pen} والتانية {b}. كام قلم كلهم؟', 'One box holds {a:pen} and another holds {b}. How many pens altogether?'], parts: [['علبة', 'one box'], ['علبة', 'other box']] },
    ],
  },
  {
    id: 'a-3-6', gen: 'by-way', args: { way: 'near-double' }, strategy: 'big-neighbour', numbers: [5, 6, 7, 8, 9].flatMap((n) => [rule('+', n, n + 1), rule('+', n + 1, n)]),
    types: ['next-step', 'match-picture', 'choose-number', 'type-answer', 'missing-number', 'fix-mistake', 'true-false', 'hear-and-type', 'match-pairs'],
    mistakes: ['forgot-to-fix', 'off-by-one', 'wrong-double'], terms: ['near-double', 'double', 'sum'],
    parent: {
      goal: ['يحل ٦ + ٧ من ٦ + ٦', 'Solve 6 + 7 from 6 + 6'],
      idea: ['٦ + ٧ = ٦ + ٦ + ١ = ١٣', '6 + 7 = 6 + 6 + 1 = 13'],
      offline: ['نقول توأم، وهو يقول الناتج، وبعدين نقول «وجاره» وهو يزوّد واحد. زي: ٨ و٨، وبعدها ٨ و٩.', 'Say a double for the child to answer. Then say its neighbor, such as 8 and 9 after 8 and 8.'],
    },
  },
  {
    id: 'a-3-7', gen: 'by-way', args: { way: 'fives' }, strategy: 'hidden-fives', numbers: [rule('+', [6, 9], [6, 9], [12, 18])],
    types: ['choose-number', 'match-picture', 'type-answer', 'missing-number', 'next-step', 'fix-mistake', 'hear-and-type', 'true-false'],
    mistakes: ['wrong-part', 'forgot-to-take-off', 'off-by-one'], terms: ['ten-frame', 'make-ten', 'part'],
    parent: {
      goal: ['يشوف الخمسة المستخبية في ٦ و٧ و٨ و٩', 'See the five hiding inside 6, 7, 8 and 9'],
      idea: ['٧ + ٦ = ٥ + ٥ + ٢ + ١ = ١٣', '7 + 6 = 5 + 5 + 2 + 1 = 13'],
      offline: ['هو يفرد إيد ونص صوابع، وإنت كمان. الإيدين الكاملين عشرة، وبعدين نعد الزيادة بس.', 'You and the child each show one full hand and some more fingers. The full hands make ten; add the extras.'],
    },
  },
  {
    id: 'a-3-8', gen: 'fast-add', strategy: 'add-fastest', numbers: [rule('+', 9, [5, 8]), rule('+', [5, 8], 9), rule('+', 7, 8), rule('+', 8, 7), rule('+', 6, 7), rule('+', 7, 6), rule('+', 8, 8), rule('+', 7, 7)],
    types: ['fastest-way', 'type-answer', 'choose-number', 'missing-number', 'match-pairs', 'hear-and-type', 'word-problem', 'true-false', 'next-step', 'fix-mistake'],
    mistakes: ['longer-way', 'forgot-to-take-off', 'off-by-one'], terms: ['make-ten', 'double', 'near-double'],
    parent: {
      goal: ['يختار أسرع طريقة قبل ما يحل', 'Choose the fastest way before solving'],
      idea: ['٩ + ٦ بالعشرة، و٧ + ٨ بالتوأم', '9 + 6 uses ten, and 7 + 8 uses a double'],
      offline: ['نكتب كام مسألة على ورق ونعمل سلّتين: «عشرة» و«توأم». هو يوزّع الورق من غير ما يحل، وبعدين يحل.', 'Write sums on slips and set two bowls, ten and double. The child sorts them first, then solves.'],
    },
    stories: [
      { op: '+', text: ['في السوق اشترينا {a:apple} حمرا و{b} خضرا. كام تفاحة؟', 'At the market we bought {a:apple} that are red and {b} green ones. How many apples?'], parts: [['حمرا', 'red'], ['خضرا', 'green']] },
      { op: '+', text: ['على الشجرة {a:bird}، وعلى السلك {b}. كام عصفورة كلهم؟', 'The tree holds {a:bird}, and the wire holds {b}. How many birds altogether?'], parts: [['الشجرة', 'tree'], ['السلك', 'wire']] },
      { op: '+', text: ['في المحطة {a:boy} و{b:girl} مستنيين القطر. كام طفل؟', 'At the station {a:boy} and {b:girl} wait for the train. How many children?'], parts: [['ولاد', 'boys'], ['بنات', 'girls']] },
      { op: '+', text: ['عملنا {a:sandwich} جبنة و{b} فول للرحلة. كام ساندوتش؟', 'For the trip we made {a:sandwich} with cheese and {b} with beans. How many sandwiches?'], parts: [['جبنة', 'cheese'], ['فول', 'beans']] },
    ],
  },
]);
