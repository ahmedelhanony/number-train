/** Bed two, 11 to 20: ten and some more. */
import { rule, stage } from './draft';

/* up to a hundred, so that thirty and thirty-one can stand beside thirteen */
const wide: [number, number] = [0, 100];
export default stage('g-5', { terms: ['teen-numbers', 'ten-frame', 'number'], youtube: { ar: ['4Y8pceGAdAg', '2xgyEC9WCA4'], en: ['NjAg_Tb7wVc'] } }, [
  {
    id: 'g-5-1', gen: 'garden-number', strategy: 'ten-then-extra', args: { focus: 11, range: [0, 20] }, numbers: [rule('count', [10, 12])],
    types: ['put-in-basket', 'count-touch', 'hear-pick', 'match-quantity', 'complete-bed', 'hidden-part'], mistakes: ['stopped-early', 'counted-twice', 'lost-ten'],
    parent: {
      goal: ['يعرف حداشر: عشرة وواحد', 'Know eleven: ten and one'],
      idea: ['حوض مليان ووردة لوحدها: ١١', 'A full bed and one more flower: 11'],
      offline: ['نربط عشر عيدان كبريت مطفية برباط، ونحط جنبهم عود. عشرة وواحد يبقوا حداشر.', 'Band ten straws together and lay one beside them. Ten and one is eleven.'],
    },
  },
  {
    id: 'g-5-2', gen: 'garden-number', strategy: 'ten-then-extra', args: { focus: 12, range: wide }, numbers: [rule('count', [10, 13])],
    types: ['hear-pick', 'match-quantity', 'quick-look', 'complete-bed', 'hidden-part', 'put-in-basket'], mistakes: ['lost-ten', 'stopped-early', 'reversed-digits', 'counted-twice'],
    parent: {
      goal: ['يعرف اتناشر: عشرة واتنين', 'Know twelve: ten and two'],
      idea: ['الدستة اتناشر: عشرة وبيضتين', 'A dozen is twelve: ten eggs and two'],
      offline: ['نعدّ كرتونة بيض فيها اتناشر: نحوّط على عشرة، ونقول «عشرة واتنين».', 'Count a dozen eggs, circle ten with your finger, and say ten and two.'],
    },
  },
  {
    id: 'g-5-3', gen: 'garden-number', strategy: 'hear-the-ten', args: { focus: [13, 14], range: wide }, numbers: [rule('count', [11, 15])], stops: 3,
    types: ['hear-pick', 'match-quantity', 'put-in-basket', 'quick-look', 'hidden-part', 'complete-bed'], mistakes: ['teen-or-ty', 'reversed-digits', 'lost-ten', 'stopped-early'],
    parent: {
      goal: ['يعرف تلتاشر وأربعتاشر ويكتبهم صح', 'Know thirteen and fourteen and their digits'],
      idea: ['١٣ عشرة وتلاتة، مش تلاتين', '13 is ten and three, not thirty'],
      offline: ['نعمل كارت ١٠ وكارت ٣، ونحط التلاتة فوق صفر العشرة قدامه، ونقول تلتاشر.', 'Make a 10 card and a 3 card, slide the 3 over the zero, and say thirteen.'],
    },
  },
  {
    id: 'g-5-4', gen: 'garden-number', strategy: 'ten-and-a-row', args: { focus: [15, 16], range: wide }, numbers: [rule('count', [13, 17])],
    types: ['hear-pick', 'match-quantity', 'put-in-basket', 'before-after', 'hidden-part', 'count-touch'], mistakes: ['teen-or-ty', 'reversed-digits', 'lost-ten', 'stopped-early'],
    parent: {
      goal: ['يعرف خمستاشر وستاشر من غير ما ينطّ واحد', 'Know fifteen and sixteen without skipping one'],
      idea: ['عشرة وصف كامل: ١٥، وكمان واحدة: ١٦', 'Ten and a full row is 15, one more is 16'],
      offline: ['نعدّ سلالم البيت أو خطواتنا من ١٣ لـ ١٦ كل يوم بصوت عالي.', 'Count stairs or steps aloud from 13 to 16 every day.'],
    },
  },
  {
    id: 'g-5-5', gen: 'garden-number', strategy: 'short-of-twenty', args: { focus: [17, 18], range: wide }, numbers: [rule('count', [16, 19])], stops: 3,
    types: ['hear-pick', 'match-quantity', 'complete-bed', 'put-in-basket', 'hidden-part', 'order-three'], mistakes: ['teen-or-ty', 'reversed-digits', 'lost-ten', 'stopped-early'],
    parent: {
      goal: ['يعرف سبعتاشر وتمنتاشر وناقصهم كام للعشرين', 'Know 17 and 18 and how far they are from 20'],
      idea: ['١٧ ناقصها تلاتة، و١٨ ناقصها اتنين', '17 needs three more, 18 needs two'],
      offline: ['نرصّ حصى في صفّين كل صف عشرة، ونسيب أماكن فاضية، والطفل يقول ناقص كام.', 'Make two rows of ten pebble spots, leave some empty, and ask how many are missing.'],
    },
  },
  {
    id: 'g-5-6', gen: 'garden-number', strategy: 'two-full-beds', args: { focus: [19, 20], range: [0, 20] }, numbers: [rule('count', [17, 20])],
    types: ['complete-bed', 'put-in-basket', 'count-touch', 'quick-look', 'match-quantity', 'hidden-number'], mistakes: ['stopped-early', 'counted-twice', 'lost-ten'],
    parent: {
      goal: ['يعرف تسعتاشر وعشرين: عشرتين', 'Know nineteen and twenty: two tens'],
      idea: ['صوابع الإيدين والرجلين: عشرين', 'All fingers and toes make twenty'],
      offline: ['نعدّ صوابع الإيدين وبعدها صوابع الرجلين مع بعض، ونقول «عشرة وعشرة يبقوا عشرين».', 'Count fingers then toes together and say that ten and ten make twenty.'],
    },
  },
  {
    id: 'g-5-7', gen: 'garden-number', strategy: 'ten-pile-first', args: { range: [0, 20] }, numbers: [rule('count', [11, 20])], terms: ['counting', 'teen-numbers', 'ten-frame'],
    types: ['put-in-basket', 'count-touch', 'hear-pick', 'match-quantity', 'complete-bed'], mistakes: ['stopped-early', 'counted-twice', 'lost-ten', 'teen-or-ty'],
    parent: {
      goal: ['يعدّ ويجيب لحد عشرين', 'Count out any number up to twenty'],
      idea: ['١٤: حوض كامل وأربعة', '14 is one full bed and four'],
      offline: ['«هات أربعتاشر حباية لب»: يعمل كومة عشرة الأول، وبعدين يزوّد أربعة.', 'Ask for fourteen seeds. Your child makes a pile of ten first, then adds four.'],
    },
  },
  {
    id: 'g-5-8', gen: 'garden-walk', strategy: 'count-down', args: { range: [0, 20], seq: [-1] }, numbers: [rule('count', [10, 17])], terms: ['before', 'after', 'counting-back'],
    types: ['before-after', 'drag-number', 'hidden-number', 'number-line', 'order-three'], mistakes: ['wrong-way', 'stopped-early', 'jumped-twice', 'reversed-digits'], youtube: { ar: ['id-xFlxnuL4'] },
    parent: {
      goal: ['يقول قبل وبعد ويعدّ لورا من ٢٠', 'Say before and after, and count back from 20'],
      idea: ['قبل ١٥ ييجي ١٤، وبعدها ١٦', '14 comes before 15 and 16 comes after'],
      offline: ['نعدّ من ٢٠ لـ ١٠ واحنا بنرتّب اللعب: كل لعبة تدخل الصندوق رقم أقل.', 'While tidying toys, count back from 20 to 10, one number for each toy put away.'],
    },
  },
]);
