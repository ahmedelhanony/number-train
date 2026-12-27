/** Qalyub: numbers up to the billions. */
import { rule, stage } from './draft';

const H4 = ['4307', '4370', '4037', '3407', '7430', '3471', '1701', '9779', '6901', '9313', '1604', '8104', '2104', '2486', '1908', '4657', '7409', '4622', '3101', '7867', '9808', '6054', '2608', '7101', '9904', '1976', '9103', '6146', '8404', '5911', '3905', '2341', '9604', '6627', '5707'];
const H6 = ['245300', '245030', '254300', '205300', '425300', '25400', '272000', '259000', '542000', '97500', '83100', '456000', '723000', '708000', '172000', '45300', '830000', '17900', '778000', '398000', '801000', '123000', '472000', '90000', '74700', '38600', '235000', '62100', '620000', '31800', '521000', '243000', '676000', '840000', '476000'];
const H7 = ['7346820', '7346000', '7000820', '2005000', '2500000', '2050000', '1000000', '3200000', '3020000', '7005000', '4005000', '8450000', '5020000', '3300600', '6450600', '6005600', '9450600', '1300600', '9300007', '7300000', '8300000', '4000000', '8005000', '6450000', '2000600', '3450000', '2005600', '7005600', '5020600', '6300000', '2300007', '8300007', '6020007', '4450007'];
const HB = ['1200000000', '1020000000', '1002000000', '2500000000', '12000000000', '120000000000', '999000000000', '45000000', '450000000', '405000000', '98050000000', '83000000000', '90050000000', '67050000000', '22050000000', '99002000000', '69050000000', '82002000000', '79002000000', '31300000000', '95002000000', '26300000000', '46000000000', '4050000000', '61050000000', '25050000000', '58050000000', '47000000000', '29000000000', '30300000000', '26050000000', '27300000000', '80000000000', '62050000000', '85000000000', '50002000000', '62002000000', '56050000000', '12300000000'];

