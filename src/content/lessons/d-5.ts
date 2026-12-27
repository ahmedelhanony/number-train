/** Sohag: long division by one digit. d-5-3 is the sample for lessons that are written cell by cell. */
import { rule, stage } from './draft';

export default stage('d-5', { targetMs: null, terms: ['long-division', 'regrouping', 'quotient', 'divisor'], youtube: { ar: ['GmQelkgFwl8', 'Hw7LtU7z1B0', '-edXWOuS7Jc'], en: ['LGqBQrUYua4', 'up_xKZ6GeUg', 'KFzcwWTEDDI'] } }, [
  {
    id: 'd-5-3', gen: 'long-division', numbers: [rule('/', [42, 98], [3, 6], [12, 32], { carry: 'required' })], strategy: 'break-wagon', buildsOn: ['d-5-2', 'd-4-4'],
    types: ['written', 'fix-mistake', 'next-step', 'order-steps', 'choose-number', 'type-answer', 'missing-number', 'word-problem'], mistakes: ['lost-leftover', 'digit-too-small', 'digit-too-big'],
    parent: {
      goal: ['يقسم عدد من خانتين لما تفضل عشرة: ٧٢ ÷ ٣ = ٢٤', 'Divide a two-digit number when a ten is left over: 72 ÷ 3 = 24'],
      idea: ['العشرة اللي فضلت نفكها ١٠، ونضمها على الآحاد، ونكمّل توزيع', 'Open the leftover ten into 10 ones, join them with the ones, and keep sharing'],
      offline: ['٥ عشرات جنيه و٢ جنيه على ٤ أطباق. نوزّع العشرات الأول، واللي تفضل نفكها جنيهات ونكمّل.', 'Share five 10-pound notes and 2 pounds on 4 plates. Share the tens first, change the last one, and go on.'],
    },
    stories: [
      { op: '/', text: ['في قطر سوهاج {a:rider}، هيتوزّعوا بالتساوي على {b:town}. نصيب كل بلد كام راكب؟', '{a:rider} are shared equally among {b:town}. How many riders does each town get?'] },
      { op: '/', text: ['فلاح جمع {a:orange}، ورصّهم في {b:crate} قد بعض. في كل قفص كام برتقانة؟', 'A farmer packs {a:orange} equally into {b:crate}. How many oranges are in each crate?'] },
      { op: '/', text: ['وصل المدرسة {a:book}، وهنرصّهم على {b:shelf} قد بعض. على كل رف كام كتاب؟', 'School got {a:book} for {b:shelf}, the same number on each. How many go on each shelf?'] },
      { op: '/', text: ['{a:student} رايحين الأقصر في {b:bus}، وفي كل أتوبيس نفس العدد. في كل أتوبيس كام تلميذ؟', '{a:student} ride to Luxor in {b:bus}, the same number in each. How many are in each bus?'] },
    ],
  },
]);
