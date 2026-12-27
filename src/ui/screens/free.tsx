/** 20. Free practice: what, which numbers, how many; the weak ones are suggested first. In the garden: one number to play with. */
import './extra.css';
import { useMemo, useState } from 'react';
import type { Routes } from '../../app/routes';
import { lastGardenNumber, practiceNumbers, practiceOps, suggestPractice, type PracticeOp } from '../../app/practice';
import { isGardenPractice, practiceMaker } from '../../app/practice-run';
import { finishStep, goHome, isWalking } from '../../app/session';
import { hush, sayLine, speak } from '../../app/sound';
import { tongue, useChild } from '../../app/store';
import { counted } from '../../app/words';
import { flower } from '../../art';
import { t, type Tongue } from '../../i18n';
import { numLine } from '../../speech/clips';
import type { ChildState, FreePractice } from '../../types';
import { GameShell, useRun, type RunResult } from '../lesson';
import { Ask, Button, digitsOf, FennokView, Icon, Pic, Pick, Screen, Txt, useOnOpen } from '../kit';

const SIGN: Record<PracticeOp, string> = { '+': '+', '-': '−', '*': '×', '/': '÷', column: '', 'long-division': '', count: '' };
const numbersName = (who: Tongue, p: Pick<FreePractice, 'op' | 'numbers'>): string => (typeof p.numbers === 'number' ? t(who, 'app.free.tableOf', { n: p.numbers }) : p.op === 'column' || p.op === 'long-division' ? t(who, `app.free.${p.op}`) : `${t(who, `app.free.${p.op}`)} ${t(who, `app.free.${p.numbers}`)}`);

export default function Free({ params: { childId, preset } }: { params: Routes['free'] }) {
  const s = useChild(childId), walking = isWalking(childId), first = useMemo(() => preset ?? suggestPractice(s), []), [plan, setPlan] = useState<FreePractice>(first), [run, setRun] = useState(walking ? 1 : 0), [result, setResult] = useState<RunResult | null>(null);
  const leave = () => { hush(); goHome(childId); };
  if (result) return <Done s={s} plan={plan} result={result} onAgain={walking ? null : () => { setResult(null); setRun((n) => n + 1); }} onDone={() => (walking ? finishStep(childId) : leave())} />;
  if (run) return <Practice key={run} s={s} plan={plan} onDone={setResult} onLeave={() => (walking ? leave() : setRun(0))} />;
  return practiceOps(s)[0] === 'count' ? <GardenChoice s={s} plan={plan} setPlan={setPlan} onGo={() => setRun(1)} onBack={leave} /> : <TrainChoice s={s} best={first} plan={plan} setPlan={setPlan} onGo={() => setRun(1)} onBack={leave} />;
}
interface ChoiceProps { s: ChildState; plan: FreePractice; setPlan(p: FreePractice): void; onGo(): void; onBack(): void }

