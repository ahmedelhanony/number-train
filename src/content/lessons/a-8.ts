/** Baraket El Sabaa: hundreds up to 1,000. */
import { rule, stage } from './draft';

const HEARD = ['607', '670', '76', '706', '760', '405', '450', '45', '504', '540', '345', '354', '435', '543', '309', '390', '930', '903', '213', '231', '312', '812', '218', '128', '182', '999', '909', '990', '150', '105', '510', '501', '264', '462', '624', '246', '719', '791', '917', '971', '358', '385', '538', '853'];

export default stage('a-8', { targetMs: 10000, terms: ['hundreds', 'place-value'] }, [
  {
    id: 'a-8-1', gen: 'fill-whole', args: { unit: 10 }, targetMs: 4000, numbers: [rule('+', [10, 90], [10, 90], 100)],
    types: ['choose-number', 'type-answer', 'missing-number', 'build-number', 'number-line', 'number-pattern', 'true-false'], mistakes: ['off-by-ten', 'lost-zero'], terms: ['hundreds', 'tens'],
    parent: {
      goal: ['يعرف إن المية عشر عشرات', 'Know that one hundred is ten tens'],
      idea: ['عشر عربيات في كل عربية عشرة يعملوا قطر بمية', 'Ten wagons of ten make one train of a hundred'],
      offline: ['نعمل أكوام من ١٠ حبات مكرونة أو فول. كام كومة بقوا ١٠٠؟ وناقصنا كام لو معانا ٧ أكوام؟', 'Make piles of 10 beans. How many piles make 100? With 7 piles, how many more?'],
    },
  },
  {
    id: 'a-8-2', gen: 'number', args: { jump: 1 }, strategy: 'past-hundred', targetMs: 4000, numbers: [rule('place', [96, 120])],
    types: ['number-pattern', 'hear-big', 'number-line', 'order', 'compare', 'build-number', 'type-answer'], mistakes: ['counted-by-one', 'off-by-ten'], terms: ['hundreds', 'counting'], games: { apply: 'place-bank' },
    parent: {
      goal: ['يعد بعد المية لحد ١٢٠', 'Count past one hundred up to 120'],
      idea: ['بعد ١٠٠ بنقول مية وواحد، مية واتنين: العد ما بيقفش', 'After 100 comes 101, 102: counting keeps going'],
      offline: ['نعد سلالم أو خطوات من ٩٥ لحد ١١٠ بصوت عالي، والطفل يقف على المية ويكمّل.', 'Count steps aloud from 95 to 110. Pause at 100, then let your child go on.'],
    },
  },
  {
    id: 'a-8-3', gen: 'places', strategy: 'places-apart', targetMs: 10000, numbers: [rule('place', [111, 999])], heard: HEARD,
    types: ['build-number', 'choose-number', 'type-answer', 'missing-number', 'hear-big', 'true-false', 'compare'], mistakes: ['swapped-places', 'wrong-place'], terms: ['expanded-form', 'place-value', 'hundreds'],
    games: { apply: 'place-bank' },
    parent: {
      goal: ['يفك العدد لمئات وعشرات وآحاد', 'Split a number into hundreds, tens and ones'],
      idea: ['٣٤٥ = ٣٠٠ + ٤٠ + ٥: كل رقم له مكانه', '345 = 300 + 40 + 5: every digit has its place'],
      offline: ['ورق مية وورق عشرة وجنيهات من ورق. نقول ٣٤٥ والطفل يجمّعها.', 'Cut paper notes of 100, 10 and 1. Say 345 and let your child build it.'],
    },
  },
  {
    id: 'a-8-4', gen: 'places', args: { zero: true }, strategy: 'zero-guard', numbers: [rule('place', [101, 990])], heard: HEARD,
    types: ['build-number', 'hear-big', 'read-big', 'choose-number', 'type-answer', 'compare', 'order'], mistakes: ['lost-zero', 'extra-zero', 'swapped-places'], terms: ['zero', 'place-value'],
    games: { apply: 'place-bank' },
    parent: {
      goal: ['يفرّق بين ٤٠٥ و٤٥٠ و٤٥', 'Tell 405, 450 and 45 apart'],
      idea: ['الصفر بيحرس الخانة الفاضية عشان الأرقام ما تتزحلقش', 'Zero holds the empty place so digits do not slide'],
      offline: ['٣ أكواب جنب بعض للمئات والعشرات والآحاد. نحط ٤ و٥ حبات ونسيب كوباية فاضية، ونكتب العدد.', 'Line up three cups for hundreds, tens, ones. Leave one empty and write the number.'],
    },
  },
  {
    id: 'a-8-5', gen: 'number', args: { main: 'hear-big' }, strategy: 'read-write', numbers: [rule('place', [121, 999])], heard: HEARD,
    types: ['hear-big', 'read-big', 'build-number', 'type-answer', 'choose-number', 'order', 'compare'], mistakes: ['swapped-places', 'lost-zero', 'extra-zero'], terms: ['hundreds', 'place-value'],
    games: { apply: 'place-bank' },
    parent: {
      goal: ['يسمع العدد ويكتبه ويقراه لحد ٩٩٩', 'Hear, write and read numbers up to 999'],
      idea: ['ستمية وسبعة: ٦ مئات ومفيش عشرات و٧ آحاد: ٦٠٧', 'Six hundred seven is 6 hundreds, no tens, 7 ones: 607'],
      offline: ['نقرا أرقام العربيات أو الشقق في الشارع، ونكتب واحد منهم على ورقة.', 'Read car or door numbers on the street, then write one down.'],
    },
  },
  {
    id: 'a-8-6', gen: 'two-numbers', strategy: 'count-places', targetMs: 4000, numbers: [rule('place', [101, 999])],
    types: ['compare', 'order', 'true-false', 'choose-number', 'type-answer', 'number-line', 'build-number'], mistakes: ['wrong-side', 'swapped-places'], terms: ['compare', 'greater-than', 'less-than'], games: { apply: 'place-bank' },
    parent: {
      goal: ['يقارن ويرتّب لحد ١٬٠٠٠', 'Compare and order numbers to 1,000'],
      idea: ['نعد الخانات الأول، وبعدها نقارن من أكبر خانة: ١٠١ أكبر من ٩٩', 'Count the places first, then compare from the biggest: 101 beats 99'],
      offline: ['نكتب ٣ أعداد على ورق ونرتّبهم من الأصغر، والطفل يقول بدأ منين.', 'Write three numbers on slips and order them. Ask where your child looked first.'],
    },
  },
  {
    id: 'a-8-7', gen: 'hop', strategy: 'one-place', targetMs: 5000,
    numbers: [rule('+', [101, 898], 1), rule('+', [101, 889], 10), rule('+', [101, 799], 100), rule('-', [102, 900], 1), rule('-', [110, 900], 10), rule('-', [201, 900], 100)],
    types: ['choose-number', 'type-answer', 'missing-number', 'number-pattern', 'number-line', 'true-false', 'word-problem'], mistakes: ['wrong-place', 'wrong-operation'], terms: ['hundreds', 'place-value'],
    parent: {
      goal: ['يزوّد وينقّص ١ و١٠ و١٠٠ في دماغه', 'Add or take 1, 10 or 100 in the head'],
      idea: ['خانة واحدة بس بتتغيّر، ولو اتملت بتسلّم للي جنبها: ٣٩٥ + ١٠ = ٤٠٥', 'One place moves, and a full place passes on: 395 + 10 = 405'],
      offline: ['نكتب عدد من ٣ أرقام، ونرمي ورقة مكتوب عليها «زوّد عشرة» أو «نقّص مية».', 'Write a 3-digit number. Draw a slip that says add 10 or take 100.'],
    },
    stories: [
      { op: '+', text: ['في القطر {a:rider}، وركب {b} كمان. بقوا كام راكب؟', '{a:rider} are on the train, and {b} more get on. How many now?'], parts: [['في القطر', 'on the train'], ['ركبوا', 'got on']] },
      { op: '+', text: ['معانا {a:pound}، وبابا ادّانا {b} كمان. معانا كام جنيه؟', 'We have {a:pound}, and Dad gives us {b} more. How much now?'], parts: [['معانا', 'we had'], ['من بابا', 'from Dad']] },
      { op: '-', text: ['في المدرسة {a:student}، وغاب منهم {b}. حضر كام تلميذ؟', 'The school has {a:student}, and {b} are away. How many came?'], parts: [['غابوا', 'away'], ['حضروا', 'came']] },
      { op: '-', text: ['في المخزن {a:box}، والعربية شالت {b}. فاضل كام علبة؟', 'The store had {a:box}, and a truck took {b}. How many are left?'], parts: [['اتشالوا', 'taken'], ['فاضل', 'left']] },
    ],
  },
  {
    id: 'a-8-8', gen: 'over-hundred', targetMs: 10000, numbers: [rule('+', [20, 90], [20, 90], [110, 180]), rule('-', [110, 180], [20, 90], [20, 90])],
    types: ['choose-number', 'type-answer', 'missing-number', 'compare', 'number-line', 'true-false', 'fix-mistake'], mistakes: ['forgot-to-take-off', 'off-by-ten', 'wrong-part'], terms: ['hundreds', 'tens'], youtube: { en: ['0PqBotiDjG8'] },
    parent: {
      goal: ['يعدّي المية في الجمع والطرح', 'Cross one hundred when adding and taking away'],
      idea: ['المية محطة في النص: ٨٠ + ٥٠ = ١٠٠ + ٣٠', 'Stop at 100 on the way: 80 + 50 = 100 + 30'],
      offline: ['ورقة بمية وورق بعشرة. معانا ١٢٠ وعايزين ندفع ٤٠: ندفع العشرين الأول، وبعدين؟', 'With a 100 note and tens, pay 40 out of 120. Pay 20 first. What next?'],
    },
  },
  {
    id: 'a-8-9', gen: 'big-pieces', numbers: [rule('+', [110, 650], [100, 340], undefined, { carry: 'none' }), rule('-', [210, 990], [100, 600], [30, 890])],
    types: ['choose-number', 'type-answer', 'missing-number', 'next-step', 'true-false', 'between', 'match-picture'], mistakes: ['wrong-place', 'off-by-hundred', 'wrong-part'], terms: ['hundreds', 'tens', 'place-value'],
    parent: {
      goal: ['يجمع ويطرح مئات وعشرات في دماغه', 'Add and subtract hundreds and tens mentally'],
      idea: ['المئات مع المئات والعشرات مع العشرات: ٢٣٠ + ١٤٥ = ٣٠٠ + ٧٠ + ٥', 'Hundreds with hundreds, tens with tens: 230 + 145 = 300 + 70 + 5'],
      offline: ['نلعب محل: حاجة بـ ٢٣٠ وحاجة بـ ١٤٥. نجمع المئات بصوت عالي الأول.', 'Play shop with prices 230 and 145. Add the hundreds aloud first.'],
    },
  },
  {
    id: 'a-8-10', gen: 'rounding', args: { to: [10, 100] }, strategy: 'nearest', targetMs: 5000, numbers: [rule('place', [111, 989])],
    types: ['round', 'choose-number', 'type-answer', 'number-line', 'compare', 'order', 'build-number'], mistakes: ['far-station', 'copied-number'], terms: ['rounding', 'number-line', 'estimate'], games: { apply: 'place-bank' },
    parent: {
      goal: ['يقرّب لأقرب عشرة وأقرب مية', 'Round to the nearest ten and hundred'],
      idea: ['نشوف العدد أقرب لأنهي محطة: ٣٦٨ أقرب لـ ٣٧٠، وأقرب لـ ٤٠٠', 'See which stop is closer: 368 is near 370 and near 400'],
      offline: ['تمن حاجة في المحل: ١٨٧ جنيه. نقول حوالي كام؟ ونرسم خط ونحط العدد عليه.', 'A price is 187. Ask about how much. Draw a line and place it.'],
    },
  },
]);
