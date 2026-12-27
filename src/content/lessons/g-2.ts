/** Bed one, 0 to 5: each number as a group, a word, a digit and fingers. */
import { rule, stage } from './draft';

const range: [number, number] = [0, 5];
export default stage('g-2', { terms: ['counting', 'number', 'digit'], youtube: { ar: ['kpOQRUzNY0k', 'RXulGwgojhI', 'CHIC8qsxhzo'] } }, [
  {
    id: 'g-2-1', gen: 'garden-number', strategy: 'just-one', args: { focus: 1, range }, numbers: [rule('count', [1, 3])],
    types: ['put-in-basket', 'count-touch', 'match-quantity', 'hear-pick', 'trace-digit'], mistakes: ['counted-twice', 'look-alike'],
    parent: {
      goal: ['يعرف «واحد»: الكمية والكلمة وشكل الرقم', 'Know one: the amount, the word and the digit'],
      idea: ['وردة واحدة، وصباع واحد، ورقم ١', 'One flower, one finger, the digit 1'],
      offline: ['ندوّر في الأوضة على حاجات منها واحدة بس: ساعة واحدة، باب واحد. ومع كل واحدة نرفع صباع.', 'Hunt the room for things there is only one of, like one clock or one door. Raise one finger each time.'],
    },
  },
  {
    id: 'g-2-2', gen: 'garden-number', strategy: 'one-and-one-more', args: { focus: 2, range }, numbers: [rule('count', [1, 3])],
    types: ['put-in-basket', 'count-touch', 'hear-pick', 'match-quantity', 'quick-look', 'trace-digit'], mistakes: ['counted-twice', 'stopped-early', 'look-alike'],
    parent: {
      goal: ['يعرف اتنين: واحد وواحد كمان', 'Know two: one and one more'],
      idea: ['عينين، ودانين، وإيدين: اتنين', 'Two eyes, two ears, two hands'],
      offline: ['وإحنا بنلبس، الطفل يلاقي الحاجات اللي بتيجي اتنين: شرابين، جزمتين، ويعدّهم بصوته.', 'While dressing, let your child find things that come in twos, like socks and shoes, and count them aloud.'],
    },
  },
  {
    id: 'g-2-3', gen: 'garden-number', strategy: 'two-and-one-more', args: { focus: 3, range }, numbers: [rule('count', [1, 4])],
    types: ['hear-pick', 'match-quantity', 'quick-look', 'count-touch', 'trace-digit'], mistakes: ['stopped-early', 'look-alike', 'counted-twice'],
    parent: {
      goal: ['يعرف تلاتة: اتنين وواحد كمان', 'Know three: two and one more'],
      idea: ['معلقتين، وحطينا كمان واحدة: تلاتة', 'Two spoons, add one more: three'],
      offline: ['نطلب من الطفل يجيب تلات معالق، ونسأله: لو شلنا واحدة وحطيناها تاني، بقوا كام؟', 'Ask for three spoons. Take one away, put it back, and ask how many there are now.'],
    },
  },
  {
    id: 'g-2-4', gen: 'garden-number', strategy: 'last-number', args: { range }, numbers: [rule('count', [2, 5])], stops: 3, terms: ['counting', 'number', 'altogether'],
    types: ['count-touch', 'match-quantity', 'put-in-basket', 'hear-pick', 'sort'], mistakes: ['stopped-early', 'counted-twice'],
    parent: {
      goal: ['يعرف إن آخر رقم قاله هو المجموع', 'Know that the last number said is how many'],
      idea: ['واحد، اتنين، تلاتة: يبقوا تلاتة كلهم', 'One, two, three: three altogether'],
      offline: ['نعدّ مع الطفل حبات عنب، وأول ما يخلص نلف إيدنا حواليهم ونسأل «كام كلهم؟» من غير ما يعيد العد.', 'Count some grapes together, circle them with your hand, and ask how many altogether, with no recount.'],
    },
  },
  {
    id: 'g-2-5', gen: 'garden-number', strategy: 'three-and-one-more', args: { focus: 4, range }, numbers: [rule('count', [2, 5])],
    types: ['hear-pick', 'match-quantity', 'quick-look', 'complete-bed', 'trace-digit', 'put-in-basket'], mistakes: ['stopped-early', 'look-alike', 'counted-twice'],
    parent: {
      goal: ['يعرف أربعة: تلاتة وواحد كمان', 'Know four: three and one more'],
      idea: ['رجلين الكرسي أربعة', 'A chair has four legs'],
      offline: ['نعدّ رجلين كرسي ورجلين ترابيزة، ونخلّي الطفل يعمل أربعة بصوابعه.', 'Count the legs of a chair and a table, then let your child show four fingers.'],
    },
  },
  {
    id: 'g-2-6', gen: 'garden-number', strategy: 'whole-hand', args: { focus: 5, range }, numbers: [rule('count', [3, 5])], stops: 3, terms: ['number', 'digit', 'ten-frame'],
    types: ['complete-bed', 'put-in-basket', 'match-quantity', 'quick-look', 'count-touch', 'trace-digit'], mistakes: ['stopped-early', 'counted-twice', 'look-alike'],
    parent: {
      goal: ['يعرف إن الخمسة إيد كاملة', 'Know that five is one whole hand'],
      idea: ['إيد مفتوحة فيها خمس صوابع، والصف مليان', 'An open hand has 5 fingers, and the row is full'],
      offline: ['نرسم إيد الطفل على ورقة، ويحط على كل صباع حبة فاصوليا، ويقول خمسة.', 'Trace your child\'s hand on paper, put one bean on each finger, and say five.'],
    },
  },
  {
    id: 'g-2-7', gen: 'garden-number', strategy: 'count-and-stop', args: { focus: 4, range }, numbers: [rule('count', [1, 5])],
    types: ['put-in-basket', 'count-touch', 'hear-pick', 'match-quantity', 'sort'], mistakes: ['stopped-early', 'counted-twice'],
    parent: {
      goal: ['يجيب العدد المطلوب ويقف عنده', 'Fetch the number asked for and stop there'],
      idea: ['هات أربعة: نعدّ ونقف عند أربعة', 'Bring four: count and stop at four'],
      offline: ['«هات لي أربع مشابك». الطفل يعدّ وهو بيحطهم في إيدنا، ويقف لوحده.', 'Say "bring me four clothes pegs". Your child counts them into your hand and stops alone.'],
    },
  },
  {
    id: 'g-2-8', gen: 'garden-zero', strategy: 'none-left', numbers: [rule('count', [0, 3]), rule('-', [1, 5], [1, 5], 0)], stops: 3, terms: ['zero', 'number'],
    args: { focus: 0, range, signs: false, saySum: false, stories: [{ n: 1, op: '-', thing: 'bird' }, { n: 2, op: '-', thing: 'balloon' }] },
    types: ['story-picture', 'choose-number', 'hear-pick', 'match-quantity', 'trace-digit'], mistakes: ['copied-number', 'off-by-one', 'wrong-operation', 'other-picture'],
    parent: {
      goal: ['يعرف إن الصفر يعني ولا حاجة', 'Know that zero means none'],
      idea: ['كان فيه ٣ عصافير وطاروا كلهم: فضل ٠', 'There were 3 birds and all flew: 0 left'],
      offline: ['نحط تلات تمرات في طبق وناكلهم واحدة واحدة، ولما الطبق يفضى نسأل: فيه كام؟', 'Put three dates on a plate, eat them one by one, and ask how many when the plate is empty.'],
    },
  },
]);
