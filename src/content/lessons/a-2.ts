/** Sidi Gaber: the equals sign, the missing number and the story bar */
import { rule, stage } from './draft';

const plus = () => rule('+', [1, 8], [1, 8], [3, 10]);
const minus = () => rule('-', [3, 10], [1, 8], [1, 9]);

export default stage('a-2', { targetMs: 2000 }, [
  {
    id: 'a-2-1', gen: 'by-way', args: { way: 'join' }, strategy: 'balance-sides', numbers: [rule('+', [1, 9], [1, 9], [4, 10])],
    types: ['balance', 'missing-number', 'compare', 'type-answer', 'true-false', 'choose-number', 'make-question', 'match-pairs'],
    mistakes: ['answer-after-equals', 'added-all', 'not-equal'], terms: ['equals-sign', 'same', 'equation'],
    parent: {
      goal: ['يفهم إن = معناها قد بعض', 'Understand that = means the same as'],
      idea: ['٤ + ٣ = ٥ + ٢ لأن الناحيتين سبعة', '4 + 3 = 5 + 2 because both sides are seven'],
      offline: ['شماعة هدوم وكيسين: نحط في كيس ٤ مشابك و٣، وفي التاني ٥ وكام لحد ما الشماعة تتعدل.', 'Hang two bags on a coat hanger. Put 4 and 3 pegs in one, 5 in the other, and add until it is level.'],
    },
  },
  {
    id: 'a-2-2', gen: 'both-ways', strategy: 'missing-anywhere', numbers: [plus(), minus()],
    types: ['missing-number', 'balance', 'missing-sign', 'type-answer', 'choose-number', 'fact-family', 'hear-and-type', 'make-question'],
    mistakes: ['added-all', 'wrong-operation', 'copied-number'], terms: ['missing-number', 'equation', 'inverse-operation'],
    parent: {
      goal: ['يلاقي العدد الناقص في أول المسألة أو في وسطها', 'Find the missing number at the start or middle'],
      idea: ['؟ + ٤ = ٩: كام وأربعة يبقوا تسعة؟ خمسة', '? + 4 = 9: what and four make nine? Five'],
      offline: ['نحط شوية زيتون في طبق ونغطيه، ونزوّد ٤ قدامه. نقول المجموع، وهو يخمّن اللي تحت الغطا.', 'Hide some olives under a lid. Set 4 beside it and say the total. The child finds the hidden number.'],
    },
  },
  {
    id: 'a-2-3', gen: 'three-ten', strategy: 'three-ten', targetMs: 3000, numbers: [rule('+', [1, 9], [1, 9], 10)], buildsOn: ['a-1-4', 'a-2-2'],
    types: ['type-answer', 'missing-number', 'choose-number', 'next-step', 'match-pairs', 'word-problem', 'true-false', 'order'],
    mistakes: ['stopped-early', 'off-by-one', 'off-by-ten'], terms: ['friends-of-ten', 'make-ten', 'sum'],
    parent: {
      goal: ['يدوّر على صُحاب العشرة قبل ما يجمع', 'Look for friends of ten before adding'],
      idea: ['٧ + ٥ + ٣ = ١٠ + ٥ = ١٥', '7 + 5 + 3 = 10 + 5 = 15'],
      offline: ['تلات ورقات على كل واحدة عدد. الطفل يقرّب الاتنين اللي يعملوا عشرة الأول، وبعدين يزوّد التالتة.', 'Write a number on each of three papers. The child slides the two that make ten together, then adds the third.'],
    },
    stories: [
      { op: '+', text: ['في السلة {a:apple} و{b:orange} و{c:banana}. كام فاكهة كلهم؟', 'The basket has {a:apple}, {b:orange} and {c:banana}. How many pieces of fruit?'] },
      { op: '+', text: ['في العربية الأولى {a:rider}، وفي التانية {b}، وفي التالتة {c}. كام راكب كلهم؟', 'Three wagons carry {a:rider}, {b} and {c}. How many riders altogether?'] },
      { op: '+', text: ['لمّينا من البحر {a:shell}، وبعدين {b}، وبعدين {c}. معانا كام صدفة؟', 'At the sea we found {a:shell}, then {b}, then {c}. How many shells?'] },
      { op: '+', text: ['قرينا يوم السبت {a:page}، ويوم الحد {b}، ويوم الاتنين {c}. قرينا كام صفحة؟', 'We read {a:page} on Saturday, {b} on Sunday and {c} on Monday. How many pages?'] },
    ],
  },
  {
    id: 'a-2-4', gen: 'both-ways', strategy: 'whole-parts-bar', targetMs: null, numbers: [plus(), minus()],
    types: ['build-bar', 'word-problem', 'choose-number', 'type-answer', 'missing-number', 'match-picture', 'fact-family', 'missing-sign'],
    mistakes: ['wrong-operation', 'off-by-one', 'added-all'], terms: ['bar-model', 'whole', 'part'], youtube: { ar: ['61fiv0TkSLM'] },
    parent: {
      goal: ['يرسم الحكاية: كل وأجزاء، وبعدين يحل', 'Draw a story as a whole and parts, then solve'],
      idea: ['٩ كرات منهم ٤ حمر: الجزء التاني ٥', '9 balls and 4 are red: the other part is 5'],
      offline: ['نرسم على ورقة مستطيل طويل للكل، ونقسمه جزئين. نحكي حكاية من البيت وهو يحط الأعداد في أماكنها.', 'Draw a long box for the whole and split it in two. Tell a home story; the child writes each number in place.'],
    },
    stories: [
      { op: '+', text: ['في الدولاب {a:cup} كبيرة و{b} صغيرة. كام كوباية كلهم؟', 'The cupboard has {a:cup} that are big and {b} small ones. How many altogether?'], parts: [['كبيرة', 'big'], ['صغيرة', 'small']] },
      { op: '+', text: ['في الملعب {a:boy} و{b:girl}. كام طفل كلهم؟', 'The playground has {a:boy} and {b:girl}. How many children altogether?'], parts: [['ولاد', 'boys'], ['بنات', 'girls']] },
      { op: '-', text: ['معانا {a:ball}، منهم {b} حمرا والباقي زرقا. كام كورة زرقا؟', 'We have {a:ball}. {b} of them are red and the rest blue. How many are blue?'], parts: [['حمرا', 'red'], ['زرقا', 'blue']] },
      { op: '-', text: ['في العربية {a:seat}، منهم {b} عليهم ركاب. كام كرسي فاضي؟', 'The wagon has {a:seat}. Riders sit on {b} of them. How many seats are empty?'], parts: [['عليهم ركاب', 'taken'], ['فاضيين', 'empty']] },
    ],
  },
  {
    id: 'a-2-5', gen: 'by-way', args: { way: 'compare' }, strategy: 'difference-bar', targetMs: null, numbers: [minus()],
    types: ['build-bar', 'word-problem', 'choose-number', 'type-answer', 'missing-number', 'match-picture', 'missing-sign', 'hear-and-type', 'true-false'],
    mistakes: ['wrong-operation', 'counted-start', 'off-by-one'], terms: ['bar-model', 'difference', 'more', 'fewer'],
    parent: {
      goal: ['يعرف واحد أكتر من التاني بكام', 'Find how many more one has than the other'],
      idea: ['٩ و٦: نرصّهم صفين، والزيادة ٣', '9 and 6: line them up, and 3 are left over'],
      offline: ['صف معالق وتحته صف شوك أقصر. نوصّل كل معلقة بشوكة، ونعد اللي ما لقاش صاحب.', 'Line up spoons and a shorter row of forks. Pair them, and count the ones without a partner.'],
    },
    stories: [
      { op: '-', compare: true, text: ['أختي معاها {a:book} وأنا معايا {b}. معاها أكتر مني بكام؟', 'My sister has {a:book} and I have {b}. How many more does she have?'], parts: [['أختي', 'my sister'], ['أنا', 'me']] },
      { op: '-', compare: true, text: ['في الغيط {a:duck} و{b:rabbit}. البط أكتر من الأرانب بكام؟', 'The field has {a:duck} and {b:rabbit}. How many more ducks than rabbits?'], parts: [['بط', 'ducks'], ['أرانب', 'rabbits']] },
      { op: '-', compare: true, text: ['القطر الأول فيه {a:wagon}، والتاني فيه {b}. الفرق كام عربية؟', 'One train has {a:wagon}, the other has {b}. What is the difference?'], parts: [['القطر الأول', 'first train'], ['القطر التاني', 'second train']] },
      { op: '-', compare: true, text: ['الشجرة الكبيرة عليها {a:bird}، والصغيرة عليها {b}. الصغيرة أقل بكام؟', 'The big tree holds {a:bird}, the small one {b}. How many fewer are on the small one?'], parts: [['الكبيرة', 'big tree'], ['الصغيرة', 'small tree']] },
    ],
  },
  {
    id: 'a-2-6', gen: 'both-ways', strategy: 'draw-then-choose', targetMs: null, numbers: [plus(), minus()],
    types: ['build-bar', 'word-problem', 'missing-sign', 'choose-number', 'type-answer', 'missing-number', 'true-false', 'match-picture'],
    mistakes: ['wrong-operation', 'off-by-one', 'counted-start'], terms: ['bar-model', 'word-problem', 'operation'],
    parent: {
      goal: ['يرسم الأول، وبعدين يختار نجمع ولا نطرح', 'Draw first, then choose to add or subtract'],
      idea: ['كلمة «فضل» لوحدها مش كفاية: نشوف الكل معروف ولا لأ', 'One word is not enough: check if the whole is known'],
      offline: ['نحكي حكايتين فيهم كلمة «أكتر»، واحدة بالجمع وواحدة بالطرح، وهو يمثّلها بحبوب العدس قبل ما يجاوب.', 'Tell two stories with the word more, one adding and one subtracting. The child acts each out with lentils first.'],
    },
    stories: [
      { op: '+', text: ['وزّعنا {a:pen} على أصحابنا، وفضل معانا {b}. كان معانا كام قلم؟', 'We gave away {a:pen} and have {b} left. How many pens did we have?'], parts: [['وزّعنا', 'gave away'], ['فضل', 'left']] },
      { op: '-', text: ['بعد ما جدّتي جابت بيض أكتر، بقى عندنا {a:egg}، وكان عندنا {b}. جابت كام بيضة؟', 'After Grandma brought more eggs we had {a:egg}. Before, we had {b}. How many did she bring?'], parts: [['كان عندنا', 'before'], ['جابت', 'brought']] },
      { op: '+', text: ['نزل من القطر {a:rider}، ولسه فيه {b}. كان فيه كام راكب؟', 'The train let off {a:rider} and still holds {b}. How many riders were there?'], parts: [['نزلوا', 'got off'], ['لسه فيه', 'still there']] },
      { op: '-', compare: true, text: ['عندنا {a:plate} على السفرة و{b:spoon}. محتاجين كام معلقة كمان عشان يبقوا قد بعض؟', 'The table has {a:plate} and {b:spoon}. How many more spoons make them equal?'], parts: [['أطباق', 'plates'], ['معالق', 'spoons']] },
    ],
  },
]);
