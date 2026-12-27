/** Questions on screen. Owner: LESSON.
 *  ?sheet=real|samples|more&from=0&to=12   many stages side by side, still (real = one generated question of each type from the lessons); &h=495 height of one stage; &hint=1 shows a help level
 *  ?q=type-answer | ?q=3 | ?more=2       one sample inside the real shell (nothing is recorded; answers land in window.__attempts)
 *  ?lesson=a-3-3&type=choose-number&level=2&seed=1   a real generated question in the shell;  &sheet=1 shows every type of the lesson
 *  all: &variant=ar-arab|ar-latn|en-latn &gender=f */
import '../src/ui/tokens.css';
import { createRoot } from 'react-dom/client';
import { GARDEN_TYPES, TRAIN_TYPES, type Attempt, type Digits, type Lang, type Lesson, type Question, type QuestionType, type SupportLevel } from '../src/types';
import { loadLesson, lesson, lessonList, register } from '../src/content';
import { generateQuestion } from '../src/engine/generators';
import { levelsOf } from '../src/engine/generators/kit-levels';
import { makeRng } from '../src/engine';
import { GameShell, useRun } from '../src/ui/lesson';
import { QuestionStage } from '../src/ui/widgets';
import { MORE, SAMPLES } from './questions';

const P = new URLSearchParams(location.search), g = (k: string, d = '') => P.get(k) ?? d, [lang, digits] = g('variant', 'ar-arab').split('-') as [Lang, Digits], gender = g('gender', 'm') as 'm' | 'f';
document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
declare global { interface Window { __attempts: Attempt[]; __question: Question | null; __done: boolean } }
window.__attempts = []; window.__question = null; window.__done = false;

function Sheet({ list }: { list: Question[] }) {
  const h = Number(g('h', '495')), hint = Number(g('hint', '0')) as 0;
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, 375px)', gap: 14, padding: 14, background: '#CBD9DF' }}>{list.map((q) => (
    <figure key={q.id} style={{ margin: 0 }}><figcaption dir="ltr" style={{ font: '600 15px monospace', padding: 2 }}>{q.type} L{q.level} {q.lessonId}</figcaption>
      <div data-world={q.lessonId.startsWith('g-') ? 'garden' : 'train'} style={{ width: 375, height: h, padding: '0 12px', background: 'var(--ground)', overflow: 'hidden' }}>
        <QuestionStage question={q} picture={q.level <= 3 || q.lessonId.startsWith('g-') ? 'visible' : 'hidden'} hint={hint} busy={false} result={null} pace={0.4} round={1} rounds={8} lang={lang} digits={digits} gender={gender} motion={false} onTouch={() => {}} onAnswer={() => {}} />
      </div></figure>))}</div>;
}
function One({ q }: { q: Question }) {
  const run = useRun({ child: { id: 'child-1', gender, lang, digits }, mode: 'learn', rules: (g('rules', 'learn') as 'learn'), record: false, slots: [{ lessonId: q.lessonId, type: q.type, level: q.level, ready: q }], make: (_s, level) => ({ ...q, id: `${q.id}/${level}/${Math.random()}` }), onAttempt: (a) => window.__attempts.push(a), onDone: () => { window.__done = true; } });
  window.__question = run.state.q;
  return <GameShell run={run} noDemo={!P.has('demo')} onLeave={() => {}} />;
}
const drafts = import.meta.glob<{ default: Lesson[] }>('../src/content/lessons/*.ts');
/** one real question of every type, each from another lesson where possible; the sample where no lesson has it yet */
function real(all: Lesson[]): Question[] {
  const used = new Set<string>();
  return [...GARDEN_TYPES, ...TRAIN_TYPES].map((t, i) => {
    const has = all.filter((l) => l.questionTypes.includes(t)).sort((a, b) => lessonList.findIndex((x) => x.id === a.id) - lessonList.findIndex((x) => x.id === b.id)), l = has.filter((x) => !used.has(x.id))[Math.floor(has.length / 3)] ?? has[0];
    if (!l) return SAMPLES.find((q) => q.type === t)!;
    used.add(l.id); const levels = levelsOf(t, l.world), level = levels[Math.min(levels.length - 1, 1 + (i % 4))]!;
    try { return generateQuestion(l, t, level, makeRng(Number(g('seed', '7')) + i), { gender }); } catch (e) { console.warn(t, l.id, e); return SAMPLES.find((q) => q.type === t)!; }
  });
}
async function start() {
  const all: Lesson[] = [];
  if (P.has('lesson') || g('sheet') === 'real') for (const [path, load] of Object.entries(drafts)) if (!path.endsWith('draft.ts')) try { const m = await load(); if (Array.isArray(m.default)) { all.push(...m.default); register(m.default); } } catch (e) { console.warn(path, e); }
  const root = createRoot(document.getElementById('root')!);
  if (P.has('lesson')) {
    const l = await loadLesson(g('lesson')).then(() => lesson(g('lesson'))), seed = Number(g('seed', '1')), make = (t: QuestionType, lv: SupportLevel) => generateQuestion(l, t, lv, makeRng(seed), { gender });
    if (P.has('sheet')) { root.render(<Sheet list={l.questionTypes.flatMap((t) => { const all = levelsOf(t, l.world), want = P.has('level') ? [Number(g('level')) as SupportLevel] : [all[Math.floor((all.length - 1) / 2)]!, all.at(-1)!]; return [...new Set(want)].map((lv) => make(t, lv)); })} />); return; }
    document.body.className = 'one'; root.render(<One q={make(g('type', l.questionTypes[0]) as QuestionType, Number(g('level', '3')) as SupportLevel)} />); return;
  }
  if (P.has('sheet')) { root.render(<Sheet list={(g('sheet') === 'real' ? real(all) : g('sheet') === 'more' ? MORE : SAMPLES).slice(Number(g('from', '0')), Number(g('to', '99')))} />); return; }
  document.body.className = 'one';
  const key = g('q', '0'), q = P.has('more') ? MORE[Number(g('more'))]! : /^\d+$/.test(key) ? SAMPLES[Number(key)]! : SAMPLES.find((x) => x.type === key)!;
  root.render(<One q={q} />);
}
void start();
