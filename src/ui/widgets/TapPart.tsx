/** Touching one part of the picture: a sign of the sum, or a digit of Fennok's work. Owner: LESSON. */
import { useEffect, useState } from 'react';
import type { GameStageProps } from '../../games/types';
import type { Of } from './widget-types';
import { Ask, Pic, Sum, usePicture, type Mark } from './parts';
import { useOnce } from './touch';
import { useTools } from './tools';

export function TapPart(p: GameStageProps) {
  const q = p.question, { hits } = q.widget as Of<'tap-part'>, tools = useTools(p.lang, q.ask), once = useOnce(p.busy, q.id), { spec } = usePicture(p), [last, set] = useState<string | null>(null);
  useEffect(() => { if (p.hint === 2 && p.result === null) set(null); }, [p.hint, p.result]);
  const tap = (id: string) => { if (p.busy || !hits.includes(id)) return; p.onTouch(); once(() => { set(id); p.onAnswer(id); }); };
  const mark = (id: string): Mark => (id === last && p.result ? p.result : p.hint >= 2 && id === q.answer ? 'glow' : p.hint === 1 && hits.includes(id) && id !== last ? 'glow' : undefined);
  const tokens = q.show.tokens ?? (spec?.shape === 'equation' ? (spec.state as { tokens: string[] }).tokens : null);
  if (tokens && hits.every((h) => h.startsWith('op-'))) return (
    <div className="qs-mid"><Sum tokens={tokens} digits={p.digits} lang={p.lang} max={72} onSign={(i) => tap(`op-${i}`)} marks={Object.fromEntries(hits.map((h) => [Number(h.slice(3)), mark(h)]))} /></div>
  );
  const glow = p.hint >= 2 ? q.answer : p.result ? last : null, state = spec?.state as object | undefined;
  return (
    <>
      <Ask p={p} alone={false} replay={tools.replay} />
      <div className="qs-mid">{spec && <Pic p={p} spec={{ ...spec, state: { ...state, touch: true, ...(glow && spec.shape !== 'equation' ? { glow } : {}) } }} onHit={tap} />}</div>
    </>
  );
}
