/** The answer part under a picture or a game: buttons to choose from, or the number pad. Owner: LESSON. Games use it as it is. */
import { useEffect, useState } from 'react';
import type { Choice, Digits, Gender, Label, Lang, Question } from '../../types';
import { Equation, NumPad, digitsOf } from '../kit';
import { ShapeView } from '../../shapes/ShapeView';

export interface AnswerAreaProps {
  question: Question; lang: Lang; digits: Digits; gender: Gender; busy: boolean; result: 'right' | 'wrong' | null;
  onTouch(): void; onAnswer(value: string): void;
}
export function LabelView({ label, lang, digits }: { label: Label; lang: Lang; digits: Digits }) {
  switch (label.t) {
    case 'num': return <span className="num">{digitsOf(label.v, digits)}</span>;
    case 'sign': return <span className="num">{label.v}</span>;
    case 'text': return <span>{label.v[lang]}</span>;
    case 'eq': return <Equation tokens={label.tokens} digits={digits} size={34} />;
    case 'shape': return <ShapeView spec={label.v} lang={lang} digits={digits} maxW={150} maxH={110} motion={false} />;
    case 'sound': return <span>{label.line[lang]}</span>;
  }
}
export const labelOf = (c: Choice): Label => c.label ?? { t: 'num', v: c.value };

export function AnswerArea({ question: q, lang, digits, busy, onTouch, onAnswer }: AnswerAreaProps) {
  const [v, set] = useState(''); useEffect(() => set(''), [q.id]);
  if (q.widget.w === 'type') return (
    <NumPad digits={digits} value={v} maxLen={q.widget.maxLen} {...(q.widget.remainder ? { remainder: true } : {})} disabled={busy} onChange={(x) => { onTouch(); set(x); }} onDone={() => onAnswer(v)}
      labels={lang === 'ar' ? { erase: 'امسح', done: 'تمام', remainder: 'والباقي' } : { erase: 'Erase', done: 'Done', remainder: 'remainder' }} />
  );
  return (
    <div role="group" style={{ display: 'grid', gridTemplateColumns: `repeat(${q.choices.length === 3 ? 3 : 2}, minmax(0,1fr))`, gap: 12, width: '100%' }}>
      {q.choices.map((c) => <button key={c.value} type="button" className="btn quiet" data-choice={c.value} disabled={busy} style={{ minHeight: 'max(72px, var(--tap))', fontSize: 36 }} onClick={() => { onTouch(); onAnswer(c.value); }}><LabelView label={labelOf(c)} lang={lang} digits={digits} /></button>)}
    </div>
  );
}
