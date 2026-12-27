/** El Wasta: tables that grow out of tables */
import { rule, stage } from './draft';

export default stage('m-3', { targetMs: 3000, terms: ['double', 'times-table', 'product'] }, [
  {
    id: 'm-3-1', gen: 'table', args: { way: 'double-double' }, strategy: 'double-twice',
    numbers: [rule('*', [2, 10], 4), rule('*', 4, [2, 10])],
    types: ['choose-number', 'type-answer', 'missing-number', 'match-picture', 'color-array', 'next-step', 'fix-mistake', 'word-problem', 'hear-and-type'],
    mistakes: ['forgot-to-double', 'neighbour-fact', 'wrong-part'],
    parent: {
      goal: ["يعرف جدول ٤ في ٣ ثواني", "Know the 4 times table in 3 seconds"],
      idea: ["في ٤ يعني التوأم مرتين: ٧ × ٤ = ١٤ + ١٤ = ٢٨", "Times 4 is double twice: 7 × 4 = 14 + 14 = 28"],
      offline: ["نلعب «ضاعف مرتين» بالعملات: نقول ٧ جنيه، يضاعف، ويضاعف تاني.", "Play double-double with coins: start with 7, double it, double it again."],
    },
    stories: [
      { op: '*', text: ["كل عربية في الملاهي بتشيل {b}. في {a} عربيات، كام طفل؟", "Each ride car holds {b}. How many children in {a} cars?"] },
      { op: '*', text: ["عندنا {a} كراسي، وكل كرسي له {b} رجول. كام رجل؟", "{a} chairs have {b} legs each. How many legs?"] },
      { op: '*', text: ["الميكانيكي غيّر عجل {a} عربيات، وكل عربية {b} عجلات. كام عجلة؟", "A mechanic changes {b} wheels on {a} cars. How many wheels?"] },
      { op: '*', text: ["معانا {a:box} عصير، وكل علبة {b} كوبايات. كام كوباية؟", "{a:box} fill {b} cups each. How many cups?"] },
    ],
  },
  {
    id: 'm-3-2', gen: 'table', args: { way: 'double-fours' }, strategy: 'double-fours',
    numbers: [rule('*', [2, 10], 8), rule('*', 8, [2, 10])],
    types: ['choose-number', 'type-answer', 'missing-number', 'color-array', 'next-step', 'fix-mistake', 'word-problem', 'match-picture', 'hear-and-type'],
    mistakes: ['forgot-to-double', 'neighbour-fact', 'wrong-part'],
    parent: {
      goal: ["يعرف جدول ٨ في ٣ ثواني", "Know the 8 times table in 3 seconds"],
      idea: ["٨ توأم ٤: ٦ × ٨ = ٢٤ + ٢٤ = ٤٨", "8 is double 4: 6 × 8 = 24 + 24 = 48"],
      offline: ["نطوي ورقة نصين ٣ مرات ونفتحها: ٨ أجزاء. في ٦ ورقات زيها كام جزء؟", "Fold paper in half 3 times to get 8 parts. Ask how many parts 6 such sheets have."],
    },
    stories: [
      { op: '*', text: ["الأخطبوط له {b} أذرع. {a} أخطبوطات ليهم كام دراع؟", "An octopus has {b} arms. How many arms on {a} of them?"] },
      { op: '*', text: ["البيتزا متقطعة {b} حتت، ومعانا {a} بيتزا. كام حتة؟", "A pizza has {b} slices. We have {a} pizzas. How many slices?"] },
      { op: '*', text: ["العنكبوت له {b} رجول. {a} عناكب ليهم كام رجل؟", "A spider has {b} legs. How many legs on {a} spiders?"] },
      { op: '*', text: ["الموظف بيشتغل {b} ساعات في اليوم. في {a} أيام، كام ساعة؟", "A clerk works {b} hours a day. How many hours in {a} days?"] },
    ],
  },
  {
    id: 'm-3-3', gen: 'family-248', strategy: 'double-chain',
    numbers: [rule('*', [2, 10], 2), rule('*', [2, 10], 4), rule('*', [2, 10], 8)],
    types: ['color-array', 'type-answer', 'choose-number', 'missing-number', 'next-step', 'true-false', 'match-pairs', 'compare', 'word-problem'],
    mistakes: ['forgot-to-double', 'neighbour-fact', 'wrong-part'],
    parent: {
      goal: ["يربط جداول ٢ و٤ و٨ ببعض", "Link the 2, 4 and 8 times tables"],
      idea: ["كل جدول توأم اللي قبله: ٣ × ٢ = ٦، ٣ × ٤ = ١٢، ٣ × ٨ = ٢٤", "Each table doubles the one before: 6, then 12, then 24"],
      offline: ["نحط ٣ حبات فول، ونخليه يضاعف الكومة مرة ومرتين وتلاتة ويعد.", "Put down 3 beans. Let the child double the pile three times and count."],
    },
    stories: [
      { op: '*', text: ["معانا {a:bag}، وفي كل شنطة {b:sandwich}. كام ساندوتش؟", "We have {a:bag} with {b:sandwich} each. How many sandwiches?"] },
      { op: '*', text: ["على البحر {a} شماسي، وتحت كل شمسية {b:chair}. كام كرسي؟", "The beach has {a} umbrellas with {b:chair} under each. How many chairs?"] },
      { op: '*', text: ["المدرسة طلعت {a:bus}، وفي كل أتوبيس {b:team}. كام فريق؟", "{a:bus} carry {b:team} each. How many teams?"] },
      { op: '*', text: ["صاحب المحل رص {a} رفوف، وعلى كل رف {b:box}. كام علبة؟", "A shop has {a} shelves with {b:box} each. How many boxes?"] },
    ],
  },
  {
    id: 'm-3-4', gen: 'table', args: { way: 'double-plus' }, strategy: 'double-plus',
    numbers: [rule('*', [2, 10], 3), rule('*', 3, [2, 10])],
    types: ['choose-number', 'type-answer', 'missing-number', 'match-picture', 'color-array', 'next-step', 'fix-mistake', 'word-problem', 'hear-and-type'],
    mistakes: ['wrong-group', 'forgot-to-fix', 'neighbour-fact'],
    parent: {
      goal: ["يعرف جدول ٣ في ٣ ثواني", "Know the 3 times table in 3 seconds"],
      idea: ["التوأم وكمان مرة: ٧ × ٣ = ١٤ + ٧ = ٢١", "Double plus one more group: 7 × 3 = 14 + 7 = 21"],
      offline: ["نرص صفين من ٧ أغطية ونسأل، وبعدها نزود صف تالت كامل ونسأل تاني.", "Lay 2 rows of 7 bottle caps and ask. Then add a whole third row and ask again."],
    },
    stories: [
      { op: '*', text: ["التوكتوك له {b} عجلات. {a} توكتوك ليهم كام عجلة؟", "A tuk-tuk has {b} wheels. How many wheels on {a}?"] },
      { op: '*', text: ["بنفطر {a} أيام، وكل يوم {b:bread}. أكلنا كام رغيف؟", "We eat {b:bread} a day for {a} days. How many loaves?"] },
      { op: '*', text: ["في المحطة {a:train}، وكل قطر {b:wagon}. كام عربية؟", "{a:train} have {b:wagon} each. How many wagons?"] },
      { op: '*', text: ["المثلث له {b} أضلاع. رسمنا {a} مثلثات، كام ضلع؟", "A triangle has {b} sides. How many sides on {a}?"] },
    ],
  },
  {
    id: 'm-3-5', gen: 'table', args: { way: 'double-threes' }, strategy: 'double-threes',
    numbers: [rule('*', [2, 10], 6), rule('*', 6, [2, 10])],
    types: ['choose-number', 'type-answer', 'missing-number', 'color-array', 'next-step', 'fix-mistake', 'word-problem', 'match-picture', 'hear-and-type'],
    mistakes: ['forgot-to-double', 'neighbour-fact', 'wrong-part'],
    parent: {
      goal: ["يعرف جدول ٦ في ٣ ثواني", "Know the 6 times table in 3 seconds"],
      idea: ["٦ توأم ٣: ٧ × ٦ = ٢١ + ٢١ = ٤٢", "6 is double 3: 7 × 6 = 21 + 21 = 42"],
      offline: ["نص كرتونة البيض فيها ٦. نسأل عن ٢ و٤ و٧ أنصاص كرتونة.", "Half an egg carton holds 6. Ask about 2, 4 and 7 half cartons."],
    },
    stories: [
      { op: '*', text: ["العلبة فيها {b:egg}. معانا {a} علب، كام بيضة؟", "A box holds {b:egg}. How many eggs in {a} boxes?"] },
      { op: '*', text: ["النملة لها {b} رجول. {a} نملات ليهم كام رجل؟", "An ant has {b} legs. How many legs on {a} ants?"] },
      { op: '*', text: ["الأسبوع فيه {b} أيام شغل في المحل. في {a} أسابيع كام يوم؟", "A shop opens {b} days a week. How many days in {a} weeks?"] },
      { op: '*', text: ["رصينا {a:table}، وعلى كل ترابيزة {b} كوبايات. كام كوباية؟", "We set {a:table} with {b} cups each. How many cups?"] },
    ],
  },
  {
    id: 'm-3-6', gen: 'six-five', strategy: 'five-and-one',
    numbers: [rule('*', [2, 10], 6)],
    types: ['fill-box', 'type-answer', 'choose-number', 'missing-number', 'next-step', 'fix-mistake', 'color-array', 'word-problem', 'true-false'],
    mistakes: ['wrong-group', 'wrong-part', 'neighbour-fact'],
    parent: {
      goal: ["يطلع جدول ٦ بسكة تانية: خمسة وكمان مرة", "Find the 6 times table another way: five and one more"],
      idea: ["٨ × ٦ = ٨ × ٥ + ٨ = ٤٠ + ٨ = ٤٨", "8 × 6 = 8 × 5 + 8 = 40 + 8 = 48"],
      offline: ["نرص ٥ كوبايات في كل واحدة ٨ مكرونات، وبعدين نضيف كوباية سادسة.", "Fill 5 cups with 8 pieces of pasta, then add a sixth cup and total them."],
    },
    stories: [
      { op: '*', text: ["الفلاح عنده {a} أقفاص، وفي كل قفص {b:bird}. كام عصفور؟", "A man has {a} cages with {b:bird} in each. How many birds?"] },
      { op: '*', text: ["في الفرن {a} صواني، وفي كل صينية {b:cookie}. كام بسكوتة؟", "The oven has {a} trays with {b:cookie} each. How many cookies?"] },
      { op: '*', text: ["فيه {a} أتوبيسات رحلة، وفي كل أتوبيس {b:team}. كام فريق؟", "{a} trip buses carry {b:team} each. How many teams?"] },
      { op: '*', text: ["المدرّسة وزعت على {a} ترابيزات {b:book} لكل واحدة. كام كتاب؟", "A teacher puts {b:book} on each of {a} tables. How many books?"] },
    ],
  },
  {
    id: 'm-3-7', gen: 'fast-table', strategy: 'fastest-road', targetMs: 3000,
    numbers: [rule('*', [3, 9], 3), rule('*', [3, 9], 4), rule('*', [3, 9], 6), rule('*', [3, 9], 8)],
    types: ['fastest-way', 'choose-number', 'type-answer', 'missing-number', 'true-false', 'compare', 'match-pairs', 'make-question', 'word-problem'],
    mistakes: ['longer-way', 'neighbour-fact', 'added-factors'],
    games: { apply: 'ticket-window' },
    parent: {
      goal: ["يختار أسرع سكة لأي حقيقة في ٣ و٤ و٦ و٨", "Pick the quickest way for any 3, 4, 6 or 8 fact"],
      idea: ["٩ × ٤ بالتوأم مرتين، و٦ × ٦ بالمربع", "9 × 4 by doubling twice, 6 × 6 as a square"],
      offline: ["وإحنا ماشيين نسأل حقيقة، وهو يقول جابها إزاي، مش الناتج بس.", "On a walk, ask one fact and have the child tell how they got it."],
    },
    stories: [
      { op: '*', text: ["في السوق {a} أقفاص، وفي كل قفص {b} كيزان درة. كام كوز؟", "The market has {a} crates of {b} corn cobs. How many cobs?"] },
      { op: '*', text: ["معانا {a} كروت قطر، وكل كارت {b:ticket}. كام تذكرة؟", "{a} rail cards give {b:ticket} each. How many tickets?"] },
      { op: '*', text: ["الصياد ملا {a} سلال، وفي كل سلة {b} سمكات. كام سمكة؟", "A fisher fills {a} baskets with {b} fish each. How many fish?"] },
      { op: '*', text: ["الخياطة ركبت {b} زراير في كل قميص، وخيطت {a} قمصان. كام زرار؟", "Each of {a} shirts gets {b} buttons. How many buttons?"] },
    ],
  },
]);
