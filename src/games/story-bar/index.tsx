/** The story bar: hear the story, build the bar, choose the operation, then solve. */
import { useRef, useState } from 'react';
import type { GameDef, GameStageProps } from '../types';
import type { Label } from '../../types';
import { AnswerArea } from '../../ui/widgets/AnswerArea';
import { Ask, LabelView, Pic, usePicture } from '../../ui/widgets/parts';
import { useDrag } from '../../ui/widgets/touch';
import { t } from '../../i18n';
import { binary, mix } from '../_shared-a/math';
import { Board, Go, Key, useFirstMove, useGame, useShake } from '../_shared-a/kit';

export interface Bar { pieces: Label[]; /** 'whole', then the two parts */ want: number[]; equal: boolean; op: '+' | '-' | '×' | '÷' }
/** the bar of a one-step story: the pieces and where each belongs */
export function barOf(prompt: string, seed: string): Bar | null {
  const b = binary(prompt); if (!b) return null;
  const ask = '?', order = { '+': [ask, b.a, b.b], '-': [b.a, b.b, ask], '*': [ask, b.a, b.b], '/': [b.a, b.b, ask] }[b.op];
  const shuffled = mix([0, 1, 2], seed), pieces: Label[] = shuffled.map((k) => (order[k] === ask ? { t: 'text', v: { ar: '؟', en: '?' } } : { t: 'num', v: String(order[k]) }));
  return { pieces, want: [0, 1, 2].map((slot) => shuffled.indexOf(slot)), equal: b.op === '*' || b.op === '/', op: ({ '+': '+', '-': '-', '*': '×', '/': '÷' } as const)[b.op] };
}
/** the two parts of a sum may change places, the two numbers of equal boxes may not */
const fits = (bar: Bar, slot: number, piece: number): number[] => (bar.equal || slot === 0 ? [bar.want[slot]!] : [bar.want[1]!, bar.want[2]!]).filter((x) => x === piece);

function Build({ p, pieces, bar, onFull, submit }: { p: GameStageProps; pieces: Label[]; bar: Bar | null; onFull(): void; submit?: ((v: string) => void) | undefined }) {
  const g = useGame(p, 'story-bar'), root = useRef<HTMLDivElement>(null), [row, set] = useState<(number | null)[]>([null, null, null]), [bad, shake] = useShake();
  const next = row.indexOf(null), want = submit ? g.q.answer.split(',').map(Number) : bar!.want;
  const put = (piece: number, slot: number) => {
    if (slot < 0 || row[slot] !== null) return;
    // while the story is being built a wrong piece goes back; a ready bar question takes it and answers
    if (!submit && !fits(bar!, slot, piece).length) { shake(String(piece)); return; }
    const now = row.map((x, k) => (k === slot ? piece : x === piece ? null : x)); set(now);
    if (!submit && now.every((x) => x !== null)) onFull();
  };
  const drag = useDrag(root, { disabled: p.busy, onDown: p.onTouch, onTap: (id) => put(+id, next), onDrop: (id, z) => put(+id, +z) });
  useFirstMove(p, () => set((r) => r.map((x, k) => (k === 0 ? want[0]! : x === want[0] ? null : x))));
  const slot = (k: number) => (
    <div key={k} className="ga-slot" data-drop={k} data-next={k === next || undefined}>
      {row[k] !== null ? <Key p={p} data-in={row[k]!} onPress={() => g.move(() => set((r) => r.map((x, i) => (i === k ? null : x))))}><LabelView label={pieces[row[k]!]!} lang={p.lang} digits={p.digits} size={32} /></Key> : <small>{t(g.me, k === 0 ? 'lesson.bar.whole' : 'lesson.bar.part')}</small>}
    </div>
  );
  const done = row.every((x) => x !== null);
  return (
    <div className="qs" ref={root}>
      <div className="qs-mid">
        <div className={`ga-bar ${p.hint === 1 ? 'ga-glow' : ''}`}>
          <div className="ga-bar-row">{slot(0)}</div>
          {bar?.equal && <div className="ga-boxes"><i /><i /><i /><i /></div>}
          <div className="ga-bar-row">{slot(1)}{slot(2)}</div>
        </div>
      </div>
      <div className="ga-row">{pieces.map((l, i) => (row.includes(i) ? <span key={i} style={{ width: 72 }} /> : <button key={i} type="button" className={`ga-key ${bad === String(i) ? 'ga-shake' : ''}`} style={{ minWidth: 72, touchAction: 'none' }} data-item={i} disabled={p.busy} {...drag(String(i))}><LabelView label={l} lang={p.lang} digits={p.digits} size={34} /></button>))}</div>
      {submit && <Go p={p} ready={done} onPress={() => submit(row.join(','))} />}
    </div>
  );
}

function Stage(p: GameStageProps) {
  const g = useGame(p, 'story-bar'), { q } = g, [phase, set] = useState<'bar' | 'op' | 'solve'>('bar'), [bad, shake] = useShake(), [typed, setTyped] = useState(''), { spec } = usePicture(p);
  if (q.widget.w === 'bar') {
    return <Board p={p} name="story-bar"><Ask p={p} alone={false} replay={g.tools.replay} /><Build p={p} pieces={q.widget.pieces} bar={barOf(q.prompt.replace('bar:', ''), q.id)} onFull={() => {}} submit={g.answer} /></Board>;
  }
  const bar = barOf(q.prompt, q.id);
  return (
    <Board p={p} name="story-bar" arc={false}>
      <Ask p={p} alone={false} replay={g.tools.replay} values={typed ? [typed] : undefined} />
      {bar && phase === 'bar' && <Build p={p} pieces={bar.pieces} bar={bar} onFull={() => { set('op'); g.line('game.story-bar.op'); }} />}
      {bar && phase === 'op' && (
        <>
          <div className="qs-mid"><div className="ga-bar">
            <div className="ga-bar-row"><div className="ga-slot"><LabelView label={bar.pieces[bar.want[0]!]!} lang={p.lang} digits={p.digits} size={32} /></div></div>
            <div className="ga-bar-row">{[1, 2].map((k) => <div key={k} className="ga-slot"><LabelView label={bar.pieces[bar.want[k]!]!} lang={p.lang} digits={p.digits} size={32} /></div>)}</div>
          </div></div>
          <div className="ga-row">{(['+', '-', '×', '÷'] as const).map((o) => <Key key={o} p={p} data-op={o} className={`${bad === o ? 'ga-shake' : ''} ${p.hint >= 2 && o === bar.op ? 'ga-glow' : ''}`} onPress={() => g.move(() => { if (o === bar.op) set('solve'); else shake(o); })}>{o === '-' ? '−' : o}</Key>)}</div>
        </>
      )}
      {(!bar || phase === 'solve') && (
        <>
          <div className="qs-mid">{spec && <Pic p={p} spec={spec} />}</div>
          <div className="qs-ans"><AnswerArea {...p} onValue={setTyped} /></div>
        </>
      )}
    </Board>
  );
}
export default { id: 'story-bar', Stage, instruction: 'game.story-bar', demo: ['[data-item]', '.ga-slot'] } satisfies GameDef;
