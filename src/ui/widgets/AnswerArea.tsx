/** The answer part under a picture or a game: buttons to choose from, or the number pad. Owner: LESSON. Games use it as it is. */
import { useEffect, useRef, useState } from 'react';
import type { Digits, Gender, Lang, Question } from '../../types';
import { toLatn } from '../../engine/digits';
import { t } from '../../i18n';
import { Icon, NumPad } from '../kit';
import { LabelView, Sum, Tile, isGarden, labelOf, labelText, type Mark } from './parts';
import { useOnce } from './touch';
import { useTools } from './tools';
export { LabelView, labelOf } from './parts';

export interface AnswerAreaProps {
  question: Question; lang: Lang; digits: Digits; gender: Gender; busy: boolean; result: 'right' | 'wrong' | null;
  onTouch(): void; onAnswer(value: string): void;
  /** what is typed so far, for a game that shows it in its own place. Without it the number stands above the pad. */
  onValue?: ((value: string) => void) | undefined;
  /** 3 = also mark the right choice */
  hint?: 0 | 1 | 2 | 3;
}
export function AnswerArea(p: AnswerAreaProps) {
  const typed = p.question.widget.w === 'type' || !p.question.choices.length;
  if (typed) return <TypeArea key={p.question.id} {...p} />;
  return p.question.choices.some((c) => c.label?.t === 'sound') ? <SoundChoices key={p.question.id} {...p} /> : <Choices key={p.question.id} {...p} />;
}

/** pictures that are much wider than high */
const BROAD = new Set(['group', 'wagon', 'bed', 'line', 'openLine', 'path', 'station', 'bar', 'share']);
function useGiven(p: AnswerAreaProps) {
  const [given, set] = useState<string[]>([]), once = useOnce(p.busy, p.question.id), last = given.at(-1);
  const mark = (v: string): Mark => (p.hint === 3 && v === p.question.answer ? 'right' : v === last && p.result ? p.result : given.includes(v) && !p.busy ? 'tried' : undefined);
  const answer = (v: string) => once(() => { set((g) => [...g, v]); p.onAnswer(v); });
  return { mark, answer };
}
function Choices(p: AnswerAreaProps) {
  const q = p.question, { mark, answer } = useGiven(p), labels = q.choices.map(labelOf), n = labels.length;
  const layout = q.widget.w === 'choices' ? q.widget.layout : 'grid', long = labels.some((l) => l.t === 'eq' || (l.t !== 'shape' && labelText(l, p.lang).length > 3));
  const pictures = labels.some((l) => l.t === 'shape'), words = labels.every((l) => l.t === 'text'), broad = labels.some((l) => l.t === 'shape' && BROAD.has(l.v.shape)), drawn = labels.filter((l) => l.t === 'shape').length;
  // wide pictures stand under each other: larger, and easy to compare one to one
  const cols = layout === 'stack' || (broad && drawn <= 3) ? 1 : n === 4 && (layout === 'grid' || long || pictures || isGarden(q)) ? 2 : pictures && n === 3 && layout === 'grid' ? 2 : n;
  // "the same" stands under the two groups it compares
  const wide = (i: number) => labels[i]!.t === 'text' && pictures;
  const lines = Math.ceil(drawn / (broad && drawn <= 3 ? 1 : 2));
  return (
    <div role="group" className={`q-choices q-${layout} ${pictures ? 'q-pictures' : ''} ${words ? 'q-words' : ''}`} style={{ gridTemplateColumns: `repeat(${pictures ? Math.min(cols, 2) : cols}, minmax(0, 1fr))`, ...(pictures ? { gridTemplateRows: `repeat(${lines}, minmax(100px, 176px))` } : {}) }}>
      {q.choices.map((c, i) => (
        <Tile key={c.value} data-choice={c.value} mark={mark(c.value)} off={p.busy} onDown={p.onTouch} onPress={() => answer(c.value)} style={wide(i) ? { gridColumn: '1 / -1' } : undefined} className={labels[i]!.t === 'shape' ? 'q-picture' : ''}>
          <LabelView label={labels[i]!} lang={p.lang} digits={p.digits} size={layout === 'stack' ? 32 : 36} />
        </Tile>
      ))}
    </div>
  );
}
/** Choices that speak: touch to listen, then "this one". */
function SoundChoices(p: AnswerAreaProps) {
  const { mark, answer } = useGiven(p), tools = useTools(p.lang, p.question.ask), [on, set] = useState<string | null>(null), who = { lang: p.lang, digits: p.digits, gender: p.gender };
  return (
    <div role="group" className="q-choices q-stack sounds">
      {p.question.choices.map((c, i) => {
        const l = labelOf(c), m = mark(c.value);
        return (
          <div key={c.value} className="q-sound-row">
            <Tile mark={m ?? (on === c.value ? 'on' : undefined)} off={p.busy} data-sound={c.value} aria-label={t(who, 'lesson.voice', { n: i + 1 })} onDown={p.onTouch} onPress={() => { set(c.value); if (l.t === 'sound') tools.say(l.line); }}>
              <span className="q-wave"><Icon name="sound" size={32} />{[10, 22, 14, 26, 12, 20, 8].map((h, k) => <i key={k} style={{ height: h }} />)}</span>
            </Tile>
            <button type="button" className="btn" data-choice={c.value} disabled={p.busy || on !== c.value} onClick={() => answer(c.value)}>{t(who, 'lesson.this-one')}</button>
          </div>
        );
      })}
    </div>
  );
}

