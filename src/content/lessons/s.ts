/** The eight secrets: old and clever methods, each with the reason it works */
import { rule, stage } from './draft';

export default stage('s', { }, [
  {
    id: 's-1', gen: 'fingers', strategy: 'fingers', numbers: [rule('*', 9, [3, 8])],
    targetMs: 3000, types: ['fastest-way', 'type-answer', 'choose-number', 'missing-number', 'next-step', 'true-false', 'match-pairs'],
    mistakes: ['longer-way', 'off-by-ten', 'reversed-digits', 'wrong-finger', 'neighbour-fact', 'off-by-one'], terms: ['times-table', 'tens', 'ones'],
    games: { learn: 'track-switch' },
    parent: {
      goal: ['يطلّع جدول ٩ على صوابعه', 'Find the nines table on the fingers'],
      idea: ['نقفل الصباع السابع: ٦ وبعدها ٣، يعني ٦٣', 'Fold finger seven: 6 then 3 makes 63'],
      offline: ['قدّام بعض بالإيدين: واحد يقول رقم والتاني يقفل صباعه ويقرا.', 'Face each other: one says a number, the other folds and reads.'],
    },
  },
  {
    id: 's-2', gen: 'eleven', strategy: 'eleven', numbers: [rule('*', [12, 89], 11)],
    targetMs: 10000, types: ['fastest-way', 'type-answer', 'choose-number', 'missing-number', 'next-step', 'true-false', 'estimate'],
    mistakes: ['longer-way', 'glued-digits', 'wrong-part', 'forgot-carry', 'off-by-one'], terms: ['times-table', 'place-value', 'splitting'],
    games: { learn: 'track-switch' },
    parent: {
      goal: ['يضرب في ١١ بسرعة', 'Multiply by 11 quickly'],
      idea: ['٣٦ × ١١ = ٣٦٠ + ٣٦ = ٣٩٦', '36 × 11 = 360 + 36 = 396'],
      offline: ['نقول رقم من خانتين، والطفل يقول عشر أمثاله ويزوّده عليه.', 'Say a two-digit number; the child takes ten of it, plus one.'],
    },
  },
  {
    id: 's-3', gen: 'egyptian-times', strategy: 'egyptian-times', numbers: [rule('*', [5, 14], [13, 39])],
    targetMs: null, types: ['fastest-way', 'type-answer', 'choose-number', 'missing-number', 'next-step', 'true-false', 'fix-mistake'],
    mistakes: ['longer-way', 'lost-leftover', 'stopped-early', 'right-line', 'neighbour-fact', 'off-by-one'], terms: ['doubling-and-halving', 'multiplication', 'product'],
    games: { learn: 'track-switch' },
    parent: {
      goal: ['يضرب بالمضاعفة بس', 'Multiply using only doubling'],
      idea: ['١٣ × ٢٤ = ٢٤ + ٩٦ + ١٩٢ = ٣١٢', '13 × 24 = 24 + 96 + 192 = 312'],
      offline: ['نعمل على ورقة سطرين: مرة ومرتين وأربعة وتمانية، ونختار.', 'Write 1, 2, 4 and 8 times a number, then pick lines.'],
    },
  },
  {
    id: 's-4', gen: 'lattice', strategy: 'lattice', numbers: [rule('*', [23, 79], [23, 79])],
    targetMs: null, types: ['fill-box', 'written', 'fastest-way', 'type-answer', 'choose-number', 'missing-number', 'estimate'],
    mistakes: ['longer-way', 'missing-parts', 'forgot-carry', 'off-by-ten'], terms: ['lattice', 'partial-products', 'place-value'],
    games: { learn: 'track-switch' },
    parent: {
      goal: ['يضرب بالشبكة المايلة', 'Multiply with the lattice grid'],
      idea: ['٤٦ × ٣٥ في أربع مربعات، ونجمع بالميل', '46 × 35 in four squares, added on the slant'],
      offline: ['نرسم مربعين في مربعين على ورقة كراسة، ونملاهم سوا.', 'Draw a two by two grid in a notebook and fill it together.'],
    },
  },
  {
    id: 's-5', gen: 'lines', strategy: 'lines', numbers: [rule('*', [11, 33], [11, 13])],
    targetMs: null, types: ['fastest-way', 'fill-box', 'type-answer', 'choose-number', 'missing-number', 'true-false', 'estimate'],
    mistakes: ['longer-way', 'missing-parts', 'forgot-carry', 'off-by-ten'], terms: ['area-model', 'partial-products', 'multiplication'],
    games: { learn: 'track-switch' },
    parent: {
      goal: ['يضرب برسم الخطوط', 'Multiply by drawing lines'],
      idea: ['٢١ × ١٣: نعد تقاطعات الخطوط = ٢٧٣', '21 × 13: count the line crossings to get 273'],
      offline: ['بعيدان كبريت مطفية أو مكرونة نعمل الخطوط ونعدّ التقاطعات.', 'Lay dry spaghetti in lines and count where they cross.'],
    },
  },
  {
    id: 's-6', gen: 'ends-in-five', strategy: 'ends-in-five', numbers: [rule('*', [15, 75], [15, 75])],
    targetMs: 10000, types: ['fastest-way', 'type-answer', 'choose-number', 'missing-number', 'next-step', 'true-false', 'estimate'],
    mistakes: ['longer-way', 'forgot-next-number', 'lost-leftover', 'off-by-one'], terms: ['square-number', 'product', 'area-model'],
    games: { learn: 'track-switch' },
    parent: {
      goal: ['يربّع الأعداد اللي آخرها ٥', 'Square numbers ending in 5'],
      idea: ['٣٥ × ٣٥: ٣ × ٤ = ١٢ وجنبها ٢٥', '35 × 35: 3 × 4 = 12, then write 25'],
      offline: ['نسأل عن ١٥ و٢٥ و٣٥ في نفسهم، والطفل يشرح السر.', 'Ask for 15, 25 and 35 squared and let the child explain.'],
    },
  },
  {
    id: 's-7', gen: 'casting-nines', strategy: 'casting-nines', numbers: [rule('*', [12, 49], [12, 39])],
    targetMs: null, types: ['fastest-way', 'type-answer', 'choose-number', 'missing-number', 'true-false', 'next-step', 'between'],
    mistakes: ['longer-way', 'off-by-ten', 'off-by-one', 'forgot-carry'], terms: ['digit-sum', 'check', 'reasonable-answer'],
    games: { learn: 'track-switch' },
    parent: {
      goal: ['يكشف الغلط بمجموع الأرقام', 'Catch slips with digit sums'],
      idea: ['مجموع أرقام الناتج لازم يوافق الفحص، ومش دايمًا يكفي', 'Digit sums must agree, though agreeing is not proof'],
      offline: ['نجمع أرقام فاتورة البقالة لحد رقم واحد، ونقارن.', 'Reduce the digits of a shop receipt total to one digit.'],
    },
  },
  {
    id: 's-8', gen: 'egyptian-share', strategy: 'egyptian-share', numbers: [rule('/', [65, 345], [13, 23], [5, 15])],
    targetMs: null, types: ['fastest-way', 'type-answer', 'choose-number', 'missing-number', 'next-step', 'true-false', 'fix-mistake'],
    mistakes: ['longer-way', 'stopped-early', 'forgot-to-add-chunks', 'neighbour-fact', 'right-line', 'off-by-one'], terms: ['doubling-and-halving', 'division', 'partial-quotients'],
    games: { learn: 'track-switch' },
    parent: {
      goal: ['يقسم بالمضاعفة', 'Divide by doubling'],
      idea: ['٣٢٢ ÷ ٢٣: ٤٦ + ٩٢ + ١٨٤، يبقى ٢ + ٤ + ٨ = ١٤', '322 ÷ 23: 46 + 92 + 184 gives 2 + 4 + 8'],
      offline: ['نضاعف ١٢ على ورقة، ونشوف إزاي نعمل ١٥٦ من السطور.', 'Double 12 on paper and build 156 from the lines.'],
    },
  },
]);
