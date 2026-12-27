/** Samalut: the column by one digit */
import { rule, stage } from './draft';

export default stage('m-7', { targetMs: null }, [
  {
    id: 'm-7-1', gen: 'box-to-column', strategy: 'box-to-column',
    numbers: [rule('*', [12, 49], [2, 4])],
    types: ['written', 'next-step', 'type-answer', 'choose-number', 'missing-number', 'word-problem', 'estimate', 'fix-mistake', 'between'],
    mistakes: ['forgot-carry', 'missing-parts', 'carried-first'],
    terms: ['partial-products', 'standard-algorithm', 'area-model'],
    parent: {
      goal: ["يكتب الصندوق على شكل عمود", "Write the box as a column"],
      idea: ["١٣ × ٤ = ٤٠ + ١٢ = ٥٢ هو نفسه العمود", "13 × 4 = 40 + 12 = 52 is the same as the column"],
      offline: ["على ورقة: يرسم صندوق ويكتب جنبه العمود، ويوصل كل حتة بمكانها بخط.", "On paper, draw the box beside the column and join each part to its place."],
    },
    stories: [
      { op: '*', text: ["العربية فيها {a:rider}، ومعانا {b:wagon}. كام راكب؟", "A wagon has {a:rider}. We have {b:wagon}. How many riders?"] },
      { op: '*', text: ["الطبق فيه {a:date}، وعملنا {b} أطباق. كام تمرة؟", "A plate has {a:date}. We make {b} plates. How many dates?"] },
      { op: '*', text: ["الفصل فيه {a:chair}، وعندنا {b} فصول. كام كرسي؟", "A room has {a:chair}. We have {b} rooms. How many chairs?"] },
      { op: '*', text: ["العلبة فيها {a} عود، واشترينا {b} علب. كام عود؟", "A box has {a} sticks. We buy {b} boxes. How many sticks?"] },
    ],
  },
  {
    id: 'm-7-2', gen: 'carry-once', strategy: 'carry-once',
    numbers: [rule('*', [13, 49], [2, 9])],
    types: ['written', 'fix-mistake', 'next-step', 'order-steps', 'type-answer', 'choose-number', 'missing-number', 'word-problem', 'build-number', 'missing-digit'],
    mistakes: ['forgot-carry', 'carried-first', 'neighbour-fact'],
    terms: ['carrying', 'standard-algorithm', 'place-value'],
    parent: {
      goal: ["يضرب بالعمود ويشيل العشرة صح", "Multiply in columns and carry correctly"],
      idea: ["٢٧ × ٣: ٧ × ٣ = ٢١، نكتب ١ ونشيل ٢ على العشرات", "27 × 3: 7 × 3 = 21, write 1 and carry 2 to the tens"],
      offline: ["بفلوس لعبة: ٣ كومات كل واحدة ٢٧. نبدل كل ١٠ آحاد بورقة عشرة.", "With play money, make 3 piles of 27 and swap every ten ones for a ten note."],
    },
    stories: [
      { op: '*', text: ["الأتوبيس بيشيل {a:child}، ورايحين {b} أتوبيسات. كام طفل؟", "A bus takes {a:child}. There are {b} buses. How many children?"] },
      { op: '*', text: ["الأرانب بتاكل كل يوم {a:carrot}. في {b} أيام كام جزرة؟", "The rabbits eat {a:carrot} a day. How many in {b} days?"] },
      { op: '*', text: ["الخياط بيخيط {a} زرار في اليوم. في {b} أيام كام زرار؟", "A tailor sews {a} buttons a day. How many in {b} days?"] },
      { op: '*', text: ["الحديقة فيها {b} أحواض، في كل حوض {a:flower}. كام وردة؟", "A park has {b} beds with {a:flower} each. How many flowers?"] },
    ],
  },
  {
    id: 'm-7-3', gen: 'carry-chain', strategy: 'carry-chain',
    numbers: [rule('*', [124, 389], [3, 9])],
    types: ['written', 'fix-mistake', 'order-steps', 'next-step', 'type-answer', 'choose-number', 'missing-number', 'word-problem', 'missing-digit', 'estimate'],
    mistakes: ['forgot-carry', 'off-by-hundred', 'neighbour-fact'],
    terms: ['carrying', 'standard-algorithm', 'hundreds'],
    parent: {
      goal: ["يضرب عدد من تلات خانات بحمل ورا حمل", "Multiply three digits with carry after carry"],
      idea: ["٢٤٧ × ٣ = ٧٤١: كل خانة نضربها وبعدها نزود اللي شلناه", "247 × 3 = 741: multiply each place, then add the carry"],
      offline: ["يشرح لنا خطوة خطوة وهو بيحل على ورقة، ويقول الشايل بصوت.", "Have the child teach you one sum on paper, saying each carry aloud."],
    },
    stories: [
      { op: '*', text: ["المطبعة بتطبع {a} ورقة في الساعة. في {b} ساعات كام ورقة؟", "A press prints {a} sheets an hour. How many in {b} hours?"] },
      { op: '*', text: ["القطر فيه {a:seat}، وبيعمل {b} رحلات مليانة. شال كام راكب؟", "A train has {a:seat} and makes {b} full trips. How many riders?"] },
      { op: '*', text: ["المخبز بيعمل {a:bread} في اليوم. في {b} أيام كام رغيف؟", "A bakery makes {a:bread} a day. How many in {b} days?"] },
      { op: '*', text: ["معانا {b} كراتين، في كل كرتونة {a} قلم. كام قلم؟", "We have {b} cartons of {a} pens each. How many pens?"] },
    ],
  },
  {
    id: 'm-7-4', gen: 'zero-middle', strategy: 'zero-holds-place',
    numbers: [rule('*', [102, 909], [2, 9])],
    types: ['written', 'fix-mistake', 'type-answer', 'choose-number', 'missing-number', 'between', 'estimate', 'next-step', 'missing-digit'],
    mistakes: ['skipped-zero', 'forgot-carry', 'lost-zero'],
    terms: ['zero', 'carrying', 'place-value'],
    parent: {
      goal: ["يضرب عدد فيه صفر في النص", "Multiply a number with a zero inside"],
      idea: ["٤٠٧ × ٦: ست مرات ولا حاجة = ولا حاجة، ومعاها اللي شلناه: ٢٬٤٤٢", "407 × 6: six times nothing is nothing, plus the carry: 2,442"],
      offline: ["بفلوس لعبة: ٤ ورقات مية و٧ جنيه ومفيش عشرات. نعمل منها ٦ كومات.", "Make 6 piles of four hundreds and seven ones, with no tens, and total them."],
    },
  },
  {
    id: 'm-7-5', gen: 'column-mul', strategy: 'long-column',
    numbers: [rule('*', [1012, 4999], [3, 9])],
    types: ['written', 'fix-mistake', 'type-answer', 'choose-number', 'missing-number', 'between', 'estimate', 'next-step', 'missing-digit'],
    mistakes: ['forgot-carry', 'skipped-zero', 'off-by-hundred'],
    terms: ['standard-algorithm', 'thousands', 'carrying'],
    parent: {
      goal: ["يضرب لحد أربع خانات في رقم", "Multiply up to four digits by one digit"],
      idea: ["٣٬٢٥٨ × ٤ = ١٣٬٠٣٢، نفس خطوات الأعداد الصغيرة", "3,258 × 4 = 13,032, the same steps as small numbers"],
      offline: ["ناخد رقم من فاتورة أو عداد ونضربه في ٣ مع بعض، وكل واحد مسؤول عن خانة.", "Take a number from a bill and triple it together, each doing one place."],
    },
  },
  {
    id: 'm-7-6', gen: 'column-mul', strategy: 'estimate-and-check',
    numbers: [rule('*', [24, 98], [3, 9])],
    types: ['word-problem', 'written', 'estimate', 'between', 'type-answer', 'choose-number', 'missing-number', 'next-step', 'fix-mistake'],
    mistakes: ['forgot-carry', 'carried-first', 'far-guess', 'wrong-operation'],
    terms: ['estimate', 'check', 'word-problem'],
    games: { apply: 'place-bank' },
    parent: {
      goal: ["يحل مسألة ويتأكد إن الناتج معقول", "Solve a story and check the answer makes sense"],
      idea: ["٦ أتوبيسات × ٤٨ راكب حوالي ٣٠٠، والناتج ٢٨٨ معقول", "6 buses of 48 is about 300, so 288 makes sense"],
      offline: ["قبل ما ندفع في المحل: يقدر الحساب، وبعدين نقارنه بالفاتورة.", "Before paying at a shop, let the child estimate, then compare with the bill."],
    },
    stories: [
      { op: '*', text: ["{b:bus}، وفي كل أتوبيس {a:rider}. كام راكب؟", "{b:bus} carry {a:rider} each. How many riders?"] },
      { op: '*', text: ["تذكرة القطر بـ {a:pound}، والعيلة {b} أفراد. ندفع كام؟", "A train ticket is {a:pound}. A family of {b} pays what?"] },
      { op: '*', text: ["الفلاح ملا {b} أقفاص، في كل قفص {a:orange}. كام برتقانة؟", "A farmer fills {b} crates with {a:orange} each. How many?"] },
      { op: '*', text: ["الرحلة محتاجة {a:sandwich} كل يوم لمدة {b} أيام. كام ساندوتش؟", "A camp needs {a:sandwich} a day for {b} days. How many?"] },
    ],
  },
]);
