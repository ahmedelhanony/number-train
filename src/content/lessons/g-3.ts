/** Bed one, 6 to 10. g-3-2 is the sample for every lesson about a number. */
import { rule, stage } from './draft';

export default stage('g-3', { terms: ['counting', 'number', 'digit'], youtube: { ar: ['kpOQRUzNY0k', 'RXulGwgojhI', 'CHIC8qsxhzo'] } }, [
  {
    id: 'g-3-2', gen: 'garden-number', args: { focus: 7, range: [0, 10] }, numbers: [rule('count', [4, 7])], strategy: 'five-and-more', buildsOn: ['g-2-6', 'g-3-1'],
    types: ['hear-pick', 'match-quantity', 'count-touch', 'complete-bed', 'quick-look', 'put-in-basket', 'hidden-part', 'trace-digit'],
    mistakes: ['stopped-early', 'look-alike', 'counted-twice'],
    parent: {
      goal: ['يعرف السبعة من أول نظرة: خمسة واتنين', 'Know seven at a glance: five and two'],
      idea: ['صف مليان فيه ٥، وتحته ٢، يبقوا ٧', 'A full row of 5 with 2 under it makes 7'],
      offline: ['نرصّ ٧ معالق على الترابيزة: ٥ في صف، وتحتهم ٢. نغمّض، والطفل يقولهم من غير ما يعدّ من الأول.', 'Lay 7 spoons on the table: 5 in a row and 2 below. Ask how many, without counting from one.'],
    },
  },
]);
