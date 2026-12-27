/** The garden gate: compare, match one to one, sort and continue a pattern, before any number is needed. */
import { rule, stage } from './draft';

export default stage('g-1', {}, [
  {
    id: 'g-1-1', gen: 'garden-early', strategy: 'look-alike-match', numbers: [rule('count', [2, 6])], youtube: {},
    types: ['sort', 'match-quantity', 'more-less', 'pattern'], mistakes: ['off-by-one', 'wrong-group-picked', 'lost-the-pattern', 'new-colour'], terms: ['same', 'compare'],
    parent: {
      goal: ['يشوف مين زي بعضه ومين مختلف', 'See which things are alike and which are different'],
      idea: ['نحط كل حاجة مع اللي شبهها: الأحمر مع الأحمر', 'Put each thing with its match: red with red'],
      offline: ['ونحن بنلم الغسيل، الطفل يحط الشرابات مع بعض والفوط مع بعض، ويقول ليه دي مع دي.', 'While folding laundry, let your child put socks together and towels together, and say why.'],
    },
  },
  {
    id: 'g-1-2', gen: 'garden-early', strategy: 'see-many', numbers: [rule('count', [1, 9])], args: { gap: [4, 7] },
    types: ['more-less', 'sort', 'match-quantity', 'quick-look'], mistakes: ['wrong-group-picked', 'off-by-one'], terms: ['more', 'fewer'], youtube: { ar: ['nQ-v9tX3kHc'] },
    parent: {
      goal: ['يعرف مين كتير ومين شوية من غير عد', 'Tell many from few without counting'],
      idea: ['كومة كبيرة قدام اتنين: الكتير باين', 'A big pile next to two: many is easy to see'],
      offline: ['طبق فيه فول سوداني كتير وطبق فيه حبتين. نسأل: فين الكتير؟ وبعدين نبدّل أماكنهم ونسأل تاني.', 'Fill one plate with many peanuts and one with two. Ask which has many, swap the plates, and ask again.'],
    },
  },
  {
    id: 'g-1-3', gen: 'garden-early', strategy: 'one-to-one', numbers: [rule('count', [1, 6])], args: { kinds: ['rabbit', 'carrot'], gap: [1, 1] },
    types: ['more-less', 'match-quantity', 'count-touch', 'sort'], mistakes: ['wrong-group-picked', 'not-equal', 'off-by-one', 'counted-twice'], terms: ['same', 'more'], youtube: {},
    parent: {
      goal: ['يدّي كل واحد حاجة واحدة بس', 'Give each one exactly one thing'],
      idea: ['كل أرنب له جزرة، ونشوف فيه حد فضل من غير ولا لأ', 'Each rabbit gets a carrot, then see who is left without'],
      offline: ['الطفل يحط معلقة واحدة قدام كل طبق على السفرة. لو فيه طبق من غير معلقة، يلاقيه.', 'Ask your child to put one spoon by each plate at dinner, then find any plate with no spoon.'],
    },
  },
  {
    id: 'g-1-4', gen: 'garden-early', strategy: 'pair-up', numbers: [rule('count', [2, 6])], args: { gap: [1, 2] }, stops: 3,
    types: ['more-less', 'match-quantity', 'sort', 'count-touch'], mistakes: ['wrong-group-picked', 'not-equal', 'off-by-one'], terms: ['more', 'fewer', 'same'], youtube: { ar: ['nQ-v9tX3kHc'] },
    parent: {
      goal: ['يقول أكتر أو أقل أو قد بعض من غير عد', 'Say more, fewer or the same without counting'],
      idea: ['صف طويل ومتباعد ممكن يبقى أقل: نوصّل واحد بواحد', 'A long spread row can still have fewer: match one to one'],
      offline: ['نرص أزرار في صفين، ونفرّد الصف الأقل عشان يبان أطول. الطفل يوصّل زرار بزرار ويشوف مين فضل.', 'Make two rows of buttons and spread the smaller one wider. Your child pairs them to see which has extra.'],
    },
  },
  {
    id: 'g-1-5', gen: 'garden-early', strategy: 'quick-three', numbers: [rule('count', [1, 3])],
    types: ['quick-look', 'hear-pick', 'match-quantity', 'put-in-basket'], mistakes: ['off-by-one', 'stopped-early', 'counted-twice'], terms: ['number', 'counting'], youtube: {},
    parent: {
      goal: ['يعرف واحد واتنين وتلاتة من أول نظرة', 'Know one, two and three at a glance'],
      idea: ['نشوف تلاتة ونقول «تلاتة» من غير ما نعدّ', 'See three and say three without counting'],
      offline: ['نخبّي حبة أو اتنين أو تلات حبات فول في إيدينا، نفتحها لحظة ونقفلها، والطفل يقول شاف كام.', 'Hold one, two or three beans in your hand, open it for a moment, and ask how many.'],
    },
  },
  {
    id: 'g-1-6', gen: 'garden-early', strategy: 'say-the-pattern', numbers: [rule('count', [2, 5])], stops: 3,
    types: ['pattern', 'sort', 'more-less', 'match-quantity'], mistakes: ['lost-the-pattern', 'new-colour', 'wrong-group-picked', 'off-by-one'], terms: ['pattern', 'order'], youtube: {},
    parent: {
      goal: ['يكمّل ترتيب بيتكرر، ويعرف الأول والآخر', 'Continue a repeating pattern and know first and last'],
      idea: ['أحمر، أصفر، أحمر، يبقى اللي جاي أصفر', 'Red, yellow, red, so yellow comes next'],
      offline: ['نرصّ معلقة وشوكة، معلقة وشوكة، والطفل يكمّل الصف ويشاور على أول واحدة وآخر واحدة.', 'Lay spoon, fork, spoon, fork. Your child continues the row and points to the first and the last.'],
    },
  },
]);