export default stage('a-11', { targetMs: 10000, terms: ['thousands', 'place-value'], youtube: { ar: ['S4YFLONO6U0'] } }, [
  {
    id: 'a-11-1', gen: 'fill-whole', args: { unit: 100 }, targetMs: 5000, numbers: [rule('+', [100, 900], [100, 900], 1000)], games: { apply: 'place-bank' },
    types: ['choose-number', 'type-answer', 'missing-number', 'build-number', 'number-line', 'number-pattern', 'true-false'], mistakes: ['off-by-ten', 'lost-zero'], terms: ['thousands', 'hundreds'],
    parent: {
      goal: ['يعرف إن الألف عشر مئات', 'Know that one thousand is ten hundreds'],
      idea: ['عشر قطارات بمية يعملوا محطة بألف', 'Ten trains of a hundred fill one station of a thousand'],
      offline: ['نعد ورق بمية لحد ١٠ ورقات. معانا كام؟ ولو معانا ٧، ناقصنا كام؟', 'Count paper 100 notes to ten. With 7 notes, how much is missing?'],
    },
  },
  {
    id: 'a-11-2', gen: 'number', args: { main: 'hear-big' }, strategy: 'read-thousands', numbers: [rule('place', [1000, 9999])], heard: H4, games: { apply: 'place-bank' },
    types: ['hear-big', 'read-big', 'build-number', 'type-answer', 'choose-number', 'order', 'compare'], mistakes: ['lost-zero', 'extra-zero', 'swapped-places'], terms: ['thousands', 'place-value'],
    parent: {
      goal: ['يقرا ويكتب لحد ٩٬٩٩٩', 'Read and write numbers up to 9,999'],
      idea: ['٤٬٣٠٧: أربع تلاف، وتلتمية، وسبعة', '4,307 is four thousand, three hundred, seven'],
      offline: ['ندوّر على سنة على عملة أو ورقة، ونقراها بالآلاف.', 'Find a year on a coin or paper and read it as a number.'],
    },
  },
  {
    id: 'a-11-3', gen: 'number', args: { main: 'hear-big' }, strategy: 'read-groups', numbers: [rule('place', [10000, 999999])], heard: H6, games: { apply: 'place-bank' },
    types: ['hear-big', 'read-big', 'build-number', 'type-answer', 'choose-number', 'order', 'number-line'], mistakes: ['lost-zero', 'extra-zero', 'swapped-places'], terms: ['thousands', 'place-value'],
    parent: {
      goal: ['يقرا عشرات ومئات الآلاف', 'Read ten thousands and hundred thousands'],
      idea: ['نقرا المجموعة اللي قبل الفاصلة ونقول «ألف»، وبعدها الباقي', 'Read the group before the comma, say thousand, then read the rest'],
      offline: ['ندوّر على سعر عربية أو شقة في إعلان ونقراه سوا.', 'Find a car or flat price in an ad and read it together.'],
    },
  },
  {
    id: 'a-11-4', gen: 'number', args: { main: 'hear-big' }, strategy: 'read-millions', numbers: [rule('place', [1000000, 9999999])], heard: H7, games: { apply: 'place-bank' },
    types: ['hear-big', 'read-big', 'build-number', 'type-answer', 'choose-number', 'order', 'number-line'], mistakes: ['extra-zero', 'lost-zero', 'swapped-places'], terms: ['million', 'place-value'],
    parent: {
      goal: ['يقرا ويكتب الملايين', 'Read and write millions'],
      idea: ['كل مجموعة تلات كراسي، والفاضي يقعد فيه صفر', 'Every group has three seats, and an empty seat holds a zero'],
      offline: ['نرسم ٣ كراسي لكل مجموعة ونكتب «اتنين مليون وخمس تلاف».', 'Draw three seats per group and write two million five thousand.'],
    },
  },
  {
    id: 'a-11-5', gen: 'number', args: { main: 'hear-big' }, strategy: 'read-any', numbers: [rule('place', [10000000, 999000000000])], heard: HB, games: { apply: 'place-bank' },
    types: ['hear-big', 'read-big', 'type-answer', 'choose-number', 'order', 'number-line'], mistakes: ['extra-zero', 'lost-zero', 'swapped-places'], terms: ['billion', 'million', 'place-value'],
    parent: {
      goal: ['يقرا أي عدد لحد المليارات', 'Read any number up to the billions'],
      idea: ['نقرا مجموعة مجموعة: مليار، ومليون، وألف، والباقي', 'Read group by group: billion, million, thousand, then the rest'],
      offline: ['ندوّر على عدد كبير في الأخبار، زي عدد السكان، ونقراه.', 'Find a big number in the news, like a population, and read it.'],
    },
  },
  {
    id: 'a-11-6', gen: 'ten-times', strategy: 'ten-times', numbers: [rule('*', [2, 9000], 10)], games: { apply: 'place-bank' },
    types: ['choose-number', 'type-answer', 'missing-number', 'true-false', 'build-number', 'compare', 'order'], mistakes: ['lost-zero', 'extra-zero'], terms: ['place-value', 'thousands'],
    parent: {
      goal: ['يعرف إن كل خانة عشر مرات اللي قبلها', 'Know each place is ten times the one before'],
      idea: ['الـ ٥ في ٥٬٠٠٠ بعشر أمثال الـ ٥ في ٥٠٠', 'The 5 in 5,000 is ten times the 5 in 500'],
      offline: ['عملة بجنيه، وعشرة، ومية على ورق. كام من دي تعمل اللي بعدها؟', 'With 1, 10 and 100 notes, ask how many of one make the next.'],
    },
  },
  {
    id: 'a-11-7', gen: 'two-numbers', strategy: 'count-digits', numbers: [rule('place', [1000, 999999])], games: { apply: 'place-bank' },
    types: ['compare', 'order', 'true-false', 'choose-number', 'type-answer', 'build-number'], mistakes: ['wrong-side', 'swapped-places'], terms: ['compare', 'greater-than', 'less-than'],
    parent: {
      goal: ['يقارن ويرتّب الأعداد الكبيرة', 'Compare and order big numbers'],
      idea: ['عدد الخانات الأول: ١٠٢٬٠٠٠ أكبر من ٩٨٬٧٠٠', 'Count the digits first: 102,000 beats 98,700'],
      offline: ['أسعار ٣ أجهزة من إعلان، ونرتّبها من الأرخص.', 'Order three prices from an ad, cheapest first.'],
    },
  },
  {
    id: 'a-11-8', gen: 'rounding', args: { to: [1000, 10000, 100000, 1000000] }, strategy: 'any-place', numbers: [rule('place', [1100, 9999999])], games: { apply: 'place-bank' },
    types: ['round', 'choose-number', 'type-answer', 'number-line', 'order', 'compare', 'build-number'], mistakes: ['far-station', 'copied-number', 'wrong-place'], terms: ['rounding', 'estimate', 'million'],
    parent: {
      goal: ['يقرّب لأي خانة', 'Round to any place'],
      idea: ['٢٬٧٤٨٬٠٠٠ حوالي ٢٬٧٠٠٬٠٠٠، وحوالي ٣ مليون', '2,748,000 is about 2,700,000, or about 3 million'],
      offline: ['عدد سكان أو سعر كبير: نقوله «حوالي» بطريقتين.', 'Take a big price or population and say it two rough ways.'],
    },
  },
  {
    id: 'a-11-9', gen: 'count-from', strategy: 'roll-over', numbers: [rule('place', [9996, 10003]), rule('place', [99996, 100003]), rule('place', [999996, 1000003]), rule('place', [3200, 58900])], games: { apply: 'place-bank' },
    types: ['number-pattern', 'type-answer', 'choose-number', 'build-number', 'order', 'compare', 'number-line'], mistakes: ['counted-by-one', 'jumped-twice'], terms: ['counting', 'thousands'],
    parent: {
      goal: ['يعد من أي رقم بواحد وبألف', 'Count on from any number by ones and thousands'],
      idea: ['بعد ٩٩٬٩٩٩ على طول ١٠٠٬٠٠٠: كل الخانات بتتقلب', 'Right after 99,999 comes 100,000: all the places turn over'],
      offline: ['نعد بالآلاف من ٨ آلاف لحد ١٥ ألف واحنا بنلعب بالكورة.', 'Toss a ball and count by thousands from 8,000 to 15,000.'],
    },
  },
]);
