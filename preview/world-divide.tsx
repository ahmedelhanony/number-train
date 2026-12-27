/** One real question of every lesson of two division stations. ?set=d-1,d-2 */
import '../src/ui/tokens.css';
import { createRoot } from 'react-dom/client';
import type { Lesson, SupportLevel } from '../src/types';
import { register } from '../src/content';
import { generateQuestion } from '../src/engine/generators';
import { levelsOf } from '../src/engine/generators/kit-levels';
import { makeRng } from '../src/engine';
import { QuestionStage } from '../src/ui/widgets';

const set = (new URLSearchParams(location.search).get('set') ?? 'd-1').split(',');
document.documentElement.lang = 'ar'; document.documentElement.dir = 'rtl';
const drafts = import.meta.glob<{ default: Lesson[] }>(['../src/content/lessons/d-*.ts', '../src/content/lessons/s.ts'], { eager: true });
const lessons = Object.values(drafts).flatMap((m) => m.default).filter((l) => set.some((s) => l.id.startsWith(`${s}-`)));
register(lessons);
const list = lessons.map((l, i) => { const t = l.questionTypes[i % l.questionTypes.length]!, all = levelsOf(t, l.world), level = (all.includes(3) ? 3 : all[0]!) as SupportLevel; return generateQuestion(l, t, level, makeRng(11 + i), { gender: 'm' }); });
createRoot(document.getElementById('root')!).render(<div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 375px)', gap: 14, padding: 14, background: '#CBD9DF' }}>{list.map((q) => (
  <figure key={q.id} style={{ margin: 0 }}><figcaption dir="ltr" style={{ font: '600 17px monospace', padding: 2 }}>{q.lessonId} {q.type} L{q.level}</figcaption>
    <div data-world="train" style={{ width: 375, height: 560, padding: '0 12px', background: 'var(--ground)', overflow: 'hidden' }}>
      <QuestionStage question={q} picture="visible" hint={0 as 0} busy={false} result={null} pace={0.4} round={1} rounds={8} lang="ar" digits="arab" gender="m" motion={false} onTouch={() => {}} onAnswer={() => {}} />
    </div></figure>))}</div>);
