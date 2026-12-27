import type { FC } from 'react';
import type { GameDef, GameStageProps } from '../types';
import { Movers } from '../_shared-garden/movers';

/** some fly off the tree, or come to it; a nest egg for every one solved */
const Stage: FC<GameStageProps> = (p) => <Movers p={p} id="birds-away" skin="tree" harvest="egg" />;
export default { id: 'birds-away', Stage, instruction: 'game.birds-away', demo: ['.gg-thing, .gg-ear', '[data-choice]'] } satisfies GameDef;
