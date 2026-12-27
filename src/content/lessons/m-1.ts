/** Giza: what multiplying means */
import { rule, stage } from './draft';

export default stage('m-1', { targetMs: 3000, terms: ['multiplication', 'equal-groups', 'array'], youtube: { ar: ['G-6BuD2qPPk', 'uKjNqxTIWXY'], en: ['RNxwasijbAo', 'cDpBtkU2cf8', 'TKAhQ-9BQnw'] } }, [
  {
    id: 'm-1-1', gen: 'equal-or-not', strategy: 'equal-groups',
    numbers: [rule('*', [2, 5], [2, 5])],
    types: ['choose-number', 'type-answer', 'compare', 'fix-mistake', 'match-picture', 'color-array', 'missing-number', 'word-problem'],
    mistakes: ['added-factors', 'wrong-group', 'neighbour-fact'],
    buildsOn: ['a-3-1', 'a-3-2'],
    parent: {
      goal: ["يعرف إمتى المجموعات متساوية وينفع نضرب", "Know when groups are equal, so we can multiply"],
      idea: ["المجموعات لو قد بعض نقول «كام مرة»: ٣ + ٣ + ٣ = ٣ × ٣، ولو مختلفة نجمع بس", "Equal groups can be multiplied: 3 + 3 + 3 = 3 × 3. Unequal groups are only added"],
      offline: ["نرص معالق في ٣ كوم. الطفل يقول الكوم قد بعض ولا لأ، ولو لأ ينقل لحد ما يبقوا قد بعض.", "Make 3 piles of spoons. Ask if they are equal. If not, move spoons until they are."],
    },
    stories: [
      { op: '*', text: ["على الترابيزة {a:box}، وفي كل علبة {b:date}. كام تمرة كلهم؟", "There are {a:box} on the table, with {b:date} in each. How many dates in all?"] },
      { op: '*', text: ["ماما حطت {a:bag}، وفي كل شنطة {b:apple}. معانا كام تفاحة؟", "Mom packs {a:bag} with {b:apple} in each. How many apples are there?"] },
      { op: '*', text: ["في الجنينة {a} أحواض، وفي كل حوض {b:flower}. كام وردة؟", "The garden has {a} beds with {b:flower} in each. How many flowers?"] },
      { op: '*', text: ["في المحطة {a:train}، وكل قطر فيه {b:wagon}. كام عربية؟", "The station has {a:train} with {b:wagon} each. How many wagons?"] },
    ],
  },
  {
    id: 'm-1-2', gen: 'how-many', strategy: 'times-of',
    numbers: [rule('*', [2, 5], [2, 5])],
    types: ['match-picture', 'color-array', 'choose-number', 'type-answer', 'missing-number', 'true-false', 'make-question', 'word-problem'],
    mistakes: ['added-factors', 'wrong-group', 'neighbour-fact'],
    parent: {
      goal: ["يقول كام مرة كام عن أي مجموعات متساوية", "Say how many groups and how many in each"],
      idea: ["٣ عربيات في كل عربية ٤ يعني تلات مرات أربعة: ٣ × ٤", "3 wagons with 4 in each is three times four: 3 × 4"],
      offline: ["وهو بيساعد في السفرة: ٣ أطباق في كل طبق ٤ لقم. يسأل نفسه: كام مرة، وكل مرة كام؟", "While setting the table, fill 3 plates with 4 bites each. Ask: how many times, and how many each time?"],
    },
    stories: [
      { op: '*', text: ["الفران عنده {a} صواني، وفي كل صينية {b:bread}. خبز كام رغيف؟", "The baker has {a} trays with {b:bread} on each. How many loaves?"] },
      { op: '*', text: ["فيه {a:boat} على البحر، وفي كل مركب {b:child}. كام طفل؟", "{a:boat} are on the sea with {b:child} in each. How many children?"] },
      { op: '*', text: ["الفلاح ملا {a:crate}، وفي كل قفص {b:orange}. كام برتقانة؟", "A farmer fills {a:crate} with {b:orange} each. How many oranges?"] },
      { op: '*', text: ["في الفصل {a:table}، وعلى كل ترابيزة {b:book}. كام كتاب؟", "The classroom has {a:table} with {b:book} on each. How many books?"] },
    ],
  },
  {
    id: 'm-1-3', gen: 'add-to-times', strategy: 'count-groups',
    numbers: [rule('*', [2, 5], [2, 5])],
    types: ['next-step', 'choose-number', 'type-answer', 'missing-number', 'fix-mistake', 'match-picture', 'color-array', 'word-problem'],
    mistakes: ['added-factors', 'wrong-group', 'off-by-one'],
    parent: {
      goal: ["يحوّل الجمع المتكرر لضرب", "Turn repeated adding into multiplying"],
      idea: ["بدل ما نقول ٤ + ٤ + ٤ نقول ٣ × ٤ = ١٢", "Instead of 4 + 4 + 4 we write 3 × 4 = 12"],
      offline: ["نعمل صفوف من الأزرار أو الفول. يقول الجملة بالجمع، وبعدها يقولها «كام مرة».", "Make equal rows of buttons or beans. Say it as adding, then say how many times."],
    },
    stories: [
      { op: '*', text: ["كل يوم لمدة {a} أيام، بنشتري {b:bread}. اشترينا كام رغيف؟", "For {a} days we buy {b:bread} each day. How many loaves did we buy?"] },
      { op: '*', text: ["القطر وقف في {a:station}، وفي كل محطة ركب {b:rider}. ركب كام راكب؟", "The train stops at {a:station}. {b} riders get on at each. How many got on?"] },
      { op: '*', text: ["معانا {a:carton}، وفي كل كرتونة {b:milk}. كام علبة لبن؟", "We have {a:carton} with {b:milk} in each. How many milks?"] },
      { op: '*', text: ["تيتة عملت {a} أطباق، وفي كل طبق {b:sandwich}. كام ساندوتش؟", "Grandma fills {a} plates with {b:sandwich} each. How many sandwiches?"] },
    ],
  },
  {
    id: 'm-1-4', gen: 'jumps', strategy: 'jumps-of-one-size',
    numbers: [rule('*', [2, 5], [2, 5])],
    types: ['number-line', 'number-pattern', 'choose-number', 'type-answer', 'missing-number', 'next-step', 'true-false', 'word-problem'],
    mistakes: ['added-factors', 'wrong-group', 'neighbour-fact'],
    parent: {
      goal: ["يضرب بالنط على خط الأعداد", "Multiply by jumping along a number line"],
      idea: ["٣ نطات كل نطة ٤: ٤، ٨، ١٢", "3 jumps of 4: 4, 8, 12"],
      offline: ["على السلم أو على البلاط: ينط نطات قد بعض، ويقول كل وقفة بصوت عالي.", "On stairs or floor tiles, make equal jumps and say each landing out loud."],
    },
    stories: [
      { op: '*', text: ["الأرنب نط {a} نطات، وكل نطة {b:meter}. وصل لكام متر؟", "A rabbit jumps {a} times, {b:meter} each. How far does it get?"] },
      { op: '*', text: ["القطر عدى {a:station}، وبين كل محطة والتانية {b:meter}. مشي كام متر؟", "The train goes {a} hops of {b:meter}. How many meters?"] },
      { op: '*', text: ["طلعنا {a} أدوار، وكل دور {b} سلالم. طلعنا كام سلمة؟", "We climb {a} floors with {b} stairs each. How many stairs?"] },
      { op: '*', text: ["مشينا {a} لفات حوالين الملعب، وكل لفة {b} دقايق. قعدنا كام دقيقة؟", "We walk {a} laps, {b} minutes each. How many minutes?"] },
    ],
  },
  {
    id: 'm-1-5', gen: 'rows', strategy: 'rows-columns',
    numbers: [rule('*', [2, 5], [2, 5])],
    types: ['color-array', 'match-picture', 'choose-number', 'type-answer', 'missing-number', 'true-false', 'flash', 'word-problem'],
    mistakes: ['added-factors', 'wrong-group', 'neighbour-fact'],
    parent: {
      goal: ["يعد الصفوف والعواميد بالضرب", "Count rows and columns by multiplying"],
      idea: ["٣ صفوف في كل صف ٥ يعني ٣ × ٥ = ١٥", "3 rows of 5 means 3 × 5 = 15"],
      offline: ["ندور في البيت على حاجات مرصوصة: البيض في الكرتونة، وبلاط الحمام. يقول كام صف وفي كل صف كام.", "Find things in rows at home, like eggs or tiles. Say how many rows and how many in each."],
    },
    stories: [
      { op: '*', text: ["في الأتوبيس {a} صفوف، وفي كل صف {b:seat}. كام كرسي؟", "A bus has {a} rows with {b:seat} in each. How many seats?"] },
      { op: '*', text: ["الفلاح زرع {a} خطوط، وفي كل خط {b} شتلات. زرع كام شتلة؟", "A farmer plants {a} rows of {b} seedlings. How many seedlings?"] },
      { op: '*', text: ["رصينا الكحك في {a} صفوف، وفي كل صف {b:cookie}. كام بسكوتة؟", "We set out {a} rows of {b:cookie}. How many cookies?"] },
      { op: '*', text: ["في الطابور {a} صفوف، وفي كل صف {b:student}. كام تلميذ؟", "There are {a} lines with {b:student} in each. How many students?"] },
    ],
  },
  {
    id: 'm-1-6', gen: 'turn', strategy: 'turn-array',
    numbers: [rule('*', [2, 5], [2, 5])],
    types: ['color-array', 'match-picture', 'missing-number', 'next-step', 'true-false', 'choose-number', 'type-answer', 'word-problem'],
    mistakes: ['added-factors', 'wrong-part', 'neighbour-fact'],
    parent: {
      goal: ["يعرف إن ٣ × ٥ قد ٥ × ٣", "Know that 3 × 5 equals 5 × 3"],
      idea: ["لو لفينا الصفوف تبقى عواميد، والعدد ما يتغيرش", "Turn the rows into columns and the total stays the same"],
      offline: ["نرص أزرار ٣ صفوف في ٥ على ورقة، ونلف الورقة. يسأل: العدد زاد ولا زي ما هو؟", "Lay 3 rows of 5 buttons on paper and turn the paper. Ask if the total changed."],
    },
    stories: [
      { op: '*', text: ["علبة ألوان فيها {a} صفوف، وفي كل صف {b} ألوان. كام لون؟", "A box has {a} rows of {b} crayons. How many crayons?"] },
      { op: '*', text: ["شباك فيه {a} صفوف إزاز، وفي كل صف {b} ألواح. كام لوح؟", "A window has {a} rows of {b} panes. How many panes?"] },
      { op: '*', text: ["كرتونة فيها {a} صفوف، وفي كل صف {b:egg}. كام بيضة؟", "A carton has {a} rows of {b:egg}. How many eggs?"] },
      { op: '*', text: ["في المسجد {a} صفوف سجاجيد، وفي كل صف {b} سجاجيد. كام سجادة؟", "A hall has {a} rows of {b} mats. How many mats?"] },
    ],
  },
  {
    id: 'm-1-7', gen: 'one-zero', strategy: 'one-and-zero',
    numbers: [rule('*', [2, 10], 1), rule('*', 1, [2, 10]), rule('*', [2, 10], 0), rule('*', 0, [2, 10])],
    types: ['choose-number', 'type-answer', 'missing-number', 'missing-sign', 'true-false', 'compare', 'hear-and-type', 'word-problem'],
    mistakes: ['times-zero', 'times-one', 'added-factors', 'wrong-operation'],
    parent: {
      goal: ["يضرب في ١ وفي ٠ من غير تردد", "Multiply by 1 and by 0 with no doubt"],
      idea: ["٧ × ١ = ٧ لأنها مرة واحدة، و٧ × ٠ = ٠ لأن المجموعات فاضية", "7 × 1 = 7 is one group, and 7 × 0 = 0 is empty groups"],
      offline: ["نحط ٥ أطباق فاضية ونسأل: فيهم كام لقمة؟ وبعدها طبق واحد فيه ٥.", "Set out 5 empty plates and ask how much food they hold. Then one plate with 5."],
    },
    stories: [
      { op: '*', text: ["عندنا {a:box}، وفي كل علبة {b:coin}. كام عملة؟", "We have {a:box} with {b:coin} in each. How many coins?"] },
      { op: '*', text: ["في المحطة {a:platform}، وعلى كل رصيف {b:rider}. كام راكب مستني؟", "The station has {a:platform} with {b:rider} on each. How many riders wait?"] },
      { op: '*', text: ["معانا {a:bag}، وفي كل شنطة {b:apple}. كام تفاحة؟", "We have {a:bag} with {b:apple} in each. How many apples?"] },
      { op: '*', text: ["على الشجرة {a} فروع، وعلى كل فرع {b:bird}. كام عصفور؟", "A tree has {a} branches with {b:bird} on each. How many birds?"] },
    ],
  },
  {
    id: 'm-1-8', gen: 'add-or-times', strategy: 'more-or-times', targetMs: null,
    numbers: [rule('*', [2, 5], [2, 9]), rule('+', [2, 9], [2, 9])],
    types: ['word-problem', 'build-bar', 'choose-number', 'type-answer', 'missing-sign', 'true-false', 'compare', 'missing-number'],
    mistakes: ['times-for-more', 'added-factors', 'wrong-operation'],
    parent: {
      goal: ["يفرق بين «أضعاف» و«زيادة»", "Tell apart \"times as many\" and \"more\""],
      idea: ["٣ أضعاف ٥ يعني ٥ و٥ و٥ = ١٥، لكن ٣ زيادة على ٥ يعني ٨", "3 times 5 is 5, 5 and 5, which is 15. 3 more than 5 is 8"],
      offline: ["نلعب طلبات: «هات قدي تلات مرات» و«هات تلاتة زيادة» بالمعالق، ونقارن الكومتين.", "Play orders with spoons: bring three times mine, then three more than mine. Compare the piles."],
    },
    stories: [
      { op: '*', text: ["معانا {b:pound}، وبابا معاه {a} أضعاف اللي معانا. بابا معاه كام؟", "We have {b:pound}. Dad has {a} times as many. How much does Dad have?"] },
      { op: '*', text: ["الجار عنده {b:duck}، وجدو عنده {a} أضعافهم. جدو عنده كام بطة؟", "A neighbor has {b:duck}. Grandpa has {a} times as many. How many ducks does Grandpa have?"] },
      { op: '+', text: ["في العربية الأولى {a:rider}، والتانية فيها {b:rider} زيادة عنها. التانية فيها كام؟", "The first wagon has {a:rider}. The second has {b} more. How many are in the second?"], parts: [['العربية الأولى', 'first wagon'], ['الزيادة', 'more']] },
      { op: '+', text: ["لمينا {a:shell} من البحر، وأختنا لمت {b:shell} زيادة عننا. لمت كام؟", "We found {a:shell}. Our sister found {b} more than us. How many did she find?"], parts: [['لمينا', 'we found'], ['الزيادة', 'more']] },
    ],
  },
]);