/** two steps: what, then which numbers and how many. Fennok's idea starts at once. */
function TrainChoice({ s, best, plan, setPlan, onGo, onBack }: ChoiceProps & { best: FreePractice }) {
  const who = tongue(s.profile), [op, setOp] = useState<PracticeOp | null>(null), numbers = op ? practiceNumbers(s, op) : [], table = typeof numbers[0] === 'number', set = (c: Partial<FreePractice>) => setPlan({ ...plan, ...c });
  useOnOpen(() => void sayLine(who, 'app.free.what'));
  if (!op) return (
    <Screen name="free" who={who} title={t(who, 'app.free.what')} onBack={onBack}>
      <button type="button" className="idea" onClick={() => { setPlan(best); onGo(); }}><FennokView pose="point" size={92} /><span><small>{t(who, best.pinnedUntil ? 'app.free.homework' : 'app.free.best')}</small><b><Txt>{numbersName(who, best)}</Txt></b></span><Icon name="next" size={32} /></button>
      <div className="ops">{practiceOps(s).map((x) => <button key={x} type="button" className="tile" onClick={() => { setOp(x); set({ op: x, numbers: practiceNumbers(s, x)[0]! }); }}>{SIGN[x] && <span className="num">{SIGN[x]}</span>}<span>{t(who, `app.free.${x}`)}</span></button>)}</div>
    </Screen>
  );
  return (
    <Screen name="free" who={who} title={<>{SIGN[op] && <span className="num">{SIGN[op]} </span>}{t(who, `app.free.${op}`)}</>} onBack={() => setOp(null)} foot={<Button wide ticket className="tall" onClick={onGo}>{t(who, 'app.play')}<Icon name="next" size={32} /></Button>}>
      <div className="plan">
        {numbers.length > 1 && <div className="field"><span className="field-name">{t(who, table ? 'app.free.table' : 'app.free.numbers')}</span>
          <div dir={table ? (who.digits === 'arab' ? 'rtl' : 'ltr') : undefined}><Pick label={t(who, table ? 'app.free.table' : 'app.free.numbers')} cols={table ? 4 : 1} value={plan.numbers} onPick={(n) => set({ numbers: n })} items={numbers.map((n) => ({ value: n, label: typeof n === 'number' ? t(who, 'app.free.tableOf', { n }) : t(who, `app.free.${n}`), face: <span><Txt>{typeof n === 'number' ? digitsOf(n, who.digits) : t(who, `app.free.${n}`)}</Txt></span> }))} /></div></div>}
        <div className="field"><span className="field-name">{t(who, 'app.free.how')}</span><Pick label={t(who, 'app.free.how')} cols={2} value={plan.questions} onPick={(q) => set({ questions: q as 10 })} items={[10, 20].map((q) => ({ value: q, label: counted(who, 'question', q), face: <span><Txt>{counted(who, 'question', q)}</Txt></span> }))} /></div>
      </div>
    </Screen>
  );
}
function GardenChoice({ s, plan, setPlan, onGo, onBack }: ChoiceProps) {
  const who = tongue(s.profile), last = lastGardenNumber(s), now = Number(plan.numbers), [bed, setBed] = useState(now > 10 ? 1 : 0), list = Array.from({ length: Math.min(10, last - bed * 10) }, (_, i) => bed * 10 + i + 1);
  useOnOpen(() => void sayLine(who, 'app.free.number'));
  return (
    <Screen name="free" who={who} className="g-free" onBack={onBack} title={t(who, 'app.free.number')} foot={<Button wide className="tall" onClick={onGo}><Icon name="play" size={34} />{t(who, 'app.play')}</Button>}>
      {last > 10 && <Pick label={t(who, 'app.free.number')} cols={2} value={bed} onPick={(b) => { setBed(b); setPlan({ ...plan, numbers: b * 10 + 1 }); }} items={[0, 1].map((b) => ({ value: b, label: t(who, `app.free.bed${b + 1}`) }))} />}
      <div className="g-numbers" dir="ltr"><Pick label={t(who, 'app.free.number')} cols={3} value={now} onPick={(n) => { setPlan({ ...plan, numbers: n }); void speak(who, numLine(n)); }} items={list.map((n) => ({ value: n, label: digitsOf(n, who.digits), face: <span className="g-number"><Pic items={flower((n % 6) as 0)} box={[-14, -14, 28, 28]} w={34} /><b className="num">{digitsOf(n, who.digits)}</b></span> }))} /></div>
    </Screen>
  );
}
function Practice({ s, plan, onDone, onLeave }: { s: ChildState; plan: FreePractice; onDone(r: RunResult): void; onLeave(): void }) {
  const maker = useMemo(() => practiceMaker(s, plan), []), garden = isGardenPractice(plan), written = plan.op === 'column' || plan.op === 'long-division';
  const run = useRun({ child: s.profile, mode: 'free', rules: 'learn', slots: maker.slots, level: garden ? 3 : written ? 5 : 4, make: (_, level, avoid) => maker.make(level, avoid), onDone });
  return <main className="screen" data-screen="free"><GameShell run={run} onLeave={onLeave} noDemo /></main>;
}
function Done({ s, plan, result, onAgain, onDone }: { s: ChildState; plan: FreePractice; result: RunResult; onAgain: (() => void) | null; onDone(): void }) {
  const who = tongue(s.profile), garden = isGardenPractice(plan);
  return (
    <Screen name="free" who={who} className="hand" foot={<>{onAgain && <Button kind="quiet" className="tall" onClick={onAgain}><Icon name="redo" />{t(who, 'app.free.more')}</Button>}<Button className="tall" onClick={onDone}>{t(who, 'app.done')}<Icon name="check" /></Button></>}>
      <Ask pose="happy" size={150}>{t(who, 'app.free.end')}</Ask><p className="big-line"><Txt>{garden ? t(who, 'app.free.played', { n: Number(plan.numbers) }) : t(who, 'app.free.right', { n: result.right, all: result.total })}</Txt></p>
    </Screen>
  );
}
