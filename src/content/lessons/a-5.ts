/** Itay El Baroud: numbers to 100 */
import { rule, stage } from './draft';

export default stage('a-5', { targetMs: 4000, terms: ['tens', 'ones', 'place-value'] }, [
  {
    id: 'a-5-1', gen: 'full-wagons', strategy: 'whole-tens', numbers: [20, 30, 40, 50, 60, 70, 80, 90].map((n) => rule('place', n)),
    types: ['flash', 'build-number', 'type-answer', 'choose-number', 'missing-number', 'hear-big', 'number-line', 'word-problem', 'compare', 'order'],
    mistakes: ['lost-zero', 'off-by-one', 'off-by-ten'],
    parent: {
      goal: ['يعرف إن التلاتين تلات عشرات', 'Know that thirty is three tens'],
      idea: ['٧ عربيات مليانة = ٧٠', '7 full wagons = 70'],
      offline: ['نربط أعواد أسنان حزم، كل حزمة عشرة. نديله تلات حزم ونسأل كام عود، ونقول عدد وهو يجيب حزمه.', 'Tie toothpicks in bundles of ten. Hand over three and ask the count; then name a number for the child to fetch.'],
    },
    stories: [
      { op: '+', text: ['في المخزن {a:carton} لبن، وجبنا {b} كمان. بقوا كام كرتونة؟', 'The store has {a:carton} of milk, and {b} more arrive. How many cartons now?'] },
      { op: '+', text: ['في القطر {a:rider}، وطلع {b} كمان. بقوا كام راكب؟', 'The train carries {a:rider}, and {b} more get on. How many riders now?'] },
      { op: '+', text: ['معانا {a:pound}، وعمّو إداني {b} كمان. معايا كام جنيه؟', 'I have {a:pound}, and my uncle gives me {b} more. How much now?'] },
      { op: '+', text: ['الفلاح ملا {a:sack}، وبعدين {b} كمان. ملا كام كيس؟', 'The farmer filled {a:sack}, then {b} more. How many bags did he fill?'] },
    ],
  },
  {
    id: 'a-5-2', gen: 'tens-ones', strategy: 'tens-ones', numbers: [rule('place', [11, 99])],
    types: ['build-number', 'type-answer', 'choose-number', 'missing-number', 'flash', 'hear-big', 'next-step', 'number-line', 'word-problem', 'true-false'],
    mistakes: ['wrong-place', 'swapped-places', 'off-by-ten'],
    parent: {
      goal: ['يفك أي عدد لعشرات وآحاد', 'Split a number into tens and ones'],
      idea: ['٣٤ = ٣٠ + ٤', '34 = 30 + 4'],
      offline: ['ورق عليه ١٠ وحبات فول للآحاد. نقول «أربعة وتلاتين» وهو يحط تلات ورقات وأربع حبات.', 'Use paper slips for ten and beans for ones. Say thirty-four; the child lays three slips and four beans.'],
    },
    stories: [
      { op: '+', text: ['جدّتي عملت {a:cookie} في صواني، و{b} في طبق لوحدهم. كام بسكوتة؟', 'Grandma baked {a:cookie} on trays and put {b} on a plate. How many cookies?'] },
      { op: '+', text: ['المكتبة فيها {a:pen} في علب، و{b} فرط. كام قلم؟', 'The shop has {a:pen} in boxes and {b} loose ones. How many pens?'] },
      { op: '+', text: ['دفعنا {a:pound} ورق و{b:coin} فكة، كل عملة بجنيه. دفعنا كام جنيه؟', 'We paid {a:pound} in notes and {b:coin} worth one each. How much did we pay?'] },
      { op: '+', text: ['في الرحلة {a:student} في الأتوبيسات، و{b} في الميكروباص. كام طالب؟', 'On the trip {a:student} ride buses and {b} ride a van. How many students?'] },
    ],
  },
  {
    id: 'a-5-3', gen: 'many-ways', strategy: 'many-ways', numbers: [rule('place', [21, 99])],
    types: ['build-number', 'type-answer', 'choose-number', 'missing-number', 'next-step', 'balance', 'true-false', 'word-problem', 'match-pairs', 'compare'],
    mistakes: ['lost-ten', 'off-by-ten', 'added-all'],
    parent: {
      goal: ['يشوف العدد الواحد مقسوم بأكتر من شكل', 'See one number split in more than one way'],
      idea: ['٣٤ = ٣٠ + ٤ = ٢٠ + ١٤', '34 = 30 + 4 = 20 + 14'],
      offline: ['فكة: أوراق عشرة وجنيهات. نكوّن نفس المبلغ مرتين، مرة بعشرات أكتر ومرة بعشرة مفكوكة.', 'With ten notes and single coins, make one amount twice: once with more tens, once with one ten changed.'],
    },
    stories: [
      { op: '+', text: ['في الدرج {a:pound}، وفي الحصالة {b}. معانا كام جنيه؟', 'The drawer holds {a:pound} and the bank holds {b}. How much money in all?'] },
      { op: '+', text: ['في العربيات {a:rider}، وعلى الرصيف {b:rider}. كام راكب؟', 'The wagons hold {a:rider} and the platform {b:rider}. How many riders?'] },
      { op: '+', text: ['في القفص الكبير {a:orange}، وفي الصغير {b}. كام برتقانة؟', 'The big crate has {a:orange}, the small one {b}. How many oranges?'] },
      { op: '+', text: ['قرينا {a:page} في الإجازة، و{b} في الدراسة. قرينا كام صفحة؟', 'We read {a:page} on holiday and {b} at school. How many pages?'] },
    ],
  },
  {
    id: 'a-5-4', gen: 'hear-write', strategy: 'hear-write', numbers: [rule('place', [13, 99])],
    types: ['hear-big', 'read-big', 'build-number', 'type-answer', 'choose-number', 'missing-number', 'word-problem', 'number-line', 'compare', 'order'],
    mistakes: ['swapped-places', 'off-by-ten', 'off-by-one'],
    parent: {
      goal: ['يكتب العدد اللي يسمعه من غير ما يقلبه', 'Write a heard number without swapping digits'],
      idea: ['سبعة وأربعين هي ٤٧، مش ٧٤', 'Forty-seven is 47, not 74'],
      offline: ['واحنا ماشيين نقول رقم عربية أو بيت، وهو يكتبه بصباعه على كف إيدك ويقراه تاني.', 'On a walk, say a house or car number. The child writes it on your palm and reads it back.'],
    },
    stories: [
      { op: '+', text: ['رقم القطر بيبدأ بـ {a} ونزوّد عليه {b}. القطر رقم كام؟', 'The train number is {a} and {b} put together. Which number is it?'] },
      { op: '+', text: ['البيت رقمه {a} وكمان {b}. اكتب رقم البيت.', 'The house number is {a} and {b} more. What is the number?'] },
      { op: '+', text: ['جدّو عنده {a} سنة وكمان {b}. عنده كام سنة؟', 'Grandpa is {a} years old and {b} more. How old is he?'] },
      { op: '+', text: ['تمن التذكرة {a:pound} وكمان {b}. التذكرة بكام؟', 'The ticket costs {a:pound} and {b} more. What is the price?'] },
    ],
  },
  {
    id: 'a-5-5', gen: 'which-bigger', strategy: 'tens-decide', numbers: [rule('place', [11, 99])],
    types: ['compare', 'true-false', 'order', 'type-answer', 'choose-number', 'missing-number', 'fastest-way', 'word-problem', 'number-line'],
    mistakes: ['wrong-side', 'not-equal', 'longer-way'],
    terms: ['greater-than', 'less-than', 'compare'],
    parent: {
      goal: ['يقارن عددين: العشرات الأول', 'Compare two numbers, tens first'],
      idea: ['٧٤ > ٤٧ لأن ٧ عشرات أكتر من ٤', '74 > 47 because 7 tens beat 4 tens'],
      offline: ['كل واحد يسحب ورقتين من ورق عليه أرقام ويكوّن عدد. مين عدده أكبر؟ ونبدّل الورقتين ونسأل تاني.', 'Each of you draws two digit cards and makes a number. Say which is bigger, swap the digits and ask again.'],
    },
    stories: [
      { op: '+', text: ['في محطة {a:rider}، وفي التانية {b}. أكبر عدد كام؟', 'One station has {a:rider}, another has {b}. What is the bigger number?'] },
      { op: '+', text: ['قفص فيه {a:apple}، وقفص فيه {b}. القفص المليان أكتر فيه كام؟', 'One crate holds {a:apple}, another {b}. How many in the fuller crate?'] },
      { op: '+', text: ['أنا جمعت {a:shell} وأختي {b}. العدد الأكبر كام؟', 'I found {a:shell} and my sister {b}. What is the bigger number?'] },
      { op: '+', text: ['كتاب فيه {a:page}، وكتاب فيه {b}. الكتاب الأطول فيه كام صفحة؟', 'One book has {a:page}, another {b}. How many pages in the longer one?'] },
    ],
  },
  {
    id: 'a-5-6', gen: 'on-line', strategy: 'between-tens', numbers: [rule('place', [11, 99])],
    types: ['number-line', 'type-answer', 'choose-number', 'missing-number', 'between', 'round', 'hear-big', 'word-problem', 'order'],
    mistakes: ['swapped-places', 'off-by-ten', 'far-station'],
    terms: ['number-line', 'between', 'tens'],
    parent: {
      goal: ['يعرف العدد بين أنهي عشرتين', 'Know which two tens a number sits between'],
      idea: ['٧٨ بين ٧٠ و٨٠، وأقرب لـ ٨٠', '78 is between 70 and 80, nearer 80'],
      offline: ['نمد حبل على الأرض ونحط ورق عليه العشرات. نقول عدد وهو يقف مكانه التقريبي ويقول أقرب لمين.', 'Lay a string with the tens marked. Say a number; the child stands where it goes and names the nearer ten.'],
    },
    stories: [
      { op: '+', text: ['القطر عدّى {a:kilo} وكمان {b}. هو عند الكيلو كام؟', 'The train passed {a:kilo} and then {b} more. Which kilometer is it at?'] },
      { op: '+', text: ['وقفنا بعد {a:step} وكمان {b}. مشينا كام خطوة؟', 'We stopped after {a:step} and {b} more. How many steps did we walk?'] },
      { op: '+', text: ['النخلة طولها {a:meter} وكمان {b}. طولها كام متر؟', 'The palm is {a:meter} and {b} more. How tall is it?'] },
      { op: '+', text: ['الكتاب مفتوح بعد {a:page} وكمان {b}. احنا عند صفحة كام؟', 'The book is open after {a:page} and {b} more. Which page is it?'] },
    ],
  },
  {
    id: 'a-5-7', gen: 'ten-jump', strategy: 'ten-jump', heard: ['47+10', '25+10', '63+10', '38+10', '54+10', '83-10', '46-10', '72-10', '95-10', '31-10'], numbers: [rule('+', [12, 89], 10), rule('-', [21, 99], 10)],
    types: ['number-pattern', 'type-answer', 'choose-number', 'missing-number', 'number-line', 'missing-sign', 'true-false', 'hear-and-type', 'word-problem', 'next-step'],
    mistakes: ['off-by-ten', 'wrong-place', 'counted-by-one'],
    parent: {
      goal: ['يزوّد عشرة أو ينقّص عشرة في لحظة', 'Add or take away ten at once'],
      idea: ['٤٧ + ١٠ = ٥٧، و٨٣ − ١٠ = ٧٣', '47 + 10 = 57 and 83 - 10 = 73'],
      offline: ['نقول عدد وإحنا بنرمي الكورة: «زيادة عشرة» أو «أقل عشرة»، وهو يمسكها ويرد.', 'Toss a ball, say a number and call ten more or ten less. The child catches and answers.'],
    },
    stories: [
      { op: '+', text: ['في الحصالة {a:pound}، وحطينا {b} كمان. بقى كام جنيه؟', 'The money box has {a:pound}, and we add {b}. How much now?'] },
      { op: '+', text: ['الفريق جاب {a:number}، وكسب {b} كمان. معاه كام نقطة؟', 'The team had {a} points and won {b} more. How many points now?'] },
      { op: '-', text: ['المحل عنده {a:balloon}، وباع {b}. فضل كام بلالونة؟', 'The shop had {a:balloon} and sold {b}. How many are left?'] },
      { op: '-', text: ['في العلبة {a:button}، واستعملنا {b}. فضل كام زرار؟', 'The box held {a:button} and we used {b}. How many are left?'] },
    ],
  },
  {
    id: 'a-5-8', gen: 'pairs-up', strategy: 'pairs-up', numbers: [rule('place', [4, 20])],
    types: ['type-answer', 'choose-number', 'missing-number', 'match-picture', 'match-pairs', 'true-false', 'number-pattern', 'word-problem', 'next-step', 'compare'],
    mistakes: ['off-by-one', 'wrong-part', 'counted-by-one'],
    terms: ['even-number', 'odd-number'],
    parent: {
      goal: ['يعرف العدد زوجي ولا فردي من الأزواج', 'Tell even from odd by making pairs'],
      idea: ['٦ كلهم ليهم جار، و٧ فيهم واحد لوحده', 'In 6 all have a partner; in 7 one is alone'],
      offline: ['نطلّع شوية شرابات من الغسيل ونجوّزهم. لو فضلت فردة لوحدها يبقى العدد فردي.', 'Take some socks from the wash and pair them. If one is left alone, the number is odd.'],
    },
    stories: [
      { op: '+', text: ['واقفين طابورين: {a:child} و{b}. كام طفل؟', 'Two lines have {a:child} and {b}. How many children?'] },
      { op: '+', text: ['على الحبل {a:shirt} في صف و{b} في صف. كام قميص؟', 'One line has {a:shirt} and another {b}. How many shirts?'] },
      { op: '+', text: ['في العربية كراسي: {a} على الشباك و{b} على الممر. كام كرسي؟', 'The wagon has {a} seats by the windows and {b} by the aisle. How many seats?'] },
      { op: '+', text: ['رصّينا {a:cup} في صف و{b} في صف. كام كوباية؟', 'We set {a:cup} in one row and {b} in another. How many cups?'] },
    ],
  },
  {
    id: 'a-5-9', gen: 'skip-jump', strategy: 'skip-jump', numbers: [rule('place', [13, 99])],
    types: ['number-pattern', 'type-answer', 'choose-number', 'missing-number', 'number-line', 'true-false', 'order', 'compare', 'flash', 'balance'],
    mistakes: ['counted-by-one', 'jumped-twice', 'off-by-ten'],
    terms: ['skip-counting', 'pattern', 'hundred-chart'],
    parent: {
      goal: ['يعد بالنط من أي رقم: عشرات واتنينات وخمسات', 'Skip count from any number by tens, twos and fives'],
      idea: ['٣، ١٣، ٢٣، ٣٣. و٧، ٩، ١١، ١٣', '3, 13, 23, 33 and 7, 9, 11, 13'],
      offline: ['على السلم أو بالتصفيق: نبدأ من أي رقم وكل واحد يقول اللي بعده بنفس النطة.', 'On the stairs or clapping, start from any number and take turns saying the next jump.'],
    },
  },
  {
    id: 'a-5-10', gen: 'round-ten', strategy: 'round-ten', numbers: [rule('place', [11, 99])],
    types: ['round', 'type-answer', 'choose-number', 'number-line', 'between', 'missing-number', 'word-problem', 'order', 'compare', 'hear-big'],
    mistakes: ['far-station', 'wrong-place', 'copied-number'],
    terms: ['rounding', 'estimate', 'nearest-multiple'],
    parent: {
      goal: ['يقرّب أي عدد لأقرب عشرة', 'Round a number to the nearest ten'],
      idea: ['٤٦ حوالي ٥٠، و٤٣ حوالي ٤٠', '46 is about 50, and 43 is about 40'],
      offline: ['واحنا بنشتري نقول السعر، وهو يقول «يعني حوالي كام» بأقرب عشرة.', 'While shopping, read a price. The child says about how much it is, to the nearest ten.'],
    },
    stories: [
      { op: '+', text: ['في القطر {a:rider}. تقريبًا كام، لأقرب {b}؟', 'The train has {a:rider}. About how many, to the nearest {b}?'] },
      { op: '+', text: ['الشنطة تمنها {a:pound}. تقريبًا كام، لأقرب {b}؟', 'The bag costs {a:pound}. About how much, to the nearest {b}?'] },
      { op: '+', text: ['الرحلة {a:minute}. تقريبًا كام دقيقة، لأقرب {b}؟', 'The trip takes {a:minute}. About how long, to the nearest {b}?'] },
      { op: '+', text: ['الشجرة عليها {a:date}. تقريبًا كام، لأقرب {b}؟', 'The palm has {a:date}. About how many, to the nearest {b}?'] },
    ],
  },
]);
