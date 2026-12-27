/** One game of group A inside the real shell: ?game=fill-wagon&lesson=a-3-3&type=&level=3&seed=1&variant=ar-arab&gender=m&round=8 */
import '../src/ui/tokens.css';
import { createRoot } from 'react-dom/client';
import type { Attempt, Digits, GameId, Lang, Lesson, Question, QuestionType, SupportLevel } from '../src/types';
import { loadGame } from '../src/games';
import { gameType } from '../src/games/support';
import type { GameDef } from '../src/games/types';
import { lesson, loadLesson, register } from '../src/content';
import { generateQuestion, nearestLevel } from '../src/engine/generators';
import { makeRng } from '../src/engine';
import { GameShell, useRun } from '../src/ui/lesson';

const P = new URLSearchParams(location.search), g = (k: string, d = '') => P.get(k) || d, [lang, digits] = g('variant', 'ar-arab').split('-') as [Lang, Digits], gender = g('gender', 'm') as 'm' | 'f';
document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
declare global { interface Window { __attempts: Attempt[]; __question: Question | null } }
window.__attempts = []; window.__question = null;

function One({ def, first, make }: { def: GameDef; first: Question; make: (n: number) => Question }) {
  let n = 0;
  const rounds = Number(g('round', '8'));
  const run = useRun({ child: { id: 'child-1', gender, lang, digits }, mode: 'learn', rules: 'learn', record: false, slots: Array.from({ length: rounds }, (_, i) => ({ lessonId: first.lessonId, type: first.type, level: first.level, ...(i ? {} : { ready: first }) })), make: () => make(++n), onAttempt: (a) => window.__attempts.push(a), onDone: () => {} });
  window.__question = run.state.q;
  return <GameShell run={run} game={def} noDemo={!P.has('demo')} onLeave={() => {}} />;
}
async function start() {
  const drafts = import.meta.glob<{ default: Lesson[] }>('../src/content/lessons/*.ts');
  for (const [path, load] of Object.entries(drafts)) if (!path.endsWith('draft.ts')) register((await load()).default);
  const l = await loadLesson(g('lesson', 'a-3-3')).then(() => lesson(g('lesson', 'a-3-3'))), game = g('game', 'fill-wagon') as GameId;
  const type = (g('type') || gameType(game, l, Number(g('level', '3')) as SupportLevel)) as QuestionType, level = nearestLevel(type, l.world, Number(g('level', '3')) as SupportLevel);
  const make = (n: number) => generateQuestion(l, type, level, makeRng(Number(g('seed', '1')) + n * 7), { gender });
  const def = await loadGame(game), first = make(0);
  localStorage.clear();
  createRoot(document.getElementById('root')!).render(<One def={def} first={first} make={make} />);
}
void start();
