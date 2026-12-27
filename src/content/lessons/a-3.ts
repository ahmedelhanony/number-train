/** Kafr El Dawwar: adding to 20. a-3-3 is the sample every train lesson can follow. */
import { rule, stage } from './draft';

export default stage('a-3', { targetMs: 3000, terms: ['make-ten', 'sum', 'altogether'] }, [
  {
    id: 'a-3-3', gen: 'make-ten', numbers: [rule('+', 8, [3, 9])], buildsOn: ['a-1-4', 'a-3-1'],
    types: ['choose-number', 'match-picture', 'type-answer', 'missing-number', 'hear-and-type', 'next-step', 'fix-mistake', 'word-problem'],
    mistakes: ['forgot-to-take-off', 'count-all'], youtube: { ar: ['G06IQR_vRko', '6yXInG7Z3_A'] },
    parent: {
      goal: ['يجمع ٨ مع أي رقم في ٣ ثواني', 'Add 8 to any number in 3 seconds'],
      idea: ['نكمّل العشرة الأول: ٨ + ٥ = ١٠ + ٣', 'Make ten first: 8 + 5 = 10 + 3'],
      offline: ['٨ معالق على ناحية و٥ على ناحية. ننقل معالق لحد ما الناحية الأولى تبقى عشرة، ونقول المجموع.', 'Put 8 spoons on one side and 5 on the other. Move spoons until one side has ten, then say the total.'],
    },
    stories: [
      { op: '+', text: ['في العربية {a:rider}، وعلى الرصيف {b:rider}. هيبقوا كام راكب كلهم؟', '{a:rider} sit in the wagon, and {b} wait on the platform. How many altogether?'], parts: [['في العربية', 'in the wagon'], ['على الرصيف', 'on the platform']] },
      { op: '+', text: ['اشترينا {a:egg} من السوق، وتيتة بعتت لنا {b} كمان. معانا كام بيضة دلوقتي؟', 'We bought {a:egg} at the market, and Grandma sent {b} more. How many eggs do we have now?'], parts: [['من السوق', 'from the market'], ['من تيتة', 'from Grandma']] },
      { op: '+', text: ['لمّينا {a:shell} الصبح، ولمّينا {b} العصر. معانا كام صدفة كلهم؟', 'We found {a:shell} in the morning and {b} later. How many shells altogether?'], parts: [['الصبح', 'in the morning'], ['العصر', 'later']] },
      { op: '+', text: ['على الرف {a:book}، والمدرّسة حطت جنبهم {b}. بقى على الرف كام كتاب؟', 'There are {a:book} on the shelf, and the teacher adds {b}. How many books are there now?'], parts: [['على الرف', 'on the shelf'], ['كتب جديدة', 'new books']] },
    ],
  },
]);
