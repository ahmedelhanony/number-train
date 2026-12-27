/** Benha: column subtraction. */
import { rule, stage } from './draft';

export default stage('a-10', { targetMs: null, terms: ['column-subtraction', 'regrouping'], youtube: { en: ['F63kWrYg6fY'] } }, [
  {
    id: 'a-10-1', gen: 'take-columns', args: { breaks: [] }, strategy: 'column-take', numbers: [rule('-', [256, 989], [123, 765], [111, 865], { carry: 'none' })],
    types: ['written', 'type-answer', 'choose-number', 'missing-digit', 'fix-mistake', 'estimate', 'missing-number'], mistakes: ['wrong-operation', 'off-by-ten'],
    parent: {
      goal: ['يطرح بالعمود من غير استلاف', 'Subtract in columns with no regrouping'],
      idea: ['كل خانة لوحدها من اليمين: ٥٨٧ − ٢٤٣ = ٣٤٤', 'Work each place from the right: 587 − 243 = 344'],
      offline: ['٥ ورقات بمية و٨ بعشرة و٧ جنيه. ندفع ٢٤٣ من كل نوع لوحده.', 'With hundreds, tens and ones notes, pay 243 out of 587, one kind at a time.'],
    },
  },
  {
    id: 'a-10-2', gen: 'take-columns', args: { breaks: [0] }, strategy: 'break-ten', numbers: [rule('-', [31, 95], [13, 78], [11, 79], { carry: 'required' })],
    types: ['written', 'type-answer', 'choose-number', 'order-steps', 'fix-mistake', 'missing-digit', 'word-problem'], mistakes: ['smaller-from-larger', 'forgot-to-lower'], terms: ['borrowing', 'column-subtraction'],
    parent: {
      goal: ['يفك عشرة لما الآحاد ما تكفيش', 'Break a ten when the ones are not enough'],
      idea: ['٥٣ هي كمان ٤٠ و١٣، فنقدر نشيل ٨', '53 is also 40 and 13, so we can take 8'],
      offline: ['٥ رباطات أقلام كل واحدة ١٠ و٣ أقلام. عشان ندّي ٨، نفك رباط.', 'Bundle pencils in tens. With 5 bundles and 3, open one bundle to give away 8.'],
    },
    stories: [
      { op: '-', text: ['القطر فيه {a:rider}، ونزل منهم {b} في بنها. فضل كام راكب؟', 'The train had {a:rider}, and {b} got off in Benha. How many are left?'], parts: [['نزلوا', 'got off'], ['فضلوا', 'stayed']] },
      { op: '-', text: ['معانا {a:pound}، واشترينا كشكول بـ {b}. الباقي كام جنيه؟', 'We have {a:pound} and buy a notebook for {b}. How much is left?'], parts: [['الكشكول', 'notebook'], ['الباقي', 'left']] },
      { op: '-', text: ['في القفص {a:orange}، وبعنا منهم {b}. فاضل كام برتقانة؟', 'The crate had {a:orange}, and we sold {b}. How many are left?'], parts: [['اتباع', 'sold'], ['فاضل', 'left']] },
      { op: '-', text: ['الفصل محتاج {a} كرسي، وموجود {b}. ناقص كام كرسي؟', 'The hall needs {a} chairs and has {b}. How many more are needed?'], parts: [['موجود', 'here'], ['ناقص', 'needed']] },
    ],
  },
  {
    id: 'a-10-3', gen: 'take-columns', args: { breaks: [1] }, strategy: 'break-hundred', numbers: [rule('-', [219, 949], [134, 679], [41, 790], { carry: 'required' })],
    types: ['written', 'type-answer', 'choose-number', 'missing-digit', 'fix-mistake', 'estimate', 'between'], mistakes: ['smaller-from-larger', 'forgot-to-lower'], terms: ['borrowing', 'hundreds'],
    parent: {
      goal: ['يفك مية لعشر عشرات', 'Break a hundred into ten tens'],
      idea: ['٤٢٩ − ١٧٤: العشرات ما تكفيش، فنفك مية', '429 − 174: not enough tens, so open a hundred'],
      offline: ['ورقة بمية نبدّلها بعشر ورقات بعشرة، ونكمّل الدفع.', 'Change a 100 note into ten 10s, then finish paying.'],
    },
  },
  {
    id: 'a-10-4', gen: 'take-columns', args: { breaks: [0, 1] }, strategy: 'break-twice', numbers: [rule('-', [321, 945], [134, 789], [45, 690], { carry: 'required' })],
    types: ['written', 'type-answer', 'choose-number', 'order-steps', 'fix-mistake', 'missing-digit', 'word-problem'], mistakes: ['smaller-from-larger', 'forgot-to-lower'], terms: ['borrowing', 'column-subtraction'],
    parent: {
      goal: ['يطرح بفك مرتين', 'Subtract with two regroupings'],
      idea: ['نفك عشرة للآحاد، وبعدها مية للعشرات', 'Open a ten for the ones, then a hundred for the tens'],
      offline: ['نحل ٥٣٤ − ٢٧٨ بورق ملوّن للمئات والعشرات والآحاد، ونفك قدام عينينا.', 'Solve 534 − 278 with colored paper notes and trade each one by hand.'],
    },
    stories: [
      { op: '-', text: ['المدرسة فيها {a:student}، وراح الرحلة {b}. فضل في المدرسة كام تلميذ؟', 'The school has {a:student}, and {b} went on a trip. How many stayed?'], parts: [['الرحلة', 'trip'], ['فضلوا', 'stayed']] },
      { op: '-', text: ['الكتاب {a} صفحة، وقرينا {b}. فاضل كام صفحة؟', 'The book has {a} pages, and we read {b}. How many are left?'], parts: [['قرينا', 'read'], ['فاضل', 'left']] },
      { op: '-', text: ['الفلاح عنده {a} شتلة، وزرع {b}. فاضل كام شتلة؟', 'A farmer has {a} seedlings and plants {b}. How many are left?'], parts: [['اتزرعت', 'planted'], ['فاضل', 'left']] },
      { op: '-', compare: true, text: ['قطر فيه {a:rider}، والتاني فيه {b}. الأول فيه كام راكب زيادة؟', 'One train has {a:rider}, the other has {b}. How many more on the first?'], parts: [['الأول', 'first'], ['التاني', 'second']] },
    ],
  },
  {
    id: 'a-10-5', gen: 'take-columns', strategy: 'through-zero', numbers: [rule('-', [301, 309], [126, 289], undefined, { zeroIn: 'minuend' }), rule('-', [501, 509], [126, 489], undefined, { zeroIn: 'minuend' }), rule('-', [701, 709], [126, 689], undefined, { zeroIn: 'minuend' }), rule('-', [801, 809], [126, 789], undefined, { zeroIn: 'minuend' })],
    types: ['written', 'type-answer', 'choose-number', 'fix-mistake', 'missing-digit', 'estimate', 'missing-number'], mistakes: ['smaller-from-larger', 'forgot-to-lower'], terms: ['zero', 'borrowing'],
    parent: {
      goal: ['يفك مية لما العشرات صفر', 'Regroup when the tens place is zero'],
      idea: ['المية تتفك ١٠ عشرات الأول، وبعدها عشرة منهم تتفك', 'First open a hundred into ten tens, then open one ten'],
      offline: ['معانا ٥ ورقات بمية و٣ جنيه، وعايزين ندفع ٢٨٧. هنبدّل إيه الأول؟', 'With five 100 notes and 3 pounds, pay 287. What gets changed first?'],
    },
  },
  {
    id: 'a-10-6', gen: 'take-columns', args: { empty: true }, strategy: 'many-zeros', numbers: [rule('-', 1000, [111, 899], undefined, { carry: 'required' }), rule('-', [400, 900], [111, 399], undefined, { carry: 'required' })],
    types: ['written', 'type-answer', 'choose-number', 'fix-mistake', 'missing-digit', 'estimate', 'between'], mistakes: ['smaller-from-larger', 'forgot-to-lower'], terms: ['zero', 'thousands', 'borrowing'],
    parent: {
      goal: ['يطرح من ١٬٠٠٠ ومن المئات الكاملة', 'Subtract from 1,000 and whole hundreds'],
      idea: ['١٬٠٠٠ = ٩ مئات و٩ عشرات و١٠ آحاد', '1,000 is 9 hundreds, 9 tens and 10 ones'],
      offline: ['معانا ١٬٠٠٠ جنيه ورقة أو على ورق، واشترينا بـ ٣٦٤. نعدّ الباقي لقدام ونتأكد.', 'Pretend to pay 364 from 1,000, then count the change up to check.'],
    },
  },
  {
    id: 'a-10-7', gen: 'take-columns', strategy: 'look-first', numbers: [rule('-', [256, 989], [123, 765], [111, 865], { carry: 'none' }), rule('-', [321, 945], [134, 789], [45, 690], { carry: 'required' })],
    types: ['written', 'type-answer', 'choose-number', 'fix-mistake', 'between', 'true-false', 'missing-digit'], mistakes: ['smaller-from-larger', 'forgot-to-lower'], terms: ['borrowing', 'column-subtraction'],
    parent: {
      goal: ['يبص على الخانة الأول ويقرر يفك ولا لأ', 'Look first, then decide whether to regroup'],
      idea: ['لو اللي فوق أصغر نفك، ولو لأ نطرح على طول', 'If the top digit is smaller, regroup; if not, just subtract'],
      offline: ['نكتب مسائل طرح، والطفل يشاور على الخانات اللي محتاجة فك من غير ما يحل.', 'Write some subtractions. Your child points to places that need regrouping, without solving.'],
    },
  },
  {
    id: 'a-10-8', gen: 'take-columns', strategy: 'add-back', numbers: [rule('-', [321, 945], [134, 589], [45, 690], { carry: 'required' })],
    types: ['written', 'missing-number', 'type-answer', 'choose-number', 'true-false', 'fix-mistake', 'missing-digit'], mistakes: ['smaller-from-larger', 'forgot-to-lower', 'wrong-operation'], terms: ['check', 'inverse-operation'],
    parent: {
      goal: ['يتأكد من الطرح بالجمع', 'Check a subtraction by adding'],
      idea: ['الناتج زائد اللي شلناه لازم يرجّع العدد: ٢١٦ + ٢٨٧ = ٥٠٣', 'The answer plus what we took gives the start: 216 + 287 = 503'],
      offline: ['نشيل حبات من برطمان معدود، وبعدين نرجّعهم ونشوف العدد رجع ولا لأ.', 'Take beans from a counted jar, put them back, and see if the count returns.'],
    },
  },
  {
    id: 'a-10-9', gen: 'paper-or-head', strategy: 'paper-or-head', numbers: [
      rule('-', [301, 306], [297, 299], [2, 9]), rule('-', [501, 506], [497, 499], [2, 9]), rule('-', [701, 706], [697, 699], [2, 9]),
      rule('-', [421, 545], [134, 289], undefined, { carry: 'required' }), rule('-', [621, 745], [234, 389], undefined, { carry: 'required' }), rule('-', [821, 945], [334, 489], undefined, { carry: 'required' }),
    ],
    types: ['fastest-way', 'type-answer', 'choose-number', 'written', 'missing-number', 'fix-mistake', 'estimate'], mistakes: ['longer-way', 'smaller-from-larger'], terms: ['difference', 'column-subtraction'],
    parent: {
      goal: ['يقرر: في دماغي ولا على الورقة؟', 'Decide: in my head or on paper?'],
      idea: ['٥٠٣ − ٤٩٨ قريبين، نعدّ لقدام: ٥ من غير ورقة', '503 − 498 are close: count up to get 5, no paper'],
      offline: ['نقول مسألتين: واحدة أرقامها قريبة وواحدة بعيدة، ونسأل: تحتاج ورقة؟', 'Say two sums, one with close numbers. Ask which needs paper.'],
    },
  },
]);
