/** Pieces that every widget is made of: equation, words, label, tile, picture. Owner: LESSON. */
import './widgets.css';
import { useEffect, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import type { Choice, Digits, Label, Lang, Question, QuestionType, ShapeSpec } from '../../types';
import type { GameStageProps } from '../../games/types';
import type { CritterKind, ShapeStates, ThingKind } from '../../shapes/states';
import { critter, flower, thing } from '../../art';
import { PrimItems } from '../../shapes/PrimSvg';
import { ShapeView } from '../../shapes/ShapeView';
import { t as say } from '../../i18n';
import { Icon, digitsOf } from '../kit';
import { press } from './touch';

export type Mark = 'right' | 'wrong' | 'tried' | 'on' | 'glow' | undefined;
/** the question is only heard: a big ear button takes the place of the sum */
export const BY_EAR: ReadonlySet<QuestionType> = new Set<QuestionType>(['hear-pick', 'hear-and-type', 'hear-big', 'story-picture']);
/** the picture only helps in these; in every other type the picture is the question and never hides */
const HELPER_PICTURE: ReadonlySet<QuestionType> = new Set<QuestionType>([
  'choose-number', 'match-picture', 'type-answer', 'missing-number', 'missing-sign', 'true-false', 'drag-number', 'compare', 'hear-and-type', 'fastest-way', 'next-step', 'estimate', 'number-pattern', 'word-problem', 'between', 'use-remainder',
]);
export const isGarden = (q: Pick<Question, 'lessonId'>): boolean => q.lessonId.startsWith('g-');
export const who = (p: Pick<GameStageProps, 'lang' | 'digits' | 'gender'>) => ({ lang: p.lang, digits: p.digits, gender: p.gender });

/** Shrinks its content until it fits the width. Runs before the first paint, again when the size or the font changes. */
export function Fit({ max, min = 20, children }: { max: number; min?: number; children: ReactNode }) {
  const box = useRef<HTMLSpanElement>(null), inner = useRef<HTMLSpanElement>(null);
  const fit = useRef(() => {}); fit.current = () => {
    const b = box.current, i = inner.current; if (!b || !i) return;
    i.style.fontSize = `${max}px`; let size = max;
    for (let n = 0; n < 2 && b.clientWidth && i.offsetWidth > b.clientWidth; n++) { size = Math.max(min, Math.floor((size * b.clientWidth) / i.offsetWidth)); i.style.fontSize = `${size}px`; }
  };
  useLayoutEffect(() => fit.current());
  useEffect(() => {
    let live = true; const run = () => live && fit.current();
    void document.fonts?.ready.then(run); const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(run); if (box.current) ro?.observe(box.current);
    return () => { live = false; ro?.disconnect(); };
  }, []);
  return <span className="q-fit" ref={box}><span ref={inner}>{children}</span></span>;
}

const SIGN: Record<string, string> = { '*': '×', '/': '÷', '-': '−' };
const em = (t: string, v = '') => (t === '?' ? Math.max(1.35, v.length * 0.58 + 0.4) : /^\d/.test(t) ? t.length * 0.58 + Math.floor((t.length - 1) / 3) * 0.26 : t === 'r' ? 2.6 : 0.62) + 0.22;
/** a sum too long for one line at 36px breaks once, before a sign */
function rows(tokens: string[], values: string[]): number[][] {
  let q = 0; const w = tokens.map((t) => em(t, t === '?' ? values[q++] : '')), all = tokens.map((_, i) => i);
  if (w.reduce((a, b) => a + b, 0) * 36 <= 345) return [all];
  const width = (a: number, b: number) => w.slice(a, b).reduce((x, y) => x + y, 0);
  // a sign may start the second row, a comma never does: it stays with its number
  const cuts = all.slice(1).filter((i) => tokens[i - 1] === ',' || (!/^[\d?(,)]/.test(tokens[i]!)));
  if (!cuts.length) return [all];
  const cut = cuts.reduce((a, b) => (Math.max(width(0, b), width(b, w.length)) < Math.max(width(0, a), width(a, w.length)) ? b : a));
  return [all.slice(0, cut), all.slice(cut)];
}
/** "7r2" as 7, the word "remainder", 2: three elements, so no browser can turn them round */
function Typed({ v, digits, lang }: { v: string; digits: Digits; lang: Lang }) {
  const [a, b] = v.split('r');
  if (b === undefined) return <>{digitsOf(v, digits)}</>;
  return <span className="q-with-rest" dir={digits === 'arab' ? 'rtl' : 'ltr'}><bdi>{digitsOf(a!, digits)}</bdi><small>{lang === 'ar' ? 'والباقي' : 'r'}</small><bdi>{b ? digitsOf(b, digits) : '\u00A0'}</bdi></span>;
}
export interface SumProps {
  tokens: string[]; digits: Digits; lang: Lang;
  /** what stands in each "?" */
  values?: string[] | undefined;
  glow?: number[] | undefined; max?: number; mark?: Mark;
  /** the empty places take a dragged tile */
  drop?: boolean;
  /** signs become buttons; called with the token index */
  onSign?: ((index: number) => void) | undefined; marks?: Record<number, Mark>;
}
/** The equation of a question: right to left with ١٢٣, left to right with 123, sized to fit. */
export function Sum({ tokens, digits, lang, values = [], glow = [], max = 64, mark, drop, onSign, marks = {} }: SumProps) {
  const order = new Map<number, number>(); tokens.forEach((t, i) => { if (t === '?') order.set(i, order.size); });
  const one = (i: number) => {
    const t = tokens[i]!;
    if (t === '?') { const k = order.get(i)!, v = values[k] ?? ''; return <span key={i} className={`slot ${v ? 'full' : ''}`} data-mark={mark} {...(drop ? { 'data-drop': `slot:${k}` } : {})}>{v ? <Typed v={SIGN[v] ?? v} digits={digits} lang={lang} /> : '\u00A0'}</span>; }
    if (t === ',') return <span key={i} className="q-comma">{digits === 'arab' ? '،' : ','}</span>;
    if (t === 'r') return <small key={i} className="q-rest-word">{lang === 'ar' ? 'والباقي' : 'r'}</small>;
    const text = /\d/.test(t) ? digitsOf(t, digits) : SIGN[t] ?? t;
    if (onSign && /^[+\-*/×÷−]$/.test(t)) return <button key={i} type="button" className="q-sign" data-hit={`op-${i}`} data-mark={marks[i]} {...press(() => onSign(i))}>{text}<Badge mark={marks[i]} /></button>;
    return <span key={i} className={glow.includes(i) ? 'glow' : undefined}>{text}</span>;
  };
  const lines = rows(tokens, values);
  return <Fit max={max}><span className="q-sum" data-lines={lines.length}>{lines.map((l, n) => <span key={n} className="equation" dir={digits === 'arab' ? 'rtl' : 'ltr'} style={{ fontSize: '1em' }}>{l.map(one)}</span>)}</span></Fit>;
}

/** Story text. Numbers use the number font and the child's digits; a sum inside keeps its own direction. */
export function Words({ text, digits }: { text: string; digits: Digits }) {
  const parts = text.split(/(\d[\d,]*(?:\s*[+\-−×÷*/=]\s*(?:\d[\d,]*|\?))+|\d[\d,]*)/g);
  return <>{parts.map((s, i) => {
    if (i % 2 === 0) return s;
    const tokens = s.replace(/,/g, '').match(/\d+|[^\s\d]/g)!;
    return tokens.length === 1 ? <bdi key={i} className="num">{digitsOf(tokens[0]!, digits)}</bdi> : <span key={i} className="equation q-inline" dir={digits === 'arab' ? 'rtl' : 'ltr'}>{tokens.map((x, j) => <span key={j}>{/\d/.test(x) ? digitsOf(x, digits) : SIGN[x] ?? x}</span>)}</span>;
  })}</>;
}

export const labelOf = (c: Choice): Label => c.label ?? { t: 'num', v: c.value };
export const labelText = (l: Label, lang: Lang): string => (l.t === 'num' || l.t === 'sign' ? l.v : l.t === 'text' ? l.v[lang] : l.t === 'eq' ? l.tokens.join(' ') : l.t === 'sound' ? l.line[lang] : l.v.shape);
/** Any label, sized to the place it stands in. */
export function LabelView({ label, lang, digits, size = 36, motion = false }: { label: Label; lang: Lang; digits: Digits; size?: number; motion?: boolean }) {
  switch (label.t) {
    case 'num': return <Fit max={size}><span className="num">{digitsOf(label.v, digits)}</span></Fit>;
    // the sign must look the same on the button and inside the sum
    case 'sign': return <span className="num q-sign-label" dir={digits === 'arab' ? 'rtl' : 'ltr'} style={{ fontSize: size * 1.2 }}>{SIGN[label.v] ?? label.v}</span>;
    case 'text': return label.v[lang].length <= 14 && !/\d/.test(label.v[lang]) ? <Fit max={Math.min(size, 28)}><b className="q-text-label">{label.v[lang]}</b></Fit> : <span className="q-text-label" style={{ fontSize: Math.min(size, label.v[lang].length > 34 ? 20 : label.v[lang].length > 16 ? 22 : 26) }}><Words text={label.v[lang]} digits={digits} /></span>;
    case 'eq': return <Fit max={size}><span className="equation" dir={digits === 'arab' ? 'rtl' : 'ltr'} style={{ fontSize: '1em' }}>{label.tokens.map((t, i) => <span key={i} className={t === '?' ? 'q-mini-slot' : undefined}>{t === '?' ? '\u00A0' : /\d/.test(t) ? digitsOf(t, digits) : SIGN[t] ?? t}</span>)}</span></Fit>;
    // one single thing fills its place; the counting field would draw it small in a corner
    case 'shape': { const one = label.v.shape === 'scatter' ? (label.v.state as ShapeStates['scatter']) : null; return one?.n === 1 ? <span className="q-shape-box q-one"><Art kind={one.kind} size={92} /></span> : <ShapeBox spec={label.v} lang={lang} digits={digits} motion={motion} />; }
    case 'sound': return <span className="q-text-label"><Icon name="sound" size={34} /></span>;
  }
}

/** Fills its parent and draws the shape as large as it fits. */
export function ShapeBox({ spec, lang, digits, motion = true, onHit, names, label }: { spec: ShapeSpec; lang: Lang; digits: Digits; motion?: boolean; onHit?: ((id: string) => void) | undefined; names?: Record<string, string>; label?: string | undefined }) {
  const box = useRef<HTMLSpanElement>(null), [size, set] = useState<[number, number]>([0, 0]);
  useLayoutEffect(() => {
    const el = box.current!; const m = () => set((s) => (s[0] === el.clientWidth && s[1] === el.clientHeight ? s : [el.clientWidth, el.clientHeight])); m();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(m); ro?.observe(el); return () => ro?.disconnect();
  }, []);
  return <span className="q-shape-box" ref={box}><ShapeView spec={spec} lang={lang} digits={digits} motion={motion} maxW={size[0] || 320} maxH={size[1] || 200} {...(onHit ? { onHit } : {})} {...(names ? { names } : {})} {...(label ? { label } : {})} /></span>;
}

export const Badge = ({ mark }: { mark: Mark }) => (mark === 'right' ? <i className="q-badge q-ok"><Icon name="check" size={20} /></i> : mark === 'wrong' || mark === 'tried' ? <i className="q-badge q-again"><Icon name="redo" size={18} /></i> : null);

interface TileProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'disabled'> { mark?: Mark; off?: boolean; onPress?: () => void; onDown?: () => void }
/** The answer ticket: punched when it is right. In the garden it is a plant sign standing in the soil. */
export function Tile({ mark, off, onPress, onDown, className = '', children, ...rest }: TileProps) {
  return <button type="button" className={`q-tile ${className}`} data-mark={mark} aria-disabled={off || undefined} {...(onPress ? press(onPress, { onDown, disabled: off }) : {})} {...rest}>{children}<Badge mark={mark} /></button>;
}
/** "I'm done": the only way a built answer leaves the widget */
export function Done({ p, ready, onPress }: { p: GameStageProps; ready: boolean; onPress(): void }) {
  return <button type="button" className="btn wide q-done" data-done="" disabled={!ready || p.busy} {...press(onPress, { onDown: p.onTouch, disabled: !ready || p.busy })}><Icon name="check" size={30} />{say(who(p), isGarden(p.question) ? 'lesson.finished' : 'lesson.done')}</button>;
}

const CRITTERS = ['bird', 'duck', 'rabbit', 'butterfly', 'bee'];
/** one small drawing: a flower, an animal or an object */
export function Art({ kind, size = 48, look = 0 }: { kind: string; size?: number; look?: number }) {
  const items = kind === 'flower' ? flower((look % 6) as 0) : CRITTERS.includes(kind) ? critter(kind as CritterKind) : thing(kind as ThingKind);
  return <svg viewBox="-17 -17 34 34" width={size} height={size} aria-hidden="true" style={{ display: 'block' }}><PrimItems items={items} /></svg>;
}

/** Is the helping picture on screen now? Flash pictures hide after their time and come back with a hint. */
export function usePicture(p: GameStageProps): { spec: ShapeSpec | null; covered: boolean } {
  const q = p.question, helper = HELPER_PICTURE.has(q.type) && !isGarden(q), own = q.show.flashMs;
  const ms = own ?? (helper && p.picture === 'flash' ? 2000 : null), looks = Math.min(p.hint, 2);
  const [gone, set] = useState(false);
  useEffect(() => {
    set(false); if (ms === null || looks === 2 || (looks > 0 && !own)) return;
    const timer = setTimeout(() => set(true), ms + 300 + looks * 1000); return () => clearTimeout(timer);
  }, [q.id, ms, looks, own]);
  const spec = p.hint >= 2 && q.solve[0]?.shape ? q.solve[0].shape : q.show.shape ?? null;
  if (!spec) return { spec: null, covered: false };
  if (own) return { spec, covered: gone && p.result !== 'right' };
  return { spec: helper && p.hint === 0 && (p.picture === 'hidden' || gone) ? null : spec, covered: false };
}

/** The picture in the middle. It glows when Fennok points at it. */
export function Pic({ p, spec, covered = false, onHit, style }: { p: GameStageProps; spec: ShapeSpec; covered?: boolean; onHit?: (id: string) => void; style?: CSSProperties }) {
  return (
    <div className="q-pic" data-glow={p.hint > 0 && !p.result ? '' : undefined} style={style}>
      {covered ? <div className="q-curtain" aria-hidden="true"><Icon name="help" size={64} /></div> : <ShapeBox spec={spec} lang={p.lang} digits={p.digits} motion={p.motion} onHit={onHit} />}
    </div>
  );
}
/** The question itself above the picture: a sum, a story, or a big ear when it is only heard. */
export function Ask({ p, values, alone, replay, drop, extra }: { p: GameStageProps; values?: string[] | undefined; alone: boolean; replay(): void; drop?: boolean; extra?: ReactNode }) {
  const { tokens, text } = p.question.show, first = p.hint >= 2 ? p.question.solve[0] : undefined;
  const ear = BY_EAR.has(p.question.type) || (!tokens && !text && !p.question.show.shape && alone);
  if (!tokens && !text && !ear && !extra) return null;
  return (
    <div className={`qs-ask ${alone ? 'q-alone' : ''}`}>
      {text && <p className={`q-story ${text[p.lang].length > 105 ? 'q-long' : ''}`}><Words text={text[p.lang]} digits={p.digits} /></p>}
      {ear && <button type="button" className="q-ear" aria-label={say(who(p), 'lesson.listen')} {...press(replay)}><Icon name="sound" size={alone ? 64 : 40} /></button>}
      {first?.tokens && <div className="q-first-step"><Sum tokens={first.tokens} digits={p.digits} lang={p.lang} max={40} glow={(first.glow ?? []).filter((g) => /^\d+$/.test(g)).map(Number)} /></div>}
      {tokens && <Sum tokens={tokens} digits={p.digits} lang={p.lang} values={values} mark={p.result ?? (p.hint > 0 ? 'glow' : undefined)} {...(drop ? { drop } : {})} max={text ? 48 : 64} />}
      {extra}
    </div>
  );
}
