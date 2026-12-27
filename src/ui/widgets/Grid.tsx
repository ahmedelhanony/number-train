/** Column sums and long division, cell by cell. Owner: LESSON. Help levels: docs/QUESTION_TYPES.md */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Digits, Lang, WrittenGrid } from '../../types';
import type { GameStageProps } from '../../games/types';
import { gridAnswer } from '../../engine/generators/kit-written';
import { toLatn } from '../../engine/digits';
import { player } from '../../audio/player';
import { say } from '../../content/voice';
import { placeColor } from '../../shapes/prims';
import { t } from '../../i18n';
import { Icon, digitsOf } from '../kit';
import type { Of } from './widget-types';
import { AnswerArea } from './AnswerArea';
import { Pile, PlaceSign } from './Bank';
import { Sum, who } from './parts';
import { cellMistake, dealAt, pilesAt, placeOf, recordStep, sheetOf } from './grid';
import { press, useOnce } from './touch';
import { useTools } from './tools';

interface SheetProps { grid: WrittenGrid; digits: Digits; typed: Record<string, string>; now?: string | null; glow?: boolean; bad?: string | null; notes?: Record<number, string>; note?: number | null; onNote?: ((place: number) => void) | undefined; onCell?: ((cell: string) => void) | undefined; hidden?: boolean; /** empty paper: no place shows where a carry will come */ plain?: boolean }
/** The squared paper. Ones are on the right in every variant. */
export function GridSheet({ grid, digits, typed, now = null, glow, bad = null, notes = {}, note = null, onNote, onCell, hidden, plain }: SheetProps) {
  const sheet = useMemo(() => sheetOf(grid), [grid]), box = useRef<HTMLDivElement>(null), [size, set] = useState<[number, number]>([351, 260]);
  useLayoutEffect(() => { const el = box.current!; const m = () => { if (el.clientWidth) set((s) => (s[0] === el.clientWidth && s[1] === el.clientHeight ? s : [el.clientWidth, el.clientHeight])); }; m(); const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(m); ro?.observe(el); return () => ro?.disconnect(); }, []);
  const tall = sheet.rows.reduce((a, b) => a + b, 0), h = Math.min(58, size[1] / tall), w = Math.min(54, size[0] / (sheet.cols + 0.1), h * 1.12), top = (row: number) => sheet.rows.slice(0, row).reduce((a, b) => a + b, 0) * h;
  const font = Math.max(20, Math.min(w * 0.98, h * 0.84)), at = (row: number, col: number, wide = 1) => ({ left: col * w, top: top(row), width: w * wide, height: sheet.rows[row]! * h });
  // the marks of a later round wait until its turn
  const order = useMemo(() => new Map(grid.steps.map((s, i) => [s.cell, i])), [grid]), reached = (after?: string) => !hidden || !after || now === null || order.get(after)! <= order.get(now)!;
  const small = (text: string) => Math.max(18, Math.min(font * 0.72, (w * 1.5) / Math.max(1, text.length)));
  return (
    <div className="q-sheet-box" ref={box}>
      <div className="q-sheet num" dir="ltr" role="group" style={{ width: sheet.cols * w, height: tall * h, fontSize: font }}>
        {sheet.fixed.map((f, i) => reached(f.after) && <span key={i} className="given" style={{ ...at(f.row, f.col), color: f.place === undefined ? undefined : placeColor(f.place) }}>{/\d/.test(f.text) ? digitsOf(f.text, digits) : f.text}</span>)}
        {sheet.lines.map((l, i) => reached(l.after) && <i key={i} className="q-rule" style={{ left: l.from * w, top: top(l.row) + sheet.rows[l.row]! * h - 1.5, width: (l.to - l.from) * w }} />)}
        {sheet.bracket !== null && <svg className="bracket" style={{ left: (sheet.bracket - 0.42) * w, top: top(1) - 2 }} width={(sheet.cols - sheet.bracket + 0.42) * w} height={h + 4}><path d={`M${(sheet.cols - sheet.bracket + 0.42) * w} 2H${0.34 * w}C${0.5 * w} ${h * 0.4} ${0.4 * w} ${h * 0.85} ${0.08 * w} ${h}`} fill="none" stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" /></svg>}
        {onNote && [...Array(sheet.cols - 1).keys()].map((p) => <button key={p} type="button" className="q-note" data-note={p} data-now={note === p || undefined} aria-label={`note ${p}`} style={{ ...at(0, sheet.cols - 1 - p), fontSize: small('0') }} {...press(() => onNote(p))}>{digitsOf(notes[p] ?? '', digits)}</button>)}
        {[...sheet.cells].map(([id, s]) => {
          if ((onNote || plain) && s.small) return null;
          const v = typed[id] ?? '', here = id === now; if (hidden && !v && !here) return null;
          return <span key={id} className={`q-cell ${s.small ? 'q-small' : ''}`} data-cell={id} data-now={here || undefined} data-glow={(here && glow) || undefined} data-bad={bad === id || undefined} data-full={v ? '' : undefined}
            style={{ ...at(s.row, s.col), color: placeColor(placeOf(grid, id)), ...(s.small ? { fontSize: small(v) } : {}) }} {...(onCell ? press(() => onCell(id)) : {})}>{v ? digitsOf(v, digits) : ''}</span>;
        })}
      </div>
    </div>
  );
}
/** Platforms that share trains, wagons and riders */
function Deals({ grid, done, digits, onPart, part }: { grid: WrittenGrid; done: number; digits: Digits; onPart?: ((part: string) => void) | undefined; part: string | null }) {
  const d = dealAt(grid, done)!, sign = (place: number, n: number) => (n > 10 ? <><PlaceSign place={place} size={26} /><b className="num">{digitsOf(n, digits)}</b></> : Array.from({ length: n }, (_, i) => <PlaceSign key={i} place={place} size={20} />));
  return (
    <div className="q-deals" dir="ltr">
      <button type="button" className="q-pool" data-pile="pool" data-glow={part === 'pool' || undefined} disabled={!onPart} {...press(() => onPart?.('pool'), { disabled: !onPart })}>{d.pool ? sign(d.place, d.pool) : <b className="num">{digitsOf(0, digits)}</b>}</button>
      <button type="button" className="q-platforms" data-pile="platforms" data-glow={part === 'platforms' || undefined} disabled={!onPart} {...press(() => onPart?.('platforms'), { disabled: !onPart })} style={{ gridTemplateColumns: `repeat(${Math.min(d.groups, d.groups > 5 ? Math.ceil(d.groups / 2) : 5)}, minmax(0,1fr))` }}>
        {Array.from({ length: d.groups }, (_, g) => <span key={g} className="q-platform">{[...d.each.keys()].reverse().filter((k) => d.each[k]! > 0).map((k) => <span key={k}><PlaceSign place={k} size={16} /><b className="num">{digitsOf(d.each[k]!, digits)}</b></span>)}</span>)}
      </button>
    </div>
  );
}
const partOf = (g: WrittenGrid, i: number): string => { const s = g.steps[i]!; return g.kind === 'longdiv' ? (s.step === 'multiply' ? 'platforms' : 'pool') : String(s.step === 'carry' ? placeOf(g, s.cell) - 1 : placeOf(g, s.cell)); };
export function stepName(p: { lang: Lang; digits: Digits; gender: 'm' | 'f' }, g: WrittenGrid, i: number): string {
  const s = g.steps[i]; if (!s) return '';
  const place = Math.min(9, placeOf(g, s.cell));
  return t(p, g.kind === 'longdiv' || s.step === 'multiply' || s.step === 'sum' || s.step === 'break' ? `lesson.step.${s.step}` : `lesson.step.${s.step}-in`, g.kind === 'longdiv' || ['multiply', 'sum', 'break'].includes(s.step) ? {} : { place: t(p, `lesson.in.${place}`) });
}

export function Grid(p: GameStageProps) {
  const q = p.question, g = (q.widget as Of<'grid'>).grid, level = q.level, tools = useTools(p.lang, q.ask), once = useOnce(p.busy, q.id), me = who(p);
  const free = level >= 5, guided = !free || p.hint > 0, notesOn = free && !guided && g.kind !== 'longdiv' && !(g.kind === 'mul' && g.b > 9);
  // without help the small notes above the column are the child's own business
  const path = useMemo(() => g.steps.map((_, i) => i).filter((i) => g.kind === 'longdiv' || !free || !['carry', 'break'].includes(g.steps[i]!.step)), [g, free]);
  const [typed, set] = useState<Record<string, string>>({}), [k, setK] = useState(0), [slips, setSlips] = useState(0), [bad, setBad] = useState<string | null>(null), [asked, setAsked] = useState(false), [checking, setChecking] = useState(false);
  const [notes, setNotes] = useState<Record<number, string>>({}), [note, setNote] = useState<number | null>(null), i = path[k], step = i === undefined ? undefined : g.steps[i], full = k >= path.length;
  const picture = level <= 2 && (pilesAt(g, 0) ?? dealAt(g, 0)) !== null, piles = picture ? pilesAt(g, i ?? g.steps.length) : null, moving = level === 1 && p.hint === 0;
  const finish = (cells: Record<string, string>) => once(() => p.onAnswer(gridAnswer({ ...g, steps: g.steps.map((s) => ({ ...s, digit: cells[s.cell] ?? '' })) })));
  const write = (cell: string, digit: string) => {
    const next = { ...typed, [cell]: digit }; set(next); setAsked(false);
    if (digit.length < g.steps.find((s) => s.cell === cell)!.digit.length) return next;
    setK(k + 1); setSlips(0); return next;
  };
  const right = () => { const s = step!, next = write(s.cell, s.digit); void player.effect('tap'); if (level <= 2 && s.say) tools.say(s.say); if (k + 1 >= path.length) finish(next); };
  const key = (d: string) => {
    if (p.busy || full) return; p.onTouch();
    if (note !== null) { setNotes((n) => ({ ...n, [note]: d === notes[note] ? '' : `${(notes[note] ?? '').slice(-1)}${d}` })); setNote(null); return; }
    if (!step) return;
    const v = guided && step.digit.length > 1 && (typed[step.cell]?.length ?? 0) < step.digit.length ? `${bad === step.cell ? '' : typed[step.cell] ?? ''}${d}` : d;
    setBad(null);
    if (!guided || step.digit === v) { if (guided) right(); else write(step.cell, d); return; }
    if (step.digit.startsWith(v)) { set({ ...typed, [step.cell]: v }); return; }
    set({ ...typed, [step.cell]: v }); setBad(step.cell); setSlips(slips + 1);
    tools.failedAt(recordStep(g, step.step), cellMistake(g, i!, v), slips + 1);
    const soFar = g.steps.filter((s) => s.cell[0] === (g.kind === 'longdiv' ? 'q' : 'r')).map((s) => (s.cell === step.cell ? v : typed[s.cell]) ?? '');
    once(() => p.onAnswer((g.kind === 'longdiv' ? soFar : soFar.reverse()).join('') || v));
  };
  const erase = () => { if (p.busy) return; if (note !== null) { setNotes((n) => ({ ...n, [note]: '' })); setNote(null); return; } if (guided) { if (step && typed[step.cell]) set({ ...typed, [step.cell]: '' }); return; } if (k > 0) { const cell = g.steps[path[k - 1]!]!.cell; setK(k - 1); set({ ...typed, [cell]: '' }); } };
  const send = () => {
    const cells = g.steps.map((s) => ({ ...s, digit: typed[s.cell] ?? '' })), value = gridAnswer({ ...g, steps: cells }), first = path.find((n) => typed[g.steps[n]!.cell] !== g.steps[n]!.digit);
    if (level === 7 && value === q.answer && !checking) { setChecking(true); return; }
    if (value !== q.answer && first !== undefined) tools.failedAt(recordStep(g, g.steps[first]!.step), cellMistake(g, first, typed[g.steps[first]!.cell] ?? ''));
    once(() => p.onAnswer(value));
  };
  // after a wrong whole sum: keep what is right, go back to the first wrong cell, and go on with help
  useEffect(() => {
    if (p.hint === 0 || p.result !== null || !free || k < path.length) return;
    const n = path.findIndex((x) => typed[g.steps[x]!.cell] !== g.steps[x]!.digit); if (n < 0) return;
    set(Object.fromEntries(path.slice(0, n).map((x) => [g.steps[x]!.cell, g.steps[x]!.digit]))); setK(n);
  }, [p.hint, p.result]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (p.result === null && bad) { set((x) => ({ ...x, [bad]: '' })); if (p.hint < 2) setBad(null); } }, [p.result]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (p.hint === 2 && p.result === null && step && !p.busy) { setBad(null); right(); } }, [p.hint, p.result, p.busy]); // eslint-disable-line react-hooks/exhaustive-deps
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => { if (e.defaultPrevented || checking || moving) return; const d = toLatn(e.key); if (/^\d$/.test(d)) key(d); else if (e.key === 'Backspace') erase(); else if (e.key === 'Enter' && full && !guided) send(); else return; e.preventDefault(); };
  useEffect(() => { const f = (e: KeyboardEvent) => keys.current(e); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);

  if (checking) return <Check p={p} g={g} onRight={() => once(() => p.onAnswer(q.answer))} />;
  // a short long division leaves room beside it: the sharing stands there and the paper stays large
  const beside = picture && !piles && String(g.a).length <= 3;
  const part = moving && i !== undefined ? partOf(g, i) : null, name = i !== undefined && (level <= 4 || asked || p.hint > 0) ? stepName(me, g, i) : '';
  const act = (x: string) => { if (p.busy || !step) return; p.onTouch(); if (x === part) right(); };
  return (
    <div className="qs q-written" data-guided={guided || undefined}>
      <div className="q-paper" data-beside={beside || undefined} dir="ltr">
      <GridSheet grid={g} digits={p.digits} typed={typed} now={step?.cell ?? null} glow={level <= 3 || asked || p.hint > 0} bad={bad} notes={notes} note={note} hidden={g.kind === 'longdiv'} plain={free && !guided} {...(notesOn ? { onNote: (n: number) => { if (!p.busy) { p.onTouch(); setNote(note === n ? null : n); } } } : {})} />
      {picture && <div className={`q-written-picture ${moving ? 'q-big' : ''}`} dir="ltr">
        {piles ? [...piles.keys()].reverse().map((n) => <button key={n} type="button" className="q-pile-button" data-pile={n} disabled={!moving} {...press(() => act(String(n)), { disabled: !moving })}><Pile place={n} n={piles[n]!} digits={p.digits} lang={p.lang} glow={part === String(n)} digit={false} size={moving ? (piles[n]! > 12 ? 24 : 30) : piles[n]! > 12 ? 15 : 20} /></button>)
          : <Deals grid={g} done={i ?? g.steps.length} digits={p.digits} part={part} onPart={moving ? act : undefined} />}
      </div>}
      </div>
      <div className="q-step-line">
        {moving ? <strong className="wide">{name}</strong> : <>
          <button type="button" className="btn quiet" aria-label={t(me, 'lesson.erase')} data-erase="" disabled={p.busy} {...press(erase, { disabled: p.busy })}><Icon name="back" /></button>
          {free && !guided ? (level === 5 && !name ? <button type="button" className="btn quiet q-remind" data-remind="" {...press(() => { p.onTouch(); setAsked(true); if (step) tools.say(say(`lesson.step.${step.step}`, p.gender)); }, { disabled: full })}><Icon name="help" />{t(me, 'lesson.remind')}</button> : <strong>{name}</strong>) : <strong>{name}</strong>}
          {free && !guided && <button type="button" className="btn" data-done="" aria-label={t(me, 'lesson.done')} disabled={!full || p.busy} {...press(send, { disabled: !full || p.busy })}><Icon name="check" size={32} /></button>}
        </>}
      </div>
      {!moving && <div className="q-digit-keys" dir="ltr">{['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => <button key={d} type="button" className="num" data-key={d} disabled={p.busy} onPointerDown={(e) => { e.preventDefault(); key(d); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); key(d); } }}>{digitsOf(d, p.digits)}</button>)}</div>}
    </div>
  );
}
/** Level 7: the same sum the other way round. A slip here is not a mistake in the sum itself. */
function Check({ p, g, onRight }: { p: GameStageProps; g: WrittenGrid; onRight(): void }) {
  const [quotient = '', rest] = p.question.answer.split('r'), back = g.kind === 'add' ? [p.question.answer, '-', String(g.b + (g.more ?? []).reduce((x, y) => x + y, 0))] : g.kind === 'sub' ? [quotient, '+', String(g.b)] : g.kind === 'mul' ? [quotient, '/', String(g.b)] : [quotient, '*', String(g.b), ...(rest ? ['+', rest] : [])];
  const [v, set] = useState(''), [again, setAgain] = useState(0);
  return (
    <>
      <div className="qs-ask q-alone"><p className="q-story">{t(who(p), 'lesson.check')}</p><Sum tokens={[...back, '=', '?']} values={[v]} digits={p.digits} lang={p.lang} max={52} mark={again ? 'glow' : undefined} /></div>
      <div className="qs-ans"><AnswerArea key={again} {...p} question={{ ...p.question, id: `${p.question.id}:check${again}`, choices: [], widget: { w: 'type', maxLen: String(g.a).length + 1 } }} onValue={set} onAnswer={(x) => { if (Number(x) === g.a) onRight(); else { set(''); setAgain(again + 1); void player.effect('soft'); } }} /></div>
    </>
  );
}
