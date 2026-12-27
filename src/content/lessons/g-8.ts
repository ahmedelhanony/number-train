/** Taking away within 10: some leave, the other part, the difference. */
import { rule, stage } from './draft';

const range: [number, number] = [0, 10];
export default stage('g-8', { terms: ['subtraction', 'difference', 'minus-sign'], youtube: { ar: ['ew-3CkTAeho', 'GlbTtLUXUwI'], en: ['0u4DQFhua4Y'] } }, [
  {
    id: 'g-8-1', gen: 'garden-story', strategy: 'who-went', args: { range, signs: false, saySum: false, stories: [{ n: 1, op: '-', thing: 'duck' }, { n: 2, op: '-', thing: 'bird' }, { n: 3, op: '-', thing: 'balloon' }, { n: 4, op: '-', thing: 'date' }, { n: 5, op: '-', thing: 'fish' }, { n: 6, op: '-', thing: 'boat' }] }, numbers: [rule('-', [3, 8], [1, 3], [1, 7])], terms: ['subtraction', 'fewer'],
    types: ['story-picture', 'choose-number', 'count-touch', 'put-in-basket'], mistakes: ['wrong-operation', 'counted-start', 'copied-number', 'off-by-one', 'stopped-early', 'counted-twice'],
    parent: {
      goal: ['يفهم الطرح كحاجات مشيت', 'Understand taking away as some leaving'],
      idea: ['خمس بطات، مشي اتنين، فضل تلاتة', 'Five ducks, two left, three stayed'],
      offline: ['نحط خمس لعب، ونخلّي اتنين «يروحوا يناموا»، والطفل يقول فضل كام.', 'Set out five toys, send two to bed, and ask how many stayed.'],
    },
  },
  {
    id: 'g-8-2', gen: 'garden-story', strategy: 'minus-means-go', args: { range, stories: [{ n: 1, op: '-', thing: 'egg' }, { n: 2, op: '-', thing: 'cake' }] }, numbers: [rule('-', [2, 8], [1, 4], [1, 7]), rule('+', [1, 4], [1, 4], [2, 8])], stops: 3,
    types: ['pick-sign', 'choose-number', 'story-picture', 'missing-number', 'match-pairs'], mistakes: ['wrong-operation', 'counted-start', 'copied-number', 'other-picture', 'off-by-one'],
    parent: {
      goal: ['يعرف علامة − ويقرا الحكاية بيها', 'Know the minus sign and write a story with it'],
      idea: ['٥ − ٢ = ٣: كانوا خمسة ومشي اتنين', '5 − 2 = 3: there were five and two left'],
      offline: ['ناكل من طبق فيه ٥ تمرات اتنين، ونكتب سوا ٥ − ٢ = ٣ على ورقة.', 'Eat two of five dates, then write 5 − 2 = 3 together on paper.'],
    },
  },
  {
    id: 'g-8-3', gen: 'garden-story', strategy: 'take-within-five', args: { range, stories: [{ n: 1, op: '-', thing: 'apple' }, { n: 2, op: '-', thing: 'rabbit' }] }, numbers: [rule('-', [2, 5], [1, 4], [1, 4])],
    types: ['choose-number', 'story-picture', 'number-line', 'match-pairs', 'hidden-part', 'drag-number'], mistakes: ['wrong-operation', 'counted-start', 'copied-number', 'other-picture', 'off-by-one'],
    parent: {
      goal: ['يطرح لحد ٥ بسهولة', 'Take away easily within five'],
      idea: ['٤ − ١ = ٣، و٥ − ٣ = ٢', '4 − 1 = 3 and 5 − 3 = 2'],
      offline: ['على صوابع إيد واحدة: نرفع خمسة ونتني تلاتة، ويقول الباقي.', 'Hold up five fingers, fold three, and ask what remains.'],
    },
  },
  {
    id: 'g-8-4', gen: 'garden-story', strategy: 'hop-back', args: { range }, numbers: [rule('-', [4, 10], [1, 3])], stops: 3, terms: ['counting-back', 'number-line', 'subtraction'], youtube: {},
    types: ['number-line', 'choose-number', 'drag-number', 'missing-number'], mistakes: ['counted-start', 'wrong-operation', 'copied-number', 'off-by-one'],
    parent: {
      goal: ['يطرح بالعد لورا خطوة خطوة', 'Take away by counting back'],
      idea: ['٨ − ٢: سبعة، ستة', '8 − 2: seven, six'],
      offline: ['نرصّ أرقام على الأرض، الطفل يقف على ٨ وينطّ خطوتين لورا ويقول كل رقم ينزل عليه.', 'Stand on 8 on floor numbers, hop back twice, and say each number landed on.'],
    },
  },
  {
    id: 'g-8-5', gen: 'garden-house', strategy: 'other-part', args: { range }, numbers: [rule('-', [3, 9], [1, 8], [1, 8])], terms: ['part', 'whole', 'subtraction'],
    types: ['hidden-part', 'choose-number', 'missing-number', 'complete-bed'], mistakes: ['copied-number', 'stopped-early', 'counted-twice', 'off-by-one'],
    parent: {
      goal: ['يطرح عشان يلاقي الجزء التاني', 'Take away to find the other part'],
      idea: ['سبع بطات، أربعة بيض، والباقي: ٧ − ٤ = ٣', 'Seven ducks, four white, the rest: 7 − 4 = 3'],
      offline: ['سبع شرابات: أربعة بيضا، والباقي ملوّن. نخبّي الملوّن ونسأل كام.', 'Take seven socks, four of them white. Hide the colored ones and ask how many there are.'],
    },
  },
  {
    id: 'g-8-6', gen: 'garden-story', strategy: 'pair-for-difference', args: { range, compare: true, kinds: ['rabbit', 'carrot'] }, numbers: [rule('-', [3, 9], [1, 8], [1, 6])], stops: 3, terms: ['difference', 'more', 'compare'], youtube: {},
    types: ['choose-number', 'more-less', 'hidden-part', 'complete-bed'], mistakes: ['wrong-operation', 'counted-start', 'copied-number', 'wrong-group-picked', 'not-equal', 'off-by-one'],
    parent: {
      goal: ['يعرف مين أكتر وبكام', 'Find which is more and by how many'],
      idea: ['٦ و٤: الفرق ٢', '6 and 4: the difference is 2'],
      offline: ['صف فيه ٦ معالق وصف فيه ٤ شوك. نوصّلهم ونعدّ المعالق اللي من غير شوكة.', 'Line up six spoons and four forks, pair them, and count the spoons with no fork.'],
    },
  },
  {
    id: 'g-8-7', gen: 'garden-story', strategy: 'take-within-ten', args: { range, stories: [{ n: 1, op: '-', thing: 'ticket' }, { n: 2, op: '-', thing: 'orange' }] }, numbers: [rule('-', [4, 10], [0, 10], [0, 9])], terms: ['subtraction', 'zero', 'difference'],
    types: ['choose-number', 'story-picture', 'number-line', 'missing-number', 'match-pairs'], mistakes: ['wrong-operation', 'counted-start', 'copied-number', 'other-picture', 'off-by-one'],
    parent: {
      goal: ['يطرح لحد ١٠', 'Take away within ten'],
      idea: ['٩ − ٤ = ٥، و٦ − ٠ = ٦، و٦ − ٦ = ٠', '9 − 4 = 5, 6 − 0 = 6, 6 − 6 = 0'],
      offline: ['عشر أزرار: ناخد شوية في إيدنا، مرة ولا حاجة ومرة الكل، والطفل يقول الباقي.', 'From ten buttons take some, once none and once all, and ask what is left.'],
    },
  },
  {
    id: 'g-8-8', gen: 'garden-story', strategy: 'listen-to-the-story', args: { range, saySum: false, stories: [{ n: 1, op: '+', thing: 'cat' }, { n: 2, op: '+', thing: 'sandwich' }, { n: 3, op: '+', thing: 'kite' }, { n: 4, op: '-', thing: 'bee' }, { n: 5, op: '-', thing: 'bag' }, { n: 6, op: '-', thing: 'coin' }] }, numbers: [rule('+', [1, 6], [1, 4], [2, 10]), rule('-', [3, 10], [1, 4], [1, 9])], stops: 3, terms: ['addition', 'subtraction', 'operation'],
    types: ['pick-sign', 'story-picture', 'choose-number', 'missing-number', 'number-line'], mistakes: ['wrong-operation', 'counted-start', 'copied-number', 'other-picture', 'off-by-one'],
    parent: {
      goal: ['يسمع الحكاية ويختار نضمّ ولا نشيل', 'Hear a story and choose to add or take away'],
      idea: ['جه كمان يبقى +، ومشي منهم يبقى −', 'More came means +, some left means −'],
      offline: ['نحكي حكايات قصيرة على السفرة: «جه» أو «راح»، والطفل يعمل علامة + أو − بصوابعه.', 'Tell tiny stories at the table and let your child cross fingers for plus or hold one for minus.'],
    },
  },
]);
