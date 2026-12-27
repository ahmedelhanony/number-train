import type { FC } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { Movers } from '../_shared-garden/movers';

/** two beds of flowers come together into one */
const Stage: FC<GameStageProps> = (p) => <Movers p={p} id="join-flowers" skin="garden" harvest="flower" />;
export default { id: 'join-flowers', Stage, instruction: 'game.join-flowers', demo: ['.gg-aside .gg-thing, [data-zone="side"], .gg-ear', '[data-choice]'] } satisfies GameDef;
