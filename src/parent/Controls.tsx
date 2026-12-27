/** What the parent may change for this child. */
import { useState } from 'react';
import { clock } from '../app/clock';
import { useApp } from '../app/store';
import { placeOf } from '../app/words';
import { lessonsOf } from '../content';
import { currentStage, openStage } from '../engine';
import { t, type Tongue } from '../i18n';
import { MINUTES } from '../profiles/register';
import { STAGE_IDS, type ChildState, type FreePractice, type StageId } from '../types';
import { Button, Dialog, digitsOf, Icon, Pick, Switch, toast, Txt } from '../ui/kit';
import { playAgain } from './result';
import { homeworkName } from './words';

const WEEK = 7 * 86_400_000;
/** open: he may play it, and stays where he is. move: he stands there now. */
export const openOnly = (s: ChildState, stage: StageId): ChildState => ({ ...s, openStages: [stage, ...s.openStages.filter((x) => x !== stage)] });
export const moveTo = (s: ChildState, stage: StageId): ChildState => {
  const n = STAGE_IDS.indexOf(stage), moved = openStage(s, stage);
  return n >= STAGE_IDS.indexOf(s.profile.startStage) ? { ...moved, returnStages: [] }
    : { ...moved, returnStages: [], profile: { ...moved.profile, startStage: stage }, openStages: [stage], passedStages: moved.passedStages.filter((x) => STAGE_IDS.indexOf(x) < n) };
};

export function Controls({ who, child: s }: { who: Tongue; child: ChildState }) {
  const { update, go } = useApp(), id = s.profile.id, [stage, setStage] = useState<StageId>(currentStage(s) ?? s.profile.startStage), [redo, setRedo] = useState(false);
  const [work, setWork] = useState<FreePractice>(s.homework ?? { op: '+', numbers: 'to-10', questions: 10, pinnedUntil: null });
  const profile = (c: Partial<ChildState['profile']>) => update(id, (x) => ({ ...x, profile: { ...x.profile, ...c } }));
  const station = (change: typeof moveTo, done: string) => { update(id, (x) => change(x, stage)); toast(t(who, done)); };
  const set = (c: Partial<FreePractice>) => setWork((w) => ({ ...w, ...c }));
  const again = () => { update(id, (x) => playAgain(x, clock.now())); useApp.setState({ parentOpen: false, route: { name: 'placement', params: { childId: id } }, history: [{ name: 'who', params: {} }] }); };
  const tables = work.op === '*' || work.op === '/';
  return (
    <>
      <div className="field"><label htmlFor="pa-station">{t(who, 'parent.move')}</label>
        <select id="pa-station" className="input" value={stage} onChange={(e) => setStage(e.target.value)}>{STAGE_IDS.map((x, i) => <option key={x} value={x}>{`${digitsOf(i + 1, who.digits)}. ${placeOf(who, x).place}`}</option>)}</select>
        <small>{t(who, 'parent.moveHint')}</small>
      </div>
      <div className="pa-two"><Button kind="primary" data-move-here="" disabled={!s.placement} onClick={() => station(moveTo, 'parent.moved')}>{t(who, 'parent.moveHere')}</Button><Button kind="quiet" data-open-stage="" disabled={!s.placement} onClick={() => station(openOnly, 'parent.opened')}>{t(who, 'parent.openIt')}</Button></div>
      <hr />
      <Switch label={t(who, 'parent.race')} hint={t(who, 'parent.raceHint')} on={s.profile.speedEnabled} onChange={(speedEnabled) => profile({ speedEnabled })} />
      <div className="field"><span className="field-name">{t(who, 'parent.length')}</span><Pick label={t(who, 'parent.length')} cols={4} value={s.profile.sessionMinutes} onPick={(sessionMinutes) => profile({ sessionMinutes })} items={MINUTES.map((m) => ({ value: m, label: String(m), face: <span className="num">{digitsOf(m, who.digits)}</span> }))} /></div>
      <hr />
      <div className="field"><span className="field-name">{t(who, 'parent.homework')}</span>
        {s.homework && <p data-homework=""><Txt>{homeworkName(who, s.homework)}</Txt></p>}
        <Pick<FreePractice['op']> label={t(who, 'parent.homework')} cols={4} value={work.op} onPick={(op) => set({ op, numbers: op === '*' || op === '/' ? 2 : 'to-10' })} items={(['+', '-', '*', '/'] as const).map((v) => ({ value: v, label: t(who, `parent.op.${v}`), face: <span className="num">{{ '+': '+', '-': '−', '*': '×', '/': '÷' }[v]}</span> }))} />
        {tables ? <Pick label={t(who, 'parent.homework')} cols={5} value={work.numbers as number} onPick={(numbers) => set({ numbers })} items={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ value: n, label: String(n), face: <span className="num">{digitsOf(n, who.digits)}</span> }))} />
          : <Pick label={t(who, 'parent.homework')} cols={3} value={work.numbers as string} onPick={(numbers) => set({ numbers: numbers as 'to-10' })} items={(['to-10', 'to-20', 'two-digit'] as const).map((v) => ({ value: v as string, label: t(who, `parent.num.${v}`), face: <span><Txt>{t(who, `parent.num.${v}`)}</Txt></span> }))} />}
        <div className="pa-two"><Button kind="primary" data-pin="" onClick={() => update(id, (x) => ({ ...x, homework: { ...work, pinnedUntil: clock.now() + WEEK } }))}>{t(who, 'parent.homeworkPin')}</Button><Button kind="quiet" disabled={!s.homework} onClick={() => update(id, (x) => ({ ...x, homework: null }))}>{t(who, 'parent.homeworkStop')}</Button></div>
      </div>
      <hr />
      <Switch label={t(who, 'parent.videos')} on={s.profile.youtubeEnabled} onChange={(youtubeEnabled) => profile({ youtubeEnabled })} />
      <Button kind="quiet" wide onClick={() => go('watch', { childId: id, lessonId: lessonsOf(currentStage(s) ?? 'd-7')[0]!.id })}><Icon name="film" />{t(who, 'parent.videosPick')}</Button>
      <Button kind="quiet" wide data-again="" onClick={() => setRedo(true)}><Icon name="redo" />{t(who, 'parent.redo')}</Button>
      <Button kind="quiet" wide onClick={() => go('settings', {})}><Icon name="gear" />{t(who, 'parent.settings')}</Button>
      {redo && <Dialog who={who} title={t(who, 'parent.redo')} onClose={() => setRedo(false)} actions={<Button data-redo="" onClick={again}>{t(who, 'parent.redoYes')}</Button>}><p>{t(who, 'parent.redoAsk')}</p></Dialog>}
    </>
  );
}
