/** Train race: every right answer drives the train on; beside it runs the shadow of the child's own best run. */
import { useState } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { AnswerArea } from '../../ui/widgets/AnswerArea';
import { Ask, Pic, usePicture } from '../../ui/widgets/parts';
import { Board, Engine, useGame } from '../_shared-a/kit';

function Stage(p: GameStageProps) {
  const g = useGame(p, 'train-race'), race = g.tools.race, [typed, setTyped] = useState(''), { spec } = usePicture(p);
  const right = p.result === 'right' ? 1 : 0;
  // in a race the road is as long as the better of the two runs needs
  const goal = race ? Math.max(10, race.right + 4, (race.shadow ?? 0) + 4) : p.rounds;
  const mine = race ? race.right : p.round - 1 + right;
  const at = (n: number) => `calc((100% - 46px) * ${Math.max(0, Math.min(1, n / Math.max(1, goal)))})`;
  const lane = (n: number, shadow?: boolean) => <div className="ga-lane" data-shadow={shadow || undefined} data-way={n}><i className="ga-flag" /><span style={{ left: at(n) }}><Engine size={shadow ? 38 : 46} /></span></div>;
  return (
    <Board p={p} name="train-race" arc={false}>
      <div className="ga-race">{race?.shadow != null && lane(race.shadow, true)}{lane(mine)}</div>
      <Ask p={p} alone={false} replay={g.tools.replay} values={typed ? [typed] : undefined} />
      {spec && !race && <div className="qs-mid"><Pic p={p} spec={spec} /></div>}
      <div className="qs-ans"><AnswerArea {...p} onValue={setTyped} /></div>
    </Board>
  );
}
export default { id: 'train-race', Stage, instruction: 'game.train-race' } satisfies GameDef;
