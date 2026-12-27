/** The full solution, step by step: the picture moves, the sum is written, Fennok says each step. Owner: LESSON. */
import { useEffect, useState } from 'react';
import type { Digits, Gender, Lang, Question, SolveStep } from '../../types';
import { say } from '../../content/voice';
import { t } from '../../i18n';
import { Button, Icon } from '../kit';
import { GridSheet, stepName } from '../widgets/Grid';
import { ShapeBox, Sum } from '../widgets/parts';
import { speak } from '../widgets/tools';

/** a question without written steps still shows its answer */
function stepsOf(q: Question, gender: Gender): SolveStep[] {
  if (q.solve.length) return q.solve;
  const a = q.answer; return [{ say: say('lesson.answer', gender), ...(q.show.tokens ? { tokens: q.show.tokens.map((x) => (x === '?' ? a : x)) } : {}), ...(q.show.shape ? { shape: q.show.shape } : {}) }];
}
export function Solve({ q, lang, digits, gender, motion, onDone }: { q: Question; lang: Lang; digits: Digits; gender: Gender; motion: boolean; onDone(): void }) {
  const grid = q.widget.w === 'grid' ? q.widget.grid : null, steps = stepsOf(q, gender), total = grid ? grid.steps.length : steps.length;
  const [at, set] = useState(0), [round, again] = useState(0), end = at >= total - 1, who = { lang, digits, gender };
  const line = grid ? grid.steps[at]?.say ?? null : steps[at]?.say ?? null, key = `${round}:${at}`;
  useEffect(() => {
    let live = true;
    const go = setTimeout(async () => { if (line) await speak(line, lang); else await new Promise((r) => setTimeout(r, 900)); if (live && !end) setTimeout(() => live && set((n) => Math.min(n + 1, total - 1)), 450); }, at === 0 ? 1100 : 380);
    return () => { live = false; clearTimeout(go); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  // the last picture of the steps so far stays when a step has none of its own
  const shape = grid ? null : [...steps.slice(0, at + 1)].reverse().find((s) => s.shape)?.shape ?? q.show.shape ?? null, written = steps.slice(0, at + 1).filter((s) => s.tokens).slice(-3);
  return (
    <section className="q-solve" data-solve={at} aria-live="polite">
      {grid ? <><strong className="q-solve-step">{stepName(who, grid, at)}</strong><GridSheet grid={grid} digits={digits} typed={Object.fromEntries(grid.steps.slice(0, at + 1).map((s) => [s.cell, s.digit]))} now={grid.steps[at]?.cell ?? null} glow hidden={grid.kind === 'longdiv'} /></>
        : <>{shape && <div className="q-solve-picture"><ShapeBox spec={shape} lang={lang} digits={digits} motion={motion} /></div>}
          <div className="q-solve-lines">{written.map((s, i) => <div key={`${at}-${i}`} data-now={i === written.length - 1 || undefined}><Sum tokens={s.tokens!} digits={digits} lang={lang} max={i === written.length - 1 ? 52 : 34} glow={(s.glow ?? []).filter((g) => /^\d+$/.test(g)).map(Number)} /></div>)}</div></>}
      <div className="q-solve-keys">
        <Button kind="quiet" onClick={() => { set(0); again(round + 1); }} aria-label={t(who, 'lesson.see-again')}><Icon name="redo" /></Button>
        <Button onClick={onDone} data-solved="" disabled={!end && round === 0}>{t(who, 'lesson.got-it')}</Button>
      </div>
    </section>
  );
}
