/** One generated question per lesson of a-7 to a-12. ?set=a-7,a-8 */
import '../src/ui/tokens.css';
import { createRoot } from 'react-dom/client';
import { register } from '../src/content';
import a7 from '../src/content/lessons/a-7';
import a8 from '../src/content/lessons/a-8';
import a9 from '../src/content/lessons/a-9';
import a10 from '../src/content/lessons/a-10';
import a11 from '../src/content/lessons/a-11';
import a12 from '../src/content/lessons/a-12';
import { generateQuestion } from '../src/engine/generators';
import { makeRng } from '../src/engine';
import { QuestionStage } from '../src/ui/widgets';

const all = [a7, a8, a9, a10, a11, a12].flat();
register(all);
const set = (new URLSearchParams(location.search).get('set') ?? 'a-7').split(',');
const list = all.filter((l) => set.includes(l.stage)).map((l, i) => {
  const type = l.questionTypes[i % l.questionTypes.length]!;
  return generateQuestion({ lesson: l, type, level: 3, rng: makeRng(i + 5), gender: 'm' });
});
createRoot(document.getElementById('root')!).render(<div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 375px)', gap: 14, padding: 14, background: '#CBD9DF' }}>{list.map((q) => (
  <figure key={q.id} style={{ margin: 0 }}><figcaption dir="ltr" style={{ font: '600 15px monospace' }}>{q.type} {q.lessonId}</figcaption>
    <div data-world="train" style={{ width: 375, height: 495, padding: '0 12px', background: 'var(--ground)', overflow: 'hidden' }}>
      <QuestionStage question={q} picture="visible" hint={0} busy={false} result={null} pace={0.4} round={1} rounds={8} lang="ar" digits="arab" gender="m" motion={false} onTouch={() => {}} onAnswer={() => {}} />
    </div></figure>))}</div>);
