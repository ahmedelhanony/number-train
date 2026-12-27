/** Number houses: a whole and its two parts, up to 10. */
import { rule, stage } from './draft';

const range: [number, number] = [0, 10];
/** both parts from nothing to `to`, the whole between `low` and `high` */
const houses = (to: number, low: number, high: number) => [rule('+', [0, to], [0, to], [low, high]), rule('count', [low, high])];
export default stage('g-6', { terms: ['number-bond', 'whole', 'part'] }, [
  {
    id: 'g-6-1', gen: 'garden-house', strategy: 'two-parts-one-whole', args: { range }, numbers: houses(4, 2, 5),
    types: ['hidden-part', 'complete-bed', 'choose-number', 'quick-look', 'match-pairs'], mistakes: ['copied-number', 'stopped-early', 'counted-twice', 'off-by-one'],
    parent: {
      goal: ['يفهم إن الكل متكوّن من جزئين', 'See that a whole is made of two parts'],
      idea: ['أربع وردات: واحدة حمرا وتلاتة صفر', 'Four flowers: one red and three yellow'],
      offline: ['معانا أربع معالق: نحط واحدة على اليمين وتلاتة على الشمال، ونقول «دول أربعة كلهم».', 'Split four spoons into one and three, then push them together and say four in all.'],
    },
  },
  {
    id: 'g-6-2', gen: 'garden-house', strategy: 'find-every-way', args: { range }, numbers: houses(4, 2, 4),
    types: ['hidden-part', 'missing-number', 'choose-number', 'complete-bed', 'match-pairs'], mistakes: ['copied-number', 'stopped-early', 'off-by-one'],
    parent: {
      goal: ['يعرف طرق تكوين ٢ و٣ و٤', 'Know the ways to make 2, 3 and 4'],
      idea: ['٣ هي ٢ و١، وهي كمان ٣ و٠', '3 is 2 and 1, and also 3 and 0'],
      offline: ['تلات حبات فول في إيدين: نوزّعهم كل مرة بشكل، والطفل يقول كل إيد فيها كام.', 'Share three beans between two hands in different ways and have your child say each hand.'],
    },
  },
  {
    id: 'g-6-3', gen: 'garden-house', strategy: 'ladder-of-pairs', args: { range }, numbers: houses(5, 5, 5),
    types: ['hidden-part', 'missing-number', 'match-pairs', 'choose-number', 'complete-bed'], mistakes: ['copied-number', 'stopped-early', 'off-by-one', 'counted-twice'],
    parent: {
      goal: ['يعرف كل طرق الخمسة', 'Know every way to make five'],
      idea: ['٥ و٠، و٤ و١، و٣ و٢: زي السلم', '5 and 0, 4 and 1, 3 and 2: like stairs'],
      offline: ['على إيد واحدة: نتني صباع ونسأل «المرفوع كام والمتني كام؟»، وبعدين صباعين.', 'On one hand, fold one finger and ask how many are up and down, then fold two.'],
    },
  },
  {
    id: 'g-6-4', gen: 'garden-house', strategy: 'start-from-five', args: { range }, numbers: houses(7, 6, 7),
    types: ['hidden-part', 'missing-number', 'choose-number', 'match-pairs', 'complete-bed'], mistakes: ['copied-number', 'stopped-early', 'off-by-one'],
    parent: {
      goal: ['يعرف طرق الستة والسبعة', 'Know the ways to make 6 and 7'],
      idea: ['٧ هي ٥ و٢، وهي ٤ و٣، وهي ٦ و١', '7 is 5 and 2, 4 and 3, and 6 and 1'],
      offline: ['سبع أزرار في طبقين: الطفل يعمل توزيعة، ونكتبها، ويدوّر على توزيعة جديدة.', 'Split seven buttons between two plates. Write each split down and hunt for a new one.'],
    },
  },
  {
    id: 'g-6-5', gen: 'garden-house', strategy: 'double-then-shift', args: { range }, numbers: houses(9, 8, 9),
    types: ['hidden-part', 'missing-number', 'choose-number', 'match-pairs', 'put-in-basket'], mistakes: ['copied-number', 'stopped-early', 'off-by-one', 'counted-twice'],
    parent: {
      goal: ['يعرف طرق التمانية والتسعة', 'Know the ways to make 8 and 9'],
      idea: ['٨ هي ٤ و٤، ولو نقلنا واحدة تبقى ٥ و٣', '8 is 4 and 4, move one for 5 and 3'],
      offline: ['تمن حبات بلح: أربعة لك وأربعة لي، وبعدين ننقل واحدة ونسأل بقينا كام وكام.', 'Share eight dates four each, move one across, and ask what each side has now.'],
    },
  },
  {
    id: 'g-6-6', gen: 'garden-house', strategy: 'friends-of-ten', args: { range }, numbers: houses(10, 10, 10), stops: 3, terms: ['friends-of-ten', 'number-bond', 'whole'], youtube: { ar: ['vxFTFUv0l8Y'] },
    types: ['hidden-part', 'missing-number', 'match-pairs', 'complete-bed', 'choose-number'], mistakes: ['copied-number', 'stopped-early', 'off-by-one'],
    parent: {
      goal: ['يعرف صحاب العشرة', 'Know the pairs that make ten'],
      idea: ['٩ و١، ٨ و٢، ٧ و٣، ٦ و٤، ٥ و٥', '9 and 1, 8 and 2, 7 and 3, 6 and 4, 5 and 5'],
      offline: ['لعبة الصوابع: نرفع سبعة، والطفل يقول صاحبها من الصوابع المتنية.', 'Hold up seven fingers and let your child name the partner from the folded ones.'],
    },
  },
  {
    id: 'g-6-7', gen: 'garden-house', strategy: 'count-on-to-whole', args: { range }, numbers: [rule('+', [1, 7], [1, 6], [4, 10]), rule('count', [4, 10])], terms: ['part', 'whole', 'missing-number'],
    types: ['hidden-part', 'quick-look', 'missing-number', 'complete-bed', 'choose-number', 'match-quantity'], mistakes: ['copied-number', 'stopped-early', 'counted-twice', 'off-by-one'],
    parent: {
      goal: ['يعرف الجزء المستخبي', 'Work out the hidden part'],
      idea: ['سبعة وظاهر أربعة: المستخبي تلاتة', 'Seven in all, four showing, three hidden'],
      offline: ['نعدّ سبع حبات قدامه، نخبّي شوية تحت كوباية، ويقول اللي تحتها كام.', 'Count seven things, hide some under a cup, and ask how many are under it.'],
    },
  },
]);
