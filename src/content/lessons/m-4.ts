/** Beni Suef: the last tables and cutting the array */
import { rule, stage } from './draft';

export default stage('m-4', { targetMs: 3000, terms: ['times-table', 'array', 'splitting'] }, [
  {
    id: 'm-4-1', gen: 'table', args: { way: 'ten-minus' }, strategy: 'ten-minus',
    numbers: [rule('*', [2, 10], 9), rule('*', 9, [2, 10])],
    types: ['choose-number', 'type-answer', 'missing-number', 'match-picture', 'color-array', 'next-step', 'fix-mistake', 'word-problem', 'hear-and-type'],
    mistakes: ['wrong-group', 'forgot-to-fix', 'neighbour-fact'],
    youtube: { ar: ['Gi7udv_P9Ow'] },
    parent: {
      goal: ["يعرف جدول ٩ في ٣ ثواني", "Know the 9 times table in 3 seconds"],
      idea: ["عشر مرات ناقص مرة: ٧ × ٩ = ٧٠ − ٧ = ٦٣", "Ten times minus one group: 7 × 9 = 70 − 7 = 63"],
      offline: ["نرص ١٠ صفوف فول في كل صف ٧، ونشيل صف كامل. يسأل: فضل كام؟", "Lay 10 rows of 7 beans, take one whole row away, and ask what is left."],
    },
    stories: [
      { op: '*', text: ["في القطر {a:wagon}، وكل عربية فيها {b} كراسي مليانة. كام راكب؟", "{a:wagon} have {b} full seats each. How many riders?"] },
      { op: '*', text: ["المكتبة رصت {a} رفوف، على كل رف {b:book}. كام كتاب؟", "A library fills {a} shelves with {b:book} each. How many books?"] },
      { op: '*', text: ["معانا {a:box} طباشير، وفي كل علبة {b} صوابع. كام صباع طباشير؟", "{a:box} hold {b} chalks each. How many chalks?"] },
      { op: '*', text: ["الفلاح زرع {a} خطوط، في كل خط {b} شتلات. كام شتلة؟", "A farmer plants {a} lines of {b} plants. How many plants?"] },
    ],
  },
  {
    id: 'm-4-2', gen: 'nine-secret', strategy: 'nine-digits',
    numbers: [rule('*', [2, 10], 9), rule('*', 9, [2, 10])],
    types: ['fix-mistake', 'next-step', 'choose-number', 'type-answer', 'missing-number', 'true-false', 'compare', 'number-pattern'],
    mistakes: ['forgot-to-fix', 'wrong-group', 'neighbour-fact'],
    parent: {
      goal: ["يراجع جدول ٩ من أرقام الناتج", "Check a 9 times answer from its digits"],
      idea: ["في ٦٣: ٦ أقل من السبعة بواحد، و٦ + ٣ = ٩", "In 63 the 6 is one less than 7, and 6 + 3 = 9"],
      offline: ["نعد على صوابع الإيدين ونتني الصباع السابع: اللي قبله ٦ واللي بعده ٣.", "Hold up ten fingers and fold the seventh: 6 on one side, 3 on the other."],
    },
  },
  {
    id: 'm-4-3', gen: 'table', args: { way: 'cut' }, strategy: 'cut-array', targetMs: 10000,
    numbers: [rule('*', [6, 10], [2, 9])],
    types: ['fill-box', 'type-answer', 'choose-number', 'missing-number', 'next-step', 'fix-mistake', 'color-array', 'match-picture', 'word-problem'],
    mistakes: ['wrong-group', 'wrong-part', 'neighbour-fact'],
    buildsOn: ['m-1-5', 'm-3-6'],
    parent: {
      goal: ["يقص أي ضرب صعب لضربين سهلين", "Cut a hard fact into two easy ones"],
      idea: ["٧ × ٦ = ٥ × ٦ + ٢ × ٦ = ٣٠ + ١٢ = ٤٢", "7 × 6 = 5 × 6 + 2 × 6 = 30 + 12 = 42"],
      offline: ["نرص أزرار ٧ صفوف في ٦، ونحط قلم يقسمها: ٥ صفوف و٢. يحسب كل جزء.", "Lay 7 rows of 6 buttons, split them with a pencil into 5 rows and 2, and total each part."],
    },
    stories: [
      { op: '*', text: ["السينما فيها {a} صفوف، وفي كل صف {b:chair}. كام كرسي؟", "A hall has {a} rows with {b:chair} each. How many chairs?"] },
      { op: '*', text: ["حيطة المطبخ فيها {a} صفوف سيراميك، وفي كل صف {b} بلاطات. كام بلاطة؟", "A wall has {a} rows of {b} tiles. How many tiles?"] },
      { op: '*', text: ["الأرض متقسمة {a} أحواض، وفي كل حوض {b} نخلات. كام نخلة؟", "A field has {a} plots with {b} palms each. How many palms?"] },
      { op: '*', text: ["معانا {a} أطباق قطايف، وفي كل طبق {b} حبات. كام حبة؟", "We have {a} plates of {b} pastries. How many pastries?"] },
    ],
  },
  {
    id: 'm-4-4', gen: 'sevens', strategy: 'five-and-two',
    numbers: [rule('*', 7, [2, 10]), rule('*', [2, 10], 7)],
    types: ['fill-box', 'type-answer', 'choose-number', 'missing-number', 'next-step', 'fix-mistake', 'color-array', 'word-problem', 'hear-and-type'],
    mistakes: ['wrong-group', 'wrong-part', 'neighbour-fact'],
    parent: {
      goal: ["يعرف جدول ٧ في ٣ ثواني", "Know the 7 times table in 3 seconds"],
      idea: ["٧ يعني ٥ و٢: ٨ × ٧ = ٨ × ٥ + ٨ × ٢ = ٤٠ + ١٦", "7 is 5 and 2: 8 × 7 = 8 × 5 + 8 × 2 = 40 + 16"],
      offline: ["نعد أيام ٨ أسابيع: أيام المدرسة ٥ في الأول، وبعدها يومين الإجازة.", "Count the days in 8 weeks: first 5 school days each, then the 2 others."],
    },
    stories: [
      { op: '*', text: ["الأسبوع {b} أيام. في {a} أسابيع كام يوم؟", "A week has {b} days. How many days in {a} weeks?"] },
      { op: '*', text: ["معانا {a:carton} لبن، وفي كل كرتونة {b:milk}. كام علبة؟", "{a:carton} hold {b:milk} each. How many milks?"] },
      { op: '*', text: ["في الكشافة {a} مجموعات، وفي كل مجموعة {b:child}. كام طفل؟", "The scouts have {a} groups of {b:child}. How many children?"] },
      { op: '*', text: ["الصياد طلع {a} مرات، وكل مرة رجع بـ {b} سمكات. صاد كام سمكة؟", "A fisher goes out {a} times, catching {b} fish. How many fish?"] },
    ],
  },
  {
    id: 'm-4-5', gen: 'hard-six', strategy: 'hard-six',
    numbers: [rule('*', [6, 9], [6, 9])],
    types: ['choose-number', 'type-answer', 'missing-number', 'color-array', 'match-pairs', 'next-step', 'word-problem', 'compare', 'hear-and-type'],
    mistakes: ['neighbour-fact', 'wrong-group', 'forgot-to-double'],
    parent: {
      goal: ["يعرف أصعب ست حقايق: ٦ × ٧ لحد ٨ × ٩", "Know the six hardest facts, from 6 × 7 to 8 × 9"],
      idea: ["كل حقيقة ليها سكة ثابتة: ٧ × ٨ = ٥ × ٨ + ٢ × ٨ = ٥٦", "Each has its own path: 7 × 8 = 5 × 8 + 2 × 8 = 56"],
      offline: ["نكتب الست حقايق على ورق التلاجة، وكل يوم يختار واحدة ويحكي سكتها.", "Put the six facts on the fridge. Each day the child picks one and tells its path."],
    },
    stories: [
      { op: '*', text: ["في المخزن {a:sack} رز، وكل كيس {b:kilo}. كام كيلو؟", "{a:sack} of rice weigh {b:kilo} each. How many kilos?"] },
      { op: '*', text: ["المحطة فيها {a} أرصفة، وعلى كل رصيف {b:rider}. كام راكب؟", "{a} platforms have {b:rider} each. How many riders?"] },
      { op: '*', text: ["الخباز عمل {a} صواني، وفي كل صينية {b} فطاير. كام فطيرة؟", "A baker makes {a} trays of {b} pies. How many pies?"] },
      { op: '*', text: ["معانا {a} دفاتر، وكل دفتر {b} ورقات. كام ورقة؟", "We have {a} pads of {b} sheets. How many sheets?"] },
    ],
  },
  {
    id: 'm-4-6', gen: 'table', args: { way: 'ten-plus' }, strategy: 'cut-off-ten', targetMs: 10000,
    numbers: [rule('*', [11, 12], [2, 12]), rule('*', [2, 12], [11, 12])],
    types: ['fill-box', 'type-answer', 'choose-number', 'missing-number', 'next-step', 'fix-mistake', 'true-false', 'word-problem', 'hear-and-type'],
    mistakes: ['wrong-group', 'forgot-to-fix', 'neighbour-fact'],
    parent: {
      goal: ["يضرب في ١١ و١٢ بالفك", "Multiply by 11 and 12 by splitting"],
      idea: ["١٢ × ٧ = ١٠ × ٧ + ٢ × ٧ = ٧٠ + ١٤ = ٨٤", "12 × 7 = 10 × 7 + 2 × 7 = 70 + 14 = 84"],
      offline: ["الدستة ١٢. نسأل: ٧ دست بيض فيهم كام؟ عشرة أسابع وزيادة.", "A dozen is 12. Ask how many eggs 7 dozen hold: ten sevens and two more."],
    },
    stories: [
      { op: '*', text: ["معانا {a} دست أقلام، والدستة {b} قلم. كام قلم؟", "We have {a} packs of {b} pens. How many pens?"] },
      { op: '*', text: ["السنة فيها {b} شهر. في {a} سنين كام شهر؟", "A year has {b} months. How many months in {a} years?"] },
      { op: '*', text: ["فيه {a:team} كورة، وكل فريق {b:player}. كام لاعب؟", "{a:team} have {b:player} each. How many players?"] },
      { op: '*', text: ["القطر فيه {a:wagon}، وفي كل عربية {b} شبابيك. كام شباك؟", "{a:wagon} have {b} windows each. How many windows?"] },
    ],
  },
  {
    id: 'm-4-7', gen: 'fast-table', strategy: 'fastest-anywhere', targetMs: 3000,
    numbers: [rule('*', [3, 9], [3, 9]), rule('*', [11, 12], [3, 9])],
    types: ['fastest-way', 'choose-number', 'type-answer', 'missing-number', 'true-false', 'compare', 'match-pairs', 'make-question', 'word-problem'],
    mistakes: ['longer-way', 'neighbour-fact', 'added-factors'],
    games: { apply: 'ticket-window' },
    parent: {
      goal: ["يقارن سكك الحقيقة الواحدة ويختار الأقصر", "Compare paths to one fact and pick the shortest"],
      idea: ["٩ × ٦: ٦٠ − ٦ أقصر من ٣٠ + ٢٤", "For 9 × 6, 60 − 6 is shorter than 30 + 24"],
      offline: ["نسأل حقيقة ونتسابق: كل واحد يقول طريقته، ونشوف مين طريقته أقل خطوات.", "Ask one fact. Each of you tells a way, then count whose has fewer steps."],
    },
    stories: [
      { op: '*', text: ["العمارة فيها {a} أدوار، وفي كل دور {b} شبابيك. كام شباك؟", "A building has {a} floors with {b} windows each. How many windows?"] },
      { op: '*', text: ["معانا {a:bag} بلح، وفي كل شنطة {b:kilo}. كام كيلو؟", "{a:bag} of dates hold {b:kilo} each. How many kilos?"] },
      { op: '*', text: ["المعدية عدت {a} مرات، وكل مرة {b:rider}. عدى كام راكب؟", "A ferry crosses {a} times with {b:rider}. How many riders?"] },
      { op: '*', text: ["صاحب الدكان باع {a:box}، والعلبة بـ {b:pound}. كسب كام جنيه؟", "A shop sells {a:box} at {b:pound} each. How much money?"] },
    ],
  },
]);