/** "007" is 7 and "4r0" is 4 */
export const plainAnswer = (v: string): string => { const [a, b] = v.split('r'); const n = (x: string) => x.replace(/^0+(?=\d)/, ''); return b !== undefined && Number(b) !== 0 ? `${n(a!)}r${n(b)}` : n(a!); };
function TypeArea(p: AnswerAreaProps) {
  const w = p.question.widget, remainder = w.w === 'type' && !!w.remainder, maxLen = w.w === 'type' ? w.maxLen : 4;
  const [v, set] = useState(''), [old, setOld] = useState(false), once = useOnce(p.busy, p.question.id), who = { lang: p.lang, digits: p.digits, gender: p.gender };
  // after a slip the number stays to be seen, and the first key starts a new one
  useEffect(() => { if (p.result === 'wrong') setOld(true); }, [p.result]);
  const change = (next: string) => {
    if (p.busy) return; p.onTouch();
    const x = old ? next.slice(-1).replace('r', '') : next;
    setOld(false); set(x); p.onValue?.(x);
  };
  const done = () => { if (!v || old || v.endsWith('r')) return; once(() => p.onAnswer(plainAnswer(v))); };
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    if (e.defaultPrevented || p.busy || (e.target as HTMLElement | null)?.closest?.('input')) return;
    const k = toLatn(e.key);
    if (/^\d$/.test(k)) { if (old || v.replace('r', '').length < maxLen) change(v + k); } else if (k === 'Backspace') change(old ? '' : v.slice(0, -1)); else if (k === 'Enter') done(); else if (k === 'r' && remainder && v && !v.includes('r')) change(`${v}r`); else return;
    e.preventDefault();
  };
  useEffect(() => { const f = (e: KeyboardEvent) => keys.current(e); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);
  return (
    <div className="q-type-area">
      {!p.onValue && <Sum tokens={['?']} values={[v]} digits={p.digits} lang={p.lang} max={48} mark={p.result ?? undefined} />}
      <NumPad digits={p.digits} value={old ? '' : v} maxLen={maxLen} {...(remainder ? { remainder: true } : {})} disabled={p.busy} onChange={change} onDone={done}
        labels={{ erase: t(who, 'lesson.erase'), done: t(who, 'lesson.done'), remainder: t(who, 'lesson.remainder') }} />
    </div>
  );
}
