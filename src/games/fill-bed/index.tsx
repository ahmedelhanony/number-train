import type { FC } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { Planter } from '../_shared-garden/planter';

/** a bed that is partly planted: fill it, or stop at the number; every filled bed brings a butterfly */
const Stage: FC<GameStageProps> = (p) => <Planter p={p} id="fill-bed" vessel="bed" harvest="butterfly" />;
export default { id: 'fill-bed', Stage, instruction: 'game.fill-bed', demo: ['.gg-source', '.gg-spot[data-spot="want"]'] } satisfies GameDef;
