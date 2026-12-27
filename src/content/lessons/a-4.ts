/** Damanhour: taking away up to 20 */
import { rule, stage } from './draft';

export default stage('a-4', { targetMs: 3000, terms: ['subtraction', 'difference', 'minus-sign'] }, [
  {
    id: 'a-4-1', gen: 'by-way', strategy: 'take-extra', args: { way: 'take-extra' }, numbers: [11, 12, 13, 14, 15, 16, 17, 18, 19].flatMap((a) => [rule('-', a, a - 10), rule('-', a, 10)]),
    types: ['choose-number', 'match-picture', 'type-answer', 'missing-number', 'flash', 'hear-and-type', 'word-problem', 'true-false', 'match-pairs', 'missing-sign'],
    mistakes: ['wrong-part', 'off-by-one', 'wrong-operation'],
    parent: {
      goal: ['يشيل الآحاد أو العشرة في لحظة', 'Take off the ones or the ten at once'],
      idea: ['١٦ − ٦ = ١٠، و١٦ − ١٠ = ٦', '16 - 6 = 10, and 16 - 10 = 6'],
      offline: ['عشر بلي في كيس وشوية برّه: نشيل اللي برّه ونسأل فضل كام، وبعدين نشيل الكيس ونسأل تاني.', 'Bag ten marbles and keep a few out. Remove the loose ones and ask what is left, then remove the bag.'],
    },
    stories: [
      { op: '-', text: ['الشنطة كان فيها {a:book}، طلّعنا منها {b}. فضل كام كتاب؟', 'The bag had {a:book}. We took out {b}. How many books are left?'] },
      { op: '-', text: ['كان في العربية {a:rider}، ونزل منهم {b}. فضل كام راكب؟', 'The wagon carried {a:rider}. {b} got off. How many are left?'] },
      { op: '-', text: ['معانا {a:pound}، اشترينا لبن بـ {b}. الباقي كام جنيه؟', 'We had {a:pound} and bought milk for {b}. How much is left?'] },
      { op: '-', text: ['على السلك {a:bird}، طار منهم {b}. فضل كام عصفورة؟', 'The wire held {a:bird}. {b} flew away. How many are left?'] },
    ],
  },
  {
    id: 'a-4-2', gen: 'by-way', strategy: 'think-add', args: { way: 'think-add' }, numbers: [rule('-', [11, 18], [2, 9], [2, 9])],
    types: ['next-step', 'missing-number', 'fact-family', 'type-answer', 'choose-number', 'make-question', 'hear-and-type', 'word-problem', 'true-false'],
    mistakes: ['smaller-from-larger', 'counted-start', 'wrong-operation'],
    parent: {
      goal: ['يطرح وهو بيفكر في الجمع', 'Subtract by thinking about adding'],
      idea: ['٨ + ٥ = ١٣، يبقى ١٣ − ٥ = ٨', '8 + 5 = 13, so 13 - 5 = 8'],
      offline: ['نقول «معايا خمسة، ناقصني كام عشان أبقى تلتاشر؟» وهو يكمّل بحبات مكرونة لحد ما يوصل.', 'Say: I have five and I want thirteen. The child adds pieces of pasta one by one until there are enough.'],
    },
    stories: [
      { op: '-', text: ['عايزين نقرا {a:page}، وقرينا منهم {b}. فاضل كام صفحة؟', 'We want to read {a:page} and have read {b}. How many pages are left?'], parts: [['قرينا', 'read'], ['فاضل', 'left']] },
      { op: '-', text: ['الألبوم بياخد {a:card}، ولزقنا {b}. ناقص كام؟', 'The album holds {a:card} and we placed {b}. How many are missing?'], parts: [['لزقنا', 'placed'], ['ناقص', 'missing']] },
      { op: '-', text: ['محتاجين {a:chair} للضيوف، وعندنا {b}. نستلف كام كرسي؟', 'We need {a:chair} for guests and have {b}. How many must we borrow?'], parts: [['عندنا', 'we have'], ['نستلف', 'to borrow']] },
      { op: '-', text: ['تمن اللعبة {a:pound}، ومعايا {b}. محتاج كام جنيه كمان؟', 'The toy costs {a:pound} and I have {b}. How much more do I need?'], parts: [['معايا', 'I have'], ['ناقص', 'needed']] },
    ],
  },
  {
    id: 'a-4-3', gen: 'by-way', strategy: 'sub-to-ten', args: { way: 'back-to-ten' }, youtube: { ar: ['w0uNDsATZQY'] }, numbers: [rule('-', [11, 18], [2, 9], [2, 9])],
    types: ['choose-number', 'match-picture', 'type-answer', 'missing-number', 'next-step', 'fix-mistake', 'word-problem', 'hear-and-type', 'order-steps'],
    mistakes: ['forgot-to-take-off', 'smaller-from-larger', 'wrong-part'],
    parent: {
      goal: ['يطرح على مرتين: للعشرة، وبعدين الباقي', 'Subtract in two moves: to ten, then the rest'],
      idea: ['١٣ − ٥ = ١٣ − ٣ − ٢ = ٨', '13 - 5 = 13 - 3 - 2 = 8'],
      offline: ['طبق فيه عشر زتونات وجنبه تلاتة. ناكل خمسة: الأول اللي برّه، وبعدين من الطبق، ونقول فضل كام.', 'Put ten olives on a plate and three beside it. Eat five: the outside ones first, then from the plate.'],
    },
    stories: [
      { op: '-', text: ['في الأتوبيس {a:child}، ونزل في النادي {b}. فضل كام طفل؟', 'The bus carried {a:child}. At the club, {b} got off. How many stayed?'] },
      { op: '-', text: ['كان عندنا {a:egg}، استعملنا {b} في الكيكة. فضل كام بيضة؟', 'We had {a:egg} and used {b} in a cake. How many eggs are left?'] },
      { op: '-', text: ['الشبكة طلعت {a:fish}، ورجّعنا للبحر {b}. فضل كام سمكة؟', 'The net held {a:fish}. We put {b} back in the sea. How many are left?'] },
      { op: '-', text: ['المكتبة فيها {a:pen}، واتباع منهم {b}. فضل كام قلم؟', 'The shop had {a:pen} and sold {b}. How many pens are left?'] },
    ],
  },
  {
    id: 'a-4-4', gen: 'by-way', strategy: 'take-from-ten', args: { way: 'take-from-ten' }, youtube: { ar: ['dXYx4ll8gRw'] }, numbers: [rule('-', [11, 17], [3, 9], [2, 9])],
    types: ['choose-number', 'match-picture', 'type-answer', 'missing-number', 'next-step', 'fix-mistake', 'hear-and-type', 'order-steps', 'true-false'],
    mistakes: ['lost-extra', 'off-by-one', 'wrong-part'],
    parent: {
      goal: ['يشيل من العشرة مرة واحدة ويضم الباقي', 'Take from the ten at once, then join the rest'],
      idea: ['١٥ − ٨: ١٠ − ٨ = ٢، و٢ + ٥ = ٧', '15 - 8: 10 - 8 = 2, then 2 + 5 = 7'],
      offline: ['عشرة جنيه في ظرف وخمسة في الإيد. نشتري حاجة بتمانية من الظرف بس، ونعد اللي معانا كله.', 'Put ten coins in an envelope and five in your hand. Pay eight from the envelope only, then count all you have.'],
    },
  },
  {
    id: 'a-4-5', gen: 'by-way', strategy: 'count-up-gap', args: { way: 'how-far' }, numbers: [rule('-', [11, 16], [7, 13], [2, 5])],
    types: ['number-line', 'type-answer', 'choose-number', 'missing-number', 'hear-and-type', 'word-problem', 'true-false', 'next-step', 'match-picture'],
    mistakes: ['counted-start', 'off-by-one', 'smaller-from-larger'],
    parent: {
      goal: ['لما الرقمين قريبين، يعد المسافة لقدام', 'When numbers are close, count up the gap'],
      idea: ['١٢ − ٩: من ٩ لـ ١٢ تلات خطوات', '12 - 9: from 9 to 12 is three steps'],
      offline: ['نرقّم عشر بلاطات على الأرض. يقف على ٩ وينط لحد ١٢ ويقول نط كام نطة.', 'Number some floor tiles with chalk. The child stands on 9, hops to 12 and says how many hops.'],
    },
    stories: [
      { op: '-', text: ['الرحلة فيها {a:station}، وعدّينا {b}. فاضل كام محطة؟', 'The trip has {a:station} and we passed {b}. How many are left?'] },
      { op: '-', text: ['أخويا عمره {a} وأنا عمري {b}. أكبر مني بكام سنة؟', 'My brother is {a} and I am {b}. How many years older is he?'] },
      { op: '-', text: ['الساعة محتاجة {a:minute} والأكل بقاله {b}. فاضل كام دقيقة؟', 'The food needs {a:minute} and has had {b}. How many minutes are left?'] },
      { op: '-', text: ['السلم فيه {a:step}، طلعنا {b}. فاضل كام سلمة؟', 'The stairs have {a:step} and we climbed {b}. How many steps are left?'] },
    ],
  },
  {
    id: 'a-4-6', gen: 'half-neighbour', strategy: 'half-neighbour', numbers: [6, 7, 8, 9].flatMap((n) => [rule('-', 2 * n, n), rule('-', 2 * n + 1, n), rule('-', 2 * n - 1, n)]),
    types: ['match-pairs', 'missing-number', 'type-answer', 'choose-number', 'match-picture', 'hear-and-type', 'true-false', 'next-step', 'missing-sign'],
    mistakes: ['forgot-to-fix', 'off-by-one', 'wrong-operation'],
    parent: {
      goal: ['يطرح من نُص التوأم وجاره', 'Subtract using a half and its neighbor'],
      idea: ['١٤ − ٧ = ٧، و١٣ − ٦ = ٧', '14 - 7 = 7, and 13 - 6 = 7'],
      offline: ['نقسّم ١٤ حبة ترمس على اتنين بالعدل. نشيل حبة من الأول ونسأل: لو أخدنا ستة، يفضل كام؟', 'Share 14 beans fairly in two piles. Remove one bean at the start and ask what is left after taking six.'],
    },
  },
  {
    id: 'a-4-7', gen: 'fast-sub', strategy: 'sub-fastest', numbers: [rule('-', 12, 6), rule('-', 14, 7), rule('-', 16, 8), rule('-', 18, 9), rule('-', 11, [8, 9]), rule('-', 12, [8, 9]), rule('-', 13, [8, 9]), rule('-', 14, 9)],
    types: ['fastest-way', 'type-answer', 'choose-number', 'missing-number', 'match-pairs', 'hear-and-type', 'true-false', 'next-step', 'missing-sign'],
    mistakes: ['longer-way', 'counted-start', 'off-by-one'],
    parent: {
      goal: ['يختار: توأم ولا «كام باقي؟»', 'Choose: a double or counting up'],
      idea: ['١٦ − ٨ بالتوأم، و١١ − ٩ بالعد من ٩', '16 - 8 uses a double, 11 - 9 counts up from 9'],
      offline: ['نكتب مسائل طرح على ورق ملفوف. يسحب ورقة، يقول الأول هيحلها إزاي، وبعدين يحلها.', 'Roll up slips with taking away sums. The child draws one, says the plan first, then solves it.'],
    },
  },
  {
    id: 'a-4-8', gen: 'both-ways', strategy: 'stories-twenty', targetMs: null, youtube: { ar: ['61fiv0TkSLM'] }, numbers: [rule('+', [3, 9], [3, 9], [11, 18]), rule('-', [11, 18], [3, 9], [3, 9])],
    types: ['word-problem', 'build-bar', 'type-answer', 'choose-number', 'missing-number', 'missing-sign', 'fact-family', 'match-picture', 'true-false'],
    mistakes: ['wrong-operation', 'off-by-one', 'forgot-to-take-off'],
    parent: {
      goal: ['يحل حكايات «كان ومشي» و«الجزء الناقص» و«الفرق»', 'Solve change, missing part and difference stories'],
      idea: ['نعرف الكل ولا لأ؟ دي اللي بتقول نجمع ولا نطرح', 'Is the whole known? That tells you to add or subtract'],
      offline: ['وإنتوا في السوق: «معانا ١٥ جنيه ودفعنا ٨». هو يرسم مربعين على ضهر الإيصال ويحسب الباقي.', 'At the market say: we had 15 and paid 8. The child draws two boxes on the receipt and finds the change.'],
    },
    stories: [
      { op: '-', text: ['كان معانا {a:balloon}، فرقع منهم {b}. فضل كام بلالونة؟', 'We had {a:balloon} and {b} popped. How many are left?'], parts: [['فرقعوا', 'popped'], ['فضلوا', 'left']] },
      { op: '-', text: ['في الصندوق {a:toy}، منهم {b} عربيات والباقي عرايس. كام عروسة؟', 'The box has {a:toy}: {b} are cars, the rest dolls. How many dolls?'], parts: [['عربيات', 'cars'], ['عرايس', 'dolls']] },
      { op: '-', compare: true, text: ['الصياد صاد {a:fish}، وجاره صاد {b}. الصياد زاد بكام؟', 'The fisher caught {a:fish}, his neighbor {b}. How many more did he catch?'], parts: [['الصياد', 'fisher'], ['جاره', 'neighbor']] },
      { op: '+', text: ['في الفصل {a:girl} و{b:boy}. كام طالب كلهم؟', 'The class has {a:girl} and {b:boy}. How many children altogether?'], parts: [['بنات', 'girls'], ['ولاد', 'boys']] },
    ],
  },
]);
