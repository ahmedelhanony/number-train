import { useState, type FC } from 'react';
import type { GameDef, GameStageProps } from '../types';
import type { Choice } from '../../types';
import { PrimItems } from '../../shapes/PrimSvg';
import { beadPic } from '../../shapes/beads';
import { Queue } from '../_shared-garden/queue';
import { Signs, Stage as Frame, useGame } from '../_shared-garden/base';

function Bead({ look, size = 44, text }: { look: number; size?: number; text?: string | undefined }) {
  return (
    <svg viewBox="-18 -18 36 36" width={size} height={size} aria-hidden="true">
      <PrimItems items={beadPic(look)} />
      {text !== undefined && <><circle r="12" fill="var(--white)" /><text y="5.5" textAnchor="middle" fontSize={text.length > 2 ? 11 : 15} fontWeight="700" fontFamily="var(--num)" fill="var(--ink)">{text}</text></>}
    </svg>
  );
}
const lookOf = (c: Choice): number => (c.label?.t === 'shape' ? Number((c.label.v.state as { beads: number[] }).beads[0]) : 0);

/** the string of beads: finish the pattern, thread what comes next, count them */
const Threading: FC<GameStageProps> = (p) => {
  const g = useGame(p), q = p.question, [seen, see] = useState<number[]>([]);
  const t = q.show.tokens ?? [], sequence = t.includes(','), pattern = q.type === 'pattern';
  const colours = pattern ? ((q.show.shape?.state as { beads: (number | null)[] }).beads) : [];
  const got = p.result === 'right' && g.sent !== null ? g.sent : null, tried = p.result === 'wrong' ? g.sent : null;
  // one bead per place: a colour, a number of the row, or one of the two groups of a sum
  const beads: { look: number | null; text?: string | undefined }[] = pattern ? colours.map((c) => ({ look: c }))
    : sequence ? t.filter((x) => x !== ',').map((x) => (x === '?' ? { look: null } : { look: 1, text: g.num(x) }))
      : [...Array.from({ length: +t[0]! }, () => ({ look: 0 })), ...Array.from({ length: +t[2]! }, () => ({ look: 2 }))];
  const size = beads.length > 14 ? 34 : beads.length > 10 ? 44 : sequence ? 74 : 58;
  const tap = (i: number) => { if (p.busy) return; g.touch(); const next = seen.includes(i) ? seen : [...seen, i]; see(next); g.count(sequence ? Number(t[i * 2]) : next.indexOf(i) + 1); };
  return (
    <Frame g={g} id="bead-string" harvest="star" foot={<Signs g={g} {...(pattern ? { render: (c: Choice) => <Bead look={lookOf(c)} size={56} /> } : {})} />}>
      <div className="gg-string" dir={sequence && p.digits === 'arab' ? 'rtl' : 'ltr'}>
        {beads.map((b, i) => {
          const gap = b.look === null, filled = gap && (got ?? tried);
          return (
            <button key={i} type="button" className="gg-bead" data-bead={i} data-gap={(gap && !filled) || undefined} data-back={(gap && !!tried) || undefined} data-seen={seen.includes(i) || undefined} data-glow={(p.hint >= 1 && !gap && (pattern ? i < new Set(colours.filter((c) => c !== null)).size : i >= beads.length - 3)) || undefined}
              style={{ width: size, height: size }} {...(gap ? { 'data-drop': 'goal' } : {})} aria-label={gap ? '?' : b.text ?? g.num(i + 1)} onClick={() => { if (!gap) tap(i); }}>
              {filled ? <Bead look={pattern ? Number(filled) : 1} size={size} text={pattern ? undefined : g.num(filled)} /> : gap ? <span className="num">{p.lang === 'ar' ? '؟' : '?'}</span> : <Bead look={b.look!} size={size} text={b.text} />}
            </button>
          );
        })}
      </div>
    </Frame>
  );
};
const Stage: FC<GameStageProps> = (p) => (p.question.widget.w === 'order' ? <Queue p={p} id="bead-string" harvest="star" body={(i) => <Bead look={i + 1} size={62} />} /> : <Threading {...p} />);
export default { id: 'bead-string', Stage, instruction: 'game.bead-string', demo: ['.gg-bead, .gg-walker', '[data-choice], .gg-place'] } satisfies GameDef;
