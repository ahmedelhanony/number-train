/** Cairo: add and subtract any number. */
import { rule, stage } from './draft';

export default stage('a-12', { targetMs: null, terms: ['addition', 'subtraction'], youtube: { en: ['186wdnoAYJc'] } }, [
  {
    id: 'a-12-1', gen: 'columns', strategy: 'long-add', numbers: [rule('+', [1256, 9899], [1175, 9789], undefined, { carry: 'required' }), rule('+', [12045, 89899], [11356, 58999], undefined, { carry: 'required' })],
    types: ['written', 'type-answer', 'choose-number', 'fix-mistake', 'missing-digit', 'estimate', 'between'], mistakes: ['forgot-carry', 'off-by-ten'], terms: ['column-addition', 'carrying'],
    parent: {
      goal: ['يجمع أعداد من ٤ و٥ خانات', 'Add four and five digit numbers'],
      idea: ['نفس العمود بيشتغل مهما العدد طول', 'The same columns work however long the number is'],
      offline: ['نجمع تمن حاجتين غاليين من إعلان، على ورق مربعات.', 'Add two big prices from an ad on squared paper.'],
    },
  },
  {
    id: 'a-12-2', gen: 'take-columns', strategy: 'long-take', numbers: [rule('-', [70001, 70009], [12345, 69899], undefined, { carry: 'required' }), rule('-', [4231, 98765], [1256, 3999], undefined, { carry: 'required' })],
    types: ['written', 'type-answer', 'choose-number', 'fix-mistake', 'missing-digit', 'estimate', 'between'], mistakes: ['smaller-from-larger', 'forgot-to-lower'], terms: ['column-subtraction', 'borrowing'],
    parent: {
      goal: ['يطرح أعداد كبيرة ولو فيها أصفار', 'Subtract big numbers, even with zeros'],
      idea: ['كل صفر بياخد من اللي قبله وبيسلّف اللي بعده', 'Each zero takes from its neighbor and lends to the next'],
      offline: ['٧٠ ألف على ورق وندفع منهم ٢٨٬٥٦٧، ونتأكد بالجمع.', 'Pay 28,567 out of 70,000 on paper, then check by adding.'],
    },
  },
  {
    id: 'a-12-3', gen: 'big-units', targetMs: 10000, numbers: [rule('+', [1000, 999000000], [1000, 999000000]), rule('-', [1000, 999000000], [1000, 999000000])],
    types: ['choose-number', 'type-answer', 'missing-number', 'next-step', 'true-false', 'compare', 'order'], mistakes: ['lost-zero', 'extra-zero'], terms: ['thousands', 'million'],
    parent: {
      goal: ['يجمع ويطرح آلاف وملايين في دماغه', 'Add and subtract thousands and millions mentally'],
      idea: ['٤٥٠ ألف + ٣٠٠ ألف زي ٤٥٠ + ٣٠٠، وبعدها «ألف»', '450 thousand plus 300 thousand is 450 plus 300, then thousand'],
      offline: ['نقول «عندنا ٣ مليون وزادوا ٢ مليون» ونرد بسرعة بالدور.', 'Take turns: three million and two million more make what?'],
    },
  },
  {
    id: 'a-12-4', gen: 'near-thousands', strategy: 'round-thousands', numbers: [rule('+', [4955, 9045], [1955, 7045]), rule('-', [4955, 9045], [1955, 7045])],
    types: ['estimate', 'written', 'between', 'choose-number', 'type-answer', 'true-false', 'fix-mistake'], mistakes: ['far-guess', 'wrong-place'], terms: ['estimate', 'rounding'],
    parent: {
      goal: ['يقدّر الناتج قبل ما يحسبه', 'Estimate a result before working it out'],
      idea: ['٤٬٩٨٧ + ٣٬٠١٢ حوالي ٥٬٠٠٠ + ٣٬٠٠٠ = ٨٬٠٠٠', '4,987 + 3,012 is about 5,000 + 3,000 = 8,000'],
      offline: ['في السوبر ماركت نقرّب كل تمن ونجمع في دماغنا قبل الكاشير.', 'At the store, round each price and total it before checkout.'],
    },
  },
  {
    id: 'a-12-5', gen: 'mixed-columns', strategy: 'find-digit', numbers: [rule('+', [1256, 8899], [1175, 8789], undefined, { carry: 'required' }), rule('-', [4231, 9876], [1256, 3999], undefined, { carry: 'required' })],
    types: ['missing-digit', 'written', 'fix-mistake', 'choose-number', 'type-answer', 'estimate', 'missing-number'], mistakes: ['forgot-carry', 'forgot-to-lower'], terms: ['missing-number', 'inverse-operation'],
    parent: {
      goal: ['يرجّع الرقم الممسوح من العمود', 'Find the erased digit in a column'],
      idea: ['نشتغل في خانته، وما ننساش الحمل أو الفك اللي جاي من جنبها', 'Work in that place, and remember the carry or regroup beside it'],
      offline: ['نكتب مسألة محلولة ونغطي رقم بحبة فول، والطفل يعرفه.', 'Cover one digit of a solved sum with a bean. Your child finds it.'],
    },
  },
  {
    id: 'a-12-6', gen: 'change', strategy: 'count-change', numbers: [rule('-', 100, [21, 89]), rule('-', 200, [101, 189]), rule('-', 500, [235, 489]), rule('-', 1000, [555, 969])],
    types: ['word-problem', 'type-answer', 'choose-number', 'missing-number', 'next-step', 'number-line', 'true-false'], mistakes: ['forgot-to-lower', 'off-by-hundred'], terms: ['change', 'subtraction'],
    parent: {
      goal: ['يحسب الباقي من الفلوس', 'Work out the change from a note'],
      idea: ['نعد من التمن لحد الفلوس اللي دفعناها: ١٣٧ لـ ١٤٠ لـ ٢٠٠', 'Count up from the price to the money paid: 137, 140, 200'],
      offline: ['نلعب بيّاع ومشتري بورق مكتوب عليه جنيهات، ونعد الباقي لقدام.', 'Play shop with paper money and count the change upward.'],
    },
    stories: [
      { op: '-', text: ['معانا {a:pound}، واشترينا بـ {b}. الباقي كام جنيه؟', 'We have {a:pound} and spend {b}. How much change?'], parts: [['المشتريات', 'spent'], ['الباقي', 'change']] },
      { op: '-', text: ['دفعنا {a:pound} في تذاكر تمنها {b}. هناخد باقي كام؟', 'We pay {a:pound} for tickets that cost {b}. What comes back?'], parts: [['التذاكر', 'tickets'], ['الباقي', 'change']] },
      { op: '-', text: ['ماما ادّت البيّاع {a:pound}، وحساب الخضار {b}. الباقي كام؟', 'Mom gives {a:pound} for vegetables that cost {b}. What comes back?'], parts: [['الخضار', 'vegetables'], ['الباقي', 'change']] },
      { op: '-', text: ['تمن الجزمة {b}، وبابا دفع {a:pound}. يرجع له كام؟', 'Shoes cost {b}, and Dad pays {a:pound}. How much change?'], parts: [['الجزمة', 'shoes'], ['الباقي', 'change']] },
    ],
  },
  {
    id: 'a-12-7', gen: 'two-step', strategy: 'hidden-first', numbers: [rule('-', [500, 9000], [120, 450])],
    types: ['word-problem', 'type-answer', 'choose-number', 'next-step', 'true-false', 'missing-number', 'order'], mistakes: ['stopped-early', 'wrong-operation'], terms: ['two-step-problem', 'word-problem'],
    parent: {
      goal: ['يحل مسألة من خطوتين', 'Solve a two-step problem'],
      idea: ['نلاقي الرقم المستخبي الأول، وبعدها اللي المسألة بتسأل عليه', 'Find the hidden number first, then what is asked'],
      offline: ['حكاية من السوق فيها خطوتين: أخدنا فلوس وبعدين صرفنا. الطفل يقول أول خطوة.', 'Tell a two-step market story. Ask your child for the first step.'],
    },
    stories: [
      { op: '-', text: ['كان معانا {a:pound}، وجالنا {b}، وصرفنا {c}. فاضل كام جنيه؟', 'We had {a:pound}, got {b}, and spent {c}. How much is left?'] },
      { op: '-', text: ['القطر فيه {a:rider}، ركب {b} ونزل {c}. فيه كام راكب دلوقتي؟', 'The train has {a:rider}; {b} get on and {c} get off. How many now?'] },
      { op: '-', text: ['المكتبة فيها {a:book}، وجه {b}، واتسلّف {c}. فاضل كام كتاب؟', 'The library has {a:book}, gets {b}, and lends {c}. How many are there?'] },
      { op: '-', text: ['المخزن فيه {a:box}، دخل {b} وخرج {c}. فيه كام علبة؟', 'The store has {a:box}; {b} come in and {c} go out. How many now?'] },
    ],
  },
  {
    id: 'a-12-8', gen: 'sum', strategy: 'only-needed', numbers: [rule('+', [120, 640], [115, 350]), rule('-', [420, 980], [115, 390])],
    types: ['word-problem', 'build-bar', 'type-answer', 'choose-number', 'missing-number', 'true-false', 'between'], mistakes: ['wrong-operation', 'off-by-hundred'], terms: ['extra-information', 'word-problem'],
    parent: {
      goal: ['يختار المعلومة اللي محتاجها ويسيب الزيادة', 'Pick the facts the question needs and skip extras'],
      idea: ['نسأل الأول: المطلوب إيه؟ وبعدها أنهي رقم يخصه؟', 'Ask first what is wanted, then which numbers belong to it'],
      offline: ['نحكي حكاية فيها رقم مالوش لازمة، أو ناقصها رقم، والطفل يكتشفه.', 'Tell a story with an extra or a missing number and let your child spot it.'],
    },
    stories: [
      { op: '+', text: ['قطر فيه ٨ عربيات، ركب فيه {a:rider} من القاهرة و{b} من طنطا. ركب كام راكب؟', 'A train has 8 wagons. {a:rider} board first and {b} later. How many board?'], parts: [['الأول', 'first'], ['بعدين', 'later']] },
      { op: '-', text: ['مكتبة بتقفل الساعة ٥، كان فيها {a:book} واتسلّف منها {b}. فاضل كام كتاب؟', 'A library closes at 5. It had {a:book} and lent {b}. How many are left?'], parts: [['اتسلّفت', 'lent'], ['فاضل', 'left']] },
      { op: '+', text: ['عم فلاح عنده ٤ فدادين، جمع {a:orange} يوم السبت و{b} يوم الحد. جمع كام برتقانة؟', 'A farmer with 4 fields picked {a:orange} and then {b}. How many oranges?'], parts: [['السبت', 'Saturday'], ['الحد', 'Sunday']] },
      { op: '-', text: ['تلميذ عنده ٩ سنين في مدرسة فيها {a:student}، منهم {b} بنات. الولاد كام؟', 'A 9-year-old goes to a school of {a:student}. {b} are girls. How many boys?'], parts: [['بنات', 'girls'], ['ولاد', 'boys']] },
    ],
  },
]);
