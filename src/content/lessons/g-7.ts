/** Adding up to 10: stories, the signs, counting on from the bigger number. */
import { rule, stage } from './draft';

const range: [number, number] = [0, 10];
export default stage('g-7', { terms: ['addition', 'sum', 'altogether'], youtube: { ar: ['aqhV_YAfAnY'], en: ['dU2_HAz0vxA'] } }, [
  {
    id: 'g-7-1', gen: 'garden-story', strategy: 'join-both', args: { range, signs: false, saySum: false, stories: [{ n: 1, op: '+', thing: 'apple' }, { n: 2, op: '+', thing: 'fish' }, { n: 3, op: '+', thing: 'duck' }, { n: 4, op: '+', thing: 'orange' }, { n: 5, op: '+', thing: 'book' }, { n: 6, op: '+', thing: 'shell' }] }, numbers: [rule('+', [1, 5], [1, 5], [2, 8])],
    types: ['story-picture', 'choose-number', 'complete-bed', 'count-touch', 'put-in-basket'], mistakes: ['wrong-operation', 'counted-start', 'copied-number', 'off-by-one', 'stopped-early', 'counted-twice'],
    parent: {
      goal: ['يفهم إن الجمع ضمّ مجموعتين', 'Understand adding as joining two groups'],
      idea: ['تفاحتين وتلاتة يبقوا خمسة', 'Two apples and three make five'],
      offline: ['نحط معلقتين في إيد وتلاتة في التانية، ونضمّهم على الترابيزة ونعدّ كلهم.', 'Hold two spoons in one hand and three in the other. Drop them together and count them all.'],
    },
  },
  {
    id: 'g-7-2', gen: 'garden-story', strategy: 'more-came', args: { range, signs: false, saySum: false, stories: [{ n: 1, op: '+', thing: 'bird' }, { n: 2, op: '+', thing: 'date' }, { n: 3, op: '+', thing: 'cat' }, { n: 4, op: '+', thing: 'boat' }, { n: 5, op: '+', thing: 'balloon' }, { n: 6, op: '+', thing: 'pen' }] }, numbers: [rule('+', [2, 7], [1, 3], [3, 8])],
    types: ['story-picture', 'choose-number', 'complete-bed', 'count-touch'], mistakes: ['wrong-operation', 'counted-start', 'copied-number', 'off-by-one', 'counted-twice'],
    parent: {
      goal: ['يحكي حكاية «كان عندنا وجه كمان»', 'Tell a story where more arrive'],
      idea: ['كانوا أربعة وجه واحد: بقوا خمسة', 'There were four, one came, now five'],
      offline: ['«القطر فيه ٤ ركاب» باللعب على الكنبة، وبعدين يركب واحد كمان. الطفل يقول بقوا كام.', 'Seat four toys on a sofa train, add one more rider, and ask how many there are now.'],
    },
  },
  {
    id: 'g-7-3', gen: 'garden-story', strategy: 'read-the-signs', args: { range, equalsFirst: true, stories: [{ n: 1, op: '+', thing: 'flower' }, { n: 2, op: '+', thing: 'rabbit' }, { n: 3, op: '+', thing: 'bread' }, { n: 4, op: '+', thing: 'star' }] }, numbers: [rule('+', [1, 4], [1, 4], [2, 6])], stops: 3, terms: ['plus-sign', 'equals-sign', 'addition'],
    types: ['story-picture', 'choose-number', 'missing-number', 'match-pairs', 'drag-number'], mistakes: ['wrong-operation', 'copied-number', 'counted-start', 'other-picture', 'off-by-one'],
    parent: {
      goal: ['يعرف علامة + وعلامة =', 'Know the plus and equals signs'],
      idea: ['٢ + ٣ = ٥، وكمان ٥ = ٣ + ٢', '2 + 3 = 5, and also 5 = 3 + 2'],
      offline: ['نكتب + و= على ورقتين، ونعمل جملة بالبلح: كومتين بينهم + وبعدهم = والمجموع.', 'Write + and = on paper slips and build a number sentence with two piles of dates and their total.'],
    },
  },
  {
    id: 'g-7-4', gen: 'garden-story', strategy: 'parts-of-five', args: { range, stories: [{ n: 1, op: '+', thing: 'egg' }, { n: 2, op: '+', thing: 'ball' }, { n: 3, op: '+', thing: 'cup' }, { n: 4, op: '+', thing: 'butterfly' }] }, numbers: [rule('+', [1, 4], [1, 4], [2, 5])], terms: ['addition', 'sum', 'number-bond'],
    types: ['choose-number', 'story-picture', 'hidden-part', 'missing-number', 'match-pairs'], mistakes: ['wrong-operation', 'copied-number', 'counted-start', 'other-picture', 'off-by-one'],
    parent: {
      goal: ['يجمع لحد ٥ بسهولة', 'Add easily up to five'],
      idea: ['٣ + ١ و٢ + ٢: الاتنين أربعة', '3 + 1 and 2 + 2 both make 4'],
      offline: ['بصوابع الإيدين: نرفع اتنين في إيد وواحد في التانية، والطفل يقول الكل بسرعة.', 'Raise two fingers on one hand and one on the other. Your child says the total quickly.'],
    },
  },
  {
    id: 'g-7-5', gen: 'garden-story', strategy: 'big-in-pocket', args: { range }, numbers: [rule('+', [1, 4], [5, 8], [6, 10]), rule('+', [5, 8], [1, 4], [6, 10])], stops: 3, terms: ['counting-on', 'addition', 'number-line'], youtube: {},
    types: ['number-line', 'choose-number', 'missing-number', 'drag-number', 'count-touch'], mistakes: ['counted-start', 'wrong-operation', 'copied-number', 'off-by-one', 'counted-twice'],
    parent: {
      goal: ['يبدأ من الكبير ويكمّل بالعد', 'Start from the bigger number and count on'],
      idea: ['٢ + ٦: ستة في الجيب، سبعة، تمانية', '2 + 6: keep six, then seven, eight'],
      offline: ['الطفل يحط ٦ حصيات في جيبه، وفي إيدنا ٢. يقول «ستة» ويشاور على الحصتين: سبعة، تمانية.', 'Your child pockets six pebbles. Say six, then count your two on top: seven, eight.'],
    },
  },
  {
    id: 'g-7-6', gen: 'garden-story', strategy: 'turn-around', args: { range, turn: true, stories: [{ n: 1, op: '+', thing: 'leaf' }, { n: 2, op: '+', thing: 'button' }] }, numbers: [rule('+', [1, 6], [1, 6], [3, 9])], terms: ['turn-around-fact', 'addition', 'equals'],
    types: ['missing-number', 'story-picture', 'choose-number', 'match-pairs', 'number-line'], mistakes: ['copied-number', 'added-all', 'wrong-operation', 'counted-start', 'off-by-one'],
    parent: {
      goal: ['يعرف إن ترتيب الجمع ما بيفرقش', 'Know the order of adding does not matter'],
      idea: ['٢ + ٥ زي ٥ + ٢', '2 + 5 is the same as 5 + 2'],
      offline: ['طبقين فيهم ٢ و٥ لوزات. نبدّل أماكن الطبقين ونسأل: المجموع اتغيّر؟ ونعدّ.', 'Fill two plates with 2 and 5 nuts, swap the plates, ask if the total changed, and count.'],
    },
  },
  {
    id: 'g-7-7', gen: 'garden-story', strategy: 'next-numbers', args: { range }, numbers: [rule('+', [1, 8], [0, 2], [1, 10])], terms: ['zero', 'one-more', 'addition'], youtube: {},
    types: ['number-line', 'choose-number', 'missing-number', 'drag-number', 'match-pairs'], mistakes: ['counted-start', 'wrong-operation', 'copied-number', 'off-by-one'],
    parent: {
      goal: ['يزوّد صفر وواحد واتنين على طول', 'Add zero, one or two right away'],
      idea: ['٧ + ٠ = ٧، و٧ + ١ = ٨، و٧ + ٢ = ٩', '7 + 0 = 7, 7 + 1 = 8, 7 + 2 = 9'],
      offline: ['لعبة «محطة القطر»: عندنا ٥ ركاب، نقول ركب واحد، اتنين، ولا حد، والطفل يقول بقوا كام.', 'Play train stop: five riders, then one, two or nobody gets on. Your child says how many.'],
    },
  },
  {
    id: 'g-7-8', gen: 'garden-story', strategy: 'fill-to-ten', args: { range, stories: [{ n: 1, op: '+', thing: 'candle' }, { n: 2, op: '+', thing: 'spoon' }] }, numbers: [rule('+', [1, 8], [1, 8], [6, 10])], stops: 3, terms: ['friends-of-ten', 'ten-frame', 'sum'],
    types: ['complete-bed', 'missing-number', 'choose-number', 'story-picture', 'match-pairs', 'number-line'], mistakes: ['counted-start', 'wrong-operation', 'copied-number', 'other-picture', 'off-by-one', 'stopped-early'],
    parent: {
      goal: ['يجمع لحد ١٠ ويعرف ناقص كام للعشرة', 'Add up to ten and know what is missing to ten'],
      idea: ['٤ + ٣ = ٧، و٧ ناقصها ٣ للعشرة', '4 + 3 = 7, and 7 needs 3 more to make 10'],
      offline: ['علبة بيض فيها عشر أماكن: نحط أربعة وتلاتة، ونعدّ الفاضي.', 'In a ten-cup egg carton put four and then three, and count the empty cups.'],
    },
  },
]);
