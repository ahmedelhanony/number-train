/** Progress as a journey: the train runs along the sleepers; in the garden a butterfly passes buds that open. Owner: LESSON. */
import { critter, engine } from '../../art';
import { PrimItems } from '../../shapes/PrimSvg';

export function Rail({ value, stops, garden, label }: { value: number; stops: number; garden: boolean; label: string }) {
  const v = Math.max(0, Math.min(1, value)), n = Math.min(24, Math.max(1, stops));
  return (
    <div className="q-rail" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} data-garden={garden || undefined}>
      <span className="q-rail-stops">{Array.from({ length: n }, (_, i) => <i key={i} data-past={(i + 1) / n <= v + 0.001 || undefined} />)}</span>
      <span className="q-rail-gone" style={{ width: `${v * 100}%` }} />
      <span className="q-rail-train" style={{ insetInlineStart: `calc(${v} * (100% - 34px))` }}>{garden ? <svg viewBox="-17 -17 34 34" width={36} height={36}><PrimItems items={critter('butterfly')} /></svg> : <svg viewBox="-6 -106 102 112" width={36} height={40}><PrimItems items={engine()} /></svg>}</span>
    </div>
  );
}
