/** Maghagha: knowing the tables and using them */
import { rule, stage } from './draft';

export default stage('m-5', { targetMs: 3000, terms: ['times-table', 'factor', 'multiple'] }, [
  {
    id: 'm-5-1', gen: 'any-fact', strategy: 'table-map',
    numbers: [rule('*', [2, 10], [2, 10])],
    types: ['choose-number', 'type-answer', 'missing-number', 'color-array', 'fact-family', 'flash', 'word-problem', 'hear-and-type'],
    mistakes: ['neighbour-fact', 'wrong-operation', 'a-few-off'],
    parent: {
      goal: ["يعرف الحقايق اللي ثابتة واللي لسه", "Know which facts are solid and which are not yet"],
      idea: ["خريطة ١٠٠ خانة، نصها مرآة للنص التاني، فالباقي قليل", "A map of 100 facts, half of them mirror twins, so little is left"],
      offline: ["نكتب على ورقة الحقايق اللي لسه بتاخد وقت، ونشطب واحدة كل ما تثبت.", "List the slow facts on paper. Cross one off each time it sticks."],
    },
    stories: [
      { op: '*', text: ["في المحطة {a:platform}، وعلى كل رصيف {b:ticket} للبيع. كام تذكرة؟", "{a:platform} sell {b:ticket} each. How many tickets?"] },
      { op: '*', text: ["معانا {a:bag}، وفي كل شنطة {b:shell}. كام صدفة؟", "{a:bag} hold {b:shell} each. How many shells?"] },
      { op: '*', text: ["الفلاحة عندها {a} عشش، وفي كل عشة {b:duck}. كام بطة؟", "A farmer has {a} pens with {b:duck} in each. How many ducks?"] },
      { op: '*', text: ["في المكتبة {a} ترابيزات، وحوالين كل ترابيزة {b:seat}. كام كرسي؟", "A library has {a} tables with {b:seat} each. How many seats?"] },
    ],
  },
  {
    id: 'm-5-2', gen: 'any-fact', strategy: 'quick-recall',
    numbers: [rule('*', [2, 10], [2, 10])],
    types: ['type-answer', 'choose-number', 'missing-number', 'hear-and-type', 'true-false', 'compare', 'flash', 'match-pairs'],
    mistakes: ['neighbour-fact', 'a-few-off', 'wrong-operation'],
    games: { speed: 'table-tower' },
    parent: {
      goal: ["يقول أي حقيقة في ٣ ثواني", "Say any fact within 3 seconds"],
      idea: ["السرعة بتيجي من جولات قصيرة على الحقايق البطيئة بس", "Speed comes from short rounds on the slow facts only"],
      offline: ["دقيقتين وإحنا مستنيين: نقول ٥ حقايق من الصعبة عليه بس، من غير ساعة.", "While waiting, ask just five of the facts he finds hard, with no clock."],
    },
  },
  {
    id: 'm-5-3', gen: 'missing-factor', strategy: 'backwards',
    numbers: [rule('*', [2, 10], [2, 10])],
    types: ['type-answer', 'choose-number', 'missing-number', 'word-problem', 'true-false', 'fact-family', 'color-array', 'next-step'],
    mistakes: ['wrong-operation', 'neighbour-fact', 'copied-number'],
    parent: {
      goal: ["يلاقي العدد الناقص في الضرب", "Find the missing number in a product"],
      idea: ["؟ × ٧ = ٤٢: نفكر ٧ في كام يعمل ٤٢، يبقى ٦", "? × 7 = 42: think 7 times what makes 42, so 6"],
      offline: ["نخبي عملات تحت كوبايات قد بعض ونقول المجموع، وهو يخمن كل كوباية فيها كام.", "Hide coins equally under cups, say the total, and let the child work out each cup."],
    },
    stories: [
      { op: '*', text: ["معانا {a:flower}، وكل فازة بتاخد {b}. محتاجين كام فازة؟", "We have {a:flower}. Each vase takes {b}. How many vases?"] },
      { op: '*', text: ["{a:child} هيركبوا مراكيب، وكل مركب بتشيل {b}. كام مركب؟", "{a:child} ride boats holding {b}. How many boats?"] },
      { op: '*', text: ["البقال رص {a:box} في رفوف، كل رف {b}. ملا كام رف؟", "A grocer puts {a:box} on shelves, {b} each. How many shelves?"] },
      { op: '*', text: ["معانا {a:pound}، وبنحوش {b} كل أسبوع. حوشناهم في كام أسبوع؟", "We saved {a:pound}, {b} each week. How many weeks?"] },
    ],
  },
  {
    id: 'm-5-4', gen: 'multiples', strategy: 'multiple-stops',
    numbers: [rule('*', [3, 10], [2, 9])],
    types: ['number-pattern', 'type-answer', 'choose-number', 'missing-number', 'number-line', 'next-step', 'true-false', 'compare', 'word-problem'],
    mistakes: ['factor-multiple', 'late-stop', 'neighbour-fact', 'added-factors'],
    parent: {
      goal: ["يقول مضاعفات أي عدد ويلاقي أول محطة مشتركة", "List multiples and find the first shared one"],
      idea: ["مضاعفات ٤: ٤، ٨، ١٢. ومضاعفات ٦: ٦، ١٢. أول مشتركة ١٢", "4: 4, 8, 12. 6: 6, 12. The first shared one is 12"],
      offline: ["واحد يصقف كل ٣ عدات وواحد كل ٤، ونشوف أول عدة يصقفوا فيها سوا.", "One claps every 3 counts, one every 4. Find the first count they clap together."],
    },
    stories: [
      { op: '*', text: ["القطر بيقف كل {b:meter}. المحطة رقم {a} على بعد كام متر؟", "A train stops every {b:meter}. How far is stop number {a}?"] },
      { op: '*', text: ["الأتوبيس بيعدي كل {b} دقايق. بعد {a} مرات كام دقيقة؟", "A bus passes every {b} minutes. How many minutes after {a} passes?"] },
      { op: '*', text: ["بنسقي الزرع كل {b} أيام. السقية رقم {a} يوم كام؟", "We water every {b} days. On which day is watering {a}?"] },
      { op: '*', text: ["النحلة بتزور {b:flower} في كل طلعة. في {a} طلعات كام وردة؟", "A bee visits {b:flower} each trip. How many in {a} trips?"] },
    ],
  },
  {
    id: 'm-5-5', gen: 'factors', strategy: 'factor-doors',
    numbers: [rule('*', [2, 10], [2, 10])],
    types: ['make-question', 'missing-number', 'fix-mistake', 'choose-number', 'type-answer', 'true-false', 'fact-family', 'match-pairs', 'word-problem'],
    mistakes: ['factor-multiple', 'lost-one-self', 'neighbour-fact'],
    parent: {
      goal: ["يلاقي كل عوامل العدد", "Find every factor of a number"],
      idea: ["٢٤ = ١ × ٢٤ = ٢ × ١٢ = ٣ × ٨ = ٤ × ٦", "24 = 1 × 24 = 2 × 12 = 3 × 8 = 4 × 6"],
      offline: ["ناخد ١٢ حبة فول ونحاول نرصهم صفوف قد بعض بكل الطرق الممكنة.", "Take 12 beans and try to set them in equal rows in every possible way."],
    },
    stories: [
      { op: '*', text: ["رصينا الكراسي {a} صفوف، كل صف {b:chair}. كام كرسي؟", "We set {a} rows of {b:chair}. How many chairs?"] },
      { op: '*', text: ["الخباز رص {a} صفوف عيش، في كل صف {b:bread}. كام رغيف؟", "A baker lays {a} rows of {b:bread}. How many loaves?"] },
      { op: '*', text: ["البنات عملوا {a:team}، في كل فريق {b}. كام بنت؟", "There are {a:team} of {b}. How many players?"] },
      { op: '*', text: ["ألبوم الصور فيه {a} صفحات، في كل صفحة {b} صور. كام صورة؟", "An album has {a} pages of {b} photos. How many photos?"] },
    ],
  },
  {
    id: 'm-5-6', gen: 'primes', strategy: 'two-doors', terms: ['prime-number', 'factor'],
    numbers: [rule('*', [2, 7], [2, 7])],
    types: ['choose-number', 'type-answer', 'missing-number', 'make-question', 'fix-mistake', 'true-false', 'match-pairs', 'word-problem'],
    mistakes: ['lost-one-self', 'factor-multiple', 'off-by-one'],
    parent: {
      goal: ["يعرف العدد الأولي: ليه بابين بس", "Know a prime number has only two doors"],
      idea: ["٧ له بابين: ١ و٧. لكن ٩ له تلاتة: ١ و٣ و٩", "7 has two factors, 1 and 7. But 9 has three: 1, 3, 9"],
      offline: ["٧ أزرار مش هيترصوا غير صف واحد. نجرب ٨ و٩ ونقارن.", "7 buttons only make one straight row. Try 8 and 9 and compare."],
    },
    stories: [
      { op: '*', text: ["معانا {a:bag}، وفي كل شنطة {b:date}. كام تمرة؟", "{a:bag} hold {b:date} each. How many dates?"] },
      { op: '*', text: ["الجنايني زرع {a} صفوف، كل صف {b:flower}. كام وردة؟", "A gardener plants {a} rows of {b:flower}. How many flowers?"] },
      { op: '*', text: ["فيه {a:boat}، وفي كل مركب {b:rider}. كام راكب؟", "{a:boat} carry {b:rider} each. How many riders?"] },
      { op: '*', text: ["عندنا {a:carton}، في كل كرتونة {b:box}. كام علبة؟", "{a:carton} hold {b:box} each. How many boxes?"] },
    ],
  },
  {
    id: 'm-5-7', gen: 'three-numbers', strategy: 'easy-pair', targetMs: 10000,
    numbers: [rule('*', [2, 9], [2, 9])],
    types: ['fastest-way', 'choose-number', 'type-answer', 'missing-number', 'next-step', 'fix-mistake', 'true-false', 'compare', 'match-pairs', 'word-problem'],
    mistakes: ['stopped-early', 'added-factors', 'off-by-ten', 'neighbour-fact'],
    games: { apply: 'ticket-window' },
    parent: {
      goal: ["يضرب تلات أعداد ويبدأ بالزوج السهل", "Multiply three numbers, easy pair first"],
      idea: ["٢ × ٧ × ٥ = ١٠ × ٧ = ٧٠", "2 × 7 × 5 = 10 × 7 = 70"],
      offline: ["نقول تلات أعداد فيهم ٢ و٥، وهو يدور على الاتنين اللي يعملوا عشرة.", "Say three numbers including 2 and 5. The child hunts the pair that makes ten."],
    },
    stories: [
      { op: '*', text: ["معانا {a:carton}، في كل كرتونة {b:box}، وفي كل علبة {c} أقلام. كام قلم؟", "{a:carton} hold {b:box}, each with {c} pens. How many pens?"] },
      { op: '*', text: ["القطر فيه {a:wagon}، في كل عربية {b} صفوف، وكل صف {c:seat}. كام كرسي؟", "{a:wagon} have {b} rows of {c:seat}. How many seats?"] },
      { op: '*', text: ["فيه {a:shelf}، على كل رف {b:bag}، وفي كل شنطة {c} برتقانات. كام برتقانة؟", "{a:shelf} hold {b:bag} of {c} oranges. How many oranges?"] },
      { op: '*', text: ["المدرسة فيها {a} أدوار، في كل دور {b} فصول، وكل فصل {c} شبابيك. كام شباك؟", "{a} floors, {b} rooms each, {c} windows each. How many windows?"] },
    ],
  },
  {
    id: 'm-5-8', gen: 'times-as-many', strategy: 'times-as-many', terms: ['times-as-many', 'bar-model', 'two-step-problem'], targetMs: null,
    numbers: [rule('*', [2, 5], [2, 9]), rule('+', [2, 9], [2, 9])],
    types: ['word-problem', 'choose-number', 'type-answer', 'missing-number', 'true-false', 'next-step', 'which-first', 'build-bar'],
    mistakes: ['stopped-early', 'added-factors', 'times-for-more', 'left-to-right'],
    parent: {
      goal: ["يحل مسألة «قد كام مرة» من خطوتين", "Solve two-step times-as-many problems"],
      idea: ["٤ أضعاف ٦ يبقى ٢٤، وزيادة عليهم ٥ يبقوا ٢٩", "4 times 6 is 24, and 5 more makes 29"],
      offline: ["نحكي: أخوك معاه ٣ أضعاف معالقك وواحدة زيادة. يبنيها بالمعالق.", "Tell a tale: your brother has 3 times your spoons and one more. Build it."],
    },
    stories: [
      { op: '-', text: ["معانا {b:pound}، وماما معاها {a} أضعافهم، وجدتي ادتها {c} زيادة. بقى مع ماما كام؟", "We have {b:pound}. Mom has {a} times as many, then gets {c} more. How many now?"] },
      { op: '-', text: ["الفلاح جمع {b:apple} الصبح، والعصر {a} أضعافهم، ولقى {c} كمان. العصر بقى معاه كام؟", "Morning: {b:apple}. Afternoon: {a} times that, plus {c}. How many in the afternoon?"] },
      { op: '*', text: ["أخويا معاه {b:coin}، وأنا معايا {a} أضعافهم. معايا كام عملة؟", "My brother has {b:coin}. I have {a} times as many. How many do I have?"] },
      { op: '+', text: ["في الحوض {a:flower}، والحوض التاني فيه {b} زيادة. التاني فيه كام؟", "One bed has {a:flower}. The other has {b} more. How many are in it?"], parts: [['الحوض الأول', 'first bed'], ['الزيادة', 'more']] },
    ],
  },
]);
