/** One garden game in the real shell. ?game=fill-bed&lesson=g-3-1&level=2&type=complete-bed&variant=ar-arab&seed=1 */
import '../src/ui/tokens.css';
import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import type { Attempt, Digits, GameId, Lang, QuestionType, SupportLevel } from '../src/types';
import { GameShell, useRun } from '../src/ui/lesson';
import { loadLesson, lesson } from '../src/content';
import { generateQuestion } from '../src/engine/generators';
import { levelsOf, nearestLevel } from '../src/engine/generators/kit-levels';
import { gameType } from '../src/games/support';
import { makeRng } from '../src/engine';

const P = new URLSearchParams(location.search), [lang, digits] = (P.get('variant') ?? 'ar-arab').split('-') as [Lang, Digits];
const game = (P.get('game') ?? 'plant-flowers') as GameId, lessonId = P.get('lesson') ?? 'g-2-1', level = Number(P.get('level') ?? 2) as SupportLevel;
document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
const w = window as unknown as { __stage: unknown; __attempts: Attempt[] }; w.__attempts = [];

function Play() {
  const rng = useState(() => makeRng(Number(P.get('seed') ?? 1)))[0];
  const run = useRun({
    child: { id: 'child-1', gender: 'm', lang, digits }, mode: 'learn', rules: 'learn', record: false, game,
    slots: Array.from({ length: 5 }, () => ({ lessonId, type: null, level: null })), level,
    make: (_, lv, avoid) => { const l = lesson(lessonId), t = (P.get('type') as QuestionType) ?? gameType(game, l, lv); return generateQuestion(l, t, levelsOf(t, l.world).includes(lv) ? lv : nearestLevel(t, l.world, lv), rng, { avoid }); },
    adapt: false, onAttempt: (a) => w.__attempts.push(a), onDone: () => {},
  });
  w.__stage = run.stage;
  return <GameShell run={run} game={game} onLeave={() => {}} noDemo={!P.has('demo')} />;
}
void loadLesson(lessonId).then(() => createRoot(document.getElementById('root')!).render(<Play />));
