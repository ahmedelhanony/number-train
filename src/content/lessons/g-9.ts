/** Up to 100: the same nine again, tens, the bridge to the next ten, the hundred board and equal jumps. */
import { rule, stage } from './draft';

const range: [number, number] = [0, 100];
export default stage('g-9', { terms: ['counting', 'tens', 'number'], youtube: { en: ['0PqBotiDjG8'] } }, [
  {
    id: 'g-9-1', gen: 'garden-walk', strategy: 'same-nine-again', args: { range }, numbers: [rule('count', [21, 30])], youtube: { ar: ['Nfycrm74GDs', 'mG998JGIAtc'] },
    types: ['put-in-basket', 'hear-pick', 'match-quantity', 'before-after', 'hidden-number', 'complete-bed'], mistakes: ['reversed-digits', 'stopped-early', 'wrong-way', 'counted-twice'],
    parent: {
      goal: ['يعدّ من ٢١ لـ ٣٠', 'Count from 21 to 30'],
      idea: ['عشرين وواحد، عشرين واتنين: نفس العد تاني', 'Twenty-one, twenty-two: the same count again'],
      offline: ['نشوف نتيجة الحيطة ونقرا الأيام من ٢١ لـ ٣٠ ونشاور على كل رقم.', 'Point to days 21 to 30 on a calendar and read them together.'],
    },
  },
  {
    id: 'g-9-2', gen: 'garden-walk', strategy: 'count-by-tens', args: { range, seq: [10] }, numbers: [rule('count', [30, 100])], terms: ['tens', 'skip-counting', 'ten-frame'], youtube: { ar: ['p6PE-G4cmkU'], en: ['0PqBotiDjG8'] },
    types: ['choose-number', 'order-three', 'hear-pick', 'match-quantity', 'drag-number'], mistakes: ['stopped-early', 'jumped-twice', 'counted-by-one', 'teen-or-ty'],
    parent: {
      goal: ['يعدّ بالعشرات لحد ١٠٠', 'Count by tens to 100'],
      idea: ['كل حوض عشرة: تلات حياض تلاتين', 'Each bed is ten, so three beds are thirty'],
      offline: ['نعمل ربطات كل واحدة ١٠ عيدان مكرونة، ونعدّهم: عشرة، عشرين، تلاتين.', 'Bundle dry pasta in tens and count them: ten, twenty, thirty.'],
    },
  },
  {
    id: 'g-9-3', gen: 'garden-walk', strategy: 'cross-the-bridge', args: { range, dir: 'after', seq: [1], ends: [9, 0] }, numbers: [rule('count', [29, 50])], stops: 3, terms: ['tens', 'after', 'counting'], youtube: { ar: ['id-xFlxnuL4'] },
    types: ['before-after', 'drag-number', 'hidden-number', 'hear-pick', 'order-three'], mistakes: ['wrong-way', 'stopped-early', 'jumped-twice', 'teen-or-ty'],
    parent: {
      goal: ['يعدّي من ٢٩ لـ ٣٠ من غير ما يقف', 'Go from 29 to 30 without getting stuck'],
      idea: ['بعد ٢٩ عشرة جديدة: تلاتين', 'After 29 comes a new ten: thirty'],
      offline: ['نعدّ من ٢٧ وإحنا بنمشي، وعند كل عشرة جديدة نقف ونسقّف.', 'Count steps from 27 while walking, and clap at each new ten.'],
    },
  },
  {
    id: 'g-9-4', gen: 'garden-walk', strategy: 'same-bridge', args: { range, seq: [1] }, numbers: [rule('count', [51, 99])], terms: ['counting', 'tens', 'hundred-chart'], youtube: {},
    types: ['hidden-number', 'before-after', 'hear-pick', 'drag-number', 'number-line', 'match-quantity'], mistakes: ['reversed-digits', 'stopped-early', 'wrong-way', 'jumped-twice', 'teen-or-ty'],
    parent: {
      goal: ['يعدّ من ٥١ لـ ١٠٠', 'Count from 51 to 100'],
      idea: ['٥٩ وبعدها ٦٠: نفس الجسر كل مرة', '59 then 60: the same bridge every time'],
      offline: ['نقرا أرقام الصفحات في كتاب من ٥١ ونقلّب ورقة ورقة.', 'Turn pages of a book from page 51 and read each number.'],
    },
  },
  {
    id: 'g-9-5', gen: 'garden-walk', strategy: 'tens-then-ones', args: { range }, numbers: [rule('count', [21, 69])], stops: 3, terms: ['tens', 'ones', 'ten-frame'], youtube: {},
    types: ['complete-bed', 'match-quantity', 'hear-pick', 'order-three', 'hidden-number'], mistakes: ['reversed-digits', 'stopped-early', 'counted-twice'],
    parent: {
      goal: ['يعدّ الكتير بالعشرات وبعدين الآحاد', 'Count big groups by tens, then ones'],
      idea: ['تلات حياض وأربع وردات: أربعة وتلاتين', 'Three beds and four flowers: thirty-four'],
      offline: ['كومة حبوب كتير: الطفل يعمل منها كومات عشرة، ويعدّ الكومات وبعدين الباقي.', 'Give a heap of beans. Your child makes piles of ten, counts the piles, then the rest.'],
    },
  },
  {
    id: 'g-9-6', gen: 'garden-walk', strategy: 'board-moves', args: { range, board: true }, numbers: [rule('count', [11, 89])], stops: 3, terms: ['hundred-chart', 'tens', 'one-more'], youtube: {},
    types: ['choose-number', 'hidden-number', 'before-after', 'hear-pick', 'number-line'], mistakes: ['wrong-way', 'off-by-ten', 'off-by-one', 'reversed-digits', 'stopped-early'],
    parent: {
      goal: ['يتحرك على لوحة المية', 'Move around the hundred board'],
      idea: ['خطوة جنب بواحد، وخطوة تحت بعشرة', 'One across adds 1, one down adds 10'],
      offline: ['نرسم مربعات من ١ لـ ٣٠ في صفوف عشرة، ونمشي عليها بزرار: جنب وتحت.', 'Draw squares 1 to 30 in rows of ten and move a button across and down.'],
    },
  },
  {
    id: 'g-9-7', gen: 'garden-walk', strategy: 'neighbors-to-hundred', args: { range, seq: [-1] }, numbers: [rule('count', [21, 97])], terms: ['before', 'after', 'counting-back'], youtube: { ar: ['id-xFlxnuL4'] },
    types: ['before-after', 'drag-number', 'hidden-number', 'order-three', 'number-line'], mistakes: ['wrong-way', 'stopped-early', 'jumped-twice', 'reversed-digits'],
    parent: {
      goal: ['يقول قبل وبعد ويعدّ لورا لحد ١٠٠', 'Say before and after, and count back up to 100'],
      idea: ['قبل ٧٠ ييجي ٦٩', '69 comes before 70'],
      offline: ['نشاور على رقم بيت أو عربية ونسأل: اللي قبله كام؟ واللي بعده؟', 'Point at a house or car number and ask what comes before and after it.'],
    },
  },
  {
    id: 'g-9-8', gen: 'garden-walk', strategy: 'jump-the-same', args: { range, seq: [2, 5, 10] }, numbers: [rule('count', [6, 100])], stops: 3, terms: ['skip-counting', 'pattern', 'tens'], youtube: { ar: ['u-84zNP7TMo', 'GjncOa5Pz6I'] },
    types: ['drag-number', 'choose-number', 'hidden-number', 'order-three', 'hear-pick'], mistakes: ['stopped-early', 'jumped-twice', 'counted-by-one', 'off-by-one'],
    parent: {
      goal: ['ينطّ باتنين وخمسة وعشرة', 'Jump by twos, fives and tens'],
      idea: ['٥، ١٠، ١٥، ٢٠: كل نطة خمسة', '5, 10, 15, 20: each jump is five'],
      offline: ['نعدّ الشرابات بالاتنين، وصوابع العيلة كلها بالخمسة.', 'Count socks by twos, and count everybody\'s fingers by fives.'],
    },
  },
  {
    id: 'g-9-9', gen: 'garden-walk', strategy: 'near-ten-guess', args: { range, near: 10 }, numbers: [rule('count', [21, 49])], stops: 3, terms: ['estimate', 'tens', 'rounding'], youtube: {},
    types: ['quick-look', 'choose-number', 'number-line', 'hidden-number', 'order-three'], mistakes: ['wrong-way', 'copied-number', 'far-guess', 'stopped-early'],
    parent: {
      goal: ['يقدّر حوالي كام من غير ما يعدّ', 'Estimate about how many without counting'],
      idea: ['٣٤ حوالي ٣٠، و٤٨ حوالي ٥٠', '34 is about 30 and 48 is about 50'],
      offline: ['كومة فول سوداني: الطفل يخمّن «حوالي كام»، وبعدين نعدّ بالعشرات ونشوف قرّب قد إيه.', 'Your child guesses about how many peanuts are in a pile, then you count in tens to compare.'],
    },
  },
]);
