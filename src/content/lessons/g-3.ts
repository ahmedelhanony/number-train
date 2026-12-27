/** Bed one, 6 to 10: five and some more. g-3-2 is the sample for every lesson about a number. */
import { rule, stage } from './draft';

export default stage('g-3', { terms: ['counting', 'number', 'digit'], youtube: { ar: ['kpOQRUzNY0k', 'RXulGwgojhI', 'CHIC8qsxhzo'] } }, [
  {
    id: 'g-3-1', gen: 'garden-number', args: { focus: 6, range: [0, 10] }, numbers: [rule('count', [4, 7])], strategy: 'five-and-more',
    types: ['complete-bed', 'put-in-basket', 'count-touch', 'match-quantity', 'hear-pick', 'trace-digit'], mistakes: ['stopped-early', 'look-alike', 'counted-twice'],
    parent: {
      goal: ['يعرف الستة: خمسة وواحد', 'Know six: five and one'],
      idea: ['إيد كاملة وصباع من التانية: ستة', 'A whole hand and one more finger is six'],
      offline: ['علبة بيض فاضية: نملا صف فيه خمسة، ونحط واحدة في الصف التاني، ونسأل كام.', 'Use an egg carton: fill a row of five, add one in the other row, and ask how many.'],
    },
  },
  {
    id: 'g-3-2', gen: 'garden-number', args: { focus: 7, range: [0, 10] }, numbers: [rule('count', [4, 7])], strategy: 'five-and-more', buildsOn: ['g-2-6', 'g-3-1'],
    types: ['hear-pick', 'match-quantity', 'count-touch', 'complete-bed', 'quick-look', 'put-in-basket', 'hidden-part', 'trace-digit'],
    mistakes: ['stopped-early', 'look-alike', 'counted-twice'],
    parent: {
      goal: ['يعرف السبعة من أول نظرة: خمسة واتنين', 'Know seven at a glance: five and two'],
      idea: ['صف مليان فيه ٥، وتحته ٢، يبقوا ٧', 'A full row of 5 with 2 under it makes 7'],
      offline: ['نرصّ ٧ معالق على الترابيزة: ٥ في صف، وتحتهم ٢. نغمّض، والطفل يقولهم من غير ما يعدّ من الأول.', 'Lay 7 spoons on the table: 5 in a row and 2 below. Ask how many, without counting from one.'],
    },
  },
  {
    id: 'g-3-3', gen: 'garden-number', args: { focus: 8, range: [0, 10] }, numbers: [rule('count', [6, 9])], strategy: 'five-and-more',
    types: ['complete-bed', 'put-in-basket', 'match-quantity', 'quick-look', 'hidden-part', 'trace-digit'], mistakes: ['stopped-early', 'look-alike', 'copied-number'],
    parent: {
      goal: ['يعرف التمانية: خمسة وتلاتة', 'Know eight: five and three'],
      idea: ['باقي مكانين والعشرة تكمل', 'Two empty places are left before ten'],
      offline: ['نرصّ تمن حبات بلح في صفين، خمسة وتلاتة، ونسأل: ناقص كام عشان الصفين يبقوا زي بعض؟', 'Set out eight dates in rows of five and three. Ask how many more would make the rows equal.'],
    },
  },
  {
    id: 'g-3-4', gen: 'garden-number', args: { focus: 9, range: [0, 10] }, numbers: [rule('count', [7, 10])], strategy: 'one-less-than-ten',
    types: ['complete-bed', 'put-in-basket', 'hear-pick', 'quick-look', 'hidden-part', 'trace-digit'], mistakes: ['stopped-early', 'look-alike', 'counted-twice'],
    parent: {
      goal: ['يعرف التسعة: ناقصها واحد وتبقى عشرة', 'Know nine: one short of ten'],
      idea: ['صوابع الإيدين كلها إلا صباع: تسعة', 'All your fingers but one is nine'],
      offline: ['نتني صباع واحد من العشرة، والطفل يقول فاضل كام مرفوع. ونغيّر الصباع ونسأل تاني.', 'Fold down one of ten fingers and ask how many stand. Fold a different one and ask again.'],
    },
  },
  {
    id: 'g-3-5', gen: 'garden-number', args: { focus: 10, range: [0, 10] }, numbers: [rule('count', [8, 10])], strategy: 'full-bed', stops: 3, terms: ['number', 'digit', 'ten-frame'],
    types: ['complete-bed', 'put-in-basket', 'count-touch', 'match-quantity', 'hidden-part', 'hear-pick'], mistakes: ['stopped-early', 'counted-twice', 'copied-number'],
    parent: {
      goal: ['يعرف العشرة: صفين، كل صف خمسة', 'Know ten: two rows of five'],
      idea: ['خمسة وخمسة يملوا الحوض: عشرة', 'Five and five fill the bed: ten'],
      offline: ['نعمل «حوض» من علبة بيض بعشر خانات، والطفل يملاه بحصى، ويقول خمسة فوق وخمسة تحت.', 'Cut an egg carton to ten cups. Your child fills it with pebbles and says five up, five down.'],
    },
  },
  {
    id: 'g-3-6', gen: 'garden-number', args: { range: [0, 10], looks: ['scatter'] }, numbers: [rule('count', [5, 10])], strategy: 'mark-as-you-count', stops: 3,
    types: ['count-touch', 'match-quantity', 'put-in-basket', 'hear-pick', 'sort'], mistakes: ['stopped-early', 'counted-twice'],
    parent: {
      goal: ['يعدّ حاجات متلخبطة من غير ما ينط أو يكرر', 'Count a messy group with no skips or repeats'],
      idea: ['كل حاجة نعدّها نحرّكها على جنب', 'Move each thing aside once it is counted'],
      offline: ['نرمي مشابك متلخبطة، والطفل يعدّها وينقل كل واحد اتعدّ لطبق.', 'Scatter some clothes pegs. Your child counts them, moving each counted one into a bowl.'],
    },
  },
  {
    id: 'g-3-7', gen: 'garden-number', args: { range: [0, 10], looks: ['scatter', 'bed', 'fingers'] }, numbers: [rule('count', [5, 9])], strategy: 'moving-keeps-number',
    types: ['sort', 'match-quantity', 'count-touch', 'quick-look', 'put-in-basket'], mistakes: ['stopped-early', 'counted-twice'],
    parent: {
      goal: ['يعرف إن العدد ما بيتغيرش لما الحاجات تتحرك', 'Know that moving things keeps the number'],
      idea: ['سبعة لازقين أو متفرقين: هم سبعة', 'Seven close or spread apart is still seven'],
      offline: ['نعدّ سبع أزرار، ونفرّقهم قدامه من غير ما نزوّد ولا ناخد، ونسأل: بقوا كام؟', 'Count seven buttons, spread them out without adding or removing any, and ask how many now.'],
    },
  },
  {
    id: 'g-3-8', gen: 'garden-number', args: { range: [0, 10], looks: ['bed'] }, numbers: [rule('count', [1, 10])], strategy: 'five-at-a-glance', stops: 3, terms: ['number', 'ten-frame', 'counting'],
    types: ['quick-look', 'match-quantity', 'hidden-part', 'hear-pick', 'complete-bed'], mistakes: ['stopped-early', 'look-alike', 'counted-twice', 'copied-number'],
    parent: {
      goal: ['يعرف العدد لحد ١٠ من نظرة', 'Know amounts up to 10 at a glance'],
      idea: ['الصف المليان ٥، ونبص على الزيادة بس', 'A full row is 5, so look only at the extra'],
      offline: ['نرفع صوابع إيد كاملة وكام صباع من التانية لحظة، والطفل يقول العدد من غير عد.', 'Flash one whole hand plus some fingers of the other. Your child says the number without counting.'],
    },
  },
]);
