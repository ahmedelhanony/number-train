/** Kafr El Zayat: adding two-digit numbers in the head */
import { rule, stage } from './draft';

export default stage('a-6', { targetMs: 8000, terms: ['tens', 'ones', 'open-number-line'] }, [
  {
    id: 'a-6-1', gen: 'by-way', strategy: 'tens-with-tens', targetMs: 4000, args: { way: 'tens' }, numbers: [10, 20, 30, 40, 50, 60, 70, 80].map((a) => rule('+', a, [10, 90 - a])),
    types: ['choose-number', 'type-answer', 'missing-number', 'number-line', 'next-step', 'match-picture', 'true-false', 'word-problem', 'fix-mistake', 'balance'],
    mistakes: ['lost-zero', 'neighbour-fact'],
    parent: {
      goal: ['يجمع عشرات مع عشرات زي الآحاد', 'Add tens to tens like ones'],
      idea: ['٣٠ + ٤٠ = ٧٠ لأن ٣ و٤ يعملوا ٧', '30 + 40 = 70 because 3 and 4 make 7'],
      offline: ['ورق عليه «١٠»: ياخد تلات ورقات وبعدين أربعة، ويقول المبلغ. وبعدين يسأل هو.', 'Use paper ten notes: hand over three, then four, and ask the total. Then the child asks you.'],
    },
    stories: [
      { op: '+', text: ['اشترينا تذكرتين: واحدة بـ {a} وواحدة بـ {b} جنيه. دفعنا كام؟', 'We bought two tickets, for {a} and {b} pounds. What did we pay?'] },
      { op: '+', text: ['المخبز خبز {a:bread} الصبح و{b} بالليل. خبز كام رغيف؟', 'The bakery made {a:bread} in the morning and {b} at night. How many loaves?'] },
      { op: '+', text: ['في المدرسة {a:boy} و{b:girl}. كام طالب؟', 'The school has {a:boy} and {b:girl}. How many students?'] },
      { op: '+', text: ['مشينا {a:step} للمحطة و{b} على الرصيف. مشينا كام خطوة؟', 'We walked {a:step} to the station and {b} on the platform. How many steps?'] },
    ],
  },
  {
    id: 'a-6-2', gen: 'by-way', strategy: 'only-ones', args: { way: 'add-ones' }, targetMs: 5000, numbers: [rule('+', [21, 94], [2, 8], [23, 99], { carry: 'none' })],
    types: ['choose-number', 'type-answer', 'missing-number', 'next-step', 'number-line', 'match-picture', 'fix-mistake', 'true-false', 'word-problem', 'balance'],
    mistakes: ['wrong-place', 'wrong-part', 'off-by-one'],
    parent: {
      goal: ['يجمع آحاد على عدد من رقمين والعشرات مكانها', 'Add ones to a two-digit number, keeping the tens'],
      idea: ['٣٤ + ٥ = ٣٩', '34 + 5 = 39'],
      offline: ['أكياس فيها عشرة وحبات فرط: نزوّد كام حبة فرط ونسأل، من غير ما نفتح الأكياس.', 'Keep bags of ten and some loose beans. Add a few loose beans and ask the total without opening bags.'],
    },
    stories: [
      { op: '+', text: ['في العربية {a:rider}، وطلع {b} كمان. بقوا كام؟', 'The train has {a:rider}, and {b} more get on. How many now?'] },
      { op: '+', text: ['الحصالة فيها {a:pound}، وحطينا {b}. بقى كام؟', 'The money box has {a:pound}, and we add {b}. How much now?'] },
      { op: '+', text: ['الجنينة فيها {a:tree}، وزرعنا {b}. بقى كام شجرة؟', 'The garden has {a:tree}, and we plant {b}. How many trees now?'] },
      { op: '+', text: ['الدولاب فيه {a:plate}، وماما جابت {b}. بقوا كام طبق؟', 'The cupboard holds {a:plate}, and Mom brings {b} more. How many plates?'] },
    ],
  },
  {
    id: 'a-6-3', gen: 'gap-to-ten', strategy: 'reach-next-ten', targetMs: 5000, numbers: [20, 30, 40, 50, 60, 70, 80].map((t) => rule('+', [t + 1, t + 9], [1, 9], t + 10)),
    types: ['missing-number', 'type-answer', 'choose-number', 'next-step', 'number-line', 'match-picture', 'true-false', 'word-problem', 'fix-mistake'],
    mistakes: ['off-by-ten', 'off-by-one', 'copied-number'],
    parent: {
      goal: ['يعرف ناقص كام للعشرة الجاية', 'Know how many more reach the next ten'],
      idea: ['٣٦ وكام يبقوا ٤٠؟ أربعة، صاحب الستة', '36 and what make 40? Four, the friend of six'],
      offline: ['معانا ٣٦ جنيه لعبة وعايزين أربعين. نسأل ناقص كام، ونغيّر الرقم كل مرة.', 'Say we have 36 and need 40. Ask how much is missing, and change the numbers each time.'],
    },
    stories: [
      { op: '+', text: ['معانا {a:pound}، وعايزين {b}. ناقص كام جنيه؟', 'We have {a:pound} and need {b}. How much more?'] },
      { op: '+', text: ['القطر فيه {a:rider}، وبياخد {b}. فيه مكان لكام راكب؟', 'The train carries {a:rider} and holds {b}. How many more fit?'] },
      { op: '+', text: ['الكتاب وصلنا فيه لصفحة {a}، وعايزين نوصل {b}. فاضل كام صفحة؟', 'We are on page {a} and want to reach page {b}. How many pages left?'] },
      { op: '+', text: ['معانا {a:egg}، ومحتاجين {b}. ناقص كام بيضة؟', 'We have {a:egg} and need {b}. How many more do we need?'] },
    ],
  },
  {
    id: 'a-6-4', gen: 'by-way', strategy: 'over-the-ten', args: { way: 'cross-ten' }, targetMs: 5000, numbers: [rule('+', [25, 89], [3, 9], [31, 98], { carry: 'required' })],
    types: ['choose-number', 'type-answer', 'missing-number', 'next-step', 'number-line', 'fix-mistake', 'order-steps', 'word-problem', 'true-false', 'match-picture', 'between'],
    mistakes: ['forgot-to-take-off', 'off-by-ten', 'off-by-one'],
    parent: {
      goal: ['يعدّي العشرة على مرتين', 'Cross the ten in two jumps'],
      idea: ['٣٦ + ٧ = ٣٦ + ٤ + ٣ = ٤٣', '36 + 7 = 36 + 4 + 3 = 43'],
      offline: ['نرسم سلم بالطباشير: من ٣٦ ينط لـ ٤٠ الأول، وبعدين الباقي.', 'Chalk a number path. From 36 the child jumps to 40 first, then jumps the rest.'],
    },
    stories: [
      { op: '+', text: ['في المحطة {a:rider}، ونزل من القطر {b}. بقوا كام؟', 'The station has {a:rider}, and {b} step off a train. How many now?'] },
      { op: '+', text: ['جمعنا {a:shell}، ولقينا {b} كمان. معانا كام صدفة؟', 'We had {a:shell} and found {b} more. How many shells now?'] },
      { op: '+', text: ['الفلاح ملا {a:crate} طماطم، وبعدين {b}. ملا كام قفص؟', 'The farmer filled {a:crate} of tomatoes, then {b}. How many crates?'] },
      { op: '+', text: ['في الدفتر {a:page} مكتوبين، وكتبنا {b}. بقى كام صفحة؟', 'We had written {a:page} and wrote {b} more. How many pages now?'] },
    ],
  },
  {
    id: 'a-6-5', gen: 'by-way', strategy: 'only-tens', args: { way: 'add-tens' }, numbers: [10, 20, 30, 40, 50, 60].map((b) => rule('+', [11, 99 - b], b)),
    types: ['choose-number', 'type-answer', 'missing-number', 'next-step', 'number-line', 'match-picture', 'fix-mistake', 'true-false', 'word-problem', 'between'],
    mistakes: ['wrong-place', 'off-by-ten'],
    parent: {
      goal: ['يجمع عشرات على أي عدد والآحاد مكانها', 'Add tens to any number, keeping the ones'],
      idea: ['٤٧ + ٣٠ = ٧٧', '47 + 30 = 77'],
      offline: ['نقول عدد، ونرمي كيس فول كل مرة بعشرة: هو يقول العدد الجديد مع كل رمية.', 'Say a number, then toss a bean bag worth ten. The child says the new number after each toss.'],
    },
    stories: [
      { op: '+', text: ['معانا {a:pound}، وجدّو إدانا {b}. معانا كام؟', 'We have {a:pound}, and Grandpa gives us {b}. How much now?'] },
      { op: '+', text: ['المكتبة فيها {a:book}، وجالها {b}. بقى كام كتاب؟', 'The library has {a:book} and gets {b} more. How many books now?'] },
      { op: '+', text: ['القطر فيه {a:rider}، وطلع {b}. بقوا كام راكب؟', 'The train carries {a:rider}, and {b} get on. How many now?'] },
      { op: '+', text: ['استنينا {a:minute}، وبعدين {b} كمان. استنينا كام دقيقة؟', 'We waited {a:minute}, then {b} more. How long did we wait?'] },
    ],
  },
  {
    id: 'a-6-6', gen: 'by-way', strategy: 'split-both', args: { way: 'split-places', later: [rule('+', [15, 49], [15, 49], [30, 98])] }, numbers: [rule('+', [12, 68], [12, 68], [24, 99], { carry: 'none' })],
    types: ['choose-number', 'type-answer', 'missing-number', 'build-number', 'next-step', 'fix-mistake', 'true-false', 'word-problem', 'match-picture', 'balance'],
    mistakes: ['glued-digits', 'off-by-ten', 'count-all'],
    youtube: { ar: ['cRp73W_TGE0'] },
    terms: ['tens', 'ones', 'partial-sums'],
    parent: {
      goal: ['يجمع العشرات لوحدها والآحاد لوحدها', 'Add tens to tens and ones to ones'],
      idea: ['٣٤ + ٢٥ = ٥٠ + ٩ = ٥٩', '34 + 25 = 50 + 9 = 59'],
      offline: ['مجموعتين من ورق العشرة والفكة: يلمّ العشرات في ناحية والفكة في ناحية، ويقول المجموع.', 'Make two amounts with ten notes and coins. The child gathers the tens, then the coins, and adds.'],
    },
    stories: [
      { op: '+', text: ['في الفصلين {a:student} و{b:student}. كام طالب؟', 'Two classes have {a:student} and {b:student}. How many students?'] },
      { op: '+', text: ['الصياد باع {a:fish} النهارده و{b} امبارح. باع كام سمكة؟', 'A fisher sold {a:fish} today and {b} yesterday. How many fish?'] },
      { op: '+', text: ['اشترينا كشكول بـ {a} وشنطة بـ {b} جنيه. دفعنا كام؟', 'We paid {a} pounds for a notebook and {b} for a bag. What is the total?'] },
      { op: '+', text: ['القطر فيه {a:seat} في عربية و{b} في التانية. كام كرسي؟', 'One wagon has {a:seat}, another {b}. How many seats?'] },
    ],
  },
  {
    id: 'a-6-7', gen: 'by-way', strategy: 'add-jumps', args: { way: 'jumps' }, numbers: [rule('+', [23, 68], [14, 39], [41, 99])],
    types: ['choose-number', 'type-answer', 'missing-number', 'next-step', 'number-line', 'fix-mistake', 'order-steps', 'match-picture', 'true-false', 'between'],
    mistakes: ['off-by-ten', 'forgot-carry', 'off-by-one'],
    youtube: { ar: ['cRp73W_TGE0'] },
    parent: {
      goal: ['يجمع بالنط: العشرات الأول وبعدين الآحاد', 'Add in jumps: tens first, then ones'],
      idea: ['٤٧ + ٣٨ = ٧٧ + ٨ = ٨٥', '47 + 38 = 77 + 8 = 85'],
      offline: ['نرسم خط فاضي على ورقة، وهو يرسم النطط بنفسه ويحكي كل نطة وصلت فين.', 'Draw an empty line. The child draws the jumps and says where each one lands.'],
    },
  },
  {
    id: 'a-6-8', gen: 'by-way', strategy: 'add-round-fix', args: { way: 'round-fix', ones: [8, 9] }, numbers: [rule('+', [23, 69], [18, 39], [41, 99])],
    types: ['choose-number', 'type-answer', 'missing-number', 'next-step', 'fix-mistake', 'order-steps', 'number-line', 'true-false', 'word-problem', 'estimate'],
    mistakes: ['forgot-to-fix', 'fixed-wrong-way', 'off-by-one'],
    terms: ['compensation', 'open-number-line', 'nearest-multiple'],
    parent: {
      goal: ['يقرّب العدد القريب من عشرة وبعدين يعدّل', 'Round a number near a ten, then fix'],
      idea: ['٤٧ + ٢٩ = ٤٧ + ٣٠ − ١ = ٧٦', '47 + 29 = 47 + 30 - 1 = 76'],
      offline: ['تمن حاجة ٢٩: ندفع تلات عشرات وناخد الباقي جنيه. نعملها لعبة بيع وشرا.', 'Play shop: a thing costs 29. Pay three tens, get one back, and count what you really paid.'],
    },
    stories: [
      { op: '+', text: ['اشترينا جزمة بـ {a} وشراب بـ {b} جنيه. دفعنا كام؟', 'We paid {a} pounds for shoes and {b} for socks. What is the total?'] },
      { op: '+', text: ['في الجنينة {a:flower}، وزرعنا {b}. بقى كام وردة؟', 'The garden has {a:flower}, and we plant {b}. How many flowers now?'] },
      { op: '+', text: ['المخبز عنده {a:cake}، وعمل {b}. بقى كام كيكة؟', 'The shop had {a:cake} and baked {b}. How many cakes now?'] },
      { op: '+', text: ['عدّينا {a:boat} الصبح و{b} العصر. عدّينا كام مركب؟', 'We counted {a:boat} in the morning and {b} later. How many boats?'] },
    ],
  },
  {
    id: 'a-6-9', gen: 'by-way', strategy: 'move-across', args: { way: 'move-across' }, numbers: [rule('+', [17, 59], [14, 39], [31, 98])],
    types: ['fastest-way', 'choose-number', 'type-answer', 'missing-number', 'next-step', 'fix-mistake', 'order-steps', 'true-false', 'number-line'],
    mistakes: ['forgot-to-take-off', 'fixed-wrong-way', 'longer-way'],
    terms: ['compensation', 'tens', 'splitting'],
    parent: {
      goal: ['ينقل من عدد للتاني، ويختار أسرع سكة', 'Move some across, and pick the fastest way'],
      idea: ['٤٨ + ٣٥ = ٥٠ + ٣٣ = ٨٣', '48 + 35 = 50 + 33 = 83'],
      offline: ['كومتين مكرونة: ٤٨ و٣٥ مثلًا بأكياس عشرة. ننقل حبتين للأولى ونسأل: المجموع اتغيّر؟', 'Make two piles with bags of ten. Move two pieces to the first pile and ask if the total changed.'],
    },
  },
]);
