/** Contact sheet of the garden: one real question per lesson. ?stages=g-1,g-2&variant=ar-arab&seed=3 */
import '../src/ui/tokens.css';
import { createRoot } from 'react-dom/client';
import type { Digits, Lang, Lesson } from '../src/types';
import { generateQuestion } from '../src/engine/generators';
import { levelsOf } from '../src/engine/generators/kit-levels';
import { makeRng } from '../src/engine';
import { QuestionStage } from '../src/ui/widgets';

const P = new URLSearchParams(location.search), [lang, digits] = (P.get('variant') ?? 'ar-arab').split('-') as [Lang, Digits], seed = Number(P.get('seed') ?? 3);
document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
const files = import.meta.glob<{ default: Lesson[] }>('../src/content/lessons/g-*.ts', { eager: true });
const stages = (P.get('stages') ?? 'g-1').split(','), only = P.get('only')?.split(',');
const lessons = Object.values(files).flatMap((f) => f.default).filter((l) => stages.includes(l.stage));
const list = only ? only.map((x) => { const [id, type] = x.split(':'); return { l: lessons.find((l) => l.id === id)!, type: type! }; }) : lessons.map((l, i) => ({ l, type: l.questionTypes[i % l.questionTypes.length]! }));
createRoot(document.getElementById('root')!).render(<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, 375px)', gap: 14, padding: 14, background: '#CBD9DF' }}>{list.map(({ l, type }) => {
  const levels = levelsOf(type as never, 'garden'), q = generateQuestion(l, type as never, levels[2]!, makeRng(seed));
  return <figure key={l.id + type} style={{ margin: 0 }}><figcaption dir="ltr" style={{ font: '600 15px monospace' }}>{q.type} {l.id}</figcaption>
    <div data-world="garden" style={{ width: 375, height: 560, padding: '0 12px', background: 'var(--ground)', overflow: 'hidden' }}>
      <QuestionStage question={q} picture="visible" hint={0} busy={false} result={null} pace={0.4} round={1} rounds={8} lang={lang} digits={digits} gender="m" motion={false} onTouch={() => {}} onAnswer={() => {}} />
    </div></figure>;
})}</div>);
